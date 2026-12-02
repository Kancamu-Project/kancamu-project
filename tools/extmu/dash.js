const seconds = (text) => {
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(text ?? "");
  return match ? (Number(match[1] ?? 0) * 86400) + (Number(match[2] ?? 0) * 3600) + (Number(match[3] ?? 0) * 60) + Number(match[4] ?? 0) : 0;
};

const fill = (template, values) => template.replace(/\$(RepresentationID|Number|Bandwidth|Time)(?:%0(\d+)d)?\$/g, (_, name, width) => String(values[name] ?? "").padStart(Number(width ?? 0), "0")).replace(/\$\$/g, "$");

const own = (node, name) => [...node.children].find((item) => item.localName === name);
const all = (node, name) => [...node.children].filter((item) => item.localName === name);
const joined = (base, node) => {
  const url = own(node, "BaseURL")?.textContent.trim();
  return url ? new URL(url, base).href : base;
};

function segments(representation, template, base, duration) {
  const timescale = Number(template.getAttribute("timescale") ?? 1);
  const values = { RepresentationID: representation.getAttribute("id"), Bandwidth: representation.getAttribute("bandwidth") };
  const media = template.getAttribute("media");
  const list = [];
  const timeline = own(template, "SegmentTimeline");
  let number = Number(template.getAttribute("startNumber") ?? 1);
  if (timeline) {
    let time = 0;
    for (const item of all(timeline, "S")) {
      if (item.getAttribute("t") !== null) time = Number(item.getAttribute("t"));
      const repeat = Number(item.getAttribute("r") ?? 0);
      for (let step = 0; step <= repeat; step++) {
        list.push(new URL(fill(media, { ...values, Number: number++, Time: time }), base).href);
        time += Number(item.getAttribute("d"));
      }
    }
  } else {
    const length = Number(template.getAttribute("duration")) / timescale;
    const count = Math.ceil(duration / length);
    for (let step = 0; step < count; step++) list.push(new URL(fill(media, { ...values, Number: number++, Time: step * Number(template.getAttribute("duration")) }), base).href);
  }
  return list;
}

export function parseDash(text, base) {
  const document_ = new DOMParser().parseFromString(text, "application/xml");
  const root = document_.documentElement;
  if (!root || root.localName !== "MPD") throw new Error("mpd");
  const duration = seconds(root.getAttribute("mediaPresentationDuration"));
  const live = root.getAttribute("type") === "dynamic";
  const found = { duration, live, drm: false, representations: [] };
  const top = joined(base, root);
  for (const period of all(root, "Period")) {
    const periodBase = joined(top, period);
    const length = seconds(period.getAttribute("duration")) || duration;
    for (const set of all(period, "AdaptationSet")) {
      const setBase = joined(periodBase, set);
      if (all(set, "ContentProtection").some((item) => !/mp4protection/i.test(item.getAttribute("schemeIdUri") ?? ""))) found.drm = true;
      for (const representation of all(set, "Representation")) {
        const where = joined(setBase, representation);
        const mime = representation.getAttribute("mimeType") ?? set.getAttribute("mimeType") ?? "";
        const kind = (representation.getAttribute("contentType") ?? set.getAttribute("contentType") ?? mime.split("/")[0]);
        const item = {
          id: representation.getAttribute("id"), kind: kind === "audio" ? "audio" : kind === "video" ? "video" : "other", mime, codecs: representation.getAttribute("codecs") ?? set.getAttribute("codecs") ?? "",
          bandwidth: Number(representation.getAttribute("bandwidth")) || 0, width: Number(representation.getAttribute("width") ?? set.getAttribute("width")) || 0, height: Number(representation.getAttribute("height") ?? set.getAttribute("height")) || 0,
          language: set.getAttribute("lang") ?? "",
        };
        const template = own(representation, "SegmentTemplate") ?? own(set, "SegmentTemplate");
        const list = own(representation, "SegmentList") ?? own(set, "SegmentList");
        if (template) {
          const values = { RepresentationID: item.id, Bandwidth: item.bandwidth };
          const init = template.getAttribute("initialization");
          item.init = init ? new URL(fill(init, values), where).href : "";
          item.segments = segments(representation, template, where, length);
        } else if (list) {
          const init = own(list, "Initialization");
          item.init = init ? new URL(init.getAttribute("sourceURL"), where).href : "";
          item.segments = all(list, "SegmentURL").map((entry) => new URL(entry.getAttribute("media"), where).href);
        } else if (own(representation, "BaseURL") || own(representation, "SegmentBase")) item.single = where;
        else continue;
        found.representations.push(item);
      }
    }
  }
  return found;
}
