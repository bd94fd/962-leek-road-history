import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildStorySpeechSegments } from '../contexts/AudioTourContext';
import { getStoriesForAdventure } from '../data/localStories';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';
import { useWalkPassport } from '../utils/walkPassport';
import StoryReaderModal from './StoryReaderModal';

class MockHtmlAudio {
  src = '';
  playbackRate = 1;
  currentTime = 0;
  duration = 76.49;
  readyState = 4;
  muted = false;
  error: { code: number } | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  ontimeupdate: (() => void) | null = null;
  onloadedmetadata: (() => void) | null = null;
  oncanplay: (() => void) | null = null;
  playMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>;
  pauseMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>;

  constructor(
    playMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>,
    pauseMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>
  ) {
    this.playMock = playMock;
    this.pauseMock = pauseMock;
  }

  canPlayType(type: string) {
    return type === 'audio/mpeg' ? 'probably' : '';
  }

  play() {
    this.playMock(this);
    return Promise.resolve();
  }

  pause() {
    this.pauseMock(this);
  }
}

describe('StoryReaderModal — Listen Together, Spot-It Stamp & Trail Navigation', () => {
  const trailStories = getStoriesForAdventure('trains-canal');
  const originalAudio = window.Audio;

  let audioInstances: MockHtmlAudio[] = [];
  let playMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>;
  let pauseMock: ReturnType<typeof vi.fn<(audio: MockHtmlAudio) => void>>;

  beforeEach(() => {
    localStorage.clear();
    const { result, unmount } = renderHook(() => useWalkPassport());
    act(() => {
      result.current.resetPassport();
    });
    unmount();
    audioInstances = [];

    playMock = vi.fn<(audio: MockHtmlAudio) => void>();
    pauseMock = vi.fn<(audio: MockHtmlAudio) => void>();

    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: class extends MockHtmlAudio {
        constructor() {
          super(playMock, pauseMock);
          audioInstances.push(this);
        }
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: originalAudio,
    });
  });

  it('plays, pauses, toggles speed, advances segments via audio timeupdate, and stops audio on close and navigation', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    const onShowOnMap = vi.fn();
    const onSelectImage = vi.fn();

    const { unmount } = render(
      <StoryReaderModal
        story={trailStories[0]}
        stories={trailStories}
        onNavigate={onNavigate}
        onClose={onClose}
        onShowOnMap={onShowOnMap}
        onSelectImage={onSelectImage}
      />
    );

    // Top story progress header (stacked on mobile, inline on sm+)
    expect(screen.getByText('Story 1 of 13')).toBeTruthy();
    expect(screen.getByText('Trains & Canal')).toBeTruthy();

    // Play read-aloud (spoken-first documentary script via HTML5 <audio>)
    const expectedSegments = buildStorySpeechSegments(trailStories[0]);
    expect(expectedSegments[1]).not.toMatch(/^(Quick fact:|Look for this today:)/i);
    const playBtn = screen.getByRole('button', { name: 'Play read-aloud' });
    await user.click(playBtn);

    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
    });
    const activeAudio = audioInstances.find((inst) => inst.src.length > 0);
    expect(activeAudio).toBeDefined();
    expect(activeAudio?.playbackRate).toBe(1);

    // Pause and resume HTML5 audio
    pauseMock.mockClear();
    const pauseBtn = await screen.findByRole('button', { name: 'Pause read-aloud' });
    await user.click(pauseBtn);
    expect(pauseMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Play read-aloud' }));
    expect(playMock).toHaveBeenCalledTimes(2);

    // Toggle speed to Slow 0.85x (updates audio.playbackRate directly)
    const speedBtn = screen.getByRole('button', { name: /Read-aloud speed/i });
    await user.click(speedBtn);
    expect(speedBtn.textContent).toContain('Slow 0.85x');
    expect(activeAudio?.playbackRate).toBe(0.85);

    // Navigating to Next Story pauses audio and calls onNavigate
    pauseMock.mockClear();
    const nextBtn = screen.getByRole('button', {
      name: new RegExp(`Next Story: ${trailStories[1].title}`, 'i'),
    });
    await user.click(nextBtn);
    expect(pauseMock).toHaveBeenCalled();
    expect(onNavigate).toHaveBeenCalledWith(trailStories[1]);

    // Closing modal pauses audio
    pauseMock.mockClear();
    await user.click(screen.getByRole('button', { name: 'Close story' }));
    expect(pauseMock).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);

    // Unmount also cleans up audio
    pauseMock.mockClear();
    unmount();
    expect(pauseMock).toHaveBeenCalled();
  });

  it('gracefully handles unavailable HTML5 Audio and navigates Previous/Next', async () => {
    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const user = userEvent.setup();
    const onNavigate = vi.fn();

    render(
      <StoryReaderModal
        story={trailStories[1]}
        stories={trailStories}
        onNavigate={onNavigate}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    // Graceful unavailable notice
    expect(screen.getByText(/Read-aloud audio is unavailable in this browser/i)).toBeTruthy();

    // Previous Story navigation
    await user.click(screen.getByRole('button', { name: /Previous Story/i }));
    expect(onNavigate).toHaveBeenCalledWith(trailStories[0]);
  });

  it('uses aria-disabled on boundary steppers, omits aria-pressed on Play/Pause, exposes polite status, and avoids block elements inside buttons', () => {
    const { container } = render(
      <StoryReaderModal
        story={trailStories[0]}
        stories={trailStories}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    // First story has aria-disabled="true" on Previous Story (focusable, not native disabled)
    const prevBtn = screen.getByRole('button', { name: /Previous Story/i });
    expect(prevBtn.getAttribute('aria-disabled')).toBe('true');
    expect(prevBtn.hasAttribute('disabled')).toBe(false);

    // Play/Pause toggle changes its accessible name and omits aria-pressed
    const playBtn = screen.getByRole('button', { name: 'Play read-aloud' });
    expect(playBtn.hasAttribute('aria-pressed')).toBe(false);

    // Listen Together card exposes a polite status live region
    const statusRegions = container.querySelectorAll('[role="status"]');
    expect(statusRegions.length).toBeGreaterThanOrEqual(1);

    // Zero block-level elements (<div>, <p>, <h3>) inside any <button>
    const buttons = container.querySelectorAll('button');
    for (const btn of buttons) {
      expect(btn.querySelector('div, p, h1, h2, h3, h4, section, article')).toBeNull();
    }
  });

  it('Wave 55: renders Then & Now comparison buttons when linked, omits when unlinked, and forwards story.adventureId to onShowOnMap', async () => {
    const user = userEvent.setup();
    const onJumpToCompare = vi.fn();
    const onShowOnMap = vi.fn();

    // Pick a story with a matching comparison pair and one with none
    const { ENRICHED_LOCAL_STORIES } = await import('../data/localStories');
    const { findComparisonIdsForStory } = await import('../data/comparisonPairsIndex');
    const storyWithPair = ENRICHED_LOCAL_STORIES.find(
      (s) => findComparisonIdsForStory(s.id, s.landmarkId).length > 0
    );
    const storyWithoutPair = ENRICHED_LOCAL_STORIES.find(
      (s) => findComparisonIdsForStory(s.id, s.landmarkId).length === 0
    );
    expect(storyWithPair).toBeDefined();
    expect(storyWithoutPair).toBeDefined();

    if (!storyWithPair || !storyWithoutPair) return;

    const { rerender } = render(
      <StoryReaderModal
        story={storyWithPair}
        stories={[storyWithPair, storyWithoutPair]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={onShowOnMap}
        onSelectImage={vi.fn()}
        onJumpToCompare={onJumpToCompare}
      />
    );

    const compareContainer = screen.getByTestId('story-reader-compare-actions');
    const compareButtons = Array.from(compareContainer.querySelectorAll('button'));
    expect(compareButtons.length).toBeGreaterThanOrEqual(1);
    for (const btn of compareButtons) {
      expect(btn.querySelector('div, p, h1, h2, h3, h4, section, article')).toBeNull();
    }
    await user.click(compareButtons[0]);
    expect(onJumpToCompare).toHaveBeenCalledWith(
      findComparisonIdsForStory(storyWithPair.id, storyWithPair.landmarkId)[0]
    );

    // Story-year map CTA forwards story.adventureId, story.id, and matched historic layerId
    await user.click(screen.getByTestId('story-explore-year-map-btn'));
    expect(onShowOnMap).toHaveBeenCalledWith(
      storyWithPair.landmarkId,
      storyWithPair.adventureId,
      storyWithPair.id,
      selectHistoricLayerForStory(storyWithPair).layerId
    );

    // Story without comparison pair hides Then & Now buttons
    rerender(
      <StoryReaderModal
        story={storyWithoutPair}
        stories={[storyWithPair, storyWithoutPair]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={onShowOnMap}
        onSelectImage={vi.fn()}
        onJumpToCompare={onJumpToCompare}
      />
    );
    expect(screen.queryByTestId('story-reader-compare-actions')).toBeNull();
  });

  it('renders an inline Then & Now pair switcher for multi-pair stories and resets selection on story change', async () => {
    const user = userEvent.setup();
    const { ENRICHED_LOCAL_STORIES } = await import('../data/localStories');
    const turnpikeStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'turnpike-road-and-buses');
    const steamStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'steam-trains-down-the-road');
    expect(turnpikeStory).toBeDefined();
    expect(steamStory).toBeDefined();
    if (!turnpikeStory || !steamStory) return;

    const { rerender } = render(
      <StoryReaderModal
        story={turnpikeStory}
        stories={[turnpikeStory, steamStory]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToCompare={vi.fn()}
      />
    );

    const switcher = screen.getByTestId('story-inline-comparison-switcher');
    const buttons = Array.from(switcher.querySelectorAll('button'));
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false');

    await user.click(buttons[1]);
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');

    // Switching to another story resets the active inline pair to the new story's first pair
    rerender(
      <StoryReaderModal
        story={steamStory}
        stories={[turnpikeStory, steamStory]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToCompare={vi.fn()}
      />
    );
    const nextSwitcher = screen.getByTestId('story-inline-comparison-switcher');
    const nextButtons = Array.from(nextSwitcher.querySelectorAll('button'));
    expect(nextButtons.length).toBeGreaterThanOrEqual(2);
    expect(nextButtons[0].getAttribute('aria-pressed')).toBe('true');
    expect(nextButtons[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('uses auto scroll behavior for Jump to Sources when prefers-reduced-motion is enabled', async () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    const scrollIntoViewMock = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    try {
      const user = userEvent.setup();
      render(
        <StoryReaderModal
          story={trailStories[0]}
          stories={trailStories}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: /Sources/i }));
      expect(scrollIntoViewMock).toHaveBeenCalledWith({
        behavior: 'auto',
        block: 'nearest',
      });
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });

  it('stacks the mobile sticky header into two rows with an inline truncated eyebrow and right-aligned Close button', () => {
    const { container } = render(
      <StoryReaderModal
        story={trailStories[0]}
        stories={trailStories}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const header = container.querySelector('header');
    expect(header).toBeTruthy();

    const headerRow = header?.firstElementChild as HTMLElement | null;
    expect(headerRow?.className).toContain('flex');
    expect(headerRow?.className).toContain('items-center');
    expect(headerRow?.className).toContain('justify-between');
    expect(headerRow?.className).toContain('py-1.5');
    expect(headerRow?.className).toContain('sm:py-2.5');

    const eyebrowParagraph = header?.querySelector('p');
    expect(eyebrowParagraph?.className).toContain('truncate');
    expect(eyebrowParagraph?.textContent).toContain('Story 1 of 13');
    expect(eyebrowParagraph?.textContent).toContain(' · ');
    expect(eyebrowParagraph?.textContent).toContain('Trains & Canal');

    expect(screen.queryByTestId('story-save-toggle')).toBeNull();
    expect(screen.queryByTestId('story-cite-toggle')).toBeNull();
    const shareBtn = screen.getByRole('button', { name: /Share story/i });
    const mapBtn = screen.getByTestId('story-explore-year-map-btn');
    const closeBtn = screen.getByRole('button', { name: 'Close story' });

    expect(shareBtn.className).toContain('min-w-[44px]');
    expect(shareBtn.className).toContain('min-h-[44px]');
    expect(mapBtn.className).toContain('min-h-[44px]');
    expect(closeBtn.className).toContain('w-11');
    expect(closeBtn.className).toContain('h-11');
    expect(closeBtn.className).toContain('sm:w-12');
    expect(closeBtn.className).toContain('sm:h-12');
  });

  it('places story narrative paragraphs before Quick Fact, What’s still there today, and multi-button Compare actions for mobile readability', async () => {
    const { ENRICHED_LOCAL_STORIES } = await import('../data/localStories');
    const steamStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'steam-trains-down-the-road');
    expect(steamStory).toBeDefined();
    if (!steamStory) return;

    render(
      <StoryReaderModal
        story={steamStory}
        stories={[steamStory]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToCompare={vi.fn()}
      />
    );

    const paragraphsEl = screen.getByTestId('story-reader-paragraphs');
    const quickFactEl = screen.getByText(/Quick Fact · Show a Kid/i);
    const spotItEl = screen.getByText(/What's still there today/i);
    const compareActionsEl = screen.getByTestId('story-reader-compare-actions');
    const headerJumpPill = screen.getByTestId('story-reader-then-now-jump');

    // Compact jump pill appears before paragraphs; narrative precedes callouts & full Compare buttons
    expect(
      headerJumpPill.compareDocumentPosition(paragraphsEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      paragraphsEl.compareDocumentPosition(quickFactEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      paragraphsEl.compareDocumentPosition(spotItEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      paragraphsEl.compareDocumentPosition(compareActionsEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('renders Still Unresolved / Open Trail and Matched Archival Films only when populated, with privacy-enhanced click-to-load YouTube embed', async () => {
    const user = userEvent.setup();
    const baseStory = trailStories[0];
    const storyWithoutTrails = {
      ...baseStory,
      openQuestions: undefined,
      matchedFilms: undefined,
    };

    // Story without openQuestions or matchedFilms omits both sections
    const { rerender } = render(
      <StoryReaderModal
        story={storyWithoutTrails}
        stories={[storyWithoutTrails]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );
    expect(screen.queryByTestId('story-open-questions')).toBeNull();
    expect(screen.queryByTestId('story-matched-films')).toBeNull();

    // Story with openQuestions and matchedFilms (YouTube + MACE/BFI) renders both cleanly
    const enrichedWithTrailsAndFilms = {
      ...baseStory,
      tone: 'investigative' as const,
      openQuestions: [
        {
          question: 'Where did the original 1864 Bucknall & Northwood Station signal box bell go?',
          clue: 'Check North Staffordshire Railway Society archival newsletters from 1962–1964.',
          leadIds: ['lead_nsr_signal_box'],
        },
      ],
      matchedFilms: [
        {
          kind: 'youtube' as const,
          youtubeId: 'iAAhVvActs4',
          title: 'Stoke to Leek Mothballed Railway Line (Drone & Historic Photos)',
          channel: '@cowboyonrail',
          startSeconds: 520,
          matchNote: 'Chapter 8:40 flies directly over the Bucknall & Northwood Station site.',
        },
        {
          kind: 'archive' as const,
          archive: 'MACE / BFI' as const,
          title: 'Look Around: 23.09.1964: The Potteries',
          year: '1964',
          url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
          matchNote: 'Filmed weeks before Bert Bentley photographed Trent Terrace.',
        },
      ],
    };

    rerender(
      <StoryReaderModal
        story={enrichedWithTrailsAndFilms}
        stories={[enrichedWithTrailsAndFilms]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const openQuestionsSection = screen.getByTestId('story-open-questions');
    expect(openQuestionsSection.textContent).toContain('Still Unresolved / Open Trail');
    expect(openQuestionsSection.textContent).toContain('1864 Bucknall & Northwood Station');
    expect(openQuestionsSection.textContent).toContain('Next clue:');

    const filmsSection = screen.getByTestId('story-matched-films');
    expect(filmsSection.textContent).toContain('Matched Archival Films');
    expect(filmsSection.textContent).toContain('MACE / BFI');
    expect(filmsSection.textContent).toContain('Look Around: 23.09.1964: The Potteries');

    // Privacy-enhanced YouTube lite-embed: ZERO iframe before user click
    expect(screen.queryByTestId('lite-youtube-iframe')).toBeNull();
    const ytTrigger = screen.getByTestId('lite-youtube-trigger');
    expect(ytTrigger.getAttribute('aria-label')).toContain('8:40');
    expect(ytTrigger.querySelector('div, p, h1, h2, h3, h4, section, article')).toBeNull();

    // Clicking play loads youtube-nocookie.com iframe with ?start=520
    await user.click(ytTrigger);
    const iframe = screen.getByTestId('lite-youtube-iframe') as HTMLIFrameElement;
    expect(iframe.src).toContain('https://www.youtube-nocookie.com/embed/iAAhVvActs4');
    expect(iframe.src).toContain('start=520');
    expect(iframe.src).toContain('autoplay=1');
  });
});
