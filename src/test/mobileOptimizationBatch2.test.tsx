import fs from 'node:fs';
import path from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExploreBelowFold from '../components/ExploreBelowFold';
import ExploreTab from '../components/ExploreTab';
import { AudioTourContext, type AudioTourContextValue } from '../contexts/audioTourTypes';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function stubMatchMedia(predicate: (query: string) => boolean) {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: predicate(query),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  return () => {
    window.matchMedia = original;
  };
}

function createMockAudioContext(
  overrides: Partial<AudioTourContextValue> = {}
): AudioTourContextValue {
  return {
    speechAvailable: true,
    isPlaying: false,
    isPaused: false,
    speechRate: 1,
    speechError: null,
    activeStory: null,
    activeGuidedStop: null,
    queueStoryIds: [],
    autoAdvance: false,
    narratorVoice: 'female',
    playbackBackend: 'neural',
    hasPrev: false,
    hasNext: false,
    currentSegmentIndex: 0,
    totalSegments: 0,
    playStory: vi.fn(),
    playStoryById: vi.fn().mockResolvedValue(true),
    playGuidedStop: vi.fn().mockResolvedValue(true),
    togglePlayPause: vi.fn(),
    toggleMiniPlayPause: vi.fn(),
    cycleSpeechRate: vi.fn(),
    toggleAutoAdvance: vi.fn(),
    setAutoAdvance: vi.fn(),
    setNarratorVoice: vi.fn(),
    seekToSegment: vi.fn(),
    primeAudioForHandsFree: vi.fn(),
    skipPrevious: vi.fn(),
    skipNext: vi.fn(),
    retryLastSpeech: vi.fn().mockResolvedValue(true),
    stopSpeech: vi.fn(),
    registerStoryAdvanceListener: vi.fn(),
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Mobile Optimization Batch 2', () => {
  it('enforces lazy-loading and dynamic import boundaries in App, ArchiveSearch, ExploreBelowFold, and HistoricMapTab modules', () => {
    const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
    expect(appSrc).toContain("import('./utils/appDeferredNavigation')");
    expect(appSrc).toContain("import('./utils/deepLinkResolvers')");
    expect(appSrc).toContain("import('./components/AppPrintView')");

    const archiveSearchSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'ArchiveSearch.tsx'),
      'utf8'
    );
    expect(archiveSearchSrc).not.toMatch(/^import\s+.*ArchiveSearchPopover/m);
    expect(archiveSearchSrc).toContain("import('./ArchiveSearchRuntime')");

    const exploreBelowFoldSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'ExploreBelowFold.tsx'),
      'utf8'
    );
    expect(exploreBelowFoldSrc).not.toMatch(/^import\s+.*audioManifest\.json/m);
    expect(exploreBelowFoldSrc).toContain('requestIdleCallback');

    const rightRailSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'map', 'HistoricMapRightRail.tsx'),
      'utf8'
    );
    expect(rightRailSrc).not.toMatch(/^import\s+.*CitationList/m);
    expect(rightRailSrc).not.toMatch(/^import\s+.*landmarkTimelineIndex/m);
    expect(rightRailSrc).not.toMatch(/^import\s+.*comparisonPairsIndex/m);
    expect(rightRailSrc).toContain("import('../CitationList')");
    expect(rightRailSrc).toContain("import('../../data/landmarkTimelineIndex')");
    expect(rightRailSrc).toContain("import('../../data/comparisonPairsIndex')");

    const mapTabSrc = fs.readFileSync(
      path.join(ROOT, 'src', 'components', 'HistoricMapTab.tsx'),
      'utf8'
    );
    expect(mapTabSrc).not.toMatch(/^import\s+.*MobileMapTourCard/m);
    expect(mapTabSrc).toContain("import('./map/MobileMapTourCard')");
  });

  it('tunes portrait mobile Story card sizes, caps mobile card srcset to thumbnail derivatives, and prioritizes the first Story card for LCP', () => {
    const restoreMatchMedia = stubMatchMedia(() => false);
    const audioCtx = createMockAudioContext();

    try {
      render(
        <AudioTourContext value={audioCtx}>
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
              savedTrailCount: 0,
              savingTrailId: null,
              offlineError: null,
              saveTrail: vi.fn(),
              isTrailSaved: () => false,
            }}
            onSelectTab={vi.fn()}
            isPreparingPrint={false}
            onOpenStory={vi.fn()}
          />
        </AudioTourContext>
      );

      const firstCard = screen.getByTestId('explore-first-story-card');
      const firstImg = firstCard.querySelector('img');
      expect(firstImg).toBeTruthy();
      expect(firstImg?.getAttribute('loading')).toBe('eager');
      expect(firstImg?.getAttribute('decoding')).toBe('sync');
      expect(firstImg?.getAttribute('fetchpriority')).toBe('high');

      const firstSources = Array.from(firstCard.querySelectorAll('picture source'));
      expect(firstSources.length).toBeGreaterThan(0);
      for (const source of firstSources) {
        expect(source.getAttribute('sizes')).toContain('calc(100vw - 24px)');
        const srcSet = source.getAttribute('srcset') ?? '';
        // Portrait mobile uses thumbnail mode so oversized 1200w/1600w derivatives are excluded
        expect(srcSet).not.toContain('1200w');
        expect(srcSet).not.toContain('1600w');
      }

      // Subsequent story cards stay lazy-loaded without fetchPriority="high"
      const articles = screen.getAllByRole('article');
      const secondStoryImg = articles
        .find((el) => el !== firstCard && el.querySelector('[data-testid^="story-card-play-"]'))
        ?.querySelector('img');
      expect(secondStoryImg).toBeTruthy();
      expect(secondStoryImg?.getAttribute('loading')).toBe('lazy');
      expect(secondStoryImg?.getAttribute('decoding')).toBe('async');
      expect(secondStoryImg?.getAttribute('fetchpriority')).toBeNull();

      // Audio Listen button preserves >= 44px touch target and duration badge immediately
      const playBtn = within(firstCard).getByTestId(/^story-card-play-/);
      expect(playBtn.className).toContain('min-h-[44px]');
      const durationEl = within(firstCard).getByTestId(/^story-card-duration-/);
      expect(durationEl.textContent?.trim()).toMatch(/^\d+:\d{2}$/);
    } finally {
      restoreMatchMedia();
    }
  });

  it('preserves Look Around You lazy panel interaction on ExploreTab without leaking private 962 stories', async () => {
    const user = userEvent.setup();
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const lookAroundBtn = screen.getByRole('button', { name: 'Look Around You' });
    expect(lookAroundBtn.className).toContain('min-h-[44px]');
    await user.click(lookAroundBtn);

    const panel = await screen.findByTestId('look-around-you-panel');
    expect(panel).toBeTruthy();
    expect(panel.textContent ?? '').not.toContain('962-leek-road-trent-terrace');
    expect(
      panel.querySelector('[data-testid="look-around-card-962-leek-road-trent-terrace"]')
    ).toBeNull();
  });

  it('applies portrait mobile responsive sizes and thumbnail derivative mode in StoryReaderModal', async () => {
    const restoreMatchMedia = stubMatchMedia(() => false);
    const { default: StoryReaderModal } = await import('../components/StoryReaderModal');
    const story =
      ENRICHED_LOCAL_STORIES.find((s) => s.id !== '962-leek-road-trent-terrace') ??
      ENRICHED_LOCAL_STORIES[0];

    try {
      render(
        <StoryReaderModal
          story={story}
          stories={[story]}
          onClose={vi.fn()}
          onNavigate={vi.fn()}
          onSelectImage={vi.fn()}
          onShowOnMap={vi.fn()}
        />
      );

      await waitFor(() => {
        const dialog = screen.getByRole('dialog');
        const heroImg = dialog.querySelector('figure img');
        expect(heroImg).toBeTruthy();
        expect(heroImg?.getAttribute('loading')).toBe('eager');
        expect(heroImg?.getAttribute('fetchpriority')).toBe('high');

        const heroSource = dialog.querySelector('figure picture source');
        expect(heroSource?.getAttribute('sizes')).toBe(
          '(min-width: 768px) 672px, calc(100vw - 32px)'
        );
        expect(heroSource?.getAttribute('srcset') ?? '').not.toContain('1200w');
        expect(heroSource?.getAttribute('srcset') ?? '').not.toContain('1600w');
      });
    } finally {
      restoreMatchMedia();
    }
  });
});
