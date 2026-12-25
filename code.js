const CACHE_NAME = 'notas-gsm-pwa-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
  // Se criar os ícones PNG, descomente as duas linhas abaixo:
  // './icon-192.png',
  // './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Não faz cache de requisições ao Supabase ou métodos POST/DELETE
  if (req.method !== 'GET' || req.url.includes('supabase.co')) {
    return;
  }

  // Estratégia: Cache First com fallback para rede
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        return res;
      });
    })
  );
});
