import { describe, expect, it } from 'vitest';
import canalRiverTrustSources from '../data/canalRiverTrustSources.json';
import imageManifest from '../data/imageManifest.json';
import {
  GALLERY_COUNT as LANDING_GALLERY_COUNT,
  SOURCES_COUNT,
  VIDEOS_COUNT,
} from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GALLERY_COUNT as OVERVIEW_GALLERY_COUNT, VIDEOS } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

describe('Batch 4C — 81 Verified CRT (31), Europeana (18), V&A (16) & MACE (16) Historic Visuals', () => {
  it('maintains exact count parity across manifest, CRT catalog, sources, videos, and constants', () => {
    expect(imageManifest.length).toBeGreaterThanOrEqual(3315);
    expect(OVERVIEW_GALLERY_COUNT).toBe(imageManifest.length);
    expect(LANDING_GALLERY_COUNT).toBe(imageManifest.length);
    expect(canalRiverTrustSources.length).toBe(359);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(VIDEOS.length).toBe(VIDEOS_COUNT);

    const batch4cEntries = imageManifest.filter((entry) => entry.sourceId.includes('_b4c_'));
    expect(batch4cEntries.length).toBe(81);
    expect(batch4cEntries.filter((e) => e.sourceId.startsWith('crt_b4c_')).length).toBe(31);
    expect(batch4cEntries.filter((e) => e.sourceId.startsWith('europeana_b4c_')).length).toBe(18);
    expect(batch4cEntries.filter((e) => e.sourceId.startsWith('va_b4c_')).length).toBe(16);
    expect(batch4cEntries.filter((e) => e.sourceId.startsWith('mace_b4c_')).length).toBe(16);
  });

  it('skips undersized Europeana item #35 (<250px) and categorizes unpinned CRT plans under Archive Records', () => {
    expect(
      imageManifest.some((e) => e.sourceUrl?.includes('11088_F5853395_00AE_41CC_BD0D_E734CB5BF3EF'))
    ).toBe(false);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    expect(bySourceId.get('crt_b4c_mapsplansone1158')?.category).toBe('Archive Records');
    expect(bySourceId.get('crt_b4c_mapsplansone1157')?.category).toBe('Archive Records');
    expect(bySourceId.get('crt_b4c_mapsplanstwo190')?.category).toBe('Archive Records');
    expect(bySourceId.get('europeana_b4c_44_abraham_philip_solkow')?.file).toMatch(/\.png$/);
  });

  it('enforces uniqueness across Wellcome IIIF IDs, V&A IDs, MACE film slugs, and sourceUrls', () => {
    const wellcomeIds = new Set<string>();
    const vaIds = new Set<string>();
    const maceSlugs = new Set<string>();

    for (const entry of imageManifest) {
      if (!entry.sourceId.includes('_b4c_')) continue;
      const text = `${entry.archiveRef ?? ''} ${entry.sourceUrl ?? ''}`;
      for (const m of text.matchAll(/\b([VML]\d{7})\b/g)) {
        const id = m[1].toUpperCase();
        expect(wellcomeIds.has(id), `duplicate Batch 4C Wellcome ID ${id}`).toBe(false);
        wellcomeIds.add(id);
      }
      if (entry.sourceId.startsWith('va_b4c_')) {
        const m = text.match(/\b(O\d{4,})\b/);
        expect(m, `missing V&A ID on ${entry.sourceId}`).not.toBeNull();
        if (m) {
          expect(vaIds.has(m[1]), `duplicate Batch 4C V&A ID ${m[1]}`).toBe(false);
          vaIds.add(m[1]);
        }
      }
      if (entry.sourceId.startsWith('mace_b4c_')) {
        const m = entry.sourceUrl?.match(/macearchive\.org\/films\/([a-z0-9-]+)/i);
        expect(m, `missing MACE slug on ${entry.sourceId}`).not.toBeNull();
        if (m) {
          expect(maceSlugs.has(m[1]), `duplicate Batch 4C MACE slug ${m[1]}`).toBe(false);
          maceSlugs.add(m[1]);
        }
      }
    }
    expect(vaIds.size).toBe(16);
    expect(maceSlugs.size).toBe(16);
  });

  it('keeps all 68 wider_potteries_unpinned Batch 4C plates out of LANDMARK_INDEX, Story covers, and STORY_INLINE_PHOTOS', () => {
    const pinnedFiles = new Set(
      LANDMARK_INDEX.flatMap((lm) => [lm.imageFile, ...(lm.secondaryImageFiles ?? [])])
    );
    const coverFiles = new Set(LOCAL_STORIES.map((story) => story.heroImageFile));
    const inlineFiles = new Set(
      Object.values(STORY_INLINE_PHOTOS).flatMap((cues) => cues.map((c) => c.file))
    );

    const unpinned = imageManifest.filter(
      (entry) =>
        entry.sourceId.includes('_b4c_') && entry.linkageScope === 'wider_potteries_unpinned'
    );
    expect(unpinned.length).toBe(68);

    for (const entry of unpinned) {
      expect('mapCoords' in entry).toBe(false);
      expect(pinnedFiles.has(entry.file)).toBe(false);
      expect(coverFiles.has(entry.file)).toBe(false);
      expect(inlineFiles.has(entry.file)).toBe(false);
    }
  });

  it('wires all 13 Story-matched Batch 4C plates into STORY_INLINE_PHOTOS and links the 2 MACE Regiment films into matchedFilms', () => {
    const coverFiles = LOCAL_STORIES.map((story) => story.heroImageFile);
    expect(new Set(coverFiles).size).toBe(coverFiles.length);

    const bySourceId = new Map(imageManifest.map((item) => [item.sourceId, item]));
    const expectedAnchors: ReadonlyArray<readonly [string, string]> = [
      ['milton-fenton-manor-branch-railways', 'crt_b4c_bwwn_22_24'],
      ['hanley-pottery-bucknall-new-road', 'europeana_b4c_32_potters'],
      ['potters-lead-poisoning-and-silicosis', 'europeana_b4c_34_gums_and_tongue_from_a_c'],
      ['carmountside-and-bucknall-war-memorials', 'europeana_b4c_38_harry_coppelman'],
      ['hanley-markets-halls-and-theatres', 'va_b4c_o1167425'],
      ['hanley-markets-halls-and-theatres', 'va_b4c_o1168121'],
      ['hanley-pottery-bucknall-new-road', 'va_b4c_o1078396'],
      ['corridor-sanitary-ware-and-china-works', 'va_b4c_o201891'],
      ['waterwheel-flint-mill', 'va_b4c_o596451'],
      ['corridor-sanitary-ware-and-china-works', 'va_b4c_o1769115'],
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
      (entry) => entry.sourceId.includes('_b4c_') && entry.linkageScope === 'story_only_corridor'
    );
    expect(storyMatched.length).toBe(13);
    for (const entry of storyMatched) {
      expect(inlineFiles.has(entry.file), `missing inline cue for ${entry.file}`).toBe(true);
    }

    // Verify the 2 MACE North Staffordshire Regiment films on carmountside-and-bucknall-war-memorials
    const warMemorials = LOCAL_STORIES.find(
      (story) => story.id === 'carmountside-and-bucknall-war-memorials'
    );
    expect(warMemorials).toBeDefined();
    const archiveUrls = (warMemorials?.matchedFilms ?? [])
      .filter((film) => film.kind === 'archive')
      .map((film) => film.url);
    expect(archiveUrls).toContain(
      'https://www.macearchive.org/films/midlands-news-03091957-north-staffordshire-regiment-lichfield'
    );
    expect(archiveUrls).toContain(
      'https://www.macearchive.org/films/midlands-news-02021959-amalgamation-north-south-staffs-regiments'
    );
  });
});
