import { i18n, popups, account, settings, transfer, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { decode, detectLineEnding, normalize, encode, canPick, pickFiles, pickSaveHandle, writeHandle, allowed } from "./files.js";
import { tabStore, metaStore } from "./store.js";

await i18n.load(appData);

const { element, icon, formatSize } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "main", "menu-bar", "tabs", "new-tab-button", "find-bar", "find-input", "find-previous-button", "find-next-button", "find-case", "find-word", "find-wrap", "find-close-button", "replace-row", "replace-input",
  "replace-one-button", "replace-all-button", "editors", "file-input", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { zoom, limits, fonts, lineEndings, encodings, fileTypes, keys, menus, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
const preferences = () => ({ zoom: zoom.default, ...settings.get("notemu", defaults) });
const keep = (patch) => settings.set("notemu", { ...settings.get("notemu", defaults), ...patch });
const number = (value) => i18n.number(value);
const endingOf = (id) => lineEndings.find((item) => item.id === id) ?? lineEndings[0];
const encodingOf = (id) => encodings.find((item) => item.id === id) ?? encodings[0];

const state = { tabs: [], active: "" };
const activeTab = () => state.tabs.find((tab) => tab.id === state.active);
const nameOf = (tab) => tab.name || tr("untitled");
const toast = (text, kind) => popups.toast(text, kind ? { kind } : undefined);

const timers = new Map();
function schedule(tab) {
  clearTimeout(timers.get(tab.id));
  timers.set(tab.id, setTimeout(() => persist(tab), limits.saveMs));
}

function persist(tab) {
  clearTimeout(timers.get(tab.id));
  timers.delete(tab.id);
  if (!state.tabs.includes(tab)) return Promise.resolve();
  return tabStore.put({ id: tab.id, order: state.tabs.indexOf(tab), name: tab.name, text: tab.node.value, handle: tab.handle, eol: tab.eol, encoding: tab.encoding, modified: tab.modified, saved: tab.saved }).catch(() => {});
}

const flush = () => Promise.all([...timers.keys()].map((id) => persist(state.tabs.find((tab) => tab.id === id))));

function refreshTab(tab) {
  tab.label.textContent = nameOf(tab);
  tab.dot.classList.toggle("hidden", !tab.modified);
  tab.select.setAttribute("aria-label", tab.modified ? `${nameOf(tab)} (${tr("tab.modified")})` : nameOf(tab));
  tab.close.setAttribute("aria-label", tr("tab.close", { name: nameOf(tab) }));
  tab.node.setAttribute("aria-label", tr("editor.label", { name: nameOf(tab) }));
}

function status() {
  const tab = activeTab();
  if (!tab) return say("");
  const before = tab.node.value.slice(0, tab.node.selectionStart);
  const parts = [
    tr("status.position", { line: number(before.split("\n").length), column: number(before.length - before.lastIndexOf("\n")) }),
    tr("status.characters", { count: number(tab.node.value.length) }),
    tr("status.zoom", { percent: number(preferences().zoom) }),
    tr(`cmd.setLineEnding.${tab.eol}`),
    tr(`cmd.setEncoding.${tab.encoding}`),
  ];
  say(parts.join("  ·  "));
}

function applyPreferences() {
  const prefs = preferences();
  const font = fonts.find((item) => item.id === prefs.font) ?? fonts[0];
  els.editors.style.setProperty("--size", String(prefs.size));
  els.editors.style.setProperty("--tab-size", String(prefs.tabSize));
  els.editors.style.setProperty("--zoom", String(prefs.zoom / 100));
  els.editors.style.fontFamily = font.stack;
  for (const tab of state.tabs) tab.node.classList.toggle("wrap", !!prefs.wordWrap);
  status();
}

function makeTab({ id = crypto.randomUUID(), name = "", text = "", handle = null, eol = preferences().lineEnding, encoding = encodings[0].id, modified = false, saved = text } = {}) {
  const node = element("textarea", "editor hidden");
  node.value = text;
  node.spellcheck = false;
  node.setAttribute("autocomplete", "off");
  node.classList.toggle("wrap", !!preferences().wordWrap);
  const select = element("button", "tab-select");
  select.type = "button";
  select.setAttribute("role", "tab");
  const dot = element("span", "tab-dot hidden");
  const label = element("span", "tab-name");
  select.append(dot, label);
  const close = element("button", "tab-close");
  close.type = "button";
  close.append(icon("close"));
  const strip = element("div", "tab");
  strip.append(select, close);
  const tab = { id, name, handle, eol, encoding, modified, saved, node, strip, select, dot, label, close };
  node.addEventListener("input", () => {
    tab.modified = node.value !== tab.saved;
    refreshTab(tab);
    schedule(tab);
    status();
  });
  for (const type of ["keyup", "click", "select", "focus"]) node.addEventListener(type, status);
  node.addEventListener("keydown", (event) => {
    if (event.key === "Escape") tab.release = true;
    else if (event.key === "Tab" && !event.ctrlKey && !event.altKey && !event.shiftKey && !tab.release) {
      event.preventDefault();
      document.execCommand("insertText", false, "\t");
    } else if (event.key !== "Shift") tab.release = false;
  });
  select.addEventListener("click", () => activate(tab.id));
  close.addEventListener("click", () => closeTab(tab));
  strip.addEventListener("auxclick", (event) => event.button === 1 && closeTab(tab));
  state.tabs.push(tab);
  els.tabs.append(strip);
  els.editors.append(node);
  refreshTab(tab);
  return tab;
}

function activate(id) {
  const tab = state.tabs.find((item) => item.id === id);
  if (!tab) return;
  state.active = id;
  for (const other of state.tabs) {
    const on = other === tab;
    other.node.classList.toggle("hidden", !on);
    other.strip.classList.toggle("on", on);
    other.select.setAttribute("aria-selected", String(on));
  }
  tab.strip.scrollIntoView({ block: "nearest", inline: "nearest" });
  tab.node.focus();
  status();
  metaStore.put(id).catch(() => {});
}

const addTab = (options) => {
  const tab = makeTab(options);
  activate(tab.id);
  persist(tab);
  return tab;
};

async function closeTab(tab, { ask = true } = {}) {
  if (ask && tab.modified && !(await popups.ask({ title: tr("close.title", { name: nameOf(tab) }), text: tr("close.text"), ok: tr("close.discard"), kind: "warning" }))) return false;
  const index = state.tabs.indexOf(tab);
  state.tabs.splice(index, 1);
  tab.strip.remove();
  tab.node.remove();
  clearTimeout(timers.get(tab.id));
  timers.delete(tab.id);
  tabStore.remove(tab.id).catch(() => {});
  if (!state.tabs.length) {
    const fresh = makeTab();
    activate(fresh.id);
  } else if (state.active === tab.id) activate(state.tabs[Math.min(index, state.tabs.length - 1)].id);
  return true;
}

async function closeAll() {
  const modified = state.tabs.filter((tab) => tab.modified);
  if (modified.length && !(await popups.ask({ title: tr("close.title", { name: nameOf(modified[0]) }), text: tr("close.text"), ok: tr("close.discard"), kind: "warning" }))) return;
  for (const tab of [...state.tabs]) await closeTab(tab, { ask: false });
}

async function readInto(file, handle) {
  if (file.size > limits.fileBytes) return toast(tr("file.tooBig", { name: file.name, limit: formatSize(limits.fileBytes) }), "error");
  try {
    const { text, encoding } = decode(await file.arrayBuffer());
    const eol = detectLineEnding(text, lineEndings, preferences().lineEnding);
    const clean = normalize(text);
    for (const tab of state.tabs) if (handle && tab.handle && (await tab.handle.isSameEntry(handle))) return activate(tab.id);
    const current = activeTab();
    const reuse = current && !current.handle && !current.name && !current.modified && !current.node.value;
    if (reuse) {
      Object.assign(current, { name: file.name, handle, eol, encoding, saved: clean, modified: false });
      current.node.value = clean;
      refreshTab(current);
      persist(current);
      activate(current.id);
    } else addTab({ name: file.name, text: clean, handle, eol, encoding });
    return true;
  } catch (error) {
    toast(tr("file.failed", { name: file.name, message: error.message }), "error");
    return false;
  }
}

async function openFiles() {
  if (canPick()) {
    try {
      for (const { handle, file } of await pickFiles(fileTypes)) await readInto(file, handle);
    } catch (error) {
      toast(error.message, "error");
    }
  } else els.fileInput.click();
}

async function openDropped(files) {
  for (const file of files) await readInto(file, null);
}

async function writeTab(tab, handle) {
  const blob = encode(tab.node.value, endingOf(tab.eol).value, encodingOf(tab.encoding).bom);
  if (handle) await writeHandle(handle, blob);
  else components.download(nameOf(tab).includes(".") ? nameOf(tab) : `${nameOf(tab)}.txt`, blob);
  tab.saved = tab.node.value;
  tab.modified = false;
  refreshTab(tab);
  persist(tab);
}

async function saveAs(tab = activeTab()) {
  if (!tab) return;
  try {
    if (canPick()) {
      const handle = await pickSaveHandle(tab.name || `${tr("untitled")}.txt`, fileTypes);
      if (!handle) return;
      tab.handle = handle;
      tab.name = handle.name;
      await writeTab(tab, handle);
      toast(tr("file.saved", { name: handle.name }));
    } else {
      await writeTab(tab, null);
      toast(tr("file.downloaded", { name: nameOf(tab) }));
    }
  } catch (error) {
    toast(tr("file.failed", { name: nameOf(tab), message: error.message }), "error");
  }
}

async function save(tab = activeTab()) {
  if (!tab) return;
  if (!tab.handle) return saveAs(tab);
  try {
    if (!(await allowed(tab.handle))) return;
    await writeTab(tab, tab.handle);
    toast(tr("file.saved", { name: nameOf(tab) }));
  } catch (error) {
    toast(tr("file.failed", { name: nameOf(tab), message: error.message }), "error");
  }
}

async function saveAll() {
  for (const tab of state.tabs) if (tab.modified || !tab.handle) if (tab.node.value || tab.handle) await save(tab);
}

const editor = () => activeTab()?.node;
const insert = (text) => {
  editor()?.focus();
  document.execCommand("insertText", false, text);
};

const word = /[\p{L}\p{N}_]/u;
const isBoundary = (text, index) => index < 0 || index >= text.length || !word.test(text[index]);

function search(backwards, { keepFocus = true } = {}) {
  const node = editor();
  const needle = els.findInput.value;
  if (!node || !needle) return false;
  const text = node.value;
  const matchCase = els.findCase.checked;
  const haystack = matchCase ? text : text.toLowerCase();
  const target = matchCase ? needle : needle.toLowerCase();
  const fits = (index) => !els.findWord.checked || (isBoundary(text, index - 1) && isBoundary(text, index + needle.length));
  const forward = (from) => {
    let index = haystack.indexOf(target, from);
    while (index !== -1 && !fits(index)) index = haystack.indexOf(target, index + 1);
    return index;
  };
  const backward = (from) => {
    let index = from < 0 ? -1 : haystack.lastIndexOf(target, from);
    while (index !== -1 && !fits(index)) index = index > 0 ? haystack.lastIndexOf(target, index - 1) : -1;
    return index;
  };
  let found = backwards ? backward(node.selectionStart - 1) : forward(node.selectionEnd);
  if (found === -1 && els.findWrap.checked) found = backwards ? backward(text.length) : forward(0);
  if (found === -1) {
    toast(tr("find.none"), "warning");
    return false;
  }
  node.focus();
  node.setSelectionRange(found, found + needle.length);
  if (keepFocus) els.findInput.focus();
  status();
  return true;
}

function showFind(withReplace) {
  els.findBar.classList.remove("hidden");
  els.replaceRow.classList.toggle("hidden", !withReplace);
  const selected = editor() ? editor().value.slice(editor().selectionStart, editor().selectionEnd) : "";
  if (selected && !selected.includes("\n")) els.findInput.value = selected;
  els.findInput.focus();
  els.findInput.select();
}

function hideFind() {
  els.findBar.classList.add("hidden");
  editor()?.focus();
}

function matcher() {
  const escaped = els.findInput.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = els.findWord.checked ? `(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])` : escaped;
  return new RegExp(body, els.findCase.checked ? "gu" : "giu");
}

function replaceOne() {
  const node = editor();
  if (!node || !els.findInput.value) return;
  const selected = node.value.slice(node.selectionStart, node.selectionEnd);
  const same = els.findCase.checked ? selected === els.findInput.value : selected.toLowerCase() === els.findInput.value.toLowerCase();
  if (same) {
    node.focus();
    document.execCommand("insertText", false, els.replaceInput.value);
  }
  search(false);
}

function replaceAll() {
  const node = editor();
  if (!node || !els.findInput.value) return;
  const pattern = matcher();
  const count = (node.value.match(pattern) ?? []).length;
  if (!count) return toast(tr("find.none"), "warning");
  node.focus();
  node.select();
  document.execCommand("insertText", false, node.value.replace(matcher(), () => els.replaceInput.value));
  toast(tr("replace.done", { count: number(count) }));
}

async function goTo() {
  const node = editor();
  if (!node) return;
  const lines = node.value.split("\n");
  const answer = await popups.ask({ title: tr("goto.title"), text: tr("goto.text", { count: number(lines.length) }), value: String(node.value.slice(0, node.selectionStart).split("\n").length) });
  if (answer === null) return;
  const line = Math.min(lines.length, Math.max(1, Number.parseInt(answer, 10) || 1));
  const position = lines.slice(0, line - 1).reduce((sum, item) => sum + item.length + 1, 0);
  node.focus();
  node.setSelectionRange(position, position);
  status();
}

function setZoom(percent) {
  keep({ zoom: Math.min(zoom.max, Math.max(zoom.min, percent)) });
  applyPreferences();
}

function setProperty(field, value) {
  const tab = activeTab();
  if (!tab) return;
  tab[field] = value;
  persist(tab);
  status();
}

const commands = {
  newTab: { run: () => addTab() },
  openFiles: { run: openFiles },
  save: { run: () => save() },
  saveAs: { run: () => saveAs() },
  saveAll: { run: saveAll },
  closeTab: { run: () => activeTab() && closeTab(activeTab()) },
  closeAll: { run: closeAll },
  undo: { run: () => { editor()?.focus(); document.execCommand("undo"); } },
  redo: { run: () => { editor()?.focus(); document.execCommand("redo"); } },
  cut: { run: () => { editor()?.focus(); document.execCommand("cut"); } },
  copy: { run: () => { editor()?.focus(); document.execCommand("copy"); } },
  paste: { run: async () => { try { insert(await navigator.clipboard.readText()); } catch (error) { toast(error.message, "error"); } } },
  delete: { run: () => { const node = editor(); node?.focus(); document.execCommand(node && node.selectionStart === node.selectionEnd ? "forwardDelete" : "delete"); } },
  find: { run: () => showFind(false) },
  findNext: { run: () => (els.findBar.classList.contains("hidden") ? showFind(false) : search(false)) },
  findPrevious: { run: () => (els.findBar.classList.contains("hidden") ? showFind(false) : search(true)) },
  replace: { run: () => showFind(true) },
  goTo: { run: goTo },
  selectAll: { run: () => editor()?.select() },
  dateTime: { run: () => insert(new Intl.DateTimeFormat(i18n.lang, { timeStyle: "short", dateStyle: "short" }).format(new Date())) },
  wordWrap: { run: () => { keep({ wordWrap: !preferences().wordWrap }); applyPreferences(); }, on: () => !!preferences().wordWrap },
  setLineEnding: { run: (id) => setProperty("eol", id), on: (id) => activeTab()?.eol === id },
  setEncoding: { run: (id) => setProperty("encoding", id), on: (id) => activeTab()?.encoding === id },
  zoomIn: { run: () => setZoom(preferences().zoom + zoom.step) },
  zoomOut: { run: () => setZoom(preferences().zoom - zoom.step) },
  zoomReset: { run: () => setZoom(zoom.default) },
};

const key = (command, argument) => `cmd.${command}${argument ? `.${argument}` : ""}`;

function showMenu(menu, anchor) {
  const items = menu.items.map((entry) => {
    if (entry.separator) return { separator: true };
    const command = commands[entry.command];
    return { label: tr(key(entry.command, entry.argument)), hint: entry.hint, ...(entry.checked ? { checked: !!command.on?.(entry.argument) } : {}), onSelect: () => command.run(entry.argument) };
  });
  components.menu({ anchor, items, align: "start" });
}

function buildMenuBar() {
  els.menuBar.replaceChildren(...menus.map((menu) => {
    const button = element("button", "", tr(`menu.${menu.id}`));
    button.type = "button";
    button.setAttribute("role", "menuitem");
    button.setAttribute("aria-haspopup", "menu");
    button.addEventListener("click", () => showMenu(menu, button));
    return button;
  }));
}

function combo(event) {
  const parts = [];
  if (event.ctrlKey || event.metaKey) parts.push("ctrl");
  if (event.altKey) parts.push("alt");
  const name = event.key.toLowerCase();
  if (event.shiftKey && name !== "+") parts.push("shift");
  parts.push(name === " " ? "space" : name);
  return parts.join("+");
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.findBar.classList.contains("hidden") && els.findBar.contains(document.activeElement)) return hideFind();
  const command = keys[combo(event)];
  if (!command) return;
  event.preventDefault();
  commands[command].run();
});

for (const [input, backwards] of [[els.findPreviousButton, true], [els.findNextButton, false]]) input.addEventListener("click", () => search(backwards));
els.findInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    search(event.shiftKey);
  }
});
els.findCloseButton.addEventListener("click", hideFind);
els.replaceOneButton.addEventListener("click", replaceOne);
els.replaceAllButton.addEventListener("click", replaceAll);
els.newTabButton.addEventListener("click", () => commands.newTab.run());
els.fileInput.addEventListener("change", async () => {
  const files = [...els.fileInput.files];
  els.fileInput.value = "";
  await openDropped(files);
});

els.editors.addEventListener("dragover", (event) => {
  event.preventDefault();
  els.editors.classList.add("dropping");
});
for (const type of ["dragleave", "dragend"]) els.editors.addEventListener(type, () => els.editors.classList.remove("dropping"));
els.editors.addEventListener("drop", async (event) => {
  event.preventDefault();
  els.editors.classList.remove("dropping");
  await openDropped(await transfer.take(event));
});

document.addEventListener("visibilitychange", () => document.hidden && flush());
window.addEventListener("pagehide", flush);
settings.onChange("notemu", defaults, applyPreferences);
settings.listen("notemu", (message) => {
  if (message.type === "tabsChanged") restore(true);
});
i18n.onChange(() => {
  buildMenuBar();
  for (const tab of state.tabs) refreshTab(tab);
  status();
});

async function restore(reset = false) {
  for (const tab of [...state.tabs]) {
    tab.strip.remove();
    tab.node.remove();
  }
  state.tabs.length = 0;
  const records = reset ? [] : (await tabStore.all()).sort((a, b) => a.order - b.order);
  for (const record of records) makeTab(record);
  if (!state.tabs.length) makeTab();
  const wanted = reset ? undefined : (await metaStore.get())?.value;
  activate(state.tabs.find((tab) => tab.id === wanted)?.id ?? state.tabs[0].id);
}

$("header").querySelector(".logo").after(els.menuBar);
buildMenuBar();
applyPreferences();
account.bind(els.accountButton);
await restore();
