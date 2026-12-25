// @vitest-environment node
import { describe, expect, it } from 'vitest';
import canalRiverTrustSources from '../data/canalRiverTrustSources.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Track C Wave ingestion (39 net-new CRT, Europeana, SMG/NRM & MACE visuals)', () => {
  it('maintains exact count parity across manifest, CRT catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(canalRiverTrustSources.length).toBeGreaterThanOrEqual(250);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
  });

  it('deduplicates Europeana 9200579/bn4v9ybg against existing Wellcome V0047600 Bucknall Hospital plan', () => {
    const hasWellcome = imageManifest.some(
      (entry) => entry.file === 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg'
    );
    const hasEuropeanaDup = imageManifest.some((entry) =>
      (entry.sourceUrl ?? '').includes('9200579/bn4v9ybg')
    );
    expect(hasWellcome).toBe(true);
    expect(hasEuropeanaDup).toBe(false);
  });

  it('keeps all 33 wider_potteries_unpinned Track C plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const trackCUnpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_trackc_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(trackCUnpinned.length).toBe(33);

    for (const entry of trackCUnpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires all 6 curated Track C story-matched plates into STORY_INLINE_PHOTOS without duplicates', () => {
    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['corridor-sanitary-ware-and-china-works', 'smg_trackc_co8406758'],
      ['deep-pit-sneyd-and-mossfield-disasters', 'smg_trackc_co8594498'],
      ['deep-pit-sneyd-and-mossfield-disasters', 'smg_trackc_co8596978'],
      ['deep-pit-sneyd-and-mossfield-disasters', 'smg_trackc_co439457'],
      [
        'corridor-sporting-grounds-and-clubs',
        'mace_trackc_central_news_17091982_stoke_city_football',
      ],
      ['corridor-sporting-grounds-and-clubs', 'mace_trackc_central_news_29101982_port_vale'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    const trackCInlineCount = imageManifest.filter(
      (entry) => entry.sourceId.includes('_trackc_') && entry.linkageScope === 'story_only_corridor'
    ).length;
    expect(trackCInlineCount).toBe(6);

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const files = cues.map((c) => c.file);
      expect(new Set(files).size, `duplicate inline photo in ${storyId}`).toBe(files.length);
    }
  });
});
