// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  GRANDFATHERED_SPEECH_HYGIENE_TRACKS,
  validateAudioManifest,
  validateAudioNarrationScriptHygiene,
  validateDocDerivativeSubCounts,
  validateDocImageCountMentions,
  validateGalleryMetadataHygiene,
  validateLandingHeroMedia,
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

  it('flags broken on-Trent prefixes, truncated alts, synthetic 1 January dates, and Commons filename-year mismatches', () => {
    const errors = [];
    const addError = (msg) => errors.push(msg);

    validateGalleryMetadataHygiene(
      {
        file: 'pasttrack_sample_123.jpg',
        date: '1 January 2004',
        caption: 'Sample Past Track view',
        alt: 'on-Trent - First complete sentence. This second sentence is cut off mid',
      },
      addError
    );
    validateGalleryMetadataHygiene(
      {
        file: 'pasttrack_artist_456.jpg',
        date: '1846',
        caption: 'Drawing of church',
        alt: 'View of tower and nave. Artist:',
      },
      addError
    );
    validateGalleryMetadataHygiene(
      {
        file: 'commons_2008_sample_view.jpg',
        date: '22 September 2023',
        caption: 'Sample Commons photograph',
        alt: '2023 photograph of sample site',
      },
      addError
    );

    expect(errors.some((e) => e.includes('broken leading "on-Trent" prefix'))).toBe(true);
    expect(errors.some((e) => e.includes('truncated mid-clause'))).toBe(true);
    expect(errors.some((e) => e.includes('synthetic "1 January YYYY"'))).toBe(true);
    expect(errors.some((e) => e.includes('dangling label or truncated scale clause'))).toBe(true);
    expect(errors.some((e) => e.includes('Commons filename year 2008 contradicts date'))).toBe(
      true
    );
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
              male: {
                src: '/audio/male/t.mp3',
                durationSec: 10,
                segments: [{ startSec: 0, endSec: 10 }],
              },
              female: {
                src: '/audio/female/t.mp3',
                durationSec: 10,
                segments: [{ startSec: 0, endSec: 10 }],
              },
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

  it('rejects omitted/empty segments, negative or non-finite timestamps, and orphan MP3s anywhere under public/audio/', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-audio-hardened-'));
    try {
      const audioDir = path.join(tmpDir, 'audio');
      fs.mkdirSync(path.join(audioDir, 'male'), { recursive: true });
      fs.mkdirSync(path.join(audioDir, 'female'), { recursive: true });
      fs.mkdirSync(path.join(audioDir, 'extra-subdir'), { recursive: true });
      fs.writeFileSync(path.join(audioDir, 'male', 'a.mp3'), Buffer.from('not-an-mp3-placeholder'));
      fs.writeFileSync(
        path.join(audioDir, 'female', 'a.mp3'),
        Buffer.from('not-an-mp3-placeholder')
      );
      fs.writeFileSync(path.join(audioDir, 'male', 'b.mp3'), Buffer.from('not-an-mp3-placeholder'));
      fs.writeFileSync(
        path.join(audioDir, 'female', 'b.mp3'),
        Buffer.from('not-an-mp3-placeholder')
      );
      // Stray orphan MP3s at root and in unexpected subdirectory
      fs.writeFileSync(path.join(audioDir, 'stray-root.mp3'), Buffer.from('ID3'));
      fs.writeFileSync(path.join(audioDir, 'extra-subdir', 'stray-sub.mp3'), Buffer.from('ID3'));

      const manifestPath = path.join(tmpDir, 'audioManifest.json');
      fs.writeFileSync(
        manifestPath,
        JSON.stringify({
          version: 3,
          tracks: {
            'story:omitted-and-empty': {
              male: { src: '/audio/male/a.mp3', durationSec: 10 },
              female: { src: '/audio/female/a.mp3', durationSec: 10, segments: [] },
            },
            'story:bad-timestamps': {
              male: {
                src: '/audio/male/b.mp3',
                durationSec: 10,
                segments: [{ startSec: -1, endSec: 5 }],
              },
              female: {
                src: '/audio/female/b.mp3',
                durationSec: 10,
                segments: [{ startSec: null, endSec: 5 }],
              },
            },
          },
        })
      );

      const errors = [];
      validateAudioManifest({
        audioManifestPath: manifestPath,
        publicAudioDir: audioDir,
        addError: (msg) => errors.push(msg),
      });

      expect(
        errors.some(
          (e) =>
            e.includes('story:omitted-and-empty.male') &&
            e.includes('missing or empty segments array')
        )
      ).toBe(true);
      expect(
        errors.some(
          (e) =>
            e.includes('story:omitted-and-empty.female') &&
            e.includes('missing or empty segments array')
        )
      ).toBe(true);
      expect(
        errors.some(
          (e) =>
            e.includes('story:bad-timestamps.male.segments[0]') &&
            e.includes('non-monotonic or out-of-range timestamps')
        )
      ).toBe(true);
      expect(
        errors.some(
          (e) =>
            e.includes('story:bad-timestamps.female.segments[0]') &&
            e.includes('non-monotonic or out-of-range timestamps')
        )
      ).toBe(true);
      expect(errors.some((e) => e.includes('public/audio/stray-root.mp3'))).toBe(true);
      expect(errors.some((e) => e.includes('public/audio/extra-subdir/stray-sub.mp3'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates landingHeroMedia.json parity against STORY_SUMMARY_BASES[0], imageManifest, and hydrated imageVariants', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-landing-hero-'));
    try {
      const landingHeroPath = path.join(tmpDir, 'landingHeroMedia.json');
      const expectedFile = 'hero_story.jpg';
      const expectedVariant = {
        width: 800,
        height: 500,
        profile: 'photo',
        full: '/images/optimized/hero_story.full.webp',
        avif: { full: '/images/optimized/hero_story.full.avif' },
      };
      const manifestByFile = new Map([
        [expectedFile, { file: expectedFile, alt: 'Canonical alt' }],
      ]);
      const variantsMap = { [expectedFile]: expectedVariant };

      // Clean case
      fs.writeFileSync(
        landingHeroPath,
        JSON.stringify({ file: expectedFile, alt: 'Canonical alt', variant: expectedVariant })
      );
      const cleanErrors = [];
      validateLandingHeroMedia({
        landingHeroMediaPath: landingHeroPath,
        expectedHeroFile: expectedFile,
        manifestByFile,
        variantsMap,
        addError: (msg) => cleanErrors.push(msg),
      });
      expect(cleanErrors).toEqual([]);

      // Drift case (stale file, alt, and variant)
      fs.writeFileSync(
        landingHeroPath,
        JSON.stringify({
          file: 'wrong_hero.jpg',
          alt: 'Stale alt',
          variant: { ...expectedVariant, width: 640 },
        })
      );
      const driftErrors = [];
      validateLandingHeroMedia({
        landingHeroMediaPath: landingHeroPath,
        expectedHeroFile: expectedFile,
        manifestByFile,
        variantsMap,
        addError: (msg) => driftErrors.push(msg),
      });
      expect(driftErrors.some((e) => e.includes('does not match configured landing hero'))).toBe(
        true
      );
      expect(driftErrors.some((e) => e.includes('alt is out of sync'))).toBe(true);
      expect(driftErrors.some((e) => e.includes('variant is out of sync'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects mismatched male/female audio revisions and narration script segment-count drift', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-audio-rev-'));
    try {
      const publicAudioDir = path.join(tmpDir, 'audio');
      fs.mkdirSync(path.join(publicAudioDir, 'male'), { recursive: true });
      fs.mkdirSync(path.join(publicAudioDir, 'female'), { recursive: true });
      fs.writeFileSync(path.join(publicAudioDir, 'male', 'demo.mp3'), 'ID3', 'utf8');
      fs.writeFileSync(path.join(publicAudioDir, 'female', 'demo.mp3'), 'ID3', 'utf8');

      const audioManifestPath = path.join(tmpDir, 'audioManifest.json');
      const scriptsPath = path.join(tmpDir, 'audioNarrationScripts.json');
      fs.writeFileSync(
        audioManifestPath,
        JSON.stringify({
          version: 4,
          tracks: {
            'story:demo': {
              male: {
                src: '/audio/male/demo.mp3',
                durationSec: 2,
                revision: 2,
                segments: [{ startSec: 0, endSec: 2 }],
              },
              female: {
                src: '/audio/female/demo.mp3',
                durationSec: 2,
                revision: 3,
                segments: [{ startSec: 0, endSec: 2 }],
              },
            },
          },
        }),
        'utf8'
      );
      fs.writeFileSync(
        scriptsPath,
        JSON.stringify({
          version: 1,
          tracks: {
            'story:demo': {
              slug: 'demo',
              segments: ['Intro.', 'Paragraph 1.'],
            },
          },
        }),
        'utf8'
      );

      const errors = [];
      validateAudioManifest({
        audioManifestPath,
        publicAudioDir,
        audioNarrationScriptsPath: scriptsPath,
        addError: (msg) => errors.push(msg),
      });

      expect(
        errors.some((e) => e.includes('male revision (2) does not match female revision (3)'))
      ).toBe(true);
      expect(
        errors.some((e) =>
          e.includes('segment count (1) does not match src/data/audioNarrationScripts.json (2)')
        )
      ).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects empty () parentheses in caption and alt metadata', () => {
    const errors = [];
    validateGalleryMetadataHygiene(
      {
        file: 'pasttrack_1930_demo_123.jpg',
        date: '1930–1935',
        caption: 'Spout Lane, Baddeley Edge () — Staffordshire Past Track (123)',
        alt: 'Archival photograph () showing Spout Lane.',
      },
      (msg) => errors.push(msg)
    );
    expect(errors.some((e) => e.includes('empty parentheses "()" in caption'))).toBe(true);
    expect(errors.some((e) => e.includes('empty parentheses "()" in alt'))).toBe(true);
  });

  it('enforces Chatterbox provenance tags when a grandfathered track bumps revision or omits revision', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-gf-rev-'));
    try {
      const publicAudioDir = path.join(tmpDir, 'audio');
      fs.mkdirSync(path.join(publicAudioDir, 'male'), { recursive: true });
      fs.mkdirSync(path.join(publicAudioDir, 'female'), { recursive: true });
      // Minimal valid MPEG-2 Layer 3 64kbps 24kHz mono frame (header 0xFF 0xF3 0x84 0xC0, frame size 192 bytes)
      const frame = Buffer.alloc(192, 0);
      frame[0] = 0xff;
      frame[1] = 0xf3;
      frame[2] = 0x84;
      frame[3] = 0xc0;
      const mp3Buf = Buffer.concat(Array.from({ length: 42 }, () => frame)); // ~1.008s
      fs.writeFileSync(path.join(publicAudioDir, 'male', 'gf.mp3'), mp3Buf);
      fs.writeFileSync(path.join(publicAudioDir, 'female', 'gf.mp3'), mp3Buf);

      const gfTrackId = 'guided:chronological-era:tour-1840-turnpike-tithe';
      const audioManifestPath = path.join(tmpDir, 'audioManifest.json');

      // At pinned revision 2, untagged grandfathered track passes provenance check
      fs.writeFileSync(
        audioManifestPath,
        JSON.stringify({
          version: 5,
          tracks: {
            [gfTrackId]: {
              male: {
                src: '/audio/male/gf.mp3',
                durationSec: 1.01,
                revision: 2,
                segments: [{ startSec: 0, endSec: 1.01 }],
              },
              female: {
                src: '/audio/female/gf.mp3',
                durationSec: 1.01,
                revision: 2,
                segments: [{ startSec: 0, endSec: 1.01 }],
              },
            },
          },
        }),
        'utf8'
      );
      const pinnedErrors = [];
      validateAudioManifest({
        audioManifestPath,
        publicAudioDir,
        addError: (msg) => pinnedErrors.push(msg),
      });
      expect(
        pinnedErrors.some((e) => e.includes('missing Chatterbox-Turbo v5 provenance tag'))
      ).toBe(false);

      // Bumped revision (3 > maxRevision 2) must require provenance tag
      fs.writeFileSync(
        audioManifestPath,
        JSON.stringify({
          version: 5,
          tracks: {
            [gfTrackId]: {
              male: {
                src: '/audio/male/gf.mp3',
                durationSec: 1.01,
                revision: 3,
                segments: [{ startSec: 0, endSec: 1.01 }],
              },
              female: {
                src: '/audio/female/gf.mp3',
                durationSec: 1.01,
                revision: 3,
                segments: [{ startSec: 0, endSec: 1.01 }],
              },
            },
          },
        }),
        'utf8'
      );
      const bumpedErrors = [];
      validateAudioManifest({
        audioManifestPath,
        publicAudioDir,
        addError: (msg) => bumpedErrors.push(msg),
      });
      expect(
        bumpedErrors.some((e) => e.includes('missing Chatterbox-Turbo v5 provenance tag'))
      ).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('keeps GRANDFATHERED_SPEECH_HYGIENE_TRACKS empty and enforces speech hygiene on all story tracks', () => {
    expect(GRANDFATHERED_SPEECH_HYGIENE_TRACKS.size).toBe(0);
    const errors = [];
    validateAudioNarrationScriptHygiene({
      trackId: 'story:steam-trains-down-the-road',
      segments: ['Bucknall-cum-Bagnall parish 962’s John H. Davis catalogue reference.'],
      addError: (msg) => errors.push(msg),
    });
    expect(errors.length).toBeGreaterThanOrEqual(4);
    expect(errors.some((e) => e.includes('raw Latin "-cum-"'))).toBe(true);
    expect(errors.some((e) => e.includes('numeric possessive'))).toBe(true);
    expect(errors.some((e) => e.includes('middle-initial period'))).toBe(true);
    expect(errors.some((e) => e.includes('catalogue meta-talk'))).toBe(true);
  });

  it('reads landing hero filename dynamically from landingHeroMedia.json without dead w640/w1600 keys or empty VERIFIED_JAN_1_FILES', () => {
    const scriptSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, 'check-assets.mjs'),
      'utf8'
    );
    expect(scriptSrc).not.toContain('VERIFIED_JAN_1_FILES');
    expect(scriptSrc).not.toContain('landingAvif.w640');
    expect(scriptSrc).not.toContain('landingAvif.w1600');
    expect(scriptSrc).toContain('JSON.parse(fs.readFileSync(LANDING_HERO_MEDIA_PATH');
  });
});
