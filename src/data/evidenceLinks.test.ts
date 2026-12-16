import { describe, expect, it, vi } from 'vitest';
import {
  HOUSE_GALLERY_FILES,
  RESIDENT_EVIDENCE,
  resolveEvidenceItems,
  TERRACE_EVIDENCE,
  TIMELINE_EVIDENCE,
} from './evidenceLinks';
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

  it('preserves input order and skips missing filenames in resolveEvidenceItems', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const first = GALLERY_ITEMS[0];
      const last = GALLERY_ITEMS[GALLERY_ITEMS.length - 1];
      const resolved = resolveEvidenceItems([last.file, 'missing_file.png', first.file]);
      expect(resolved).toEqual([last, first]);
    } finally {
      warnSpy.mockRestore();
    }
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

  it('matches every TIMELINE_EVIDENCE key to an exact year::title entry in TIMELINE', () => {
    const validTimelineKeys = new Set(TIMELINE.map((ev) => `${ev.year}::${ev.title}`));
    for (const key of Object.keys(TIMELINE_EVIDENCE)) {
      expect(validTimelineKeys.has(key), `Stale TIMELINE_EVIDENCE key: "${key}"`).toBe(true);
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

  it('warns in DEV mode when resolveEvidenceItems receives an unknown filename', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const resolved = resolveEvidenceItems(['nonexistent_plate_999.png']);
      expect(resolved).toEqual([]);
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy.mock.calls[0][0]).toContain('nonexistent_plate_999.png');
    } finally {
      warnSpy.mockRestore();
    }
  });
});
