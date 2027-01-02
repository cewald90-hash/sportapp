// Hält die App für den Start ohne Internet bereit. Eine neue Version wartet, bis sie in der App bestätigt oder die App ganz geschlossen wird.
const V = 'c771d434', CACHE = 'sportapp-' + V, HOME = new URL('./', self.location).href;
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const r = await fetch(HOME, { cache: 'reload' });
  if (!r.ok || !(await r.clone().text()).includes(`content="${V}"`)) throw new Error('Seite passt noch nicht zur Version');
  await (await caches.open(CACHE)).put(HOME, r);
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sportapp-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'aktualisieren') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.mode !== 'navigate' || (u !== HOME && u !== HOME + 'index.html')) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(HOME)) || fetch(e.request))());
});
