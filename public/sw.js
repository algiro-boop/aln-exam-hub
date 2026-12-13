// Service worker mínimo: precache de la página y de los recursos de la compilación,
// y estrategia «cache primero» para todo lo del mismo origen. Sin peticiones a terceros.
const VERSION = 'aln-v1';
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      await cache.addAll(['./', './index.html']);
      try {
        const res = await fetch('./asset-manifest.json', { cache: 'no-store' });
        if (res.ok) {
          const manifest = await res.json();
          const files = new Set();
          for (const k of Object.keys(manifest)) {
            const e = manifest[k];
            files.add('./' + e.file);
            (e.css || []).forEach((f) => files.add('./' + f));
            (e.assets || []).forEach((f) => files.add('./' + f));
          }
          await cache.addAll([...files]);
        }
      } catch (e) {
        /* sin manifiesto: se cachea al vuelo */
      }
      self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION);
      // la página principal: red primero (para recibir versiones nuevas), caché si no hay conexión
      if (req.mode === 'navigate') {
        try {
          const res = await fetch(req);
          cache.put('./index.html', res.clone());
          return res;
        } catch {
          return (await cache.match('./index.html')) || Response.error();
        }
      }
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })(),
  );
});
