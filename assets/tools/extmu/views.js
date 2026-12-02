import { limits } from "./config.js";

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
};

export function pretty(value, mime) {
  if (/json/i.test(mime ?? "") || /^\s*[{[]/.test(value)) {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }
  return value;
}

export function pairs(rows) {
  return rows.map(([name, value]) => {
    const row = make("div", "pair");
    row.append(make("span", "", name), make("span", "", value));
    return row;
  });
}

export function group(title, rows, extra) {
  const node = make("div", "group");
  const heading = make("h3", "", title);
  if (extra) heading.append(extra);
  node.append(heading, ...pairs(rows));
  return node;
}

export function table(heads, rows, tones = []) {
  const node = make("div", "table");
  node.style.setProperty("--cols", String(heads.length));
  const head = make("div", "table-row table-head");
  head.append(...heads.map((item) => make("span", "", item)));
  node.append(head);
  for (const row of rows) {
    const line = make("div", `table-row ${tones[rows.indexOf(row)] ?? ""}`.trim());
    line.append(...row.map((item) => make("span", "", String(item ?? ""))));
    node.append(line);
  }
  return node;
}

function leaf(label, value) {
  const row = make("div", "leaf");
  if (label !== undefined) row.append(make("span", "key", `${label}: `));
  const type = value === null ? "null" : typeof value;
  row.append(make("span", `val ${type}`, type === "string" ? JSON.stringify(value) : String(value)));
  return row;
}

export function tree(value, label, depth = 0) {
  if (value === null || typeof value !== "object") return leaf(label, value);
  const keys = Array.isArray(value) ? value.map((_, index) => index) : Object.keys(value);
  const node = make("details", "tree");
  const summary = make("summary", "", "");
  if (label !== undefined) summary.append(make("span", "key", `${label}: `));
  summary.append(make("span", "hint", Array.isArray(value) ? `Array(${keys.length})` : `{${keys.length}}`));
  node.append(summary);
  const fill = () => {
    if (node.dataset.filled) return;
    node.dataset.filled = "1";
    node.append(...keys.slice(0, limits.treeChildren).map((key) => tree(value[key], key, depth + 1)));
    if (keys.length > limits.treeChildren) node.append(make("div", "leaf hint", `…${keys.length - limits.treeChildren}`));
  };
  node.open = depth < 2;
  if (node.open) fill();
  node.addEventListener("toggle", fill);
  return node;
}

export function parseCookie(line) {
  const [first, ...attributes] = line.split(";");
  const [name, ...rest] = first.split("=");
  const cookie = { name: name.trim(), value: rest.join("=").trim(), domain: "", path: "", expires: "", flags: [] };
  for (const attribute of attributes) {
    const [key, ...value] = attribute.split("=");
    const lower = key.trim().toLowerCase();
    const text = value.join("=").trim();
    if (lower === "domain") cookie.domain = text;
    else if (lower === "path") cookie.path = text;
    else if (lower === "expires") cookie.expires = text;
    else if (lower === "max-age") cookie.expires = `max-age=${text}`;
    else if (["httponly", "secure"].includes(lower)) cookie.flags.push(lower === "httponly" ? "HttpOnly" : "Secure");
    else if (lower === "samesite") cookie.flags.push(`SameSite=${text}`);
  }
  return cookie;
}

const find = (headers, wanted) => Object.entries(headers ?? {}).filter(([name]) => name.toLowerCase() === wanted).flatMap(([, value]) => String(value).split("\n"));

export function cookiesView(entry, t) {
  const sent = find(entry.requestHeaders, "cookie").flatMap((line) => line.split(/;\s*/)).filter(Boolean).map((part) => parseCookie(part));
  const blockedSent = new Map((entry.blockedRequestCookies ?? []).map((item) => [item.name, item.reasons.join(", ")]));
  const got = find(entry.responseHeaders, "set-cookie").map(parseCookie);
  const blockedGot = new Map((entry.blockedResponseCookies ?? []).map((item) => [item.name, item.reasons.join(", ")]));
  const nodes = [];
  const heads = [t("cookie.name"), t("cookie.value"), t("cookie.domain"), t("cookie.path"), t("cookie.expires"), t("cookie.flags")];
  const row = (cookie, blocked) => [cookie.name, cookie.value, cookie.domain, cookie.path, cookie.expires, [...cookie.flags, ...(blocked.has(cookie.name) ? [t("cookie.blocked", blocked.get(cookie.name))] : [])].join(" ")];
  const section = (title, cookies, blocked) => {
    const box = make("div", "group");
    box.append(make("h3", "", title));
    box.append(cookies.length ? table(heads, cookies.map((cookie) => row(cookie, blocked)), cookies.map((cookie) => (blocked.has(cookie.name) ? "bad" : ""))) : make("p", "hint", t("cookies.none")));
    return box;
  };
  nodes.push(section(t("cookies.request"), sent, blockedSent), section(t("cookies.response"), got, blockedGot));
  return nodes;
}

export function payloadView(entry, t) {
  const nodes = [];
  let address = null;
  try {
    address = new URL(entry.url);
  } catch {
    address = null;
  }
  const query = address ? [...address.searchParams] : [];
  if (query.length) nodes.push(group(t("payload.query"), query));
  if (entry.postData === undefined) {
    if (!query.length) nodes.push(make("p", "hint", t("detail.noPayload")));
    return nodes;
  }
  const type = find(entry.requestHeaders, "content-type")[0] ?? "";
  const box = make("div", "group");
  box.append(make("h3", "", /x-www-form-urlencoded/i.test(type) ? t("payload.form") : t("payload.body")));
  if (/x-www-form-urlencoded/i.test(type)) box.append(...pairs([...new URLSearchParams(entry.postData)]));
  else {
    let parsed;
    try {
      parsed = JSON.parse(entry.postData);
    } catch {
      parsed = undefined;
    }
    box.append(parsed !== undefined && typeof parsed === "object" && parsed !== null ? tree(parsed) : make("pre", "text", entry.postData));
  }
  nodes.push(box);
  return nodes;
}

export function previewView(entry, t, size) {
  const mime = (entry.mimeType ?? "").toLowerCase();
  if (entry.body === undefined) return [make("p", "hint", t("detail.noBody"))];
  if (entry.base64) {
    if (mime.startsWith("image/")) return [Object.assign(make("img", "preview"), { src: `data:${mime};base64,${entry.body}` })];
    return [make("p", "hint", t("detail.binary", size(Math.floor((entry.body.length * 3) / 4))))];
  }
  if (mime === "image/svg+xml") return [Object.assign(make("img", "preview"), { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(entry.body)}` })];
  if (/json/.test(mime)) {
    try {
      return [tree(JSON.parse(entry.body))];
    } catch {
      return [make("pre", "text", entry.body)];
    }
  }
  if (mime.includes("html")) {
    const frame = make("iframe", "frame");
    frame.setAttribute("sandbox", "");
    frame.setAttribute("referrerpolicy", "no-referrer");
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">${entry.body}`;
    return [frame];
  }
  return [make("pre", "text", entry.body)];
}

export function initiatorView(entry, t) {
  const item = entry.initiator;
  if (!item) return [make("p", "hint", t("initiator.none"))];
  const rows = [[t("initiator.type"), item.type ?? ""]];
  if (item.url) rows.push(["URL", `${item.url}${item.lineNumber !== undefined ? `:${item.lineNumber + 1}` : ""}`]);
  const nodes = [group(t("initiator.type"), rows)];
  const box = make("div", "group");
  box.append(make("h3", "", t("initiator.stack")));
  if (item.stack?.length) box.append(...pairs(item.stack.map((frame) => [frame.functionName || "(anonymous)", `${frame.url}:${frame.lineNumber + 1}:${frame.columnNumber + 1}`])));
  else box.append(make("p", "hint", t("initiator.none")));
  nodes.push(box);
  return nodes;
}

export function messagesView(entry, t, time) {
  if (!entry.frames?.length) return [make("p", "hint", t("messages.none"))];
  const first = entry.started ?? entry.frames[0].time;
  return [table([t("messages.direction"), t("messages.data"), t("messages.time")], entry.frames.map((frame) => [frame.event ? frame.event : frame.sent ? "↑" : "↓", frame.data, time(Math.max(0, (frame.time - first) * 1000))]))];
}
