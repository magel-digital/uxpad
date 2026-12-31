// Regenera sw.js con la lista de archivos y una versión nueva. Ejecutar tras cualquier cambio:  node tools/build-sw.cjs
const fs = require('fs'), crypto = require('crypto'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const files = ['./', 'index.html', 'manifest.webmanifest',
  ...fs.readdirSync('icons').sort().map(f => 'icons/' + f),
  ...fs.readdirSync('js').sort().map(f => 'js/' + f),
  ...fs.readdirSync('data').sort().map(f => 'data/' + f)];
const h = crypto.createHash('sha1');
for (const f of files.slice(1)) h.update(fs.readFileSync(f));
const v = h.digest('hex').slice(0, 10);
const isWorld = f => /^data\/w\d+\.js$/.test(f);
const core = files.filter(f => !isWorld(f)), worlds = files.filter(isWorld);
fs.writeFileSync('sw.js', `/* UXPad: caché para usarla sin conexión. Generado por tools/build-sw.cjs; no editar a mano. */
const V = 'uxpad-${v}';
const CORE = ${JSON.stringify(core)};
const WORLDS = ${JSON.stringify(worlds)};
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
`);
console.log('sw.js regenerado, versión', v, '·', core.length, 'archivos base y', worlds.length, 'mundos');
