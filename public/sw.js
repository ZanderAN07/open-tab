const CACHE_NAME = 'opentab-shell-v1';
const APP_SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

function isCacheFirstAsset(pathname) {
  return (
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/font/') ||
    pathname.startsWith('/audio/') ||
    pathname.startsWith('/catalog/scores/') ||
    pathname.startsWith('/books/') ||
    pathname.startsWith('/data/') ||
    pathname === '/favicon.svg' ||
    pathname === '/icon-192.png' ||
    pathname === '/icon-512.png' ||
    pathname === '/apple-touch-icon.png' ||
    pathname === '/manifest.webmanifest'
  );
}

function isSwrJson(pathname) {
  return (
    pathname === '/catalog/index.json' ||
    pathname === '/catalog/report.json' ||
    pathname === '/books/catalog.json'
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Large SoundFonts are already persisted in IndexedDB by audioAssetDb.
  if (url.pathname.startsWith('/soundfont/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/') || caches.match(request)),
    );
    return;
  }

  if (isSwrJson(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((res) => {
              if (res.ok && res.type === 'basic') cache.put(request, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        }),
      ),
    );
    return;
  }

  if (isCacheFirstAsset(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            if (res.ok && res.type === 'basic') cache.put(request, res.clone());
            return res;
          });
        }),
      ),
    );
  }
});
