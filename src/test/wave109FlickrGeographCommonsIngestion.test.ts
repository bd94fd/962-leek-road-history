// @vitest-environment node
import { describe, expect, it } from 'vitest';
import commonsSources from '../data/commonsSources.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Wave 109 — 49 Net-New Verified Flickr (30), Geograph (15) & Wikimedia Commons (4) Photos', () => {
  it('maintains exact count parity across manifest, Commons catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3408);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(commonsSources.length).toBeGreaterThanOrEqual(568);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const wave109Entries = imageManifest.filter(
      (entry) =>
        entry.sourceId.startsWith('flickr_w109_') ||
        entry.sourceId.startsWith('geograph_w109_') ||
        entry.sourceId.startsWith('commons_w109_')
    );
    expect(wave109Entries.length).toBe(49);
    expect(wave109Entries.filter((e) => e.sourceId.startsWith('flickr_w109_')).length).toBe(30);
    expect(wave109Entries.filter((e) => e.sourceId.startsWith('geograph_w109_')).length).toBe(15);
    expect(wave109Entries.filter((e) => e.sourceId.startsWith('commons_w109_')).length).toBe(4);
  });

  it('keeps all wider_potteries_unpinned Wave 109 plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('flickr_w109_') ||
          entry.sourceId.startsWith('geograph_w109_') ||
          entry.sourceId.startsWith('commons_w109_')) &&
        entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(8);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires all 41 story-matched Wave 109 plates into unoccupied STORY_INLINE_PHOTOS slots with <= 1 photo per paragraph', () => {
    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const storyMatched = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('flickr_w109_') ||
          entry.sourceId.startsWith('geograph_w109_') ||
          entry.sourceId.startsWith('commons_w109_')) &&
        entry.linkageScope === 'story_only_corridor'
    );
    expect(storyMatched.length).toBe(41);

    for (const entry of storyMatched) {
      expect(inlineFiles.has(entry.file), `missing inline cue for ${entry.file}`).toBe(true);
    }

    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['berry-hill-colliery-and-brickworks', 'flickr_w109_52034274662'],
      ['milton-fenton-manor-branch-railways', 'flickr_w109_8076512054'],
      ['hanley-etruria-gasworks-and-junction', 'flickr_w109_55277711553'],
      ['hanley-markets-halls-and-theatres', 'commons_w109_47'],
      ['corridor-cinemas-dance-halls', 'geograph_w109_8453758'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const indices = cues.map((c) => c.paragraphIndex);
      expect(new Set(indices).size, `duplicate paragraphIndex in ${storyId}`).toBe(indices.length);
    }
  });
});
