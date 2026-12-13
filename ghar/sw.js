/* Ghar Saathi service worker: app shell offline, network-first for code so updates land fast */
const V = "gs-v4", SHELL = ["./", "index.html", "app.js?v=4", "fx.js", "money.js", "legal.js", "legal-docs.js", "i18n.js", "i18n-data.js", "fonts/dev-400.woff2", "fonts/dev-600.woff2", "fonts/dev-700.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
