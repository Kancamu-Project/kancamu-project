import { i18n, popups, account, settings, storage, urlState, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { createPipeline } from "./pipeline.js";

await i18n.load(appData);
i18n.selects();

const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "stage", "frame", "preview", "canvas", "sidebar", "menu-button", "ratio-select", "effect-select", "resolution-actual", "gallery-button", "gesture-check", "grid-lines", "flash", "countdown", "recording", "record-time", "message", "message-text", "start-button", "start-label",
  "mode-photo", "mode-video", "shutter", "shutter-icon", "camera-select", "resolution-select", "timer-select", "mirror-check", "grid-check", "microphone-field", "microphone-check",
  "shots", "status", "account-button"
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { resolutions, ratios, effects, timers, photoFormats, videoTypes, saveFolders, limits, filePrefix, cameraErrors, landmarks, gesture, mediapipe, settings: { defaults } } = i18n.data;
const MODES = ["photo", "video"];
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
  shots: [],
  store: null,
  token: "",
};

const say = components.status(els.status);
const menu = components.drawer({ sidebar: els.sidebar, button: els.menuButton });
const pipeline = createPipeline({ video: els.preview, canvas: els.canvas, config: mediapipe, landmarks, gesture });
const ratioOf = () => {
  const ratio = ratios.find((item) => item.id === preferences().ratio) ?? ratios[0];
  return ratio.width ? ratio.width / ratio.height : 0;
};
const effectOf = () => effects.find((item) => item.id === preferences().effect) ?? effects[0];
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

function render() {
  const live = state.phase === "live";
  const busy = state.recording || state.counting;
  els.message.classList.toggle("hidden", live);
  els.messageText.textContent = state.reason ? tr(state.reason.key, state.reason.params) : state.phase === "starting" ? tr("stage.starting") : "";
  els.startButton.classList.toggle("hidden", state.phase === "starting");
  els.startLabel.textContent = tr(state.reason ? "stage.retry" : "stage.start");
  els.modePhoto.classList.toggle("on", state.mode === "photo");
  els.modeVideo.classList.toggle("on", state.mode === "video");
  els.modePhoto.disabled = els.modeVideo.disabled = !!busy;
  els.microphoneField.classList.toggle("hidden", state.mode !== "video");
  const key = state.recording ? "shutter.stop" : state.counting ? "shutter.cancel" : `shutter.${state.mode === "photo" ? "photo" : "video"}`;
  els.shutter.disabled = !live;
  els.shutter.title = tr(key);
  els.shutter.setAttribute("aria-label", tr(key));
  els.shutter.classList.toggle("recording-now", !!state.recording);
  els.shutterIcon.className = `icon icon-${state.recording ? "stop" : state.mode === "photo" ? "camera" : "record"}`;
  els.recording.classList.toggle("hidden", !state.recording);
  say(tr(!live ? "status.idle" : state.recording ? "status.recording" : `status.${state.mode}`));
}

function drawControls() {
  const values = preferences();
  els.resolutionSelect.replaceChildren(...resolutions.map((item) => Object.assign(document.createElement("option"), { value: item.id, textContent: tr(`resolution.${item.id}`) })));
  els.resolutionSelect.value = String(values.resolution);
  els.effectSelect.replaceChildren(...effects.map((effect) => Object.assign(document.createElement("option"), { value: effect.id, textContent: tr(`effect.${effect.id}`) })));
  els.effectSelect.value = String(values.effect);
  els.ratioSelect.replaceChildren(...ratios.map((item) => Object.assign(document.createElement("option"), { value: item.id, textContent: tr(`ratio.${item.id}`) })));
  els.ratioSelect.value = String(values.ratio);
  els.timerSelect.replaceChildren(...timers.map((seconds) => Object.assign(document.createElement("option"), { value: seconds, textContent: tr(`timer.${seconds}`) })));
  els.timerSelect.value = String(values.timer);
  els.mirrorCheck.checked = !!values.mirror;
  els.gridCheck.checked = !!values.grid;
  els.microphoneCheck.checked = !!values.microphone;
  els.gestureCheck.checked = !!values.gesture;
  els.frame.classList.toggle("mirror", !!values.mirror);
  els.gridLines.classList.toggle("hidden", !values.grid);
  drawCameras();
  drawActual();
}

function drawActual() {
  const { videoWidth: width, videoHeight: height } = els.preview;
  els.resolutionActual.textContent = width ? tr("resolution.actual", { size: `${width} × ${height}` }) : "";
}

async function applyPipeline() {
  const effect = effectOf();
  const ratio = ratioOf();
  state.draw = effect.type !== "none" || ratio > 0;
  els.canvas.classList.toggle("hidden", !state.draw);
  els.preview.classList.toggle("hidden", state.draw);
  pipeline.configure({ effect, ratio, gesture: !!preferences().gesture, draw: state.draw });
  els.stage.style.setProperty("--ratio", String(ratio || els.preview.videoWidth / els.preview.videoHeight || 16 / 9));
  if (state.phase !== "live") return;
  if (!state.draw && !preferences().gesture) return pipeline.stop();
  const note = popups.toast(tr("effect.loading"), { kind: "info", duration: 0 });
  try {
    await pipeline.prepare();
    pipeline.start();
  } catch (error) {
    pipeline.stop();
    fail(tr("effect.failed", { message: error.message || String(error) }));
    keep({ effect: "none", gesture: false });
    drawControls();
    state.draw = false;
    els.canvas.classList.add("hidden");
    els.preview.classList.remove("hidden");
    pipeline.configure({ effect: effects[0], ratio: ratioOf(), gesture: false, draw: false });
  } finally {
    note.close();
  }
}

function drawCameras() {
  const chosen = preferences().camera || state.stream?.getVideoTracks()[0]?.getSettings().deviceId || "";
  const options = state.devices.length
    ? state.devices.map((device, index) => Object.assign(document.createElement("option"), { value: device.deviceId, textContent: device.label || tr("camera.unnamed", { number: index + 1 }) }))
    : [Object.assign(document.createElement("option"), { value: "", textContent: tr("camera.default") })];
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
  return { video: Object.keys(video).length ? video : true, audio: false };
}

function stopCamera() {
  if (state.recording) state.recording.recorder.stop();
  cancelCountdown();
  pipeline.stop();
  state.stream?.getTracks().forEach((track) => track.stop());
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
  if (state.mode === "photo") takePhoto();
  else startRecording();
  render();
}

function press() {
  if (state.phase !== "live") return;
  if (state.recording) return state.recording.recorder.stop();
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

function takePhoto() {
  const source = state.draw ? els.canvas : els.preview;
  const width = state.draw ? els.canvas.width : els.preview.videoWidth;
  const height = state.draw ? els.canvas.height : els.preview.videoHeight;
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d");
  if (preferences().mirror) {
    context.translate(width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(source, 0, 0, width, height);
  const format = photoFormats.find((item) => item.id === preferences().format) ?? photoFormats[0];
  flash();
  canvas.toBlob((blob) => {
    if (!blob) return fail(tr("photo.failed", { message: format.name }));
    addShot("photo", blob, photoFormats.find((item) => item.mime === blob.type)?.extension ?? format.extension);
  }, format.mime, Number(preferences().quality) / 100);
}

async function startRecording() {
  const type = videoTypes.find((item) => globalThis.MediaRecorder?.isTypeSupported(item.mime));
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
  if (state.phase !== "live") return sound?.getTracks().forEach((track) => track.stop());
  const recorder = new MediaRecorder(new MediaStream(tracks), { mimeType: type.mime });
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => event.data.size && chunks.push(event.data));
  recorder.addEventListener("error", (event) => fail(tr("record.failed", { message: event.error?.message || type.mime })));
  recorder.addEventListener("stop", () => {
    clearInterval(state.recording?.timer);
    sound?.getTracks().forEach((track) => track.stop());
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

function addShot(kind, blob, extension) {
  state.shots.unshift({ kind, blob, name: nameFor(extension), url: URL.createObjectURL(blob) });
  drawShots();
}

function removeShot(shot) {
  state.shots = state.shots.filter((item) => item !== shot);
  URL.revokeObjectURL(shot.url);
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
  const bar = components.element("div", "shot-bar");
  bar.append(
    action("download", "shot.download", () => components.download(shot.name, shot.blob, shot.blob.type)),
    action("upload", "shot.save", () => saveToDrive(shot)),
    action("trash", "shot.delete", () => { removeShot(shot); onRemove?.(card); }, true)
  );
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
  if (state.recording || state.counting) return;
  state.mode = mode;
  urlState.set({ mode: mode === MODES[0] ? "" : mode });
  render();
}
els.modePhoto.addEventListener("click", () => choose("photo"));
els.modeVideo.addEventListener("click", () => choose("video"));

els.cameraSelect.addEventListener("change", () => { keep({ camera: els.cameraSelect.value }); startCamera(); });
els.resolutionSelect.addEventListener("change", () => { keep({ resolution: els.resolutionSelect.value }); startCamera(); });
const change = (patch) => { keep(patch); drawControls(); applyPipeline(); };
els.effectSelect.addEventListener("change", () => { menu.set(false); change({ effect: els.effectSelect.value }); });
els.ratioSelect.addEventListener("change", () => change({ ratio: els.ratioSelect.value }));
els.gestureCheck.addEventListener("change", () => change({ gesture: els.gestureCheck.checked }));
els.timerSelect.addEventListener("change", () => change({ timer: Number(els.timerSelect.value) }));
els.mirrorCheck.addEventListener("change", () => change({ mirror: els.mirrorCheck.checked }));
els.gridCheck.addEventListener("change", () => change({ grid: els.gridCheck.checked }));
els.microphoneCheck.addEventListener("change", () => change({ microphone: els.microphoneCheck.checked }));

let applied = JSON.stringify([preferences().camera, preferences().resolution]);
settings.onChange("camu", defaults, () => {
  drawControls();
  applyPipeline();
  const next = JSON.stringify([preferences().camera, preferences().resolution]);
  if (next !== applied && state.phase === "live") startCamera();
  applied = next;
});

pipeline.onGesture(press);

account.bind(els.accountButton);

function renderTexts() {
  drawControls();
  drawShots();
  render();
}
i18n.onChange(renderTexts);
renderTexts();

addEventListener("pagehide", stopCamera);

try {
  if ((await navigator.permissions?.query({ name: "camera" }))?.state === "granted") startCamera();
} catch { }
