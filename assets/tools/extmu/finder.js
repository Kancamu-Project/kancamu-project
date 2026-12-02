import { media } from "./config.js";

const found = new Map();
let listener = () => {};
let saving = 0;

const restored = chrome.storage.session.get("found").then(({ found: stored }) => {
  for (const [tabId, list] of Object.entries(stored ?? {})) found.set(Number(tabId), new Map(list.map((item) => [item.key, item])));
});

function classify(record) {
  let address;
  try {
    address = new URL(record.url);
  } catch {
    return null;
  }
  const ext = address.pathname.split(".").pop().toLowerCase();
  if (media.segmentExtensions.includes(ext) || media.segmentMimes.includes(record.mime)) return null;
  const unknown = !record.mime || record.mime === "application/octet-stream";
  const kind = record.mime.includes("mpegurl") || ext === "m3u8" ? "hls" : record.mime.includes("dash+xml") || ext === "mpd" ? "dash"
    : media.imageMimes.some((item) => record.mime.startsWith(item)) || (media.imageExtensions.includes(ext) && unknown) ? "image"
    : media.mimes.some((item) => record.mime.startsWith(item)) || (media.extensions.includes(ext) && unknown) ? "direct" : null;
  if (!kind) return null;
  if (kind === "direct") for (const name of media.rangeParams) address.searchParams.delete(name);
  const total = Number(/\/(\d+)$/.exec(record.headers["content-range"] ?? "")?.[1] ?? (record.status === 200 ? record.headers["content-length"] : 0)) || 0;
  if (total && total < (kind === "image" ? media.imageMinBytes : media.minBytes) && ["direct", "image"].includes(kind)) return null;
  return { key: address.href, url: address.href, kind, mime: record.mime, total, startedAt: record.at, host: address.host };
}

function mark(tabId) {
  const count = found.get(tabId)?.size ?? 0;
  chrome.action.setBadgeText({ tabId, text: count ? String(count) : "" }).catch(() => {});
}

function persist() {
  if (saving) return;
  saving = setTimeout(() => {
    saving = 0;
    chrome.storage.session.set({ found: Object.fromEntries([...found].map(([tabId, list]) => [tabId, [...list.values()]])) }).catch(() => {});
  }, media.saveMs);
}

chrome.action.setBadgeBackgroundColor({ color: media.badgeColor });

chrome.webRequest.onResponseStarted.addListener(async (details) => {
  if (details.tabId < 0 || ![200, 206].includes(details.statusCode) || details.initiator?.startsWith("chrome-extension://")) return;
  await restored;
  const headers = Object.fromEntries((details.responseHeaders ?? []).map((item) => [item.name.toLowerCase(), item.value ?? ""]));
  const candidate = classify({ url: details.url, status: details.statusCode, mime: (headers["content-type"] ?? "").split(";")[0].trim().toLowerCase(), headers, at: details.timeStamp });
  if (!candidate) return;
  const list = found.get(details.tabId) ?? new Map();
  const before = list.get(candidate.key);
  list.set(candidate.key, { ...candidate, total: Math.max(candidate.total, before?.total ?? 0) });
  const sameGroup = (item) => (item.kind === "image") === (candidate.kind === "image");
  const limit = candidate.kind === "image" ? media.maxImagesPerTab : media.maxPerTab;
  const group = [...list.values()].filter(sameGroup);
  for (const old of group.slice(0, Math.max(0, group.length - limit))) list.delete(old.key);
  found.set(details.tabId, list);
  mark(details.tabId);
  persist();
  listener(details.tabId);
}, { urls: ["<all_urls>"], types: ["media", "image", "xmlhttprequest", "other"] }, ["responseHeaders"]);

chrome.webRequest.onBeforeRequest.addListener(async (details) => {
  if (details.tabId < 0 || details.type !== "main_frame") return;
  await restored;
  found.delete(details.tabId);
  mark(details.tabId);
  persist();
  listener(details.tabId);
}, { urls: ["<all_urls>"], types: ["main_frame"] });

chrome.tabs.onRemoved.addListener((tabId) => {
  found.delete(tabId);
  persist();
});

export const finder = {
  async list(tabId) {
    await restored;
    return [...(found.get(tabId)?.values() ?? [])].sort((first, second) => second.startedAt - first.startedAt);
  },
  onFound(callback) {
    listener = callback;
  },
};
