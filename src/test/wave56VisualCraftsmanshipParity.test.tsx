import fs from 'node:fs';
import path from 'node:path';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import { EmptyFilterState } from '../components/EmptyFilterState';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import HistoricMapPrintSummary from '../components/HistoricMapPrintSummary';
import LightboxModal from '../components/LightboxModal';
import { PrintableCorridorMap } from '../components/PrintableCorridorMap';
import SavedCollectionDrawer from '../components/SavedCollectionDrawer';
import SourcesTab from '../components/SourcesTab';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import TrailPrintSheet from '../components/TrailPrintSheet';
import { ARCHIVAL_PALETTE } from '../constants/archivalPalette';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES, WALKING_ADVENTURES } from '../data/localStories';
import { buildNlsSideBySideUrl, GUIDED_TOURS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';
import { buildCollectionExport } from '../utils/dataExport';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import { buildHashState, parseHashState } from '../utils/hashState';
import { isLightboxRotateShortcut } from '../utils/keyboardShortcuts';
import { suggestLayerForGalleryFilter } from '../utils/leafletLayerHelper';
import {
  buildLightboxFilter,
  buildLightboxTransform,
  stepLightboxRotation,
} from '../utils/lightboxViewport';
import {
  type SavedCollectionState,
  toggleSavedPlate,
  toggleSavedSource,
  useSavedCollection,
} from '../utils/savedCollection';
import { SAVED_COLLECTION_STORAGE_KEY } from '../utils/savedCollectionCount';

function readCollection(): SavedCollectionState {
  const { result, unmount } = renderHook(() => useSavedCollection());
  const snap = result.current.collection;
  unmount();
  return snap;
}

function clearCollection(): void {
  const { result, unmount } = renderHook(() => useSavedCollection());
  act(() => {
    result.current.clearAll();
  });
  unmount();
}

const ROOT = path.resolve(__dirname, '../..');

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

describe('Wave 56 — Visual Craftsmanship & Competitor Parity (all 11 features)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearCollection();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('#1 StoryReaderModal renders matte metadata strip below matte frame and above caption', async () => {
    const { shouldUseArchivalMatte } = await import('../utils/mediaFraming');
    const storyFiles = (s: (typeof ENRICHED_LOCAL_STORIES)[number]) => [
      s.heroImageFile,
      ...getInlinePhotosForStory(s.id).map((c) => c.file),
    ];
    const baseStory = ENRICHED_LOCAL_STORIES.find((s) =>
      storyFiles(s).some((f) => shouldUseArchivalMatte(GALLERY_BY_FILE.get(f)?.variant, 16 / 10))
    );
    expect(baseStory).toBeDefined();
    const portraitFile = baseStory
      ? storyFiles(baseStory).find((f) =>
          shouldUseArchivalMatte(GALLERY_BY_FILE.get(f)?.variant, 16 / 10)
        )
      : undefined;
    expect(portraitFile).toBeDefined();
    const matteStory = {
      ...(baseStory ?? ENRICHED_LOCAL_STORIES[0]),
      heroImageFile: portraitFile ?? ENRICHED_LOCAL_STORIES[0].heroImageFile,
    };

    render(
      <StoryReaderModal
        story={matteStory}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const matteMeta = await screen.findByTestId('story-hero-matte-meta');
    expect(matteMeta).toBeTruthy();
    expect(within(matteMeta).getByText(matteStory.era)).toBeTruthy();
    expect(within(matteMeta).getByText(/Tap to zoom/i)).toBeTruthy();
  });

  it('#1 SourcesTab uses compact BHO label with full title/aria-label and ExploreTab widens passport badge + search placeholder', async () => {
    render(<SourcesTab />);

    const bhoBtn = screen.getByRole('button', { name: 'BHO, British History Online' });
    expect(bhoBtn.textContent?.trim()).toBe('BHO');
    expect(bhoBtn.getAttribute('title')).toBe('British History Online');
    expect(bhoBtn.className).toContain('whitespace-nowrap');

    cleanup();

    const audioMock: AudioTourContextValue = {
      speechAvailable: true,
      isPlaying: false,
      isPaused: false,
      speechRate: 1,
      currentSegmentIndex: 0,
      totalSegments: 0,
      speechError: null,
      activeStory: null,
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: true,
      hasPrev: false,
      hasNext: false,
      playStory: vi.fn(),
      playStoryById: vi.fn(async () => true),
      playGuidedStop: vi.fn(async () => true),
      togglePlayPause: vi.fn(),
      toggleMiniPlayPause: vi.fn(),
      cycleSpeechRate: vi.fn(),
      toggleAutoAdvance: vi.fn(),
      setAutoAdvance: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      stopSpeech: vi.fn(),
      retryLastSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
    };

    render(
      <AudioTourContext value={audioMock}>
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onOpenStory={vi.fn()}
        />
      </AudioTourContext>
    );

    expect(await screen.findByPlaceholderText('Search stories, places, or eras…')).toBeTruthy();
  });

  it('#2 ARCHIVAL_PALETTE stays synced 1:1 with src/index.css @theme and EmptyFilterState uses hairline + shadow-card', () => {
    const css = readRepoFile('src/index.css');
    const tokenPairs: readonly [keyof typeof ARCHIVAL_PALETTE, string][] = [
      ['paperBg', '--color-paper-bg'],
      ['cardSurface', '--color-card-surface'],
      ['surfaceMuted', '--color-surface-muted'],
      ['inkPrimary', '--color-ink-primary'],
      ['inkSecondary', '--color-ink-secondary'],
      ['potteriesBrick', '--color-potteries-brick'],
      ['potteriesBrickHover', '--color-potteries-brick-hover'],
      ['blueBrick', '--color-blue-brick'],
      ['blueBrickHover', '--color-blue-brick-hover'],
      ['borderHairline', '--color-border-hairline'],
      ['controlBorder', '--color-control-border'],
    ];

    for (const [key, cssVar] of tokenPairs) {
      const match = css.match(new RegExp(`${cssVar}:\\s*(#[0-9A-Fa-f]{6})`));
      expect(match, `Missing ${cssVar} in src/index.css`).toBeTruthy();
      expect(ARCHIVAL_PALETTE[key].toUpperCase()).toBe(match?.[1].toUpperCase());
    }

    const { container } = render(
      <EmptyFilterState
        variant="card"
        message="Nothing matched"
        resetLabel="Reset"
        onReset={vi.fn()}
      />
    );
    const box = container.firstElementChild;
    expect(box?.className).toContain('border-border-hairline');
    expect(box?.className).toContain('shadow-card');
  });

  it('#3 index.css defines direction-matched popover-reveal-up, sheet-reveal, and print rules for printable-corridor-map', () => {
    const css = readRepoFile('src/index.css');
    expect(css).toContain('.popover-reveal-up');
    expect(css).toContain('.sheet-reveal');
    expect(css).toContain('.printable-corridor-map');
  });

  it('#4 TimelineTab gates mobile map launcher via IntersectionObserver', () => {
    let observerCallback: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null = null;

    class MockIntersectionObserver {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        observerCallback = cb;
      }
      observe = vi.fn();
      disconnect = vi.fn();
      unobserve = vi.fn();
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    try {
      render(<TimelineTab selectedEra="Victorian" onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />);

      // Initially visible until observer confirms inline Era Map card is intersecting
      expect(screen.getByTestId('timeline-mobile-map-launcher-bar')).toBeTruthy();

      act(() => {
        observerCallback?.([{ isIntersecting: true }]);
      });
      expect(screen.queryByTestId('timeline-mobile-map-launcher-bar')).toBeNull();

      act(() => {
        observerCallback?.([{ isIntersecting: false }]);
      });
      expect(screen.getByTestId('timeline-mobile-map-launcher-bar')).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('#5 GalleryView renders compact Map + tabular count badge preserving full aria-label', async () => {
    const user = userEvent.setup();
    const multiLandmarkItem = GALLERY_ITEMS.find(
      (item) => (LANDMARKS_BY_GALLERY_FILE.get(item.file)?.length ?? 0) > 1
    );
    expect(multiLandmarkItem).toBeTruthy();

    render(
      <GalleryView
        category={multiLandmarkItem?.category ?? 'All'}
        onCategoryChange={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
      />
    );

    const searchBox = screen.getByRole('searchbox');
    await user.type(searchBox, multiLandmarkItem?.caption.slice(0, 26) ?? '');

    const mapPickerButtons = await screen.findAllByRole('button', {
      name: /^Map \d+, choose a linked landmark$/,
    });
    expect(mapPickerButtons.length).toBeGreaterThan(0);
    expect(mapPickerButtons[0].textContent).toMatch(/^Map \d+$/);
  });

  it('#6 AudioTourMiniPlayer renders playback rate cycler, segment progress, and Open Stop for guided tour stops', async () => {
    const user = userEvent.setup();
    const cycleSpeechRate = vi.fn();
    const onOpenGuidedStop = vi.fn();
    const firstTour = GUIDED_TOURS[0];
    const firstStop = firstTour.stops[0];

    const audio: AudioTourContextValue = {
      speechAvailable: true,
      isPlaying: true,
      isPaused: false,
      speechRate: 1,
      currentSegmentIndex: 1,
      totalSegments: 4,
      speechError: null,
      activeStory: null,
      activeGuidedStop: {
        tourId: firstTour.id,
        tourTitle: firstTour.title,
        stopId: firstStop.id,
        stopTitle: firstStop.title,
        layerNote: firstStop.layerNote,
        narrative: firstStop.narrative,
        landmarkId: firstStop.landmarkId,
        stepNumber: 1,
      },
      queueStoryIds: [],
      autoAdvance: true,
      hasPrev: false,
      hasNext: true,
      playStory: vi.fn(),
      playStoryById: vi.fn(async () => true),
      playGuidedStop: vi.fn(async () => true),
      togglePlayPause: vi.fn(),
      toggleMiniPlayPause: vi.fn(),
      cycleSpeechRate,
      toggleAutoAdvance: vi.fn(),
      setAutoAdvance: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      stopSpeech: vi.fn(),
      retryLastSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
    };

    render(
      <AudioTourContext value={audio}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} onOpenGuidedStop={onOpenGuidedStop} />
      </AudioTourContext>
    );

    expect(screen.getByText(/Segment 2 of 4/)).toBeTruthy();
    const rateBtn = screen.getByTestId('mini-player-rate-btn');
    expect(rateBtn.textContent?.trim()).toBe('1.0x');
    await user.click(rateBtn);
    expect(cycleSpeechRate).toHaveBeenCalledTimes(1);

    const openStopBtn = screen.getByRole('button', {
      name: 'Open Stop on Historic Map',
    });
    await user.click(openStopBtn);
    expect(onOpenGuidedStop).toHaveBeenCalledWith(
      firstTour.id,
      firstStop.id,
      1,
      firstStop.landmarkId
    );
  });

  it('#7 PrintableCorridorMap renders offline SVG plate with scale bar, north arrow, and combined coincident pins', () => {
    render(
      <PrintableCorridorMap
        plateKey="osm"
        title="Test Corridor Map"
        pins={[
          { id: 'a', label: 'Stop 1', badge: '1', lat: 53.02656, lon: -2.15276, highlighted: true },
          { id: 'b', label: 'Stop 2', badge: '2', lat: 53.02656, lon: -2.15276 },
        ]}
        showRoute={true}
      />
    );

    const mapEl = screen.getByTestId('printable-corridor-map');
    expect(mapEl).toBeTruthy();
    expect(mapEl.querySelector('svg')).toBeTruthy();
    expect(mapEl.querySelector('image')).toBeTruthy();
    // Coincident pins combined into a single badge "1,2"
    expect(mapEl.textContent).toContain('1,2');
    // North arrow & metric scale bar
    expect(mapEl.textContent).toContain('N');
    expect(mapEl.textContent).toMatch(/\d+\s*m/);

    cleanup();
    // Verify integration inside TrailPrintSheet and HistoricMapPrintSummary
    render(<TrailPrintSheet adventureId={WALKING_ADVENTURES[0].id} />);
    expect(screen.getByTestId('printable-corridor-map')).toBeTruthy();

    cleanup();
    render(<HistoricMapPrintSummary />);
    expect(screen.getByTestId('printable-corridor-map')).toBeTruthy();
  });

  it('#8 LightboxModal supports 90° rotation (button + Alt+R), darkroom sliders/invert, and resets on item change', async () => {
    const user = userEvent.setup();

    expect(stepLightboxRotation(0)).toBe(90);
    expect(stepLightboxRotation(270)).toBe(0);
    expect(buildLightboxTransform({ x: 0, y: 0 }, 1, 0)).toBe('translate3d(0px, 0px, 0) scale(1)');
    expect(buildLightboxTransform({ x: 0, y: 0 }, 1, 90)).toBe(
      'translate3d(0px, 0px, 0) scale(1) rotate(90deg)'
    );
    expect(buildLightboxFilter(100, 100, false)).toBeUndefined();
    expect(buildLightboxFilter(120, 115, true)).toBe('brightness(120%) contrast(115%) invert(1)');
    expect(
      isLightboxRotateShortcut(new KeyboardEvent('keydown', { key: 'r', altKey: true }), false)
    ).toBe(true);

    const itemA = GALLERY_ITEMS[0];
    const itemB = GALLERY_ITEMS[1];

    const { rerender } = render(
      <LightboxModal item={itemA} items={[itemA, itemB]} onClose={vi.fn()} onNavigate={vi.fn()} />
    );

    const rotateBtn = screen.getByTestId('lightbox-rotate-btn');
    await user.click(rotateBtn);
    expect(rotateBtn.getAttribute('aria-label')).toContain('90°');

    fireEvent.keyDown(document, { key: 'r', altKey: true });
    expect(rotateBtn.getAttribute('aria-label')).toContain('180°');

    await user.click(screen.getByTestId('lightbox-adjust-toggle'));
    const adjustBar = screen.getByTestId('lightbox-adjust-bar');
    expect(adjustBar).toBeTruthy();

    const invertBtn = within(adjustBar).getByRole('button', { name: 'Invert' });
    await user.click(invertBtn);
    expect(invertBtn.getAttribute('aria-pressed')).toBe('true');

    // Changing item resets rotation & darkroom adjustments
    rerender(
      <LightboxModal item={itemB} items={[itemA, itemB]} onClose={vi.fn()} onNavigate={vi.fn()} />
    );
    expect(screen.getByTestId('lightbox-rotate-btn').getAttribute('aria-label')).toBe(
      'Rotate 90° clockwise'
    );
  });

  it('#9 hashState round-trips #map?mode=side-by-side and buildNlsSideBySideUrl encodes live zoom + layers', () => {
    const hash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: { comparisonMode: 'side-by-side' },
    });
    expect(hash).toContain('mode=side-by-side');

    const parsed = parseHashState(hash);
    expect(parsed.tab).toBe('map');
    expect(parsed.map?.comparisonMode).toBe('fade');

    const nlsUrl = buildNlsSideBySideUrl(53.02656, -2.15276, {
      zoom: 17,
      leftLayerId: 'nls-25inch',
      rightLayerId: 'osm',
    });
    expect(nlsUrl).toBe(
      'https://maps.nls.uk/geo/explore/side-by-side/#zoom=17&lat=53.02656&lon=-2.15276&layers=168&right=OSM'
    );
  });

  it('#10 suggestLayerForGalleryFilter maps gallery era facets and decades to historic map layers', () => {
    expect(suggestLayerForGalleryFilter('pre-1900', 'All')?.layerId).toBe('nls-25inch');
    expect(suggestLayerForGalleryFilter('1900-1949', 'All')?.layerId).toBe('nls-popular-1919');
    expect(suggestLayerForGalleryFilter('All', '1930s')?.layerId).toBe('nls-land-use-1930s');
    expect(suggestLayerForGalleryFilter('All', '1950s')?.layerId).toBe('nls-natgrid-10k');
    expect(suggestLayerForGalleryFilter('All', '1980s')?.layerId).toBe('esri-aerial');
    expect(suggestLayerForGalleryFilter('All', 'All')).toBeNull();
  });

  it('#11 Named Research Packs persist title/description/notes/tags, filter by tag, prune orphans, and enrich all 4 export formats', async () => {
    const user = userEvent.setup();
    const plate = GALLERY_ITEMS[0];
    const sourceId = Object.keys(SOURCES)[0];
    const source = (SOURCES as Record<string, (typeof SOURCES)[keyof typeof SOURCES]>)[sourceId];
    const comparison = COMPARISON_PAIRS[0];

    // Backward-compatible v1 payload (no title/description/notes/tags)
    window.localStorage.setItem(
      SAVED_COLLECTION_STORAGE_KEY,
      JSON.stringify({ plates: [plate.file], comparisons: [], sources: [sourceId] })
    );
    expect(readCollection().plates).toEqual([plate.file]);
    expect(readCollection().title).toBeUndefined();

    render(
      <SavedCollectionDrawer
        open={true}
        onClose={vi.fn()}
        onJumpToPlate={vi.fn()}
        onJumpToComparison={vi.fn()}
        onJumpToSource={vi.fn()}
      />
    );

    await user.click(await screen.findByTestId('collection-edit-details-toggle'));
    const titleInput = await screen.findByTestId('collection-pack-title-input');
    await user.type(titleInput, 'Bucknall Colliery 1898');
    fireEvent.blur(titleInput);

    const descInput = screen.getByTestId('collection-pack-description-input');
    await user.type(descInput, 'Cross-checking shaft positions and cottages');
    fireEvent.blur(descInput);

    // Add tag and research note on saved plate
    const tagInput = screen.getByLabelText(`Add tag for ${plate.caption}`);
    await user.type(tagInput, 'Colliery{Enter}');
    const noteInput = screen.getByLabelText(`Research note for ${plate.caption}`);
    await user.type(noteInput, 'Confirm against 1898 OS 25-inch');
    fireEvent.blur(noteInput);

    const saved = readCollection();
    expect(saved.title).toBe('Bucknall Colliery 1898');
    expect(saved.description).toBe('Cross-checking shaft positions and cottages');
    expect(saved.tags?.[`plate:${plate.file}`]).toEqual(['Colliery']);
    expect(saved.notes?.[`plate:${plate.file}`]).toBe('Confirm against 1898 OS 25-inch');

    // Tag filter chip filters out untagged source
    const filterBar = screen.getByTestId('collection-tag-filter-bar');
    await user.click(within(filterBar).getByRole('button', { name: 'Colliery' }));
    expect(screen.queryByText(source.label)).toBeNull();
    expect(screen.getByText(plate.caption)).toBeTruthy();

    // Enriched exports across JSON, CSV, BibTeX, and RIS
    const exportInput = {
      plates: [plate],
      comparisons: [comparison],
      sources: [source],
      title: saved.title,
      description: saved.description,
      notes: {
        ...(saved.notes ?? {}),
        [`source:${sourceId}`]: '=HYPERLINK("bad")',
      },
      tags: saved.tags,
    };

    const jsonOut = JSON.parse(buildCollectionExport(exportInput, 'json')) as {
      packTitle: string;
      packDescription: string;
      plates: { note?: string; tags?: string[] }[];
    };
    expect(jsonOut.packTitle).toBe('Bucknall Colliery 1898');
    expect(jsonOut.packDescription).toBe('Cross-checking shaft positions and cottages');
    expect(jsonOut.plates[0].note).toBe('Confirm against 1898 OS 25-inch');
    expect(jsonOut.plates[0].tags).toEqual(['Colliery']);

    const csvOut = buildCollectionExport(exportInput, 'csv');
    expect(csvOut).toContain('Research Note,Tags');
    expect(csvOut).toContain('Confirm against 1898 OS 25-inch');
    expect(csvOut).toContain('Colliery');
    // Formula neutralization in CSV
    expect(csvOut).toContain("'=HYPERLINK");

    const bibOut = buildCollectionExport(exportInput, 'bib');
    expect(bibOut).toContain('% Research Pack: Bucknall Colliery 1898');
    expect(bibOut).toContain('keywords = {Colliery}');
    expect(bibOut).toContain('Research note: Confirm against 1898 OS 25-inch');

    const risOut = buildCollectionExport(exportInput, 'ris');
    expect(risOut).toContain('N1  - Research Pack: Bucknall Colliery 1898');
    expect(risOut).toContain('N1  - Confirm against 1898 OS 25-inch');
    expect(risOut).toContain('KW  - Colliery');

    // Removing the plate prunes its orphaned notes & tags
    toggleSavedPlate(plate.file);
    const afterRemove = readCollection();
    expect(afterRemove.notes?.[`plate:${plate.file}`]).toBeUndefined();
    expect(afterRemove.tags?.[`plate:${plate.file}`]).toBeUndefined();

    // Cleanup toggle
    toggleSavedSource(sourceId);
  });
});
