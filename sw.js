const CACHE = 'the-seven-escape-pages-v1';
const HOME = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter(key => key !== CACHE &&
      (key.startsWith('thailand-escape-') || key.startsWith('the-seven-escape-pages-')));
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || !event.request.url.startsWith(self.registration.scope)) return;
  const network = fetch(event.request, {cache: 'no-cache'});
  event.waitUntil(network.then(response => {
    if (!response.ok) return;
    const copy = response.clone();
    return caches.open(CACHE).then(cache => cache.put(HOME, copy));
  }).catch(() => {}));
  event.respondWith(network.catch(async () => (await caches.match(HOME)) || Response.error()));
});
