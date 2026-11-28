const ascii = new TextEncoder();
const later = () => new Promise((resolve) => setTimeout(resolve));

export function bmpBlob(canvas) {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  const header = new DataView(new ArrayBuffer(54));
  const size = 54 + width * height * 4;
  header.setUint8(0, 0x42);
  header.setUint8(1, 0x4d);
  header.setUint32(2, size, true);
  header.setUint32(10, 54, true);
  header.setUint32(14, 40, true);
  header.setInt32(18, width, true);
  header.setInt32(22, height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 32, true);
  header.setUint32(34, width * height * 4, true);
  const body = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const from = (height - 1 - y) * width * 4;
    for (let x = 0; x < width; x++) {
      const source = from + x * 4, target = (y * width + x) * 4;
      body[target] = pixels[source + 2];
      body[target + 1] = pixels[source + 1];
      body[target + 2] = pixels[source];
      body[target + 3] = pixels[source + 3];
    }
  }
  return new Blob([header, body], { type: "image/bmp" });
}

export function icoBlob(png, width, height) {
  const head = new DataView(new ArrayBuffer(22));
  head.setUint16(2, 1, true);
  head.setUint16(4, 1, true);
  head.setUint8(6, width >= 256 ? 0 : width);
  head.setUint8(7, height >= 256 ? 0 : height);
  head.setUint16(10, 1, true);
  head.setUint16(12, 32, true);
  head.setUint32(14, png.length, true);
  head.setUint32(18, 22, true);
  return new Blob([head, png], { type: "image/x-icon" });
}

export function pdfBlob(jpeg, width, height) {
  const pageWidth = Math.round(width * 0.75 * 100) / 100, pageHeight = Math.round(height * 0.75 * 100) / 100;
  const content = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Image0 Do Q`;
  const parts = [];
  const offsets = [];
  let length = 0;
  const add = (piece) => {
    const bytes = typeof piece === "string" ? ascii.encode(piece) : piece;
    parts.push(bytes);
    length += bytes.length;
  };
  const open = (number) => {
    offsets[number] = length;
    add(`${number} 0 obj\n`);
  };
  add("%PDF-1.4\n");
  open(1); add("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  open(2); add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  open(3); add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Image0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
  open(4); add(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  add(jpeg); add("\nendstream\nendobj\n");
  open(5); add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
  const table = length;
  add("xref\n0 6\n0000000000 65535 f \n");
  for (let number = 1; number <= 5; number++) add(`${String(offsets[number]).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

const toInt16 = (samples) => {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767)));
  return out;
};

export function wavBlob(buffer, channels) {
  const frames = buffer.length;
  const data = new Int16Array(frames * channels);
  for (let channel = 0; channel < channels; channel++) {
    const samples = toInt16(buffer.getChannelData(channel));
    for (let i = 0; i < frames; i++) data[i * channels + channel] = samples[i];
  }
  const header = new DataView(new ArrayBuffer(44));
  const bytes = data.length * 2;
  ascii.encode("RIFF").forEach((value, index) => header.setUint8(index, value));
  header.setUint32(4, 36 + bytes, true);
  ascii.encode("WAVEfmt ").forEach((value, index) => header.setUint8(8 + index, value));
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, channels, true);
  header.setUint32(24, buffer.sampleRate, true);
  header.setUint32(28, buffer.sampleRate * channels * 2, true);
  header.setUint16(32, channels * 2, true);
  header.setUint16(34, 16, true);
  ascii.encode("data").forEach((value, index) => header.setUint8(36 + index, value));
  header.setUint32(40, bytes, true);
  return new Blob([header, data], { type: "audio/wav" });
}

export async function mp3Blob({ buffer, channels, kbps, library, shouldStop, onProgress }) {
  const encoder = new library.Mp3Encoder(channels, buffer.sampleRate, kbps);
  const left = toInt16(buffer.getChannelData(0));
  const right = channels > 1 ? toInt16(buffer.getChannelData(1)) : null;
  const block = 1152;
  const out = [];
  for (let at = 0, count = 0; at < left.length; at += block, count++) {
    const chunk = right ? encoder.encodeBuffer(left.subarray(at, at + block), right.subarray(at, at + block)) : encoder.encodeBuffer(left.subarray(at, at + block));
    if (chunk.length) out.push(new Uint8Array(chunk));
    if (count % 200 === 0) {
      if (shouldStop()) throw Object.assign(new Error("stopped"), { code: "stopped" });
      onProgress(at / left.length);
      await later();
    }
  }
  const end = encoder.flush();
  if (end.length) out.push(new Uint8Array(end));
  return new Blob(out, { type: "audio/mpeg" });
}

export async function codedAudio({ buffer, channels, config, library, muxer: kind, codec, shouldStop, onProgress }) {
  const target = new library.ArrayBufferTarget();
  const muxer = new library.Muxer({ target, audio: { codec, numberOfChannels: channels, sampleRate: buffer.sampleRate }, ...(kind === "mp4" ? { fastStart: "in-memory" } : {}) });
  let failure = null;
  const encoder = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: (error) => { failure = error; } });
  encoder.configure(config);
  const step = buffer.sampleRate;
  try {
    for (let cursor = 0; cursor < buffer.length; cursor += step) {
      if (shouldStop()) throw Object.assign(new Error("stopped"), { code: "stopped" });
      if (failure) throw failure;
      const frames = Math.min(step, buffer.length - cursor);
      const data = new Float32Array(frames * channels);
      for (let channel = 0; channel < channels; channel++) data.set(buffer.getChannelData(channel).subarray(cursor, cursor + frames), channel * frames);
      const piece = new AudioData({ format: "f32-planar", sampleRate: buffer.sampleRate, numberOfFrames: frames, numberOfChannels: channels, timestamp: Math.round((cursor * 1e6) / buffer.sampleRate), data });
      encoder.encode(piece);
      piece.close();
      while (encoder.encodeQueueSize > 8) await new Promise((resolve) => encoder.addEventListener("dequeue", resolve, { once: true }));
      onProgress(cursor / buffer.length);
    }
    await encoder.flush();
    if (failure) throw failure;
  } finally {
    if (encoder.state !== "closed") encoder.close();
  }
  muxer.finalize();
  return new Blob([target.buffer], { type: kind === "mp4" ? "audio/mp4" : "audio/webm" });
}

export function lzw(indices) {
  const out = [];
  let bits = 0, count = 0, size = 9, next = 258;
  const emit = (code) => { bits |= code << count; count += size; while (count >= 8) { out.push(bits & 255); bits >>>= 8; count -= 8; } };
  let dictionary = new Map();
  emit(256);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const key = (prefix << 8) | indices[i];
    const found = dictionary.get(key);
    if (found !== undefined) { prefix = found; continue; }
    emit(prefix);
    if (next === 4096) { emit(256); dictionary = new Map(); size = 9; next = 258; }
    else { if (next >= 1 << size) size++; dictionary.set(key, next++); }
    prefix = indices[i];
  }
  emit(prefix);
  emit(257);
  if (count > 0) out.push(bits & 255);
  return out;
}

export async function gifBlob({ width, height, delay, total, levels, alphaThreshold, frame, onFrame }) {
  const transparent = levels.red * levels.green * levels.blue;
  const bytes = [];
  const word = (value) => bytes.push(value & 255, value >> 8);
  bytes.push(...[..."GIF89a"].map((letter) => letter.charCodeAt(0)));
  word(width); word(height); bytes.push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) {
    const red = Math.floor(i / (levels.green * levels.blue)), green = Math.floor(i / levels.blue) % levels.green, blue = i % levels.blue;
    bytes.push(i < transparent ? Math.round((red * 255) / (levels.red - 1)) : 0, i < transparent ? Math.round((green * 255) / (levels.green - 1)) : 0, i < transparent ? Math.round((blue * 255) / (levels.blue - 1)) : 0);
  }
  bytes.push(0x21, 0xff, 11, ...[..."NETSCAPE2.0"].map((letter) => letter.charCodeAt(0)), 3, 1, 0, 0, 0);
  for (let f = 0; f < total; f++) {
    const pixels = await frame(f);
    const indices = new Uint8Array(width * height);
    for (let p = 0; p < indices.length; p++) {
      const o = p * 4;
      indices[p] = pixels[o + 3] < alphaThreshold ? transparent
        : Math.round((pixels[o] * (levels.red - 1)) / 255) * levels.green * levels.blue + Math.round((pixels[o + 1] * (levels.green - 1)) / 255) * levels.blue + Math.round((pixels[o + 2] * (levels.blue - 1)) / 255);
    }
    bytes.push(0x21, 0xf9, 4, 0x09, delay & 255, delay >> 8, transparent, 0);
    bytes.push(0x2c); word(0); word(0); word(width); word(height); bytes.push(0, 8);
    const data = lzw(indices);
    for (let i = 0; i < data.length; i += 255) { const block = data.slice(i, i + 255); bytes.push(block.length, ...block); }
    bytes.push(0);
    onFrame(f + 1);
    await later();
  }
  bytes.push(0x3b);
  return new Blob([new Uint8Array(bytes)], { type: "image/gif" });
}
