// @vitest-environment node
import { describe, expect, it } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import { STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';

describe('Wave 2 — Milton Village & Norton-in-the-Moors Stories + Cluster Weaving', () => {
  it('publishes milton-village-parish-and-cruck-house and norton-in-the-moors-and-st-bartholomews with unique pre-2000 covers, unique landmarks, and zero homonyms', () => {
    expect(STORIES_COUNT).toBe(71);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(141);

    const storyById = new Map(LOCAL_STORIES.map((s) => [s.id, s]));
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const manifestByFile = new Map(imageManifest.map((m) => [m.file, m]));

    const milton = storyById.get('milton-village-parish-and-cruck-house');
    expect(milton).toBeDefined();
    expect(milton?.landmarkId).toBe('milton-parish-cruck-house');
    expect(milton?.heroImageFile).toBe('pasttrack_1960_cruck_house_easters_road_milton_10682.jpg');
    expect(landmarkById.has('milton-parish-cruck-house')).toBe(true);
    expect(getInlinePhotosForStory('milton-village-parish-and-cruck-house')).toHaveLength(7);

    const norton = storyById.get('norton-in-the-moors-and-st-bartholomews');
    expect(norton).toBeDefined();
    expect(norton?.landmarkId).toBe('norton-in-the-moors-parish-ridge');
    expect(norton?.heroImageFile).toBe(
      'pasttrack_1964_view_from_norton_lane_towards_bagnal_33183.jpg'
    );
    expect(norton?.heroImageFile).not.toBe('commons_2022_st_bartholomew_norton_7375703.jpg');
    expect(landmarkById.has('norton-in-the-moors-parish-ridge')).toBe(true);
    expect(
      getInlinePhotosForStory('norton-in-the-moors-and-st-bartholomews').length
    ).toBeGreaterThanOrEqual(4);

    // Strict Norton Green (ST6 8PE) homonym exclusion
    const nortonText = [
      norton?.title ?? '',
      norton?.hook ?? '',
      ...(norton?.paragraphs ?? []),
      norton?.spotToday ?? '',
      norton?.didYouKnow ?? '',
    ].join(' ');
    expect(nortonText).not.toMatch(/Norton Green|ST6\s*8PE/i);

    // Zero wider_potteries_unpinned covers or plates on either new Story
    for (const story of [milton, norton]) {
      if (!story) continue;
      const heroMeta = manifestByFile.get(story.heroImageFile) as { linkageScope?: string };
      expect(heroMeta?.linkageScope).not.toBe('wider_potteries_unpinned');
      for (const cue of getInlinePhotosForStory(story.id)) {
        const plateMeta = manifestByFile.get(cue.file) as { linkageScope?: string };
        expect(plateMeta?.linkageScope).not.toBe('wider_potteries_unpinned');
      }
    }
  });

  it('weaves Bucknall/Northwood military/POW, 1941 George Medal, and Johnson Brothers design/Royal Warrant sources into existing Stories', () => {
    const storyById = new Map(LOCAL_STORIES.map((s) => [s.id, s]));

    const memorials = storyById.get('carmountside-and-bucknall-war-memorials');
    expect(memorials?.paragraphs).toHaveLength(11);
    expect(memorials?.sourceIds).toEqual(
      expect.arrayContaining([
        'tna_adm188_95_89210_charles_dutton',
        'tna_wo416_60_359_george_caton_pow',
        'tna_adm157_3497_6',
        'tna_adm157_3511_37',
      ])
    );

    const bombs = storyById.get('when-bombs-fell-1942');
    expect(bombs?.paragraphs).toHaveLength(10);
    expect(bombs?.sourceIds).toEqual(
      expect.arrayContaining([
        'london_gazette_1941_stanier_35095',
        'london_gazette_1941_meiklejohn_35111',
      ])
    );

    const sanitary = storyById.get('corridor-sanitary-ware-and-china-works');
    expect(sanitary?.paragraphs).toHaveLength(10);
    expect(sanitary?.sourceIds).toEqual(
      expect.arrayContaining([
        'tna_bt51_76_229050',
        'tna_bt51_107_371877',
        'gazette_1964_43535_p67_johnson_bros',
        'gazette_1966_43953_p4720_johnson_bros',
      ])
    );
  });
});
