/* Offline-Start: erst Internet, sonst die zuletzt geladene Fassung */
const CACHE = 'mosaikhaekeln-1';
const FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
/* Nur eigene alte Caches löschen: andere Apps teilen sich dieselbe Adresse */
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('mosaikhaekeln-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const key = q.mode === 'navigate' ? './' : q;
  const net = fetch(q).then(async r => { if (r.ok) { const k = r.clone(); await (await caches.open(CACHE)).put(key, k); } return r; });
  const saved = () => caches.open(CACHE).then(c => c.match(key));
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved);
    try { return (await Promise.race([net, slow])) || await net; }
    catch (err) { return (await saved()) || Response.error(); }
  })());
});
