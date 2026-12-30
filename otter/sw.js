// Lets the game open with no internet. When online the newest version always wins, so updates show up straight away.
const CACHE = 'otter-v1', FILES = ['./', 'icon-180.png'], PATIENCE = 4000;

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  // Other games on this site keep their own.
  caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('otter-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = e.request.mode === 'navigate' ? './' : e.request;
    const fresh = fetch(e.request).then((r) => { if (r.ok) e.waitUntil(cache.put(key, r.clone())); return r; });
    fresh.catch(() => {});
    const slow = new Promise((done) => setTimeout(done, PATIENCE));
    const first = await Promise.race([fresh, slow]).catch(() => null);
    return first ?? (await cache.match(key)) ?? fresh;
  })());
});
