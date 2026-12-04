import { decode, looksBinary } from "./files.js";
import { walkFiles } from "./explorer.js";

const WORD = "\\p{L}\\p{N}_";
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function pattern(term, { matchCase, wholeWord, regex }) {
  const body = regex ? term : escape(term);
  return new RegExp(wholeWord ? `(?<![${WORD}])(?:${body})(?![${WORD}])` : body, matchCase ? "gu" : "giu");
}

export function scan(text, expression, limit) {
  const found = [];
  const lines = text.split(/\r\n|\r|\n/);
  for (let index = 0; index < lines.length && found.length < limit; index++) {
    expression.lastIndex = 0;
    let match = expression.exec(lines[index]);
    while (match && found.length < limit) {
      if (match[0] === "") expression.lastIndex++;
      else found.push({ line: index + 1, column: match.index + 1, length: match[0].length, text: lines[index] });
      match = expression.exec(lines[index]);
    }
  }
  return found;
}

export function createSearch({ els, tr, components, config, explorer, tabs, onOpen }) {
  const { element, icon } = components;
  const state = { run: 0 };

  const note = (text) => element("div", "search-note", text);

  function lineNode(path, handle, hit) {
    const row = element("button", "tree-row search-line");
    row.type = "button";
    const start = Math.max(0, hit.column - 1 - 20);
    const before = hit.text.slice(start, hit.column - 1);
    const mark = element("mark", "", hit.text.slice(hit.column - 1, hit.column - 1 + hit.length));
    const after = hit.text.slice(hit.column - 1 + hit.length, hit.column - 1 + hit.length + 160);
    const text = element("span", "line-text");
    text.append(document.createTextNode(`${start > 0 ? "…" : ""}${before}`), mark, document.createTextNode(after));
    row.append(element("span", "line-number", String(hit.line)), text);
    row.addEventListener("click", () => onOpen({ path, handle, ...hit }));
    return row;
  }

  function fileNode(path, handle, hits) {
    const box = element("div", "search-group");
    const head = element("div", "search-file");
    head.append(icon("file-text"), element("span", "tree-name", path), element("span", "search-count", String(hits.length)));
    box.append(head, ...hits.map((hit) => lineNode(path, handle, hit)));
    return box;
  }

  async function run() {
    const term = els.input.value;
    if (!term) return;
    let expression;
    try {
      expression = pattern(term, { matchCase: els.case.checked, wholeWord: els.word.checked, regex: els.regex.checked });
    } catch {
      els.results.replaceChildren(note(tr("search.invalid")));
      return;
    }
    const id = ++state.run;
    const stopped = () => id !== state.run;
    const results = els.results;
    results.replaceChildren(note(tr("search.running")));
    const status = results.firstChild;
    let count = 0;
    let filesFound = 0;
    let limited = false;
    const add = (path, handle, text) => {
      const hits = scan(text, expression, config.searchResults - count);
      if (!hits.length) return;
      count += hits.length;
      filesFound++;
      results.append(fileNode(path, handle, hits));
      if (count >= config.searchResults) limited = true;
    };
    const seen = new Set();
    for (const tab of tabs()) {
      if (stopped() || limited) break;
      if (tab.path) seen.add(tab.path);
      add(tab.path || tab.name, tab.handle, tab.getText());
    }
    const root = explorer.root();
    if (root && explorer.ready()) {
      let visited = 0;
      try {
        for await (const { path, handle } of walkFiles(root.handle, config.ignored)) {
          if (stopped() || limited || ++visited > config.searchFiles) break;
          if (seen.has(path)) continue;
          const file = await handle.getFile();
          if (file.size > config.searchFileBytes) continue;
          const buffer = await file.arrayBuffer();
          if (looksBinary(buffer, config.binaryProbeBytes)) continue;
          add(path, handle, decode(buffer).text);
        }
      } catch {}
    }
    if (stopped()) return;
    status.textContent = count ? tr("search.results", { count: String(count), files: String(filesFound) }) : tr("search.none");
    if (limited) results.append(note(tr("search.limit", { count: String(config.searchResults) })));
  }

  els.go.addEventListener("click", run);
  els.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      run();
    }
  });
  return { run, focus: () => { els.input.focus(); els.input.select(); } };
}
