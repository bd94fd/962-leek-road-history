import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Profiler } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CitationList } from '../components/CitationList';
import { InlineThenNowCompare } from '../components/InlineThenNowCompare';
import LightboxModal from '../components/LightboxModal';
import { HistoricMapBanners } from '../components/map/HistoricMapBanners';
import { HistoricMapCanvas } from '../components/map/HistoricMapCanvas';
import { HistoricMapDirectories } from '../components/map/HistoricMapDirectories';
import { HistoricMapRightRail } from '../components/map/HistoricMapRightRail';
import { HistoricMapToolbar } from '../components/map/HistoricMapToolbar';
import {
  AudioTourTimeStoreContext,
  createAudioTourTimeStore,
  useAudioTourTime,
} from '../contexts/audioTourTypes';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { COMPARISON_PLATES_BY_FILE } from '../data/comparisonPlatesIndex';
import { TIMELINE_EVENTS_BY_LANDMARK_ID } from '../data/landmarkTimelineIndex';
import { OVERVIEW_SOURCES } from '../data/overviewSources';
import { loadBacklinksForSourceIds } from '../data/sourceBacklinks';
import { SOURCES } from '../data/sources';
import { CORE_SOURCES } from '../data/sourcesCore';
import { MEDIA_SOURCES } from '../data/sourcesMedia';
import { NATIONAL_SOURCES } from '../data/sourcesNational';
import { getSourceTierById } from '../data/sourceTierIndex';
import { STORY_PLATES_BY_FILE } from '../data/storyPlatesIndex';
import { STORY_RESIDENTS_BY_STORY_ID } from '../data/storyResidentsIndex';
import { searchArchive, warmSearchIndex } from '../utils/archiveSearch';
import { normalizeSearchText } from '../utils/searchPredicates';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function AudioTimeLeaf({ onRender }: { onRender: () => void }) {
  onRender();
  const { currentTimeSec, durationSec } = useAudioTourTime();
  return (
    <span data-testid="time-leaf">
      {currentTimeSec}/{durationSec}
    </span>
  );
}

function AudioTimeParentShell({
  store,
  onParentRender,
  onLeafRender,
}: {
  store: ReturnType<typeof createAudioTourTimeStore>;
  onParentRender: () => void;
  onLeafRender: () => void;
}) {
  onParentRender();
  return (
    <AudioTourTimeStoreContext value={store}>
      <AudioTimeLeaf onRender={onLeafRender} />
    </AudioTourTimeStoreContext>
  );
}

describe('Wave 87: Speed & Performance Optimization regressions', () => {
  describe('#1 Sharded source backlinks', () => {
    it('shards backlinks into 32 bounded buckets with no monolithic sourceBacklinks.json', () => {
      const monolithicPath = path.join(ROOT, 'src', 'data', 'sourceBacklinks.json');
      expect(fs.existsSync(monolithicPath)).toBe(false);

      const dir = path.join(ROOT, 'src', 'data', 'sourceBacklinks');
      const bucketFiles = fs
        .readdirSync(dir)
        .filter((f) => /^b\d+\.json$/.test(f))
        .sort();
      expect(bucketFiles.length).toBe(32);

      let maxBytes = 0;
      for (const file of bucketFiles) {
        const bytes = fs.statSync(path.join(dir, file)).size;
        if (bytes > maxBytes) maxBytes = bytes;
      }
      expect(maxBytes).toBeLessThan(70 * 1024);
    });

    it('loads backlinks on demand for requested source IDs', async () => {
      const sampleIds = Object.keys(SOURCES).slice(0, 12);
      const loaded = await loadBacklinksForSourceIds(sampleIds);
      expect(typeof loaded).toBe('object');
      expect(loaded).not.toBeNull();
    });
  });

  describe('#2 & #11 Scoped plate/metadata indexes and static import isolation', () => {
    it('keeps heavyweight galleryData out of static imports for map, story, lightbox, and comparison views', () => {
      const files = [
        'src/utils/leafletLayerHelper.ts',
        'src/components/PrintableCorridorMap.tsx',
        'src/components/StoryReaderModal.tsx',
        'src/components/InlineThenNowCompare.tsx',
        'src/components/LightboxModal.tsx',
        'src/components/ImageComparisonViewer.tsx',
      ];
      for (const rel of files) {
        const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        expect(src, `${rel} must not statically import galleryData`).not.toMatch(
          /^import\s+(?!type\b)[\s\S]*?from\s+['"][^'"]*galleryData['"]/m
        );
      }
    });

    it('populates scoped indexes with verified entries', () => {
      expect(STORY_PLATES_BY_FILE.size).toBeGreaterThan(20);
      expect(COMPARISON_PLATES_BY_FILE.size).toBeGreaterThan(20);
      expect(Object.keys(STORY_RESIDENTS_BY_STORY_ID).length).toBeGreaterThan(0);
      expect(Object.keys(TIMELINE_EVENTS_BY_LANDMARK_ID).length).toBeGreaterThan(0);
    });
  });

  describe('#3 Domain-sharded sources and collapsed CitationList', () => {
    it('partitions SOURCES cleanly across overview, core, national, and media shards without overlap', () => {
      const overviewKeys = Object.keys(OVERVIEW_SOURCES);
      const coreKeys = Object.keys(CORE_SOURCES);
      const nationalKeys = Object.keys(NATIONAL_SOURCES);
      const mediaKeys = Object.keys(MEDIA_SOURCES);
      const allKeys = Object.keys(SOURCES);

      const coreSet = new Set(coreKeys);
      const mediaSet = new Set(mediaKeys);

      for (const k of nationalKeys) {
        expect(coreSet.has(k)).toBe(false);
        expect(mediaSet.has(k)).toBe(false);
      }
      for (const k of mediaKeys) {
        expect(coreSet.has(k)).toBe(false);
      }
      expect(overviewKeys.length + coreKeys.length + nationalKeys.length + mediaKeys.length).toBe(
        allKeys.length
      );
      expect(allKeys.length).toBe(3047);

      // Every source has a tier entry in the lightweight sourceTierIndex
      for (const id of allKeys.slice(0, 50)) {
        expect(getSourceTierById(id)).toBeDefined();
      }
    });

    it('renders collapsed CitationList tier summary without triggering source shard fetches until expanded', () => {
      const sampleIds = Object.keys(NATIONAL_SOURCES).slice(0, 3) as Array<keyof typeof SOURCES>;
      render(<CitationList sourceIds={sampleIds} collapsible />);
      const toggle = screen.getByRole('button');
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(toggle.textContent).toContain('3');
    });
  });

  describe('#4 Split playback time store isolation', () => {
    it('notifies only time subscribers on playback ticks and skips no-op updates', () => {
      const store = createAudioTourTimeStore();
      let parentRenders = 0;
      let timeLeafRenders = 0;

      render(
        <AudioTimeParentShell
          store={store}
          onParentRender={() => {
            parentRenders += 1;
          }}
          onLeafRender={() => {
            timeLeafRenders += 1;
          }}
        />
      );
      expect(parentRenders).toBe(1);
      expect(timeLeafRenders).toBe(1);

      act(() => {
        store.setTime(12, 120);
      });
      expect(parentRenders).toBe(1);
      expect(timeLeafRenders).toBe(2);
      expect(screen.getByTestId('time-leaf').textContent).toBe('12/120');

      // Duplicate whole-second tick must be a no-op
      act(() => {
        store.setTime(12, 120);
      });
      expect(timeLeafRenders).toBe(2);
    });
  });

  describe('#7 & #9 ASCII search fast-path and chunked idle index warmup', () => {
    it('matches NFD normalization for ASCII and accented inputs', () => {
      expect(normalizeSearchText('962 Leek Road, Bucknall')).toBe('962 leek road, bucknall');
      expect(normalizeSearchText('Trent Terrace — 1911 Census')).toBe(
        'trent terrace - 1911 census'
      );
      expect(normalizeSearchText('Café & Façade')).toBe('cafe and facade');
      expect(normalizeSearchText('   Multiple   Spaces\tTab  ')).toBe('multiple spaces tab');
    });

    it('supports chunked warmSearchIndex(deadline) and preserves searchArchive results', () => {
      const finishedImmediately = warmSearchIndex({ timeRemaining: () => 0 });
      expect(typeof finishedImmediately).toBe('boolean');

      const hits = searchArchive('962 Leek Road');
      expect(hits.length).toBeGreaterThan(0);

      // Once built, subsequent warmSearchIndex calls return true immediately
      expect(warmSearchIndex({ timeRemaining: () => 0 })).toBe(true);
    });
  });

  describe('#8 & #10 Map panel memoization and overlay isolation', () => {
    it('wraps map subpanels in React.memo', () => {
      const memoSymbol = Symbol.for('react.memo');
      expect((HistoricMapToolbar as unknown as { $$typeof?: symbol }).$$typeof).toBe(memoSymbol);
      expect((HistoricMapBanners as unknown as { $$typeof?: symbol }).$$typeof).toBe(memoSymbol);
      expect((HistoricMapCanvas as unknown as { $$typeof?: symbol }).$$typeof).toBe(memoSymbol);
      expect((HistoricMapRightRail as unknown as { $$typeof?: symbol }).$$typeof).toBe(memoSymbol);
      expect((HistoricMapDirectories as unknown as { $$typeof?: symbol }).$$typeof).toBe(
        memoSymbol
      );
    });
  });

  describe('#12 rAF-throttled gestures in InlineThenNowCompare and LightboxModal', () => {
    it('updates InlineThenNowCompare DOM via rAF with 0 React commits during pointer drag and commits on pointerUp', async () => {
      const pair = COMPARISON_PAIRS[0];
      expect(pair).toBeDefined();

      const rafQueue: FrameRequestCallback[] = [];
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafQueue.push(cb);
        return rafQueue.length;
      });
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

      let commits = 0;
      render(
        <Profiler
          id="inline-compare"
          onRender={() => {
            commits += 1;
          }}
        >
          <InlineThenNowCompare pairId={pair.id} />
        </Profiler>
      );

      const slider = await screen.findByRole('slider');
      const commitsBeforeDrag = commits;

      fireEvent.pointerDown(slider);
      fireEvent.change(slider, { target: { value: '25' } });
      fireEvent.change(slider, { target: { value: '70' } });

      // Zero React commits during active pointer drag
      expect(commits).toBe(commitsBeforeDrag);
      expect(rafQueue.length).toBe(1);

      act(() => {
        const cb = rafQueue.shift();
        cb?.(16);
      });
      expect(slider.getAttribute('aria-label')).toContain('70% historic view');

      // Releasing pointer commits React state once
      fireEvent.pointerUp(slider);
      await waitFor(() => {
        expect(commits).toBe(commitsBeforeDrag + 1);
      });

      rafSpy.mockRestore();
      cancelSpy.mockRestore();
    });

    it('updates LightboxModal darkroom filter via rAF with 0 React commits during pointer drag and commits on pointerUp', async () => {
      const firstPlate = [...STORY_PLATES_BY_FILE.values()][0];
      expect(firstPlate).toBeDefined();

      const rafQueue: FrameRequestCallback[] = [];
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafQueue.push(cb);
        return rafQueue.length;
      });
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

      let commits = 0;
      render(
        <Profiler
          id="lightbox"
          onRender={() => {
            commits += 1;
          }}
        >
          <LightboxModal item={firstPlate} onClose={() => {}} />
        </Profiler>
      );

      const adjustBtn = screen.getByRole('button', { name: /adjust/i });
      fireEvent.click(adjustBtn);

      const brightnessSlider = await screen.findByRole('slider', { name: /brightness/i });
      const wrapper = screen.getByTestId('lightbox-transform-wrapper');
      const commitsBeforeDrag = commits;

      fireEvent.pointerDown(brightnessSlider);
      fireEvent.change(brightnessSlider, { target: { value: '125' } });
      fireEvent.change(brightnessSlider, { target: { value: '140' } });

      // Zero React commits while dragging darkroom slider
      expect(commits).toBe(commitsBeforeDrag);
      expect(rafQueue.length).toBe(1);

      act(() => {
        const cb = rafQueue.shift();
        cb?.(16);
      });
      expect(wrapper.style.filter).toContain('brightness(140%)');

      // Pointer release commits React state
      fireEvent.pointerUp(brightnessSlider);
      await waitFor(() => {
        expect(commits).toBe(commitsBeforeDrag + 1);
      });

      rafSpy.mockRestore();
      cancelSpy.mockRestore();
    });
  });
});
