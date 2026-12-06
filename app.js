import { toolsmu, i18n, popups, account, settings, storage, autocomplete, components } from "./assets/js/shared.js";
import appData from "./data.js";

const PINS = "pins";
const PIN_FILE = "pins.json";
const state = {
    pins: [],
    iconSprite: null,
    tags: {},
    projects: [],
    tag: "all",
    publisher: "all",
    alternative: "all",
    sort: "asc",
    query: "",
    view: "grid",
    tabs: [],
    active: null,
    page: "",
    frames: {},
};

function saveFilters(push = false) {
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.tag !== "all") params.set("tag", state.tag);
    if (state.publisher !== "all") params.set("publisher", state.publisher);
    if (state.alternative !== "all") params.set("alternative", state.alternative);
    if (state.sort !== "asc") params.set("sort", state.sort);
    if (state.view !== "grid") params.set("view", state.view);
    if (state.tabs.length) params.set("tabs", state.tabs.join(","));
    if (state.page) params.set("page", state.page);
    if (state.active) params.set("tab", state.active);
    for (const id of state.tabs) if (state.frames[id]) params.set(`s.${id}`, state.frames[id]);
    const search = params.toString();
    const address = location.pathname + (search ? `?${search}` : "") + location.hash;
    const current = location.pathname + location.search + location.hash;
    if (push && address !== current) history.pushState(null, "", address); else history.replaceState(null, "", address);
    syncControls();
}

function restoreFilters() {
    const params = new URLSearchParams(location.search);
    const tag = params.get("tag");
    if (tag && state.tags[tag]) state.tag = tag;
    state.publisher = params.get("publisher") || "all";
    state.alternative = params.get("alternative") || "all";
    if (["asc", "desc"].includes(params.get("sort"))) state.sort = params.get("sort");
    state.query = params.get("q") || "";
    if (["grid", "list"].includes(params.get("view"))) state.view = params.get("view");

    const known = state.projects.map((project) => project.id);
    state.tabs = [...new Set((params.get("tabs") || "").split(","))].filter((id) => known.includes(id));
    for (const id of state.tabs) if (params.get(`s.${id}`)) state.frames[id] = params.get(`s.${id}`);
    state.page = Object.keys(i18n.data.pages).includes(params.get("page")) ? params.get("page") : "";
    const active = params.get("tab");
    state.active = state.tabs.includes(active) ? active : null;
}

function goHome() {
    state.active = null;
    state.page = "";
    saveFilters(true);
    renderTabs();
    syncViewer();
    renderPage();
}

function setBrand(site) {
    const button = document.getElementById("brand-button");
    button.style.setProperty("--color", projectColor(site));
    const icon = createElement("div", "app-icon");
    icon.style.backgroundImage = `url(${JSON.stringify(site.icon)})`;
    button.replaceChildren(icon, createNameElement(pickText(site.name), site.highlight && pickText(site.highlight)));
    button.addEventListener("click", goHome);
}

const pinSync = { store: null, token: "", timer: 0 };

async function openPinStore() {
    const signedIn = account.get();
    if (!signedIn) return null;
    if (!pinSync.store || pinSync.token !== signedIn.token) {
        pinSync.store = await storage.connect(i18n.data.storageFolder);
        pinSync.token = signedIn.token;
    }
    return pinSync.store;
}

function savePins(ids, updated) {
    state.pins = ids;
    settings.set(PINS, { ids, updated });
}

function uploadPins() {
    clearTimeout(pinSync.timer);
    if (!account.get()) return;
    pinSync.timer = setTimeout(async () => {
        try {
            const store = await openPinStore();
            if (store) await storage.writeFile(store, PIN_FILE, JSON.stringify({ ids: state.pins, updated: settings.get(PINS, { updated: 0 }).updated }), "Kancamu: save pins");
        } catch (error) {
            popups.toast(t("pin.syncFailed", { message: error.message }), { kind: "error" });
        }
    }, 1500);
}

async function downloadPins() {
    try {
        const store = await openPinStore();
        if (!store) return;
        const text = await storage.readFile(store, PIN_FILE);
        const remote = text ? JSON.parse(text) : null;
        const local = settings.get(PINS, { updated: 0 });
        if (remote && remote.updated > local.updated) {
            savePins(remote.ids, remote.updated);
            renderProjects();
        } else if (local.updated > (remote?.updated || 0)) uploadPins();
    } catch (error) {
        popups.toast(t("pin.syncFailed", { message: error.message }), { kind: "error" });
    }
}

function togglePin(id) {
    savePins(state.pins.includes(id) ? state.pins.filter((item) => item !== id) : [...state.pins, id], Date.now());
    renderProjects();
    uploadPins();
}

function findProject(id) {
    return state.projects.find((project) => project.id === id);
}

function openTab(id) {
    if (!state.tabs.includes(id)) state.tabs.push(id);
    selectTab(id);
}

function selectTab(id) {
    state.active = id;
    saveFilters(true);
    renderTabs();
    syncViewer();
}

function closeTab(id) {
    const index = state.tabs.indexOf(id);
    if (index === -1) return;
    state.tabs.splice(index, 1);
    if (state.active === id) state.active = state.tabs[index - 1] ?? null;
    saveFilters();
    renderTabs();
    syncViewer();
}

function renderTabs() {
    const tabs = document.getElementById("tabs");

    tabs.replaceChildren(
        ...state.tabs.map(findProject).filter(Boolean).map((project) => {
            const tab = createElement("div", "tab");
            tab.dataset.id = project.id;
            tab.style.setProperty("--color", projectColor(project));
            tab.classList.toggle("active", state.active === project.id);

            const select = createElement("button", "select");
            select.title = pickText(project.name);
            const icon = createElement("div", "app-icon");
            setIcon(icon, project);
            select.append(
                icon,
                createNameElement(pickText(project.name), project.highlight && pickText(project.highlight))
            );
            select.addEventListener("click", () => selectTab(project.id));
            select.addEventListener("auxclick", (event) => {
                if (event.button === 1) closeTab(project.id);
            });

            const close = createElement("button", "close");
            close.title = t("close");
            close.appendChild(createGlyph("close"));
            close.addEventListener("click", () => closeTab(project.id));
            tab.append(select, close);
            return tab;
        })
    );
    tabs.querySelector(".tab.active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    updateTabFade();
}

let drag = null, justDragged = false;
function tabsOf(strip) {
    return [...strip.children];
}
document.getElementById("tabs").addEventListener("pointerdown", (event) => {
    const tab = event.target.closest(".tab");
    if (!tab || event.button !== 0 || event.target.closest(".close")) return;
    const strip = event.currentTarget;
    tab.style.transform = "";
    drag = { tab, strip, startX: event.clientX, initialLeft: tab.getBoundingClientRect().left, active: false, pointer: event.pointerId };
});
document.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const { tab, strip } = drag;
    const moved = event.clientX - drag.startX;
    if (!drag.active) {
        if (Math.abs(moved) < 6) return;
        drag.active = true;
        tab.classList.add("dragging");
        try { tab.setPointerCapture(event.pointerId); } catch { }
    }
    const direction = document.documentElement.dir === "rtl" ? -1 : 1;
    const naturalLeft = () => {
        const kept = tab.style.transform;
        tab.style.transform = "";
        const left = tab.getBoundingClientRect().left;
        tab.style.transform = kept;
        return left;
    };
    const place = () => { tab.style.transform = `translateX(${event.clientX - drag.startX - (naturalLeft() - drag.initialLeft)}px)`; };
    place();
    for (let guard = 0; guard < 50; guard++) {
        const box = tab.getBoundingClientRect();
        const center = box.left + box.width / 2;
        const next = tab.nextElementSibling;
        const previous = tab.previousElementSibling;
        const nextBox = next?.getBoundingClientRect();
        const previousBox = previous?.getBoundingClientRect();
        if (next && direction * (center - (nextBox.left + nextBox.width / 2)) > 0) strip.insertBefore(tab, next.nextElementSibling);
        else if (previous && direction * (center - (previousBox.left + previousBox.width / 2)) < 0) strip.insertBefore(tab, previous);
        else break;
        place();
    }
    const area = strip.getBoundingClientRect();
    if (event.clientX > area.right - 32) strip.scrollLeft += 12;
    else if (event.clientX < area.left + 32) strip.scrollLeft -= 12;
});
function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const { tab, strip, active } = drag;
    drag = null;
    if (!active) return;
    tab.classList.remove("dragging");
    tab.style.transform = "";
    try { tab.releasePointerCapture(event.pointerId); } catch { }
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 0);
    state.tabs = tabsOf(strip).map((item) => item.dataset.id);
    saveFilters();
    renderTabs();
}
document.addEventListener("pointerup", endDrag);
document.addEventListener("pointercancel", endDrag);
document.getElementById("tabs").addEventListener("click", (event) => { if (justDragged) { event.stopPropagation(); event.preventDefault(); } }, true);

const WARM_LIMIT = 3;
const WARM_KEEP = 10000;
const warmFrames = new Map();

function makeFrame(project) {
    const frame = createElement("iframe");
    frame.dataset.id = project.id;
    frame.src = project.url + (state.frames[project.id] ? `?${state.frames[project.id]}` : "");
    frame.allow = "fullscreen; clipboard-write";
    return frame;
}

function cool(id) {
    const entry = warmFrames.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.frame.remove();
    warmFrames.delete(id);
}

function warm(id) {
    const entry = warmFrames.get(id);
    if (entry) {
        clearTimeout(entry.timer);
        return;
    }
    const project = findProject(id);
    if (!project || state.tabs.includes(id)) return;
    if (warmFrames.size >= WARM_LIMIT) cool(warmFrames.keys().next().value);
    const frame = makeFrame(project);
    frame.hidden = true;
    frame.dataset.warm = "";
    document.getElementById("viewer").appendChild(frame);
    warmFrames.set(id, { frame, timer: 0 });
}

function coolLater(id) {
    const entry = warmFrames.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => cool(id), WARM_KEEP);
}

function syncViewer() {
    const viewer = document.getElementById("viewer");
    const onHome = !state.active;
    viewer.hidden = onHome;
    document.getElementById("home").hidden = !onHome || !!state.page;
    document.getElementById("page").hidden = !onHome || !state.page;
    document.getElementById("footer").hidden = !onHome;

    viewer.querySelectorAll("iframe").forEach((frame) => {
        if (frame.dataset.warm !== undefined) return;
        if (!state.tabs.includes(frame.dataset.id)) { frame.remove(); delete state.frames[frame.dataset.id]; }
    });
    state.tabs.forEach((id) => {
        const project = findProject(id);
        if (!project) return;
        let frame = viewer.querySelector(`iframe[data-id="${id}"]`);
        if (frame && frame.dataset.warm !== undefined) {
            delete frame.dataset.warm;
            clearTimeout(warmFrames.get(id)?.timer);
            warmFrames.delete(id);
        }
        if (!frame) {
            frame = makeFrame(project);
            viewer.appendChild(frame);
        }
        frame.title = pickText(project.name);
        frame.hidden = id !== state.active;
    });
}

window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.data?.type !== "app:url" || typeof event.data.search !== "string") return;
    const frame = [...document.querySelectorAll("#viewer iframe")].find((candidate) => candidate.contentWindow === event.source);
    if (!frame || !state.tabs.includes(frame.dataset.id)) return;
    if (event.data.search) state.frames[frame.dataset.id] = event.data.search; else delete state.frames[frame.dataset.id];
    saveFilters();
});

function openPage(name) {
    state.page = name;
    saveFilters(true);
    syncViewer();
    renderPage();
    document.getElementById("page").scrollTop = 0;
}

function linksOf({ list, label, url }) {
    const items = list.split(".").reduce((value, key) => value[key], i18n.data);
    return items.map((item) => ({ label: label.replace(/\{(\w+)\}/g, (match, name) => item[name]), url: item[url] }));
}

function sectionNodes(section) {
    const nodes = [createElement("span", "page-heading", pickText(section.heading)), createElement("span", "page-text selectable", pickText(section.text))];
    const linkList = section.links ?? (section.linksFrom ? linksOf(section.linksFrom) : null);
    if (linkList) {
        const links = createElement("div", "page-links");
        links.append(...linkList.map(({ label, url }) => Object.assign(createElement("a", "page-link", label), { href: url, target: "_blank", rel: "noopener noreferrer" })));
        nodes.push(links);
    }
    return nodes;
}

function renderPage() {
    const box = document.getElementById("page");
    const content = i18n.data.pages[state.page];
    if (!content) return box.replaceChildren();
    const body = createElement("div", "document");
    const head = createElement("div", "document-head");
    head.append(createElement("span", "page-title", t(`${state.page}.title`)));
    if (content.updated) head.append(createElement("span", "page-updated", t("page.updated", { date: i18n.date(content.updated, { dateStyle: "long" }) })));
    const sections = content.sections.map((section) => {
        const wrap = createElement("div", "document-section");
        wrap.append(...sectionNodes(section));
        return wrap;
    });
    body.append(head, ...sections);
    box.replaceChildren(body);
}
document.getElementById("about-button").addEventListener("click", () => openPage("about"));
document.getElementById("terms-button").addEventListener("click", () => openPage("terms"));

function syncControls() {
    document.getElementById("reset-button").hidden =
        !state.query && state.tag === "all" && state.publisher === "all" && state.alternative === "all";
    document.getElementById("project-search").value = state.query;
    document.getElementById("sort-order").value = state.sort;
    document.querySelectorAll("#view-toggle button").forEach((button) =>
        button.classList.toggle("active", button.dataset.view === state.view)
    );
}

const pickText = (texts) => i18n.pick(texts);
const t = (key, params) => i18n.t(key, params);

function renderAll() {
    i18n.apply();
    renderTabs();
    renderPublisherSelect();
    renderAlternativeSelect();
    renderTagFilter();
    renderProjects();
    renderPage();
}

function spriteCell(count, columns, index) {
    const wide = columns || count;
    const rows = Math.ceil(count / wide);
    const column = index % wide;
    const row = Math.floor(index / wide);
    return { size: `${wide * 100}% ${rows * 100}%`, position: `${wide > 1 ? (column / (wide - 1)) * 100 : 0}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%` };
}

function setIcon(element, project) {
    const sprite = state.iconSprite;
    const cell = sprite?.cells?.[project.id];
    if (!cell) {
        element.style.backgroundImage = `url(${JSON.stringify(project.icon)})`;
        return;
    }
    const [x, y, side] = cell;
    element.style.backgroundImage = `url(${JSON.stringify(sprite.file)})`;
    element.style.backgroundSize = `${(sprite.width / side) * 100}% ${(sprite.height / side) * 100}%`;
    element.style.backgroundPosition = `${sprite.width > side ? (x / (sprite.width - side)) * 100 : 0}% ${sprite.height > side ? (y / (sprite.height - side)) * 100 : 0}%`;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createButton(className, text) {
    const button = createElement("button", className);
    button.appendChild(createElement("span", "", text));
    return button;
}

function createGlyph(name) {
    return createElement("div", `glyph ${name}`);
}

async function showMenu(anchor, project) {
    components.menu({
        anchor,
        align: "end",
        items: [
            {
                label: t("copyLink"),
                icon: "copy",
                async onSelect() {
                    try {
                        await navigator.clipboard.writeText(new URL(project.url, location.href).href);
                        popups.toast(t("copied"));
                    } catch {
                        popups.toast(t("copyFailed"), { kind: "error" });
                    }
                },
            },
            { label: t(state.pins.includes(project.id) ? "pin.remove" : "pin.add"), icon: "pin", onSelect: () => togglePin(project.id) },
            { label: t("openNew"), icon: "external", onSelect: () => window.open(project.url, "_blank", "noopener") },
            ...(project.source ? [{ label: t("viewSource"), icon: "github", onSelect: () => window.open(project.source, "_blank", "noopener") }] : []),
        ],
    });
}

async function callMu(path, timeout) {
    const response = await fetch(`${toolsmu.url}${path}`, { method: "POST", signal: AbortSignal.timeout(timeout) });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error ?? String(response.status));
    return body;
}

const news = { source: appData.news.sources[0].id, choices: {}, cache: new Map() };

const pathOf = (item, path) => path.split(".").reduce((value, key) => value?.[key], item);
const webAddress = (value) => (typeof value === "string" && /^https?:$/.test(URL.parse(value)?.protocol ?? "") ? value : null);

function newsAddress(source, topic, sort) {
    const url = new URL(sort.path, source.api);
    for (const [key, value] of Object.entries({ ...topic.params, ...sort.params })) url.searchParams.set(key, value);
    url.searchParams.set(source.perPage.param, String(source.perPage.count));
    if (sort.since) url.searchParams.set(sort.since.param, sort.since.template.replace("{seconds}", String(Math.floor(Date.now() / 1000) - sort.since.days * 86400)));
    return url.href;
}

function readStory(source, raw) {
    const { fields } = source;
    const id = String(pathOf(raw, fields.id) ?? "");
    const title = pathOf(raw, fields.title);
    if (!/^\d+$/.test(id) || typeof title !== "string") return null;
    const link = webAddress(pathOf(raw, fields.link));
    const discussion = source.comments.replace("{id}", id).replace("{link}", link ?? "");
    const stamp = pathOf(raw, fields.time.field);
    const seconds = fields.time.unit === "iso" ? Date.parse(stamp) / 1000 : Number(stamp);
    const place = pathOf(raw, fields.site.field);
    const site = fields.site.as === "domain" ? (URL.parse(webAddress(place) ?? "")?.hostname ?? "").replace(/^www\./, "") : String(place ?? "");
    return {
        title,
        link: link ?? discussion,
        discussion,
        site,
        seconds: Number.isFinite(seconds) ? seconds : null,
        points: Number(pathOf(raw, fields.points) ?? 0),
        comments: Number(pathOf(raw, fields.comments) ?? 0),
        image: fields.images.map((field) => webAddress(pathOf(raw, field))).find(Boolean) ?? null,
    };
}

async function fetchNews(source, topic, sort) {
    const { cacheMs, timeoutMs } = appData.news;
    const key = `${source.id}|${topic.id}|${sort.id}`;
    const kept = news.cache.get(key);
    if (kept && Date.now() - kept.at < cacheMs) return kept.stories;
    const response = await fetch(newsAddress(source, topic, sort), { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) throw new Error(String(response.status));
    const body = await response.json();
    const list = source.fields.list ? pathOf(body, source.fields.list) : body;
    if (!Array.isArray(list)) throw new Error("list");
    const stories = list.map((raw) => readStory(source, raw)).filter(Boolean);
    news.cache.set(key, { at: Date.now(), stories });
    return stories;
}

function newsAgo(seconds) {
    const difference = seconds - Math.floor(Date.now() / 1000);
    const formatter = new Intl.RelativeTimeFormat(i18n.lang, { numeric: "auto" });
    const [unit, size] = Math.abs(difference) < 3600 ? ["minute", 60] : Math.abs(difference) < 86400 ? ["hour", 3600] : ["day", 86400];
    return formatter.format(Math.round(difference / size), unit);
}

function newsLink(href, text, className) {
    const link = createElement("a", className, text);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
}

function createNewsItem(story, source, watcher) {
    const item = createElement("article", "news-item");
    if (story.image) {
        const thumb = newsLink(story.link, "", "news-thumb");
        thumb.tabIndex = -1;
        thumb.setAttribute("aria-hidden", "true");
        thumb.dataset.image = story.image;
        watcher.observe(thumb);
        item.append(thumb);
    }
    const meta = createElement("div", "news-meta");
    const parts = [story.site, t(source.points, { n: i18n.number(story.points) }), story.seconds === null ? "" : newsAgo(story.seconds)].filter(Boolean);
    meta.append(...parts.map((text) => createElement("span", "", text)));
    item.append(newsLink(story.link, story.title, "news-title"), meta, newsLink(story.discussion, t("news.comments", { n: i18n.number(story.comments) }), "news-comments"));
    return item;
}

async function showNews() {
    const { sources } = appData.news;
    const box = createElement("div", "news");
    const watcher = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.style.backgroundImage = `url(${JSON.stringify(entry.target.dataset.image)})`;
            watcher.unobserve(entry.target);
        }
    });
    const sourceOf = () => sources.find((item) => item.id === news.source);
    const choiceOf = (source) => (news.choices[source.id] ??= { topic: source.topics[0].id, sort: source.sorts[0].id });
    const tabs = createElement("div", "segmented-control news-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", t("news.sources"));
    const bar = createElement("div", "news-bar");
    const list = createElement("div", "news-list");
    const credit = createElement("a", "news-source");
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    box.append(tabs, bar, list, credit);
    let run = 0;
    const draw = async () => {
        const mine = ++run;
        const source = sourceOf();
        const choice = choiceOf(source);
        list.replaceChildren(createElement("span", "spinner"));
        try {
            const stories = await fetchNews(source, source.topics.find((item) => item.id === choice.topic), source.sorts.find((item) => item.id === choice.sort));
            if (mine === run) list.replaceChildren(...(stories.length ? stories.map((story) => createNewsItem(story, source, watcher)) : [createElement("span", "news-empty", t("news.empty"))]));
        } catch {
            if (mine !== run) return;
            popups.toast(t("news.error"), { kind: "error" });
            const retry = createElement("button", "", t("news.retry"));
            retry.type = "button";
            retry.addEventListener("click", draw);
            list.replaceChildren(createElement("span", "news-empty", t("news.error")), retry);
        }
    };
    const choose = (items, group, current, label, apply) => {
        const select = createElement("select");
        select.setAttribute("aria-label", t(label));
        select.append(...items.map((item) => Object.assign(createElement("option"), { value: item.id, textContent: t(`news.${group}.${item.id}`) })));
        select.value = current;
        select.addEventListener("change", () => { apply(select.value); draw(); });
        return select;
    };
    const render = () => {
        const source = sourceOf();
        const choice = choiceOf(source);
        for (const button of tabs.children) {
            button.classList.toggle("on", button.dataset.source === source.id);
            button.setAttribute("aria-pressed", String(button.dataset.source === source.id));
        }
        bar.replaceChildren(choose(source.topics, "topic", choice.topic, "news.topic", (value) => { choice.topic = value; }), choose(source.sorts, "sort", choice.sort, "news.sort", (value) => { choice.sort = value; }));
        credit.href = source.site;
        credit.textContent = t(source.credit);
        draw();
    };
    tabs.append(...sources.map((source) => {
        const button = createElement("button", "", t(`news.source.${source.id}`));
        button.type = "button";
        button.dataset.source = source.id;
        button.addEventListener("click", () => {
            if (news.source === source.id) return;
            news.source = source.id;
            render();
        });
        return button;
    }));
    render();
    await popups.sheet({ title: t("news.title"), node: box, side: "end" });
    run++;
    watcher.disconnect();
}

document.getElementById("news-button").addEventListener("click", showNews);

function deviceOS() {
    const ua = navigator.userAgent;
    if (/Windows/.test(ua)) return "Windows";
    if (/Macintosh|Mac OS/.test(ua)) return "macOS";
    if (/Android/.test(ua)) return "Android";
    if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
    if (/Linux/.test(ua)) return "Linux";
    return t("device.unknown");
}

function deviceBrowser() {
    const ua = navigator.userAgent;
    if (/Edg\//.test(ua)) return "Edge";
    if (/OPR\//.test(ua)) return "Opera";
    if (/Firefox\//.test(ua)) return "Firefox";
    if (/Chrome\//.test(ua)) return "Chrome";
    if (/Safari\//.test(ua)) return "Safari";
    return t("device.unknown");
}

function deviceInfo() {
    const memory = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : t("device.unknown");
    const cores = navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : t("device.unknown");
    const online = navigator.onLine ? t("device.online") : t("device.offline");
    return [
        [t("device.os"), deviceOS()],
        [t("device.browser"), deviceBrowser()],
        [t("device.screen"), `${i18n.number(screen.width)} × ${i18n.number(screen.height)}`],
        [t("device.viewport"), `${i18n.number(window.innerWidth)} × ${i18n.number(window.innerHeight)}`],
        [t("device.pixelRatio"), i18n.number(window.devicePixelRatio, { maximumFractionDigits: 2 })],
        [t("device.cpu"), cores],
        [t("device.memory"), memory],
        [t("device.language"), navigator.language],
        [t("device.online"), online],
        ["User agent", navigator.userAgent],
    ];
}

function showDevice() {
    const rows = deviceInfo();
    const box = createElement("div", "device-info");
    for (const [label, value] of rows) {
        const row = createElement("div", "device-row");
        row.append(createElement("span", "device-label", label), createElement("span", "device-value selectable", value));
        box.append(row);
    }
    box.append(showDeviceCopy(rows));
    popups.sheet({ title: t("device.title"), node: box, side: "end" });
}

function showDeviceCopy(rows) {
    const button = createElement("button", "device-copy", t("device.copy"));
    button.type = "button";
    button.addEventListener("click", async () => {
        const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
        try {
            await navigator.clipboard.writeText(text);
            popups.toast(t("copied"));
        } catch {
            popups.toast(t("copyFailed"), { kind: "error" });
        }
    });
    return button;
}

document.getElementById("device-button").addEventListener("click", showDevice);

const toolsmuButton = document.getElementById("toolsmu-button");
const mu = { info: null, timer: 0, watchers: new Set() };

const working = (job) => job.stage !== "done" && job.stage !== "failed";
const muBusy = () => Boolean(mu.info?.installs?.some(working));

function drawToolsmuButton() {
    const key = mu.info ? "toolsmu.downloads" : "toolsmu.title";
    toolsmuButton.dataset.i18nTitle = key;
    toolsmuButton.dataset.i18nLabel = key;
    toolsmuButton.title = t(key);
    toolsmuButton.setAttribute("aria-label", t(key));
    toolsmuButton.classList.toggle("busy", muBusy());
}

async function pingMu() {
    clearTimeout(mu.timer);
    try {
        const info = await (await fetch(`${toolsmu.url}/ping`, { signal: AbortSignal.timeout(appData.nativeService.pingMs) })).json();
        mu.info = info?.name === toolsmu.name ? info : null;
    } catch {
        mu.info = null;
    }
    drawToolsmuButton();
    mu.watchers.forEach((watcher) => watcher(mu.info));
    if (muBusy() || mu.watchers.size) mu.timer = setTimeout(pingMu, appData.nativeService.watchMs);
}

function watchMu(watcher) {
    mu.watchers.add(watcher);
    pingMu();
    return () => mu.watchers.delete(watcher);
}

function createJobRow(job) {
    const row = createElement("div", "download");
    const head = createElement("div", "download-head");
    head.append(createElement("span", "download-name", job.name), createElement("span", "download-stage", t(`download.${job.stage}`)));
    row.append(head);
    if (job.stage === "failed") {
        row.append(createElement("span", "download-error", job.error ?? ""));
    } else if (job.stage === "downloading" || job.stage === "installing") {
        const bar = createElement("div", "progress");
        const fill = createElement("div", "progress-fill");
        fill.style.width = `${job.total ? Math.round((job.done / job.total) * 100) : 0}%`;
        bar.append(fill);
        row.append(bar, createElement("span", "download-size", `${components.formatSize(job.done)} / ${components.formatSize(job.total)}`));
    }
    return row;
}

async function showDownloads() {
    const list = createElement("div", "downloads");
    const draw = (info) => {
        const jobs = info?.installs ?? [];
        list.replaceChildren(...(jobs.length ? jobs.map(createJobRow) : [createElement("span", "downloads-empty", t("download.none"))]));
    };
    draw(mu.info);
    const stop = watchMu(draw);
    await popups.sheet({ title: t("toolsmu.downloads"), node: list });
    stop();
}

async function runNative(project) {
    const { pingMs, installMs } = i18n.data.nativeService;
    const name = pickText(project.name);
    let info = null;
    try {
        info = await (await fetch(`${toolsmu.url}/ping`, { signal: AbortSignal.timeout(pingMs) })).json();
    } catch {
        info = null;
    }
    const app = info?.name === toolsmu.name ? info.apps?.find((item) => item.id === project.native) : null;
    if (!app) return showRun(project);
    let note = null;
    let stop = () => {};
    try {
        if (!app.installed) {
            note = popups.toast(t("native.installing", { name }), { progress: 0, duration: 0 });
            stop = watchMu((current) => {
                const job = current?.installs?.find((item) => item.id === project.native);
                if (job?.total) note.set(t(`download.${job.stage}`) + ` ${name}`, job.done / job.total);
            });
            await callMu(`/install/${project.native}`, installMs);
            stop();
            note.close();
        }
        await callMu(`/run/${project.native}`, pingMs * 4);
        popups.toast(t("native.started", { name }), { kind: "success" });
    } catch (error) {
        stop();
        note?.close();
        popups.toast(t("native.failed", { name, message: error.message }), { kind: "error" });
    }
}

async function showCommand({ title, text, code }) {
    if (!(await popups.ask({ title, text, code, ok: t("run.copy") }))) return;
    try {
        await navigator.clipboard.writeText(code);
        popups.toast(t("copied"));
    } catch {
        popups.toast(t("copyFailed"), { kind: "error" });
    }
}

function showRun(project) {
    const command = i18n.data.nativeCommands[toolsmu.unix ? "unix" : "windows"].replaceAll("{site}", toolsmu.site).replaceAll("{id}", project.native);
    return showCommand({ title: t("run.title", { name: pickText(project.name) }), text: t("run.text"), code: command });
}

function createProjectCard(project) {
    const name = pickText(project.name);
    const card = createElement("div", "project");
    card.style.setProperty("--color", projectColor(project));

    const top = createElement("div", "project-header");
    const link = createElement("a", "project-link");
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.append(createElement("span", "", project.id), createGlyph("external"));
    top.append(createElement("span", "project-publisher", project.publisher || ""), link);

    const icon = createElement("div", "app-icon");
    setIcon(icon, project);

    const text = createElement("div", "project-text");
    text.append(
        createNameElement(name, project.highlight && pickText(project.highlight)),
        createElement("span", "description", pickText(project.description))
    );
    const info = createElement("div", "project-body");
    info.append(icon, text);

    const open = createButton("project-open-button", t("open"));
    open.addEventListener("click", () => openTab(project.id));
    for (const type of ["pointerenter", "focus"]) open.addEventListener(type, () => warm(project.id));
    for (const type of ["pointerleave", "blur"]) open.addEventListener(type, () => coolLater(project.id));

    const more = createElement("button", "project-more-button");
    more.title = t("more");
    more.appendChild(createGlyph("more"));
    more.addEventListener("click", (event) => {
        event.stopPropagation();
        showMenu(more, project);
    });

    const actions = createElement("div", "project-actions");
    actions.append(open);
    if (project.native) {
        const run = createElement("button", "project-run-button");
        run.title = t("run.button");
        run.setAttribute("aria-label", run.title);
        run.appendChild(createGlyph("download"));
        run.addEventListener("click", () => runNative(project));
        actions.append(run);
    }
    actions.append(more);

    const tags = createElement("div", "project-tags");
    tags.append(
        ...(project.tags || []).map((key) =>
            tagChip(key)
        )
    );

    card.append(top, info, tags, actions);
    return card;
}

function projectColor(project) {
    return project.color.startsWith("#") ? project.color : `var(--${project.color})`;
}

function createNameElement(name, highlight) {
    const element = createElement("span", "name");
    const index = highlight ? name.indexOf(highlight) : -1;
    if (index === -1) {
        element.textContent = name;
        return element;
    }
    element.append(
        name.slice(0, index),
        createElement("span", "highlight", highlight),
        name.slice(index + highlight.length)
    );
    return element;
}

function tint(element, key) {
    const color = state.tagColors[key];
    if (!color) return;
    element.classList.add("tinted");
    element.style.setProperty("--tint", `var(--${color})`);
}

function tagChip(key) {
    const chip = createElement("span", "tag", tagLabel(key));
    chip.dataset.tag = key;
    tint(chip, key);
    chip.classList.toggle("active", state.tag === key);
    return chip;
}

function tagLabel(key) {
    return state.tags[key] ? pickText(state.tags[key]) : key;
}

function renderPublisherSelect() {
    const select = document.getElementById("publisher-filter");
    const publishers = [...new Set(state.projects.map((project) => project.publisher).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, i18n.lang));
    const options = [["all", t("allPublishers")], ...publishers.map((name) => [name, name])];
    select.replaceChildren(
        ...options.map(([value, label]) => {
            const option = createElement("option", "", label);
            option.value = value;
            return option;
        })
    );
    if (!publishers.includes(state.publisher)) state.publisher = "all";
    select.value = state.publisher;
}

function renderAlternativeSelect() {
    const select = document.getElementById("alternative-filter");
    const alternatives = [...new Set(state.projects.flatMap((project) => project.alternatives || []))]
        .sort((a, b) => a.localeCompare(b, i18n.lang));
    const options = [["all", t("allAlternatives")], ...alternatives.map((name) => [name, name])];
    select.replaceChildren(
        ...options.map(([value, label]) => {
            const option = createElement("option", "", label);
            option.value = value;
            return option;
        })
    );
    if (!alternatives.includes(state.alternative)) state.alternative = "all";
    select.value = state.alternative;
}

function renderTagFilter() {
    const filter = document.getElementById("tag-filter");
    const sorted = Object.keys(state.tags).sort((a, b) =>
        tagLabel(a).localeCompare(tagLabel(b), i18n.lang)
    );
    const keys = ["all", ...sorted];
    filter.replaceChildren(
        ...keys.map((key) => {
            const button = createButton(
                key === state.tag ? "active" : "",
                key === "all" ? t("all") : tagLabel(key)
            );
            button.appendChild(createElement("span", "tag-count"));
            button.dataset.tag = key;
            tint(button, key);
            button.addEventListener("click", () => {
                state.tag = key;
                saveFilters();
                renderTagFilter();
                renderProjects();
            });
            return button;
        })
    );
    updateTagCounts();
}

function filteredProjects() {
    const query = state.query.trim().toLowerCase();
    return state.projects
        .filter((project) => project.listed !== false)
        .filter((project) =>
            state.publisher === "all" || project.publisher === state.publisher
        )
        .filter((project) =>
            state.alternative === "all" || (project.alternatives || []).includes(state.alternative)
        )
        .filter((project) =>
            `${pickText(project.name)} ${pickText(project.description)} ${(project.alternatives || []).join(" ")}`.toLowerCase().includes(query)
        );
}

function updateTagCounts() {
    const matching = filteredProjects();
    document.querySelectorAll("#tag-filter > button").forEach((button) => {
        const key = button.dataset.tag;
        const count = key === "all" ? matching.length : matching.filter((project) => (project.tags || []).includes(key)).length;
        button.querySelector(".tag-count").textContent = i18n.number(count);
        button.classList.toggle("hidden", count === 0 && key !== "all" && key !== state.tag);
    });
}

function renderProjects() {
    const list = document.getElementById("project-list");
    list.className = state.view;

    const direction = state.sort === "asc" ? 1 : -1;
    const projects = filteredProjects()
        .filter((project) =>
            state.tag === "all" || (project.tags || []).includes(state.tag)
        )
        .sort((a, b) => direction * pickText(a.name).localeCompare(pickText(b.name)));
    updateTagCounts();

    const pinnedBox = document.getElementById("pinned-list");
    const pinned = projects.filter((project) => state.pins.includes(project.id));
    pinnedBox.className = state.view;
    pinnedBox.hidden = !pinned.length;
    document.getElementById("pinned-title").hidden = !pinned.length;
    document.getElementById("projects-title").hidden = !pinned.length;
    const header = () => (state.view === "list" ? [createListHeader()] : []);
    pinnedBox.replaceChildren(...header(), ...pinned.map(createProjectCard));
    if (projects.length === 0) {
        list.replaceChildren(components.make("empty", { icon: "search", heading: t("empty") }));
        return;
    }
    list.replaceChildren(...(pinned.length ? [] : header()), ...projects.map(createProjectCard));
}

function createListHeader() {
    const header = createElement("div", "list-header");
    header.append(
        createElement("span", "", t("project")),
        createElement("span", "publisher", t("publisher")),
        createElement("span", "tag", t("tag"))
    );
    return header;
}

async function showSplash({ images, seconds, sprite }) {
    const splash = document.getElementById("splash");
    if (settings.get("appearance").splash === false) return;
    const order = images;
    if (!sprite || sprite.count !== order.length) return;
    const preload = new Image();
    preload.src = sprite.file;
    await preload.decode().catch(() => {});
    const track = createElement("div", "splash-track");
    track.append(...order.map((_, index) => {
        const slide = createElement("div", "splash-slide");
        const cell = spriteCell(order.length, sprite.columns, index);
        slide.style.backgroundImage = `url(${JSON.stringify(sprite.file)})`;
        slide.style.backgroundSize = cell.size;
        slide.style.backgroundPosition = cell.position;
        return slide;
    }));
    track.querySelectorAll(".splash-slide").forEach((slide, index) => { slide.dataset.index = index; });
    const dots = createElement("div", "splash-dots");
    dots.setAttribute("aria-hidden", "true");
    dots.append(...order.map(() => createElement("span", "splash-dot")));
    const credit = createElement("span", "splash-credit");
    const mark = (index) => {
        [...dots.children].forEach((dot, at) => dot.classList.toggle("on", at === index));
        credit.textContent = t("splash.credit", { author: order[index].author });
    };
    mark(0);
    splash.querySelector(".splash-art").replaceChildren(track, dots, credit);
    const settle = () => {
        if (!track.classList.contains("moving")) return;
        track.classList.remove("moving");
        track.append(track.firstElementChild);
        track.style.transform = "";
    };
    const slide = () => {
        settle();
        track.getBoundingClientRect();
        track.classList.add("moving");
        mark(Number(track.children[1].dataset.index));
        track.style.transform = `translateX(${document.documentElement.dir === "rtl" ? 100 : -100}%)`;
        setTimeout(settle, parseFloat(getComputedStyle(track).transitionDuration) * 1000 + 50);
    };
    const timer = order.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches ? setInterval(slide, seconds * 1000) : 0;
    splash.querySelector(".splash-name").replaceChildren(createNameElement(i18n.brand.name, i18n.brand.highlight));
    splash.hidden = false;
    let closed = false;
    const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(timer);
        document.removeEventListener("keydown", close);
        splash.classList.add("leaving");
        setTimeout(() => { splash.hidden = true; splash.classList.remove("leaving"); }, 400);
    };
    splash.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
}

async function loadData() {
    const data = await i18n.load(appData);

    state.tags = data.tags;
    state.tagColors = data.tagColors || {};
    state.projects = data.projects;
    setBrand(findProject(data.home));
    state.pins = settings.get(PINS, { ids: null, updated: 0 }).ids ?? data.projects.filter((project) => project.pinned).map((project) => project.id);
    state.iconSprite = data.iconSprite || null;
    document.getElementById("support-link").href = data.support.url;
    document.getElementById("source-link").href = data.source.url;
    restoreFilters();
    i18n.selects();
    renderAll();
    syncControls();
    syncViewer();
    downloadPins();
    showSplash(data.splash);
    document.body.classList.add("ready");
}

window.addEventListener("popstate", () => {
    if (!state.projects.length) return;
    Object.assign(state, { tag: "all", sort: "asc", view: "grid" });
    restoreFilters();
    components.closeOverlay();
    renderAll();
    syncControls();
    syncViewer();
});

function load() {
    loadData().catch((error) => {
        console.error(error);
        document.getElementById("project-list").replaceChildren(
            components.make("empty", { icon: "alert", heading: t("errorLoad") })
        );
        document.body.classList.add("ready");
    });
}

function updateTabFade() {
    const tabs = document.getElementById("tabs");
    const offset = Math.abs(tabs.scrollLeft);
    tabs.classList.toggle("fade-start", offset > 1);
    tabs.classList.toggle("fade-end", offset + tabs.clientWidth < tabs.scrollWidth - 1);
}

document.getElementById("tabs").addEventListener("scroll", updateTabFade);
window.addEventListener("resize", updateTabFade);

document.getElementById("tabs").addEventListener(
    "wheel",
    (event) => {
        const tabs = event.currentTarget;
        if (tabs.scrollWidth <= tabs.clientWidth || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
        event.preventDefault();
        tabs.scrollLeft += event.deltaY;
    },
    { passive: false }
);

i18n.onChange(() => {
    components.closeOverlay();
    renderAll();
});

let carried = null;
window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.data?.type !== "app:drag") return;
    if (!event.data.on) { carried = null; return; }
    const entry = { name: event.data.name, file: null };
    carried = entry;
    fetch(event.data.url).then((response) => response.blob()).then((blob) => { entry.file = new File([blob], entry.name, { type: blob.type }); }).catch(() => { if (carried === entry) carried = null; });
});
const bridged = new WeakSet();
function bridge(frame) {
    let doc;
    try { doc = frame.contentDocument; } catch { return; }
    if (!doc || bridged.has(doc)) return;
    bridged.add(doc);
    for (const type of ["dragenter", "dragover", "drop"]) {
        doc.addEventListener(type, (event) => {
            if (!event.isTrusted || !carried?.file || event.dataTransfer.types.includes("Files")) return;
            event.stopImmediatePropagation();
            const transfer = new DataTransfer();
            transfer.items.add(carried.file);
            transfer.effectAllowed = "copy";
            const copy = new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: transfer, view: event.view, clientX: event.clientX, clientY: event.clientY, screenX: event.screenX, screenY: event.screenY, relatedTarget: event.relatedTarget });
            event.target.dispatchEvent(copy);
            if (copy.defaultPrevented) event.preventDefault();
            if (type !== "drop") event.dataTransfer.dropEffect = "copy";
        }, true);
    }
}
document.getElementById("viewer").addEventListener("load", (event) => { if (event.target.tagName === "IFRAME") bridge(event.target); }, true);

const isFile = (event) => ["Files", "text/uri-list"].some((type) => event.dataTransfer.types.includes(type));
const projectOfTab = (event) => {
    const tab = event.target.closest?.(".tab");
    return tab ? { tab, project: findProject(tab.dataset.id) } : {};
};
const clearDropTargets = () => document.querySelectorAll("#tabs .tab.drop-target").forEach((tab) => tab.classList.remove("drop-target"));
const tabStrip = document.getElementById("tabs");
let waitingOver = "", waitingTimer = 0;
const stopWaiting = () => { clearTimeout(waitingTimer); waitingOver = ""; };
tabStrip.addEventListener("dragover", (event) => {
    const { tab, project } = projectOfTab(event);
    clearDropTargets();
    if (!project || !isFile(event)) { stopWaiting(); return; }
    tab.classList.add("drop-target");
    if (waitingOver !== project.id) {
        stopWaiting();
        waitingOver = project.id;
        waitingTimer = setTimeout(() => { waitingOver = ""; if (state.active !== project.id) selectTab(project.id); }, 500);
    }
});
tabStrip.addEventListener("dragleave", (event) => { if (!tabStrip.contains(event.relatedTarget)) { clearDropTargets(); stopWaiting(); } });
document.addEventListener("dragend", () => { clearDropTargets(); stopWaiting(); });
document.addEventListener("drop", () => { clearDropTargets(); stopWaiting(); });

account.bind(document.getElementById("account-button"));

toolsmuButton.addEventListener("click", () => (mu.info ? showDownloads() : showCommand({ title: t("toolsmu.title"), text: t("toolsmu.text"), code: toolsmu.command })));
document.addEventListener("visibilitychange", () => !document.hidden && pingMu());
window.addEventListener("focus", pingMu);
pingMu();

document.getElementById("publisher-filter").addEventListener("change", (event) => {
    state.publisher = event.target.value;
    saveFilters();
    renderProjects();
});

document.getElementById("alternative-filter").addEventListener("change", (event) => {
    state.alternative = event.target.value;
    saveFilters();
    renderProjects();
});

document.getElementById("sort-order").addEventListener("change", (event) => {
    state.sort = event.target.value;
    saveFilters();
    renderProjects();
});

autocomplete.attach(document.getElementById("project-search"), {
    suggestions: () => state.projects.map((project) => pickText(project.name)),
});
document.getElementById("project-search").addEventListener("input", (event) => {
    state.query = event.target.value;
    saveFilters();
    renderProjects();
});

document.getElementById("reset-button").addEventListener("click", () => {
    state.query = "";
    state.tag = "all";
    state.publisher = "all";
    state.alternative = "all";
    saveFilters();
    document.getElementById("project-search").value = "";
    document.getElementById("publisher-filter").value = "all";
    document.getElementById("alternative-filter").value = "all";
    renderTagFilter();
    renderProjects();
});

document.querySelectorAll("#view-toggle button").forEach((button) => {
    button.addEventListener("click", () => {
        state.view = button.dataset.view;
        saveFilters();
        document.querySelectorAll("#view-toggle button").forEach((other) =>
            other.classList.toggle("active", other === button)
        );
        renderProjects();
    });
});

account.onChange(downloadPins);
load();
