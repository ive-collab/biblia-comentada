const prefix = 'biblia-comentada:' + self.registration.scope + ':';
const cacheName = prefix + 'genesis-v1';
const assets = ['./index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  const key = event.request.mode === 'navigate' ? new URL('./index.html', self.registration.scope).href : event.request;
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(key)) || fetch(event.request)));
});
