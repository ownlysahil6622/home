// Network-first for the prototype, cache-first for Google Fonts; offline falls back to the last copy.
const CACHE = 'ownly-home-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  const put = r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; };
  if (font) { e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(put))); return; }
  e.respondWith(fetch(e.request).then(r => r.ok ? put(r) : r).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
