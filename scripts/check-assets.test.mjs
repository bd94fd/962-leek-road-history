// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  RETIRED_640W_FILE_RE,
  validateAudioManifest,
  validateDocImageCountMentions,
  validateImageLinkageScope,
  validateImageVariantDerivatives,
  validateSourceCatalog,
} from './check-assets.mjs';

const tempDirs = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-assets-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('validateSourceCatalog', () => {
  it('reports missing files, invalid JSON, and non-array payloads', () => {
    const dir = makeTempDir();
    const missingErrors = [];
    const missingCount = validateSourceCatalog({
      catalogPath: path.join(dir, 'missing.json'),
      catalogRelPath: 'src/data/missing.json',
      duplicateFileLabel: 'duplicate catalog entry',
      dateField: 'date',
      manifestPrefix: 'commons_',
      providerLabel: 'commons',
      manifestFiles: new Set(),
      manifestByFile: new Map(),
      parityFields: [],
      addError: (msg) => missingErrors.push(msg),
    });
    expect(missingCount).toBe(0);
    expect(missingErrors).toEqual(['Missing catalog file: src/data/missing.json']);

    const badJsonPath = path.join(dir, 'bad.json');
    fs.writeFileSync(badJsonPath, '{not json', 'utf8');
    const badJsonErrors = [];
    validateSourceCatalog({
      catalogPath: badJsonPath,
      catalogRelPath: 'src/data/bad.json',
      duplicateFileLabel: 'duplicate catalog entry',
      dateField: 'date',
      manifestPrefix: 'commons_',
      providerLabel: 'commons',
      manifestFiles: new Set(),
      manifestByFile: new Map(),
      parityFields: [],
      addError: (msg) => badJsonErrors.push(msg),
    });
    expect(badJsonErrors[0]).toMatch(/^Failed to read\/parse src\/data\/bad\.json:/);

    const objectJsonPath = path.join(dir, 'object.json');
    fs.writeFileSync(objectJsonPath, '{}', 'utf8');
    const objectErrors = [];
    validateSourceCatalog({
      catalogPath: objectJsonPath,
      catalogRelPath: 'src/data/object.json',
      duplicateFileLabel: 'duplicate catalog entry',
      dateField: 'date',
      manifestPrefix: 'commons_',
      providerLabel: 'commons',
      manifestFiles: new Set(),
      manifestByFile: new Map(),
      parityFields: [],
      addError: (msg) => objectErrors.push(msg),
    });
    expect(objectErrors).toEqual(['src/data/object.json must be a JSON array']);
  });

  it('validates duplicate wording, creatorFallback string skip, trimmed sourceId parity, and reverse parity', () => {
    const dir = makeTempDir();
    const catalogPath = path.join(dir, 'commonsSources.json');
    fs.writeFileSync(
      catalogPath,
      JSON.stringify([
        {
          file: 'commons_a.jpg',
          dateFallback: '1900',
          creatorFallback: null,
          licenseFallback: 'Public domain',
          sourceId: '  src_a  ',
        },
        {
          file: 'commons_a.jpg',
          dateFallback: 'bad-date',
          creatorFallback: 'Wrong Creator',
          licenseFallback: 'CC BY 4.0',
          sourceId: 'src_other',
        },
      ]),
      'utf8'
    );

    const manifestEntries = [
      {
        file: 'commons_a.jpg',
        date: '1900',
        creator: 'Archive Photographer',
        license: 'Public domain',
        sourceId: 'src_a',
      },
      {
        file: 'commons_missing.jpg',
        date: '1901',
        creator: 'Archive Photographer',
        license: 'Public domain',
      },
    ];
    const manifestFiles = new Set(manifestEntries.map((e) => e.file));
    const manifestByFile = new Map(manifestEntries.map((e) => [e.file, e]));
    const errors = [];

    const count = validateSourceCatalog({
      catalogPath,
      catalogRelPath: 'src/data/commonsSources.json',
      duplicateFileLabel: 'duplicate catalog entry',
      dateField: 'dateFallback',
      manifestPrefix: 'commons_',
      providerLabel: 'commons',
      manifestFiles,
      manifestByFile,
      parityFields: [
        { catalogField: 'dateFallback', manifestField: 'date' },
        { catalogField: 'creatorFallback', manifestField: 'creator', requireString: true },
        { catalogField: 'licenseFallback', manifestField: 'license' },
      ],
      addError: (msg) => errors.push(msg),
    });

    expect(count).toBe(2);
    // Entry 0 has null creatorFallback (skipped via requireString) and trimmed sourceId matching 'src_a'
    expect(errors).toEqual([
      'src/data/commonsSources.json[1]: duplicate catalog entry "commons_a.jpg"',
      'src/data/commonsSources.json[1] (commons_a.jpg): dateFallback "bad-date" must match UkArchivalDate format',
      'src/data/commonsSources.json[1] (commons_a.jpg): dateFallback "bad-date" does not match imageManifest.json date "1900"',
      'src/data/commonsSources.json[1] (commons_a.jpg): creatorFallback "Wrong Creator" does not match imageManifest.json creator "Archive Photographer"',
      'src/data/commonsSources.json[1] (commons_a.jpg): licenseFallback "CC BY 4.0" does not match imageManifest.json license "Public domain"',
      'src/data/commonsSources.json[1] (commons_a.jpg): sourceId "src_other" does not match imageManifest.json sourceId "src_a"',
      'src/data/commonsSources.json: missing catalog entry for commons manifest file "commons_missing.jpg"',
    ]);
  });

  it('runs provider beforeManifestCheck and afterDateCheck hooks in exact order for Past Track and CRT rules', () => {
    const dir = makeTempDir();
    const catalogPath = path.join(dir, 'crtSources.json');
    fs.writeFileSync(
      catalogPath,
      JSON.stringify([
        {
          file: 'crt_1.jpg',
          recordSlug: 'slug-a',
          plateIndex: 0,
          date: '1910',
          creator: 'CRT',
          license: 'Public domain',
          archiveRef: 'CRT-1',
          sourceUrl: 'https://collections.canalrivertrust.org.uk/slug-a',
        },
        {
          file: 'crt_2.jpg',
          recordSlug: 'slug-a',
          plateIndex: 0,
          date: '1910',
          creator: 'CRT',
          license: 'Public domain',
          archiveRef: 'CRT-2',
          sourceUrl: '',
        },
      ]),
      'utf8'
    );

    const manifestEntries = [
      {
        file: 'crt_1.jpg',
        date: '1910',
        creator: 'CRT',
        license: 'Public domain',
        archiveRef: 'CRT-1',
        sourceUrl: 'https://collections.canalrivertrust.org.uk/slug-a',
      },
    ];
    const manifestFiles = new Set(manifestEntries.map((e) => e.file));
    const manifestByFile = new Map(manifestEntries.map((e) => [e.file, e]));
    const seenPlates = new Set();
    const errors = [];

    validateSourceCatalog({
      catalogPath,
      catalogRelPath: 'src/data/canalRiverTrustSources.json',
      duplicateFileLabel: 'duplicate catalog file',
      dateField: 'date',
      manifestPrefix: 'crt_',
      providerLabel: 'crt',
      manifestFiles,
      manifestByFile,
      parityFields: [{ catalogField: 'date' }, { catalogField: 'sourceUrl' }],
      addError: (msg) => errors.push(msg),
      beforeManifestCheck: ({ entry, ctx, file, addError }) => {
        const key = `${entry.recordSlug}#${entry.plateIndex}`;
        if (seenPlates.has(key)) {
          addError(`${ctx} (${file}): duplicate recordSlug/plateIndex "${key}"`);
        } else {
          seenPlates.add(key);
        }
      },
      afterDateCheck: ({ entry, ctx, file, addError }) => {
        if (!entry.sourceUrl) {
          addError(`${ctx} (${file}): missing required "sourceUrl"`);
        }
      },
    });

    // Duplicate recordSlug/plateIndex runs BEFORE manifest membership check,
    // and missing required sourceUrl runs AFTER date check
    expect(errors).toEqual([
      'src/data/canalRiverTrustSources.json[1] (crt_2.jpg): duplicate recordSlug/plateIndex "slug-a#0"',
      'src/data/canalRiverTrustSources.json[1]: catalog file "crt_2.jpg" is missing from src/data/imageManifest.json',
      'src/data/canalRiverTrustSources.json[1] (crt_2.jpg): missing required "sourceUrl"',
    ]);
  });
});

describe('check-assets Wave 70 hardened validators', () => {
  it('matches hyphenated gallery image counts in README.md and DESIGN.md and flags stale counts', () => {
    const errors = [];
    const doc = [
      'A 1271-image archival gallery for Bucknall.',
      'Explore the 1271-Image Pictures Gallery and 1271-Image Gallery.',
    ].join('\n');
    const matches = validateDocImageCountMentions(doc, 'README.md', 1271, (m) => errors.push(m));
    expect(matches).toBe(3);
    expect(errors).toEqual([]);

    const staleErrors = [];
    const staleDoc = 'A 999-image archival gallery and 999-Image Gallery.';
    const staleMatches = validateDocImageCountMentions(staleDoc, 'DESIGN.md', 1271, (m) =>
      staleErrors.push(m)
    );
    expect(staleMatches).toBe(2);
    expect(staleErrors).toHaveLength(2);
  });

  it('enforces AVIF presence by profile and rejects retired w640 derivatives', () => {
    const disk = new Set([
      'a.full.webp',
      'a.480w.webp',
      'a.480w.avif',
      'a.640w.webp',
      'a.640w.avif',
    ]);

    const missingAvifErrors = [];
    validateImageVariantDerivatives({
      file: 'a.jpg',
      variant: { profile: 'photo', full: '/images/optimized/a.full.webp' },
      optimizedDiskFiles: disk,
      referencedOptimizedFiles: new Set(),
      addError: (m) => missingAvifErrors.push(m),
    });
    expect(missingAvifErrors.some((e) => e.includes('missing required non-empty avif'))).toBe(true);

    const photoNoFullAvifErrors = [];
    validateImageVariantDerivatives({
      file: 'a.jpg',
      variant: {
        profile: 'photo',
        full: '/images/optimized/a.full.webp',
        w640: '/images/optimized/a.640w.webp',
        avif: { w480: '/images/optimized/a.480w.avif', w640: '/images/optimized/a.640w.avif' },
      },
      optimizedDiskFiles: disk,
      referencedOptimizedFiles: new Set(),
      addError: (m) => photoNoFullAvifErrors.push(m),
    });
    expect(photoNoFullAvifErrors.some((e) => e.includes('.w640'))).toBe(true);
    expect(photoNoFullAvifErrors.some((e) => e.includes('.avif.w640'))).toBe(true);
    expect(photoNoFullAvifErrors.some((e) => e.includes('avif.full'))).toBe(true);

    // document-lossless allows omitting avif.full as long as an AVIF thumbnail exists
    const docOkErrors = [];
    validateImageVariantDerivatives({
      file: 'doc.png',
      variant: {
        profile: 'document-lossless',
        full: '/images/optimized/a.full.webp',
        avif: { w480: '/images/optimized/a.480w.avif' },
      },
      optimizedDiskFiles: disk,
      referencedOptimizedFiles: new Set(),
      addError: (m) => docOkErrors.push(m),
    });
    expect(docOkErrors).toEqual([]);

    expect(RETIRED_640W_FILE_RE.test('plate-640w.webp')).toBe(true);
    expect(RETIRED_640W_FILE_RE.test('plate.640w.abc123.avif')).toBe(true);
    expect(RETIRED_640W_FILE_RE.test('plate.480w.abc123.avif')).toBe(false);
  });

  it('validates audioManifest.json presence, /audio/ prefix, non-zero MP3 bytes, and track-key parity', () => {
    const dir = makeTempDir();
    const audioDir = path.join(dir, 'public', 'audio');
    fs.mkdirSync(path.join(audioDir, 'male'), { recursive: true });
    fs.mkdirSync(path.join(audioDir, 'female'), { recursive: true });

    const missingErrors = [];
    validateAudioManifest({
      audioManifestPath: path.join(dir, 'missing.json'),
      publicAudioDir: audioDir,
      expectedTrackKeys: new Set(['story:a']),
      addError: (m) => missingErrors.push(m),
    });
    expect(missingErrors[0]).toContain('Missing required src/data/audioManifest.json');

    const manifestPath = path.join(dir, 'audioManifest.json');
    fs.writeFileSync(path.join(audioDir, 'male', 'a.mp3'), Buffer.alloc(0)); // 0 bytes
    fs.writeFileSync(path.join(audioDir, 'female', 'a.mp3'), Buffer.from('ID3...'));
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({
        tracks: {
          'story:a': {
            male: { src: '/audio/male/a.mp3', durationSec: 12 },
            female: { src: 'female/a.mp3', durationSec: 12 }, // missing /audio/ prefix
          },
          'story:extra': {
            male: { src: '/audio/male/missing.mp3', durationSec: 10 },
            female: { src: '/audio/female/a.mp3', durationSec: 10 },
          },
        },
      })
    );

    const errors = [];
    validateAudioManifest({
      audioManifestPath: manifestPath,
      publicAudioDir: audioDir,
      expectedTrackKeys: new Set(['story:a', 'guided:tour1:stop1']),
      addError: (m) => errors.push(m),
    });
    expect(errors.some((e) => e.includes('missing expected track key "guided:tour1:stop1"'))).toBe(
      true
    );
    expect(errors.some((e) => e.includes('unexpected track key "story:extra"'))).toBe(true);
    expect(errors.some((e) => e.includes('empty (0-byte) MP3'))).toBe(true);
    expect(errors.some((e) => e.includes('must start with "/audio/"'))).toBe(true);
    expect(errors.some((e) => e.includes('missing MP3 file on disk'))).toBe(true);
  });

  it('enforces bi-directional declarative linkageScope metadata (Wave 84)', () => {
    const errors = [];
    validateImageLinkageScope({
      manifestEntries: [
        // Valid pinned historic photo (no linkageScope)
        { file: 'pinned_ok.jpg', category: 'Historic Photographs' },
        // Valid story-only corridor photo (unpinned, linked in stories)
        {
          file: 'story_only_ok.jpg',
          category: 'Historic Photographs',
          linkageScope: 'story_only_corridor',
        },
        // Valid wider Potteries unpinned aerial (unpinned, unlinked)
        {
          file: 'bfa_epw999999.jpg',
          category: 'Maps & Aerials',
          linkageScope: 'wider_potteries_unpinned',
        },
        // Contradiction 1: story_only_corridor plate that IS pinned in landmarkIndex.ts
        {
          file: 'contradiction_pinned.jpg',
          category: 'Historic Photographs',
          linkageScope: 'story_only_corridor',
        },
        // Contradiction 2: story_only_corridor plate that is NOT linked in stories/mapData
        {
          file: 'contradiction_unlinked.jpg',
          category: 'Historic Photographs',
          linkageScope: 'story_only_corridor',
        },
        // Contradiction 3: unlinked Historic Photograph without wider_potteries_unpinned
        {
          file: 'unlinked_no_scope.jpg',
          category: 'Historic Photographs',
        },
        // Contradiction 4: invalid linkageScope value
        {
          file: 'bad_scope.jpg',
          category: 'Historic Photographs',
          linkageScope: 'unknown_scope',
        },
      ],
      mappedFiles: new Set(['pinned_ok.jpg', 'contradiction_pinned.jpg']),
      linkedFiles: new Set([
        'pinned_ok.jpg',
        'story_only_ok.jpg',
        'contradiction_pinned.jpg',
        'bad_scope.jpg',
      ]),
      addError: (m) => errors.push(m),
    });

    expect(
      errors.some((e) => e.includes('contradiction_pinned.jpg') && e.includes('contradicts'))
    ).toBe(true);
    expect(
      errors.some(
        (e) =>
          e.includes('contradiction_unlinked.jpg') && e.includes('requires the plate to be linked')
      )
    ).toBe(true);
    expect(errors.some((e) => e.includes('unlinked_no_scope.jpg') && e.includes('Unlinked'))).toBe(
      true
    );
    expect(
      errors.some((e) => e.includes('bad_scope.jpg') && e.includes('invalid linkageScope'))
    ).toBe(true);
    expect(errors.some((e) => e.includes('pinned_ok.jpg'))).toBe(false);
    expect(errors.some((e) => e.includes('story_only_ok.jpg'))).toBe(false);
    expect(errors.some((e) => e.includes('bfa_epw999999.jpg'))).toBe(false);
  });
});
