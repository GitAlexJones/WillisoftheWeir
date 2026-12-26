// Makes the game installable and playable offline. The network always comes first, so a new upload shows up at the next visit;
// the kept copy is only used when there is no connection.
const STORE = 'willis', FIRST = ['./', 'willis.js', 'pad.html', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(STORE).then(c => Promise.all(FIRST.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(STORE).then(c => c.put(q, copy)).catch(() => {})); }
    return r;
  }).catch(async () => {
    const c = await caches.open(STORE), page = q.mode === 'navigate' && (/\/pad(\.html)?$/.test(new URL(q.url).pathname) ? 'pad.html' : './');
    return await c.match(q, { ignoreSearch: true }) || (page && await c.match(page)) || Response.error();
  }));
});
