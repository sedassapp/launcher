const CACHE_NAME = 'sedassapp-v5';
const ASSETS = [
  './',
  './index.html',
  './favicon-v5.png',
  './apple-touch-icon-v5.png',
  './icon-192-v5.png',
  './icon-512-v5.png',
  './icon-512-maskable-v5.png',
  './manifest.json?v=5'
];

// Install Event: bypass stale HTTP cache so new icons/manifest are guaranteed fresh
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        ASSETS.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (res.ok) return cache.put(url, res);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: delete all older caches immediately
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: network-first for same-origin app shell & icons (offline fallback to cache)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request).then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const clone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
      }
      return networkResponse;
    }).catch(() => caches.match(e.request))
  );
});
