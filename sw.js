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
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(HOME, response.clone());
        } catch {
          // A cache failure must not block a successful network response.
        }
      }
      return response;
    } catch {
      return (await caches.match(HOME)) || Response.error();
    }
  })());
});