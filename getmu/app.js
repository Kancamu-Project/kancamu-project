import { toolsmu, i18n, popups, account, settings, urlState, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);

const { element, icon, formatSize } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "filters", "folder-button", "folder-label", "add-form", "add-input", "add-button", "pause-all", "resume-all", "clear-done", "list-area", "downloads",
  "empty-state", "offline-button", "status", "account-button", "torrent-input", "torrent-button", "drop",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, limits, torrent, linkPattern, filters, stateIcons, stateTones, pausable, resumable, cancellable, removable, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("getmu", defaults);
const pick = (items, id) => items.find((item) => item.id === id) ?? items[0];

const state = {
  phase: "connecting",
  token: "",
  since: 0,
  folder: null,
  items: [],
  rows: new Map(),
  filter: pick(filters, urlState.get("f")).id,
};

const linkRegex = new RegExp(linkPattern, "i");
const pad = (value) => String(value).padStart(2, "0");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const bytes = (value) => formatSize(value);
const percent = (item) => (item.size ? Math.min(100, (item.done / item.size) * 100) : 0);

function duration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return limits.unknownEta;
  const whole = Math.round(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  return `${hours}:${pad(minutes)}:${pad(whole % 60)}`;
}

async function request(path, { method = "GET", body, timeout = api.requestMs, auth = true } = {}) {
  const url = new URL(`/${api.name}${path}`, toolsmu.url);
  const headers = {};
  if (method === "POST") headers["Content-Type"] = "application/json";
  if (auth && state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(url, { method, headers, body: method === "POST" ? JSON.stringify(body ?? {}) : undefined, signal: AbortSignal.timeout(timeout) });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    state.token = "";
    throw Object.assign(new Error(data.error ?? "401"), { auth: true });
  }
  if (!response.ok) throw new Error(data.error ?? String(response.status));
  return data;
}

const call = (path, body, timeout) => request(path, { method: "POST", body, timeout });
const magnetic = (url) => /^magnet:/i.test(url);

function visible(item) {
  const states = pick(filters, state.filter).states;
  return !states.length || states.includes(item.state);
}

function press(button, work) {
  button.type = "button";
  button.addEventListener("click", work);
  return button;
}

function tool(glyph, key, work) {
  const button = element("button", "square ghost");
  button.append(icon(glyph));
  button.dataset.tooltip = tr(key);
  button.setAttribute("aria-label", tr(key));
  return press(button, work);
}

async function act(path, id) {
  try {
    await call(path, { id });
  } catch (error) {
    popups.toast(error.message, { kind: "error" });
  }
}

async function cancel(item) {
  if (item.state !== "failed" && !(await popups.ask({ title: tr("cancel.title"), text: tr("cancel.text"), ok: tr("cancel.ok") }))) return;
  act("/cancel", item.id);
}

function buildRow(item) {
  const row = element("div", "download");
  const mark = element("span", "download-mark");
  const name = element("span", "download-name selectable");
  const meter = element("div", "progress");
  const fill = element("div", "progress-fill");
  meter.append(fill);
  meter.setAttribute("role", "progressbar");
  const meta = element("div", "download-meta");
  const body = element("div", "download-body");
  body.append(name, meter, meta);
  const actions = element("div", "download-actions");
  const buttons = {
    pause: tool("pause", "action.pause", () => act("/pause", Number(row.dataset.id))),
    resume: tool("play", "action.resume", () => act("/resume", Number(row.dataset.id))),
    open: tool("folder-open", "action.open", () => act("/open", Number(row.dataset.id))),
    cancel: tool("close", "action.cancel", () => cancel(state.items.find((entry) => String(entry.id) === row.dataset.id))),
    remove: tool("trash", "action.remove", () => act("/remove", Number(row.dataset.id))),
  };
  actions.append(...Object.values(buttons));
  row.append(mark, body, actions);
  row.dataset.id = String(item.id);
  return { row, mark, name, meter, fill, meta, buttons, glyph: "", resumeKey: "" };
}

function metaParts(item) {
  const parts = [];
  if (item.state === "failed") return [element("span", "download-error selectable", item.error)];
  const total = item.size ? bytes(item.size) : "";
  if (item.state === "done") {
    parts.push(total || bytes(item.done), tr("state.done"));
    if (item.kind === "torrent" && item.uploaded) parts.push(tr("row.uploaded", { size: bytes(item.uploaded) }));
    if (item.kind === "torrent" && item.upload_speed) parts.push(tr("row.upload", { speed: bytes(item.upload_speed) }));
    return parts.map((text) => element("span", "", text));
  }
  if (item.size) parts.push(tr("row.of", { done: bytes(item.done), total }));
  else parts.push(item.done ? bytes(item.done) : tr("row.unknown"));
  if (item.state === "running") {
    if (item.speed) parts.push(tr("row.speed", { speed: bytes(item.speed) }));
    if (item.upload_speed) parts.push(tr("row.upload", { speed: bytes(item.upload_speed) }));
    if (item.size && item.speed) parts.push(tr("row.eta", { time: duration((item.size - item.done) / item.speed) }));
    if (item.connections > 1) parts.push(tr("row.parts", { count: i18n.number(item.connections) }));
  } else {
    parts.push(tr(`state.${item.state}`));
  }
  return parts.map((text) => (typeof text === "string" ? element("span", "", text) : text));
}

function updateRow(entry, item) {
  const { row, mark, name, meter, fill, meta, buttons } = entry;
  row.dataset.state = item.state;
  if (entry.glyph !== stateIcons[item.state]) {
    entry.glyph = stateIcons[item.state];
    mark.replaceChildren(icon(entry.glyph));
  }
  name.textContent = item.name;
  name.title = item.url;
  const shown = item.state !== "done" && item.state !== "failed" && !!item.size;
  meter.classList.toggle("hidden", !shown);
  fill.style.width = `${percent(item)}%`;
  meter.setAttribute("aria-valuenow", String(Math.round(percent(item))));
  meta.replaceChildren(...metaParts(item));
  buttons.pause.classList.toggle("hidden", !pausable.includes(item.state));
  buttons.resume.classList.toggle("hidden", !resumable.includes(item.state));
  buttons.cancel.classList.toggle("hidden", !cancellable.includes(item.state));
  buttons.remove.classList.toggle("hidden", !removable.includes(item.state));
  buttons.open.classList.toggle("hidden", item.state !== "done");
  const label = tr(item.state === "failed" ? "action.retry" : "action.resume");
  if (entry.resumeKey !== label) {
    entry.resumeKey = label;
    buttons.resume.dataset.tooltip = label;
    buttons.resume.setAttribute("aria-label", label);
  }
}

function renderFilters() {
  const nodes = filters.map((filter) => {
    const count = state.items.filter((item) => !filter.states.length || filter.states.includes(item.state)).length;
    const button = element("button", `sidebar-item${filter.id === state.filter ? " on" : ""}`);
    button.append(icon(filter.icon), element("span", "", tr(`filter.${filter.id}`)), element("span", "filter-count", i18n.number(count)));
    return press(button, () => {
      state.filter = filter.id;
      urlState.set({ f: filter.id === filters[0].id ? "" : filter.id });
      renderFilters();
      renderList();
    });
  });
  els.filters.replaceChildren(...nodes);
}

function renderEmpty(shown) {
  const connecting = state.phase === "connecting";
  const offline = state.phase === "offline";
  els.emptyState.classList.toggle("hidden", shown);
  els.offlineButton.classList.toggle("hidden", !offline);
  if (connecting) {
    els.emptyState.heading = tr("offline.waiting");
    els.emptyState.text = "";
  } else if (offline) {
    els.emptyState.heading = tr("offline.title");
    els.emptyState.text = tr("offline.text");
  } else if (state.items.length) {
    els.emptyState.heading = tr("empty.filter");
    els.emptyState.text = tr("empty.filterText");
  } else {
    els.emptyState.heading = tr("empty.none");
    els.emptyState.text = tr("empty.noneText");
  }
}

function renderList() {
  const shown = state.phase === "ready" ? [...state.items].reverse().filter(visible) : [];
  const alive = new Set(shown.map((item) => item.id));
  for (const [id, entry] of state.rows) {
    if (!alive.has(id)) {
      entry.row.remove();
      state.rows.delete(id);
    }
  }
  const nodes = shown.map((item) => {
    let entry = state.rows.get(item.id);
    if (!entry) {
      entry = buildRow(item);
      state.rows.set(item.id, entry);
    }
    updateRow(entry, item);
    return entry.row;
  });
  const same = nodes.length === els.downloads.children.length && nodes.every((node, index) => els.downloads.children[index] === node);
  if (!same) els.downloads.replaceChildren(...nodes);
  renderEmpty(nodes.length > 0);
  const speed = state.items.reduce((sum, item) => sum + (item.state === "running" ? item.speed : 0), 0);
  const ready = state.phase === "ready";
  say(ready ? tr(speed ? "status.summary" : "status.idle", { count: i18n.number(state.items.length), speed: bytes(speed) }) : state.phase === "offline" ? tr("offline.hint") : "");
  const has = (states) => state.items.some((item) => states.includes(item.state));
  els.pauseAll.disabled = !has(pausable);
  els.resumeAll.disabled = !has(resumable);
  els.clearDone.disabled = !has(pick(filters, "done").states);
}

function renderFolder() {
  const name = state.folder ? state.folder.split(/[\\/]/).filter(Boolean).pop() ?? state.folder : tr("folder.choose");
  els.folderLabel.textContent = name;
  els.folderButton.title = state.folder ? tr("folder.current", { folder: state.folder }) : tr("folder.choose");
  els.folderButton.classList.toggle("hidden", state.phase !== "ready");
}

function renderAll() {
  renderFolder();
  renderFilters();
  renderList();
}

function apply(data) {
  state.since = data.counter;
  state.folder = data.folder;
  state.items = data.items;
  renderAll();
}

async function pushSettings() {
  const { maxActive, connections, limit, seed } = preferences();
  await call("/settings", { max_active: Number(maxActive), connections: Number(connections), limit_kb: Number(limit), seed: !!seed });
}

async function session() {
  for (;;) {
    try {
      const info = await request("/ping", { auth: false });
      if (info?.name !== api.name) throw new Error("not here");
      if (!state.token) state.token = (await request("/pair", { method: "POST", auth: false })).token;
      await pushSettings();
      if (state.phase !== "ready") {
        state.phase = "ready";
        popups.toast(tr("offline.connected"), { kind: "success" });
      }
      for (;;) apply(await call("/state", { since: state.since, wait: api.waitMs }, api.timeoutMs));
    } catch (error) {
      if (!error.auth) state.phase = "offline";
      state.since = 0;
      renderAll();
      await sleep(error.auth ? 0 : api.pollMs);
    }
  }
}

function linksOf(text) {
  return text.split(/\s+/).filter((part) => linkRegex.test(part));
}

function base64Of(buffer) {
  const view = new Uint8Array(buffer);
  let text = "";
  for (let start = 0; start < view.length; start += 0x8000) text += String.fromCharCode(...view.subarray(start, start + 0x8000));
  return btoa(text);
}

async function confirmTorrent() {
  return !preferences().torrentAsk || popups.ask({ title: tr("torrent.title"), text: tr("torrent.text"), ok: tr("torrent.ok") });
}

async function ready() {
  if (state.phase !== "ready") {
    popups.toast(tr("offline.drop"), { kind: "warning" });
    return false;
  }
  if (!state.folder) {
    popups.toast(tr("folder.none"), { kind: "warning" });
    chooseFolder();
    return false;
  }
  return true;
}

async function addTorrentFiles(files) {
  const chosen = [];
  for (const file of files) {
    if (!file.name.toLowerCase().endsWith(torrent.extension)) popups.toast(tr("torrent.bad", { name: file.name }), { kind: "warning" });
    else if (file.size > limits.torrentBytes) popups.toast(tr("torrent.big", { name: file.name }), { kind: "warning" });
    else chosen.push(file);
  }
  if (!chosen.length || !(await ready()) || !(await confirmTorrent())) return;
  for (const file of chosen) {
    try {
      await call("/add-file", { file: base64Of(await file.arrayBuffer()) });
    } catch (error) {
      popups.toast(tr("torrent.failed", { message: error.message }), { kind: "error" });
    }
  }
}

async function chooseFolder() {
  const box = element("div", "explorer");
  const bar = element("div", "explorer-bar");
  const path = element("span", "explorer-path");
  const list = element("div", "explorer-list scroll-area");
  let current = "";
  let parent = null;
  const up = tool("arrow-up", "explorer.up", () => show(parent ?? ""));
  const use = element("button", "primary");
  use.append(icon("check"), element("span", "", tr("explorer.use")));
  press(use, async () => {
    try {
      const done = await call("/folder", { path: current });
      popups.toast(tr("explorer.chosen", { folder: done.folder }));
      box.closest("dialog")?.close();
    } catch (error) {
      popups.toast(tr("explorer.failed", { message: error.message }), { kind: "error" });
    }
  });
  async function show(target) {
    try {
      const data = await call("/browse", { path: target });
      current = data.path;
      parent = data.parent;
      up.disabled = !current;
      use.disabled = !current;
      path.textContent = current || tr("explorer.places");
      const entries = current ? data.entries : data.places;
      const rows = entries.map((entry) => {
        const button = element("button", "ghost");
        button.append(icon("folder"), element("span", "", entry.name));
        button.title = entry.path;
        return press(button, () => show(entry.path));
      });
      list.replaceChildren(...(rows.length ? rows : [element("span", "hint", tr("explorer.empty"))]));
      list.scrollTop = 0;
    } catch (error) {
      popups.toast(tr("explorer.failed", { message: error.message }), { kind: "error" });
    }
  }
  bar.append(up, path);
  box.append(bar, list, use);
  popups.sheet({ title: tr("explorer.title"), node: box, side: "bottom" });
  show(state.folder ?? "");
}

async function addLinks(event) {
  event.preventDefault();
  const links = linksOf(els.addInput.value);
  if (!links.length) return popups.toast(tr("add.none"), { kind: "warning" });
  if (!(await ready())) return;
  if (links.some(magnetic) && !(await confirmTorrent())) return;
  let added = 0;
  for (const url of links) {
    try {
      await call("/add", { url }, magnetic(url) ? api.addMs : undefined);
      added++;
    } catch (error) {
      popups.toast(tr("add.failed", { message: error.message }), { kind: "error" });
    }
  }
  if (added) {
    els.addInput.value = "";
    popups.toast(tr("add.added", { count: i18n.number(added) }));
  }
}

async function everyone(states, path) {
  for (const item of state.items.filter((entry) => states.includes(entry.state))) await act(path, item.id);
}

async function showCommand() {
  if (!(await popups.ask({ title: tr("offline.title"), text: tr("offline.paste"), code: toolsmu.command, ok: tr("offline.copy") }))) return;
  try {
    await navigator.clipboard.writeText(toolsmu.command);
    popups.toast(tr("offline.copied"));
  } catch (error) {
    popups.toast(error.message, { kind: "error" });
  }
}

let dragging = 0;
const carries = (event) => [...(event.dataTransfer?.types ?? [])].some((type) => type === "Files" || type === "text/uri-list" || type === "text/plain");
document.addEventListener("dragenter", (event) => {
  if (!carries(event)) return;
  dragging++;
  els.drop.classList.remove("hidden");
});
document.addEventListener("dragleave", () => {
  dragging = Math.max(0, dragging - 1);
  if (!dragging) els.drop.classList.add("hidden");
});
document.addEventListener("dragover", (event) => {
  if (carries(event)) event.preventDefault();
});
document.addEventListener("drop", async (event) => {
  if (!carries(event)) return;
  event.preventDefault();
  dragging = 0;
  els.drop.classList.add("hidden");
  const files = [...(event.dataTransfer.files ?? [])];
  if (files.length) return addTorrentFiles(files);
  const links = linksOf(event.dataTransfer.getData("text/uri-list") || event.dataTransfer.getData("text/plain"));
  if (links.length) {
    els.addInput.value = links.join("\n");
    els.addForm.requestSubmit();
  }
});
els.torrentButton.addEventListener("click", () => els.torrentInput.click());
els.torrentInput.addEventListener("change", () => {
  const files = [...els.torrentInput.files];
  els.torrentInput.value = "";
  addTorrentFiles(files);
});
els.addForm.addEventListener("submit", addLinks);
els.folderButton.addEventListener("click", chooseFolder);
els.offlineButton.addEventListener("click", showCommand);
els.pauseAll.addEventListener("click", () => everyone(pausable, "/pause"));
els.resumeAll.addEventListener("click", () => everyone(resumable, "/resume"));
els.clearDone.addEventListener("click", () => everyone(pick(filters, "done").states, "/remove"));

settings.onChange("getmu", defaults, () => {
  if (state.phase === "ready") pushSettings().catch((error) => popups.toast(error.message, { kind: "error" }));
});
i18n.onChange(() => {
  for (const entry of state.rows.values()) entry.row.remove();
  state.rows.clear();
  renderAll();
});

account.bind(els.accountButton);
renderAll();
session();
