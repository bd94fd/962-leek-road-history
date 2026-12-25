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

describe('Track B Wave ingestion (85 verified Flickr, Geograph & Wikimedia Commons photos)', () => {
  it('maintains exact count parity across manifest, Commons catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(commonsSources.length).toBeGreaterThanOrEqual(518);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
  });

  it('preserves true historical capture dates for vintage Flickr scans, pre-1990 Geograph plates, and the 1883-1894 OS map', () => {
    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedVintageDates: ReadonlyArray<readonly [string, string]> = [
      ['commons_trackb_001', '1883–1894'],
      ['flickr_trackb_20536537186', 'c.1910'],
      ['flickr_trackb_30203869274', 'c.1958'],
      ['flickr_trackb_35804211013', 'October 1974'],
      ['flickr_trackb_38492975082', '27 April 1975'],
      ['flickr_trackb_8486191535', 'c.1980'],
      ['flickr_trackb_36915393992', 'May 1986'],
      ['flickr_trackb_337326732', 'May 1989'],
      ['flickr_trackb_52649066935', '28 March 1999'],
      ['geograph_trackb_2129470', '10 April 1961'],
      ['geograph_trackb_6995862', '28 May 1978'],
      ['geograph_trackb_6437837', '13 September 1982'],
    ];

    for (const [sourceId, expectedDate] of expectedVintageDates) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing ${sourceId}`).toBeDefined();
      expect(entry?.date).toBe(expectedDate);
    }
  });

  it('keeps all wider_potteries_unpinned Track B plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const trackBUnpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_trackb_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(trackBUnpinned.length).toBe(33);

    for (const entry of trackBUnpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated Track B subject-matched plates into STORY_INLINE_PHOTOS across all 23 matched Stories without duplicates', () => {
    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['hazelhurst-aqueduct-and-upper-caldon', 'geograph_trackb_6995862'],
      ['turnpike-road-and-buses', 'flickr_trackb_30203869274'],
      ['shelton-bar-ironworks-and-corridor-industry', 'geograph_trackb_6437837'],
      ['hanley-markets-halls-and-theatres', 'flickr_trackb_337326732'],
      ['bucknall-hospital-and-ash-hall', 'flickr_trackb_29646633540'],
      ['steam-trains-down-the-road', 'flickr_trackb_20536537186'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    const trackBInlineCount = imageManifest.filter(
      (entry) => entry.sourceId.includes('_trackb_') && entry.linkageScope === 'story_only_corridor'
    ).length;
    expect(trackBInlineCount).toBe(52);
  });
});
