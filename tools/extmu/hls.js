function attributes(line) {
  const found = {};
  for (const match of line.matchAll(/([A-Z0-9-]+)=("([^"]*)"|[^,]*)/g)) found[match[1]] = match[3] !== undefined ? match[3] : match[2];
  return found;
}

const absolute = (uri, base) => new URL(uri, base).href;

export function parseHls(text, base) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines[0] !== "#EXTM3U") throw new Error("m3u8");
  if (lines.some((line) => line.startsWith("#EXT-X-STREAM-INF"))) {
    const variants = [];
    const audios = [];
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (line.startsWith("#EXT-X-STREAM-INF:")) {
        const found = attributes(line.slice(18));
        const next = lines.slice(index + 1).find((item) => !item.startsWith("#"));
        const [width, height] = (found.RESOLUTION ?? "").split("x").map(Number);
        if (next) variants.push({ url: absolute(next, base), bandwidth: Number(found.BANDWIDTH) || 0, width: width || 0, height: height || 0, codecs: found.CODECS ?? "", audio: found.AUDIO ?? "" });
      } else if (line.startsWith("#EXT-X-MEDIA:")) {
        const found = attributes(line.slice(13));
        if (found.TYPE === "AUDIO" && found.URI) audios.push({ url: absolute(found.URI, base), group: found["GROUP-ID"] ?? "", name: found.NAME ?? "", language: found.LANGUAGE ?? "", default: found.DEFAULT === "YES" });
      }
    }
    return { kind: "master", variants, audios };
  }
  const playlist = { kind: "media", segments: [], map: null, drm: false, live: !lines.includes("#EXT-X-ENDLIST"), sequence: 0 };
  let key = null;
  let duration = 0;
  let range = null;
  const ends = new Map();
  for (const line of lines) {
    if (line.startsWith("#EXT-X-MEDIA-SEQUENCE:")) playlist.sequence = Number(line.slice(22)) || 0;
    else if (line.startsWith("#EXT-X-KEY:")) {
      const found = attributes(line.slice(11));
      if (found.METHOD === "NONE") key = null;
      else if (found.METHOD === "AES-128" && !found.KEYFORMAT) key = { uri: absolute(found.URI, base), iv: found.IV ?? "" };
      else playlist.drm = true;
    } else if (line.startsWith("#EXT-X-MAP:")) {
      const found = attributes(line.slice(11));
      const [length, offset] = (found.BYTERANGE ?? "").split("@").map(Number);
      playlist.map = { url: absolute(found.URI, base), range: found.BYTERANGE ? { length, offset: offset ?? 0 } : null };
    } else if (line.startsWith("#EXTINF:")) duration = Number.parseFloat(line.slice(8)) || 0;
    else if (line.startsWith("#EXT-X-BYTERANGE:")) {
      const [length, offset] = line.slice(17).split("@").map(Number);
      range = { length, offset };
    } else if (!line.startsWith("#")) {
      const url = absolute(line, base);
      if (range) {
        range.offset ??= ends.get(url) ?? 0;
        ends.set(url, range.offset + range.length);
      }
      playlist.segments.push({ url, duration, range, key, index: playlist.segments.length });
      duration = 0;
      range = null;
    }
  }
  playlist.total = playlist.segments.reduce((sum, item) => sum + item.duration, 0);
  return playlist;
}

export function ivOf(hex, index) {
  const out = new Uint8Array(16);
  if (hex) {
    const digits = hex.replace(/^0x/i, "").padStart(32, "0");
    for (let at = 0; at < 16; at++) out[at] = Number.parseInt(digits.slice(at * 2, at * 2 + 2), 16);
  } else {
    for (let at = 0; at < 4; at++) out[15 - at] = (index >>> (at * 8)) & 255;
  }
  return out;
}
