const PROTOCOLS = { h2: "HTTP/2.0", h3: "HTTP/3.0", "http/1.1": "HTTP/1.1", "http/1.0": "HTTP/1.0" };

const pairs = (headers) => Object.entries(headers ?? {}).flatMap(([name, value]) => String(value).split("\n").map((part) => ({ name, value: part })));
const header = (headers, name) => Object.entries(headers ?? {}).find(([key]) => key.toLowerCase() === name)?.[1] ?? "";
const total = (entry) => (entry.finished && entry.started ? (entry.finished - entry.started) * 1000 : -1);
const addressOf = (url) => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

export function phases(entry) {
  const time = entry.timing;
  const all = total(entry);
  if (!time) return { blocked: -1, dns: -1, connect: -1, ssl: -1, send: 0, wait: Math.max(0, all), receive: 0, total: all };
  const span = (from, to) => (from >= 0 && to >= 0 ? to - from : -1);
  const ssl = span(time.sslStart, time.sslEnd);
  const connect = span(time.connectStart, time.connectEnd);
  const first = [time.dnsStart, time.connectStart, time.sendStart].find((value) => value >= 0) ?? 0;
  return {
    blocked: Math.max(0, first),
    dns: span(time.dnsStart, time.dnsEnd),
    connect: connect >= 0 && ssl >= 0 ? connect - ssl : connect,
    ssl,
    send: Math.max(0, span(time.sendStart, time.sendEnd)),
    wait: Math.max(0, span(time.sendEnd, time.receiveHeadersEnd)),
    receive: all >= 0 ? Math.max(0, all - time.receiveHeadersEnd) : -1,
    total: all,
  };
}

function harEntry(entry) {
  const timings = phases(entry);
  const address = addressOf(entry.url);
  const content = { size: entry.size ?? 0, mimeType: entry.mimeType ?? "" };
  if (entry.body !== undefined) {
    content.text = entry.body;
    if (entry.base64) content.encoding = "base64";
  }
  const request = {
    method: entry.method,
    url: entry.url,
    httpVersion: PROTOCOLS[entry.protocol] ?? entry.protocol ?? "HTTP/1.1",
    cookies: [],
    headers: pairs(entry.requestHeaders),
    queryString: address ? [...address.searchParams].map(([name, value]) => ({ name, value })) : [],
    headersSize: -1,
    bodySize: entry.postData?.length ?? 0,
  };
  if (entry.postData !== undefined) request.postData = { mimeType: header(entry.requestHeaders, "content-type"), text: entry.postData };
  return {
    startedDateTime: new Date(entry.startedAt).toISOString(),
    time: Math.max(0, timings.total),
    request,
    response: {
      status: entry.status ?? 0,
      statusText: entry.statusText ?? "",
      httpVersion: PROTOCOLS[entry.protocol] ?? entry.protocol ?? "HTTP/1.1",
      cookies: [],
      headers: pairs(entry.responseHeaders),
      content,
      redirectURL: header(entry.responseHeaders, "location"),
      headersSize: -1,
      bodySize: entry.size ?? -1,
    },
    cache: {},
    timings: { blocked: timings.blocked, dns: timings.dns, connect: timings.connect, ssl: timings.ssl, send: timings.send, wait: timings.wait, receive: timings.receive },
    serverIPAddress: entry.remoteIP ?? "",
    connection: entry.remotePort ? String(entry.remotePort) : "",
    _resourceType: entry.resourceType,
    _fromCache: !!entry.fromCache,
    ...(entry.failed ? { _error: entry.error } : {}),
    ...(entry.frames ? { _webSocketMessages: entry.frames.map((frame) => ({ type: frame.sent ? "send" : "receive", time: frame.time, opcode: frame.opcode, data: frame.data })) } : {}),
  };
}

export const buildHar = (entries, creator) => ({ log: { version: "1.2", creator, entries: [...entries].sort((first, second) => first.startedAt - second.startedAt).map(harEntry) } });

export const buildJson = (data, creator) => ({ format: "extmu", creator, exportedAt: new Date().toISOString(), session: data.session, entries: data.entries });

const cell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
export function buildCsv(entries) {
  const head = ["started", "method", "status", "type", "mime", "bytes", "milliseconds", "from_cache", "error", "url"];
  const rows = [...entries].sort((first, second) => first.startedAt - second.startedAt).map((entry) => [
    new Date(entry.startedAt).toISOString(), entry.method, entry.status, entry.resourceType, entry.mimeType ?? "", entry.size ?? 0, Math.round(Math.max(0, total(entry))), entry.fromCache ? "yes" : "no", entry.error ?? "", entry.url,
  ]);
  return [head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function bodyBlob(entry) {
  const type = entry.mimeType || "application/octet-stream";
  if (!entry.base64) return new Blob([entry.body], { type });
  const binary = atob(entry.body);
  return new Blob([Uint8Array.from(binary, (character) => character.charCodeAt(0))], { type });
}

const TYPES = { "text/html": "Document", "text/css": "Stylesheet", "application/javascript": "Script", "text/javascript": "Script", "application/json": "Fetch" };
const guessType = (mime) => TYPES[mime] ?? (mime.startsWith("image/") ? "Image" : mime.startsWith("font/") || mime.includes("font") ? "Font" : mime.startsWith("video/") || mime.startsWith("audio/") ? "Media" : "Other");

function timingOf(timings) {
  const have = (value) => Number.isFinite(value) && value >= 0;
  let cursor = have(timings.blocked) ? timings.blocked : 0;
  const timing = { dnsStart: -1, dnsEnd: -1, connectStart: -1, connectEnd: -1, sslStart: -1, sslEnd: -1 };
  if (have(timings.dns)) {
    timing.dnsStart = cursor;
    cursor += timings.dns;
    timing.dnsEnd = cursor;
  }
  if (have(timings.connect)) {
    timing.connectStart = cursor;
    cursor += timings.connect;
    if (have(timings.ssl)) {
      timing.sslStart = cursor;
      cursor += timings.ssl;
      timing.sslEnd = cursor;
    }
    timing.connectEnd = cursor;
  }
  timing.sendStart = cursor;
  cursor += have(timings.send) ? timings.send : 0;
  timing.sendEnd = cursor;
  cursor += have(timings.wait) ? timings.wait : 0;
  timing.receiveHeadersEnd = cursor;
  return timing;
}

const headerObject = (list) => {
  const out = {};
  for (const item of Array.isArray(list) ? list : []) if (typeof item?.name === "string") out[item.name] = out[item.name] === undefined ? String(item.value ?? "") : `${out[item.name]}\n${item.value ?? ""}`;
  return out;
};

export function parseHar(text, limit) {
  if (typeof text !== "string" || text.length > limit) throw new Error("size");
  const entries = JSON.parse(text)?.log?.entries;
  if (!Array.isArray(entries)) throw new Error("log.entries");
  const out = [];
  for (const item of entries) {
    const url = item?.request?.url;
    if (typeof url !== "string" || url.length > 8192) continue;
    const startedAt = Date.parse(item.startedDateTime);
    if (!Number.isFinite(startedAt)) continue;
    const mime = String(item.response?.content?.mimeType ?? "").split(";")[0].toLowerCase();
    const started = startedAt / 1000;
    const time = Number.isFinite(item.time) && item.time > 0 ? item.time : 0;
    const content = item.response?.content ?? {};
    const failed = !item.response?.status && !!item._error;
    out.push({
      url, method: String(item.request.method ?? "GET"), requestHeaders: headerObject(item.request.headers), postData: item.request.postData?.text, hasPostData: item.request.postData?.text !== undefined,
      resourceType: typeof item._resourceType === "string" ? item._resourceType : guessType(mime), startedAt, started, finished: started + time / 1000, status: Number(item.response?.status) || 0,
      statusText: String(item.response?.statusText ?? ""), responseHeaders: headerObject(item.response?.headers), mimeType: mime, protocol: String(item.response?.httpVersion ?? "").toLowerCase().replace("http/2.0", "h2").replace("http/3.0", "h3"),
      size: item.response?.bodySize > 0 ? item.response.bodySize : Math.max(0, content.size ?? 0), resourceSize: Math.max(0, content.size ?? 0), body: typeof content.text === "string" ? content.text : undefined,
      base64: content.encoding === "base64", remoteIP: item.serverIPAddress || undefined, timing: item.timings ? timingOf(item.timings) : undefined, fromCache: !!item._fromCache, failed, error: failed ? item._error : undefined,
      frames: Array.isArray(item._webSocketMessages) ? item._webSocketMessages.map((frame) => ({ sent: frame.type === "send", time: Number(frame.time) || started, opcode: frame.opcode, data: String(frame.data ?? "") })) : undefined,
      done: true,
    });
  }
  return out;
}
