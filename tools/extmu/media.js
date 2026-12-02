import { media as config } from "./config.js";
import { probe, mux } from "./mp4.js";
import { parseHls, ivOf } from "./hls.js";
import { parseDash } from "./dash.js";

const header = (headers, wanted) => Object.entries(headers ?? {}).find(([name]) => name.toLowerCase() === wanted)?.[1];
const fromBase64 = (data) => {
  const binary = atob(data);
  const out = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) out[index] = binary.charCodeAt(index);
  return out;
};
const join = (chunks) => {
  const out = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
};
const extension = (url) => {
  try {
    return new URL(url).pathname.split(".").pop().toLowerCase();
  } catch {
    return "";
  }
};

function sniff(bytes) {
  const ascii = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length > 12 && ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "avif";
  if (bytes.length > 8 && ascii(4, 8) === "ftyp") return "mp4";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "GIF8") return "gif";
  if (bytes.length > 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "webm";
  if (bytes[0] === 0x47 && (bytes.length < 189 || bytes[188] === 0x47)) return "ts";
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return "mp3";
  if (bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0) return "aac";
  return "";
}

export function createMedia({ page }) {
  let prepared = false;

  async function prepare() {
    if (prepared) return;
    prepared = true;
    let origin = "";
    try {
      origin = new URL(page.url).origin;
    } catch {
      return;
    }
    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [config.ruleId],
      addRules: [{ id: config.ruleId, priority: 1, action: { type: "modifyHeaders", requestHeaders: [{ header: "referer", operation: "set", value: page.url }, { header: "origin", operation: "set", value: origin }] }, condition: { initiatorDomains: [chrome.runtime.id], resourceTypes: ["xmlhttprequest", "other"] } }],
    }).catch(() => {});
  }

  async function load(url, { max = Infinity, range, onChunk, signal } = {}) {
    await prepare();
    const start = range ? range.offset : 0;
    const length = range ? range.length : Number.isFinite(max) ? max : 0;
    const response = await fetch(url, { credentials: "include", signal, headers: length ? { Range: `bytes=${start}-${start + length - 1}` } : {} });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const ranged = response.status === 206;
    const total = Number(/\/(\d+)$/.exec(response.headers.get("content-range") ?? "")?.[1]) || Number(response.headers.get("content-length")) || 0;
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    try {
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        chunks.push(part.value);
        size += part.value.length;
        onChunk?.(part.value.length, total);
        if (size >= (ranged ? Infinity : start + length) && length) break;
      }
    } finally {
      reader.cancel().catch(() => {});
    }
    const bytes = join(chunks);
    return { bytes: !ranged && range ? bytes.subarray(start, start + length) : !ranged && length ? bytes.subarray(0, length) : bytes, total };
  }

  const text = async (url) => new TextDecoder().decode((await load(url)).bytes);

  async function slice(url, range, hooks) {
    return (await load(url, { ...hooks, range })).bytes;
  }

  async function analyze(candidate) {
    if (candidate.kind === "image") {
      const subtype = candidate.mime.split("/")[1]?.split("+")[0] ?? "";
      return [{ id: candidate.url, type: "image", url: candidate.url, kind: "image", container: extension(candidate.url) || subtype, size: candidate.total, width: 0, height: 0, codec: "", startedAt: candidate.startedAt }];
    }
    if (candidate.kind === "direct") {
      const first = await load(candidate.url, { max: config.probeBytes });
      const container = sniff(first.bytes) || extension(candidate.url);
      const found = container === "mp4" ? probe(first.bytes) : null;
      const kinds = new Set(found?.tracks.map((track) => track.type));
      const video = found?.tracks.find((track) => track.type === "video");
      const kind = found ? (kinds.has("video") && kinds.has("audio") ? "both" : kinds.has("video") ? "video" : "audio") : candidate.mime.startsWith("audio/") ? "audio" : "video";
      return [{
        id: candidate.url, type: "file", url: candidate.url, kind, container, fragmented: !!found?.fragmented, size: Math.max(candidate.total, first.total), width: video?.width ?? 0, height: video?.height ?? 0,
        codec: found?.tracks.map((track) => track.codec).join("+") ?? "", drm: !!found?.tracks.some((track) => ["encv", "enca"].includes(track.codec)), startedAt: candidate.startedAt,
      }];
    }
    if (candidate.kind === "hls") {
      const playlist = parseHls(await text(candidate.url), candidate.url);
      if (playlist.kind === "media") return [{ id: candidate.url, type: "hls", url: candidate.url, kind: "both", playlist, drm: playlist.drm, live: playlist.live, startedAt: candidate.startedAt, container: "" }];
      const kindOf = (variant) => {
        if (variant.audio) return "video";
        const video = /(avc|hvc|hev|vp0?9|av01)/.test(variant.codecs);
        const sound = /(mp4a|opus|ac-3|ec-3)/.test(variant.codecs);
        return video && !sound ? "video" : sound && !video ? "audio" : "both";
      };
      const sources = playlist.variants.map((variant) => ({
        id: variant.url, type: "hls", url: variant.url, kind: kindOf(variant), width: variant.width, height: variant.height, bandwidth: variant.bandwidth, codec: variant.codecs, startedAt: candidate.startedAt, container: "", group: variant.audio, listed: true,
      }));
      for (const item of playlist.audios) sources.push({ id: item.url, type: "hls", url: item.url, kind: "audio", name: item.name, language: item.language, default: item.default, bandwidth: 0, startedAt: candidate.startedAt, container: "", group: item.group, listed: true });
      return sources;
    }
    const found = parseDash(await text(candidate.url), candidate.url);
    return found.representations.filter((item) => item.kind !== "other").map((item) => ({
      id: `${candidate.url}#${item.id}`, type: "dash", kind: item.kind, representation: item, width: item.width, height: item.height, bandwidth: item.bandwidth, codec: item.codecs, drm: found.drm, live: found.live, startedAt: candidate.startedAt, container: "mp4",
    }));
  }

  function offers(sources) {
    const usable = sources.filter((item) => !item.live);
    const videos = usable.filter((item) => item.kind === "video").sort((a, b) => b.height - a.height || (b.bandwidth ?? b.size ?? 0) - (a.bandwidth ?? a.size ?? 0));
    const audios = usable.filter((item) => item.kind === "audio").sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0) || (b.bandwidth ?? b.size ?? 0) - (a.bandwidth ?? a.size ?? 0));
    const list = [];
    const best = (video) => audios.find((item) => item.group && item.group === video.group) ?? audios.find((item) => item.type === video.type) ?? audios[0];
    for (const video of videos) {
      const audio = best(video);
      list.push({ id: video.id + (audio ? `+${audio.id}` : ""), kind: audio ? "both" : "video", parts: audio ? [video, audio] : [video], height: video.height, bandwidth: video.bandwidth, size: (video.size ?? 0) + (audio?.size ?? 0), drm: video.drm || !!audio?.drm });
    }
    for (const item of usable.filter((source) => source.kind === "both")) list.push({ id: item.id, kind: "both", parts: [item], height: item.height, bandwidth: item.bandwidth, size: item.size ?? 0, drm: !!item.drm });
    for (const audio of audios) list.push({ id: audio.id, kind: "audio", parts: [audio], height: 0, bandwidth: audio.bandwidth, size: audio.size ?? 0, drm: !!audio.drm });
    for (const item of usable.filter((source) => source.kind === "image")) list.push({ id: item.id, kind: "image", parts: [item], height: 0, size: item.size ?? 0, drm: false });
    for (const item of sources.filter((source) => source.live)) list.push({ id: item.id, kind: "live", parts: [item], height: item.height, live: true });
    return list;
  }

  async function plan(source) {
    if (source.type === "file" || source.type === "image") return { files: [source.url], ext: "" };
    if (source.type === "dash") {
      const item = source.representation;
      if (item.single) return { files: [item.single], ext: "" };
      return { init: item.init ? { url: item.init } : null, segments: item.segments.map((url, index) => ({ url, index })), ext: "mp4" };
    }
    const playlist = source.playlist ?? parseHls(await text(source.url), source.url);
    if (playlist.drm) throw new Error("drm");
    if (playlist.live) throw new Error("live");
    const first = playlist.segments[0]?.url ?? "";
    const ext = playlist.map || /\.(m4s|mp4|cmfv|cmfa)(\?|$)/i.test(first) ? "mp4" : /\.ts(\?|$)/i.test(first) ? "ts" : /\.aac(\?|$)/i.test(first) ? "aac" : /\.mp3(\?|$)/i.test(first) ? "mp3" : "ts";
    return { init: playlist.map, segments: playlist.segments, ext, sequence: playlist.sequence };
  }

  async function decrypt(bytes, key, index, sequence, keys, hooks) {
    if (!keys.has(key.uri)) keys.set(key.uri, crypto.subtle.importKey("raw", (await load(key.uri, hooks)).bytes, "AES-CBC", false, ["decrypt"]));
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CBC", iv: ivOf(key.iv, sequence + index) }, await keys.get(key.uri), bytes));
  }

  async function fetchPart(source, { progress, signal }) {
    const how = await plan(source);
    if (how.files) {
      const result = await load(how.files[0], { signal, onChunk: (size, total) => progress({ bytes: size, total }) });
      return { bytes: result.bytes, ext: sniff(result.bytes) || extension(how.files[0]) || "bin" };
    }
    const chunks = [];
    const keys = new Map();
    const hooks = { signal };
    if (how.init) chunks.push(await slice(how.init.url, how.init.range, hooks));
    for (const segment of how.segments) {
      if (signal?.aborted) throw new Error("aborted");
      let bytes = await slice(segment.url, segment.range, hooks);
      if (segment.key) bytes = await decrypt(bytes, segment.key, segment.index, how.sequence ?? 0, keys, hooks);
      chunks.push(bytes);
      progress({ segments: segment.index + 1, count: how.segments.length });
    }
    return { bytes: join(chunks), ext: how.ext === "mp4" || sniff(chunks[0] ?? new Uint8Array()) === "mp4" ? "mp4" : how.ext };
  }

  async function download(offer, { progress, signal }) {
    if (offer.drm) throw new Error("drm");
    const parts = [];
    for (const [index, source] of offer.parts.entries()) parts.push(await fetchPart(source, { signal, progress: (value) => progress({ ...value, part: index + 1, parts: offer.parts.length }) }));
    if (parts.length === 1) return { files: [{ ext: parts[0].ext, blob: new Blob([parts[0].bytes]) }], notes: [] };
    const [video, audio] = parts;
    if (video.ext === "mp4" && audio.ext === "mp4") {
      try {
        return { files: [{ ext: "mp4", blob: new Blob([mux(video.bytes, audio.bytes)]) }], notes: [] };
      } catch {
        return { files: parts.map((part, index) => ({ ext: part.ext, blob: new Blob([part.bytes]), label: offer.parts[index].kind })), notes: ["separate"] };
      }
    }
    return { files: parts.map((part, index) => ({ ext: part.ext, blob: new Blob([part.bytes]), label: offer.parts[index].kind })), notes: ["separate"] };
  }

  async function thumbnail(source, { signal } = {}) {
    if (source.drm || source.live) return null;
    const how = await plan(source);
    if (source.type === "image") {
      const result = await load(how.files[0], { signal });
      return result.bytes.length <= config.imageThumbMax ? result.bytes : null;
    }
    if (how.files) {
      const bytes = (await load(how.files[0], { max: config.thumbBytes, signal })).bytes;
      return sniff(bytes) === "mp4" ? bytes : null;
    }
    if (how.ext !== "mp4" || !how.segments.length) return null;
    const chunks = [];
    const hooks = { signal };
    if (how.init) chunks.push(await slice(how.init.url, how.init.range, hooks));
    const [segment] = how.segments;
    let bytes = await slice(segment.url, segment.range, hooks);
    if (segment.key) bytes = await decrypt(bytes, segment.key, segment.index, how.sequence ?? 0, new Map(), hooks);
    chunks.push(bytes);
    return join(chunks);
  }

  return { analyze, offers, download, thumbnail };
}
