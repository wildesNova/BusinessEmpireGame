// Bump VERSION on every release, or phones keep the old files.
const VERSION = 3;
const PREFIX = 'business-game-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'styles.css', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png',
  'src/core/game.js', 'src/data/buildings.js', 'src/data/cities.js',
  'src/storage/save.js', 'src/render/camera.js', 'src/render/map.js', 'src/ui/main.js'];

self.addEventListener('install', (event) => {
  // 'reload' skips the HTTP cache (GitHub Pages caches for 10 minutes).
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // Only our own caches: all GitHub Pages sites of one account share an origin.
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(event.request, { ignoreSearch: true }))
    .then((hit) => hit || fetch(event.request)));
});
