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

describe('Batch 4A — 140 Verified Staffordshire Past Track (100) & ThePotteries.org (40) Historic Photos', () => {
  it('maintains exact count parity across manifest, Past Track catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(pastTrackSources.length).toBeGreaterThanOrEqual(916);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const batch4aEntries = imageManifest.filter(
      (entry) =>
        entry.sourceId.startsWith('pasttrack_b4a_') ||
        entry.sourceId.startsWith('thepotteries_b4a_')
    );
    expect(batch4aEntries.length).toBe(140);
    expect(batch4aEntries.filter((e) => e.sourceId.startsWith('pasttrack_b4a_')).length).toBe(100);
    expect(batch4aEntries.filter((e) => e.sourceId.startsWith('thepotteries_b4a_')).length).toBe(
      40
    );
  });

  it('excludes non-Potteries outlier Shugborough Walled Garden (ResourceID 21474)', () => {
    expect(imageManifest.some((e) => e.sourceUrl?.includes('ResourceID=21474'))).toBe(false);
    expect(pastTrackSources.some((e) => e.resourceId === '21474')).toBe(false);
  });

  it('keeps all wider_potteries_unpinned Batch 4A plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('pasttrack_b4a_') ||
          entry.sourceId.startsWith('thepotteries_b4a_')) &&
        entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(104);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated Story-matched Batch 4A plates into STORY_INLINE_PHOTOS without duplicates', () => {
    const coverFiles = LOCAL_STORIES.map((story) => story.heroImageFile);
    expect(new Set(coverFiles).size).toBe(coverFiles.length);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['potters-lead-poisoning-and-silicosis', 'pasttrack_b4a_15199'],
      [
        'corridor-post-office-savings-building-societies',
        'thepotteries_b4a_60_postcards_hanley_x_post_office',
      ],
      ['staffordshire-potteries-waterworks', 'pasttrack_b4a_17819'],
      ['street-rails-to-motor-buses-pet-pmt', 'pasttrack_b4a_32694'],
      ['shelton-bar-ironworks-and-corridor-industry', 'thepotteries_b4a_50_shelton_1900map'],
      ['hanley-markets-halls-and-theatres', 'thepotteries_b4a_55_postcards_hanley_grand_theatre'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );
    const storyMatched = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('pasttrack_b4a_') ||
          entry.sourceId.startsWith('thepotteries_b4a_')) &&
        entry.linkageScope === 'story_only_corridor'
    );
    expect(storyMatched.length).toBe(36);
    for (const entry of storyMatched) {
      expect(inlineFiles.has(entry.file), `missing inline cue for ${entry.file}`).toBe(true);
    }

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const files = cues.map((c) => c.file);
      expect(new Set(files).size, `duplicate inline photo in ${storyId}`).toBe(files.length);
    }
  });
});
