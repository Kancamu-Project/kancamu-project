import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
const slash = (value) => value.split(path.sep).join("/");

export const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");

export const system = () => `${{ win32: "windows", darwin: "macos" }[process.platform] ?? "linux"}-${process.arch === "arm64" ? "arm64" : "x64"}`;

export const sourcesOf = (folder, folders, names) => {
  const files = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  for (const name of folders) if (fs.existsSync(path.join(folder, name))) walk(path.join(folder, name));
  for (const name of names) files.push(path.join(folder, name));
  const hash = crypto.createHash("sha256");
  for (const item of files.map(slash).sort()) hash.update(item.slice(slash(folder).length)).update(fs.readFileSync(item));
  return hash.digest("hex");
};

export const readLatest = (folder) => {
  const file = path.join(folder, "latest.txt");
  const table = { version: "", systems: new Map(), sources: new Map() };
  if (!fs.existsSync(file)) return table;
  for (const line of fs.readFileSync(file, "utf8").split("\n").filter(Boolean)) {
    const [first, second, third] = line.split(" ");
    if (first === "version") table.version = second;
    else if (first === "source") table.sources.set(second, third);
    else table.systems.set(first, line);
  }
  return table;
};

export const writeLatest = (folder, version, latest, key, name, digest, source) => {
  const systems = new Map(latest.version === version ? latest.systems : []);
  const sources = new Map(latest.version === version ? latest.sources : []);
  if (latest.version && latest.version !== version) console.log(`  version ${latest.version} became ${version}: the programs of the other systems are not kept`);
  systems.set(key, `${key} ${digest} https://kancamu.site/${path.relative(root, folder).split(path.sep).join("/")}/bin/${name}`);
  sources.set(key, source);
  const lines = [`version ${version}`, ...[...systems.keys()].sort().map((item) => systems.get(item)), ...[...sources.keys()].sort().map((item) => `source ${item} ${sources.get(item)}`)];
  fs.writeFileSync(path.join(folder, "latest.txt"), `${lines.join("\n")}\n`);
  const attributes = path.join(folder, ".gitattributes");
  if (!fs.existsSync(attributes)) fs.writeFileSync(attributes, "latest.txt text eol=lf\nbin/* binary\n");
};

export const sourceOfProgram = (folder) => sourcesOf(folder, ["src"], ["Cargo.toml", "Cargo.lock"]);

export const outdated = (folder, source) => [...readLatest(folder).sources].filter(([, value]) => value !== source).map(([key]) => key);
