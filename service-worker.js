// Increment VERSION whenever bundled app files change.
const VERSION = 'v2';
const SCOPE = self.registration.scope;
const PREFIX = 'aeris-shell-' + encodeURIComponent(SCOPE) + '-';
const CACHE = PREFIX + VERSION;
const FILES = [
  './index.html', './app.css?v=2', './app.js?v=2', './manifest.json',
  './viewer-config.json', './vendor/leaflet.css', './vendor/leaflet.js',
  './data/world.js', './icon.svg', './icon-192.png', './icon.png'
];
const SHELL = new Set(FILES.map(path => new URL(path, SCOPE).href));
const INDEX = new URL('./index.html', SCOPE).href;
const ROOT = new URL(SCOPE);

self.addEventListener('install', event => {
  // Fetch fresh copies as a group. An incomplete shell leaves the old worker active.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...SHELL].map(url => new Request(url, {cache:'reload'})))));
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
  // Leave external weather, map tiles, and other requests to the network.
  if (request.method !== 'GET' || url.origin !== ROOT.origin) return;

  if (request.mode === 'navigate' &&
      (url.pathname === ROOT.pathname || url.pathname === new URL(INDEX).pathname)) {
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
  // Cache only the explicit, same-origin app shell. Never cache API responses.
  if (SHELL.has(url.href)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(CACHE)).match(request);
      return cached || fetch(request);
    })());
  }
});
