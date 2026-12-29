// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', () => ({ default: {} }));

import { LOCAL_STORIES } from '../data/localStories';
import { STORY_SUMMARY_BASES } from '../data/localStoriesIndex';
import { LOCAL_MAP_PLATES, MAP_LANDMARKS } from '../data/mapData';
import { getStoryMapSpotlightContext } from '../data/storyNarrativePolish';
import { resolveLocalPlateForPoint } from '../utils/leafletLayerHelper';
import { extractStoryFocalYear, selectHistoricLayerForStory } from '../utils/storyMapLayer';

describe('Workstream 2 — Story-Year Map spotlight, cluster clearing, era routing & offline plates', () => {
  it('populates bespoke spotToday on all 66 STORY_SUMMARY_BASES with zero generic spotlight fallbacks', () => {
    expect(STORY_SUMMARY_BASES.length).toBe(LOCAL_STORIES.length);
    const fullById = new Map(LOCAL_STORIES.map((s) => [s.id, s]));
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const genericFallbacks: string[] = [];

    for (const summary of STORY_SUMMARY_BASES) {
      const full = fullById.get(summary.id);
      const landmark = landmarkById.get(summary.landmarkId);
      expect(summary.spotToday).toBeTruthy();
      expect(summary.spotToday).toBe(full?.spotToday);
      expect(landmark).toBeDefined();
      if (!landmark) continue;

      const selection = selectHistoricLayerForStory(summary);
      const ctx = getStoryMapSpotlightContext({ ...summary, landmark }, selection);
      if (/Look closely at the street grid and boundary lines around/i.test(ctx.whereToLook)) {
        genericFallbacks.push(`${summary.id}: ${ctx.whereToLook}`);
      }
    }

    expect(genericFallbacks).toEqual([]);
  });

  it('clears nearby cluster markers (clusterMarkerByIdRef) at 64px radius around the spotlighted Story pin', () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), 'src/components/map/usePrimaryMapOverlays.ts'),
      'utf8'
    );
    expect(src).toMatch(/SPOTLIGHT_CLEAR_RADIUS_PX\s*=\s*64/);
    expect(src).toContain('clusterMarkerByIdRef.current');
    expect(src).toContain('isClusterWithinSpotlight');
  });

  it('routes Ash Hall, Norton-in-the-Moors, Hanley Cemetery, and formerly coarse 1-inch stories to in-era detail surveys', () => {
    expect(extractStoryFocalYear('1843–1904')).toBe(1874);

    const byId = new Map(STORY_SUMMARY_BASES.map((s) => [s.id, s]));
    const requireStory = (id: string) => {
      const s = byId.get(id);
      if (!s) throw new Error(`Missing story ${id}`);
      return s;
    };

    expect(selectHistoricLayerForStory(requireStory('job-meigh-ash-hall-estate')).layerId).toBe(
      'ash-hall-os-1899'
    );
    expect(
      selectHistoricLayerForStory(requireStory('norton-in-the-moors-and-st-bartholomews')).layerId
    ).toBe('nls-6inch');
    expect(
      selectHistoricLayerForStory(requireStory('hanley-cemetery-and-victorian-parishes')).layerId
    ).toBe('nls-6inch-1st');
    expect(
      selectHistoricLayerForStory(requireStory('hanley-libraries-museum-art-school')).layerId
    ).toBe('nls-natgrid-10k');
    expect(
      selectHistoricLayerForStory(requireStory('corridor-colour-glaze-chemical-works')).layerId
    ).toBe('nls-6inch');
    expect(
      selectHistoricLayerForStory(requireStory('etruria-hall-wedgwood-and-1930-pageant')).layerId
    ).toBe('nls-6inch');
  });

  it('hits the primary offline LOCAL_MAP_PLATES sheet for all 66 Stories with zero fallback misses', () => {
    const misses: string[] = [];
    for (const story of STORY_SUMMARY_BASES) {
      const sel = selectHistoricLayerForStory(story);
      const primary = LOCAL_MAP_PLATES[sel.layerId];
      const resolved = resolveLocalPlateForPoint(sel.layerId, { lat: story.lat, lon: story.lon });
      if (!primary || resolved !== primary) {
        misses.push(`${story.id} (${sel.layerId} @ ${story.lat}, ${story.lon})`);
      }
    }
    expect(misses).toEqual([]);
  });
});
