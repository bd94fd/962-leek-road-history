import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { validateSourceCatalog } from './check-assets.mjs';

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
