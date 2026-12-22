// Nett først, hurtiglager når du er uten dekning.
const CACHE = 'frost-v0.2';
const FILES = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/chart.js', 'js/data.js', 'js/library.js', 'js/templates.js', 'js/logic.js', 'js/store.js', 'js/personal.js', 'js/planner.js', 'js/meals.js', 'js/evidence.js', 'js/figure.js', 'js/videos.js', 'js/version.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
