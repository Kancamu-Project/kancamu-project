import { toast, page as pageConfig } from "./config.js";
import { icons } from "./vendor/js/icons.js";

export const text = (key, ...values) => chrome.i18n.getMessage(key.replace(/[^\w]/g, "_"), values.map(String)) || key;
export const $ = (id) => document.getElementById(id);
export const creator = { name: "Extmu", version: chrome.runtime.getManifest().version };
export const language = chrome.i18n.getUILanguage();
export const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
export const element = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
};

document.documentElement.lang = language;
document.documentElement.dir = chrome.i18n.getMessage("@@bidi_dir");
document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
const style = document.createElement("style");
style.textContent = `:root{${Object.entries(icons).map(([name, svg]) => `--icon-${name}:url("data:image/svg+xml,${encodeURIComponent(svg)}");`).join("")}}`;
document.head.append(style);
for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = text(node.dataset.i18n);
for (const node of document.querySelectorAll("[data-i18n-title]")) node.title = text(node.dataset.i18nTitle);
for (const node of document.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label", text(node.dataset.i18nLabel));
for (const node of document.querySelectorAll("[data-i18n-placeholder]")) node.placeholder = text(node.dataset.i18nPlaceholder);

export const send = (message) => new Promise((resolve, reject) => {
  chrome.runtime.sendMessage(message, (reply) => {
    if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
    if (reply?.error) return reject(new Error(reply.error));
    resolve(reply?.value);
  });
});

function extractPage(mainChars) {
  const main = [...document.querySelectorAll("article, main, [role=main]")].find((node) => node.innerText.length >= mainChars);
  const root = main ?? document.body;
  return { title: document.title, language: document.documentElement.lang, text: (root?.innerText ?? "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() };
}

export async function readPage(tabId) {
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, func: extractPage, args: [pageConfig.mainChars] }).catch(() => { throw new Error("unreadable"); });
  return result;
}

export function notice() {
  const list = element("div", "shared-toasts");
  list.setAttribute("popover", "manual");
  list.setAttribute("role", "status");
  list.setAttribute("aria-live", "polite");
  document.body.append(list);
  return {
    show(message, kind = "success") {
      const note = element("div", `shared-toast ${kind}`);
      note.append(element("span", "shared-toast-icon"), element("span", "shared-toast-text", message));
      list.append(note);
      if (list.matches(":popover-open")) list.hidePopover();
      list.showPopover();
      setTimeout(() => {
        note.remove();
        if (!list.children.length && list.matches(":popover-open")) list.hidePopover();
      }, kind === "error" || kind === "warning" ? toast.longMs : toast.ms);
    },
  };
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${number.format(bytes)} B`;
  if (bytes < 1048576) return `${number.format(bytes / 1024)} KB`;
  return `${number.format(bytes / 1048576)} MB`;
}

export const formatTime = (milliseconds) => (milliseconds === null || milliseconds === undefined || milliseconds < 0 ? "" : milliseconds < 1000 ? `${number.format(Math.round(milliseconds))} ms` : `${number.format(milliseconds / 1000)} s`);

export const addressOf = (url) => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

export function save(name, blob) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export function debounce() {
  const timers = {};
  return (key, work, delay = 120) => {
    if (!timers[key]) timers[key] = setTimeout(() => { timers[key] = 0; work(); }, delay);
  };
}

export async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.id ?? null;
}
