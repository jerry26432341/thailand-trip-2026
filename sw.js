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

const PHOTOS = new URL('./trip-media/photos/', self.registration.scope).href;

self.addEventListener('fetch', event => {
  // Itinerary photos: network first, keep a copy for offline viewing.
  if (event.request.method === 'GET' && event.request.url.startsWith(PHOTOS)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(event.request);
        if (response.ok) cache.put(event.request, response.clone());
        return response;
      } catch {
        return (await cache.match(event.request)) || Response.error();
      }
    })());
    return;
  }
  if (event.request.mode !== 'navigate' || !event.request.url.startsWith(self.registration.scope)) return;
  const network = fetch(event.request, {cache: 'no-cache'});
  event.waitUntil(network.then(response => {
    if (!response.ok) return;
    const copy = response.clone();
    return caches.open(CACHE).then(cache => cache.put(HOME, copy));
  }).catch(() => {}));
  event.respondWith(network.catch(async () => (await caches.match(HOME)) || Response.error()));
});
