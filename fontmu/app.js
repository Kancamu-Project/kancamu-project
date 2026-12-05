import { i18n, popups, account, settings, urlState, autocomplete, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);
i18n.selects();

const { element, icon } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries([
  "sidebar", "filters", "font-search", "sort-select", "sample-input", "size-slider", "selected", "fonts-area", "fonts", "sentinel", "empty-state", "retry-button", "status", "account-button", "main",
].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { api, batch, skeletonCards, loadParallel, preferredWeight, preferredBold, uses, suggestions, facets, sorts, filters, subsetNames, samples, snippets, settings: { defaults } } = i18n.data;
const say = components.status(els.status);
components.drawer({ sidebar: els.sidebar, button: $("menu-button") });
const preferences = () => settings.get("fontmu", defaults);
const keep = (patch) => settings.set("fontmu", { ...preferences(), ...patch });
const pick = (items, id) => items.find((item) => item.id === id) ?? items[0];
const number = (value) => i18n.number(value);

const state = {
  fonts: [],
  shown: [],
  rendered: 0,
  phase: "idle",
  failed: "",
  term: urlState.get("q"),
  sort: pick(sorts, urlState.get("sort")).id,
  active: new Map(filters.map((filter) => [filter.id, new Set(urlState.get(filter.id).split(",").filter(Boolean))])),
  options: new Map(),
  rows: new Map(),
  counts: new Map(),
  font: urlState.get("font"),
};

const filterOf = (field) => filters.find((item) => item.field === field);
const valuesOf = (font, filter) => [].concat(font[filter.field] ?? []).map(String);
const optionLabel = (filter, value) => {
  if (filter.plain) return value;
  if (filter.id === "subset") return subsetLabel(value);
  const key = `${filter.id}.${value}`;
  return i18n.ui[key] ? tr(key) : value;
};

function subsetLabel(id) {
  const entry = subsetNames[id];
  if (!entry) return id.charAt(0).toUpperCase() + id.slice(1);
  const names = new Intl.DisplayNames([i18n.lang], { type: entry.language ? "language" : "script" });
  const base = entry.language ? names.of(entry.language) : names.of(entry.script);
  return entry.extended ? `${base} (${tr("subset.extended")})` : base;
}

function fits(font, skip = "") {
  if (state.term && !font.family.toLowerCase().includes(state.term.toLowerCase())) return false;
  for (const filter of filters) {
    const wanted = state.active.get(filter.id);
    if (filter.id === skip || !wanted.size) continue;
    const have = valuesOf(font, filter);
    const found = filter.match === "all" ? [...wanted].every((value) => have.includes(value)) : [...wanted].some((value) => have.includes(value));
    if (!found) return false;
  }
  return true;
}

const sorters = {
  name: (a, b) => a.family.localeCompare(b.family, i18n.lang),
  newest: (a, b) => b.lastModified.localeCompare(a.lastModified) || a.family.localeCompare(b.family, i18n.lang),
  weights: (a, b) => b.weights.length - a.weights.length || a.family.localeCompare(b.family, i18n.lang),
  languages: (a, b) => b.subsets.length - a.subsets.length || a.family.localeCompare(b.family, i18n.lang),
};

function buildOptions() {
  state.options.clear();
  for (const filter of filters) {
    const found = new Map();
    for (const font of state.fonts) for (const value of valuesOf(font, filter)) found.set(value, (found.get(value) ?? 0) + 1);
    let values = [...found.keys()].filter((value) => !filter.only || filter.only.includes(value));
    values = filter.order === "number" ? values.sort((a, b) => Number(a) - Number(b)) : values.sort((a, b) => found.get(b) - found.get(a) || a.localeCompare(b));
    state.options.set(filter.id, values);
  }
}

function countFacets() {
  state.counts.clear();
  for (const filter of filters) {
    const counts = new Map();
    for (const font of state.fonts) {
      if (!fits(font, filter.id)) continue;
      for (const value of valuesOf(font, filter)) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    state.counts.set(filter.id, counts);
  }
}

function selectionsText() {
  const parts = [];
  for (const filter of filters) for (const value of state.active.get(filter.id)) parts.push([filter, value]);
  return parts;
}

function writeAddress() {
  const values = { q: state.term, sort: state.sort === sorts[0].id ? "" : state.sort, font: state.font };
  for (const filter of filters) values[filter.id] = [...state.active.get(filter.id)].join(",");
  urlState.set(values);
}

function toggle(filter, value, on) {
  const set = state.active.get(filter.id);
  if (on) set.add(value);
  else set.delete(value);
  changed();
}

function clearFilters() {
  for (const set of state.active.values()) set.clear();
  changed();
}

function changed() {
  apply();
  writeAddress();
}

function renderSelected() {
  const chips = [];
  for (const [filter, value] of selectionsText()) {
    const chip = element("button", "chip");
    chip.type = "button";
    const name = optionLabel(filter, value);
    chip.dataset.tooltip = tr("filters.remove", { name });
    chip.setAttribute("aria-label", chip.dataset.tooltip);
    chip.append(element("span", "", name), icon("close"));
    chip.addEventListener("click", () => toggle(filter, value, false));
    chips.push(chip);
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
}

function buildGroup(filter) {
  const body = element("div", "filter-group-body");
  const values = state.options.get(filter.id);
  const view = { query: "", expanded: false };
  const list = element("div", "filter-list");
  const rows = new Map();
  values.forEach((value, index) => {
    const label = element("label", "filter-label");
    const box = element("input", "checkbox");
    box.type = "checkbox";
    box.addEventListener("change", () => toggle(filter, value, box.checked));
    const count = element("span", "filter-count");
    const text = optionLabel(filter, value);
    label.append(box, element("span", "filter-name", text), count);
    rows.set(value, { label, box, count, index, text: text.toLowerCase() });
    list.append(label);
  });
  state.rows.set(filter.id, rows);
  if (values.length > facets.searchFrom) {
    const finder = components.make("search", { "input-id": `find-${filter.id}`, placeholder: tr("filters.find"), "aria-label": tr("filters.find") });
    finder.querySelector("input").addEventListener("input", (event) => {
      view.query = event.target.value.trim().toLowerCase();
      refresh();
    });
    body.append(finder);
  }
  body.append(list);
  let more = null;
  if (values.length > facets.visible) {
    more = element("button", "ghost");
    more.type = "button";
    more.addEventListener("click", () => {
      view.expanded = !view.expanded;
      refresh();
    });
    body.append(more);
  }
  const refresh = () => {
    for (const [value, row] of rows) {
      const selected = state.active.get(filter.id).has(value);
      const visible = view.query ? row.text.includes(view.query) : view.expanded || row.index < facets.visible || selected;
      row.label.classList.toggle("hidden", !visible);
    }
    if (more) {
      more.replaceChildren(element("span", "", tr(view.expanded ? "filters.less" : "filters.more")));
      more.classList.toggle("hidden", !!view.query);
    }
  };
  filter.refresh = refresh;
  refresh();
  return components.make("collapsible", { heading: tr(`filter.${filter.id}`), ...(facets.expanded.includes(filter.id) ? { open: "" } : {}) }, [body]);
}

function renderFilters() {
  state.rows.clear();
  els.filters.replaceChildren(...filters.map(buildGroup));
  syncFilters();
}

function syncFilters() {
  for (const filter of filters) {
    const counts = state.counts.get(filter.id);
    for (const [value, row] of state.rows.get(filter.id) ?? []) {
      row.box.checked = state.active.get(filter.id).has(value);
      row.count.textContent = counts ? number(counts.get(value) ?? 0) : "";
    }
    filter.refresh?.();
  }
}

const pending = [];
const loadedFiles = new Map();
let running = 0;

const nearestWeight = (font, target) => font.weights.reduce((best, weight) => (Math.abs(weight - target) < Math.abs(best - target) ? weight : best), font.weights[0]);
const chooseWeight = (font) => nearestWeight(font, preferredWeight);
const fileUrl = (font, subset, weight, style) => api.file.replaceAll("{id}", font.id).replaceAll("{subset}", subset).replaceAll("{weight}", String(weight)).replaceAll("{style}", style);

function loadFace(font, subset, weight, style) {
  const key = `${font.id}|${subset}|${weight}|${style}`;
  if (!loadedFiles.has(key)) {
    const name = `fontmu-${font.id}-${subset}-${weight}-${style}`;
    const face = new FontFace(name, `url("${fileUrl(font, subset, weight, style)}")`, { weight: String(weight), style });
    loadedFiles.set(key, face.load().then(() => {
      document.fonts.add(face);
      return name;
    }));
  }
  return loadedFiles.get(key);
}

async function loadFirst(font, subsets, weight, style) {
  for (const subset of subsets) {
    try {
      return { name: await loadFace(font, subset, weight, style), subset };
    } catch {
      loadedFiles.delete(`${font.id}|${subset}|${weight}|${style}`);
    }
  }
  return null;
}

const sampleText = (subset) => preferences().sample.trim() || samples[subset] || samples.latin;
const previewSubsets = (font) => {
  const wanted = [...state.active.get("subset")].find((subset) => font.subsets.includes(subset));
  return [...new Set([wanted, font.defSubset].filter(Boolean))];
};

function drain() {
  while (running < loadParallel && pending.length) {
    const job = pending.shift();
    running++;
    job().finally(() => {
      running--;
      drain();
    });
  }
}

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    watcher.unobserve(entry.target);
    const { font, sample } = entry.target.card;
    pending.push(async () => {
      const result = await loadFirst(font, previewSubsets(font), chooseWeight(font), "normal");
      sample.classList.remove("waiting");
      if (!result) return;
      sample.style.fontFamily = `"${result.name}", sans-serif`;
      sample.style.fontWeight = String(chooseWeight(font));
      sample.textContent = sampleText(result.subset);
      sample.dataset.subset = result.subset;
    });
    drain();
  }
}, { root: els.fontsArea, rootMargin: "300px 0px" });

function cardOf(font) {
  const card = element("button", "font-card");
  card.type = "button";
  card.setAttribute("aria-label", tr("card.open", { name: font.family }));
  const head = element("div", "font-head");
  head.append(element("span", "font-name", font.family), element("span", "badge", optionLabel(filterOf("category"), font.category)));
  const sample = element("div", "font-sample waiting", sampleText(font.defSubset));
  const meta = element("div", "font-meta");
  meta.append(element("span", "", tr("card.weights", { count: number(font.weights.length) })), element("span", "", tr("card.languages", { count: number(font.subsets.length) })));
  card.append(head, sample, meta);
  card.card = { font, sample };
  card.addEventListener("click", () => openFont(font));
  watcher.observe(card);
  return card;
}

function renderMore() {
  const next = state.shown.slice(state.rendered, state.rendered + batch);
  els.fonts.append(...next.map(cardOf));
  state.rendered += next.length;
}

function applySample() {
  const size = Number(preferences().size);
  els.fonts.style.setProperty("--sample-size", `calc(var(--unit) * ${size})`);
  for (const card of els.fonts.children) {
    const sample = card.card?.sample;
    if (sample) sample.textContent = sampleText(sample.dataset.subset ?? card.card.font.defSubset);
  }
}

function apply() {
  state.shown = state.fonts.filter((font) => fits(font)).sort(sorters[state.sort]);
  state.rendered = 0;
  els.fonts.replaceChildren();
  els.fontsArea.scrollTop = 0;
  countFacets();
  syncFilters();
  renderSelected();
  renderMore();
  render();
}

function render() {
  const loading = state.phase === "loading";
  const failed = state.phase === "failed";
  const none = state.phase === "ready" && !state.shown.length;
  els.emptyState.classList.toggle("hidden", !(failed || none));
  els.retryButton.classList.toggle("hidden", !failed);
  if (failed) {
    els.emptyState.heading = tr("results.failed");
    els.emptyState.text = state.failed;
  } else if (none) {
    els.emptyState.heading = tr("results.none");
    els.emptyState.text = tr("results.noneText");
  }
  if (loading && !els.fonts.children.length) els.fonts.replaceChildren(...Array.from({ length: skeletonCards }, () => element("div", "skeleton font-skeleton")));
  say(loading ? tr("results.loading") : state.phase === "ready" ? tr("results.count", { count: number(state.shown.length) }) : "");
}

async function load() {
  if (state.phase === "loading" || state.phase === "ready") return;
  state.phase = "loading";
  state.failed = "";
  render();
  try {
    const response = await fetch(api.list, { signal: AbortSignal.timeout(api.timeoutMs) });
    if (!response.ok) throw new Error(String(response.status));
    state.fonts = await response.json();
    state.phase = "ready";
    buildOptions();
    renderFilters();
    apply();
    if (state.font) openFont(state.fonts.find((font) => font.id === state.font));
  } catch (error) {
    state.phase = "failed";
    state.failed = tr("load.failed", { message: error.message });
    popups.toast(state.failed, { kind: "error" });
    render();
  }
}

function fill(template, font, fields) {
  return template.replaceAll("{id}", font.id).replaceAll("{family}", font.family).replaceAll("{subset}", fields.subset).replaceAll("{weight}", String(fields.weight)).replaceAll("{style}", fields.style).replaceAll("{file}", fileUrl(font, fields.subset, fields.weight, fields.style));
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    popups.toast(tr("copied"));
  } catch (error) {
    popups.toast(error.message, { kind: "error" });
  }
}

function snippetNode(font) {
  const fields = { subset: font.defSubset, weight: chooseWeight(font), style: "normal" };
  const box = element("div", "detail-section");
  box.append(element("span", "detail-title", tr("detail.use")));
  for (const { label, template } of snippets) {
    const text = fill(template, font, fields);
    const block = element("div", "code-block");
    block.dir = "ltr";
    block.append(element("pre", "selectable", text));
    const button = element("button", "snippet-copy");
    button.type = "button";
    button.append(icon("copy"), element("span", "", tr("snippet.copy")));
    button.addEventListener("click", () => copy(text));
    const part = element("div", "snippet");
    part.append(element("span", "snippet-label", tr(label)), block, button);
    box.append(part);
  }
  return box;
}

function specimenNode(font) {
  const box = element("div", "detail-section");
  box.append(element("span", "detail-title", tr("detail.weights")));
  const styles = ["normal", "italic"].filter((style) => font.styles.includes(style));
  for (const style of styles) {
    for (const weight of font.weights) {
      const row = element("div", "specimen");
      const label = tr(`weight.${weight}`);
      row.append(element("span", "specimen-label", style === "italic" ? `${label} · ${tr("detail.italic")}` : label));
      const text = element("div", "specimen-text waiting", sampleText(font.defSubset));
      row.append(text);
      box.append(row);
      loadFirst(font, [font.defSubset], weight, style).then((result) => {
        text.classList.remove("waiting");
        if (!result) return;
        text.style.fontFamily = `"${result.name}", sans-serif`;
        text.style.fontWeight = String(weight);
        text.style.fontStyle = style;
      });
    }
  }
  return box;
}

function useNode(font) {
  const own = () => settings.get("appearance");
  const section = element("div", "detail-section");
  const row = element("div", "badges");
  const buttons = uses.map((use) => {
    const toggle = element("button", "toggle", tr(`use.${use.id}`));
    toggle.type = "button";
    toggle.addEventListener("click", () => {
      const on = own()[use.key]?.id === font.id;
      const subset = font.subsets.includes("latin") ? "latin" : font.defSubset;
      settings.set("appearance", { ...own(), [use.key]: on ? null : { id: font.id, family: font.family, subset, regular: nearestWeight(font, preferredWeight), bold: nearestWeight(font, preferredBold) } });
      popups.toast(tr(on ? "use.reset" : "use.set", { name: font.family, kind: tr(`use.kind.${use.id}`) }));
      sync();
    });
    return { use, toggle };
  });
  const sync = () => {
    for (const { use, toggle } of buttons) {
      const on = own()[use.key]?.id === font.id;
      toggle.classList.toggle("on", on);
      toggle.setAttribute("aria-pressed", String(on));
    }
  };
  sync();
  row.append(...buttons.map(({ toggle }) => toggle));
  section.append(element("span", "detail-title", tr("use.title")), row);
  return section;
}

function openFont(font) {
  if (!font) return;
  state.font = font.id;
  writeAddress();
  const box = element("div", "font-detail");
  const badges = element("div", "badges");
  badges.append(element("span", "badge", optionLabel(filterOf("category"), font.category)), element("span", "badge", font.license));
  if (font.variable) badges.append(element("span", "badge info", optionLabel(filterOf("variable"), "true")));
  const open = element("button", "primary");
  open.type = "button";
  open.append(icon("external"), element("span", "", tr("detail.open")));
  open.addEventListener("click", () => window.open(api.page.replaceAll("{id}", font.id), "_blank", "noopener"));
  const bar = element("div", "detail-bar");
  bar.append(badges, open);
  const languages = element("div", "badges");
  languages.append(...font.subsets.map((subset) => element("span", "badge", subsetLabel(subset))));
  const updated = element("span", "specimen-label", tr("detail.updated", { date: new Intl.DateTimeFormat(i18n.lang, { dateStyle: "medium" }).format(new Date(font.lastModified)) }));
  const languagesSection = element("div", "detail-section");
  languagesSection.append(element("span", "detail-title", tr("detail.languages")), languages);
  box.append(bar, updated, useNode(font), specimenNode(font), languagesSection, snippetNode(font));
  popups.sheet({ title: font.family, node: box, side: "end" }).then(() => {
    if (state.font === font.id) {
      state.font = "";
      writeAddress();
    }
  });
}

function fillSelects() {
  els.sortSelect.replaceChildren(...sorts.map((item) => Object.assign(element("option"), { value: item.id, textContent: tr(`sort.${item.id}`) })));
  els.sortSelect.value = state.sort;
}

const debounce = (work, wait) => {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(work, wait);
  };
};
const searchSoon = debounce(() => {
  state.term = els.fontSearch.value.trim();
  changed();
}, 200);

els.fontSearch.value = state.term;
els.sampleInput.value = preferences().sample;
els.sizeSlider.value = String(preferences().size);
fillSelects();
autocomplete.attach(els.fontSearch, { max: suggestions, suggestions: () => state.fonts.map((font) => font.family) });
els.fontSearch.addEventListener("input", searchSoon);
els.sortSelect.addEventListener("change", () => {
  state.sort = els.sortSelect.value;
  changed();
});
els.sampleInput.addEventListener("input", debounce(() => {
  keep({ sample: els.sampleInput.value });
  applySample();
}, 150));
els.sizeSlider.addEventListener("input", () => {
  keep({ size: Number(els.sizeSlider.value) });
  applySample();
});
els.retryButton.addEventListener("click", () => {
  state.phase = "idle";
  load();
});
settings.onChange("fontmu", defaults, () => {
  els.sampleInput.value = preferences().sample;
  els.sizeSlider.value = String(preferences().size);
  applySample();
});
i18n.onChange(() => {
  fillSelects();
  if (state.phase === "ready") {
    renderFilters();
    apply();
  } else render();
});

new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting) && state.rendered < state.shown.length) renderMore();
}, { root: els.fontsArea, rootMargin: "600px 0px" }).observe(els.sentinel);

const starter = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  starter.disconnect();
  load();
});
if (els.main.getClientRects().length) {
  starter.disconnect();
  load();
} else starter.observe(els.main);

applySample();
account.bind(els.accountButton);
render();
