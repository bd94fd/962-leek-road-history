import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import StoryReaderModal from '../components/StoryReaderModal';
import { AudioTourProvider } from '../contexts/AudioTourContext';
import imageManifest from '../data/imageManifest.json';
import { STORIES_COUNT } from '../data/landingData';
import landingHeroMedia from '../data/landingHeroMedia.json';
import { getStoriesForAdventure } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { parseHashStateWithDiagnostics } from '../utils/hashState';
import { orderStoriesForEditorialFeed } from '../utils/storyFeedOrder';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';

describe('Stories-First Rebuild Preview (Option A + Option C)', () => {
  const originalAudio = window.Audio;
  const playCalls: string[] = [];

  beforeEach(() => {
    playCalls.length = 0;
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: class MockAudio {
        src = '';
        playbackRate = 1;
        currentTime = 0;
        duration = 90;
        canPlayType(type: string) {
          return type === 'audio/mpeg' ? 'probably' : '';
        }
        play() {
          playCalls.push(this.src);
          return Promise.resolve();
        }
        pause() {}
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: originalAudio,
    });
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  describe('selectHistoricLayerForStory (Story-Year Map)', () => {
    it('maps Victorian, Edwardian, interwar, WWII, and post-war stories to their closest reliable NLS map year', () => {
      expect(selectHistoricLayerForStory({ era: '1859–1888' }).layerId).toBe('nls-6inch-1st');
      expect(selectHistoricLayerForStory({ era: '1859–1888' }).yearLabel).toBe('1880s');

      expect(selectHistoricLayerForStory({ era: 'c. 1900' }).layerId).toBe('nls-6inch');
      expect(selectHistoricLayerForStory({ era: 'c. 1900' }).yearLabel).toBe('1900');

      expect(selectHistoricLayerForStory({ era: '1916–1920' }).layerId).toBe('nls-popular-1919');
      expect(selectHistoricLayerForStory({ era: '1916–1920' }).yearLabel).toBe('1920s');

      expect(selectHistoricLayerForStory({ era: '1931–1937' }).layerId).toBe('nls-land-use-1930s');
      expect(selectHistoricLayerForStory({ era: '1931–1937' }).yearLabel).toBe('1930s');

      expect(selectHistoricLayerForStory({ era: '1940–1945' }).layerId).toBe('nls-newpopular-1945');
      expect(selectHistoricLayerForStory({ era: '1940–1945' }).yearLabel).toBe('1945');

      expect(selectHistoricLayerForStory({ era: '1955–1964' }).layerId).toBe('nls-natgrid-10k');
      expect(selectHistoricLayerForStory({ era: '1955–1964' }).yearLabel).toBe('1950s');
    });
  });

  describe('Unlisted #private/962 routing', () => {
    it('parses #private/962 and #private/962/<subtab> cleanly into the house archive view', () => {
      const rootPrivate = parseHashStateWithDiagnostics('#private/962');
      expect(rootPrivate.state.tab).toBe('overview');
      expect(rootPrivate.diagnostics).toEqual([]);

      const terracePrivate = parseHashStateWithDiagnostics('#private/962/terrace');
      expect(terracePrivate.state.tab).toBe('terrace');
      expect(terracePrivate.diagnostics).toEqual([]);

      const galleryPrivate = parseHashStateWithDiagnostics('#private/962/gallery');
      expect(galleryPrivate.state.tab).toBe('gallery');
      expect(galleryPrivate.diagnostics).toEqual([]);
    });

    it('renders only 2 public navigation tabs (Stories and Map) with zero public doors to 962 & Archive', () => {
      render(<App />);

      const primaryNav = screen.getByRole('navigation', { name: /Archive sections/i });
      const tabs = within(primaryNav).getAllByRole('tab');
      expect(tabs).toHaveLength(2);
      expect(tabs.map((t) => t.textContent?.trim())).toEqual(['Stories', 'Map']);

      // Zero public links/buttons to Archive, Checklist, Sources, Sold Prices, Terrace, or Guided Walks
      expect(screen.queryByRole('tab', { name: /962 & Archive/i })).toBeNull();
      expect(screen.queryByTestId('trails-passport-toggle')).toBeNull();
      expect(screen.queryByTestId('private-archive-banner')).toBeNull();
    });

    it('opens the unlisted 962 & Archive view via #private/962 and lets users return to Stories', async () => {
      const user = userEvent.setup();
      window.history.replaceState(null, '', '/#private/962');
      render(<App />);

      const banner = await screen.findByTestId('private-archive-banner');
      expect(banner.textContent).toMatch(/Unlisted Private House Archive/i);
      expect(screen.getByRole('combobox', { name: /Search entire archive/i })).toBeTruthy();

      await user.click(within(banner).getByRole('button', { name: /Return to Stories/i }));
      expect(screen.queryByTestId('private-archive-banner')).toBeNull();
    });

    it('also supports ?view=private-962 query parameter, canonicalizes to #private/962, keeps primary tabs focusable, and clears query on Return to Stories', async () => {
      const user = userEvent.setup();
      window.history.replaceState(null, '', '/?view=private-962');
      render(<App />);

      const banner = await screen.findByTestId('private-archive-banner');
      expect(banner).toBeTruthy();
      expect(window.location.search).toBe('');
      expect(window.location.hash).toBe('#private/962');

      // Desktop primary tabs stay keyboard-focusable (tabIndex=0 fallback) and tabpanel avoids dangling aria-labelledby="tab-house"
      const primaryNav = screen.getByRole('navigation', { name: /Archive sections/i });
      const tabs = within(primaryNav).getAllByRole('tab');
      expect(tabs.some((t) => t.getAttribute('tabindex') === '0')).toBe(true);
      const panel = document.getElementById('panel-house');
      expect(panel?.getAttribute('aria-labelledby')).toBeNull();

      await user.click(within(banner).getByRole('button', { name: /Return to Stories/i }));
      expect(screen.queryByTestId('private-archive-banner')).toBeNull();
      expect(window.location.search).toBe('');
    });
  });

  describe('Audio-First Story Cards (Option C)', () => {
    it('renders inline Play/Pause audio controls and story-year map jump buttons on story cards', async () => {
      render(<App />);

      const playButtons = await screen.findAllByTestId(/^story-card-play-/);
      expect(playButtons.length).toBeGreaterThan(0);
      expect(playButtons[0].getAttribute('aria-pressed')).toBe('false');

      const mapButtons = await screen.findAllByTestId(/^story-card-map-/);
      expect(mapButtons.length).toBeGreaterThan(0);
      expect(mapButtons[0].textContent).toMatch(
        /\b(1836|1848|1880s|1897|1900|1920s|1930s|1945|1950s) Map\b/
      );
    });

    it('gives every single Story card and the Hero banner a unique, verified cover photograph', () => {
      const manifestFiles = new Set(imageManifest.map((entry) => entry.file));
      const seenCoverFiles = new Set<string>();

      expect(manifestFiles.has(landingHeroMedia.file)).toBe(true);
      seenCoverFiles.add(landingHeroMedia.file);

      expect(LOCAL_STORY_SUMMARIES).toHaveLength(STORIES_COUNT);
      for (const story of LOCAL_STORY_SUMMARIES) {
        expect(
          manifestFiles.has(story.heroImageFile),
          `${story.id} cover ${story.heroImageFile} must exist in imageManifest.json`
        ).toBe(true);
        expect(
          seenCoverFiles.has(story.heroImageFile),
          `Duplicate cover photo "${story.heroImageFile}" on story "${story.id}"`
        ).toBe(false);
        seenCoverFiles.add(story.heroImageFile);
      }

      // 1 distinct hero banner photo + every distinct story card cover photo
      expect(seenCoverFiles.size).toBe(LOCAL_STORY_SUMMARIES.length + 1);
    });

    it('leads the Stories feed with dramatic verified stories instead of canal lift-bridge cards', async () => {
      const ordered = orderStoriesForEditorialFeed(LOCAL_STORY_SUMMARIES);
      const topSixIds = ordered.slice(0, 6).map((story) => story.id);
      expect(topSixIds).toEqual([
        'monks-of-hulton-abbey',
        'when-bombs-fell-1942',
        'secret-wwi-gas-depot',
        'northwood-park-schools-and-loop-line',
        'deep-pit-sneyd-and-mossfield-disasters',
        'coal-miners-under-bucknall',
      ]);

      // Routine canal lift bridge story is pushed well down the feed
      const liftBridgeRank = ordered.findIndex((story) => story.id === 'narrowboats-caldon-canal');
      expect(liftBridgeRank).toBeGreaterThanOrEqual(25);

      // Rendered feed leads with Hulton Abbey monks, 1942 WWII bomb, and WWI gas depot
      render(<App />);
      const playButtons = await screen.findAllByTestId(/^story-card-play-/);
      expect(playButtons.slice(0, 3).map((el) => el.getAttribute('data-testid'))).toEqual([
        'story-card-play-monks-of-hulton-abbey',
        'story-card-play-when-bombs-fell-1942',
        'story-card-play-secret-wwi-gas-depot',
      ]);
    });

    it('toggles audio playback from story-card-play-* and opens StoryReaderModal via <App /> in mobile narrative-first order', async () => {
      const user = userEvent.setup();
      render(<App />);

      const playBtn = await screen.findByTestId('story-card-play-monks-of-hulton-abbey');
      expect(playBtn.getAttribute('aria-pressed')).toBe('false');
      await user.click(playBtn);
      await waitFor(() => {
        expect(playBtn.getAttribute('aria-pressed')).toBe('true');
        expect(playCalls.some((src) => src.includes('story-monks-of-hulton-abbey.mp3'))).toBe(true);
      });

      // Zero public links to #private/962 on Stories tab
      expect(document.querySelectorAll('a[href*="private/962"]')).toHaveLength(0);

      // Open StoryReaderModal by clicking the story card
      const monksStory = LOCAL_STORY_SUMMARIES.find((s) => s.id === 'monks-of-hulton-abbey');
      if (!monksStory) throw new Error('Expected monks-of-hulton-abbey summary');
      const storyCardTrigger = screen.getAllByText(monksStory.title)[0];
      await user.click(storyCardTrigger);

      const dialog = await screen.findByRole('dialog');
      const deckEl = within(dialog).getByTestId('story-waveform-audio-deck');
      const titleEl = within(dialog).getByRole('heading', { name: monksStory.title });
      const heroFigure = await waitFor(() => {
        const fig = dialog.querySelector('figure');
        expect(fig).toBeTruthy();
        return fig as HTMLElement;
      });
      expect(
        titleEl.compareDocumentPosition(heroFigure) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        deckEl.compareDocumentPosition(heroFigure) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it('switches to Map tab with story-matched historic era layer on story-card-map-* click and exposes zero private/962 links on Map tab', async () => {
      const user = userEvent.setup();
      render(<App />);

      const mapBtn = await screen.findByTestId('story-card-map-when-bombs-fell-1942');
      expect(mapBtn.textContent).toContain('1945 Map');
      await user.click(mapBtn);

      const mapTab = await screen.findByRole('tab', { name: /^Map$/i });
      await waitFor(() => {
        expect(mapTab.getAttribute('aria-selected')).toBe('true');
      });
      // Story era (1942) maps to nls-newpopular-1945
      await waitFor(() => {
        expect(window.location.hash).toContain('historic=nls-newpopular-1945');
      });
      expect(document.querySelectorAll('a[href*="private/962"]')).toHaveLength(0);
    });
  });

  describe('StoryReaderModal Waveform Audio Deck (Option C)', () => {
    it('renders waveform, seekable scrubber, Female/Male Midlands voice toggle, speed selector, collapsible transcript, and year-matched map CTA', async () => {
      const user = userEvent.setup();
      const trailStories = getStoriesForAdventure('trains-canal');
      const story = trailStories[0];
      const onShowOnMap = vi.fn();

      render(
        <AudioTourProvider>
          <StoryReaderModal
            story={story}
            stories={trailStories}
            onClose={vi.fn()}
            onNavigate={vi.fn()}
            onShowOnMap={onShowOnMap}
            onSelectImage={vi.fn()}
          />
        </AudioTourProvider>
      );

      expect(screen.getByTestId('story-waveform-audio-deck')).toBeTruthy();
      expect(screen.getByTestId('story-audio-waveform')).toBeTruthy();

      // Narrative-first on mobile: Story title and waveform audio deck appear before the hero <figure>
      const titleEl = screen.getByRole('heading', { name: story.title });
      const deckEl = screen.getByTestId('story-waveform-audio-deck');
      const heroFigure = await waitFor(() => {
        const fig = document.querySelector('dialog figure');
        expect(fig).toBeTruthy();
        return fig as HTMLElement;
      });
      expect(
        titleEl.compareDocumentPosition(heroFigure) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        deckEl.compareDocumentPosition(heroFigure) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      // Public StoryReaderModal without onJumpToCompare hides story-reader-then-now-jump
      expect(screen.queryByTestId('story-reader-then-now-jump')).toBeNull();

      // Female / Male Midlands voice toggle
      const voiceToggle = screen.getByTestId('story-voice-toggle');
      expect(
        within(voiceToggle)
          .getByRole('button', { name: /^Female$/i })
          .getAttribute('aria-pressed')
      ).toBe('true');
      expect(
        within(voiceToggle)
          .getByRole('button', { name: /^Male$/i })
          .getAttribute('aria-pressed')
      ).toBe('false');
      await user.click(within(voiceToggle).getByRole('button', { name: /^Male$/i }));
      expect(
        within(voiceToggle)
          .getByRole('button', { name: /^Male$/i })
          .getAttribute('aria-pressed')
      ).toBe('true');

      // Speed toggle cycles 1.0x -> 0.85x
      const speedBtn = screen.getByTestId('story-speed-toggle');
      expect(speedBtn.textContent).toContain('1.0x');
      await user.click(speedBtn);
      expect(speedBtn.textContent).toContain('0.85x');

      // Collapsible Transcript / Spoken Script
      const transcriptToggle = screen.getByTestId('story-transcript-toggle');
      expect(transcriptToggle.getAttribute('aria-expanded')).toBe('false');
      expect(screen.queryByTestId('story-spoken-transcript')).toBeNull();
      await user.click(transcriptToggle);
      expect(transcriptToggle.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByTestId('story-spoken-transcript')).toBeTruthy();

      // Year-matched map CTA
      const mapCta = screen.getByTestId('story-explore-year-map-btn');
      const expected = selectHistoricLayerForStory(story);
      expect(mapCta.textContent).toContain(`Explore on the ${expected.yearLabel} Map`);
      await act(async () => {
        fireEvent.click(mapCta);
      });
      expect(onShowOnMap).toHaveBeenCalledWith(
        story.landmarkId,
        story.adventureId,
        story.id,
        expected.layerId
      );
    });
  });
});
