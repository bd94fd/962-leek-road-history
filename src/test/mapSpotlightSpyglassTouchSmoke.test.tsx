import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  type createLeafletMockState,
  resetLeafletMockState,
} from '../components/HistoricMapTab.testUtils';

const leafletMockState = vi.hoisted(() => ({
  state: null as ReturnType<typeof createLeafletMockState> | null,
}));

vi.mock('leaflet', async () => {
  const { createLeafletMockState: createState, createLeafletModuleMock: createModule } =
    await import('../components/HistoricMapTab.testUtils');
  const state = createState();
  leafletMockState.state = state;
  return createModule(state);
});

import App from '../App';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import HistoricMapTab from '../components/HistoricMapTab';
import { SearchInput } from '../components/SearchInput';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { MAP_LANDMARKS } from '../data/mapData';

describe('PR #212 Touch Targets, PR #213 Multi-Sheet Offline Fallback & End-to-End Touch Spyglass Smoke', () => {
  afterEach(() => {
    if (leafletMockState.state) {
      resetLeafletMockState(leafletMockState.state);
    }
    window.location.hash = '';
  });

  it('enforces 44px mobile touch targets on SearchInput, AudioTourMiniPlayer scrubber, Back to top, and Return to Stories', async () => {
    const { unmount: unmountSearch } = render(
      <SearchInput
        id="smoke-search-input"
        label="Search archive"
        value=""
        onChange={vi.fn()}
        placeholder="Search stories"
        clearLabel="Clear search"
      />
    );
    const searchbox = screen.getByRole('searchbox', { name: 'Search archive' });
    expect(searchbox.className).toContain('min-h-[44px]');
    unmountSearch();

    const mockAudioContext = {
      speechAvailable: true,
      isPlaying: true,
      isPaused: false,
      activeKind: 'story',
      activeStoryId: '962-leek-road',
      activeStory: {
        id: '962-leek-road',
        title: 'The House That Stayed',
      },
      activeGuidedStop: null,
      activeTitle: 'The House That Stayed',
      activeQueueIds: ['962-leek-road'],
      speechRate: 1,
      narratorVoice: 'female',
      autoAdvance: false,
      playbackError: null,
      currentSegmentIndex: 0,
      totalSegments: 4,
      segments: ['Segment one', 'Segment two', 'Segment three', 'Segment four'],
      currentTimeSec: 12,
      durationSec: 90,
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
      seekBySeconds: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      retryLastSpeech: vi.fn(),
      stopSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
    } as unknown as AudioTourContextValue;

    const { unmount: unmountPlayer } = render(
      <AudioTourContext.Provider value={mockAudioContext}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourContext.Provider>
    );
    const scrubber = screen.getByTestId('mini-player-scrubber');
    expect(scrubber.className).toContain('h-11');
    unmountPlayer();

    window.history.replaceState(null, '', '/#private/962');
    render(<App />);

    const returnBtn = await screen.findByRole('button', { name: /Return to Stories/i });
    expect(returnBtn.className).toContain('min-h-[44px]');

    const backToTop = screen.getByRole('link', { name: /Back to top/i });
    expect(backToTop.className).toContain('min-h-[44px]');
  });

  it('shows offline bounds notice for a narrow plate and switches to a covering multi-sheet plate via isPointInPlate fallback', async () => {
    const user = userEvent.setup();
    const outOfAshHallLandmark = MAP_LANDMARKS.find((lm) => lm.id === '962-leek-road');
    expect(outOfAshHallLandmark).toBeDefined();

    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        focusedItemId={outOfAshHallLandmark?.id ?? null}
        initialMapParams={{ tileMode: 'local', historic: 'ash-hall-os-1899' }}
        includePrivate962={true}
      />
    );

    const notice = await screen.findByText(
      `Offline scan coverage notice for ${outOfAshHallLandmark?.shortTitle}`
    );
    expect(notice).toBeTruthy();

    const fallbackBtn = await screen.findByRole('button', { name: /^Use /i });
    await user.click(fallbackBtn);

    await waitFor(() => {
      expect(screen.queryByText(/Offline scan coverage notice for/i)).toBeNull();
    });
  });

  it('activates Touch Spyglass end-to-end inside <App /> on the Map tab', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#map');
    render(<App />);

    const spyglassBtn = await screen.findByRole('button', { name: 'Spyglass lens' });
    expect(spyglassBtn.getAttribute('aria-pressed')).toBe('false');

    await user.click(spyglassBtn);

    await waitFor(() => {
      expect(spyglassBtn.getAttribute('aria-pressed')).toBe('true');
    });

    const overlay = await screen.findByTestId('spyglass-lens-overlay');
    expect(overlay).toBeTruthy();

    const handle = screen.getByTestId('spyglass-lens-handle');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(screen.getByTestId('spyglass-lens-ring')).toBeTruthy();
  });
});
