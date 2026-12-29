// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import sourceArchives from '../data/sourceArchives.json';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';
import { TIMELINE } from '../data/timelineData';

const WAVE6_STORY_IDS = [
  'hanley-pottery-bucknall-new-road',
  'hardmans-tar-works-milton-works',
  'hazelhurst-aqueduct-and-upper-caldon',
  'job-meigh-ash-hall-estate',
  'medieval-buckenhale-manor-and-subsidies',
  'milton-fenton-manor-branch-railways',
  'milton-village-parish-and-cruck-house',
  'monks-of-hulton-abbey',
] as const;

describe('Wave 6 Story Expansion & Notion Sync #90 (NHLE 1377588 The Brookhouse + Duignan 1902 Bucknall Etymology)', () => {
  it('registers Notion Sync #90 sources, verified NHLE 1377588 record, and quarantined Duignan 1902 caveat', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5760);
    expect(sourceArchives.pendingBudget).toBeGreaterThanOrEqual(5089);

    const nhleSrc = SOURCES.planning_nhle_1377588_the_brookhouse;
    expect(nhleSrc).toBeDefined();
    expect(nhleSrc.url).toBe(
      'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1377588'
    );
    expect(nhleSrc.archiveRef).toContain('1377588');

    const duignanSrc = SOURCES.ia_duignan_1902_staffs_place_names_bucknall;
    expect(duignanSrc).toBeDefined();
    expect(duignanSrc.url).toBe('https://archive.org/details/notesonstafford00duiggoog');

    const nhleRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-nhle-1377588-the-brookhouse-knighton'
    );
    expect(nhleRec).toBeDefined();
    expect(nhleRec?.transcriptionStatus).toBe('verified');
    expect(nhleRec?.evidenceConfidence).toBe('verified');
    expect(nhleRec?.repositoryCode).toBe('HE');
    expect(nhleRec?.sourceIds).toContain('planning_nhle_1377588_the_brookhouse');
    expect(nhleRec?.transcriptionText).toContain('SJ 72831 40379');
    expect(nhleRec?.transcriptionText).toContain('14 May 1985');

    const brookLead = archivalRecords.transcriptions.find(
      (r) => r.id === 'lead-pasttrack-21120-brook-house-local-traditions'
    );
    expect(brookLead?.sourceIds).toContain('planning_nhle_1377588_the_brookhouse');

    const etymologyRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-anglo-saxon-bucknall-etymology'
    );
    expect(etymologyRec).toBeDefined();
    expect(etymologyRec?.evidenceConfidence).toBe('unconfirmed');
    expect(etymologyRec?.sourceIds).toContain('ia_duignan_1902_staffs_place_names_bucknall');
    expect(etymologyRec?.notes).toContain('Duignan');

    const etymologyTimeline = TIMELINE.find((e) => e.id === 'anglo-saxon-bucknall-etymology');
    expect(etymologyTimeline?.sourceIds).toContain('ia_duignan_1902_staffs_place_names_bucknall');

    const brookStory = LOCAL_STORIES.find((s) => s.id === 'botteslow-manor-brook-house');
    expect(brookStory?.sourceIds).toContain('planning_nhle_1377588_the_brookhouse');
    const brookBody = brookStory?.paragraphs.join(' ') ?? '';
    expect(brookBody).toContain('Grade II');
    expect(brookBody).toContain('Loggerheads');
    expect(brookBody).toContain('Knighton');
    expect(brookBody).toContain('Smithy Lane');

    const medievalStory = LOCAL_STORIES.find(
      (s) => s.id === 'medieval-buckenhale-manor-and-subsidies'
    );
    expect(medievalStory?.sourceIds).toContain('ia_duignan_1902_staffs_place_names_bucknall');
    const medievalBody = medievalStory?.paragraphs.join(' ') ?? '';
    expect(medievalBody).toContain('Duignan');
    expect(medievalBody).toContain('Totmonslow');
  });

  it('expands all 8 Wave 6 stories to >= 8 paragraphs and >= 450 words with <= 1 inline photo per paragraph', () => {
    for (const storyId of WAVE6_STORY_IDS) {
      const story = LOCAL_STORIES.find((s) => s.id === storyId);
      expect(story, `missing story ${storyId}`).toBeDefined();
      if (!story) continue;

      expect(story.paragraphs.length).toBeGreaterThanOrEqual(8);
      expect(story.paragraphs.length).toBeLessThanOrEqual(20);
      const wordCount = story.paragraphs.join(' ').trim().split(/\s+/).length;
      expect(wordCount, `${storyId} wordCount`).toBeGreaterThanOrEqual(450);

      const cues = STORY_INLINE_PHOTOS[storyId] ?? [];
      const seenParas = new Set<number>();
      for (const cue of cues) {
        expect(cue.paragraphIndex).toBeGreaterThanOrEqual(0);
        expect(cue.paragraphIndex).toBeLessThan(story.paragraphs.length);
        expect(
          seenParas.has(cue.paragraphIndex),
          `${storyId} stacked >1 inline photo at paragraph ${cue.paragraphIndex}`
        ).toBe(false);
        seenParas.add(cue.paragraphIndex);
      }
    }
  });
});
