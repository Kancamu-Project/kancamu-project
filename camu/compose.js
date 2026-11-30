export const toBlob = (canvas, mime, quality) => new Promise((resolve) => canvas.toBlob(resolve, mime, quality));

export function snapshot({ source, width, height, mirror }) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d");
  if (mirror) {
    context.translate(width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(source, 0, 0, width, height);
  return canvas;
}

export async function strip(blobs, { background, margin, mime, quality }) {
  const frames = await Promise.all(blobs.map((blob) => createImageBitmap(blob)));
  const width = Math.max(...frames.map((frame) => frame.width));
  const gap = Math.round(width * margin);
  const height = frames.reduce((sum, frame) => sum + frame.height, 0) + gap * (frames.length + 1);
  const canvas = Object.assign(document.createElement("canvas"), { width: width + gap * 2, height });
  const context = canvas.getContext("2d");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  let top = gap;
  for (const frame of frames) {
    context.drawImage(frame, gap + (width - frame.width) / 2, top);
    top += frame.height + gap;
    frame.close();
  }
  return toBlob(canvas, mime, quality);
}

export async function timelapse(blobs, { fps, type, bits, progress }) {
  const first = await createImageBitmap(blobs[0]);
  const canvas = Object.assign(document.createElement("canvas"), { width: first.width, height: first.height });
  first.close();
  const context = canvas.getContext("2d");
  const options = { mimeType: type.mime };
  if (bits) options.videoBitsPerSecond = bits;
  const recorder = new MediaRecorder(canvas.captureStream(fps), options);
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => event.data.size && chunks.push(event.data));
  const stopped = new Promise((resolve) => recorder.addEventListener("stop", resolve));
  recorder.start();
  for (const [index, blob] of blobs.entries()) {
    const frame = await createImageBitmap(blob);
    context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    frame.close();
    progress?.((index + 1) / blobs.length);
    await new Promise((resolve) => setTimeout(resolve, 1000 / fps));
  }
  recorder.stop();
  await stopped;
  return new Blob(chunks, { type: type.mime.split(";")[0] });
}

export async function pngOf(blob) {
  if (blob.type === "image/png") return blob;
  const frame = await createImageBitmap(blob);
  const canvas = Object.assign(document.createElement("canvas"), { width: frame.width, height: frame.height });
  canvas.getContext("2d").drawImage(frame, 0, 0);
  frame.close();
  return toBlob(canvas, "image/png");
}
