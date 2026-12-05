import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const target = path.join(root, "extmu/tools/vendor");
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(path.join(target, to)), { recursive: true });
  fs.copyFileSync(path.join(root, from), path.join(target, to));
};

fs.rmSync(target, { recursive: true, force: true });
copy("assets/css/shared.css", "css/shared.css");
copy("assets/icons/icons.js", "js/icons.js");
copy("assets/images/noise.png", "images/noise.png");
for (const font of fs.readdirSync(path.join(root, "assets/fonts"))) copy(`assets/fonts/${font}`, `fonts/${font}`);
console.log(`extmu/vendor: ${fs.readdirSync(target, { recursive: true }).length} entries`);
