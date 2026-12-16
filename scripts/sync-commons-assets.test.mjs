import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it, vi } from 'vitest';
import {
  ALLOWED_API_HOSTS,
  ALLOWED_IMAGE_HOSTS,
  downloadAndNormalizeImage,
  fetchWithRetry,
  MAX_INPUT_PIXELS,
  normalizeDate,
  normalizeLicenseUrl,
  readBoundedResponseBuffer,
  syncCommonsAssets,
  validateWikimediaUrl,
} from './sync-commons-assets.mjs';

describe('sync-commons-assets normalization helpers', () => {
  it('normalizes ISO YYYY-MM-DD dates in both rawDate and fallbackDate to UkArchivalDate', () => {
    expect(normalizeDate('2015-07-31 14:22:00', '2015')).toBe('31 July 2015');
    expect(normalizeDate('', '2019-06-14')).toBe('14 June 2019');
    expect(normalizeDate(undefined, '2011-06-10')).toBe('10 June 2011');
    expect(normalizeDate('1883-12-31', '1883–1894')).toBe('1883–1894');
    expect(normalizeDate('', 'c.1910')).toBe('c.1910');
  });

  it('canonicalizes open-licence URLs to https and consistent trailing slashes', () => {
    expect(normalizeLicenseUrl('http://creativecommons.org/licenses/by-sa/2.0', undefined)).toBe(
      'https://creativecommons.org/licenses/by-sa/2.0/'
    );
    expect(normalizeLicenseUrl('https://creativecommons.org/licenses/by-sa/4.0', undefined)).toBe(
      'https://creativecommons.org/licenses/by-sa/4.0/'
    );
    expect(
      normalizeLicenseUrl(
        'http://www.nationalarchives.gov.uk/doc/open-government-licence/version/1',
        undefined
      )
    ).toBe('https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/');
    expect(normalizeLicenseUrl('https://www.flickr.com/commons/usage', undefined)).toBe(
      'https://www.flickr.com/commons/usage/'
    );
    expect(normalizeLicenseUrl('https://www.openstreetmap.org/copyright/', undefined)).toBe(
      'https://www.openstreetmap.org/copyright'
    );
  });
});

describe('sync-commons-assets URL allowlist and redirect hardening', () => {
  it('accepts valid HTTPS Wikimedia URLs and rejects non-HTTPS or non-Wikimedia hosts', () => {
    expect(
      validateWikimediaUrl(
        'https://commons.wikimedia.org/w/api.php?action=query',
        ALLOWED_API_HOSTS
      )
    ).toBe('https://commons.wikimedia.org/w/api.php?action=query');
    expect(
      validateWikimediaUrl(
        'https://upload.wikimedia.org/wikipedia/commons/a/ab/Test.jpg',
        ALLOWED_IMAGE_HOSTS
      )
    ).toBe('https://upload.wikimedia.org/wikipedia/commons/a/ab/Test.jpg');

    expect(() =>
      validateWikimediaUrl('http://upload.wikimedia.org/test.jpg', ALLOWED_IMAGE_HOSTS)
    ).toThrow(/only https: is permitted/i);
    expect(() =>
      validateWikimediaUrl('http://127.0.0.1:8080/bomb.png', ALLOWED_IMAGE_HOSTS)
    ).toThrow(/only https: is permitted/i);
    expect(() => validateWikimediaUrl('https://example.com/evil.jpg', ALLOWED_IMAGE_HOSTS)).toThrow(
      /disallowed host/i
    );
    expect(() =>
      validateWikimediaUrl('https://user:pass@upload.wikimedia.org/test.jpg', ALLOWED_IMAGE_HOSTS)
    ).toThrow(/credentials/i);
  });

  it('rejects redirects to non-Wikimedia or non-HTTPS targets before calling fetch on them', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(null, {
          status: 302,
          headers: { location: 'http://127.0.0.1/internal.png' },
        })
    );

    await expect(
      fetchWithRetry('https://upload.wikimedia.org/wikipedia/commons/test.png', 2, fetchMock, {
        allowedHosts: ALLOWED_IMAGE_HOSTS,
      })
    ).rejects.toThrow(/only https: is permitted/i);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]?.redirect).toBe('manual');
  });

  it('rejects redirect chains exceeding maxRedirects', async () => {
    let hop = 0;
    const fetchMock = vi.fn(async () => {
      hop += 1;
      return new Response(null, {
        status: 302,
        headers: { location: `https://upload.wikimedia.org/hop-${hop}.png` },
      });
    });

    await expect(
      fetchWithRetry('https://upload.wikimedia.org/start.png', 1, fetchMock, {
        allowedHosts: ALLOWED_IMAGE_HOSTS,
        maxRedirects: 3,
      })
    ).rejects.toThrow(/exceeded maximum redirects/i);

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('follows valid HTTPS redirects within the Wikimedia allowlist', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { location: 'https://upload.wikimedia.org/final.png' },
        })
      )
      .mockResolvedValueOnce(new Response('ok', { status: 200 }));

    const res = await fetchWithRetry('https://upload.wikimedia.org/start.png', 1, fetchMock, {
      allowedHosts: ALLOWED_IMAGE_HOSTS,
    });
    expect(res.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('sync-commons-assets payload size and pixel decoding limits', () => {
  it('rejects responses whose Content-Length exceeds maxBytes', async () => {
    const res = new Response('small', {
      status: 200,
      headers: { 'content-length': '2048' },
    });

    await expect(readBoundedResponseBuffer(res, 1024)).rejects.toThrow(/content-length/i);
  });

  it('rejects chunked streaming responses without Content-Length when total bytes exceed maxBytes', async () => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(600));
        controller.enqueue(new Uint8Array(600));
        controller.close();
      },
    });
    const res = new Response(stream, { status: 200 });

    await expect(readBoundedResponseBuffer(res, 1024)).rejects.toThrow(/exceeds maximum allowed/i);
  });

  it('rejects a 16400x16400 decompression-bomb PNG exceeding MAX_INPUT_PIXELS', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-bomb-'));
    try {
      // Build a minimal valid PNG whose IHDR declares 16400x16400 (268,960,000 px > MAX_INPUT_PIXELS)
      const { crc32, deflateSync } = await import('node:zlib');
      const pngChunk = (type, data) => {
        const len = Buffer.alloc(4);
        len.writeUInt32BE(data.length, 0);
        const typeBuf = Buffer.from(type, 'ascii');
        const crcBuf = Buffer.alloc(4);
        crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])) >>> 0, 0);
        return Buffer.concat([len, typeBuf, data, crcBuf]);
      };
      const ihdrData = Buffer.alloc(13);
      ihdrData.writeUInt32BE(16400, 0); // width
      ihdrData.writeUInt32BE(16400, 4); // height
      ihdrData[8] = 8; // bit depth
      ihdrData[9] = 0; // color type grayscale
      const bombPng = Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        pngChunk('IHDR', ihdrData),
        pngChunk('IDAT', deflateSync(Buffer.alloc(16))),
        pngChunk('IEND', Buffer.alloc(0)),
      ]);

      const fetchMock = vi.fn(
        async () =>
          new Response(bombPng, {
            status: 200,
            headers: { 'content-type': 'image/png' },
          })
      );

      const outputPath = path.join(tmpDir, 'bomb.jpg');
      await expect(
        downloadAndNormalizeImage(
          'https://upload.wikimedia.org/wikipedia/commons/bomb.png',
          outputPath,
          fetchMock
        )
      ).rejects.toThrow(/pixel limit/i);

      expect(MAX_INPUT_PIXELS).toBe(268_402_689);
      expect(fs.existsSync(outputPath)).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('downloads and normalizes a valid HTTPS Wikimedia PNG into JPEG', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-valid-img-'));
    try {
      const validPng = await sharp({
        create: {
          width: 64,
          height: 48,
          channels: 3,
          background: { r: 160, g: 120, b: 90 },
        },
      })
        .png()
        .toBuffer();

      const fetchMock = vi.fn(
        async () =>
          new Response(validPng, {
            status: 200,
            headers: { 'content-type': 'image/png' },
          })
      );

      const outputPath = path.join(tmpDir, 'valid.jpg');
      const result = await downloadAndNormalizeImage(
        'https://upload.wikimedia.org/wikipedia/commons/valid.png',
        outputPath,
        fetchMock
      );

      expect(result.finalWidth).toBe(64);
      expect(result.finalHeight).toBe(48);
      expect(result.resized).toBe(false);
      expect(fs.existsSync(outputPath)).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('preserves existing sourceId and applies catalog sourceId during syncCommonsAssets merge', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'commons-sourceid-test-'));
    try {
      const catalogPath = path.join(tmpDir, 'commonsSources.json');
      const manifestPath = path.join(tmpDir, 'imageManifest.json');
      const publicImagesDir = path.join(tmpDir, 'images');

      const sampleJpeg = await sharp({
        create: { width: 32, height: 24, channels: 3, background: { r: 100, g: 120, b: 140 } },
      })
        .jpeg()
        .toBuffer();

      fs.writeFileSync(
        catalogPath,
        JSON.stringify([
          {
            file: 'commons_existing_source.jpg',
            commonsTitle: 'File:ExistingSource.jpg',
            caption: 'Existing source caption',
            alt: 'Existing source alt',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'Geograph 1001',
            dateFallback: '1962',
            licenseFallback: 'CC BY-SA 2.0',
            licenseUrlFallback: 'https://creativecommons.org/licenses/by-sa/2.0/',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:ExistingSource.jpg',
          },
          {
            file: 'commons_catalog_source.jpg',
            commonsTitle: 'File:CatalogSource.jpg',
            caption: 'Catalog source caption',
            alt: 'Catalog source alt',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'Geograph 1002',
            sourceId: 'commons_brooksbank_1962',
            dateFallback: '1962',
            licenseFallback: 'CC BY-SA 2.0',
            licenseUrlFallback: 'https://creativecommons.org/licenses/by-sa/2.0/',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:CatalogSource.jpg',
          },
        ]),
        'utf8'
      );

      fs.writeFileSync(
        manifestPath,
        JSON.stringify([
          {
            file: 'commons_existing_source.jpg',
            caption: 'Old caption',
            alt: 'Old alt',
            category: 'Historic Photographs',
            source: 'Wikimedia Commons',
            archiveRef: 'Geograph 1001',
            sourceId: 'preserved_existing_source_id',
            date: '1962',
            creator: 'Ben Brooksbank',
            license: 'CC BY-SA 2.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:ExistingSource.jpg',
          },
        ]),
        'utf8'
      );

      const fetchMock = vi.fn(async (input) => {
        const url = String(input);
        if (url.includes('/w/api.php')) {
          return new Response(
            JSON.stringify({
              query: {
                pages: [
                  {
                    title: 'File:ExistingSource.jpg',
                    imageinfo: [
                      {
                        url: 'https://upload.wikimedia.org/wikipedia/commons/existing.jpg',
                        extmetadata: {
                          LicenseShortName: { value: 'CC BY-SA 2.0' },
                          Artist: { value: 'Ben Brooksbank' },
                          DateTimeOriginal: { value: '1962-08-03' },
                        },
                      },
                    ],
                  },
                  {
                    title: 'File:CatalogSource.jpg',
                    imageinfo: [
                      {
                        url: 'https://upload.wikimedia.org/wikipedia/commons/catalog.jpg',
                        extmetadata: {
                          LicenseShortName: { value: 'CC BY-SA 2.0' },
                          Artist: { value: 'Ben Brooksbank' },
                          DateTimeOriginal: { value: '1962-08-03' },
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
        return new Response(sampleJpeg, { status: 200, headers: { 'content-type': 'image/jpeg' } });
      });

      const res = await syncCommonsAssets({
        catalogPath,
        manifestPath,
        publicImagesDir,
        fetchImpl: fetchMock,
        syncDossier: false,
        silent: true,
      });

      expect(res.syncedCount).toBe(2);
      const saved = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const existingEntry = saved.find((e) => e.file === 'commons_existing_source.jpg');
      const catalogEntry = saved.find((e) => e.file === 'commons_catalog_source.jpg');
      expect(existingEntry?.sourceId).toBe('preserved_existing_source_id');
      expect(catalogEntry?.sourceId).toBe('commons_brooksbank_1962');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
