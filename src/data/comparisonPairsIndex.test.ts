// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COMPARISON_PAIRS } from './comparisonPairs';
import {
  COMPARISON_PAIR_ID_BY_LANDMARK,
  COMPARISON_PAIR_IDS_BY_LANDMARK,
  COMPARISON_PAIR_SHORT_LABELS,
  findComparisonIdsForLandmark,
} from './comparisonPairsIndex';

describe('comparisonPairsIndex', () => {
  it('stays in 1:1 parity with COMPARISON_PAIRS and preserves first-match semantics', () => {
    const uniqueLandmarkIds = Array.from(
      new Set(
        COMPARISON_PAIRS.map((pair) => pair.landmarkId).filter((id): id is string => Boolean(id))
      )
    );

    expect(Object.keys(COMPARISON_PAIR_ID_BY_LANDMARK).sort()).toEqual(
      [...uniqueLandmarkIds].sort()
    );
    expect(Object.keys(COMPARISON_PAIR_IDS_BY_LANDMARK).sort()).toEqual(
      [...uniqueLandmarkIds].sort()
    );

    const indexedPairIds = Object.values(COMPARISON_PAIR_IDS_BY_LANDMARK).flat();
    expect(indexedPairIds).toHaveLength(COMPARISON_PAIRS.length);
    expect([...indexedPairIds].sort()).toEqual(COMPARISON_PAIRS.map((p) => p.id).sort());

    for (const pair of COMPARISON_PAIRS) {
      if (!pair.landmarkId) continue;
      const expectedId = COMPARISON_PAIRS.find((p) => p.landmarkId === pair.landmarkId)?.id;
      expect(COMPARISON_PAIR_ID_BY_LANDMARK[pair.landmarkId]).toBe(expectedId);
      expect(findComparisonIdsForLandmark(pair.landmarkId)[0]).toBe(expectedId);
      expect(findComparisonIdsForLandmark(pair.landmarkId)).toContain(pair.id);
    }

    // Dynamic parity across all pairs & short labels (no hardcoded pair count)
    expect(COMPARISON_PAIRS.length).toBeGreaterThanOrEqual(38);
    expect(Object.keys(COMPARISON_PAIR_SHORT_LABELS).sort()).toEqual(
      COMPARISON_PAIRS.map((p) => p.id).sort()
    );
    expect(COMPARISON_PAIR_ID_BY_LANDMARK['962-leek-road']).toBe('trent-terrace-facade');
    expect(findComparisonIdsForLandmark('962-leek-road')).toEqual([
      'trent-terrace-facade',
      'leek-road-cartography',
      'trent-terrace-rightmove-frontages',
      'trent-terrace-rightmove-interiors-gardens',
    ]);
    expect(COMPARISON_PAIR_ID_BY_LANDMARK['leek-road-a5009-abbey-hulton']).toBe('abbey-lane-a5009');
    expect(findComparisonIdsForLandmark('leek-road-a5009-abbey-hulton')).toEqual([
      'abbey-lane-a5009',
    ]);
    expect(findComparisonIdsForLandmark('eaves-lane-greasley-road-abbey-hulton')).toEqual([
      'greasley-road-eaves-lane',
    ]);
    expect(findComparisonIdsForLandmark('milton-crossroads-caldon-canal')).toEqual([
      'caldon-canal-milton-narrowboats',
      'millrise-road-milton',
      'miners-arms-millrise-road-milton',
    ]);
    expect(findComparisonIdsForLandmark('unknown-landmark')).toEqual([]);
    expect(findComparisonIdsForLandmark('toString')).toEqual([]);
  });

  it('indexes explicit storyId links via findComparisonIdsForStory', async () => {
    const { findComparisonIdsForStory } = await import('./comparisonPairsIndex');

    // All 4 flagship 962 Leek Road pairs resolve strictly for private 962-leek-road-trent-terrace
    const private962Pairs = findComparisonIdsForStory(
      '962-leek-road-trent-terrace',
      '962-leek-road'
    );
    expect(private962Pairs).toContain('trent-terrace-facade');
    expect(private962Pairs).toContain('leek-road-cartography');
    expect(private962Pairs).toContain('trent-terrace-rightmove-frontages');
    expect(private962Pairs).toContain('trent-terrace-rightmove-interiors-gardens');

    // Public turnpike-road-and-buses must NOT include private 962 Leek Road / Trent Terrace pairs
    const turnpikePairs = findComparisonIdsForStory(
      'turnpike-road-and-buses',
      'ivy-house-bridge-1979-bus'
    );
    expect(turnpikePairs).not.toContain('trent-terrace-facade');
    expect(turnpikePairs).not.toContain('trent-terrace-rightmove-frontages');
    expect(turnpikePairs).not.toContain('trent-terrace-rightmove-interiors-gardens');

    // Every pair with an explicit storyId resolves via findComparisonIdsForStory
    for (const pair of COMPARISON_PAIRS) {
      if (!pair.storyId) continue;
      expect(findComparisonIdsForStory(pair.storyId, pair.landmarkId)).toContain(pair.id);
    }

    // Flagship 962 pairs carry verified timelineEventId links
    const facadePair = COMPARISON_PAIRS.find((p) => p.id === 'trent-terrace-facade');
    expect(facadePair?.storyId).toBe('962-leek-road-trent-terrace');
    expect(facadePair?.timelineEventId).toBe('1900-trent-terrace-construction');
    const cartoPair = COMPARISON_PAIRS.find((p) => p.id === 'leek-road-cartography');
    expect(cartoPair?.timelineEventId).toBe('1883-os-six-inch-staffordshire-survey');
  });

  it('guarantees every Story in STORY_SAME_PLACE_COMPARISONS resolves at least one pair with zero silent drops and <1.35x aspect ratio', async () => {
    const { findComparisonIdsForStory } = await import('./comparisonPairsIndex');
    const { LOCAL_STORY_SUMMARIES } = await import('./localStoriesIndex');
    const { STORY_SAME_PLACE_COMPARISONS, filterSamePlaceComparisonIdsForStory } = await import(
      './storyNarrativePolish'
    );
    const imageVariants = JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dirname, 'imageVariants.json'), 'utf8')
    ) as Record<string, { w: number; h: number }>;

    const storyById = new Map(LOCAL_STORY_SUMMARIES.map((s) => [s.id, s]));
    const allowlistedStoryIds = Object.keys(STORY_SAME_PLACE_COMPARISONS);
    expect(allowlistedStoryIds.length).toBeGreaterThanOrEqual(40);

    for (const storyId of allowlistedStoryIds) {
      const story = storyById.get(storyId);
      expect(story, `Story "${storyId}" in STORY_SAME_PLACE_COMPARISONS must exist`).toBeDefined();
      const candidates = findComparisonIdsForStory(storyId, story?.landmarkId);
      const resolved = filterSamePlaceComparisonIdsForStory(storyId, candidates);
      expect(
        resolved.length,
        `Story "${storyId}" in STORY_SAME_PLACE_COMPARISONS silently dropped to 0 inline pairs`
      ).toBeGreaterThanOrEqual(1);
    }

    for (const pair of COMPARISON_PAIRS) {
      const bv = imageVariants[pair.beforeFile];
      const av = imageVariants[pair.afterFile];
      expect(bv, `Missing imageVariants entry for ${pair.beforeFile}`).toBeDefined();
      expect(av, `Missing imageVariants entry for ${pair.afterFile}`).toBeDefined();
      if (bv && av) {
        const bar = bv.w / bv.h;
        const aar = av.w / av.h;
        const ratio = Math.max(bar / aar, aar / bar);
        expect(
          ratio,
          `Comparison pair "${pair.id}" has aspect ratio mismatch ${ratio.toFixed(3)}x (>= 1.35x)`
        ).toBeLessThan(1.35);
      }
    }
  });

  it('has zero runtime imports from comparisonPairs.ts and ExploreTab uses comparisonPairsIndex', () => {
    const indexSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, 'comparisonPairsIndex.ts'),
      'utf8'
    );
    expect(indexSrc).not.toMatch(/^\s*import\s/m);
    expect(indexSrc).not.toMatch(/from\s+['"][^'"]*comparisonPairs['"]/);

    const exploreSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, '../components/ExploreTab.tsx'),
      'utf8'
    );
    const exploreBelowFoldSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, '../components/ExploreBelowFold.tsx'),
      'utf8'
    );
    expect(exploreSrc).not.toContain("from '../data/comparisonPairs'");
    expect(exploreBelowFoldSrc).not.toContain("from '../data/comparisonPairs'");
  });

  it('check-dist.mjs flags full COMPARISON_PAIRS payload in eager entry chunk', async () => {
    const scriptUrl = pathToFileURL(
      path.resolve(import.meta.dirname, '../../scripts/check-dist.mjs')
    ).href;
    const { verifyDistDirectory } = (await import(scriptUrl)) as {
      verifyDistDirectory: (opts: { distDir: string; publicHeadersPath: string | null }) => {
        errors: string[];
      };
    };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dist-test-'));
    try {
      fs.mkdirSync(path.join(tmpDir, 'assets'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'images', 'optimized'), { recursive: true });
      fs.writeFileSync(path.join(tmpDir, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n');
      fs.writeFileSync(path.join(tmpDir, 'images', 'optimized', 'sample.webp'), 'ok');
      fs.writeFileSync(
        path.join(tmpDir, 'index.html'),
        '<!doctype html><script type="module" src="/assets/index-test.js"></script>'
      );

      // Clean eager chunk passes
      fs.writeFileSync(
        path.join(tmpDir, 'assets', 'index-test.js'),
        'export const idx = {"962-leek-road":"trent-terrace-facade"};'
      );
      expect(verifyDistDirectory({ distDir: tmpDir, publicHeadersPath: null }).errors).toHaveLength(
        0
      );

      // Leaked full COMPARISON_PAIRS payload fails
      fs.writeFileSync(
        path.join(tmpDir, 'assets', 'index-test.js'),
        'export const notes = "Bert Bentley’s October 1964 documentary view along the east-side frontage";'
      );
      const leaked = verifyDistDirectory({ distDir: tmpDir, publicHeadersPath: null });
      expect(leaked.errors.some((e) => e.includes('COMPARISON_PAIRS'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
