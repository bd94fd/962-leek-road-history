// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ASSET_SYNC_USER_AGENT,
  AssetUrlValidationError,
  DEFAULT_MAX_RETRY_DELAY_MS,
  downloadAndNormalizeAssetImage,
  fetchWithRetry,
  loadCatalogAndManifest,
  mergeAndWriteImageManifest,
  parseRetryAfterMs,
  readBoundedResponseBuffer,
  runAssetSync,
  runAssetSyncCli,
  validateAndNormalizeImageBuffer,
  validateHttpsAllowlistedUrl,
} from './asset-sync.mjs';
import { createTempDirTracker, createTestJpegBuffer } from './asset-sync-test-helpers.mjs';

const { makeTempDir, cleanup } = createTempDirTracker('asset-sync-test-');

afterEach(cleanup);

describe('scripts/lib/asset-sync.mjs', () => {
  const allowedHosts = new Set(['cdn.example.org', 'archive.example.org']);

  it('validates HTTPS allowlisted URLs, rejects credentials/non-HTTPS/disallowed hosts, and supports protocol-relative & pathname hooks', () => {
    expect(validateHttpsAllowlistedUrl('https://cdn.example.org/img/a.jpg', allowedHosts)).toBe(
      'https://cdn.example.org/img/a.jpg'
    );

    expect(() =>
      validateHttpsAllowlistedUrl('http://cdn.example.org/img/a.jpg', allowedHosts)
    ).toThrow(AssetUrlValidationError);
    expect(() =>
      validateHttpsAllowlistedUrl('https://user:pass@cdn.example.org/img/a.jpg', allowedHosts)
    ).toThrow(/Disallowed credentials/i);
    expect(() =>
      validateHttpsAllowlistedUrl('https://evil.example.net/img/a.jpg', allowedHosts)
    ).toThrow(/Disallowed host/i);

    expect(
      validateHttpsAllowlistedUrl('//cdn.example.org/img/a.jpg', allowedHosts, {
        allowProtocolRelative: true,
      })
    ).toBe('https://cdn.example.org/img/a.jpg');

    expect(() =>
      validateHttpsAllowlistedUrl('https://cdn.example.org/watermark/a.jpg', allowedHosts, {
        validatePathname(parsed) {
          if (/\/watermark\//i.test(parsed.pathname)) {
            throw new AssetUrlValidationError('Watermarked image rejected');
          }
        },
      })
    ).toThrow('Watermarked image rejected');
  });

  it('follows allowlisted manual redirects, rejects disallowed redirects/caps, and honors Retry-After headers', async () => {
    const seenHeaders = [];
    const sleepCalls = [];
    let callCount = 0;

    const mockFetch = async (_url, init) => {
      callCount += 1;
      seenHeaders.push(init?.headers?.['User-Agent']);
      if (callCount === 1) {
        return new Response(null, {
          status: 302,
          headers: { location: 'https://archive.example.org/file.jpg' },
        });
      }
      if (callCount === 2) {
        return new Response('rate limited', {
          status: 429,
          headers: { 'retry-after': '7' },
        });
      }
      return new Response('ok-body', { status: 200 });
    };

    const res = await fetchWithRetry('https://cdn.example.org/start.jpg', 3, mockFetch, {
      allowedHosts,
      sleepImpl: async (ms) => {
        sleepCalls.push(ms);
      },
    });

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('ok-body');
    expect(sleepCalls).toEqual([7000]);
    expect(seenHeaders.every((ua) => ua === ASSET_SYNC_USER_AGENT)).toBe(true);

    // Rejects redirect to disallowed host without retrying
    let evilCalls = 0;
    const evilRedirectFetch = async () => {
      evilCalls += 1;
      return new Response(null, {
        status: 302,
        headers: { location: 'https://attacker.example.com/steal' },
      });
    };
    await expect(
      fetchWithRetry('https://cdn.example.org/start.jpg', 3, evilRedirectFetch, {
        allowedHosts,
        sleepImpl: async () => {},
      })
    ).rejects.toThrow(/Disallowed host/i);
    expect(evilCalls).toBe(1);

    // Rejects exceeding maxRedirects
    const loopFetch = async () =>
      new Response(null, {
        status: 302,
        headers: { location: 'https://cdn.example.org/loop.jpg' },
      });
    await expect(
      fetchWithRetry('https://cdn.example.org/loop.jpg', 2, loopFetch, {
        allowedHosts,
        maxRedirects: 2,
        sleepImpl: async () => {},
      })
    ).rejects.toThrow(/Exceeded maximum redirects/i);
  });

  it('caps Retry-After delays (numeric and HTTP-date) at DEFAULT_MAX_RETRY_DELAY_MS and cancels discarded response bodies', async () => {
    expect(DEFAULT_MAX_RETRY_DELAY_MS).toBe(30_000);

    // parseRetryAfterMs edge cases
    expect(parseRetryAfterMs('7', 1000)).toBe(7000);
    expect(parseRetryAfterMs('86400', 1000)).toBe(30_000);
    expect(parseRetryAfterMs('999999999', 1000)).toBe(30_000);
    expect(parseRetryAfterMs('0', 1000)).toBe(1000);
    expect(parseRetryAfterMs('-5', 1000)).toBe(1000);
    expect(parseRetryAfterMs('not-a-date', 1000)).toBe(1000);
    expect(parseRetryAfterMs(null, 1000)).toBe(1000);

    const pastDate = new Date(Date.now() - 60_000).toUTCString();
    expect(parseRetryAfterMs(pastDate, 1000)).toBe(1000);

    const future24hDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toUTCString();
    expect(parseRetryAfterMs(future24hDate, 1000)).toBe(30_000);
    expect(parseRetryAfterMs(future24hDate, 1000, 5000)).toBe(5000);

    // fetchWithRetry caps 86400s and 24h HTTP-date at 30_000ms and cancels unread bodies on redirect/retry
    const sleepCalls = [];
    const cancelledFlags = [];
    let attempt = 0;

    const makeTrackedResponse = (status, headers = {}) => {
      let cancelled = false;
      cancelledFlags.push(() => cancelled);
      const stream = new ReadableStream({
        pull(controller) {
          controller.enqueue(new Uint8Array([65, 66, 67]));
        },
        cancel() {
          cancelled = true;
        },
      });
      return new Response(stream, { status, headers });
    };

    const mockFetch = async () => {
      attempt += 1;
      if (attempt === 1) {
        return makeTrackedResponse(302, { location: 'https://archive.example.org/next.jpg' });
      }
      if (attempt === 2) {
        return makeTrackedResponse(429, { 'retry-after': '86400' });
      }
      if (attempt === 3) {
        return makeTrackedResponse(429, {
          'retry-after': new Date(Date.now() + 24 * 60 * 60 * 1000).toUTCString(),
        });
      }
      return new Response('final-ok', { status: 200 });
    };

    const res = await fetchWithRetry('https://cdn.example.org/start.jpg', 4, mockFetch, {
      allowedHosts,
      sleepImpl: async (ms) => {
        sleepCalls.push(ms);
      },
    });
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('final-ok');
    expect(sleepCalls).toEqual([30_000, 30_000]);
    expect(cancelledFlags.map((fn) => fn())).toEqual([true, true, true]);
  });

  it('enforces streaming byte limits and optional empty-body rejection in readBoundedResponseBuffer', async () => {
    const emptyRes = new Response(new Uint8Array(0), { status: 200 });
    await expect(
      readBoundedResponseBuffer(emptyRes, 1024, {
        rejectEmpty: true,
        sourceUrl: 'https://cdn.example.org/empty.jpg',
      })
    ).rejects.toThrow(/Empty response body/i);

    const oversizedHeaderRes = new Response('abc', {
      status: 200,
      headers: { 'content-length': '5000' },
    });
    await expect(readBoundedResponseBuffer(oversizedHeaderRes, 1024)).rejects.toThrow(
      /exceeds maximum allowed/i
    );

    const okRes = new Response('hello', { status: 200 });
    const buf = await readBoundedResponseBuffer(okRes, 1024, { rejectEmpty: true });
    expect(buf.toString('utf8')).toBe('hello');
  });

  it('validates pixel bounds, downscales oversized edges, converts formats, and writes normalized images', async () => {
    const dir = makeTempDir();
    const pngBuffer = await sharp({
      create: { width: 80, height: 40, channels: 3, background: { r: 60, g: 80, b: 100 } },
    })
      .png()
      .toBuffer();

    const resizedOut = path.join(dir, 'resized.jpg');
    const resized = await validateAndNormalizeImageBuffer(pngBuffer, resizedOut, {
      sourceUrl: 'https://cdn.example.org/sample.png',
      limitInputPixels: 10_000,
      maxEdgePx: 40,
      targetFormat: 'jpeg',
      jpegQuality: 88,
    });
    expect(resized.originalWidth).toBe(80);
    expect(resized.originalHeight).toBe(40);
    expect(resized.finalWidth).toBe(40);
    expect(resized.finalHeight).toBe(20);
    expect(resized.resized).toBe(true);
    expect(resized.bytes).toBe(fs.statSync(resizedOut).size);
    expect((await sharp(resizedOut).metadata()).format).toBe('jpeg');

    const resizedPngOut = path.join(dir, 'resized.png');
    const resizedPng = await validateAndNormalizeImageBuffer(pngBuffer, resizedPngOut, {
      sourceUrl: 'https://cdn.example.org/sample-png.png',
      limitInputPixels: 10_000,
      maxEdgePx: 40,
      targetFormat: 'png',
    });
    expect(resizedPng.originalWidth).toBe(80);
    expect(resizedPng.originalHeight).toBe(40);
    expect(resizedPng.finalWidth).toBe(40);
    expect(resizedPng.finalHeight).toBe(20);
    expect(resizedPng.resized).toBe(true);
    expect(resizedPng.bytes).toBe(fs.statSync(resizedPngOut).size);
    const pngDiskMeta = await sharp(resizedPngOut).metadata();
    expect(pngDiskMeta.format).toBe('png');
    expect(pngDiskMeta.width).toBe(40);
    expect(pngDiskMeta.height).toBe(20);

    await expect(
      validateAndNormalizeImageBuffer(pngBuffer, path.join(dir, 'too-big.jpg'), {
        sourceUrl: 'https://cdn.example.org/too-big.png',
        limitInputPixels: 100,
      })
    ).rejects.toThrow(/pixel limit/i);

    await expect(
      validateAndNormalizeImageBuffer(pngBuffer, path.join(dir, 'bad-limit.jpg'), {
        limitInputPixels: 0,
      })
    ).rejects.toThrow(RangeError);
  });

  it('merges manifest entries by file while preserving curated fields and appending new entries', async () => {
    const dir = makeTempDir();
    const manifestPath = path.join(dir, 'imageManifest.json');
    const manifest = [
      {
        file: 'existing.jpg',
        caption: 'Old',
        category: 'Maps & Aerials',
        sourceId: 'kept_source_id',
        focalPosition: 'center 20%',
        disableAutoTrim: true,
      },
    ];

    const incoming = [
      {
        file: 'existing.jpg',
        caption: 'Updated',
        category: 'Historic Photographs',
      },
      {
        file: 'new.jpg',
        caption: 'New entry',
        category: 'Historic Photographs',
        sourceId: 'new_source_id',
      },
    ];

    const { manifest: merged, dossierSync } = await mergeAndWriteImageManifest(
      manifestPath,
      manifest,
      incoming,
      { syncDossier: false }
    );

    expect(dossierSync.updatedCount).toBe(0);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({
      file: 'existing.jpg',
      caption: 'Updated',
      category: 'Historic Photographs',
      sourceId: 'kept_source_id',
      focalPosition: 'center 20%',
      disableAutoTrim: true,
    });
    expect(merged[1]).toMatchObject({
      file: 'new.jpg',
      caption: 'New entry',
      sourceId: 'new_source_id',
    });

    const written = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(written).toEqual(merged);
  });

  it('loads and validates catalog + manifest JSON via loadCatalogAndManifest', () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    const catalogPath = path.join(dir, 'catalog.json');
    const manifestPath = path.join(dir, 'manifest.json');
    fs.writeFileSync(catalogPath, JSON.stringify([{ file: 'sample.jpg' }]));
    fs.writeFileSync(manifestPath, JSON.stringify([{ file: 'existing.jpg' }]));

    const loaded = loadCatalogAndManifest(catalogPath, manifestPath, imagesDir);
    expect(loaded.catalog).toEqual([{ file: 'sample.jpg' }]);
    expect(loaded.manifest).toEqual([{ file: 'existing.jpg' }]);
    expect(loaded.outputPathByFile.get('sample.jpg')).toBe(path.join(imagesDir, 'sample.jpg'));

    fs.writeFileSync(catalogPath, JSON.stringify({ notAnArray: true }));
    expect(() => loadCatalogAndManifest(catalogPath, manifestPath, imagesDir)).toThrow(
      /must be a non-empty array/i
    );
  });

  it('downloads and normalizes images to target format via downloadAndNormalizeAssetImage', async () => {
    const dir = makeTempDir();
    const jpegBuffer = await createTestJpegBuffer({ width: 20, height: 10 });
    const mockFetch = async () => new Response(jpegBuffer, { status: 200 });

    const pngOut = path.join(dir, 'normalized.png');
    const result = await downloadAndNormalizeAssetImage(
      'https://cdn.example.org/photo.jpg',
      pngOut,
      mockFetch,
      { allowedHosts }
    );

    expect(result.format).toBe('png');
    expect(result.finalWidth).toBe(20);
    expect(result.finalHeight).toBe(10);
    expect((await sharp(pngOut).metadata()).format).toBe('png');
  });

  it('orchestrates directory creation, bounded concurrency, deterministic order, and manifest merge in runAssetSync', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    const manifestPath = path.join(dir, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify([]));
    const preparedItems = [
      {
        item: { file: 'alpha.jpg', caption: 'Alpha' },
        outputPath: path.join(imagesDir, 'alpha.jpg'),
      },
      { item: { file: 'beta.jpg', caption: 'Beta' }, outputPath: path.join(imagesDir, 'beta.jpg') },
    ];

    const result = await runAssetSync({
      preparedItems,
      manifest: [],
      manifestPath,
      publicImagesDir: imagesDir,
      concurrency: 2,
      delayMs: 0,
      syncDossier: false,
      silent: true,
      providerLabel: 'Test Provider',
      downloadItem: async ({ outputPath }) => {
        fs.writeFileSync(outputPath, Buffer.from([0xff, 0xd8, 0xff, 0xe0]));
        return { bytes: 4 };
      },
      buildManifestEntry: ({ item }) => ({ file: item.file, caption: item.caption }),
    });

    expect(result.syncedCount).toBe(2);
    expect(result.manifest.map((e) => e.file)).toEqual(['alpha.jpg', 'beta.jpg']);
    expect(fs.existsSync(path.join(imagesDir, 'alpha.jpg'))).toBe(true);
    expect(fs.existsSync(path.join(imagesDir, 'beta.jpg'))).toBe(true);
  });

  it('passes parsed --only-missing flag to syncFn in runAssetSyncCli and ignores non-matching entrypoints', async () => {
    const received = [];
    const fakeEntry = path.resolve('/tmp/fake-sync.mjs');

    expect(
      runAssetSyncCli(
        fakeEntry,
        async (opts) => {
          received.push(opts);
        },
        'Test failed',
        { argv: ['node', '/tmp/other-script.mjs'] }
      )
    ).toBeUndefined();

    await runAssetSyncCli(
      fakeEntry,
      async (opts) => {
        received.push(opts);
      },
      'Test failed',
      { argv: ['node', fakeEntry, '--only-missing'] }
    );
    await runAssetSyncCli(
      fakeEntry,
      async (opts) => {
        received.push(opts);
      },
      'Test failed',
      { argv: ['node', fakeEntry] }
    );
    expect(received).toEqual([{ skipExisting: true }, { skipExisting: false }]);
  });
});
