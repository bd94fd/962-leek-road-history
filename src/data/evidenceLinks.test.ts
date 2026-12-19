// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  HOUSE_GALLERY_FILES,
  RESIDENT_EVIDENCE,
  TERRACE_EVIDENCE,
  TIMELINE_EVIDENCE,
} from './evidenceLinkFiles';
import { resolveEvidenceItems } from './evidenceLinks';

const GALLERY_ONLY_FILES: readonly string[] = [
  'bfa_map_sj898477_coverage.png',
  'sabre_1960_one_inch.png',
];

import { GALLERY_BY_FILE, GALLERY_ITEMS } from './galleryData';
import { RESIDENTS } from './residentsData';
import { TERRACE_BAYS } from './terraceLedger';
import { TIMELINE } from './timelineData';

describe('evidenceLinks integrity', () => {
  it('exposes GALLERY_BY_FILE with every GALLERY_ITEMS entry indexed by filename', () => {
    expect(GALLERY_BY_FILE.size).toBe(GALLERY_ITEMS.length);
    for (const item of GALLERY_ITEMS) {
      expect(GALLERY_BY_FILE.get(item.file)).toBe(item);
    }
    expect(GALLERY_BY_FILE.get('nonexistent_plate_999.png')).toBeUndefined();
  });

  it('preserves input order in resolveEvidenceItems', () => {
    const first = GALLERY_ITEMS[0];
    const last = GALLERY_ITEMS[GALLERY_ITEMS.length - 1];
    const resolved = resolveEvidenceItems([last.file, first.file]);
    expect(resolved).toEqual([last, first]);
  });

  const galleryFileSet = new Set(GALLERY_ITEMS.map((item) => item.file));

  it('resolves every filename in TIMELINE_EVIDENCE, RESIDENT_EVIDENCE, TERRACE_EVIDENCE, and HOUSE_GALLERY_FILES against GALLERY_ITEMS', () => {
    const maps: Array<[string, Record<string, readonly string[]>]> = [
      ['TIMELINE_EVIDENCE', TIMELINE_EVIDENCE],
      ['RESIDENT_EVIDENCE', RESIDENT_EVIDENCE],
      ['TERRACE_EVIDENCE', TERRACE_EVIDENCE],
      ['HOUSE_GALLERY_FILES', HOUSE_GALLERY_FILES],
    ];

    for (const [mapName, map] of maps) {
      const entries = Object.entries(map);
      expect(entries.length, `${mapName} should not be empty`).toBeGreaterThan(0);
      for (const [key, files] of entries) {
        expect(files.length, `${mapName}["${key}"] should have at least one file`).toBeGreaterThan(
          0
        );
        for (const file of files) {
          expect(galleryFileSet.has(file), `${mapName}["${key}"] missing "${file}"`).toBe(true);
        }
        expect(resolveEvidenceItems(files)).toHaveLength(files.length);
      }
    }
  });

  it('matches every TIMELINE_EVIDENCE key to an exact TimelineEvent.id slug in TIMELINE', () => {
    const validTimelineIds = new Set(TIMELINE.map((ev) => ev.id));
    expect(validTimelineIds.size).toBe(TIMELINE.length);
    for (const key of Object.keys(TIMELINE_EVIDENCE)) {
      expect(validTimelineIds.has(key), `Stale TIMELINE_EVIDENCE key: "${key}"`).toBe(true);
    }
    for (const ev of TIMELINE) {
      expect(
        TIMELINE_EVIDENCE[ev.id]?.length,
        `Missing TIMELINE_EVIDENCE for "${ev.id}"`
      ).toBeGreaterThan(0);
    }
  });

  it('matches every RESIDENT_EVIDENCE key to a verified resident oldNo in RESIDENTS', () => {
    const validResidentNos = new Set(RESIDENTS.map((r) => r.oldNo));
    for (const key of Object.keys(RESIDENT_EVIDENCE)) {
      expect(validResidentNos.has(key), `Stale RESIDENT_EVIDENCE key: "${key}"`).toBe(true);
    }
  });

  it('matches every HOUSE_GALLERY_FILES key to a valid bay in TERRACE_BAYS', () => {
    const validBayLabels = new Set(
      TERRACE_BAYS.flatMap((bay) => [
        bay.displayLabel,
        bay.displayLabel.replace(/\/a$/i, ''),
        ...bay.postalAddresses.map((addr) => addr.split(/\s+/)[0]),
      ])
    );
    for (const key of Object.keys(HOUSE_GALLERY_FILES)) {
      expect(validBayLabels.has(key), `Unknown HOUSE_GALLERY_FILES key: "${key}"`).toBe(true);
    }
  });

  it('throws in DEV mode when resolveEvidenceItems receives an unknown filename', () => {
    expect(() => resolveEvidenceItems(['nonexistent_plate_999.png'])).toThrow(
      /nonexistent_plate_999\.png/
    );
  });

  it('validates GALLERY_ONLY_FILES entries exist in imageManifest.json', () => {
    expect(GALLERY_ONLY_FILES.length).toBeGreaterThan(0);
    for (const file of GALLERY_ONLY_FILES) {
      expect(galleryFileSet.has(file)).toBe(true);
    }
  });
});
