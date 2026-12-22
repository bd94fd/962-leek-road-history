import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import ChecklistTab from '../components/ChecklistTab';
import GalleryView from '../components/GalleryView';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import OverviewTab from '../components/OverviewTab';
import { PrintModeContext } from '../components/PrintModeContext';
import TerraceTab from '../components/TerraceTab';
import TimelineTab from '../components/TimelineTab';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GUIDED_TOURS } from '../data/mapData';
import { AUDIT_CORRECTIONS, GEOLOGY_SOURCE_IDS, KEY_FACTS, VIDEOS } from '../data/overviewData';
import { OVERVIEW_SOURCES } from '../data/overviewSources';
import { SOURCES } from '../data/sources';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import { searchArchive } from '../utils/archiveSearch';
import { matchesGalleryEra, sortGalleryItems } from '../utils/galleryFilters';
import { buildHashState, DEFAULT_HISTORIC_OPACITY, parseHashState } from '../utils/hashState';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('Wave 1 — Area 2: Overview geology, flood & planning citations', () => {
  it('resolves every Overview source ID in OVERVIEW_SOURCES without duplicates in SOURCES', () => {
    const overviewReferencedIds = new Set([
      ...KEY_FACTS.flatMap((fact) => fact.sourceIds),
      ...AUDIT_CORRECTIONS.flatMap((item) => item.sourceIds),
      ...VIDEOS.flatMap((video) => video.sourceIds ?? []),
      ...GEOLOGY_SOURCE_IDS,
    ]);

    const overviewSourceMap: Record<string, { label: string }> = OVERVIEW_SOURCES;
    for (const id of overviewReferencedIds) {
      expect(overviewSourceMap[id], `Missing ${id} from OVERVIEW_SOURCES`).toBeDefined();
      expect(SOURCES[id], `${id} should be merged into SOURCES via spread`).toBeDefined();
    }

    expect(GEOLOGY_SOURCE_IDS).toHaveLength(13);
    for (const restoredId of [
      'ea_station_4040',
      'ea_flood_alert_033waf309',
      'planning_stoke_aqma_35060',
      'bgs_boreholes_1971_cromer',
      'bgs_boreholes_1973_leek_rd',
      'bgs_boreholes_1974_sewer',
      'bgs_boreholes_1981_1044',
      'planning_caldon_conservation_21',
    ] as const) {
      expect(GEOLOGY_SOURCE_IDS).toContain(restoredId);
      expect(OVERVIEW_SOURCES[restoredId]).toBeDefined();
    }
  });

  it('renders all 13 geology, flood and planning citations in OverviewTab without drops', async () => {
    const user = userEvent.setup();
    render(<OverviewTab onSelectImage={vi.fn()} />);

    const heading = screen.getByRole('heading', {
      name: /Geology, Mining & Environmental Context/i,
    });
    const section = heading.closest('div.bg-white') ?? heading.parentElement?.parentElement;
    expect(section).toBeTruthy();

    await user.click(
      within(section as HTMLElement).getByRole('button', { name: /13 sources · 13 Official/i })
    );
    await user.click(
      within(section as HTMLElement).getByRole('button', { name: /Show all 13 sources/i })
    );

    const overviewSourceMap: Record<string, { label: string }> = OVERVIEW_SOURCES;
    for (const id of GEOLOGY_SOURCE_IDS) {
      const source = overviewSourceMap[id];
      expect(source, `Missing ${id} in OVERVIEW_SOURCES`).toBeDefined();
      expect(
        within(section as HTMLElement).getAllByRole('link', {
          name: new RegExp(source.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
        }).length,
        `Expected citation link for ${id} (${source.label})`
      ).toBeGreaterThan(0);
    }
  });
});

describe('Wave 1 — Area 3: Zero idle print prefetch & Print Dossier completeness', () => {
  it('does not schedule requestIdleCallback or a 2500ms idle prefetch timer on initial / mount', () => {
    const ricSpy = vi.fn(() => 1);
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout');
    vi.stubGlobal('requestIdleCallback', ricSpy);

    try {
      render(<App />);
      expect(ricSpy).not.toHaveBeenCalled();
      const has2500Timer = setTimeoutSpy.mock.calls.some(([, delay]) => delay === 2500);
      expect(has2500Timer).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders all gallery plates eagerly in print mode when category is All', () => {
    const removedGallery = GALLERY_ITEMS.splice(30);
    try {
      render(
        <PrintModeContext value={true}>
          <GalleryView category="All" onCategoryChange={vi.fn()} onSelectImage={vi.fn()} />
        </PrintModeContext>
      );

      const figures = screen.getAllByRole('figure');
      expect(figures).toHaveLength(30);
      for (const fig of figures.slice(0, 10)) {
        const img = fig.querySelector('img');
        expect(img?.getAttribute('loading')).toBe('eager');
      }
      expect(screen.queryByRole('button', { name: /Show 24 more/i })).toBeNull();
    } finally {
      GALLERY_ITEMS.push(...removedGallery);
    }
  });

  it('opens all timeline citation details elements in print mode', () => {
    const { container } = render(
      <PrintModeContext value={true}>
        <TimelineTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );

    const detailsElements = [...container.querySelectorAll('details')];
    expect(detailsElements).toHaveLength(TIMELINE.length);
    for (const details of detailsElements) {
      expect(details.hasAttribute('open')).toBe(true);
    }
  });

  it('marks the Archive Research Queue as print-hidden in ChecklistTab', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);
    await user.click(screen.getByRole('tab', { name: /Archive Research Queue/i }));
    const quarantineHeading = screen.getByRole('heading', {
      name: /Archive Research Queue/i,
    });
    const printHiddenAncestor = quarantineHeading.closest('.print-hidden');
    expect(printHiddenAncestor).toBeTruthy();
  });

  it('renders all 41 Trent Terrace bays in a print-mode ledger table in TerraceTab', () => {
    render(
      <PrintModeContext value={true}>
        <TerraceTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );
    const ledgerRegion = screen.getByRole('region', {
      name: /Complete 41-Bay Trent Terrace Ledger/i,
    });
    const table = within(ledgerRegion).getByRole('table');
    const rows = within(table).getAllByRole('row');
    // 1 header row + 41 house rows
    expect(rows).toHaveLength(TERRACE_BAYS.length + 1);
    expect(within(table).getByText(/^938 \/ 938a Leek Road$/)).toBeTruthy();
    expect(within(table).getByText(/^962 Leek Road/)).toBeTruthy();
    expect(within(table).getByText(/^1018 Leek Road$/)).toBeTruthy();
  });
});

describe('Wave 1 — Area 4: Guided Tour 1-indexed deep links, Georgian era & URL hash preservation', () => {
  it('emits 1-indexed tourStep matching guided tour stop stepNumber in archiveSearch', () => {
    const guidedTourStops = GUIDED_TOURS[0].stops;
    const firstStop = guidedTourStops[0];
    const lastStop = guidedTourStops[guidedTourStops.length - 1];

    const firstHits = searchArchive(firstStop.title)
      .flatMap((g) => g.hits)
      .filter((r) => r.section === 'Map · Guided Tours' && r.tourStep !== undefined);
    expect(firstHits.length).toBeGreaterThan(0);
    expect(firstHits[0].tourStep).toBe(firstStop.stepNumber);
    expect(firstHits[0].tourStep).toBe(1);

    const lastHits = searchArchive(lastStop.title)
      .flatMap((g) => g.hits)
      .filter((r) => r.section === 'Map · Guided Tours' && r.tourStep !== undefined);
    expect(lastHits.length).toBeGreaterThan(0);
    expect(lastHits[0].tourStep).toBe(lastStop.stepNumber);
    expect(lastHits[0].tourStep).toBe(guidedTourStops.length);
  });

  it('supports Georgian era and DEFAULT_HISTORIC_OPACITY (65) in hashState round-trips', () => {
    expect(DEFAULT_HISTORIC_OPACITY).toBe(65);

    const parsedGeorgian = parseHashState('#tab=timeline&era=Georgian');
    expect(parsedGeorgian.tab).toBe('timeline');
    expect(parsedGeorgian.era).toBe('Georgian');

    const builtGeorgian = buildHashState({
      tab: 'timeline',
      cat: 'All',
      img: null,
      era: 'Georgian',
    });
    expect(builtGeorgian).toBe('#private/962/timeline?era=Georgian');

    // Default opacity 65 is omitted from hash; non-default 80 is serialized
    const builtDefaultOpacity = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: { opacity: DEFAULT_HISTORIC_OPACITY },
    });
    expect(builtDefaultOpacity).toBe('#tab=map');

    const builtCustomOpacity = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: { opacity: 80 },
    });
    expect(builtCustomOpacity).toContain('opacity=80');
  });

  it('preserves selectedEra in TimelineTab while typing in #timeline-search', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onSelectImage={vi.fn()} selectedEra="Georgian" onEraChange={vi.fn()} />);

    const georgianBtn = screen.getByRole('button', { name: /^Georgian \(/i });
    expect(georgianBtn.getAttribute('aria-pressed')).toBe('true');

    const searchInput = screen.getByLabelText(/Filter timeline events/i);
    await user.type(searchInput, 'Caldon');

    expect(georgianBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('preserves active URL hash parameters across Lightbox open/close and Story Reader Show on Map commits one history entry', async () => {
    const user = userEvent.setup();
    window.history.replaceState(
      null,
      '',
      '/#tab=gallery&cat=Historic+Photographs&sort=date-asc&geo=1'
    );

    render(<App />);
    await screen.findByRole('button', { name: /Historic Photographs \(/i });

    const firstCardBtn = screen.getAllByRole('figure')[0].querySelector('button');
    expect(firstCardBtn).toBeTruthy();
    await user.click(firstCardBtn as HTMLButtonElement);
    await screen.findByRole('button', { name: 'Close lightbox' }, { timeout: 10000 });

    expect(window.location.hash).toContain('#private/962/gallery');
    expect(window.location.hash).toContain('cat=Historic+Photographs');
    expect(window.location.hash).toContain('sort=date-asc');
    expect(window.location.hash).toContain('geo=1');
    expect(window.location.hash).toContain('img=');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Close lightbox' })).toBeNull();
    });
    expect(window.location.hash).toContain('cat=Historic+Photographs');
    expect(window.location.hash).toContain('sort=date-asc');
    expect(window.location.hash).toContain('geo=1');
    expect(window.location.hash).not.toContain('img=');

    // Atomic gallery filter reset via empty-filter state
    const gallerySearch = screen.getByLabelText(/Search gallery captions/i);
    fireEvent.change(gallerySearch, { target: { value: 'zzzz-no-match' } });
    await user.click(screen.getByRole('button', { name: /Reset gallery filters/i }));
    await waitFor(() => {
      expect(window.location.hash).toBe('#private/962/gallery');
    });

    // Story Reader -> Show on Map should commit a single history pushState entry
    const pushStateSpy = vi.spyOn(window.history, 'pushState');
    await user.click(screen.getByRole('tab', { name: /^Stories$/i }));
    const readStoryBtn = (await screen.findAllByRole('button', { name: /Read story/i }))[0];
    await user.click(readStoryBtn);
    const showOnMapBtn = await screen.findByTestId('story-explore-year-map-btn');

    pushStateSpy.mockClear();
    await user.click(showOnMapBtn);

    await waitFor(() => {
      expect(window.location.hash).toContain('tab=map');
    });
    expect(pushStateSpy).toHaveBeenCalledTimes(1);
    expect(window.location.hash).not.toContain('story=');
  });
});

describe('Wave 1 — Area 5: Curated & paginated Gallery, era facets, CC BY 4.0 & 44px mobile targets', () => {
  it('curates 1964 Bert Bentley street photographs ahead of epc_962_leek_road.png in default sort', () => {
    const sorted = sortGalleryItems(GALLERY_ITEMS, 'archive');
    expect(sorted[0].file).toBe('pasttrack_1964_trent_terrace_front.png');
    expect(sorted[1].file).toBe('pasttrack_1964_trent_terrace_rear.png');
    expect(sorted[2].file).toBe('pasttrack_1964_bucknall_park_view.png');
    expect(sorted[3].file).toBe('pasttrack_1964_bowling_greens_terrace.png');

    const epcIndex = sorted.findIndex((item) => item.file === 'epc_962_leek_road.png');
    expect(epcIndex).toBeGreaterThan(3);
  });

  it('paginates GalleryView in 24-card steps while passing full filteredGallery to onSelectImage', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    render(<GalleryView onSelectImage={onSelectImage} />);

    expect(screen.getAllByRole('figure')).toHaveLength(24);

    // Clicking first card passes all filtered items to Lightbox
    const firstBtn = screen.getAllByRole('figure')[0].querySelector('button');
    await user.click(firstBtn as HTMLButtonElement);
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][1]).toHaveLength(GALLERY_ITEMS.length);

    // Show 24 more -> 48
    await user.click(screen.getByRole('button', { name: /Show 24 more/i }));
    expect(screen.getAllByRole('figure')).toHaveLength(48);

    // Era facet inside Filters & sort popover resets pagination back to <= 24 and combines with category
    await user.click(screen.getByRole('button', { name: /Historic Photographs \(/i }));
    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));
    await user.click(screen.getByRole('button', { name: /1950s-1960s/i }));
    const expectedCombined = GALLERY_ITEMS.filter(
      (item) =>
        item.category === 'Historic Photographs' && matchesGalleryEra(item.date, '1950s-1960s')
    );
    expect(expectedCombined.length).toBeGreaterThan(0);
    expect(screen.getAllByRole('figure')).toHaveLength(Math.min(expectedCombined.length, 24));
  });

  it('uses 44px mobile touch targets on card buttons and scroll chevrons', () => {
    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    const mapBtn = screen.getAllByRole('button', { name: /^View on map$/i })[0];
    expect(mapBtn.className).toContain('min-h-[44px]');
    expect(mapBtn.className).toContain('sm:min-h-[30px]');

    const compareBtn = screen.getAllByRole('button', { name: /^Compare$/i })[0];
    expect(compareBtn.className).toContain('min-h-[44px]');
    expect(compareBtn.className).toContain('sm:min-h-[30px]');

    cleanup();
    const { container } = render(
      <HorizontalScrollStrip mobileControls="flanking" nudgeLabel="categories">
        <div>Item 1</div>
        <div>Item 2</div>
      </HorizontalScrollStrip>
    );
    const scroller = container.querySelector('.overflow-x-auto') as HTMLDivElement;
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 600 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 200 });
    Object.defineProperty(scroller, 'scrollLeft', { configurable: true, value: 100 });
    fireEvent.scroll(scroller);

    const leftChevron = screen.getByRole('button', { name: /Scroll categories left/i });
    const rightChevron = screen.getByRole('button', { name: /Scroll categories right/i });
    expect(leftChevron.className).toContain('w-11');
    expect(leftChevron.className).toContain('h-11');
    expect(rightChevron.className).toContain('w-11');
    expect(rightChevron.className).toContain('h-11');
  });
});
