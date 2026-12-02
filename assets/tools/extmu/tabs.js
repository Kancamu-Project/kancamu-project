import { $ } from "./common.js";

const TABS = ["network", "media", "summary", "translate"];
const saved = (await chrome.storage.local.get("tab")).tab;

function show(name) {
  for (const button of $("tabs").children) button.classList.toggle("on", button.value === name);
  for (const id of TABS) $(`${id}-panel`).classList.toggle("hidden", id !== name);
  chrome.storage.local.set({ tab: name });
  document.dispatchEvent(new CustomEvent("tabchange", { detail: name }));
}

$("tabs").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) show(button.value);
});
show(TABS.includes(saved) ? saved : TABS[0]);
