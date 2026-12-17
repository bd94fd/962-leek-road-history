import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { isApprovedLicense, normalizeLicense, syncCommonsAssets } from './sync-commons-assets.mjs';

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-commons-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('sync-commons-assets', () => {
  it('normalizes CC BY 2.0, CC BY 3.0, and CC BY-SA 3.0 licences to schema-valid names', () => {
    expect(isApprovedLicense('CC BY 2.0')).toBe(true);
    expect(isApprovedLicense('CC BY 3.0')).toBe(true);
    expect(isApprovedLicense('CC BY-SA 3.0')).toBe(true);
    expect(normalizeLicense('CC BY 2.0')).toBe('CC BY 2.0');
    expect(normalizeLicense('CC-BY 3.0 Unported')).toBe('CC BY 3.0');
    expect(normalizeLicense('CC BY-SA 3.0')).toBe('CC BY-SA 3.0');
  });

  it('preserves curated focalPosition, disableAutoTrim, sourceId, and category during manifest merge', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const jpegBuffer = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 120, g: 130, b: 140 } },
    })
      .jpeg()
      .toBuffer();

    const catalogPath = path.join(dir, 'commonsSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');

    fs.writeFileSync(
      catalogPath,
      JSON.stringify([
        {
          file: 'commons_test_sample.jpg',
          commonsTitle: 'File:Test_Sample.jpg',
          caption: 'Updated caption',
          alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
          category: 'Historic Photographs',
          source: 'Wikimedia Commons',
          archiveRef: 'Commons Test 1',
          dateFallback: '1964',
          creatorFallback: 'Test Creator',
          licenseFallback: 'CC BY 3.0',
          licenseUrlFallback: 'https://creativecommons.org/licenses/by/3.0/',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test_Sample.jpg',
        },
      ])
    );

    fs.writeFileSync(
      manifestPath,
      JSON.stringify([
        {
          file: 'commons_test_sample.jpg',
          caption: 'Old caption',
          alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
          category: 'Maps & Aerials',
          source: 'Wikimedia Commons',
          archiveRef: 'Commons Test 1',
          sourceId: 'preserved_source_id',
          date: '1964',
          creator: 'Test Creator',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test_Sample.jpg',
          focalPosition: 'center 25%',
          disableAutoTrim: true,
        },
      ])
    );

    const mockFetch = async (url) => {
      if (url.startsWith('https://commons.wikimedia.org/w/api.php')) {
        return new Response(
          JSON.stringify({
            query: {
              pages: [
                {
                  title: 'File:Test_Sample.jpg',
                  imageinfo: [
                    {
                      url: 'https://upload.wikimedia.org/wikipedia/commons/test.jpg',
                      extmetadata: {
                        LicenseShortName: { value: 'CC BY 3.0' },
                        LicenseUrl: { value: 'https://creativecommons.org/licenses/by/3.0/' },
                        Artist: { value: 'Test Creator' },
                        DateTimeOriginal: { value: '1964' },
                      },
                    },
                  ],
                },
              ],
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      if (url === 'https://upload.wikimedia.org/wikipedia/commons/test.jpg') {
        return new Response(jpegBuffer, { status: 200 });
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    };

    const result = await syncCommonsAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: mockFetch,
      syncDossier: false,
      silent: true,
    });

    expect(result.syncedCount).toBe(1);
    const merged = result.manifest[0];
    expect(merged.license).toBe('CC BY 3.0');
    expect(merged.category).toBe('Maps & Aerials');
    expect(merged.sourceId).toBe('preserved_source_id');
    expect(merged.focalPosition).toBe('center 25%');
    expect(merged.disableAutoTrim).toBe(true);
  });
});
