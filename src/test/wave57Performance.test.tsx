import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { memo, useMemo, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchiveSearch } from '../components/ArchiveSearch';
import ChecklistTab from '../components/ChecklistTab';
import {
  AudioTourActionsContext,
  type AudioTourActionsContextValue,
  AudioTourPlaybackContext,
  type AudioTourPlaybackContextValue,
  AudioTourProgressContext,
  type AudioTourProgressContextValue,
  useAudioTourActions,
  useAudioTourPlayback,
  useAudioTourProgress,
} from '../contexts/audioTourTypes';
import { CHECKLIST } from '../data/checklistData';
import { COMPARISON_PAIRS, findComparisonForFile } from '../data/comparisonPairs';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { MAP_PLATES_BY_FILE } from '../data/mapPlatesIndex';
import { SOURCES } from '../data/sources';
import { TIMELINE_SPATIAL_PLATES_BY_FILE } from '../data/timelineSpatialPlatesIndex';
import { searchArchive, warmSearchIndex } from '../utils/archiveSearch';
import {
  type SavedCollectionState,
  toggleSavedPlate,
  useIsSavedItem,
  useSavedCollection,
} from '../utils/savedCollection';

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

function SavedItemProbe({
  label,
  file,
  renderCounts,
}: {
  label: 'a' | 'b';
  file: string;
  renderCounts: { a: number; b: number };
}) {
  renderCounts[label] += 1;
  const saved = useIsSavedItem('plate', file);
  return <span data-testid={`probe-${label}`}>{saved ? 'saved' : 'unsaved'}</span>;
}

const AudioActionsConsumer = memo(function AudioActionsConsumer({
  renders,
}: {
  renders: { actions: number };
}) {
  renders.actions += 1;
  const actions = useAudioTourActions();
  return <span data-testid="actions-probe">{typeof actions.stopSpeech}</span>;
});

const AudioPlaybackConsumer = memo(function AudioPlaybackConsumer({
  renders,
}: {
  renders: { playback: number };
}) {
  renders.playback += 1;
  const playback = useAudioTourPlayback();
  return <span data-testid="playback-probe">{playback.isPlaying ? 'playing' : 'idle'}</span>;
});

const AudioProgressConsumer = memo(function AudioProgressConsumer({
  renders,
}: {
  renders: { progress: number };
}) {
  renders.progress += 1;
  const progress = useAudioTourProgress();
  return <span data-testid="progress-probe">{progress.currentSegmentIndex}</span>;
});

function SplitAudioTourHarness({
  renders,
}: {
  renders: { actions: number; playback: number; progress: number };
}) {
  const [segmentIndex, setSegmentIndex] = useState(0);
  const actionsValue = useMemo<AudioTourActionsContextValue>(
    () => ({
      speechAvailable: true,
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
    }),
    []
  );
  const playbackValue = useMemo<AudioTourPlaybackContextValue>(
    () => ({
      speechAvailable: true,
      isPlaying: true,
      isPaused: false,
      speechRate: 1,
      speechError: null,
      activeStory: null,
      activeGuidedStop: null,
      queueStoryIds: [],
      autoAdvance: true,
      hasPrev: false,
      hasNext: false,
    }),
    []
  );
  const progressValue = useMemo<AudioTourProgressContextValue>(
    () => ({
      currentSegmentIndex: segmentIndex,
      totalSegments: 4,
    }),
    [segmentIndex]
  );

  return (
    <AudioTourActionsContext value={actionsValue}>
      <AudioTourPlaybackContext value={playbackValue}>
        <AudioTourProgressContext value={progressValue}>
          <button type="button" onClick={() => setSegmentIndex((n) => n + 1)}>
            Advance segment
          </button>
          <AudioActionsConsumer renders={renders} />
          <AudioPlaybackConsumer renders={renders} />
          <AudioProgressConsumer renders={renders} />
        </AudioTourProgressContext>
      </AudioTourPlaybackContext>
    </AudioTourActionsContext>
  );
}

describe('Wave 57 — Speed, Page-Load & Runtime Performance regressions', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearCollection();
  });

  afterEach(() => {
    window.localStorage.clear();
    clearCollection();
    vi.restoreAllMocks();
  });

  describe('Precomputed data indexes (Items 4 & 13)', () => {
    it('keeps sharded sourceBacklinks aligned with registered SOURCES keys and valid entries', () => {
      const sourceKeys = new Set(Object.keys(SOURCES));
      const dir = path.resolve(import.meta.dirname, '..', 'data', 'sourceBacklinks');
      const backlinkEntries: [string, Array<{ tab: string; label: string }>][] = [];
      for (const file of fs
        .readdirSync(dir)
        .filter((f) => /^b\d+\.json$/.test(f))
        .sort()) {
        const payload = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as {
          t: Array<{ tab: string; label: string }>;
          m: Record<string, number[]>;
        };
        for (const [sid, indices] of Object.entries(payload.m)) {
          backlinkEntries.push([sid, indices.map((idx) => payload.t[idx])]);
        }
      }
      expect(backlinkEntries.length).toBeGreaterThan(200);
      for (const [sourceId, refs] of backlinkEntries) {
        expect(sourceKeys.has(sourceId)).toBe(true);
        expect(Array.isArray(refs)).toBe(true);
        for (const ref of refs) {
          expect(typeof ref.tab).toBe('string');
          expect(ref.label.length).toBeGreaterThan(0);
        }
      }
    });

    it('keeps scoped mapPlatesIndex and timelineSpatialPlatesIndex in 1:1 parity with GALLERY_BY_FILE', () => {
      expect(MAP_PLATES_BY_FILE.size).toBeGreaterThan(50);
      expect(MAP_PLATES_BY_FILE.size).toBeLessThan(Math.floor(GALLERY_BY_FILE.size * 0.25));
      expect(MAP_PLATES_BY_FILE.has('property_940_leek_road_floorplan.jpg')).toBe(false);
      for (const [file, plate] of MAP_PLATES_BY_FILE) {
        const full = GALLERY_BY_FILE.get(file);
        expect(full).toBeDefined();
        expect(plate.caption).toBe(full?.caption);
        expect(plate.alt).toBe(full?.alt);
        expect(plate.variant).toEqual(full?.variant);
      }

      expect(TIMELINE_SPATIAL_PLATES_BY_FILE.size).toBeGreaterThan(10);
      expect(TIMELINE_SPATIAL_PLATES_BY_FILE.size).toBeLessThan(GALLERY_BY_FILE.size);
      for (const [file, plate] of TIMELINE_SPATIAL_PLATES_BY_FILE) {
        const full = GALLERY_BY_FILE.get(file);
        expect(full).toBeDefined();
        expect(plate.caption).toBe(full?.caption);
        expect(plate.variant).toEqual(full?.variant);
      }
    });
  });

  describe('Saved collection caching, granular hooks & O(1) comparison index (Item 5)', () => {
    it('caches readSavedCollection snapshot identity until mutated and resolves comparisons in O(1)', () => {
      const snap1 = readCollection();
      const snap2 = readCollection();
      expect(snap1).toBe(snap2);

      toggleSavedPlate(GALLERY_ITEMS[0].file);
      const snap3 = readCollection();
      expect(snap3).not.toBe(snap1);
      expect(snap3.plates).toEqual([GALLERY_ITEMS[0].file]);

      const firstPair = COMPARISON_PAIRS[0];
      expect(findComparisonForFile(firstPair.beforeFile)?.pair.id).toBe(firstPair.id);
      expect(findComparisonForFile(firstPair.afterFile)?.pair.id).toBe(firstPair.id);
      expect(findComparisonForFile('nonexistent_plate_9999.jpg')).toBeUndefined();
    });

    it('re-renders only the toggled item when using useIsSavedItem', () => {
      const renderCounts = { a: 0, b: 0 };
      const fileA = GALLERY_ITEMS[0].file;
      const fileB = GALLERY_ITEMS[1].file;

      render(
        <>
          <SavedItemProbe label="a" file={fileA} renderCounts={renderCounts} />
          <SavedItemProbe label="b" file={fileB} renderCounts={renderCounts} />
        </>
      );
      expect(renderCounts).toEqual({ a: 1, b: 1 });

      act(() => {
        toggleSavedPlate(fileA);
      });

      expect(screen.getByTestId('probe-a').textContent).toBe('saved');
      expect(screen.getByTestId('probe-b').textContent).toBe('unsaved');
      expect(renderCounts).toEqual({ a: 2, b: 1 });
    });
  });

  describe('Split AudioTour contexts (Item 8)', () => {
    it('does not re-render actions or playback consumers when only progress changes', () => {
      const renders = { actions: 0, playback: 0, progress: 0 };

      render(<SplitAudioTourHarness renders={renders} />);
      expect(renders).toEqual({ actions: 1, playback: 1, progress: 1 });

      fireEvent.click(screen.getByRole('button', { name: 'Advance segment' }));
      expect(screen.getByTestId('progress-probe').textContent).toBe('1');
      expect(renders).toEqual({ actions: 1, playback: 1, progress: 2 });
    });
  });

  describe('ArchiveSearch warmup & keyboard-only scrollIntoView (Item 11)', () => {
    it('warms the search index cleanly and avoids scrollIntoView on pointer hover', async () => {
      warmSearchIndex();
      expect(searchArchive('Timmis').length).toBeGreaterThan(0);

      const scrollIntoViewMock = vi.fn();
      const origScrollIntoView = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = scrollIntoViewMock;

      try {
        const user = userEvent.setup();
        render(
          <ArchiveSearch
            onSelectHit={vi.fn()}
            onViewAllInSection={vi.fn()}
            onSelectGalleryItem={vi.fn()}
          />
        );
        const input = screen.getByRole('combobox');
        await user.type(input, 'Timmis');
        const options = await screen.findAllByRole('option');
        expect(options.length).toBeGreaterThan(1);

        scrollIntoViewMock.mockClear();
        fireEvent.mouseEnter(options[1]);
        expect(scrollIntoViewMock).not.toHaveBeenCalled();

        fireEvent.keyDown(input, { key: 'ArrowDown' });
        expect(scrollIntoViewMock).toHaveBeenCalled();
      } finally {
        Element.prototype.scrollIntoView = origScrollIntoView;
      }
    });
  });

  describe('ChecklistTab debounced note editing & blur flush (Item 14)', () => {
    it('defers localStorage writes while typing and flushes synchronously on blur', async () => {
      render(<ChecklistTab />);
      const setItemSpy = vi.spyOn(window.localStorage, 'setItem');
      const noteBox = screen.getAllByLabelText(/Research notes/i)[0] as HTMLTextAreaElement;

      // Rapidly type 10 keystrokes via synchronous change events
      for (let i = 1; i <= 10; i += 1) {
        fireEvent.change(noteBox, { target: { value: 'A'.repeat(i) } });
      }
      expect(noteBox.value).toBe('AAAAAAAAAA');
      expect(setItemSpy).not.toHaveBeenCalled();

      // Blurring flushes immediately in a single write
      fireEvent.blur(noteBox);
      expect(setItemSpy).toHaveBeenCalledTimes(1);
      const stored = JSON.parse(window.localStorage.getItem('leek962-checklist') ?? '{}');
      expect(stored.notes[CHECKLIST[0].id]).toBe('AAAAAAAAAA');
    });
  });
});
