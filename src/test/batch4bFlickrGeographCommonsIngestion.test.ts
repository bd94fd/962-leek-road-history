// @vitest-environment node
import { describe, expect, it } from 'vitest';
import commonsSources from '../data/commonsSources.json';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT as LANDING_GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

function extractGeographId(text: string | undefined): string | null {
  if (!text) return null;
  const direct = text.match(/geograph\.org\.uk\/photo\/(\d+)/i);
  if (direct) return direct[1];
  const mirror = text.match(/geograph\.org\.uk\s*-\s*(\d+)/i);
  if (mirror) return mirror[1];
  const labeled = text.match(/Geograph[-_\s]+(\d{4,})/i);
  return labeled ? labeled[1] : null;
}

describe('Batch 4B — 117 Verified Flickr (50), Geograph (36) & Wikimedia Commons (31) Historic Photos', () => {
  it('maintains exact count parity across manifest, Commons catalog, sources, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(commonsSources.length).toBeGreaterThanOrEqual(564);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    const batch4bEntries = imageManifest.filter(
      (entry) =>
        entry.sourceId.startsWith('flickr_b4b_') ||
        entry.sourceId.startsWith('geograph_b4b_') ||
        entry.sourceId.startsWith('commons_b4b_')
    );
    expect(batch4bEntries.length).toBe(117);
    expect(batch4bEntries.filter((e) => e.sourceId.startsWith('flickr_b4b_')).length).toBe(50);
    expect(batch4bEntries.filter((e) => e.sourceId.startsWith('geograph_b4b_')).length).toBe(36);
    expect(batch4bEntries.filter((e) => e.sourceId.startsWith('commons_b4b_')).length).toBe(31);
  });

  it('excludes off-topic and non-Potteries outliers (#113 Geese footprints, #115 Tour of Britain coach, #116 Heswall Crosville)', () => {
    expect(imageManifest.some((e) => e.sourceUrl?.includes('Geese_footprints_in_the_snow'))).toBe(
      false
    );
    expect(imageManifest.some((e) => e.sourceUrl?.includes('Tour_of_Britain_bus_DIB2061'))).toBe(
      false
    );
    expect(imageManifest.some((e) => e.sourceUrl?.includes('Img341crosville'))).toBe(false);
    expect(commonsSources.some((e) => e.commonsTitle.includes('Geese footprints'))).toBe(false);
    expect(commonsSources.some((e) => e.commonsTitle.includes('Tour of Britain bus'))).toBe(false);
    expect(commonsSources.some((e) => e.commonsTitle.includes('Img341crosville'))).toBe(false);
  });

  it('preserves vintage capture dates rather than Flickr upload dates and enforces cross-portal Geograph ID uniqueness', () => {
    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    expect(bySourceId.get('flickr_b4b_4603814891')?.date).toBe('1928');
    expect(bySourceId.get('flickr_b4b_5642930057')?.date).toBe('c.1930s');
    expect(bySourceId.get('flickr_b4b_9636989553')?.date).toBe('1958');
    expect(bySourceId.get('flickr_b4b_50771528192')?.date).toBe('1959');
    expect(bySourceId.get('flickr_b4b_51370266533')?.date).toBe('c.1960');
    expect(bySourceId.get('geograph_b4b_8440249')?.date).toBe('October 1985');

    const batch4bGeoIds = new Set<string>();
    for (const entry of imageManifest) {
      if (
        !entry.sourceId.startsWith('geograph_b4b_') &&
        !entry.sourceId.startsWith('commons_b4b_')
      ) {
        continue;
      }
      const geoId = extractGeographId(entry.archiveRef) ?? extractGeographId(entry.sourceUrl);
      if (geoId) {
        expect(batch4bGeoIds.has(geoId), `duplicate Batch 4B Geograph ID ${geoId}`).toBe(false);
        batch4bGeoIds.add(geoId);
      }
    }
    expect(batch4bGeoIds.size).toBeGreaterThanOrEqual(55);
  });

  it('keeps all wider_potteries_unpinned Batch 4B plates (including re-scoped #18 Walsall PMT and #82 golf course) out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('flickr_b4b_') ||
          entry.sourceId.startsWith('geograph_b4b_') ||
          entry.sourceId.startsWith('commons_b4b_')) &&
        entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(87);
    expect(unpinned.some((e) => e.sourceId === 'flickr_b4b_49958628388')).toBe(true);
    expect(unpinned.some((e) => e.sourceId === 'geograph_b4b_6088781')).toBe(true);
    expect(unpinned.some((e) => e.sourceId === 'geograph_b4b_8007773')).toBe(true);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires curated Story-matched Batch 4B plates into STORY_INLINE_PHOTOS without duplicates', () => {
    const coverFiles = LOCAL_STORIES.map((story) => story.heroImageFile);
    expect(new Set(coverFiles).size).toBe(coverFiles.length);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['street-rails-to-motor-buses-pet-pmt', 'flickr_b4b_4603814891'],
      ['street-rails-to-motor-buses-pet-pmt', 'flickr_b4b_53716175900'],
      ['glowing-steel-ivy-house-foundry', 'commons_b4b_62'],
      ['deep-pit-sneyd-and-mossfield-disasters', 'flickr_b4b_5642930057'],
    ];

    for (const [storyId, sourceId] of expectedAnchors) {
      const entry = bySourceId.get(sourceId);
      expect(entry, `missing manifest entry for ${sourceId}`).toBeDefined();
      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      expect(cues.some((c) => c.file === entry?.file)).toBe(true);
    }

    const inlineOrComparisonFiles = new Set([
      ...Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file)),
      ...COMPARISON_PAIRS.flatMap((pair) => [pair.beforeFile, pair.afterFile]),
    ]);
    const storyMatched = imageManifest.filter(
      (entry) =>
        (entry.sourceId.startsWith('flickr_b4b_') ||
          entry.sourceId.startsWith('geograph_b4b_') ||
          entry.sourceId.startsWith('commons_b4b_')) &&
        entry.linkageScope === 'story_only_corridor'
    );
    expect(storyMatched.length).toBe(29);
    for (const entry of storyMatched) {
      expect(
        inlineOrComparisonFiles.has(entry.file),
        `missing inline or comparison cue for ${entry.file}`
      ).toBe(true);
    }

    for (const [storyId, cues] of Object.entries(STORY_INLINE_PHOTOS)) {
      const files = cues.map((c) => c.file);
      expect(new Set(files).size, `duplicate inline photo in ${storyId}`).toBe(files.length);
    }
  });
});
