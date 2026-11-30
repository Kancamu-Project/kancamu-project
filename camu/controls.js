export function createControls({ container, items, text, track, onUpdate }) {
  const apply = (id, value) => track()?.applyConstraints({ advanced: [{ [id]: value }] }).catch(() => {});
  const capabilities = () => track()?.getCapabilities?.() ?? {};
  let ranges = new Map();

  function row(label, control, output) {
    const field = document.createElement("label");
    field.className = "field";
    const name = document.createElement("span");
    name.className = "field-label";
    name.textContent = label;
    field.append(name, control);
    if (output) field.append(output);
    return field;
  }

  function build(item, capability, current) {
    const label = text(`control.${item.id}`);
    if (item.kind === "toggle") {
      const check = document.createElement("label");
      check.className = "check";
      const input = Object.assign(document.createElement("input"), { type: "checkbox", className: "checkbox", checked: !!current });
      input.addEventListener("change", () => apply(item.id, input.checked));
      const span = document.createElement("span");
      span.textContent = label;
      check.append(input, span);
      return check;
    }
    if (item.kind === "select") {
      const select = document.createElement("select");
      select.append(...capability.map((value) => Object.assign(document.createElement("option"), { value, textContent: text(`control.value.${value}`, value) })));
      select.value = current;
      select.addEventListener("change", () => apply(item.id, select.value));
      return row(label, select);
    }
    const input = Object.assign(document.createElement("input"), { type: "range", className: "slider", min: capability.min, max: capability.max, step: capability.step || (capability.max - capability.min) / 100 });
    input.value = current ?? capability.min;
    input.addEventListener("input", () => apply(item.id, Number(input.value)));
    ranges.set(item.id, input);
    return row(label, input);
  }

  return {
    refresh() {
      ranges = new Map();
      const found = capabilities();
      const settings = track()?.getSettings?.() ?? {};
      const nodes = items.filter((item) => {
        const capability = found[item.id];
        if (item.kind === "range") return capability && capability.max > capability.min;
        if (item.kind === "select") return Array.isArray(capability) && capability.length > 1;
        return !!capability;
      }).map((item) => build(item, found[item.id], settings[item.id]));
      container.replaceChildren(...nodes);
      onUpdate(nodes.length > 0);
    },
    range: (id) => (ranges.has(id) ? { min: Number(ranges.get(id).min), max: Number(ranges.get(id).max), value: Number(ranges.get(id).value) } : null),
    set(id, value) {
      const input = ranges.get(id);
      if (!input) return;
      input.value = String(Math.min(Number(input.max), Math.max(Number(input.min), value)));
      apply(id, Number(input.value));
    },
  };
}
