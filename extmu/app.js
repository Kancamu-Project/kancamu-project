import { i18n, account, components } from "../assets/js/shared.js";
import appData from "./data.js";

await i18n.load(appData);

const { element, landingCards, landingSteps, landingFaq } = components;
const tr = (key, params) => i18n.t(key, params);
const $ = (id) => document.getElementById(id);
const els = Object.fromEntries(["mock-tabs", "mock-rows", "features", "privacy", "steps", "faq", "install", "hero-get", "hero-how", "cta-get", "account-button"].map((id) => [id.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase()), $(id)]));

const { links, mock, features, privacy, steps, faq } = i18n.data;

const kindOf = (status) => (status >= 400 ? "bad" : status >= 300 ? "warn" : "ok");

function renderMock() {
  els.mockTabs.replaceChildren(...mock.tabs.map((key, index) => element("span", `mock-tab${index === 0 ? " on" : ""}`, tr(key))));
  els.mockRows.replaceChildren(...mock.rows.map(({ method, status, name, size, offset, share }) => {
    const row = element("div", "mock-row");
    row.dir = "ltr";
    const track = element("div", "mock-wave");
    const bar = element("div", "mock-bar");
    bar.style.setProperty("--offset", String(offset));
    bar.style.setProperty("--share", String(share));
    track.append(bar);
    row.append(element("span", "mock-method", method), element("span", `mock-status ${kindOf(status)}`, String(status)), element("span", "mock-name", name), element("span", "mock-size", size), track);
    return row;
  }));
}

function renderStatic() {
  renderMock();
  els.features.replaceChildren(...landingCards(features, tr));
  els.privacy.replaceChildren(...landingCards(privacy, tr));
  els.steps.replaceChildren(...landingSteps(steps, tr));
  els.faq.replaceChildren(...landingFaq(faq, tr));
}

const getIt = () => window.open(links.source, "_blank", "noopener");
els.heroGet.addEventListener("click", getIt);
els.ctaGet.addEventListener("click", getIt);
els.heroHow.addEventListener("click", () => els.install.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

i18n.onChange(renderStatic);
renderStatic();
account.bind(els.accountButton);
