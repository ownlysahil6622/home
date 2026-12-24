// Network-first for the prototype (pages keyed without their query), cache-first for Google Fonts and hashed photos.
// Bump CACHE every round so old copies are dropped.
const CACHE = 'ownly-home-v16';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png', 'data/home-feed.json', 'data/menus.json', 'data/dishes-by-res.json', 'data/photo-groups.json', 'data/restaurant-menus.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  const key = e.request.mode === 'navigate' ? new Request(u.origin + u.pathname) : e.request;
  const put = r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); return r; };
  const fallback = () => caches.match(key, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()));
  if (font || /\/images\/((m|art)\/)?(d-)?[0-9a-z-]{6,}\.(jpg|png)$/i.test(u.pathname)) {
    e.respondWith(caches.match(key).then(hit => hit || fetch(e.request).then(r => r.ok || r.type === 'opaque' ? put(r) : r)).catch(fallback)); return; }
  e.respondWith(fetch(e.request).then(r => r.ok ? put(r) : r).catch(fallback));
});
