import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const list = (name) => (args.find((item) => item.startsWith(`--${name}=`)) ?? "").slice(name.length + 3).split(",").filter(Boolean);
const only = list("only");
const skip = list("skip");
const everything = flag("all");
const force = flag("force");

const at = (...parts) => path.join(root, ...parts);
const slash = (value) => value.replace(/\\/g, "/");
const git = (...gitArgs) => execFileSync("git", gitArgs, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const run = (command, commandArgs, options = {}) => {
  const result = spawnSync(command, commandArgs, { cwd: root, stdio: "inherit", shell: false, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${commandArgs.join(" ")} stopped with ${result.status}`);
};
const node = (...nodeArgs) => run(process.execPath, nodeArgs);
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");

const changed = () => git("status", "--porcelain=v1", "-uall").split("\n").filter(Boolean).map((line) => slash(line.slice(3).split(" -> ").pop().replace(/^"|"$/g, "")));
const candidates = () => [...new Set([...git("ls-files", "--cached", "--others", "--exclude-standard").split("\n").filter(Boolean)])].map(slash);
const skipped = /^(artcraft|muos)\/|(^|\/)(node_modules|target|bin|gen)\//;

const steps = [];
const step = (name, title, body) => steps.push({ name, title, body });

step("check", "the scripts have no syntax error, and every data.js reads", async () => {
  const files = candidates().filter((file) => /\.(m?js)$/.test(file) && !skipped.test(file) && fs.existsSync(at(file)));
  let bad = 0;
  for (const file of files) {
    const result = spawnSync(process.execPath, ["--check", at(file)], { encoding: "utf8" });
    if (result.status !== 0) {
      bad++;
      console.error(`  ${file}\n${result.stderr.split("\n").slice(0, 6).join("\n")}`);
    }
  }
  for (const file of files.filter((item) => /(^|\/)data\.js$/.test(item))) {
    try {
      const module = await import(`${pathToFileURL(at(file)).href}?check=${Date.now()}`);
      const shared = !module.default && Object.keys(module).length > 0;
      if (!shared && (!module.default || typeof module.default !== "object")) throw new Error("it has no default export that is an object");
    } catch (error) {
      bad++;
      console.error(`  ${file}: ${error.message}`);
    }
  }
  if (bad) throw new Error(`${bad} file(s) are not right`);
  console.log(`  ${files.length} files read`);
});

step("secrets", "no secret is about to be committed", async () => {
  const name = /(^|\/)(\.dev\.vars|\.env(\..*)?|[^/]*\.(pem|key|pfx|p12|keystore|jks|secret))$/;
  const content = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /(GITHUB_CLIENT_SECRET|SESSION_SECRET)\s*[=:]\s*["']?[A-Za-z0-9+\/_-]{16,}/, /gh[pousr]_[A-Za-z0-9]{30,}/];
  const found = [];
  for (const file of candidates()) {
    if (name.test(file)) found.push(`${file} (a file that is kept secret)`);
    else if (!skipped.test(file) && fs.existsSync(at(file)) && fs.statSync(at(file)).size < 2 * 1024 * 1024 && !/\.(png|webp|ico|woff2|exe|zip|jpg|jpeg|gif)$/.test(file)) {
      const text = fs.readFileSync(at(file), "utf8");
      for (const pattern of content) if (pattern.test(text)) found.push(`${file} (${pattern.source.slice(0, 30)}…)`);
    }
  }
  if (found.length) throw new Error(`these must not be committed:\n  ${found.join("\n  ")}`);
  console.log(`  ${candidates().length} files looked at`);
});

const chrome = () => {
  const place = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
  return fs.existsSync(place);
};

step("seo", "sitemap, robots, and what the search engines read", async () => {
  node(at("assets/tools/seo.mjs"));
});

const status = (file) => (git("status", "--porcelain", "--", file).trim() ? "changed" : "the same as in the last commit");
const committed = (file) => {
  try { return execFileSync("git", ["show", `HEAD:${file}`], { cwd: root, maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; }
};
const versionOf = (html) => Number(/preview\.png\?v=(\d+)/.exec(html ?? "")?.[1] ?? 0);
function raise(page, card) {
  const before = committed(card);
  if (!before || sha256(before) === sha256(fs.readFileSync(at(card)))) return;
  const html = fs.readFileSync(at(page), "utf8");
  if (versionOf(html) > versionOf(committed(page)?.toString("utf8"))) return;
  const next = html.replace(/(preview\.png\?v=)(\d+)/,(_, head, number) => `${head}${Number(number) + 1}`);
  if (next === html) return;
  fs.writeFileSync(at(page), next);
  console.log(`  ${page}: the card is not the one of the last commit, so the number after ?v= is raised`);
}

step("sprites", "the sprite of the icons and the sprite of the splash screen", async () => {
  if (!chrome()) return console.log("  Chrome is not found (set CHROME): skipped");
  const data = (await import(`${pathToFileURL(at("data.js")).href}?sprites=${Date.now()}`)).default;
  const present = fs.readdirSync(at("assets/images"));
  const originals = data.splash.images.every((image) => present.some((entry) => entry.startsWith(`${image.name}_raw.`)));
  if (originals) node(at("assets/tools/sprites.mjs"));
  else {
    console.log("  the originals of the splash images (assets/images/*_raw.*) are not here: only the icons are made");
    node(at("assets/tools/sprites.mjs"), "icons");
  }
  console.log(`  assets/images/icons.webp: ${status("assets/images/icons.webp")}`);
  if (originals) console.log(`  assets/images/splash.webp: ${status("assets/images/splash.webp")}`);
});

step("previews", "the preview cards: the apps that changed, the website, and the repository", async () => {
  if (!chrome()) return console.log("  Chrome is not found (set CHROME): skipped");
  const data = (await import(`${pathToFileURL(at("data.js")).href}?prepare=${Date.now()}`)).default;
  const touched = changed();
  const apps = data.projects.filter((project) => project.publisher === "{brand}" && !project.page && project.url);
  let made = 0;
  for (const project of apps) {
    const folder = project.url.replace(/^\.\/?|\/$/g, "");
    const inside = (item) => (folder ? item.startsWith(`${folder}/`) : !item.includes("/"));
    const own = touched.some((item) => inside(item) && !item.endsWith("preview.png"));
    if (!everything && !own && fs.existsSync(at(folder, "preview.png"))) continue;
    node(at("assets/tools/og-cards.mjs"), project.id);
    made++;
    const join = (name) => [folder, name].filter(Boolean).join("/");
    if (fs.existsSync(at(join("index.html")))) raise(join("index.html"), join("preview.png"));
  }
  node(at("assets/tools/repo-card.mjs"));
  console.log(`  ${made} card(s) of apps made again`);
  console.log(`  preview.png (the website): ${status("preview.png")}`);
  console.log(`  .github/social-preview.png (the repository): ${status(".github/social-preview.png")}`);
});

const desktop = at("assets/tools/desktop");
const system = () => `${{ win32: "windows", darwin: "macos" }[process.platform] ?? "linux"}-${process.arch === "arm64" ? "arm64" : "x64"}`;
const sourcesOf = (folder, folders, names) => {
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
const readLatest = (folder) => {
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
const writeLatest = (folder, version, latest, key, name, digest, source) => {
  const systems = new Map(latest.version === version ? latest.systems : []);
  const sources = new Map(latest.version === version ? latest.sources : []);
  if (latest.version && latest.version !== version) console.log(`  version ${latest.version} became ${version}: the programs of the other systems are not kept`);
  systems.set(key, `${key} ${digest} https://kancamu.site/assets/tools/${path.basename(folder)}/bin/${name}`);
  sources.set(key, source);
  const lines = [`version ${version}`, ...[...systems.keys()].sort().map((item) => systems.get(item)), ...[...sources.keys()].sort().map((item) => `source ${item} ${sources.get(item)}`)];
  fs.writeFileSync(path.join(folder, "latest.txt"), `${lines.join("\n")}\n`);
  const attributes = path.join(folder, ".gitattributes");
  if (!fs.existsSync(attributes)) fs.writeFileSync(attributes, "latest.txt text eol=lf\nbin/* binary\n");
};
const cargoToolchain = () => {
  const toolchains = spawnSync("rustup", ["toolchain", "list"], { encoding: "utf8" }).stdout ?? "";
  return process.platform === "win32" && toolchains.includes("stable-x86_64-pc-windows-msvc") ? ["+stable-x86_64-pc-windows-msvc"] : [];
};

step("desktop", "the desktop app: the program, its checksum, and latest.txt", async () => {
  const crate = /^version\s*=\s*"([^"]+)"/m.exec(fs.readFileSync(path.join(desktop, "Cargo.toml"), "utf8"))[1];
  const config = /"version"\s*:\s*"([^"]+)"/.exec(fs.readFileSync(path.join(desktop, "tauri.conf.json"), "utf8"))[1];
  if (crate !== config) throw new Error(`Cargo.toml says ${crate} but tauri.conf.json says ${config}`);
  const key = system();
  const extension = process.platform === "win32" ? ".exe" : "";
  const installer = process.platform === "win32";
  const name = installer ? `Kancamu-${key}-setup.exe` : `desktop-${key}${extension}`;
  const target = path.join(desktop, "bin", name);
  const latest = readLatest(desktop);
  const source = sourcesOf(desktop, ["src", "capabilities", "permissions", "icons"], ["Cargo.toml", "Cargo.lock", "build.rs", "tauri.conf.json"]);
  if (!force && latest.version === crate && latest.sources.get(key) === source && fs.existsSync(target)) return console.log(`  nothing changed in the app since version ${crate}: the program is kept`);

  const cargo = cargoToolchain();
  run("cargo", [...cargo, "test", "--locked"], { cwd: desktop });
  if (installer) run("cargo", [...cargo, "tauri", "build", "--bundles", "nsis"], { cwd: desktop });
  else run("cargo", [...cargo, "build", "--release", "--locked"], { cwd: desktop });
  const built = installer ? path.join(desktop, "target", "release", "bundle", "nsis", `Kancamu_${crate}_x64-setup.exe`) : path.join(desktop, "target", "release", `desktop${extension}`);
  if (!fs.existsSync(built)) throw new Error(`the program is not at ${built}`);
  fs.mkdirSync(path.join(desktop, "bin"), { recursive: true });
  fs.copyFileSync(built, target);
  const digest = sha256(fs.readFileSync(target));

  writeLatest(desktop, crate, latest, key, name, digest, source);
  console.log(`  ${name}: ${(fs.statSync(target).size / 1048576).toFixed(1)} MB, SHA-256 ${digest.slice(0, 16)}…`);
});

const mu = at("assets/tools/mu");
step("mu", "the command line mu: the program, its checksum, and latest.txt", async () => {
  const crate = /^version\s*=\s*"([^"]+)"/m.exec(fs.readFileSync(path.join(mu, "Cargo.toml"), "utf8"))[1];
  const key = system();
  const extension = process.platform === "win32" ? ".exe" : "";
  const name = `mu-${key}${extension}`;
  const target = path.join(mu, "bin", name);
  const latest = readLatest(mu);
  const source = sourcesOf(mu, ["src"], ["Cargo.toml", "Cargo.lock"]);
  if (!force && latest.version === crate && latest.sources.get(key) === source && fs.existsSync(target)) return console.log(`  nothing changed in mu since version ${crate}: the program is kept`);

  const cargo = cargoToolchain();
  run("cargo", [...cargo, "test", "--locked"], { cwd: mu });
  run("cargo", [...cargo, "build", "--release", "--locked"], { cwd: mu });
  const built = path.join(mu, "target", "release", `mu${extension}`);
  if (!fs.existsSync(built)) throw new Error(`the program is not at ${built}`);
  fs.mkdirSync(path.join(mu, "bin"), { recursive: true });
  fs.copyFileSync(built, target);
  const digest = sha256(fs.readFileSync(target));
  writeLatest(mu, crate, latest, key, name, digest, source);
  console.log(`  ${name}: ${(fs.statSync(target).size / 1048576).toFixed(1)} MB, SHA-256 ${digest.slice(0, 16)}…`);
});

const steamu = at("assets/tools/steamu-api");
step("steamu", "the program of Steamu (steamu-api): the program, its checksum, and latest.txt", async () => {
  const crate = /^version\s*=\s*"([^"]+)"/m.exec(fs.readFileSync(path.join(steamu, "Cargo.toml"), "utf8"))[1];
  const key = system();
  const extension = process.platform === "win32" ? ".exe" : "";
  const name = `steamu-api-${key}${extension}`;
  const target = path.join(steamu, "bin", name);
  const latest = readLatest(steamu);
  const source = sourcesOf(steamu, ["src"], ["Cargo.toml", "Cargo.lock"]);
  if (!force && latest.version === crate && latest.sources.get(key) === source && fs.existsSync(target)) return console.log(`  nothing changed in steamu-api since version ${crate}: the program is kept`);

  const cargo = cargoToolchain();
  run("cargo", [...cargo, "test", "--locked"], { cwd: steamu });
  run("cargo", [...cargo, "build", "--release", "--locked"], { cwd: steamu });
  const built = path.join(steamu, "target", "release", `steamu-api${extension}`);
  if (!fs.existsSync(built)) throw new Error(`the program is not at ${built}`);
  fs.mkdirSync(path.join(steamu, "bin"), { recursive: true });
  fs.copyFileSync(built, target);
  const digest = sha256(fs.readFileSync(target));
  writeLatest(steamu, crate, latest, key, name, digest, source);
  console.log(`  ${name}: ${(fs.statSync(target).size / 1048576).toFixed(1)} MB, SHA-256 ${digest.slice(0, 16)}…`);
});

step("extmu", "the browser extension Extmu: its copy of the shared files, its manifest, and its texts", async () => {
  node(at("assets/tools/extmu-sync.mjs"));
  const folder = at("assets/tools/extmu");
  const read = (...parts) => fs.readFileSync(path.join(folder, ...parts), "utf8");
  const manifest = JSON.parse(read("manifest.json"));
  const named = [manifest.background.service_worker, manifest.side_panel.default_path, ...Object.values(manifest.icons), ...Object.values(manifest.action.default_icon)];
  const missing = named.filter((file) => !fs.existsSync(path.join(folder, file)));
  if (missing.length) throw new Error(`the manifest of Extmu names files that are not there: ${missing.join(", ")}`);
  for (const file of fs.readdirSync(folder).filter((name) => name.endsWith(".js"))) {
    const checked = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: read(file), encoding: "utf8" });
    if (checked.status !== 0) throw new Error(`${file} of Extmu has a syntax error: ${checked.stderr.split("\n").slice(0, 3).join(" ")}`);
  }
  const locales = fs.readdirSync(path.join(folder, "_locales"));
  const keys = Object.fromEntries(locales.map((locale) => [locale, Object.keys(JSON.parse(read("_locales", locale, "messages.json")))]));
  for (const locale of locales) {
    const lacking = keys.en.filter((key) => !keys[locale].includes(key));
    const extra = keys[locale].filter((key) => !keys.en.includes(key));
    if (lacking.length || extra.length) throw new Error(`the texts of Extmu in ${locale} differ from English: ${[...lacking, ...extra].join(", ")}`);
  }
  const asked = new Set([...(JSON.stringify(manifest).match(/__MSG_(\w+)__/g) ?? []).map((item) => item.slice(6, -2))]);
  for (const file of fs.readdirSync(folder).filter((name) => /\.(js|html)$/.test(name))) {
    const code = read(file);
    for (const match of code.matchAll(/\btext\("([\w.]+)"/g)) asked.add(match[1].replace(/\W/g, "_"));
    for (const match of code.matchAll(/data-i18n(?:-title|-label|-placeholder)?="([\w.]+)"/g)) asked.add(match[1].replace(/\W/g, "_"));
  }
  for (const match of read("views.js").matchAll(/\bt\("([\w.]+)"/g)) asked.add(match[1].replace(/\W/g, "_"));
  const absent = [...asked].filter((key) => !keys.en.includes(key));
  if (absent.length) throw new Error(`Extmu asks for texts that do not exist: ${absent.join(", ")}`);
  console.log(`  ${keys.en.length} texts in ${locales.length} languages, ${named.length} files named by the manifest`);
});

step("report", "what is ready to commit", async () => {
  const lines = git("status", "--short", "-uall").split("\n").filter(Boolean);
  const large = changed().filter((file) => fs.existsSync(at(file)) && fs.statSync(at(file)).size > 20 * 1048576);
  console.log(lines.length ? lines.map((line) => `  ${line}`).join("\n") : "  nothing changed");
  if (large.length) console.log(`\n  bigger than 20 MB: ${large.join(", ")}`);
  console.log("\n  Everything is made. To save and publish it:\n    git add -A\n    git commit\n    git push");
});

const chosen = steps.filter((item) => (!only.length || only.includes(item.name)) && !skip.includes(item.name));
if (flag("help") || flag("list")) {
  console.log("node assets/tools/prepare.mjs [--only=a,b] [--skip=a,b] [--all] [--force]\n");
  for (const item of steps) console.log(`  ${item.name.padEnd(9)} ${item.title}`);
  console.log("\n  --all    make the preview card of every app, not only of those that changed\n  --force  build the desktop app and mu again even if nothing in them changed");
  process.exit(0);
}

const started = Date.now();
for (const item of chosen) {
  console.log(`\n== ${item.name}: ${item.title}`);
  const begin = Date.now();
  try {
    await item.body();
  } catch (error) {
    console.error(`\n${item.name} stopped: ${error.message}`);
    process.exit(1);
  }
  console.log(`  (${((Date.now() - begin) / 1000).toFixed(1)} s)`);
}
console.log(`\nAll ${chosen.length} steps are done in ${((Date.now() - started) / 1000).toFixed(0)} s.`);
