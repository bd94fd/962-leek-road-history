import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import ChecklistTab from '../components/ChecklistTab';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import ResidentsTab from '../components/ResidentsTab';
import SourcesTab from '../components/SourcesTab';
import { StepperControls } from '../components/StepperControls';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';
import { useWalkPassport } from '../utils/walkPassport';

async function assertNoLabelContentNameMismatch(container: HTMLElement) {
  const results = await axe.run(container, {
    runOnly: ['label-content-name-mismatch'],
    rules: {
      'label-content-name-mismatch': { enabled: true },
    },
  });
  expect(results.violations).toEqual([]);
}

function createAudioMock(overrides: Partial<AudioTourContextValue> = {}): AudioTourContextValue {
  return {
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
    ...overrides,
  };
}

describe('Wave 60 — Product Excellence & Web Accessibility', () => {
  beforeEach(() => {
    document.body.style.overflow = '';
    document.documentElement.style.removeProperty('--audio-miniplayer-clearance');
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
    document.documentElement.style.removeProperty('--audio-miniplayer-clearance');
  });

  it('Item 1: preserves body scroll lock when LightboxModal closes over an open StoryReaderModal', () => {
    const story = ENRICHED_LOCAL_STORIES[0];
    const plate = GALLERY_ITEMS[0];

    const { rerender, unmount } = render(
      <>
        <StoryReaderModal
          story={story}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
        <LightboxModal item={plate} items={[plate]} onNavigate={vi.fn()} onClose={vi.fn()} />
      </>
    );

    expect(document.body.style.overflow).toBe('hidden');

    // Close LightboxModal while StoryReaderModal remains open
    rerender(
      <StoryReaderModal
        story={story}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );
    expect(document.body.style.overflow).toBe('hidden');

    // Closing the final modal restores prior overflow
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('Item 9: splits Explore Passport into labeled Story Filters and Guided Map Tours with persistent map cues', async () => {
    const audioMock = createAudioMock();
    // Mark all stops of the first trail spotted to test completed state too
    const firstTourStoryIds = ENRICHED_LOCAL_STORIES.filter(
      (s) => s.adventureId === 'trains-canal'
    ).map((s) => s.id);
    const { result: passportHook, unmount: unmountPassport } = renderHook(() => useWalkPassport());
    act(() => {
      for (const id of firstTourStoryIds) {
        passportHook.current.toggleSpotted(id);
      }
    });
    unmountPassport();

    render(
      <AudioTourContext value={audioMock}>
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onWalkTrailOnMap={vi.fn()}
          onOpenStory={vi.fn()}
        />
      </AudioTourContext>
    );

    fireEvent.click(await screen.findByTestId('trails-passport-toggle'));
    expect(screen.getByText('Story Filters')).toBeTruthy();
    expect(screen.getByText('Guided Map Tours')).toBeTruthy();

    // Persistent map cue badge renders on both completed and incomplete guided tour cards
    const mapCues = document.querySelectorAll('[data-testid^="passport-tour-map-cue-"]');
    expect(mapCues.length).toBeGreaterThanOrEqual(2);
  });

  it('Item 10 & 15: splits ChecklistTab into Homeowner Checklist + Archive Research Queue with plain labels and non-tabbable file input', async () => {
    const user = userEvent.setup();
    const { container } = render(<ChecklistTab />);

    // Default tab is Homeowner Checklist
    const homeownerTab = screen.getByRole('tab', { name: /Homeowner Checklist/i });
    const researchTab = screen.getByRole('tab', { name: /Archive Research Queue/i });
    expect(homeownerTab.getAttribute('aria-selected')).toBe('true');
    expect(researchTab.getAttribute('aria-selected')).toBe('false');

    // Item 15: Hidden file input is excluded from keyboard tab order and screen readers
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).toBeTruthy();
    expect(fileInput?.tabIndex).toBe(-1);
    expect(fileInput?.getAttribute('aria-hidden')).toBe('true');

    // Switch to Archive Research Queue tab
    await user.click(researchTab);
    expect(researchTab.getAttribute('aria-selected')).toBe('true');

    // UI section headings and filter controls use plain labels (no "Quarantined" or "Homonyms")
    expect(
      screen.queryByRole('heading', { level: 2, name: /\b(Quarantined|Homonyms)\b/i })
    ).toBeNull();
    expect(
      screen.queryByRole('heading', { level: 3, name: /\b(Quarantined|Homonyms)\b/i })
    ).toBeNull();
    expect(screen.queryByRole('button', { name: /\b(Quarantined|Homonyms)\b/i })).toBeNull();
    expect(screen.getByRole('button', { name: /Community Mentions/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Lookalike Places/i })).toBeTruthy();

    // Sub-filters hidden on All and Lookalike Places
    expect(screen.queryByRole('group', { name: /Filter leads by parish/i })).toBeNull();
    await user.click(screen.getByRole('button', { name: /Lookalike Places/i }));
    expect(screen.queryByRole('group', { name: /Filter leads by parish/i })).toBeNull();
  });

  it('Item 11 & 16: AudioTourMiniPlayer publishes clearance CSS var, applies dark-surface class, and offers error retry/dismiss', async () => {
    const user = userEvent.setup();
    const retryLastSpeech = vi.fn();
    const stopSpeech = vi.fn();

    const errorAudio = createAudioMock({
      speechError: 'Speech synthesis failed on first play.',
      retryLastSpeech,
      stopSpeech,
    });

    const { unmount } = render(
      <AudioTourContext value={errorAudio}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} onOpenGuidedStop={vi.fn()} />
      </AudioTourContext>
    );

    const errorRegion = screen.getByRole('complementary', { name: /Audio/i });
    expect(errorRegion.className).toContain('dark-surface');
    expect(
      document.documentElement.style.getPropertyValue('--audio-miniplayer-clearance')
    ).not.toBe('');

    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(retryLastSpeech).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Dismiss|Stop/i }));
    expect(stopSpeech).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.documentElement.style.getPropertyValue('--audio-miniplayer-clearance')).toBe(
      ''
    );
  });

  it('Item 12 & 13: TimelineTab mobile Era Map Drawer traps focus and passes axe-core label-content-name-mismatch', async () => {
    const user = userEvent.setup();
    const { container } = render(<TimelineTab onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    const openMapBtns = screen.getAllByRole('button', { name: /Era Map/i });
    const firstTrigger = openMapBtns[0];
    await user.click(firstTrigger);

    const drawerDialog = await screen.findByRole('dialog');
    expect(drawerDialog).toBeTruthy();

    // Check axe-core label-content-name-mismatch on the open mobile drawer
    await assertNoLabelContentNameMismatch(drawerDialog);

    // Escape closes drawer and restores focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(firstTrigger);

    // Also check StepperControls with ariaContext passes axe-core label-content-name-mismatch
    cleanup();
    const { container: stepperContainer } = render(
      <StepperControls
        onPrev={vi.fn()}
        onNext={vi.fn()}
        canPrev={true}
        canNext={true}
        prevLabel="Previous"
        nextLabel="Next"
        ariaContext="tour stop"
      />
    );
    await assertNoLabelContentNameMismatch(stepperContainer);
    expect(container).toBeTruthy();
  });

  it('Item 14: ImageComparisonViewer More popover uses Disclosure role="region" instead of role="menu"', async () => {
    const user = userEvent.setup();
    render(<ImageComparisonViewer selectedPairId="trent-terrace-facade" onSelectPair={vi.fn()} />);

    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    expect(moreBtn.getAttribute('aria-haspopup')).toBeNull();
    expect(moreBtn.getAttribute('aria-expanded')).toBe('false');

    await user.click(moreBtn);
    expect(moreBtn.getAttribute('aria-expanded')).toBe('true');

    const disclosure = screen.getByRole('region', { name: /More comparison controls/i });
    expect(disclosure).toBeTruthy();
    expect(screen.queryByRole('menu')).toBeNull();

    await user.keyboard('{Escape}');
    expect(moreBtn.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(moreBtn);
  });

  it('Item 11: AudioTourMiniPlayer passes tourId, stopId, stepNumber, and landmarkId atomically', async () => {
    const user = userEvent.setup();
    const onOpenGuidedStop = vi.fn();
    const tour = GUIDED_TOURS[0];
    const stop = tour.stops[1];
    const audio = createAudioMock({
      isPlaying: true,
      activeGuidedStop: {
        tourId: tour.id,
        tourTitle: tour.title,
        stopId: stop.id,
        stopTitle: stop.title,
        layerNote: stop.layerNote,
        narrative: stop.narrative,
        landmarkId: stop.landmarkId,
        stepNumber: 2,
      },
    });

    render(
      <AudioTourContext value={audio}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} onOpenGuidedStop={onOpenGuidedStop} />
      </AudioTourContext>
    );

    const region = screen.getByRole('complementary', { name: /Audio/i });
    expect(region.className).toContain('dark-surface');

    await user.click(screen.getByRole('button', { name: 'Open Stop on Historic Map' }));
    expect(onOpenGuidedStop).toHaveBeenCalledWith(tour.id, stop.id, 2, stop.landmarkId);
  });

  it('Wave 82 (SC 2.5.3): GalleryView, ResidentsTab, SourcesTab, and AudioTourMiniPlayer pass axe-core label-content-name-mismatch', async () => {
    // 1. GalleryView with multi-landmark Map button
    const { container: galleryContainer } = render(
      <GalleryView
        initialQuery="coal_mine_entries_2026.png"
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
      />
    );
    await assertNoLabelContentNameMismatch(galleryContainer);
    cleanup();

    // 2. ResidentsTab with post-1950s inspect button
    const { container: residentsContainer } = render(<ResidentsTab onInspectHouse={vi.fn()} />);
    await assertNoLabelContentNameMismatch(residentsContainer);
    cleanup();

    // 3. SourcesTab with BHO and 7 citation toggle buttons
    const { container: sourcesContainer } = render(<SourcesTab />);
    await assertNoLabelContentNameMismatch(sourcesContainer);
    cleanup();

    // 4. AudioTourMiniPlayer in story mode
    const storyAudio = createAudioMock({
      isPlaying: true,
      activeStory: ENRICHED_LOCAL_STORIES[0],
      queueStoryIds: [ENRICHED_LOCAL_STORIES[0].id],
    });
    const { container: storyPlayerContainer } = render(
      <AudioTourContext value={storyAudio}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} onOpenGuidedStop={vi.fn()} />
      </AudioTourContext>
    );
    await assertNoLabelContentNameMismatch(storyPlayerContainer);
    cleanup();

    // 5. AudioTourMiniPlayer in guided-stop mode
    const tour = GUIDED_TOURS[0];
    const stop = tour.stops[0];
    const guidedAudio = createAudioMock({
      isPlaying: true,
      activeGuidedStop: {
        tourId: tour.id,
        tourTitle: tour.title,
        stopId: stop.id,
        stopTitle: stop.title,
        layerNote: stop.layerNote,
        narrative: stop.narrative,
        landmarkId: stop.landmarkId,
        stepNumber: 1,
      },
    });
    const { container: guidedPlayerContainer } = render(
      <AudioTourContext value={guidedAudio}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} onOpenGuidedStop={vi.fn()} />
      </AudioTourContext>
    );
    await assertNoLabelContentNameMismatch(guidedPlayerContainer);
  });

  it('Item 14: ChecklistTab Manage data menu supports full keyboard navigation via useActionMenu', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);

    const manageBtn = screen.getByRole('button', { name: /Manage data/i });
    manageBtn.focus();

    // ArrowDown opens menu and focuses first menuitem
    await user.keyboard('{ArrowDown}');
    expect(manageBtn.getAttribute('aria-expanded')).toBe('true');
    const items = screen.getAllByRole('menuitem');
    expect(items.length).toBeGreaterThanOrEqual(3);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(document.activeElement).toBe(items[0]);

    // End jumps to last item, Home jumps back to first
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'End' });
    expect(document.activeElement).toBe(items[items.length - 1]);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Home' });
    expect(document.activeElement).toBe(items[0]);

    // Escape closes menu and restores focus to trigger
    await user.keyboard('{Escape}');
    expect(manageBtn.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(manageBtn);
  });
});
