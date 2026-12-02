import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../camu/presets", import.meta.url));
const folder = path.join(root, "pixel-pets");
const OUTLINE = "#2b1a1a";
const C = {
  brown: "#b87333", dark: "#5a3418", cream: "#f7e6c8", pink: "#f7a8c4", rose: "#e8648f", white: "#ffffff", gray: "#b8b3c7", yellow: "#ffd23f",
  red: "#e63946", blue: "#8ec5f5", sky: "#bfe3ff", black: "#1a1a1b", lilac: "#c9b3f0", orange: "#f4a259", tan: "#e8b88a", sand: "#f4d2b0", green: "#5fbf6a",
};

function raster(width, height, shapes, outline) {
  const columns = width + 2;
  const rows = height + 2;
  const grid = Array.from({ length: rows }, () => Array(columns).fill(null));
  const paint = (test, color) => {
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) if (test(x - 1 + 0.5, y - 1 + 0.5)) grid[y][x] = color;
  };
  for (const [kind, ...args] of shapes) {
    if (kind === "e") {
      const [cx, cy, rx, ry, color] = args;
      paint((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, color);
    } else if (kind === "r") {
      const [x0, y0, w, h, color] = args;
      paint((x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h, color);
    } else if (kind === "t") {
      const [x1, y1, x2, y2, x3, y3, color] = args;
      const area = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
      paint((x, y) => {
        const first = area(x, y, x1, y1, x2, y2);
        const second = area(x, y, x2, y2, x3, y3);
        const third = area(x, y, x3, y3, x1, y1);
        return !((first < 0 || second < 0 || third < 0) && (first > 0 || second > 0 || third > 0));
      }, color);
    } else {
      const [px, py, color] = args;
      paint((x, y) => Math.floor(x) === px && Math.floor(y) === py, color);
    }
  }
  if (outline !== false) {
    const edge = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      if (grid[y][x]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy]?.[x + dx])) edge.push([x, y]);
    }
    for (const [x, y] of edge) grid[y][x] = OUTLINE;
  }
  return { grid, columns, rows };
}

function svg({ grid, columns, rows }) {
  const rects = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < columns) {
      const color = row[x];
      if (!color) { x++; continue; }
      let end = x;
      while (end + 1 < columns && row[end + 1] === color) end++;
      rects.push(`<rect x="${x}" y="${y}" width="${end - x + 1}" height="1" fill="${color}"/>`);
      x = end + 1;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${columns} ${rows}" width="${columns}" height="${rows}" shape-rendering="crispEdges">${rects.join("")}</svg>\n`;
}

const roundEar = (outer, inner) => [16, 16, [["e", 8, 8, 7, 7, outer], ["e", 8, 9, 4.2, 4.2, inner]]];
const heart = (cx, cy, size, color) => [["e", cx - size, cy, size, size, color], ["e", cx + size, cy, size, size, color], ["t", cx - size * 2 + 0.2, cy + size * 0.6, cx + size * 2 - 0.2, cy + size * 0.6, cx, cy + size * 2.6, color]];

const sprites = {
  "bear-head": [28, 16, [["e", 5, 4, 4, 3.5, C.brown], ["e", 23, 4, 4, 3.5, C.brown], ["e", 5, 4.5, 2, 1.8, C.cream], ["e", 23, 4.5, 2, 1.8, C.cream], ["e", 14, 9, 13, 7, C.brown], ["e", 14, 12, 4.5, 3, C.cream], ["r", 8, 8, 2, 2, C.dark], ["r", 18, 8, 2, 2, C.dark], ["r", 13, 10, 2, 1, C.dark], ["p", 13, 12, C.dark], ["p", 14, 12, C.dark], ["e", 8, 15, 3, 1.5, C.brown], ["e", 20, 15, 3, 1.5, C.brown]]],
  heart: [9, 8, [...heart(4.5, 2.6, 2.2, C.rose), ["p", 2, 1, C.white]]],
  toast: [14, 14, [["r", 2, 4, 10, 9, C.cream], ["e", 7, 4, 5, 2.5, C.cream], ["r", 3, 8, 8, 1, C.sand], ["e", 8, 3, 2.5, 2.5, C.red], ["p", 7, 1, C.green], ["p", 8, 1, C.green], ["p", 7, 3, C.white], ["p", 9, 4, C.white]]],
  "dog-ear": [16, 24, [["e", 8, 12, 7, 11, C.tan], ["e", 8, 13, 4, 8, C.sand]]],
  "dog-nose": [16, 11, [["e", 8, 6, 7.5, 4.5, C.white], ["e", 8, 3.5, 3.5, 2, C.dark], ["r", 8, 5, 1, 3, C.dark], ["p", 6, 7, C.dark], ["p", 10, 7, C.dark]]],
  bone: [16, 9, [["r", 3, 2.5, 10, 4, C.white], ["e", 2.5, 2.5, 2, 2, C.white], ["e", 2.5, 6.5, 2, 2, C.white], ["e", 13.5, 2.5, 2, 2, C.white], ["e", 13.5, 6.5, 2, 2, C.white], ["r", 3, 5, 10, 1, "#e3e0ee"]]],
  "spark-heart": [12, 11, [...heart(5, 3.4, 2.4, C.red), ["p", 3, 2, C.white], ["p", 10, 1, C.yellow], ["p", 10, 0, C.yellow], ["p", 10, 2, C.yellow], ["p", 9, 1, C.yellow], ["p", 11, 1, C.yellow]]],
  "bunny-ear": [16, 26, [["e", 8, 13, 7, 12, C.white], ["e", 8, 14, 3.8, 9, C.lilac]]],
  mustache: [26, 10, [["e", 7, 6, 6.5, 3.5, C.black], ["e", 19, 6, 6.5, 3.5, C.black], ["r", 10, 3, 6, 5, C.black], ["e", 2, 4, 2, 2, C.black], ["e", 24, 4, 2, 2, C.black], ["r", 4, 5, 3, 1, "#4a4a50"], ["r", 16, 5, 3, 1, "#4a4a50"]], false],
  "round-ear-gray": roundEar(C.gray, C.pink),
  "round-ear-brown": roundEar(C.brown, C.yellow),
  "round-ear-cookie": roundEar("#a8693b", C.cream),
  flower: [10, 10, [["e", 5, 2.5, 2, 2.2, C.blue], ["e", 5, 7.5, 2, 2.2, C.blue], ["e", 2.5, 5, 2.2, 2, C.blue], ["e", 7.5, 5, 2.2, 2, C.blue], ["e", 5, 5, 1.6, 1.6, C.yellow]]],
  hamster: [14, 12, [["e", 3, 3, 2.2, 2.2, C.pink], ["e", 11, 3, 2.2, 2.2, C.pink], ["e", 7, 7, 6.5, 5, C.white], ["p", 4, 7, C.dark], ["p", 10, 7, C.dark], ["p", 2, 9, C.pink], ["p", 12, 9, C.pink], ["p", 7, 8, C.rose]]],
  "nurse-cap": [36, 14, [["e", 6, 8, 5.5, 5, C.sky], ["e", 30, 8, 5.5, 5, C.sky], ["e", 18, 4, 7, 2.5, C.white], ["r", 11, 3, 14, 9, C.white], ["r", 17, 5, 2, 6, C.red], ["r", 15, 7, 6, 2, C.red], ["r", 3, 6, 6, 1, "#7bb6e8"], ["r", 27, 6, 6, 1, "#7bb6e8"]]],
  bow: [18, 14, [["e", 4.5, 7, 4.5, 5, C.pink], ["e", 13.5, 7, 4.5, 5, C.pink], ["e", 9, 7, 2.5, 2.5, C.rose], ["p", 3, 5, C.white], ["p", 14, 5, C.white]]],
  "cat-ear": [16, 16, [["t", 2, 15, 8, 1, 14, 15, C.white], ["t", 5, 14, 8, 6, 11, 14, C.pink]]],
  "cat-ear-black": [16, 16, [["t", 2, 15, 8, 1, 14, 15, C.black], ["t", 5, 14, 8, 6, 11, 14, C.pink]]],
  "cat-face": [14, 13, [["t", 1, 6, 2, 0, 6, 4, C.pink], ["t", 13, 6, 12, 0, 8, 4, C.pink], ["e", 7, 8, 6.5, 5, C.pink], ["p", 4, 8, C.dark], ["p", 10, 8, C.dark], ["p", 7, 9, C.rose]]],
  note: [22, 16, [["r", 1, 1, 20, 14, C.pink], ["r", 1, 1, 20, 3, "#ffd1e3"], ["r", 3, 6, 10, 1, C.rose], ["r", 3, 8, 8, 1, C.rose], ["r", 13, 10, 6, 3, C.white]]],
  "cat-nose": [7, 5, [["e", 3.5, 2.5, 3, 2, C.black], ["p", 3, 1, "#888888"]]],
  "bucket-hat": [38, 22, [["e", 7, 5, 4, 4.5, C.cream], ["e", 7, 5.5, 2, 2.5, C.pink], ["e", 31, 5, 4, 4.5, C.cream], ["e", 31, 5.5, 2, 2.5, C.pink], ["e", 19, 12, 13, 8, C.sky], ["e", 19, 18, 18, 3.5, "#7bb6e8"], ["e", 19, 11, 4, 3, C.white], ["e", 19, 11, 2, 1.5, C.sky]]],
  "pig-ear": [16, 14, [["e", 8, 8, 7, 6, C.pink], ["e", 8, 9, 4, 3.5, C.rose]]],
  "chef-hat": [18, 18, [["e", 5, 5, 4, 4, "#ffd5e5"], ["e", 9, 4, 4.5, 4.5, "#ffd5e5"], ["e", 13, 5, 4, 4, "#ffd5e5"], ["r", 4, 8, 10, 9, C.white], ["p", 7, 12, C.dark], ["p", 11, 12, C.dark], ["p", 9, 14, C.rose], ["p", 6, 13, C.pink], ["p", 12, 13, C.pink]]],
  "pig-nose": [14, 10, [["e", 7, 5, 6.5, 4.5, C.pink], ["r", 4, 4, 2, 3, C.rose], ["r", 8, 4, 2, 3, C.rose]]],
  spatula: [12, 22, [["r", 5, 10, 2, 11, C.rose], ["r", 1, 1, 10, 9, C.pink], ["r", 3, 2, 1, 6, C.rose], ["r", 5, 2, 1, 6, C.rose], ["r", 7, 2, 1, 6, C.rose], ["r", 9, 2, 1, 6, C.rose]]],
  glasses: [40, 14, [["e", 10, 7, 9, 6, C.dark], ["e", 10, 7, 7, 4.2, null], ["e", 30, 7, 9, 6, C.dark], ["e", 30, 7, 7, 4.2, null], ["r", 17, 5, 6, 2, C.dark], ["r", 0, 5, 2, 2, C.dark], ["r", 38, 5, 2, 2, C.dark]], false],
  "mini-bear": [11, 10, [["e", 2, 2, 2, 2, C.brown], ["e", 9, 2, 2, 2, C.brown], ["e", 5.5, 5.5, 4.5, 4, C.brown], ["p", 3, 5, C.dark], ["p", 8, 5, C.dark], ["e", 5.5, 7, 2, 1.5, C.cream]]],
  "red-cap": [38, 16, [["t", 5, 6, 8, 1, 11, 6, C.black], ["t", 27, 6, 30, 1, 33, 6, C.black], ["e", 19, 9, 14, 7, C.red], ["e", 19, 13, 18, 3, "#c1121f"], ["r", 13, 6, 12, 2, C.yellow]]],
  waffle: [14, 14, [["r", 1, 1, 12, 12, C.orange], ["r", 5, 1, 1, 12, "#c97b2e"], ["r", 9, 1, 1, 12, "#c97b2e"], ["r", 1, 5, 12, 1, "#c97b2e"], ["r", 1, 9, 12, 1, "#c97b2e"]]],
  drumstick: [14, 16, [["e", 6, 5.5, 5.5, 5, "#d9822b"], ["r", 6, 9, 2, 5, C.white], ["e", 5, 14, 1.5, 1.5, C.white], ["e", 9, 14, 1.5, 1.5, C.white], ["p", 4, 3, "#f4b266"]]],
  "gray-bunny": [26, 28, [["e", 8, 6, 3, 6, C.gray], ["e", 18, 6, 3, 6, C.gray], ["e", 8, 7, 1.5, 4, C.pink], ["e", 18, 7, 1.5, 4, C.pink], ["e", 13, 18, 11, 9, C.gray], ["e", 13, 21, 5, 4, C.white], ["r", 8, 16, 2, 3, C.dark], ["r", 17, 16, 2, 3, C.dark], ["p", 12, 20, C.rose], ["p", 13, 20, C.rose]]],
  bubble: [22, 14, [["r", 1, 1, 20, 9, C.white], ["t", 5, 10, 10, 10, 6, 13, C.white], ["p", 6, 5, C.dark], ["p", 10, 5, C.dark], ["p", 14, 5, C.dark]]],
  bin: [14, 16, [["r", 5, 0, 4, 2, "#9fb2cc"], ["r", 1, 2, 12, 2, "#9fb2cc"], ["r", 2, 4, 10, 11, "#c6d4e6"], ["p", 7, 8, C.white], ["p", 6, 9, C.white], ["p", 8, 9, C.white], ["p", 5, 10, C.white], ["p", 9, 10, C.white], ["r", 5, 11, 5, 1, C.white]]],
  "bunny-heart": [16, 13, [...heart(8, 4.6, 4.3, C.pink), ["r", 6, 3, 1, 3, C.white], ["r", 9, 3, 1, 3, C.white], ["e", 8, 7, 2, 1.5, C.white]]],
};

fs.rmSync(folder, { recursive: true, force: true });
fs.mkdirSync(folder, { recursive: true });
for (const [name, [width, height, shapes, outline]] of Object.entries(sprites)) fs.writeFileSync(path.join(folder, `${name}.svg`), svg(raster(width, height, shapes, outline)));

const image = (sprite, at, dx, dy, size, extra = {}) => ({ shape: "image", sprite, at, dx, dy, size, ...extra });
const pair = (sprite, dy, size, tilt, dx = 0.05, at = [103, 332]) => [
  image(sprite, [at[0]], -dx, dy, size, { tilt: -tilt }),
  image(sprite, [at[1]], dx, dy, size, { tilt, flip: true }),
];
const whisker = (at, dx, dy) => ({ shape: "line", at: [at], dx, dy, color: "#1a1a1b", width: 0.012 });
const tache = image("mustache", [0], 0, -0.04, 0.55);

const looks = [
  { parts: [image("bear-head", [10], 0, -0.62, 0.9), image("heart", [103], -0.2, 0, 0.14), image("heart", [332], 0.2, 0, 0.14), image("toast", [152], 0.12, -0.1, 0.26)] },
  { parts: [...pair("dog-ear", 0.02, 0.3, 0.05, 0.08), image("dog-nose", [1], 0, 0.02, 0.3), image("bone", [152], 0.45, 0.1, 0.25, { tilt: -0.5 }), image("spark-heart", [10], 0, -0.14, 0.12)] },
  { parts: [...pair("bunny-ear", -0.4, 0.28, 0.15), tache] },
  { parts: [...pair("round-ear-gray", -0.22, 0.28, 0.2), image("flower", [332], 0.1, 0.0, 0.1), image("hamster", [234], -0.05, 0.4, 0.22)] },
  { parts: [image("nurse-cap", [10], 0, -0.5, 1.15), tache] },
  { parts: [image("cat-ear", [103], -0.1, -0.14, 0.28, { tilt: -0.3 }), image("bow", [332], 0.05, -0.16, 0.3, { tilt: 0.2 }), tache, image("note", [454], -0.08, 0.35, 0.3)] },
  { parts: [...pair("cat-ear-black", -0.28, 0.3, 0.35, 0.12), image("cat-nose", [1], 0, 0, 0.08), whisker(205, -0.28, -0.05), whisker(205, -0.28, 0.05), whisker(425, 0.28, -0.05), whisker(425, 0.28, 0.05)] },
  { parts: [image("bucket-hat", [10], 0, -0.46, 1.2), tache] },
  { parts: [...pair("pig-ear", -0.2, 0.26, 0.4, 0.1), image("chef-hat", [10], 0, -0.46, 0.38), image("pig-nose", [1], 0, 0.02, 0.26), image("spatula", [152], 0.55, 0.25, 0.2, { tilt: 0.4 })] },
  { parts: [...pair("round-ear-brown", -0.28, 0.3, 0.1), image("glasses", [468, 473], 0, 0.0, 1.0), image("mini-bear", [454], 0, -0.16, 0.14)] },
  { parts: [image("red-cap", [10], 0, -0.4, 1.2), tache] },
  { parts: [...pair("round-ear-cookie", -0.3, 0.3, 0.1), image("waffle", [103], -0.05, -0.28, 0.22), image("drumstick", [152], 0.4, -0.08, 0.2)] },
  { parts: [image("gray-bunny", [10], 0, -0.48, 0.45), image("bubble", [234], -0.05, 0.3, 0.3)] },
  { parts: [...pair("round-ear-brown", -0.3, 0.3, 0.1), image("bin", [234], -0.1, 0.45, 0.2)] },
];

const lines = (angle, pitch, thickness, color, alpha) => ({ kind: "lines", angle, pitch, thickness, color, alpha });
const preset = {
  format: "camu-preset",
  version: 1,
  name: "Pixel pets",
  type: "face",
  filter: "contrast(0.88) saturate(0.88) brightness(1.07) sepia(0.14)",
  tint: { color: "#ffc2d1", mode: "soft-light", alpha: 0.28 },
  echo: 0.3,
  crisp: true,
  overlays: [
    [lines(0, 0.022, 0.003, "#ef6b7b", 0.55)],
    [lines(90, 0.022, 0.003, "#ef6b7b", 0.55)],
    [lines(65, 0.032, 0.011, "#e88e9c", 0.28)],
    [{ kind: "dots", pitch: 0.03, radius: 0.0035, color: "#3b2a2a", alpha: 0.6 }],
  ],
  overlayCycle: { ms: 120 },
  sprites: Object.fromEntries(Object.keys(sprites).map((name) => [name, `presets/pixel-pets/${name}.svg`])),
  fixed: [{ sprite: "bunny-heart", x: 0.06, y: 0.5, size: 0.09 }],
  looks,
  cycle: { ms: 250, random: true },
};
fs.writeFileSync(path.join(root, "pixel-pets.json"), `${JSON.stringify(preset, null, 2)}\n`);
console.log(`${Object.keys(sprites).length} sprites, ${looks.length} looks`);
