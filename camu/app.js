import { i18n, popups, account, settings, storage, urlState, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { createPipeline } from "./pipeline.js";
import { createControls } from "./controls.js";
import { shotStore, presetStore } from "./store.js";
import { readPreset, writePreset } from "./preset.js";
import { snapshot, toBlob, strip, timelapse, pngOf } from "./compose.js";

await i18n.load(appData);
i18n.selects();

const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "stage", "frame", "preview", "canvas", "sidebar", "menu-button", "grid-lines", "focus-ring", "flash", "countdown", "recording", "record-time", "message", "message-text", "start-button", "start-label",
  "camera-select", "resolution-select", "resolution-actual", "ratio-select", "timer-select", "style-select", "interval-select", "video-format-select", "bitrate-select", "frame-rate-select", "controls", "controls-title",
  "mirror-check", "grid-check", "microphone-check", "effect-select", "preset-import", "preset-export", "preset-delete", "preset-file", "gesture-check", "smile-check", "scan-check",
  "mode-photo", "mode-video", "shutter", "shutter-icon", "gallery-button", "shots", "status", "account-button"
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const {
  resolutions, ratios, effects, timers, styles, modes, intervals, videoFormats, bitrates, frameRates, strip: stripConfig, controls: controlItems, gestures, smile: smileConfig, scanner,
  presets: presetFiles, presetLimits, photoFormats, videoTypes, saveFolders, limits, filePrefix, cameraErrors, landmarks, mediapipe, settings: { defaults }
} = i18n.data;
const MODES = Object.keys(modes);
const preferences = () => settings.get("camu", defaults);
const keep = (patch) => settings.set("camu", { ...preferences(), ...patch });

const state = {
  mode: MODES.includes(urlState.get("mode")) ? urlState.get("mode") : MODES[0],
  phase: "idle",
  draw: false,
  reason: "",
  stream: null,
  devices: [],
  counting: 0,
  recording: null,
  sequence: null,
  timelapse: null,
  encoding: false,
  asking: false,
  shots: [],
  presets: [],
  store: null,
  token: "",
};

const say = components.status(els.status);
const menu = components.drawer({ sidebar: els.sidebar, button: els.menuButton });
const track = () => state.stream?.getVideoTracks()[0];
const pipeline = createPipeline({ video: els.preview, canvas: els.canvas, config: mediapipe, landmarks, gestures, smile: smileConfig, scanner });
const manual = createControls({
  container: els.controls,
  items: controlItems,
  text: (key, fallback) => (i18n.data.ui[key] ? tr(key) : fallback ?? key),
  track,
  onUpdate: (any) => els.controlsTitle.classList.toggle("hidden", !any),
});
const ratioOf = () => {
  const ratio = ratios.find((item) => item.id === preferences().ratio) ?? ratios[0];
  return ratio.width ? ratio.width / ratio.height : 0;
};
const effectOf = () => [...effects, ...state.presets].find((item) => item.id === preferences().effect) ?? effects[0];
const styleId = () => (modes[state.mode].includes(preferences()[`${state.mode}Style`]) ? preferences()[`${state.mode}Style`] : modes[state.mode][0]);
const styleOf = () => styles[styleId()];
const toast = (text, kind) => popups.toast(text, kind ? { kind } : undefined);
const fail = (text) => toast(text, "error");
const mediaDevices = navigator.mediaDevices;
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const pad = (number) => String(number).padStart(2, "0");
const clock = (seconds) => `${pad(Math.floor(seconds / 60))}:${pad(Math.floor(seconds % 60))}`;
const stamp = () => {
  const now = new Date();
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
};
const option = (value, text) => Object.assign(document.createElement("option"), { value, textContent: text });

const working = () => !!(state.recording || state.counting || state.sequence || state.timelapse || state.encoding);

function render() {
  const live = state.phase === "live";
  const kind = styleOf().kind;
  els.message.classList.toggle("hidden", live);
  els.messageText.textContent = state.reason ? tr(state.reason.key, state.reason.params) : state.phase === "starting" ? tr("stage.starting") : "";
  els.startButton.classList.toggle("hidden", state.phase === "starting");
  els.startLabel.textContent = tr(state.reason ? "stage.retry" : "stage.start");
  els.modePhoto.classList.toggle("on", state.mode === "photo");
  els.modeVideo.classList.toggle("on", state.mode === "video");
  els.modePhoto.disabled = els.modeVideo.disabled = working();
  for (const node of document.querySelectorAll(".video-only")) node.classList.toggle("hidden", state.mode !== "video");
  for (const node of document.querySelectorAll(".timelapse-only")) node.classList.toggle("hidden", kind !== "timelapse");
  const stopping = state.recording || state.timelapse;
  const key = stopping ? "shutter.stop" : state.counting || state.sequence ? "shutter.cancel" : `shutter.${state.mode}`;
  els.shutter.disabled = !live || state.encoding;
  els.shutter.title = tr(key);
  els.shutter.setAttribute("aria-label", tr(key));
  els.shutter.classList.toggle("recording-now", !!stopping);
  els.shutterIcon.className = `icon icon-${stopping ? "stop" : state.mode === "photo" ? "camera" : "record"}`;
  els.recording.classList.toggle("hidden", !stopping);
  say(tr(!live ? "status.idle" : stopping ? "status.recording" : state.sequence ? "status.sequence" : `status.${state.mode}`));
}

function drawControls() {
  const values = preferences();
  els.resolutionSelect.replaceChildren(...resolutions.map((item) => option(item.id, tr(`resolution.${item.id}`))));
  els.resolutionSelect.value = String(values.resolution);
  els.ratioSelect.replaceChildren(...ratios.map((item) => option(item.id, tr(`ratio.${item.id}`))));
  els.ratioSelect.value = String(values.ratio);
  els.timerSelect.replaceChildren(...timers.map((seconds) => option(seconds, tr(`timer.${seconds}`))));
  els.timerSelect.value = String(values.timer);
  els.styleSelect.replaceChildren(...modes[state.mode].map((id) => option(id, tr(`style.${id}`))));
  els.styleSelect.value = styleId();
  els.intervalSelect.replaceChildren(...intervals.map((seconds) => option(seconds, tr(`interval.${seconds}`))));
  els.intervalSelect.value = String(values.interval);
  els.videoFormatSelect.replaceChildren(...videoFormats.map((id) => option(id, tr(`videoFormat.${id}`))));
  els.videoFormatSelect.value = String(values.videoFormat);
  els.bitrateSelect.replaceChildren(...bitrates.map((rate) => option(rate, tr(`bitrate.${rate}`))));
  els.bitrateSelect.value = String(values.bitrate);
  els.frameRateSelect.replaceChildren(...frameRates.map((rate) => option(rate, tr(`framerate.${rate}`))));
  els.frameRateSelect.value = String(values.frameRate);
  const section = (label, items) => {
    const node = Object.assign(document.createElement("optgroup"), { label });
    node.append(...items);
    return node;
  };
  els.effectSelect.replaceChildren(
    section(tr("effect.group.effects"), effects.map((effect) => option(effect.id, tr(`effect.${effect.id}`)))),
    ...(state.presets.length ? [section(tr("effect.group.presets"), state.presets.map((preset) => option(preset.id, preset.name)))] : [])
  );
  els.effectSelect.value = effectOf().id;
  els.presetExport.disabled = !["face", "filter"].includes(effectOf().type);
  els.presetDelete.disabled = !effectOf().user;
  els.mirrorCheck.checked = !!values.mirror;
  els.gridCheck.checked = !!values.grid;
  els.microphoneCheck.checked = !!values.microphone;
  els.gestureCheck.checked = !!values.gesture;
  els.smileCheck.checked = !!values.smile;
  els.scanCheck.checked = !!values.scan;
  els.frame.classList.toggle("mirror", !!values.mirror);
  els.gridLines.classList.toggle("hidden", !values.grid);
  drawCameras();
  drawActual();
}

async function loadPresets() {
  const found = [];
  for (const path of presetFiles) {
    try {
      const preset = readPreset(await (await fetch(new URL(path, import.meta.url))).text(), presetLimits, { files: true });
      found.push({ ...preset, id: `file:${path}`, user: false });
    } catch (error) {
      console.warn(error);
    }
  }
  try {
    for (const record of await presetStore.all()) found.push({ ...record.preset, id: record.id, user: true });
  } catch (error) {
    console.warn(error);
  }
  state.presets = found;
}

async function importPreset(file) {
  let preset;
  try {
    preset = readPreset(await file.text(), presetLimits);
  } catch (error) {
    return fail(tr("preset.invalid", { message: error.message }));
  }
  const record = { id: `user:${crypto.randomUUID()}`, time: Date.now(), preset };
  try {
    await presetStore.put(record);
  } catch (error) {
    return fail(tr("preset.failed", { message: error.message }));
  }
  state.presets.push({ ...preset, id: record.id, user: true });
  toast(tr("preset.imported", { name: preset.name }));
  change({ effect: record.id });
}

async function exportPreset() {
  const effect = effectOf();
  const name = effect.name ?? tr(`effect.${effect.id}`);
  try {
    const text = await writePreset({ ...effect, name }, document.baseURI);
    components.download(`${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "preset"}.camu-preset.json`, text, "application/json");
  } catch (error) {
    fail(tr("preset.exportFailed", { message: error.message }));
  }
}

async function deletePreset() {
  const effect = effectOf();
  if (!effect.user || !(await popups.ask({ text: tr("preset.confirm", { name: effect.name }), ok: tr("shot.delete") }))) return;
  await presetStore.remove(effect.id).catch(() => {});
  state.presets = state.presets.filter((item) => item.id !== effect.id);
  toast(tr("preset.deleted"));
  change({ effect: effects[0].id });
}

function drawActual() {
  const { videoWidth: width, videoHeight: height } = els.preview;
  els.resolutionActual.textContent = width ? tr("resolution.actual", { size: `${width} × ${height}` }) : "";
}

async function applyPipeline() {
  const values = preferences();
  const effect = effectOf();
  const ratio = ratioOf();
  state.draw = effect.type !== "none" || ratio > 0;
  els.canvas.classList.toggle("hidden", !state.draw);
  els.preview.classList.toggle("hidden", state.draw);
  const options = { effect, ratio, gesture: !!values.gesture, smile: !!values.smile, scan: !!values.scan, draw: state.draw };
  pipeline.configure(options);
  els.stage.style.setProperty("--ratio", String(ratio || els.preview.videoWidth / els.preview.videoHeight || 16 / 9));
  if (state.phase !== "live") return;
  if (!state.draw && !options.gesture && !options.smile && !options.scan) return pipeline.stop();
  const note = pipeline.missing() ? popups.toast(tr("effect.loading"), { kind: "info", duration: 0 }) : null;
  try {
    await pipeline.prepare();
    pipeline.start();
  } catch (error) {
    pipeline.stop();
    fail(tr("effect.failed", { message: error.message || String(error) }));
    keep({ effect: "none", gesture: false, smile: false });
    drawControls();
    state.draw = false;
    els.canvas.classList.add("hidden");
    els.preview.classList.remove("hidden");
    pipeline.configure({ effect: effects[0], ratio: ratioOf(), gesture: false, smile: false, scan: !!preferences().scan, draw: false });
  } finally {
    note?.close();
  }
}

function drawCameras() {
  const chosen = preferences().camera || track()?.getSettings().deviceId || "";
  const options = state.devices.length
    ? state.devices.map((device, index) => option(device.deviceId, device.label || tr("camera.unnamed", { number: index + 1 })))
    : [option("", tr("camera.default"))];
  els.cameraSelect.replaceChildren(...options);
  els.cameraSelect.value = chosen;
  els.cameraSelect.disabled = state.devices.length < 2;
}

async function listDevices() {
  try {
    state.devices = (await mediaDevices.enumerateDevices()).filter((device) => device.kind === "videoinput" && device.deviceId);
  } catch {
    state.devices = [];
  }
  drawCameras();
}

function constraints() {
  const values = preferences();
  const resolution = resolutions.find((item) => item.id === String(values.resolution)) ?? resolutions[0];
  const video = {};
  if (values.camera) video.deviceId = { exact: values.camera };
  if (resolution.width) Object.assign(video, { width: { ideal: resolution.width }, height: { ideal: resolution.height } });
  if (Number(values.frameRate)) video.frameRate = { ideal: Number(values.frameRate) };
  return { video: Object.keys(video).length ? video : true, audio: false };
}

function stopCamera() {
  if (state.recording) state.recording.recorder.stop();
  if (state.timelapse) stopTimelapse();
  if (state.sequence) state.sequence.cancelled = true;
  cancelCountdown();
  pipeline.stop();
  state.stream?.getTracks().forEach((item) => item.stop());
  state.stream = null;
  els.preview.srcObject = null;
}

async function startCamera() {
  stopCamera();
  state.reason = "";
  if (!mediaDevices?.getUserMedia) {
    state.phase = "error";
    state.reason = { key: "stage.unsupported" };
    return render();
  }
  state.phase = "starting";
  render();
  try {
    state.stream = await mediaDevices.getUserMedia(constraints());
  } catch (error) {
    if (error.name === "OverconstrainedError" && preferences().camera) {
      keep({ camera: "" });
      return startCamera();
    }
    state.phase = "error";
    state.reason = cameraErrors[error.name] ? { key: cameraErrors[error.name] } : { key: "stage.failed", params: { message: error.message || error.name } };
    return render();
  }
  els.preview.srcObject = state.stream;
  await els.preview.play().catch(() => {});
  state.phase = "live";
  await listDevices();
  manual.refresh();
  render();
  applyPipeline();
}

els.preview.addEventListener("resize", drawActual);
els.preview.addEventListener("loadedmetadata", () => {
  drawActual();
  els.stage.style.setProperty("--ratio", String(ratioOf() || els.preview.videoWidth / els.preview.videoHeight));
});
els.startButton.addEventListener("click", startCamera);
mediaDevices?.addEventListener?.("devicechange", listDevices);

function flash() {
  els.flash.classList.remove("on");
  void els.flash.offsetWidth;
  els.flash.classList.add("on");
}
els.flash.addEventListener("animationend", () => els.flash.classList.remove("on"));

function cancelCountdown() {
  state.counting = 0;
  els.countdown.classList.add("hidden");
}

async function countdown(seconds) {
  const token = (state.counting = Date.now());
  render();
  els.countdown.classList.remove("hidden");
  for (let left = seconds; left > 0 && state.counting === token; left--) {
    els.countdown.textContent = String(left);
    await wait(limits.countdownStepMs);
  }
  if (state.counting !== token) return;
  cancelCountdown();
  act();
}

function act() {
  const style = styleOf();
  if (style.kind === "single") takePhoto();
  else if (style.kind === "sequence") runSequence(style);
  else if (style.kind === "timelapse") startTimelapse(style);
  else startRecording();
  render();
}

function press() {
  if (state.phase !== "live" || state.encoding) return;
  if (state.recording) return state.recording.recorder.stop();
  if (state.timelapse) return stopTimelapse();
  if (state.sequence) {
    state.sequence.cancelled = true;
    return;
  }
  if (state.counting) {
    cancelCountdown();
    return render();
  }
  const seconds = Number(preferences().timer);
  if (seconds > 0) countdown(seconds);
  else act();
}
els.shutter.addEventListener("click", press);
document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.("input, select, textarea, button, a, summary, dialog, [contenteditable]") || document.querySelector("dialog[open]")) return;
  event.preventDefault();
  press();
});

function nameFor(extension) {
  const base = `${filePrefix}-${stamp()}`;
  let name = `${base}.${extension}`;
  for (let number = 2; state.shots.some((shot) => shot.name === name); number++) name = `${base}-${number}.${extension}`;
  return name;
}

const photoFormat = () => photoFormats.find((item) => item.id === preferences().format) ?? photoFormats[0];
const extensionOf = (blob, format) => photoFormats.find((item) => item.mime === blob.type)?.extension ?? format.extension;
const quality = () => Number(preferences().quality) / 100;

async function grabPhoto(withFlash = true) {
  const source = state.draw ? els.canvas : els.preview;
  const width = state.draw ? els.canvas.width : els.preview.videoWidth;
  const height = state.draw ? els.canvas.height : els.preview.videoHeight;
  const format = photoFormat();
  if (withFlash) flash();
  const blob = await toBlob(snapshot({ source, width, height, mirror: !!preferences().mirror }), format.mime, quality());
  if (!blob) throw new Error(format.name);
  return { blob, extension: extensionOf(blob, format) };
}

async function takePhoto() {
  try {
    const photo = await grabPhoto();
    await addShot("photo", photo.blob, photo.extension);
  } catch (error) {
    fail(tr("photo.failed", { message: error.message }));
  }
}

async function runSequence(style) {
  const run = (state.sequence = { cancelled: false });
  render();
  const frames = [];
  try {
    for (let index = 0; index < style.count && !run.cancelled; index++) {
      els.countdown.textContent = `${index + 1}/${style.count}`;
      els.countdown.classList.remove("hidden");
      const photo = await grabPhoto();
      if (style.compose === "none") await addShot("photo", photo.blob, photo.extension);
      else frames.push(photo.blob);
      if (index < style.count - 1) await wait(style.gapMs);
    }
    if (style.compose === "strip" && frames.length && !run.cancelled) {
      const format = photoFormat();
      const blob = await strip(frames, { ...stripConfig, mime: format.mime, quality: quality() });
      await addShot("photo", blob, extensionOf(blob, format));
    }
  } catch (error) {
    fail(tr(style.compose === "strip" ? "strip.failed" : "photo.failed", { message: error.message }));
  } finally {
    els.countdown.classList.add("hidden");
    state.sequence = null;
    render();
  }
}

const videoType = () => {
  const wanted = preferences().videoFormat;
  const supported = videoTypes.filter((item) => globalThis.MediaRecorder?.isTypeSupported(item.mime));
  return supported.find((item) => wanted === "auto" || item.extension === wanted) ?? supported[0];
};
const bits = () => Number(preferences().bitrate) * 1_000_000;

async function startRecording() {
  const type = videoType();
  if (!type) return fail(tr("record.unsupported"));
  const tracks = [...(state.draw ? els.canvas.captureStream() : state.stream).getVideoTracks()];
  let sound = null;
  if (preferences().microphone) {
    try {
      sound = await mediaDevices.getUserMedia({ audio: true });
      tracks.push(...sound.getAudioTracks());
    } catch {
      toast(tr("microphone.denied"), "warning");
    }
  }
  if (state.phase !== "live") return sound?.getTracks().forEach((item) => item.stop());
  const options = { mimeType: type.mime };
  if (bits()) options.videoBitsPerSecond = bits();
  const recorder = new MediaRecorder(new MediaStream(tracks), options);
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => event.data.size && chunks.push(event.data));
  recorder.addEventListener("error", (event) => fail(tr("record.failed", { message: event.error?.message || type.mime })));
  recorder.addEventListener("stop", () => {
    clearInterval(state.recording?.timer);
    sound?.getTracks().forEach((item) => item.stop());
    state.recording = null;
    if (chunks.length) addShot("video", new Blob(chunks, { type: type.mime.split(";")[0] }), type.extension);
    render();
  });
  recorder.start();
  const started = performance.now();
  const tick = () => { els.recordTime.textContent = clock((performance.now() - started) / 1000); };
  tick();
  state.recording = { recorder, timer: setInterval(tick, limits.tickMs) };
  render();
}

async function startTimelapse(style) {
  const run = (state.timelapse = { style, frames: [], timer: 0, tick: 0 });
  const started = performance.now();
  const show = () => { els.recordTime.textContent = `${clock((performance.now() - started) / 1000)} · ${run.frames.length}`; };
  const capture = async () => {
    try {
      run.frames.push((await grabPhoto(false)).blob);
    } catch (error) {
      fail(tr("photo.failed", { message: error.message }));
    }
    show();
  };
  await capture();
  run.timer = setInterval(capture, Number(preferences().interval) * 1000);
  run.tick = setInterval(show, limits.tickMs);
  render();
}

async function stopTimelapse() {
  const run = state.timelapse;
  if (!run) return;
  clearInterval(run.timer);
  clearInterval(run.tick);
  state.timelapse = null;
  state.encoding = true;
  render();
  const note = popups.toast(tr("timelapse.making"), { kind: "info", duration: 0, progress: 0 });
  try {
    const type = videoType();
    if (!type) throw new Error(tr("record.unsupported"));
    const blob = await timelapse(run.frames, { fps: run.style.playFps, type, bits: bits(), progress: (value) => note.set(tr("timelapse.making"), value) });
    await addShot("video", blob, type.extension);
  } catch (error) {
    fail(tr("record.failed", { message: error.message }));
  } finally {
    note.close();
    state.encoding = false;
    render();
  }
}

async function addShot(kind, blob, extension) {
  const shot = { id: crypto.randomUUID(), kind, blob, name: nameFor(extension), time: Date.now() };
  state.shots.unshift({ ...shot, url: URL.createObjectURL(blob) });
  drawShots();
  try {
    await shotStore.put(shot);
  } catch (error) {
    fail(tr("store.failed", { message: error.message }));
  }
}

function removeShot(shot) {
  state.shots = state.shots.filter((item) => item !== shot);
  URL.revokeObjectURL(shot.url);
  shotStore.remove(shot.id).catch(() => {});
  drawShots();
}

async function loadShots() {
  state.shots.forEach((shot) => URL.revokeObjectURL(shot.url));
  try {
    state.shots = (await shotStore.all()).map((shot) => ({ ...shot, url: URL.createObjectURL(shot.blob) }));
  } catch {
    state.shots = [];
  }
  drawShots();
}

async function saveToDrive(shot) {
  const signedIn = account.get();
  if (!signedIn) return account.open();
  const saving = popups.toast(tr("save.saving"), { kind: "info", duration: 0 });
  try {
    if (!state.store || state.token !== signedIn.token) {
      state.store = await storage.drive();
      state.token = signedIn.token;
    }
    const path = `${saveFolders[shot.kind]}/${shot.name}`;
    await storage.writeBinary(state.store, path, new Uint8Array(await shot.blob.arrayBuffer()), `Camu: save ${path}`);
    toast(tr("save.saved", { path }));
  } catch (error) {
    fail(tr("save.failed", { message: error.message }));
  } finally {
    saving.close();
  }
}

async function copyPhoto(shot) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(shot.blob) })]);
    toast(tr("shot.copied"));
  } catch (error) {
    fail(tr("copy.failed", { message: error.message }));
  }
}

function shotCard(shot, onRemove) {
  const media = shot.kind === "photo" ? Object.assign(new Image(), { src: shot.url, alt: shot.name }) : Object.assign(document.createElement("video"), { src: shot.url, preload: "metadata", loop: true });
  media.className = "shot-media";
  if (shot.kind === "video") media.addEventListener("click", () => (media.paused ? media.play() : media.pause()));
  const action = (icon, key, run, danger) => {
    const button = components.element("button", `ghost square${danger ? " danger" : ""}`);
    button.type = "button";
    button.title = tr(key);
    button.setAttribute("aria-label", tr(key));
    button.append(components.icon(icon));
    button.addEventListener("click", run);
    return button;
  };
  const file = new File([shot.blob], shot.name, { type: shot.blob.type });
  const bar = components.element("div", "shot-bar");
  bar.append(action("download", "shot.download", () => components.download(shot.name, shot.blob, shot.blob.type)), action("upload", "shot.save", () => saveToDrive(shot)));
  if (shot.kind === "photo" && globalThis.ClipboardItem) bar.append(action("copy", "shot.copy", () => copyPhoto(shot)));
  if (navigator.canShare?.({ files: [file] })) bar.append(action("share", "shot.share", () => navigator.share({ files: [file] }).catch(() => {})));
  bar.append(action("trash", "shot.delete", () => { removeShot(shot); onRemove?.(card); }, true));
  const card = components.element("div", "shot");
  card.title = shot.name;
  card.append(media, bar);
  return card;
}

function drawShots() {
  els.galleryButton.disabled = !state.shots.length;
  els.shots.replaceChildren(...state.shots.map((shot) => shotCard(shot)));
}

async function openGallery() {
  const grid = components.element("div", "gallery");
  grid.append(...state.shots.map((shot) => shotCard(shot, (card) => card.remove())));
  await popups.sheet({ title: tr("gallery.title"), node: grid, side: "bottom" });
}
els.galleryButton.addEventListener("click", openGallery);

function choose(mode) {
  if (working()) return;
  state.mode = mode;
  urlState.set({ mode: mode === MODES[0] ? "" : mode });
  drawControls();
  render();
}
els.modePhoto.addEventListener("click", () => choose("photo"));
els.modeVideo.addEventListener("click", () => choose("video"));

async function handleCode(value) {
  if (state.asking) return;
  state.asking = true;
  const link = /^https?:\/\//i.test(value);
  const accepted = await popups.ask({ title: tr("scan.title"), text: value, ok: tr(link ? "scan.open" : "scan.copy"), cancel: tr("close") });
  state.asking = false;
  if (!accepted) return;
  if (link) window.open(value, "_blank", "noopener");
  else navigator.clipboard.writeText(value).then(() => toast(tr("scan.copied")), (error) => fail(tr("copy.failed", { message: error.message })));
}

const actions = { shutter: () => press(), stop: () => (state.recording || state.timelapse) && press(), mode: () => choose(state.mode === MODES[0] ? MODES[1] : MODES[0]) };
pipeline.on("gesture", (action) => actions[action]?.());
pipeline.on("smile", press);
pipeline.on("scan", handleCode);

const pointers = new Map();
let pinch = null;
const spread = () => { const [first, second] = [...pointers.values()]; return Math.hypot(first.x - second.x, first.y - second.y); };
els.stage.addEventListener("pointerdown", (event) => {
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const zoom = manual.range("zoom");
  pinch = pointers.size === 2 && zoom ? { distance: spread(), value: zoom.value } : null;
});
els.stage.addEventListener("pointermove", (event) => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pinch && pointers.size === 2) manual.set("zoom", (pinch.value * spread()) / pinch.distance);
});
for (const type of ["pointerup", "pointercancel"]) els.stage.addEventListener(type, (event) => { pointers.delete(event.pointerId); pinch = null; });
els.stage.addEventListener("wheel", (event) => {
  const zoom = manual.range("zoom");
  if (!zoom) return;
  event.preventDefault();
  manual.set("zoom", event.deltaY < 0 ? zoom.value * limits.zoomStep : zoom.value / limits.zoomStep);
}, { passive: false });

function focusAt(event) {
  const item = track();
  if (!item || event.target.closest("button, select, input, label")) return;
  const box = els.frame.getBoundingClientRect();
  const across = (event.clientX - box.left) / box.width;
  const down = (event.clientY - box.top) / box.height;
  const view = pipeline.area();
  const point = { x: (view.sx + (preferences().mirror ? 1 - across : across) * view.sw) / els.preview.videoWidth, y: (view.sy + down * view.sh) / els.preview.videoHeight };
  item.applyConstraints({ advanced: [{ pointsOfInterest: [point], focusMode: "single-shot" }] }).then(() => {
    Object.assign(els.focusRing.style, { left: `${across * 100}%`, top: `${down * 100}%` });
    els.focusRing.classList.remove("hidden", "on");
    void els.focusRing.offsetWidth;
    els.focusRing.classList.add("on");
  }, () => {});
}
els.frame.addEventListener("click", focusAt);
els.focusRing.addEventListener("animationend", () => els.focusRing.classList.add("hidden"));

els.cameraSelect.addEventListener("change", () => { keep({ camera: els.cameraSelect.value }); startCamera(); });
els.resolutionSelect.addEventListener("change", () => { keep({ resolution: els.resolutionSelect.value }); startCamera(); });
els.frameRateSelect.addEventListener("change", () => { keep({ frameRate: Number(els.frameRateSelect.value) }); startCamera(); });
const change = (patch) => { keep(patch); drawControls(); render(); applyPipeline(); };
els.presetImport.addEventListener("click", () => els.presetFile.click());
els.presetFile.addEventListener("change", () => {
  const [file] = els.presetFile.files;
  els.presetFile.value = "";
  if (file) importPreset(file);
});
els.presetExport.addEventListener("click", exportPreset);
els.presetDelete.addEventListener("click", deletePreset);
els.effectSelect.addEventListener("change", () => { menu.set(false); change({ effect: els.effectSelect.value }); });
els.ratioSelect.addEventListener("change", () => change({ ratio: els.ratioSelect.value }));
els.styleSelect.addEventListener("change", () => change({ [`${state.mode}Style`]: els.styleSelect.value }));
els.intervalSelect.addEventListener("change", () => change({ interval: Number(els.intervalSelect.value) }));
els.videoFormatSelect.addEventListener("change", () => change({ videoFormat: els.videoFormatSelect.value }));
els.bitrateSelect.addEventListener("change", () => change({ bitrate: Number(els.bitrateSelect.value) }));
els.gestureCheck.addEventListener("change", () => change({ gesture: els.gestureCheck.checked }));
els.smileCheck.addEventListener("change", () => change({ smile: els.smileCheck.checked }));
els.scanCheck.addEventListener("change", () => change({ scan: els.scanCheck.checked }));
els.timerSelect.addEventListener("change", () => change({ timer: Number(els.timerSelect.value) }));
els.mirrorCheck.addEventListener("change", () => change({ mirror: els.mirrorCheck.checked }));
els.gridCheck.addEventListener("change", () => change({ grid: els.gridCheck.checked }));
els.microphoneCheck.addEventListener("change", () => change({ microphone: els.microphoneCheck.checked }));

const restart = () => JSON.stringify([preferences().camera, preferences().resolution, preferences().frameRate]);
let applied = restart();
settings.onChange("camu", defaults, () => {
  drawControls();
  render();
  applyPipeline();
  if (restart() !== applied && state.phase === "live") startCamera();
  applied = restart();
});
settings.listen("camu", (message) => message?.type === "shotsChanged" && loadShots());

account.bind(els.accountButton);

function renderTexts() {
  drawControls();
  manual.refresh();
  drawShots();
  render();
}
await loadPresets();
i18n.onChange(renderTexts);
renderTexts();
loadShots();

addEventListener("pagehide", stopCamera);

try {
  if ((await navigator.permissions?.query({ name: "camera" }))?.state === "granted") startCamera();
} catch { }
