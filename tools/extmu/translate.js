import { text, $, element, notice, activeTab, readPage } from "./common.js";
import { translate as config } from "./config.js";

const notifier = notice();
const state = { tab: null, controller: null, busy: false };
const names = new Intl.DisplayNames([chrome.i18n.getUILanguage()], { type: "language" });
const name = (code) => names.of(code) ?? code;
const say = (message) => { $("translate-status").textContent = message; };
const fail = (code, ...values) => Object.assign(new Error(code), { values });
const within = (work) => Promise.race([work, new Promise((resolve, reject) => setTimeout(() => reject(fail("timeout")), config.waitMs))]);

function units(value) {
  const list = [];
  let total = 0;
  for (const paragraph of value.split(/\n+/)) {
    const clean = paragraph.trim();
    if (!clean) continue;
    if (total + clean.length > config.maxChars) break;
    total += clean.length;
    const pieces = [];
    let current = "";
    for (const sentence of clean.match(/[^.!?。！？]+[.!?。！？]*\s*/g) ?? [clean]) {
      if (current && current.length + sentence.length > config.chunkChars) {
        pieces.push(current);
        current = "";
      }
      current += sentence.slice(0, config.chunkChars);
    }
    if (current) pieces.push(current);
    list.push(pieces);
  }
  return list;
}

async function detect(sample, declared) {
  const base = declared.split("-")[0];
  if (base) return base;
  if (!("LanguageDetector" in self) || (await within(LanguageDetector.availability())) !== "available") return "";
  const detector = await within(LanguageDetector.create());
  const [best] = await within(detector.detect(sample));
  detector.destroy();
  return best?.detectedLanguage && best.detectedLanguage !== "und" ? best.detectedLanguage : "";
}

function check() {
  if ("Translator" in self) return;
  $("translate-run").disabled = true;
  say(text("translate.unsupported"));
}

async function run() {
  if (state.busy) return state.controller.abort();
  const controller = new AbortController();
  const tab = await activeTab();
  Object.assign(state, { busy: true, controller, tab });
  $("translate-result").replaceChildren();
  $("translate-run").lastElementChild.textContent = text("translate.cancel");
  let translator = null;
  try {
    say(text("translate.reading"));
    const page = await readPage(tab);
    if (!page.text) throw fail("empty");
    say(text("translate.detecting"));
    const source = await detect(page.text.slice(0, config.sampleChars), page.language);
    const target = $("translate-target").value;
    if (!source) throw fail("unknown");
    if (source === target) throw fail("same", name(target));
    const pair = { sourceLanguage: source, targetLanguage: target };
    const found = await within(Translator.availability(pair));
    if (found === "unavailable") throw fail("unavailable", name(source), name(target));
    if (found !== "available" && !navigator.userActivation.isActive) throw fail("press");
    say(text("translate.preparing"));
    translator = await Translator.create({
      ...pair,
      signal: controller.signal,
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (event) => say(text("translate.downloading", Math.round(event.loaded * 100))));
      },
    });
    const list = units(page.text);
    for (const [index, pieces] of list.entries()) {
      const done = [];
      for (const piece of pieces) done.push(await translator.translate(piece, { signal: controller.signal }));
      if (state.tab === tab) $("translate-result").append(element("p", "", done.join(" ").trim()));
      say(text("translate.progress", index + 1, list.length));
    }
    say(text("translate.done", name(source), name(target)));
  } catch (error) {
    if (error.name === "AbortError") say("");
    else if (["unreadable", "empty", "unknown", "same", "unavailable", "timeout", "press"].includes(error.message)) say(text(`translate.${error.message}`, ...(error.values ?? [])));
    else notifier.show(text("translate.failed", error.message), "error");
  } finally {
    translator?.destroy();
    Object.assign(state, { busy: false, controller: null });
    $("translate-run").lastElementChild.textContent = text("translate.run");
    check();
  }
}

async function follow() {
  const tab = await activeTab();
  if (tab !== state.tab) {
    state.controller?.abort();
    state.tab = tab;
    $("translate-result").replaceChildren();
    say("");
  }
  check();
}

const stored = (await chrome.storage.local.get("translateTo")).translateTo;
const language = chrome.i18n.getUILanguage().split("-")[0];
for (const code of config.targets) $("translate-target").append(Object.assign(element("option", "", name(code)), { value: code }));
$("translate-target").value = config.targets.includes(stored) ? stored : config.targets.includes(language) ? language : "en";
$("translate-note").textContent = text("translate.note");
$("translate-run").addEventListener("click", run);
$("translate-target").addEventListener("change", () => chrome.storage.local.set({ translateTo: $("translate-target").value }));
chrome.tabs.onActivated.addListener(follow);
chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.url && tabId === state.tab) follow(); });
document.addEventListener("tabchange", (event) => { if (event.detail === "translate") follow(); });
check();
