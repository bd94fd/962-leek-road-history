// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import {
  isApprovedLicense,
  isRawCatalogCreator,
  normalizeCreator,
  normalizeLicense,
  normalizeLicenseUrl,
  queryCommonsImageInfoBatch,
  syncCommonsAssets,
} from './sync-commons-assets.mjs';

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

  it('falls back to clean creatorFallback for raw library catalog strings under 140 chars and omits licenseUrl for Public domain / CC0', async () => {
    expect(isRawCatalogCreator('[Stevens, Henry] - Draughtsman')).toBe(true);
    expect(
      isRawCatalogCreator(
        'Greenwood, Charles Greenwood, John, 1791-1867 J. & C. Walker (Firm) Walker, John, 1786-1873 Creighton, Richard Neele, Josiah'
      )
    ).toBe(true);
    expect(isRawCatalogCreator('Henry Stevens (Draughtsman)')).toBe(false);
    expect(isRawCatalogCreator('Charles & John Greenwood and J. & C. Walker')).toBe(false);

    expect(normalizeCreator('[Stevens, Henry] - Draughtsman', 'Henry Stevens (Draughtsman)')).toBe(
      'Henry Stevens (Draughtsman)'
    );
    expect(
      normalizeCreator(
        'Greenwood, Charles Greenwood, John, 1791-1867 J. & C. Walker (Firm) Walker, John, 1786-1873 Creighton, Richard Neele, Josiah',
        'Charles & John Greenwood and J. & C. Walker'
      )
    ).toBe('Charles & John Greenwood and J. & C. Walker');

    expect(
      normalizeLicenseUrl(
        'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
        undefined,
        'Public domain'
      )
    ).toBeUndefined();
    expect(
      normalizeLicenseUrl('https://creativecommons.org/licenses/by/4.0/', undefined, 'CC BY 4.0')
    ).toBe('https://creativecommons.org/licenses/by/4.0/');

    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const jpegBuffer = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 100, g: 110, b: 120 } },
    })
      .jpeg()
      .toBuffer();

    const catalogPath = path.join(dir, 'commonsSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');

    fs.writeFileSync(
      catalogPath,
      JSON.stringify([
        {
          file: 'commons_test_catalog_pd.jpg',
          commonsTitle: 'File:Test_Catalog_PD.jpg',
          caption: 'Historic map test entry',
          alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
          category: 'Maps & Aerials',
          source: 'British Library / Wikimedia Commons',
          archiveRef: 'Commons Test PD 1',
          sourceId: 'commons_test_catalog_pd',
          dateFallback: '1837',
          creatorFallback: 'Henry Stevens (Draughtsman)',
          licenseFallback: 'Public domain',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test_Catalog_PD.jpg',
        },
      ])
    );
    fs.writeFileSync(manifestPath, JSON.stringify([]));

    const mockFetch = async (url) => {
      if (url.startsWith('https://commons.wikimedia.org/w/api.php')) {
        return new Response(
          JSON.stringify({
            query: {
              pages: [
                {
                  title: 'File:Test_Catalog_PD.jpg',
                  imageinfo: [
                    {
                      url: 'https://upload.wikimedia.org/wikipedia/commons/test-pd.jpg',
                      extmetadata: {
                        LicenseShortName: { value: 'CC0' },
                        LicenseUrl: {
                          value: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
                        },
                        Artist: { value: '[Stevens, Henry] - Draughtsman' },
                        DateTimeOriginal: { value: '1837' },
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
      if (url === 'https://upload.wikimedia.org/wikipedia/commons/test-pd.jpg') {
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

    const synced = result.manifest[0];
    expect(synced.creator).toBe('Henry Stevens (Draughtsman)');
    expect(synced.license).toBe('Public domain');
    expect(synced.licenseUrl).toBeUndefined();
    expect(synced.sourceId).toBe('commons_test_catalog_pd');
  });

  it('rejects path traversal, nested paths, and absolute paths before any network fetch or file write', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });
    const manifestPath = path.join(dir, 'imageManifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify([]));

    let fetchCalls = 0;
    const mockFetch = async () => {
      fetchCalls += 1;
      throw new Error('fetch should not be called for invalid filenames');
    };

    for (const unsafeFile of [
      '../canary-commons-traversal.jpg',
      'subdir/test.jpg',
      '/tmp/test.jpg',
    ]) {
      const catalogPath = path.join(dir, 'commonsSources.json');
      fs.writeFileSync(
        catalogPath,
        JSON.stringify([
          {
            file: unsafeFile,
            commonsTitle: 'File:Traversal.jpg',
            caption: 'Traversal test',
            alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'Commons Traversal',
            dateFallback: '1964',
            creatorFallback: 'Test Creator',
            licenseFallback: 'Public domain',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Traversal.jpg',
          },
        ])
      );

      await expect(
        syncCommonsAssets({
          catalogPath,
          manifestPath,
          publicImagesDir: imagesDir,
          fetchImpl: mockFetch,
          skipExisting: false,
          syncDossier: false,
          silent: true,
        })
      ).rejects.toThrow(/Unsafe asset filename|Invalid asset filename/i);
    }

    expect(fetchCalls).toBe(0);
    expect(fs.existsSync(path.join(dir, 'canary-commons-traversal.jpg'))).toBe(false);
  });

  it('fetches MediaWiki metadata chunks concurrently and preserves deterministic requested-title order', async () => {
    const titles = ['File:A.jpg', 'File:B.jpg', 'File:C.jpg', 'File:D.jpg', 'File:E.jpg'];
    let inFlight = 0;
    let maxInFlight = 0;

    const mockFetch = async (url) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      const parsed = new URL(url);
      const chunkTitles = (parsed.searchParams.get('titles') ?? '').split('|');
      await new Promise((resolve) => setTimeout(resolve, 15));
      inFlight -= 1;
      return new Response(
        JSON.stringify({
          query: {
            pages: chunkTitles.map((title) => ({
              title,
              imageinfo: [{ url: `https://upload.wikimedia.org/wikipedia/commons/${title}` }],
            })),
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    };

    const result = await queryCommonsImageInfoBatch(titles, {
      fetchImpl: mockFetch,
      chunkSize: 2,
      concurrency: 3,
    });

    expect(maxInFlight).toBeGreaterThan(1);
    expect([...result.keys()]).toEqual(titles);
    for (const title of titles) {
      expect(result.get(title)?.url).toBe(
        `https://upload.wikimedia.org/wikipedia/commons/${title}`
      );
    }
  });

  it('downloads missing assets concurrently in skipExisting mode without fixed 500ms sleeps while preserving catalog order', async () => {
    const dir = makeTempDir();
    const imagesDir = path.join(dir, 'images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const jpegBuffer = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 80, g: 90, b: 100 } },
    })
      .jpeg()
      .toBuffer();

    const catalog = [1, 2, 3, 4].map((idx) => ({
      file: `commons_concurrent_${idx}.jpg`,
      commonsTitle: `File:Concurrent_${idx}.jpg`,
      caption: `Concurrent test ${idx}`,
      alt: 'Detailed archival alt description exceeding forty characters for schema compliance',
      category: 'Historic Photographs',
      source: 'Wikimedia Commons',
      archiveRef: `Commons Concurrent ${idx}`,
      dateFallback: '1964',
      creatorFallback: 'Test Creator',
      licenseFallback: 'Public domain',
      sourceUrl: `https://commons.wikimedia.org/wiki/File:Concurrent_${idx}.jpg`,
    }));

    const catalogPath = path.join(dir, 'commonsSources.json');
    const manifestPath = path.join(dir, 'imageManifest.json');
    fs.writeFileSync(catalogPath, JSON.stringify(catalog));
    fs.writeFileSync(manifestPath, JSON.stringify([]));

    let activeDownloads = 0;
    let maxActiveDownloads = 0;

    const mockFetch = async (url) => {
      if (url.startsWith('https://commons.wikimedia.org/w/api.php')) {
        return new Response(
          JSON.stringify({
            query: {
              pages: catalog.map((item) => ({
                title: item.commonsTitle,
                imageinfo: [
                  {
                    url: `https://upload.wikimedia.org/wikipedia/commons/${item.file}`,
                    extmetadata: {
                      LicenseShortName: { value: 'Public domain' },
                      Artist: { value: 'Test Creator' },
                      DateTimeOriginal: { value: '1964' },
                    },
                  },
                ],
              })),
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      activeDownloads += 1;
      maxActiveDownloads = Math.max(maxActiveDownloads, activeDownloads);
      await new Promise((resolve) => setTimeout(resolve, 15));
      activeDownloads -= 1;
      return new Response(jpegBuffer, { status: 200 });
    };

    const startMs = Date.now();
    const result = await syncCommonsAssets({
      catalogPath,
      manifestPath,
      publicImagesDir: imagesDir,
      fetchImpl: mockFetch,
      skipExisting: true,
      syncDossier: false,
      silent: true,
    });
    const elapsedMs = Date.now() - startMs;

    expect(maxActiveDownloads).toBeGreaterThan(1);
    expect(elapsedMs).toBeLessThan(450);
    expect(result.syncedCount).toBe(4);
    expect(result.manifest.map((entry) => entry.file)).toEqual(catalog.map((item) => item.file));
  });
});
