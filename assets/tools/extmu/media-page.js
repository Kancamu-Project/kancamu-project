import { text, $, element, send, notice, formatSize, save, addressOf, debounce, activeTab } from "./common.js";
import { createMedia } from "./media.js";
import { media as config } from "./config.js";

const els = { note: $("media-note"), list: $("media-list") };
const notifier = notice();
const later = debounce();
const state = { active: null, page: { title: "", url: "" }, engine: null, done: new Set(), sources: new Map(), failed: [], busy: new Map(), thumbs: new Map(), framing: false, running: false };
const kinds = (id) => config.filters.find((item) => item.id === id).kinds;
const visible = () => !$("media-panel").classList.contains("hidden");

function mediaName(offer) {
  const title = (state.page.title || addressOf(state.page.url)?.hostname || "media").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return `${title}${offer.height ? ` ${offer.height}p` : ""}`;
}

function offerLine(offer) {
  const source = offer.parts[0];
  const parts = [["file", "image"].includes(source.type) ? (source.container || source.type).toUpperCase() : source.type.toUpperCase()];
  if (offer.height) parts.push(text("media.quality", offer.height));
  if (source.codec) parts.push(source.codec.replace(/\.[^,+]*/g, ""));
  if (offer.size) parts.push(formatSize(offer.size));
  else if (offer.bandwidth) parts.push(`${Math.round(offer.bandwidth / 1000)} kbps`);
  return parts.join(" · ");
}

function draw() {
  const all = state.engine ? state.engine.offers([...state.sources.values()]) : [];
  const wanted = kinds($("media-type").value);
  const offers = wanted.length ? all.filter((offer) => wanted.includes(offer.kind)) : all;
  els.note.textContent = text("media.note");
  const nodes = offers.map((offer) => {
    const busy = state.busy.get(offer.id);
    const row = element("div", `offer${offer.drm ? " bad" : ""}`);
    row.title = offer.parts.map((part) => part.url ?? part.representation?.id ?? "").join("\n");
    const icon = element("div", "thumb");
    const picture = state.thumbs.get(offer.id);
    if (picture) {
      const image = element("img");
      image.src = picture;
      image.alt = "";
      icon.append(image);
    } else icon.append(element("span", `icon icon-${offer.kind === "audio" ? "audio" : offer.kind === "live" ? "warning" : offer.kind === "image" ? "image" : "video"}`));
    const box = element("div");
    box.append(element("div", "title", text(`media.${offer.kind}`)), element("div", "detail-text", offer.drm ? text("media.drm") : offer.live ? text("media.liveNote") : busy?.text || offerLine(offer)));
    const button = element("button", busy ? "" : "primary");
    button.type = "button";
    button.disabled = offer.drm || offer.live;
    button.append(element("span", `icon icon-${busy ? "close" : "download"}`), element("span", "", text(busy ? "media.cancel" : "media.download")));
    button.addEventListener("click", () => (busy ? busy.controller.abort() : download(offer)));
    row.append(icon, box, button);
    if (busy) {
      const bar = element("div", "bar");
      const fill = element("span");
      fill.style.width = `${busy.percent ?? 0}%`;
      bar.append(fill);
      row.append(bar);
    }
    return row;
  });
  if (state.running && !offers.length) nodes.push(element("p", "hint", text("media.analyzing")));
  if (!nodes.length) nodes.push(element("p", "hint", text(all.length ? "media.noMatch" : "media.empty")));
  for (const failure of state.failed) nodes.push(element("p", "hint", text("media.analyzeFailed", failure.host, failure.message)));
  els.list.replaceChildren(...nodes);
}

function shrink(bytes) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([bytes]));
    const image = new Image();
    image.addEventListener("load", () => {
      const canvas = document.createElement("canvas");
      canvas.width = config.thumbWidth;
      canvas.height = Math.round(config.thumbWidth * (image.naturalHeight / (image.naturalWidth || 1)));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL(config.thumbType, config.thumbQuality));
    });
    image.addEventListener("error", () => { URL.revokeObjectURL(url); resolve(""); });
    image.src = url;
  });
}

function frame(bytes) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    const video = document.createElement("video");
    const done = (value) => {
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => done(""), config.thumbWaitMs);
    video.muted = true;
    video.preload = "auto";
    video.addEventListener("error", () => done(""));
    video.addEventListener("loadeddata", () => { video.currentTime = Math.min(config.thumbTime, video.duration || config.thumbTime); });
    video.addEventListener("seeked", () => {
      const canvas = document.createElement("canvas");
      canvas.width = config.thumbWidth;
      canvas.height = Math.round(config.thumbWidth * (video.videoHeight / (video.videoWidth || 1)));
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL(config.thumbType, config.thumbQuality));
    });
    video.src = url;
  });
}

async function thumbnails() {
  if (state.framing || !state.engine) return;
  state.framing = true;
  const { thumbs, engine } = state;
  try {
    for (const offer of engine.offers([...state.sources.values()])) {
      if (state.thumbs !== thumbs) return;
      if (thumbs.has(offer.id) || offer.kind === "audio" || offer.live) continue;
      thumbs.set(offer.id, "");
      try {
        const bytes = await engine.thumbnail(offer.parts[0]);
        if (bytes) thumbs.set(offer.id, await (offer.kind === "image" ? shrink(bytes) : frame(bytes)));
      } catch {
        thumbs.set(offer.id, "");
      }
      if (state.thumbs === thumbs) draw();
    }
  } finally {
    state.framing = false;
  }
}

async function download(offer) {
  const controller = new AbortController();
  const busy = { controller, text: "", percent: 0 };
  state.busy.set(offer.id, busy);
  const totals = new Map();
  draw();
  const progress = (value) => {
    if (value.segments) {
      busy.text = text("media.segments", value.part, value.parts, value.segments, value.count);
      busy.percent = ((value.part - 1 + value.segments / value.count) / value.parts) * 100;
    } else {
      const done = (totals.get(value.part) ?? 0) + value.bytes;
      totals.set(value.part, done);
      busy.text = value.total ? text("media.progress", formatSize(done), formatSize(value.total)) : formatSize(done);
      busy.percent = value.total ? ((value.part - 1 + done / value.total) / value.parts) * 100 : 0;
    }
    later("draw", draw, 150);
  };
  try {
    const { files, notes } = await state.engine.download(offer, { progress, signal: controller.signal });
    const name = mediaName(offer);
    for (const file of files) save(`${name}${file.label ? ` (${file.label})` : ""}.${file.ext}`, file.blob);
    notifier.show(notes.includes("separate") ? text("media.separate") : text("media.saved", `${name}.${files[0].ext}`), notes.includes("separate") ? "info" : "success");
  } catch (error) {
    if (error.name !== "AbortError" && error.message !== "aborted") notifier.show(error.message === "drm" ? text("media.drm") : error.message === "live" ? text("media.liveNote") : text("media.failed", error.message), ["drm", "live"].includes(error.message) ? "warning" : "error");
  } finally {
    state.busy.delete(offer.id);
    draw();
  }
}

async function refresh() {
  if (state.active === null || !visible()) return;
  const { candidates, page } = await send({ type: "media", tabId: state.active });
  if (state.engine === null || state.page.url !== page.url) Object.assign(state, { engine: createMedia({ page }), done: new Set(), sources: new Map(), failed: [], busy: new Map(), thumbs: new Map() });
  state.page = page;
  draw();
  if (state.running) return;
  state.running = true;
  try {
    for (const candidate of candidates) {
      if (state.done.has(candidate.key)) continue;
      state.done.add(candidate.key);
      try {
        for (const source of await state.engine.analyze(candidate)) if (source.listed || !state.sources.get(source.id)?.listed) state.sources.set(source.id, source);
      } catch (error) {
        state.failed.push({ host: candidate.host, message: error.message });
      }
      draw();
    }
  } finally {
    state.running = false;
    draw();
  }
  thumbnails();
}

async function follow() {
  const tab = await activeTab();
  if (tab !== state.active) Object.assign(state, { active: tab, engine: null, done: new Set(), sources: new Map(), failed: [], busy: new Map(), thumbs: new Map() });
  await refresh();
}
chrome.tabs.onActivated.addListener(follow);
chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status === "complete" && tabId === state.active) later("refresh", refresh, 500); });
document.addEventListener("tabchange", (event) => { if (event.detail === "media") follow(); });

const port = chrome.runtime.connect({ name: "panel" });
port.onMessage.addListener((message) => {
  if (message.type === "media" && message.tabId === state.active) later("refresh", refresh, 600);
});

for (const item of config.filters) $("media-type").append(Object.assign(element("option", "", text(`media.filter.${item.id}`)), { value: item.id }));
$("media-type").addEventListener("change", draw);

draw();
await follow();
