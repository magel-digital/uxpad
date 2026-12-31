/* UXPad: caché para usarla sin conexión. Generado por tools/build-sw.cjs; no editar a mano. */
const V = 'uxpad-dee131f63a';
const CORE = ["./","index.html","manifest.webmanifest","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","js/engine.js","js/games.js","js/kit.js","data/index.js"];
const WORLDS = ["data/w01.js","data/w02.js","data/w03.js","data/w04.js","data/w05.js","data/w06.js","data/w07.js","data/w08.js","data/w09.js","data/w10.js","data/w11.js","data/w12.js","data/w13.js","data/w14.js","data/w15.js","data/w16.js","data/w17.js","data/w18.js"];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE);
    // Los mundos se guardan sin bloquear la instalación: si uno falla, se cacheará al abrirlo.
    Promise.all(WORLDS.map(u => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k.startsWith('uxpad-')) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(e.request, {ignoreSearch: true});
    if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { return (await c.match('index.html')) || Response.error(); }
  })());
});
