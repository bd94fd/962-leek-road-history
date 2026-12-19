import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import ExploreTab from '../components/ExploreTab';
import { clampSpyglassLens, getResponsiveSpyglassPresets } from '../components/SpyglassLensOverlay';
import { ARCHIVAL_PALETTE } from '../constants/archivalPalette';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';

afterEach(() => {
  cleanup();
});

function readRepoFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf-8');
}

describe('Wave 72 — Visual Presentation & Craftsmanship Polish', () => {
  it('Track 1: Spyglass bottomSafeInsetPx clamps Large preset and drag coordinates clear of mobile bottom nav', () => {
    const mobileWidth = 390;
    const mobileHeight = 420;
    const bottomNavHeight = 68;

    const [small, medium, large] = getResponsiveSpyglassPresets(
      mobileWidth,
      mobileHeight,
      bottomNavHeight
    );
    expect(large.radius).toBeLessThanOrEqual(Math.floor((mobileHeight - bottomNavHeight - 8) / 2));
    expect(small.radius).toBeLessThan(medium.radius);
    expect(medium.radius).toBeLessThanOrEqual(large.radius);

    const clamped = clampSpyglassLens(
      { x: 195, y: 410, radius: large.radius },
      mobileWidth,
      mobileHeight,
      bottomNavHeight
    );
    expect(clamped.y + clamped.radius).toBeLessThanOrEqual(mobileHeight - bottomNavHeight - 8);
  });

  it('Track 1: HistoricMapTab uses Top/Bottom labels in stacked mobile Side-by-Side and clears wrapped attribution', () => {
    const mapSrc = readRepoFile('src/components/map/HistoricMapCanvas.tsx');
    expect(mapSrc).toContain("{isStackedSideBySide ? 'Top' : 'Left'}:");
    expect(mapSrc).toContain("{isStackedSideBySide ? 'Bottom' : 'Right'}:");
    expect(mapSrc).toContain('top-14 right-3 left-auto sm:top-24 sm:left-3 sm:right-auto');

    const css = readRepoFile('src/index.css');
    expect(css).toContain(
      "[data-comparison-mode='side-by-side'] .leaflet-container .leaflet-bottom.leaflet-left"
    );
    expect(css).toContain('bottom: 58px;');
  });

  it('Track 3: ExploreBelowFold collapses multi-pair story Compare CTAs into a single accessible menu', async () => {
    const user = userEvent.setup();
    const onJumpToCompare = vi.fn();

    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={onJumpToCompare}
        onOpenStory={vi.fn()}
      />
    );

    const compareMenuTriggers = await screen.findAllByRole('button', {
      name: /^Compare \(\d+\) Then & Now views/i,
    });
    expect(compareMenuTriggers.length).toBeGreaterThan(0);

    const firstTrigger = compareMenuTriggers[0];
    expect(firstTrigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false');

    await user.click(firstTrigger);
    expect(firstTrigger.getAttribute('aria-expanded')).toBe('true');

    const menu = screen.getByRole('menu');
    expect(menu.className).toContain('popover-reveal-up');
    const items = within(menu).getAllByRole('menuitem');
    expect(items.length).toBeGreaterThanOrEqual(2);

    await user.click(items[0]);
    expect(onJumpToCompare).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('Track 5: AudioTourMiniPlayer uses a single rotating ChevronUp and popover-reveal-up transcript drawer', async () => {
    const user = userEvent.setup();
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
      setNarratorVoice: vi.fn(),
      setPreferredVoice: vi.fn(),
      seekToSegment: vi.fn(),
      primeAudioForHandsFree: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      retryLastSpeech: vi.fn().mockResolvedValue(true),
      stopSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
    };

    render(
      <AudioTourContext.Provider value={mockContext}>
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourContext.Provider>
    );

    const transcriptBtn = screen.getByRole('button', { name: /Transcript/i });
    const chevron = transcriptBtn.querySelector('svg.lucide-chevron-up');
    expect(chevron?.getAttribute('class') ?? '').toContain('transition-transform');
    expect(chevron?.getAttribute('class') ?? '').not.toContain('rotate-180');

    await user.click(transcriptBtn);
    await waitFor(() => {
      expect(screen.getByTestId('audio-tour-transcript-drawer')).toBeTruthy();
    });

    const openBtn = screen.getByRole('button', { name: /Transcript/i });
    expect(openBtn.querySelector('svg.lucide-chevron-up')?.getAttribute('class') ?? '').toContain(
      'rotate-180'
    );

    const drawer = screen.getByTestId('audio-tour-transcript-drawer');
    expect(drawer.className).toContain('popover-reveal-up');
  });

  it('Track 5 & 6: registers disclosure-reveal in reduced-motion CSS and removes duplicate border tokens', () => {
    const css = readRepoFile('src/index.css');
    expect(css).toContain('.disclosure-reveal');
    expect(css).not.toContain('--color-border-interactive');
    expect(css).not.toContain('--color-surface-divider');

    const reducedMotionMatch = css.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\n\}/
    );
    expect(reducedMotionMatch?.[0]).toContain('.disclosure-reveal');

    expect('borderInteractive' in ARCHIVAL_PALETTE).toBe(false);
    expect('surfaceDivider' in ARCHIVAL_PALETTE).toBe(false);
  });
});
