import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExploreBelowFold from '../components/ExploreBelowFold';
import HistoricMapPrintSummary from '../components/HistoricMapPrintSummary';
import LightboxModal from '../components/LightboxModal';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import { HistoricMapToolbar } from '../components/map/HistoricMapToolbar';
import { PrintableCorridorMap } from '../components/PrintableCorridorMap';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import { formatAudioTime } from '../contexts/audioTourTypes';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { WALKING_ADVENTURES } from '../data/localStories';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import {
  buildArchivePermalink,
  CITATION_STYLES,
  formatComparisonCitation,
  formatGalleryCitation,
  formatSourceCitation,
  useCitationStyle,
} from '../utils/citationFormat';
import { buildCollectionExport } from '../utils/dataExport';
import {
  type OfflineTrailState,
  saveTrailForOffline,
  verifyStoredOfflineTrails,
} from '../utils/offlineTrails';
import { getSavedItemKey, useSavedCollection } from '../utils/savedCollection';
import { SAVED_COLLECTION_STORAGE_KEY } from '../utils/savedCollectionCount';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('Wave 79 — Competitor Parity Bundle (all 8 workstreams)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  describe('Workstream 1: Expanded scholarly citations & timeline permalinks', () => {
    it('supports all 7 citation styles across sources, gallery plates, and comparisons with archive permalink fallback', () => {
      expect(CITATION_STYLES.map((s) => s.id)).toEqual([
        'bho',
        'chicago',
        'mla',
        'harvard',
        'wikipedia',
        'bibtex',
        'ris',
      ]);

      const sourceNoUrl = {
        ...SOURCES.epc_962,
        url: undefined,
      };
      const plate = GALLERY_ITEMS[0];
      const pair = COMPARISON_PAIRS[0];

      for (const style of CITATION_STYLES) {
        const srcCite = formatSourceCitation(sourceNoUrl, style.id);
        expect(srcCite.length).toBeGreaterThan(20);
        // Archive permalink fallback is included when sourceUrl is absent
        expect(srcCite).toContain('#tab=sources');

        const plateCite = formatGalleryCitation(plate, style.id);
        expect(plateCite.length).toBeGreaterThan(20);

        const compCite = formatComparisonCitation(pair, style.id);
        expect(compCite.length).toBeGreaterThan(20);
      }

      expect(formatSourceCitation(sourceNoUrl, 'wikipedia')).toContain('{{cite web');
      expect(formatSourceCitation(sourceNoUrl, 'bibtex')).toContain('@misc{');
      expect(formatSourceCitation(sourceNoUrl, 'ris')).toContain('TY  -');
      expect(formatGalleryCitation(plate, 'mla')).toContain('962 Leek Road');
      expect(buildArchivePermalink('#tab=timeline&item=timeline-1878')).toContain(
        '#tab=timeline&item=timeline-1878'
      );
    });

    it('persists useCitationStyle preference and renders copy-permalink button on TimelineTab cards', async () => {
      const { result } = renderHook(() => useCitationStyle());
      expect(result.current[0]).toBe('bho');
      act(() => {
        result.current[1]('wikipedia');
      });
      expect(result.current[0]).toBe('wikipedia');

      const user = userEvent.setup();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });

      render(<TimelineTab />);
      const fullChronologyBtn = screen.getByTestId('timeline-full-chronology-btn');
      await user.click(fullChronologyBtn);
      const copyButtons = await screen.findAllByTestId(/^timeline-copy-permalink-/);
      expect(copyButtons.length).toBeGreaterThan(0);

      fireEvent.click(copyButtons[0]);
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(writeText.mock.calls[0][0]).toContain('#tab=timeline&item=');
    });
  });

  describe('Workstream 2: Symmetric Side-by-Side right-pane zoom & clicks', () => {
    it('enables scrollWheelZoom, minZoom 13, maxZoom 20, and shared click handling on the right pane', () => {
      const rightMapSource = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/map/useSideBySideRightMap.ts'),
        'utf-8'
      );
      expect(rightMapSource).toContain('scrollWheelZoom: true');
      expect(rightMapSource).toContain('minZoom: 13');
      expect(rightMapSource).toContain('maxZoom: 20');
      expect(rightMapSource).toContain('onMapClick');

      const historicMapSource = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/HistoricMapTab.tsx'),
        'utf-8'
      );
      expect(historicMapSource).toContain('onMapClick: handleMapClick');
    });
  });

  describe('Workstream 3: Multi-pack research lists, stories/landmarks, ordering & CSL-JSON/Markdown exports', () => {
    it('migrates v1 collections losslessly, supports multi-pack CRUD, stories/landmarks, reordering, and CSL-JSON/Markdown exports', () => {
      const samplePlateA = GALLERY_ITEMS[0].file;
      const samplePlateB = GALLERY_ITEMS[1].file;
      const sampleSource = Object.keys(SOURCES)[0];
      const sampleLandmark = MAP_LANDMARKS[0].id;
      const sampleStoryId = 'narrowboats-caldon-canal';

      // Seed v1 payload directly
      window.localStorage.setItem(
        SAVED_COLLECTION_STORAGE_KEY,
        JSON.stringify({
          plates: [samplePlateA, samplePlateB],
          comparisons: [],
          sources: [sampleSource],
          title: 'Legacy Pack',
        })
      );

      const { result } = renderHook(() => useSavedCollection());
      expect(result.current.collection.plates).toEqual([samplePlateA, samplePlateB]);
      expect(result.current.packs.length).toBe(1);
      expect(result.current.activePack.name).toBe('Legacy Pack');

      // Save a story and a landmark, and reorder plates
      act(() => {
        result.current.toggleStory(sampleStoryId);
        result.current.toggleLandmark(sampleLandmark);
        result.current.moveItem('plate', samplePlateB, 'up');
      });
      expect(result.current.collection.stories).toEqual([sampleStoryId]);
      expect(result.current.collection.landmarks).toEqual([sampleLandmark]);
      expect(result.current.collection.plates).toEqual([samplePlateB, samplePlateA]);

      // Multi-pack CRUD: create, rename, duplicate, switch, delete, restore
      let secondPackId = '';
      act(() => {
        secondPackId = result.current.createPack('Canal Survey')?.id ?? '';
      });
      expect(secondPackId).toBeTruthy();
      expect(result.current.packs.length).toBe(2);
      expect(result.current.activePack.id).toBe(secondPackId);
      expect(result.current.collection.plates).toEqual([]);

      act(() => {
        result.current.renamePack(secondPackId, 'Caldon Canal Survey');
      });
      expect(result.current.activePack.name).toBe('Caldon Canal Survey');

      let dupPackId = '';
      act(() => {
        dupPackId = result.current.duplicatePack(secondPackId)?.id ?? '';
      });
      expect(dupPackId).toBeTruthy();
      expect(result.current.packs.length).toBe(3);

      let deletedPack: ReturnType<typeof result.current.deletePack> = null;
      act(() => {
        deletedPack = result.current.deletePack(dupPackId);
      });
      expect(deletedPack).not.toBeNull();
      expect(result.current.packs.length).toBe(2);

      act(() => {
        if (deletedPack) result.current.restorePack(deletedPack);
      });
      expect(result.current.packs.length).toBe(3);

      // CSL-JSON and Markdown Brief exports
      const exportInput = {
        title: 'Bucknall Research Brief',
        description: 'Corridor notes',
        plates: [GALLERY_ITEMS[0]],
        comparisons: [COMPARISON_PAIRS[0]],
        sources: [SOURCES.epc_962],
        stories: [
          {
            id: sampleStoryId,
            title: 'Narrowboats on the Caldon Canal',
            era: '1779–1960s',
            hook: 'Flint and coal boats passed right behind Bucknall.',
            landmarkId: sampleLandmark,
          },
        ],
        landmarks: [
          {
            id: sampleLandmark,
            title: MAP_LANDMARKS[0].title,
            era: MAP_LANDMARKS[0].era,
            gridRef: MAP_LANDMARKS[0].gridRef,
            lat: MAP_LANDMARKS[0].lat,
            lon: MAP_LANDMARKS[0].lon,
            summary: MAP_LANDMARKS[0].summary,
          },
        ],
        notes: { [getSavedItemKey('plate', GALLERY_ITEMS[0].file)]: 'Key front elevation' },
        tags: { [getSavedItemKey('plate', GALLERY_ITEMS[0].file)]: ['terrace'] },
      };

      const cslJson = JSON.parse(buildCollectionExport(exportInput, 'csl')) as Array<
        Record<string, unknown>
      >;
      expect(Array.isArray(cslJson)).toBe(true);
      expect(cslJson.length).toBe(5);
      expect(cslJson.some((item) => item.id === `story_${sampleStoryId}`)).toBe(true);
      expect(cslJson.some((item) => item.id === `landmark_${sampleLandmark}`)).toBe(true);

      const markdown = buildCollectionExport(exportInput, 'md');
      expect(markdown).toContain('# Bucknall Research Brief');
      expect(markdown).toContain('## Local Stories');
      expect(markdown).toContain('## Corridor Landmarks');
      expect(markdown).toContain('Key front elevation');
    });
  });

  describe('Workstream 4: Live-manifest offline trail verification, lazy Explore chunks & audio cache capacity', () => {
    it('detects update-available when live manifest has uncached assets while keeping saved trail usable offline', async () => {
      const trailId = WALKING_ADVENTURES[0].id;
      const cachedSet = new Set<string>();

      const fakeCache = {
        match: vi.fn(async (url: string) => (cachedSet.has(url) ? new Response('ok') : undefined)),
        put: vi.fn(async (url: string) => {
          cachedSet.add(url);
        }),
      };
      const origCaches = globalThis.caches;
      const origFetch = globalThis.fetch;
      Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: {
          open: vi.fn(async () => fakeCache),
        },
      });
      globalThis.fetch = vi.fn(async () => new Response('ok', { status: 200 }));

      try {
        // Save trail completely first so we know its exact live URLs
        const initialSave = await saveTrailForOffline(trailId);
        expect(initialSave.ok).toBe(true);

        const storedRaw = window.localStorage.getItem('bucknall-archive:offline-trails:v1');
        expect(storedRaw).toBeTruthy();
        const storedMap = JSON.parse(storedRaw as string) as Record<
          string,
          { savedAt: string; urls: string[] }
        >;
        const allUrls = storedMap[trailId].urls;
        expect(allUrls.length).toBeGreaterThan(2);

        // Simulate an older saved snapshot missing the last live asset (e.g. newly added audio/plate)
        const olderSubset = allUrls.slice(0, allUrls.length - 1);
        cachedSet.delete(allUrls[allUrls.length - 1]);
        window.localStorage.setItem(
          'bucknall-archive:offline-trails:v1',
          JSON.stringify({
            [trailId]: {
              savedAt: new Date().toISOString(),
              urls: olderSubset,
            },
          })
        );

        let reportStates: Partial<Record<string, OfflineTrailState>> = {};
        const verified = await verifyStoredOfflineTrails((report) => {
          reportStates = report.states;
        });

        // Still usable offline, but flagged as update-available!
        expect(verified).toContain(trailId);
        expect(reportStates[trailId]).toBe('update-available');

        // Re-saving caches the missing delta and upgrades state to 'current'
        const refreshRes = await saveTrailForOffline(trailId);
        expect(refreshRes.ok).toBe(true);

        let updatedStates: Partial<Record<string, OfflineTrailState>> = {};
        await verifyStoredOfflineTrails((report) => {
          updatedStates = report.states;
        });
        expect(updatedStates[trailId]).toBe('current');
      } finally {
        Object.defineProperty(globalThis, 'caches', { configurable: true, value: origCaches });
        globalThis.fetch = origFetch;
      }
    });

    it('raises sw.js audio cache cap to >= 120 and precaches ExploreBelowFold & LookAroundYouPanel chunks', () => {
      const swSource = fs.readFileSync(path.join(REPO_ROOT, 'public/sw.js'), 'utf-8');
      const match = swSource.match(/MAX_AUDIO_CACHE_ENTRIES\s*=\s*(\d+)/);
      expect(match).not.toBeNull();
      expect(Number(match?.[1])).toBeGreaterThanOrEqual(120);

      const viteConfig = fs.readFileSync(path.join(REPO_ROOT, 'vite.config.ts'), 'utf-8');
      expect(viteConfig).toContain("'ExploreBelowFold'");
      expect(viteConfig).toContain("'LookAroundYouPanel'");
    });
  });

  describe('Workstream 5: Lock-screen Media Session seek handlers & scrubbable audio timelines', () => {
    it('wires Media Session seekbackward/seekforward/seekto handlers, position state, and scrubber UI', () => {
      const contextSource = fs.readFileSync(
        path.join(REPO_ROOT, 'src/contexts/AudioTourContext.tsx'),
        'utf-8'
      );
      expect(contextSource).toContain("'seekbackward'");
      expect(contextSource).toContain("'seekforward'");
      expect(contextSource).toContain("'seekto'");
      expect(contextSource).toContain('setPositionState');

      const miniPlayerSource = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/AudioTourMiniPlayer.tsx'),
        'utf-8'
      );
      expect(miniPlayerSource).toContain('mini-player-scrubber');
      expect(miniPlayerSource).toContain('seekToTime');

      expect(formatAudioTime(0)).toBe('0:00');
      expect(formatAudioTime(75)).toBe('1:15');
      expect(formatAudioTime(125)).toBe('2:05');

      const { result } = renderHook(() => useAudioTour(), {
        wrapper: ({ children }) => <AudioTourProvider>{children}</AudioTourProvider>,
      });
      expect(typeof result.current.seekToTime).toBe('function');
      expect(typeof result.current.seekBySeconds).toBe('function');

      render(
        <AudioTourProvider>
          <StoryReaderModal
            storyId="narrowboats-caldon-canal"
            storyIds={['narrowboats-caldon-canal']}
            onClose={vi.fn()}
            onNavigate={vi.fn()}
            onShowOnMap={vi.fn()}
            onSelectImage={vi.fn()}
          />
        </AudioTourProvider>
      );
      expect(screen.getByTestId('story-save-toggle')).toBeTruthy();
    });
  });

  describe('Workstream 6: Direct Map Print button, full GIS print state & adaptive offline corridor bounds', () => {
    it('exposes direct Print Map button in HistoricMapToolbar More menu', async () => {
      const user = userEvent.setup();
      const onPrintMap = vi.fn();
      const dummyRef = { current: null };

      render(
        <HistoricMapToolbar
          comparisonMode="fade"
          onSelectComparisonMode={vi.fn()}
          historicOpacity={0.75}
          activeBaseBadgeLabel="OSM"
          activeHistoricBadgeLabel="OS 25-inch"
          activeHistoricOverlayLabel="OS 25-inch (1898)"
          activeHistoricOverlayShortLabel="OS 25-inch"
          activeHistoricOverlayEra="1898"
          onPreviewOpacity={vi.fn()}
          onCommitOpacity={vi.fn()}
          spyglassPresets={[{ id: 'md', label: 'Medium', radius: 120 }]}
          spyglassLens={{ x: 0.5, y: 0.5, radius: 120 }}
          onSelectSpyglassPreset={vi.fn()}
          isStackedSideBySide={false}
          splitPercent={50}
          tourActive={false}
          activeTour={GUIDED_TOURS[0]}
          tourToggleBtnRef={dummyRef}
          onToggleTour={vi.fn()}
          layersPopoverOpen={false}
          setLayersPopoverOpen={vi.fn()}
          layersBtnRef={dummyRef}
          layersPopoverRef={dummyRef}
          comparisonBarRef={dummyRef}
          activeLayerFilterCount={0}
          onRecenter={vi.fn()}
          moreMenuOpen={true}
          moreToolsOpen={true}
          onToggleMoreTools={vi.fn()}
          toggleMoreMenu={vi.fn()}
          closeMoreMenu={vi.fn()}
          moreContainerRef={dummyRef}
          moreMenuRef={dummyRef}
          moreBtnRef={dummyRef}
          handleMoreTriggerKeyDown={vi.fn()}
          handleMoreMenuKeyDown={vi.fn()}
          copiedMapLink={false}
          copyMapLinkFailed={false}
          onCopyMapLink={vi.fn().mockResolvedValue(undefined)}
          onPrintMap={onPrintMap}
          isPreparingPrint={false}
          showBoreholes={false}
          setShowBoreholes={vi.fn()}
          showStatutoryHeritage={false}
          setShowStatutoryHeritage={vi.fn()}
          showAerialViews={false}
          setShowAerialViews={vi.fn()}
          filteredLandmarks={MAP_LANDMARKS}
          filteredBoreholes={[]}
          filteredStatutoryHeritage={[]}
          selectedTrailId={null}
          onSelectTrailFilter={vi.fn()}
          liveCenter={null}
          historicLayerId="nls-25inch"
          setHistoricLayerId={vi.fn()}
          baseLayerId="osm"
          setBaseLayerId={vi.fn()}
          onSwapComparisonLayers={vi.fn()}
          activeExclusivePlate={null}
          activePlateSheetIndex={0}
          onSelectPlateSheetIndex={vi.fn()}
          onResetAllLayersAndFilters={vi.fn()}
          pinFilter="All"
          onSelectThemeFilter={vi.fn()}
          setLiveStatus={vi.fn()}
          setHistoricOpacity={vi.fn()}
          researchToolsOpen={false}
          setResearchToolsOpen={vi.fn()}
          tileMode="live"
          setTileMode={vi.fn()}
          measureMode="off"
          setMeasureMode={vi.fn()}
          setMeasurePoints={vi.fn()}
          activeWmsIds={[]}
          onToggleWms={vi.fn()}
          showTerraceOutline={false}
          setShowTerraceOutline={vi.fn()}
          openPlateByFilename={vi.fn()}
          lookAroundOpen={false}
          onToggleLookAround={vi.fn()}
        />
      );

      const printBtn = screen.getByTestId('historic-map-print-btn');
      await user.click(printBtn);
      expect(onPrintMap).toHaveBeenCalledTimes(1);
    });

    it('renders full GIS state in HistoricMapPrintSummary and zero clamped pins across all 26 landmarks and all guided tours', () => {
      render(
        <HistoricMapPrintSummary
          baseLayerId="osm"
          historicLayerId="nls-25inch"
          comparisonMode="fade"
          measureMode="distance"
          measurePoints={[
            [53.02656, -2.15276],
            [53.0301, -2.148],
          ]}
          coordinatePin={{
            lat: 53.0275,
            lon: -2.1515,
            gridRef: 'SJ 899 478',
            displayLabel: 'SJ 899 478 (53.02750, -2.15150)',
          }}
          activeWmsIds={['bgs-bedrock']}
          showBoreholes={true}
          showStatutoryHeritage={true}
          showAerialViews={true}
          showTerraceOutline={true}
        />
      );

      const summary = screen.getByTestId('historic-map-print-summary');
      expect(summary.textContent).toContain('Measurement:');
      expect(summary.textContent).toContain('SJ 899 478');
      expect(summary.textContent).toContain('Overlays:');

      // Adaptive bounds check: ZERO clamped pins across ALL 26 walkthrough landmarks
      const allLandmarkPins = MAP_LANDMARKS.map((lm, idx) => ({
        id: lm.id,
        label: lm.title,
        badge: String(idx + 1),
        lat: lm.lat,
        lon: lm.lon,
        highlighted: Boolean(lm.isTarget),
      }));
      const { container } = render(
        <PrintableCorridorMap pins={allLandmarkPins} title="All 26 Landmarks" />
      );
      expect(container.querySelectorAll('[data-clamped="true"]').length).toBe(0);

      // Adaptive bounds check across all guided tours
      for (const tour of GUIDED_TOURS) {
        const tourPins = tour.stops
          .map((stop) => {
            const lm = MAP_LANDMARKS.find((l) => l.id === stop.landmarkId);
            return lm
              ? {
                  id: stop.id,
                  label: stop.title,
                  badge: String(stop.stepNumber),
                  lat: lm.lat,
                  lon: lm.lon,
                }
              : null;
          })
          .filter((p): p is NonNullable<typeof p> => p !== null);
        const { container: tourContainer, unmount } = render(
          <PrintableCorridorMap pins={tourPins} showRoute={true} title={tour.title} />
        );
        expect(tourContainer.querySelectorAll('[data-clamped="true"]').length).toBe(0);
        unmount();
      }
    });
  });

  describe('Workstream 7: Nearby compass bearings, one-tap audio, walking directions & quick tour bar', () => {
    it('renders LookAroundYouPanel with compass bearings, one-tap audio button, and walking directions', () => {
      const origSpeech = window.speechSynthesis;
      const origUtterance = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speak: vi.fn(),
          cancel: vi.fn(),
          pause: vi.fn(),
          resume: vi.fn(),
          getVoices: () => [],
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        },
      });
      (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = class {
        text: string;
        constructor(text = '') {
          this.text = text;
        }
      };
      try {
        render(
          <AudioTourProvider>
            <LookAroundYouPanel onOpenStory={vi.fn()} onShowOnMap={vi.fn()} />
          </AudioTourProvider>
        );

        const bearingBadges = screen.getAllByTestId(/^look-around-bearing-/);
        expect(bearingBadges.length).toBeGreaterThan(0);

        const audioButtons = screen.getAllByTestId(/^look-around-listen-/);
        expect(audioButtons.length).toBeGreaterThan(0);

        const directionLinks = screen.getAllByTestId(/^look-around-directions-/);
        expect(directionLinks.length).toBeGreaterThan(0);
        expect(directionLinks[0].getAttribute('href')).toContain('google.com/maps/dir');
      } finally {
        Object.defineProperty(window, 'speechSynthesis', {
          configurable: true,
          value: origSpeech,
        });
        (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = origUtterance;
      }
    });

    it('renders trails-quick-action-bar in ExploreBelowFold with Offline Trails update indicator', () => {
      render(
        <AudioTourProvider>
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
              savedTrailCount: 1,
              updateAvailableCount: 1,
              savingTrailId: null,
              offlineError: null,
              saveTrail: vi.fn(),
              isTrailSaved: () => true,
              getTrailState: () => 'update-available',
              hasTrailUpdate: () => true,
            }}
            getTrailCount={() => ({ spotted: 0, total: 5, completed: false })}
            isSpotted={() => false}
            onSelectTab={vi.fn()}
            isPreparingPrint={false}
            onOpenStory={vi.fn()}
          />
        </AudioTourProvider>
      );

      const quickBar = screen.getByTestId('trails-quick-action-bar');
      expect(within(quickBar).getByTestId('quick-offline-trails-btn')).toBeTruthy();
      expect(quickBar.textContent).toContain('1 trail update');
    });
  });

  describe('Workstream 8: Inline lightbox notes/tags & nearby georeferenced plate fallback', () => {
    it('auto-saves plate when adding a note, guards keyboard navigation while typing, and does not import mapData.ts', async () => {
      const lightboxSource = fs.readFileSync(
        path.join(REPO_ROOT, 'src/components/LightboxModal.tsx'),
        'utf-8'
      );
      expect(lightboxSource).not.toMatch(/from\s+['"]\.\.\/data\/mapData['"]/);

      const onNavigate = vi.fn();
      const onClose = vi.fn();
      const itemA = GALLERY_ITEMS[0];
      const itemB = GALLERY_ITEMS[1];

      const user = userEvent.setup();
      render(
        <LightboxModal
          item={itemA}
          items={[itemA, itemB]}
          onClose={onClose}
          onNavigate={onNavigate}
        />
      );

      const textarea = await screen.findByPlaceholderText(/Add research note/i);

      // Typing ArrowRight inside the textarea must NOT trigger lightbox navigation
      fireEvent.keyDown(textarea, { key: 'ArrowRight' });
      expect(onNavigate).not.toHaveBeenCalled();

      await user.type(textarea, 'Brickwork detail');
      fireEvent.blur(textarea);

      // Plate should be auto-saved with the note
      const { result } = renderHook(() => useSavedCollection());
      expect(result.current.collection.plates).toContain(itemA.file);
      expect(result.current.collection.notes?.[getSavedItemKey('plate', itemA.file)]).toBe(
        'Brickwork detail'
      );
    });
  });
});
