const APP_CACHE = 'bucknall-archive-app-__BUILD_CACHE_VERSION__';
const IMAGE_CACHE = 'bucknall-archive-images-v1';
const MAX_IMAGE_CACHE_ENTRIES = 150;
const SHELL_URLS = ['/index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([APP_CACHE, IMAGE_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !activeCaches.has(key)).map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isHashedAppAsset(pathname) {
  return pathname.startsWith('/assets/');
}

function isOptimizedImageAsset(pathname) {
  return pathname.startsWith('/images/optimized/');
}

function isRevalidatedMetadataAsset(pathname) {
  return pathname === '/manifest.webmanifest' || pathname.startsWith('/icons/');
}

async function trimCacheEntries(cache, maxEntries) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Strict same-origin policy: never cache third-party map tiles (OSM, Esri, NLS, BGS)
  if (url.origin !== self.location.origin) return;

  // Network-first with single /index.html cache fallback for HTML navigations
  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            const cacheWrite = caches
              .open(APP_CACHE)
              .then((cache) => cache.put('/index.html', copy))
              .catch(() => {});
            if (typeof event.waitUntil === 'function') {
              event.waitUntil(cacheWrite);
            }
          }
          return response;
        })
        .catch(() =>
          caches
            .open(APP_CACHE)
            .then((cache) => cache.match('/index.html'))
            .then(
              (cached) =>
                cached ||
                new Response('Offline', {
                  status: 503,
                  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                })
            )
        )
    );
    return;
  }

  // Stale-while-revalidate for unhashed PWA manifest and icons
  if (isRevalidatedMetadataAsset(url.pathname)) {
    event.respondWith(
      caches.open(APP_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const networkRefresh = fetch(request)
            .then((response) => {
              if (response && response.ok) {
                const copy = response.clone();
                cache.put(request, copy).catch(() => {});
              }
              return response;
            })
            .catch(() => cached || new Response('', { status: 504 }));

          if (cached) {
            if (typeof event.waitUntil === 'function') {
              event.waitUntil(networkRefresh);
            }
            return cached;
          }
          return networkRefresh;
        })
      )
    );
    return;
  }

  // Cache-first for immutable hashed app bundles in build-versioned APP_CACHE
  if (isHashedAppAsset(url.pathname)) {
    event.respondWith(
      caches.open(APP_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              const cacheWrite = cache.put(request, copy).catch(() => {});
              if (typeof event.waitUntil === 'function') {
                event.waitUntil(cacheWrite);
              }
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Cache-first with FIFO entry cap for content-hashed optimized images
  if (isOptimizedImageAsset(url.pathname)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              const cacheWrite = cache
                .put(request, copy)
                .then(() => trimCacheEntries(cache, MAX_IMAGE_CACHE_ENTRIES))
                .catch(() => {});
              if (typeof event.waitUntil === 'function') {
                event.waitUntil(cacheWrite);
              }
            }
            return response;
          });
        })
      )
    );
  }
});
