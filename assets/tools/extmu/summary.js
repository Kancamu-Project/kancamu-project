import { text, $, element, notice, activeTab, readPage } from "./common.js";
import { summary as config } from "./config.js";

const notifier = notice();
const state = { tab: null, controller: null, busy: false };

function split(value) {
  const chunks = [];
  let current = "";
  for (const paragraph of value.split(/\n+/)) {
    if (current && current.length + paragraph.length > config.chunkChars) {
      chunks.push(current);
      current = "";
    }
    current += (current ? "\n" : "") + paragraph.slice(0, config.chunkChars);
  }
  if (current) chunks.push(current);
  return chunks.slice(0, config.maxChunks);
}

const options = () => {
  const language = chrome.i18n.getUILanguage().split("-")[0];
  return { type: $("summary-type").value, format: "plain-text", length: config.length, outputLanguage: config.languages.includes(language) ? language : config.languages[0] };
};

const say = (message) => { $("summary-status").textContent = message; };

async function availability() {
  if (!("Summarizer" in self)) return "unsupported";
  return Summarizer.availability(options());
}

async function check() {
  if (state.busy) return;
  const found = await availability();
  $("summary-run").disabled = ["unsupported", "unavailable"].includes(found);
  say(text(found === "unsupported" ? "summary.unsupported" : found === "unavailable" ? "summary.unavailable" : found === "available" ? "summary.ready" : "summary.downloadNeeded"));
}

async function run() {
  if (state.busy) return state.controller.abort();
  const controller = new AbortController();
  Object.assign(state, { busy: true, controller });
  const tab = await activeTab();
  state.tab = tab;
  $("summary-result").textContent = "";
  $("summary-run").lastElementChild.textContent = text("summary.cancel");
  let summarizer = null;
  try {
    say(text("summary.reading"));
    const result = await readPage(tab);
    if (result.text.length < config.minChars) throw new Error("empty");
    summarizer = await Summarizer.create({
      ...options(),
      sharedContext: result.title,
      signal: controller.signal,
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (event) => say(text("summary.downloading", Math.round(event.loaded * 100))));
      },
    });
    const chunks = split(result.text);
    let source = chunks[0];
    if (chunks.length > 1) {
      const parts = [];
      for (const [index, chunk] of chunks.entries()) {
        say(text("summary.part", index + 1, chunks.length));
        parts.push(await summarizer.summarize(chunk, { signal: controller.signal }));
      }
      source = parts.join("\n\n");
    }
    say(text("summary.writing"));
    const answer = await summarizer.summarize(source, { signal: controller.signal, context: result.title });
    if (state.tab === tab) $("summary-result").textContent = answer.trim();
    say("");
  } catch (error) {
    if (error.name === "AbortError") say("");
    else if (error.message === "unreadable") say(text("summary.unreadable"));
    else if (error.message === "empty") say(text("summary.empty"));
    else notifier.show(text("summary.failed", error.message), "error");
  } finally {
    summarizer?.destroy();
    Object.assign(state, { busy: false, controller: null });
    $("summary-run").lastElementChild.textContent = text("summary.run");
    check();
  }
}

async function follow() {
  const tab = await activeTab();
  if (tab !== state.tab) {
    state.controller?.abort();
    state.tab = tab;
    $("summary-result").textContent = "";
  }
  check();
}

for (const name of config.types) $("summary-type").append(Object.assign(element("option", "", text(`summary.type.${name}`)), { value: name }));
$("summary-note").textContent = text("summary.note");
$("summary-run").addEventListener("click", run);
$("summary-type").addEventListener("change", check);
chrome.tabs.onActivated.addListener(follow);
chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.url && tabId === state.tab) follow(); });
document.addEventListener("tabchange", (event) => { if (event.detail === "summary") follow(); });
