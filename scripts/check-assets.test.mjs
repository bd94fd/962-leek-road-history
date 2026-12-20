import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  validateAudioManifest,
  validateDocDerivativeSubCounts,
  validateDocImageCountMentions,
  validateGalleryMetadataHygiene,
  validateSourceCatalog,
} from './check-assets.mjs';

describe('check-assets Wave 91 guardrails', () => {
  it('flags gallery metadata hygiene defects and passes clean entries', () => {
    const errors = [];
    const addError = (msg) => errors.push(msg);

    validateGalleryMetadataHygiene(
      {
        file: 'test_dirty.jpg',
        date: '22 September 2023',
        caption: 'Steam train recorded in 14 May 1962 from from Hanley (Commons:Old.jpg)',
        alt: '2008 archival or documentary photograph showing 2008 Canal canal view (ThePotteries.org photo_wk/066.htm)',
      },
      addError
    );

    expect(errors.some((e) => e.includes('recorded in <DD Month YYYY>'))).toBe(true);
    expect(errors.some((e) => e.includes('duplicate consecutive word "from from"'))).toBe(true);
    expect(errors.some((e) => e.includes('duplicate consecutive word "Canal canal"'))).toBe(true);
    expect(errors.some((e) => e.includes('duplicated leading year'))).toBe(true);
    expect(errors.some((e) => e.includes('contradicts date'))).toBe(true);
    expect(errors.some((e) => e.includes('raw filename or slug leaked in caption'))).toBe(true);
    expect(errors.some((e) => e.includes('raw filename or slug leaked in alt'))).toBe(true);

    const cleanErrors = [];
    validateGalleryMetadataHygiene(
      {
        file: 'test_clean.jpg',
        date: '22 September 2023',
        caption: 'Site of former Hanley Railway Station recorded on 22 September 2023',
        alt: '2023 documentary photograph of the former Hanley Railway Station site in Stoke-on-Trent',
      },
      (msg) => cleanErrors.push(msg)
    );
    expect(cleanErrors).toEqual([]);
  });

  it('catches unqualified stale image counts and WebP/AVIF derivative sub-counts in docs', () => {
    const errors = [];
    const addError = (msg) => errors.push(msg);

    validateDocImageCountMentions(
      'Archive has 1725 images and 3 small images.',
      'DESIGN.md',
      1748,
      addError
    );
    validateDocDerivativeSubCounts(
      'Responsive derivatives (8630 WebP and AVIF files: 4234 WebP + 4218 AVIF)',
      'AGENTS.md',
      4323,
      4307,
      addError
    );

    expect(errors).toContain('DESIGN.md: stale verified image count "1725 images" (expected 1748)');
    expect(errors).toContain('AGENTS.md: stale WebP derivative count "4234 WebP" (expected 4323)');
    expect(errors).toContain('AGENTS.md: stale AVIF derivative count "4218 AVIF" (expected 4307)');
    expect(errors.some((e) => e.includes('8630 WebP'))).toBe(false);
  });

  it('validates catalog caption/alt/source/category parity', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-cat-'));
    try {
      const catPath = path.join(tmpDir, 'crt.json');
      fs.writeFileSync(
        catPath,
        JSON.stringify([
          {
            file: 'crt_1941_test.jpg',
            date: '1941',
            creator: 'LMS',
            license: 'All rights reserved',
            archiveRef: 'D0901/18',
            sourceUrl: 'https://collections.canalrivertrust.org.uk/test',
            caption: 'Wrong caption',
            alt: 'Matching alt text description for canal subsidence plan',
            source: 'Canal & River Trust',
            category: 'Geology & Mining',
          },
        ])
      );
      const manifestEntry = {
        file: 'crt_1941_test.jpg',
        date: '1941',
        creator: 'LMS',
        license: 'All rights reserved',
        archiveRef: 'D0901/18',
        sourceUrl: 'https://collections.canalrivertrust.org.uk/test',
        caption: 'Right caption',
        alt: 'Matching alt text description for canal subsidence plan',
        source: 'Canal & River Trust',
        category: 'Maps & Aerials',
      };
      const errors = [];
      validateSourceCatalog({
        catalogPath: catPath,
        catalogRelPath: 'src/data/canalRiverTrustSources.json',
        duplicateFileLabel: 'duplicate',
        dateField: 'date',
        manifestPrefix: 'crt_',
        providerLabel: 'crt',
        manifestFiles: new Set(['crt_1941_test.jpg']),
        manifestByFile: new Map([['crt_1941_test.jpg', manifestEntry]]),
        parityFields: [
          { catalogField: 'caption', requireString: true },
          { catalogField: 'category', requireString: true },
        ],
        addError: (msg) => errors.push(msg),
      });
      expect(errors.some((e) => e.includes('caption "Wrong caption"'))).toBe(true);
      expect(errors.some((e) => e.includes('category "Geology & Mining"'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches audio manifest version mismatch against generate-audio-tours.py and sw.js', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-audio-'));
    try {
      const audioDir = path.join(tmpDir, 'audio');
      fs.mkdirSync(path.join(audioDir, 'male'), { recursive: true });
      fs.mkdirSync(path.join(audioDir, 'female'), { recursive: true });
      fs.writeFileSync(path.join(audioDir, 'male', 't.mp3'), Buffer.from('not-an-mp3-placeholder'));
      fs.writeFileSync(
        path.join(audioDir, 'female', 't.mp3'),
        Buffer.from('not-an-mp3-placeholder')
      );

      const manifestPath = path.join(tmpDir, 'audioManifest.json');
      fs.writeFileSync(
        manifestPath,
        JSON.stringify({
          version: 3,
          tracks: {
            'story:test': {
              male: { src: '/audio/male/t.mp3', durationSec: 10, segments: [] },
              female: { src: '/audio/female/t.mp3', durationSec: 10, segments: [] },
            },
          },
        })
      );
      const pyPath = path.join(tmpDir, 'generate-audio-tours.py');
      fs.writeFileSync(pyPath, 'MANIFEST_VERSION = 2\n');
      const swPath = path.join(tmpDir, 'sw.js');
      fs.writeFileSync(swPath, "const AUDIO_CACHE = 'bucknall-archive-audio-v2';\n");

      const errors = [];
      validateAudioManifest({
        audioManifestPath: manifestPath,
        publicAudioDir: audioDir,
        generateAudioScriptPath: pyPath,
        swPath,
        addError: (msg) => errors.push(msg),
      });
      expect(
        errors.some((e) =>
          e.includes('MANIFEST_VERSION=2 !== src/data/audioManifest.json version=3')
        )
      ).toBe(true);
      expect(errors.some((e) => e.includes('AUDIO_CACHE=v2 lags behind'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
