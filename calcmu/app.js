import { i18n, popups, account, settings, urlState, components } from "../assets/js/shared.js";
import appData from "./data.js";
import { createEvaluator, CalcError } from "./evaluate.js";

await i18n.load(appData);
i18n.selects();

const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "views", "previous", "memory-mark", "angle-button", "copy-button", "expression", "result", "keypad", "history-clear", "history-list", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { aliases, shortcuts, modes, angles, limits, settings: { defaults } } = i18n.data;
const HISTORY_KEY = "calcmu.history";
const preferences = () => settings.get("calcmu", defaults);
const keep = (patch) => settings.set("calcmu", { ...preferences(), ...patch });
const evaluator = createEvaluator(i18n.data);
const say = components.status(els.status);
const toast = (text, kind) => popups.toast(text, kind ? { kind } : undefined);
const angleOf = () => angles.find((item) => item.id === preferences().angle) ?? angles[0];

const loadHistory = () => {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(list) ? list.filter((item) => typeof item?.expression === "string" && typeof item?.result === "string") : [];
  } catch {
    return [];
  }
};
const saveHistory = () => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
  } catch {}
};

const state = {
  mode: modes.some((mode) => mode.id === urlState.get("mode")) ? urlState.get("mode") : (modes.find((mode) => mode.id === preferences().mode) ?? modes[0]).id,
  fresh: false,
  value: null,
  ans: 0,
  memory: null,
  history: loadHistory(),
  keys: new Map(),
};

const modeOf = () => modes.find((mode) => mode.id === state.mode);
const raw = (value) => String(Number(value.toPrecision(preferences().precision)));
const format = (value) => {
  const rounded = Number(value.toPrecision(preferences().precision));
  const size = Math.abs(rounded);
  if (size !== 0 && (size >= limits.exponentAbove || size < limits.exponentBelow)) return rounded.toExponential();
  return rounded.toLocaleString("en-US", { useGrouping: preferences().grouping, maximumFractionDigits: 20 });
};
const context = () => ({ radians: angleOf().radians, ans: state.ans });
const messageOf = (error) => tr(error instanceof CalcError ? `error.${error.code}` : "error.syntax");

const continuing = new Set();
for (const mode of modes) for (const key of mode.rows.flat()) if (key.continues) for (const character of [key.insert[0], aliases[key.insert[0]]]) if (character) continuing.add(character);

function update() {
  try {
    state.value = evaluator(els.expression.value, context());
  } catch {
    state.value = null;
  }
  els.result.textContent = state.value === null ? "" : format(state.value);
  els.copyButton.disabled = state.value === null;
}

function setExpression(text, { fresh = false } = {}) {
  els.expression.value = text;
  els.expression.setSelectionRange(text.length, text.length);
  state.fresh = fresh;
  update();
}

function insert(text, continues) {
  if (state.fresh && !continues) els.expression.value = "";
  state.fresh = false;
  els.expression.focus({ preventScroll: true });
  const { selectionStart, selectionEnd } = els.expression;
  els.expression.setRangeText(text, selectionStart, selectionEnd, "end");
  update();
}

function evaluateNow() {
  try {
    return evaluator(els.expression.value, context());
  } catch (error) {
    toast(messageOf(error), "error");
    say(messageOf(error));
    return undefined;
  }
}

function remember(expression, result) {
  const limit = preferences().historyLimit;
  state.history = limit > 0 ? [{ expression, result }, ...state.history].slice(0, limit) : [];
  saveHistory();
  renderHistory();
}

function drawMemory() {
  els.memoryMark.classList.toggle("hidden", state.memory === null);
}

function changeMemory(sign) {
  const value = evaluateNow();
  if (value === undefined || value === null) return;
  state.memory = (state.memory ?? 0) + sign * value;
  drawMemory();
  say(tr("status.memory", { value: format(state.memory) }));
}

const actions = {
  equals() {
    const text = els.expression.value;
    const value = evaluateNow();
    if (value === undefined || value === null) return;
    const result = raw(value);
    els.previous.textContent = `${text} =`;
    state.ans = value;
    remember(text, result);
    setExpression(result, { fresh: true });
    say(tr("status.result", { expression: text, result: format(value) }));
  },
  clear() {
    els.previous.textContent = "";
    setExpression("");
    say(tr("status.ready"));
  },
  backspace() {
    state.fresh = false;
    els.expression.focus({ preventScroll: true });
    const { selectionStart, selectionEnd } = els.expression;
    if (selectionStart !== selectionEnd) els.expression.setRangeText("", selectionStart, selectionEnd, "end");
    else if (selectionStart > 0) els.expression.setRangeText("", selectionStart - 1, selectionStart, "end");
    update();
  },
  negate() {
    const text = els.expression.value.trim();
    if (!text) return;
    state.fresh = false;
    setExpression(/^-?[\d.]+$/.test(text) ? (text.startsWith("-") ? text.slice(1) : `-${text}`) : `-(${text})`);
  },
  memoryClear() {
    state.memory = null;
    drawMemory();
    say(tr("status.memoryEmpty"));
  },
  memoryRecall() {
    if (state.memory === null) return say(tr("status.memoryEmpty"));
    insert(raw(state.memory), false);
    say(tr("status.memory", { value: format(state.memory) }));
  },
  memoryAdd: () => changeMemory(1),
  memorySubtract: () => changeMemory(-1),
};

function press(key) {
  if (key.action) actions[key.action]();
  else insert(key.insert, Boolean(key.continues));
  els.expression.focus({ preventScroll: true });
}

function renderKeypad() {
  const mode = modeOf();
  state.keys = new Map();
  els.keypad.parentElement.style.setProperty("--columns", mode.columns);
  els.keypad.replaceChildren(...mode.rows.flat().map((key) => {
    state.keys.set(key.id, key);
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.key = key.id;
    button.className = `key ${key.kind}${key.kind === "equals" ? " primary" : ""}`;
    button.textContent = key.label;
    if (key.title) {
      button.title = tr(key.title);
      button.setAttribute("aria-label", tr(key.title));
    }
    return button;
  }));
}
els.keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-key]");
  if (button) press(state.keys.get(button.dataset.key));
});

function renderTabs() {
  const buttons = modes.map((mode) => Object.assign(document.createElement("button"), { type: "button", textContent: tr(`tab.${mode.id}`) }));
  buttons.forEach((button, index) => button.setAttribute("value", modes[index].id));
  const tabs = components.make("tabs", { value: state.mode }, buttons);
  tabs.addEventListener("change", (event) => {
    state.mode = event.detail.value;
    urlState.set({ mode: state.mode });
    keep({ mode: state.mode });
    renderKeypad();
    els.expression.focus({ preventScroll: true });
  });
  els.views.replaceChildren(tabs);
}

function renderAngle() {
  const unit = tr(`angle.${angleOf().id}`);
  els.angleButton.textContent = unit;
  els.angleButton.title = tr("angle.toggle", { unit });
  els.angleButton.setAttribute("aria-label", els.angleButton.title);
}
els.angleButton.addEventListener("click", () => {
  const next = angles[(angles.indexOf(angleOf()) + 1) % angles.length];
  keep({ angle: next.id });
  renderAngle();
  update();
  els.expression.focus({ preventScroll: true });
});

function renderHistory() {
  els.historyClear.disabled = !state.history.length;
  if (!state.history.length) {
    els.historyList.replaceChildren(Object.assign(document.createElement("span"), { className: "history-empty", textContent: tr("history.empty") }));
    return;
  }
  els.historyList.replaceChildren(...state.history.map((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-item";
    button.title = tr("history.use", { expression: item.expression });
    button.append(
      Object.assign(document.createElement("span"), { className: "history-expression", textContent: item.expression }),
      Object.assign(document.createElement("span"), { className: "history-result", textContent: `= ${format(Number(item.result))}` }),
    );
    button.addEventListener("click", () => {
      els.previous.textContent = "";
      setExpression(item.expression);
      els.expression.focus({ preventScroll: true });
    });
    return button;
  }));
}
els.historyClear.addEventListener("click", async () => {
  if (!(await popups.ask({ title: tr("history.clearTitle"), text: tr("history.clearText") }))) return;
  state.history = [];
  saveHistory();
  renderHistory();
});

els.copyButton.addEventListener("click", async () => {
  if (state.value === null) return;
  try {
    await navigator.clipboard.writeText(raw(state.value));
    toast(tr("toast.copied"));
  } catch (error) {
    toast(error.message, "error");
  }
});

els.expression.addEventListener("input", () => {
  state.fresh = false;
  update();
});
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (event.target.closest("button, select, dialog, input:not(#expression), textarea")) return;
  const action = shortcuts[event.key];
  if (action) {
    event.preventDefault();
    actions[action]();
    return;
  }
  if (event.key.length !== 1) return;
  if (document.activeElement !== els.expression) els.expression.focus({ preventScroll: true });
  if (state.fresh && !continuing.has(event.key)) els.expression.value = "";
  state.fresh = false;
});

settings.onChange("calcmu", defaults, () => {
  renderAngle();
  update();
  renderHistory();
});

account.bind(els.accountButton);
$("header").querySelector(".logo").after(els.views);

function renderTexts() {
  renderTabs();
  renderKeypad();
  renderAngle();
  renderHistory();
  drawMemory();
  update();
  say(tr("status.ready"));
}
i18n.onChange(renderTexts);
renderTexts();
els.expression.focus({ preventScroll: true });
