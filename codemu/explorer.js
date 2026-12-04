import { allowed, canPickFolder, validName } from "./files.js";

const compare = (first, second) => (first.kind === second.kind ? first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" }) : first.kind === "directory" ? -1 : 1);

export async function* walkFiles(directory, ignored, base = "") {
  const entries = [];
  for await (const handle of directory.values()) entries.push(handle);
  for (const handle of entries.sort((first, second) => compare(first, second))) {
    const path = base ? `${base}/${handle.name}` : handle.name;
    if (handle.kind === "directory") {
      if (!ignored.includes(handle.name)) yield* walkFiles(handle, ignored, path);
    } else yield { path, handle };
  }
}

export function createExplorer({ body, tr, popups, components, config, onOpen, onChange, onPick, onRoot }) {
  const { element, icon } = components;
  const state = { root: null, pending: false, active: "", selected: null };

  const nodeOf = (handle, parent) => ({ name: handle.name, kind: handle.kind, handle, parent, path: parent.path ? `${parent.path}/${handle.name}` : handle.name, children: null, open: false });

  async function load(node) {
    const children = [];
    for await (const handle of node.handle.values()) {
      if (handle.kind === "directory" && config.ignored.includes(handle.name)) continue;
      children.push(nodeOf(handle, node));
      if (children.length >= config.treeEntries) break;
    }
    node.children = children.sort(compare);
  }

  async function reload(node) {
    const opened = new Set();
    const collect = (item) => {
      for (const child of item.children ?? []) {
        if (child.open) opened.add(child.path);
        collect(child);
      }
    };
    collect(node);
    await load(node);
    const restore = async (item) => {
      for (const child of item.children) {
        if (child.kind === "directory" && opened.has(child.path)) {
          await load(child);
          child.open = true;
          await restore(child);
        }
      }
    };
    await restore(node);
  }

  const fail = (name, error) => popups.toast(tr("explorer.failed", { name, message: error.message }), { kind: "error" });

  function rowsOf(node, depth, out) {
    for (const child of node.children ?? []) {
      const row = element("button", `tree-row${child.path === state.active ? " on" : ""}`);
      row.type = "button";
      row.style.setProperty("--depth", String(depth));
      row.setAttribute("role", "treeitem");
      row.dataset.path = child.path;
      if (child.kind === "directory") {
        row.setAttribute("aria-expanded", String(child.open));
        row.append(icon(child.open ? "chevron-down" : "chevron-right"), icon(child.open ? "folder-open" : "folder"));
      } else row.append(element("span", "tree-gap"), icon("file-text"));
      row.append(element("span", "tree-name", child.name));
      row.addEventListener("click", () => activate(child));
      row.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        menu(child, event.clientX, event.clientY);
      });
      out.push(row);
      if (child.kind === "directory" && child.open) rowsOf(child, depth + 1, out);
    }
    return out;
  }

  function render() {
    body.replaceChildren();
    if (!state.root) {
      const note = element("div", "side-note");
      note.append(element("span", "", canPickFolder() ? tr("explorer.empty") : tr("explorer.unsupported")));
      if (canPickFolder()) {
        const open = element("button", "primary", tr("explorer.open"));
        open.type = "button";
        open.addEventListener("click", () => onPick());
        note.append(open);
      }
      body.append(note);
      return;
    }
    body.setAttribute("aria-label", tr("explorer.label", { name: state.root.name }));
    if (state.pending) {
      const note = element("div", "side-note");
      note.append(element("span", "", state.root.name));
      const allow = element("button", "primary", tr("explorer.reopen", { name: state.root.name }));
      allow.type = "button";
      allow.addEventListener("click", async () => {
        try {
          if (await allowed(state.root.handle)) await setRoot(state.root.handle);
        } catch (error) {
          fail(state.root.name, error);
        }
      });
      note.append(allow);
      body.append(note);
      return;
    }
    const top = element("button", "tree-row");
    top.type = "button";
    top.append(icon(state.root.open ? "chevron-down" : "chevron-right"), element("span", "tree-name", state.root.name));
    top.addEventListener("click", () => {
      state.root.open = !state.root.open;
      render();
    });
    top.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      menu(state.root, event.clientX, event.clientY);
    });
    body.append(top, ...(state.root.open ? rowsOf(state.root, 1, []) : []));
  }

  async function activate(node) {
    state.selected = node;
    if (node.kind === "file") {
      onOpen(node);
      return;
    }
    try {
      if (!node.open && !node.children) await load(node);
      node.open = !node.open;
    } catch (error) {
      fail(node.name, error);
    }
    render();
  }

  async function setRoot(handle) {
    if (!handle) {
      state.root = null;
      state.pending = false;
      state.selected = null;
      render();
      onRoot(null);
      return;
    }
    state.root = { name: handle.name, kind: "directory", handle, parent: null, path: "", children: null, open: true };
    state.selected = state.root;
    state.pending = !(await allowed(handle, false));
    if (!state.pending) {
      try {
        await load(state.root);
      } catch (error) {
        fail(handle.name, error);
      }
    }
    render();
    onRoot(handle);
  }

  async function refresh(node = state.root) {
    if (!node || state.pending) return;
    try {
      await reload(node);
    } catch (error) {
      fail(node.name, error);
    }
    render();
  }

  const folderOf = (node) => (node?.kind === "directory" ? node : node?.parent) ?? state.root;

  async function exists(directory, name) {
    for (const call of ["getFileHandle", "getDirectoryHandle"]) {
      try {
        await directory.handle[call](name);
        return true;
      } catch {}
    }
    return false;
  }

  async function create(kind, near = state.selected) {
    const directory = folderOf(near);
    if (!directory || state.pending) return;
    const name = (await popups.ask({ title: tr(kind === "file" ? "explorer.newFile" : "explorer.newFolder"), text: tr("explorer.nameText", { folder: directory.name }), value: "" }))?.trim();
    if (!name) return;
    if (!validName(name)) return popups.toast(tr("explorer.invalid"), { kind: "warning" });
    try {
      if (await exists(directory, name)) return popups.toast(tr("explorer.exists", { name }), { kind: "warning" });
      if (kind === "file") await directory.handle.getFileHandle(name, { create: true });
      else await directory.handle.getDirectoryHandle(name, { create: true });
      directory.open = true;
      await reload(directory);
      render();
      const made = directory.children.find((child) => child.name === name);
      if (made && kind === "file") onOpen(made);
    } catch (error) {
      fail(name, error);
    }
  }

  async function remove(node) {
    if (!node.parent) return;
    if (!(await popups.ask({ title: tr("explorer.deleteTitle", { name: node.name }), text: tr("explorer.deleteText"), ok: tr("explorer.delete"), kind: "warning" }))) return;
    try {
      await node.parent.handle.removeEntry(node.name, { recursive: true });
      await reload(node.parent);
      render();
      onChange({ type: "deleted", path: node.path, kind: node.kind });
    } catch (error) {
      fail(node.name, error);
    }
  }

  function menu(node, x, y) {
    state.selected = node;
    const items = [];
    if (node.kind === "file") items.push({ label: tr("explorer.openFile"), onSelect: () => onOpen(node) }, { separator: true });
    items.push({ label: tr("explorer.newFile"), onSelect: () => create("file", node) }, { label: tr("explorer.newFolder"), onSelect: () => create("folder", node) }, { label: tr("explorer.refresh"), onSelect: () => refresh(folderOf(node)) });
    if (node.parent) items.push({ separator: true }, { label: tr("explorer.delete"), danger: true, onSelect: () => remove(node) });
    components.menu({ point: { x, y }, items });
  }

  function setActive(path) {
    state.active = path;
    for (const row of body.querySelectorAll(".tree-row[data-path]")) row.classList.toggle("on", row.dataset.path === path);
  }

  render();
  return { setRoot, refresh, create, render, setActive, root: () => state.root, ready: () => !!state.root && !state.pending };
}
