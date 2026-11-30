const COLOR = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\))$/i;
const FILTER = /^(\s*(blur|brightness|contrast|grayscale|hue-rotate|invert|opacity|saturate|sepia)\(\s*-?\d*\.?\d+(px|deg|%)?\s*\))+\s*$/;
const DATA_IMAGE = /^data:image\/(png|jpeg|webp|gif|svg\+xml)[;,]/;
const FILE = /^(?!\/)(?!.*\.\.)[\w./-]+\.(svg|png|webp)$/;
const NAME = /^[\w-]{1,40}$/;
const SHAPES = ["circle", "ring", "triangle", "line", "ellipse", "image"];
const KINDS = ["lines", "dots"];

export class PresetError extends Error {}
const fail = (where, what) => { throw new PresetError(`${where}: ${what}`); };
const object = (value, where) => (value && typeof value === "object" && !Array.isArray(value) ? value : fail(where, "an object is expected"));
const list = (value, where, max) => (Array.isArray(value) && value.length <= max ? value : fail(where, `a list of at most ${max} is expected`));
const number = (value, where, min, max) => (Number.isFinite(value) && value >= min && value <= max ? value : fail(where, `a number from ${min} to ${max} is expected`));
const optional = (value, where, min, max) => (value === undefined ? undefined : number(value, where, min, max));
const color = (value, where) => (typeof value === "string" && COLOR.test(value) ? value : fail(where, "a colour is expected"));

function part(raw, where, sprites, limits) {
  const item = object(raw, where);
  if (!SHAPES.includes(item.shape)) fail(`${where}.shape`, `one of ${SHAPES.join(", ")} is expected`);
  const out = {
    shape: item.shape,
    at: list(item.at, `${where}.at`, 4).map((index, number_) => (Number.isInteger(index) && index >= 0 && index < limits.landmarks ? index : fail(`${where}.at[${number_}]`, "a landmark number is expected"))),
  };
  if (!out.at.length) fail(`${where}.at`, "at least one landmark is expected");
  for (const key of ["dx", "dy"]) if (item[key] !== undefined) out[key] = number(item[key], `${where}.${key}`, -4, 4);
  if (item.size !== undefined) out.size = number(item.size, `${where}.size`, 0, 6);
  if (item.height !== undefined) out.height = number(item.height, `${where}.height`, 0, 6);
  if (item.width !== undefined) out.width = number(item.width, `${where}.width`, 0, 1);
  if (item.alpha !== undefined) out.alpha = number(item.alpha, `${where}.alpha`, 0, 1);
  if (item.tilt !== undefined) out.tilt = number(item.tilt, `${where}.tilt`, -7, 7);
  if (item.flip !== undefined) out.flip = !!item.flip;
  if (item.shape === "image") {
    if (!sprites[item.sprite]) fail(`${where}.sprite`, "the name of a sprite of the preset is expected");
    out.sprite = item.sprite;
  } else out.color = color(item.color, `${where}.color`);
  if (out.size === undefined && item.shape !== "line") fail(`${where}.size`, "a size is expected");
  return out;
}

function layer(raw, where, limits) {
  const item = object(raw, where);
  if (!KINDS.includes(item.kind)) fail(`${where}.kind`, `one of ${KINDS.join(", ")} is expected`);
  const out = { kind: item.kind, pitch: number(item.pitch, `${where}.pitch`, 0.004, 0.2), color: color(item.color, `${where}.color`), alpha: number(item.alpha, `${where}.alpha`, 0, 1) };
  if (item.kind === "lines") {
    out.angle = number(item.angle ?? 0, `${where}.angle`, -180, 180);
    out.thickness = number(item.thickness, `${where}.thickness`, 0.0005, 0.1);
  } else out.radius = number(item.radius, `${where}.radius`, 0.0005, 0.05);
  return out;
}

export function readPreset(text, limits, { files = false } = {}) {
  if (typeof text !== "string" || text.length > limits.maxBytes) fail("file", `a file of at most ${limits.maxBytes} characters is expected`);
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    fail("file", "it is not JSON");
  }
  const root = object(raw, "preset");
  if (root.format !== "camu-preset" || root.version !== 1) fail("format", "camu-preset version 1 is expected");
  const name = typeof root.name === "string" ? root.name.trim() : "";
  if (!name || name.length > 60) fail("name", "a name of 1 to 60 characters is expected");
  const out = { name, type: root.type === "filter" ? "filter" : "face" };
  if (root.filter !== undefined) out.filter = typeof root.filter === "string" && FILTER.test(root.filter) ? root.filter : fail("filter", "only blur, brightness, contrast, grayscale, hue-rotate, invert, opacity, saturate, and sepia are allowed");
  if (root.tint !== undefined) {
    const tint = object(root.tint, "tint");
    if (!limits.blends.includes(tint.mode)) fail("tint.mode", `one of ${limits.blends.join(", ")} is expected`);
    out.tint = { color: color(tint.color, "tint.color"), mode: tint.mode, alpha: number(tint.alpha, "tint.alpha", 0, 1) };
  }
  if (root.echo !== undefined) out.echo = number(root.echo, "echo", 0, 0.9);
  if (root.crisp !== undefined) out.crisp = !!root.crisp;

  const sprites = {};
  const entries = Object.entries(object(root.sprites ?? {}, "sprites"));
  if (entries.length > limits.maxSprites) fail("sprites", `at most ${limits.maxSprites} sprites are allowed`);
  for (const [key, value] of entries) {
    if (!NAME.test(key)) fail(`sprites.${key}`, "a name of letters, numbers, - and _ is expected");
    if (typeof value !== "string") fail(`sprites.${key}`, "an image is expected");
    if (files ? !FILE.test(value) : !DATA_IMAGE.test(value) || value.length > limits.maxSprite) fail(`sprites.${key}`, files ? "a path of a file of the preset is expected" : `an image (data address) of at most ${limits.maxSprite} characters is expected`);
    sprites[key] = value;
  }
  if (entries.length) out.sprites = sprites;

  if (root.fixed !== undefined) {
    out.fixed = list(root.fixed, "fixed", limits.maxFixed).map((raw_, index) => {
      const item = object(raw_, `fixed[${index}]`);
      if (!sprites[item.sprite]) fail(`fixed[${index}].sprite`, "the name of a sprite of the preset is expected");
      return { sprite: item.sprite, x: number(item.x, `fixed[${index}].x`, 0, 1), y: number(item.y, `fixed[${index}].y`, 0, 1), size: number(item.size, `fixed[${index}].size`, 0.01, 1) };
    });
  }
  if (root.parts !== undefined) out.parts = list(root.parts, "parts", limits.maxParts).map((item, index) => part(item, `parts[${index}]`, sprites, limits));
  if (root.looks !== undefined) {
    out.looks = list(root.looks, "looks", limits.maxLooks).map((look, index) => ({ parts: list(object(look, `looks[${index}]`).parts, `looks[${index}].parts`, limits.maxParts).map((item, at) => part(item, `looks[${index}].parts[${at}]`, sprites, limits)) }));
  }
  if (root.cycle !== undefined) {
    const cycle = object(root.cycle, "cycle");
    out.cycle = { ms: number(cycle.ms, "cycle.ms", limits.minCycle, 60000), random: !!cycle.random };
  }
  if (root.overlays !== undefined) {
    out.overlays = list(root.overlays, "overlays", limits.maxOverlays).map((group, index) => list(group, `overlays[${index}]`, 4).map((item, at) => layer(item, `overlays[${index}][${at}]`, limits)));
  }
  if (root.overlayCycle !== undefined) out.overlayCycle = { ms: number(object(root.overlayCycle, "overlayCycle").ms, "overlayCycle.ms", limits.minCycle, 60000) };
  if (!out.parts && !out.looks && !out.filter && !out.tint && !out.overlays && !out.echo) fail("preset", "an effect is expected: a filter, a tint, overlays, or parts");
  return out;
}

const dataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export async function writePreset(effect, base) {
  const out = { format: "camu-preset", version: 1, name: effect.name, type: effect.type === "filter" ? "filter" : "face" };
  for (const key of ["filter", "tint", "echo", "crisp", "fixed", "parts", "looks", "cycle", "overlays", "overlayCycle"]) if (effect[key] !== undefined) out[key] = effect[key];
  if (effect.sprites) {
    out.sprites = {};
    for (const [key, value] of Object.entries(effect.sprites)) out.sprites[key] = value.startsWith("data:") ? value : await dataUrl(await (await fetch(new URL(value, base))).blob());
  }
  return JSON.stringify(out, null, 2);
}
