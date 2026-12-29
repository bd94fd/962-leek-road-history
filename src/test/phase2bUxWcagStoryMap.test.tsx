import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import exploreMedia from '../data/exploreMedia.json';
import { LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { parseHashState } from '../utils/hashState';
import { resolveLocalPlateForPoint } from '../utils/leafletLayerHelper';
import { filterPublicStories } from '../utils/publicVisibility';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';

describe('Phase 2B — UX, WCAG AA/AAA, and Story-Year Map Fixes', () => {
  afterEach(() => {
    cleanup();
  });

  it('selects accurate bounds-aware and explicit story-year historic map layers', () => {
    const byId = new Map(LOCAL_STORY_SUMMARIES.map((s) => [s.id, s]));

    const gasDepot = byId.get('secret-wwi-gas-depot');
    expect(gasDepot).toBeDefined();
    if (gasDepot) {
      const sel = selectHistoricLayerForStory({
        era: gasDepot.era,
        preferredHistoricLayerId: gasDepot.preferredHistoricLayerId,
        focalMapYear: gasDepot.focalMapYear,
      });
      expect(sel.layerId).toBe('nls-popular-1919');
      expect(sel.yearLabel).toBe('1920s');
    }

    const bentilee = byId.get('bentilee-ubberley-postwar-renewal');
    expect(bentilee).toBeDefined();
    if (bentilee) {
      const sel = selectHistoricLayerForStory({
        era: bentilee.era,
        preferredHistoricLayerId: bentilee.preferredHistoricLayerId,
        focalMapYear: bentilee.focalMapYear,
      });
      expect(sel.layerId).toBe('nls-natgrid-10k');
      expect(sel.yearLabel).toBe('1950s');
    }

    const hanleyPark = byId.get('hanley-park-and-joiners-square');
    expect(hanleyPark).toBeDefined();
    if (hanleyPark) {
      const sel = selectHistoricLayerForStory({
        era: hanleyPark.era,
        preferredHistoricLayerId: hanleyPark.preferredHistoricLayerId,
        focalMapYear: hanleyPark.focalMapYear,
      });
      expect(sel.layerId).toBe('hanley-park-plans-1897');
      expect(sel.yearLabel).toBe('1897');
    }

    const trentTerrace = byId.get('962-leek-road-trent-terrace');
    expect(trentTerrace).toBeDefined();
    if (trentTerrace) {
      const sel = selectHistoricLayerForStory({
        era: trentTerrace.era,
        preferredHistoricLayerId: trentTerrace.preferredHistoricLayerId,
        focalMapYear: trentTerrace.focalMapYear,
      });
      expect(sel.layerId).toBe('nls-natgrid-1250');
      expect(sel.yearLabel).toBe('1950s');
    }

    // Bounds-aware pre-1858 selection
    expect(
      selectHistoricLayerForStory({ era: '1840–1850', lat: 53.0265, lon: -2.153 }).layerId
    ).toBe('tithe-bucknall-bagnall-1845');
    expect(selectHistoricLayerForStory({ era: '1848', lat: 53.0265, lon: -2.153 }).layerId).toBe(
      'ivy-house-bucknall-1848'
    );
    expect(selectHistoricLayerForStory({ era: '1223–1538', lat: 53.042, lon: -2.14 }).layerId).toBe(
      'bl-osd-346-stoke-1836'
    );
    expect(selectHistoricLayerForStory({ era: '1223–1538', lat: 53.1, lon: -2.0 }).layerId).toBe(
      'nls-6inch-1st'
    );
    // Victorian-to-postwar railway era (1864-1962) uses representative midpoint (1913) and selects 1919 OS Popular Edition over pre-railway 1848 plate
    expect(
      selectHistoricLayerForStory({ era: '1864–1962', lat: 53.0252, lon: -2.1422 }).layerId
    ).toBe('nls-popular-1919');
  });

  it('falls back to a wider bundled plate for off-corridor remote layers while preserving local-only archival plates', () => {
    // Point outside the tight 1:1,250 Leek Road corridor crop (Hanley Park) falls back to a wider plate
    const fallbackPlate = resolveLocalPlateForPoint('nls-natgrid-1250', {
      lat: 53.016,
      lon: -2.174,
    });
    expect(fallbackPlate).toBeTruthy();
    expect(fallbackPlate?.bounds[0][0]).toBeLessThanOrEqual(53.016);
    expect(fallbackPlate?.bounds[1][0]).toBeGreaterThanOrEqual(53.016);
    expect(fallbackPlate?.bounds[0][1]).toBeLessThanOrEqual(-2.174);
    expect(fallbackPlate?.bounds[1][1]).toBeGreaterThanOrEqual(-2.174);

    // Local-only 1902 Bucknall Hospital plan stays intact even when viewport is at 962 Leek Road
    const hospitalPlate = resolveLocalPlateForPoint('bucknall-hospital-1902', {
      lat: 53.02656,
      lon: -2.15276,
    });
    expect(hospitalPlate?.imageFile).toContain('commons_1902_bucknall_hospital_plan');

    // Sheet-aware offline plate coverage across ALL 56 Stories, including Hazelhurst Aqueduct
    for (const story of LOCAL_STORY_SUMMARIES) {
      const sel = selectHistoricLayerForStory(story);
      const plate = resolveLocalPlateForPoint(sel.layerId, { lat: story.lat, lon: story.lon });
      expect(plate, `Story "${story.id}" should resolve to a local offline plate`).toBeTruthy();
      if (plate) {
        const boxes =
          plate.sheets && plate.sheets.length > 0
            ? plate.sheets.map((sheet) => sheet.bounds)
            : [plate.bounds];
        const covered = boxes.some(
          ([[south, west], [north, east]]) =>
            story.lat >= south && story.lat <= north && story.lon >= west && story.lon <= east
        );
        expect(
          covered,
          `Story "${story.id}" (${story.lat}, ${story.lon}) not covered by any sheet of ${plate.layerId}`
        ).toBe(true);
      }
    }
  });

  it('provides tailored non-generic eraDescriptions for all 37 HISTORIC_OVERLAYS', async () => {
    const { HISTORIC_OVERLAYS } = await import('../data/mapData');
    const { getStoryMapSpotlightContext } = await import('../data/storyNarrativePolish');
    const { getStoryMapLayerById } = await import('../utils/storyMapLayer');

    expect(HISTORIC_OVERLAYS.length).toBeGreaterThanOrEqual(37);
    const sampleStory = {
      id: 'sample-story',
      title: 'Sample Story',
      era: '1880–1960',
      spotToday: 'Look inside the amber ring.',
      landmark: { title: 'Bucknall Village', shortTitle: 'Bucknall Village' },
    };

    for (const overlay of HISTORIC_OVERLAYS) {
      const layer = getStoryMapLayerById(overlay.id, {
        era: overlay.era,
        shortLabel: overlay.shortLabel,
        label: overlay.label,
      });
      expect(layer, `Overlay "${overlay.id}" should resolve via getStoryMapLayerById`).toBeTruthy();
      if (layer) {
        const ctx = getStoryMapSpotlightContext(sampleStory, layer);
        expect(
          ctx.eraWhy,
          `Overlay "${overlay.id}" fell back to generic eraDescription`
        ).not.toContain('matches this story’s era');
      }
    }
  });

  it('uses verified photographic covers for the 5 swapped stories and keeps secret-wwi-gas-depot hook factual with expanded Wave 7 paragraphs', () => {
    const expectedCovers: Record<string, { file: string; landscape: boolean }> = {
      'corridor-nonconformist-chapels': {
        file: 'pasttrack_1963_bethesda_new_connexion_methodist_cha_38280.jpg',
        landscape: false,
      },
      'corridor-friendly-societies-unions-whitley-council': {
        file: 'pasttrack_1910_1912_ancient_shepherds_milton_48508.jpg',
        landscape: true,
      },
      'hanley-pottery-bucknall-new-road': {
        file: 'pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg',
        landscape: true,
      },
      'coal-miners-under-bucknall': {
        file: 'pasttrack_1964_view_east_abbey_lane_38825.jpg',
        landscape: true,
      },
      'shelton-bar-ironworks-and-corridor-industry': {
        file: 'nrm_1950s_1983_5236_56031_daily_herald_shelton_works.jpg',
        landscape: true,
      },
    };

    const mediaMap = exploreMedia as Record<string, { variant: { width: number; height: number } }>;

    for (const [storyId, expected] of Object.entries(expectedCovers)) {
      const summary = LOCAL_STORY_SUMMARIES.find((s) => s.id === storyId);
      expect(summary?.heroImageFile).toBe(expected.file);
      const media = mediaMap[expected.file];
      expect(media).toBeDefined();
      if (expected.landscape) {
        expect(media.variant.width).toBeGreaterThan(media.variant.height);
      } else {
        expect(media.variant.width).toBeGreaterThan(0);
        expect(media.variant.height).toBeGreaterThan(0);
      }
    }

    const gasStory = LOCAL_STORIES.find((s) => s.id === 'secret-wwi-gas-depot');
    expect(gasStory).toBeDefined();
    expect(gasStory?.paragraphs.length).toBeGreaterThanOrEqual(8);
    expect(gasStory?.paragraphs.length).toBeLessThanOrEqual(20);
    const gasText = [gasStory?.title, gasStory?.hook, ...(gasStory?.paragraphs ?? [])].join(' ');
    expect(gasText).toContain('650,000');
    expect(gasText).toContain('459');
  });

  it('satisfies WCAG 2.5.3 AA label-content-name-mismatch on all story Play buttons', async () => {
    const originalAudio = window.Audio;
    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: class MockAudio {
        src = '';
        playbackRate = 1;
        currentTime = 0;
        duration = 90;
        canPlayType(type: string) {
          return type === 'audio/mpeg' ? 'probably' : '';
        }
        play() {
          return Promise.resolve();
        }
        pause() {}
      },
    });
    try {
      window.history.replaceState(null, '', '/');
      render(<App />);

      const playButtons = await screen.findAllByTestId(/^story-card-play-/, {}, { timeout: 5000 });
      const expectedPublicCount = filterPublicStories(LOCAL_STORY_SUMMARIES, false).length;
      expect(playButtons.length).toBe(expectedPublicCount);

      for (const btn of playButtons) {
        const visibleText = (btn.textContent ?? '').replace(/\s+/g, ' ').trim();
        const ariaLabel = (btn.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim();
        expect(ariaLabel.toLowerCase().startsWith(visibleText.toLowerCase())).toBe(true);
      }
    } finally {
      Object.defineProperty(window, 'Audio', {
        configurable: true,
        writable: true,
        value: originalAudio,
      });
    }
  });

  it('normalizes legacy mode=split and mode=side-by-side hash URLs cleanly to fade', () => {
    expect(parseHashState('#tab=map&mode=split').map?.comparisonMode).toBe('fade');
    expect(parseHashState('#tab=map&mode=side-by-side').map?.comparisonMode).toBe('fade');
    expect(parseHashState('#tab=map&mode=spyglass').map?.comparisonMode).toBe('spyglass');
  });

  it('routes all 9 formerly out-of-bounds nls-25inch stories to full-corridor free layers and rejects out-of-bounds explicit overrides', () => {
    const byId = new Map(LOCAL_STORY_SUMMARIES.map((s) => [s.id, s]));
    const expectedLayers: ReadonlyArray<readonly [string, string]> = [
      ['potters-lead-poisoning-and-silicosis', 'nls-6inch'],
      ['berry-hill-colliery-and-brickworks', 'nls-popular-1919'],
      ['milton-fenton-manor-branch-railways', 'nls-6inch'],
      ['street-rails-to-motor-buses-pet-pmt', 'nls-6inch'],
      ['corridor-catholic-missions-and-parishes', 'nls-6inch'],
      ['corridor-breweries-bakeries-and-markets', 'nls-6inch'],
      ['corridor-hartshill-infirmary-and-workhouse', 'nls-6inch'],
      ['corridor-brickworks-and-marl-holes', 'nls-6inch'],
      ['corridor-cinemas-dance-halls', 'nls-land-use-1930s'],
    ];

    for (const [storyId, expectedLayerId] of expectedLayers) {
      const summary = byId.get(storyId);
      expect(summary, `missing summary ${storyId}`).toBeDefined();
      expect(summary?.preferredHistoricLayerId).toBeUndefined();
      if (summary) {
        const selected = selectHistoricLayerForStory({
          era: summary.era,
          lat: summary.lat,
          lon: summary.lon,
          preferredHistoricLayerId: summary.preferredHistoricLayerId,
          focalMapYear: summary.focalMapYear,
        });
        expect(selected.layerId).toBe(expectedLayerId);
      }
    }

    // Explicit out-of-bounds nls-25inch override must fall back to automatic era selection
    const fallback1900 = selectHistoricLayerForStory({
      era: '1863–1972',
      lat: 53.05083,
      lon: -2.15139,
      preferredHistoricLayerId: 'nls-25inch',
      focalMapYear: 1898,
    });
    expect(fallback1900.layerId).toBe('nls-6inch');

    const fallback1924 = selectHistoricLayerForStory({
      era: '1748–1977',
      lat: 53.0124,
      lon: -2.1518,
      preferredHistoricLayerId: 'nls-25inch',
      focalMapYear: 1924,
    });
    expect(fallback1924.layerId).toBe('nls-popular-1919');

    // In-bounds 962-leek-road-trent-terrace nls-natgrid-1250 stays intact
    const inBounds962 = selectHistoricLayerForStory({
      era: '1904–2026',
      lat: 53.02656,
      lon: -2.15276,
      preferredHistoricLayerId: 'nls-natgrid-1250',
      focalMapYear: 1955,
    });
    expect(inBounds962.layerId).toBe('nls-natgrid-1250');
  });
});
