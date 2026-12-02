import { limits, textTypes, defaults, bodyModes, throttles, forbiddenHeaders } from "./config.js";
import { finder } from "./finder.js";

const PROTOCOL = "1.3";
const sessions = new Map();
const ports = new Set();
const dirty = new Set();
const removed = new Set();
const changed = new Map();
let settings = { ...defaults };
let queue = Promise.resolve();
let pushTimer = 0;
let flushTimer = 0;

const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open("extmu", 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore("sessions", { keyPath: "tabId" });
    request.result.createObjectStore("entries", { keyPath: "key" }).createIndex("tab", "tabId");
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function transact(stores, mode, work) {
  const database = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(stores, mode);
      const result = work(...stores.map((name) => transaction.objectStore(name)));
      transaction.oncomplete = () => resolve(result?.result);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

const all = (store) => transact([store], "readonly", (objects) => objects.getAll());

function createSession(tab) {
  const session = { tabId: tab.id, title: tab.title ?? "", url: tab.url ?? "", startedAt: Date.now(), recording: false, closed: false, entries: new Map(), live: new Map(), redirects: new Map(), bytes: 0 };
  sessions.set(tab.id, session);
  return session;
}

async function restore() {
  const stored = await chrome.storage.local.get("settings");
  settings = { ...defaults, ...stored.settings };
  const [metas, entries] = await Promise.all([all("sessions"), all("entries")]);
  const tabs = new Set((await chrome.tabs.query({})).map((tab) => tab.id));
  const attached = new Set((await chrome.debugger.getTargets()).filter((target) => target.attached && target.tabId).map((target) => target.tabId));
  for (const meta of metas) {
    const session = { ...meta, entries: new Map(), live: new Map(), redirects: new Map(), bytes: 0, recording: attached.has(meta.tabId), closed: !tabs.has(meta.tabId) };
    sessions.set(meta.tabId, session);
  }
  for (const entry of entries) {
    const session = sessions.get(entry.tabId);
    if (!session) continue;
    session.entries.set(entry.key, entry);
    session.bytes += entry.body?.length ?? 0;
  }
}
const ready = restore();

const initiatorText = (entry) => {
  const item = entry.initiator;
  if (!item) return "";
  const frame = item.stack?.[0];
  const place = frame ? `${frame.url}:${frame.lineNumber + 1}` : item.url ? `${item.url}${item.lineNumber !== undefined ? `:${item.lineNumber + 1}` : ""}` : "";
  return place || item.type || "";
};

const summary = (entry) => ({
  key: entry.key, tabId: entry.tabId, url: entry.url, method: entry.method, status: entry.status, statusText: entry.statusText, resourceType: entry.resourceType, mimeType: entry.mimeType,
  size: entry.size ?? 0, resourceSize: entry.resourceSize ?? 0, time: entry.finished && entry.started ? (entry.finished - entry.started) * 1000 : null, startedAt: entry.startedAt, started: entry.started, finished: entry.finished,
  wait: entry.timing ? entry.timing.receiveHeadersEnd : null, failed: !!entry.failed, error: entry.error, blocked: !!entry.blocked, cache: entry.cache, fromCache: !!entry.fromCache,
  initiator: initiatorText(entry), hasBody: entry.body !== undefined, base64: !!entry.base64, done: !!entry.done, headers: entry.responseHeaders ? Object.keys(entry.responseHeaders).map((name) => name.toLowerCase()) : [],
});

const sessionSummary = (session) => ({ tabId: session.tabId, title: session.title, url: session.url, recording: session.recording, closed: session.closed, imported: !!session.imported, count: session.entries.size, bytes: [...session.entries.values()].reduce((sum, entry) => sum + (entry.size ?? 0), 0), startedAt: session.startedAt, events: session.events ?? {} });

const broadcast = (message) => { for (const port of ports) port.postMessage(message); };
const announce = () => broadcast({ type: "sessions", sessions: [...sessions.values()].map(sessionSummary) });

function touch(entry) {
  dirty.add(entry.key);
  changed.set(entry.key, entry);
  if (!pushTimer) pushTimer = setTimeout(() => {
    pushTimer = 0;
    const groups = new Map();
    for (const item of changed.values()) groups.set(item.tabId, [...(groups.get(item.tabId) ?? []), summary(item)]);
    changed.clear();
    for (const [tabId, entries] of groups) broadcast({ type: "entries", tabId, entries });
    announce();
  }, limits.pushMs);
  if (!flushTimer) flushTimer = setTimeout(flush, limits.flushMs);
}

async function flush() {
  flushTimer = 0;
  const keys = [...dirty];
  const gone = [...removed];
  dirty.clear();
  removed.clear();
  const records = keys.map((key) => [...sessions.values()].map((session) => session.entries.get(key)).find(Boolean)).filter(Boolean);
  await transact(["sessions", "entries"], "readwrite", (metas, objects) => {
    for (const session of sessions.values()) metas.put({ tabId: session.tabId, title: session.title, url: session.url, startedAt: session.startedAt, imported: !!session.imported, events: session.events ?? {} });
    for (const record of records) objects.put(record);
    for (const key of gone) objects.delete(key);
  }).catch(() => {});
}

const save = () => { if (!flushTimer) flushTimer = setTimeout(flush, limits.flushMs); };

function trim(session) {
  while (session.entries.size > limits.maxEntries) {
    const [key] = session.entries.keys();
    session.bytes -= session.entries.get(key).body?.length ?? 0;
    session.entries.delete(key);
    removed.add(key);
  }
}

const keyOf = (session, requestId) => session.live.get(requestId);
const current = (session, requestId) => session.entries.get(keyOf(session, requestId));

function wipe(session) {
  for (const key of session.entries.keys()) removed.add(key);
  session.entries.clear();
  session.live.clear();
  session.redirects.clear();
  session.bytes = 0;
  session.events = {};
}

function begin(session, params) {
  const previous = current(session, params.requestId);
  if (!settings.keepLog && params.type === "Document" && params.loaderId === params.requestId && !params.redirectResponse) {
    wipe(session);
    broadcast({ type: "cleared", tabId: session.tabId });
  }
  if (params.type === "Document" && params.loaderId === params.requestId && !params.redirectResponse) session.events = {};
  if (previous && params.redirectResponse) {
    applyResponse(previous, params.redirectResponse);
    previous.finished = params.timestamp;
    previous.done = true;
    touch(previous);
  }
  const count = previous && params.redirectResponse ? (session.redirects.get(params.requestId) ?? 0) + 1 : 0;
  session.redirects.set(params.requestId, count);
  const key = `${session.tabId}:${params.requestId}:${count}`;
  const entry = {
    key, tabId: session.tabId, requestId: params.requestId, url: params.request.url, method: params.request.method, requestHeaders: params.request.headers ?? {}, postData: params.request.postData,
    hasPostData: !!params.request.hasPostData, resourceType: params.type ?? "Other", initiator: trimInitiator(params.initiator), startedAt: (params.wallTime ?? Date.now() / 1000) * 1000,
    started: params.timestamp, status: 0, size: 0,
  };
  session.entries.set(key, entry);
  session.live.set(params.requestId, key);
  trim(session);
  touch(entry);
  if (entry.hasPostData && entry.postData === undefined) {
    chrome.debugger.sendCommand({ tabId: session.tabId }, "Network.getRequestPostData", { requestId: params.requestId }).then((result) => {
      entry.postData = result.postData.slice(0, limits.maxBody);
      touch(entry);
    }, () => {});
  }
}

function trimInitiator(item) {
  if (!item) return undefined;
  const stack = [];
  let node = item.stack;
  while (node && stack.length < limits.maxStack) {
    for (const frame of node.callFrames ?? []) if (stack.length < limits.maxStack) stack.push({ functionName: frame.functionName, url: frame.url, lineNumber: frame.lineNumber, columnNumber: frame.columnNumber });
    node = node.parent;
  }
  return { type: item.type, url: item.url, lineNumber: item.lineNumber, columnNumber: item.columnNumber, stack };
}

function applyResponse(entry, response) {
  Object.assign(entry, {
    status: response.status, statusText: response.statusText, responseHeaders: response.headers ?? {}, mimeType: response.mimeType, protocol: response.protocol, remoteIP: response.remoteIPAddress,
    remotePort: response.remotePort, timing: response.timing, fromCache: entry.fromCache || !!response.fromDiskCache || !!response.fromServiceWorker || !!response.fromPrefetchCache, connectionReused: response.connectionReused,
  });
  if (response.fromServiceWorker) entry.cache = "serviceworker";
  else if (response.fromPrefetchCache) entry.cache = "prefetch";
  else if (response.fromDiskCache) entry.cache = "disk";
}

async function fetchBody(session, entry) {
  if (settings.bodies === "none" || session.bytes >= limits.maxBytes || entry.size > limits.maxBody || entry.status === 204 || (entry.status >= 300 && entry.status < 400)) return;
  const mime = (entry.mimeType ?? "").toLowerCase();
  if (settings.bodies === "text" && !textTypes.some((type) => mime.includes(type))) return;
  try {
    const result = await chrome.debugger.sendCommand({ tabId: session.tabId }, "Network.getResponseBody", { requestId: entry.requestId });
    if (result.body.length > limits.maxBody * 2) return;
    entry.body = result.body;
    entry.base64 = !!result.base64Encoded;
    session.bytes += result.body.length;
  } catch {
    return;
  }
}

async function refreshMeta(session) {
  const target = (await chrome.debugger.getTargets()).find((item) => item.tabId === session.tabId);
  if (!target) return;
  Object.assign(session, { title: target.title || session.title, url: target.url || session.url });
  save();
  announce();
}

function beginSocket(session, params) {
  const key = `${session.tabId}:${params.requestId}:0`;
  const entry = { key, tabId: session.tabId, requestId: params.requestId, url: params.url, method: "GET", requestHeaders: {}, resourceType: "WebSocket", initiator: params.initiator?.url ?? params.initiator?.type, startedAt: Date.now(), status: 0, size: 0 };
  session.entries.set(key, entry);
  session.live.set(params.requestId, key);
  trim(session);
  touch(entry);
}

async function handle(tabId, method, params) {
  await ready;
  const session = sessions.get(tabId);
  if (!session?.recording) return;
  if (method === "Page.domContentEventFired") {
    session.events = { ...session.events, dcl: params.timestamp };
    return announce();
  }
  if (method === "Page.loadEventFired") {
    session.events = { ...session.events, load: params.timestamp };
    return announce();
  }
  const entry = params.requestId ? current(session, params.requestId) : null;
  if (method === "Network.requestWillBeSent") return begin(session, params);
  if (method === "Network.webSocketCreated") return beginSocket(session, params);
  if (!entry) return;
  if (method === "Network.requestWillBeSentExtraInfo") {
    entry.requestHeaders = { ...entry.requestHeaders, ...params.headers };
    const blocked = (params.associatedCookies ?? []).filter((item) => item.blockedReasons?.length).map((item) => ({ name: item.cookie?.name, reasons: item.blockedReasons }));
    if (blocked.length) entry.blockedRequestCookies = blocked;
  }
  else if (method === "Network.responseReceived") {
    applyResponse(entry, params.response);
    if (params.type) entry.resourceType = params.type;
  } else if (method === "Network.responseReceivedExtraInfo") {
    entry.responseHeaders = { ...entry.responseHeaders, ...params.headers };
    if (!entry.status) entry.status = params.statusCode;
    const blocked = (params.blockedCookies ?? []).map((item) => ({ name: item.cookie?.name ?? String(item.cookieLine ?? "").split("=")[0], reasons: item.blockedReasons }));
    if (blocked.length) entry.blockedResponseCookies = blocked;
  } else if (method === "Network.dataReceived") {
    entry.size = (entry.size ?? 0) + (params.encodedDataLength || params.dataLength);
    entry.resourceSize = (entry.resourceSize ?? 0) + params.dataLength;
  } else if (method === "Network.requestServedFromCache") {
    entry.fromCache = true;
    entry.cache = "memory";
  } else if (method === "Network.eventSourceMessageReceived") {
    entry.frames = entry.frames ?? [];
    if (entry.frames.length < limits.maxFrames) entry.frames.push({ event: params.eventName, id: params.eventId, time: params.timestamp, data: String(params.data).slice(0, limits.framePreview) });
  }
  else if (method === "Network.loadingFinished") {
    entry.finished = params.timestamp;
    if (params.encodedDataLength) entry.size = params.encodedDataLength;
    entry.done = true;
    await fetchBody(session, entry);
    if (entry.resourceType === "Document") {
      refreshMeta(session);
      setTimeout(() => refreshMeta(session), 1000);
    }
  } else if (method === "Network.loadingFailed") {
    Object.assign(entry, { failed: true, error: params.errorText || params.blockedReason || "", finished: params.timestamp, done: true, blocked: !!params.blockedReason });
  } else if (method === "Network.webSocketWillSendHandshakeRequest") Object.assign(entry, { requestHeaders: params.request.headers ?? {}, started: params.timestamp, startedAt: (params.wallTime ?? Date.now() / 1000) * 1000 });
  else if (method === "Network.webSocketHandshakeResponseReceived") applyResponse(entry, params.response);
  else if (method === "Network.webSocketFrameSent" || method === "Network.webSocketFrameReceived") {
    entry.frames = entry.frames ?? [];
    if (entry.frames.length < limits.maxFrames) entry.frames.push({ sent: method.endsWith("Sent"), time: params.timestamp, opcode: params.response.opcode, data: String(params.response.payloadData).slice(0, limits.framePreview) });
  } else if (method === "Network.webSocketClosed") {
    entry.finished = params.timestamp;
    entry.done = true;
  } else return;
  touch(entry);
}

chrome.debugger.onEvent.addListener((source, method, params) => {
  if (source.tabId === undefined || !(method.startsWith("Network.") || method.startsWith("Page."))) return;
  queue = queue.then(() => handle(source.tabId, method, params)).catch(() => {});
});

chrome.debugger.onDetach.addListener((source) => {
  const session = sessions.get(source.tabId);
  if (!session) return;
  session.recording = false;
  announce();
});

chrome.tabs.onRemoved.addListener((tabId) => {
  const session = sessions.get(tabId);
  if (!session) return;
  session.recording = false;
  session.closed = true;
  announce();
});

async function start(tabId) {
  await ready;
  const tab = await chrome.tabs.get(tabId);
  const session = sessions.get(tabId) ?? createSession(tab);
  try {
    await chrome.debugger.attach({ tabId }, PROTOCOL);
  } catch (error) {
    if (!/already attached/i.test(error.message)) throw error;
  }
  await chrome.debugger.sendCommand({ tabId }, "Network.enable", { maxTotalBufferSize: limits.buffer, maxResourceBufferSize: limits.maxBody });
  await chrome.debugger.sendCommand({ tabId }, "Page.enable").catch(() => {});
  await condition(tabId);
  Object.assign(session, { recording: true, closed: false });
  await refreshMeta(session);
}

async function condition(tabId) {
  const send = (method, params) => chrome.debugger.sendCommand({ tabId }, method, params).catch(() => {});
  const slow = throttles.find((item) => item.id === settings.throttle) ?? throttles[0];
  await send("Network.setCacheDisabled", { cacheDisabled: !!settings.disableCache });
  await send("Network.emulateNetworkConditions", { offline: !!slow.offline, latency: slow.latency ?? 0, downloadThroughput: slow.download ?? -1, uploadThroughput: slow.upload ?? -1 });
  await send("Network.setBlockedURLs", { urls: settings.blocked });
}

async function stop(tabId) {
  const session = sessions.get(tabId);
  if (!session) return;
  session.recording = false;
  await chrome.debugger.detach({ tabId }).catch(() => {});
  announce();
}

async function clear(tabId) {
  const session = sessions.get(tabId);
  if (!session) return;
  wipe(session);
  save();
  broadcast({ type: "cleared", tabId });
  announce();
}

async function discard(tabId) {
  await stop(tabId);
  await clear(tabId);
  sessions.delete(tabId);
  await flush();
  await transact(["sessions"], "readwrite", (metas) => metas.delete(tabId)).catch(() => {});
  announce();
}

function findings(entry, query, options) {
  const found = [];
  const test = options.regex ? new RegExp(query, options.caseSensitive ? "" : "i") : null;
  const lower = options.caseSensitive ? query : query.toLowerCase();
  const look = (where, text) => {
    if (typeof text !== "string" || !text) return;
    const at = test ? text.search(test) : (options.caseSensitive ? text : text.toLowerCase()).indexOf(lower);
    if (at < 0) return;
    const from = Math.max(0, at - limits.snippet / 2);
    found.push({ key: entry.key, where, snippet: text.slice(from, from + limits.snippet + query.length) });
  };
  look("url", entry.url);
  for (const [name, value] of Object.entries(entry.requestHeaders ?? {})) look("requestHeader", `${name}: ${value}`);
  for (const [name, value] of Object.entries(entry.responseHeaders ?? {})) look("responseHeader", `${name}: ${value}`);
  look("requestBody", entry.postData);
  if (entry.body !== undefined && !entry.base64) look("responseBody", entry.body);
  for (const frame of entry.frames ?? []) look("message", frame.data);
  return found;
}

function search(message) {
  const session = sessions.get(message.tabId);
  const results = [];
  if (!session || !message.query) return { results, more: false };
  for (const entry of session.entries.values()) {
    results.push(...findings(entry, message.query, message.options ?? {}));
    if (results.length > limits.maxResults) break;
  }
  return { results: results.slice(0, limits.maxResults), more: results.length > limits.maxResults };
}

async function importSession(message) {
  await ready;
  const id = Math.min(0, ...sessions.keys()) - 1;
  const session = { tabId: id, title: message.title, url: message.url ?? "", startedAt: Date.now(), recording: false, closed: true, imported: true, entries: new Map(), live: new Map(), redirects: new Map(), bytes: 0, events: message.events ?? {} };
  message.entries.slice(0, limits.maxEntries).forEach((entry, index) => {
    const key = `${id}:import:${index}`;
    session.entries.set(key, { ...entry, key, tabId: id, requestId: String(index) });
    session.bytes += entry.body?.length ?? 0;
    dirty.add(key);
  });
  sessions.set(id, session);
  save();
  announce();
  return id;
}

async function replay(message) {
  const session = sessions.get(message.tabId);
  const entry = session?.entries.get(message.key);
  if (!session?.recording || !entry) throw new Error("recording");
  const headers = Object.fromEntries(Object.entries(entry.requestHeaders ?? {}).filter(([name]) => !name.startsWith(":") && !/^(sec-|proxy-)/i.test(name) && !forbiddenHeaders.includes(name.toLowerCase())));
  const init = { method: entry.method, headers, credentials: "include", cache: "no-store" };
  if (entry.postData !== undefined && !["GET", "HEAD"].includes(entry.method)) init.body = entry.postData;
  const result = await chrome.debugger.sendCommand({ tabId: message.tabId }, "Runtime.evaluate", { expression: `fetch(${JSON.stringify(entry.url)}, ${JSON.stringify(init)}).then((response) => response.status)`, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description?.split("\n")[0] ?? result.exceptionDetails.text);
  return result.result.value;
}

async function clearCache() {
  const target = [...sessions.values()].find((item) => item.recording);
  if (!target) throw new Error("recording");
  await chrome.debugger.sendCommand({ tabId: target.tabId }, "Network.clearBrowserCache");
}

async function applyAll() {
  for (const session of sessions.values()) if (session.recording) await condition(session.tabId);
}

function validSettings(input) {
  const out = {};
  if (bodyModes.includes(input.bodies)) out.bodies = input.bodies;
  if (typeof input.keepLog === "boolean") out.keepLog = input.keepLog;
  if (typeof input.disableCache === "boolean") out.disableCache = input.disableCache;
  if (throttles.some((item) => item.id === input.throttle)) out.throttle = input.throttle;
  if (Array.isArray(input.blocked)) out.blocked = input.blocked.filter((item) => typeof item === "string" && item.length > 0 && item.length <= 300).slice(0, 100);
  return out;
}

async function answer(message) {
  await ready;
  if (message.type === "state") return { settings, sessions: [...sessions.values()].map(sessionSummary) };
  if (message.type === "list") return [...(sessions.get(message.tabId)?.entries.values() ?? [])].map(summary);
  if (message.type === "entry") return sessions.get(message.tabId)?.entries.get(message.key) ?? null;
  if (message.type === "export") return { session: sessionSummary(sessions.get(message.tabId)), entries: [...sessions.get(message.tabId).entries.values()] };
  if (message.type === "start") return start(message.tabId);
  if (message.type === "stop") return stop(message.tabId);
  if (message.type === "clear") return clear(message.tabId);
  if (message.type === "discard") return discard(message.tabId);
  if (message.type === "settings") {
    settings = { ...settings, ...validSettings(message.settings ?? {}) };
    await chrome.storage.local.set({ settings });
    await applyAll();
    return settings;
  }
  if (message.type === "search") return search(message);
  if (message.type === "media") return { candidates: await finder.list(message.tabId), page: await chrome.tabs.get(message.tabId).then((tab) => ({ title: tab.title ?? "", url: tab.url ?? "" }), () => ({ title: "", url: "" })) };
  if (message.type === "import") return importSession(message);
  if (message.type === "replay") return replay(message);
  if (message.type === "clearCache") return clearCache();
  throw new Error("unknown request");
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return false;
  answer(message).then((value) => respond({ value }), (error) => respond({ error: error.message }));
  return true;
});

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

finder.onFound((tabId) => broadcast({ type: "media", tabId }));

chrome.runtime.onConnect.addListener((port) => {
  if (port.sender?.id !== chrome.runtime.id) return port.disconnect();
  ports.add(port);
  port.onDisconnect.addListener(() => ports.delete(port));
});

