import { filterKeys, typeGroups, extensionSchemes } from "./config.js";

const sizeOf = (text) => {
  const match = /^(\d+(?:\.\d+)?)([kKmM]?)$/.exec(text);
  if (!match) return NaN;
  return Number(match[1]) * ({ "": 1, k: 1024, m: 1048576 }[match[2].toLowerCase()]);
};

const addressOf = (url) => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

const base = (host) => host.split(".").slice(-2).join(".");

function wildcard(pattern) {
  const source = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${source}$`, "i");
}

function keyed(key, value, entry) {
  const address = addressOf(entry.url);
  const text = value.toLowerCase();
  if (key === "domain") return !!address && wildcard(value).test(address.hostname);
  if (key === "method") return entry.method.toLowerCase() === text;
  if (key === "status-code") return String(entry.status) === value;
  if (key === "mime-type") return (entry.mimeType ?? "").toLowerCase().includes(text);
  if (key === "scheme") return !!address && address.protocol.replace(":", "") === text;
  if (key === "larger-than") return (entry.size ?? 0) > sizeOf(value);
  if (key === "is") {
    if (text === "running") return !entry.done;
    if (text === "from-cache") return !!entry.fromCache;
    if (text === "service-worker-intercepted") return entry.cache === "serviceworker";
    if (text === "redirect") return entry.status >= 300 && entry.status < 400;
    return false;
  }
  if (key === "has-response-header") return (entry.headers ?? []).includes(text);
  if (key === "resource-type") return entry.resourceType.toLowerCase() === text;
  return false;
}

function token(raw) {
  const negate = raw.startsWith("-") && raw.length > 1;
  const body = negate ? raw.slice(1) : raw;
  const colon = body.indexOf(":");
  const key = colon > 0 ? body.slice(0, colon).toLowerCase() : "";
  let test;
  if (filterKeys.includes(key) && body.length > colon + 1) {
    const value = body.slice(colon + 1);
    test = (entry) => keyed(key, value, entry);
  } else if (/^\/.+\/$/.test(body)) {
    let pattern;
    try {
      pattern = new RegExp(body.slice(1, -1), "i");
    } catch {
      pattern = null;
    }
    test = (entry) => (pattern ? pattern.test(entry.url) : false);
  } else {
    const text = body.toLowerCase();
    test = (entry) => `${entry.url} ${entry.method} ${entry.mimeType ?? ""}`.toLowerCase().includes(text);
  }
  return negate ? (entry) => !test(entry) : test;
}

export function createFilter({ text, types, status, invert, hideData, hideExtensions, thirdParty }, context, groups) {
  const tokens = text.trim().split(/\s+/).filter(Boolean).map(token);
  const chosen = typeGroups.filter((group) => types.has(group.id) && group.id !== "all");
  const known = typeGroups.flatMap((group) => group.types ?? []);
  const typeTest = (entry) => {
    if (!chosen.length) return true;
    return chosen.some((group) => {
      if (group.mime) return (entry.mimeType ?? "").toLowerCase() === group.mime;
      if (group.types.length) return group.types.includes(entry.resourceType);
      return !known.includes(entry.resourceType) && !typeGroups.some((other) => other.mime && (entry.mimeType ?? "").toLowerCase() === other.mime);
    });
  };
  const range = groups.find((group) => group.id === status);
  const page = addressOf(context.url ?? "");
  return (entry) => {
    const address = addressOf(entry.url);
    let pass = tokens.every((test) => test(entry)) && typeTest(entry);
    if (range?.failed) pass = pass && (entry.failed || entry.status >= 400);
    else if (range?.from) pass = pass && entry.status >= range.from && entry.status <= range.to;
    if (invert) pass = !pass;
    if (hideData && entry.url.startsWith("data:")) return false;
    if (hideExtensions && extensionSchemes.includes(address?.protocol)) return false;
    if (thirdParty && page && address && base(address.hostname) === base(page.hostname)) return false;
    return pass;
  };
}
