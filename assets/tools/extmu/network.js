import { limits, typeGroups, statusGroups, bodyModes, kinds, throttles, columns as defaultColumns, bars } from "./config.js";
import { text, $, element, creator, number, send, notice, formatSize, formatTime, addressOf, save, debounce } from "./common.js";
import { buildHar, buildCsv, buildJson, parseHar, bodyBlob, phases } from "./har.js";
import { headersText, curlBash, curlCmd, powershell, fetchCode, nodeFetch, allCurl } from "./copy.js";
import { createFilter } from "./filter.js";
import { group, table, pretty, payloadView, previewView, initiatorView, cookiesView, messagesView } from "./views.js";

const els = Object.fromEntries(["record", "record-icon", "record-label", "clear", "search-toggle", "block-toggle", "import", "export", "import-file", "keep-log", "disable-cache", "throttle-select", "bodies-select", "clear-cache", "session-select", "session-remove", "search", "invert", "more-filters", "chips", "notice", "notice-text", "notice-close", "overview", "head", "rows", "empty", "status-bar", "detail", "detail-url", "detail-url-copy", "detail-save", "detail-close", "detail-tabs", "detail-body", "drawer", "drawer-tabs", "pane-search", "pane-block", "query", "query-case", "query-regex", "results", "block-input", "block-add", "block-list", "menu"].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const state = {
  sessions: [], view: null, active: null, entries: new Map(), rows: new Map(), selected: null, full: null, tab: "headers", raw: false, settings: { bodies: "text", keepLog: true, disableCache: false, throttle: "none", blocked: [] },
  filter: { text: "", types: new Set(["all"]), status: "all", invert: false, hideData: false, hideExtensions: false, thirdParty: false }, test: () => true,
  sort: { id: "waterfall", dir: 1 }, columns: [], thumbs: new Map(), drawer: "",
};

const unit = (() => {
  const probe = element("div");
  probe.style.cssText = "position:absolute;visibility:hidden;width:calc(var(--unit) * 1)";
  document.body.append(probe);
  const size = probe.getBoundingClientRect().width;
  probe.remove();
  return size;
})();

const later = debounce();
const notify = notice().show;

const cacheLabel = { serviceworker: "size.serviceWorker", disk: "size.disk", memory: "size.memory", prefetch: "size.prefetch" };

const session = () => state.sessions.find((item) => item.tabId === state.view);
const activeSession = () => state.sessions.find((item) => item.tabId === state.active);
const visibleColumns = () => state.columns.filter((item) => !item.hidden);

function fill(select, options, value) {
  select.replaceChildren(...options.map(([key, label]) => Object.assign(document.createElement("option"), { value: key, textContent: label })));
  select.value = value;
}

function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  return send({ type: "settings", settings: patch }).catch((error) => notify(error.message, "error"));
}

function drawSessions() {
  const options = state.sessions.length
    ? state.sessions.map((item) => [String(item.tabId), `${item.recording ? "● " : ""}${item.title || item.url || item.tabId} (${item.count})${item.closed && !item.imported ? ` ${text("session.closed")}` : ""}`])
    : [["", text("session.none")]];
  fill(els.sessionSelect, options, state.view === null ? "" : String(state.view));
  els.sessionSelect.disabled = !state.sessions.length;
  els.sessionRemove.disabled = !session();
  const recording = !!activeSession()?.recording;
  els.record.classList.toggle("recording", recording);
  els.recordIcon.className = `icon icon-${recording ? "stop" : "record"}`;
  els.recordLabel.textContent = text(recording ? "record.stop" : "record.start");
  els.record.disabled = state.active === null;
  const has = !!session() && session().count > 0;
  els.export.disabled = !has;
  els.clear.disabled = !has;
}

function typeText(entry) {
  const mime = (entry.mimeType ?? "").toLowerCase();
  if (entry.resourceType === "Image") return mime.split("/")[1]?.split("+")[0] || "image";
  if (kinds.byMime.includes(entry.resourceType)) return mime || entry.resourceType.toLowerCase();
  return entry.resourceType.toLowerCase();
}

function statusClass(entry) {
  if (entry.failed || entry.status >= 400) return "bad";
  if (entry.status >= 300) return "warn";
  return entry.status ? "ok" : "muted";
}

function iconOf(entry) {
  if (entry.failed) return kinds.failed;
  if (entry.status >= 300 && entry.status < 400) return kinds.redirect;
  const mime = (entry.mimeType ?? "").toLowerCase();
  return kinds.mimes.find((item) => mime.startsWith(item.prefix))?.icon ?? kinds.types[entry.resourceType] ?? kinds.fallback;
}

function thumbnail(entry) {
  if (!entry.hasBody || !(entry.mimeType ?? "").startsWith("image/") || entry.size > limits.thumbBytes || state.thumbs.has(entry.key)) return;
  state.thumbs.set(entry.key, null);
  send({ type: "entry", tabId: entry.tabId, key: entry.key }).then((full) => {
    if (!full || full.body === undefined) return;
    const source = full.base64 ? `data:${full.mimeType};base64,${full.body}` : `data:${full.mimeType};charset=utf-8,${encodeURIComponent(full.body)}`;
    state.thumbs.set(entry.key, source);
    const row = state.rows.get(entry.key);
    if (row) fillRow(row, entry);
  }).catch(() => {});
}

const cells = {
  status: (entry) => element("span", statusClass(entry), entry.failed ? "✕" : String(entry.status || "…")),
  method: (entry) => element("span", "", entry.method),
  name(entry) {
    const address = addressOf(entry.url);
    const label = address ? decodeURIComponent((address.pathname.split("/").filter(Boolean).pop() || address.pathname) + address.search).slice(0, 200) : entry.url;
    const cell = element("span", "name");
    cell.title = entry.url;
    const picture = state.thumbs.get(entry.key);
    if (picture) cell.append(Object.assign(element("img", "thumb"), { src: picture, alt: "" }));
    else {
      const kind = element("span", `icon icon-${iconOf(entry)} kind ${statusClass(entry)}`);
      kind.title = [entry.resourceType, entry.mimeType].filter(Boolean).join(" · ");
      cell.append(kind);
    }
    const box = element("span", "label");
    box.append(element("span", "", label), element("span", "host", `${address?.host ?? ""} · ${entry.resourceType}`));
    cell.append(box);
    return cell;
  },
  type: (entry) => element("span", "muted", typeText(entry)),
  initiator: (entry) => Object.assign(element("span", "muted", entry.initiator.split("/").pop()), { title: entry.initiator }),
  size(entry) {
    const cell = element("span", "end two");
    cell.append(element("span", "", cacheLabel[entry.cache] ? text(cacheLabel[entry.cache]) : entry.done ? formatSize(entry.size) : ""));
    if (!entry.cache && entry.done && entry.resourceSize && entry.resourceSize !== entry.size) cell.append(element("span", "", formatSize(entry.resourceSize)));
    return cell;
  },
  time: (entry) => element("span", "end muted", formatTime(entry.time)),
  waterfall(entry) {
    const cell = element("span", "wf");
    const bar = element("span", `bar${entry.failed ? " bad" : ""}`);
    bar.append(element("span", "wait"));
    cell.append(bar);
    cell.bar = bar;
    return cell;
  },
};

function fillRow(row, entry) {
  thumbnail(entry);
  row.replaceChildren(...visibleColumns().map((column) => {
    const cell = cells[column.id](entry);
    cell.dataset.column = column.id;
    return cell;
  }));
  row.entry = entry;
  row.classList.toggle("on", entry.key === state.selected);
}

const comparers = {
  status: (a, b) => a.status - b.status,
  method: (a, b) => a.method.localeCompare(b.method),
  name: (a, b) => (addressOf(a.url)?.pathname ?? a.url).localeCompare(addressOf(b.url)?.pathname ?? b.url),
  type: (a, b) => typeText(a).localeCompare(typeText(b)),
  initiator: (a, b) => a.initiator.localeCompare(b.initiator),
  size: (a, b) => a.size - b.size,
  time: (a, b) => (a.time ?? 0) - (b.time ?? 0),
  waterfall: (a, b) => (a.started ?? 0) - (b.started ?? 0),
};

function applyOrder() {
  const keys = [...state.rows.keys()].sort((a, b) => (comparers[state.sort.id](state.entries.get(a), state.entries.get(b)) || 0) * state.sort.dir);
  els.rows.append(...keys.map((key) => state.rows.get(key)));
}

function upsert(entry) {
  state.entries.set(entry.key, entry);
  let row = state.rows.get(entry.key);
  if (!row) {
    row = element("div", "row");
    row.role = "row";
    row.addEventListener("click", () => select(entry.key));
    row.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      showMenu(entryItems(row.entry), event.clientX, event.clientY);
    });
    state.rows.set(entry.key, row);
    els.rows.append(row);
  }
  fillRow(row, entry);
  row.classList.toggle("hidden", !state.test(entry));
}

function range() {
  let min = Infinity;
  let max = -Infinity;
  for (const entry of state.entries.values()) {
    if (entry.started === undefined) continue;
    min = Math.min(min, entry.started);
    max = Math.max(max, entry.finished ?? entry.started);
  }
  const events = session()?.events ?? {};
  for (const stamp of [events.dcl, events.load]) if (stamp) max = Math.max(max, stamp);
  return Number.isFinite(min) ? { min, span: Math.max(max - min, 0.001) } : null;
}

function drawWaterfall() {
  const scale = range();
  if (!scale) return;
  for (const [key, row] of state.rows) {
    const entry = state.entries.get(key);
    const bar = row.querySelector(".bar");
    if (!bar || entry.started === undefined) continue;
    const start = (entry.started - scale.min) / scale.span;
    const length = Math.max(((entry.finished ?? entry.started + 0.001) - entry.started) / scale.span, 0.003);
    bar.style.insetInlineStart = `${start * 100}%`;
    bar.style.width = `${length * 100}%`;
    bar.firstChild.style.width = entry.wait && entry.time ? `${Math.min(100, (entry.wait / entry.time) * 100)}%` : "0";
  }
  drawOverview(scale);
}

function drawOverview(scale) {
  const canvas = els.overview;
  const ratio = devicePixelRatio || 1;
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d");
  const colors = getComputedStyle(document.documentElement);
  const color = (name) => colors.getPropertyValue(name === "neutral" ? "--neutral" : `--${name}`).trim();
  const list = [...state.entries.values()].filter((entry) => entry.started !== undefined && state.test(entry));
  const step = height / Math.max(list.length, 1);
  const thick = Math.max(1, Math.min(step, 3 * ratio));
  list.forEach((entry, index) => {
    context.fillStyle = color(entry.failed ? bars.failed : bars[entry.resourceType] ?? bars.other);
    const x = ((entry.started - scale.min) / scale.span) * width;
    const w = Math.max(((entry.finished ?? entry.started) - entry.started) / scale.span * width, ratio);
    context.fillRect(x, index * step, w, thick);
  });
  const events = session()?.events ?? {};
  for (const [stamp, name] of [[events.dcl, "blue"], [events.load, "red"]]) {
    if (!stamp) continue;
    context.fillStyle = color(name);
    context.fillRect(((stamp - scale.min) / scale.span) * width, 0, ratio, height);
  }
}

function drawStatus() {
  const all = [...state.entries.values()];
  const shown = all.filter((entry) => state.test(entry));
  if (!all.length) return void els.statusBar.replaceChildren();
  const scale = range();
  const parts = [
    element("span", "", shown.length === all.length ? text("sum.requests", number.format(all.length)) : `${number.format(shown.length)} / ${text("sum.requests", number.format(all.length))}`),
    element("span", "", text("sum.transferred", formatSize(shown.reduce((sum, entry) => sum + entry.size, 0)))),
    element("span", "", text("sum.resources", formatSize(shown.reduce((sum, entry) => sum + entry.resourceSize, 0)))),
  ];
  if (scale) {
    const events = session()?.events ?? {};
    parts.push(element("span", "", text("sum.finish", formatTime(scale.span * 1000))));
    if (events.dcl) parts.push(element("span", "dcl", text("sum.dcl", formatTime((events.dcl - scale.min) * 1000))));
    if (events.load) parts.push(element("span", "load", text("sum.load", formatTime((events.load - scale.min) * 1000))));
  }
  els.statusBar.replaceChildren(...parts);
}

function drawEmpty() {
  const total = state.entries.size;
  const shown = [...state.rows.values()].some((row) => !row.classList.contains("hidden"));
  els.empty.textContent = total ? (shown ? "" : text("empty.filtered")) : text(activeSession()?.recording ? "empty.recording" : "empty.idle");
}

const refresh = () => later("refresh", () => {
  applyOrder();
  drawWaterfall();
  drawStatus();
});

function rebuildFilter() {
  state.test = createFilter(state.filter, { url: session()?.url }, statusGroups);
  for (const [key, row] of state.rows) row.classList.toggle("hidden", !state.test(state.entries.get(key)));
  drawEmpty();
  refresh();
}

function drawChips() {
  els.chips.replaceChildren(...typeGroups.map((item) => {
    const button = element("button", state.filter.types.has(item.id) ? "on" : "");
    button.type = "button";
    button.value = item.id;
    button.append(element("span", "", text(`type.${item.id}`)));
    return button;
  }));
}

els.chips.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.value;
  const types = state.filter.types;
  if (id === "all" || !(event.ctrlKey || event.metaKey)) {
    types.clear();
    types.add(id);
  } else {
    types.delete("all");
    if (types.has(id)) types.delete(id);
    else types.add(id);
    if (!types.size) types.add("all");
  }
  drawChips();
  rebuildFilter();
});

function drawHeader() {
  const columns = visibleColumns();
  const track = columns.map((column) => (column.width ? `calc(var(--unit) * ${column.width})` : "minmax(0, 1fr)")).join(" ");
  els.head.style.setProperty("--columns", track);
  els.rows.style.setProperty("--columns", track);
  els.head.replaceChildren(...columns.map((column) => {
    const cell = element("button", `head-cell${["size", "time"].includes(column.id) ? " end" : ""}`);
    cell.type = "button";
    cell.dataset.column = column.id;
    cell.append(element("span", "", text(`col.${column.id}`)));
    if (state.sort.id === column.id) cell.append(element("span", `icon icon-arrow-${state.sort.dir > 0 ? "up" : "down"}`));
    if (column.width) {
      const grip = element("span", "grip");
      grip.addEventListener("pointerdown", (event) => resize(event, column));
      grip.addEventListener("click", (event) => event.stopPropagation());
      cell.append(grip);
    }
    return cell;
  }));
}

function resize(event, column) {
  event.preventDefault();
  event.stopPropagation();
  const direction = document.documentElement.dir === "rtl" ? -1 : 1;
  const start = event.clientX;
  const width = column.width;
  const move = (next) => {
    column.width = Math.max(limits.minColumn, Math.round(width + ((next.clientX - start) * direction) / unit));
    drawHeader();
  };
  const done = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", done);
    persistColumns();
    rebuildRows();
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", done);
}

const persistColumns = () => chrome.storage.local.set({ panelColumns: Object.fromEntries(state.columns.map((column) => [column.id, { width: column.width, hidden: column.hidden }])) });

function rebuildRows() {
  for (const [key, row] of state.rows) fillRow(row, state.entries.get(key));
  refresh();
}

els.head.addEventListener("click", (event) => {
  const cell = event.target.closest(".head-cell");
  if (!cell) return;
  const id = cell.dataset.column;
  state.sort = { id, dir: state.sort.id === id ? -state.sort.dir : 1 };
  drawHeader();
  refresh();
});
els.head.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  showMenu([
    { label: text("columns.title"), disabled: true },
    ...state.columns.filter((column) => column.id !== "name").map((column) => ({
      label: text(`col.${column.id}`), checked: !column.hidden,
      onSelect() {
        column.hidden = !column.hidden;
        persistColumns();
        drawHeader();
        rebuildRows();
      },
    })),
  ], event.clientX, event.clientY);
});

function closeMenu() {
  els.menu.classList.add("hidden");
  els.menu.replaceChildren();
}

function showMenu(items, x, y) {
  closeMenu();
  els.menu.replaceChildren(...items.map((item) => {
    if (item.separator) return element("hr");
    const button = element("button", "menu-item");
    button.type = "button";
    button.disabled = !!item.disabled || !item.onSelect;
    button.append(item.checked === undefined ? element("span", "blank") : element("span", item.checked ? "icon icon-check" : "blank"), element("span", "", item.label));
    button.addEventListener("click", () => {
      closeMenu();
      item.onSelect?.();
    });
    return button;
  }));
  els.menu.classList.remove("hidden");
  const box = els.menu.getBoundingClientRect();
  els.menu.style.left = `${Math.max(0, Math.min(x, innerWidth - box.width))}px`;
  els.menu.style.top = `${Math.max(0, Math.min(y, innerHeight - box.height))}px`;
  els.menu.querySelector("button:not(:disabled)")?.focus();
}
document.addEventListener("pointerdown", (event) => { if (!event.target.closest("#menu")) closeMenu(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
addEventListener("blur", closeMenu);

const copyText = (value) => navigator.clipboard.writeText(value).then(() => notify(text("copied")), (error) => notify(error.message, "error"));
const fullOf = async (entry) => (state.full?.key === entry.key ? state.full : send({ type: "entry", tabId: state.view, key: entry.key }));

const download = (name, data, type) => save(name, new Blob([data], { type }));
const fileName = (entry) => (addressOf(entry.url)?.pathname.split("/").filter(Boolean).pop() || "response");

const entryItems = (entry) => {
  const act = (build) => async () => copyText(build(await fullOf(entry)));
  const host = addressOf(entry.url)?.host ?? "";
  const everything = async () => (await send({ type: "export", tabId: state.view })).entries;
  return [
    { label: text("ctx.open"), onSelect: () => chrome.tabs.create({ url: entry.url }) },
    { separator: true },
    { label: text("ctx.url"), onSelect: () => copyText(entry.url) },
    { label: text("ctx.requestHeaders"), onSelect: act((full) => headersText(full.requestHeaders)) },
    { label: text("ctx.responseHeaders"), onSelect: act((full) => headersText(full.responseHeaders)) },
    { label: text("ctx.response"), onSelect: act((full) => (full.body !== undefined && !full.base64 ? full.body : "")) },
    { label: text("ctx.curlBash"), onSelect: act(curlBash) },
    { label: text("ctx.curlCmd"), onSelect: act(curlCmd) },
    { label: text("ctx.powershell"), onSelect: act(powershell) },
    { label: text("ctx.fetch"), onSelect: act(fetchCode) },
    { label: text("ctx.node"), onSelect: act(nodeFetch) },
    { label: text("ctx.har"), onSelect: act((full) => JSON.stringify(buildHar([full], creator), null, 2)) },
    { label: text("ctx.allCurl"), onSelect: async () => copyText(allCurl(await everything())) },
    { label: text("ctx.allHar"), onSelect: async () => copyText(JSON.stringify(buildHar(await everything(), creator), null, 2)) },
    { separator: true },
    { label: text("ctx.save"), disabled: !entry.hasBody, onSelect: async () => save(fileName(entry), bodyBlob(await fullOf(entry))) },
    { label: text("ctx.replay"), onSelect: () => replay(entry) },
    { label: text("ctx.blockUrl"), onSelect: () => block(entry.url) },
    { label: text("ctx.blockDomain"), onSelect: () => block(`*${host}*`) },
  ];
};

async function replay(entry) {
  if (!state.sessions.find((item) => item.tabId === entry.tabId)?.recording) return notify(text("replay.needsRecording"), "warning");
  try {
    await send({ type: "replay", tabId: entry.tabId, key: entry.key });
    notify(text("replay.done"));
  } catch (error) {
    notify(text("replay.failed", error.message), "error");
  }
}

function block(pattern) {
  if (state.settings.blocked.includes(pattern)) return;
  saveSettings({ blocked: [...state.settings.blocked, pattern] }).then(drawBlocked);
}

function drawBlocked() {
  els.blockList.replaceChildren(...(state.settings.blocked.length ? state.settings.blocked.map((pattern) => {
    const row = element("div", "blocked");
    const remove = element("button", "ghost square");
    remove.type = "button";
    remove.title = text("block.remove");
    remove.setAttribute("aria-label", text("block.remove"));
    remove.append(element("span", "icon icon-close"));
    remove.addEventListener("click", () => saveSettings({ blocked: state.settings.blocked.filter((item) => item !== pattern) }).then(drawBlocked));
    row.append(element("span", "", pattern), remove);
    return row;
  }) : [element("p", "hint", text("block.empty"))]));
}

els.blockAdd.addEventListener("click", () => {
  const pattern = els.blockInput.value.trim();
  if (pattern) block(pattern);
  els.blockInput.value = "";
});
els.blockInput.addEventListener("keydown", (event) => { if (event.key === "Enter") els.blockAdd.click(); });

function showPane(name) {
  state.drawer = name;
  for (const button of els.drawerTabs.children) button.classList.toggle("on", button.value === name);
  els.paneSearch.classList.toggle("hidden", name !== "search");
  els.paneBlock.classList.toggle("hidden", name !== "block");
  (name === "search" ? els.query : els.blockInput).focus();
}

function toggleDrawer(name) {
  const closing = !els.drawer.classList.contains("hidden") && state.drawer === name;
  els.drawer.classList.toggle("hidden", closing);
  if (!closing) showPane(name);
}
els.searchToggle.addEventListener("click", () => toggleDrawer("search"));
els.blockToggle.addEventListener("click", () => toggleDrawer("block"));
els.drawerTabs.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) showPane(button.value);
});

async function runSearch() {
  const query = els.query.value;
  if (!query || state.view === null) return void els.results.replaceChildren();
  try {
    const { results, more } = await send({ type: "search", tabId: state.view, query, options: { caseSensitive: els.queryCase.checked, regex: els.queryRegex.checked } });
    els.results.replaceChildren(...(results.length ? results.map((found) => {
      const row = element("div", "result");
      row.append(element("span", "", text(`where.${found.where}`)), element("span", "", found.snippet));
      row.addEventListener("click", () => {
        state.rows.get(found.key)?.scrollIntoView({ block: "center" });
        select(found.key);
      });
      return row;
    }) : [element("p", "hint", text("search.none"))]), ...(more ? [element("p", "hint", text("search.more", limits.maxResults))] : []));
  } catch (error) {
    els.results.replaceChildren(element("p", "hint", error.message.includes("Invalid") || error.message.includes("regular") ? text("search.none") : error.message));
  }
}
for (const node of [els.query, els.queryCase, els.queryRegex]) node.addEventListener("input", () => later("search", runSearch, 250));

function drawDetail() {
  const entry = state.full;
  if (!entry) return;
  els.detailUrl.textContent = `${entry.method} ${entry.url}`;
  els.detailUrl.title = entry.url;
  els.detailSave.disabled = entry.body === undefined;
  const tabs = ["headers", "payload", "preview", "response", "initiator", "cookies", "timing", ...(entry.frames ? ["messages"] : [])];
  if (!tabs.includes(state.tab)) state.tab = tabs[0];
  els.detailTabs.replaceChildren(...tabs.map((name) => {
    const button = element("button", name === state.tab ? "on" : "");
    button.type = "button";
    button.value = name;
    button.append(element("span", "", text(`detail.${name}`)));
    return button;
  }));
  const body = els.detailBody;
  if (state.tab === "headers") {
    const toggle = element("button", "ghost");
    toggle.type = "button";
    toggle.append(element("span", "", text(state.raw ? "header.parsed" : "header.raw")));
    toggle.addEventListener("click", () => { state.raw = !state.raw; drawDetail(); });
    const tools = element("div", "tools");
    tools.append(toggle);
    if (state.raw) {
      const raw = `${entry.method} ${entry.url}\n\n${entry.status} ${entry.statusText ?? ""}\n${headersText(entry.responseHeaders)}\n\n${headersText(entry.requestHeaders)}`;
      body.replaceChildren(tools, element("pre", "text", raw));
    } else {
      body.replaceChildren(
        tools,
        group(text("detail.general"), [
          ["URL", entry.url], ["Method", entry.method], ["Status", `${entry.failed ? entry.error : entry.status} ${entry.statusText ?? ""}`.trim()],
          ...(entry.remoteIP ? [["Address", `${entry.remoteIP}${entry.remotePort ? `:${entry.remotePort}` : ""}`]] : []), ...(entry.protocol ? [["Protocol", entry.protocol]] : []),
          ...(cacheLabel[entry.cache] ? [[text("detail.cached"), text(cacheLabel[entry.cache])]] : entry.fromCache ? [[text("detail.cached"), "✓"]] : []),
        ]),
        group(text("detail.responseHeaders"), Object.entries(entry.responseHeaders ?? {}).flatMap(([name, value]) => String(value).split("\n").map((part) => [name, part]))),
        group(text("detail.requestHeaders"), Object.entries(entry.requestHeaders ?? {}).flatMap(([name, value]) => String(value).split("\n").map((part) => [name, part]))),
      );
    }
  } else if (state.tab === "payload") body.replaceChildren(...payloadView(entry, text));
  else if (state.tab === "preview") body.replaceChildren(...previewView(entry, text, formatSize));
  else if (state.tab === "response") {
    const nodes = [];
    if (entry.body === undefined) nodes.push(element("p", "hint", text("detail.noBody")));
    else if (entry.base64) nodes.push(element("p", "hint", text("detail.binary", formatSize(Math.floor((entry.body.length * 3) / 4)))));
    else nodes.push(element("pre", "text", pretty(entry.body, entry.mimeType)));
    body.replaceChildren(...nodes);
  } else if (state.tab === "initiator") body.replaceChildren(...initiatorView(entry, text));
  else if (state.tab === "cookies") body.replaceChildren(...cookiesView(entry, text));
  else if (state.tab === "messages") body.replaceChildren(...messagesView(entry, text, formatTime));
  else {
    const time = phases(entry);
    const names = ["blocked", "dns", "connect", "ssl", "send", "wait", "receive"].filter((name) => time[name] >= 0);
    const scale = Math.max(1, ...names.map((name) => time[name]));
    body.replaceChildren(...names.map((name) => {
      const row = element("div", "phase");
      const track = element("div", "track");
      const fillBar = element("div", "fill");
      fillBar.style.width = `${(time[name] / scale) * 100}%`;
      track.append(fillBar);
      row.append(element("span", "", text(`timing.${name}`)), track, element("span", "end", formatTime(time[name])));
      return row;
    }), ...(time.total >= 0 ? [group("", [[text("timing.total"), formatTime(time.total)]])] : []));
  }
}

async function select(key) {
  state.selected = key;
  for (const [id, row] of state.rows) row.classList.toggle("on", id === key);
  els.detail.classList.remove("hidden");
  state.full = await send({ type: "entry", tabId: state.view, key });
  drawDetail();
}

els.detailTabs.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state.tab = button.value;
  drawDetail();
});
els.detailClose.addEventListener("click", () => {
  state.selected = null;
  els.detail.classList.add("hidden");
  for (const row of state.rows.values()) row.classList.remove("on");
});
els.detailUrlCopy.addEventListener("click", () => state.full && copyText(state.full.url));
els.detailSave.addEventListener("click", () => {
  const entry = state.full;
  if (entry && entry.body !== undefined) save(fileName(entry), bodyBlob(entry));
});

const stamp = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
};

async function exportAs(kind) {
  try {
    const data = await send({ type: "export", tabId: state.view });
    const host = (addressOf(data.session.url)?.hostname ?? "tab").replace(/[^\w.-]/g, "-");
    const name = `extmu-${host}-${stamp()}`;
    if (kind === "har") download(`${name}.har`, JSON.stringify(buildHar(data.entries, creator), null, 2), "application/json");
    else if (kind === "json") download(`${name}.json`, JSON.stringify(buildJson(data, creator), null, 2), "application/json");
    else download(`${name}.csv`, `﻿${buildCsv(data.entries)}`, "text/csv");
  } catch (error) {
    notify(error.message, "error");
  }
}
els.export.addEventListener("click", () => {
  const box = els.export.getBoundingClientRect();
  showMenu([
    { label: text("export.har"), onSelect: () => exportAs("har") },
    { label: text("export.json"), onSelect: () => exportAs("json") },
    { label: text("export.csv"), onSelect: () => exportAs("csv") },
  ], box.left, box.bottom);
});

els.import.addEventListener("click", () => els.importFile.click());
els.importFile.addEventListener("change", async () => {
  const [file] = els.importFile.files;
  els.importFile.value = "";
  if (!file) return;
  try {
    const entries = parseHar(await file.text(), limits.maxImport);
    if (!entries.length) throw new Error("log.entries");
    state.view = await send({ type: "import", title: file.name, url: entries[0].url, entries });
    await load();
    notify(text("import.done", file.name));
  } catch (error) {
    notify(text("import.invalid", error.message), "error");
  }
});

els.record.addEventListener("click", async () => {
  els.notice.classList.add("hidden");
  try {
    if (activeSession()?.recording) await send({ type: "stop", tabId: state.active });
    else {
      await send({ type: "start", tabId: state.active });
      if (state.view !== state.active) {
        state.view = state.active;
        await load();
      }
    }
  } catch (error) {
    notify(text("error.attach", error.message), "error");
  }
});
els.clear.addEventListener("click", () => state.view !== null && send({ type: "clear", tabId: state.view }));
els.clearCache.addEventListener("click", async () => {
  try {
    await send({ type: "clearCache" });
    notify(text("cache.cleared"));
  } catch (error) {
    notify(error.message === "recording" ? text("replay.needsRecording") : error.message, error.message === "recording" ? "warning" : "error");
  }
});
els.sessionRemove.addEventListener("click", async () => {
  if (state.view === null) return;
  await send({ type: "discard", tabId: state.view });
  state.view = state.sessions.find((item) => item.tabId !== state.view)?.tabId ?? null;
  await load();
});
els.sessionSelect.addEventListener("change", async () => {
  state.view = Number(els.sessionSelect.value);
  await load();
});
els.search.addEventListener("input", () => { state.filter.text = els.search.value; rebuildFilter(); });
els.invert.addEventListener("change", () => { state.filter.invert = els.invert.checked; rebuildFilter(); });
els.moreFilters.addEventListener("click", () => {
  const box = els.moreFilters.getBoundingClientRect();
  const flag = (key, label) => ({ label: text(label), checked: state.filter[key], onSelect() { state.filter[key] = !state.filter[key]; rebuildFilter(); } });
  showMenu([
    ...statusGroups.map((item) => ({ label: text(`status.${item.id}`), checked: state.filter.status === item.id, onSelect() { state.filter.status = item.id; rebuildFilter(); } })),
    { separator: true },
    flag("hideData", "filter.hideData"), flag("hideExtensions", "filter.hideExtensions"), flag("thirdParty", "filter.thirdParty"),
  ], box.left, box.bottom);
});
els.keepLog.addEventListener("change", () => saveSettings({ keepLog: els.keepLog.checked }));
els.disableCache.addEventListener("change", () => saveSettings({ disableCache: els.disableCache.checked }));
els.throttleSelect.addEventListener("change", () => saveSettings({ throttle: els.throttleSelect.value }));
els.bodiesSelect.addEventListener("change", () => saveSettings({ bodies: els.bodiesSelect.value }));

async function load() {
  state.entries.clear();
  state.rows.clear();
  state.thumbs.clear();
  els.rows.replaceChildren();
  state.selected = null;
  state.full = null;
  els.detail.classList.add("hidden");
  if (state.view !== null) {
    const list = await send({ type: "list", tabId: state.view });
    for (const entry of list.slice(-limits.rows)) upsert(entry);
  }
  rebuildFilter();
  drawSessions();
  drawEmpty();
}

async function follow() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  state.active = tab?.id ?? null;
  if (state.sessions.some((item) => item.tabId === state.active) && state.view !== state.active) {
    state.view = state.active;
    await load();
  }
  drawSessions();
  drawEmpty();
}
chrome.tabs.onActivated.addListener(follow);
chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status === "complete" && tabId === state.active) follow(); });
new ResizeObserver(() => later("refresh", () => drawWaterfall(), 60)).observe(els.overview);

fill(els.throttleSelect, throttles.map((item) => [item.id, text(`throttle.${item.id}`)]), "none");
fill(els.bodiesSelect, bodyModes.map((mode) => [mode, text(`bodies.${mode}`)]), "text");

const port = chrome.runtime.connect({ name: "panel" });
port.onMessage.addListener((message) => {
  if (message.type === "sessions") {
    state.sessions = message.sessions;
    if (state.view === null && state.sessions.length) state.view = state.active !== null && state.sessions.some((item) => item.tabId === state.active) ? state.active : state.sessions[0].tabId;
    drawSessions();
    drawEmpty();
    refresh();
  } else if (message.type === "entries" && message.tabId === state.view) {
    for (const entry of message.entries) upsert(entry);
    if (state.selected && message.entries.some((entry) => entry.key === state.selected && entry.done)) select(state.selected);
    drawEmpty();
    refresh();
  } else if (message.type === "cleared" && message.tabId === state.view) load();
});

const initial = await send({ type: "state" });
state.sessions = initial.sessions;
state.settings = initial.settings;
els.keepLog.checked = initial.settings.keepLog;
els.disableCache.checked = initial.settings.disableCache;
els.throttleSelect.value = initial.settings.throttle;
els.bodiesSelect.value = initial.settings.bodies;
drawBlocked();
const saved = (await chrome.storage.local.get("panelColumns")).panelColumns ?? {};
const narrow = innerWidth < limits.narrow;
state.columns = defaultColumns.map((column) => ({ ...column, hidden: saved[column.id] ? saved[column.id].hidden : column.hidden || (narrow && limits.compactHidden.includes(column.id)), ...(saved[column.id]?.width ? { width: saved[column.id].width } : {}) }));
drawChips();
drawHeader();
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
state.active = tab?.id ?? null;
state.view = state.sessions.some((item) => item.tabId === state.active) ? state.active : (state.sessions[0]?.tabId ?? null);
await load();
