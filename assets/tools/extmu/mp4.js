const u32 = (bytes, at) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
const u64 = (bytes, at) => u32(bytes, at) * 4294967296 + u32(bytes, at + 4);
const put32 = (bytes, at, value) => {
  bytes[at] = value >>> 24;
  bytes[at + 1] = (value >>> 16) & 255;
  bytes[at + 2] = (value >>> 8) & 255;
  bytes[at + 3] = value & 255;
};
const fourcc = (bytes, at) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);

export function boxes(bytes, start = 0, end = bytes.length) {
  const list = [];
  let at = start;
  while (at + 8 <= end) {
    let size = u32(bytes, at);
    let header = 8;
    if (size === 1) {
      size = u64(bytes, at + 8);
      header = 16;
    } else if (size === 0) size = end - at;
    if (size < header) break;
    list.push({ type: fourcc(bytes, at + 4), start: at, end: Math.min(at + size, end), header, truncated: at + size > end });
    at += size;
  }
  return list;
}

const kids = (bytes, box) => boxes(bytes, box.start + box.header, box.end);
const child = (bytes, box, type) => kids(bytes, box).find((item) => item.type === type);
const slice = (bytes, box) => bytes.subarray(box.start, box.end);

export function box(type, parts) {
  const size = 8 + parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(size);
  put32(out, 0, size);
  for (let index = 0; index < 4; index++) out[4 + index] = type.charCodeAt(index);
  let at = 8;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function trackOf(bytes, trak) {
  const tkhd = child(bytes, trak, "tkhd");
  const version = bytes[tkhd.start + tkhd.header];
  const base = tkhd.start + tkhd.header + 4;
  const mdia = child(bytes, trak, "mdia");
  const mdhd = child(bytes, mdia, "mdhd");
  const mdhdVersion = bytes[mdhd.start + mdhd.header];
  const mdhdBase = mdhd.start + mdhd.header + 4;
  const hdlr = child(bytes, mdia, "hdlr");
  const handler = fourcc(bytes, hdlr.start + hdlr.header + 8);
  const stbl = child(bytes, child(bytes, mdia, "minf") ?? mdia, "stbl");
  const stsd = stbl ? child(bytes, stbl, "stsd") : null;
  const entry = stsd ? fourcc(bytes, stsd.start + stsd.header + 12) : "";
  return {
    trak, tkhd, id: u32(bytes, base + (version ? 16 : 8)), type: handler === "vide" ? "video" : handler === "soun" ? "audio" : "other", codec: entry,
    width: u32(bytes, base + (version ? 84 : 72)) >>> 16, height: u32(bytes, base + (version ? 88 : 76)) >>> 16,
    timescale: u32(bytes, mdhdBase + (mdhdVersion ? 16 : 8)), duration: mdhdVersion ? u64(bytes, mdhdBase + 20) : u32(bytes, mdhdBase + 12),
  };
}

export function probe(bytes) {
  const moov = boxes(bytes).find((item) => item.type === "moov");
  if (!moov || moov.truncated) return null;
  const tracks = kids(bytes, moov).filter((item) => item.type === "trak").map((trak) => trackOf(bytes, trak)).map(({ id, type, codec, width, height, timescale, duration }) => ({ id, type, codec, width, height, timescale, duration }));
  return { fragmented: !!child(bytes, moov, "mvex"), tracks };
}

function fragmentsOf(bytes, track, timescale) {
  const top = boxes(bytes);
  const found = [];
  for (let index = 0; index < top.length; index++) {
    const moof = top[index];
    if (moof.type !== "moof") continue;
    const mdat = top.slice(index + 1).find((item) => item.type === "mdat");
    if (!mdat) break;
    const traf = child(bytes, moof, "traf");
    const tfhd = child(bytes, traf, "tfhd");
    const flags = (bytes[tfhd.start + tfhd.header + 1] << 16) | (bytes[tfhd.start + tfhd.header + 2] << 8) | bytes[tfhd.start + tfhd.header + 3];
    if (flags & 1) throw new Error("base data offset");
    const tfdt = child(bytes, traf, "tfdt");
    const time = tfdt ? (bytes[tfdt.start + tfdt.header] ? u64(bytes, tfdt.start + tfdt.header + 4) : u32(bytes, tfdt.start + tfdt.header + 4)) : 0;
    found.push({ moof, mdat, tfhd, track, time: time / timescale, bytes: bytes.slice(moof.start, mdat.end) });
  }
  return found;
}

function pick(bytes, wanted) {
  const moov = boxes(bytes).find((item) => item.type === "moov");
  if (!moov) throw new Error("moov");
  const mvex = child(bytes, moov, "mvex");
  if (!mvex) throw new Error("fragmented");
  const track = kids(bytes, moov).filter((item) => item.type === "trak").map((trak) => trackOf(bytes, trak)).find((item) => item.type === wanted);
  if (!track) throw new Error(wanted);
  const trex = kids(bytes, mvex).find((item) => item.type === "trex" && u32(bytes, item.start + item.header + 4) === track.id);
  return { moov, track, trex };
}

export function mux(videoBytes, audioBytes) {
  const video = pick(videoBytes, "video");
  const audio = pick(audioBytes, "audio");
  const audioId = video.track.id === audio.track.id ? video.track.id + 1 : audio.track.id;
  const trakA = slice(audioBytes, audio.track.trak).slice();
  const tkhdOffset = audio.track.tkhd.start - audio.track.trak.start;
  const tkhdVersion = trakA[tkhdOffset + audio.track.tkhd.header];
  put32(trakA, tkhdOffset + audio.track.tkhd.header + 4 + (tkhdVersion ? 16 : 8), audioId);
  const trexA = slice(audioBytes, audio.trex).slice();
  put32(trexA, 12, audioId);
  const mvhd = slice(videoBytes, child(videoBytes, video.moov, "mvhd")).slice();
  put32(mvhd, mvhd.length - 4, Math.max(video.track.id, audioId) + 1);
  const moov = box("moov", [mvhd, slice(videoBytes, video.track.trak), trakA, box("mvex", [slice(videoBytes, video.trex), trexA])]);

  const parts = [...fragmentsOf(videoBytes, video.track, video.track.timescale), ...fragmentsOf(audioBytes, audio.track, audio.track.timescale).map((item) => ({ ...item, audio: true }))];
  parts.sort((first, second) => first.time - second.time || (first.audio ? 1 : 0) - (second.audio ? 1 : 0));
  let sequence = 1;
  for (const part of parts) {
    const moofLength = part.moof.end - part.moof.start;
    const inside = part.bytes.subarray(0, moofLength);
    const mfhd = boxes(inside, part.moof.header, moofLength).find((item) => item.type === "mfhd");
    put32(part.bytes, mfhd.start + mfhd.header + 4, sequence++);
    if (part.audio) {
      const traf = boxes(inside, part.moof.header, moofLength).find((item) => item.type === "traf");
      const tfhd = boxes(inside, traf.start + traf.header, traf.end).find((item) => item.type === "tfhd");
      put32(part.bytes, tfhd.start + tfhd.header + 4, audioId);
    }
  }
  const ftyp = boxes(videoBytes).find((item) => item.type === "ftyp");
  const head = ftyp ? slice(videoBytes, ftyp) : box("ftyp", [new TextEncoder().encode("iso5"), new Uint8Array(4), new TextEncoder().encode("iso5iso6mp41")]);
  const output = new Uint8Array(head.length + moov.length + parts.reduce((sum, part) => sum + part.bytes.length, 0));
  output.set(head, 0);
  output.set(moov, head.length);
  let at = head.length + moov.length;
  for (const part of parts) {
    output.set(part.bytes, at);
    at += part.bytes.length;
  }
  return output;
}
