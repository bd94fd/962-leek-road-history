import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExploreTab from '../components/ExploreTab';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import TrailPrintSheet from '../components/TrailPrintSheet';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { GALLERY_ITEMS } from '../data/galleryData';
import { SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX_BY_ID } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS, LOCAL_MAP_PLATES, MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import { resolveTimelineMapHandoff } from '../data/timelineSpatialLayers';
import { WALKTHROUGHS } from '../data/walkthroughs';
import { resolveCanonicalStampId, WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';
import { useWalkPassport } from '../utils/walkPassport';

describe('Wave 24 — Sync #6 historical accuracy, storytelling reconciliation & interactive sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    const { result, unmount } = renderHook(() => useWalkPassport());
    act(() => {
      result.current.resetPassport();
    });
    unmount();
  });

  it('Workstream 1: includes Sync #6 Lillydale/Caldon sources, 782+ source count, and 1779 canal opening', () => {
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(782);
    expect(SOURCES.dmm_1881_lillydale_u1881_03).toBeDefined();
    expect(SOURCES.neimme_1883_vol32_wynne).toBeDefined();
    expect(SOURCES.crt_caldon_canal_history).toBeDefined();
    expect(SOURCES.common_room_colliery_guardian).toBeDefined();
    expect(SOURCES.staffs_uni_mining_archive).toBeDefined();
    expect(SOURCES.thepotteries_renaming_tables).toBeDefined();

    const lillydaleLandmark = MAP_LANDMARKS.find((lm) => lm.id === 'lillydale-colliery');
    expect(lillydaleLandmark).toBeDefined();
    expect(LANDMARK_INDEX_BY_ID.get('lillydale-colliery')).toBeDefined();
    const lillydaleHero = GALLERY_ITEMS.find((item) => item.file === lillydaleLandmark?.imageFile);
    expect(lillydaleLandmark?.imageFile).toBe('commons_2017_red_lion_bucknall_5441392.jpg');
    expect(lillydaleHero?.category).toBe('Historic Photographs');
    expect(lillydaleLandmark?.secondaryImageFiles).toContain('coal_mine_entries_2026.png');
    expect(lillydaleLandmark?.secondaryImageFiles).toContain('coal_shallow_workings_2026.png');
    expect(lillydaleLandmark?.secondaryImageFiles).toContain(
      'pasttrack_1964_ruxley_road_west_38933.jpg'
    );
    expect(lillydaleLandmark?.secondaryImageFiles).toContain(
      'commons_2012_ruxley_road_west_bucknall_5705046.jpg'
    );
    expect(lillydaleLandmark?.secondaryImageFiles).not.toContain(lillydaleLandmark?.imageFile);

    const lillydaleEvent = TIMELINE.find(
      (ev) => ev.id === '1851-ubberley-lilly-dale-colliery-explosions'
    );
    expect(lillydaleEvent?.landmarkId).toBe('lillydale-colliery');
    expect(lillydaleEvent?.detail).toContain('C.3241');
    expect(lillydaleEvent?.detail).toContain('Samuel Biddulph');
    expect(lillydaleEvent?.detail).toContain('hooker on');

    const canalStory = LOCAL_STORIES.find((s) => s.id === 'narrowboats-caldon-canal');
    expect(canalStory?.era).toBe('1779–Today');
    const industrialTour = GUIDED_TOURS.find((t) => t.id === 'industrial-mining-railway');
    const canalStop = industrialTour?.stops.find((s) => s.id === 'ind-caldon-canal-corridor');
    expect(canalStop?.era).toBe('1779–1964');
  });

  it('Workstream 2: TrailPrintSheet unifies walking trails & guided tours with live Walk Passport stamps', () => {
    expect(LOCAL_MAP_PLATES['nls-6inch'].imageFile).toBe(
      'nls_1888_1913_os_six_inch_2nd_ed_corridor.png'
    );

    const { result: passportHook, unmount: unmountPassport } = renderHook(() => useWalkPassport());
    act(() => {
      passportHook.current.restorePassport(['steam-trains-down-the-road', '962-leek-road']);
    });
    unmountPassport();

    const { rerender } = render(<TrailPrintSheet adventureId="trains-canal" />);
    expect(screen.getByTestId('trail-print-sheet')).toBeDefined();
    expect(
      screen.getByTestId('print-stamp-steam-trains-down-the-road').getAttribute('data-stamped')
    ).toBe('true');

    // Guided tour print sheet also resolves from WALKTHROUGHS and reflects 962-leek-road-trent-terrace stamp
    rerender(<TrailPrintSheet adventureId="chronological-era" />);
    expect(screen.getAllByText(/Guided Era Tour/i).length).toBeGreaterThan(0);
    expect(
      screen
        .getAllByTestId('print-stamp-962-leek-road-trent-terrace')[0]
        .getAttribute('data-stamped')
    ).toBe('true');
    expect(WALKTHROUGHS.length).toBeGreaterThanOrEqual(5);
  });

  it('Workstream 3: unifies canonical stamp IDs, migrates legacy tour stop IDs, and wires ExploreTab Guided Tour badges', async () => {
    const user = userEvent.setup();
    expect(resolveCanonicalStampId('tour-1890-1908-terrace-rise')).toBe(
      '962-leek-road-trent-terrace'
    );
    expect(resolveCanonicalStampId('tour-2009-2026-modern-corridor')).toBe(
      'tour-2009-2026-modern-corridor'
    );
    expect(resolveCanonicalStampId('ind-trent-terrace-miners-railmen')).toBe(
      '962-leek-road-trent-terrace'
    );

    const chronoSummary = WALKTHROUGH_SUMMARIES.find((w) => w.id === 'chronological-era');
    const terraceStops = chronoSummary?.stops.filter((s) => s.landmarkId === '962-leek-road') ?? [];
    expect(terraceStops.length).toBe(2);
    expect(terraceStops.map((s) => s.stampId)).toEqual([
      '962-leek-road-trent-terrace',
      'tour-2009-2026-modern-corridor',
    ]);

    // Seed only a guided-tour-only canonical stamp (962-leek-road) so Reset is still enabled
    const { result: passportHook, unmount: unmountPassport } = renderHook(() => useWalkPassport());
    act(() => {
      passportHook.current.restorePassport(['962-leek-road']);
    });
    unmountPassport();

    const onStartGuidedWalk = vi.fn();
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={onStartGuidedWalk}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    await user.click(await screen.findByTestId('trails-passport-toggle'));
    const guidedTourBadge = screen.getByRole('button', { name: /Open Guided Era Tour/i });
    await user.click(guidedTourBadge);
    expect(onStartGuidedWalk).toHaveBeenCalledWith('chronological-era');

    const resetBtn = screen.getByRole('button', { name: /Reset/i });
    expect(resetBtn).toBeDefined();
  });

  it('Workstream 3: StoryReaderModal does not resume speech when toggling playback speed while paused', async () => {
    const user = userEvent.setup();
    const playMock = vi.fn();
    const pauseMock = vi.fn();
    const originalAudio = window.Audio;

    class MockHtmlAudio {
      src = '';
      playbackRate = 1;
      currentTime = 0;
      duration = 90;
      readyState = 4;
      muted = false;
      error: { code: number } | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeupdate: (() => void) | null = null;
      onloadedmetadata: (() => void) | null = null;
      oncanplay: (() => void) | null = null;
      canPlayType(type: string) {
        return type === 'audio/mpeg' ? 'probably' : '';
      }
      play() {
        playMock();
        return Promise.resolve();
      }
      pause() {
        pauseMock();
      }
    }

    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: MockHtmlAudio,
    });

    try {
      render(
        <StoryReaderModal
          storyId={LOCAL_STORIES[0].id}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: /Play read-aloud/i }));
      await waitFor(() => {
        expect(playMock).toHaveBeenCalledTimes(1);
      });

      const pauseBtn = await screen.findByRole('button', { name: /Pause read-aloud/i });
      await user.click(pauseBtn);
      expect(pauseMock).toHaveBeenCalled();

      await user.click(screen.getByRole('button', { name: /Read-aloud speed/i }));
      // Should update speed state without calling play() while paused
      expect(playMock).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'Audio', {
        configurable: true,
        writable: true,
        value: originalAudio,
      });
    }
  });

  it('Workstream 5: resolves data-driven timeline map handoffs and deduplicates LightboxModal items', async () => {
    const user = userEvent.setup();
    expect(resolveTimelineMapHandoff('Deep Time & Early')).toMatchObject({
      wms: ['bgs-bedrock'],
    });
    expect(
      resolveTimelineMapHandoff(
        'Edwardian & WWI',
        'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg'
      )
    ).toMatchObject({
      historic: 'bucknall-hospital-1902',
    });
    expect(
      resolveTimelineMapHandoff(
        'Interwar & WWII',
        'bfa_1931_epw036110_trent_sanitary_works_east.jpg'
      )
    ).toMatchObject({
      showAerialViews: true,
    });

    const onQueryChange = vi.fn();
    render(
      <TimelineTab
        initialQuery="zzzz-nonexistent-query"
        onQueryChange={onQueryChange}
        focusedItemId="timeline-1223-hulton-abbey"
        focusRequestNonce={1}
      />
    );
    expect(onQueryChange).toHaveBeenCalledWith('');

    // LightboxModal defensive deduplication by file
    const plateA = GALLERY_ITEMS[0];
    const plateB = GALLERY_ITEMS[1];
    const dupItems = [plateA, { ...plateA }, plateB];
    render(<LightboxModal item={plateA} items={dupItems} onClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByText('1 of 2')).toBeDefined();
    await user.keyboard('{Escape}');
  });

  it('Workstream 6: exposes multi-pair comparison links, Fade matte, ArrowUp/Down wipe keys, and decoupled Side-by-Side zoom', async () => {
    const user = userEvent.setup();
    const terracePairs = findComparisonIdsForLandmark('962-leek-road');
    expect(terracePairs).toEqual([
      'trent-terrace-facade',
      'leek-road-cartography',
      'trent-terrace-rightmove-frontages',
      'trent-terrace-rightmove-interiors-gardens',
    ]);
    expect(getComparisonPairLabel('trent-terrace-facade')).toBe('Facade (1964 vs 2022–2023)');
    expect(getComparisonPairLabel('leek-road-cartography')).toBe('Cartography (1883 vs 2026)');

    const onSelectImage = vi.fn();
    render(
      <ImageComparisonViewer
        selectedPairId="trent-terrace-facade"
        onSelectPair={vi.fn()}
        onSelectImage={onSelectImage}
      />
    );

    // ArrowUp / ArrowDown adjust the wipe slider
    const slider = screen.getByRole('slider') as HTMLInputElement;
    const initialVal = Number(slider.value);
    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(Number(slider.value)).toBeGreaterThan(initialVal);
    fireEvent.keyDown(slider, { key: 'ArrowDown' });
    expect(Number(slider.value)).toBe(initialVal);

    // Fade mode overlay carries dark archival matte background bg-ink-primary
    await user.click(screen.getByRole('button', { name: /^Fade$/i }));
    const fadeOverlay = screen.getByTestId('comparison-fade-overlay');
    expect(fadeOverlay.className).toContain('bg-ink-primary');

    // Side-by-Side mode: double-clicking a stage zooms without opening lightbox; explicit button opens lightbox
    await user.click(screen.getByRole('button', { name: /Side-by-Side/i }));
    const beforeStage = screen.getByTestId('comparison-side-before-stage');
    fireEvent.doubleClick(beforeStage);
    expect(onSelectImage).not.toHaveBeenCalled();

    const zoomThenBtn = screen.getByRole('button', {
      name: /^Full screen Then — open full-screen historic plate/i,
    });
    await user.click(zoomThenBtn);
    expect(onSelectImage).toHaveBeenCalledTimes(1);

    // Multi-pair comparison buttons rendered in TimelineTab for 962-leek-road
    const onJumpToCompare = vi.fn();
    render(<TimelineTab onJumpToCompare={onJumpToCompare} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));
    const terraceEvent = TIMELINE.find((ev) => ev.landmarkId === '962-leek-road');
    expect(terraceEvent).toBeDefined();
    const timelineEvent = screen.getAllByText(terraceEvent?.title ?? '')[0].closest('article');
    expect(timelineEvent).not.toBeNull();
    if (timelineEvent) {
      const facadeBtn = within(timelineEvent).getByRole('button', {
        name: /Compare: Facade/i,
      });
      const cartoBtn = within(timelineEvent).getByRole('button', {
        name: /Compare: Cartography/i,
      });
      await user.click(facadeBtn);
      await user.click(cartoBtn);
      expect(onJumpToCompare).toHaveBeenNthCalledWith(1, 'trent-terrace-facade');
      expect(onJumpToCompare).toHaveBeenNthCalledWith(2, 'leek-road-cartography');
    }
  });
});
