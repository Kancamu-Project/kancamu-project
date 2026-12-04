const BOM = "﻿";

export function decode(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes.subarray(2)), bom: false };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes.subarray(2)), bom: false };
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return { text: new TextDecoder("utf-8").decode(bytes.subarray(3)), bom: true };
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), bom: false };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(bytes), bom: false };
  }
}

export const looksBinary = (buffer, probe) => new Uint8Array(buffer, 0, Math.min(buffer.byteLength, probe)).includes(0);

export const encode = (text, bom) => new Blob([bom ? BOM : "", text], { type: "text/plain;charset=utf-8" });

export const canPickFiles = () => "showOpenFilePicker" in window && "showSaveFilePicker" in window;
export const canPickFolder = () => "showDirectoryPicker" in window;

export const validName = (name) => !!name && name !== "." && name !== ".." && !/[\\/:*?"<>|\u0000-\u001f]/.test(name) && !/[. ]$/.test(name);

async function aborted(work) {
  try {
    return await work();
  } catch (error) {
    if (error.name === "AbortError") return null;
    throw error;
  }
}

export const pickFiles = (types) => aborted(async () => {
  const handles = await window.showOpenFilePicker({ multiple: true, types: [types] });
  return Promise.all(handles.map(async (handle) => ({ handle, file: await handle.getFile() })));
});

export const pickSaveHandle = (name, types) => aborted(() => window.showSaveFilePicker({ suggestedName: name, types: [types] }));

export const pickFolder = () => aborted(() => window.showDirectoryPicker({ mode: "readwrite" }));

export async function writeHandle(handle, blob) {
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
}

export async function allowed(handle, request = true) {
  const options = { mode: "readwrite" };
  if ((await handle.queryPermission(options)) === "granted") return true;
  return request && (await handle.requestPermission(options)) === "granted";
}
