export const limits = {
  maxBody: 1048576,
  maxBytes: 52428800,
  buffer: 104857600,
  maxFrames: 200,
  framePreview: 2000,
  maxEntries: 20000,
  flushMs: 1000,
  pushMs: 150,
  rows: 5000,
  maxResults: 500,
  snippet: 80,
  maxImport: 200000000,
  maxStack: 30,
  treeChildren: 500,
  thumbBytes: 200000,
  minColumn: 8,
  narrow: 640,
  compactHidden: ["method", "type"],
};

export const textTypes = ["text/", "application/json", "application/xml", "application/javascript", "application/x-www-form-urlencoded", "application/graphql", "+json", "+xml"];
export const bodyModes = ["none", "text", "all"];
export const defaults = { bodies: "text", keepLog: true, disableCache: false, throttle: "none", blocked: [] };

export const typeGroups = [
  { id: "all" },
  { id: "document", types: ["Document"] },
  { id: "xhr", types: ["XHR", "Fetch"] },
  { id: "script", types: ["Script"] },
  { id: "style", types: ["Stylesheet"] },
  { id: "image", types: ["Image"] },
  { id: "media", types: ["Media"] },
  { id: "font", types: ["Font"] },
  { id: "manifest", types: ["Manifest"] },
  { id: "socket", types: ["WebSocket", "EventSource"] },
  { id: "wasm", mime: "application/wasm" },
  { id: "other", types: [] },
];

export const statusGroups = [
  { id: "all" },
  { id: "2xx", from: 200, to: 299 },
  { id: "3xx", from: 300, to: 399 },
  { id: "4xx", from: 400, to: 499 },
  { id: "5xx", from: 500, to: 599 },
  { id: "failed", failed: true },
];

export const kinds = {
  types: { Document: "file-text", Stylesheet: "sliders", Script: "cpu", Image: "image", Media: "video", Font: "pencil", XHR: "swap", Fetch: "swap", WebSocket: "zap", EventSource: "zap", Ping: "send", Manifest: "list", Other: "file" },
  mimes: [{ prefix: "audio/", icon: "audio" }, { prefix: "video/", icon: "video" }, { prefix: "application/pdf", icon: "pdf" }],
  byMime: ["Fetch", "XHR", "Other", "Ping"],
  redirect: "repeat",
  failed: "warning",
  fallback: "file",
};

export const throttles = [
  { id: "none" },
  { id: "offline", offline: true, latency: 0, download: 0, upload: 0 },
  { id: "slow3g", latency: 2000, download: 50000, upload: 50000 },
  { id: "fast3g", latency: 562, download: 180000, upload: 84000 },
  { id: "4g", latency: 20, download: 500000, upload: 375000 },
];

export const columns = [
  { id: "status", width: 13 },
  { id: "method", width: 15 },
  { id: "name", width: 0 },
  { id: "type", width: 22 },
  { id: "initiator", width: 30, hidden: true },
  { id: "size", width: 22 },
  { id: "time", width: 17 },
  { id: "waterfall", width: 38 },
];

export const filterKeys = ["domain", "method", "status-code", "mime-type", "scheme", "larger-than", "is", "has-response-header", "resource-type"];
export const extensionSchemes = ["chrome-extension:", "moz-extension:", "ms-browser-extension:"];

export const forbiddenHeaders = ["host", "content-length", "cookie", "origin", "referer", "user-agent", "accept-encoding", "connection", "keep-alive", "upgrade", "te", "trailer", "transfer-encoding", "via", "date", "dnt", "expect", "access-control-request-headers", "access-control-request-method"];

export const bars = { failed: "red", Document: "blue", Stylesheet: "yellow", Script: "yellow", Image: "green", Media: "green", Font: "green", other: "neutral" };

export const media = {
  mimes: ["video/", "audio/", "mpegurl", "dash+xml"],
  extensions: ["mp4", "m4v", "m4a", "webm", "mov", "mp3", "ogg", "opus", "m3u8", "mpd"],
  segmentExtensions: ["ts", "m4s", "cmfv", "cmfa", "cmft"],
  segmentMimes: ["video/mp2t", "video/iso.segment", "audio/iso.segment", "video/vnd.dlna.mpeg-tts"],
  rangeParams: ["range", "bytestart", "byteend", "rn", "rbuf", "sq", "cmsg"],
  minBytes: 2000,
  imageMimes: ["image/"],
  imageExtensions: ["jpg", "jpeg", "png", "webp", "gif", "avif", "bmp", "svg", "heic"],
  imageMinBytes: 20000,
  imageThumbMax: 8388608,
  maxImagesPerTab: 100,
  ruleId: 1,
  probeBytes: 524288,
  chunk: 1048576,
  thumbBytes: 2097152,
  thumbWidth: 240,
  thumbTime: 0.1,
  thumbQuality: 0.7,
  thumbType: "image/webp",
  thumbWaitMs: 8000,
  filters: [
    { id: "all", kinds: [] },
    { id: "video", kinds: ["both", "video", "live"] },
    { id: "audio", kinds: ["audio"] },
    { id: "image", kinds: ["image"] },
  ],
  maxPerTab: 200,
  saveMs: 500,
  badgeColor: "#1cc93d",
};

export const toast = { ms: 3500, longMs: 6000 };

export const summary = { types: ["key-points", "tldr"], length: "medium", languages: ["en", "es", "ja"], minChars: 400, chunkChars: 4000, maxChunks: 8 };

export const page = { mainChars: 400 };
export const translate = {
  targets: ["id", "en", "ja", "zh", "ar", "es", "fr", "de", "pt", "ru", "ko", "hi", "tr", "it", "nl", "vi", "th"],
  sampleChars: 1000,
  chunkChars: 1500,
  maxChars: 30000,
  waitMs: 10000,
};
