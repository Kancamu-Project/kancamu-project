import { toolsmu, i18n, popups, settings, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);
i18n.selects();

const { element, icon } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "chat-search", "new-chat-button", "new-group-button", "filters", "chats", "logout-button", "main", "link", "conversation", "chat-avatar", "chat-title",
  "chat-subtitle", "chat-head", "chat-menu-button", "thread-area", "thread", "bar", "bar-title", "bar-text", "bar-cancel", "composer", "file-input", "attach-button",
  "message-input", "send-button", "empty-state", "offline-button", "status",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, limits, kinds, kindIcons, reactions, filters, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
const drawer = components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("whatsmu", defaults);
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const encoded = encodeURIComponent;

const state = {
  phase: "connecting",
  seq: 0,
  summary: { status: "starting", qr: "", code: "", error: "", me: "", chats: [] },
  query: "",
  filter: filters[0].id,
  active: "",
  fresh: null,
  conversation: null,
  replying: null,
  editing: null,
  phoneMode: false,
  phoneValue: "",
  linkKey: "",
  rows: [],
  threadJid: "",
  threadRun: 0,
  typingTimer: 0,
  typedAt: 0,
};

async function call(path, { method = "GET", body, query = {}, headers = {}, timeout = api.requestMs, as = "json" } = {}) {
  const url = new URL(`/${api.name}${path}`, toolsmu.url);
  for (const [name, value] of Object.entries(query)) if (value !== "" && value != null) url.searchParams.set(name, value);
  const options = { method, signal: AbortSignal.timeout(timeout), headers };
  if (body instanceof Blob) options.body = body;
  else if (body !== undefined) Object.assign(options, { headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const response = await fetch(url, options);
  if (response.ok && as === "blob") return response.blob();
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
const failure = (key, error) => popups.toast(tr(key, { message: error.message }), { kind: "error" });
const numberOf = (jid) => (jid.endsWith("@s.whatsapp.net") ? `+${jid.split("@")[0]}` : "");
const split = (text) => text.split(/[,;\s]+/).filter(Boolean);

const avatars = new Map();
const avatarQueue = [];
let avatarBusy = 0;
const visible = new WeakMap();
const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    watcher.unobserve(entry.target);
    visible.get(entry.target)?.();
    visible.delete(entry.target);
  }
});

function whenVisible(node, work) {
  visible.set(node, work);
  watcher.observe(node);
}

function paintAvatar(node, url) {
  if (!url) return;
  node.style.backgroundImage = `url("${url}")`;
  node.textContent = "";
}

function pumpAvatars() {
  while (avatarBusy < limits.avatarJobs && avatarQueue.length) {
    const { node, jid } = avatarQueue.shift();
    if (avatars.has(jid)) {
      paintAvatar(node, avatars.get(jid));
      continue;
    }
    avatarBusy++;
    call(`/avatar/${encoded(jid)}`, { as: "blob" })
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => null)
      .then((url) => {
        avatars.set(jid, url);
        paintAvatar(node, url);
      })
      .finally(() => {
        avatarBusy--;
        pumpAvatars();
      });
  }
}

function dressAvatar(avatar, jid) {
  avatar.style.setProperty("--hue", hue(jid));
  if (!preferences().avatars) return avatar;
  if (avatars.has(jid)) paintAvatar(avatar, avatars.get(jid));
  else whenVisible(avatar, () => {
    avatarQueue.push({ node: avatar, jid });
    pumpAvatars();
  });
  return avatar;
}

const avatarOf = (name, jid, className = "avatar") => dressAvatar(element("span", className, initials(name)), jid);

const files = new Map();

async function fileOf(jid, id, kind) {
  const key = `${kind}|${jid}|${id}`;
  if (!files.has(key)) files.set(key, call(`/${kind}/${encoded(jid)}/${id}`, { as: "blob", timeout: limits.mediaMs }).then((blob) => ({ blob, url: URL.createObjectURL(blob) })));
  try {
    return await files.get(key);
  } catch (error) {
    files.delete(key);
    throw error;
  }
}

function typingText(typing, group) {
  if (!typing) return "";
  const [who, kind] = typing;
  return tr(`${kind === "recording" ? "recording" : "typing"}.${group ? "many" : "one"}`, { name: who });
}

function ticksOf(status) {
  const level = status >= 2 ? "read" : status === 1 ? "delivered" : "sent";
  const ticks = element("span", `ticks ${level}`);
  ticks.title = tr(`tick.${level}`);
  ticks.setAttribute("aria-label", tr(`tick.${level}`));
  ticks.append(icon("check"));
  if (status >= 1) ticks.append(icon("check"));
  return ticks;
}

function previewOf(chat) {
  if (chat.typing) return typingText(chat.typing, chat.group);
  const last = chat.last;
  if (!last) return "";
  const body = last.deleted ? tr("msg.deleted") : last.kind === "text" ? last.text : [kindName(last.kind), last.text].filter(Boolean).join(": ");
  const who = last.fromMe ? tr("you") : chat.group ? last.sender : "";
  const tick = last.fromMe && !last.deleted ? (last.status >= 1 ? "✓✓ " : "✓ ") : "";
  return `${tick}${who ? `${who}: ` : ""}${body}`;
}

function matches(chat, filter) {
  return Object.entries(filter.where ?? {}).every(([name, value]) => chat[name] === value) && Object.entries(filter.min ?? {}).every(([name, value]) => chat[name] >= value);
}

function chatRow(chat) {
  const side = element("span", "chat-side");
  side.setAttribute("slot", "actions");
  side.append(element("span", "chat-time", chat.time ? stamp(chat.time) : ""));
  const marks = element("span", "chat-marks");
  if (chat.pinned) marks.append(icon("pin"));
  if (chat.muted) marks.append(icon("bell"));
  if (chat.unread) marks.append(element("span", `badge ${chat.muted ? "" : "success"}`, i18n.number(chat.unread)));
  side.append(marks);
  const media = avatarOf(chat.name, chat.jid);
  media.setAttribute("slot", "media");
  const row = components.make("item", { heading: chat.name, description: previewOf(chat), role: "button", tabindex: "0" }, [media, side]);
  row.classList.toggle("on", chat.jid === state.active);
  row.classList.toggle("typing", !!chat.typing);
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

function renderFilters() {
  els.filters.replaceChildren(...filters.map((filter) => {
    const button = element("button", filter.id === state.filter ? "on" : "");
    button.type = "button";
    button.append(element("span", "", tr(`filter.${filter.id}`)));
    button.addEventListener("click", () => {
      state.filter = filter.id;
      renderFilters();
      renderChats();
    });
    return button;
  }));
}

function renderChats() {
  const query = state.query.trim().toLowerCase();
  const filter = filters.find((item) => item.id === state.filter) ?? filters[0];
  const all = state.summary.chats;
  const shown = all.filter((chat) => matches(chat, filter) && (!query || chat.name.toLowerCase().includes(query))).slice(0, limits.listChats);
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
        await call("/pair", { method: "POST", body: { phone: state.phoneValue } });
      } catch (error) {
        failure("link.failed", error);
      }
      get.disabled = false;
    });
    card.append(form);
    if (code) card.append(element("p", "link-step", tr("link.codeText")), element("div", "link-code", code));
    const back = element("button", "ghost");
    back.type = "button";
    back.append(element("span", "", tr("link.useQr")));
    back.addEventListener("click", () => { state.phoneMode = false; renderLink(); });
    card.append(back);
  } else {
    const picture = element("div", "qr");
    picture.setAttribute("role", "img");
    picture.setAttribute("aria-label", tr("link.qr.label"));
    if (qr) picture.style.backgroundImage = `url("data:image/svg+xml;utf8,${encoded(qr)}")`;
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

function pictureOf(message, jid, full) {
  const picture = element("div", `picture ${message.kind}`);
  picture.setAttribute("role", "img");
  picture.setAttribute("aria-label", kindName(message.kind));
  const load = async (kind) => {
    try {
      picture.style.backgroundImage = `url("${(await fileOf(jid, message.id, kind)).url}")`;
    } catch {
      if (kind === "media") picture.append(icon(kindIcons[message.kind]));
    }
  };
  whenVisible(picture, () => load(full ? "media" : "thumb"));
  return picture;
}

function mediaOf(message, jid) {
  if (!message.hasMedia) return null;
  if (message.kind === "sticker") return pictureOf(message, jid, true);
  if (message.kind === "image" || message.kind === "video") {
    const picture = pictureOf(message, jid, false);
    if (message.kind === "video") picture.append(icon("play"));
    picture.tabIndex = 0;
    picture.setAttribute("role", "button");
    picture.addEventListener("click", () => viewMedia(message, jid));
    return picture;
  }
  const row = element("div", "file");
  const name = element("span", "file-name", message.kind === "document" ? message.text || kindName("document") : kindName(message.kind));
  const detail = element("span", "file-size", message.size ? components.formatSize(message.size) : "");
  const text = element("span", "file-text");
  text.append(name, detail);
  const action = element("button", "square ghost");
  action.type = "button";
  const audio = message.kind === "audio" || message.kind === "voice";
  action.title = tr(audio ? "media.play" : "media.download");
  action.setAttribute("aria-label", action.title);
  action.append(icon(audio ? "play" : "download"));
  action.addEventListener("click", async () => {
    action.disabled = true;
    try {
      const { blob, url } = await fileOf(jid, message.id, "media");
      if (audio) {
        const player = element("audio", "player");
        Object.assign(player, { controls: true, src: url, autoplay: true });
        row.replaceChildren(icon("audio"), player);
      } else components.download(message.text || `${message.id}`, blob);
    } catch (error) {
      failure("media.failed", error);
    }
    action.disabled = false;
  });
  row.append(icon(kindIcons[message.kind] ?? kindIcons.other), text, action);
  return row;
}

async function viewMedia(message, jid) {
  const box = element("div", "viewer");
  popups.sheet({ title: message.text || kindName(message.kind), node: box, side: "end" });
  try {
    const { url } = await fileOf(jid, message.id, "media");
    if (message.kind === "video") {
      const player = element("video", "viewer-video");
      Object.assign(player, { controls: true, src: url, autoplay: true });
      box.replaceChildren(player);
    } else {
      const picture = element("div", "viewer-picture");
      picture.style.backgroundImage = `url("${url}")`;
      box.replaceChildren(picture);
    }
  } catch (error) {
    failure("media.failed", error);
  }
}

function quoteOf(reply) {
  const quote = element("button", "quote");
  quote.type = "button";
  const body = reply.kind === "text" ? reply.text : [kindName(reply.kind), reply.text].filter(Boolean).join(": ");
  quote.append(element("span", "quote-name", reply.sender || tr("you")), element("span", "quote-text", body));
  quote.addEventListener("click", () => {
    const target = els.thread.querySelector(`[data-id="${CSS.escape(reply.id)}"]`);
    target?.scrollIntoView({ block: "center" });
    target?.classList.add("flash");
    setTimeout(() => target?.classList.remove("flash"), api.pollMs);
  });
  return quote;
}

function bubbleOf(message, conversation) {
  const content = [];
  if (message.reply && !message.deleted) content.push(quoteOf(message.reply));
  if (message.deleted) content.push(element("span", "deleted", tr("msg.deleted")));
  else {
    const body = mediaOf(message, conversation.jid);
    if (body) content.push(body);
    else if (message.kind !== "text") {
      const line = element("span", "kind-line");
      line.append(icon(kindIcons[message.kind] ?? kindIcons.other), element("span", "", kindName(message.kind)));
      content.push(line);
    }
    if (message.text && message.kind !== "document") content.push(element("span", "message-text", message.text));
  }
  if (message.reactions.length) {
    const counts = new Map();
    for (const item of message.reactions) counts.set(item.emoji, [...(counts.get(item.emoji) ?? []), item]);
    const row = element("div", "reactions");
    for (const [emoji, list] of counts) {
      const chip = element("button", `reaction${list.some((item) => item.me) ? " mine" : ""}`, list.length > 1 ? `${emoji} ${list.length}` : emoji);
      chip.type = "button";
      chip.title = list.map((item) => (item.me ? tr("you") : item.sender)).join(", ");
      chip.addEventListener("click", () => react(message, list.some((item) => item.me) ? "" : emoji));
      row.append(chip);
    }
    content.push(row);
  }
  const more = element("button", "msg-more square ghost");
  more.type = "button";
  more.title = tr("msg.more");
  more.setAttribute("aria-label", tr("msg.more"));
  more.append(icon("chevron-down"));
  more.addEventListener("click", () => messageMenu(more, message));
  if (!message.deleted && message.kind !== "call") content.push(more);
  const meta = element("span", "message-meta");
  meta.setAttribute("slot", "footer");
  if (message.edited && !message.deleted) meta.append(element("span", "", tr("msg.edited")));
  meta.append(element("span", "", clock(message.time)));
  if (message.fromMe && !message.deleted) meta.append(ticksOf(message.status));
  const node = components.make("message", {
    end: message.fromMe,
    bubble: message.fromMe ? "filled" : null,
    heading: conversation.group && !message.fromMe ? message.sender : null,
    avatar: conversation.group && !message.fromMe ? initials(message.sender) : null,
  }, [...content, meta]);
  node.dataset.id = message.id;
  const holder = node.querySelector(".message-avatar > .avatar");
  if (holder) dressAvatar(holder, message.from || message.sender);
  return node;
}

function reconcile(items) {
  let index = 0;
  while (index < items.length && state.rows[index]?.key === items[index].key) {
    const row = state.rows[index];
    if (row.sig !== items[index].sig) {
      const node = items[index].make();
      row.node.replaceWith(node);
      Object.assign(row, { sig: items[index].sig, node });
    }
    index++;
  }
  for (const row of state.rows.splice(index)) row.node.remove();
  for (const item of items.slice(index)) {
    const node = item.make();
    els.thread.append(node);
    state.rows.push({ key: item.key, sig: item.sig, node });
  }
}

function renderThread() {
  const conversation = state.conversation;
  if (!conversation) return;
  const area = els.threadArea;
  const changed = state.threadJid !== conversation.jid;
  const nearEnd = changed || area.scrollHeight - area.scrollTop - area.clientHeight < area.clientHeight * 0.5;
  if (changed) {
    els.thread.replaceChildren();
    state.rows = [];
    state.threadJid = conversation.jid;
  }
  const items = [];
  let day = "";
  for (const message of conversation.messages) {
    if (dayOf(message.time) !== day) {
      day = dayOf(message.time);
      items.push({ key: `day-${day}`, sig: day, make: () => element("div", "day", dayLabel(message.time)) });
    }
    items.push({ key: message.id, sig: JSON.stringify(message), make: () => bubbleOf(message, conversation) });
  }
  if (!items.length) items.push({ key: "empty", sig: "empty", make: () => element("div", "day", tr("chat.empty")) });
  reconcile(items);
  if (nearEnd) area.scrollTop = area.scrollHeight;
}

function renderHead() {
  const conversation = state.conversation;
  els.chatTitle.textContent = conversation.name;
  els.chatSubtitle.textContent = typingText(conversation.typing, conversation.group);
  els.chatSubtitle.classList.toggle("hidden", !conversation.typing);
  if (els.chatAvatar.dataset.jid !== conversation.jid) {
    const fresh = avatarOf(conversation.name, conversation.jid, "avatar");
    fresh.addEventListener("click", showInfo);
    els.chatAvatar.replaceWith(fresh);
    fresh.id = "chat-avatar";
    fresh.dataset.jid = conversation.jid;
    els.chatAvatar = fresh;
  }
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
      renderHead();
      renderThread();
    }
    say(tr(`status.${state.summary.status}`, { message: state.summary.error }));
  } else say(offline ? tr("offline.hint") : "");
}

async function loadConversation(jid) {
  const run = ++state.threadRun;
  try {
    const conversation = await call(`/chat/${encoded(jid)}`);
    if (run !== state.threadRun || jid !== state.active) return;
    state.conversation = conversation;
    render();
  } catch (error) {
    if (run !== state.threadRun || jid !== state.active) return;
    if (state.fresh?.jid === jid) {
      state.conversation = { jid, name: state.fresh.name, group: jid.endsWith("@g.us"), unread: 0, pinned: false, muted: false, archived: false, typing: null, messages: [] };
      render();
    } else failure("load.failed", error);
  }
}

async function markRead(jid) {
  const chat = state.summary.chats.find((item) => item.jid === jid);
  if (!chat?.unread || !preferences().markRead) return;
  chat.unread = 0;
  renderChats();
  try {
    await call("/read", { method: "POST", body: { jid } });
  } catch {}
}

function clearBar() {
  state.replying = null;
  state.editing = null;
  els.bar.classList.add("hidden");
}

function showBar(title, text) {
  els.barTitle.textContent = title;
  els.barText.textContent = text;
  els.bar.classList.remove("hidden");
  els.messageInput.focus();
}

async function openChat(jid) {
  state.active = jid;
  state.conversation = null;
  state.threadJid = "";
  clearBar();
  drawer.set(false);
  renderChats();
  await loadConversation(jid);
  await markRead(jid);
  if (state.active === jid) els.messageInput.focus();
}

async function act(path, body, key = "msg.failed") {
  try {
    await call(path, { method: "POST", body });
    if (state.active) await loadConversation(state.active);
    return true;
  } catch (error) {
    failure(key, error);
    return false;
  }
}

const react = (message, emoji) => act("/react", { jid: state.active, id: message.id, emoji });

function startReply(message) {
  state.editing = null;
  state.replying = message;
  const name = message.fromMe ? tr("you") : message.sender || state.conversation.name;
  showBar(tr("reply.to", { name }), message.kind === "text" ? message.text : [kindName(message.kind), message.text].filter(Boolean).join(": "));
}

function startEdit(message) {
  state.replying = null;
  state.editing = message;
  els.messageInput.value = message.text;
  fit();
  showBar(tr("edit.bar"), message.text);
}

function reactionPicker(anchor, message) {
  const row = element("div", "reaction-picker");
  const mine = message.reactions.find((item) => item.me)?.emoji;
  let handle = null;
  for (const emoji of reactions) {
    const button = element("button", `ghost${emoji === mine ? " on" : ""}`, emoji);
    button.type = "button";
    button.addEventListener("click", () => {
      handle?.close();
      react(message, emoji === mine ? "" : emoji);
    });
    row.append(button);
  }
  handle = components.popover({ anchor, content: row });
}

async function forward(message) {
  const items = state.summary.chats.map((chat) => ({ label: chat.name, value: chat.jid }));
  const to = await popups.command({ items, placeholder: tr("search") });
  if (!to) return;
  try {
    await call("/forward", { method: "POST", body: { to, jid: state.active, id: message.id } });
    popups.toast(tr("msg.forward"));
  } catch (error) {
    failure("msg.failed", error);
  }
}

async function remove(message) {
  if (!(await popups.ask({ title: tr("delete.title"), text: tr("delete.text"), ok: tr("msg.delete") }))) return;
  await act("/revoke", { jid: state.active, id: message.id });
}

function messageMenu(anchor, message) {
  const items = [
    { label: tr("msg.reply"), icon: "share", onSelect: () => startReply(message) },
    { label: tr("msg.react"), icon: "heart", onSelect: () => setTimeout(() => reactionPicker(anchor, message), 0) },
  ];
  if (message.text) items.push({ label: tr("msg.copy"), icon: "copy", onSelect: () => navigator.clipboard.writeText(message.text).then(() => popups.toast(tr("msg.copied"))).catch((error) => failure("msg.failed", error)) });
  items.push({ label: tr("msg.forward"), icon: "send", onSelect: () => forward(message) });
  if (message.fromMe && message.kind === "text") items.push({ label: tr("msg.edit"), icon: "pencil", onSelect: () => startEdit(message) });
  if (message.fromMe || state.conversation.group) items.push({ separator: true }, { label: tr("msg.delete"), icon: "trash", danger: true, onSelect: () => remove(message) });
  components.menu({ anchor, items, align: message.fromMe ? "end" : "start" });
}

async function chatAction(action) {
  const jid = state.active;
  try {
    if (action === "block" || action === "unblock") await call("/block", { method: "POST", body: { jid, block: action === "block" } });
    else await call("/chat", { method: "POST", body: { jid, action } });
    if (action === "delete") {
      Object.assign(state, { active: "", conversation: null });
      render();
    } else await loadConversation(jid);
    if (action === "block" || action === "unblock") popups.toast(tr(action === "block" ? "chat.blocked" : "chat.unblocked"));
  } catch (error) {
    failure("msg.failed", error);
  }
}

async function confirmed(title, text, ok, work) {
  if (await popups.ask({ title: tr(title), text: tr(text), ok: tr(ok) })) await work();
}

function chatMenu() {
  const conversation = state.conversation;
  const items = [
    { label: tr(conversation.pinned ? "chat.unpin" : "chat.pin"), icon: "pin", onSelect: () => chatAction(conversation.pinned ? "unpin" : "pin") },
    { label: tr(conversation.muted ? "chat.unmute" : "chat.mute"), icon: "bell", onSelect: () => chatAction(conversation.muted ? "unmute" : "mute") },
    { label: tr(conversation.archived ? "chat.unarchive" : "chat.archive"), icon: "archive", onSelect: () => chatAction(conversation.archived ? "unarchive" : "archive") },
    { label: tr("chat.unread"), icon: "message", onSelect: () => chatAction("unread") },
  ];
  if (!conversation.group) items.push({ label: tr("chat.block"), icon: "lock", onSelect: () => confirmed("chat.blockTitle", "chat.blockText", "chat.block", () => chatAction("block")) }, { label: tr("chat.unblock"), icon: "check", onSelect: () => chatAction("unblock") });
  items.push({ separator: true }, { label: tr("chat.delete"), icon: "trash", danger: true, onSelect: () => confirmed("chat.deleteTitle", "chat.deleteText", "chat.delete", () => chatAction("delete")) });
  components.menu({ anchor: els.chatMenuButton, items, align: "end" });
}

function memberRow(member, jid, rebuild) {
  const media = avatarOf(member.name, member.picture || member.jid);
  media.setAttribute("slot", "media");
  const side = element("span", "member-side");
  side.setAttribute("slot", "actions");
  if (member.admin) side.append(element("span", "badge info", tr(member.owner ? "member.owner" : "member.admin")));
  const more = element("button", "square ghost");
  more.type = "button";
  more.title = tr("msg.more");
  more.setAttribute("aria-label", tr("msg.more"));
  more.append(icon("more"));
  const change = async (action) => {
    try {
      await call("/group", { method: "POST", body: { action, jid, people: [member.jid] } });
      await rebuild();
    } catch (error) {
      failure("group.failed", error);
    }
  };
  more.addEventListener("click", () => components.menu({
    anchor: more,
    align: "end",
    items: [
      { label: tr(member.admin ? "member.demote" : "member.promote"), onSelect: () => change(member.admin ? "demote" : "promote") },
      { label: tr("member.remove"), danger: true, onSelect: () => change("remove") },
    ],
  }));
  side.append(more);
  return components.make("item", { heading: member.name, description: numberOf(member.jid) }, [media, side]);
}

async function showGroup(jid) {
  const box = element("div", "profile");
  popups.sheet({ title: tr("group.title"), node: box, side: "end" });
  const build = async () => {
    let info;
    try {
      info = await call(`/group/${encoded(jid)}`, { timeout: limits.mediaMs });
    } catch (error) {
      return failure("group.failed", error);
    }
    const head = element("div", "info-head");
    head.append(avatarOf(info.subject || "#", jid, "avatar large"), element("div", "info-name", info.subject));
    const parts = [head];
    if (info.description) parts.push(element("p", "info-text", info.description));
    if (info.created) parts.push(element("p", "info-note", tr("group.created", { date: dayLabel(info.created) })));
    const actions = element("div", "info-actions");
    const button = (label, work, className = "") => {
      const item = element("button", className);
      item.type = "button";
      item.append(element("span", "", tr(label)));
      item.addEventListener("click", work);
      return item;
    };
    actions.append(
      button("group.rename", async () => {
        const subject = await popups.ask({ title: tr("group.rename"), text: tr("new.groupName"), value: info.subject });
        if (subject && (await act("/group", { action: "subject", jid, subject }, "group.failed"))) build();
      }),
      button("group.add", async () => {
        const people = await popups.ask({ title: tr("group.add"), text: tr("group.addAsk"), value: "" });
        if (people && (await act("/group", { action: "add", jid, people: split(people) }, "group.failed"))) build();
      }),
      button("group.invite", async () => {
        try {
          const { link } = await call("/group", { method: "POST", body: { action: "invite", jid } });
          await navigator.clipboard.writeText(link);
          popups.toast(tr("group.inviteCopied"));
        } catch (error) {
          failure("group.failed", error);
        }
      }),
      button("group.leave", () => confirmed("group.leaveTitle", "group.leaveText", "group.leave", async () => {
        if (await act("/group", { action: "leave", jid }, "group.failed")) box.closest("dialog")?.close();
      }), "danger"),
    );
    parts.push(actions, element("h3", "info-title", `${tr("group.members")} (${i18n.number(info.members.length)})`));
    const list = element("div", "info-list");
    list.append(...info.members.map((member) => memberRow(member, jid, build)));
    parts.push(list);
    box.replaceChildren(...parts);
  };
  await build();
}

function showPerson() {
  const conversation = state.conversation;
  const box = element("div", "profile");
  const head = element("div", "info-head");
  head.append(avatarOf(conversation.name, conversation.jid, "avatar large"), element("div", "info-name", conversation.name));
  box.append(head);
  const number = numberOf(conversation.jid);
  if (number) box.append(element("p", "info-note", `${tr("person.number")}: ${number}`));
  popups.sheet({ title: tr("chat.info"), node: box, side: "end" });
}

async function startChat() {
  const answer = await popups.ask({ title: tr("new.chat"), text: tr("new.chatAsk"), value: "" });
  if (!answer) return;
  const digits = answer.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return popups.toast(tr("new.invalid"), { kind: "error" });
  const jid = `${digits}@s.whatsapp.net`;
  state.fresh = { jid, name: `+${digits}` };
  await openChat(jid);
}

async function startGroup() {
  const subject = await popups.ask({ title: tr("new.group"), text: tr("new.groupName"), value: "" });
  if (!subject?.trim()) return;
  const people = await popups.ask({ title: tr("new.group"), text: tr("new.groupPeople"), value: "" });
  if (people === false) return;
  try {
    const { jid } = await call("/group", { method: "POST", body: { action: "create", subject: subject.trim(), people: split(people) } });
    state.fresh = { jid, name: subject.trim() };
    await openChat(jid);
  } catch (error) {
    failure("new.groupFailed", error);
  }
}

function typingOut(kind) {
  if (!state.active) return;
  call("/typing", { method: "POST", body: { jid: state.active, state: kind } }).catch(() => {});
}

function fit() {
  const input = els.messageInput;
  input.style.height = "auto";
  input.style.height = `${input.scrollHeight}px`;
}

async function send() {
  const text = els.messageInput.value;
  if (!text.trim() || !state.active) return;
  const editing = state.editing;
  const replying = state.replying;
  els.messageInput.value = "";
  fit();
  clearBar();
  typingOut("idle");
  els.sendButton.disabled = true;
  try {
    if (editing) await call("/edit", { method: "POST", body: { jid: state.active, id: editing.id, text } });
    else await call("/send", { method: "POST", body: { to: state.active, text: text.slice(0, limits.sendChars), quote: replying?.id ?? "" } });
    await loadConversation(state.active);
  } catch (error) {
    els.messageInput.value = text;
    fit();
    failure("send.failed", error);
  }
  els.sendButton.disabled = false;
  els.messageInput.focus();
}

async function sendFile(file) {
  if (!file || !state.active) return;
  if (file.size > limits.fileBytes) return popups.toast(tr("file.tooBig", { size: components.formatSize(limits.fileBytes) }), { kind: "error" });
  const note = popups.toast(tr("file.sending"), { progress: 0, duration: 0 });
  const caption = els.messageInput.value;
  const replying = state.replying;
  try {
    await call("/file", { method: "POST", body: file, headers: { "Content-Type": file.type || "application/octet-stream" }, query: { to: state.active, name: file.name, mime: file.type, caption, quote: replying?.id ?? "" }, timeout: limits.uploadMs });
    els.messageInput.value = "";
    fit();
    clearBar();
    await loadConversation(state.active);
  } catch (error) {
    failure("file.failed", error);
  }
  note.close();
}

async function watch() {
  for (;;) {
    try {
      const summary = await call(`/state?since=${state.seq}&wait=${api.waitMs}`, { timeout: api.timeoutMs });
      if (state.phase !== "ready") popups.toast(tr("offline.connected"), { kind: "success" });
      Object.assign(state, { phase: "ready", seq: summary.seq, summary });
      render();
      if (state.active) {
        loadConversation(state.active).then(() => (state.summary.chats.find((chat) => chat.jid === state.active)?.unread ? markRead(state.active) : null));
      }
      if (summary.chats.some((chat) => chat.typing)) {
        clearTimeout(state.typingTimer);
        state.typingTimer = setTimeout(() => {
          for (const chat of state.summary.chats) chat.typing = null;
          if (state.conversation) state.conversation.typing = null;
          render();
        }, limits.typingShowMs);
      }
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
      info = await call("/ping");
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

async function logout() {
  if (!(await popups.ask({ title: tr("logout.title"), text: tr("logout.text"), ok: tr("logout") }))) return;
  try {
    await call("/logout", { method: "POST" });
    Object.assign(state, { active: "", conversation: null, linkKey: "" });
  } catch (error) {
    failure("logout.failed", error);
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
els.messageInput.addEventListener("input", () => {
  fit();
  if (els.messageInput.value && Date.now() - state.typedAt > api.typingMs) {
    state.typedAt = Date.now();
    typingOut("typing");
  }
});
els.messageInput.addEventListener("blur", () => {
  state.typedAt = 0;
  typingOut("idle");
});
els.messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing && preferences().sendOnEnter) {
    event.preventDefault();
    send();
  } else if (event.key === "Escape" && (state.replying || state.editing)) {
    if (state.editing) els.messageInput.value = "";
    clearBar();
  }
});
els.barCancel.addEventListener("click", () => {
  if (state.editing) els.messageInput.value = "";
  clearBar();
  fit();
});
els.attachButton.addEventListener("click", () => els.fileInput.click());
els.fileInput.addEventListener("change", () => {
  sendFile(els.fileInput.files[0]);
  els.fileInput.value = "";
});
els.newChatButton.addEventListener("click", startChat);
els.newGroupButton.addEventListener("click", startGroup);
els.chatMenuButton.addEventListener("click", chatMenu);
const showInfo = () => (state.conversation?.group ? showGroup(state.active) : showPerson());
els.chatHead.addEventListener("click", showInfo);
els.chatHead.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    showInfo();
  }
});
els.offlineButton.addEventListener("click", showCommand);
els.logoutButton.addEventListener("click", logout);

renderFilters();
render();
await connect();
watch();
