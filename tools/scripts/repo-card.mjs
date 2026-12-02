import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const chrome = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const data = (await import(pathToFileURL(path.join(root, "data.js")).href)).default;
const { brand } = await import(pathToFileURL(path.join(root, "assets/data/data.js")).href);
const output = path.join(root, process.argv[2] || ".github/social-preview.png");

const fileUrl = (relative) => pathToFileURL(path.join(root, relative)).href;
const apps = data.projects.filter((project) => project.publisher === "{brand}" && !project.page && project.listed !== false).slice(0, 16);
const tagline = data.ui["splash.tagline"]["en-US"];
const name = brand.name;
const before = name.slice(0, name.indexOf(brand.highlight));

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${fileUrl("assets/css/shared.css")}">
<style>
html, body { width: calc(var(--unit) * 400); height: calc(var(--unit) * 200); margin: 0; overflow: hidden; background: var(--bg); color: var(--fg); }
.repo-card { position: absolute; inset: calc(var(--height) * 3); display: flex; align-items: center; justify-content: space-between; gap: calc(var(--unit) * 20); }
.repo-text { display: flex; flex-direction: column; gap: calc(var(--unit) * 9); min-width: 0; }
.repo-title { display: flex; align-items: center; gap: calc(var(--unit) * 9); font-size: calc(var(--unit) * 32.5); font-weight: 700; line-height: 1; letter-spacing: calc(var(--unit) * -1); }
.repo-logo { flex: none; width: calc(var(--unit) * 35); height: calc(var(--unit) * 35); image-rendering: pixelated; }
.repo-highlight { color: var(--blue); }
.repo-tagline { font-size: calc(var(--unit) * 14); line-height: 1.2; color: var(--fg-1); }
.repo-facts { display: flex; gap: calc(var(--unit) * 5); align-items: center; font-size: calc(var(--unit) * 8); }
.repo-chip { padding: calc(var(--unit) * 2) calc(var(--unit) * 5.5); border: var(--border-width-thick) solid var(--border); border-radius: calc(var(--unit) * 2); font-weight: 700; }
.repo-site { color: var(--fg-1); }
.repo-grid { flex: none; display: grid; grid-template-columns: repeat(4, calc(var(--unit) * 20)); gap: calc(var(--unit) * 7.5); }
.repo-grid img { width: calc(var(--unit) * 20); height: calc(var(--unit) * 20); image-rendering: pixelated; }
</style>
</head>
<body>
<div class="repo-card">
<div class="repo-text">
<div class="repo-title"><img class="repo-logo" src="${fileUrl("favicon.png")}" alt=""><span>${before}<span class="repo-highlight">${brand.highlight}</span></span></div>
<div class="repo-tagline">${tagline}</div>
<div class="repo-facts"><span class="repo-chip">Open source</span><span class="repo-site">AGPL-3.0-or-later</span></div>
</div>
<div class="repo-grid">${apps.map((project) => `<img src="${fileUrl(project.icon)}" alt="">`).join("")}</div>
</div>
</body>
</html>`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), "repo-card-"));
try {
  const html = path.join(work, "card.html");
  fs.writeFileSync(html, page);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await promisify(execFile)(chrome, [
    "--headless=new",
    "--disable-gpu",
    `--user-data-dir=${path.join(work, "profile")}`,
    "--allow-file-access-from-files",
    "--window-size=1280,640",
    "--force-device-scale-factor=1",
    "--hide-scrollbars",
    `--screenshot=${output}`,
    pathToFileURL(html).href,
  ]);
  console.log(`${path.relative(root, output).replace(/\\/g, "/")}: ${(fs.statSync(output).size / 1024).toFixed(0)} KB`);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
