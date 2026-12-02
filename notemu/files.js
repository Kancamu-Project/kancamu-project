const BOM = "﻿";

export function decode(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(bytes.subarray(2)), encoding: "utf-8" };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(bytes.subarray(2)), encoding: "utf-8" };
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return { text: new TextDecoder("utf-8").decode(bytes.subarray(3)), encoding: "utf-8-bom" };
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8" };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(bytes), encoding: "utf-8" };
  }
}

export function detectLineEnding(text, endings, fallback) {
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const lf = (text.match(/\n/g) ?? []).length - crlf;
  const cr = (text.match(/\r/g) ?? []).length - crlf;
  const best = [["\r\n", crlf], ["\n", lf], ["\r", cr]].sort((first, second) => second[1] - first[1])[0];
  return best[1] > 0 ? endings.find((ending) => ending.value === best[0]).id : fallback;
}

export const normalize = (text) => text.replace(/\r\n?/g, "\n");

export function encode(text, endingValue, bom) {
  const converted = text.replace(/\n/g, endingValue);
  return new Blob([bom ? BOM : "", converted], { type: "text/plain;charset=utf-8" });
}

export const canPick = () => "showOpenFilePicker" in window && "showSaveFilePicker" in window;

export async function pickFiles(types) {
  try {
    const handles = await window.showOpenFilePicker({ multiple: true, types: [types] });
    return Promise.all(handles.map(async (handle) => ({ handle, file: await handle.getFile() })));
  } catch (error) {
    if (error.name === "AbortError") return [];
    throw error;
  }
}

export async function pickSaveHandle(name, types) {
  try {
    return await window.showSaveFilePicker({ suggestedName: name, types: [types] });
  } catch (error) {
    if (error.name === "AbortError") return null;
    throw error;
  }
}

export async function writeHandle(handle, blob) {
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
}

export async function allowed(handle) {
  const options = { mode: "readwrite" };
  if ((await handle.queryPermission(options)) === "granted") return true;
  return (await handle.requestPermission(options)) === "granted";
}
