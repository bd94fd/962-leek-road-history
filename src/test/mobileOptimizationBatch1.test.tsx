import fs from 'node:fs';
import path from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import ExploreBelowFold from '../components/ExploreBelowFold';
import LimeKilnSafetyDossier from '../components/LimeKilnSafetyDossier';
import { HistoricMapBanners } from '../components/map/HistoricMapBanners';
import { HistoricMapCanvas } from '../components/map/HistoricMapCanvas';
import { HistoricMapToolbar } from '../components/map/HistoricMapToolbar';
import { createPinIcon } from '../components/map/mapLeafletIcons';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { MAP_LANDMARKS } from '../data/mapData';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Mobile Optimization Batch 1', () => {
  it('enables viewport-fit=cover in index.html for notched iPhone safe-area insets', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(html).toContain('width=device-width, initial-scale=1.0, viewport-fit=cover');
  });

  it('places the Lime Kiln spotlight below the first story card on portrait mobile (< 640px) while preserving PR #298 copy and testid', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery={null}
          focusRequestNonce={0}
          initialAdventureId={null}
          isOnline={true}
          offlineTrailStatus={{
            savedTrailCount: 0,
            savingTrailId: null,
            offlineError: null,
            saveTrail: vi.fn(),
            isTrailSaved: () => false,
          }}
          onSelectTab={vi.fn()}
          isPreparingPrint={false}
          onOpenStory={vi.fn()}
        />
      );

      const firstStory = screen.getByTestId('explore-first-story-card');
      const spotlight = screen.getByTestId('lime-kiln-spotlight-card');
      expect(within(spotlight).getByText(/0 unverified leads/i)).toBeTruthy();

      // Spotlight appears after firstStory in document order on portrait mobile
      const relation = firstStory.compareDocumentPosition(spotlight);
      expect(Boolean(relation & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('enforces >= 44px touch targets on Spyglass mobile sub-bar, Story Map Spotlight Banner, Map Canvas error/offline buttons, and AudioTourMiniPlayer error Dismiss', () => {
    const nullRef = { current: null };
    const { unmount: unmountToolbar } = render(
      <HistoricMapToolbar
        {...({
          isMobileViewport: true,
          comparisonMode: 'spyglass',
          onSelectComparisonMode: vi.fn(),
          historicOpacity: 85,
          activeBaseBadgeLabel: 'Today',
          activeHistoricBadgeLabel: '1900 OS',
          activeHistoricOverlayLabel: '1900 OS 6-inch',
          activeHistoricOverlayShortLabel: '1900 OS',
          activeHistoricOverlayEra: '1900',
          onPreviewOpacity: vi.fn(),
          onCommitOpacity: vi.fn(),
          spyglassPresets: [
            { id: 'small', label: 'Small', radius: 60 },
            { id: 'medium', label: 'Medium', radius: 95 },
            { id: 'large', label: 'Large', radius: 130 },
          ],
          spyglassLens: { x: 180, y: 180, radius: 95 },
          onSelectSpyglassPreset: vi.fn(),
          isStackedSideBySide: false,
          splitPercent: 50,
          tourActive: false,
          activeTour: {
            id: 'chronological-era',
            title: 'Test',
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
          handleMoreTriggerKeyDown: vi.fn(),
          handleMoreMenuKeyDown: vi.fn(),
          copiedMapLink: false,
          copyMapLinkFailed: false,
          onCopyMapLink: vi.fn().mockResolvedValue(undefined),
          showBoreholes: false,
          setShowBoreholes: vi.fn(),
          showStatutoryHeritage: false,
          setShowStatutoryHeritage: vi.fn(),
          showAerialViews: false,
          setShowAerialViews: vi.fn(),
          filteredLandmarks: [],
          filteredBoreholes: [],
          filteredStatutoryHeritage: [],
          selectedTrailId: null,
          onSelectTrailFilter: vi.fn(),
          liveCenter: null,
          historicLayerId: 'nls-6inch',
          setHistoricLayerId: vi.fn(),
          baseLayerId: 'osm',
          setBaseLayerId: vi.fn(),
          onSwapComparisonLayers: vi.fn(),
          activeExclusivePlate: null,
          activePlateSheetIndex: 0,
          onSelectPlateSheetIndex: vi.fn(),
          onResetAllLayersAndFilters: vi.fn(),
          pinFilter: 'All',
          onSelectThemeFilter: vi.fn(),
          setLiveStatus: vi.fn(),
          setHistoricOpacity: vi.fn(),
          researchToolsOpen: false,
          setResearchToolsOpen: vi.fn(),
          tileMode: 'live',
          setTileMode: vi.fn(),
          measureMode: 'off',
          setMeasureMode: vi.fn(),
          setMeasurePoints: vi.fn(),
          activeWmsIds: [],
          onToggleWms: vi.fn(),
          showTerraceOutline: false,
          setShowTerraceOutline: vi.fn(),
          openPlateByFilename: vi.fn(),
          moreToolsOpen: false,
          onToggleMoreTools: vi.fn(),
          lookAroundOpen: false,
          onToggleLookAround: vi.fn(),
        } as unknown as Parameters<typeof HistoricMapToolbar>[0])}
      />
    );

    const mobileBar = screen.getByTestId('mobile-comparison-bar');
    for (const btn of within(mobileBar).getAllByRole('button')) {
      expect(btn.className).toContain('min-h-[44px]');
    }
    for (const presetBtn of within(
      within(mobileBar).getByRole('group', { name: 'Spyglass lens size' })
    ).getAllByRole('button')) {
      expect(presetBtn.className).toContain('min-w-[44px]');
    }
    unmountToolbar();

    const sampleStory = LOCAL_STORY_SUMMARIES[0];
    const sampleLandmark =
      MAP_LANDMARKS.find((lm) => lm.id === sampleStory.landmarkId) ?? MAP_LANDMARKS[0];
    const { unmount: unmountBanners } = render(
      <HistoricMapBanners
        {...({
          storySpotlight: {
            story: { ...sampleStory, landmark: sampleLandmark },
            yearLabel: '1900',
            eraWhy: 'Shows historic corridor.',
            whereToLook: 'Look near the bridge.',
          },
          onRecenterStorySpotlight: vi.fn(),
          onDismissStorySpotlight: vi.fn(),
          measureMode: 'off',
          measurePoints: [],
          setMeasurePoints: vi.fn(),
          setMeasureMode: vi.fn(),
          copiedMeasure: false,
          copyMeasureFailed: false,
          onCopyMeasure: vi.fn(),
          plottedPackLandmarkSet: null,
          plottedPackTitle: null,
          filteredLandmarksCount: 10,
          offViewportPlate: null,
          onFitPlateExtent: vi.fn(),
          onReturnTo962: vi.fn(),
          coordinatePin: null,
          setCoordinatePin: vi.fn(),
          copiedPinLink: false,
          copyPinLinkFailed: false,
          onCopyCoordinatePinLink: vi.fn().mockResolvedValue(undefined),
          onSelectLandmark: vi.fn(),
          openPlateByFilename: vi.fn(),
          arrivalBannerStop: null,
          tourActive: false,
          activeTourId: 'chronological-era',
          tourStepIndex: 0,
          audioTour: null,
          isSpotted: () => false,
          toggleSpotted: vi.fn(),
          onDismissArrivalBanner: vi.fn(),
          locationStatus: null,
          setLocationStatus: vi.fn(),
          locateMeBtnRef: nullRef,
          userLocation: null,
          nearestStop: null,
          gpsFollowPaused: false,
          handsFreeAudio: false,
          setHandsFreeAudio: vi.fn(),
          geofenceRadius: 45,
          setGeofenceRadius: vi.fn(),
          setLiveStatus: vi.fn(),
          onRecenterOnUser: vi.fn(),
        } as unknown as Parameters<typeof HistoricMapBanners>[0])}
      />
    );

    const dismissBtn = screen.getByTestId('story-map-spotlight-dismiss');
    const recenterBtn = screen.getByTestId('story-map-spotlight-recenter');
    const directionsLink = screen.getByTestId('story-map-spotlight-directions');
    expect(dismissBtn.className).toContain('min-h-[44px]');
    expect(dismissBtn.className).toContain('min-w-[44px]');
    expect(recenterBtn.className).toContain('min-h-[44px]');
    expect(directionsLink.className).toContain('min-h-[44px]');
    unmountBanners();

    const { unmount: unmountCanvas } = render(
      <HistoricMapCanvas
        {...({
          mapWrapperRef: nullRef,
          mapContainerRef: nullRef,
          rightMapContainerRef: nullRef,
          inspectorRef: nullRef,
          inspectorHeadingRef: nullRef,
          locateMeBtnRef: nullRef,
          osgbReadoutRef: nullRef,
          comparisonMode: 'fade',
          isSideBySide: false,
          isStackedSideBySide: false,
          activeHistoricBadgeLabel: '1900 OS',
          activeBaseBadgeLabel: 'Today',
          splitPercent: 50,
          applyHistoricSplitClip: vi.fn(),
          setSplitPercent: vi.fn(),
          spyglassLens: { x: 180, y: 180, radius: 95 },
          onPreviewSpyglass: vi.fn(),
          setSpyglassLens: vi.fn(),
          spyglassBottomSafeInset: 0,
          isLocating: false,
          isTrackingGps: false,
          onLocateMe: vi.fn(),
          tourActive: false,
          activeTourStop: {
            id: 's1',
            stepNumber: 1,
            era: '1900',
            title: 'Stop',
            narrative: '',
            landmarkId: sampleLandmark.id,
            historicLayerId: 'nls-6inch',
            opacity: 85,
            zoom: 16,
          },
          activeTourStopsLength: 1,
          tourStepIndex: 0,
          mobileTourNarrativeOpen: false,
          setMobileTourNarrativeOpen: vi.fn(),
          applyTourStop: vi.fn(),
          onJumpToCoordinate: vi.fn(),
          tileErrorLabels: ['OpenStreetMap'],
          tileMode: 'live',
          setTileMode: vi.fn(),
          onClearTileErrors: vi.fn(),
          offlineBoundsNotice: {
            landmarkTitle: 'Test',
            activeLayerLabel: 'Ash Hall',
            fallbackLayerId: 'nls-6inch',
            fallbackLayerLabel: '1900 OS',
          },
          onSelectOfflineFallbackLayer: vi.fn(),
        } as unknown as Parameters<typeof HistoricMapCanvas>[0])}
      />
    );

    expect(screen.getByRole('button', { name: 'Use Offline Map Scans' }).className).toContain(
      'min-h-[44px]'
    );
    expect(screen.getByRole('button', { name: 'Dismiss' }).className).toContain('min-h-[44px]');
    expect(screen.getByRole('button', { name: 'Use 1900 OS' }).className).toContain('min-h-[44px]');
    unmountCanvas();

    const errorAudioCtx = {
      speechAvailable: true,
      isPlaying: false,
      isPaused: false,
      speechRate: 1,
      speechError: 'Playback failed.',
      activeStory: { id: 'test', title: 'Test Story' },
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: false,
      narratorVoice: 'female',
      hasPrev: false,
      hasNext: false,
      currentSegmentIndex: 0,
      totalSegments: 2,
      segments: ['One', 'Two'],
      currentTimeSec: 0,
      durationSec: 30,
      playStory: vi.fn(),
      playStoryById: vi.fn(),
      playGuidedStop: vi.fn(),
      togglePlayPause: vi.fn(),
      toggleMiniPlayPause: vi.fn(),
      cycleSpeechRate: vi.fn(),
      toggleAutoAdvance: vi.fn(),
      setAutoAdvance: vi.fn(),
      setNarratorVoice: vi.fn(),
      seekToSegment: vi.fn(),
      seekToTime: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      retryLastSpeech: vi.fn().mockResolvedValue(true),
      stopSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
    } as unknown as AudioTourContextValue;

    render(
      <AudioTourContext value={errorAudioCtx}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourContext>
    );
    expect(screen.getByRole('button', { name: 'Dismiss' }).className).toContain('min-h-[44px]');
  });

  it('expands Leaflet landmark pin divIcon hit-area to 44x44px while preserving crisp SVG dimensions and pin-tip anchor', () => {
    const regularLandmark = MAP_LANDMARKS.find((lm) => !lm.isTarget) ?? MAP_LANDMARKS[0];
    const defaultIcon = createPinIcon(regularLandmark, false);
    const selectedIcon = createPinIcon(regularLandmark, true);

    expect(defaultIcon.options.iconSize).toEqual([44, 44]);
    expect(defaultIcon.options.iconAnchor).toEqual([22, 36]);
    expect(String(defaultIcon.options.html)).toContain('width="26" height="31"');

    expect(selectedIcon.options.iconSize).toEqual([44, 44]);
    expect(selectedIcon.options.iconAnchor).toEqual([22, 42]);
    expect(String(selectedIcon.options.html)).toContain('width="36" height="43"');
  });

  it('ensures LimeKilnSafetyDossier inline source links have >= 44px mobile touch targets', () => {
    render(
      <LimeKilnSafetyDossier onClose={vi.fn()} onReadStory={vi.fn()} onJumpToMainMap={vi.fn()} />
    );

    for (const label of [
      'Inspect source record',
      'View official record',
      'Read council document',
      'View public thread',
    ]) {
      const links = screen.getAllByRole('link', { name: label });
      expect(links.length).toBeGreaterThan(0);
      expect(links[0].className).toContain('min-h-[44px]');
      expect(links[0].className).toContain('touch-target-coarse');
    }
  });

  it('defines coarse-pointer >= 44px rules and short landscape phone CSS rules in src/index.css', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src', 'index.css'), 'utf8');
    expect(css).toContain('@media (pointer: coarse)');
    expect(css).toContain("[data-testid='spyglass-lens-handle']");
    expect(css).toContain('@media (max-height: 500px) and (orientation: landscape)');
    expect(css).toContain('.historic-map-canvas-frame');
    expect(css).toContain('max-height: calc(100dvh - 110px)');
  });
});
