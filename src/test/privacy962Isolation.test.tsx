import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ORIGINAL_CLIPBOARD =
  typeof navigator !== 'undefined'
    ? Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    : undefined;

afterEach(() => {
  if (typeof navigator === 'undefined') return;
  if (ORIGINAL_CLIPBOARD) {
    Object.defineProperty(navigator, 'clipboard', ORIGINAL_CLIPBOARD);
  } else {
    delete (navigator as unknown as Record<string, unknown>).clipboard;
  }
});

import {
  type createLeafletMockState,
  resetLeafletMockState,
} from '../components/HistoricMapTab.testUtils';

const leafletState = vi.hoisted(() => ({
  tileLayerInstances: [] as ReturnType<typeof createLeafletMockState>['tileLayerInstances'],
  imageOverlayInstances: [] as ReturnType<typeof createLeafletMockState>['imageOverlayInstances'],
  wmsLayerInstances: [] as ReturnType<typeof createLeafletMockState>['wmsLayerInstances'],
  markerInstances: [] as ReturnType<typeof createLeafletMockState>['markerInstances'],
  polylineInstances: [] as ReturnType<typeof createLeafletMockState>['polylineInstances'],
  mapHandlers: {} as ReturnType<typeof createLeafletMockState>['mapHandlers'],
  markerMock: vi.fn(),
  flyToMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn<() => void>(),
  getZoomMock: vi.fn(() => 16),
  latLngToContainerPointMock: vi.fn((latlng: [number, number] | { lat: number; lng: number }) => {
    const lat = Array.isArray(latlng) ? latlng[0] : latlng.lat;
    const lng = Array.isArray(latlng) ? latlng[1] : latlng.lng;
    return {
      x: Math.round((lng + 2.15276) * 50000 + 320),
      y: Math.round((53.02656 - lat) * 80000 + 240),
    };
  }),
}));

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock: buildMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return buildMock(leafletState);
});

import App from '../App';
import ExploreBelowFold from '../components/ExploreBelowFold';
import HistoricMapTab from '../components/HistoricMapTab';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import StoryReaderModal from '../components/StoryReaderModal';
import { getStorySummariesForAdventure, LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import {
  buildHashState,
  type HouseSubTabId,
  parseHashStateWithDiagnostics,
} from '../utils/hashState';
import { PUBLIC_DEFAULT_LANDMARK_ID } from '../utils/publicVisibility';

const OFFLINE_TRAIL_STATUS_STUB = {
  savedTrailCount: 0,
  savingTrailId: null,
  offlineError: null,
  saveTrail: vi.fn().mockResolvedValue(undefined),
  isTrailSaved: () => false,
};

describe('962 Leek Road public privacy isolation & #private/962 access', () => {
  beforeEach(() => {
    resetLeafletMockState(leafletState);
    window.history.replaceState(null, '', '/');
  });

  it('filters 962-leek-road-trent-terrace out of public Stories feed and search dynamically', async () => {
    const user = userEvent.setup();
    render(
      <ExploreBelowFold
        selectedAdventure={null}
        setSelectedAdventure={vi.fn()}
        proximityFilter="all"
        setProximityFilter={vi.fn()}
        initialQuery={null}
        focusRequestNonce={0}
        initialAdventureId={null}
        isOnline={true}
        offlineTrailStatus={OFFLINE_TRAIL_STATUS_STUB}
        onSelectTab={vi.fn()}
        isPreparingPrint={false}
        onOpenStory={vi.fn()}
      />
    );

    const storyCards = screen.getAllByTestId(/^story-card-/);
    expect(storyCards).toHaveLength(LOCAL_STORY_SUMMARIES.length - 1);
    expect(screen.queryByTestId('story-card-962-leek-road-trent-terrace')).toBeNull();

    const searchInput = screen.getByPlaceholderText(/Search stories/i);
    await user.type(searchInput, '962 Leek Road');
    expect(screen.queryByTestId('story-card-962-leek-road-trent-terrace')).toBeNull();
  });

  it('defaults LookAroundYouPanel to a public anchor, hides 962 / Trent Terrace publicly, and excludes 962 story from nearby hits', () => {
    render(<LookAroundYouPanel onOpenStory={vi.fn()} onShowOnMap={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /962 \/ Trent Terrace/i })).toBeNull();
    expect(screen.queryByTestId('look-around-card-962-leek-road-trent-terrace')).toBeNull();

    const publicDefaultBtn = screen.getByRole('button', { name: /Bucknall Village/i });
    expect(publicDefaultBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('opens public Map on a public corridor landmark with terrace outline off, no 962 Target legend badge, no 6 private pins, and neutral aria-label', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('aria-label')).not.toMatch(/962 Leek Road/i);
    expect(mapCanvas.getAttribute('aria-label')).toMatch(/Bucknall and Leek Road/i);

    const legend = screen.getByTestId('historic-map-legend');
    expect(within(legend).queryByText(/962 Target/i)).toBeNull();
    expect(within(legend).getByText(/Core Landmark/i)).toBeTruthy();

    // Terrace outline polylines must not draw publicly by default
    expect(leafletState.polylineInstances).toHaveLength(0);

    // None of the 6 private 962/Trent Terrace landmarks should render as markers publicly
    const privateTitles = [
      '962 Leek Road',
      '956 Leek Road',
      '1018 Leek Road',
      'Bentley 1964 Front',
      'Bentley 1964 Rear',
      'MRA Shallow Workings',
    ];
    for (const marker of leafletState.markerInstances) {
      const label = marker.element.getAttribute('aria-label') ?? '';
      for (const title of privateTitles) {
        expect(label).not.toContain(title);
      }
    }

    // Default selected landmark in right rail is the public corridor landmark, not 962
    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(inspector.textContent).not.toContain('962 Leek Road (Bay 13');
    expect(inspector.textContent).toMatch(/Bucknall & Northwood/i);
    expect(PUBLIC_DEFAULT_LANDMARK_ID).toBe('bucknall-northwood-station');
  });

  it('retains full 962 pins, terrace outlines, and 962 Target legend badge when includePrivate962 is enabled', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} includePrivate962 />);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('aria-label')).toMatch(/962 Leek Road/i);

    const legend = screen.getByTestId('historic-map-legend');
    expect(within(legend).getByText(/962 Target/i)).toBeTruthy();

    // Trent Terrace south + north polylines draw in private mode by default
    expect(leafletState.polylineInstances.length).toBeGreaterThanOrEqual(2);
  });

  it('preserves full owner access on unlisted #private/962 route', async () => {
    window.history.replaceState(null, '', '/#private/962');
    render(<App />);

    const banner = await screen.findByTestId('private-archive-banner');
    expect(banner.textContent).toContain('962 Leek Road');
    expect(banner.textContent).toContain('Trent Terrace');
  });

  it('renders zero Inspect in Sources buttons in public #story=monks-of-hulton-abbey Archive sources while keeping external, Wayback, copy, and inline note controls working', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    window.history.replaceState(null, '', '/#story=monks-of-hulton-abbey');
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 10000 });
    expect(screen.queryByTestId('private-archive-banner')).toBeNull();

    const details = dialog.querySelector('details');
    expect(details).toBeTruthy();
    if (details) {
      details.open = true;
      fireEvent(details, new Event('toggle'));
    }

    // External citation links resolve inside Archive sources
    const externalLinks = await within(dialog).findAllByRole(
      'link',
      { name: /\(opens in new tab\)/i },
      { timeout: 10000 }
    );
    expect(externalLinks.length).toBeGreaterThan(0);

    // Zero private "Inspect ... in Sources" buttons in public story reader
    expect(
      within(dialog).queryAllByRole('button', { name: /Inspect .* in Sources/i })
    ).toHaveLength(0);

    // Wayback archived copy links remain available where captured
    await waitFor(() => {
      const archivedLinks = within(dialog).queryAllByRole('link', { name: /Archived copy of/i });
      expect(archivedLinks.length).toBeGreaterThan(0);
    });

    // Copy citation button works in place without closing the modal or changing hash
    const hashBefore = window.location.hash;
    const copyBtns = within(dialog).getAllByRole('button', { name: /Copy citation for/i });
    expect(copyBtns.length).toBeGreaterThan(0);
    await user.click(copyBtns[0]);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });

    // Inline Note toggle reveals repository/reference details without closing modal or leaking #private/962
    const noteBtns = within(dialog).getAllByRole('button', { name: /Show verification note for/i });
    expect(noteBtns.length).toBeGreaterThan(0);
    await user.click(noteBtns[0]);
    expect(within(dialog).getAllByRole('note').length).toBeGreaterThan(0);

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(window.location.hash).toBe(hashBefore);
    expect(screen.queryByTestId('private-archive-banner')).toBeNull();
  });

  it('renders zero Inspect in Sources buttons in public Map HistoricMapRightRail citations', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=map');
    render(<App />);

    const inspector = await screen.findByRole(
      'complementary',
      { name: 'Selected map landmark details' },
      { timeout: 10000 }
    );
    expect(screen.queryByTestId('private-archive-banner')).toBeNull();

    // Open the landmark inspector Sources sub-panel
    const sourcesTab = await within(inspector).findByRole('tab', { name: /Sources/i });
    await user.click(sourcesTab);

    // Wait for landmark citations to render in the public inspector
    await waitFor(() => {
      expect(
        within(inspector).queryAllByRole('button', { name: /Copy citation for/i }).length
      ).toBeGreaterThan(0);
    });

    expect(
      within(inspector).queryAllByRole('button', { name: /Inspect .* in Sources/i })
    ).toHaveLength(0);
  });

  it('retains Inspect in Sources navigation inside #private/962 and serializes #private/962/sources', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#private/962');
    render(<App />);

    const toggles = await screen.findAllByTestId(
      'citation-disclosure-toggle',
      {},
      { timeout: 10000 }
    );
    await user.click(toggles[0]);

    const inspectBtns = await screen.findAllByRole(
      'button',
      { name: /Inspect .* in Sources/i },
      { timeout: 10000 }
    );
    expect(inspectBtns.length).toBeGreaterThan(0);
    await user.click(inspectBtns[0]);

    expect(
      await screen.findByRole('heading', { level: 2, name: /Sources & Repositories/i })
    ).toBeTruthy();
    expect(window.location.hash).toMatch(/^#private\/962\/sources\?item=source-/);
  });

  it('serializes all private house subtabs under #private/962 while keeping legacy #tab=<subtab> bookmarks backwards-compatible', () => {
    const subtabs: HouseSubTabId[] = [
      'overview',
      'terrace',
      'residents',
      'gallery',
      'timeline',
      'prices',
      'checklist',
      'sources',
    ];

    for (const subtab of subtabs) {
      const bareHash = buildHashState({ tab: subtab, cat: 'All', img: null });
      const expectedBare = subtab === 'overview' ? '#private/962' : `#private/962/${subtab}`;
      expect(bareHash).toBe(expectedBare);

      const parsedBare = parseHashStateWithDiagnostics(bareHash);
      expect(parsedBare.state.tab).toBe(subtab);
      expect(parsedBare.diagnostics).toEqual([]);

      const withItem = buildHashState({
        tab: subtab,
        cat: 'All',
        img: null,
        item: 'test-item-1',
      });
      expect(withItem).toBe(`${expectedBare}?item=test-item-1`);
      const parsedWithItem = parseHashStateWithDiagnostics(withItem);
      expect(parsedWithItem.state.tab).toBe(subtab);
      expect(parsedWithItem.state.item).toBe('test-item-1');
      expect(parsedWithItem.diagnostics).toEqual([]);

      // Legacy #tab=<subtab> bookmarks still parse cleanly with zero diagnostics
      const legacyParsed = parseHashStateWithDiagnostics(`#tab=${subtab}&item=test-item-1`);
      expect(legacyParsed.state.tab).toBe(subtab);
      expect(legacyParsed.state.item).toBe('test-item-1');
      expect(legacyParsed.diagnostics).toEqual([]);
    }
  });

  it('blocks public #story=962-leek-road-trent-terrace deep links, clears story from hash, and shows neutral not-found notice without leaking #private/962', async () => {
    window.history.replaceState(null, '', '/#story=962-leek-road-trent-terrace');
    render(<App />);

    const notice = await screen.findByText(
      /That story could not be found in the archive/i,
      {},
      { timeout: 10000 }
    );
    expect(notice.textContent).not.toMatch(/#private\/962|Trent Terrace|962 Leek Road/i);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.location.hash).not.toContain('962-leek-road-trent-terrace');
  });

  it('excludes 962-leek-road-trent-terrace from public #story=steam-trains-down-the-road trains-canal trail count', async () => {
    const publicTrainsCount = getStorySummariesForAdventure('trains-canal').filter(
      (s) => s.id !== '962-leek-road-trent-terrace'
    ).length;

    window.history.replaceState(null, '', '/#story=steam-trains-down-the-road');
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 10000 });
    await waitFor(() => {
      expect(dialog.textContent).toMatch(new RegExp(`1\\s*(?:of|/)\\s*${publicTrainsCount}`));
    });
    expect(dialog.textContent).not.toMatch(/962 Leek Road|Trent Terrace/i);
  });

  it('opens #private/962?story=962-leek-road-trent-terrace cleanly for the owner', async () => {
    window.history.replaceState(null, '', '/#private/962?story=962-leek-road-trent-terrace');
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 10000 });
    expect(dialog.textContent).toMatch(/962 Leek Road|Trent Terrace/i);
    expect(await screen.findByTestId('private-archive-banner')).toBeTruthy();
  });

  it('excludes 962-leek-road-trent-terrace from StoryReaderModal fallback list when includePrivate962 is omitted', async () => {
    render(
      <StoryReaderModal
        storyId="steam-trains-down-the-road"
        onNavigateId={vi.fn()}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const dialog = await screen.findByRole('dialog', {}, { timeout: 10000 });
    const expectedPublicCount = LOCAL_STORY_SUMMARIES.length - 1;
    await waitFor(() => {
      expect(dialog.textContent).toMatch(new RegExp(`of\\s*${expectedPublicCount}`));
    });
  });
});
