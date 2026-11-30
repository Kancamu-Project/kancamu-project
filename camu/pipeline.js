const NEEDS = { background: "segmenter", face: "face", mesh: "face" };

export function createPipeline({ video, canvas, config, landmarks: keys, gestures, smile, scanner }) {
  const context = canvas.getContext("2d");
  const layer = document.createElement("canvas");
  const layerContext = layer.getContext("2d");
  const maskCanvas = document.createElement("canvas");
  const maskContext = maskCanvas.getContext("2d");
  const tiny = document.createElement("canvas");
  const tinyContext = tiny.getContext("2d");
  const trail = document.createElement("canvas");
  const trailContext = trail.getContext("2d");
  const spriteSets = new Map();
  const patterns = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const look = document.createElement("canvas");
  const lookContext = look.getContext("2d", { willReadFrequently: true });
  const state = { effect: { type: "none" }, ratio: 0, gesture: false, smile: false, scan: false, draw: false };
  const pending = new Map();
  const instances = new Map();
  const handlers = { gesture: () => {}, smile: () => {}, scan: () => {} };
  let kit = null;
  let loaded = null;
  let running = false;
  let last = -1;
  let held = { name: "", frames: 0 };
  let gestureArmed = true;
  let smiling = 0;
  let smileArmed = true;
  let scanning = false;
  let scanAt = 0;
  let found = { value: "", at: 0 };
  let reader = null;
  let slot = -1;
  let lookIndex = 0;

  const loadKit = () => (kit ??= import(config.module).then(async (module) => (loaded = { module, vision: await module.FilesetResolver.forVisionTasks(config.wasm) })));

  async function create(name) {
    const { module, vision } = await loadKit();
    const kinds = {
      segmenter: [module.ImageSegmenter, { outputConfidenceMasks: true, outputCategoryMask: false }],
      face: [module.FaceLandmarker, { numFaces: config.faces, outputFaceBlendshapes: true }],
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
  const needed = () => [...new Set([NEEDS[state.effect.type], state.smile ? "face" : "", state.gesture ? "gesture" : ""].filter(Boolean))];

  async function loadSprites(effect) {
    if (!effect.sprites || spriteSets.has(effect.id)) return;
    const set = new Map();
    await Promise.all(Object.entries(effect.sprites).map(async ([name, source]) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      set.set(name, image);
    }));
    spriteSets.set(effect.id, set);
  }

  function area() {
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
    const background = instances.get("segmenter").getLabels().indexOf("background");
    const mask = masks.length > 1 ? masks[background === 0 ? 1 : 0] : masks[0];
    const values = mask.getAsFloat32Array();
    if (maskCanvas.width !== mask.width || maskCanvas.height !== mask.height) Object.assign(maskCanvas, { width: mask.width, height: mask.height });
    const image = maskContext.createImageData(mask.width, mask.height);
    const pixels = new Uint32Array(image.data.buffer);
    for (let index = 0; index < values.length; index++) pixels[index] = (Math.round(values[index] * 255) << 24) | 0x00ffffff;
    maskContext.putImageData(image, 0, 0);
    return mask;
  }

  function fillBackground(effect, { sx, sy, sw, sh }) {
    const { width, height } = canvas;
    if (effect.fill === "blur") {
      context.filter = `blur(${Math.round(width * effect.amount)}px)`;
      context.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
      context.filter = "none";
    } else if (effect.fill === "pixelate") {
      const block = Math.max(1, Math.round(width * effect.amount));
      Object.assign(tiny, { width: Math.ceil(width / block), height: Math.ceil(height / block) });
      tinyContext.drawImage(video, sx, sy, sw, sh, 0, 0, tiny.width, tiny.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(tiny, 0, 0, tiny.width, tiny.height, 0, 0, tiny.width * block, tiny.height * block);
      context.imageSmoothingEnabled = true;
    } else if (effect.fill === "gradient") {
      const gradient = context.createLinearGradient(0, 0, 0, height);
      effect.colors.forEach((color, index) => gradient.addColorStop(index / (effect.colors.length - 1), color));
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    } else {
      context.fillStyle = effect.color;
      context.fillRect(0, 0, width, height);
    }
  }

  function drawBackground(effect, view, now) {
    const { sx, sy, sw, sh } = view;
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
    fillBackground(effect, view);
    context.drawImage(layer, 0, 0);
  }

  function drawPart(part, point, face, roll, sprites, crisp) {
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
    } else if (part.shape === "image") {
      const image = sprites?.get(part.sprite);
      if (image) {
        const width = part.size * face;
        const height = (width * image.naturalHeight) / image.naturalWidth;
        context.imageSmoothingEnabled = !crisp;
        context.translate(start.x, start.y);
        context.rotate(roll + (part.tilt ?? 0));
        if (part.flip) context.scale(-1, 1);
        context.drawImage(image, -width / 2, -height / 2, width, height);
      }
    } else if (part.shape === "ellipse") {
      context.ellipse(start.x, start.y, (part.size * face) / 2, (part.height * face) / 2, roll + (part.tilt ?? 0), 0, Math.PI * 2);
      context.fill();
    } else {
      context.arc(start.x, start.y, (part.size * face) / 2, 0, Math.PI * 2);
      if (part.shape === "ring") context.stroke();
      else context.fill();
    }
    context.restore();
  }

  function currentLook(effect, now) {
    const count = effect.looks.length;
    if (!effect.cycle || reduced.matches || count < 2) return 0;
    const next = Math.floor(now / effect.cycle.ms);
    if (next !== slot) {
      slot = next;
      if (effect.cycle.random) {
        let pick = lookIndex;
        while (pick === lookIndex) pick = Math.floor(Math.random() * count);
        lookIndex = pick;
      } else lookIndex = (lookIndex + 1) % count;
    }
    return lookIndex;
  }

  function drawFaces(effect, faces, { sx, sy, sw, sh }, now) {
    const { module } = loaded;
    const parts = effect.looks ? effect.looks[currentLook(effect, now)].parts : effect.parts ?? [];
    const sprites = spriteSets.get(effect.id);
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
      for (const part of parts) drawPart(part, point, width, roll, sprites, effect.crisp);
    }
  }

  function drawBase(effect, { sx, sy, sw, sh }) {
    const { width, height } = canvas;
    context.filter = effect.filter ?? "none";
    context.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
    context.filter = "none";
    if (effect.tint) {
      context.save();
      context.globalCompositeOperation = effect.tint.mode;
      context.globalAlpha = effect.tint.alpha;
      context.fillStyle = effect.tint.color;
      context.fillRect(0, 0, width, height);
      context.restore();
    }
    if (effect.echo) {
      if (trail.width !== width || trail.height !== height) Object.assign(trail, { width, height });
      context.globalAlpha = effect.echo;
      context.drawImage(trail, 0, 0);
      context.globalAlpha = 1;
      trailContext.drawImage(canvas, 0, 0);
    }
  }

  function pattern(layer, width) {
    const key = `${JSON.stringify(layer)}|${width}`;
    if (patterns.has(key)) return patterns.get(key);
    if (patterns.size > 64) patterns.clear();
    const pitch = Math.max(2, Math.round(layer.pitch * width));
    const tile = document.createElement("canvas");
    const brush = tile.getContext("2d");
    brush.fillStyle = layer.color;
    if (layer.kind === "lines") {
      Object.assign(tile, { width: pitch, height: pitch });
      brush.fillRect(0, 0, pitch, Math.max(1, Math.round(layer.thickness * width)));
    } else {
      Object.assign(tile, { width: pitch, height: pitch * 2 });
      for (const [x, y] of [[pitch / 2, pitch / 2], [0, pitch * 1.5], [pitch, pitch * 1.5]]) {
        brush.beginPath();
        brush.arc(x, y, Math.max(1, layer.radius * width), 0, Math.PI * 2);
        brush.fill();
      }
    }
    const result = context.createPattern(tile, "repeat");
    if (layer.kind === "lines" && layer.angle) result.setTransform(new DOMMatrix().rotate(layer.angle));
    patterns.set(key, result);
    return result;
  }

  function decorate(effect, now) {
    const { width, height } = canvas;
    const sprites = spriteSets.get(effect.id);
    for (const item of effect.fixed ?? []) {
      const image = sprites?.get(item.sprite);
      if (!image) continue;
      const size = item.size * width;
      context.imageSmoothingEnabled = !effect.crisp;
      context.drawImage(image, item.x * width - size / 2, item.y * height - (size * image.naturalHeight) / image.naturalWidth / 2, size, (size * image.naturalHeight) / image.naturalWidth);
      context.imageSmoothingEnabled = true;
    }
    if (!effect.overlays?.length) return;
    const groups = !effect.overlayCycle ? effect.overlays : [effect.overlays[reduced.matches ? 0 : Math.floor(now / effect.overlayCycle.ms) % effect.overlays.length]];
    for (const layer of groups.flat()) {
      context.save();
      context.globalAlpha = layer.alpha;
      context.fillStyle = pattern(layer, width);
      context.fillRect(0, 0, width, height);
      context.restore();
    }
  }

  function detectGesture(now) {
    const name = instances.get("gesture")?.recognizeForVideo(video, now).gestures?.[0]?.[0]?.categoryName;
    const entry = gestures.find((item) => item.name === name);
    if (!entry) {
      held = { name: "", frames: 0 };
      gestureArmed = true;
      return;
    }
    held = { name, frames: held.name === name ? held.frames + 1 : 1 };
    if (held.frames >= entry.frames && gestureArmed) {
      gestureArmed = false;
      handlers.gesture(entry.action);
    }
  }

  function detectSmile(result) {
    const categories = result.faceBlendshapes?.[0]?.categories ?? [];
    const scores = smile.names.map((name) => categories.find((item) => item.categoryName === name)?.score ?? 0);
    const level = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    if (level < smile.threshold) {
      smiling = 0;
      smileArmed = true;
      return;
    }
    smiling++;
    if (smiling >= smile.frames && smileArmed) {
      smileArmed = false;
      handlers.smile();
    }
  }

  async function readCode() {
    if (!reader) {
      if (globalThis.BarcodeDetector) {
        const detector = new BarcodeDetector();
        reader = async () => (await detector.detect(video))[0]?.rawValue;
      } else {
        const { default: jsQR } = await import(scanner.fallback);
        reader = async () => {
          const scale = Math.min(1, scanner.size / video.videoWidth);
          Object.assign(look, { width: Math.round(video.videoWidth * scale), height: Math.round(video.videoHeight * scale) });
          lookContext.drawImage(video, 0, 0, look.width, look.height);
          const image = lookContext.getImageData(0, 0, look.width, look.height);
          return jsQR(image.data, image.width, image.height)?.data;
        };
      }
    }
    return reader();
  }

  function scan(now) {
    if (scanning || now - scanAt < scanner.everyMs) return;
    scanAt = now;
    scanning = true;
    readCode().then((value) => {
      if (value && (value !== found.value || now - found.at > scanner.repeatMs)) {
        found = { value, at: now };
        handlers.scan(value);
      }
    }).catch(() => {}).finally(() => { scanning = false; });
  }

  function step() {
    const now = performance.now();
    if (!video.videoWidth || now <= last) return;
    last = now;
    const effect = state.effect;
    const view = area();
    const wantsFaces = (NEEDS[effect.type] === "face" && state.draw) || state.smile;
    const result = wantsFaces && instances.has("face") ? instances.get("face").detectForVideo(video, now) : null;
    if (state.draw) {
      Object.assign(canvas, { width: Math.round(view.sw), height: Math.round(view.sh) });
      if (effect.type === "background" && instances.has("segmenter")) drawBackground(effect, view, now);
      else {
        drawBase(effect, view);
        if (NEEDS[effect.type] === "face" && result) drawFaces(effect, result.faceLandmarks, view, now);
      }
      decorate(effect, now);
    }
    if (state.smile && result) detectSmile(result);
    if (state.gesture && instances.has("gesture")) detectGesture(now);
    if (state.scan) scan(now);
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
      if (values.effect && values.effect.id !== state.effect.id) {
        slot = -1;
        lookIndex = 0;
      }
      Object.assign(state, values);
      held = { name: "", frames: 0 };
      gestureArmed = true;
      smiling = 0;
      smileArmed = true;
    },
    prepare: () => Promise.all([...needed().map(model), loadSprites(state.effect)]),
    area,
    missing: () => needed().some((name) => !instances.has(name)) || !!(state.effect.sprites && !spriteSets.has(state.effect.id)),
    on(name, callback) {
      handlers[name] = callback;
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
