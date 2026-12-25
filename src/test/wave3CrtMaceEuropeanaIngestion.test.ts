import { describe, expect, it } from 'vitest';
import canalRiverTrustSources from '../data/canalRiverTrustSources.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Wave 3 — Remaining 108 CRT (78), MACE (21) & Europeana (9) Historic Visuals', () => {
  it('maintains exact count parity across manifest, CRT catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(canalRiverTrustSources.length).toBe(359);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const wave3Entries = imageManifest.filter((entry) => entry.sourceId.includes('_wave3_'));
    expect(wave3Entries.length).toBe(108);
    expect(wave3Entries.filter((e) => e.sourceId.startsWith('crt_wave3_')).length).toBe(78);
    expect(wave3Entries.filter((e) => e.sourceId.startsWith('mace_wave3_')).length).toBe(21);
    expect(wave3Entries.filter((e) => e.sourceId.startsWith('europeana_wave3_')).length).toBe(9);
  });

  it('keeps all wider_potteries_unpinned Wave 3 plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_wave3_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(100);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated Story-matched Wave 3 anchor plates into STORY_INLINE_PHOTOS without duplicate covers', () => {
    const coverFiles = LOCAL_STORIES.map((story) => story.heroImageFile);
    expect(new Set(coverFiles).size).toBe(coverFiles.length);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['hazelhurst-aqueduct-and-upper-caldon', 'crt_wave3_bw192_3_2_1_5_14'],
      ['hazelhurst-aqueduct-and-upper-caldon', 'crt_wave3_bw192_3_2_1_5_22'],
      ['narrowboats-caldon-canal', 'crt_wave3_bw200_1_18'],
      ['coal-miners-under-bucknall', 'mace_wave3_atv_today_21011972_miners_welfare_club'],
      [
        'corridor-sporting-grounds-and-clubs',
        'mace_wave3_midlands_news_21041964_garfield_sobers_joins_norton_cricket_club',
      ],
      [
        'bentilee-ubberley-postwar-renewal',
        'mace_wave3_atv_today_27111969_ufo_sightings_stoke_trent',
      ],
      ['hanley-pottery-bucknall-new-road', 'europeana_wave3_101_staffordshire_pottery'],
      ['hanley-pottery-bucknall-new-road', 'europeana_wave3_102_potteries_in_hanley'],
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
      (entry) => entry.sourceId.includes('_wave3_') && entry.linkageScope === 'story_only_corridor'
    );
    expect(storyMatched.length).toBe(8);
    for (const entry of storyMatched) {
      expect(inlineFiles.has(entry.file), `missing inline cue for ${entry.file}`).toBe(true);
    }

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const files = cues.map((c) => c.file);
      expect(new Set(files).size, `duplicate inline photo in ${storyId}`).toBe(files.length);
    }
  });
});
