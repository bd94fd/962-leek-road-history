// @vitest-environment node
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { afterEach, describe, expect, it, vi } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
}

async function startMockServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse) => void
): Promise<{
  url: string;
  publicUrl: string;
  fetchImpl: typeof fetch;
  close: () => Promise<void>;
}> {
  const server = http.createServer((req, res) => {
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-headers', '*');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    handler(req, res);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind local mock HTTP server');
  }
  const localUrl = `http://127.0.0.1:${address.port}`;
  const publicUrl = `https://mock-archive-${address.port}.example.org`;
  const fetchImpl: typeof fetch = (input, init) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (rawUrl.startsWith(publicUrl)) {
      return fetch(`${localUrl}${rawUrl.slice(publicUrl.length)}`, init);
    }
    return fetch(input, init);
  };
  return {
    url: localUrl,
    publicUrl,
    fetchImpl,
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      ),
  };
}

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('scripts/lib/concurrency.mjs — mapWithConcurrency', () => {
  it('enforces bounded concurrency and returns results in exact deterministic input order', async () => {
    const { mapWithConcurrency } = await importScript('scripts/lib/concurrency.mjs');
    const items = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let active = 0;
    let peakActive = 0;

    const results = await mapWithConcurrency(items, 3, async (item: number) => {
      active += 1;
      peakActive = Math.max(peakActive, active);
      // Reverse delay so later items finish sooner than earlier items
      await new Promise((r) => setTimeout(r, (items.length - item) * 5));
      active -= 1;
      return `item-${item}`;
    });

    expect(peakActive).toBeGreaterThan(1);
    expect(peakActive).toBeLessThanOrEqual(3);
    expect(results).toEqual(items.map((n) => `item-${n}`));
  });

  it('handles empty inputs, rejects invalid concurrency limits, and propagates errors', async () => {
    const { mapWithConcurrency } = await importScript('scripts/lib/concurrency.mjs');

    expect(await mapWithConcurrency([], 4, (x: unknown) => x)).toEqual([]);
    await expect(mapWithConcurrency([1], 0, (x: unknown) => x)).rejects.toThrow(RangeError);
    await expect(mapWithConcurrency([1], -2, (x: unknown) => x)).rejects.toThrow(RangeError);
    await expect(mapWithConcurrency([1], 1.5, (x: unknown) => x)).rejects.toThrow(RangeError);
    await expect(
      mapWithConcurrency([1, 2, 3], 2, async (x: number) => {
        if (x === 2) throw new Error('boom');
        return x;
      })
    ).rejects.toThrow('boom');
  });
});

describe('scripts/sync-commons-assets.mjs — MediaWiki batching, normalization, and fail-closed sync', () => {
  it('chunks 52 titles into 2 MediaWiki requests and reconciles normalized + redirected titles', async () => {
    const { queryCommonsImageInfoBatch } = await importScript('scripts/sync-commons-assets.mjs');
    const requests: string[][] = [];

    const mock = await startMockServer((req, res) => {
      const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
      const titlesParam = parsed.searchParams.get('titles') ?? '';
      const titles = titlesParam.split('|').filter(Boolean);
      requests.push(titles);

      const normalized: Array<{ from: string; to: string }> = [];
      const redirects: Array<{ from: string; to: string }> = [];
      const pages: Array<Record<string, unknown>> = [];

      for (const t of titles) {
        const normTitle = t.replace(/_/g, ' ');
        if (normTitle !== t) {
          normalized.push({ from: t, to: normTitle });
        }
        let finalTitle = normTitle;
        if (normTitle === 'File:Redirect Source.jpg') {
          finalTitle = 'File:Redirect Target.jpg';
          redirects.push({ from: normTitle, to: finalTitle });
        }
        pages.push({
          title: finalTitle,
          imageinfo: [
            {
              url: `https://example.test/${encodeURIComponent(finalTitle)}`,
              extmetadata: { LicenseShortName: { value: 'Public domain' } },
            },
          ],
        });
      }

      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ query: { normalized, redirects, pages } }));
    });

    const mockFetch: typeof fetch = (input, init) => {
      const target = new URL(typeof input === 'string' ? input : input.toString());
      return fetch(`${mock.url}${target.pathname}${target.search}`, init);
    };

    try {
      const titles = [
        'File:Underscore_Example.jpg',
        'File:Redirect_Source.jpg',
        ...Array.from({ length: 50 }, (_, i) => `File:Asset ${i + 1}.jpg`),
      ];
      const map = await queryCommonsImageInfoBatch(titles, { fetchImpl: mockFetch });

      expect(requests).toHaveLength(2);
      expect(requests[0]).toHaveLength(50);
      expect(requests[1]).toHaveLength(2);
      expect(map.size).toBe(52);
      expect(map.get('File:Underscore_Example.jpg')?.url).toContain('Underscore%20Example');
      expect(map.get('File:Redirect_Source.jpg')?.url).toContain('Redirect%20Target');
    } finally {
      await mock.close();
    }
  });

  it('fails closed on missing Commons page and rejects unapproved licenses before any image download', async () => {
    const { queryCommonsImageInfoBatch, syncCommonsAssets } = await importScript(
      'scripts/sync-commons-assets.mjs'
    );

    let downloadRequests = 0;
    const sampleJpeg = await sharp({
      create: { width: 32, height: 24, channels: 3, background: { r: 120, g: 80, b: 60 } },
    })
      .jpeg()
      .toBuffer();

    let apiCalls = 0;
    const mock = await startMockServer((req, res) => {
      const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
      if (parsed.pathname.startsWith('/img/')) {
        downloadRequests += 1;
        res.writeHead(200, { 'content-type': 'image/jpeg' });
        res.end(sampleJpeg);
        return;
      }

      apiCalls += 1;
      const titles = (parsed.searchParams.get('titles') ?? '').split('|').filter(Boolean);
      const pages = titles.map((t) => {
        if (t.includes('Missing')) {
          return { title: t, missing: true };
        }
        const license = t.includes('Unapproved') ? 'All rights reserved' : 'CC BY-SA 4.0';
        return {
          title: t,
          imageinfo: [
            {
              url: `https://upload.wikimedia.org/img/${encodeURIComponent(t)}`,
              extmetadata: {
                LicenseShortName: { value: license },
                Artist: { value: 'Archive Photographer' },
                DateTimeOriginal: { value: '1964-10-12' },
              },
            },
          ],
        };
      });

      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ query: { pages } }));
    });

    const mockFetch: typeof fetch = (input, init) => {
      const target = new URL(typeof input === 'string' ? input : input.toString());
      return fetch(`${mock.url}${target.pathname}${target.search}`, init);
    };

    try {
      await expect(
        queryCommonsImageInfoBatch(['File:Missing.jpg'], { fetchImpl: mockFetch })
      ).rejects.toThrow(/not found/i);

      const dir = makeTempDir('commons-sync-test-');
      const catalogPath = path.join(dir, 'commonsSources.json');
      const manifestPath = path.join(dir, 'imageManifest.json');
      const publicImagesDir = path.join(dir, 'images');

      // 1. Unapproved license fails closed with ZERO image downloads
      fs.writeFileSync(
        catalogPath,
        JSON.stringify([
          {
            file: 'good.jpg',
            commonsTitle: 'File:Good.jpg',
            caption: 'Good caption',
            alt: 'Good alt text',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'REF-1',
            dateFallback: '1964',
            licenseFallback: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Good.jpg',
          },
          {
            file: 'bad.jpg',
            commonsTitle: 'File:Unapproved.jpg',
            caption: 'Bad caption',
            alt: 'Bad alt text',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'REF-2',
            dateFallback: '1964',
            licenseFallback: 'All rights reserved',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Unapproved.jpg',
          },
        ])
      );
      fs.writeFileSync(manifestPath, '[]');

      await expect(
        syncCommonsAssets({
          catalogPath,
          manifestPath,
          publicImagesDir,
          fetchImpl: mockFetch,
          syncDossier: false,
          silent: true,
        })
      ).rejects.toThrow(/unapproved licence/i);
      expect(downloadRequests).toBe(0);

      // 2. Approved catalog issues 1 batched API call + N image downloads and preserves catalog order
      apiCalls = 0;
      fs.writeFileSync(
        catalogPath,
        JSON.stringify([
          {
            file: 'first.jpg',
            commonsTitle: 'File:First.jpg',
            caption: 'First',
            alt: 'First alt',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'REF-A',
            dateFallback: '1964',
            licenseFallback: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:First.jpg',
          },
          {
            file: 'second.jpg',
            commonsTitle: 'File:Second.jpg',
            caption: 'Second',
            alt: 'Second alt',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'REF-B',
            dateFallback: '1964',
            licenseFallback: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Second.jpg',
          },
        ])
      );

      const res = await syncCommonsAssets({
        catalogPath,
        manifestPath,
        publicImagesDir,
        fetchImpl: mockFetch,
        syncDossier: false,
        silent: true,
      });

      expect(apiCalls).toBe(1);
      expect(downloadRequests).toBe(2);
      expect(res.syncedCount).toBe(2);
      const savedManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      expect(savedManifest.map((e: { file: string }) => e.file)).toEqual([
        'first.jpg',
        'second.jpg',
      ]);
    } finally {
      await mock.close();
    }
  });
});

describe('scripts/optimize-images.mjs — concurrency, incremental cache, --force, and stale pruning', () => {
  it('validates CLI flags and supports incremental caching, --force rebuild, invalidation, and stale pruning', async () => {
    const { parseArgs, optimizeImages } = await importScript('scripts/optimize-images.mjs');

    expect(parseArgs(['--concurrency', '2', '--force'])).toEqual({ concurrency: 2, force: true });
    expect(parseArgs(['--concurrency=3'])).toEqual({ concurrency: 3, force: false });
    expect(() => parseArgs(['--concurrency', '0'])).toThrow(/Invalid --concurrency/);
    expect(() => parseArgs(['--concurrency', 'abc'])).toThrow(/Invalid --concurrency/);
    expect(() => parseArgs(['--unknown'])).toThrow(/Unknown argument/);

    const dir = makeTempDir('optimize-images-test-');
    const publicImagesDir = path.join(dir, 'public', 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(dir, 'imageManifest.json');
    const variantsPath = path.join(dir, 'imageVariants.json');
    const heroVariantPath = path.join(dir, 'heroVariant.json');
    const cachePath = path.join(dir, 'cache', 'optimize-images-cache.json');

    fs.mkdirSync(publicImagesDir, { recursive: true });
    const heroFile = 'facade_966_964_962_leek_road.png';
    const docFile = 'epc_962_leek_road.png';

    await sharp({
      create: { width: 900, height: 600, channels: 3, background: { r: 160, g: 90, b: 70 } },
    })
      .png()
      .toFile(path.join(publicImagesDir, heroFile));

    await sharp({
      create: { width: 600, height: 400, channels: 3, background: { r: 240, g: 235, b: 225 } },
    })
      .png()
      .toFile(path.join(publicImagesDir, docFile));

    fs.writeFileSync(manifestPath, JSON.stringify([{ file: heroFile }, { file: docFile }]));

    const opts = {
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile,
      concurrency: 2,
      silent: true,
    };

    // First run encodes both images
    const run1 = await optimizeImages(opts);
    expect(run1.encodedCount).toBe(2);
    expect(run1.cachedCount).toBe(0);
    expect(fs.existsSync(cachePath)).toBe(true);
    // Cache file must never live inside optimizedDir
    expect(
      fs.readdirSync(optimizedDir).every((f) => f.endsWith('.webp') || f.endsWith('.avif'))
    ).toBe(true);

    // Plant a stale file inside optimizedDir and rerun — cache hits AND stale file is pruned
    fs.writeFileSync(path.join(optimizedDir, 'stale.full.00000000.webp'), 'stale');
    const run2 = await optimizeImages(opts);
    expect(run2.encodedCount).toBe(0);
    expect(run2.cachedCount).toBe(2);
    expect(run2.prunedCount).toBe(1);
    expect(fs.existsSync(path.join(optimizedDir, 'stale.full.00000000.webp'))).toBe(false);

    // Deleting a cached WebP derivative invalidates only that entry
    const docFullFilename = run2.variants[docFile].full.slice('/images/optimized/'.length);
    fs.unlinkSync(path.join(optimizedDir, docFullFilename));
    const run3 = await optimizeImages(opts);
    expect(run3.encodedCount).toBe(1);
    expect(run3.cachedCount).toBe(1);

    // --force re-encodes all entries even when cache is warm
    const run4 = await optimizeImages({ ...opts, force: true });
    expect(run4.encodedCount).toBe(2);
    expect(run4.cachedCount).toBe(0);
  });

  it('validates PORTAL_CHROME_CROPS against real public/images/ dimensions and applies non-destructive explicit crops', async () => {
    const { PORTAL_CHROME_CROPS, resolveExplicitCrop, optimizeImages } = await importScript(
      'scripts/optimize-images.mjs'
    );

    const configuredFiles = Object.keys(PORTAL_CHROME_CROPS);
    expect(configuredFiles).toContain('epc_962_leek_road.png');
    expect(configuredFiles).toContain('facade_966_964_962_leek_road.png');
    expect(configuredFiles).toContain('bfa_1931_epw036109_hanley.png');
    expect(configuredFiles).toContain('potteries_1940_os_abbey_hulton.png');
    expect(configuredFiles).toContain('ia_1925_ceramic_society_38_trent_terrace.png');
    expect(configuredFiles).toContain('tna_ir132_6_bucknall.png');
    expect(configuredFiles).toContain('sabre_1951_os25k_leek_road.png');
    expect(configuredFiles).toContain('coal_mine_entries_2026.png');
    expect(configuredFiles.length).toBeGreaterThanOrEqual(25);

    // OpenStreetMap plates must fully crop out top search/Zoom In tooltip, bottom scale/donation footer, and right toolbar
    for (const osmFile of ['osm_terrace_blocks_zoom.png']) {
      const osmCrop = PORTAL_CHROME_CROPS[osmFile];
      expect(osmCrop, `Expected PORTAL_CHROME_CROPS entry for ${osmFile}`).toBeDefined();
      expect(osmCrop.top).toBeGreaterThanOrEqual(108);
      expect(osmCrop.top + osmCrop.height).toBeLessThanOrEqual(668);
      expect(osmCrop.left + osmCrop.width).toBeLessThanOrEqual(1230);
    }

    // Tightened portal-chrome bounds for the 7 Wave 17 archival plates
    expect(PORTAL_CHROME_CROPS['epc_962_leek_road.png']).toMatchObject({
      left: 120,
      top: 390,
      width: 1024,
      height: 322,
    });
    expect(PORTAL_CHROME_CROPS['bfa_1931_epw036109_hanley.png']).toMatchObject({
      left: 344,
      top: 322,
      width: 579,
      height: 390,
    });
    expect(PORTAL_CHROME_CROPS['michelin_1938_mayor_timmis.png']).toMatchObject({
      left: 10,
      top: 258,
      width: 480,
      height: 454,
    });
    expect(PORTAL_CHROME_CROPS['tithe_1840s_finney_plots.png']).toMatchObject({
      left: 10,
      top: 550,
      width: 1250,
      height: 162,
    });
    expect(PORTAL_CHROME_CROPS['tna_ir132_6_bucknall.png']).toMatchObject({
      left: 445,
      top: 448,
      width: 790,
      height: 260,
    });
    expect(PORTAL_CHROME_CROPS['sabre_1960_one_inch.png']).toMatchObject({
      left: 304,
      top: 145,
      width: 976,
      height: 702,
    });
    expect(PORTAL_CHROME_CROPS['bgs_geology_st1_6at.png']).toMatchObject({
      left: 290,
      top: 323,
      width: 700,
      height: 627,
    });

    // Unknown file and mismatched dimensions return null safely
    expect(resolveExplicitCrop('unknown_file.png', 1280, 712)).toBeNull();
    expect(resolveExplicitCrop('epc_962_leek_road.png', 600, 400)).toBeNull();

    // Every configured crop matches the actual untouched original in public/images/
    for (const file of configuredFiles) {
      const fullPath = path.join(REPO_ROOT, 'public', 'images', file);
      expect(fs.existsSync(fullPath), `Missing original ${file}`).toBe(true);
      const meta = await sharp(fullPath).metadata();
      const region = resolveExplicitCrop(file, meta.width, meta.height);
      expect(
        region,
        `Crop should resolve for ${file} (${meta.width}x${meta.height})`
      ).not.toBeNull();
      expect(region.left).toBeGreaterThanOrEqual(0);
      expect(region.top).toBeGreaterThanOrEqual(0);
      expect(region.left + region.width).toBeLessThanOrEqual(meta.width ?? 0);
      expect(region.top + region.height).toBeLessThanOrEqual(meta.height ?? 0);
    }

    // End-to-end optimizeImages applies the explicit crop without altering the source image
    const dir = makeTempDir('optimize-portal-crop-');
    const publicImagesDir = path.join(dir, 'public', 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(dir, 'imageManifest.json');
    const variantsPath = path.join(dir, 'imageVariants.json');
    const heroVariantPath = path.join(dir, 'heroVariant.json');
    const cachePath = path.join(dir, 'cache', 'optimize-images-cache.json');
    fs.mkdirSync(publicImagesDir, { recursive: true });

    const heroFile = 'facade_966_964_962_leek_road.png';
    const epcFile = 'epc_962_leek_road.png';
    await sharp({
      create: { width: 1280, height: 712, channels: 3, background: { r: 255, g: 255, b: 255 } },
    })
      .png()
      .toFile(path.join(publicImagesDir, heroFile));
    await sharp({
      create: { width: 1280, height: 712, channels: 3, background: { r: 245, g: 245, b: 245 } },
    })
      .png()
      .toFile(path.join(publicImagesDir, epcFile));

    const originalEpcBytes = fs.readFileSync(path.join(publicImagesDir, epcFile));
    fs.writeFileSync(manifestPath, JSON.stringify([{ file: heroFile }, { file: epcFile }]));

    const res = await optimizeImages({
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile,
      concurrency: 2,
      silent: true,
    });

    expect(res.variants[heroFile].width).toBe(PORTAL_CHROME_CROPS[heroFile].width);
    expect(res.variants[heroFile].height).toBe(PORTAL_CHROME_CROPS[heroFile].height);
    expect(res.variants[epcFile].width).toBe(PORTAL_CHROME_CROPS[epcFile].width);
    expect(res.variants[epcFile].height).toBe(PORTAL_CHROME_CROPS[epcFile].height);
    // Source file bytes remain 100% untouched
    expect(fs.readFileSync(path.join(publicImagesDir, epcFile)).equals(originalEpcBytes)).toBe(
      true
    );
  });

  it('emits full-resolution AVIF for non-lossless plates wider than 1600px and omits it for lossless documents', async () => {
    const { optimizeImages } = await importScript('scripts/optimize-images.mjs');
    const dir = makeTempDir('optimize-avif-full-');
    const publicImagesDir = path.join(dir, 'public', 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(dir, 'imageManifest.json');
    const variantsPath = path.join(dir, 'imageVariants.json');
    const heroVariantPath = path.join(dir, 'heroVariant.json');
    const cachePath = path.join(dir, 'cache', 'optimize-images-cache.json');
    fs.mkdirSync(publicImagesDir, { recursive: true });

    const widePhoto = 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg';
    const losslessDoc = 'epc_962_leek_road.png';

    await sharp({
      create: { width: 1800, height: 1200, channels: 3, background: { r: 190, g: 170, b: 140 } },
    })
      .jpeg()
      .toFile(path.join(publicImagesDir, widePhoto));
    await sharp({
      create: { width: 1800, height: 1200, channels: 3, background: { r: 245, g: 245, b: 245 } },
    })
      .png()
      .toFile(path.join(publicImagesDir, losslessDoc));

    fs.writeFileSync(manifestPath, JSON.stringify([{ file: widePhoto }, { file: losslessDoc }]));

    const res = await optimizeImages({
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile: widePhoto,
      concurrency: 2,
      silent: true,
    });

    expect(res.variants[widePhoto].avif?.full).toMatch(/\.full\.[0-9a-f]{8}\.avif$/);
    expect(res.variants[losslessDoc].avif?.full).toBeUndefined();
  });

  it('rejects path traversal filenames in optimizeImages before reading from disk', async () => {
    const { optimizeImages } = await importScript('scripts/optimize-images.mjs');
    const dir = makeTempDir('optimize-traversal-');
    const publicImagesDir = path.join(dir, 'public', 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(dir, 'imageManifest.json');
    const variantsPath = path.join(dir, 'imageVariants.json');
    const heroVariantPath = path.join(dir, 'heroVariant.json');
    const cachePath = path.join(dir, 'cache', 'optimize-images-cache.json');
    fs.mkdirSync(publicImagesDir, { recursive: true });
    fs.writeFileSync(manifestPath, JSON.stringify([{ file: '../package.json' }]));

    await expect(
      optimizeImages({
        publicImagesDir,
        optimizedDir,
        manifestPath,
        variantsPath,
        heroVariantPath,
        cachePath,
        heroFile: '../package.json',
        concurrency: 1,
        silent: true,
      })
    ).rejects.toThrow(/Unsafe asset filename|Invalid asset filename/i);
  });

  it('uses stat fast path on warm cache runs without calling readFile and invalidates on mtime/content/config changes', async () => {
    const { optimizeImages } = await importScript('scripts/optimize-images.mjs');
    const dir = makeTempDir('optimize-stat-fastpath-');
    const publicImagesDir = path.join(dir, 'public', 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(dir, 'imageManifest.json');
    const variantsPath = path.join(dir, 'imageVariants.json');
    const heroVariantPath = path.join(dir, 'heroVariant.json');
    const cachePath = path.join(dir, 'cache', 'optimize-images-cache.json');
    fs.mkdirSync(publicImagesDir, { recursive: true });

    const heroFile = 'facade_966_964_962_leek_road.png';
    const heroPath = path.join(publicImagesDir, heroFile);
    await sharp({
      create: { width: 640, height: 420, channels: 3, background: { r: 140, g: 110, b: 95 } },
    })
      .png()
      .toFile(heroPath);
    fs.writeFileSync(manifestPath, JSON.stringify([{ file: heroFile }]));

    const opts = {
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile,
      concurrency: 1,
      silent: true,
    };

    const run1 = await optimizeImages(opts);
    expect(run1.encodedCount).toBe(1);

    const cacheJson = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    expect(cacheJson.entries[heroFile].sourceSize).toBeGreaterThan(0);
    expect(cacheJson.entries[heroFile].sourceMtimeMs).toBeGreaterThan(0);
    expect(cacheJson.entries[heroFile].sourceWidth).toBe(640);
    expect(cacheJson.entries[heroFile].sourceHeight).toBe(420);

    // Warm run must hit stat fast path and skip fs.promises.readFile for the source image
    const readFileSpy = vi.spyOn(fs.promises, 'readFile');
    try {
      const run2 = await optimizeImages(opts);
      expect(run2.encodedCount).toBe(0);
      expect(run2.cachedCount).toBe(1);
      expect(readFileSpy).not.toHaveBeenCalledWith(heroPath);
    } finally {
      readFileSpy.mockRestore();
    }

    // Touching mtime without editing bytes misses stat fast path, falls back to SHA-256 reuse without re-encoding
    const future = new Date(Date.now() + 60_000);
    fs.utimesSync(heroPath, future, future);
    const run3 = await optimizeImages(opts);
    expect(run3.encodedCount).toBe(0);
    expect(run3.cachedCount).toBe(1);

    // Changing focalPosition invalidates encodingConfig even when stat matches
    fs.writeFileSync(
      manifestPath,
      JSON.stringify([{ file: heroFile, focalPosition: 'center 20%' }])
    );
    const run4 = await optimizeImages(opts);
    expect(run4.encodedCount).toBe(1);
    expect(run4.cachedCount).toBe(0);

    // Replacing file bytes invalidates cache and re-encodes
    await sharp({
      create: { width: 640, height: 420, channels: 3, background: { r: 20, g: 40, b: 80 } },
    })
      .png()
      .toFile(heroPath);
    const run5 = await optimizeImages(opts);
    expect(run5.encodedCount).toBe(1);
    expect(run5.cachedCount).toBe(0);
  });

  it('buckets files by stat.size in check-assets.mjs so unique-size directories hash zero files while still detecting exact duplicates and empty files', async () => {
    const { scanPublicImagesDir } = await importScript('scripts/check-assets.mjs');
    const dir = makeTempDir('check-assets-bucket-');
    const imagesDir = path.join(dir, 'public', 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    // 1. Unique sizes -> 0 files hashed, 0 errors
    fs.writeFileSync(path.join(imagesDir, 'a.jpg'), Buffer.alloc(100, 1));
    fs.writeFileSync(path.join(imagesDir, 'b.jpg'), Buffer.alloc(200, 2));
    fs.writeFileSync(path.join(imagesDir, 'c.png'), Buffer.alloc(300, 3));
    const uniqueRes = scanPublicImagesDir(imagesDir, dir);
    expect(uniqueRes.errors).toEqual([]);
    expect(uniqueRes.hashedCount).toBe(0);
    expect(uniqueRes.diskFiles.size).toBe(3);

    // 2. Same-size distinct binaries -> hashes only that bucket, 0 false positives
    fs.writeFileSync(path.join(imagesDir, 'd.jpg'), Buffer.alloc(200, 9));
    const sameSizeDistinctRes = scanPublicImagesDir(imagesDir, dir);
    expect(sameSizeDistinctRes.errors).toEqual([]);
    expect(sameSizeDistinctRes.hashedCount).toBe(2);

    // 3. Exact duplicate + 0-byte file -> reports both accurately
    fs.writeFileSync(path.join(imagesDir, 'dup.jpg'), Buffer.alloc(200, 2));
    fs.writeFileSync(path.join(imagesDir, 'empty.png'), Buffer.alloc(0));
    const dupRes = scanPublicImagesDir(imagesDir, dir);
    expect(dupRes.hashedCount).toBe(3);
    expect(dupRes.errors.some((e: string) => /Duplicate image binary \(SHA-256/.test(e))).toBe(
      true
    );
    expect(dupRes.errors.some((e: string) => /Empty image file \(0 bytes\)/.test(e))).toBe(true);
  });
});

describe('scripts/research/* — bounded concurrency and deterministic ordering', () => {
  it('runs Geograph, Internet Archive, and UK Open Data queries concurrently while preserving input order', async () => {
    const { querySquares } = await importScript('scripts/research/query-geograph.mjs');
    const { searchQueries } = await importScript('scripts/research/query-internet-archive.mjs');
    const { queryTnaDiscovery, queryPlanningData, queryLondonGazette } = await importScript(
      'scripts/research/query-uk-open-data.mjs'
    );

    let active = 0;
    let peakActive = 0;

    const mock = await startMockServer((req, res) => {
      active += 1;
      peakActive = Math.max(peakActive, active);
      const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');

      setTimeout(() => {
        active -= 1;
        if (parsed.pathname === '/geograph') {
          const sq = parsed.searchParams.get('text') ?? '';
          if (sq === 'FAIL_SQ') {
            res.writeHead(500);
            res.end('error');
            return;
          }
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ items: [{ guid: sq, title: `Photo ${sq}`, author: 'Test' }] }));
          return;
        }
        if (parsed.pathname === '/ia') {
          const q = parsed.searchParams.get('q') ?? '';
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(
            JSON.stringify({
              response: { numFound: 1, docs: [{ identifier: `id-${q.slice(0, 8)}`, title: q }] },
            })
          );
          return;
        }
        if (parsed.pathname === '/tna') {
          const q = parsed.searchParams.get('sps.searchQuery') ?? '';
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ records: [{ id: q, title: `TNA ${q}` }] }));
          return;
        }
        if (parsed.pathname === '/planning') {
          const ds = parsed.searchParams.get('dataset') ?? '';
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ entities: [{ entity: ds, name: `Entity ${ds}` }] }));
          return;
        }
        if (parsed.pathname === '/gazette') {
          const q = parsed.searchParams.get('text') ?? '';
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ entry: [{ id: q, title: `Notice ${q}` }] }));
          return;
        }
        res.writeHead(404);
        res.end();
      }, 40);
    });

    try {
      const geo = await querySquares(['SJ9047', 'FAIL_SQ', 'SJ8947', 'SJ9046'], 5, {
        apiBaseUrl: `${mock.publicUrl}/geograph`,
        fetchImpl: mock.fetchImpl,
      });
      expect(geo.results.map((r: { square: string }) => r.square)).toEqual([
        'SJ9047',
        'SJ8947',
        'SJ9046',
      ]);
      expect(geo.errors.map((e: { square: string }) => e.square)).toEqual(['FAIL_SQ']);
      expect(peakActive).toBeGreaterThan(1);

      const ia = await searchQueries(['"Trent Terrace"', '"Trent-terr"', '"Leek Road"'], 5, {
        apiBaseUrl: `${mock.publicUrl}/ia`,
        fetchImpl: mock.fetchImpl,
      });
      expect(ia.groups.map((g: { query: string }) => g.query)).toEqual([
        '"Trent Terrace"',
        '"Trent-terr"',
        '"Leek Road"',
      ]);

      const [tna, planning, gazette] = await Promise.all([
        queryTnaDiscovery({
          apiBaseUrl: `${mock.publicUrl}/tna`,
          fetchImpl: mock.fetchImpl,
          resolveHierarchy: false,
        }),
        queryPlanningData({ apiBaseUrl: `${mock.publicUrl}/planning`, fetchImpl: mock.fetchImpl }),
        queryLondonGazette({ apiBaseUrl: `${mock.publicUrl}/gazette`, fetchImpl: mock.fetchImpl }),
      ]);
      expect(tna.records.map((r: { query: string }) => r.query)).toEqual([
        '"Trent Terrace"',
        '"Hanley and Bucknall Colliery"',
        '"Bucknall Saw Mills"',
      ]);
      expect(planning.entities.map((e: { dataset: string }) => e.dataset)).toEqual([
        'brownfield-land',
        'conservation-area',
        'listed-building',
      ]);
      expect(gazette.notices.map((n: { query: string }) => n.query)).toEqual([
        '"Trent Terrace"',
        '"Leek Road, Bucknall"',
      ]);
    } finally {
      await mock.close();
    }
  });
});

describe('scripts/lib/canonical-url.mjs & scripts/lib/http-cache.mjs — canonicalization, TTL cache, coalescing, and check-links deduplication', () => {
  it('canonicalizes scheme, host, default ports, fragments, tracking params, query order, and trailing slashes', async () => {
    const { canonicalizeUrl } = await importScript('scripts/lib/canonical-url.mjs');

    expect(
      canonicalizeUrl(
        'HTTPS://CreativeCommons.ORG:443/licenses/by-sa/2.0/?utm_source=x&fbclid=abc&b=2&a=1#section'
      )
    ).toBe('https://creativecommons.org/licenses/by-sa/2.0?a=1&b=2');

    expect(canonicalizeUrl('https://creativecommons.org/licenses/by-sa/2.0/')).toBe(
      canonicalizeUrl('https://creativecommons.org/licenses/by-sa/2.0')
    );

    expect(canonicalizeUrl('http://Example.COM:80/')).toBe('http://example.com/');
  });

  it('caches 2xx responses on disk, respects TTL expiry and noCache, coalesces in-flight requests, and recovers from corrupted cache files', async () => {
    const { createHttpCache } = await importScript('scripts/lib/http-cache.mjs');
    const cacheDir = makeTempDir('http-cache-test-');
    let nowMs = Date.parse('2026-06-15T12:00:00Z');
    let networkCalls = 0;

    const cache = createHttpCache({
      cacheDir,
      defaultTtlSeconds: 60,
      now: () => nowMs,
    });

    const fetcher = async () => {
      networkCalls += 1;
      await new Promise((r) => setTimeout(r, 15));
      return {
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: { call: networkCalls },
      };
    };

    // Concurrent identical requests coalesce into 1 network call
    const [r1, r2] = await Promise.all([
      cache.getOrFetch('https://example.test/data/?b=2&a=1&utm_medium=email', fetcher),
      cache.getOrFetch('https://example.test/data?a=1&b=2', fetcher),
    ]);
    expect(networkCalls).toBe(1);
    expect(r1.body).toEqual({ call: 1 });
    expect(r2.body).toEqual({ call: 1 });

    // Repeat call within TTL hits disk cache
    const r3 = await cache.getOrFetch('https://example.test/data?a=1&b=2', fetcher);
    expect(r3.fromCache).toBe(true);
    expect(networkCalls).toBe(1);

    // Corrupted JSON file falls back cleanly to live fetch and overwrites
    fs.writeFileSync(cache.entryPath(r3.cacheKey), '{corrupted-json', 'utf8');
    const r4 = await cache.getOrFetch('https://example.test/data?a=1&b=2', fetcher);
    expect(r4.fromCache).toBe(false);
    expect(networkCalls).toBe(2);

    // Advancing clock past expiresAt triggers fresh fetch
    nowMs += 61_000;
    const r5 = await cache.getOrFetch('https://example.test/data?a=1&b=2', fetcher);
    expect(r5.fromCache).toBe(false);
    expect(networkCalls).toBe(3);

    // noCache bypasses fresh cache
    const r6 = await cache.getOrFetch('https://example.test/data?a=1&b=2', fetcher, {
      noCache: true,
    });
    expect(r6.fromCache).toBe(false);
    expect(networkCalls).toBe(4);
  });

  it('caches research scripts across repeat runs, deduplicates inputs/outputs, and collapses trailing-slash URLs in check-links.mjs', async () => {
    const { querySquares } = await importScript('scripts/research/query-geograph.mjs');
    const { searchQueries } = await importScript('scripts/research/query-internet-archive.mjs');
    const { queryTnaDiscovery, queryPlanningData, queryLondonGazette } = await importScript(
      'scripts/research/query-uk-open-data.mjs'
    );
    const { buildUniqueLinksMap } = await importScript('scripts/check-links.mjs');

    let requestCount = 0;
    const mock = await startMockServer((req, res) => {
      requestCount += 1;
      const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
      res.writeHead(200, { 'content-type': 'application/json' });
      if (parsed.pathname === '/geograph') {
        const sq = parsed.searchParams.get('text') ?? '';
        res.end(JSON.stringify({ items: [{ guid: sq, title: `Photo ${sq}`, author: 'Tester' }] }));
        return;
      }
      if (parsed.pathname === '/ia') {
        res.end(
          JSON.stringify({
            response: { numFound: 1, docs: [{ identifier: 'ia-1', title: 'Bucknall Directory' }] },
          })
        );
        return;
      }
      if (parsed.pathname === '/tna') {
        // Both queries return the same record ID to verify output deduplication
        res.end(JSON.stringify({ records: [{ id: 'C999', title: 'Shared TNA Record' }] }));
        return;
      }
      if (parsed.pathname === '/planning') {
        res.end(JSON.stringify({ entities: [{ entity: 'E1', name: 'Bucknall Site' }] }));
        return;
      }
      if (parsed.pathname === '/gazette') {
        res.end(JSON.stringify({ entry: [{ id: 'G999', title: 'Shared Gazette Notice' }] }));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    const cacheDir = makeTempDir('research-cache-test-');
    const nowMs = Date.parse('2026-06-15T12:00:00Z');
    const common = {
      cacheDir,
      cacheTtlSeconds: 120,
      now: () => nowMs,
      sleep: async () => {},
      fetchImpl: mock.fetchImpl,
    };

    try {
      // Duplicate grid squares collapse to 1 request
      await querySquares(['SJ9047', 'sj9047'], 5, {
        apiBaseUrl: `${mock.publicUrl}/geograph`,
        ...common,
      });
      expect(requestCount).toBe(1);
      // Repeat run within TTL makes 0 requests
      await querySquares(['SJ9047'], 5, { apiBaseUrl: `${mock.publicUrl}/geograph`, ...common });
      expect(requestCount).toBe(1);

      // Duplicate IA queries collapse to 1 request, repeat run makes 0 requests
      await searchQueries(['"Trent Terrace"', '"Trent Terrace"'], 5, {
        apiBaseUrl: `${mock.publicUrl}/ia`,
        ...common,
      });
      expect(requestCount).toBe(2);
      await searchQueries(['"Trent Terrace"'], 5, {
        apiBaseUrl: `${mock.publicUrl}/ia`,
        ...common,
      });
      expect(requestCount).toBe(2);

      // TNA, Planning, Gazette deduplicate outputs & hit cache on repeat run
      const tna1 = await queryTnaDiscovery({
        apiBaseUrl: `${mock.publicUrl}/tna`,
        queries: ['"Trent Terrace"', '"Bucknall Saw Mills"'],
        resolveHierarchy: false,
        ...common,
      });
      expect(tna1.records).toHaveLength(1);
      const countAfterTna = requestCount;
      await queryTnaDiscovery({
        apiBaseUrl: `${mock.publicUrl}/tna`,
        queries: ['"Trent Terrace"', '"Bucknall Saw Mills"'],
        resolveHierarchy: false,
        ...common,
      });
      expect(requestCount).toBe(countAfterTna);

      const planning1 = await queryPlanningData({
        apiBaseUrl: `${mock.publicUrl}/planning`,
        ...common,
      });
      expect(planning1.entities).toHaveLength(3);
      const countAfterPlanning = requestCount;
      await queryPlanningData({ apiBaseUrl: `${mock.publicUrl}/planning`, ...common });
      expect(requestCount).toBe(countAfterPlanning);

      const gaz1 = await queryLondonGazette({
        apiBaseUrl: `${mock.publicUrl}/gazette`,
        queries: ['"Trent Terrace"', '"Leek Road, Bucknall"'],
        ...common,
      });
      expect(gaz1.notices).toHaveLength(1);
      const countAfterGaz = requestCount;
      await queryLondonGazette({
        apiBaseUrl: `${mock.publicUrl}/gazette`,
        queries: ['"Trent Terrace"', '"Leek Road, Bucknall"'],
        ...common,
      });
      expect(requestCount).toBe(countAfterGaz);

      // check-links.mjs collapses trailing-slash license variants into one canonical entry
      const uniqueMap = buildUniqueLinksMap([
        {
          url: 'https://creativecommons.org/licenses/by-sa/2.0/',
          hostname: 'creativecommons.org',
          location: 'a',
        },
        {
          url: 'https://creativecommons.org/licenses/by-sa/2.0',
          hostname: 'creativecommons.org',
          location: 'b',
        },
      ]);
      expect(uniqueMap.size).toBe(1);
      expect(uniqueMap.has('https://creativecommons.org/licenses/by-sa/2.0')).toBe(true);
    } finally {
      await mock.close();
    }
  });
});

describe('scripts/lib/firecrawl-guard.mjs — concurrency cap <= 2, quota ledger, crawl caps, and HTTP 402/429 circuit breaker', () => {
  it('enforces peak concurrency <= 2 across parallel stages in query-uk-open-data.mjs', async () => {
    const { mapWithFirecrawlConcurrency, createSlotPool } = await importScript(
      'scripts/lib/firecrawl-guard.mjs'
    );
    const { queryTnaDiscovery, queryPlanningData, queryLondonGazette } = await importScript(
      'scripts/research/query-uk-open-data.mjs'
    );

    await expect(mapWithFirecrawlConcurrency([1, 2, 3], 3, (x: number) => x)).rejects.toThrow(
      RangeError
    );

    let active = 0;
    let peakActive = 0;
    const mock = await startMockServer((_req, res) => {
      active += 1;
      peakActive = Math.max(peakActive, active);
      setTimeout(() => {
        active -= 1;
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ records: [], entities: [], entry: [] }));
      }, 20);
    });

    const pool = createSlotPool(2);
    const cacheDir = makeTempDir('guard-pool-cache-');
    try {
      await Promise.all([
        queryTnaDiscovery({
          apiBaseUrl: `${mock.publicUrl}/tna`,
          cacheDir,
          pool,
          fetchImpl: mock.fetchImpl,
          resolveHierarchy: false,
        }),
        queryPlanningData({
          apiBaseUrl: `${mock.publicUrl}/planning`,
          cacheDir,
          pool,
          fetchImpl: mock.fetchImpl,
        }),
        queryLondonGazette({
          apiBaseUrl: `${mock.publicUrl}/gazette`,
          cacheDir,
          pool,
          fetchImpl: mock.fetchImpl,
        }),
      ]);
      expect(peakActive).toBeLessThanOrEqual(2);
      expect(peakActive).toBe(2);
    } finally {
      await mock.close();
    }
  });

  it('persists quota ledger across runs, rolls over on new billing period, enforces caps, and trips circuit breaker on HTTP 402/429', async () => {
    const { createQuotaLedger, createCircuitBreaker, fetchWithGuard, validateCrawlOptions } =
      await importScript('scripts/lib/firecrawl-guard.mjs');

    // Crawl-cap validation
    expect(validateCrawlOptions()).toEqual({ mode: 'scrape', maxPages: 1, maxDepth: 0 });
    expect(validateCrawlOptions({ mode: 'crawl', maxPages: 5, maxDepth: 1 })).toEqual({
      mode: 'crawl',
      maxPages: 5,
      maxDepth: 1,
    });
    expect(() => validateCrawlOptions({ mode: 'crawl' })).toThrow(/Uncapped crawl rejected/i);
    expect(() => validateCrawlOptions({ mode: 'crawl', maxPages: 6, maxDepth: 1 })).toThrow(
      /Invalid crawl maxPages/i
    );
    expect(() => validateCrawlOptions({ mode: 'crawl', maxPages: 3, maxDepth: 2 })).toThrow(
      /Invalid crawl maxDepth/i
    );

    // Persistent ledger + billing period rollover
    const ledgerPath = path.join(makeTempDir('ledger-test-'), 'quota-ledger.json');
    let nowMs = Date.parse('2026-06-15T12:00:00Z');

    const ledger1 = createQuotaLedger({
      ledgerPath,
      monthlyPlanCredits: 10,
      maxRunCredits: 5,
      safetyReserveCredits: 2,
      now: () => nowMs,
    });
    ledger1.recordUsage({ credits: 4, extractTokens: 200 });
    expect(ledger1.getSummary().creditsUsed).toBe(4);
    expect(ledger1.getSummary().creditsRemaining).toBe(4); // 10 - 2 reserve - 4 used
    expect(() => ledger1.checkBudget({ credits: 2 })).toThrow(/Per-run credit cap/i);

    // Second run loads persisted state
    const ledger2 = createQuotaLedger({
      ledgerPath,
      monthlyPlanCredits: 10,
      maxRunCredits: 10,
      safetyReserveCredits: 2,
      now: () => nowMs,
    });
    expect(ledger2.getSummary().creditsUsed).toBe(4);
    expect(() => ledger2.checkBudget({ credits: 5 })).toThrow(/Monthly free-tier credit budget/i);

    // Advance into July -> billing period rolls over cleanly
    nowMs = Date.parse('2026-07-01T00:00:01Z');
    expect(ledger2.getSummary().creditsUsed).toBe(0);
    expect(ledger2.getSummary().creditsRemaining).toBe(8);

    // HTTP 402 & sustained HTTP 429 against local mock server
    let statusToReturn = 402;
    let hits = 0;
    const mock = await startMockServer((_req, res) => {
      hits += 1;
      if (statusToReturn === 429) {
        res.writeHead(429, { 'retry-after': '0' });
        res.end('Too Many Requests');
        return;
      }
      res.writeHead(statusToReturn);
      res.end('Payment Required');
    });

    try {
      const cb402 = createCircuitBreaker();
      await expect(
        fetchWithGuard(
          mock.publicUrl,
          {},
          { circuitBreaker: cb402, fetchImpl: mock.fetchImpl, sleep: async () => {}, maxRetries: 2 }
        )
      ).rejects.toThrow(/402/);
      expect(hits).toBe(1); // zero retries on 402
      expect(cb402.isOpen).toBe(true);

      // Subsequent call is blocked immediately without hitting server
      await expect(
        fetchWithGuard(
          mock.publicUrl,
          {},
          { circuitBreaker: cb402, fetchImpl: mock.fetchImpl, sleep: async () => {} }
        )
      ).rejects.toThrow(/Circuit breaker open/i);
      expect(hits).toBe(1);

      // Sustained HTTP 429 retries with backoff and trips breaker after 2 consecutive rate-limited requests
      statusToReturn = 429;
      hits = 0;
      const cb429 = createCircuitBreaker({ maxConsecutiveRateLimits: 2 });
      const res1 = await fetchWithGuard(
        mock.publicUrl,
        {},
        { circuitBreaker: cb429, fetchImpl: mock.fetchImpl, sleep: async () => {}, maxRetries: 2 }
      );
      expect(res1.status).toBe(429);
      expect(hits).toBe(3); // 1 initial + 2 retries
      expect(cb429.isOpen).toBe(false);

      const res2 = await fetchWithGuard(
        mock.publicUrl,
        {},
        { circuitBreaker: cb429, fetchImpl: mock.fetchImpl, sleep: async () => {}, maxRetries: 2 }
      );
      expect(res2.status).toBe(429);
      expect(cb429.isOpen).toBe(true);
    } finally {
      await mock.close();
    }
  });
});

describe('index.html Explore hero AVIF preload parity & scripts/check-dist.mjs', () => {
  it('preloads the distinct landingHeroMedia.json Explore hero as AVIF matching ResponsivePicture display srcSet and ExploreTab sizes', async () => {
    const { buildAvifSrcSet } = await import('../components/ResponsivePicture');
    const { hydrateImageVariantsMap } = await import('../utils/imageVariantHydration');
    const imageVariants = hydrateImageVariantsMap(
      JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src', 'data', 'imageVariants.json'), 'utf8'))
    );
    const landingHeroMedia = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'src', 'data', 'landingHeroMedia.json'), 'utf8')
    );
    const html = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8');
    const exploreTabSource = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'components', 'ExploreTab.tsx'),
      'utf8'
    );

    const landingHeroFile = landingHeroMedia.file;
    const expectedSrcSet = buildAvifSrcSet(imageVariants[landingHeroFile], 'display');
    expect(expectedSrcSet).toBeTruthy();

    const preloadMatch = html.match(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/i);
    expect(preloadMatch).not.toBeNull();
    const preloadTag = preloadMatch?.[0] ?? '';

    expect(preloadTag).toContain('type="image/avif"');
    expect(preloadTag).toContain(`imagesrcset="${expectedSrcSet}"`);
    expect(preloadTag).toContain('imagesizes="(min-width: 1200px) 1152px, 100vw"');
    expect(preloadTag).toContain('fetchpriority="high"');
    expect(preloadTag).not.toContain('facade_966_964_962_leek_road');
    expect(exploreTabSource).toContain('sizes="(min-width: 1200px) 1152px, 100vw"');
  });

  it('passes on a valid dist/ tree and fails on missing index.html, missing _headers, empty optimized/, or leaked raw images', async () => {
    const { verifyDistDirectory } = await importScript('scripts/check-dist.mjs');

    const validDist = makeTempDir('check-dist-valid-');
    fs.writeFileSync(path.join(validDist, 'index.html'), '<!doctype html><html></html>', 'utf8');
    fs.writeFileSync(path.join(validDist, '_headers'), '/*\n  X-Frame-Options: DENY\n', 'utf8');
    fs.mkdirSync(path.join(validDist, 'images', 'optimized'), { recursive: true });
    fs.writeFileSync(
      path.join(validDist, 'images', 'optimized', 'sample.480w.12345678.avif'),
      'avif-bytes',
      'utf8'
    );

    const passRes = verifyDistDirectory({ distDir: validDist, publicHeadersPath: null });
    expect(passRes.errors).toEqual([]);
    expect(passRes.optimizedCount).toBe(1);

    // Missing _headers
    fs.unlinkSync(path.join(validDist, '_headers'));
    const noHeadersRes = verifyDistDirectory({ distDir: validDist, publicHeadersPath: null });
    expect(noHeadersRes.errors.some((e: string) => /_headers/i.test(e))).toBe(true);
    fs.writeFileSync(path.join(validDist, '_headers'), '/*\n  X-Frame-Options: DENY\n', 'utf8');

    // Missing index.html
    fs.unlinkSync(path.join(validDist, 'index.html'));
    const noIndexRes = verifyDistDirectory({ distDir: validDist, publicHeadersPath: null });
    expect(noIndexRes.errors.some((e: string) => /index\.html/i.test(e))).toBe(true);
    fs.writeFileSync(path.join(validDist, 'index.html'), '<!doctype html><html></html>', 'utf8');

    // Leaked raw .jpg in dist/images/
    fs.writeFileSync(path.join(validDist, 'images', 'leaked.jpg'), 'raw-jpg', 'utf8');
    const leakedRes = verifyDistDirectory({ distDir: validDist, publicHeadersPath: null });
    expect(leakedRes.errors.some((e: string) => /Leaked raw image.*leaked\.jpg/i.test(e))).toBe(
      true
    );
    fs.unlinkSync(path.join(validDist, 'images', 'leaked.jpg'));

    // Empty optimized directory
    fs.unlinkSync(path.join(validDist, 'images', 'optimized', 'sample.480w.12345678.avif'));
    const emptyOptRes = verifyDistDirectory({ distDir: validDist, publicHeadersPath: null });
    expect(emptyOptRes.errors.some((e: string) => /No WebP\/AVIF derivatives/i.test(e))).toBe(true);
  });
});
