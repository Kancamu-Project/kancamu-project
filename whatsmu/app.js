import { toolsmu, i18n, popups, settings, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);
i18n.selects();

const { element, icon } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "chat-search", "chats", "logout-button", "main", "link", "conversation", "chat-title", "thread-area", "thread", "composer", "message-input",
  "send-button", "empty-state", "offline-button", "status",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, limits, kinds, kindIcons, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
const drawer = components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("whatsmu", defaults);
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const state = {
  phase: "connecting",
  seq: 0,
  summary: { status: "starting", qr: "", code: "", error: "", me: "", chats: [] },
  query: "",
  active: "",
  conversation: null,
  phoneMode: false,
  phoneValue: "",
  linkKey: "",
  threadKey: "",
  threadRun: 0,
};

async function request(path, { method = "GET", body, timeout = api.requestMs } = {}) {
  const url = new URL(`/${api.name}${path}`, toolsmu.url);
  const options = { method, signal: AbortSignal.timeout(timeout) };
  if (body !== undefined) Object.assign(options, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const response = await fetch(url, options);
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(answer.error ?? String(response.status));
  return answer;
}

const initials = (name) => [...name.replace(/[^\p{L}\p{N}\s]/gu, "").trim().split(/\s+/).slice(0, 2).map((word) => word[0] ?? "").join("")].join("").toUpperCase() || "#";
const hue = (text) => [...text].reduce((total, letter) => (total * 31 + letter.codePointAt(0)) % 360, 7);
const clock = (seconds) => new Intl.DateTimeFormat(i18n.lang, { timeStyle: "short" }).format(new Date(seconds * 1000));
const dayOf = (seconds) => new Date(seconds * 1000).toDateString();
const dayLabel = (seconds) => new Intl.DateTimeFormat(i18n.lang, { dateStyle: "medium" }).format(new Date(seconds * 1000));
const stamp = (seconds) => (dayOf(seconds) === new Date().toDateString() ? clock(seconds) : new Intl.DateTimeFormat(i18n.lang, { dateStyle: "short" }).format(new Date(seconds * 1000)));
const kindName = (kind) => tr(`kind.${kinds.includes(kind) ? kind : "other"}`);

function avatarOf(name, jid) {
  const avatar = element("span", "avatar", initials(name));
  avatar.style.setProperty("--hue", hue(jid));
  avatar.setAttribute("slot", "media");
  return avatar;
}

function previewOf(chat) {
  const last = chat.last;
  if (!last) return "";
  const body = last.kind === "text" ? last.text : [kindName(last.kind), last.text].filter(Boolean).join(": ");
  const who = last.fromMe ? tr("you") : chat.group ? last.sender : "";
  return who ? `${who}: ${body}` : body;
}

function chatRow(chat) {
  const side = element("span", "chat-side");
  side.setAttribute("slot", "actions");
  side.append(element("span", "chat-time", chat.time ? stamp(chat.time) : ""));
  if (chat.unread) side.append(element("span", "badge success", i18n.number(chat.unread)));
  const row = components.make("item", { heading: chat.name, description: previewOf(chat), role: "button", tabindex: "0" }, [avatarOf(chat.name, chat.jid), side]);
  row.classList.toggle("on", chat.jid === state.active);
  row.dataset.jid = chat.jid;
  row.addEventListener("click", () => openChat(chat.jid));
  row.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openChat(chat.jid);
    }
  });
  return row;
}

function renderChats() {
  const query = state.query.trim().toLowerCase();
  const all = state.summary.chats;
  const shown = all.filter((chat) => !query || chat.name.toLowerCase().includes(query)).slice(0, limits.listChats);
  if (!shown.length) {
    const none = element("div", "chats-none");
    none.append(element("span", "chats-none-title", tr(all.length ? "chats.none" : "chats.empty")));
    if (!all.length) none.append(element("span", "chats-none-text", tr("chats.emptyText")));
    els.chats.replaceChildren(none);
    return;
  }
  els.chats.replaceChildren(...shown.map(chatRow));
}

function renderLink() {
  const { qr, code } = state.summary;
  const key = [qr.length, code, state.phoneMode].join("|");
  if (key === state.linkKey && els.link.firstChild) return;
  state.linkKey = key;
  const card = element("div", "link-card");
  card.append(element("h2", "link-title", tr("link.title")));
  if (state.phoneMode) {
    const form = element("form", "link-form");
    const input = element("input", "");
    Object.assign(input, { type: "tel", value: state.phoneValue, placeholder: tr("link.phone"), autocomplete: "tel", inputMode: "tel" });
    input.setAttribute("aria-label", tr("link.phone"));
    input.addEventListener("input", () => { state.phoneValue = input.value; });
    const get = element("button", "primary");
    get.type = "submit";
    get.append(element("span", "", tr("link.getCode")));
    form.append(input, get);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      get.disabled = true;
      try {
        await request("/pair", { method: "POST", body: { phone: state.phoneValue } });
      } catch (error) {
        popups.toast(tr("link.failed", { message: error.message }), { kind: "error" });
      }
      get.disabled = false;
    });
    card.append(form);
    if (code) {
      card.append(element("p", "link-step", tr("link.codeText")), element("div", "link-code", code));
    }
    const back = element("button", "ghost");
    back.type = "button";
    back.append(element("span", "", tr("link.useQr")));
    back.addEventListener("click", () => { state.phoneMode = false; renderLink(); });
    card.append(back);
  } else {
    const picture = element("div", "qr");
    picture.setAttribute("role", "img");
    picture.setAttribute("aria-label", tr("link.qr.label"));
    if (qr) picture.style.backgroundImage = `url("data:image/svg+xml;utf8,${encodeURIComponent(qr)}")`;
    else picture.append(element("span", "qr-wait", tr("link.waiting")));
    const steps = element("ol", "link-steps");
    for (const number of [1, 2, 3]) steps.append(element("li", "", tr(`link.step${number}`)));
    const phone = element("button", "ghost");
    phone.type = "button";
    phone.append(element("span", "", tr("link.number")));
    phone.addEventListener("click", () => { state.phoneMode = true; renderLink(); });
    card.append(picture, steps, phone);
  }
  card.append(element("p", "link-warning", tr("link.warning")));
  els.link.replaceChildren(card);
}

function bubbleOf(message, group) {
  const content = [];
  if (message.kind !== "text") {
    const line = element("span", "kind-line");
    line.append(icon(kindIcons[message.kind] ?? kindIcons.other), element("span", "", kindName(message.kind)));
    content.push(line);
  }
  if (message.text) content.push(element("span", "message-text", message.text));
  return components.make("message", {
    end: message.fromMe,
    bubble: message.fromMe ? "filled" : null,
    heading: group && !message.fromMe ? message.sender : null,
    footer: clock(message.time),
  }, content);
}

function renderThread() {
  const conversation = state.conversation;
  if (!conversation) return;
  const last = conversation.messages.at(-1);
  const key = [conversation.jid, conversation.messages.length, last?.id ?? "", last?.time ?? 0].join("|");
  if (key === state.threadKey) return;
  const area = els.threadArea;
  const nearEnd = area.scrollHeight - area.scrollTop - area.clientHeight < area.clientHeight * 0.5 || state.threadKey.split("|")[0] !== conversation.jid;
  state.threadKey = key;
  const parts = [];
  let day = "";
  for (const message of conversation.messages) {
    if (dayOf(message.time) !== day) {
      day = dayOf(message.time);
      parts.push(element("div", "day", dayLabel(message.time)));
    }
    parts.push(bubbleOf(message, conversation.group));
  }
  if (!parts.length) parts.push(element("div", "day", tr("chat.empty")));
  els.thread.replaceChildren(...parts);
  if (nearEnd) area.scrollTop = area.scrollHeight;
}

function view() {
  const { status, me, chats } = state.summary;
  if (state.phase !== "ready") return "empty";
  if (status === "pairing" || (!me && !chats.length && status !== "connected" && status !== "syncing")) return "link";
  return state.active && state.conversation ? "conversation" : "empty";
}

function render() {
  const current = view();
  const offline = state.phase === "offline";
  const connecting = state.phase === "connecting";
  els.link.classList.toggle("hidden", current !== "link");
  els.conversation.classList.toggle("hidden", current !== "conversation");
  els.emptyState.classList.toggle("hidden", current !== "empty");
  els.offlineButton.classList.toggle("hidden", !offline);
  els.logoutButton.classList.toggle("hidden", state.phase !== "ready" || !state.summary.me);
  if (current === "empty") {
    if (connecting) {
      els.emptyState.heading = tr("offline.waiting");
      els.emptyState.text = "";
    } else if (offline) {
      els.emptyState.heading = tr("offline.title");
      els.emptyState.text = tr("offline.text");
    } else {
      els.emptyState.heading = tr("chat.pick");
      els.emptyState.text = tr("chat.pickText");
    }
  }
  if (current === "link") renderLink();
  if (state.phase === "ready") {
    renderChats();
    if (current === "conversation") {
      els.chatTitle.textContent = state.conversation.name;
      renderThread();
    }
    say(tr(`status.${state.summary.status}`, { message: state.summary.error }));
  } else say(offline ? tr("offline.hint") : "");
}

async function loadConversation(jid) {
  const run = ++state.threadRun;
  try {
    const conversation = await request(`/chat/${encodeURIComponent(jid)}`);
    if (run !== state.threadRun || jid !== state.active) return;
    state.conversation = conversation;
    render();
  } catch (error) {
    if (run === state.threadRun) popups.toast(tr("load.failed", { message: error.message }), { kind: "error" });
  }
}

async function markRead(jid) {
  const chat = state.summary.chats.find((item) => item.jid === jid);
  if (!chat?.unread || !preferences().markRead) return;
  chat.unread = 0;
  renderChats();
  try {
    await request("/read", { method: "POST", body: { jid } });
  } catch {}
}

async function openChat(jid) {
  state.active = jid;
  state.threadKey = "";
  state.conversation = null;
  drawer.set(false);
  renderChats();
  await loadConversation(jid);
  await markRead(jid);
  if (state.active === jid) els.messageInput.focus();
}

function refreshActive(before) {
  if (!state.active) return;
  const now = state.summary.chats.find((chat) => chat.jid === state.active);
  const old = before.find((chat) => chat.jid === state.active);
  if (now && (!old || old.time !== now.time || old.last?.text !== now.last?.text)) loadConversation(state.active).then(() => (now.unread ? markRead(state.active) : null));
}

async function watch() {
  for (;;) {
    try {
      const summary = await request(`/state?since=${state.seq}&wait=${api.waitMs}`, { timeout: api.timeoutMs });
      const before = state.summary.chats;
      if (state.phase !== "ready") popups.toast(tr("offline.connected"), { kind: "success" });
      Object.assign(state, { phase: "ready", seq: summary.seq, summary });
      render();
      refreshActive(before);
    } catch {
      if (state.phase === "ready") state.seq = 0;
      state.phase = "offline";
      render();
      await sleep(api.pollMs);
    }
  }
}

async function connect() {
  for (;;) {
    let info = null;
    try {
      info = await request("/ping");
    } catch {
      info = null;
    }
    if (info?.name === api.name) return;
    state.phase = "offline";
    render();
    await sleep(api.pollMs);
  }
}

async function showCommand() {
  if (!(await popups.ask({ title: tr("offline.title"), text: tr("offline.paste"), code: toolsmu.command, ok: tr("offline.copy") }))) return;
  try {
    await navigator.clipboard.writeText(toolsmu.command);
    popups.toast(tr("offline.copied"));
  } catch (error) {
    popups.toast(error.message, { kind: "error" });
  }
}

async function send() {
  const text = els.messageInput.value;
  if (!text.trim() || !state.active) return;
  els.messageInput.value = "";
  fit();
  els.sendButton.disabled = true;
  try {
    await request("/send", { method: "POST", body: { to: state.active, text: text.slice(0, limits.sendChars) } });
    await loadConversation(state.active);
  } catch (error) {
    els.messageInput.value = text;
    fit();
    popups.toast(tr("send.failed", { message: error.message }), { kind: "error" });
  }
  els.sendButton.disabled = false;
  els.messageInput.focus();
}

function fit() {
  const input = els.messageInput;
  input.style.height = "auto";
  input.style.height = `${input.scrollHeight}px`;
}

async function logout() {
  if (!(await popups.ask({ title: tr("logout.title"), text: tr("logout.text"), ok: tr("logout") }))) return;
  try {
    await request("/logout", { method: "POST" });
    Object.assign(state, { active: "", conversation: null, threadKey: "", linkKey: "" });
  } catch (error) {
    popups.toast(tr("logout.failed", { message: error.message }), { kind: "error" });
  }
}

els.chatSearch.addEventListener("input", () => {
  state.query = els.chatSearch.value;
  renderChats();
});
els.composer.addEventListener("submit", (event) => {
  event.preventDefault();
  send();
});
els.messageInput.addEventListener("input", fit);
els.messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing && preferences().sendOnEnter) {
    event.preventDefault();
    send();
  }
});
els.offlineButton.addEventListener("click", showCommand);
els.logoutButton.addEventListener("click", logout);
render();
await connect();
watch();
