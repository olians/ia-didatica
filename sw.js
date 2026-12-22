const cacheName = 'ia-didatica-16';
const siteVersion = 'radar4';
const activitiesVersion = '40';
const courseVersion = '2';
const essentials = [
  '/', '/offline/', '/ferramentas/', '/site/pratica.css', `/site/style.css?v=${siteVersion}`, '/site/base.css',
  '/site/base.js', '/site/offline.js', '/site/busca.js', '/site/mobile.css', '/site/assets/dida.svg', '/site/copiar.js', `/site/atividades.js?v=${activitiesVersion}`,
  `/site/app.js?v=${siteVersion}`, '/site/assets/simbolo.svg'
];
const secondary = [
  '/laboratorio/', '/site/lab.js', '/site/lab.css', '/site/dida-progress.js', '/site/competencias.js',
  '/site/oficina.css', '/site/oficina.js', '/ferramentas/escudo/', '/ferramentas/socratico/', '/ferramentas/recibo/',
  '/site/destaque-corrige.css', '/ferramentas/corrige-facil/',
  '/ferramentas/corrige-facil/cartao.css', '/ferramentas/corrige-facil/leitor.js?v=5',
  '/site/pratica.js', '/desafio/',
  '/professores/', '/conferir/', `/site/percurso.js?v=${courseVersion}`,
  '/manifest.webmanifest', '/site/assets/icone-192.png', '/site/assets/icone-512.png'
];

// Only static, same-origin URLs can be prepared on request. No user files or form data.
const commonPack = [...essentials, '/manifest.webmanifest'];
const packs = {
  dida: {kb: 1200, paths: ['/dida/','/dida/festa.css','/dida/festa.js','/dida/game.js','/dida/missions.js','/dida/world.js','/dida/three.min.js','/dida/praca.webp','/dida/dida.webp','/site/dida-progress.js']},
  professores: {kb: 230, paths: ['/laboratorio/', '/site/lab.js', '/site/lab.css', '/site/dida-progress.js', '/site/competencias.js', '/desafio/', '/professores/', '/conferir/', '/site/destaque-corrige.css',
    '/site/pratica.js', `/site/percurso.js?v=${courseVersion}`,
    '/prompts/aula/', '/prompts/rubrica/', '/prompts/adaptar/', '/prompts/debate/', '/prompts/experimento/', '/prompts/saida/']},
  documentos: {kb: 230, paths: ['/ferramentas/cobrir-dados/', '/ferramentas/fotos-em-pdf/', '/ferramentas/limpa-xerox/',
    '/ferramentas/tools.css', '/ferramentas/tools.js', '/ferramentas/tools.js?v=2',
    '/ferramentas/limpa-xerox/editor.css?v=3', '/ferramentas/limpa-xerox/editor.js?v=2', '/ferramentas/limpa-xerox/processar.js?v=2']},
  corrige: {kb: 200, paths: ['/ferramentas/corrige-facil/', '/ferramentas/corrige-facil/cartao.css', '/ferramentas/corrige-facil/leitor.js?v=5']}
};
const packPaths = pack => [...new Set([...commonPack, ...pack.paths])];
async function packStates(cache) {
  const states = {};
  for (const [id, pack] of Object.entries(packs)) {
    const entries = await Promise.all(packPaths(pack).map(path=>cache.match(path)));
    states[id] = {kb:pack.kb,ready:entries.every(response=>response?.ok)};
  }
  return states;
}
self.addEventListener('message', event => {
  if (event.data?.type !== 'ia-offline' || !event.ports[0] || !event.source?.url ||
      new URL(event.source.url).origin !== self.location.origin) return;
  const port = event.ports[0];
  const {action,id} = event.data;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(cacheName);
      if (action === 'save' && Object.hasOwn(packs,id)) {
        const paths = packPaths(packs[id]);
        const existing = await Promise.all(paths.map(path=>cache.match(path)));
        const missing = paths.filter((path,i)=>!existing[i]?.ok);
        // addAll stores the entire missing set only if the requests succeed.
        if (missing.length) await cache.addAll(missing.map(path=>new Request(path,{cache:'reload'})));
      } else if (action !== 'status') throw Error('unsupported action');
      port.postMessage({ok:true,states:await packStates(cache)});
    } catch {
      port.postMessage({ok:false});
    }
  })());
});

// Aguarde o fechamento das abas antigas antes de trocar os arquivos em uso.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(essentials);
    const connection = self.navigator.connection;
    if (!connection?.saveData && !['slow-2g','2g','3g'].includes(connection?.effectiveType)) {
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
    const cache = await caches.open(cacheName);
    const hit = await cache.match(req);
    if (hit) return hit;
    return req.mode === 'navigate' ? cache.match('/offline/') : Response.error();
  }));
});
