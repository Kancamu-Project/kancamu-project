import { toolsmu, i18n, popups, account, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);

const { element, landingCards, landingSteps, landingFaq } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "main", "hero-install", "hero-systems", "hero-command", "hero-copy", "hero-running", "hero-tools", "hero-badge", "terminal-body", "features", "steps", "live", "live-off", "tools", "tools-rows", "apps", "apps-rows", "commands-rows", "faq", "cta-copy", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { poll, systems, features, steps, commands, faq } = i18n.data;
const say = components.status(els.status);
const state = { info: null, looked: false, busy: new Set(), system: toolsmu.unix ? "unix" : "windows" };
let timer = 0;

async function ask(path, method = "GET", timeout = poll.timeoutMs) {
  const response = await fetch(`${toolsmu.url}${path}`, { method, signal: AbortSignal.timeout(timeout) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? String(response.status));
  return body;
}

async function look() {
  let info = null;
  try {
    const body = await ask("/ping");
    info = body.name === toolsmu.name ? body : null;
  } catch {
    info = null;
  }
  const changed = JSON.stringify(info) !== JSON.stringify(state.info) || !state.looked;
  state.info = info;
  state.looked = true;
  if (changed) render();
}

function schedule() {
  clearTimeout(timer);
  if (document.hidden) return;
  timer = setTimeout(async () => {
    await look();
    schedule();
  }, poll.ms);
}

function stateOf(item) {
  if (item.running) return { key: "state.running", on: true };
  return item.installed ? { key: "state.installed", on: true } : { key: "state.missing", on: false };
}

function button(label, className, onClick, busy) {
  const node = element("button", className);
  node.type = "button";
  if (busy) {
    node.disabled = true;
    node.append(element("span", "spinner"));
  }
  node.append(element("span", "", label));
  node.addEventListener("click", onClick);
  return node;
}

async function run(item, steps) {
  state.busy.add(item.id);
  render();
  try {
    for (const [path, timeout] of steps) await ask(path, "POST", timeout);
    popups.toast(tr(steps.some(([path]) => path.startsWith("/run/")) ? "toast.opened" : "toast.installed", { name: item.name ?? item.id }), { kind: "success" });
  } catch (error) {
    popups.toast(tr("toast.failed", { name: item.name ?? item.id, message: error.message }), { kind: "error" });
  } finally {
    state.busy.delete(item.id);
    await look();
  }
}

function row(item, text, actions) {
  const node = element("div", "row");
  const body = element("div", "row-body");
  body.append(element("span", "row-name", item.name ?? item.id));
  if (text) body.append(element("span", "row-text", text));
  const status = stateOf(item);
  const label = element("span", `row-state${status.on ? " on" : ""}`, tr(status.key));
  const box = element("div", "row-actions");
  box.append(...actions);
  node.append(body, label, box);
  return node;
}

function toolRow(item) {
  const busy = state.busy.has(item.id);
  const text = i18n.ui[`tool.${item.id}`] ? tr(`tool.${item.id}`) : item.description;
  const actions = item.installed ? [] : [button(tr("action.install"), "", () => run(item, [[`/install/${item.id}`, poll.actionMs]]), busy)];
  return row(item, text, actions);
}

function appRow(item) {
  const busy = state.busy.has(item.id);
  const open = [`/run/${item.id}`, poll.timeoutMs * 4];
  const steps = item.installed ? [open] : [[`/install/${item.id}`, poll.actionMs], open];
  return row(item, item.description, [button(tr(item.installed ? "action.open" : "action.installOpen"), item.installed ? "" : "primary", () => run(item, steps), busy)]);
}

function render() {
  const { info } = state;
  els.heroBadge.classList.toggle("on", !!info);
  els.heroBadge.textContent = !state.looked ? tr("status.looking") : info ? tr("status.running", { version: info.version }) : tr("status.off");
  els.heroInstall.classList.toggle("hidden", !!info);
  els.heroRunning.classList.toggle("hidden", !info);
  els.liveOff.classList.toggle("hidden", !!info);
  els.tools.classList.toggle("hidden", !info?.tools?.length);
  els.apps.classList.toggle("hidden", !info?.apps?.length);
  els.toolsRows.replaceChildren(...(info?.tools ?? []).map(toolRow));
  els.appsRows.replaceChildren(...(info?.apps ?? []).map(appRow));
  say(info ? tr("footer.running", { version: info.version, address: new URL(toolsmu.url).host }) : state.looked ? tr("footer.off") : "");
}

const commandOf = () => toolsmu.commands[state.system];

function renderSystems() {
  els.heroSystems.replaceChildren(...systems.map(({ id, label }) => {
    const node = element("button", id === state.system ? "on" : "", tr(label));
    node.type = "button";
    node.addEventListener("click", () => {
      state.system = id;
      renderSystems();
      renderStatic();
    });
    return node;
  }));
  els.heroCommand.replaceChildren(element("pre", "", commandOf()));
}

function renderStatic() {
  const command = commandOf();
  const prompt = systems.find(({ id }) => id === state.system).prompt;
  els.features.replaceChildren(...landingCards(features, tr));
  els.steps.replaceChildren(...landingSteps(steps, tr));
  els.commandsRows.replaceChildren(...commands.map(({ command, text }) => {
    const node = element("div", "row command-row");
    node.append(element("span", "command", command), element("span", "row-text", tr(text)));
    return node;
  }));
  els.faq.replaceChildren(...landingFaq(faq, tr));
  els.terminalBody.replaceChildren(
    ...[
      [["terminal-prompt", prompt], ["", command]],
      [["terminal-ok", tr("terminal.output")]],
      [["terminal-prompt", prompt], ["", "mu status"]],
    ].map((parts) => {
      const line = element("div", "terminal-line");
      line.dir = "ltr";
      line.append(...parts.map(([className, text]) => element("span", className, text)));
      return line;
    }),
  );
}

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(commandOf());
    popups.toast(tr("copied"));
  } catch (error) {
    popups.toast(error.message, { kind: "error" });
  }
}

els.heroCommand.dir = "ltr";
els.heroCopy.addEventListener("click", copyCommand);
els.ctaCopy.addEventListener("click", copyCommand);
els.heroTools.addEventListener("click", () => els.live.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return clearTimeout(timer);
  look().then(schedule);
});
i18n.onChange(() => {
  renderSystems();
  renderStatic();
  render();
});
renderSystems();
renderStatic();
render();
account.bind(els.accountButton);

function begin() {
  look().then(schedule);
}

const starter = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  starter.disconnect();
  begin();
});
if (els.main.getClientRects().length) begin();
else starter.observe(els.main);
