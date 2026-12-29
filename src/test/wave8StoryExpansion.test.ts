// @vitest-environment node
import { describe, expect, it } from 'vitest';
import audioManifest from '../data/audioManifest.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import imageManifest from '../data/imageManifest.json';
import { LOCAL_STORIES } from '../data/localStories';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';

const WAVE_8_STORY_IDS = [
  'statutory-heritage-caldon-and-abbey',
  'steam-trains-down-the-road',
  'street-rails-to-motor-buses-pet-pmt',
  'turnpike-road-and-buses',
  'village-school-and-st-marys',
  'waterwheel-flint-mill',
  'when-bombs-fell-1942',
  'young-river-trent',
] as const;

describe('Wave 8 (Stories 57–64) — Final Expanded From-0 Craft, Permanent Global Gate & Midlands v5 Re-voicing', () => {
  it('expands all 8 Wave 8 stories to 8–20 paragraphs and >= 450 body words with valid inline photos (<= 1 per paragraph)', () => {
    const manifestFiles = new Set(imageManifest.map((entry) => entry.file));
    const storyById = new Map(LOCAL_STORIES.map((story) => [story.id, story]));

    for (const storyId of WAVE_8_STORY_IDS) {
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

  it('permanently enforces Expanded From-0 craft and <= 1 inline photo per paragraph across all 64 public stories', () => {
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);

    for (const story of LOCAL_STORIES) {
      expect(story.paragraphs.length, `${story.id} min paragraphs`).toBeGreaterThanOrEqual(8);
      expect(story.paragraphs.length, `${story.id} max paragraphs`).toBeLessThanOrEqual(20);

      const bodyWords = story.paragraphs.join(' ').trim().split(/\s+/).length;
      expect(bodyWords, `${story.id} bodyWords`).toBeGreaterThanOrEqual(450);

      const cues = getInlinePhotosForStory(story.id);
      const seenParagraphs = new Set<number>();
      for (const cue of cues) {
        expect(
          seenParagraphs.has(cue.paragraphIndex),
          `${story.id} stacked inline photo paragraphIndex=${cue.paragraphIndex}`
        ).toBe(false);
        seenParagraphs.add(cue.paragraphIndex);
      }
    }
  });

  it('honours Notion Sync #96 hold (1 June 1864) on steam-trains-down-the-road and Notion Sync #48/#50 on village-school-and-st-marys', () => {
    const storyById = new Map(LOCAL_STORIES.map((story) => [story.id, story]));

    const railway = storyById.get('steam-trains-down-the-road');
    expect(railway).toBeDefined();
    const railwayText = [railway?.title, railway?.hook, ...(railway?.paragraphs ?? [])].join(' ');
    expect(railwayText).toContain('1 June 1864');
    expect(railwayText).not.toContain('1 November 1864');

    const stMarys = storyById.get('village-school-and-st-marys');
    expect(stMarys).toBeDefined();
    const stMarysText = [stMarys?.title, stMarys?.hook, ...(stMarys?.paragraphs ?? [])].join(' ');
    expect(stMarysText).toContain('1536');
    expect(stMarysText).toContain('1718');
    expect(stMarysText).toContain('Samuel Lea');
    expect(stMarysText).toContain('William Adams');
    expect(stMarysText).toContain('inside St Mary');
    expect(stMarysText).not.toContain('Kelly');
    expect(stMarysText).not.toContain('1760 register');
    expect(stMarysText).not.toContain('chancel beam');
  });

  it('keeps Wave 8 audio narration scripts aligned with story paragraphs and Midlands v5 manifest tracks', () => {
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

    for (const storyId of WAVE_8_STORY_IDS) {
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
