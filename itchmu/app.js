import { toolsmu, i18n, popups, account, settings, urlState, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);
i18n.selects();

const { element, icon } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "filters", "game-search", "sort-select", "selected", "ignored", "results-area", "results", "more-button", "empty-state",
  "offline-button", "retry-button", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, limits, player, sorts, groups, facets, platforms, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("itchmu", defaults);
const pick = (items, id) => items.find((item) => item.id === id) ?? items[0];
const valid = (text) => /^[a-z0-9-]{1,60}$/.test(text);
const split = (text) => text.split(",").filter(valid);

const state = {
  phase: "connecting",
  term: urlState.get("q"),
  sort: pick(sorts, urlState.get("sort")).id,
  active: new Map(groups.map((group) => [group.id, new Set(split(urlState.get(group.id)).slice(0, group.type === "one" ? 1 : facets.maxSelected))])),
  labels: new Map(),
  rows: new Map(),
  items: [],
  page: 0,
  rendered: 0,
  more: false,
  loading: false,
  failed: "",
  run: 0,
  skeleton: false,
  game: urlState.get("game"),
};

const later = (work, wait) => {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(work, wait);
  };
};

const option = (value, text) => Object.assign(element("option"), { value, textContent: text });
const optionOf = (group, id) => group.options.find((item) => item.id === id) ?? { id, segment: `${group.id}-${id}`, label: state.labels.get(`${group.id}:${id}`) ?? id };
const labelOf = (group, item) => item.label ?? state.labels.get(`${group.id}:${item.id}`) ?? tr(`${group.id}.${item.id}`);

async function request(path, query = {}) {
  const url = new URL(`/${api.name}${path}`, toolsmu.url);
  for (const [name, value] of Object.entries(query)) if (value !== "" && value !== undefined) url.searchParams.set(name, value);
  const response = await fetch(url, { signal: AbortSignal.timeout(api.timeoutMs) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? String(response.status));
  return body;
}

function pathOf() {
  const parts = [pick(sorts, state.sort).segment];
  for (const group of groups) for (const id of state.active.get(group.id)) parts.push(optionOf(group, id).segment);
  return parts.filter(Boolean).join("/");
}

function filtered() {
  return state.sort !== sorts[0].id || [...state.active.values()].some((set) => set.size);
}

function writeAddress() {
  const values = { q: state.term, sort: state.sort === sorts[0].id ? "" : state.sort, game: state.game };
  for (const [name, set] of state.active) values[name] = [...set].join(",");
  urlState.set(values);
}

function renderSelected() {
  const chips = [];
  for (const group of groups) {
    for (const id of state.active.get(group.id)) {
      const text = labelOf(group, optionOf(group, id));
      const chip = element("button", "chip");
      chip.type = "button";
      chip.dataset.tooltip = tr("filters.remove", { name: text });
      chip.setAttribute("aria-label", chip.dataset.tooltip);
      chip.append(element("span", "", text), icon("close"));
      chip.addEventListener("click", () => toggle(group, id, false));
      chips.push(chip);
    }
  }
  if (chips.length > 1) {
    const clear = element("button", "ghost");
    clear.type = "button";
    clear.append(element("span", "", tr("filters.clear")));
    clear.addEventListener("click", clearFilters);
    chips.push(clear);
  }
  els.selected.replaceChildren(...chips);
  els.selected.classList.toggle("hidden", !chips.length);
  els.ignored.classList.toggle("hidden", !(state.term && filtered()));
}

function toggle(group, id, on) {
  const set = state.active.get(group.id);
  if (on && group.type === "one") set.clear();
  if (on) set.add(id);
  else set.delete(id);
  changed();
}

function clearFilters() {
  for (const set of state.active.values()) set.clear();
  changed();
}

function changed() {
  syncFilters();
  renderSelected();
  writeAddress();
  run();
}

function checkRow(group, item, index) {
  const label = element("label", "filter-label");
  const box = element("input");
  box.type = "checkbox";
  box.className = "checkbox";
  box.addEventListener("change", () => toggle(group, item.id, box.checked));
  const name = labelOf(group, item);
  label.append(box, element("span", "filter-name", name));
  state.labels.set(`${group.id}:${item.id}`, name);
  state.rows.set(`${group.id}:${item.id}`, { group: group.id, row: label, box, index, label: name.toLowerCase(), id: item.id });
  return label;
}

function buildGroup(group) {
  const body = element("div", "filter-group-body");
  const view = { query: "", expanded: false };
  const rows = group.options.map((item, index) => checkRow(group, item, index));
  const list = element("div", "filter-list");
  list.append(...rows);
  if (group.options.length > facets.searchFrom) {
    const finder = components.make("search", { "input-id": `find-${group.id}`, placeholder: tr("filters.find"), "aria-label": tr("filters.find") });
    finder.querySelector("input").addEventListener("input", (event) => {
      view.query = event.target.value.trim().toLowerCase();
      group.refresh();
    });
    body.append(finder);
  }
  body.append(list);
  let more = null;
  if (group.options.length > facets.visible) {
    more = element("button", "ghost");
    more.type = "button";
    more.addEventListener("click", () => {
      view.expanded = !view.expanded;
      group.refresh();
    });
    body.append(more);
  }
  group.refresh = () => {
    for (const item of group.options) {
      const entry = state.rows.get(`${group.id}:${item.id}`);
      const visible = view.query ? entry.label.includes(view.query) : view.expanded || entry.index < facets.visible || entry.box.checked;
      entry.row.classList.toggle("hidden", !visible);
    }
    if (more) {
      more.replaceChildren(element("span", "", tr(view.expanded ? "filters.less" : "filters.more")));
      more.classList.toggle("hidden", !!view.query);
    }
  };
  group.refresh();
  return components.make("collapsible", { heading: tr(`group.${group.id}`), ...(facets.expanded.includes(group.id) ? { open: "" } : {}) }, [body]);
}

function syncFilters() {
  for (const entry of state.rows.values()) entry.box.checked = !!state.active.get(entry.group)?.has(entry.id);
  for (const group of groups) group.refresh?.();
}

function renderFilters() {
  state.rows.clear();
  els.filters.replaceChildren(...groups.map(buildGroup));
  syncFilters();
}

function platformsNode(list) {
  const box = element("span", "platforms");
  for (const item of list) {
    const known = platforms[item.icon];
    if (!known) continue;
    const name = tr(`platform.${known.key}`);
    if (known.icon) {
      const mark = icon(known.icon);
      mark.dataset.tooltip = name;
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", name);
      box.append(mark);
    } else {
      box.append(element("span", "badge", name));
    }
  }
  return box;
}

function priceNode(item) {
  const box = element("div", "game-price");
  if (item.sale) box.append(element("span", "badge success", item.sale), element("span", "game-original", item.original));
  box.append(element("span", "game-final", item.price || tr("price.free")));
  return box;
}

function cardOf(item) {
  const card = element("button", "game");
  card.type = "button";
  card.setAttribute("aria-label", tr("row.open", { name: item.title }));
  const cover = element("div", "game-cover aspect-ratio");
  if (item.cover) cover.style.backgroundImage = `url("${item.cover}")`;
  const body = element("div", "game-body");
  body.append(element("span", "game-title", item.title), element("span", "game-maker", tr("by", { name: item.maker })), element("span", "game-text", item.text));
  const meta = element("div", "game-meta");
  meta.append(platformsNode(item.platforms), priceNode(item));
  body.append(meta);
  card.append(cover, body);
  card.addEventListener("click", () => openGame(item.author, item.slug, item.title));
  return card;
}

function renderResults() {
  const connecting = state.phase === "connecting";
  const offline = state.phase === "offline";
  const searching = state.phase === "ready" && state.loading && !state.items.length;
  const empty = !state.items.length;
  els.results.classList.toggle("hidden", empty && !searching);
  els.emptyState.classList.toggle("hidden", !empty || searching);
  els.offlineButton.classList.toggle("hidden", !offline);
  els.retryButton.classList.toggle("hidden", !state.failed);
  if (connecting) {
    els.emptyState.heading = tr("offline.waiting");
    els.emptyState.text = "";
  } else if (offline) {
    els.emptyState.heading = tr("offline.title");
    els.emptyState.text = tr("offline.text");
  } else if (state.failed) {
    els.emptyState.heading = tr("results.failed");
    els.emptyState.text = state.failed;
  } else {
    els.emptyState.heading = tr("results.none");
    els.emptyState.text = tr("results.noneText");
  }
  if (searching && !state.skeleton) {
    els.results.replaceChildren(...Array.from({ length: limits.skeletonCards }, () => element("div", "skeleton game-skeleton")));
    state.skeleton = true;
    state.rendered = 0;
  } else if (!searching && state.skeleton) {
    els.results.replaceChildren();
    state.skeleton = false;
    state.rendered = 0;
  }
  if (state.rendered > state.items.length) {
    els.results.replaceChildren();
    state.rendered = 0;
  }
  els.results.append(...state.items.slice(state.rendered).map(cardOf));
  state.rendered = state.items.length;
  els.moreButton.classList.toggle("hidden", !state.more || !state.items.length);
  els.moreButton.disabled = state.loading;
  const ready = state.phase === "ready" && !state.failed;
  say(ready ? (searching ? tr("results.loading") : tr("results.count", { count: i18n.number(state.items.length) })) : offline ? tr("offline.hint") : "");
}

async function run(append = false) {
  if (state.phase !== "ready") return;
  const mine = ++state.run;
  state.loading = true;
  state.failed = "";
  if (!append) {
    state.items = [];
    state.page = 0;
    state.more = false;
  }
  renderResults();
  try {
    const body = await request("/browse", state.term ? { term: state.term, page: state.page + 1 } : { path: pathOf(), page: state.page + 1 });
    if (mine !== state.run) return;
    const known = new Set(state.items.map((item) => item.id));
    state.items = [...state.items, ...body.items.filter((item) => !known.has(item.id))];
    state.page = body.page;
    state.more = body.more;
    if (!append) els.resultsArea.scrollTop = 0;
  } catch (error) {
    if (mine !== state.run) return;
    state.failed = tr("load.failed", { message: error.message });
    popups.toast(state.failed, { kind: "error" });
  } finally {
    if (mine === state.run) {
      state.loading = false;
      renderResults();
    }
  }
}

async function connect() {
  let info = null;
  try {
    info = await request("/ping");
  } catch {
    info = null;
  }
  if (info?.name !== api.name) {
    state.phase = "offline";
    renderResults();
    setTimeout(connect, api.pollMs);
    return;
  }
  if (state.phase === "ready") return;
  state.phase = "ready";
  popups.toast(tr("offline.connected"), { kind: "success" });
  run();
  const [author, slug] = state.game.split("/");
  if (author && slug) openGame(author, slug);
}

function section(titleKey, ...nodes) {
  const box = element("div", "detail-section");
  box.append(element("hr", "separator"), element("span", "detail-title", tr(titleKey)), ...nodes);
  return box;
}

function infoRows(data) {
  const list = element("div", "info-list");
  for (const row of data.info) list.append(element("span", "info-name", row.name), element("span", "info-value selectable", row.value));
  if (data.rating?.value) list.append(element("span", "info-name", ""), element("span", "info-value", tr("detail.rating", { value: i18n.number(data.rating.value), count: i18n.number(data.rating.count ?? 0) })));
  return list;
}

function mediaNode(data) {
  const slides = [data.cover, ...data.screenshots].filter(Boolean);
  const box = element("div", "carousel");
  const track = element("div", "carousel-track");
  for (const picture of slides) {
    const item = element("div", "carousel-item aspect-ratio media-item");
    item.style.setProperty("--ratio", player.ratio);
    item.style.backgroundImage = `url("${picture}")`;
    track.append(item);
  }
  const controls = element("div", "carousel-controls");
  for (const [direction, glyph] of [["previous", "chevron-left"], ["next", "chevron-right"]]) {
    const button = element("button", "square");
    button.type = "button";
    button.dataset.carousel = direction;
    button.setAttribute("aria-label", tr(`detail.${direction}`));
    button.append(icon(glyph));
    controls.append(button);
  }
  box.append(track, controls);
  if (slides.length) components.carousel(box);
  else box.classList.add("hidden");
  return box;
}

function playerNode(embed, stop) {
  const box = element("div", "player-box");
  const screen = element("div", "player aspect-ratio");
  screen.style.setProperty("--ratio", embed.width && embed.height ? `${embed.width} / ${embed.height}` : player.ratio);
  const frame = element("iframe", "player-frame");
  frame.title = tr("play.label");
  frame.setAttribute("sandbox", player.sandbox);
  frame.setAttribute("allow", player.allow);
  frame.allowFullscreen = true;
  frame.referrerPolicy = "no-referrer";
  const source = `${api.embed}${embed.upload}?${new URLSearchParams(player.query)}`;
  frame.src = source;
  screen.append(frame);
  const bar = element("div", "player-bar");
  const action = (glyph, key, work) => {
    const button = element("button");
    button.type = "button";
    button.append(icon(glyph), element("span", "", tr(key)));
    button.addEventListener("click", work);
    bar.append(button);
  };
  action("stop", "play.stop", stop);
  action("refresh", "play.reload", () => {
    frame.src = source;
  });
  action("grid", "play.fullscreen", () => frame.requestFullscreen?.().catch((error) => popups.toast(error.message, { kind: "error" })));
  box.append(screen, bar);
  return box;
}

function download(url, name) {
  const link = Object.assign(document.createElement("a"), { href: url, rel: "noopener", download: name });
  document.body.append(link);
  link.click();
  link.remove();
  popups.toast(tr("files.started", { name }));
}

function filesNode(author, slug) {
  const box = element("div", "files");
  const loading = element("div", "loading-line");
  loading.append(element("div", "spinner"), element("span", "", tr("files.loading")));
  box.append(loading);
  request(`/uploads/${author}/${slug}`)
    .then((body) => {
      if (!body.uploads.length) return box.replaceChildren(element("span", "hint", tr("files.none")));
      box.replaceChildren(...body.uploads.map((item) => fileRow(author, slug, item)));
    })
    .catch((error) => {
      box.replaceChildren(element("span", "hint", tr("files.failed", { message: error.message })));
    });
  return box;
}

function fileRow(author, slug, item) {
  const row = element("div", "file");
  const text = element("div", "file-text");
  text.append(element("span", "file-name selectable", item.name), element("span", "file-meta", [item.size, item.date].filter(Boolean).join(" · ")));
  const button = element("button", "square primary");
  button.type = "button";
  button.dataset.tooltip = tr("files.download", { name: item.name });
  button.setAttribute("aria-label", button.dataset.tooltip);
  button.append(icon("download"));
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const body = await request(`/file/${author}/${slug}/${item.id}`);
      download(body.url, item.name);
    } catch (error) {
      popups.toast(error.message, { kind: "error" });
    } finally {
      button.disabled = false;
    }
  });
  row.append(text, platformsNode(item.platforms), button);
  return row;
}

function detailNodes(author, slug, data) {
  const slot = element("div", "media-slot");
  const media = mediaNode(data);
  slot.append(media);
  const actions = element("div", "detail-actions");
  const action = (glyph, key, work, kind = "") => {
    const button = element("button", kind);
    button.type = "button";
    button.append(icon(glyph), element("span", "", tr(key)));
    button.addEventListener("click", work);
    actions.append(button);
    return button;
  };
  let playing = false;
  const stop = () => {
    playing = false;
    slot.replaceChildren(media);
  };
  const start = async () => {
    if (playing) return;
    if (preferences().confirmPlay && !(await popups.ask({ title: tr("play.title"), text: tr("play.text"), ok: tr("play.ok") }))) return;
    playing = true;
    slot.replaceChildren(playerNode(data.embed, stop));
  };
  if (data.embed) action("play", "play.start", start, "primary");
  let files = null;
  action("download", "files.button", () => {
    if (!files) {
      files = section("files.title", filesNode(author, slug));
      bar.after(files);
    }
    files.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  action("external", "detail.open", () => window.open(`https://${author}${api.siteSuffix}/${slug}`, "_blank", "noopener"));
  const price = element("div", "detail-price");
  price.append(element("span", "game-final", data.buy.note || data.buy.label || tr("detail.free")));
  const bar = element("div", "detail-bar");
  bar.append(price, actions);
  const tags = element("div", "badges");
  for (const tag of data.tags.slice(0, limits.detailTags)) {
    const id = tag.slug.replace(/^tag-/, "");
    if (!valid(id)) continue;
    state.labels.set(`tag:${id}`, tag.label);
    const button = element("button", "chip");
    button.type = "button";
    button.append(element("span", "", tag.label));
    button.addEventListener("click", () => {
      button.closest("dialog")?.close();
      state.term = "";
      els.gameSearch.value = "";
      toggle(groups.find((group) => group.id === "tag"), id, true);
    });
    tags.append(button);
  }
  const nodes = [slot, element("span", "detail-lead selectable", data.text), bar];
  if (tags.children.length) nodes.push(section("detail.tags", tags));
  if (data.info.length || data.rating?.value) nodes.push(infoRows(data));
  if (data.description) nodes.push(section("detail.about", element("div", "detail-text selectable", data.description)));
  return nodes;
}

async function openGame(author, slug, name = "") {
  state.game = `${author}/${slug}`;
  writeAddress();
  const box = element("div", "game-detail");
  const loading = element("div", "loading-line");
  loading.append(element("div", "spinner"), element("span", "", tr("detail.loading")));
  box.append(loading);
  popups.sheet({ title: name, node: box, side: "end" }).then(() => {
    if (state.game === `${author}/${slug}`) {
      state.game = "";
      writeAddress();
    }
  });
  try {
    const data = await request(`/game/${author}/${slug}`);
    const title = box.closest(".shared-sheet")?.querySelector(".shared-sheet-title");
    if (title) title.textContent = data.title;
    box.replaceChildren(...detailNodes(author, slug, data));
  } catch (error) {
    popups.toast(tr("detail.failed", { message: error.message }), { kind: "error" });
    box.closest("dialog")?.close();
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

function fillSelects() {
  els.sortSelect.replaceChildren(...sorts.map((item) => option(item.id, tr(`sort.${item.id}`))));
  els.sortSelect.value = state.sort;
}

const searchSoon = later(() => run(), api.searchMs);

els.gameSearch.value = state.term;
fillSelects();
els.gameSearch.addEventListener("input", () => {
  state.term = els.gameSearch.value.trim();
  writeAddress();
  renderSelected();
  searchSoon();
});
els.gameSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") run();
});
els.sortSelect.addEventListener("change", () => {
  state.sort = els.sortSelect.value;
  writeAddress();
  renderSelected();
  run();
});
els.moreButton.addEventListener("click", () => run(true));
els.retryButton.addEventListener("click", () => run());
els.offlineButton.addEventListener("click", showCommand);
new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting) && !state.loading && state.more) run(true);
}, { root: els.resultsArea, rootMargin: "0px 0px 400px 0px" }).observe(els.moreButton);

i18n.onChange(() => {
  fillSelects();
  renderFilters();
  renderSelected();
  renderResults();
});

account.bind(els.accountButton);
renderFilters();
renderSelected();
renderResults();
await connect();
