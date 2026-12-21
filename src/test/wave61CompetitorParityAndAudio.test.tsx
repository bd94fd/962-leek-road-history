import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import CollectionPrintSheet from '../components/CollectionPrintSheet';
import GalleryView from '../components/GalleryView';
import HistoricMapPrintSummary from '../components/HistoricMapPrintSummary';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import { buildStorySpeechSegments } from '../contexts/AudioTourContext';
import {
  readPersistedAudioTourState,
  writePersistedAudioTourState,
} from '../contexts/audioTourPersistence';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import audioManifest from '../data/audioManifest.json';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { buildHashState, parseHashStateWithDiagnostics } from '../utils/hashState';
import {
  decodeCollectionParam,
  encodeCollectionParam,
  parseCollectionImportJson,
  type SavedCollectionState,
} from '../utils/savedCollection';
import { computeBearingDegrees, formatCardinalDirection } from '../utils/walkingDistance';

describe('Wave 61 — Competitor Parity & Natural British Audio Tours', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // -------------------------------------------------------------------------
  // Item 2: Saved Collection JSON import, v2 #col=, Research Brief print
  // -------------------------------------------------------------------------
  describe('Item 2: Saved Collections v2 share links, JSON import & Research Brief print', () => {
    const samplePlate = GALLERY_ITEMS[0];
    const sampleComparison = COMPARISON_PAIRS[0];
    const sampleSourceId = Object.keys(SOURCES)[0];

    const validationSets = {
      validPlates: new Set(GALLERY_ITEMS.map((g) => g.file)),
      validComparisons: new Set(COMPARISON_PAIRS.map((c) => c.id)),
      validSources: new Set(Object.keys(SOURCES)),
    };

    it('round-trips v2 collection share params with title, description, notes, and tags', () => {
      const state: SavedCollectionState = {
        plates: [samplePlate.file],
        comparisons: [sampleComparison.id],
        sources: [sampleSourceId],
        title: 'Trent Terrace Tithe & Coal Mining Pack',
        description: 'Key plates and primary records around 962 Leek Road.',
        notes: {
          [`plate:${samplePlate.file}`]: 'Check chimney stack alignment against 1879 OS.',
        },
        tags: {
          [`plate:${samplePlate.file}`]: ['trent-terrace', '1879-os'],
        },
      };

      const encoded = encodeCollectionParam(state);
      expect(encoded.param.startsWith('v2:')).toBe(true);
      expect(encoded.metadataTrimmed).toBe(false);

      const decoded = decodeCollectionParam(encoded.param);
      expect(decoded.collection.plates).toEqual(state.plates);
      expect(decoded.collection.comparisons).toEqual(state.comparisons);
      expect(decoded.collection.sources).toEqual(state.sources);
      expect(decoded.collection.title).toBe(state.title);
      expect(decoded.collection.description).toBe(state.description);
      expect(decoded.collection.notes?.[`plate:${samplePlate.file}`]).toBe(
        state.notes?.[`plate:${samplePlate.file}`]
      );
      expect(decoded.collection.tags?.[`plate:${samplePlate.file}`]).toEqual([
        'trent-terrace',
        '1879-os',
      ]);
    });

    it('trims lower-priority metadata when v2 share payload exceeds 4000 characters', () => {
      const notes: Record<string, string> = {};
      const plates = GALLERY_ITEMS.slice(0, 25).map((g) => g.file);
      for (const file of plates) {
        notes[`plate:${file}`] = 'Detailed archival observation '.repeat(12);
      }
      const state: SavedCollectionState = {
        plates,
        comparisons: [sampleComparison.id],
        sources: [sampleSourceId],
        title: 'Large Research Pack',
        description: 'Long description '.repeat(25),
        notes,
      };

      const encoded = encodeCollectionParam(state);
      expect(encoded.param.length).toBeLessThanOrEqual(4000);
      expect(encoded.metadataTrimmed).toBe(true);

      const decoded = decodeCollectionParam(encoded.param);
      expect(decoded.collection.plates).toEqual(plates);
    });

    it('remains 100% backward compatible with v1 #col= share strings', () => {
      const v1Param = `p:${encodeURIComponent(samplePlate.file)},c:${encodeURIComponent(sampleComparison.id)},s:${encodeURIComponent(sampleSourceId)}`;
      const decoded = decodeCollectionParam(v1Param);
      expect(decoded.collection).toEqual({
        plates: [samplePlate.file],
        comparisons: [sampleComparison.id],
        sources: [sampleSourceId],
      });
    });

    it('validates and imports JSON research packs while skipping unknown IDs and rejecting oversized/invalid files', () => {
      const validExport = JSON.stringify({
        schemaVersion: 1,
        title: 'Bucknall Canal Pack',
        description: 'Caldon Canal & Trent Mill notes',
        plates: [
          { file: samplePlate.file, note: 'Canal basin edge', tags: ['caldon'] },
          { file: 'nonexistent-plate-xyz.jpg' },
        ],
        comparisons: [{ id: sampleComparison.id }, { id: 'unknown-comp' }],
        sources: [{ id: sampleSourceId }, { id: 'UNKNOWN_SRC_999' }],
      });

      const ok = parseCollectionImportJson(validExport, validationSets);
      expect(ok.ok).toBe(true);
      if (ok.ok) {
        expect(ok.collection.title).toBe('Bucknall Canal Pack');
        expect(ok.collection.plates).toEqual([samplePlate.file]);
        expect(ok.collection.comparisons).toEqual([sampleComparison.id]);
        expect(ok.collection.sources).toEqual([sampleSourceId]);
        expect(ok.collection.notes?.[`plate:${samplePlate.file}`]).toBe('Canal basin edge');
        expect(ok.collection.tags?.[`plate:${samplePlate.file}`]).toEqual(['caldon']);
        expect(ok.skippedCount).toBe(3);
      }

      const badJson = parseCollectionImportJson('{not valid json', validationSets);
      expect(badJson.ok).toBe(false);

      const oversized = parseCollectionImportJson('x'.repeat(520 * 1024), validationSets);
      expect(oversized.ok).toBe(false);
    });

    it('renders CollectionPrintSheet with title, description, plates, comparisons, sources, notes, and corridor map', () => {
      const collection: SavedCollectionState = {
        plates: [samplePlate.file],
        comparisons: [sampleComparison.id],
        sources: [sampleSourceId],
        title: 'Bucknall Research Brief',
        description: 'Compiled for Staffordshire Archives visit.',
        notes: {
          [`plate:${samplePlate.file}`]: 'Verify OS sheet XVIII.NE.',
        },
        tags: {
          [`plate:${samplePlate.file}`]: ['os-map'],
        },
      };

      render(<CollectionPrintSheet collection={collection} citationStyle="bho" />);

      expect(screen.getByTestId('collection-print-sheet')).toBeTruthy();
      expect(screen.getByText('Bucknall Research Brief')).toBeTruthy();
      expect(screen.getByText('Compiled for Staffordshire Archives visit.')).toBeTruthy();
      expect(screen.getByText(/Verify OS sheet XVIII\.NE\./)).toBeTruthy();
      expect(screen.getByText(/Tags: os-map/)).toBeTruthy();
      expect(screen.getByText(sampleComparison.title)).toBeTruthy();
    });
  });

  // -------------------------------------------------------------------------
  // Item 3: HistoricMapPrintSummary active state
  // -------------------------------------------------------------------------
  describe('Item 3: HistoricMapPrintSummary reflects active map state', () => {
    it('renders dual-pane print plates for side-by-side mode with active base and historic layers', () => {
      render(
        <HistoricMapPrintSummary
          baseLayerId="osm"
          historicLayerId="esri-aerial"
          historicOpacity={75}
          comparisonMode="side-by-side"
          pinFilter="mining"
          keyword="colliery"
          visibleLandmarks={MAP_LANDMARKS.slice(0, 4)}
        />
      );

      expect(screen.getByTestId('historic-map-print-legend')).toBeTruthy();
      expect(screen.getByText(/Side-by-Side/i)).toBeTruthy();
      expect(screen.getByText(/Historic Layer —/i)).toBeTruthy();
      expect(screen.getByText(/Base Layer —/i)).toBeTruthy();
      expect(screen.getByText(/“colliery”/i)).toBeTruthy();
    });

    it('renders single-plate note when base and historic layers are identical', () => {
      render(
        <HistoricMapPrintSummary
          baseLayerId="osm"
          historicLayerId="osm"
          comparisonMode="fade"
          visibleLandmarks={MAP_LANDMARKS.slice(0, 3)}
        />
      );

      expect(screen.getByTestId('historic-map-print-summary')).toBeTruthy();
      expect(screen.queryByText(/Historic Layer —/i)).toBeNull();
    });

    it('renders active guided tour route and empty-filter notice when zero landmarks match', () => {
      const tour = GUIDED_TOURS[0];
      const { rerender } = render(
        <HistoricMapPrintSummary
          baseLayerId="osm"
          historicLayerId="nls-os-1888"
          tourActive={true}
          activeTourId={tour.id}
          visibleLandmarks={MAP_LANDMARKS.slice(0, 5)}
        />
      );
      expect(screen.getAllByText(new RegExp(tour.title, 'i')).length).toBeGreaterThan(0);

      rerender(
        <HistoricMapPrintSummary
          baseLayerId="osm"
          historicLayerId="nls-os-1888"
          pinFilter="mining"
          keyword="zzznomatch"
          visibleLandmarks={[]}
        />
      );
      expect(screen.getByTestId('historic-map-print-empty-filter')).toBeTruthy();
      expect(screen.getByText(/No corridor landmarks match the active map filter/i)).toBeTruthy();
    });
  });

  // -------------------------------------------------------------------------
  // Item 4: Compass bearing & 8-point cardinal direction helpers
  // -------------------------------------------------------------------------
  describe('Item 4: Compass bearing and 8-point cardinal guidance', () => {
    it('computes accurate bearings across all 8 cardinal/intercardinal directions', () => {
      const originLat = 53.02581;
      const originLon = -2.14242;

      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.035, originLon))
      ).toBe('N');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.035, -2.125))
      ).toBe('NE');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, originLat, -2.125))
      ).toBe('E');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.015, -2.125))
      ).toBe('SE');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.015, originLon))
      ).toBe('S');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.015, -2.16))
      ).toBe('SW');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, originLat, -2.16))
      ).toBe('W');
      expect(
        formatCardinalDirection(computeBearingDegrees(originLat, originLon, 53.035, -2.16))
      ).toBe('NW');
    });

    it('handles 359°/0° wrap-around and identical coordinates cleanly', () => {
      expect(formatCardinalDirection(0)).toBe('N');
      expect(formatCardinalDirection(359)).toBe('N');
      expect(formatCardinalDirection(338)).toBe('N');
      expect(formatCardinalDirection(-45)).toBe('NW');
      expect(computeBearingDegrees(53.02581, -2.14242, 53.02581, -2.14242)).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // Item 5: Custom two-plate comparison & shareable cpos
  // -------------------------------------------------------------------------
  describe('Item 5: Ad-hoc two-plate comparison mode & shareable split position (cpos)', () => {
    it('round-trips compare=custom, string cb/ca filenames, and cpos in hashState', () => {
      const beforeFile = GALLERY_ITEMS[0].file;
      const afterFile = GALLERY_ITEMS[1].file;

      const hash = buildHashState({
        tab: 'gallery',
        cat: 'All',
        img: null,
        compare: 'custom',
        cmode: 'wipe',
        cb: beforeFile,
        ca: afterFile,
        cpos: 68,
      });

      expect(hash).toContain('compare=custom');
      expect(hash).toContain(`cb=${encodeURIComponent(beforeFile)}`);
      expect(hash).toContain(`ca=${encodeURIComponent(afterFile)}`);
      expect(hash).toContain('cpos=68');

      const { state, diagnostics } = parseHashStateWithDiagnostics(hash);
      expect(diagnostics).toEqual([]);
      expect(state.compare).toBe('custom');
      expect(state.cb).toBe(beforeFile);
      expect(state.ca).toBe(afterFile);
      expect(state.cpos).toBe(68);
    });

    it('emits diagnostics for invalid cpos or unknown custom filenames when validFiles is provided', () => {
      const validFiles = new Set(GALLERY_ITEMS.map((g) => g.file));
      const { state, diagnostics } = parseHashStateWithDiagnostics(
        '#tab=gallery&compare=custom&cb=../etc/passwd&cpos=150',
        { validFiles }
      );
      expect(state.cb).toBeUndefined();
      expect(state.cpos).toBeUndefined();
      expect(diagnostics.length).toBeGreaterThanOrEqual(2);
    });

    it('renders ImageComparisonViewer in custom mode with searchable Before/After plate pickers', () => {
      const beforeFile = GALLERY_ITEMS[0].file;
      const afterFile = GALLERY_ITEMS[1].file;

      render(
        <ImageComparisonViewer
          selectedPairId="custom"
          onSelectPair={vi.fn()}
          customBeforeFile={beforeFile}
          customAfterFile={afterFile}
          comparePosition={64}
        />
      );

      expect(screen.getByText('Custom Two-Plate Comparison')).toBeTruthy();
      expect(screen.getByTestId('compare-custom-before-picker')).toBeTruthy();
      expect(screen.getByTestId('compare-custom-after-picker')).toBeTruthy();
    });

    it('exposes a Compare action on uncurated GalleryView cards', () => {
      const onCustomCompare = vi.fn();
      const uncuratedItem = GALLERY_ITEMS.find(
        (item) =>
          !COMPARISON_PAIRS.some((p) => p.beforeFile === item.file || p.afterFile === item.file)
      );
      expect(uncuratedItem).toBeDefined();
      if (!uncuratedItem) return;

      render(
        <GalleryView
          onSelectImage={vi.fn()}
          onComparePairChange={vi.fn()}
          onStartCustomCompare={onCustomCompare}
          initialQuery={uncuratedItem.caption.slice(0, 18)}
        />
      );

      const compareButtons = screen.getAllByRole('button', { name: /Compare/i });
      expect(compareButtons.length).toBeGreaterThan(0);
    });
  });

  // -------------------------------------------------------------------------
  // Item 6: Map pin & spyglass permalinks
  // -------------------------------------------------------------------------
  describe('Item 6: Map pin and spyglass URL permalinks', () => {
    it('round-trips map pin=lat,lon and spyglass=radius in hashState', () => {
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        map: {
          pin: { lat: 53.02581, lon: -2.14242 },
          spyglass: 145,
        },
      });

      expect(hash).toContain('pin=53.02581%2C-2.14242');
      expect(hash).toContain('spyglass=145');

      const { state, diagnostics } = parseHashStateWithDiagnostics(hash);
      expect(diagnostics).toEqual([]);
      expect(state.map?.pin).toEqual({ lat: 53.02581, lon: -2.14242 });
      expect(state.map?.spyglass).toBe(145);
    });

    it('emits diagnostics for malformed pin or non-numeric spyglass values', () => {
      const { state, diagnostics } = parseHashStateWithDiagnostics(
        '#tab=map&pin=not-a-coord&spyglass=abc'
      );
      expect(state.map?.pin).toBeUndefined();
      expect(state.map?.spyglass).toBeUndefined();
      expect(diagnostics.length).toBeGreaterThanOrEqual(2);
    });
  });

  // -------------------------------------------------------------------------
  // Item 7: Natural British Male/Female Neural Audio & Live Transcript
  // -------------------------------------------------------------------------
  describe('Item 7: Natural British Male/Female neural voices, persistence & Live Transcript', () => {
    it('has a complete audioManifest covering all 23 stories and 12 guided tour stops in both British Male and Female voices', () => {
      expect(audioManifest.voices.male.engine).toBe('chatterbox-turbo:midlands-male');
      expect(audioManifest.voices.female.engine).toBe('chatterbox-turbo:midlands-female');

      const tracks = audioManifest.tracks as Record<
        string,
        {
          male: {
            src: string;
            durationSec: number;
            segments: { startSec: number; endSec: number }[];
          };
          female: {
            src: string;
            durationSec: number;
            segments: { startSec: number; endSec: number }[];
          };
        }
      >;

      const expectedTrackCount =
        ENRICHED_LOCAL_STORIES.length +
        GUIDED_TOURS.reduce((sum, tour) => sum + tour.stops.length, 0);
      expect(Object.keys(tracks).length).toBe(expectedTrackCount);
      expect(Object.keys(tracks).length).toBeGreaterThanOrEqual(35);

      for (const story of ENRICHED_LOCAL_STORIES) {
        const key = `story:${story.id}`;
        const expectedSegmentCount = buildStorySpeechSegments(story).length;
        expect(tracks[key]).toBeDefined();
        expect(tracks[key].male.src).toMatch(/^\/audio\/male\/story-/);
        expect(tracks[key].female.src).toMatch(/^\/audio\/female\/story-/);
        expect(tracks[key].male.durationSec).toBeGreaterThan(5);
        expect(tracks[key].female.durationSec).toBeGreaterThan(5);
        expect(tracks[key].male.segments.length).toBe(expectedSegmentCount);
        expect(tracks[key].female.segments.length).toBe(expectedSegmentCount);
      }

      for (const tour of GUIDED_TOURS) {
        for (const stop of tour.stops) {
          const key = `guided:${tour.id}:${stop.id}`;
          expect(tracks[key]).toBeDefined();
          expect(tracks[key].male.durationSec).toBeGreaterThan(3);
          expect(tracks[key].female.durationSec).toBeGreaterThan(3);
        }
      }
    });

    it('persists and restores narratorVoice, speed, autoAdvance, and active session while recovering from corrupt storage', () => {
      writePersistedAudioTourState({
        version: 1,
        prefs: {
          speechRate: 1.25,
          autoAdvance: true,
          narratorVoice: 'male',
          preferredVoiceURI: 'en-GB-Test',
        },
        session: {
          kind: 'story',
          storyId: ENRICHED_LOCAL_STORIES[0].id,
          queueStoryIds: [ENRICHED_LOCAL_STORIES[0].id],
          segmentIndex: 2,
        },
      });

      const restored = readPersistedAudioTourState();
      expect(restored.prefs.narratorVoice).toBe('male');
      expect(restored.prefs.speechRate).toBe(1.25);
      expect(restored.prefs.autoAdvance).toBe(true);
      expect(restored.session).toEqual({
        kind: 'story',
        storyId: ENRICHED_LOCAL_STORIES[0].id,
        queueStoryIds: [ENRICHED_LOCAL_STORIES[0].id],
        segmentIndex: 2,
      });

      window.localStorage.setItem('leek962_audio_tour_v1', '{corrupt-json');
      const recovered = readPersistedAudioTourState();
      expect(recovered.prefs.narratorVoice).toBe('female');
      expect(recovered.session).toBeNull();
    });

    it('renders British Male/Female narrator switch, segment steppers, and Live Transcript drawer in AudioTourMiniPlayer', async () => {
      const setNarratorVoice = vi.fn();
      const seekToSegment = vi.fn();
      const sampleStory = ENRICHED_LOCAL_STORIES[0];

      const mockContext: AudioTourContextValue = {
        speechAvailable: true,
        isPlaying: true,
        isPaused: false,
        speechRate: 1,
        speechError: null,
        activeStory: sampleStory,
        activeGuidedStop: null,
        queueStoryIds: [sampleStory.id],
        autoAdvance: false,
        narratorVoice: 'female',
        playbackBackend: 'neural',
        availableVoices: [],
        preferredVoiceURI: null,
        hasPrev: false,
        hasNext: false,
        currentSegmentIndex: 1,
        totalSegments: 3,
        segments: [
          'Introduction to Trent Terrace.',
          'The 1879 Ordnance Survey shows the newly built row.',
          'Walk south towards the Caldon Canal bridge.',
        ],
        playStory: vi.fn(),
        playStoryById: vi.fn().mockResolvedValue(true),
        playGuidedStop: vi.fn().mockResolvedValue(true),
        togglePlayPause: vi.fn(),
        toggleMiniPlayPause: vi.fn(),
        cycleSpeechRate: vi.fn(),
        toggleAutoAdvance: vi.fn(),
        setAutoAdvance: vi.fn(),
        setNarratorVoice,
        setPreferredVoice: vi.fn(),
        seekToSegment,
        primeAudioForHandsFree: vi.fn(),
        skipPrevious: vi.fn(),
        skipNext: vi.fn(),
        retryLastSpeech: vi.fn().mockResolvedValue(true),
        stopSpeech: vi.fn(),
        registerStoryAdvanceListener: vi.fn(),
      };

      render(
        <AudioTourContext value={mockContext}>
          <AudioTourMiniPlayer onOpenStory={vi.fn()} />
        </AudioTourContext>
      );

      expect(screen.getByText(/Midlands Female/i)).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: 'Midlands Male narrator' }));
      expect(setNarratorVoice).toHaveBeenCalledWith('male');

      fireEvent.click(screen.getByRole('button', { name: 'Next segment' }));
      expect(seekToSegment).toHaveBeenCalledWith(2);

      fireEvent.click(screen.getByRole('button', { name: /Transcript/i }));
      await waitFor(() => {
        expect(screen.getByTestId('audio-tour-transcript-drawer')).toBeTruthy();
      });

      fireEvent.click(screen.getByText('Walk south towards the Caldon Canal bridge.'));
      expect(seekToSegment).toHaveBeenCalledWith(2);
    });
  });
});
