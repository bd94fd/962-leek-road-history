import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildStorySpeechSegments } from '../contexts/AudioTourContext';
import { getStoriesForAdventure } from '../data/localStories';
import { readSpottedStoryIds, useWalkPassport } from '../utils/walkPassport';
import StoryReaderModal from './StoryReaderModal';

class MockSpeechSynthesisUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: ((ev: Event) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe('StoryReaderModal — Listen Together, Spot-It Stamp & Trail Navigation', () => {
  const trailStories = getStoriesForAdventure('trains-canal');
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

  let spokenUtterances: MockSpeechSynthesisUtterance[] = [];
  let speakMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let pauseMock: ReturnType<typeof vi.fn>;
  let resumeMock: ReturnType<typeof vi.fn>;
  let getVoicesMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    const { result, unmount } = renderHook(() => useWalkPassport());
    act(() => {
      result.current.resetPassport();
    });
    unmount();
    spokenUtterances = [];

    speakMock = vi.fn((utterance: MockSpeechSynthesisUtterance) => {
      spokenUtterances.push(utterance);
    });
    cancelMock = vi.fn();
    pauseMock = vi.fn();
    resumeMock = vi.fn();
    getVoicesMock = vi.fn(() => [
      { lang: 'en-US', name: 'US Voice' } as SpeechSynthesisVoice,
      { lang: 'en-GB', name: 'British Voice' } as SpeechSynthesisVoice,
    ]);

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        pause: pauseMock,
        resume: resumeMock,
        getVoices: getVoicesMock,
      },
    });

    globalThis.SpeechSynthesisUtterance =
      MockSpeechSynthesisUtterance as unknown as typeof SpeechSynthesisUtterance;
  });

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeechSynthesis,
    });
    globalThis.SpeechSynthesisUtterance = originalUtterance;
  });

  it('plays, pauses, toggles speed, prefers en-GB voice, advances segments, and cancels speech on close and navigation', async () => {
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

    // Top trail progress header (stacked on mobile, inline on sm+)
    expect(screen.getByText('Stop 1 of 10')).toBeTruthy();
    expect(screen.getByText('Trains & Canal Walk')).toBeTruthy();

    // Play read-aloud (spoken-first documentary script)
    const expectedSegments = buildStorySpeechSegments(trailStories[0]);
    const playBtn = screen.getByRole('button', { name: 'Play read-aloud' });
    await user.click(playBtn);

    await waitFor(() => {
      expect(speakMock).toHaveBeenCalledTimes(1);
    });
    expect(spokenUtterances[0].text).toBe(expectedSegments[0]);
    expect(spokenUtterances[0].voice?.lang).toBe('en-GB');
    expect(spokenUtterances[0].rate).toBe(1);

    // Advance first segment via onend -> spoken-first documentary paragraph 1
    act(() => {
      spokenUtterances[0].onend?.(new Event('end'));
    });
    expect(speakMock).toHaveBeenCalledTimes(2);
    expect(spokenUtterances[1].text).toBe(expectedSegments[1]);
    expect(spokenUtterances[1].text).not.toMatch(/^(Quick fact:|Look for this today:)/i);

    // Pause and resume (uses resilient cancel + restart at current segment index)
    cancelMock.mockClear();
    const pauseBtn = screen.getByRole('button', { name: 'Pause read-aloud' });
    await user.click(pauseBtn);
    expect(cancelMock).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Play read-aloud' }));
    expect(speakMock).toHaveBeenCalledTimes(3);
    expect(spokenUtterances[2].text).toBe(expectedSegments[1]);

    // Advance through spoken-first documentary paragraphs 2 and 3
    act(() => {
      spokenUtterances[2].onend?.(new Event('end'));
    });
    expect(spokenUtterances[3].text).toBe(expectedSegments[2]);
    act(() => {
      spokenUtterances[3].onend?.(new Event('end'));
    });
    expect(spokenUtterances[4].text).toBe(expectedSegments[3]);

    // Toggle speed to Slow 0.85x (restarts current segment at 0.85x)
    const speedBtn = screen.getByRole('button', { name: /Read-aloud speed/i });
    await user.click(speedBtn);
    expect(speedBtn.textContent).toContain('Slow 0.85x');
    expect(spokenUtterances[spokenUtterances.length - 1].rate).toBe(0.85);

    // Navigating to Next Stop cancels speech and calls onNavigate
    cancelMock.mockClear();
    const nextBtn = screen.getByRole('button', {
      name: new RegExp(`Next Stop: ${trailStories[1].title}`, 'i'),
    });
    await user.click(nextBtn);
    expect(cancelMock).toHaveBeenCalled();
    expect(onNavigate).toHaveBeenCalledWith(trailStories[1]);

    // Closing modal cancels speech
    cancelMock.mockClear();
    await user.click(screen.getByRole('button', { name: 'Close story' }));
    expect(cancelMock).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);

    // Unmount also cleans up speech
    cancelMock.mockClear();
    unmount();
    expect(cancelMock).toHaveBeenCalled();
  });

  it('gracefully handles unavailable speechSynthesis, toggles Spot-It ink stamp synced with walkPassport, and navigates Previous/Next', async () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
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

    // Interactive Spot-It ink-stamp button synced with walkPassport
    const stampBtn = screen.getByRole('button', { name: /Tap to Stamp: Spotted!/i });
    expect(stampBtn.getAttribute('aria-pressed')).toBe('false');
    expect(readSpottedStoryIds()).not.toContain(trailStories[1].id);

    await user.click(stampBtn);
    expect(stampBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stampBtn.textContent).toContain('Spotted! ✓');
    expect(readSpottedStoryIds()).toContain(trailStories[1].id);

    // Previous Stop navigation
    await user.click(screen.getByRole('button', { name: /Previous Stop/i }));
    expect(onNavigate).toHaveBeenCalledWith(trailStories[0]);
  });

  it('uses aria-disabled on boundary steppers, omits aria-pressed on Play/Pause, exposes polite status, and avoids block elements inside buttons', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: vi.fn(() => []),
      },
    });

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

    // First story has aria-disabled="true" on Previous Stop (focusable, not native disabled)
    const prevBtn = screen.getByRole('button', { name: /Previous Stop/i });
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

    // Show on Map forwards story.adventureId and story.id
    await user.click(screen.getByRole('button', { name: /Show on Map/i }));
    expect(onShowOnMap).toHaveBeenCalledWith(
      storyWithPair.landmarkId,
      storyWithPair.adventureId,
      storyWithPair.id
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
    expect(buttons.length).toBeGreaterThanOrEqual(4);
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
    expect(headerRow?.className).toContain('flex-col');
    expect(headerRow?.className).toContain('sm:flex-row');
    expect(headerRow?.className).toContain('sm:items-center');
    expect(headerRow?.className).toContain('sm:justify-between');
    expect(headerRow?.className).toContain('py-2');
    expect(headerRow?.className).toContain('sm:py-2.5');

    const eyebrowParagraph = header?.querySelector('p');
    expect(eyebrowParagraph?.className).toContain('truncate');
    expect(eyebrowParagraph?.textContent).toContain('Stop 1 of 10');
    expect(eyebrowParagraph?.textContent).toContain(' · ');
    expect(eyebrowParagraph?.textContent).toContain('Trains & Canal Walk');

    const saveBtn = screen.getByRole('button', { name: /Save story to research pack/i });
    const citeBtn = screen.getByRole('button', { name: /Cite story/i });
    const shareBtn = screen.getByRole('button', { name: /Share story/i });
    const mapBtn = screen.getByRole('button', { name: 'Show on Map' });
    const closeBtn = screen.getByRole('button', { name: 'Close story' });

    expect(saveBtn.className).toContain('min-w-[44px]');
    expect(saveBtn.className).toContain('min-h-[44px]');
    expect(citeBtn.className).toContain('min-w-[44px]');
    expect(citeBtn.className).toContain('min-h-[44px]');
    expect(shareBtn.className).toContain('min-w-[44px]');
    expect(shareBtn.className).toContain('min-h-[44px]');
    expect(mapBtn.className).toContain('min-h-[44px]');
    expect(closeBtn.className).toContain('w-11');
    expect(closeBtn.className).toContain('h-11');
    expect(closeBtn.className).toContain('sm:w-12');
    expect(closeBtn.className).toContain('sm:h-12');
    expect(closeBtn.className).toContain('ml-auto');
    expect(closeBtn.className).toContain('sm:ml-0');
    expect(closeBtn.parentElement?.className).toContain('w-full');
    expect(closeBtn.parentElement?.className).toContain('sm:w-auto');
  });
});
