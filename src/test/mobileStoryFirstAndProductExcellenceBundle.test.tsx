import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import ChecklistTab from '../components/ChecklistTab';
import ExploreBelowFold from '../components/ExploreBelowFold';
import HistoricMapTab from '../components/HistoricMapTab';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import { MobileMapPinCard } from '../components/map/MobileMapPinCard';
import { MobileMapTourCard } from '../components/map/MobileMapTourCard';
import StoryReaderModal from '../components/StoryReaderModal';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { parseHashStateWithDiagnostics } from '../utils/hashState';
import * as storyManifestModule from '../utils/storyManifestLoader';

const REPO_ROOT = resolve(__dirname, '..', '..');

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Mobile & Story-First + Product Excellence 11-Item Bundle', () => {
  describe('Item 3: Social metadata, share buttons, and 10 Look Around You anchors', () => {
    it('includes OG, Twitter, and meta description tags plus Caldon Canal lift bridge hero preload in index.html', () => {
      const html = readFileSync(resolve(REPO_ROOT, 'index.html'), 'utf8');
      expect(html).toContain('name="description"');
      expect(html).toContain('property="og:title"');
      expect(html).toContain('property="og:description"');
      expect(html).toContain('property="og:image"');
      expect(html).toContain('name="twitter:card"');
      expect(html).toContain('commons_2018_ivy_house_lift_bridge_no11_5748194');
      expect(html).toContain('imagesizes="(min-width: 1024px) 560px, 100vw"');
    });

    it('renders 10 local landmark anchors including Hanley Park, Northwood, and Birches Head with 44x44px Share buttons', async () => {
      const user = userEvent.setup();
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });

      render(<LookAroundYouPanel onOpenStory={vi.fn()} onShowOnMap={vi.fn()} />);

      const group = screen.getByRole('group', { name: 'Choose a nearby Bucknall landmark' });
      const buttons = within(group).getAllByRole('button');
      expect(buttons).toHaveLength(10);
      expect(within(group).getByRole('button', { name: /Hanley Park/i })).toBeTruthy();
      expect(within(group).getByRole('button', { name: /Northwood/i })).toBeTruthy();
      expect(within(group).getByRole('button', { name: /Birches Head/i })).toBeTruthy();

      const shareButtons = screen.getAllByRole('button', { name: /^Share story:/i });
      expect(shareButtons.length).toBeGreaterThanOrEqual(3);
      for (const btn of shareButtons) {
        expect(btn.className).toContain('min-h-[44px]');
        expect(btn.className).toContain('min-w-[44px]');
      }

      await user.click(shareButtons[0]);
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(1);
      });
    });

    it('renders 44x44px Share buttons on ExploreBelowFold story cards', async () => {
      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery=""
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
      );

      const shareButtons = await screen.findAllByRole('button', { name: /^Share story:/i });
      expect(shareButtons.length).toBe(39);
      expect(shareButtons[0].className).toContain('min-h-[44px]');
      expect(shareButtons[0].className).toContain('min-w-[44px]');
    });
  });

  describe('Item 4 & 6: Mobile Tap & See map polish, docked Tour card, and compact toolbar', () => {
    it('docks MobileMapPinCard above audio mini-player clearance and supports Compare, Directions, Share, and More details', async () => {
      const user = userEvent.setup();
      const onOpenStory = vi.fn();
      const onJumpToCompare = vi.fn();
      const landmarkWithStory =
        MAP_LANDMARKS.find((l) => l.id === 'caldon-canal-ivy-house') ?? MAP_LANDMARKS[1];
      const fullStory =
        ENRICHED_LOCAL_STORIES.find((s) => s.landmarkId === landmarkWithStory.id) ??
        ENRICHED_LOCAL_STORIES[0];
      const walkInfo = fullStory.walk;

      const { rerender } = render(
        <MobileMapPinCard
          landmark={landmarkWithStory}
          walk={walkInfo}
          hasUserLocation={true}
          userLocation={{ lat: 53.0265, lon: -2.1527 }}
          story={fullStory}
          activeTrailStories={[]}
          galleryItem={null}
          onClose={vi.fn()}
          onOpenStory={onOpenStory}
          onJumpToCompare={onJumpToCompare}
          onSelectImage={vi.fn()}
        />
      );

      const aside = screen.getByRole('complementary');
      expect(aside.className).toContain('--audio-miniplayer-clearance');
      expect(within(aside).getByRole('button', { name: /^Share story:/i })).toBeTruthy();
      expect(within(aside).getByRole('button', { name: /Compare Then & Now/i })).toBeTruthy();

      await user.click(within(aside).getByRole('button', { name: /Compare Then & Now/i }));
      expect(onJumpToCompare).toHaveBeenCalledTimes(1);

      // Non-story pin exposes Directions link and expandable More details disclosure
      rerender(
        <MobileMapPinCard
          landmark={landmarkWithStory}
          walk={walkInfo}
          hasUserLocation={true}
          userLocation={{ lat: 53.0265, lon: -2.1527 }}
          story={undefined}
          activeTrailStories={[]}
          galleryItem={null}
          onClose={vi.fn()}
          onOpenStory={onOpenStory}
          onJumpToCompare={onJumpToCompare}
          onSelectImage={vi.fn()}
        />
      );
      expect(screen.getByRole('link', { name: /Directions/i })).toBeTruthy();
      const detailsBtn = screen.getByRole('button', { name: /More details/i });
      expect(detailsBtn.getAttribute('aria-expanded')).toBe('false');
      await user.click(detailsBtn);
      expect(detailsBtn.getAttribute('aria-expanded')).toBe('true');
    });

    it('renders MobileMapTourCard docked above audio mini-player clearance with Notes toggle and navigation', async () => {
      const user = userEvent.setup();
      const onApplyTourStop = vi.fn();
      const onExitTour = vi.fn();
      const firstTour = GUIDED_TOURS[0];
      const firstStop = firstTour.stops[0];

      render(
        <MobileMapTourCard
          activeTourId={firstTour.id}
          activeTourTitle={firstTour.title}
          activeTourStop={firstStop}
          tourStepIndex={0}
          activeTourStopsLength={firstTour.stops.length}
          onApplyTourStop={onApplyTourStop}
          onExitTour={onExitTour}
        />
      );

      const card = screen.getByTestId('mobile-map-tour-card');
      expect(card.className).toContain('--audio-miniplayer-clearance');
      expect(within(card).getByTestId('mobile-tour-stop-badge').textContent).toContain(
        `Stop 1/${firstTour.stops.length}`
      );

      const notesBtn = within(card).getByRole('button', { name: /Notes/i });
      expect(notesBtn.getAttribute('aria-expanded')).toBe('false');
      await user.click(notesBtn);
      expect(notesBtn.getAttribute('aria-expanded')).toBe('true');

      await user.click(within(card).getByRole('button', { name: /Next/i }));
      expect(onApplyTourStop).toHaveBeenCalledWith(1);

      await user.click(within(card).getByRole('button', { name: /Exit Guided Era Tour/i }));
      expect(onExitTour).toHaveBeenCalledTimes(1);
    });

    it('renders compact Tools label on narrow mobile toolbar while keeping aria-label="More map tools"', () => {
      render(<HistoricMapTab onSelectImage={vi.fn()} onOpenStory={vi.fn()} />);

      const toolsBtn = screen.getByRole('button', { name: 'More map tools' });
      expect(toolsBtn.textContent).toContain('Tools');
    });
  });

  describe('Item 5: StoryReaderModal loading skeleton, conditional callouts, and inline Retry', () => {
    it('renders accessible loading skeleton and inline Retry recovery when manifest fetch fails', async () => {
      const user = userEvent.setup();
      vi.spyOn(storyManifestModule, 'getCachedStoryManifest').mockReturnValue(null);
      const loadSpy = vi
        .spyOn(storyManifestModule, 'loadStoryManifest')
        .mockRejectedValueOnce(new Error('Network offline'));

      render(
        <StoryReaderModal
          storyId="narrowboats-caldon-canal"
          storyIds={['narrowboats-caldon-canal']}
          onNavigateId={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      // Should surface inline error recovery with Retry button and NOT render empty Quick Fact / Look for this today boxes
      const retryBtn = await screen.findByRole('button', { name: /Retry/i });
      expect(retryBtn).toBeTruthy();
      expect(screen.queryByText(/Quick Fact · Show a Kid/i)).toBeNull();
      expect(screen.queryByText(/Look for this today/i)).toBeNull();

      // Clicking Retry triggers a fresh loadStoryManifest call
      await user.click(retryBtn);
      await waitFor(() => {
        expect(loadSpy).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Item 7: ImageComparisonViewer mobile action row wrapping', () => {
    it('uses min-w-0 max-w-full instead of shrink-0 on comparison action buttons container', () => {
      const { container } = render(
        <ImageComparisonViewer
          selectedPairId="trent-terrace-facade"
          onSelectPair={vi.fn()}
          onSelectImage={vi.fn()}
          onJumpToMap={vi.fn()}
        />
      );
      const viewOnMapBtn = screen.getByRole('button', { name: /View on map/i });
      const actionRow = viewOnMapBtn.parentElement;
      expect(actionRow?.className).toContain('min-w-0');
      expect(actionRow?.className).toContain('max-w-full');
      expect(actionRow?.className).not.toContain('shrink-0');
      expect(container).toBeTruthy();
    });
  });

  describe('Item 8: Offline audio cache v5 coupling & one-click trail recovery notice', () => {
    it('bumps AUDIO_CACHE to v5 in public/sw.js and couples it to audioManifest.json in vite.config.ts and scripts/check-assets.mjs', () => {
      const sw = readFileSync(resolve(REPO_ROOT, 'public/sw.js'), 'utf8');
      const viteConfig = readFileSync(resolve(REPO_ROOT, 'vite.config.ts'), 'utf8');
      const checkAssets = readFileSync(resolve(REPO_ROOT, 'scripts/check-assets.mjs'), 'utf8');

      expect(sw).toContain("const AUDIO_CACHE = 'bucknall-archive-audio-v6'");
      expect(sw).toContain('CLEAR_SAVED_TRAIL_CACHE');
      expect(viteConfig).toContain('audioManifest.json');
      expect(checkAssets).toContain('audioManifest.json');
    });

    it('surfaces dismissible offline recovery notice with one-click Re-download in ExploreBelowFold', async () => {
      const user = userEvent.setup();
      const redownloadInvalidatedTrails = vi.fn().mockResolvedValue(undefined);
      const dismissInvalidatedNotice = vi.fn();

      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery=""
          focusRequestNonce={0}
          initialAdventureId={null}
          isOnline={true}
          offlineTrailStatus={{
            savedTrailCount: 0,
            savingTrailId: null,
            offlineError: null,
            invalidatedTrailIds: ['trains-canal'],
            dismissInvalidatedNotice,
            redownloadInvalidatedTrails,
            saveTrail: vi.fn(),
            isTrailSaved: () => false,
          }}
          onSelectTab={vi.fn()}
          isPreparingPrint={false}
          onOpenStory={vi.fn()}
        />
      );

      // Expand Trails & Passport to see the offline recovery notice
      const toggle = screen.getByTestId('trails-passport-toggle');
      fireEvent.click(toggle);

      const notice = await screen.findByTestId('offline-trails-invalidated-notice');
      expect(notice.textContent).toContain(
        'Saved offline trails need re-downloading after a site update.'
      );

      const redownloadBtn = within(notice).getByRole('button', { name: /Re-download/i });
      await user.click(redownloadBtn);
      expect(redownloadInvalidatedTrails).toHaveBeenCalledTimes(1);

      const dismissBtn = within(notice).getByRole('button', { name: /Dismiss/i });
      await user.click(dismissBtn);
      expect(dismissInvalidatedNotice).toHaveBeenCalledTimes(1);
    });
  });

  describe('Item 10: Invalid source= deep-link diagnostic on non-gallery tabs', () => {
    it('emits invalid_source diagnostic on non-gallery tabs while preserving valid source= on gallery tab', () => {
      const nonGallery = parseHashStateWithDiagnostics('#tab=explore&source=vch_staffs_vol8');
      expect(nonGallery.state.source).toBeUndefined();
      expect(nonGallery.shouldRewrite).toBe(true);
      expect(nonGallery.diagnostics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'invalid_source',
            param: 'source',
            rawValue: 'vch_staffs_vol8',
          }),
        ])
      );

      const gallery = parseHashStateWithDiagnostics('#tab=gallery&source=vch_staffs_vol8');
      expect(gallery.state.source).toBe('vch_staffs_vol8');
      expect(gallery.diagnostics).toHaveLength(0);
    });
  });

  describe('Item 11: ChecklistTab keeps Archive Research Queue active on filter reset', () => {
    it('does not bounce back to Homeowner Checklist when queueTypeFilter resets to all', async () => {
      const { rerender } = render(<ChecklistTab queueTypeFilter="homonyms" initialQuery="" />);
      expect(
        screen.getByRole('tab', { name: /Archive Research Queue/i }).getAttribute('aria-selected')
      ).toBe('true');

      rerender(<ChecklistTab queueTypeFilter="all" initialQuery="" />);
      await waitFor(() => {
        expect(
          screen.getByRole('tab', { name: /Archive Research Queue/i }).getAttribute('aria-selected')
        ).toBe('true');
      });
    });
  });
});
