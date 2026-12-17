// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { downloadPastTrackImage, syncPastTrackAssets } from './sync-pasttrack-assets.mjs';

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-pasttrack-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('sync-pasttrack-assets', () => {
  it('writes PNG bytes when outputPath ends in .png and JPEG bytes when ending in .jpg', async () => {
    const dir = makeTempDir();
    const jpegBuffer = await sharp({
      create: { width: 12, height: 12, channels: 3, background: { r: 80, g: 90, b: 100 } },
    })
      .jpeg()
      .toBuffer();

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
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const existingFile = path.join(imagesDir, 'pasttrack_1964_sample_99999.png');
    fs.writeFileSync(existingFile, Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

    const catalogPath = path.join(dir, 'pastTrackSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');

    fs.writeFileSync(
      catalogPath,
      JSON.stringify([
        {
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
      ])
    );

    fs.writeFileSync(
      manifestPath,
      JSON.stringify([
        {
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
      ])
    );

    let fetchCalls = 0;
    const mockFetch = async () => {
      fetchCalls += 1;
      throw new Error('fetch should not be called when skipExisting is true');
    };

    const result = await syncPastTrackAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: mockFetch,
      skipExisting: true,
      delayMs: 0,
      syncDossier: false,
      silent: true,
    });

    expect(fetchCalls).toBe(0);
    expect(result.syncedCount).toBe(1);
    const merged = result.manifest[0];
    expect(merged.category).toBe('Architecture & 962');
    expect(merged.sourceId).toBe('pasttrack_99999');
    expect(merged.focalPosition).toBe('center 30%');
    expect(merged.disableAutoTrim).toBe(true);
  });
});
