import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import ChecklistTab from '../components/ChecklistTab';
import ExploreBelowFold from '../components/ExploreBelowFold';
import SourcesTab from '../components/SourcesTab';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import { LOCAL_GLOSSARY_TERMS } from '../data/localGlossary';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { getStorySummariesForAdventure, WALKING_ADVENTURES_INDEX } from '../data/localStoriesIndex';
import { ARCGIS_GEOJSON_OVERLAYS } from '../data/mapData';
import { searchArchive } from '../utils/archiveSearch';
import {
  hasDeepLinkGalleryDecade,
  hasDeepLinkItem,
  resolveDeepLinkSourcesMaxPage,
} from '../utils/deepLinkResolvers';
import { buildHashState, parseHashStateWithDiagnostics } from '../utils/hashState';
import { canonicalizeOsgbGridRefs } from '../utils/osgb';
import { getResidentRecordId } from '../utils/recordIds';
import { matchesQueryText, normalizeSearchText } from '../utils/searchPredicates';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

describe('Enhance Archive Discoverability & Search — 6-Fix Regression Bundle', () => {
  describe('Fix 1: Trail navigation, multi-stop landmarks & story map jumps', () => {
    it('StoryReaderModal Show on Map forwards landmarkId, adventureId, and storyId', async () => {
      const user = userEvent.setup();
      const onShowOnMap = vi.fn();
      const trailStories = getStorySummariesForAdventure(WALKING_ADVENTURES_INDEX[0].id);
      const finalStopStory = ENRICHED_LOCAL_STORIES.find(
        (s) => s.id === trailStories[trailStories.length - 1]?.id
      );
      expect(finalStopStory).toBeDefined();
      if (!finalStopStory) return;

      render(
        <StoryReaderModal
          story={finalStopStory}
          stories={ENRICHED_LOCAL_STORIES}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={onShowOnMap}
          onSelectImage={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: 'Show on Map' }));
      expect(onShowOnMap).toHaveBeenCalledWith(
        finalStopStory.landmarkId,
        finalStopStory.adventureId,
        finalStopStory.id
      );
    });
  });

  describe('Fix 2: Global search clicks, ArcGIS/glossary deep links, Checklist & Explore handoffs', () => {
    it('wires ARCGIS_GEOJSON_OVERLAYS search hits to wmsLayerId and resolves map-arcgis-* deep links', async () => {
      const overlay = ARCGIS_GEOJSON_OVERLAYS[0];
      expect(overlay).toBeDefined();
      expect(await hasDeepLinkItem('map', `map-arcgis-${overlay.id}`)).toBe(true);
      expect(await hasDeepLinkItem('map', 'map-arcgis-does-not-exist')).toBe(false);

      const groups = searchArchive(overlay.label);
      const overlayHit = groups
        .flatMap((g) => g.hits)
        .find((h) => h.id === `map-arcgis-${overlay.id}`);
      expect(overlayHit).toBeDefined();
      expect(overlayHit?.wmsLayerId).toBe(overlay.id);
    });

    it('resolves glossary-* deep links and renders dismissible focused glossary note in ExploreBelowFold', async () => {
      const user = userEvent.setup();
      const marlHole = LOCAL_GLOSSARY_TERMS.find((t) => t.id === 'marl-hole');
      expect(marlHole).toBeDefined();
      expect(await hasDeepLinkItem('explore', 'glossary-marl-hole')).toBe(true);
      expect(await hasDeepLinkItem('explore', 'glossary-not-a-real-term')).toBe(false);

      const onClearFocus = vi.fn();
      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery={null}
          focusedItemId="glossary-marl-hole"
          onClearFocus={onClearFocus}
          focusRequestNonce={1}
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

      const note = screen.getByTestId('explore-focused-glossary-note');
      expect(note.textContent).toMatch(/Marl hole/i);
      await user.click(screen.getByRole('button', { name: /Dismiss glossary note/i }));
      expect(onClearFocus).toHaveBeenCalledTimes(1);
    });

    it('replaces dead-end empty Stories state with trail/passport jump notice when query matches trails or passport', async () => {
      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery="passport"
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

      await waitFor(() => {
        expect(screen.getByTestId('explore-trails-passport-match-notice')).toBeTruthy();
      });
    });

    it('resets ChecklistTab sub-tab to Homeowner on explicit homeowner View all handoff (focusRequestNonce increment)', async () => {
      const { rerender } = render(
        <ChecklistTab queueTypeFilter="homonyms" initialQuery="Bucknall" focusRequestNonce={1} />
      );
      expect(
        screen.getByRole('tab', { name: /Archive Research Queue/i }).getAttribute('aria-selected')
      ).toBe('true');

      // Explicit View all handoff increments focusRequestNonce with queueTypeFilter="all"
      rerender(<ChecklistTab queueTypeFilter="all" initialQuery="deeds" focusRequestNonce={2} />);
      await waitFor(() => {
        expect(
          screen.getByRole('tab', { name: /Homeowner Checklist/i }).getAttribute('aria-selected')
        ).toBe('true');
      });
    });
  });

  describe('Fix 3: Modal browser Back & mobile search dismissal', () => {
    it('calls window.history.back() when closing a session-pushed StoryReaderModal and closes mobile search on tab switch', async () => {
      window.history.replaceState(null, '', '/#tab=explore');
      const user = userEvent.setup();
      const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {});

      render(<App />);

      // Open mobile search panel, then switch tabs -> panel must dismiss
      const mobileSearchBtn = screen.getByRole('button', { name: /Open archive search/i });
      await user.click(mobileSearchBtn);
      expect(mobileSearchBtn.getAttribute('aria-expanded')).toBe('true');

      const mapTab = screen.getByRole('tab', { name: /Map/i });
      await user.click(mapTab);
      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Open archive search/i }).getAttribute('aria-expanded')
        ).toBe('false');
      });

      // Switch back to Explore and open a story in-session -> closing should call history.back()
      const exploreTab = screen.getByRole('tab', { name: /Stories|Explore/i });
      await user.click(exploreTab);

      const readButtons = await screen.findAllByRole('button', { name: /Read story/i });
      await user.click(readButtons[0]);

      const closeStoryBtn = await screen.findByRole('button', { name: 'Close story' });
      expect(
        (window.history.state as { __archiveModalLayer?: string } | null)?.__archiveModalLayer
      ).toBe('story');

      backSpy.mockClear();
      await user.click(closeStoryBtn);
      expect(backSpy).toHaveBeenCalledTimes(1);
      backSpy.mockRestore();
    });
  });

  describe('Fix 4: Filter hash diagnostics, async decade/page recovery & cross-tab leak cleanup', () => {
    it('emits diagnostics and shouldRewrite for invalid filter and pagination params', () => {
      const galleryBad = parseHashStateWithDiagnostics(
        '#tab=gallery&gview=invalid&sort=bogus&lic=none&decade=notadecade&cat=NoSuchCat'
      );
      expect(galleryBad.shouldRewrite).toBe(true);
      expect(galleryBad.diagnostics.map((d) => d.param)).toEqual(
        expect.arrayContaining(['gview', 'sort', 'lic', 'decade', 'cat'])
      );
      expect(galleryBad.diagnostics.every((d) => d.kind === 'invalid_filter_param')).toBe(true);

      const sourcesBad = parseHashStateWithDiagnostics('#tab=sources&tier=fake&page=0');
      expect(sourcesBad.shouldRewrite).toBe(true);
      expect(sourcesBad.diagnostics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ kind: 'invalid_filter_param', param: 'tier' }),
          expect.objectContaining({ kind: 'invalid_page_param', param: 'page' }),
        ])
      );

      const checklistBad = parseHashStateWithDiagnostics(
        '#tab=checklist&status=nope&queue=nope&locality=nope&leadCat=nope'
      );
      expect(checklistBad.shouldRewrite).toBe(true);
      expect(checklistBad.diagnostics.map((d) => d.param)).toEqual(
        expect.arrayContaining(['status', 'queue', 'locality', 'leadCat'])
      );

      const exploreBad = parseHashStateWithDiagnostics('#tab=explore&theme=bogus&walk=bogus');
      expect(exploreBad.shouldRewrite).toBe(true);
      expect(exploreBad.diagnostics.map((d) => d.param)).toEqual(
        expect.arrayContaining(['theme', 'walk'])
      );

      const pricesBad = parseHashStateWithDiagnostics('#tab=prices&sort=bogus&dir=sideways');
      expect(pricesBad.shouldRewrite).toBe(true);
      expect(pricesBad.diagnostics.map((d) => d.param)).toEqual(
        expect.arrayContaining(['sort', 'dir'])
      );
    });

    it('guards cat= emission in buildHashState to gallery tab only', () => {
      const nonGalleryHash = buildHashState({
        tab: 'sources',
        cat: 'Maps & Aerials',
        img: null,
      });
      expect(nonGalleryHash).toBe('#tab=sources');
      expect(nonGalleryHash).not.toContain('cat=');

      const galleryHash = buildHashState({
        tab: 'gallery',
        cat: 'Maps & Aerials',
        img: null,
      });
      expect(galleryHash).toContain('cat=Maps+%26+Aerials');
    });

    it('verifies gallery decades and source page bounds asynchronously', async () => {
      expect(await hasDeepLinkGalleryDecade('1960s')).toBe(true);
      expect(await hasDeepLinkGalleryDecade('1750s')).toBe(false);

      const maxPage = await resolveDeepLinkSourcesMaxPage(25);
      expect(maxPage).toBeGreaterThanOrEqual(2);
      expect(maxPage).toBeLessThan(500);
    });
  });

  describe('Fix 5: Search normalization for UK postcodes, OSGB grid refs & punctuation', () => {
    it('canonicalizes UK postcodes, OSGB grid refs, apostrophes, periods, hyphens, and house-number slashes while preserving numeric boundaries', () => {
      expect(normalizeSearchText('ST16AT')).toBe('st1 6at');
      expect(normalizeSearchText('ST1 6AT')).toBe('st1 6at');
      expect(normalizeSearchText('SJ906471')).toBe('sj 906 471');
      expect(normalizeSearchText('SJ 906 471')).toBe('sj 906 471');
      expect(canonicalizeOsgbGridRefs('sj906471')).toBe('sj 906 471');
      expect(canonicalizeOsgbGridRefs('sj 9062 4715')).toBe('sj 9062 4715');
      expect(canonicalizeOsgbGridRefs('sj90624715')).toBe('sj 9062 4715');
      expect(normalizeSearchText("St. Mary's")).toBe('st marys');
      expect(normalizeSearchText('St Marys')).toBe('st marys');
      expect(normalizeSearchText('Stoke-on-Trent')).toBe('stoke on trent');
      expect(normalizeSearchText('938/a')).toBe('938a');
      expect(normalizeSearchText('938a')).toBe('938a');

      // Preserved numeric/archive boundaries
      expect(normalizeSearchText('1883–1894')).toBe('1883-1894');
      expect(normalizeSearchText('SI 1993/2635')).toBe('si 1993/2635');
      expect(normalizeSearchText('£13,500')).toBe('£13,500');
      expect(normalizeSearchText('1:10,560')).toBe('1:10,560');
      expect(normalizeSearchText('No. 1900')).toBe('no 1900');
      expect(matchesQueryText('Built in 1962', '962')).toBe(false);
    });

    it('returns identical non-empty hits across all 6 benchmark query pairs in searchArchive', () => {
      const pairs: [string, string][] = [
        ['ST16AT', 'ST1 6AT'],
        ['SJ906471', 'SJ 906 471'],
        ["St. Mary's", 'St Marys'],
        ['Stoke-on-Trent', 'Stoke on Trent'],
        ['938/a', '938a'],
        ['1883–1894', '1883-1894'],
      ];

      for (const [variantA, variantB] of pairs) {
        const idsA = searchArchive(variantA, { includeResearchNotes: true })
          .flatMap((g) => g.hits)
          .map((h) => h.id);
        const idsB = searchArchive(variantB, { includeResearchNotes: true })
          .flatMap((g) => g.hits)
          .map((h) => h.id);
        expect(idsA.length, `Expected hits for "${variantA}"`).toBeGreaterThan(0);
        expect(idsA, `Parity mismatch between "${variantA}" and "${variantB}"`).toEqual(idsB);
      }
    });
  });

  describe('Fix 6: Sources archive-slot race, Timeline Read Story & StoryReader cross-links', () => {
    it('retains archive-slot: filter while loading and renders readable active badge with Clear button in SourcesTab', async () => {
      const user = userEvent.setup();
      const onQueryChange = vi.fn();
      render(
        <SourcesTab
          initialQuery="archive-slot:rec-sro-d3098-14-46"
          onQueryChange={onQueryChange}
          focusedItemId="source-sro_d3098_14_46"
          focusRequestNonce={1}
        />
      );

      const badge = await screen.findByTestId('sources-archive-slot-badge');
      expect(badge.textContent).toContain('Filtered by archive record:');
      expect(badge.textContent).toContain('Sro D3098 14 46');

      await user.click(screen.getByRole('button', { name: /Clear record filter/i }));
      expect(onQueryChange).toHaveBeenCalledWith('');
    });

    it('surfaces Local Stories strip in default All view and Read Story buttons on matching Timeline cards', async () => {
      const user = userEvent.setup();
      const onOpenStory = vi.fn();
      render(<TimelineTab onOpenStory={onOpenStory} />);

      await user.click(screen.getByTestId('timeline-full-chronology-btn'));

      const strip = await screen.findByTestId('timeline-chapter-stories');
      expect(strip.textContent).toContain('Local Stories across All Eras');

      const readStoryBtns = screen.getAllByRole('button', { name: 'Read Story' });
      expect(readStoryBtns.length).toBeGreaterThan(0);
      await user.click(readStoryBtns[0]);
      expect(onOpenStory).toHaveBeenCalledTimes(1);
    });

    it('wires View on Timeline and clickable Resident directory links with dynamic date span in StoryReaderModal', async () => {
      const user = userEvent.setup();
      const onJumpToTimelineEvent = vi.fn();
      const onJumpToResident = vi.fn();
      const story = ENRICHED_LOCAL_STORIES.find((s) => s.id === 'steam-trains-down-the-road');
      expect(story).toBeDefined();
      if (!story) return;

      render(
        <StoryReaderModal
          story={story}
          stories={ENRICHED_LOCAL_STORIES}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onJumpToTimelineEvent={onJumpToTimelineEvent}
          onJumpToResident={onJumpToResident}
          onSelectImage={vi.fn()}
        />
      );

      const timelineBtn = screen.getByTestId('story-reader-timeline-link');
      await user.click(timelineBtn);
      expect(onJumpToTimelineEvent).toHaveBeenCalledTimes(1);

      const residentButtons = await screen.findAllByRole('button', {
        name: /View in Residents directory/i,
      });
      expect(residentButtons.length).toBeGreaterThan(0);
      await user.click(residentButtons[0]);
      expect(onJumpToResident).toHaveBeenCalledTimes(1);
      expect(onJumpToResident.mock.calls[0][0]).toMatch(/^resident-/);

      // Sanity check getResidentRecordId format
      expect(getResidentRecordId('No. 1', 'Thomas Smith')).toMatch(/^resident-/);
    });
  });
});
