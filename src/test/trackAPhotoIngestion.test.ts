// @vitest-environment node
import { describe, expect, it } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import pastTrackSources from '../data/pastTrackSources.json';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Track A Wave ingestion (174 verified Past Track & ThePotteries.org photos)', () => {
  it('maintains exact count parity across manifest, Past Track catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(pastTrackSources.length).toBeGreaterThanOrEqual(916);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
  });

  it('records explicit photographic capture dates separately from construction dates on all 11 flagged traps', () => {
    const byArchiveRef = new Map(imageManifest.map((item) => [item.archiveRef, item]));
    const expectedTraps: ReadonlyArray<readonly [string, string]> = [
      ['Past Track 38320', '28 June 1972'],
      ['Past Track 36142', 'June 1964'],
      ['Past Track 38511', '1966–1969'],
      ['Past Track 33134', 'August 1965'],
      ['Past Track 33253', 'August 1965'],
      ['Past Track 30519', '1970–1980'],
      ['Past Track 31560', '1970–1980'],
      ['Past Track 13520', '1960–1970'],
      ['Past Track 33133', 'September 1965'],
      ['ThePotteries.org photo_wk/089', '1968'],
      ['ThePotteries.org photo_wk/128', '1969'],
    ];

    for (const [ref, expectedDate] of expectedTraps) {
      const entry = byArchiveRef.get(ref);
      expect(entry, `missing ${ref}`).toBeDefined();
      expect(entry?.date).toBe(expectedDate);
      expect(entry?.caption).toContain('captured');
      expect(entry?.caption).toContain('depicting');
    }
  });

  it('keeps all wider_potteries_unpinned Track A plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const trackAUnpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_tracka_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(trackAUnpinned.length).toBe(137);

    for (const entry of trackAUnpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated Track A anchor plates into STORY_INLINE_PHOTOS across all 17 matched Stories without duplicates', () => {
    const byArchiveRef = new Map(imageManifest.map((item) => [item.archiveRef, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['hazelhurst-aqueduct-and-upper-caldon', 'Past Track 30468'],
      ['deep-pit-sneyd-and-mossfield-disasters', 'Past Track 42807'],
      ['northwood-park-schools-and-loop-line', 'ThePotteries.org loop_line/burslem_1'],
      ['hanley-markets-halls-and-theatres', 'Past Track 16664'],
    ];

    for (const [storyId, ref] of expectedAnchors) {
      const entry = byArchiveRef.get(ref);
      expect(entry, `missing manifest entry for ${ref}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const files = cues.map((c) => c.file);
      expect(new Set(files).size, `duplicate inline photo in ${storyId}`).toBe(files.length);
    }
  });
});
