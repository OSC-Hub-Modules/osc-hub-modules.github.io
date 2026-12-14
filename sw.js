const cacheName = 'osc-hub-home-v1';
const shell = new Set([
  '/', '/app.webmanifest', '/install.js', '/catalog/site.js', '/catalog/style.css',
  '/catalog/panel/favicon.svg', '/catalog/panel/icon-192.png', '/catalog/panel/icon-512.png'
]);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...shell])));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('osc-hub-home-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !shell.has(url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(url.pathname, response.clone());
      return response;
    } catch {
      return await cache.match(url.pathname) ?? Response.error();
    }
  })());
});
