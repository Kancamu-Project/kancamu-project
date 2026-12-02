const lines = (headers) => Object.entries(headers ?? {}).flatMap(([name, value]) => String(value).split("\n").map((part) => [name, part]));
const sendable = (entry) => lines(entry.requestHeaders).filter(([name]) => !name.startsWith(":"));
const header = (entry, wanted) => sendable(entry).find(([name]) => name.toLowerCase() === wanted)?.[1];

export const headersText = (headers) => lines(headers).map(([name, value]) => `${name}: ${value}`).join("\n");

export function curlBash(entry) {
  const quote = (text) => `'${String(text).replaceAll("'", "'\\''")}'`;
  const parts = [`curl ${quote(entry.url)}`];
  if (entry.method !== "GET") parts.push(`-X ${entry.method}`);
  for (const [name, value] of sendable(entry)) parts.push(`-H ${quote(`${name}: ${value}`)}`);
  if (entry.postData !== undefined) parts.push(`--data-raw ${quote(entry.postData)}`);
  return parts.join(" \\\n  ");
}

export function curlCmd(entry) {
  const quote = (text) => `"${String(text).replace(/[\\"]/g, "\\$&").replace(/[%^&|<>]/g, "^$&").replace(/\r?\n/g, '"^\r\n\r\n"')}"`;
  const parts = [`curl ${quote(entry.url)}`];
  if (entry.method !== "GET") parts.push(`-X ${entry.method}`);
  for (const [name, value] of sendable(entry)) parts.push(`-H ${quote(`${name}: ${value}`)}`);
  if (entry.postData !== undefined) parts.push(`--data-raw ${quote(entry.postData)}`);
  return parts.join(" ^\r\n  ");
}

export function powershell(entry) {
  const quote = (text) => `"${String(text).replace(/[`"$]/g, "`$&").replace(/\r?\n/g, "`r`n")}"`;
  const parts = ["Invoke-WebRequest -UseBasicParsing", `-Uri ${quote(entry.url)}`];
  if (entry.method !== "GET") parts.push(`-Method ${quote(entry.method)}`);
  const rest = sendable(entry).filter(([name]) => name.toLowerCase() !== "content-type");
  if (rest.length) parts.push(`-Headers @{\n${rest.map(([name, value]) => `    ${quote(name)}=${quote(value)}`).join("\n")}\n  }`);
  const type = header(entry, "content-type");
  if (type) parts.push(`-ContentType ${quote(type)}`);
  if (entry.postData !== undefined) parts.push(`-Body ${quote(entry.postData)}`);
  return parts.join(" `\n  ");
}

function request(entry, extra) {
  const headers = Object.fromEntries(sendable(entry));
  const init = { headers, ...(entry.postData !== undefined ? { body: entry.postData } : {}), method: entry.method, ...extra };
  return `fetch(${JSON.stringify(entry.url)}, ${JSON.stringify(init, null, 2)});`;
}

export const fetchCode = (entry) => request(entry, { mode: "cors", credentials: "include" });
export const nodeFetch = (entry) => request(entry, {});

export const allCurl = (entries) => entries.map(curlBash).join("\n\n");
