// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import sourceArchives from '../data/sourceArchives.json';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

const WAVE4_STORY_IDS = [
  'corridor-post-office-savings-building-societies',
  'corridor-sanitary-ware-and-china-works',
  'corridor-secondary-nursery-catholic-schools',
  'corridor-sewage-destructor-baths',
  'corridor-sporting-grounds-and-clubs',
  'deep-pit-sneyd-and-mossfield-disasters',
  'eastwood-emma-bridgewater-pottery',
  'etruria-hall-wedgwood-and-1930-pageant',
] as const;

describe('Wave 4 Story Expansion & Notion Sync #89 (1906 Mining Year-Book — Sneyd Collieries, Ltd.)', () => {
  it('registers Notion Sync #89 primary source and verified archival transcription record', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5758);
    expect(sourceArchives.pendingBudget).toBeGreaterThanOrEqual(5087);

    const src = SOURCES.crl_mining_yearbook_1906_p814_sneyd_collieries;
    expect(src).toBeDefined();
    expect(src.url).toBe('https://digitalcollections.crl.edu/record/884904/files/0950.pdf');
    expect(src.archiveRef).toContain('10419802');
    expect(src.archiveRef).toContain('884904');

    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-sneyd-collieries-1906-mining-yearbook'
    );
    expect(rec).toBeDefined();
    expect(rec?.transcriptionStatus).toBe('verified');
    expect(rec?.evidenceConfidence).toBe('verified');
    expect(rec?.sourceIds).toContain('crl_mining_yearbook_1906_p814_sneyd_collieries');
    expect(rec?.sourceIds).toContain('tna_bt31_37489_68090_sneyd_1900_1958');
    expect(rec?.sourceIds).toContain('bgs_memoir_1998_stoke_sheet_123');
    expect(rec?.transcriptionText).toContain('565 acres');
    expect(rec?.transcriptionText).toContain('Banbury and Cockshead');
    expect(rec?.notes).toContain('not yet inspected');
    expect(rec?.notes).toContain('Seven-Foot Banbury');

    const sneydStory = LOCAL_STORIES.find((s) => s.id === 'deep-pit-sneyd-and-mossfield-disasters');
    expect(sneydStory?.sourceIds).toContain('crl_mining_yearbook_1906_p814_sneyd_collieries');
    expect(sneydStory?.sourceIds).toContain('bgs_memoir_1998_stoke_sheet_123');
    const sneydBody = sneydStory?.paragraphs.join(' ') ?? '';
    expect(sneydBody).toContain('Seven-Foot Banbury');
    expect(sneydBody).toContain('Littlemine');
    expect(sneydBody).toContain('Main Coal');
    expect(sneydBody).toContain('Two Feet');
    expect(sneydBody).toContain('Mossfield Coal');
    expect(sneydBody).toContain('Stinkers');
  });

  it('expands all 8 Wave 4 stories to >= 8 paragraphs and >= 450 words with <= 1 inline photo per paragraph', () => {
    for (const storyId of WAVE4_STORY_IDS) {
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
