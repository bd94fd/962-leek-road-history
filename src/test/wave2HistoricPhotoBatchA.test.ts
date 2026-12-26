import { describe, expect, it } from 'vitest';
import commonsSources from '../data/commonsSources.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Wave 2 — Historic Photo Batch A (56 verified Flickr, Geograph & Wikimedia Commons photos)', () => {
  it('maintains exact count parity across manifest, Commons catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(commonsSources.length).toBe(564);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const wave2aEntries = imageManifest.filter((entry) => entry.sourceId.includes('_wave2a_'));
    expect(wave2aEntries.length).toBe(56);
  });

  it('keeps all wider_potteries_unpinned Wave 2 Batch A plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_wave2a_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(14);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated corridor Wave 2 Batch A plates into STORY_INLINE_PHOTOS without duplicate covers', () => {
    const coverFiles = LOCAL_STORIES.map((story) => story.heroImageFile);
    expect(new Set(coverFiles).size).toBe(coverFiles.length);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['milton-fenton-manor-branch-railways', 'flickr_wave2a_26283610392'],
      ['steam-trains-down-the-road', 'flickr_wave2a_26547559771'],
      ['hanley-etruria-gasworks-and-junction', 'commons_wave2a_43'],
      ['hazelhurst-aqueduct-and-upper-caldon', 'geograph_wave2a_3846882'],
      ['narrowboats-caldon-canal', 'geograph_wave2a_5579115'],
      ['hanley-park-and-joiners-square', 'flickr_wave2a_52841101782'],
      ['eastwood-emma-bridgewater-pottery', 'commons_wave2a_54'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );
    const corridorWave2a = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_wave2a_') && entry.linkageScope !== 'wider_potteries_unpinned'
    );
    expect(corridorWave2a.length).toBe(42);
    for (const entry of corridorWave2a) {
      expect(
        inlineFiles.has(entry.file) || pinnedFiles.has(entry.file),
        `missing inline cue or map pin for ${entry.file}`
      ).toBe(true);
    }
  });
});
