import { AutoModel, AutoProcessor, RawImage, pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
import { i18n, popups, account, settings, storage, urlState, transfer, autocomplete, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { bmpBlob, icoBlob, pdfBlob, wavBlob, mp3Blob, codedAudio, gifBlob } from "./convert.js";

env.allowLocalModels = false;

await i18n.load(appData);
i18n.selects();

const { extensionOf, formatSize } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "quality-field", "compress-size-field", "run-label", "sidebar", "sidebar-nav", "menu-button", "model-bar", "compress-bar", "quality-range", "quality-value", "compress-format-select", "compress-size-label", "compress-size-select", "compress-fps-field", "compress-fps-select", "compress-button", "original-title", "result-title", "model-select", "frame-rate-select", "format-select", "colour-input", "stop-button", "zip-button", "download-label", "drop-zone", "choose-button", "drive-button", "file-input", "result-area", "background-switch", "another-button", "save-button", "download-button",
  "original-image", "result-image", "status",
  "account-button", 
  "drive-dialog", "drive-close-button", "drive-search", "drive-list", "drive-message"
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { models, tools, backgrounds, downloadSuffix, saveFolder, media, mimeTypes, video, upscale: upscaling, compress: compression, convert: convertion, settings: { defaults } } = i18n.data;
const preferences = settings.get("studiomu", defaults);
const fromUrl = (name, fallback) => urlState.get(name) || fallback;
const TOOLS = tools.map((tool) => tool.id);
const modelFor = (tool, id) => models.find((model) => model.tool === tool && model.id === id) || models.find((model) => model.tool === tool);
const mediaTypes = () => new Set([...media.image, ...media.video, ...(state.tool === "convert" ? media.audio : [])]);
const kindOf = (file) => {
  const extension = extensionOf(file.name);
  for (const kind of ["image", "video", "audio"]) if (file.type.startsWith(`${kind}/`) || media[kind].includes(extension)) return kind;
  return "";
};

const state = {
  tool: TOOLS.includes(fromUrl("tool", preferences.tool)) ? fromUrl("tool", preferences.tool) : TOOLS[0],
  chosen: { cutout: modelFor("cutout", fromUrl("model", preferences.model)), upscale: modelFor("upscale", fromUrl("upscaleModel", preferences.upscaleModel)) },
  get model() { return this.chosen[this.tool]; },
  broken: false,
  engines: new Map(),
  file: null,
  kind: "image",
  fps: video.fpsOptions.includes(Number(fromUrl("fps", preferences.fps))) ? Number(fromUrl("fps", preferences.fps)) : Number(preferences.fps),
  frames: [],
  sound: undefined,
  playId: 0,
  stop: false,
  busy: false,
  store: null,
  token: "",
  name: "",
  original: "",
  cutout: null,
  cutoutUrl: "",
  background: backgrounds.includes(fromUrl("background", preferences.background)) ? fromUrl("background", preferences.background) : backgrounds[0],
  customColour: preferences.customColour,
  format: fromUrl("format", preferences.format),
  options: {
    image: { quality: Number(preferences.imageQuality), format: preferences.imageFormat, side: preferences.imageSide },
    video: { quality: Number(preferences.videoQuality), format: preferences.videoFormat, resolution: preferences.videoResolution, fps: Number(preferences.videoFps) },
    audio: { quality: Number(preferences.audioQuality) },
  },
  convertFormat: { image: preferences.convertImageFormat, animation: preferences.convertAnimationFormat, video: preferences.convertVideoFormat, audio: preferences.convertAudioFormat },
  category: "",
  packed: null,
  run: 0,
  videoFormats: null,
};
let compressTimer = 0;

const say = components.status(els.status);
let working = null;
function work(text, fraction) {
  if (working && (fraction === undefined) !== !working.bar) rest();
  if (working) working.note.set(text, fraction);
  else working = { note: popups.toast(text, { kind: "info", duration: 0, ...(fraction === undefined ? {} : { progress: fraction }) }), bar: fraction !== undefined };
}
function rest() { working?.note.close(); working = null; }

async function loadEngine(model) {
  if (state.engines.has(model.id)) return state.engines.get(model.id);
  const adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null;
  if (!adapter) throw Object.assign(new Error("no WebGPU"), { code: "noGpu" });
  const dtype = model.dtypeWithFloat16 && adapter.features.has("shader-f16") ? model.dtypeWithFloat16 : model.dtype;
  const files = new Map();
  let note = null;
  const show = (text, fraction) => (note ? note.set(text, fraction) : (note = popups.toast(text, { duration: 0, progress: fraction ?? 0 })));
  const progress_callback = (info) => {
    if (info.status === "progress" && info.file) {
      files.set(info.file, { loaded: info.loaded, total: info.total });
      let loaded = 0, total = 0;
      for (const file of files.values()) { loaded += file.loaded; total += file.total; }
      const percent = total ? Math.round((loaded / total) * 100) : 0;
      show(tr("status.loadingModel", { percent }), percent / 100);
    } else if (info.status === "ready") show(tr("status.preparingModel"));
  };
  try {
    let engine;
    if (model.loader === "upscale") {
      engine = { upscaler: await pipeline("image-to-image", model.id, { device: "webgpu", dtype, progress_callback }) };
    } else if (model.loader === "pipeline") {
      engine = { segmenter: await pipeline("background-removal", model.id, { device: "webgpu", dtype, progress_callback }) };
    } else {
      const [processor, net] = await Promise.all([
        AutoProcessor.from_pretrained(model.id, { progress_callback }),
        AutoModel.from_pretrained(model.id, { config: { model_type: "custom" }, device: "webgpu", dtype, progress_callback }),
      ]);
      engine = { processor, net };
    }
    state.engines.set(model.id, engine);
    return engine;
  } finally {
    note?.close();
  }
}

async function cutOut(model, engine, canvas, context) {
  const image = RawImage.fromCanvas(canvas);
  if (model.loader === "pipeline") {
    const result = await engine.segmenter(image);
    const cut = Array.isArray(result) ? result[0] : result;
    context.putImageData(new ImageData(new Uint8ClampedArray(cut.data), cut.width, cut.height), 0, 0);
    return;
  }
  const { pixel_values } = await engine.processor(image);
  const { output } = await engine.net({ input: pixel_values });
  const mask = await RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < mask.data.length; i++) pixels.data[i * 4 + 3] = mask.data[i];
  context.putImageData(pixels, 0, 0);
}

async function upscaleImage(model, engine, source, onPart) {
  const { tile, overlap } = upscaling;
  const scale = model.scale;
  const { width, height } = source;
  const result = Object.assign(document.createElement("canvas"), { width: width * scale, height: height * scale });
  const context = result.getContext("2d", { willReadFrequently: true });
  const reader = source.getContext("2d", { willReadFrequently: true });
  const across = Math.ceil(width / tile), down = Math.ceil(height / tile);
  const piece = document.createElement("canvas");
  for (let row = 0; row < down; row++) {
    for (let column = 0; column < across; column++) {
      if (state.stop) throw Object.assign(new Error("stopped"), { code: "stopped" });
      const x0 = column * tile, y0 = row * tile, x1 = Math.min(width, x0 + tile), y1 = Math.min(height, y0 + tile);
      const left = Math.max(0, x0 - overlap), top = Math.max(0, y0 - overlap), right = Math.min(width, x1 + overlap), bottom = Math.min(height, y1 + overlap);
      piece.width = right - left; piece.height = bottom - top;
      piece.getContext("2d").putImageData(reader.getImageData(left, top, piece.width, piece.height), 0, 0);
      const made = await engine.upscaler(RawImage.fromCanvas(piece));
      const rgba = (Array.isArray(made) ? made[0] : made).rgba();
      context.putImageData(new ImageData(new Uint8ClampedArray(rgba.data), rgba.width, rgba.height), left * scale, top * scale, (x0 - left) * scale, (y0 - top) * scale, (x1 - x0) * scale, (y1 - y0) * scale);
      onPart?.(row * across + column + 1, across * down);
    }
  }
  context.globalCompositeOperation = "destination-in";
  context.drawImage(source, 0, 0, result.width, result.height);
  context.globalCompositeOperation = "source-over";
  return result;
}

const upscaledSize = (width, height, model) => [width * model.scale, height * model.scale];

const hasResult = () => (packing() ? !!state.packed : state.kind === "video" ? state.frames.length > 0 : !!state.cutout);
const idle = () => say(tr(`status.idle.${state.tool}`));
const compressing = () => state.tool === "compress";
const suffix = () => downloadSuffix[state.tool];
const saveTo = () => state.packed?.folder ?? saveFolder;
const fills = () => state.tool === "cutout" && state.background !== "transparent";
function setReady(ready) {
  for (const button of [els.downloadButton, els.saveButton, els.zipButton]) button.disabled = !ready;
}
function renderMode() {
  const isVideo = state.kind === "video" && !els.resultArea.classList.contains("hidden");
  const open = !els.resultArea.classList.contains("hidden");
  els.downloadLabel.textContent = tr(packing() ? "download.file" : isVideo ? "download.video" : "download");
  els.zipButton.classList.toggle("hidden", !isVideo || packing());
  els.formatSelect.classList.toggle("hidden", !isVideo || packing());
  els.backgroundSwitch.classList.toggle("hidden", state.tool !== "cutout");
  els.modelBar.classList.toggle("hidden", packing());
  els.compressBar.classList.toggle("hidden", !packing());
  els.fileInput.accept = converting() ? "image/*,video/*,audio/*" : "image/*,video/*";
  els.runLabel.textContent = tr(converting() ? "convert.run" : "compress.run");
  els.compressButton.classList.toggle("hidden", !(packing() && !live() && open));
  if (packing()) buildOptions();
  showSizes();
  chooseBackground(state.background);
}

function showSizes() {
  const sized = packing() && state.file;
  els.originalTitle.textContent = sized ? tr("original.size", { size: formatSize(state.file.size) }) : tr("original");
  els.resultTitle.textContent = sized && state.packed ? tr("result.size", { size: formatSize(state.packed.blob.size), percent: percentOf(state.packed.blob.size / state.file.size - 1) }) : tr("result");
}
const percentOf = (ratio) => i18n.number(ratio, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });

async function handleFile(file) {
  if (state.busy || !file) return;
  if (state.broken) return popups.toast(tr("error.reload"), { kind: "error" });
  const kind = kindOf(file);
  if (!kind || (kind === "audio" && state.tool !== "convert")) return popups.toast(tr("error.notImage"), { kind: "error" });
  const animated = kind === "image" && (file.type === "image/gif" || extensionOf(file.name) === "gif") && !!window.ImageDecoder;
  state.busy = true;
  clearImages();
  Object.assign(state, { file, kind, category: animated ? "animation" : kind, name: file.name.replace(/\.[^.]+$/, "") || kind, original: URL.createObjectURL(file) });
  els.originalImage.setAttribute("aria-label", file.name);
  if (kind === "image") els.originalImage.style.setProperty("--image", `url("${state.original}")`);
  else if (kind === "audio") els.originalImage.replaceChildren(Object.assign(document.createElement("audio"), { src: state.original, controls: true }));
  else els.originalImage.replaceChildren(Object.assign(document.createElement("video"), { src: state.original, controls: true, muted: true, loop: true, playsInline: true }));
  els.dropZone.classList.add("hidden");
  els.resultArea.classList.remove("hidden");
  setReady(false);
  renderMode();
  const started = performance.now();
  try {
    if (packing()) {
      if (compressing() && kind === "image" && file.type === "image/gif") throw new Error(tr("error.gifCompress"));
      if (live()) await liveResult();
      else await prepareJob();
    } else if (kind === "image") await processImage(file, started); else await processVideo(started);
  } catch (error) {
    console.error(error);
    state.broken = /OrtRun|ShaderModule|storage buffers|WebGPU|GPU/i.test(String(error.message)) && error.code !== "noGpu" && error.code !== "stopped";
    if (error.code === "stopped") popups.toast(tr("status.stopped"), { kind: "warning" });
    else popups.toast(error.code === "noGpu" ? tr("error.noGpu") : state.broken ? tr("error.gpu", { message: String(error.message).replace(/\s+/g, " ").slice(-80) }) : tr("error.failed", { message: error.message || error }), { kind: "error" });
  } finally {
    rest();
    els.stopButton.classList.add("hidden");
    state.busy = false;
  }
}

async function processImage(file, started) {
  const bitmap = await readBitmap(file);
  let canvas = document.createElement("canvas");
  canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const model = state.model;
  if (model.tool === "upscale") {
    const [width, height] = upscaledSize(canvas.width, canvas.height, model);
    if (width * height > upscaling.maxPixels) throw new Error(tr("error.tooLarge", { width: i18n.number(width), height: i18n.number(height) }));
  }
  const engine = await loadEngine(model);
  let result = canvas;
  if (model.tool === "upscale") {
    state.stop = false;
    els.stopButton.classList.remove("hidden");
    work(tr("status.processing.upscale", { done: 0, total: "…" }), 0);
    result = await upscaleImage(model, engine, canvas, (done, total) => work(tr("status.processing.upscale", { done, total }), done / total));
  } else {
    work(tr("status.processing.cutout"));
    await cutOut(model, engine, canvas, context);
  }
  canvas = result;
  state.cutout = canvas;
  state.cutoutUrl = URL.createObjectURL(await toBlob(canvas));
  els.resultImage.style.setProperty("--image", `url("${state.cutoutUrl}")`);
  els.resultImage.setAttribute("aria-label", tr("result"));
  setReady(true);
  popups.toast(tr("status.done", { seconds: seconds(started), width: canvas.width, height: canvas.height }));
}

const seconds = (started) => i18n.number((performance.now() - started) / 1000, { maximumFractionDigits: 1 });

const waitFor = (target, name) => new Promise((resolve, reject) => {
  const done = () => { target.removeEventListener(name, ok); target.removeEventListener("error", bad); };
  const ok = () => { done(); resolve(); };
  const bad = () => { done(); reject(new Error(tr("error.noVideo"))); };
  target.addEventListener(name, ok);
  target.addEventListener("error", bad);
});
function seek(player, time) {
  if (player.readyState >= 2 && Math.abs(player.currentTime - time) < 0.0005) return Promise.resolve();
  const arrived = waitFor(player, "seeked");
  player.currentTime = time;
  return arrived;
}

async function processVideo(started) {
  const reader = Object.assign(document.createElement("video"), { muted: true, preload: "auto", playsInline: true });
  reader.src = state.original;
  await waitFor(reader, "loadeddata");
  if (!Number.isFinite(reader.duration)) {
    const found = waitFor(reader, "durationchange");
    reader.currentTime = 1e101;
    await found;
  }
  const { videoWidth: width, videoHeight: height, duration } = reader;
  if (!width || !height || !duration) throw new Error(tr("error.noVideo"));
  const fps = state.fps;
  const total = Math.max(1, Math.floor(duration * fps));

  const model = state.model;
  const upscaled = model.tool === "upscale";
  const [outWidth, outHeight] = upscaled ? upscaledSize(width, height, model) : [width, height];
  if (upscaled && (outWidth * outHeight > upscaling.maxPixels || outWidth * outHeight * 4 * total > upscaling.maxVideoBytes)) {
    throw new Error(tr("error.tooLargeVideo", { frames: i18n.number(total), width: i18n.number(outWidth), height: i18n.number(outHeight) }));
  }
  const engine = await loadEngine(model);
  rest();
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const view = Object.assign(document.createElement("canvas"), { width: outWidth, height: outHeight });
  els.resultImage.replaceChildren(view);
  els.resultImage.setAttribute("aria-label", tr("result"));
  els.stopButton.classList.remove("hidden");
  state.stop = false;
  for (let i = 0; i < total && !state.stop; i++) {
    await seek(reader, Math.max(0, Math.min(i / fps, duration - 0.001)));
    context.clearRect(0, 0, width, height);
    context.drawImage(reader, 0, 0, width, height);
    try {
      if (upscaled) state.frames.push(await createImageBitmap(await upscaleImage(model, engine, canvas)));
      else { await cutOut(model, engine, canvas, context); state.frames.push(await createImageBitmap(canvas)); }
    } catch (error) {
      if (error.code === "stopped") break;
      throw error;
    }
    showFrame(view, state.frames[state.frames.length - 1]);
    work(tr(`status.frame.${state.tool}`, { done: i + 1, total }), ((i + 1) / total));
  }
  reader.removeAttribute("src"); reader.load();
  rest();
  if (!state.frames.length) return idle();
  state.framesPerSecond = fps;
  play(view);
  setReady(true);
  popups.toast(tr("status.doneVideo", { seconds: seconds(started), frames: state.frames.length, width: outWidth, height: outHeight }));
}
function showFrame(view, frame) {
  const context = view.getContext("2d");
  context.clearRect(0, 0, view.width, view.height);
  context.drawImage(frame, 0, 0);
}
function play(view) {
  const id = ++state.playId;
  const begin = performance.now();
  let shown = -1;
  const tick = () => {
    if (id !== state.playId) return;
    const index = Math.floor(((performance.now() - begin) / 1000) * state.framesPerSecond) % state.frames.length;
    if (index !== shown) { shown = index; showFrame(view, state.frames[index]); }
    requestAnimationFrame(tick);
  };
  tick();
}

const readBitmap = (file) => createImageBitmap(file);
const toBlob = (canvas) => new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG"))), "image/png"));

function clearImages() {
  state.playId++;
  for (const frame of state.frames) frame.close();
  for (const url of [state.original, state.cutoutUrl]) if (url) URL.revokeObjectURL(url);
  if (state.packed) URL.revokeObjectURL(state.packed.url);
  Object.assign(state, { original: "", cutout: null, cutoutUrl: "", frames: [], sound: undefined, packed: null });
  state.run++;
  els.originalImage.style.removeProperty("--image");
  els.resultImage.style.removeProperty("--image");
  els.originalImage.replaceChildren();
  els.resultImage.replaceChildren();
}
function startOver() {
  if (state.busy) return;
  if (state.broken) { location.reload(); return; }
  clearImages();
  els.fileInput.value = "";
  state.file = null;
  els.resultArea.classList.add("hidden");
  els.dropZone.classList.remove("hidden");
  renderMode();
  idle();
}
els.stopButton.addEventListener("click", () => { state.stop = true; });

const savePreferences = () => {
  const { image, video: clip } = state.options;
  settings.set("studiomu", { tool: state.tool, model: state.chosen.cutout.id, upscaleModel: state.chosen.upscale.id, fps: state.fps, format: state.format, background: state.background, customColour: state.customColour, imageQuality: image.quality, imageFormat: image.format, imageSide: image.side, videoQuality: clip.quality, videoFormat: clip.format, videoResolution: clip.resolution, videoFps: clip.fps, audioQuality: state.options.audio.quality, convertImageFormat: state.convertFormat.image, convertAnimationFormat: state.convertFormat.animation, convertVideoFormat: state.convertFormat.video, convertAudioFormat: state.convertFormat.audio });
  urlState.set({ tool: state.tool, model: state.chosen.cutout.id, upscaleModel: state.chosen.upscale.id, fps: state.fps, format: state.format, background: state.background });
};
settings.onChange("studiomu", defaults, (changed) => {
  const before = state.model?.id;
  state.chosen = { cutout: modelFor("cutout", changed.model), upscale: modelFor("upscale", changed.upscaleModel) };
  const redo = (state.model?.id !== before && !compressing()) || (Number(changed.fps) !== state.fps && state.kind === "video");
  state.fps = Number(changed.fps);
  state.format = changed.format;
  state.customColour = changed.customColour;
  applyColour(); chooseBackground(changed.background);
  state.options = {
    image: { quality: Number(changed.imageQuality), format: changed.imageFormat, side: changed.imageSide },
    video: { quality: Number(changed.videoQuality), format: changed.videoFormat, resolution: changed.videoResolution, fps: Number(changed.videoFps) },
    audio: { quality: Number(changed.audioQuality) },
  };
  state.convertFormat = { image: changed.convertImageFormat, animation: changed.convertAnimationFormat, video: changed.convertVideoFormat, audio: changed.convertAudioFormat };
  buildModels(); buildFps(); buildFormats(); if (packing()) { buildOptions(); recompress(); }
  if (redo && state.file && !state.busy) handleFile(state.file);
});

settings.listen("studiomu", (message) => { if (message.type === "modelDeleted") state.engines.clear(); });

function buildModels() {
  els.modelSelect.replaceChildren(...models.filter((model) => model.tool === state.tool).map((model) => Object.assign(document.createElement("option"), { value: model.id, textContent: `${model.name} — ${i18n.pick(model.hint)}` })));
  els.modelSelect.value = state.model?.id ?? "";
}
els.modelSelect.addEventListener("change", () => {
  state.chosen[state.tool] = modelFor(state.tool, els.modelSelect.value);
  savePreferences();
  if (state.broken && !state.busy) { location.reload(); return; }
  if (state.file && !state.busy) handleFile(state.file);
  else if (state.busy) els.modelSelect.value = state.model.id;
});

const menu = components.drawer({ sidebar: els.sidebar, button: els.menuButton });
function chooseTool(tool) {
  menu.set(false);
  if (state.busy || (state.broken && state.file) || tool === state.tool) return;
  state.tool = tool;
  savePreferences();
  buildModels();
  renderSidebar();
  renderMode();
  if (state.file) handleFile(state.file);
  else idle();
}
function renderSidebar() {
  els.sidebarNav.replaceChildren(...tools.map((tool) => {
    const button = components.element("button", `sidebar-item${tool.id === state.tool ? " on" : ""}`);
    button.type = "button";
    button.append(components.icon(tool.icon), components.element("span", "sidebar-item-title", tr(`tool.${tool.id}`)));
    button.addEventListener("click", () => chooseTool(tool.id));
    return button;
  }));
}

function buildFps() {
  els.frameRateSelect.replaceChildren(...video.fpsOptions.map((value) => Object.assign(document.createElement("option"), { value, textContent: i18n.number(value) })));
  els.frameRateSelect.value = state.fps;
}
els.frameRateSelect.addEventListener("change", () => {
  if (state.busy) { els.frameRateSelect.value = state.fps; return; }
  state.fps = Number(els.frameRateSelect.value);
  savePreferences();
  if (state.file && state.kind === "video") handleFile(state.file);
});

function buildBackgrounds() {
  els.backgroundSwitch.replaceChildren(...backgrounds.map((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.background = name;
    button.innerHTML = "<span></span>";
    button.firstChild.textContent = tr(`background.${name}`);
    if (name === "custom") button.prepend(Object.assign(document.createElement("span"), { className: "swatch" }));
    button.addEventListener("click", () => {
      chooseBackground(name);
      savePreferences();
      if (name === "custom") try { els.colourInput.showPicker(); } catch { els.colourInput.click(); }
    });
    return button;
  }));
  chooseBackground(state.background);
}
function chooseBackground(name) {
  state.background = name;
  for (const button of els.backgroundSwitch.children) button.classList.toggle("active", button.dataset.background === name);
  for (const other of backgrounds) els.resultImage.classList.toggle(`background-${other}`, state.tool === "cutout" && other === name);
}
const colourOf = (name) => (name === "custom" ? state.customColour : getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim());
function applyColour() {
  document.documentElement.style.setProperty("--custom-colour", state.customColour);
  els.colourInput.value = state.customColour;
}
els.colourInput.addEventListener("input", () => { state.customColour = els.colourInput.value; applyColour(); chooseBackground("custom"); savePreferences(); });
applyColour();

function paint(source, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d");
  if (fills()) { context.fillStyle = colourOf(state.background); context.fillRect(0, 0, width, height); }
  context.drawImage(source, 0, 0);
  return canvas;
}
const resultBlob = () => toBlob(paint(state.cutout, state.cutout.width, state.cutout.height));

const formatOf = () => video.formats.find((format) => format.id === state.format) || video.formats[0];
const recorderType = (format) => format.recorderTypes?.find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type));
const offered = () => video.formats.filter((format) => format.recorderTypes ? recorderType(format) : true);
function buildFormats() {
  els.formatSelect.replaceChildren(...offered().map((format) => Object.assign(document.createElement("option"), { value: format.id, textContent: format.alpha ? format.name : `${format.name} — ${tr("format.noAlpha")}` })));
  if (!offered().some((format) => format.id === state.format)) state.format = offered()[0].id;
  els.formatSelect.value = state.format;
}
els.formatSelect.addEventListener("change", () => {
  state.format = els.formatSelect.value;
  savePreferences();
});

const videoBlob = (format) => (format.recorderTypes ? recordedVideo(format) : gifVideo());

async function soundOf(audioContext) {
  if (state.sound === undefined) {
    try { state.sound = await audioContext.decodeAudioData(await state.file.arrayBuffer()); } catch { state.sound = null; }
  }
  return state.sound;
}

async function recordedVideo(format) {
  const { width, height } = state.frames[0];
  const fps = state.framesPerSecond;
  const target = Object.assign(document.createElement("canvas"), { width, height });
  const context = target.getContext("2d");
  const mimeType = recorderType(format);
  if (!mimeType) throw new Error(tr("error.noRecorder"));
  const stream = target.captureStream(0);
  const audioContext = new AudioContext();
  const sound = await soundOf(audioContext);
  const destination = audioContext.createMediaStreamDestination();
  if (sound) stream.addTrack(destination.stream.getAudioTracks()[0]);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: Math.round(width * height * fps * video.bitsPerPixel) });
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => { if (event.data.size) chunks.push(event.data); });
  const stopped = new Promise((resolve) => recorder.addEventListener("stop", resolve));
  recorder.start();
  await new Promise((resolve) => setTimeout(resolve, 100));
  await audioContext.resume();
  if (sound) {
    const source = audioContext.createBufferSource();
    source.buffer = sound;
    source.connect(destination);
    source.start(0, 0, state.frames.length / fps);
  }
  const begin = performance.now();
  for (let i = 0; i < state.frames.length; i++) {
    const wait = begin + (i * 1000) / fps - performance.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    context.clearRect(0, 0, width, height);
    if (fills()) { context.fillStyle = colourOf(state.background); context.fillRect(0, 0, width, height); }
    context.drawImage(state.frames[i], 0, 0);
    stream.getVideoTracks()[0].requestFrame();
    work(tr("status.encoding", { done: i + 1, total: state.frames.length }), ((i + 1) / state.frames.length));
  }
  await new Promise((resolve) => setTimeout(resolve, 1000 / fps));
  recorder.stop();
  await stopped;
  audioContext.close();
  return new Blob(chunks, { type: mimeType.split(";")[0] });
}

const gifVideo = () => {
  const { width, height } = state.frames[0];
  return gifBlob({
    width, height, delay: Math.round(100 / state.framesPerSecond), total: state.frames.length, levels: video.gif.levels, alphaThreshold: video.gif.alphaThreshold,
    frame: async (f) => paint(state.frames[f], width, height).getContext("2d").getImageData(0, 0, width, height).data,
    onFrame: (done) => work(tr("status.encodingGif", { done, total: state.frames.length }), done / state.frames.length),
  });
};

const CRC_TABLE = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (bytes) => { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function makeZip(files) {
  const encoder = new TextEncoder();
  const parts = [], central = [];
  let offset = 0, centralSize = 0;
  for (const { name, bytes } of files) {
    const nameBytes = encoder.encode(name), crc = crc32(bytes);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
    local.setUint16(12, 0x21, true); local.setUint32(14, crc, true); local.setUint32(18, bytes.length, true); local.setUint32(22, bytes.length, true); local.setUint16(26, nameBytes.length, true);
    parts.push(local, nameBytes, bytes);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true); entry.setUint16(4, 20, true); entry.setUint16(6, 20, true); entry.setUint16(8, 0x0800, true);
    entry.setUint16(14, 0x21, true); entry.setUint32(16, crc, true); entry.setUint32(20, bytes.length, true); entry.setUint32(24, bytes.length, true); entry.setUint16(28, nameBytes.length, true); entry.setUint32(42, offset, true);
    central.push(entry, nameBytes);
    offset += 30 + nameBytes.length + bytes.length;
    centralSize += 46 + nameBytes.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, centralSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
async function framesZip() {
  const files = [];
  for (let i = 0; i < state.frames.length; i++) {
    const frame = state.frames[i];
    const bytes = new Uint8Array(await (await toBlob(paint(frame, frame.width, frame.height))).arrayBuffer());
    files.push({ name: `${state.name}-${String(i + 1).padStart(video.frameDigits, "0")}.png`, bytes });
    work(tr("status.encoding", { done: i + 1, total: state.frames.length }), ((i + 1) / state.frames.length));
  }
  return makeZip(files);
}

const report = (error) => popups.toast(tr("error.failed", { message: error.message || error }), { kind: "error" });
const even = (value) => Math.max(2, Math.round(value / 2) * 2);
const cap = (value, limit) => (limit ? Math.min(value, limit) : value);
const spec = compression.video;
const converting = () => state.tool === "convert";
const packing = () => compressing() || converting();
const live = () => !!state.file && state.category === "image";
const kindOptions = () => (state.kind === "video" ? "video" : "image");
const imported = new Map();
const load = (url) => {
  if (!imported.has(url)) imported.set(url, import(url));
  return imported.get(url);
};

async function loadVideoFormats() {
  if (state.videoFormats || !window.VideoEncoder) return;
  const probe = { width: 1280, height: 720, bitrate: 2000000, framerate: 30 };
  const found = [];
  for (const format of spec.formats) {
    const config = { ...probe, codec: format.levels[0][1], ...(format.codec === "avc" ? { avc: { format: "avc" } } : {}) };
    try { if ((await VideoEncoder.isConfigSupported(config)).supported) found.push(format); } catch { }
  }
  state.videoFormats = found.length ? found : spec.formats;
}

function formatList() {
  if (compressing()) {
    const kind = kindOptions();
    const list = kind === "video" ? state.videoFormats ?? spec.formats : compression.image.formats;
    return list.map((format) => ({ ...format, family: kind, lossy: format.lossy ?? true }));
  }
  const own = extensionOf(state.file?.name ?? "");
  const list = (convertion.targets[state.category] ?? convertion.targets.image)
    .map((id) => ({ ...convertion.formats[id], id }))
    .filter((format) => format.encoder !== "video" || !state.videoFormats || state.videoFormats.some((item) => item.id === format.id))
    .filter((format) => format.extension !== own && !(format.id === "jpeg" && own === "jpeg"));
  return list.map((format) => ({ ...format, family: format.family === "auto" ? (state.category === "image" ? "image" : "video") : format.family }));
}
function activeFormat() {
  const list = formatList();
  const wanted = compressing() ? state.options[kindOptions()].format : state.convertFormat[state.category];
  return list.find((format) => format.id === wanted) ?? list[0];
}

function buildOptions() {
  const formats = formatList();
  const format = activeFormat();
  const family = format.family;
  const chosen = state.options[family];
  if (compressing()) state.options[kindOptions()].format = format.id;
  else state.convertFormat[state.category] = format.id;
  els.compressFormatSelect.replaceChildren(...formats.map((item) => Object.assign(document.createElement("option"), { value: item.id, textContent: item.name })));
  els.compressFormatSelect.value = format.id;
  els.qualityField.classList.toggle("hidden", !format.lossy);
  els.qualityRange.value = chosen.quality;
  els.qualityValue.textContent = i18n.number(chosen.quality);
  const sized = family !== "audio";
  els.compressSizeField.classList.toggle("hidden", !sized);
  if (sized) {
    const sizes = family === "video" ? spec.resolutions : compression.image.sides;
    const prefix = family === "video" ? "compress.resolution." : "compress.side.";
    els.compressSizeLabel.textContent = tr(family === "video" ? "compress.resolution" : "compress.size");
    els.compressSizeSelect.replaceChildren(...sizes.map((size) => Object.assign(document.createElement("option"), { value: size, textContent: tr(prefix + size) })));
    els.compressSizeSelect.value = family === "video" ? chosen.resolution : chosen.side;
  }
  els.compressFpsField.classList.toggle("hidden", !(family === "video" && state.category !== "animation"));
  els.compressFpsSelect.replaceChildren(...spec.fpsOptions.map((value) => Object.assign(document.createElement("option"), { value, textContent: i18n.number(value) })));
  els.compressFpsSelect.value = state.options.video.fps;
}

let liveTimer = 0;
function changedOptions() {
  savePreferences();
  recompress();
}
function recompress() {
  clearTimeout(liveTimer);
  if (!packing() || !live() || state.busy) return;
  liveTimer = setTimeout(() => liveResult().catch(report), compression.delay);
}
els.qualityRange.addEventListener("input", () => {
  const chosen = state.options[activeFormat().family];
  chosen.quality = Number(els.qualityRange.value);
  els.qualityValue.textContent = i18n.number(chosen.quality);
  changedOptions();
});
els.compressFormatSelect.addEventListener("change", () => {
  if (compressing()) state.options[kindOptions()].format = els.compressFormatSelect.value;
  else state.convertFormat[state.category] = els.compressFormatSelect.value;
  buildOptions();
  changedOptions();
});
els.compressSizeSelect.addEventListener("change", () => {
  const family = activeFormat().family;
  state.options[family][family === "video" ? "resolution" : "side"] = els.compressSizeSelect.value;
  changedOptions();
});
els.compressFpsSelect.addEventListener("change", () => {
  state.options.video.fps = Number(els.compressFpsSelect.value);
  changedOptions();
});

function showResult(blob, format) {
  if (state.packed) URL.revokeObjectURL(state.packed.url);
  state.packed = { blob, extension: format.extension, folder: format.folder, url: URL.createObjectURL(blob) };
  showSizes();
  setReady(true);
  const { url } = state.packed;
  els.resultImage.style.removeProperty("--image");
  if (blob.type.startsWith("image/")) {
    els.resultImage.replaceChildren();
    els.resultImage.style.setProperty("--image", `url("${url}")`);
  } else if (blob.type.startsWith("video/")) els.resultImage.replaceChildren(Object.assign(document.createElement("video"), { src: url, controls: true, loop: true, playsInline: true }));
  else if (blob.type.startsWith("audio/")) els.resultImage.replaceChildren(Object.assign(document.createElement("audio"), { src: url, controls: true }));
  else els.resultImage.replaceChildren(Object.assign(document.createElement("span"), { className: "pane-hint", textContent: tr("convert.ready", { name: `${state.name}.${format.extension}`, size: formatSize(blob.size) }) }));
  els.resultImage.setAttribute("aria-label", tr("result"));
  const from = formatSize(state.file.size), to = formatSize(blob.size);
  if (converting()) say(tr("status.converted", { format: format.name, from, to }));
  else if (blob.size >= state.file.size) say(tr("status.compressedBigger", { from, to }));
  else say(tr("status.compressed", { percent: i18n.number(1 - blob.size / state.file.size, { style: "percent", maximumFractionDigits: 0 }), from, to }));
}

async function openStill() {
  if (state.category === "video") {
    const reader = await openVideo();
    await seek(reader, 0);
    return { source: reader, width: reader.videoWidth, height: reader.videoHeight, close: () => { reader.removeAttribute("src"); reader.load(); } };
  }
  if (state.category === "animation") {
    const decoder = new ImageDecoder({ data: await state.file.arrayBuffer(), type: state.file.type || "image/gif" });
    const { image } = await decoder.decode({ frameIndex: 0 });
    const bitmap = await createImageBitmap(image);
    image.close();
    decoder.close();
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }
  try {
    const bitmap = await createImageBitmap(state.file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    const image = await new Promise((resolve, reject) => Object.assign(new Image(), { onload() { resolve(this); }, onerror: () => reject(new Error(tr("error.noImage"))), src: state.original }));
    return { source: image, width: image.naturalWidth || 1024, height: image.naturalHeight || 1024, close() { } };
  }
}

const canvasBlob = (canvas, type, quality) => new Promise((resolve, reject) => canvas.toBlob((blob) => (blob && blob.type === type ? resolve(blob) : reject(new Error(tr("error.noEncoder")))), type, quality));
const bytesOf = async (blob) => new Uint8Array(await blob.arrayBuffer());

async function encodeStill(format, canvas, quality) {
  const { width, height } = canvas;
  switch (format.encoder) {
    case "canvas": return canvasBlob(canvas, format.type, format.lossy ? quality / 100 : undefined);
    case "gif": return gifBlob({ width, height, delay: 10, total: 1, levels: video.gif.levels, alphaThreshold: video.gif.alphaThreshold, frame: async () => canvas.getContext("2d").getImageData(0, 0, width, height).data, onFrame() { } });
    case "bmp": return bmpBlob(canvas);
    case "ico": return icoBlob(await bytesOf(await canvasBlob(canvas, "image/png")), width, height);
    case "pdf": return pdfBlob(await bytesOf(await canvasBlob(canvas, "image/jpeg", quality / 100)), width, height);
  }
  throw new Error(tr("error.noEncoder"));
}

async function stillBlob(format) {
  const chosen = state.options.image;
  const picture = await openStill();
  try {
    const longest = Math.max(picture.width, picture.height);
    const scale = Math.min(1, cap(Number(chosen.side) || longest, format.maxSide) / longest);
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(picture.width * scale)), height: Math.max(1, Math.round(picture.height * scale)) });
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    if (format.opaque) { context.fillStyle = colourOf("white"); context.fillRect(0, 0, canvas.width, canvas.height); }
    context.drawImage(picture.source, 0, 0, canvas.width, canvas.height);
    return await encodeStill(format, canvas, chosen.quality);
  } finally {
    picture.close();
  }
}

async function liveResult() {
  const run = ++state.run;
  const format = activeFormat();
  const blob = await stillBlob(format);
  if (run === state.run) showResult(blob, format);
}

async function openVideo() {
  const reader = Object.assign(document.createElement("video"), { muted: true, preload: "auto", playsInline: true });
  reader.src = state.original;
  await waitFor(reader, "loadeddata");
  if (!Number.isFinite(reader.duration)) {
    const found = waitFor(reader, "durationchange");
    reader.currentTime = 1e101;
    await found;
  }
  return reader;
}

async function prepareJob() {
  await loadVideoFormats();
  buildOptions();
  const text = tr(converting() ? "convert.waiting" : "compress.waiting");
  els.resultImage.replaceChildren(Object.assign(document.createElement("span"), { className: "pane-hint", textContent: text }));
  setReady(false);
  say(text);
}

async function decodeAudio() {
  if (!window.AudioContext || state.file.size > spec.maxAudioBytes) throw new Error(tr("error.noAudio"));
  const context = new AudioContext({ sampleRate: spec.audioSampleRate });
  try {
    return await context.decodeAudioData(await state.file.arrayBuffer());
  } catch {
    throw new Error(tr("error.noAudio"));
  } finally {
    context.close();
  }
}

async function audioFor(format) {
  if (!window.AudioEncoder || !window.AudioData) return null;
  const buffer = await decodeAudio().catch(() => null);
  if (!buffer) return null;
  const channels = Math.min(spec.audioChannels, buffer.numberOfChannels);
  for (const codec of format.audio) {
    const config = { codec, sampleRate: buffer.sampleRate, numberOfChannels: channels, bitrate: spec.audioBitrate };
    try { if ((await AudioEncoder.isConfigSupported(config)).supported) return { buffer, channels, config, name: codec === "opus" ? "opus" : "aac" }; } catch { }
  }
  popups.toast(tr("warning.noAudio"), { kind: "warning" });
  return null;
}

async function encodeVideo({ format, width, height, fps, total, duration, withAudio, drawFrame, timestampOf, durationOf }) {
  if (!window.VideoEncoder || !window.VideoFrame) throw new Error(tr("error.noWebCodecs"));
  if (total > spec.maxFrames) throw new Error(tr("error.tooLong"));
  const chosen = state.options.video;
  const scale = Math.min(1, (Number(chosen.resolution) || Math.min(width, height)) / Math.min(width, height));
  const outWidth = even(width * scale), outHeight = even(height * scale);
  const bitsPerPixel = spec.minBitsPerPixel * (spec.maxBitsPerPixel / spec.minBitsPerPixel) ** (chosen.quality / 100);
  const config = { codec: (format.levels.find(([pixels]) => outWidth * outHeight <= pixels) ?? format.levels.at(-1))[1], width: outWidth, height: outHeight, bitrate: Math.round(outWidth * outHeight * fps * bitsPerPixel), framerate: fps, ...(format.codec === "avc" ? { avc: { format: "avc" } } : {}) };
  if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error(tr("error.noEncoder"));
  work(tr("status.compressingAudio"));
  const audio = withAudio ? await audioFor(format) : null;
  const library = await load(spec.muxers[format.muxer]);
  const target = new library.ArrayBufferTarget();
  const muxer = new library.Muxer({
    target,
    video: { codec: format.codec, width: outWidth, height: outHeight, frameRate: fps },
    ...(audio ? { audio: { codec: format.muxer === "mp4" ? audio.name : "A_OPUS", numberOfChannels: audio.channels, sampleRate: spec.audioSampleRate } } : {}),
    ...(format.muxer === "mp4" ? { fastStart: "in-memory" } : {}),
  });
  let failure = null;
  let encoder = null, audioEncoder = null;
  try {
    encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => { failure = error; } });
    encoder.configure(config);
    if (audio) {
      audioEncoder = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: (error) => { failure = error; } });
      audioEncoder.configure(audio.config);
    }
    let cursor = 0;
    const feedAudio = (until) => {
      if (!audio) return;
      const rate = spec.audioSampleRate;
      const limit = Math.min(audio.buffer.length, Math.round(Math.min(until, duration ?? until) * rate));
      while (cursor < limit) {
        const frames = Math.min(Math.round(rate * spec.audioChunkSeconds), limit - cursor);
        const data = new Float32Array(frames * audio.channels);
        for (let channel = 0; channel < audio.channels; channel++) data.set(audio.buffer.getChannelData(Math.min(channel, audio.buffer.numberOfChannels - 1)).subarray(cursor, cursor + frames), channel * frames);
        const piece = new AudioData({ format: "f32-planar", sampleRate: rate, numberOfFrames: frames, numberOfChannels: audio.channels, timestamp: Math.round((cursor * 1e6) / rate), data });
        audioEncoder.encode(piece);
        piece.close();
        cursor += frames;
      }
    };
    const canvas = Object.assign(document.createElement("canvas"), { width: outWidth, height: outHeight });
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    const keyEvery = Math.max(1, Math.round(fps * spec.keyFrameSeconds));
    for (let i = 0; i < total; i++) {
      if (state.stop) throw Object.assign(new Error("stopped"), { code: "stopped" });
      if (failure) throw failure;
      await drawFrame(i, context, outWidth, outHeight);
      const frame = new VideoFrame(canvas, { timestamp: timestampOf(i), duration: durationOf(i) });
      encoder.encode(frame, { keyFrame: i % keyEvery === 0 });
      frame.close();
      while (encoder.encodeQueueSize > spec.queue) await new Promise((resolve) => encoder.addEventListener("dequeue", resolve, { once: true }));
      feedAudio((timestampOf(i) + durationOf(i)) / 1e6);
      work(tr("status.compressing", { done: i + 1, total }), (i + 1) / total);
    }
    feedAudio(Infinity);
    await encoder.flush();
    if (audioEncoder) await audioEncoder.flush();
    if (failure) throw failure;
    muxer.finalize();
    return new Blob([target.buffer], { type: format.muxer === "mp4" ? "video/mp4" : "video/webm" });
  } finally {
    for (const coder of [encoder, audioEncoder]) if (coder && coder.state !== "closed") coder.close();
  }
}

async function transcode(format) {
  const reader = await openVideo();
  try {
    const { videoWidth: width, videoHeight: height, duration } = reader;
    if (!width || !height || !duration) throw new Error(tr("error.noVideo"));
    const fps = state.options.video.fps;
    return await encodeVideo({
      format: spec.formats.find((item) => item.id === format.id), width, height, fps, total: Math.max(1, Math.floor(duration * fps)), duration, withAudio: true,
      drawFrame: async (i, context, w, h) => {
        await seek(reader, Math.max(0, Math.min(i / fps, duration - 0.001)));
        context.drawImage(reader, 0, 0, w, h);
      },
      timestampOf: (i) => Math.round((i * 1e6) / fps),
      durationOf: () => Math.round(1e6 / fps),
    });
  } finally {
    reader.removeAttribute("src");
    reader.load();
  }
}

async function animationVideo(format) {
  const decoder = new ImageDecoder({ data: await state.file.arrayBuffer(), type: state.file.type || "image/gif" });
  try {
    await decoder.tracks.ready;
    const total = decoder.tracks.selectedTrack.frameCount;
    const first = await decoder.decode({ frameIndex: 0 });
    const { displayWidth: width, displayHeight: height } = first.image;
    first.image.close();
    const times = [];
    let clock = 0;
    return await encodeVideo({
      format: spec.formats.find((item) => item.id === format.id), width, height, fps: spec.animationFps, total, withAudio: false,
      drawFrame: async (i, context, w, h) => {
        const { image } = await decoder.decode({ frameIndex: i });
        const length = image.duration || spec.animationDelay;
        times[i] = { start: clock, length };
        clock += length;
        context.fillStyle = colourOf("white");
        context.fillRect(0, 0, w, h);
        context.drawImage(image, 0, 0, w, h);
        image.close();
      },
      timestampOf: (i) => times[i].start,
      durationOf: (i) => times[i].length,
    });
  } finally {
    decoder.close();
  }
}

async function animatedGif(format) {
  const reader = await openVideo();
  try {
    const { videoWidth: width, videoHeight: height, duration } = reader;
    if (!width || !height || !duration) throw new Error(tr("error.noVideo"));
    const fps = cap(state.options.video.fps, format.maxFps);
    const total = Math.min(Math.max(1, Math.floor(duration * fps)), format.maxFrames);
    const shortest = Math.min(width, height);
    const scale = Math.min(1, cap(Number(state.options.video.resolution) || shortest, format.maxSide) / shortest);
    const outWidth = Math.max(1, Math.round(width * scale)), outHeight = Math.max(1, Math.round(height * scale));
    const canvas = Object.assign(document.createElement("canvas"), { width: outWidth, height: outHeight });
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.imageSmoothingQuality = "high";
    return await gifBlob({
      width: outWidth, height: outHeight, delay: Math.round(100 / fps), total, levels: video.gif.levels, alphaThreshold: video.gif.alphaThreshold,
      frame: async (i) => {
        if (state.stop) throw Object.assign(new Error("stopped"), { code: "stopped" });
        await seek(reader, Math.max(0, Math.min(i / fps, duration - 0.001)));
        context.drawImage(reader, 0, 0, outWidth, outHeight);
        return context.getImageData(0, 0, outWidth, outHeight).data;
      },
      onFrame: (done) => work(tr("status.encodingGif", { done, total }), done / total),
    });
  } finally {
    reader.removeAttribute("src");
    reader.load();
  }
}

async function soundBlob(format) {
  const buffer = await decodeAudio();
  const channels = Math.min(spec.audioChannels, buffer.numberOfChannels);
  const onProgress = (fraction) => work(tr("status.convertingAudio", { percent: i18n.number(fraction, { style: "percent", maximumFractionDigits: 0 }) }), fraction);
  const shouldStop = () => state.stop;
  if (format.encoder === "wav") return wavBlob(buffer, channels);
  const kbps = Math.round(format.minKbps + ((format.maxKbps - format.minKbps) * state.options.audio.quality) / 100);
  if (format.encoder === "mp3") return mp3Blob({ buffer, channels, kbps, library: await load(convertion.libraries.mp3), shouldStop, onProgress });
  if (!window.AudioEncoder || !window.AudioData) throw new Error(tr("error.noEncoder"));
  let config = null;
  const steps = [kbps, ...convertion.bitrateSteps.filter((step) => step < kbps)];
  for (const codec of format.audio) {
    for (const step of steps) {
      const candidate = { codec, sampleRate: buffer.sampleRate, numberOfChannels: channels, bitrate: step * 1000 };
      try { if ((await AudioEncoder.isConfigSupported(candidate)).supported) { config = candidate; break; } } catch { }
    }
    if (config) break;
  }
  if (!config) throw new Error(tr("error.noEncoder"));
  return codedAudio({ buffer, channels, config, library: await load(spec.muxers[format.muxer]), muxer: format.muxer, codec: format.muxer === "mp4" ? (config.codec === "opus" ? "opus" : "aac") : "A_OPUS", shouldStop, onProgress });
}

function convertBlob(format) {
  switch (format.encoder) {
    case "video": return state.category === "animation" ? animationVideo(format) : transcode(format);
    case "gif": return state.category === "image" ? stillBlob(format) : animatedGif(format);
    case "wav":
    case "mp3":
    case "audio": return soundBlob(format);
    default: return stillBlob(format);
  }
}

async function runJob() {
  if (state.busy || !state.file) return;
  state.busy = true;
  state.stop = false;
  const started = performance.now();
  els.stopButton.classList.remove("hidden");
  els.compressButton.disabled = true;
  setReady(false);
  const format = activeFormat();
  try {
    const blob = await (compressing() ? transcode(format) : convertBlob(format));
    showResult(blob, format);
    popups.toast(tr("status.compressedVideo", { seconds: seconds(started) }));
  } catch (error) {
    if (error.code === "stopped") popups.toast(tr("status.stopped"), { kind: "warning" });
    else { console.error(error); report(error); }
  } finally {
    rest();
    els.stopButton.classList.add("hidden");
    els.compressButton.disabled = false;
    state.busy = false;
  }
}
els.compressButton.addEventListener("click", runJob);

async function making(job) {
  state.busy = true;
  try { return await job(); } finally { state.busy = false; rest(); }
}
const resultFile = () => (packing()
  ? Promise.resolve({ blob: state.packed.blob, extension: state.packed.extension })
  : state.kind === "video"
  ? making(async () => ({ blob: await videoBlob(formatOf()), extension: formatOf().extension }))
  : resultBlob().then((blob) => ({ blob, extension: "png" })));

function save(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
els.downloadButton.addEventListener("click", async () => {
  if (!hasResult() || state.busy) return;
  try {
    const { blob, extension } = await resultFile();
    save(blob, `${state.name}${suffix()}.${extension}`);
  } catch (error) { popups.toast(tr("error.failed", { message: error.message }), { kind: "error" }); }
});
els.zipButton.addEventListener("click", async () => {
  if (!hasResult() || state.busy) return;
  try { save(await making(framesZip), `${state.name}${suffix()}.zip`); } catch (error) { popups.toast(tr("error.failed", { message: error.message }), { kind: "error" }); }
});

async function openDrive() {
  const signedIn = account.get();
  if (!signedIn) { account.open(); return null; }
  if (!state.store || state.token !== signedIn.token) { state.store = await storage.drive(); state.token = signedIn.token; }
  return state.store;
}
let driveImages = [];

async function chooseFromDrive() {
  if (state.busy) return;
  els.driveMessage.textContent = tr("drive.loading");
  els.driveMessage.classList.remove("hidden");
  let store;
  try { store = await openDrive(); } catch (error) { return popups.toast(tr("drive.failed", { message: error.message }), { kind: "error" }); }
  if (!store) return;
  els.driveList.replaceChildren();
  els.driveSearch.value = "";
  els.driveDialog.showModal();
  els.driveSearch.focus();
  try {
    const { files } = await storage.tree(store);
    driveImages = files.filter((file) => mediaTypes().has(extensionOf(file.path))).map((file) => {
      const parts = file.path.split("/");
      const name = parts.pop();
      return { path: file.path, name, folder: parts.join("/"), size: file.size };
    }).sort((a, b) => a.path.localeCompare(b.path, i18n.lang, { numeric: true }));
    renderDriveList();
  } catch (error) {
    els.driveMessage.textContent = tr("drive.failed", { message: error.message });
  }
}
function renderDriveList() {
  const query = els.driveSearch.value.trim().toLowerCase();
  const shown = driveImages.filter((image) => !query || image.name.toLowerCase().includes(query));
  els.driveList.replaceChildren(...shown.map((image) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "drive-file";
    row.title = image.path;
    const icon = document.createElement("span"); icon.className = "icon icon-image";
    const name = document.createElement("span"); name.textContent = image.name;
    const folder = document.createElement("span"); folder.className = "drive-file-folder"; folder.textContent = image.folder;
    const size = document.createElement("span"); size.className = "drive-file-size"; size.textContent = formatSize(image.size);
    row.append(icon, name, folder, size);
    row.addEventListener("click", () => openFromDrive(image));
    return row;
  }));
  els.driveMessage.textContent = driveImages.length ? tr("drive.noMatches") : tr("drive.empty");
  els.driveMessage.classList.toggle("hidden", !!shown.length);
}
async function openFromDrive(image) {
  els.driveDialog.close();
  const opening = popups.toast(tr("drive.opening", { name: image.name }), { kind: "info", duration: 0 });
  try {
    const bytes = await storage.readBinary(state.store, image.path);
    if (!bytes) throw new Error("not found");
    const file = new File([bytes], image.name, { type: mimeTypes[extensionOf(image.name)] || "image/png" });
    if (!els.dropZone.classList.contains("hidden")) handleFile(file); else { startOver(); handleFile(file); }
  } catch (error) {
    popups.toast(tr("drive.failed", { message: error.message }), { kind: "error" });
  } finally {
    opening.close();
  }
}
els.driveButton.addEventListener("click", chooseFromDrive);
els.driveSearch.addEventListener("input", renderDriveList);
els.driveCloseButton.addEventListener("click", () => els.driveDialog.close());
autocomplete.attach(els.driveSearch, { suggestions: () => driveImages.map((image) => image.name) });

els.saveButton.addEventListener("click", async () => {
  if (!hasResult() || state.busy) return;
  const extension = packing() ? state.packed.extension : state.kind === "video" ? formatOf().extension : "png";
  let store;
  try { store = await openDrive(); } catch (error) { return popups.toast(tr("save.failed", { message: error.message }), { kind: "error" }); }
  if (!store) return;
  let suggestion = `${saveTo()}/${state.name}${suffix()}`;
  try {
    const taken = new Set((await storage.list(store, saveTo())).map((file) => file.name));
    for (let n = 2; taken.has(`${suggestion.split("/").pop()}.${extension}`); n++) suggestion = `${saveTo()}/${state.name}${suffix()}-${n}`;
  } catch { }
  const answer = await popups.ask({ text: tr("save.prompt"), value: `${suggestion}.${extension}`, ok: tr("drive.save") });
  if (answer === null) return;
  const path = answer.trim().replace(/\\/g, "/").replace(/^\/+/, "").replace(new RegExp(`(\\.${extension})?$`, "i"), `.${extension}`);
  if (!path.replace(new RegExp(`\\.${extension}$`, "i"), "") || path.split("/").some((part) => !part || part === "." || part === ".." || part === ".git")) return popups.toast(tr("save.invalid"), { kind: "error" });
  const saving = popups.toast(tr("save.saving"), { kind: "info", duration: 0 });
  try {
    const folder = path.split("/").slice(0, -1).join("/");
    const exists = (await storage.list(store, folder)).some((file) => file.name === path.split("/").pop());
    if (exists && !(await popups.ask({ text: tr("save.exists", { path }), ok: tr("save.replace") }))) return;
    const { blob } = await resultFile();
    await storage.writeBinary(store, path, new Uint8Array(await blob.arrayBuffer()), `Studiomu: save ${path}`);
    popups.toast(tr("save.saved", { path }));
  } catch (error) {
    popups.toast(tr("save.failed", { message: error.message }), { kind: "error" });
  } finally {
    saving.close();
  }
});

els.chooseButton.addEventListener("click", () => els.fileInput.click());
els.fileInput.addEventListener("change", () => handleFile(els.fileInput.files[0]));
els.anotherButton.addEventListener("click", startOver);
document.addEventListener("dragover", (event) => { event.preventDefault(); els.dropZone.classList.add("over"); });
document.addEventListener("dragleave", (event) => { if (!event.relatedTarget) els.dropZone.classList.remove("over"); });
document.addEventListener("drop", async (event) => {
  event.preventDefault();
  els.dropZone.classList.remove("over");
  const files = await transfer.take(event);
  const file = files.find((candidate) => /^(image|video|audio)\//.test(candidate.type)) || files[0];
  if (file && !state.busy) { if (!els.dropZone.classList.contains("hidden")) handleFile(file); else { startOver(); handleFile(file); } }
});
document.addEventListener("paste", (event) => {
  const file = [...(event.clipboardData?.files || [])].find((candidate) => /^(image|video|audio)\//.test(candidate.type));
  if (!file || state.busy) return;
  if (!els.dropZone.classList.contains("hidden")) handleFile(file); else { startOver(); handleFile(file); }
});

account.bind(els.accountButton);
i18n.onChange(() => { renderSidebar(); buildBackgrounds(); buildModels(); buildFps(); buildFormats(); renderMode(); if (!state.busy && !hasResult()) idle(); });

renderSidebar();
buildBackgrounds();
buildModels();
buildFps();
buildFormats();
renderMode();
idle();
