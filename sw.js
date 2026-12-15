const cacheName = 'ia-didatica-3';
const essentials = ['/', '/offline/', '/site/style.css?v=radar4', '/site/base.css', '/site/base.js',
  '/site/copiar.js', '/site/atividades.js?v=40', '/site/app.js?v=radar4', '/site/assets/simbolo.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(essentials)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('ia-didatica-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
    const cache = await caches.open(cacheName);
    await Promise.allSettled(['/ferramentas/', '/site/pratica.css', '/site/pratica.js', '/desafio/', '/professores/', '/conferir/', '/site/percurso.js?v=2','/site/base.css?v=2',
      '/manifest.webmanifest','/site/assets/icone-192.png','/site/assets/icone-512.png']
      .map(path => cache.add(path)));
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin ||
      ['/robots.txt', '/sitemap.xml', '/llms.txt', '/feed.xml'].includes(url.pathname) ||
      (url.search && !/^\?v=[a-z0-9]+$/i.test(url.search)) ||
      !['document','script','style','image','manifest'].includes(req.destination)) return;
  const network = fetch(req);
  event.waitUntil(network.then(async response => {
    if (response.ok && !response.redirected && response.status === 200) {
      const copy = response.clone();
      const cache = await caches.open(cacheName);
      await cache.put(req, copy);
    }
  }).catch(() => {}));
  event.respondWith(network.catch(async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    return req.mode === 'navigate' ? caches.match('/offline/') : Response.error();
  }));
});
