import fs from "node:fs";
import path from "node:path";
import { readLatest, root, sha256, sourceOfProgram, writeLatest } from "./programs.mjs";

const [id, from] = process.argv.slice(2);
if (!id || !from) {
  console.error("Usage: node scripts/release.mjs <program> <folder of the built programs>");
  process.exit(2);
}

const folder = path.join(root, id, "tools");
const version = /^version\s*=\s*"([^"]+)"/m.exec(fs.readFileSync(path.join(folder, "Cargo.toml"), "utf8"))[1];
const source = sourceOfProgram(folder);
const built = fs.readdirSync(from).filter((name) => name.startsWith(`${id}-`));
if (!built.length) throw new Error(`there is no program of ${id} in ${from}`);

fs.mkdirSync(path.join(folder, "bin"), { recursive: true });
for (const name of built) {
  const key = name.slice(id.length + 1).replace(/\.exe$/, "");
  const target = path.join(folder, "bin", name);
  fs.copyFileSync(path.join(from, name), target);
  writeLatest(folder, version, readLatest(folder), key, name, sha256(fs.readFileSync(target)), source);
  console.log(`  ${name}`);
}
console.log(fs.readFileSync(path.join(folder, "latest.txt"), "utf8"));
