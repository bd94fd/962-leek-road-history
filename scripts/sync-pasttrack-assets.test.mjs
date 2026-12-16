import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  ALLOWED_CDN_HOSTS,
  ALLOWED_PAGE_HOSTS,
  extractOgImageUrl,
  syncPastTrackAssets,
  validatePastTrackUrl,
} from './sync-pasttrack-assets.mjs';

describe('scripts/sync-pasttrack-assets.mjs', () => {
  it('validates allowed HTTPS hosts and rejects watermarked or off-host URLs', () => {
    expect(
      validatePastTrackUrl(
        '//cdn.staffordshire.gov.uk/pasttrack/204/247/Resource/38578-0.jpg',
        ALLOWED_CDN_HOSTS
      )
    ).toBe('https://cdn.staffordshire.gov.uk/pasttrack/204/247/Resource/38578-0.jpg');

    expect(
      validatePastTrackUrl(
        'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38578',
        ALLOWED_PAGE_HOSTS
      )
    ).toBe('https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38578');

    expect(() =>
      validatePastTrackUrl(
        'https://cdn.staffordshire.gov.uk/pasttrack/204/247/WaterMark/38578-0.jpg',
        ALLOWED_CDN_HOSTS
      )
    ).toThrow(/watermarked/i);

    expect(() =>
      validatePastTrackUrl('https://evil.example.com/38578-0.jpg', ALLOWED_CDN_HOSTS)
    ).toThrow(/Disallowed host/i);
  });

  it('extracts unwatermarked og:image URLs from Past Track Details HTML', () => {
    const html = `
      <html><head>
        <meta property="og:image" content="//cdn.staffordshire.gov.uk/pasttrack/204/249/Resource/38852-0.jpg" />
      </head></html>
    `;
    expect(extractOgImageUrl(html)).toBe(
      'https://cdn.staffordshire.gov.uk/pasttrack/204/249/Resource/38852-0.jpg'
    );
  });

  it('syncs catalog entries into public/images and merges cleanly into imageManifest.json', async () => {
    const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'pasttrack-sync-'));
    try {
      const catalogPath = path.join(tmpDir, 'pastTrackSources.json');
      const manifestPath = path.join(tmpDir, 'imageManifest.json');
      const publicImagesDir = path.join(tmpDir, 'images');

      await fs.promises.writeFile(
        catalogPath,
        JSON.stringify([
          {
            resourceId: '38578',
            file: 'pasttrack_1963_goodwin_foundry_38578.jpg',
            caption: 'September 1963 Bert Bentley view of Goodwin Engineering works (38578)',
            alt: 'Monochrome 1963 Bert Bentley photograph of Goodwin Engineering works and foundry on Ivy House Road, Hanley',
            category: 'Historic Photographs',
            archiveRef: 'Past Track 38578 (SD1480/174-18)',
            sourceId: 'pasttrack_38578',
            date: 'September 1963',
            creator: 'Bert Bentley',
            license: 'Private archive copy (attributed)',
            sourceUrl: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38578',
          },
        ])
      );
      await fs.promises.writeFile(manifestPath, '[]');

      const fakeJpeg = await sharp({
        create: { width: 16, height: 12, channels: 3, background: { r: 80, g: 80, b: 80 } },
      })
        .jpeg()
        .toBuffer();

      const fakeFetch = async (url) => {
        if (url.includes('Details.aspx')) {
          return new Response(
            '<meta property="og:image" content="//cdn.staffordshire.gov.uk/pasttrack/204/247/Resource/38578-0.jpg" />',
            { status: 200, headers: { 'content-type': 'text/html' } }
          );
        }
        return new Response(fakeJpeg, { status: 200, headers: { 'content-type': 'image/jpeg' } });
      };

      const result = await syncPastTrackAssets({
        catalogPath,
        manifestPath,
        publicImagesDir,
        fetchImpl: fakeFetch,
        delayMs: 0,
        syncDossier: false,
        silent: true,
      });

      expect(result.syncedCount).toBe(1);
      expect(result.manifest).toHaveLength(1);
      expect(result.manifest[0].file).toBe('pasttrack_1963_goodwin_foundry_38578.jpg');
      expect(
        fs.existsSync(path.join(publicImagesDir, 'pasttrack_1963_goodwin_foundry_38578.jpg'))
      ).toBe(true);
    } finally {
      await fs.promises.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
