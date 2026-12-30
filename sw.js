// Bump this version when the bundled viewer files change.
const VERSION = 'v1';
const SCOPE = self.registration.scope;
const PREFIX = 'aeris-shell-' + encodeURIComponent(SCOPE) + '-';
const CACHE = PREFIX + VERSION;
const FILES = [
  './index.html', './app.css', './app.js', './manifest.json',
  './viewer-config.json', './vendor/leaflet.css', './vendor/leaflet.js',
  './data/world.js', './icons/icon-192.png', './icons/icon-512.png'
];
const SHELL = new Set(FILES.map(path => new URL(path, SCOPE).href));
const INDEX = new URL('./index.html', SCOPE).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...SHELL])));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== new URL(SCOPE).origin) return;

  // Only the viewer's own navigation gets the offline page. API calls stay live.
  if (request.mode === 'navigate' &&
      (url.pathname === new URL(SCOPE).pathname || url.pathname === new URL(INDEX).pathname)) {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch (error) {
        const cached = await (await caches.open(CACHE)).match(INDEX);
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  if (SHELL.has(url.href)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(CACHE)).match(request);
      return cached || fetch(request);
    })());
  }
  // Weather requests and OpenStreetMap tiles are left to the network.
});
