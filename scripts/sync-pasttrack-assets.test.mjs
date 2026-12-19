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
import { downloadPastTrackImage, syncPastTrackAssets } from './sync-pasttrack-assets.mjs';

const { makeTempDir, cleanup } = createTempDirTracker('sync-pasttrack-test-');

afterEach(cleanup);

describe('sync-pasttrack-assets', () => {
  it('writes PNG bytes when outputPath ends in .png and JPEG bytes when ending in .jpg', async () => {
    const dir = makeTempDir();
    const jpegBuffer = await createTestJpegBuffer({ width: 12, height: 12 });

    const mockFetch = async () => new Response(jpegBuffer, { status: 200 });

    const pngOut = path.join(dir, 'pasttrack_sample.png');
    const jpgOut = path.join(dir, 'pasttrack_sample.jpg');

    const pngRes = await downloadPastTrackImage(
      'https://cdn.staffordshire.gov.uk/pasttrack/sample.jpg',
      pngOut,
      mockFetch
    );
    const jpgRes = await downloadPastTrackImage(
      'https://cdn.staffordshire.gov.uk/pasttrack/sample.jpg',
      jpgOut,
      mockFetch
    );

    expect(pngRes.format).toBe('png');
    expect(jpgRes.format).toBe('jpeg');
    expect((await sharp(pngOut).metadata()).format).toBe('png');
    expect((await sharp(jpgOut).metadata()).format).toBe('jpeg');
  });

  it('skips existing files when skipExisting is true and preserves curated manifest fields', async () => {
    await assertSkipExistingPreservesCuratedFields({
      dir: makeTempDir(),
      catalogFilename: 'pastTrackSources.json',
      file: 'pasttrack_1964_sample_99999.png',
      existingBytes: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      catalogEntry: {
        resourceId: '99999',
        file: 'pasttrack_1964_sample_99999.png',
        caption: 'Updated Past Track caption',
        alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
        category: 'Historic Photographs',
        source: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
        archiveRef: 'Past Track 99999',
        date: 'October 1964',
        creator: 'Bert Bentley',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=99999',
      },
      existingManifestEntry: {
        file: 'pasttrack_1964_sample_99999.png',
        caption: 'Old caption',
        alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
        category: 'Architecture & 962',
        source: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
        archiveRef: 'Past Track 99999',
        sourceId: 'pasttrack_99999',
        date: 'October 1964',
        creator: 'Bert Bentley',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=99999',
        focalPosition: 'center 30%',
        disableAutoTrim: true,
      },
      runSync: (opts) =>
        syncPastTrackAssets({
          ...opts,
          skipExisting: true,
          delayMs: 0,
          syncDossier: false,
          silent: true,
        }),
    });
  });

  it('rejects path traversal, nested paths, and absolute paths before any network fetch or file write', async () => {
    await assertPathTraversalRejected({
      dir: makeTempDir(),
      catalogFilename: 'pastTrackSources.json',
      unsafeFiles: ['../canary-pasttrack-traversal.jpg', 'subdir/test.jpg', '/tmp/test.jpg'],
      canaryFilename: 'canary-pasttrack-traversal.jpg',
      buildCatalogEntry: (unsafeFile) => ({
        resourceId: '88888',
        file: unsafeFile,
        caption: 'Traversal test',
        alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
        category: 'Historic Photographs',
        source: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
        archiveRef: 'Past Track 88888',
        date: 'October 1964',
        creator: 'Bert Bentley',
        license: 'Private archive copy (attributed)',
        sourceUrl: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=88888',
      }),
      runSync: (opts) =>
        syncPastTrackAssets({
          ...opts,
          delayMs: 0,
          syncDossier: false,
          silent: true,
        }),
    });
  });

  it('aborts and cancels oversized streaming responses early in downloadPastTrackImage', async () => {
    const dir = makeTempDir();
    const tmpOut = path.join(dir, 'pasttrack_oversized.jpg');
    const { mockFetch, state } = createOversizedStreamFetch();

    await expect(
      downloadPastTrackImage(
        'https://cdn.staffordshire.gov.uk/pasttrack/test-oversized.jpg',
        tmpOut,
        mockFetch,
        { maxBytes: 1024 }
      )
    ).rejects.toThrow(/exceeds maximum allowed/i);

    expect(state.bytesRead).toBeLessThanOrEqual(2048);
    expect(state.cancelled).toBe(true);
    expect(fs.existsSync(tmpOut)).toBe(false);
  });

  it('syncs catalog items with bounded concurrency while preserving deterministic manifest order', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const jpegBuffer = await createTestJpegBuffer({
      width: 12,
      height: 12,
      background: { r: 90, g: 100, b: 110 },
    });

    const items = [1, 2, 3, 4, 5, 6].map((n) => ({
      resourceId: String(10000 + n),
      file: `pasttrack_1964_item_${n}.jpg`,
      caption: `Past Track item ${n}`,
      alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
      category: 'Historic Photographs',
      source: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
      archiveRef: `Past Track ${10000 + n}`,
      date: 'October 1964',
      creator: 'Bert Bentley',
      license: 'Private archive copy (attributed)',
      sourceUrl: `https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=${10000 + n}`,
    }));

    const catalogPath = path.join(dir, 'pastTrackSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');
    fs.writeFileSync(catalogPath, JSON.stringify(items));
    fs.writeFileSync(manifestPath, JSON.stringify([]));

    let active = 0;
    let peakActive = 0;
    const delayedFetch = async (url) => {
      active += 1;
      peakActive = Math.max(peakActive, active);
      await new Promise((resolve) => setTimeout(resolve, 25));
      active -= 1;
      if (url.includes('Details.aspx')) {
        const id = url.split('ResourceID=')[1];
        return new Response(
          `<meta property="og:image" content="https://cdn.staffordshire.gov.uk/pasttrack/${id}.jpg" />`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        );
      }
      return new Response(jpegBuffer, { status: 200 });
    };

    const startSerial = Date.now();
    await syncPastTrackAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: delayedFetch,
      concurrency: 1,
      delayMs: 0,
      syncDossier: false,
      silent: true,
    });
    const serialMs = Date.now() - startSerial;

    active = 0;
    peakActive = 0;
    fs.writeFileSync(manifestPath, JSON.stringify([]));
    const startParallel = Date.now();
    const parallelRes = await syncPastTrackAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: delayedFetch,
      concurrency: 3,
      delayMs: 0,
      syncDossier: false,
      silent: true,
    });
    const parallelMs = Date.now() - startParallel;

    expect(peakActive).toBeLessThanOrEqual(3);
    expect(peakActive).toBeGreaterThan(1);
    expect(parallelMs).toBeLessThan(serialMs);
    expect(parallelRes.manifest.map((e) => e.file)).toEqual(items.map((i) => i.file));
  });
});
