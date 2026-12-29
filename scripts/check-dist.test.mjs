// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it } from 'vitest';
import viteConfig, { shouldCopyPublicFile } from '../vite.config.ts';
import { verifyDistDirectory } from './check-dist.mjs';
import { computeIndexHtmlCacheHash } from './lib/sw-precache.mjs';

const tempDirs = [];

function createFixtureDist() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dist-test-'));
  tempDirs.push(root);
  const distDir = path.join(root, 'dist');
  const assetsDir = path.join(distDir, 'assets');
  const optimizedDir = path.join(distDir, 'images', 'optimized');
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.mkdirSync(optimizedDir, { recursive: true });

  fs.writeFileSync(
    path.join(distDir, 'index.html'),
    '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
  );
  fs.writeFileSync(path.join(assetsDir, 'index.js'), 'console.log("ok");');
  fs.writeFileSync(path.join(assetsDir, 'index.css'), 'body { margin: 0; }');
  fs.writeFileSync(path.join(distDir, '_headers'), '/*\n  X-Frame-Options: DENY\n');
  fs.writeFileSync(path.join(optimizedDir, 'sample-full.webp'), Buffer.from('RIFF....WEBP'));
  fs.writeFileSync(path.join(optimizedDir, 'sample-full.avif'), Buffer.from('....ftypavif'));

  const variantsPath = path.join(root, 'imageVariants.json');
  fs.writeFileSync(
    variantsPath,
    JSON.stringify({
      'sample.jpg': {
        width: 100,
        height: 100,
        profile: 'photo',
        full: '/images/optimized/sample-full.webp',
        avif: { full: '/images/optimized/sample-full.avif' },
      },
    })
  );

  return { root, distDir, assetsDir, optimizedDir, variantsPath };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('check-dist verifyDistDirectory', () => {
  it('passes on a clean fixture dist directory with exact variant parity', () => {
    const { distDir, variantsPath } = createFixtureDist();
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors).toEqual([]);
    expect(result.optimizedCount).toBe(2);
  });

  it('detects missing derivatives against imageVariants.json', () => {
    const { distDir, optimizedDir, variantsPath } = createFixtureDist();
    fs.unlinkSync(path.join(optimizedDir, 'sample-full.avif'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Missing expected optimized derivative'))).toBe(
      true
    );
  });

  it('detects unexpected extra derivatives in dist/images/optimized/', () => {
    const { distDir, optimizedDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(path.join(optimizedDir, 'orphan.webp'), Buffer.from('RIFF....WEBP'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Unexpected extra optimized derivative'))).toBe(
      true
    );
  });

  it('detects nested raw .png/.jpg files inside dist/images/', () => {
    const { distDir, variantsPath } = createFixtureDist();
    const nestedDir = path.join(distDir, 'images', 'nested');
    fs.mkdirSync(nestedDir, { recursive: true });
    fs.writeFileSync(path.join(nestedDir, 'leaked.jpg'), Buffer.from([0xff, 0xd8, 0xff]));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Leaked raw image in dist/images/'))).toBe(true);
  });

  it('detects missing local script/link bundles referenced by dist/index.html', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.unlinkSync(path.join(assetsDir, 'index.css'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      result.errors.some((e) => e.includes('references missing local asset: /assets/index.css'))
    ).toBe(true);
  });

  it('passes when valid PWA assets (sw.js with stamped cache version, manifest.webmanifest, icons) and preload imagesrcset are present', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const iconsDir = path.join(distDir, 'icons');
    fs.mkdirSync(iconsDir, { recursive: true });
    fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), Buffer.from('PNG192'));
    fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), Buffer.from('PNG512'));
    const indexHtmlContent =
      '<!doctype html><html><head><link rel="preload" as="image" imagesrcset="/images/optimized/sample-full.avif 480w, /images/optimized/sample-full.webp 640w" /><link rel="stylesheet" href="/assets/index.css"></head><body><picture><source srcset="/images/optimized/sample-full.avif 480w" /><img src="/images/optimized/sample-full.webp" srcset="/images/optimized/sample-full.webp 640w" /></picture><script type="module" src="/assets/index.js"></script></body></html>';
    const indexHtmlPath = path.join(distDir, 'index.html');
    fs.writeFileSync(indexHtmlPath, indexHtmlContent);
    const expectedHash = computeIndexHtmlCacheHash(indexHtmlPath);
    const publicSwContent =
      "const APP_CACHE = 'bucknall-archive-app-__BUILD_CACHE_VERSION__';\nconst SHELL_URLS = ['/index.html'];\nconst CORE_CHUNK_URLS = /* __PRECACHE_CORE_CHUNKS__ */ [];\nconst TRAIL_CODE_CHUNK_URLS = /* __PRECACHE_TRAIL_CHUNKS__ */ [];\n";
    const distSwContent = `const APP_CACHE = 'bucknall-archive-app-${expectedHash}';\nconst SHELL_URLS = ['/index.html'];\nconst CORE_CHUNK_URLS = ["/assets/index.js", "/assets/index.css"];\nconst TRAIL_CODE_CHUNK_URLS = ["/assets/index.js"];\n`;
    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(publicSwPath, publicSwContent);
    fs.writeFileSync(path.join(distDir, 'sw.js'), distSwContent);
    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({
        name: 'Test',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      })
    );

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(result.errors).toEqual([]);
  });

  it('detects missing img src/srcset, source srcset, and missing/empty/zero-byte CORE_CHUNK_URLS in dist/sw.js', () => {
    const { root, distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><picture><source srcset="/images/optimized/missing-source.avif 480w" /><img src="/images/optimized/missing-img.webp" srcset="/images/optimized/missing-srcset.webp 640w" /></picture><script type="module" src="/assets/index.js"></script></body></html>'
    );
    const mediaResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      mediaResult.errors.some((e) =>
        e.includes('references missing local asset: /images/optimized/missing-source.avif')
      )
    ).toBe(true);
    expect(
      mediaResult.errors.some((e) =>
        e.includes('references missing local asset: /images/optimized/missing-img.webp')
      )
    ).toBe(true);
    expect(
      mediaResult.errors.some((e) =>
        e.includes('references missing local asset: /images/optimized/missing-srcset.webp')
      )
    ).toBe(true);

    // Empty CORE_CHUNK_URLS fails when declared
    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(
      publicSwPath,
      "const APP_CACHE = 'bucknall-archive-app-__BUILD_CACHE_VERSION__';\nconst SHELL_URLS = ['/index.html'];\nconst CORE_CHUNK_URLS = /* __PRECACHE_CORE_CHUNKS__ */ [];\n"
    );
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      "const APP_CACHE = 'bucknall-archive-app-0123456789ab';\nconst SHELL_URLS = ['/index.html'];\nconst CORE_CHUNK_URLS = [];\n"
    );
    const emptyCoreResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: false,
    });
    expect(
      emptyCoreResult.errors.some((e) => e.includes('CORE_CHUNK_URLS must be a non-empty array'))
    ).toBe(true);

    // Missing/zero-byte CORE_CHUNK_URLS target fails
    fs.writeFileSync(path.join(assetsDir, 'empty.js'), '');
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      'const APP_CACHE = \'bucknall-archive-app-0123456789ab\';\nconst SHELL_URLS = [\'/index.html\'];\nconst CORE_CHUNK_URLS = ["/assets/empty.js", "/assets/missing-chunk.js"];\n'
    );
    const badChunkResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: false,
    });
    expect(
      badChunkResult.errors.some((e) =>
        e.includes('CORE_CHUNK_URLS references empty asset (0 bytes): /assets/empty.js')
      )
    ).toBe(true);
    expect(
      badChunkResult.errors.some((e) =>
        e.includes('CORE_CHUNK_URLS references missing asset: /assets/missing-chunk.js')
      )
    ).toBe(true);
  });

  it('rejects unreplaced __BUILD_CACHE_VERSION__ in dist/sw.js and catches entry-chunk leaks', () => {
    const { root, distDir, assetsDir, variantsPath } = createFixtureDist();
    const publicSwContent =
      "const APP_CACHE = 'bucknall-archive-app-__BUILD_CACHE_VERSION__';\nconst SHELL_URLS = ['/index.html'];\n";
    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(publicSwPath, publicSwContent);
    fs.writeFileSync(path.join(distDir, 'sw.js'), publicSwContent);
    fs.writeFileSync(
      path.join(assetsDir, 'index.js'),
      'const a="1964 Terrace Rear & Railway";const b="962 Leek Road Overview";const c="print-overview";const d="borehole bgs";'
    );

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: false,
    });
    expect(
      result.errors.some((e) => e.includes('unreplaced __BUILD_CACHE_VERSION__ placeholder'))
    ).toBe(true);
    expect(result.errors.some((e) => e.includes('leaked landmarkIndex'))).toBe(true);
    expect(result.errors.some((e) => e.includes('leaked HouseSubNav'))).toBe(true);
    expect(result.errors.some((e) => e.includes('leaked PrintDossierView'))).toBe(true);
    expect(result.errors.some((e) => e.includes('leaked searchPredicates'))).toBe(true);
  });

  it('detects missing or mismatched dist/sw.js and missing SHELL_URLS targets', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const missingResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(missingResult.errors.some((e) => e.includes('Missing PWA service worker'))).toBe(true);
    expect(missingResult.errors.some((e) => e.includes('Missing PWA web app manifest'))).toBe(true);

    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(publicSwPath, "const SHELL_URLS = ['/index.html'];\n");
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      "const SHELL_URLS = ['/index.html', '/icons/missing-icon.png'];\n"
    );
    const mismatchResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: false,
    });
    expect(mismatchResult.errors.some((e) => e.includes('dist/sw.js does not match'))).toBe(true);
    expect(
      mismatchResult.errors.some((e) =>
        e.includes('SHELL_URLS references missing asset: /icons/missing-icon.png')
      )
    ).toBe(true);
  });

  it('detects invalid dist/manifest.webmanifest JSON, missing icons[].src, and broken imagesrcset preload targets', () => {
    const { distDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(path.join(distDir, 'manifest.webmanifest'), '{ bad json');
    const badJsonResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      badJsonResult.errors.some((e) => e.includes('dist/manifest.webmanifest: invalid JSON'))
    ).toBe(true);

    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({
        name: 'Test',
        icons: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
      })
    );
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="preload" as="image" imagesrcset="/images/optimized/missing.480w.avif 480w" /><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
    );
    const brokenTargetsResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      brokenTargetsResult.errors.some((e) =>
        e.includes('dist/manifest.webmanifest references missing icon: /icons/icon-512.png')
      )
    ).toBe(true);
    expect(
      brokenTargetsResult.errors.some((e) =>
        e.includes('references missing local asset: /images/optimized/missing.480w.avif')
      )
    ).toBe(true);
  });

  it('enforces maxDistFileCount and primary Inter/Newsreader font preload tags when requirePrerender is enabled', () => {
    const { distDir } = createFixtureDist();
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><div id="root"><picture><img src="/images/optimized/sample-full.webp" /></picture></div><script type="module" src="/assets/index.js"></script></body></html>'
    );
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      requirePrerender: true,
      requireFontPreloads: true,
      requirePwaAssets: false,
      maxDistFileCount: 3,
    });
    expect(result.totalDistFiles).toBeGreaterThan(3);
    expect(result.errors.some((e) => e.includes('exceeds the 3 file budget'))).toBe(true);
    expect(result.errors.some((e) => e.includes('inter-latin-wght-normal'))).toBe(true);
    expect(result.errors.some((e) => e.includes('newsreader-latin-wght-normal'))).toBe(true);
  });
});

function createMockSwHarness(fetchImpl) {
  const store = new Map();
  const normalizeKey = (req) => {
    if (typeof req === 'string') {
      return req.startsWith('http') ? new URL(req).pathname : req;
    }
    return new URL(req.url).pathname;
  };
  const getCacheBucket = (name) => {
    if (!store.has(name)) {
      store.set(name, new Map());
    }
    const bucket = store.get(name);
    return {
      async addAll(urls) {
        for (const u of urls) {
          const res = await fetchImpl({ url: `https://example.test${u}`, method: 'GET' });
          bucket.set(normalizeKey(u), res);
        }
      },
      async put(req, res) {
        bucket.set(normalizeKey(req), res);
      },
      async match(req) {
        return bucket.get(normalizeKey(req));
      },
      async keys() {
        return [...bucket.keys()];
      },
      async delete(key) {
        return bucket.delete(normalizeKey(key));
      },
    };
  };

  const cachesMock = {
    async open(name) {
      return getCacheBucket(name);
    },
    async keys() {
      return [...store.keys()];
    },
    async delete(name) {
      return store.delete(name);
    },
    async match(req) {
      for (const bucket of store.values()) {
        const hit = bucket.get(normalizeKey(req));
        if (hit) return hit;
      }
      return undefined;
    },
  };

  const listeners = new Map();
  const selfMock = {
    location: { origin: 'https://example.test' },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };

  const swPath = path.resolve(import.meta.dirname, '..', 'public', 'sw.js');
  const swCode = fs
    .readFileSync(swPath, 'utf8')
    .replaceAll('__BUILD_CACHE_VERSION__', 'abc123def456');

  vm.runInNewContext(swCode, {
    self: selfMock,
    caches: cachesMock,
    fetch: fetchImpl,
    URL,
    Response,
    Promise,
    Set,
  });

  async function dispatchLifecycle(type) {
    const waits = [];
    const fn = listeners.get(type);
    fn({ waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
  }

  async function dispatchFetch(request) {
    let responded = null;
    const waits = [];
    const fn = listeners.get('fetch');
    fn({
      request,
      respondWith: (p) => {
        responded = p;
      },
      waitUntil: (p) => waits.push(p),
    });
    const res = responded ? await responded : undefined;
    await Promise.all(waits);
    return res;
  }

  return { store, dispatchLifecycle, dispatchFetch };
}

describe('public/sw.js runtime caching and eviction behavior', () => {
  it('precaches only /index.html, refreshes it on online navigation, serves fresh /index.html offline, and purges legacy bucknall-archive-v1', async () => {
    let online = true;
    let htmlVersion = 'v1-shell';
    const harness = createMockSwHarness(async (req) => {
      if (!online) throw new Error('offline');
      const url = typeof req === 'string' ? req : req.url;
      if (url.endsWith('/index.html') || url.endsWith('/')) {
        return new Response(`<html>${htmlVersion}</html>`, { status: 200 });
      }
      return new Response('ok', { status: 200 });
    });

    // Seed stale legacy cache to verify activate purges it
    harness.store.set('bucknall-archive-v1', new Map([['/', new Response('stale')]]));

    await harness.dispatchLifecycle('install');
    const appBucket = harness.store.get('bucknall-archive-app-abc123def456');
    expect([...appBucket.keys()]).toEqual(['/index.html']);

    await harness.dispatchLifecycle('activate');
    expect(harness.store.has('bucknall-archive-v1')).toBe(false);

    // Online navigation to "/" updates /index.html
    htmlVersion = 'v2-fresh';
    const onlineRes = await harness.dispatchFetch({
      url: 'https://example.test/',
      method: 'GET',
      mode: 'navigate',
    });
    expect(await onlineRes.text()).toBe('<html>v2-fresh</html>');

    // Offline navigation to "/" returns fresh /index.html
    online = false;
    const offlineRes = await harness.dispatchFetch({
      url: 'https://example.test/',
      method: 'GET',
      mode: 'navigate',
    });
    expect(await offlineRes.text()).toBe('<html>v2-fresh</html>');
  });

  it('serves /manifest.webmanifest and /icons/ stale-while-revalidate and caps /images/optimized/ at 150 FIFO entries', async () => {
    let manifestBody = '{"version":1}';
    const harness = createMockSwHarness(async (req) => {
      const url = typeof req === 'string' ? req : req.url;
      if (url.endsWith('/manifest.webmanifest')) {
        return new Response(manifestBody, { status: 200 });
      }
      return new Response(`img:${url}`, { status: 200 });
    });

    // First manifest fetch populates cache
    const m1 = await harness.dispatchFetch({
      url: 'https://example.test/manifest.webmanifest',
      method: 'GET',
      mode: 'cors',
    });
    expect(await m1.text()).toBe('{"version":1}');

    // Second fetch returns stale v1 immediately while revalidating v2 into cache
    manifestBody = '{"version":2}';
    const m2 = await harness.dispatchFetch({
      url: 'https://example.test/manifest.webmanifest',
      method: 'GET',
      mode: 'cors',
    });
    expect(await m2.text()).toBe('{"version":1}');

    // Third fetch receives updated v2
    const m3 = await harness.dispatchFetch({
      url: 'https://example.test/manifest.webmanifest',
      method: 'GET',
      mode: 'cors',
    });
    expect(await m3.text()).toBe('{"version":2}');

    // Insert 155 optimized images and verify FIFO eviction caps IMAGE_CACHE at 150
    for (let i = 1; i <= 155; i += 1) {
      await harness.dispatchFetch({
        url: `https://example.test/images/optimized/plate-${i}.480w.aaaa1111.avif`,
        method: 'GET',
        mode: 'no-cors',
      });
    }
    const imageBucket = harness.store.get('bucknall-archive-images-v1');
    expect(imageBucket.size).toBe(150);
    expect(imageBucket.has('/images/optimized/plate-1.480w.aaaa1111.avif')).toBe(false);
    expect(imageBucket.has('/images/optimized/plate-5.480w.aaaa1111.avif')).toBe(false);
    expect(imageBucket.has('/images/optimized/plate-6.480w.aaaa1111.avif')).toBe(true);
    expect(imageBucket.has('/images/optimized/plate-155.480w.aaaa1111.avif')).toBe(true);
  });

  it('requires /index.html during install, tolerates a single failing core chunk, and returns synthetic offline responses on cache misses', async () => {
    const swPath = path.resolve(import.meta.dirname, '..', 'public', 'sw.js');
    const buildHarness = (coreChunks, fetchImpl) => {
      const store = new Map();
      const listeners = new Map();
      let skipWaitingCalled = false;
      const getBucket = (name) => {
        if (!store.has(name)) store.set(name, new Map());
        return store.get(name);
      };
      const cachesMock = {
        async open(name) {
          const bucket = getBucket(name);
          return {
            async match(req) {
              const key = typeof req === 'string' ? req : new URL(req.url).pathname;
              return bucket.get(key);
            },
            async put(req, res) {
              const key = typeof req === 'string' ? req : new URL(req.url).pathname;
              bucket.set(key, res);
            },
            async keys() {
              return [...bucket.keys()].map((k) => new URL(k, 'https://example.test').href);
            },
            async delete(req) {
              const key = typeof req === 'string' ? req : new URL(req.url).pathname;
              return bucket.delete(key);
            },
          };
        },
        async keys() {
          return [...store.keys()];
        },
        async delete(name) {
          return store.delete(name);
        },
      };
      const swCode = fs
        .readFileSync(swPath, 'utf8')
        .replaceAll('__BUILD_CACHE_VERSION__', 'abc123def456')
        .replaceAll('/* __PRECACHE_CORE_CHUNKS__ */ []', JSON.stringify(coreChunks));

      vm.runInNewContext(swCode, {
        self: {
          location: { origin: 'https://example.test' },
          addEventListener: (type, fn) => listeners.set(type, fn),
          skipWaiting: async () => {
            skipWaitingCalled = true;
          },
          clients: { claim: async () => {} },
        },
        caches: cachesMock,
        fetch: fetchImpl,
        URL,
        Response,
        Promise,
        Set,
      });

      return {
        store,
        wasSkipWaitingCalled: () => skipWaitingCalled,
        async dispatchInstall() {
          const waits = [];
          listeners.get('install')({ waitUntil: (p) => waits.push(p) });
          await Promise.all(waits);
        },
        async dispatchFetch(request) {
          let responded = null;
          const waits = [];
          listeners.get('fetch')({
            request,
            respondWith: (p) => {
              responded = p;
            },
            waitUntil: (p) => waits.push(p),
          });
          const res = responded ? await responded : undefined;
          await Promise.all(waits);
          return res;
        },
      };
    };

    // 1. Failing /index.html prevents self.skipWaiting()
    const failShell = buildHarness(['/assets/index-111.js'], async () => {
      throw new Error('offline');
    });
    await expect(failShell.dispatchInstall()).rejects.toThrow();
    expect(failShell.wasSkipWaitingCalled()).toBe(false);

    // 2. Single failing core chunk does not block skipWaiting or discard other cached chunks
    const partialInstall = buildHarness(
      ['/assets/index-111.css', '/assets/broken-222.js', '/assets/index-333.js'],
      async (req) => {
        const url = typeof req === 'string' ? req : req.url;
        if (url.includes('broken-222.js')) {
          return new Response('err', { status: 500 });
        }
        return new Response(`ok:${url}`, { status: 200 });
      }
    );
    await partialInstall.dispatchInstall();
    expect(partialInstall.wasSkipWaitingCalled()).toBe(true);
    const appBucket = partialInstall.store.get('bucknall-archive-app-abc123def456');
    expect(appBucket.has('/index.html')).toBe(true);
    expect(appBucket.has('/assets/index-111.css')).toBe(true);
    expect(appBucket.has('/assets/index-333.js')).toBe(true);
    expect(appBucket.has('/assets/broken-222.js')).toBe(false);

    // 3. Offline fetch misses for /assets/* and /images/optimized/* return synthetic HTTP responses without rejecting
    const offlineFetch = buildHarness([], async () => {
      throw new TypeError('NetworkError');
    });
    const assetMiss = await offlineFetch.dispatchFetch({
      url: 'https://example.test/assets/missing-chunk.js',
      method: 'GET',
      mode: 'cors',
    });
    expect(assetMiss.status).toBe(503);

    const imageMiss = await offlineFetch.dispatchFetch({
      url: 'https://example.test/images/optimized/missing.480w.12345678.avif',
      method: 'GET',
      mode: 'no-cors',
    });
    expect(imageMiss.status).toBe(504);
  });
});

describe('vite.config.ts filtered public copy', () => {
  it('disables build.copyPublicDir so Vite does not copy raw public/images/ into dist/', () => {
    expect(viteConfig.build?.copyPublicDir).toBe(false);
  });

  it('skips raw .png/.jpg/.jpeg under public/images/ (including nested and uppercase) while preserving optimized assets, PWA icons, and root public files', () => {
    const publicDir = path.resolve('/tmp/fake-repo/public');

    // Skipped raw images under public/images/
    expect(shouldCopyPublicFile(path.join(publicDir, 'images', 'plate.png'), publicDir)).toBe(
      false
    );
    expect(shouldCopyPublicFile(path.join(publicDir, 'images', 'photo.jpg'), publicDir)).toBe(
      false
    );
    expect(shouldCopyPublicFile(path.join(publicDir, 'images', 'scan.jpeg'), publicDir)).toBe(
      false
    );
    expect(
      shouldCopyPublicFile(path.join(publicDir, 'images', 'nested', 'RAW.PNG'), publicDir)
    ).toBe(false);
    expect(
      shouldCopyPublicFile(path.join(publicDir, 'images', 'nested', 'UPPER.JPEG'), publicDir)
    ).toBe(false);

    // Preserved directories, optimized WebP/AVIF derivatives, PWA icons, and root files
    expect(shouldCopyPublicFile(publicDir, publicDir)).toBe(true);
    expect(shouldCopyPublicFile(path.join(publicDir, 'images'), publicDir)).toBe(true);
    expect(shouldCopyPublicFile(path.join(publicDir, 'images', 'optimized'), publicDir)).toBe(true);
    expect(
      shouldCopyPublicFile(
        path.join(publicDir, 'images', 'optimized', 'plate.480w.abc12345.webp'),
        publicDir
      )
    ).toBe(true);
    expect(
      shouldCopyPublicFile(
        path.join(publicDir, 'images', 'optimized', 'plate.480w.abc12345.avif'),
        publicDir
      )
    ).toBe(true);
    expect(shouldCopyPublicFile(path.join(publicDir, 'icons', 'icon-192.png'), publicDir)).toBe(
      true
    );
    expect(shouldCopyPublicFile(path.join(publicDir, 'icons', 'icon-512.png'), publicDir)).toBe(
      true
    );
    expect(shouldCopyPublicFile(path.join(publicDir, '_headers'), publicDir)).toBe(true);
    expect(shouldCopyPublicFile(path.join(publicDir, 'sw.js'), publicDir)).toBe(true);
    expect(shouldCopyPublicFile(path.join(publicDir, 'manifest.webmanifest'), publicDir)).toBe(
      true
    );
  });

  it('verifies dist/audio/ parity against audioManifestPath (missing, 0-byte, and orphan MP3s)', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const audioDir = path.join(distDir, 'audio');
    fs.mkdirSync(path.join(audioDir, 'male'), { recursive: true });
    fs.mkdirSync(path.join(audioDir, 'female'), { recursive: true });

    const audioManifestPath = path.join(root, 'audioManifest.json');
    fs.writeFileSync(
      audioManifestPath,
      JSON.stringify({
        tracks: {
          'story:one': {
            male: { src: '/audio/male/one.mp3', durationSec: 10 },
            female: { src: '/audio/female/one.mp3', durationSec: 10 },
          },
        },
      })
    );

    // Valid audio files
    fs.writeFileSync(path.join(audioDir, 'male', 'one.mp3'), Buffer.from('ID3-male'));
    fs.writeFileSync(path.join(audioDir, 'female', 'one.mp3'), Buffer.from('ID3-female'));
    const ok = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      audioManifestPath,
    });
    expect(ok.errors).toEqual([]);

    // 0-byte file, missing file, and orphan MP3
    fs.writeFileSync(path.join(audioDir, 'male', 'one.mp3'), Buffer.alloc(0));
    fs.unlinkSync(path.join(audioDir, 'female', 'one.mp3'));
    fs.writeFileSync(path.join(audioDir, 'male', 'orphan.mp3'), Buffer.from('ID3-orphan'));
    const bad = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      audioManifestPath,
    });
    expect(bad.errors.some((e) => e.includes('Empty (0-byte) audio MP3'))).toBe(true);
    expect(bad.errors.some((e) => e.includes('Missing expected audio MP3'))).toBe(true);
    expect(bad.errors.some((e) => e.includes('Unexpected extra orphan MP3'))).toBe(true);
  });

  it('fails when requireStaticChunkGuards is enabled and guarded chunk prefixes are missing', () => {
    const { distDir, variantsPath } = createFixtureDist();
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: true,
    });
    expect(result.errors.some((e) => e.includes('SourcesTab-'))).toBe(true);
    expect(result.errors.some((e) => e.includes('SavedCollectionDrawer-'))).toBe(true);
    expect(result.errors.some((e) => e.includes('HistoricMapTab-'))).toBe(true);
    expect(result.errors.some((e) => e.includes('TimelineTab-'))).toBe(true);
  });

  it('traverses minified import and export-from static chunk closures to catch forbidden markers and gzip budget breaches', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    // Minified import without space before `from` + minified `export{...}from` chain
    fs.writeFileSync(
      path.join(assetsDir, 'SourcesTab-abc123.js'),
      'import{a as b}from"./sharedBridge-111.js";console.log(b);'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'sharedBridge-111.js'),
      'export{c as a}from"./mapData-222.js";'
    );
    fs.writeFileSync(path.join(assetsDir, 'mapData-222.js'), 'export const c="ok";');
    fs.writeFileSync(
      path.join(assetsDir, 'SavedCollectionDrawer-abc123.js'),
      'import"./reexport-333.js";'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'reexport-333.js'),
      'export*from"./leakedSources-444.js";'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'leakedSources-444.js'),
      'export const s="Charges 1607 4040 0001 / 1514 1196 0001 / SF419010";'
    );
    // HistoricMapTab with landmarkIndex- exclusion passing, plus oversized payload exceeding 450 KiB gzipped
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-abc123.js'),
      'import{x}from"./landmarkIndex-555.js";import{y}from"./hugeMap-666.js";console.log(x,y);'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'landmarkIndex-555.js'),
      'export const x="property_940_leek_road_floorplan.jpg";'
    );
    // Incompressible pseudo-random payload > 450 KiB gzipped
    const bigBuf = Buffer.alloc(600 * 1024);
    let seed = 123456789;
    for (let i = 0; i < bigBuf.length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      bigBuf[i] = 33 + (seed % 90);
    }
    fs.writeFileSync(
      path.join(assetsDir, 'hugeMap-666.js'),
      `export const y=${JSON.stringify(bigBuf.toString('ascii'))};`
    );
    fs.writeFileSync(path.join(assetsDir, 'TimelineTab-abc123.js'), 'export const t=1;');

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: true,
    });

    expect(
      result.errors.some((e) => e.includes('SourcesTab') && e.includes('mapData-222.js'))
    ).toBe(true);
    expect(
      result.errors.some(
        (e) => e.includes('SavedCollectionDrawer') && e.includes('leakedSources-444.js')
      )
    ).toBe(true);
    expect(
      result.errors.some(
        (e) => e.includes('HistoricMapTab') && e.includes('exceeds the 450 KiB budget')
      )
    ).toBe(true);
    // landmarkIndex- is excluded from secondary-only landmark plates check
    expect(result.errors.some((e) => e.includes('secondary-only landmark plates'))).toBe(false);
  });

  it('rejects missing or empty TRAIL_CODE_CHUNK_URLS when requirePwaAssets is true', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const iconsDir = path.join(distDir, 'icons');
    fs.mkdirSync(iconsDir, { recursive: true });
    fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), Buffer.from('PNG192'));
    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({ name: 'Test', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] })
    );
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
    );

    // Missing TRAIL_CODE_CHUNK_URLS
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      'const APP_CACHE = \'bucknall-archive-app-0123456789ab\';\nconst SHELL_URLS = [\'/index.html\'];\nconst CORE_CHUNK_URLS = ["/assets/index.js", "/assets/index.css"];\n'
    );
    const missingResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(
      missingResult.errors.some((e) => e.includes('missing non-empty TRAIL_CODE_CHUNK_URLS'))
    ).toBe(true);

    // Empty TRAIL_CODE_CHUNK_URLS
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      'const APP_CACHE = \'bucknall-archive-app-0123456789ab\';\nconst SHELL_URLS = [\'/index.html\'];\nconst CORE_CHUNK_URLS = ["/assets/index.js", "/assets/index.css"];\nconst TRAIL_CODE_CHUNK_URLS = [];\n'
    );
    const emptyResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(
      emptyResult.errors.some((e) => e.includes('TRAIL_CODE_CHUNK_URLS must be a non-empty array'))
    ).toBe(true);
    expect(root).toBeTruthy();
  });

  it('rejects empty audioManifest.tracks and missing dist/audio/ directory', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const audioManifestPath = path.join(root, 'audioManifest.json');
    fs.writeFileSync(audioManifestPath, JSON.stringify({ version: 3, tracks: {} }));

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      audioManifestPath,
    });
    expect(result.errors.some((e) => e.includes('"tracks" object must not be empty'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Missing production audio directory'))).toBe(true);
  });

  it('rejects APP_CACHE hash mismatch against dist/index.html and malformed or mismatched dist/data/stories JSON', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const iconsDir = path.join(distDir, 'icons');
    fs.mkdirSync(iconsDir, { recursive: true });
    fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), Buffer.from('PNG192'));
    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({ name: 'Test', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] })
    );
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      'const APP_CACHE = \'bucknall-archive-app-deadbeefcafe\';\nconst SHELL_URLS = [\'/index.html\'];\nconst CORE_CHUNK_URLS = ["/assets/index.js", "/assets/index.css"];\nconst TRAIL_CODE_CHUNK_URLS = ["/assets/index.js"];\n'
    );

    const publicStoriesDir = path.join(root, 'public', 'data', 'stories');
    const distStoriesDir = path.join(distDir, 'data', 'stories');
    fs.mkdirSync(publicStoriesDir, { recursive: true });
    fs.mkdirSync(distStoriesDir, { recursive: true });
    fs.writeFileSync(path.join(publicStoriesDir, 'story-a.json'), '{"id":"story-a"}');
    fs.writeFileSync(path.join(publicStoriesDir, 'story-b.json'), '{"id":"story-b"}');
    fs.writeFileSync(path.join(distStoriesDir, 'story-a.json'), '{ malformed json');

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
      publicStoriesDir,
    });
    expect(
      result.errors.some((e) => e.includes('does not match SHA-256 of shipped dist/index.html'))
    ).toBe(true);
    expect(result.errors.some((e) => e.includes('Malformed JSON in dist/data/stories/'))).toBe(
      true
    );
    expect(result.errors.some((e) => e.includes('Story manifest count mismatch'))).toBe(true);
  });

  it('rejects #/private/962 and &view=private-962 leaks in dist/index.html', () => {
    for (const leakedHref of ['#/private/962', '/?tab=map&view=private-962']) {
      const { distDir, variantsPath } = createFixtureDist();
      fs.writeFileSync(
        path.join(distDir, 'index.html'),
        `<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><div id="root"><picture><img src="/images/optimized/sample-full.webp"></picture><a href="${leakedHref}">Hidden</a></div><script type="module" src="/assets/index.js"></script></body></html>`
      );
      const result = verifyDistDirectory({
        distDir,
        publicHeadersPath: null,
        imageVariantsPath: variantsPath,
        requirePrerender: true,
      });
      expect(result.errors.some((e) => e.includes('leaked unlisted private route'))).toBe(true);
    }
  });

  it('rejects Trent Terrace and 962 Leek Road house prose leaks in dist/index.html via validatePublicArtifactIsolation', () => {
    for (const leakedCopy of ['Historic Trent Terrace facade', 'Welcome to 962 Leek Road']) {
      const { distDir, variantsPath } = createFixtureDist();
      fs.writeFileSync(
        path.join(distDir, 'index.html'),
        `<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><div id="root"><picture><img src="/images/optimized/sample-full.webp"></picture><p>${leakedCopy}</p></div><script type="module" src="/assets/index.js"></script></body></html>`
      );
      const result = verifyDistDirectory({
        distDir,
        publicHeadersPath: null,
        imageVariantsPath: variantsPath,
        requirePrerender: true,
      });
      expect(
        result.errors.some((e) => e.includes('Public isolation guard (dist/index.html)'))
      ).toBe(true);
    }
  });

  it('flags HistoricMapTab static imports of localStories- and storyNarrativePolish- chunks', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-abc123.js'),
      'import{a}from"./localStories-111.js";import{b}from"./storyNarrativePolish-222.js";console.log(a,b);'
    );
    fs.writeFileSync(path.join(assetsDir, 'localStories-111.js'), 'export const a=1;');
    fs.writeFileSync(path.join(assetsDir, 'storyNarrativePolish-222.js'), 'export const b=2;');

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: false,
    });

    expect(
      result.errors.some((e) => e.includes('HistoricMapTab') && e.includes('localStories-111.js'))
    ).toBe(true);
    expect(
      result.errors.some(
        (e) => e.includes('HistoricMapTab') && e.includes('storyNarrativePolish-222.js')
      )
    ).toBe(true);
  });

  it('emits non-fatal warnings under 10% headroom and reports Cloudflare Pages runway and directory/chunk breakdowns', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-abc123.js'),
      'export const mapReady = true;'
    );

    const baseline = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: false,
    });
    expect(baseline.errors).toEqual([]);
    expect(baseline.warnings).toEqual([]);
    expect(baseline.cloudflarePagesRemainingFiles).toBe(20_000 - baseline.totalDistFiles);
    expect(baseline.topDistDirectories.length).toBeGreaterThan(0);
    expect(baseline.closureBudgets.some((c) => c.label === 'HistoricMapTab')).toBe(true);

    const tightFilesBudget = baseline.totalDistFiles;
    const tightJsBudget = Math.floor(baseline.initialJsGzipBytes / 0.95);
    const warned = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: false,
      maxDistFileCount: tightFilesBudget,
      maxInitialJsGzipBytes: tightJsBudget,
    });
    expect(warned.errors).toEqual([]);
    expect(warned.warnings.some((w) => w.includes('Low dist/ file count headroom'))).toBe(true);
    expect(warned.warnings.some((w) => w.includes('Low initial JS gzip headroom'))).toBe(true);
  });

  it('rejects eager lucide-icons- chunks in initialJsAssets and static print-chunk imports in HistoricMapTab-', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"><link rel="modulepreload" href="/assets/lucide-icons-abc123.js"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'lucide-icons-abc123.js'),
      'export const Icon = () => null;'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'HistoricMapTab-abc123.js'),
      'import{a}from"./HistoricMapPrintSummary-111.js";import{b}from"./PrintableCorridorMap-222.js";console.log(a,b);'
    );
    fs.writeFileSync(path.join(assetsDir, 'HistoricMapPrintSummary-111.js'), 'export const a=1;');
    fs.writeFileSync(path.join(assetsDir, 'PrintableCorridorMap-222.js'), 'export const b=2;');

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requireStaticChunkGuards: false,
    });

    expect(
      result.errors.some(
        (e) => e.includes('lucide-icons-abc123.js') && e.includes('ENTRY_LUCIDE_ICON_NAMES')
      )
    ).toBe(true);
    expect(
      result.errors.some(
        (e) => e.includes('HistoricMapTab') && e.includes('HistoricMapPrintSummary-111.js')
      )
    ).toBe(true);
    expect(
      result.errors.some(
        (e) => e.includes('HistoricMapTab') && e.includes('PrintableCorridorMap-222.js')
      )
    ).toBe(true);
  });
});
