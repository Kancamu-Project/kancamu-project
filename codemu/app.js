import { i18n, popups, account, settings, transfer, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { tabStore, activeStore, folderStore } from "./store.js";
import { decode, looksBinary, encode, canPickFiles, pickFiles, pickSaveHandle, pickFolder, writeHandle, allowed } from "./files.js";
import { createExplorer } from "./explorer.js";
import { createSearch } from "./search.js";

await i18n.load(appData);

const { element, icon, formatSize } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "main", "menu-bar", "side", "explorer-tab", "search-tab", "explorer-panel", "search-panel", "explorer-new-file", "explorer-new-folder", "explorer-refresh", "explorer-open", "explorer-body",
  "search-input", "search-case", "search-word", "search-regex", "search-go", "search-results", "tabs", "new-tab-button", "editor", "welcome", "welcome-folder", "welcome-files", "welcome-new",
  "loading", "loading-retry", "file-input", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { monaco: monacoConfig, limits, size: sizeLimits, ignored, fonts, lineEndings, encodings, fileTypes, actions: actionIds, keys, menus, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
const preferences = () => ({ ...defaults, ...settings.get("codemu", defaults) });
const keep = (patch) => settings.set("codemu", { ...settings.get("codemu", defaults), ...patch });
const number = (value) => i18n.number(value);
const toast = (text, kind) => popups.toast(text, kind ? { kind } : undefined);
const narrow = matchMedia("(max-width: 50rem)");

const state = { tabs: [], active: "", ready: false, languages: [], byExtension: new Map(), byFilename: new Map() };
let monaco = null;
let editor = null;
let booting = null;
const timers = new Map();
const autoTimers = new Map();

const activeTab = () => state.tabs.find((tab) => tab.id === state.active);
const nameOf = (tab) => tab.name || tr("untitled");
const isModified = (tab) => tab.model.getAlternativeVersionId() !== tab.savedVersion;
const endingOf = (value) => lineEndings.find((item) => item.value === value) ?? lineEndings[0];
const languageName = (id) => state.languages.find((item) => item.id === id)?.name ?? id;

function loadMonaco() {
  if (window.monaco) return Promise.resolve(window.monaco);
  booting ??= new Promise((resolve, reject) => {
    const base = monacoConfig.base;
    const timer = setTimeout(() => reject(new Error("timeout")), monacoConfig.loaderTimeoutMs);
    const fail = (message) => {
      clearTimeout(timer);
      reject(new Error(message));
    };
    const style = element("link");
    style.rel = "stylesheet";
    style.href = `${base}/vs/editor/editor.main.css`;
    document.head.append(style);
    const script = element("script");
    script.src = `${base}/vs/loader.js`;
    script.onerror = () => fail(base);
    script.onload = () => {
      window.require.config({ paths: { vs: `${base}/vs` } });
      window.require(["vs/editor/editor.main"], () => {
        clearTimeout(timer);
        resolve(window.monaco);
      }, (error) => fail(error?.message ?? String(error)));
    };
    document.head.append(script);
  }).catch((error) => {
    booting = null;
    throw error;
  });
  return booting;
}

function buildLanguages() {
  const list = monaco.languages.getLanguages();
  state.languages = list.map((item) => ({ id: item.id, name: item.aliases?.[0] ?? item.id })).sort((first, second) => first.name.localeCompare(second.name, undefined, { sensitivity: "base" }));
  for (const item of list) {
    for (const extension of item.extensions ?? []) if (!state.byExtension.has(extension.toLowerCase())) state.byExtension.set(extension.toLowerCase(), item.id);
    for (const filename of item.filenames ?? []) state.byFilename.set(filename.toLowerCase(), item.id);
  }
}

function languageOf(name) {
  const lower = name.toLowerCase();
  if (state.byFilename.has(lower)) return state.byFilename.get(lower);
  const dot = lower.lastIndexOf(".");
  return (dot >= 0 && state.byExtension.get(lower.slice(dot))) || "plaintext";
}

const pixel = document.createElement("canvas");
pixel.width = 1;
pixel.height = 1;
const context = pixel.getContext("2d", { willReadFrequently: true });
function hex(value, alpha = "") {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = "#000000";
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `#${[red, green, blue].map((part) => part.toString(16).padStart(2, "0")).join("")}${alpha}`;
}

function applyTheme() {
  if (!monaco) return;
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const read = (name) => style.getPropertyValue(name).trim();
  const [background, panel, foreground, muted, line, accent] = ["--bg", "--bg-1", "--fg", "--fg-1", "--border", "--highlight"].map(read);
  monaco.editor.defineTheme("codemu", {
    base: root.dataset.theme === "light" ? "vs" : "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": hex(background),
      "editor.foreground": hex(foreground),
      "editorGutter.background": hex(background),
      "minimap.background": hex(background),
      "editorWidget.background": hex(panel),
      "editorSuggestWidget.background": hex(panel),
      "editorHoverWidget.background": hex(panel),
      "editor.lineHighlightBackground": hex(panel),
      "editor.lineHighlightBorder": hex(panel),
      "editorLineNumber.foreground": hex(muted),
      "editorLineNumber.activeForeground": hex(foreground),
      "editorCursor.foreground": hex(accent),
      "focusBorder": hex(accent),
      "editorWidget.border": hex(line),
      "scrollbarSlider.background": hex(muted, "55"),
      "scrollbarSlider.hoverBackground": hex(muted, "88"),
    },
  });
  monaco.editor.setTheme("codemu");
}

const stackOf = (font) => font.stack.replace(/var\((--[\w-]+)\)/g, (match, name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim());

function editorOptions() {
  const prefs = preferences();
  const font = fonts.find((item) => item.id === prefs.font) ?? fonts[0];
  return {
    fontFamily: stackOf(font),
    fontSize: Number(prefs.size),
    fontLigatures: !!prefs.fontLigatures,
    tabSize: Number(prefs.tabSize),
    insertSpaces: !!prefs.insertSpaces,
    wordWrap: prefs.wordWrap ? "on" : "off",
    minimap: { enabled: !!prefs.minimap },
    lineNumbers: prefs.lineNumbers,
    renderWhitespace: prefs.renderWhitespace,
  };
}

async function applyPreferences() {
  const prefs = preferences();
  if (!narrow.matches) els.side.classList.toggle("closed", !prefs.sidebar);
  if (!editor) return;
  const font = fonts.find((item) => item.id === prefs.font) ?? fonts[0];
  editor.updateOptions(editorOptions());
  try {
    await document.fonts.load(`${Number(prefs.size)}px ${stackOf(font).split(",")[0]}`);
  } catch {}
  monaco.editor.remeasureFonts();
  status();
}

function problems(tab) {
  const markers = monaco.editor.getModelMarkers({ resource: tab.model.uri });
  return { errors: markers.filter((item) => item.severity === monaco.MarkerSeverity.Error).length, warnings: markers.filter((item) => item.severity === monaco.MarkerSeverity.Warning).length };
}

function status() {
  const tab = activeTab();
  if (!tab || !editor) return say("");
  const position = editor.getPosition();
  const selection = editor.getSelection();
  const options = tab.model.getOptions();
  const parts = [tr("status.position", { line: number(position.lineNumber), column: number(position.column) })];
  if (selection && !selection.isEmpty()) parts.push(tr("status.selected", { count: number(tab.model.getValueInRange(selection).length) }));
  parts.push(tr(options.insertSpaces ? "status.indentSpaces" : "status.indentTabs", { size: number(options.tabSize) }), languageName(tab.model.getLanguageId()), endingOf(tab.model.getEOL()).type, tr(`cmd.setEncoding.${tab.bom ? "utf-8-bom" : "utf-8"}`));
  const found = problems(tab);
  if (found.errors || found.warnings) parts.push(tr("status.problems", { errors: number(found.errors), warnings: number(found.warnings) }));
  say(parts.join("  ·  "));
}

function schedule(tab) {
  clearTimeout(timers.get(tab.id));
  timers.set(tab.id, setTimeout(() => persist(tab), limits.saveMs));
}

function persist(tab) {
  clearTimeout(timers.get(tab.id));
  timers.delete(tab.id);
  if (!state.tabs.includes(tab)) return Promise.resolve();
  return tabStore.put({ id: tab.id, order: state.tabs.indexOf(tab), name: tab.name, path: tab.path, handle: tab.handle, text: tab.model.getValue(), language: tab.model.getLanguageId(), eol: endingOf(tab.model.getEOL()).id, bom: tab.bom, modified: isModified(tab) }).catch(() => {});
}

const persistAll = () => Promise.all(state.tabs.map(persist));
const flush = () => Promise.all([...timers.keys()].map((id) => persist(state.tabs.find((tab) => tab.id === id))));

function refreshTab(tab) {
  const modified = isModified(tab);
  tab.label.textContent = nameOf(tab);
  tab.dot.classList.toggle("hidden", !modified);
  tab.select.title = tab.path || nameOf(tab);
  tab.select.setAttribute("aria-label", modified ? `${nameOf(tab)} (${tr("tab.modified")})` : nameOf(tab));
  tab.close.setAttribute("aria-label", tr("tab.close", { name: nameOf(tab) }));
}

function showStage() {
  const empty = !state.tabs.length;
  els.editor.classList.toggle("hidden", empty);
  els.welcome.classList.toggle("hidden", !empty);
}

function makeTab({ id = crypto.randomUUID(), name = "", path = "", handle = null, text = "", language, eol, bom = false, modified = false } = {}) {
  const model = monaco.editor.createModel(text, language ?? (name ? languageOf(name) : "plaintext"), monaco.Uri.from({ scheme: "codemu", path: `/${id}/${name || "untitled"}` }));
  const ending = eol ?? (/[\r\n]/.test(text) ? null : preferences().lineEnding);
  if (ending) model.setEOL(ending === "crlf" ? monaco.editor.EndOfLineSequence.CRLF : monaco.editor.EndOfLineSequence.LF);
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
  const tab = { id, name, path, handle, model, bom, savedVersion: modified ? -1 : model.getAlternativeVersionId(), view: null, strip, select, dot, label, close };
  model.onDidChangeContent(() => {
    refreshTab(tab);
    schedule(tab);
    autoSave(tab);
    if (tab.id === state.active) status();
  });
  select.addEventListener("click", () => activate(tab.id));
  close.addEventListener("click", () => closeTab(tab));
  strip.addEventListener("auxclick", (event) => event.button === 1 && closeTab(tab));
  state.tabs.push(tab);
  els.tabs.append(strip);
  refreshTab(tab);
  return tab;
}

function activate(id) {
  const tab = state.tabs.find((item) => item.id === id);
  if (!tab || !editor) return;
  const previous = activeTab();
  if (previous) previous.view = editor.saveViewState();
  state.active = id;
  for (const other of state.tabs) {
    const on = other === tab;
    other.strip.classList.toggle("on", on);
    other.select.setAttribute("aria-selected", String(on));
  }
  editor.setModel(tab.model);
  if (tab.view) editor.restoreViewState(tab.view);
  tab.strip.scrollIntoView({ block: "nearest", inline: "nearest" });
  showStage();
  editor.focus();
  explorer.setActive(tab.path);
  status();
  activeStore.put(id).catch(() => {});
}

async function closeTab(tab, { ask = true } = {}) {
  if (ask && isModified(tab) && !(await popups.ask({ title: tr("close.title", { name: nameOf(tab) }), text: tr("close.text"), ok: tr("close.discard"), kind: "warning" }))) return false;
  const index = state.tabs.indexOf(tab);
  if (index < 0) return true;
  state.tabs.splice(index, 1);
  tab.strip.remove();
  clearTimeout(timers.get(tab.id));
  clearTimeout(autoTimers.get(tab.id));
  timers.delete(tab.id);
  autoTimers.delete(tab.id);
  tabStore.remove(tab.id).catch(() => {});
  if (state.active === tab.id) {
    state.active = "";
    if (state.tabs.length) activate(state.tabs[Math.min(index, state.tabs.length - 1)].id);
    else {
      editor.setModel(null);
      explorer.setActive("");
      showStage();
      status();
    }
  }
  tab.model.dispose();
  persistAll();
  return true;
}

async function closeAll() {
  const modified = state.tabs.filter(isModified);
  if (modified.length && !(await popups.ask({ title: tr("close.title", { name: nameOf(modified[0]) }), text: tr("close.text"), ok: tr("close.discard"), kind: "warning" }))) return;
  for (const tab of [...state.tabs]) await closeTab(tab, { ask: false });
}

function addTab(options) {
  const tab = makeTab(options);
  activate(tab.id);
  persistAll();
  return tab;
}

async function readFile(file, handle, path = "") {
  if (file.size > limits.fileBytes) {
    toast(tr("file.tooBig", { name: file.name, limit: formatSize(limits.fileBytes) }), "error");
    return null;
  }
  try {
    for (const tab of state.tabs) {
      if (handle && tab.handle && (await tab.handle.isSameEntry(handle))) {
        activate(tab.id);
        return tab;
      }
    }
    const buffer = await file.arrayBuffer();
    if (looksBinary(buffer, limits.binaryProbeBytes)) {
      toast(tr("file.binary", { name: file.name }), "warning");
      return null;
    }
    const { text, bom } = decode(buffer);
    return addTab({ name: file.name, path, handle, text, bom });
  } catch (error) {
    toast(tr("file.failed", { name: file.name, message: error.message }), "error");
    return null;
  }
}

async function openNode(node) {
  try {
    return await readFile(await node.handle.getFile(), node.handle, node.path);
  } catch (error) {
    toast(tr("file.failed", { name: node.name, message: error.message }), "error");
    return null;
  }
}

async function openFiles() {
  if (!canPickFiles()) return els.fileInput.click();
  try {
    for (const { handle, file } of (await pickFiles(fileTypes)) ?? []) await readFile(file, handle);
  } catch (error) {
    toast(error.message, "error");
  }
}

async function openFolder() {
  try {
    const handle = await pickFolder();
    if (!handle) return;
    await explorer.setRoot(handle);
    folderStore.put(handle).catch(() => {});
    showSide("explorer");
    setSide(true);
  } catch (error) {
    toast(error.message, "error");
  }
}

async function closeFolder() {
  await explorer.setRoot(null);
  folderStore.remove().catch(() => {});
}

async function writeTab(tab, handle) {
  const prefs = preferences();
  if (prefs.formatOnSave && tab.id === state.active) {
    const action = editor.getAction("editor.action.formatDocument");
    if (action?.isSupported()) await action.run();
  }
  const blob = encode(tab.model.getValue(), tab.bom);
  if (handle) await writeHandle(handle, blob);
  else components.download(nameOf(tab), blob);
  tab.savedVersion = tab.model.getAlternativeVersionId();
  refreshTab(tab);
  persist(tab);
}

async function saveAs(tab = activeTab()) {
  if (!tab) return;
  try {
    if (canPickFiles()) {
      const handle = await pickSaveHandle(tab.name || `${tr("untitled")}.txt`, fileTypes);
      if (!handle) return;
      tab.handle = handle;
      tab.name = handle.name;
      tab.path = "";
      monaco.editor.setModelLanguage(tab.model, languageOf(handle.name));
      await writeTab(tab, handle);
      toast(tr("file.saved", { name: handle.name }));
      explorer.refresh();
    } else {
      if (!tab.name) tab.name = `${tr("untitled")}.txt`;
      await writeTab(tab, null);
      toast(tr("file.downloaded", { name: nameOf(tab) }));
    }
    status();
  } catch (error) {
    toast(tr("file.failed", { name: nameOf(tab), message: error.message }), "error");
  }
}

async function save(tab = activeTab(), { quiet = false } = {}) {
  if (!tab) return;
  if (!tab.handle) return saveAs(tab);
  try {
    if (!(await allowed(tab.handle))) return;
    await writeTab(tab, tab.handle);
    if (!quiet) toast(tr("file.saved", { name: nameOf(tab) }));
  } catch (error) {
    toast(tr("file.failed", { name: nameOf(tab), message: error.message }), "error");
  }
}

async function saveAll() {
  for (const tab of state.tabs) if (isModified(tab) && (tab.handle || tab.model.getValueLength())) await save(tab);
}

function autoSave(tab) {
  clearTimeout(autoTimers.get(tab.id));
  if (preferences().autoSave !== "afterDelay" || !tab.handle || !isModified(tab)) return;
  autoTimers.set(tab.id, setTimeout(async () => {
    if (state.tabs.includes(tab) && isModified(tab) && (await allowed(tab.handle, false))) save(tab, { quiet: true });
  }, limits.autoSaveMs));
}

async function saveOnBlur() {
  if (preferences().autoSave !== "onFocusChange") return;
  for (const tab of state.tabs) if (tab.handle && isModified(tab) && (await allowed(tab.handle, false))) save(tab, { quiet: true });
}

function trigger(id) {
  if (!editor) return;
  editor.focus();
  editor.trigger("codemu", id, null);
}

function setSide(open) {
  els.side.classList.toggle("closed", !open);
  if (!narrow.matches) keep({ sidebar: open });
}

function showSide(name) {
  const search = name === "search";
  els.explorerTab.classList.toggle("on", !search);
  els.searchTab.classList.toggle("on", search);
  els.explorerTab.setAttribute("aria-selected", String(!search));
  els.searchTab.setAttribute("aria-selected", String(search));
  els.explorerPanel.classList.toggle("hidden", search);
  els.searchPanel.classList.toggle("hidden", !search);
}

function setZoom(value) {
  keep({ size: Math.min(sizeLimits.max, Math.max(sizeLimits.min, value)) });
  applyPreferences();
}

function cycle(step) {
  if (state.tabs.length < 2) return;
  const index = state.tabs.findIndex((tab) => tab.id === state.active);
  activate(state.tabs[(index + step + state.tabs.length) % state.tabs.length].id);
}

const modelOption = (tab, key) => tab?.model.getOptions()[key];

const commands = {
  newFile: { run: () => addTab() },
  openFiles: { run: openFiles },
  openFolder: { run: openFolder },
  closeFolder: { run: closeFolder },
  save: { run: () => save() },
  saveAs: { run: () => saveAs() },
  saveAll: { run: saveAll },
  closeTab: { run: () => activeTab() && closeTab(activeTab()) },
  closeAll: { run: closeAll },
  paste: { run: async () => { try { const text = await navigator.clipboard.readText(); editor.focus(); editor.trigger("codemu", "type", { text }); } catch (error) { toast(error.message, "error"); } } },
  findInFiles: { run: () => { showSide("search"); setSide(true); search.focus(); } },
  toggleSidebar: { run: () => setSide(els.side.classList.contains("closed")), on: () => !els.side.classList.contains("closed") },
  wordWrap: { run: () => { keep({ wordWrap: !preferences().wordWrap }); applyPreferences(); }, on: () => !!preferences().wordWrap },
  minimap: { run: () => { keep({ minimap: !preferences().minimap }); applyPreferences(); }, on: () => !!preferences().minimap },
  zoomIn: { run: () => setZoom(Number(preferences().size) + sizeLimits.step) },
  zoomOut: { run: () => setZoom(Number(preferences().size) - sizeLimits.step) },
  zoomReset: { run: () => setZoom(defaults.size) },
  nextTab: { run: () => cycle(1) },
  previousTab: { run: () => cycle(-1) },
  setLanguage: {
    run: (argument, anchor) => {
      const tab = activeTab();
      if (!tab) return;
      const current = tab.model.getLanguageId();
      components.menu({ anchor, scroll: true, items: state.languages.map((item) => ({ label: item.name, checked: item.id === current, onSelect: () => { monaco.editor.setModelLanguage(tab.model, item.id); persist(tab); status(); } })) });
    },
  },
  insertSpaces: { run: () => { const tab = activeTab(); tab?.model.updateOptions({ insertSpaces: !modelOption(tab, "insertSpaces") }); status(); }, on: () => !!modelOption(activeTab(), "insertSpaces") },
  setTabSize: { run: (size) => { activeTab()?.model.updateOptions({ tabSize: Number(size) }); status(); }, on: (size) => modelOption(activeTab(), "tabSize") === Number(size) },
  setLineEnding: {
    run: (id) => {
      const tab = activeTab();
      if (!tab) return;
      tab.model.pushEOL(id === "crlf" ? monaco.editor.EndOfLineSequence.CRLF : monaco.editor.EndOfLineSequence.LF);
      status();
    },
    on: (id) => endingOf(activeTab()?.model.getEOL()).id === id,
  },
  setEncoding: {
    run: (id) => {
      const tab = activeTab();
      if (!tab) return;
      tab.bom = encodings.find((item) => item.id === id).bom;
      tab.savedVersion = tab.savedVersion === tab.model.getAlternativeVersionId() ? -1 : tab.savedVersion;
      refreshTab(tab);
      persist(tab);
      status();
    },
    on: (id) => !!activeTab() && activeTab().bom === encodings.find((item) => item.id === id).bom,
  },
  formatDocument: {
    run: async () => {
      const action = editor?.getAction("editor.action.formatDocument");
      if (!action?.isSupported()) return toast(tr("file.formatNone"), "warning");
      editor.focus();
      await action.run();
    },
  },
};
for (const [name, id] of Object.entries(actionIds)) commands[name] ??= { run: () => trigger(id) };

const labelOf = (command, argument) => tr(`cmd.${command}${argument === undefined ? "" : `.${argument}`}`);

function showMenu(menu, anchor) {
  const items = menu.items.map((entry) => {
    if (entry.separator) return { separator: true };
    const command = commands[entry.command];
    return { label: labelOf(entry.command, entry.argument), hint: entry.hint, ...(entry.checked ? { checked: !!command.on?.(entry.argument) } : {}), onSelect: () => command.run(entry.argument, anchor) };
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
  const command = keys[combo(event)];
  if (!command || !monaco) return;
  event.preventDefault();
  commands[command].run();
});

function reveal({ path, handle, line, column, length }) {
  const open = state.tabs.find((tab) => (path && tab.path === path) || (!path && handle && tab.handle === handle));
  const finish = (tab) => {
    if (!tab) return;
    activate(tab.id);
    const range = new monaco.Range(line, column, line, column + length);
    editor.setSelection(range);
    editor.revealRangeInCenter(range);
  };
  if (open) finish(open);
  else if (handle) openNode({ handle, path, name: handle.name }).then(finish);
}

const explorer = createExplorer({
  body: els.explorerBody,
  tr,
  popups,
  components,
  config: { ignored, treeEntries: limits.treeEntries },
  onOpen: openNode,
  onPick: openFolder,
  onRoot: () => {},
  onChange: ({ type, path, kind }) => {
    if (type !== "deleted") return;
    for (const tab of [...state.tabs]) {
      if (!tab.path || !(tab.path === path || (kind === "directory" && tab.path.startsWith(`${path}/`)))) continue;
      if (isModified(tab)) {
        tab.handle = null;
        tab.path = "";
        persist(tab);
      } else closeTab(tab, { ask: false });
    }
  },
});

const search = createSearch({
  els: { input: els.searchInput, case: els.searchCase, word: els.searchWord, regex: els.searchRegex, go: els.searchGo, results: els.searchResults },
  tr,
  components,
  config: { ignored, searchFiles: limits.searchFiles, searchResults: limits.searchResults, searchFileBytes: limits.searchFileBytes, binaryProbeBytes: limits.binaryProbeBytes },
  explorer,
  tabs: () => state.tabs.map((tab) => ({ path: tab.path, name: nameOf(tab), handle: tab.handle, getText: () => tab.model.getValue() })),
  onOpen: reveal,
});

els.explorerTab.addEventListener("click", () => showSide("explorer"));
els.searchTab.addEventListener("click", () => showSide("search"));
els.explorerNewFile.addEventListener("click", () => explorer.create("file"));
els.explorerNewFolder.addEventListener("click", () => explorer.create("folder"));
els.explorerRefresh.addEventListener("click", () => explorer.refresh());
els.explorerOpen.addEventListener("click", openFolder);
els.newTabButton.addEventListener("click", () => monaco && addTab());
els.welcomeFolder.addEventListener("click", openFolder);
els.welcomeFiles.addEventListener("click", openFiles);
els.welcomeNew.addEventListener("click", () => addTab());
els.fileInput.addEventListener("change", async () => {
  const files = [...els.fileInput.files];
  els.fileInput.value = "";
  for (const file of files) await readFile(file, null);
});

const stage = els.editor.parentElement;
stage.addEventListener("dragover", (event) => {
  event.preventDefault();
  stage.classList.add("dropping");
});
for (const type of ["dragleave", "dragend"]) stage.addEventListener(type, () => stage.classList.remove("dropping"));
stage.addEventListener("drop", async (event) => {
  event.preventDefault();
  stage.classList.remove("dropping");
  if (!monaco) return;
  const pending = [...event.dataTransfer.items].filter((item) => item.kind === "file" && item.getAsFileSystemHandle).map((item) => item.getAsFileSystemHandle());
  const handles = (await Promise.all(pending)).filter(Boolean);
  if (handles.length) {
    for (const handle of handles) {
      if (handle.kind === "directory") {
        await explorer.setRoot(handle);
        folderStore.put(handle).catch(() => {});
        setSide(true);
      } else await readFile(await handle.getFile(), handle);
    }
    return;
  }
  for (const file of await transfer.take(event)) await readFile(file, null);
});

document.addEventListener("visibilitychange", () => document.hidden && flush());
window.addEventListener("pagehide", flush);
window.addEventListener("blur", saveOnBlur);
settings.onChange("codemu", defaults, applyPreferences);
window.addEventListener("fonts:changed", applyPreferences);
settings.listen("codemu", (message) => {
  if (message.type === "tabsChanged") restore(true);
});
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
i18n.onChange(() => {
  buildMenuBar();
  for (const tab of state.tabs) refreshTab(tab);
  explorer.render();
  status();
});

async function restore(reset = false) {
  if (!editor) return;
  for (const tab of [...state.tabs]) {
    tab.strip.remove();
    tab.model.dispose();
  }
  state.tabs.length = 0;
  state.active = "";
  if (reset) {
    await explorer.setRoot(null);
    editor.setModel(null);
  }
  const records = reset ? [] : (await tabStore.all()).sort((first, second) => first.order - second.order);
  for (const record of records) makeTab(record);
  const folder = reset ? undefined : await folderStore.get();
  if (folder) await explorer.setRoot(folder);
  const wanted = reset ? undefined : await activeStore.get();
  const first = state.tabs.find((tab) => tab.id === wanted) ?? state.tabs[0];
  if (first) activate(first.id);
  else {
    showStage();
    status();
  }
}

async function boot() {
  els.loadingRetry.classList.add("hidden");
  els.loading.querySelector(".spinner").classList.remove("hidden");
  const text = els.loading.querySelector(".loading-text");
  text.textContent = tr("loading.editor");
  els.loading.classList.remove("hidden");
  try {
    monaco = await loadMonaco();
  } catch (error) {
    text.textContent = tr("loading.failed", { message: error.message });
    els.loading.querySelector(".spinner").classList.add("hidden");
    els.loadingRetry.classList.remove("hidden");
    return;
  }
  buildLanguages();
  const prefs = preferences();
  const font = fonts.find((item) => item.id === prefs.font) ?? fonts[0];
  try {
    await document.fonts.load(`${Number(prefs.size)}px ${stackOf(font).split(",")[0]}`);
  } catch {}
  els.editor.classList.remove("hidden");
  editor = monaco.editor.create(els.editor, { ...editorOptions(), automaticLayout: true, scrollBeyondLastLine: false, smoothScrolling: true, cursorSmoothCaretAnimation: "on", bracketPairColorization: { enabled: true }, padding: { top: 8, bottom: 8 }, model: null });
  applyTheme();
  editor.onDidChangeCursorPosition(status);
  editor.onDidChangeCursorSelection(status);
  editor.onDidChangeModelLanguage(status);
  monaco.editor.onDidChangeMarkers(status);
  els.loading.classList.add("hidden");
  await restore();
  applyPreferences();
}

els.loadingRetry.addEventListener("click", boot);
$("header").querySelector(".logo").after(els.menuBar);
buildMenuBar();
applyPreferences();
account.bind(els.accountButton);
if (narrow.matches) els.side.classList.add("closed");

const starter = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  starter.disconnect();
  boot();
});
if (els.main.getClientRects().length) boot();
else starter.observe(els.main);
