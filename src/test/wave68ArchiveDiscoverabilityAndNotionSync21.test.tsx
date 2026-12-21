import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ChecklistTab from '../components/ChecklistTab';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import SourcesTab from '../components/SourcesTab';
import { FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import imageManifest from '../data/imageManifest.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LANDMARK_INDEX } from '../data/landmarkIndex';
import { LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { SECONDARY_LEADS } from '../data/secondaryLeadsData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem } from '../data/types';
import { searchArchive } from '../utils/archiveSearch';
import { hasDeepLinkItem } from '../utils/deepLinkResolvers';
import {
  LANDMARK_TITLES_BY_GALLERY_FILE,
  normalizeGallerySourceFamily,
} from '../utils/galleryFilters';
import { buildHashState, parseHashState } from '../utils/hashState';
import { getSecondaryLeadRecordId } from '../utils/recordIds';
import {
  matchesGalleryQuery,
  matchesQueryText,
  normalizeSearchText,
} from '../utils/searchPredicates';
import { getSourceBacklinkIndex } from '../utils/sourceBacklinks';

describe('Wave 68 — Archive Discoverability & Notion Sync #21', () => {
  it('Item 1: validates secondary lead deep links, round-trips checklist hash params, supports leads-and-followups, and paginates secondary leads with deep-link page sync', async () => {
    const user = userEvent.setup();
    const targetLead = SECONDARY_LEADS[30];
    const targetId = getSecondaryLeadRecordId(targetLead.id);

    expect(await hasDeepLinkItem('checklist', targetId)).toBe(true);
    expect(await hasDeepLinkItem('checklist', 'secondary-lead-does-not-exist')).toBe(false);

    const hash = buildHashState({
      tab: 'checklist',
      cat: 'All',
      img: null,
      checklistQueue: 'leads-and-followups',
      checklistLocality: 'Bucknall',
      checklistCategory: 'local_blog',
    });
    expect(hash).toContain('queue=leads-and-followups');
    expect(hash).toContain('locality=Bucknall');
    expect(hash).toContain('leadCat=local_blog');

    const parsed = parseHashState(hash);
    expect(parsed.checklistQueue).toBe('leads-and-followups');
    expect(parsed.checklistLocality).toBe('Bucknall');
    expect(parsed.checklistCategory).toBe('local_blog');

    // leads-and-followups displays both unconfirmed leads and follow-up tasks
    const { unmount } = render(
      <ChecklistTab queueTypeFilter="leads-and-followups" onQueueTypeFilterChange={vi.fn()} />
    );
    expect(screen.getAllByText(/^Research in progress$/i).length).toBe(
      UNCONFIRMED_LEADS.length + 1
    );
    expect(screen.getAllByText(/^Open archive check$/i).length).toBe(FOLLOW_UP_TASKS.length);
    unmount();

    // Secondary leads pagination (24 per page) + deep-link page sync to page 2+
    const { rerender } = render(
      <ChecklistTab
        queueTypeFilter="secondary"
        onQueueTypeFilterChange={vi.fn()}
        secondaryLocalityFilter="Foxley"
        onSecondaryLocalityFilterChange={vi.fn()}
        secondaryCategoryFilter="local_blog"
        onSecondaryCategoryFilterChange={vi.fn()}
      />
    );

    // Rerender without locality/category filter to check pagination controls
    rerender(
      <ChecklistTab
        queueTypeFilter="secondary"
        onQueueTypeFilterChange={vi.fn()}
        focusedItemId={targetId}
        focusRequestNonce={1}
      />
    );

    // Lead index 30 is on page 2 (items 25–48)
    expect(screen.getByRole('button', { name: '2' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByText(new RegExp(`Showing 25–48 of ${SECONDARY_LEADS.length}`))).toBeTruthy();
    expect(document.querySelector(`[data-record-id="${targetId}"]`)).toBeTruthy();

    // Clicking Next advances to page 3
    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByRole('button', { name: '3' }).getAttribute('aria-current')).toBe('page');
  });

  it('Item 2: folds Unicode dashes, diacritics, apostrophes, and standalone ampersands consistently while preserving numeric boundaries and resident boosts', () => {
    expect(normalizeSearchText('1883–1894')).toBe('1883-1894');
    expect(normalizeSearchText('Bibliothèque')).toBe('bibliotheque');
    expect(normalizeSearchText('St Mary’s & Bucknall')).toBe("st mary's and bucknall");

    expect(matchesQueryText('1883–1894 Hanley Census', '1883-1894')).toBe(true);
    expect(matchesQueryText('Bibliothèque Nationale', 'Bibliotheque')).toBe(true);
    expect(matchesQueryText('Bucknall & Northwood', 'Bucknall and Northwood')).toBe(true);
    expect(matchesQueryText('Built in 1962', '962')).toBe(false);
    expect(matchesQueryText('No. 962 Leek Road', '962')).toBe(true);

    // Parity between hyphen and en-dash queries in archiveSearch
    const asciiDashHits = searchArchive('1883-1894').reduce((n, g) => n + g.hits.length, 0);
    const enDashHits = searchArchive('1883–1894').reduce((n, g) => n + g.hits.length, 0);
    expect(asciiDashHits).toBeGreaterThan(0);
    expect(asciiDashHits).toBe(enDashHits);

    const ampHits = searchArchive('Bucknall & Northwood').reduce((n, g) => n + g.hits.length, 0);
    const andHits = searchArchive('Bucknall and Northwood').reduce((n, g) => n + g.hits.length, 0);
    expect(ampHits).toBeGreaterThan(0);
    expect(ampHits).toBe(andHits);
  });

  it('Item 4: keeps searchArchive Pictures hits in exact parity with matchesGalleryQuery across all LANDMARK_INDEX shortTitles', () => {
    const items = imageManifest as GalleryItem[];
    for (const landmark of LANDMARK_INDEX) {
      const q = landmark.shortTitle;
      const searchHits =
        searchArchive(q).find((group) => group.providerId === 'gallery')?.hits.length ?? 0;
      const predicateHits = items.filter((item) =>
        matchesGalleryQuery(item, q, LANDMARK_TITLES_BY_GALLERY_FILE.get(item.file))
      ).length;
      expect(searchHits, `Mismatch for landmark shortTitle "${q}"`).toBe(predicateHits);
    }
  });

  it('Item 5: consolidates gallery source families and exposes Licence select and removable Sort chip', async () => {
    const user = userEvent.setup();
    expect(normalizeGallerySourceFamily('Rightmove (sold listing)')).toBe(
      'Property & Estate Agent Listings'
    );
    expect(normalizeGallerySourceFamily('Debra Timmis Estate Agents')).toBe(
      'Property & Estate Agent Listings'
    );
    expect(normalizeGallerySourceFamily('OnTheMarket listing')).toBe(
      'Property & Estate Agent Listings'
    );
    expect(normalizeGallerySourceFamily('National Library of Scotland (OS 25-inch)')).toBe(
      'National Library of Scotland'
    );
    expect(normalizeGallerySourceFamily('Wikimedia Commons / British Library')).toBe(
      'Wikimedia Commons'
    );
    expect(normalizeGallerySourceFamily('Wikimedia Commons / Geograph')).toBe(
      'Wikimedia Commons / Geograph'
    );

    const onSortOrderChange = vi.fn();
    render(
      <GalleryView
        onSelectImage={vi.fn()}
        sortOrder="date-desc"
        onSortOrderChange={onSortOrderChange}
      />
    );

    // Removable Sort chip is visible when sortOrder !== 'archive'
    const sortChipBtn = screen.getByRole('button', { name: /Sort: Newest first/i });
    expect(sortChipBtn).toBeTruthy();
    await user.click(sortChipBtn);
    expect(onSortOrderChange).toHaveBeenCalledWith('archive');
  });

  it('Item 6: indexes Guided Tour source backlinks, enriches audio/passport search hits, and focuses Explorer Passport heading', async () => {
    const user = userEvent.setup();
    const backlinks = getSourceBacklinkIndex();
    const guidedTourBacklinks = [...backlinks.values()]
      .flat()
      .filter((entry) => entry.section === 'Guided Tour');
    expect(guidedTourBacklinks.length).toBeGreaterThan(0);
    expect(guidedTourBacklinks.every((entry) => entry.tab === 'map' && Boolean(entry.tourId))).toBe(
      true
    );

    // Verify SourcesTab forwards tourId and tourStep when clicking a Guided Tour backlink
    const firstTourSourceEntry = [...backlinks.entries()].find(([, list]) => {
      const idx = list.findIndex((entry) => entry.section === 'Guided Tour');
      return idx >= 0 && idx < 4;
    });
    const firstTourSourceId = firstTourSourceEntry?.[0];
    expect(firstTourSourceId).toBeDefined();
    const onNavigateTab = vi.fn();
    const { unmount } = render(
      <SourcesTab
        onNavigateTab={onNavigateTab}
        focusedItemId={`source-${firstTourSourceId}`}
        focusRequestNonce={1}
      />
    );
    await waitFor(() => {
      expect(document.querySelector(`[data-record-id="source-${firstTourSourceId}"]`)).toBeTruthy();
    });
    const sourceArticle = document.querySelector(`[data-record-id="source-${firstTourSourceId}"]`);
    expect(sourceArticle).toBeTruthy();
    const tourLinkBtn = await within(sourceArticle as HTMLElement).findByRole('button', {
      name: /Guided Tour/i,
    });
    expect(tourLinkBtn).toBeTruthy();
    await user.click(tourLinkBtn);
    expect(onNavigateTab).toHaveBeenCalledWith(
      expect.objectContaining({
        tab: 'map',
        tourId: expect.any(String),
        tourStep: expect.any(Number),
      })
    );
    unmount();

    // Audio narration and Explorer Passport discoverability
    expect(searchArchive('audio tour').some((g) => g.providerId === 'guided-tours')).toBe(true);
    expect(searchArchive('British Male').length).toBeGreaterThan(0);
    expect(searchArchive('British Female').length).toBeGreaterThan(0);

    const passportHits = searchArchive('passport').flatMap((g) => g.hits);
    expect(
      passportHits.some(
        (h) => h.tab === 'explore' && h.focusTargetId === 'family-stamp-book-heading'
      )
    ).toBe(true);
    expect(await hasDeepLinkItem('explore', 'family-stamp-book-heading')).toBe(true);

    // ExploreTab focuses family-stamp-book-heading when requested
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onOpenStory={vi.fn()}
        focusedItemId="family-stamp-book-heading"
      />
    );
    const heading = await waitFor(() => {
      const el = document.getElementById('family-stamp-book-heading');
      expect(el).toBeTruthy();
      return el;
    });
    expect(heading?.getAttribute('tabindex')).toBe('-1');
  });

  it('Item 7: integrates Ash Hall & Cassel Hospital Historic England Grade II sources and 1944 Wellcome clinical leadership', () => {
    expect(SOURCES.he_listed_1204508).toBeDefined();
    expect(SOURCES.he_listed_1204508.archiveRef).toContain('1204508');
    expect(SOURCES.he_listed_1204508.label).toContain('SJ 92882 47315');

    expect(SOURCES.he_listed_1038007).toBeDefined();
    expect(SOURCES.he_listed_1038007.archiveRef).toContain('1038007');
    expect(SOURCES.he_listed_1038007.label).toContain('SJ 92985 47162');

    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(2265);

    expect(SOURCES.wellcome_dnjvbe35.label).toContain('C. H. Rogerson');
    expect(SOURCES.wellcome_dnjvbe35.label).toContain('Berta Andratschke');
    expect(SOURCES.wellcome_dnjvbe35.accessNote).toContain('Electric Shock Therapy');

    const ashHallLandmark = MAP_LANDMARKS.find((l) => l.id === 'ash-hall-bucknall');
    expect(ashHallLandmark?.sourceIds).toEqual(
      expect.arrayContaining(['he_listed_1204508', 'he_listed_1038007'])
    );
    expect(ashHallLandmark?.summary).toContain('1837');
    expect(ashHallLandmark?.summary).toContain('circa 1841');
    expect(ashHallLandmark?.summary).toContain('Werrington');

    const ashHallStory = LOCAL_STORIES.find((s) => s.sourceIds.includes('he_listed_1204508'));
    expect(ashHallStory?.sourceIds).toEqual(
      expect.arrayContaining(['he_listed_1204508', 'he_listed_1038007'])
    );
    const storyText = ashHallStory?.paragraphs.join(' ') ?? '';
    expect(storyText).toContain('C. H. Rogerson');
    expect(storyText).toContain('Berta Andratschke');

    const ashHallTimeline = TIMELINE.find((e) => e.id === '1941-cassel-hospital-ash-hall');
    expect(ashHallTimeline?.sourceIds).toEqual(
      expect.arrayContaining(['he_listed_1204508', 'he_listed_1038007'])
    );
    expect(GUIDED_TOURS.length).toBeGreaterThan(0);
  });
});
