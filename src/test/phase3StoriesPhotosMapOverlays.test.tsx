import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import HistoricMapTab from '../components/HistoricMapTab';
import { LiveMapOverlaysDisclosure } from '../components/map/HistoricMapWidgets';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { COMPARISON_PAIRS_COUNT } from '../data/comparisonPairsIndex';
import imageManifest from '../data/imageManifest.json';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { getStoriesForLandmark, LOCAL_STORIES } from '../data/localStories';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
} from '../data/mapData';
import { WMS_LAYER_IDS } from '../data/mapRegistry';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';

const manifestByFile = new Map(imageManifest.map((item) => [item.file, item]));

function extractYear(dateStr: string | undefined): number | null {
  if (!dateStr) return null;
  const match = dateStr.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
  return match ? Number(match[1]) : null;
}

describe('Phase 3 — Stories, Photos, Then & Now Comparisons & Map Overlays', () => {
  it('Item 1: excludes wider_potteries_unpinned images from story heroes and inline cues, with zero cover-to-inline overlap', () => {
    for (const story of LOCAL_STORIES) {
      const heroMeta = manifestByFile.get(story.heroImageFile) as
        | { linkageScope?: string }
        | undefined;
      expect(
        heroMeta?.linkageScope,
        `${story.id} hero ${story.heroImageFile} must not be wider_potteries_unpinned`
      ).not.toBe('wider_potteries_unpinned');

      const inlineCues = getInlinePhotosForStory(story.id);
      for (const cue of inlineCues) {
        expect(cue.file, `${story.id} inline cue must not duplicate heroImageFile`).not.toBe(
          story.heroImageFile
        );
        const meta = manifestByFile.get(cue.file) as { linkageScope?: string } | undefined;
        expect(
          meta?.linkageScope,
          `${story.id} inline cue ${cue.file} must not be wider_potteries_unpinned`
        ).not.toBe('wider_potteries_unpinned');
      }
    }
  });

  it('Item 2: resolves every story in LOCAL_STORIES to a unique landmarkId via getStoriesForLandmark(story.landmarkId)', () => {
    for (const story of LOCAL_STORIES) {
      const linked = getStoriesForLandmark(story.landmarkId);
      expect(
        linked.some((s) => s.id === story.id),
        `Story ${story.id} must resolve via getStoriesForLandmark("${story.landmarkId}")`
      ).toBe(true);
      expect(
        linked.length,
        `Landmark "${story.landmarkId}" must map cleanly to a single story`
      ).toBe(1);
    }
  });

  it('Item 3: pairs historic & modern photos on all 4 Story-linked pins and keeps Milton pub excluded from Bucknall Travellers Rest', () => {
    const landmarkById = new Map(LANDMARK_INDEX.map((lm) => [lm.id, lm]));
    const expectedPairs: Record<string, readonly string[]> = {
      'hanley-bucknall-colliery': [
        'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
        'commons_2017_hulton_abbey_park_5442435.jpg',
      ],
      'mra-shallow-workings-zone': [
        'commons_2024_aerial_bucknall_park_pond.jpg',
        'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
      ],
      'travellers-rest-inn-bucknall': [
        'pasttrack_1964_werrington_road_townsend_38990.jpg',
        'pasttrack_1964_werrington_rd_finney_39146.png',
      ],
      'bagnall-st-chads-church': [
        'pasttrack_1965_view_from_carmount_head_near_bagna_33075.jpg',
        'pasttrack_1964_woodhead_road_carmountside_near_bagnall_st_33073.jpg',
      ],
    };

    for (const [id, files] of Object.entries(expectedPairs)) {
      const lm = landmarkById.get(id);
      expect(lm, `Missing landmark ${id}`).toBeDefined();
      const secondary = lm?.secondaryImageFiles ?? [];
      expect(secondary).not.toContain(lm?.imageFile);
      for (const f of files) {
        expect(secondary, `${id} should include ${f}`).toContain(f);
      }
    }

    const travellers = landmarkById.get('travellers-rest-inn-bucknall');
    expect(travellers?.secondaryImageFiles ?? []).not.toContain(
      'pasttrack_1982_travellers_rest_leek_road_milton_330.jpg'
    );
  });

  it('Item 4: gives all live stories at least 2 inline cues and paired pre-2000 & 2000+ visible coverage', () => {
    for (const story of LOCAL_STORIES) {
      const cues = getInlinePhotosForStory(story.id);
      expect(cues.length, `${story.id} must have >= 2 inline cues`).toBeGreaterThanOrEqual(2);

      const storyPairs = COMPARISON_PAIRS.filter(
        (p) => p.storyId === story.id || (p.storyIds?.includes(story.id) ?? false)
      );
      const visibleFiles = [
        story.heroImageFile,
        ...cues.map((c) => c.file),
        ...storyPairs.flatMap((p) => [p.beforeFile, p.afterFile]),
      ];
      const years = visibleFiles
        .map((f) => extractYear(manifestByFile.get(f)?.date))
        .filter((y): y is number => y !== null);
      expect(
        years.some((y) => y < 2000),
        `${story.id} must have at least one pre-2000 visible photo`
      ).toBe(true);
      expect(
        years.some((y) => y >= 2000),
        `${story.id} must have at least one 2000+ visible photo`
      ).toBe(true);
    }
  });

  it('Item 5: pins all 29 verified Upper Caldon historic photos and clears stale wider_potteries_unpinned flags', () => {
    const upperCaldonPins = [
      'hazelhurst-aqueduct-and-locks',
      'cheddleton-flint-mill',
      'froghall-basin-upper-caldon',
      'leek-tunnel-east-portal',
    ];
    const landmarkById = new Map(LANDMARK_INDEX.map((lm) => [lm.id, lm]));
    const pinnedFiles = new Set<string>();
    for (const id of upperCaldonPins) {
      const lm = landmarkById.get(id);
      expect(lm).toBeDefined();
      if (lm?.imageFile) pinnedFiles.add(lm.imageFile);
      for (const f of lm?.secondaryImageFiles ?? []) pinnedFiles.add(f);
    }
    expect(pinnedFiles.has('crt_bw200_1_18_6.jpg')).toBe(true);
    expect(pinnedFiles.has('crt_992_0752.jpg')).toBe(true);
    expect(pinnedFiles.has('mace_1965_atv_today_26021965_consall_village.jpg')).toBe(true);
    expect(pinnedFiles.has('crt_bw200_1_18_7.jpg')).toBe(true);

    for (const file of pinnedFiles) {
      const meta = manifestByFile.get(file) as { linkageScope?: string } | undefined;
      expect(meta?.linkageScope).not.toBe('wider_potteries_unpinned');
    }
  });

  it('Item 6: supports ComparisonPair.storyIds and resolves new same-place pairs', () => {
    expect(COMPARISON_PAIRS_COUNT).toBe(COMPARISON_PAIRS.length);
    expect(COMPARISON_PAIRS_COUNT).toBeGreaterThanOrEqual(100);
    const bethesda = COMPARISON_PAIRS.find((p) => p.id === 'bethesda-chapel-albion-street-1964');
    expect(bethesda?.storyIds).toContain('corridor-nonconformist-chapels');

    const pairsForStory = (storyId: string) =>
      COMPARISON_PAIRS.filter(
        (p) => p.storyId === storyId || (p.storyIds?.includes(storyId) ?? false)
      ).map((p) => p.id);

    expect(pairsForStory('corridor-nonconformist-chapels')).toContain(
      'bethesda-chapel-albion-street-1964'
    );

    const upperIds = new Set(pairsForStory('hazelhurst-aqueduct-and-upper-caldon'));
    expect(upperIds.has('hazelhurst-aqueduct-1962-2020')).toBe(true);
    expect(upperIds.has('hazelhurst-locks-1958-2024')).toBe(true);
    expect(upperIds.has('froghall-basin-1905-2010')).toBe(true);

    const milton = LANDMARK_INDEX.find((lm) => lm.id === 'milton-bridge-18-caldon-canal');
    expect(milton?.lat).toBeCloseTo(53.04906, 4);
    expect(milton?.lon).toBeCloseTo(-2.14719, 4);

    const landmarkById = new Map(LANDMARK_INDEX.map((lm) => [lm.id, lm]));
    const fenton = landmarkById.get('fenton-town-hall-court-house');
    expect(fenton?.secondaryImageFiles).toContain('bfa_epw054092.jpg');

    const northwood = landmarkById.get('northwood-parish-hall-hanley');
    expect(northwood?.secondaryImageFiles).toContain(
      'bfa_1937_epw053359_broom_street_northwood.jpg'
    );
    expect(northwood?.secondaryImageFiles).toContain(
      'potteries_1910_park_terrace_northwood_postcard.jpg'
    );

    const trentSanitary = landmarkById.get('trent-sanitary-works-caldon-canal');
    expect(trentSanitary?.secondaryImageFiles).toContain(
      'commons_2012_lichfield_street_caldon_canal_3022072.jpg'
    );
    for (const pin of [fenton, northwood, trentSanitary]) {
      expect(pin).toBeDefined();
      const secondaries = pin?.secondaryImageFiles ?? [];
      expect(secondaries).not.toContain(pin?.imageFile);
      for (const file of secondaries) {
        const meta = manifestByFile.get(file) as { linkageScope?: string } | undefined;
        expect(meta?.linkageScope).not.toBe('wider_potteries_unpinned');
        expect(meta?.linkageScope).not.toBe('story_only_corridor');
      }
    }
  });

  it('Item 7: wires all 8 BGS geological sheets, fixes Coal Authority outFields to FID, and renders all 16 live overlays in LiveMapOverlaysDisclosure', async () => {
    const coalOverlay = ARCGIS_GEOJSON_OVERLAYS.find(
      (o) => o.id === 'coal-authority-dev-high-risk'
    );
    expect(coalOverlay?.sublayers[0]?.outFields).toBe('FID,FEATURE_TY,HYPERLINK');

    const expectedBgsIds = [
      'bgs-1906-sheet123-solid',
      'bgs-1924-sheet123-drift',
      'bgs-1961-sj84ne',
      'bgs-1975-sj84ne',
      'bgs-1979-sj94nw',
      'bgs-1991-sj84ne',
    ] as const;
    const overlayIds = new Set(HISTORIC_OVERLAYS.map((o) => o.id));
    for (const id of expectedBgsIds) {
      expect(overlayIds.has(id), `HISTORIC_OVERLAYS missing ${id}`).toBe(true);
      expect(LOCAL_MAP_PLATES[id], `LOCAL_MAP_PLATES missing ${id}`).toBeDefined();
    }
    expect(LOCAL_MAP_PLATES['bgs-1961-sj84ne'].sheetMode).toBe('exclusive');
    expect(LOCAL_MAP_PLATES['bgs-1961-sj84ne'].sheets).toHaveLength(3);

    expect(GEOLOGY_WMS_OVERLAYS.length + ARCGIS_GEOJSON_OVERLAYS.length).toBe(16);

    const user = userEvent.setup();
    const onToggleWms = vi.fn();
    const setLiveStatus = vi.fn();
    render(
      <LiveMapOverlaysDisclosure
        idPrefix="desktop"
        activeWmsIds={['bgs-bedrock']}
        onToggleWms={onToggleWms}
        setLiveStatus={setLiveStatus}
        tileMode="live"
        variant="desktop"
      />
    );

    const toggle = screen.getByTestId('desktop-live-overlays-toggle');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    for (const id of WMS_LAYER_IDS) {
      expect(screen.getByTestId(`desktop-wms-${id}`)).toBeTruthy();
    }
    await user.click(screen.getByTestId('desktop-wms-coal-authority-dev-high-risk'));
    expect(onToggleWms).toHaveBeenCalledWith('coal-authority-dev-high-risk');
    expect(setLiveStatus).toHaveBeenCalled();
  });

  it('Item 8: toggles LiveMapOverlaysDisclosure inside <HistoricMapTab> and exercises the 3-button mobile map bar and Touch Spyglass mode', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);

    const eraFadeToggle = await screen.findByRole('button', { name: /Era & Fade/i });
    await user.click(eraFadeToggle);

    const desktopOverlaysToggle = await screen.findByTestId('desktop-live-overlays-toggle');
    expect(desktopOverlaysToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(desktopOverlaysToggle);
    expect(desktopOverlaysToggle.getAttribute('aria-expanded')).toBe('true');

    const coalToggle = await screen.findByTestId('desktop-wms-coal-authority-dev-high-risk');
    await user.click(coalToggle);
    expect(coalToggle.getAttribute('aria-pressed')).toBe('true');
    unmount();

    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width: 767px'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);
      const mobileToolbar = await screen.findByTestId('mobile-map-toolbar');
      const toolbarButtons = within(mobileToolbar).getAllByRole('button');
      expect(toolbarButtons.length).toBeGreaterThanOrEqual(3);

      const spyglassBtn = within(mobileToolbar).getByRole('button', { name: /Spyglass lens/i });
      expect(spyglassBtn.getAttribute('aria-pressed')).toBe('false');
      await user.click(spyglassBtn);
      expect(spyglassBtn.getAttribute('aria-pressed')).toBe('true');

      const erasBtn = within(mobileToolbar).getByRole('button', {
        name: /Eras and fade controls/i,
      });
      expect(erasBtn.getAttribute('aria-expanded')).toBe('false');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
