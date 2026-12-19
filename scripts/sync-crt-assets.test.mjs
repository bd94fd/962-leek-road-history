// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import {
  assertPathTraversalRejected,
  assertSkipExistingPreservesCuratedFields,
  createOversizedStreamFetch,
  createTempDirTracker,
  createTestJpegBuffer,
} from './lib/asset-sync-test-helpers.mjs';
import {
  downloadCrtImage,
  extractCrtImageUrls,
  selectCrtPlateUrl,
  syncCrtAssets,
  validateCrtUrl,
} from './sync-crt-assets.mjs';

const { makeTempDir, cleanup } = createTempDirTracker('sync-crt-test-');

afterEach(cleanup);

describe('sync-crt-assets', () => {
  it('validates CRT HTTPS host allowlist and rejects non-HTTPS, credentials, and foreign hosts', () => {
    expect(validateCrtUrl('https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2')).toBe(
      'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2'
    );
    expect(
      validateCrtUrl(
        'https://collections.canalrivertrust.org.uk/assets/object_images/2/-5/BW192-3-2-1-5-2/v0_web.jpg?_m=123',
        undefined,
        { requireImagePath: true }
      )
    ).toContain('/assets/object_images/');

    expect(() =>
      validateCrtUrl('http://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2')
    ).toThrow(/Disallowed URL scheme/i);
    expect(() =>
      validateCrtUrl('https://user:pass@collections.canalrivertrust.org.uk/bw192.3.2.1.5.2')
    ).toThrow(/Disallowed credentials/i);
    expect(() => validateCrtUrl('https://evil.example.com/bw192.3.2.1.5.2')).toThrow(
      /Disallowed host/i
    );
    expect(() =>
      validateCrtUrl('https://collections.canalrivertrust.org.uk/static/logo.png', undefined, {
        requireImagePath: true,
      })
    ).toThrow(/non-archive CRT image path/i);
  });

  it('extracts deduplicated multi-plate v0_web.jpg URLs in DOM order and enforces plateIndex bounds', () => {
    const html = `
      <div class="primary_img"><img src="https://collections.canalrivertrust.org.uk/assets/object_images/0/1/BW200-1-18-10/v0_web.jpg?_m=1"></div>
      <div class="primary_img"><img src="https://collections.canalrivertrust.org.uk/assets/object_images/1/1/BW200-1-18-10-1/v0_web.jpg?_m=2"></div>
      <div class="primary_img"><img src="https://collections.canalrivertrust.org.uk/assets/object_images/0/1/BW200-1-18-10/v0_web.jpg?_m=1"></div>
      <span class="slide_control"><img src="https://collections.canalrivertrust.org.uk/assets/object_images/0/1/BW200-1-18-10/v0_thumb.jpg?_m=1"></span>
    `;

    const urls = extractCrtImageUrls(html);
    expect(urls).toEqual([
      'https://collections.canalrivertrust.org.uk/assets/object_images/0/1/BW200-1-18-10/v0_web.jpg?_m=1',
      'https://collections.canalrivertrust.org.uk/assets/object_images/1/1/BW200-1-18-10-1/v0_web.jpg?_m=2',
    ]);
    expect(selectCrtPlateUrl(html, 0)).toBe(urls[0]);
    expect(selectCrtPlateUrl(html, 1)).toBe(urls[1]);
    expect(() => selectCrtPlateUrl(html, 2)).toThrow(/exceeds available CRT plates/i);
    expect(() => selectCrtPlateUrl(html, -1)).toThrow(/non-negative integer/i);
    expect(() => extractCrtImageUrls('<html><body>No images here</body></html>')).toThrow(
      /Could not locate any v0_web\.jpg/i
    );
  });

  it('writes PNG bytes for .png targets and JPEG bytes for .jpg targets', async () => {
    const dir = makeTempDir();
    const jpegBuffer = await createTestJpegBuffer({
      width: 16,
      height: 12,
      background: { r: 70, g: 80, b: 90 },
    });

    const mockFetch = async () => new Response(jpegBuffer, { status: 200 });
    const imgUrl =
      'https://collections.canalrivertrust.org.uk/assets/object_images/8/24/62428/v0_web.jpg?_m=1';

    const pngOut = path.join(dir, 'crt_1905_d4099_2_plan.png');
    const jpgOut = path.join(dir, 'crt_1900_bw192_photo.jpg');

    const pngRes = await downloadCrtImage(imgUrl, pngOut, mockFetch);
    const jpgRes = await downloadCrtImage(imgUrl, jpgOut, mockFetch);

    expect(pngRes.format).toBe('png');
    expect(jpgRes.format).toBe('jpeg');
    expect((await sharp(pngOut).metadata()).format).toBe('png');
    expect((await sharp(jpgOut).metadata()).format).toBe('jpeg');
  });

  it('skips existing files when skipExisting is true and preserves curated manifest fields', async () => {
    await assertSkipExistingPreservesCuratedFields({
      dir: makeTempDir(),
      catalogFilename: 'canalRiverTrustSources.json',
      file: 'crt_1900_sample.jpg',
      existingBytes: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
      catalogEntry: {
        recordSlug: 'bw192.3.2.1.5.2',
        plateIndex: 0,
        file: 'crt_1900_sample.jpg',
        caption: 'Updated CRT caption for Ivy House Bridge',
        alt: 'Detailed archival description exceeding forty characters for schema validation compliance',
        category: 'Historic Photographs',
        source: 'Canal & River Trust Collections',
        archiveRef: 'BW192/3/2/1/5/2',
        date: 'c.1900',
        creator: 'British Waterways Archive / Canal & River Trust Collections',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2',
      },
      existingManifestEntry: {
        file: 'crt_1900_sample.jpg',
        caption: 'Old CRT caption',
        alt: 'Detailed archival description exceeding forty characters for schema validation compliance',
        category: 'Archive Records',
        source: 'Canal & River Trust Collections',
        archiveRef: 'BW192/3/2/1/5/2',
        sourceId: 'crt_bw192_3_2_1_5_2',
        date: 'c.1900',
        creator: 'British Waterways Archive / Canal & River Trust Collections',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2',
        focalPosition: 'center 25%',
        disableAutoTrim: true,
      },
      runSync: (opts) =>
        syncCrtAssets({
          ...opts,
          skipExisting: true,
          delayMs: 0,
          syncDossier: false,
          silent: true,
        }),
    });
  });

  it('rejects path traversal and unsafe filenames before any network fetch', async () => {
    await assertPathTraversalRejected({
      dir: makeTempDir(),
      catalogFilename: 'canalRiverTrustSources.json',
      unsafeFiles: ['../escape.jpg', 'nested/file.jpg', '/tmp/abs.jpg'],
      buildCatalogEntry: (unsafeFile) => ({
        recordSlug: 'bw192.3.2.1.5.2',
        plateIndex: 0,
        file: unsafeFile,
        caption: 'Traversal test',
        alt: 'Detailed archival description exceeding forty characters for schema validation compliance',
        category: 'Historic Photographs',
        source: 'Canal & River Trust Collections',
        archiveRef: 'BW192/3/2/1/5/2',
        date: 'c.1900',
        creator: 'British Waterways Archive / Canal & River Trust Collections',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2',
      }),
      runSync: (opts) =>
        syncCrtAssets({
          ...opts,
          delayMs: 0,
          syncDossier: false,
          silent: true,
        }),
    });
  });

  it('aborts and cancels oversized streaming responses early in downloadCrtImage', async () => {
    const dir = makeTempDir();
    const tmpOut = path.join(dir, 'crt_oversized.jpg');
    const { mockFetch, state } = createOversizedStreamFetch();

    await expect(
      downloadCrtImage(
        'https://collections.canalrivertrust.org.uk/assets/object_images/1/2/test/v0_web.jpg',
        tmpOut,
        mockFetch,
        { maxBytes: 1024 }
      )
    ).rejects.toThrow(/exceeds maximum allowed/i);

    expect(state.bytesRead).toBeLessThanOrEqual(2048);
    expect(state.cancelled).toBe(true);
    expect(fs.existsSync(tmpOut)).toBe(false);
  });

  it('deduplicates shared multi-plate page fetches and preserves deterministic manifest order', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const jpegBuffer = await createTestJpegBuffer({
      width: 14,
      height: 14,
      background: { r: 60, g: 70, b: 80 },
    });

    const items = [0, 1, 2].map((plateIndex) => ({
      recordSlug: 'bw200.1.18.10',
      plateIndex,
      file: `crt_1962_multi_${plateIndex}.jpg`,
      caption: `Multi-plate item ${plateIndex}`,
      alt: 'Detailed archival description exceeding forty characters for schema validation compliance',
      category: 'Historic Photographs',
      source: 'Canal & River Trust Collections',
      archiveRef: `BW200/1/18/10 (plate ${plateIndex + 1})`,
      sourceId: 'crt_bw200_1_18_10',
      date: 'June 1962',
      creator: 'British Waterways Archive / Canal & River Trust Collections',
      license: 'Private archive copy (attributed)',
      sourceUrl: 'https://collections.canalrivertrust.org.uk/bw200.1.18.10',
    }));

    const catalogPath = path.join(dir, 'canalRiverTrustSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');
    fs.writeFileSync(catalogPath, JSON.stringify(items));
    fs.writeFileSync(manifestPath, JSON.stringify([]));

    let pageFetches = 0;
    const mockFetch = async (url) => {
      if (url.endsWith('/bw200.1.18.10')) {
        pageFetches += 1;
        return new Response(
          `
          <img src="https://collections.canalrivertrust.org.uk/assets/object_images/0/p0/v0_web.jpg?_m=1" />
          <img src="https://collections.canalrivertrust.org.uk/assets/object_images/1/p1/v0_web.jpg?_m=2" />
          <img src="https://collections.canalrivertrust.org.uk/assets/object_images/2/p2/v0_web.jpg?_m=3" />
          `,
          { status: 200, headers: { 'content-type': 'text/html' } }
        );
      }
      return new Response(jpegBuffer, { status: 200 });
    };

    const res = await syncCrtAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: mockFetch,
      concurrency: 3,
      delayMs: 0,
      syncDossier: false,
      silent: true,
    });

    expect(pageFetches).toBe(1);
    expect(res.syncedCount).toBe(3);
    expect(res.manifest.map((e) => e.file)).toEqual(items.map((i) => i.file));
  });
});
