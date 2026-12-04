import { hubmu, i18n, popups, account, settings, storage, autocomplete, components, desktop } from "./assets/js/shared.js";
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

function saveFilters() {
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
    history.replaceState(null, "", location.pathname + (search ? `?${search}` : "") + location.hash);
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
    saveFilters();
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
    saveFilters();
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
    saveFilters();
    syncViewer();
    renderPage();
    document.getElementById("page").scrollTop = 0;
}

const latestCache = new Map();
function readLatest(address) {
    if (!latestCache.has(address)) {
        latestCache.set(address, (async () => {
            const response = await fetch(address, { cache: "no-store" });
            if (!response.ok) throw new Error(address);
            const lines = (await response.text()).split("\n").map((line) => line.trim().split(" ")).filter((words) => words.length > 1);
            const version = lines.find((words) => words[0] === "version")?.[1] ?? "";
            const files = [];
            for (const [system, sha256, url] of lines.filter((words) => words.length === 3 && words[0] !== "source")) {
                const path = new URL(url, location.href).pathname.replace(/^\//, "");
                let size = 0;
                try { size = Number((await fetch(path, { method: "HEAD", cache: "no-store" })).headers.get("Content-Length")) || 0; } catch { }
                files.push({ system, sha256, path, size });
            }
            return { version, files };
        })().catch((error) => { latestCache.delete(address); throw error; }));
    }
    return latestCache.get(address);
}

async function fillDownloads(box, address, title) {
    box.replaceChildren(createElement("span", "download-empty", t("downloads.loading")));
    try {
        const { version, files } = await readLatest(address);
        if (!files.length) throw new Error(address);
        box.replaceChildren(...files.map((file) => {
            const row = createElement("div", "download-row");
            const hash = createElement("span", "download-hash selectable", file.sha256);
            hash.title = `${t("downloads.checksum")}: ${file.sha256}`;
            const link = Object.assign(createElement("a", "page-link", t("downloads.download")), { href: file.path, download: file.path.split("/").pop() });
            link.addEventListener("click", (event) => {
                event.preventDefault();
                downloadFile({ id: `file-${file.path}`, label: `${title} (${i18n.data.downloadSystems[file.system] ?? file.system})`, url: file.path, filename: file.path.split("/").pop() });
            });
            row.append(createElement("span", "download-system", i18n.data.downloadSystems[file.system] ?? file.system), createElement("span", "download-version", `v${version}`), createElement("span", "download-size", file.size ? components.formatSize(file.size) : ""), hash, link);
            return row;
        }));
    } catch {
        box.replaceChildren(createElement("span", "download-empty", t("downloads.notPublished")));
    }
}

async function fillHero(box, address, project) {
    try {
        const { version, files } = await readLatest(address);
        const file = files[0];
        if (!file) throw new Error(address);
        const system = i18n.data.downloadSystems[file.system] ?? file.system;
        const button = createButton("primary landing-button", t("downloads.getFor", { system }));
        button.addEventListener("click", () => downloadFile({ id: `file-${file.path}`, label: `${pickText(project.name)} (${system})`, url: file.path, filename: file.path.split("/").pop() }));
        box.replaceChildren(button, createElement("span", "landing-meta", [`v${version}`, system, file.size ? components.formatSize(file.size) : ""].filter(Boolean).join(" · ")));
    } catch {
        box.replaceChildren(createElement("span", "download-empty", t("downloads.notPublished")));
    }
}

function linksOf({ list, label, url }) {
    const items = list.split(".").reduce((value, key) => value[key], i18n.data);
    return items.map((item) => ({ label: label.replace(/\{(\w+)\}/g, (match, name) => item[name]), url: item[url] }));
}

function sectionNodes(section) {
    const nodes = [createElement("span", "page-heading", pickText(section.heading)), createElement("span", "page-text selectable", pickText(section.text))];
    if (section.latest) {
        const list = createElement("div", "download-list");
        nodes.push(list);
        fillDownloads(list, section.latest, pickText(section.heading));
    }
    const linkList = section.links ?? (section.linksFrom ? linksOf(section.linksFrom) : null);
    if (linkList) {
        const links = createElement("div", "page-links");
        links.append(...linkList.map(({ label, url }) => Object.assign(createElement("a", "page-link", label), { href: url, target: "_blank", rel: "noopener noreferrer" })));
        nodes.push(links);
    }
    return nodes;
}

function createLanding(landing) {
    const project = findProject(landing.project);
    const icon = createElement("div", "landing-icon");
    setIcon(icon, project);
    const action = createElement("div", "landing-action");
    action.append(createElement("span", "download-empty", t("downloads.loading")));
    fillHero(action, landing.files.latest, project);
    const hero = createElement("div", "landing-hero");
    const name = createNameElement(pickText(project.name), project.highlight && pickText(project.highlight));
    name.classList.add("landing-name");
    hero.append(icon, name, createElement("span", "landing-lead", pickText(project.description)), action);
    const features = createElement("div", "landing-features");
    features.append(...landing.features.map((feature) => {
        const card = createElement("div", "landing-feature");
        card.append(createElement("span", "icon icon-" + feature.icon), createElement("span", "landing-feature-title", pickText(feature.title)), createElement("span", "landing-feature-text", pickText(feature.text)));
        return card;
    }));
    const files = createElement("div", "landing-section");
    files.append(...sectionNodes(landing.files));
    return [hero, features, files];
}

function renderPage() {
    const box = document.getElementById("page");
    const content = i18n.data.pages[state.page];
    if (!content) return box.replaceChildren();
    const body = createElement("div", content.landing ? "landing" : "document");
    const head = createElement("div", "document-head");
    if (!content.landing) head.append(createElement("span", "page-title", t(`${state.page}.title`)));
    if (content.updated) head.append(createElement("span", "page-updated", t("page.updated", { date: i18n.date(content.updated, { dateStyle: "long" }) })));
    const sections = content.sections.map((section) => {
        const wrap = createElement("div", content.landing ? "landing-section" : "document-section");
        wrap.append(...sectionNodes(section));
        return wrap;
    });
    if (content.landing) body.append(...createLanding(content.landing), ...sections);
    else body.append(head, ...sections);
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

async function nativeItems(project) {
    let installed;
    try {
        installed = await desktop.call("native_status", { id: project.native });
    } catch {
        return [];
    }
    const failed = (error) => popups.toast(t("nativeFailed", { message: String(error) }), { kind: "error" });
    const install = async () => {
        const open = async () => {
            try {
                await desktop.call("native_open", { id: project.native });
            } catch (error) {
                failed(error);
            }
        };
        startTransfer(project.native, { kind: "native", project, cancel: () => desktop.call("native_cancel", { id: project.native }).catch(() => { }) });
        try {
            const result = await desktop.call("native_install", { id: project.native });
            transfer(project.native, { state: "done", version: result.version, changed: result.changed, cancel: null, open });
            popups.toast(t(result.changed ? "nativeInstalled" : "nativeCurrent", { version: result.version }));
        } catch (error) {
            const message = String(error);
            if (message === "Cancelled") transfer(project.native, { state: "cancelled", cancel: null });
            else {
                transfer(project.native, { state: "failed", message, cancel: null });
                failed(error);
            }
        }
    };
    const open = async () => {
        try {
            await desktop.call("native_open", { id: project.native });
        } catch (error) {
            failed(error);
        }
    };
    const remove = async () => {
        if (!(await popups.ask({ text: t("nativeConfirmRemove"), ok: t("nativeRemove") }))) return;
        try {
            await desktop.call("native_remove", { id: project.native });
            popups.toast(t("nativeRemoved"));
        } catch (error) {
            failed(error);
        }
    };
    if (installed === null) return [{ label: t("nativeInstall"), icon: "download", onSelect: install }];
    return [
        { label: t("nativeUpdate"), icon: "refresh", onSelect: install },
        { label: t("nativeOpen"), icon: "play", onSelect: open },
        { label: t("nativeRemove"), icon: "trash", onSelect: remove },
    ];
}

async function showMenu(anchor, project) {
    const native = project.native && desktop.available ? await nativeItems(project) : [];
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
            ...native,
        ],
    });
}

async function callMu(path, timeout) {
    const response = await fetch(`${hubmu.url}${path}`, { method: "POST", signal: AbortSignal.timeout(timeout) });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error ?? String(response.status));
    return body;
}

async function runNative(project) {
    const { pingMs, installMs } = i18n.data.nativeService;
    const name = pickText(project.name);
    let info = null;
    try {
        info = await (await fetch(`${hubmu.url}/ping`, { signal: AbortSignal.timeout(pingMs) })).json();
    } catch {
        info = null;
    }
    const app = info?.name === hubmu.name ? info.apps?.find((item) => item.id === project.native) : null;
    if (!app) return showRun(project);
    try {
        if (!app.installed) {
            popups.toast(t("native.installing", { name }));
            await callMu(`/install/${project.native}`, installMs);
        }
        await callMu(`/run/${project.native}`, pingMs * 4);
        popups.toast(t("native.started", { name }), { kind: "success" });
    } catch (error) {
        popups.toast(t("native.failed", { name, message: error.message }), { kind: "error" });
    }
}

async function showRun(project) {
    const commands = i18n.data.nativeCommands.map(({ command }) => command.replaceAll("{id}", project.native)).join("\n");
    if (!(await popups.ask({ title: t("run.title", { name: pickText(project.name) }), text: t("run.text"), code: commands, ok: t("run.copy") }))) return;
    try {
        await navigator.clipboard.writeText(commands);
        popups.toast(t("copied"));
    } catch {
        popups.toast(t("copyFailed"), { kind: "error" });
    }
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
    if (project.page) open.addEventListener("click", () => openPage(project.page));
    else {
        open.addEventListener("click", () => openTab(project.id));
        for (const type of ["pointerenter", "focus"]) open.addEventListener(type, () => warm(project.id));
        for (const type of ["pointerleave", "blur"]) open.addEventListener(type, () => coolLater(project.id));
    }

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
}

function renderProjects() {
    const list = document.getElementById("project-list");
    list.className = state.view;

    const query = state.query.trim().toLowerCase();
    const direction = state.sort === "asc" ? 1 : -1;
    const projects = state.projects
        .filter((project) => project.listed !== false)
        .filter((project) =>
            state.tag === "all" || (project.tags || []).includes(state.tag)
        )
        .filter((project) =>
            state.publisher === "all" || project.publisher === state.publisher
        )
        .filter((project) =>
            state.alternative === "all" || (project.alternatives || []).includes(state.alternative)
        )
        .filter((project) =>
            `${pickText(project.name)} ${pickText(project.description)} ${(project.alternatives || []).join(" ")}`.toLowerCase().includes(query)
        )
        .sort((a, b) => direction * pickText(a.name).localeCompare(pickText(b.name)));

    const pinnedBox = document.getElementById("pinned-list");
    const pinned = projects.filter((project) => state.pins.includes(project.id));
    const others = projects.filter((project) => !state.pins.includes(project.id));
    pinnedBox.className = state.view;
    pinnedBox.hidden = !pinned.length;
    document.getElementById("pinned-title").hidden = !pinned.length;
    document.getElementById("projects-title").hidden = !pinned.length || !others.length;
    list.hidden = !others.length && !!pinned.length;
    const header = () => (state.view === "list" ? [createListHeader()] : []);
    pinnedBox.replaceChildren(...header(), ...pinned.map(createProjectCard));
    if (projects.length === 0) {
        list.replaceChildren(components.make("empty", { icon: "search", heading: t("empty") }));
        return;
    }
    list.replaceChildren(...(pinned.length ? [] : header()), ...others.map(createProjectCard));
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

const downloadsButton = document.getElementById("downloads-button");
const transfers = new Map();
let panel = null;

function transfer(id, fields) {
    transfers.set(id, { ...transfers.get(id), ...fields });
    refreshTransfers();
}
function startTransfer(id, fields) {
    transfers.delete(id);
    transfer(id, { id, at: Date.now(), state: "working", stage: "resolving", received: 0, total: 0, version: "", message: "", changed: false, cancel: null, open: null, ...fields });
    openDownloads(true);
}
function statusOf(entry) {
    if (entry.state === "working") {
        if (entry.stage === "downloading") {
            const received = components.formatSize(entry.received);
            return entry.total ? t("downloads.stage.downloading", { received, total: components.formatSize(entry.total), percent: i18n.number(Math.min(1, entry.received / entry.total), { style: "percent", maximumFractionDigits: 0 }) }) : t("downloads.stage.downloadingUnknown", { received });
        }
        return t(`downloads.stage.${entry.stage}`);
    }
    if (entry.state === "done") return entry.kind === "native" ? t(entry.changed ? "downloads.done" : "downloads.current", { version: entry.version }) : t("downloads.saved");
    if (entry.state === "failed") return t("downloads.failed", { message: entry.message });
    return t("downloads.cancelled");
}
function makeTransfer(entry) {
    const row = createElement("div", `transfer ${entry.state}`);
    const icon = createElement("div", "transfer-icon");
    if (entry.project) setIcon(icon, entry.project); else icon.append(createGlyph("download"));
    const body = createElement("div", "transfer-body");
    body.append(entry.project ? createNameElement(pickText(entry.project.name), entry.project.highlight && pickText(entry.project.highlight)) : createElement("span", "transfer-name", entry.label), createElement("span", "transfer-status", statusOf(entry)));
    if (entry.state === "working") {
        const bar = createElement("div", "progress");
        const fill = createElement("div", entry.stage === "downloading" && entry.total ? "progress-fill" : "progress-fill unknown");
        if (entry.stage === "downloading" && entry.total) fill.style.width = `${Math.min(100, (entry.received / entry.total) * 100)}%`;
        bar.append(fill);
        body.append(bar);
    }
    const actions = createElement("div", "transfer-actions");
    if (entry.state === "working" && entry.cancel && entry.stage !== "installing") {
        const cancel = createButton("", t("downloads.cancel"));
        cancel.addEventListener("click", () => entry.cancel());
        actions.append(cancel);
    }
    if (entry.state === "done" && entry.open) {
        const open = createButton("", t("downloads.open"));
        open.addEventListener("click", () => entry.open());
        actions.append(open);
    }
    if (entry.state !== "working") {
        const remove = createElement("button", "square");
        remove.type = "button";
        remove.title = t("downloads.remove");
        remove.setAttribute("aria-label", t("downloads.remove"));
        remove.append(createGlyph("close"));
        remove.addEventListener("click", () => { transfers.delete(entry.id); refreshTransfers(); });
        actions.append(remove);
    }
    row.append(icon, body, actions);
    return row;
}
function renderTransfers(box) {
    const rows = [...transfers.values()].sort((a, b) => b.at - a.at).map(makeTransfer);
    if (!rows.length) rows.push(createElement("span", "download-empty", t("downloads.empty")));
    const all = createButton("downloads-all", t("downloads.all"));
    all.addEventListener("click", () => { panel?.close(); openPage("downloads"); });
    box.replaceChildren(...rows, all);
}
function refreshTransfers() {
    if (panel?.box.isConnected) renderTransfers(panel.box);
    downloadsButton.classList.toggle("busy", [...transfers.values()].some((entry) => entry.state === "working"));
}
function openDownloads(keepOpen = false) {
    if (panel?.box.isConnected) {
        if (!keepOpen) panel.close();
        return;
    }
    const box = createElement("div", "downloads-panel");
    renderTransfers(box);
    const handle = components.popover({ anchor: downloadsButton, content: box, align: "end" });
    panel = handle ? { box, close: () => handle.close() } : null;
}
downloadsButton.addEventListener("click", () => openDownloads());

downloadsButton.hidden = !desktop.available;

async function downloadFile({ id, label, url, filename, warning }) {
    if (!desktop.available) {
        Object.assign(document.createElement("a"), { href: url, download: filename }).click();
        if (warning) popups.toast(t(warning), { kind: "info", duration: 12000 });
        return;
    }
    const controller = new AbortController();
    startTransfer(id, { kind: "file", label, stage: "downloading", cancel: () => controller.abort() });
    try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(t("desktop.unavailable"));
        const total = Number(response.headers.get("Content-Length")) || 0;
        const reader = response.body.getReader();
        const chunks = [];
        let received = 0;
        transfer(id, { total });
        for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.length;
            transfer(id, { received });
        }
        const file = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(chunks)), download: filename });
        file.click();
        setTimeout(() => URL.revokeObjectURL(file.href), 10000);
        transfer(id, { state: "done", cancel: null });
        if (warning) popups.toast(t(warning), { kind: "info", duration: 12000 });
    } catch (error) {
        transfer(id, error.name === "AbortError" ? { state: "cancelled", cancel: null } : { state: "failed", message: error.message, cancel: null });
    }
}

if (desktop.available) {
    desktop.listen("native-progress", (progress) => {
        if (transfers.get(progress.id)?.state === "working") transfer(progress.id, { stage: progress.stage, received: progress.received, total: progress.total });
    }).catch(() => { });
}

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
