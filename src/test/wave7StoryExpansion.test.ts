// @vitest-environment node
import { describe, expect, it } from 'vitest';
import audioManifest from '../data/audioManifest.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import imageManifest from '../data/imageManifest.json';
import { LOCAL_STORIES } from '../data/localStories';
import { getInlinePhotosForStory, STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

const WAVE_7_STORY_IDS = [
  'narrowboats-caldon-canal',
  'northwood-park-schools-and-loop-line',
  'norton-in-the-moors-and-st-bartholomews',
  'potteries-unrest-1842-and-clean-air',
  'potters-lead-poisoning-and-silicosis',
  'secret-wwi-gas-depot',
  'shelton-bar-ironworks-and-corridor-industry',
  'staffordshire-potteries-waterworks',
] as const;

describe('Wave 7 (Stories 49–56) — Expanded From-0 Craft, Inline Photo Cohesion & Midlands v5 Re-voicing', () => {
  it('expands all 8 Wave 7 stories to 8–20 paragraphs and >= 450 body words with valid inline photos (<= 1 per paragraph)', () => {
    const manifestFiles = new Set(imageManifest.map((entry) => entry.file));
    const storyById = new Map(LOCAL_STORIES.map((story) => [story.id, story]));

    for (const storyId of WAVE_7_STORY_IDS) {
      const story = storyById.get(storyId);
      expect(story, `missing story ${storyId}`).toBeDefined();
      if (!story) continue;

      expect(story.paragraphs.length).toBeGreaterThanOrEqual(8);
      expect(story.paragraphs.length).toBeLessThanOrEqual(20);

      const bodyWords = story.paragraphs.join(' ').trim().split(/\s+/).length;
      expect(bodyWords, `${storyId} bodyWords`).toBeGreaterThanOrEqual(450);

      const cues = getInlinePhotosForStory(storyId);
      expect(cues.length, `${storyId} inline photos`).toBeGreaterThan(0);

      const seenParagraphs = new Set<number>();
      const seenFiles = new Set<string>();
      for (const cue of cues) {
        expect(manifestFiles.has(cue.file), `${storyId} missing file ${cue.file}`).toBe(true);
        expect(cue.file).not.toBe(story.heroImageFile);
        expect(cue.paragraphIndex).toBeGreaterThanOrEqual(0);
        expect(cue.paragraphIndex).toBeLessThan(story.paragraphs.length);
        expect(
          seenParagraphs.has(cue.paragraphIndex),
          `${storyId} stacked inline photo paragraphIndex=${cue.paragraphIndex}`
        ).toBe(false);
        seenParagraphs.add(cue.paragraphIndex);
        expect(seenFiles.has(cue.file), `${storyId} duplicate inline photo ${cue.file}`).toBe(
          false
        );
        seenFiles.add(cue.file);
        expect(cue.whatItShows.trim().length).toBeGreaterThanOrEqual(20);
        expect(cue.whyItMatters.trim().length).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it('preserves verified PR #243 Norton bells, Sync #69 Leek Road Hansard wording, and WWI Gas Depot facts', () => {
    const storyById = new Map(LOCAL_STORIES.map((story) => [story.id, story]));

    const norton = storyById.get('norton-in-the-moors-and-st-bartholomews');
    expect(norton).toBeDefined();
    const nortonText = [norton?.title, norton?.hook, ...(norton?.paragraphs ?? [])].join(' ');
    expect(nortonText).toContain('John Taylor');
    expect(nortonText).toContain('1930');
    expect(nortonText).toContain('1948');
    expect(nortonText).toContain('1949');
    expect(nortonText).toContain('636-kilogram');
    expect(nortonText).not.toContain('Norton Green');
    expect(nortonText).not.toContain('ST6 8PE');
    expect(
      STORY_INLINE_PHOTOS['norton-in-the-moors-and-st-bartholomews']?.length
    ).toBeGreaterThanOrEqual(4);

    const leekRoad = storyById.get('potteries-unrest-1842-and-clean-air');
    expect(leekRoad).toBeDefined();
    const leekRoadText = [leekRoad?.title, leekRoad?.hook, ...(leekRoad?.paragraphs ?? [])].join(
      ' '
    );
    expect(leekRoadText).toContain('those 432 recorded casualties');
    expect(leekRoadText).not.toContain('those 432 names');
    expect(leekRoadText).not.toContain('Every wet winter evening brought fresh crashes.');
    expect(leekRoad?.didYouKnow).toContain('16 July 1948');
    expect(leekRoad?.didYouKnow).toContain('British Railways (London Midland Region)');
    expect(leekRoad?.didYouKnow).toContain('Stoke-on-Trent Corporation');

    const gasDepot = storyById.get('secret-wwi-gas-depot');
    expect(gasDepot).toBeDefined();
    const gasText = [gasDepot?.title, gasDepot?.hook, ...(gasDepot?.paragraphs ?? [])].join(' ');
    expect(gasText).toContain('650,000');
    expect(gasText).toContain('459');
    expect(gasText).toContain('Ellen Payne');
    expect(gasText).toContain('Frank Shufflebotham');
  });

  it('keeps Wave 7 audio narration scripts aligned with story paragraphs and Midlands v5 manifest tracks', () => {
    const storyById = new Map(LOCAL_STORIES.map((story) => [story.id, story]));
    const scriptTracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;
    const manifestTracks = audioManifest.tracks as Record<
      string,
      {
        male: { segments: Array<{ startSec: number; endSec: number }>; durationSec: number };
        female: { segments: Array<{ startSec: number; endSec: number }>; durationSec: number };
      }
    >;

    for (const storyId of WAVE_7_STORY_IDS) {
      const story = storyById.get(storyId);
      const key = `story:${storyId}`;
      const script = scriptTracks[key];
      const manifest = manifestTracks[key];

      expect(story).toBeDefined();
      expect(script, `missing audio script for ${key}`).toBeDefined();
      expect(manifest, `missing audio manifest for ${key}`).toBeDefined();
      expect(script.segments.length).toBe(1 + (story?.paragraphs.length ?? 0));
      expect(manifest.male.segments.length).toBe(script.segments.length);
      expect(manifest.female.segments.length).toBe(script.segments.length);
    }
  });
});
