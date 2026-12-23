import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import {
  getInlinePhotosForStory,
  getStoryMapSpotlightContext,
  STORY_SAME_PLACE_COMPARISONS,
} from '../data/storyNarrativePolish';
import { filterPublicLandmarks, filterPublicStories } from '../utils/publicVisibility';

const PRIVATE_LEAK_RE = /\b(?:Trent Terrace|962 Leek Road)\b/i;
const WALK_PROMPT_RE = /\b(?:walk|walking|stroll|strolling)\b/i;

const SPOTLIGHT_YEAR_LABELS = [
  '1836',
  '1837',
  '1845',
  '1848',
  '1849',
  '1880s',
  '1890',
  '1897',
  '1900',
  '1902',
  '1920s',
  '1930s',
  '1945',
  '1950s',
  '1967',
] as const;

describe('Public #private/962 isolation & retired walk-copy regression guard', () => {
  it('contains zero Trent Terrace or 962 Leek Road leaks across all public stories, inline captions, and comparison explanations', () => {
    const publicStories = filterPublicStories(LOCAL_STORIES);
    const publicStoryIds = new Set(publicStories.map((story) => story.id));
    expect(publicStories.length).toBeGreaterThanOrEqual(42);

    const violations: string[] = [];

    for (const story of publicStories) {
      const check = (field: string, value: string | undefined) => {
        if (value && PRIVATE_LEAK_RE.test(value)) {
          violations.push(`story:${story.id} ${field}: ${value}`);
        }
      };

      check('title', story.title);
      check('hook', story.hook);
      story.paragraphs.forEach((p, idx) => {
        check(`paragraphs[${idx}]`, p);
      });
      check('spotToday', story.spotToday);
      check('didYouKnow', story.didYouKnow);
      story.openQuestions?.forEach((q, idx) => {
        check(`openQuestions[${idx}].question`, q.question);
        check(`openQuestions[${idx}].clue`, q.clue);
      });
      story.matchedFilms?.forEach((f, idx) => {
        check(`matchedFilms[${idx}].matchNote`, f.matchNote);
      });

      getInlinePhotosForStory(story.id).forEach((cue, idx) => {
        check(`inline[${idx}].whatItShows`, cue.whatItShows);
        check(`inline[${idx}].whyItMatters`, cue.whyItMatters);
      });
    }

    for (const [storyId, entries] of Object.entries(STORY_SAME_PLACE_COMPARISONS)) {
      if (!publicStoryIds.has(storyId)) continue;
      entries.forEach((entry, idx) => {
        if (PRIVATE_LEAK_RE.test(entry.whatYouAreLookingAt)) {
          violations.push(`comp:${storyId}[${idx}].whatYouAreLookingAt`);
        }
        if (PRIVATE_LEAK_RE.test(entry.whyItChanged)) {
          violations.push(`comp:${storyId}[${idx}].whyItChanged`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it('keeps Story-Year Map spotlight context free of Trent Terrace and 962 Leek Road for all historic map eras', () => {
    const violations: string[] = [];
    for (const yearLabel of SPOTLIGHT_YEAR_LABELS) {
      const ctx = getStoryMapSpotlightContext(
        {
          id: 'bucknall-sample',
          title: 'Bucknall Sample',
          era: yearLabel,
          spotToday: 'Look along Leek Road in Bucknall.',
          landmark: { title: 'Bucknall & Northwood Station', shortTitle: 'Bucknall Station' },
        },
        {
          layerId: 'nls-6inch',
          yearLabel,
          eraTitle: `${yearLabel} Historic Map`,
        }
      );
      if (PRIVATE_LEAK_RE.test(ctx.eraWhy)) {
        violations.push(`${yearLabel}: ${ctx.eraWhy}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('contains zero Trent Terrace or 962 Leek Road leaks in any public Map landmark summary', () => {
    const publicLandmarks = filterPublicLandmarks(MAP_LANDMARKS);
    expect(publicLandmarks.length).toBeGreaterThanOrEqual(120);

    const violations: string[] = [];
    for (const landmark of publicLandmarks) {
      if (
        PRIVATE_LEAK_RE.test(landmark.title) ||
        PRIVATE_LEAK_RE.test(landmark.shortTitle) ||
        PRIVATE_LEAK_RE.test(landmark.summary)
      ) {
        violations.push(`landmark:${landmark.id}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('contains zero retired walking framing in public story hooks, spotToday prompts, and public UI titles/labels', () => {
    const publicStories = filterPublicStories(LOCAL_STORIES);
    const violations: string[] = [];

    for (const story of publicStories) {
      if (WALK_PROMPT_RE.test(story.hook)) {
        violations.push(`story:${story.id} hook: ${story.hook}`);
      }
      if (WALK_PROMPT_RE.test(story.spotToday)) {
        violations.push(`story:${story.id} spotToday: ${story.spotToday}`);
      }
    }

    const root = process.cwd();
    const readStripped = (relPath: string) =>
      fs
        .readFileSync(path.join(root, relPath), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');

    const appSource = readStripped('src/App.tsx');
    if (/True Local Stories Within Walking Distance/i.test(appSource)) {
      violations.push('src/App.tsx: TAB_TITLES.explore still contains retired walking title');
    }

    for (const mapFile of [
      'src/components/map/usePrimaryMapOverlays.ts',
      'src/components/map/HistoricMapDirectories.tsx',
      'src/components/map/HistoricMapBanners.tsx',
    ]) {
      const content = readStripped(mapFile);
      if (/\bwalk\.(?:shortLabel|label)\b/.test(content)) {
        violations.push(`${mapFile}: still renders walk.shortLabel or walk.label`);
      }
    }

    const bannersSource = readStripped('src/components/map/HistoricMapBanners.tsx');
    if (/Live walking controls/i.test(bannersSource)) {
      violations.push('src/components/map/HistoricMapBanners.tsx: still has Live walking controls');
    }

    const railSource = readStripped('src/components/map/HistoricMapRightRail.tsx');
    if (/opens walking directions|tour walking route/i.test(railSource)) {
      violations.push(
        'src/components/map/HistoricMapRightRail.tsx: still has walking directions sr-only text'
      );
    }

    expect(violations).toEqual([]);
  });

  it('preserves the private 962-leek-road-trent-terrace story and all 6 private landmarks intact', () => {
    const privateStory = LOCAL_STORIES.find((s) => s.id === '962-leek-road-trent-terrace');
    expect(privateStory).toBeDefined();
    expect(privateStory?.paragraphs.join(' ')).toContain('Trent Terrace');

    const allLandmarks = MAP_LANDMARKS;
    const publicLandmarks = filterPublicLandmarks(allLandmarks);
    expect(allLandmarks.length - publicLandmarks.length).toBe(6);
  });

  it('contains zero 962 Leek Road, Trent Terrace, #private/962, or private Rightmove leaks in public story JSON manifests and featured landing videos', async () => {
    const { FEATURED_VIDEOS } = await import('../data/landingData');
    const violations: string[] = [];

    for (const video of FEATURED_VIDEOS) {
      if (PRIVATE_LEAK_RE.test(video.title) || PRIVATE_LEAK_RE.test(video.description)) {
        violations.push(`landingData.FEATURED_VIDEOS: ${video.title}`);
      }
    }

    const storiesDir = path.join(process.cwd(), 'public', 'data', 'stories');
    for (const fileName of fs.readdirSync(storiesDir).sort()) {
      if (!fileName.endsWith('.json') || fileName === '962-leek-road-trent-terrace.json') continue;
      const content = fs.readFileSync(path.join(storiesDir, fileName), 'utf8');
      if (
        PRIVATE_LEAK_RE.test(content) ||
        /#private\/962/i.test(content) ||
        /rightmove_.*962|facade_966_964_962/i.test(content)
      ) {
        violations.push(`public/data/stories/${fileName}`);
      }
    }

    expect(violations).toEqual([]);
  });
});
