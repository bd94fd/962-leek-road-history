import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { LiteYouTubeEmbed } from '../components/LiteYouTubeEmbed';
import { HistoricMapToolbar } from '../components/map/HistoricMapToolbar';
import imageManifest from '../data/imageManifest.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { HISTORIC_OVERLAYS, LOCAL_MAP_PLATES, MAP_LANDMARKS } from '../data/mapData';
import type { HistoricOverlayId } from '../data/mapRegistry';
import { getStoryMapSpotlightContext } from '../data/storyNarrativePolish';
import { filterPublicLandmarks, filterPublicStories } from '../utils/publicVisibility';
import { getStoryMapLayerById, selectHistoricLayerForStory } from '../utils/storyMapLayer';

const ROOT = process.cwd();

describe('Map Homonyms, 5 Staffordshire Maps, Story-Year Spotlight & Mobile WCAG bundle', () => {
  it('excludes all 28 removed out-of-county homonyms from imageManifest.json and validates synthetic fixtures', async () => {
    const removedBfaIds = [
      'EPW042882',
      'EPW042883',
      'EPW042884',
      'EPW042885',
      'EPW042886',
      'EPW043449',
      'EPW043450',
      'EPW043451',
      'EPW043452',
      'EPW043453',
      'EPW043454',
      'EPW043455',
      'EPW043456',
      'EPW006125',
      'EPW006126',
      'EPW013011',
      'EPW013019',
      'EPW020928',
      'EPW020929',
      'EPW020941',
      'EPW020942',
      'EPW020943',
      'EPW020944',
      'EPW020945',
      'EPW021110',
      'EPW021112',
    ];
    const manifestFiles = imageManifest.map((entry) => entry.file.toLowerCase());
    for (const id of removedBfaIds) {
      expect(manifestFiles.some((f) => f.includes(id.toLowerCase()))).toBe(false);
    }
    expect(manifestFiles).not.toContain(
      'pasttrack_1934_bethesda_sunday_school_hednesford_4013.jpg'
    );
    expect(manifestFiles).not.toContain('pasttrack_1086_hednesford_12896.jpg');

    // @ts-expect-error -- .mjs validator script has no declaration file
    const { validateImageManifestDataset } = await import('../../scripts/validate-records.mjs');
    expect(validateImageManifestDataset(imageManifest)).toEqual([]);

    const badFixture = [
      {
        file: 'bfa_hartshill_quarries.jpg',
        caption: "Jee's Granite at Hartshill Quarries, Nuneaton",
      },
      {
        file: 'bfa_new_basford.jpg',
        caption: "Shipstone's Mineral Waters, New Basford, Nottinghamshire",
      },
      {
        file: 'pasttrack_hednesford.jpg',
        caption: 'Bethesda Sunday School, Hednesford, Cannock Chase',
      },
      {
        file: 'stockton_brook_house.jpg',
        caption: 'Terraced cottage on Leek New Road, Stockton Brook',
      },
    ];
    const badErrors = validateImageManifestDataset(badFixture);
    expect(badErrors.length).toBeGreaterThanOrEqual(4);

    const goodFixture = [
      {
        file: 'hartshill_stoke.jpg',
        caption: 'Hartshill, Stoke-on-Trent Victorian terrace',
      },
      {
        file: 'basford_newcastle.jpg',
        caption: 'Basford, Newcastle-under-Lyme bank view',
      },
      {
        file: 'caldon_canal_stockton_brook.jpg',
        caption: 'Grade II Stockton Brook Top Lock on the Caldon Canal',
      },
    ];
    expect(validateImageManifestDataset(goodFixture)).toEqual([]);
  });

  it('wires all 5 verified Staffordshire historic maps and fixes Ash Hall bounds', () => {
    const newOverlayIds: HistoricOverlayId[] = [
      'bl-osd-347-cheadle-1837',
      'tithe-bucknall-bagnall-1845',
      'tithe-botteslow-1849',
      'os-milton-caldon-1890',
      'os-natgrid-abbey-hulton-1967',
    ];
    for (const id of newOverlayIds) {
      expect(HISTORIC_OVERLAYS.some((o) => o.id === id)).toBe(true);
      const plate = LOCAL_MAP_PLATES[id];
      expect(plate).toBeDefined();
      expect(fs.existsSync(path.join(ROOT, 'public', 'images', plate.imageFile))).toBe(true);
    }

    const ashHallLandmark = MAP_LANDMARKS.find((lm) => lm.id === 'ash-hall-bucknall');
    expect(ashHallLandmark).toBeDefined();
    for (const plateId of ['ash-hall-os-1899', 'ash-hall-os-1937'] as const) {
      const [[south, west], [north, east]] = LOCAL_MAP_PLATES[plateId].bounds;
      expect(ashHallLandmark?.lat).toBeGreaterThanOrEqual(south);
      expect(ashHallLandmark?.lat).toBeLessThanOrEqual(north);
      expect(ashHallLandmark?.lon).toBeGreaterThanOrEqual(west);
      expect(ashHallLandmark?.lon).toBeLessThanOrEqual(east);
    }
  });

  it('keeps Story-Year layer selection identical across Explore, Reader, and Map for all stories with zero fallbacks or public Trent Terrace leaks', () => {
    const publicStories = filterPublicStories(ENRICHED_LOCAL_STORIES, false);
    expect(publicStories.length).toBeGreaterThanOrEqual(43);

    for (const story of ENRICHED_LOCAL_STORIES) {
      const summary = LOCAL_STORY_SUMMARIES.find((s) => s.id === story.id);
      expect(summary).toBeDefined();
      const fromSummary = selectHistoricLayerForStory(summary as NonNullable<typeof summary>);
      const fromEnriched = selectHistoricLayerForStory(story);
      const fromExplicitCoords = selectHistoricLayerForStory({
        era: story.era,
        lat: story.landmark.lat,
        lon: story.landmark.lon,
        preferredHistoricLayerId: story.preferredHistoricLayerId,
        focalMapYear: story.focalMapYear,
      });
      expect(fromEnriched).toEqual(fromSummary);
      expect(fromExplicitCoords).toEqual(fromSummary);

      expect(getStoryMapLayerById(fromEnriched.layerId)).toEqual(fromEnriched);
    }

    for (const story of publicStories) {
      const layer = selectHistoricLayerForStory(story);
      const context = getStoryMapSpotlightContext(story, layer);
      expect(context.eraWhy).not.toContain('matches this story’s era');
      expect(context.eraWhy).not.toContain('Trent Terrace');
    }

    const youngTrent = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'young-river-trent');
    expect(selectHistoricLayerForStory(youngTrent as NonNullable<typeof youngTrent>).layerId).toBe(
      'bl-osd-346-stoke-1836'
    );

    const bucknallHospital = ENRICHED_LOCAL_STORIES.find(
      (s) => s.id === 'bucknall-hospital-and-ash-hall'
    );
    expect(
      selectHistoricLayerForStory(bucknallHospital as NonNullable<typeof bucknallHospital>).layerId
    ).toBe('bucknall-hospital-1902');

    const homeFront = ENRICHED_LOCAL_STORIES.find(
      (s) => s.id === 'corridor-home-front-civil-defence'
    );
    expect(selectHistoricLayerForStory(homeFront as NonNullable<typeof homeFront>).layerId).toBe(
      'nls-newpopular-1945'
    );

    const fireRescue = ENRICHED_LOCAL_STORIES.find(
      (s) => s.id === 'hanley-fire-brigade-and-berry-hill-rescue'
    );
    expect(selectHistoricLayerForStory(fireRescue as NonNullable<typeof fireRescue>).layerId).toBe(
      'nls-6inch'
    );

    const publicLandmarks = filterPublicLandmarks(MAP_LANDMARKS, false);
    const allLandmarks = filterPublicLandmarks(MAP_LANDMARKS, true);
    expect(allLandmarks.length).toBe(MAP_LANDMARKS.length);
    expect(allLandmarks.length).toBeGreaterThanOrEqual(127);
    expect(publicLandmarks.length).toBeGreaterThanOrEqual(121);
    expect(publicLandmarks.length).toBeLessThan(allLandmarks.length);
  });

  it('passes axe-core label-content-name-mismatch on mobile HistoricMapToolbar (both states) and LiteYouTubeEmbed', async () => {
    const nullRef = { current: null };
    const baseToolbarProps = {
      isMobileViewport: true,
      comparisonMode: 'fade' as const,
      onSelectComparisonMode: vi.fn(),
      historicOpacity: 85,
      activeBaseBadgeLabel: 'Today',
      activeHistoricBadgeLabel: 'c. 1900 OS 6-inch',
      activeHistoricOverlayLabel: 'c. 1900 OS 6-inch 2nd Edition',
      activeHistoricOverlayShortLabel: '1900 OS',
      activeHistoricOverlayEra: '1900',
      onPreviewOpacity: vi.fn(),
      onCommitOpacity: vi.fn(),
      spyglassPresets: [{ id: 'm', label: 'Medium', radius: 120 }],
      spyglassLens: { x: 200, y: 200, radius: 120 },
      onSelectSpyglassPreset: vi.fn(),
      isStackedSideBySide: false,
      splitPercent: 50,
      tourActive: false,
      activeTour: {
        id: 'chronological-era' as const,
        title: 'Test Tour',
        subtitle: '',
        description: '',
        routeColor: '#8B4513',
        stops: [],
      },
      tourToggleBtnRef: nullRef,
      onToggleTour: vi.fn(),
      layersPopoverOpen: false,
      setLayersPopoverOpen: vi.fn(),
      layersBtnRef: nullRef,
      layersPopoverRef: nullRef,
      comparisonBarRef: nullRef,
      activeLayerFilterCount: 0,
      onRecenter: vi.fn(),
      moreMenuOpen: false,
      toggleMoreMenu: vi.fn(),
      closeMoreMenu: vi.fn(),
      moreContainerRef: nullRef,
      moreMenuRef: nullRef,
      moreBtnRef: nullRef,
      keyword: '',
      setKeyword: vi.fn(),
      pinFilter: 'All' as const,
      onApplyPinFilter: vi.fn(),
      historicLayerId: 'nls-6inch' as const,
      setHistoricLayerId: vi.fn(),
      baseLayerId: 'osm' as const,
      setBaseLayerId: vi.fn(),
      tileMode: 'live' as const,
      setTileMode: vi.fn(),
      isOnline: true,
      activeWmsIds: [],
      onToggleWms: vi.fn(),
      showBoreholes: false,
      setShowBoreholes: vi.fn(),
      showStatutoryHeritage: false,
      setShowStatutoryHeritage: vi.fn(),
      showAerialViews: false,
      setShowAerialViews: vi.fn(),
      showTerraceOutline: false,
      setShowTerraceOutline: vi.fn(),
      selectedTrailId: null,
      onApplyTrail: vi.fn(),
      measureMode: 'off' as const,
      setMeasureMode: vi.fn(),
      onClearMeasure: vi.fn(),
      onCopyShareLink: vi.fn(),
      shareCopied: false,
      includePrivate962: false,
      setLiveStatus: vi.fn(),
    } as unknown as Parameters<typeof HistoricMapToolbar>[0];

    const { container, rerender } = render(<HistoricMapToolbar {...baseToolbarProps} />);
    const eraBtn = screen.getByRole('button', { name: /switch to Today map/i });
    expect(eraBtn.getAttribute('aria-label')).toBe('1900 Map ⇄ Today, switch to Today map');
    const eraAxe = await axe.run(container, {
      rules: { 'label-content-name-mismatch': { enabled: true } },
    });
    expect(eraAxe.violations.filter((v) => v.id === 'label-content-name-mismatch')).toHaveLength(0);

    rerender(<HistoricMapToolbar {...baseToolbarProps} historicOpacity={0} />);
    const todayBtn = screen.getByRole('button', { name: /Today ⇄ 1900 Map, switch to 1900 Map/i });
    expect(todayBtn.getAttribute('aria-label')).toBe('Today ⇄ 1900 Map, switch to 1900 Map');
    const todayAxe = await axe.run(container, {
      rules: { 'label-content-name-mismatch': { enabled: true } },
    });
    expect(todayAxe.violations.filter((v) => v.id === 'label-content-name-mismatch')).toHaveLength(
      0
    );

    const yt = render(
      <LiteYouTubeEmbed
        youtubeId="dQw4w9WgXcQ"
        title="Bucknall Archive Film"
        channel="MACE Archive"
        startSeconds={520}
      />
    );
    const ytAxe = await axe.run(yt.container, {
      rules: { 'label-content-name-mismatch': { enabled: true } },
    });
    expect(ytAxe.violations.filter((v) => v.id === 'label-content-name-mismatch')).toHaveLength(0);
  });

  it('enforces 44px mobile touch targets on StoryReaderModal, AudioTourMiniPlayer, and Leaflet zoom controls', () => {
    const readerSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'StoryReaderModal.tsx'),
      'utf8'
    );
    const miniPlayerSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'AudioTourMiniPlayer.tsx'),
      'utf8'
    );
    const cssSrc = fs.readFileSync(path.join(ROOT, 'src', 'index.css'), 'utf8');

    expect(readerSrc).not.toMatch(/(?<!sm:)min-h-\[36px\] rounded-full/);
    expect(readerSrc).not.toMatch(/(?<!sm:)min-h-\[38px\] rounded-full/);
    expect(miniPlayerSrc).not.toContain('min-h-[34px] sm:min-h-[28px]');
    expect(miniPlayerSrc).toContain('min-h-[44px] sm:min-h-[36px]');
    expect(cssSrc).toMatch(
      /@media \(max-width: 767px\)[\s\S]*?\.leaflet-container\.leaflet-container \.leaflet-bar a\s*\{[\s\S]*?width:\s*44px;[\s\S]*?height:\s*44px;/
    );
  });
});
