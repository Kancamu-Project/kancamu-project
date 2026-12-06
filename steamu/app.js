import { toolsmu, i18n, popups, account, settings, urlState, autocomplete, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);
i18n.selects();

const { element, icon } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "filters", "store-search", "list-select", "sort-select", "selected", "results-area", "results", "more-button", "empty-state",
  "offline-button", "retry-button", "status", "account-button",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, steamLanguages, params, excludes, facets, lists, sorts, pageSizes, platformIcons, reviewKinds, reviewFilters, reviewPage, detailTags, skeletonRows, mediaRatio, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("steamu", defaults);
const pick = (items, id) => items.find((item) => item.id === id) ?? items[0];

const state = {
  phase: "connecting",
  info: null,
  groups: [],
  counts: {},
  labels: new Map(),
  rows: new Map(),
  term: urlState.get("q"),
  list: pick(lists, urlState.get("list")).id,
  sort: pick(sorts, urlState.get("sort")).id,
  active: new Map(params.map((name) => [name, new Set(urlState.get(name).split(",").filter(Boolean))])),
  maxPrice: urlState.get("maxprice"),
  items: [],
  rendered: 0,
  total: 0,
  loading: false,
  failed: "",
  run: 0,
  skeleton: false,
  suggested: [],
  app: urlState.get("app"),
};

const number = (value) => i18n.number(value);
const date = (seconds) => new Intl.DateTimeFormat(i18n.lang, { dateStyle: "medium" }).format(new Date(seconds * 1000));
const option = (value, text) => Object.assign(element("option"), { value, textContent: text });
const later = (work, wait) => {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(work, wait);
  };
};

async function request(path, query = {}) {
  const url = new URL(`/${api.name}${path}`, toolsmu.url);
  const common = { cc: preferences().country, l: steamLanguages[i18n.lang] ?? "english", ...query };
  for (const [name, value] of Object.entries(common)) if (value !== "" && value !== undefined) url.searchParams.set(name, value);
  const response = await fetch(url, { signal: AbortSignal.timeout(api.timeoutMs) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? String(response.status));
  return body;
}

function searchQuery() {
  const query = { term: state.term, sort_by: pick(sorts, state.sort).value, filter: pick(lists, state.list).value, maxprice: state.maxPrice };
  for (const [name, values] of state.active) if (values.size) query[name] = [...values].join(",");
  return query;
}

function writeAddress() {
  const values = { q: state.term, sort: state.sort === sorts[0].id ? "" : state.sort, list: state.list === lists[0].id ? "" : state.list, maxprice: state.maxPrice, app: state.app };
  for (const [name, set] of state.active) values[name] = [...set].join(",");
  urlState.set(values);
}

function labelOf(param, value) {
  const base = Object.entries(excludes).find(([, exclude]) => exclude === param)?.[0] ?? param;
  const label = state.labels.get(`${base}:${value}`) ?? value;
  return param === base ? label : tr("filters.not", { name: label });
}

function priceLabel() {
  const group = state.groups.find((item) => item.type === "range");
  return group?.stops.find((stop) => String(stop.price) === state.maxPrice)?.label ?? state.maxPrice;
}

function renderSelected() {
  const chips = [];
  const chip = (text, remove) => {
    const button = element("button", "chip");
    button.type = "button";
    button.dataset.tooltip = tr("filters.remove", { name: text });
    button.setAttribute("aria-label", button.dataset.tooltip);
    button.append(element("span", "", text), icon("close"));
    button.addEventListener("click", remove);
    chips.push(button);
  };
  for (const [param, values] of state.active) for (const value of values) chip(labelOf(param, value), () => toggle(param, value, false));
  if (state.maxPrice) chip(tr("filters.maxPrice", { label: priceLabel() }), () => setPrice(""));
  if (chips.length > 1) {
    const clear = element("button", "ghost");
    clear.type = "button";
    clear.append(element("span", "", tr("filters.clear")));
    clear.addEventListener("click", clearFilters);
    chips.push(clear);
  }
  els.selected.replaceChildren(...chips);
  els.selected.classList.toggle("hidden", !chips.length);
}

function toggle(param, value, on) {
  const set = state.active.get(param);
  if (on) set.add(value);
  else set.delete(value);
  const exclude = excludes[param] ?? Object.entries(excludes).find(([, other]) => other === param)?.[0];
  if (on && exclude) state.active.get(exclude).delete(value);
  changed();
}

function setPrice(value) {
  state.maxPrice = value;
  changed();
}

function clearFilters() {
  for (const set of state.active.values()) set.clear();
  state.maxPrice = "";
  changed();
}

const searchSoon = later(() => run(), api.searchMs);

function changed() {
  syncFilters();
  renderSelected();
  writeAddress();
  run();
}

function checkRow(group, item, index) {
  const row = element("div", "filter-option");
  const label = element("label", "filter-label");
  const box = element("input");
  box.type = "checkbox";
  box.className = "checkbox";
  box.addEventListener("change", () => toggle(item.param, item.value, box.checked));
  const count = element("span", "filter-count");
  label.append(box, element("span", "filter-name", item.label), count);
  row.append(label);
  const exclude = excludes[item.param];
  if (exclude) {
    const button = element("button", "square ghost filter-exclude");
    button.type = "button";
    button.dataset.tooltip = tr("filters.exclude", { name: item.label });
    button.setAttribute("aria-label", button.dataset.tooltip);
    button.append(icon("close"));
    button.addEventListener("click", () => toggle(exclude, item.value, !state.active.get(exclude).has(item.value)));
    row.append(button);
  }
  state.labels.set(`${item.param}:${item.value}`, item.label);
  state.rows.set(`${item.param}:${item.value}`, { group: group.id, row, box, count, index, label: item.label.toLowerCase(), param: item.param, value: item.value });
  return row;
}

function buildGroup(group) {
  const body = element("div", "filter-group-body");
  const view = { query: "", expanded: false };
  if (group.type === "range") {
    const slider = element("input", "slider price-slider");
    slider.type = "range";
    slider.min = "0";
    slider.max = String(group.stops.length - 1);
    slider.step = "1";
    slider.setAttribute("aria-label", group.title || tr("filters.price"));
    const text = element("span", "price-label");
    const show = () => {
      const index = Math.max(0, group.stops.findIndex((stop) => String(stop.price) === state.maxPrice));
      slider.value = String(state.maxPrice ? index : group.stops.length - 1);
      text.textContent = group.stops[Number(slider.value)].label;
    };
    slider.addEventListener("input", () => {
      text.textContent = group.stops[Number(slider.value)].label;
    });
    slider.addEventListener("change", () => {
      const stop = group.stops[Number(slider.value)];
      setPrice(stop.price === null ? "" : String(stop.price));
    });
    group.refresh = show;
    body.append(text, slider, ...(group.options ?? []).map((item, index) => checkRow(group, item, index)));
    show();
  } else {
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
      let shown = 0;
      for (const item of group.options) {
        const entry = state.rows.get(`${item.param}:${item.value}`);
        const selected = entry.box.checked || state.active.get(excludes[item.param])?.has(item.value);
        const visible = view.query ? entry.label.includes(view.query) : view.expanded || entry.index < facets.visible || selected;
        entry.row.classList.toggle("hidden", !visible);
        if (visible) shown++;
      }
      if (more) {
        more.replaceChildren(element("span", "", tr(view.expanded ? "filters.less" : "filters.more")));
        more.classList.toggle("hidden", !!view.query);
      }
      list.dataset.shown = String(shown);
    };
    group.refresh();
  }
  if (!group.title) return body;
  return components.make("collapsible", { heading: group.title, ...(facets.expanded.includes(group.id) ? { open: "" } : {}) }, [body]);
}

function syncFilters() {
  for (const entry of state.rows.values()) {
    entry.box.checked = !!state.active.get(entry.param)?.has(entry.value);
    entry.row.classList.toggle("excluded", !!state.active.get(excludes[entry.param])?.has(entry.value));
    const count = state.counts[entry.param]?.[entry.value];
    entry.count.textContent = count === undefined ? "" : number(count);
  }
  for (const group of state.groups) group.refresh?.();
}

function renderFilters() {
  state.rows.clear();
  els.filters.replaceChildren(...state.groups.map(buildGroup));
  syncFilters();
}

async function loadFilters() {
  const body = await request("/filters");
  state.groups = body.groups;
  state.counts = {};
  renderFilters();
  renderSelected();
  loadCounts();
}

async function loadCounts() {
  const run = state.run;
  try {
    const body = await request("/filters", searchQuery());
    if (run !== state.run) return;
    state.counts = { tags: body.counts.tags, deck_compatibility: body.counts.deck_compatibility };
    syncFilters();
  } catch {
    state.counts = {};
  }
}

function priceNode(price) {
  const box = element("div", "result-price");
  if (price.discount) {
    box.append(element("span", "badge success", `-${price.discount}%`));
    box.append(element("span", "result-original", price.original));
  }
  box.append(element("span", "result-final", price.final));
  return box;
}

function platformsNode(platforms) {
  const box = element("span", "platforms");
  for (const name of platforms) {
    const glyph = platformIcons[name];
    if (!glyph) continue;
    const mark = icon(glyph);
    mark.dataset.tooltip = tr(`platform.${glyph}`);
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", mark.dataset.tooltip);
    box.append(mark);
  }
  return box;
}

function reviewNode(review) {
  if (!review?.label) return element("span");
  const badge = element("span", `badge ${reviewKinds[review.tone] ?? ""}`, review.label);
  badge.dataset.tooltip = review.summary;
  return badge;
}

function rowOf(item) {
  const row = element("button", "result");
  row.type = "button";
  row.setAttribute("aria-label", tr("row.open", { name: item.name }));
  const capsule = element("div", "result-capsule aspect-ratio");
  capsule.style.backgroundImage = `url("${item.image}")`;
  const info = element("div", "result-info");
  info.append(element("span", "result-title", item.name));
  const meta = element("div", "result-meta");
  meta.append(platformsNode(item.platforms), element("span", "result-released", item.released));
  info.append(meta);
  const side = element("div", "result-side");
  if (item.prepurchase) side.append(element("span", "badge info", item.prepurchase));
  side.append(reviewNode(item.review), priceNode(item.price));
  row.append(capsule, info, side);
  row.addEventListener("click", () => (item.kind === "app" ? openApp(item.id, item.name) : window.open(`https://store.steampowered.com/${item.kind}/${item.id}`, "_blank", "noopener")));
  return row;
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
    els.results.replaceChildren(...Array.from({ length: skeletonRows }, () => element("div", "skeleton result-skeleton")));
    Object.assign(state, { skeleton: true, rendered: 0 });
  } else if (!searching && state.skeleton) {
    els.results.replaceChildren();
    Object.assign(state, { skeleton: false, rendered: 0 });
  }
  if (state.rendered > state.items.length) {
    els.results.replaceChildren();
    state.rendered = 0;
  }
  els.results.append(...state.items.slice(state.rendered).map(rowOf));
  state.rendered = state.items.length;
  els.moreButton.classList.toggle("hidden", state.items.length >= state.total || !state.items.length);
  els.moreButton.disabled = state.loading;
  const ready = state.phase === "ready" && !state.failed;
  say(ready ? (searching ? tr("results.loading") : tr("results.count", { count: number(state.total) })) : offline ? tr("offline.hint") : "");
}

async function run(append = false) {
  if (state.phase !== "ready") return;
  const run = ++state.run;
  state.loading = true;
  state.failed = "";
  if (!append) {
    state.items = [];
    state.total = 0;
  }
  renderResults();
  try {
    const body = await request("/search", { ...searchQuery(), start: append ? state.items.length : 0, count: preferences().pageSize });
    if (run !== state.run) return;
    state.items = append ? [...state.items, ...body.items] : body.items;
    state.total = body.total;
    if (!append) {
      els.resultsArea.scrollTop = 0;
      loadCounts();
    }
  } catch (error) {
    if (run !== state.run) return;
    state.failed = tr("load.failed", { message: error.message });
    popups.toast(state.failed, { kind: "error" });
  } finally {
    if (run === state.run) {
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
  Object.assign(state, { phase: "ready", info });
  popups.toast(tr("offline.connected"), { kind: "success" });
  try {
    await loadFilters();
  } catch (error) {
    popups.toast(tr("load.failed", { message: error.message }), { kind: "error" });
  }
  run();
  if (state.app) openApp(Number(state.app));
}

function section(titleKey, ...nodes) {
  const box = element("div", "detail-section");
  box.append(element("hr", "separator"), element("span", "detail-title", tr(titleKey)), ...nodes);
  return box;
}

function badges(items) {
  const box = element("div", "badges");
  box.append(...items.map((text) => element("span", "badge", text)));
  return box;
}

function infoRows(data) {
  const rows = [];
  const add = (key, value) => value !== undefined && value !== null && value !== "" && rows.push([key, value]);
  add("detail.released", data.release_date?.date);
  add("detail.developers", data.developers?.join(", "));
  add("detail.publishers", data.publishers?.join(", "));
  add("detail.metacritic", data.metacritic?.score);
  add("detail.recommendations", data.recommendations === undefined ? "" : number(data.recommendations));
  add("detail.achievements", data.achievements === undefined ? "" : number(data.achievements));
  add("detail.age", data.required_age ? tr("detail.ageValue", { age: data.required_age }) : "");
  add("detail.languages", data.languages);
  add("detail.notes", data.notes);
  const list = element("div", "info-list");
  for (const [key, value] of rows) list.append(element("span", "info-name", tr(key)), element("span", "info-value selectable", String(value)));
  const platforms = Object.entries(data.platforms ?? {}).filter(([, on]) => on).map(([name]) => name);
  if (platforms.length) {
    const box = element("span", "info-value");
    box.append(platformsNode(platforms.map((name) => (name === "windows" ? "win" : name))));
    list.prepend(element("span", "info-name", tr("detail.platforms")), box);
  }
  return list;
}

function mediaNode(data) {
  const slides = [
    ...data.trailers.map((trailer) => ({ kind: "video", thumbnail: trailer.thumbnail, sources: trailer.sources })),
    ...data.screenshots.map((shot) => ({ kind: "image", full: shot.full })),
  ];
  const box = element("div", "carousel");
  const track = element("div", "carousel-track");
  for (const slide of slides) {
    const item = element("div", "carousel-item aspect-ratio media-item");
    item.style.setProperty("--ratio", mediaRatio);
    if (slide.kind === "video") {
      const video = element("video", "media-video");
      video.controls = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      if (slide.thumbnail) video.poster = slide.thumbnail;
      for (const source of slide.sources) video.append(Object.assign(element("source"), { src: source.url, type: source.type }));
      item.append(video);
    } else {
      item.classList.add("media-picture");
      item.style.backgroundImage = `url("${slide.full}")`;
    }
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

function requirementsNode(requirements) {
  const parts = Object.entries(requirements).map(([system, block]) => {
    const body = element("div", "requirement selectable");
    for (const kind of ["minimum", "recommended"]) {
      if (block[kind]) body.append(element("span", "requirement-text", block[kind]));
    }
    return components.make("collapsible", { heading: tr(`detail.system.${system}`) }, [body]);
  });
  return parts.length ? section("detail.requirements", ...parts) : null;
}

function reviewCard(review) {
  const notes = [review.early && tr("detail.early"), review.free && tr("detail.free"), review.helpful && tr("detail.helpful", { count: number(review.helpful) })].filter(Boolean);
  const meta = [tr("detail.hours", { hours: number(Math.round((review.minutes ?? 0) / 6) / 10) }), date(review.created)].join(" · ");
  const children = [element("span", "review-text selectable", review.text)];
  if (notes.length) children.push(element("span", "review-meta", notes.join(" · ")));
  const card = components.make("card", { heading: tr(review.up ? "detail.up" : "detail.down"), description: meta }, children);
  card.classList.add("review", review.up ? "up" : "down");
  return card;
}

function reviewsNode(id, summary) {
  const box = element("div", "reviews");
  const line = element("span", "review-summary");
  if (summary?.label) line.textContent = tr("detail.reviewsSummary", { label: summary.label, positive: number(summary.positive), negative: number(summary.negative) });
  const filter = element("select");
  for (const item of reviewFilters) filter.append(option(item.value, tr(`detail.reviews${item.id[0].toUpperCase()}${item.id.slice(1)}`)));
  const field = components.make("field", { label: tr("detail.reviewsFilter") }, [filter]);
  const list = element("div", "review-list");
  const more = element("button", "hidden");
  more.type = "button";
  more.append(element("span", "", tr("detail.reviewsMore")));
  let cursor = "";
  let token = 0;
  const load = async (append) => {
    const mine = ++token;
    if (!append) {
      cursor = "";
      list.replaceChildren();
    }
    more.disabled = true;
    try {
      const body = await request(`/reviews/${id}`, { review_type: filter.value, num_per_page: reviewPage, ...(cursor ? { cursor } : {}) });
      if (mine !== token) return;
      list.append(...body.reviews.map(reviewCard));
      cursor = body.reviews.length ? body.cursor ?? "" : "";
      if (!list.children.length) list.append(element("span", "hint", tr("detail.reviewsNone")));
      more.classList.toggle("hidden", !cursor);
    } catch (error) {
      popups.toast(tr("load.failed", { message: error.message }), { kind: "error" });
    } finally {
      more.disabled = false;
    }
  };
  filter.addEventListener("change", () => load(false));
  more.addEventListener("click", () => load(true));
  box.append(line, field, list, more);
  load(false);
  return box;
}

function priceBlock(data) {
  const box = element("div", "detail-price");
  const price = data.price_overview;
  if (data.is_free) {
    box.append(element("span", "result-final", tr("detail.free.price")));
    return box;
  }
  if (!price) return box;
  if (price.discount_percent) box.append(element("span", "badge success", `-${price.discount_percent}%`), element("span", "result-original", price.initial_formatted));
  box.append(element("span", "result-final", price.final_formatted));
  return box;
}

function detailNodes(id, data) {
  const open = element("button", "primary");
  open.type = "button";
  open.append(icon("external"), element("span", "", tr("detail.open")));
  open.addEventListener("click", () => window.open(`https://store.steampowered.com/app/${id}`, "_blank", "noopener"));
  const install = element("button");
  install.type = "button";
  install.append(icon("download"), element("span", "", tr("detail.install")));
  install.addEventListener("click", () => {
    window.location.href = `${api.installUrl}${id}`;
    popups.toast(tr("detail.installed"));
  });
  const actions = element("div", "detail-actions");
  actions.append(install, open);
  const bar = element("div", "detail-bar");
  bar.append(priceBlock(data), actions);
  const tags = element("div", "badges");
  for (const tag of data.tags.slice(0, detailTags)) {
    const name = state.labels.get(`tags:${tag}`);
    if (!name) continue;
    const button = element("button", "chip");
    button.type = "button";
    button.append(element("span", "", name));
    button.addEventListener("click", () => {
      button.closest("dialog")?.close();
      toggle("tags", String(tag), true);
    });
    tags.append(button);
  }
  const nodes = [mediaNode(data), element("span", "detail-lead selectable", data.short_description), bar];
  if (tags.children.length) nodes.push(section("detail.tags", tags));
  const kinds = [...new Set([...(data.genres ?? []), ...(data.categories ?? [])].map((item) => item.description))];
  if (kinds.length) nodes.push(badges(kinds));
  nodes.push(infoRows(data));
  if (data.about) nodes.push(section("detail.about", element("div", "detail-text selectable", data.about)));
  const requirements = requirementsNode(data.requirements ?? {});
  if (requirements) nodes.push(requirements);
  nodes.push(section("detail.reviews", reviewsNode(id, data.reviews)));
  return nodes;
}

async function openApp(id, name = "") {
  state.app = String(id);
  writeAddress();
  const box = element("div", "app-detail");
  const loading = element("div", "loading-line");
  loading.append(element("div", "spinner"), element("span", "", tr("detail.loading")));
  box.append(loading);
  popups.sheet({ title: name, node: box, side: "end" }).then(() => {
    if (state.app === String(id)) {
      state.app = "";
      writeAddress();
    }
  });
  try {
    const data = await request(`/app/${id}`);
    const title = box.closest(".shared-sheet")?.querySelector(".shared-sheet-title");
    if (title) title.textContent = data.name;
    box.replaceChildren(...detailNodes(id, data));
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

function suggestionsOf() {
  return state.suggested;
}

let refreshing = false;
const suggestSoon = later(async () => {
  const term = els.storeSearch.value.trim();
  if (state.phase !== "ready" || !term) return;
  try {
    const found = await request("/suggest", { term });
    state.suggested = found.map((item) => item.name);
    refreshing = true;
    els.storeSearch.dispatchEvent(new Event("input", { bubbles: true }));
    refreshing = false;
  } catch {
    state.suggested = [];
  }
}, api.suggestMs);

function fillSelects() {
  els.listSelect.replaceChildren(...lists.map((item) => option(item.id, tr(`list.${item.id}`))));
  els.sortSelect.replaceChildren(...sorts.map((item) => option(item.id, tr(`sort.${item.id}`))));
  els.listSelect.value = state.list;
  els.sortSelect.value = state.sort;
}

els.storeSearch.value = state.term;
fillSelects();
autocomplete.attach(els.storeSearch, { suggestions: suggestionsOf });
els.storeSearch.addEventListener("input", () => {
  if (refreshing) return;
  state.term = els.storeSearch.value.trim();
  writeAddress();
  searchSoon();
  suggestSoon();
});
els.storeSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") run();
});
els.listSelect.addEventListener("change", () => {
  state.list = els.listSelect.value;
  writeAddress();
  run();
});
els.sortSelect.addEventListener("change", () => {
  state.sort = els.sortSelect.value;
  writeAddress();
  run();
});
els.moreButton.addEventListener("click", () => run(true));
els.retryButton.addEventListener("click", () => run());
els.offlineButton.addEventListener("click", showCommand);
new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting) && !state.loading && state.items.length < state.total) run(true);
}, { root: els.resultsArea, rootMargin: "0px 0px 400px 0px" }).observe(els.moreButton);

settings.onChange("steamu", defaults, () => {
  if (state.phase !== "ready") return;
  loadFilters().then(() => run());
});
i18n.onChange(() => {
  fillSelects();
  if (state.phase === "ready") loadFilters().then(() => run());
  else renderResults();
});

account.bind(els.accountButton);
renderSelected();
renderResults();
await connect();
