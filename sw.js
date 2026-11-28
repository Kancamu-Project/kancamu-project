import { offline } from "./assets/data/data.js";

const allowed = (url) => (url.origin === self.location.origin || offline.hosts.includes(url.origin)) && !offline.skip.some((part) => url.pathname.includes(part));

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(offline.cache).then((cache) => Promise.allSettled(offline.shell.map((path) => cache.add(new Request(new URL(path, self.registration.scope), { cache: "reload" })))))).then(() => self.skipWaiting());
});

self.addEventListener("activate", (event) => {
    event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name !== offline.cache).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || !allowed(new URL(request.url))) return;
    event.respondWith((async () => {
        const cache = await caches.open(offline.cache);
        try {
            const response = await fetch(request);
            if (response.ok) cache.put(request, response.clone());
            return response;
        } catch (error) {
            const kept = await cache.match(request) ?? await cache.match(request, { ignoreSearch: true });
            if (kept) return kept;
            throw error;
        }
    })());
});

self.addEventListener("message", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(offline.cache);
        const urls = [...new Set(event.data?.urls ?? [])].filter((address) => allowed(new URL(address)));
        await Promise.allSettled(urls.map(async (address) => {
            if (await cache.match(address)) return;
            const response = await fetch(address);
            if (response.ok) await cache.put(address, response);
        }));
    })());
});
