const cacheName = 'ia-didatica-9';
const siteVersion = 'radar4';
const activitiesVersion = '40';
const courseVersion = '2';
const essentials = [
  '/', '/offline/', `/site/style.css?v=${siteVersion}`, '/site/base.css',
  '/site/base.js', '/site/busca.js', '/site/mobile.css', '/site/assets/dida.svg', '/site/copiar.js', `/site/atividades.js?v=${activitiesVersion}`,
  `/site/app.js?v=${siteVersion}`, '/site/assets/simbolo.svg'
];
const secondary = [
  '/site/destaque-corrige.css', '/ferramentas/corrige-facil/',
  '/ferramentas/corrige-facil/cartao.css', '/ferramentas/corrige-facil/leitor.js?v=5',
  '/ferramentas/', '/site/pratica.css', '/site/pratica.js', '/desafio/',
  '/professores/', '/conferir/', `/site/percurso.js?v=${courseVersion}`,
  '/manifest.webmanifest', '/site/assets/icone-192.png', '/site/assets/icone-512.png'
];

// Aguarde o fechamento das abas antigas antes de trocar os arquivos em uso.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(essentials);
    const connection = self.navigator.connection;
    if (!connection?.saveData && !['slow-2g','2g'].includes(connection?.effectiveType)) {
      await Promise.allSettled(secondary.map(path => cache.add(path)));
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('ia-didatica-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin ||
      ['/robots.txt', '/sitemap.xml', '/llms.txt', '/feed.xml'].includes(url.pathname) ||
      (url.search && !/^\?v=[a-z0-9]+$/i.test(url.search)) ||
      !['document','script','style','image','manifest','worker'].includes(req.destination)) return;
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
