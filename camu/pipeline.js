const NEEDS = { background: "segmenter", face: "face", mesh: "face" };

export function createPipeline({ video, canvas, config, landmarks: keys, gesture: trigger }) {
  const context = canvas.getContext("2d");
  const layer = document.createElement("canvas");
  const layerContext = layer.getContext("2d");
  const maskCanvas = document.createElement("canvas");
  const maskContext = maskCanvas.getContext("2d");
  const tiny = document.createElement("canvas");
  const tinyContext = tiny.getContext("2d");
  const state = { effect: { type: "none" }, ratio: 0, gesture: false, draw: false };
  const pending = new Map();
  const instances = new Map();
  let kit = null;
  let loaded = null;
  let running = false;
  let last = -1;
  let frames = 0;
  let armed = true;
  let handler = () => {};

  const loadKit = () => (kit ??= import(config.module).then(async (module) => (loaded = { module, vision: await module.FilesetResolver.forVisionTasks(config.wasm) })));

  async function create(name) {
    const { module, vision } = await loadKit();
    const kinds = {
      segmenter: [module.ImageSegmenter, { outputConfidenceMasks: true, outputCategoryMask: false }],
      face: [module.FaceLandmarker, { numFaces: config.faces }],
      gesture: [module.GestureRecognizer, {}],
    };
    const [Task, extra] = kinds[name];
    let failure;
    for (const delegate of ["GPU", "CPU"]) {
      try {
        const task = await Task.createFromOptions(vision, { baseOptions: { modelAssetPath: config.models[name], delegate }, runningMode: "VIDEO", ...extra });
        instances.set(name, task);
        return task;
      } catch (error) {
        failure = error;
      }
    }
    throw failure;
  }

  const model = (name) => {
    if (!pending.has(name)) pending.set(name, create(name).catch((error) => { pending.delete(name); throw error; }));
    return pending.get(name);
  };
  const needed = () => [NEEDS[state.effect.type], state.gesture ? "gesture" : ""].filter(Boolean);

  function crop() {
    const { videoWidth: width, videoHeight: height } = video;
    if (!state.ratio) return { sx: 0, sy: 0, sw: width, sh: height };
    let sw = width;
    let sh = width / state.ratio;
    if (sh > height) {
      sh = height;
      sw = height * state.ratio;
    }
    return { sx: (width - sw) / 2, sy: (height - sh) / 2, sw, sh };
  }

  function personMask(result) {
    const masks = result.confidenceMasks;
    const labels = instances.get("segmenter").getLabels();
    const background = labels.indexOf("background");
    const mask = masks.length > 1 ? masks[background === 0 ? 1 : 0] : masks[0];
    const values = mask.getAsFloat32Array();
    if (maskCanvas.width !== mask.width || maskCanvas.height !== mask.height) Object.assign(maskCanvas, { width: mask.width, height: mask.height });
    const image = maskContext.createImageData(mask.width, mask.height);
    const pixels = new Uint32Array(image.data.buffer);
    for (let index = 0; index < values.length; index++) pixels[index] = (Math.round(values[index] * 255) << 24) | 0x00ffffff;
    maskContext.putImageData(image, 0, 0);
    return mask;
  }

  function drawBackground(effect, { sx, sy, sw, sh }, now) {
    const { width, height } = canvas;
    const result = instances.get("segmenter").segmentForVideo(video, now);
    const mask = personMask(result);
    result.close();
    const scaleX = mask.width / video.videoWidth;
    const scaleY = mask.height / video.videoHeight;
    if (layer.width !== width || layer.height !== height) Object.assign(layer, { width, height });
    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, width, height);
    layerContext.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
    layerContext.globalCompositeOperation = "destination-in";
    layerContext.drawImage(maskCanvas, sx * scaleX, sy * scaleY, sw * scaleX, sh * scaleY, 0, 0, width, height);
    if (effect.fill === "blur") {
      context.filter = `blur(${Math.round(width * effect.amount)}px)`;
      context.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
      context.filter = "none";
    } else {
      const block = Math.max(1, Math.round(width * effect.amount));
      Object.assign(tiny, { width: Math.ceil(width / block), height: Math.ceil(height / block) });
      tinyContext.drawImage(video, sx, sy, sw, sh, 0, 0, tiny.width, tiny.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(tiny, 0, 0, tiny.width, tiny.height, 0, 0, tiny.width * block, tiny.height * block);
      context.imageSmoothingEnabled = true;
    }
    context.drawImage(layer, 0, 0);
  }

  function drawPart(part, point, face, roll) {
    const list = part.at.map(point);
    const base = { x: list.reduce((sum, item) => sum + item.x, 0) / list.length, y: list.reduce((sum, item) => sum + item.y, 0) / list.length };
    const cos = Math.cos(roll);
    const sin = Math.sin(roll);
    const shift = (dx = 0, dy = 0) => ({ x: base.x + (dx * cos - dy * sin) * face, y: base.y + (dx * sin + dy * cos) * face });
    const start = shift(part.dx, part.dy);
    context.save();
    context.globalAlpha = part.alpha ?? 1;
    context.fillStyle = context.strokeStyle = part.color;
    context.lineWidth = (part.width ?? 0) * face;
    context.lineCap = "round";
    context.beginPath();
    if (part.shape === "line") {
      const end = shift(part.dx, part.dy);
      context.moveTo(base.x, base.y);
      context.lineTo(end.x, end.y);
      context.stroke();
    } else if (part.shape === "triangle") {
      const left = shift((part.dx ?? 0) - part.size / 2, part.dy);
      const right = shift((part.dx ?? 0) + part.size / 2, part.dy);
      const top = shift(part.dx ?? 0, (part.dy ?? 0) - part.height);
      context.moveTo(left.x, left.y);
      context.lineTo(right.x, right.y);
      context.lineTo(top.x, top.y);
      context.closePath();
      context.fill();
    } else {
      context.arc(start.x, start.y, (part.size * face) / 2, 0, Math.PI * 2);
      if (part.shape === "ring") context.stroke();
      else context.fill();
    }
    context.restore();
  }

  function drawFaces(effect, { sx, sy, sw, sh }, now) {
    const { module } = loaded;
    const faces = instances.get("face").detectForVideo(video, now).faceLandmarks;
    for (const face of faces) {
      if (effect.type === "mesh") {
        const mapped = face.map((item) => ({ x: (item.x * video.videoWidth - sx) / sw, y: (item.y * video.videoHeight - sy) / sh, z: item.z }));
        context.save();
        context.globalAlpha = effect.alpha;
        new module.DrawingUtils(context).drawConnectors(mapped, module.FaceLandmarker.FACE_LANDMARKS_TESSELATION, { color: effect.color, lineWidth: effect.width * canvas.width });
        context.restore();
        continue;
      }
      const point = (index) => ({ x: face[index].x * video.videoWidth - sx, y: face[index].y * video.videoHeight - sy });
      const width = Math.hypot(point(keys.faceRight).x - point(keys.faceLeft).x, point(keys.faceRight).y - point(keys.faceLeft).y);
      const roll = Math.atan2(point(keys.eyeRight).y - point(keys.eyeLeft).y, point(keys.eyeRight).x - point(keys.eyeLeft).x);
      for (const part of effect.parts) drawPart(part, point, width, roll);
    }
  }

  function detect(now) {
    const found = instances.get("gesture")?.recognizeForVideo(video, now).gestures?.[0]?.[0]?.categoryName;
    if (found === trigger.name) {
      frames++;
      if (frames >= trigger.frames && armed) {
        armed = false;
        handler();
      }
    } else {
      frames = 0;
      armed = true;
    }
  }

  function step() {
    const now = performance.now();
    if (!video.videoWidth || now <= last) return;
    last = now;
    if (state.draw) {
      const area = crop();
      Object.assign(canvas, { width: Math.round(area.sw), height: Math.round(area.sh) });
      const effect = state.effect;
      if (effect.type === "background" && instances.has("segmenter")) drawBackground(effect, area, now);
      else {
        context.filter = effect.type === "filter" ? effect.filter : "none";
        context.drawImage(video, area.sx, area.sy, area.sw, area.sh, 0, 0, canvas.width, canvas.height);
        context.filter = "none";
        if (NEEDS[effect.type] === "face" && instances.has("face")) drawFaces(effect, area, now);
      }
    }
    if (state.gesture && instances.has("gesture")) detect(now);
  }

  function loop() {
    if (!running) return;
    try {
      step();
    } catch (error) {
      console.error(error);
    }
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(loop);
    else requestAnimationFrame(loop);
  }

  return {
    configure(values) {
      Object.assign(state, values);
      frames = 0;
      armed = true;
    },
    prepare: () => Promise.all(needed().map(model)),
    onGesture(callback) {
      handler = callback;
    },
    start() {
      if (running) return;
      running = true;
      loop();
    },
    stop() {
      running = false;
    },
  };
}
