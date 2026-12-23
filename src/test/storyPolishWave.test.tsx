import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import HistoricMapTab from '../components/HistoricMapTab';
import StoryReaderModal from '../components/StoryReaderModal';
import {
  AudioTourActionsContext,
  AudioTourPlaybackContext,
  AudioTourProgressContext,
  AudioTourTimeStoreContext,
  createAudioTourTimeStore,
} from '../contexts/audioTourTypes';
import { findComparisonIdsForStory } from '../data/comparisonPairsIndex';
import imageManifest from '../data/imageManifest.json';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { RESIDENTS } from '../data/residentsData';
import {
  filterSamePlaceComparisonIdsForStory,
  getInlinePhotosForStory,
  getSamePlaceComparisonExplanation,
  getStoryMapSpotlightContext,
} from '../data/storyNarrativePolish';
import { selectHistoricLayerForStory } from '../utils/storyMapLayer';

describe('Story Photos, Same-Place Sliders, Map Spotlight & Audio-Sync Polish', () => {
  afterEach(() => {
    cleanup();
  });

  it('maintains 100% referential integrity across all 39 stories for same-place comparisons, inline photos, and map spotlight copy', () => {
    const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));
    const manifestFiles = new Set(manifestByFile.keys());
    const nonPhotoCoverRe = /\b(watercolour|watercolor|painting|drawing|diagram)\b/i;
    let totalSamePlacePairs = 0;
    let totalInlinePhotos = 0;

    for (const story of ENRICHED_LOCAL_STORIES) {
      // Every Story hero cover must be a genuine photograph (never an Archive Records watercolour, painting, drawing, or diagram)
      const heroMeta = manifestByFile.get(story.heroImageFile);
      expect(
        heroMeta,
        `Missing heroImageFile in manifest for ${story.id}: ${story.heroImageFile}`
      ).toBeDefined();
      expect(
        heroMeta?.category,
        `${story.id} heroImageFile ${story.heroImageFile} must not belong to Archive Records`
      ).not.toBe('Archive Records');
      const heroText = `${heroMeta?.caption ?? ''} ${heroMeta?.alt ?? ''}`;
      expect(
        nonPhotoCoverRe.test(heroText),
        `${story.id} heroImageFile ${story.heroImageFile} appears to be a non-photograph (${heroText.slice(0, 120)})`
      ).toBe(false);

      // Same-place comparisons must be a strict subset of findComparisonIdsForStory and have plain-English explanations
      const candidates = findComparisonIdsForStory(story.id, story.landmarkId);
      const kept = filterSamePlaceComparisonIdsForStory(story.id, candidates);
      expect(kept.length).toBeLessThanOrEqual(candidates.length);
      totalSamePlacePairs += kept.length;
      for (const pairId of kept) {
        const explanation = getSamePlaceComparisonExplanation(story.id, pairId);
        expect(explanation, `Missing explanation for ${story.id} -> ${pairId}`).not.toBeNull();
        expect(explanation?.whatYouAreLookingAt.trim().length).toBeGreaterThan(20);
        expect(explanation?.whyItChanged.trim().length).toBeGreaterThan(20);
      }

      // Inline photos must exist in imageManifest (with valid paragraphIndex and zero cover overlap)
      const inlinePhotos = getInlinePhotosForStory(story.id);
      totalInlinePhotos += inlinePhotos.length;
      for (const cue of inlinePhotos) {
        expect(manifestFiles.has(cue.file), `Missing from manifest: ${cue.file}`).toBe(true);
        expect(cue.file, `Inline photo ${cue.file} duplicates ${story.id} heroImageFile`).not.toBe(
          story.heroImageFile
        );
        expect(cue.paragraphIndex).toBeGreaterThanOrEqual(0);
        expect(cue.paragraphIndex).toBeLessThan(story.paragraphs.length);
        expect(cue.whatItShows.trim().length).toBeGreaterThan(15);
        expect(cue.whyItMatters.trim().length).toBeGreaterThan(15);
      }

      // Map spotlight copy must be non-empty for every story
      const layer = selectHistoricLayerForStory(story);
      const spotlight = getStoryMapSpotlightContext(story, layer);
      expect(spotlight.eraWhy.trim().length).toBeGreaterThan(20);
      expect(spotlight.whereToLook.trim().length).toBeGreaterThan(20);
    }

    expect(totalSamePlacePairs).toBeGreaterThanOrEqual(25);
    expect(totalInlinePhotos).toBeGreaterThanOrEqual(50);
    // Private archive residents dataset remains completely intact
    expect(RESIDENTS.length).toBeGreaterThanOrEqual(6);
  });

  it('excludes mismatched/off-location comparison pairs from Stories while rendering plain-English explanations for verified same-place sliders', async () => {
    const steamStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'steam-trains-down-the-road');
    expect(steamStory).toBeDefined();
    if (!steamStory) return;

    // Raw index has mismatched pairs too; strict same-place filter keeps only exact same-place comparisons
    const kept = filterSamePlaceComparisonIdsForStory(
      steamStory.id,
      findComparisonIdsForStory(steamStory.id, steamStory.landmarkId)
    );
    expect(kept).toContain('bucknall-northwood-station');

    render(
      <StoryReaderModal
        story={steamStory}
        stories={[steamStory]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const explanationBox = await screen.findByTestId('inline-then-now-explanation');
    expect(explanationBox.textContent).toMatch(/What you're looking at:/i);
    expect(explanationBox.textContent).toMatch(/Why it changed:/i);

    // Stories with no exact same-place comparison hide the slider cleanly
    cleanup();
    const noSamePlaceStory = ENRICHED_LOCAL_STORIES.find(
      (s) =>
        filterSamePlaceComparisonIdsForStory(s.id, findComparisonIdsForStory(s.id, s.landmarkId))
          .length === 0
    );
    expect(noSamePlaceStory).toBeDefined();
    if (!noSamePlaceStory) return;

    render(
      <StoryReaderModal
        story={noSamePlaceStory}
        stories={[noSamePlaceStory]}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    expect(screen.queryByTestId('inline-then-now-compare')).toBeNull();
  });

  it('weaves inline photos beside narrative paragraphs, highlights them in sync with Midlands narration, and highlights What’s still there today on the final paragraph', async () => {
    const steamStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'steam-trains-down-the-road');
    expect(steamStory).toBeDefined();
    if (!steamStory) return;

    const timeStore = createAudioTourTimeStore();
    const actionsValue = {
      speechAvailable: true,
      playStory: vi.fn(),
      playStoryById: vi.fn(async () => true),
      playGuidedStop: vi.fn(async () => true),
      togglePlayPause: vi.fn(),
      toggleMiniPlayPause: vi.fn(),
      stopSpeech: vi.fn(),
      cycleSpeechRate: vi.fn(),
      toggleAutoAdvance: vi.fn(),
      setAutoAdvance: vi.fn(),
      setNarratorVoice: vi.fn(),
      seekToSegment: vi.fn(),
      seekToTime: vi.fn(),
      skipPrevious: vi.fn(),
      skipNext: vi.fn(),
      retryLastSpeech: vi.fn(),
      registerStoryAdvanceListener: vi.fn(),
      registerGuidedAdvanceListener: vi.fn(),
    };
    const playbackValue = {
      speechAvailable: true,
      activeStory: steamStory,
      activeGuidedStop: null,
      queueStoryIds: [steamStory.id],
      isPlaying: true,
      isPaused: false,
      speechRate: 1 as const,
      autoAdvance: true,
      narratorVoice: 'female' as const,
      speechError: null,
      hasPrev: false,
      hasNext: false,
    };

    const firstInlineCue = getInlinePhotosForStory(steamStory.id)[0];
    expect(firstInlineCue).toBeDefined();
    const targetSegIdx = (firstInlineCue?.paragraphIndex ?? 0) + 1;
    const totalSegments = steamStory.paragraphs.length + 1;

    // Segment (paragraphIndex + 1) corresponds to the first inline photo's paragraph
    const { rerender } = render(
      <AudioTourActionsContext value={actionsValue}>
        <AudioTourPlaybackContext value={playbackValue}>
          <AudioTourProgressContext value={{ currentSegmentIndex: targetSegIdx, totalSegments }}>
            <AudioTourTimeStoreContext value={timeStore}>
              <StoryReaderModal
                story={steamStory}
                stories={[steamStory]}
                onNavigate={vi.fn()}
                onClose={vi.fn()}
                onShowOnMap={vi.fn()}
                onSelectImage={vi.fn()}
              />
            </AudioTourTimeStoreContext>
          </AudioTourProgressContext>
        </AudioTourPlaybackContext>
      </AudioTourActionsContext>
    );

    const inlinePhotos = await screen.findAllByTestId('story-inline-photo');
    expect(inlinePhotos.length).toBeGreaterThanOrEqual(1);
    const activePhoto = inlinePhotos.find((el) => el.getAttribute('data-audio-synced') === 'true');
    expect(activePhoto).toBeTruthy();
    expect(
      within(activePhoto as HTMLElement).getByTestId('story-inline-photo-active-badge')
    ).toBeTruthy();

    // Neighbours section is completely absent
    expect(screen.queryByText(/Who Lived Nearby\?/i)).toBeNull();
    // Disconnected bottom photo strip is completely absent
    expect(screen.queryByRole('heading', { name: /More photos from this place/i })).toBeNull();

    // Advancing narration to the final paragraph highlights "What's still there today"
    const finalSegIdx = steamStory.paragraphs.length;
    rerender(
      <AudioTourActionsContext value={actionsValue}>
        <AudioTourPlaybackContext value={playbackValue}>
          <AudioTourProgressContext value={{ currentSegmentIndex: finalSegIdx, totalSegments }}>
            <AudioTourTimeStoreContext value={timeStore}>
              <StoryReaderModal
                story={steamStory}
                stories={[steamStory]}
                onNavigate={vi.fn()}
                onClose={vi.fn()}
                onShowOnMap={vi.fn()}
                onSelectImage={vi.fn()}
              />
            </AudioTourTimeStoreContext>
          </AudioTourProgressContext>
        </AudioTourPlaybackContext>
      </AudioTourActionsContext>
    );

    const whatsStillThere = screen.getByTestId('story-whats-still-there-today');
    expect(whatsStillThere.getAttribute('data-audio-synced')).toBe('true');
    expect(within(whatsStillThere).getByTestId('story-map-clue-audio-badge')).toBeTruthy();
  });

  it('displays the Story-to-Map spotlight banner ("why & where to look") with recenter, Return to story, & dismiss actions when jumping from a Story', async () => {
    const user = userEvent.setup();
    const onReturnToStory = vi.fn();
    render(
      <HistoricMapTab
        isActive
        focusedStoryId="steam-trains-down-the-road"
        focusedItemId="bucknall-northwood-station"
        focusRequestNonce={1}
        onReturnToSearch={onReturnToStory}
        onClearFocus={vi.fn()}
        onSelectImage={vi.fn()}
        onOpenStory={vi.fn()}
      />
    );

    const banner = await screen.findByTestId('story-map-spotlight-banner');
    expect(banner.textContent).toMatch(/When Steam Trains Stopped Down the Road/i);
    expect(banner.textContent).toMatch(/Why this .* map matters:/i);
    expect(banner.textContent).toMatch(/Where to look:/i);

    const returnToStoryBtn = await screen.findByRole('button', { name: /Return to story/i });
    await user.click(returnToStoryBtn);
    expect(onReturnToStory).toHaveBeenCalledTimes(1);

    const recenterBtn = within(banner).getByTestId('story-map-spotlight-recenter');
    await user.click(recenterBtn);

    const dismissBtn = within(banner).getByTestId('story-map-spotlight-dismiss');
    await user.click(dismissBtn);
    expect(screen.queryByTestId('story-map-spotlight-banner')).toBeNull();
  });

  it('keeps MobileMapPinCard closed on mobile (<768px) when entering Map from a Story spotlight and supports compact details toggle', async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('max-width: 767px'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <HistoricMapTab
          isActive
          focusedStoryId="steam-trains-down-the-road"
          focusedItemId="bucknall-northwood-station"
          focusRequestNonce={2}
          onSelectImage={vi.fn()}
          onOpenStory={vi.fn()}
        />
      );

      const banner = await screen.findByTestId('story-map-spotlight-banner');
      expect(banner.textContent).toMatch(/When Steam Trains Stopped Down the Road/i);
      // MobileMapPinCard must NOT auto-open and cover the map spotlight on mobile
      expect(screen.queryByTestId('mobile-map-pin-card')).toBeNull();

      // Compact mobile guide toggle expands and collapses cleanly
      const detailsToggle = within(banner).getByTestId('story-map-spotlight-details-toggle');
      expect(detailsToggle.getAttribute('aria-expanded')).toBe('false');
      await user.click(detailsToggle);
      expect(detailsToggle.getAttribute('aria-expanded')).toBe('true');
      await user.click(detailsToggle);
      expect(detailsToggle.getAttribute('aria-expanded')).toBe('false');

      // Story-to-Map banner includes plain distance & Get directions link and never truncates/clamps title or guide text
      expect(within(banner).getByTestId('story-map-spotlight-distance').textContent).toMatch(
        /(mi away|m away|Right here)/i
      );
      const mapDirections = within(banner).getByTestId('story-map-spotlight-directions');
      expect(mapDirections.getAttribute('href')).toContain(
        'https://www.google.com/maps/dir/?api=1&destination='
      );
      expect(banner.innerHTML).not.toContain('line-clamp-2');
      expect(banner.querySelector('h3')?.className).not.toContain('truncate');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('removes Local Words Explained and walking framing from StoryReaderModal while adding plain distance and Get directions', async () => {
    const canalStory = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'narrowboats-caldon-canal');
    expect(canalStory).toBeDefined();
    if (!canalStory) return;

    const { container } = render(
      <StoryReaderModal
        story={canalStory}
        stories={ENRICHED_LOCAL_STORIES}
        onNavigate={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    // No "Local Words Explained" glossary anywhere in StoryReaderModal
    expect(screen.queryByText(/Local Words Explained/i)).toBeNull();
    // No "Next Stop" / "Previous Stop" / "min walk" walking-tour framing
    expect(screen.queryByRole('button', { name: /Next Stop/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Previous Stop/i })).toBeNull();
    expect(container.textContent).not.toMatch(/\b\d+\s*min walk\b/i);

    // Plain distance + Get directions link in "What's still there today"
    const distancePill = screen.getByTestId('story-distance-pill');
    expect(distancePill.textContent).toMatch(/(mi away|m away|Right here)/i);
    const directionsLink = screen.getByTestId('story-get-directions-link');
    expect(directionsLink.textContent).toMatch(/Get directions/i);
    expect(directionsLink.getAttribute('href')).toBe(
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${canalStory.landmark.lat.toFixed(6)},${canalStory.landmark.lon.toFixed(6)}`
      )}`
    );
    expect(directionsLink.getAttribute('target')).toBe('_blank');
  });
});
