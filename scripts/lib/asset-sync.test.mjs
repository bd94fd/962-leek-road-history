// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { mergeAndWriteImageManifest } from './asset-sync.mjs';

describe('mergeAndWriteImageManifest', () => {
  it('preserves existing linkageScope alongside focalPosition and disableAutoTrim', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-sync-test-'));
    const manifestPath = path.join(tmpDir, 'imageManifest.json');
    try {
      const existingManifest = [
        {
          file: 'commons_test_plate.jpg',
          caption: 'Old caption',
          alt: 'Old alt description for test plate',
          date: '1984',
          source: 'Wikimedia Commons',
          category: 'Streetscapes & Views',
          sourceId: 'src_existing',
          focalPosition: '50% 25%',
          disableAutoTrim: true,
          linkageScope: 'corridor',
        },
      ];
      const incomingEntries = [
        {
          file: 'commons_test_plate.jpg',
          caption: 'Updated caption',
          alt: 'Updated alt description for test plate',
          date: '1984',
          source: 'Wikimedia Commons',
        },
      ];

      const { manifest } = await mergeAndWriteImageManifest(
        manifestPath,
        existingManifest,
        incomingEntries,
        { syncDossier: false }
      );

      expect(manifest).toHaveLength(1);
      expect(manifest[0]).toMatchObject({
        file: 'commons_test_plate.jpg',
        caption: 'Updated caption',
        category: 'Streetscapes & Views',
        sourceId: 'src_existing',
        focalPosition: '50% 25%',
        disableAutoTrim: true,
        linkageScope: 'corridor',
      });

      const written = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      expect(written[0].linkageScope).toBe('corridor');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('allows incoming linkageScope to override when explicitly supplied', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-sync-test-'));
    const manifestPath = path.join(tmpDir, 'imageManifest.json');
    try {
      const existingManifest = [
        {
          file: 'crt_test_plan.jpg',
          caption: 'Caldon Canal plan',
          alt: 'Caldon Canal subsidence plan',
          date: '1941',
          source: 'Canal & River Trust',
          linkageScope: 'corridor',
        },
      ];
      const incomingEntries = [
        {
          file: 'crt_test_plan.jpg',
          caption: 'Caldon Canal plan updated',
          alt: 'Caldon Canal subsidence plan updated',
          date: '1941',
          source: 'Canal & River Trust',
          linkageScope: 'landmark',
        },
      ];

      const { manifest } = await mergeAndWriteImageManifest(
        manifestPath,
        existingManifest,
        incomingEntries,
        { syncDossier: false }
      );

      expect(manifest[0].linkageScope).toBe('landmark');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
