const APP_CACHE = 'bucknall-archive-app-__BUILD_CACHE_VERSION__';
const IMAGE_CACHE = 'bucknall-archive-images-v1';
const AUDIO_CACHE = 'bucknall-archive-audio-v6';
const SAVED_TRAIL_CACHE = 'bucknall-archive-saved-trails-v1';
const MAX_IMAGE_CACHE_ENTRIES = 150;
const MAX_AUDIO_CACHE_ENTRIES = 120;
const MAX_AUDIO_CACHE_BYTES = 36 * 1024 * 1024;
const PROBE_RANGE_MAX_BYTES = 65_536;
const SHELL_URLS = ['/index.html'];
const CORE_CHUNK_URLS = /* __PRECACHE_CORE_CHUNKS__ */ [];
const TRAIL_CODE_CHUNK_URLS = /* __PRECACHE_TRAIL_CHUNKS__ */ [];

async function fetchAndPut(cache, assetUrl) {
  const response = await fetch(assetUrl);
  if (!response?.ok) {
    throw new Error(`Failed to precache ${assetUrl}`);
  }
  await cache.put(assetUrl, response.clone ? response.clone() : response);
}

self.addEventListener('install', (event) => {
  const coreUrls = Array.isArray(CORE_CHUNK_URLS)
    ? [...new Set(CORE_CHUNK_URLS)].filter((url) => !SHELL_URLS.includes(url))
    : [];
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      // Require every shell entry (/index.html) to cache cleanly before activating
      for (const shellUrl of SHELL_URLS) {
        await fetchAndPut(cache, shellUrl);
      }
      // Cache app-shell JS/CSS chunks independently so one transient blip never drops the rest
      await Promise.allSettled(coreUrls.map((chunkUrl) => fetchAndPut(cache, chunkUrl)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([APP_CACHE, IMAGE_CACHE, AUDIO_CACHE, SAVED_TRAIL_CACHE]);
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

function getValidTrailCodeUrls() {
  return Array.isArray(TRAIL_CODE_CHUNK_URLS)
    ? [
        ...new Set(
          TRAIL_CODE_CHUNK_URLS.filter((raw) => {
            if (typeof raw !== 'string') return false;
            try {
              const parsed = new URL(raw, self.location.origin);
              return parsed.origin === self.location.origin && isHashedAppAsset(parsed.pathname);
            } catch {
              return false;
            }
          })
        ),
      ]
    : [];
}

self.addEventListener('message', (event) => {
  const payload = event.data;
  const replyTarget = event.ports?.[0] ?? event.source;

  if (payload?.type === 'VERIFY_TRAIL_CODE_CHUNKS') {
    const trailCodeUrls = getValidTrailCodeUrls();
    const verifyWork = (async () => {
      if (trailCodeUrls.length === 0) {
        replyTarget?.postMessage?.({
          type: 'VERIFY_TRAIL_CODE_CHUNKS_RESULT',
          ok: true,
          cachedCount: 0,
          missingCount: 0,
          totalCount: 0,
        });
        return;
      }
      let cachedCount = 0;
      let missingCount = 0;
      try {
        const appCache = await caches.open(APP_CACHE);
        for (const chunkUrl of trailCodeUrls) {
          const existing = await appCache.match(chunkUrl);
          if (existing) {
            cachedCount += 1;
          } else {
            missingCount += 1;
          }
        }
        replyTarget?.postMessage?.({
          type: 'VERIFY_TRAIL_CODE_CHUNKS_RESULT',
          ok: missingCount === 0,
          cachedCount,
          missingCount,
          totalCount: trailCodeUrls.length,
        });
      } catch {
        replyTarget?.postMessage?.({
          type: 'VERIFY_TRAIL_CODE_CHUNKS_RESULT',
          ok: false,
          cachedCount,
          missingCount: trailCodeUrls.length - cachedCount,
          totalCount: trailCodeUrls.length,
        });
      }
    })();
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(verifyWork);
    }
    return;
  }

  if (payload?.type === 'CLEAR_SAVED_TRAIL_CACHE') {
    const clearWork = (async () => {
      try {
        await caches.delete(SAVED_TRAIL_CACHE);
        replyTarget?.postMessage?.({
          type: 'CLEAR_SAVED_TRAIL_CACHE_RESULT',
          ok: true,
        });
      } catch {
        replyTarget?.postMessage?.({
          type: 'CLEAR_SAVED_TRAIL_CACHE_RESULT',
          ok: false,
        });
      }
    })();
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(clearWork);
    }
    return;
  }

  if (payload?.type !== 'PRECACHE_TRAIL') return;

  const trailId = typeof payload.trailId === 'string' ? payload.trailId : '';
  const rawUrls = Array.isArray(payload.urls) ? payload.urls : [];
  const shouldCacheCodeChunks = payload.includeCodeChunks !== false;

  const validUrls = [
    ...new Set(
      rawUrls.filter((raw) => {
        if (typeof raw !== 'string') return false;
        try {
          const parsed = new URL(raw, self.location.origin);
          // Strict same-origin policy: only cache local optimized images, plates, story manifests, and audio tracks
          return (
            parsed.origin === self.location.origin &&
            (isOptimizedImageAsset(parsed.pathname) ||
              isAudioTourAsset(parsed.pathname) ||
              isStoryManifestAsset(parsed.pathname))
          );
        } catch {
          return false;
        }
      })
    ),
  ];

  const work = (async () => {
    let cachedCount = 0;
    let failedCount = 0;
    let codeChunkCachedCount = 0;
    let codeChunkFailedCount = 0;
    const trailCodeUrls = shouldCacheCodeChunks ? getValidTrailCodeUrls() : [];
    let quotaExceeded = false;
    const PRECACHE_CONCURRENCY = 6;
    try {
      const cache = await caches.open(SAVED_TRAIL_CACHE);
      for (let i = 0; i < validUrls.length && !quotaExceeded; i += PRECACHE_CONCURRENCY) {
        const batch = validUrls.slice(i, i + PRECACHE_CONCURRENCY);
        await Promise.all(
          batch.map(async (assetUrl) => {
            if (quotaExceeded) {
              failedCount += 1;
              return;
            }
            try {
              const existing = await cache.match(assetUrl);
              if (existing) {
                cachedCount += 1;
                return;
              }
              const response = await fetch(assetUrl);
              if (response?.ok) {
                await cache.put(assetUrl, response.clone());
                cachedCount += 1;
              } else {
                failedCount += 1;
              }
            } catch (err) {
              if (err && err.name === 'QuotaExceededError') {
                quotaExceeded = true;
              }
              failedCount += 1;
            }
          })
        );
      }
      if (quotaExceeded) {
        failedCount = validUrls.length - cachedCount;
      }
      // Also warm build-stamped map/story/lightbox/audio trail code chunks into APP_CACHE with bounded concurrency
      if (trailCodeUrls.length > 0) {
        try {
          const appCache = await caches.open(APP_CACHE);
          for (let i = 0; i < trailCodeUrls.length; i += PRECACHE_CONCURRENCY) {
            const batch = trailCodeUrls.slice(i, i + PRECACHE_CONCURRENCY);
            await Promise.all(
              batch.map(async (chunkUrl) => {
                try {
                  const existing = await appCache.match(chunkUrl);
                  if (existing) {
                    codeChunkCachedCount += 1;
                    return;
                  }
                  await fetchAndPut(appCache, chunkUrl);
                  codeChunkCachedCount += 1;
                } catch {
                  codeChunkFailedCount += 1;
                }
              })
            );
          }
        } catch {
          codeChunkFailedCount = trailCodeUrls.length - codeChunkCachedCount;
        }
      }
      replyTarget?.postMessage?.({
        type: 'PRECACHE_TRAIL_RESULT',
        trailId,
        ok: failedCount === 0 && cachedCount > 0 && codeChunkFailedCount === 0,
        cachedCount,
        failedCount,
        totalCount: validUrls.length,
        codeChunkCachedCount,
        codeChunkFailedCount,
        codeChunkTotalCount: trailCodeUrls.length,
      });
    } catch {
      replyTarget?.postMessage?.({
        type: 'PRECACHE_TRAIL_RESULT',
        trailId,
        ok: false,
        cachedCount,
        failedCount: validUrls.length - cachedCount,
        totalCount: validUrls.length,
        codeChunkCachedCount,
        codeChunkFailedCount: trailCodeUrls.length - codeChunkCachedCount,
        codeChunkTotalCount: trailCodeUrls.length,
      });
    }
  })();

  if (typeof event.waitUntil === 'function') {
    event.waitUntil(work);
  }
});

function isHashedAppAsset(pathname) {
  return pathname.startsWith('/assets/');
}

function isOptimizedImageAsset(pathname) {
  return pathname.startsWith('/images/optimized/');
}

function isAudioTourAsset(pathname) {
  return pathname.startsWith('/audio/');
}

function isStoryManifestAsset(pathname) {
  return pathname.startsWith('/data/stories/') && pathname.endsWith('.json');
}

function getOptimizedImageStemPrefix(pathname) {
  if (!isOptimizedImageAsset(pathname)) return null;
  const filename = pathname.slice('/images/optimized/'.length);
  const dotIdx = filename.indexOf('.');
  if (dotIdx <= 0) return null;
  return `/images/optimized/${filename.slice(0, dotIdx)}.`;
}

async function findCachedImageByStem(pathname) {
  const stemPrefix = getOptimizedImageStemPrefix(pathname);
  if (!stemPrefix) return null;
  const lastDotIdx = pathname.lastIndexOf('.');
  const preferredExt = lastDotIdx > 0 ? pathname.slice(lastDotIdx).toLowerCase() : '.webp';

  let fallbackMatch = null;
  for (const cacheName of [SAVED_TRAIL_CACHE, IMAGE_CACHE]) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    for (const key of keys) {
      try {
        const keyUrl = new URL(typeof key === 'string' ? key : key.url, self.location.origin);
        if (keyUrl.origin !== self.location.origin) continue;
        if (!keyUrl.pathname.startsWith(stemPrefix)) continue;
        if (keyUrl.pathname.toLowerCase().endsWith(preferredExt)) {
          const hit = await cache.match(key);
          if (hit) return hit;
        } else if (!fallbackMatch) {
          fallbackMatch = await cache.match(key);
        }
      } catch {
        // Ignore malformed cache keys
      }
    }
  }

  return fallbackMatch;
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

async function getResponseByteLength(response) {
  const headerLen = Number.parseInt(response.headers?.get?.('content-length') ?? '', 10);
  if (Number.isFinite(headerLen) && headerLen >= 0) {
    return headerLen;
  }
  try {
    const buf = await response.clone().arrayBuffer();
    return buf.byteLength;
  } catch {
    return 0;
  }
}

async function trimAudioCache(cache) {
  await trimCacheEntries(cache, MAX_AUDIO_CACHE_ENTRIES);
  const keys = await cache.keys();
  if (keys.length === 0) return;
  const entries = await Promise.all(
    keys.map(async (key) => {
      const response = await cache.match(key);
      const bytes = response ? await getResponseByteLength(response) : 0;
      return { key, bytes };
    })
  );
  let totalBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);
  for (const entry of entries) {
    if (totalBytes <= MAX_AUDIO_CACHE_BYTES) break;
    await cache.delete(entry.key);
    totalBytes -= entry.bytes;
  }
}

function isProbeOnlyRangeRequest(rangeHeader) {
  if (typeof rangeHeader !== 'string') return false;
  const match = /^bytes=(\d+)-(\d+)$/i.exec(rangeHeader.trim());
  if (!match) return false;
  const start = Number.parseInt(match[1], 10);
  const end = Number.parseInt(match[2], 10);
  if (!Number.isInteger(start) || !Number.isInteger(end) || end < start) return false;
  return end - start + 1 <= PROBE_RANGE_MAX_BYTES;
}

const inFlightFullAudioFetches = new Map();

function parseByteRangeHeader(rangeHeader, totalBytes) {
  if (typeof rangeHeader !== 'string' || !Number.isInteger(totalBytes) || totalBytes <= 0) {
    return { invalid: true };
  }
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return { invalid: true };
  const [, startStr, endStr] = match;
  if (!startStr && !endStr) return { invalid: true };

  if (!startStr) {
    const suffix = Number.parseInt(endStr, 10);
    if (!Number.isInteger(suffix) || suffix <= 0) return { invalid: true };
    const start = Math.max(0, totalBytes - suffix);
    return { invalid: false, start, end: totalBytes - 1 };
  }

  const start = Number.parseInt(startStr, 10);
  if (!Number.isInteger(start) || start < 0 || start >= totalBytes) {
    return { invalid: true };
  }

  if (!endStr) {
    return { invalid: false, start, end: totalBytes - 1 };
  }

  const requestedEnd = Number.parseInt(endStr, 10);
  if (!Number.isInteger(requestedEnd) || requestedEnd < start) {
    return { invalid: true };
  }
  return { invalid: false, start, end: Math.min(requestedEnd, totalBytes - 1) };
}

async function buildPartialAudioResponse(cachedResponse, rangeHeader) {
  const buffer = await cachedResponse.arrayBuffer();
  const totalBytes = buffer.byteLength;
  const parsed = parseByteRangeHeader(rangeHeader, totalBytes);
  if (parsed.invalid) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: {
        'Content-Range': `bytes */${totalBytes}`,
        'Accept-Ranges': 'bytes',
      },
    });
  }
  const slice = buffer.slice(parsed.start, parsed.end + 1);
  const contentType = cachedResponse.headers.get('content-type') || 'audio/mpeg';
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': contentType,
      'Content-Range': `bytes ${parsed.start}-${parsed.end}/${totalBytes}`,
      'Content-Length': String(slice.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}

function scheduleBackgroundFullAudioCache(cacheKey, cache) {
  const existing = inFlightFullAudioFetches.get(cacheKey);
  if (existing) return existing;
  const task = fetch(cacheKey)
    .then((fullResponse) => {
      if (fullResponse?.ok && fullResponse.status === 200) {
        return cache.put(cacheKey, fullResponse.clone()).then(() => trimAudioCache(cache));
      }
      return undefined;
    })
    .catch(() => {})
    .finally(() => {
      inFlightFullAudioFetches.delete(cacheKey);
    });
  inFlightFullAudioFetches.set(cacheKey, task);
  return task;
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
          if (response?.ok) {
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
              if (response?.ok) {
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
          return fetch(request)
            .then((response) => {
              if (response?.ok) {
                const copy = response.clone();
                const cacheWrite = cache.put(request, copy).catch(() => {});
                if (typeof event.waitUntil === 'function') {
                  event.waitUntil(cacheWrite);
                }
              }
              return response;
            })
            .catch(
              () =>
                new Response('Offline', {
                  status: 503,
                  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                })
            );
        })
      )
    );
    return;
  }

  // Cache-first for versioned per-story static JSON manifests (checking saved trails first)
  if (isStoryManifestAsset(url.pathname)) {
    const manifestCacheKey = `${url.pathname}${url.search}`;
    event.respondWith(
      caches.open(SAVED_TRAIL_CACHE).then((savedCache) =>
        savedCache.match(manifestCacheKey).then((savedHit) => {
          if (savedHit) return savedHit;
          return caches.open(APP_CACHE).then((cache) =>
            cache.match(manifestCacheKey).then((cached) => {
              if (cached) return cached;
              return fetch(request)
                .then((response) => {
                  if (response?.ok && response.status === 200) {
                    const copy = response.clone();
                    const cacheWrite = cache.put(manifestCacheKey, copy).catch(() => {});
                    if (typeof event.waitUntil === 'function') {
                      event.waitUntil(cacheWrite);
                    }
                  }
                  return response;
                })
                .catch(
                  () =>
                    new Response('Offline', {
                      status: 503,
                      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                    })
                );
            })
          );
        })
      )
    );
    return;
  }

  // Cache-first with Range slicing and FIFO entry/byte cap for pre-generated audio tour tracks
  if (isAudioTourAsset(url.pathname)) {
    const rangeHeader = request.headers.get('range');
    const saveDataEnabled = request.headers.get('save-data')?.toLowerCase() === 'on';
    const audioCacheKey = `${url.pathname}${url.search}`;
    event.respondWith(
      caches.open(SAVED_TRAIL_CACHE).then((savedCache) =>
        savedCache.match(audioCacheKey).then((savedHit) => {
          if (savedHit) {
            return rangeHeader ? buildPartialAudioResponse(savedHit, rangeHeader) : savedHit;
          }
          return caches.open(AUDIO_CACHE).then((cache) =>
            cache.match(audioCacheKey).then((cached) => {
              if (cached) {
                return rangeHeader ? buildPartialAudioResponse(cached, rangeHeader) : cached;
              }
              return fetch(request)
                .then((response) => {
                  if (response?.ok) {
                    if (response.status === 200) {
                      const copy = response.clone();
                      const cacheWrite = cache
                        .put(audioCacheKey, copy)
                        .then(() => trimAudioCache(cache))
                        .catch(() => {});
                      if (typeof event.waitUntil === 'function') {
                        event.waitUntil(cacheWrite);
                      }
                    } else if (
                      rangeHeader &&
                      !saveDataEnabled &&
                      !isProbeOnlyRangeRequest(rangeHeader)
                    ) {
                      const backgroundFill = scheduleBackgroundFullAudioCache(audioCacheKey, cache);
                      if (typeof event.waitUntil === 'function') {
                        event.waitUntil(backgroundFill);
                      }
                    }
                  }
                  return response;
                })
                .catch(() => new Response('', { status: 504 }));
            })
          );
        })
      )
    );
    return;
  }

  // Cache-first with FIFO entry cap for content-hashed optimized images (checking protected saved trails first)
  if (isOptimizedImageAsset(url.pathname)) {
    event.respondWith(
      caches.open(SAVED_TRAIL_CACHE).then((savedCache) =>
        savedCache.match(request).then((savedHit) => {
          if (savedHit) return savedHit;
          return caches.open(IMAGE_CACHE).then((cache) =>
            cache.match(request).then((cached) => {
              if (cached) return cached;
              return fetch(request)
                .then((response) => {
                  if (response?.ok) {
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
                })
                .catch(async () => {
                  const stemFallback = await findCachedImageByStem(url.pathname);
                  if (stemFallback) return stemFallback;
                  return new Response('', { status: 504 });
                });
            })
          );
        })
      )
    );
  }
});
