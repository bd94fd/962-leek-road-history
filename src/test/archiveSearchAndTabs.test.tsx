import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

vi.mock('../data/sources', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../data/sources')>();
  const { OVERVIEW_SOURCES } = await import('../data/overviewSources');
  const sliced: Record<string, (typeof actual.SOURCES)[keyof typeof actual.SOURCES]> = {
    ...OVERVIEW_SOURCES,
  };
  if ('tna_1911_census_rg14' in actual.SOURCES) {
    sliced.tna_1911_census_rg14 = actual.SOURCES.tna_1911_census_rg14;
  }
  let extra = 0;
  for (const [id, record] of Object.entries(actual.SOURCES)) {
    if (id in sliced) continue;
    sliced[id] = record;
    extra += 1;
    if (extra >= 30) break;
  }
  return { ...actual, SOURCES: sliced };
});

import App from '../App';
import ArchiveSearchPopover from '../components/ArchiveSearchPopover';
import { CHECKLIST } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { MAP_LANDMARKS } from '../data/mapData';
import { VIDEOS } from '../data/overviewData';
import { TERRACE_EPC_ONLY } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import { TIMELINE } from '../data/timelineData';
import { searchArchive } from '../utils/archiveSearch';
import { buildHashState, parseHashState } from '../utils/hashState';

function must<T>(value: T | null | undefined, label = 'value'): T {
  if (value === null || value === undefined) {
    throw new Error(`Expected ${label} to be defined`);
  }
  return value;
}

describe('962 Leek Road House History Archive — Archive search & tab workflow tests', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/#private/962');
    localStorage.clear();
  });

  it('supports unified cross-archive search and per-section filters & numeric sorting', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Unified header search for "Timmis" returns grouped matches across Timeline, Residents, Sold Prices, Gallery
    const globalSearch = screen.getByLabelText('Search entire archive');
    await user.type(globalSearch, 'Timmis');
    const resultsListbox = await screen.findByRole(
      'listbox',
      { name: 'Archive search results' },
      { timeout: 5000 }
    );
    expect(await within(resultsListbox).findByText('Timeline')).toBeTruthy();
    expect(within(resultsListbox).getByText('962 & Archive · Residents')).toBeTruthy();
    expect(within(resultsListbox).getByText('962 & Archive · Sold Prices')).toBeTruthy();
    expect(within(resultsListbox).getByText('Pictures')).toBeTruthy();

    // Selecting a Timeline hit jumps straight to Timeline tab and highlights the record
    await user.click(
      within(resultsListbox).getByRole('option', {
        name: /Resident G\. J\. Timmis Serves as Lord Mayor/i,
      })
    );
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Chronological History: Deep Time–2026' },
        { timeout: 10000 }
      )
    ).toBeTruthy();

    // Timeline era filter & keyword search
    const edwardianCount = TIMELINE.filter((ev) => ev.era === 'Edwardian & WWI').length;
    expect(TIMELINE.length).toBeGreaterThan(0);
    expect(edwardianCount).toBeGreaterThan(0);
    const edwardianBtn = screen.getByRole('button', {
      name: new RegExp(`Edwardian & WWI \\(${edwardianCount}\\)`, 'i'),
    });
    await user.click(edwardianBtn);
    expect(edwardianBtn.getAttribute('aria-pressed')).toBe('true');
    expect(
      screen.getByText(
        new RegExp(`Showing ${edwardianCount} of ${TIMELINE.length} chronological entries`, 'i')
      )
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /WWI National Poison Gas Cylinder Depot & Matron Ellen Payne M\.B\.E\./i,
      })
    ).toBeTruthy();

    // Inline evidence pill on Timeline opens Lightbox directly
    await user.click(screen.getByRole('button', { name: /TNA IR 132\/6\/128/i }));
    expect(await screen.findByRole('button', { name: 'Close lightbox' })).toBeTruthy();
    expect(screen.queryByText('tna_ir132_6_bucknall.png')).toBeNull();
    await user.keyboard('{Escape}');

    // Residents keyword search (under Our House)
    await user.click(await screen.findByRole('tab', { name: 'Residents' }));
    await screen.findByLabelText(/Filter residents by surname/i);
    await user.type(screen.getByLabelText(/Filter residents by surname/i), 'Cooper');
    expect(screen.getByText(/Showing 1 of 11 verified households/i)).toBeTruthy();
    expect(screen.getByText('H. F. Cooper')).toBeTruthy();

    // Sold Prices table semantics & numeric sorting (6 columns including £/m²)
    await user.click(screen.getByRole('tab', { name: 'Sold Prices' }));
    const table = await screen.findByRole('table');
    expect(table.querySelector('caption')).toBeTruthy();
    expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(6);

    const mostRecentHeaderBtn = within(table).getByRole('button', { name: /Most Recent/i });
    await user.click(mostRecentHeaderBtn);
    expect(mostRecentHeaderBtn.closest('th')?.getAttribute('aria-sort')).toBe('descending');
    // Highest sale (£112,000 at No. 978) should now be first row
    const firstRowHouse = table.querySelector('tbody tr th[scope="row"]')?.textContent?.trim();
    expect(firstRowHouse).toBe('978');
  });

  it('provides interactive Terrace bay buttons, legend, passage divider, and inline bay inspector with thumbnails', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      await screen.findByRole('tab', { name: 'Terrace (41 Bays)' }, { timeout: 5000 })
    );
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Terrace Block Geometry (21 + 20 Bays)',
      })
    ).toBeTruthy();

    // Legend & Central Passage divider
    expect(screen.getByText(/Target property \(No\. 962\)/i)).toBeTruthy();
    expect(screen.getByRole('separator', { name: /Central Passage/i })).toBeTruthy();

    // Default inspector shows No. 962
    const bay962Btn = screen.getByRole('button', { name: /^962 Leek Road, Target property/i });
    expect(bay962Btn.getAttribute('aria-pressed')).toBe('true');
    expect(bay962Btn.hasAttribute('aria-label')).toBe(false);
    expect(
      screen.getByRole('heading', { level: 3, name: /962 Leek Road \(Target Property\)/i })
    ).toBeTruthy();

    // Clicking bay 938/a normalizes lookup to 938 sales record
    const bay938Btn = screen.getByRole('button', { name: /^938\/a \(No\. 938\/938a\)/i });
    await user.click(bay938Btn);
    expect(bay938Btn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(/Bay 1 corner florist shop/i)).toBeTruthy();

    // Clicking bay 956 shows sales data & clickable thumbnails that open lightbox
    const bay956Btn = screen.getByRole('button', { name: /^956 Leek Road, Comparable/i });
    await user.click(bay956Btn);
    expect(screen.getByText(/Linked Archival Plates for No\. 956/i)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /956 Leek Road agent floorplan/i }));
    expect(
      await screen.findByRole('button', { name: 'Close lightbox' }, { timeout: 5000 })
    ).toBeTruthy();
    expect(screen.queryByText('floorplan_956_cellar.png')).toBeNull();
    await user.keyboard('{Escape}');

    // Clicking an EPC-only bay (942) shows structured EPC record and None since 1995
    const bay942Btn = screen.getByRole('button', { name: /^942 Leek Road, EPC-only bay/i });
    await user.click(bay942Btn);
    expect(screen.getByText('None since 1995')).toBeTruthy();
    expect(screen.getByText('0532-8320-1209-0431-1296')).toBeTruthy();

    // Clicking an unrecorded bay (946) shows concise archival fallback
    const bay946Btn = screen.getByRole('button', { name: /^946 Leek Road, Standard terrace bay/i });
    await user.click(bay946Btn);
    expect(
      screen.getByText(/No individual HM Land Registry comparable record is logged/i)
    ).toBeTruthy();
  });

  it('toggles Archive Checklist items with WCAG AA full-opacity contrast, status filters, and localStorage persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(await screen.findByRole('tab', { name: 'Checklist' }, { timeout: 5000 }));
    expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();

    const firstItemCheckbox = screen.getByRole('checkbox', {
      name: /Order TNA 1910 Valuation Survey/i,
    });
    expect(firstItemCheckbox.getAttribute('aria-checked')).toBe('false');

    await user.click(firstItemCheckbox);
    expect(firstItemCheckbox.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

    // Completed card must NOT use opacity-75 dimming and uses high-contrast solid parchment + brick left bar
    const completedCard = must(
      firstItemCheckbox.closest('[data-completed="true"]'),
      'completedCard'
    );
    expect(completedCard.className).not.toContain('opacity-75');
    expect(completedCard.className).toContain('bg-surface-muted');
    expect(completedCard.className).toContain('border-l-potteries-brick');

    // Status filter: Completed shows 1, Remaining shows N-1
    await user.click(screen.getByRole('button', { name: 'Completed (1)' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: `Remaining (${CHECKLIST.length - 1})` }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(CHECKLIST.length - 1);
    await user.click(screen.getByRole('button', { name: `All (${CHECKLIST.length})` }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(CHECKLIST.length);

    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '{}')).toEqual({
      version: 2,
      doneIds: [CHECKLIST[0].id],
      notes: {},
    });

    // Unmount and re-mount to verify localStorage rehydration
    unmount();
    render(<App />);
    await user.click(await screen.findByRole('tab', { name: 'Checklist' }, { timeout: 5000 }));
    expect(await screen.findByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();

    // Toggle back to 0
    await user.click(screen.getByRole('checkbox', { name: /Order TNA 1910 Valuation Survey/i }));
    expect(screen.getByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('leek962-checklist') ?? '{}')).toEqual({
      version: 2,
      doneIds: [],
      notes: {},
    });
  });

  it.each(['{bad', '{}', 'null'])(
    'recovers safely from corrupted or non-array localStorage value %s',
    async (badValue) => {
      localStorage.setItem('leek962-checklist', badValue);
      const user = userEvent.setup();
      render(<App />);

      await user.click(await screen.findByRole('tab', { name: 'Checklist' }, { timeout: 5000 }));
      expect(await screen.findByText(`0 / ${CHECKLIST.length} completed`)).toBeTruthy();
      for (const item of CHECKLIST) {
        expect(screen.getByText(item.title)).toBeTruthy();
      }
    }
  );

  it('renders 994 official EPC, Expired badges in PricesTab and TerraceTab, and supports filtering by expired status', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('tab', { name: 'Sold Prices' }, { timeout: 5000 }));
    const table = await screen.findByRole('table');

    // 994 row renders 76 m², E (53), Expired badge, and direct epc_994 link
    const row994Header = within(table).getByRole('rowheader', { name: '994' });
    const row994 = must(row994Header.closest('tr'), 'row994');
    expect(row994.textContent).toContain('76 m²');
    expect(row994.textContent).toContain('E (53)');
    expect(row994.textContent).toContain('Expired (7 May 2022)');
    await user.click(within(row994).getByTestId('citation-disclosure-toggle'));
    const epc994Link = within(row994).getByRole('link', {
      name: /994 Leek Road EPC \(2478-7067-6214-9172-8980, expired\)/i,
    });
    expect(epc994Link.getAttribute('href')).toBe(
      'https://find-energy-certificate.service.gov.uk/energy-certificate/2478-7067-6214-9172-8980'
    );

    // 958 and 1012 have no EPC and must not display an Expired badge
    const row958 = must(
      within(table).getByRole('rowheader', { name: '958' }).closest('tr'),
      'row958'
    );
    expect(row958.textContent).toContain('No EPC · —');
    expect(row958.textContent).not.toContain('Expired');

    const row1012 = must(
      within(table).getByRole('rowheader', { name: '1012' }).closest('tr'),
      'row1012'
    );
    expect(row1012.textContent).toContain('No EPC · —');
    expect(row1012.textContent).toContain('26 Jun 1998 (£29,000)');
    expect(row1012.textContent).not.toContain('Expired');

    // Newly restored HMLR rows (990, 996, 1000) and EPC-only census note (942, 1004)
    expect(
      within(table).getByRole('rowheader', { name: '990' }).closest('tr')?.textContent
    ).toContain('75 m²');
    expect(
      within(table).getByRole('rowheader', { name: '996' }).closest('tr')?.textContent
    ).toContain('C (69)');
    expect(
      within(table).getByRole('rowheader', { name: '1000' }).closest('tr')?.textContent
    ).toContain('D (60)');
    expect(screen.getByText(/EPC-only terrace houses \(zero HMLR sales\)/i)).toBeTruthy();
    expect(screen.getAllByText(/0532-8320-1209-0431-1296/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/9537-2724-3200-0227-5206/).length).toBeGreaterThan(0);

    // Filtering by "expired" matches all 8 expired TERRACE_SALES rows (940, 968, 972, 978, 982, 994, 996, 1000) plus 1018 (notes mention prior 2013 expired EPC)
    await user.type(screen.getByLabelText(/Filter sold prices/i), 'expired');
    const filteredRows = [...table.querySelectorAll('tbody tr')];
    const filteredHouseNos = filteredRows.map((r) =>
      r.querySelector('th[scope="row"]')?.textContent?.trim()
    );
    for (const houseNo of ['940', '968', '972', '978', '982', '994', '996', '1000']) {
      expect(filteredHouseNos).toContain(houseNo);
      const row = must(
        within(table).getByRole('rowheader', { name: houseNo }).closest('tr'),
        'row'
      );
      expect(row.textContent).toContain('Expired');
    }
    const row1018 = must(
      within(table).getByRole('rowheader', { name: '1018' }).closest('tr'),
      'row1018'
    );
    expect(row1018.querySelector('td')?.textContent).not.toContain('Expired');

    // Terrace bay inspector also renders Expired badge for No. 994
    await user.click(screen.getByRole('tab', { name: 'Terrace (41 Bays)' }));
    const bay994Btn = await screen.findByRole('button', { name: /^994 Leek Road, Comparable/i });
    await user.click(bay994Btn);
    const inspector = screen.getByLabelText('Selected terrace bay inspector');
    expect(inspector.textContent).toContain('E (53)');
    expect(inspector.textContent).toContain('Expired (7 May 2022)');
  });

  it('surfaces Primary/Official/Secondary tier badges, keyboard-accessible caveat disclosures, print-expanded footnotes, and VIDEOS citations', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=overview');
    render(<App />);

    // Tier labels render on Overview citations (expand first collapsible disclosure bar)
    const disclosureToggles = await screen.findAllByTestId(
      'citation-disclosure-toggle',
      {},
      { timeout: 5000 }
    );
    for (const toggle of disclosureToggles.slice(0, 3)) {
      await user.click(toggle);
    }
    expect((await screen.findAllByText('Primary', {}, { timeout: 5000 })).length).toBeGreaterThan(
      0
    );
    expect(screen.getAllByText('Official').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Secondary').length).toBeGreaterThan(0);

    // All VIDEOS cards share one deduplicated portal footer listing MACE (Primary) and YouTube (Secondary)
    const filmsHeading = screen.getByRole('heading', { level: 2, name: 'Archival & Local Films' });
    const filmsSection = must(filmsHeading.closest('section'), 'filmsSection');
    const filmItems = within(filmsSection).getAllByRole('listitem');
    expect(filmItems).toHaveLength(VIDEOS.length);
    expect(filmItems.length).toBeGreaterThanOrEqual(28);
    const maceCitations = within(filmsSection).getAllByRole('link', {
      name: /Media Archive for Central England \(MACE\) \/ BFI/i,
    });
    const youtubeCitations = within(filmsSection).getAllByRole('link', {
      name: /YouTube Archival & Local Walkthrough Footage/i,
    });
    expect(maceCitations).toHaveLength(1);
    expect(youtubeCitations).toHaveLength(1);

    // No citation chip relies on hover-only title attribute for accessNote (title holds full source label for truncated chips)
    const checklistTab = await screen.findByRole('tab', { name: 'Checklist' }, { timeout: 5000 });
    await user.click(checklistTab);
    const rg14Links = await screen.findAllByRole('link', {
      name: /1911 Census of England & Wales \(RG 14/i,
    });
    expect(rg14Links[0].getAttribute('title')).toMatch(/1911 Census of England & Wales/i);
    expect(rg14Links[0].getAttribute('title')).not.toMatch(/awaiting/i);

    // Keyboard toggle (Enter / Escape) reveals and hides tna_1911_census_rg14 accessNote inline
    const rg14Toggles = screen.getAllByRole('button', {
      name: /Show verification note for 1911 Census of England & Wales \(RG 14/i,
    });
    const rg14Toggle = rg14Toggles[0];
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('false');
    expect(rg14Toggle.className).toContain('print-hidden');
    expect(screen.queryByText(/awaiting direct RG 14 piece\/schedule verification/i)).toBeNull();

    rg14Toggle.focus();
    await user.keyboard('{Enter}');
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('true');
    const noteEl = screen.getByText(/awaiting direct RG 14 piece\/schedule verification/i);
    expect(noteEl.closest('[role="note"]')).toBeTruthy();

    await user.keyboard('{Escape}');
    expect(rg14Toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText(/awaiting direct RG 14 piece\/schedule verification/i)).toBeNull();

    // Print mode automatically expands all caveats as visible footnotes
    const removedGallery = GALLERY_ITEMS.splice(30);
    try {
      act(() => {
        window.dispatchEvent(new Event('beforeprint'));
      });
      expect(
        await screen.findAllByText(
          /awaiting direct RG 14 piece\/schedule verification/i,
          {},
          { timeout: 10000 }
        )
      ).toBeTruthy();
      expect(document.querySelectorAll('[role="note"]').length).toBeGreaterThan(0);

      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });
    } finally {
      GALLERY_ITEMS.push(...removedGallery);
    }
  });

  it('enforces WAI-ARIA combobox/listbox semantics and Ctrl+K / Cmd+K shortcut without bare slash outside editable inputs', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    expect(searchInput.getAttribute('aria-expanded')).toBe('false');
    expect(searchInput.getAttribute('aria-autocomplete')).toBe('list');
    expect(searchInput.hasAttribute('aria-controls')).toBe(false);
    expect(searchInput.getAttribute('placeholder')).toContain('Ctrl+K');

    // Bare '/' outside editable inputs does NOT steal focus (WCAG 2.2 SC 2.1.4)
    document.body.focus();
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).not.toBe(searchInput);

    // Ctrl+K focuses search input
    searchInput.blur();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(document.activeElement).toBe(searchInput);

    // Meta+K (Cmd+K) also focuses search input
    searchInput.blur();
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(document.activeElement).toBe(searchInput);

    // Typing opens listbox and binds aria-controls & aria-activedescendant
    await user.type(searchInput, 'Timmis');
    const listbox = await screen.findByRole(
      'listbox',
      { name: 'Archive search results' },
      { timeout: 5000 }
    );
    expect(searchInput.getAttribute('aria-expanded')).toBe('true');
    expect(searchInput.getAttribute('aria-controls')).toBe('global-archive-search-results');
    expect(await within(listbox).findByText('Timeline')).toBeTruthy();
    await waitFor(() => {
      expect(searchInput.getAttribute('aria-activedescendant')).toBe('archive-search-opt-0');
    });

    // Escape closes listbox and removes aria-controls
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
    expect(searchInput.getAttribute('aria-expanded')).toBe('false');
    expect(searchInput.hasAttribute('aria-controls')).toBe(false);
  });

  it('indexes all MAP_LANDMARKS, supports combobox keyboard navigation, and deep-links to focused records with highlight', async () => {
    // All landmarks are searchable under Historic Map
    expect(MAP_LANDMARKS.length).toBeGreaterThan(0);
    const ivyGroups = searchArchive('Ivy House');
    const mapGroup = ivyGroups.find((g) => g.section === 'Map');
    expect(mapGroup).toBeTruthy();
    expect(must(mapGroup, 'mapGroup').hits.length).toBeGreaterThan(0);

    // Hash state round-trips item and q parameters
    const hash = buildHashState({ tab: 'prices', cat: 'All', img: null, item: 'price-956' });
    expect(hash).toBe('#private/962/prices?item=price-956');
    expect(parseHashState(hash)).toMatchObject({
      tab: 'prices',
      cat: 'All',
      img: null,
      item: 'price-956',
      q: null,
      bay: null,
    });

    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, '956');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const priceOption = await within(listbox).findByRole('option', {
      name: /956 Leek Road \(.*79 m²/i,
    });

    // Keyboard navigation moves aria-activedescendant across options
    await user.keyboard('{End}');
    const allOptions = within(listbox).getAllByRole('option');
    expect(searchInput.getAttribute('aria-activedescendant')).toBe(
      allOptions[allOptions.length - 1].getAttribute('id')
    );
    await user.keyboard('{Home}');
    expect(searchInput.getAttribute('aria-activedescendant')).toBe(
      allOptions[0].getAttribute('id')
    );

    // Clicking the Sold Prices hit navigates to #private/962/prices?item=price-956 and highlights row 956
    await user.click(priceOption);
    expect(window.location.hash).toBe('#private/962/prices?item=price-956');
    const table = await screen.findByRole('table');
    const row956 = table.querySelector('tr[data-record-id="price-956"]') as HTMLElement;
    expect(row956).toBeTruthy();
    expect(row956.className).toContain('ring-potteries-brick');
    // Neighboring terrace rows remain visible
    expect(table.querySelectorAll('tbody tr').length).toBeGreaterThan(10);
    // Dismissible highlight banner clears focus
    await user.click(screen.getByRole('button', { name: 'Dismiss highlight' }));
    expect(window.location.hash).not.toContain('item=');
  });

  it('dismisses ArchiveSearch popover on Tab blur and sets tabIndex=-1 on the listbox', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, 'Timmis');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    expect(listbox.getAttribute('tabindex')).toBe('-1');

    // Tabbing from input moves through clear button and section filter chips while keeping popover open
    await user.tab();
    await user.tab();
    expect(screen.getByRole('listbox', { name: 'Archive search results' })).toBeTruthy();

    // Moving focus outside the search widget closes the popover
    searchInput.focus();
    await user.tab({ shift: true });
    expect(screen.queryByRole('listbox', { name: 'Archive search results' })).toBeNull();
  });

  it('supports 41-bay roving tabindex across Central Passage and syncs #tab=terrace&bay=... in URL hash', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '#tab=terrace&bay=978');
    render(<App />);

    const bay978 = await screen.findByRole('button', { name: /^978\b/i });
    const bay980 = screen.getByRole('button', { name: /^980\b/i });
    expect(bay978.getAttribute('aria-pressed')).toBe('true');
    expect(bay978.getAttribute('tabindex')).toBe('0');
    expect(bay980.getAttribute('tabindex')).toBe('-1');

    // ArrowRight crosses Central Passage from 978 to 980
    bay978.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(bay980);
    expect(bay980.getAttribute('tabindex')).toBe('0');
    expect(bay978.getAttribute('tabindex')).toBe('-1');
    expect(window.location.hash).toBe('#private/962/terrace?bay=980');

    // Home jumps to 938/a, End jumps to 1018
    await user.keyboard('{Home}');
    const bay938 = screen.getByRole('button', { name: /^938\/a\b/i });
    expect(document.activeElement).toBe(bay938);
    expect(window.location.hash).toBe('#private/962/terrace?bay=938%2Fa');

    await user.keyboard('{End}');
    const bay1018 = screen.getByRole('button', { name: /^1018\b/i });
    expect(document.activeElement).toBe(bay1018);
    expect(window.location.hash).toBe('#private/962/terrace?bay=1018');
  });

  it('searches Overview (CON29M) and Terrace (1004) records with focus handoff and Return to search', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('combobox', { name: 'Search entire archive' });
    await user.type(searchInput, 'CON29M');
    const listbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const miningOpt = await within(listbox).findByRole('option', {
      name: /Mining Remediation Authority \(2026\)/i,
    });
    await user.click(miningOpt);

    // Navigates to Our House Overview and displays Return to search banner
    const returnBtn = await screen.findByRole('button', { name: 'Return to search' });
    expect(returnBtn).toBeTruthy();
    await user.click(returnBtn);
    expect(document.activeElement).toBe(searchInput);

    // Search for EPC-only bay 1004 in Terrace
    await user.clear(searchInput);
    await user.type(searchInput, '1004');
    const terraceListbox = await screen.findByRole('listbox', { name: 'Archive search results' });
    const bay1004Opt = await within(terraceListbox).findByRole('option', {
      name: /No\. 1004 Leek Road\s+Northern Block/i,
    });
    await user.click(bay1004Opt);

    expect(
      await screen.findByRole('heading', { level: 3, name: /^1004 Leek Road$/i })
    ).toBeTruthy();
    expect(window.location.hash).toContain('#private/962/terrace');
    expect(window.location.hash).toContain('bay=1004');
  });

  it('hoists shared HMLR citation in Sold Prices, uses lg table breakpoint, and renders EPC-only callout', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=prices');
    render(<App />);

    await screen.findByRole('heading', {
      level: 2,
      name: '962 Leek Road — Complete 4-Sale Record',
    });

    // Shared HMLR citation is hoisted once per section (2 primary links total: 962 section + benchmark section), not repeated 27+ times
    const hmlrLinks = screen.getAllByRole('link', { name: /^HM Land Registry Price Paid Data/i });
    expect(hmlrLinks).toHaveLength(2);

    // Table switches at lg breakpoint while mobile/tablet cards hide at lg
    const table = screen.getByRole('table');
    const tableWrapper = must(table.parentElement, 'tableWrapper');
    expect(tableWrapper.className).toContain('hidden');
    expect(tableWrapper.className).toContain('lg:block');
    expect(tableWrapper.className).toContain('print:block');

    // EPC-only callout lists Nos. 942 and 1004
    const epcOnlyCallout = screen.getByText(
      /EPC-only terrace houses \(zero HMLR sales\)/i
    ).parentElement;
    expect(epcOnlyCallout?.textContent).toContain('942');
    expect(epcOnlyCallout?.textContent).toContain('1004');

    // Two-way #q= sync in Sold Prices (debounced 150ms on non-empty keystrokes)
    const priceSearch = screen.getByLabelText('Filter sold prices by house number or notes');
    await user.type(priceSearch, '956');
    await waitFor(() => {
      expect(window.location.hash).toContain('q=956');
    });
    await user.clear(priceSearch);
    expect(window.location.hash).not.toContain('q=');
  });

  it('aligns Residents two-column grid with items-start and syncs inline Checklist & Timeline #q= filters', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=residents');
    render(<App />);

    await screen.findByRole('heading', {
      level: 2,
      name: 'Verified Trent Terrace & Leek Road Residents',
    });
    const firstArticle = screen.getAllByRole('article')[0];
    expect(firstArticle.parentElement?.className).toContain('items-start');

    // Navigate to Checklist via #tab=checklist&q=valuation and verify inline filter hydrates
    window.history.replaceState(null, '', '/#tab=checklist&q=valuation');
    fireEvent(window, new HashChangeEvent('hashchange'));
    const checklistSearch = (await screen.findByLabelText(
      'Filter archive checklist by keyword or reference'
    )) as HTMLInputElement;
    expect(checklistSearch.value).toBe('valuation');
    expect(screen.getAllByRole('checkbox').length).toBeGreaterThan(0);

    await user.clear(checklistSearch);
    expect(window.location.hash).not.toContain('q=');
  });

  it('covers Phase 2B-1 post-1950s residents, EPC-only wall/validity metadata, and archive search indexing', async () => {
    const user = userEvent.setup();

    // 1. EPC-only terrace records include epcValidUntil and wallConstruction
    const no942 = must(
      TERRACE_EPC_ONLY.find((r) => r.houseNo === '942'),
      '942 Leek Road'
    );
    expect(no942.epcValidUntil).toBe('24 Oct 2032');
    expect(no942.wallConstruction).toMatch(/Cavity wall/i);

    const no1004 = must(
      TERRACE_EPC_ONLY.find((r) => r.houseNo === '1004'),
      '1004 Leek Road'
    );
    expect(no1004.epcValidUntil).toBe('8 Apr 2033');
    expect(no1004.wallConstruction).toMatch(/Solid brick/i);

    // 2. Post-1950s residents derived separately from pre-1950s Trent Terrace anchors
    expect(RESIDENTS).toHaveLength(6);
    expect(MODERN_RESIDENTS).toHaveLength(5);
    expect(MODERN_RESIDENTS.map((r) => r.name)).toEqual([
      'Clarence Adams',
      'May Billings',
      'Bertram Brereton',
      'Mary Jane Lawton',
      'Arthur Bratt Chell',
    ]);

    // 3. Residents tab era filter pills filter to Post-1950s (5)
    window.history.replaceState(null, '', '/#tab=residents');
    render(<App />);
    await screen.findByRole('heading', {
      level: 2,
      name: 'Verified Trent Terrace & Leek Road Residents',
    });
    const eraGroup = screen.getByRole('group', { name: 'Filter residents by era' });
    expect(within(eraGroup).getByRole('button', { name: 'All (11)' })).toBeTruthy();
    expect(within(eraGroup).getByRole('button', { name: 'Pre-1950s (6)' })).toBeTruthy();
    const postBtn = within(eraGroup).getByRole('button', { name: 'Post-1950s (5)' });
    await user.click(postBtn);
    expect(screen.getByText('Clarence Adams')).toBeTruthy();
    expect(screen.getByText('May Billings')).toBeTruthy();
    expect(screen.getByText('Bertram Brereton')).toBeTruthy();
    expect(screen.getByText('Mary Jane Lawton')).toBeTruthy();
    expect(screen.getByText('Arthur Bratt Chell')).toBeTruthy();

    // 4. Archive search indexes newly added Phase 2B-1 records across tabs
    for (const query of [
      'Ellen Payne',
      '53 Geo. III',
      'Railway No. 4',
      'Fletcher',
      'Q/RUt/3/31/1-51',
      'SJ84NE204',
      '1119707',
      'May Billings',
    ]) {
      const hits = searchArchive(query);
      expect(hits.length, `Expected searchArchive("${query}") to return hits`).toBeGreaterThan(0);
    }
  });

  it('Wave 46: enforces numeric word boundaries, ranks sections by relevance, enriches gallery/terrace haystacks, and hides mobile keyboard hints', () => {
    // 1. "962" ranks Our House · Overview / Terrace first and excludes 1962 digit-substring noise
    const groups962 = searchArchive('962');
    expect(groups962.length).toBeGreaterThan(0);
    expect(['overview', 'terrace']).toContain(groups962[0].providerId);
    const all962Titles = groups962.flatMap((g) => g.hits.map((h) => h.title));
    expect(all962Titles.some((t) => /1962/i.test(t) && !/\b962\b/.test(t))).toBe(false);

    // 2. "964" eliminates 1964 digit-substring noise while keeping exact No. 964 hits
    const groups964 = searchArchive('964');
    const total964Hits = groups964.reduce((sum, g) => sum + g.hits.length, 0);
    expect(total964Hits).toBeGreaterThan(0);
    expect(total964Hits).toBeLessThan(30);
    expect(groups964.some((g) => g.providerId === 'terrace')).toBe(true);

    // 3. "ST2 9" excludes SI 1993/2635 false matches
    const groupsSt29 = searchArchive('ST2 9');
    const allSt29Text = groupsSt29.flatMap((g) => g.hits.map((h) => `${h.title} ${h.subtitle}`));
    expect(allSt29Text.some((text) => /1993\/2635/.test(text))).toBe(false);

    // 4. "Timmis" ranks Our House · Residents ahead of Timeline
    const groupsTimmis = searchArchive('Timmis');
    expect(groupsTimmis[0]?.providerId).toBe('residents');
    const timelineIdx = groupsTimmis.findIndex((g) => g.providerId === 'timeline');
    expect(timelineIdx).toBeGreaterThan(0);

    // 5. Enriched gallery haystack matches linked LANDMARK_INDEX shortTitle ("Finney Gardens")
    const finneyGroups = searchArchive('Finney Gardens');
    const finneyGallery = finneyGroups.find((g) => g.providerId === 'gallery');
    expect(finneyGallery && finneyGallery.hits.length > 0).toBe(true);

    // 6. Enriched terrace haystack matches TERRACE_SALES ("65,000"), MODERN_RESIDENTS ("Billings"), and normalized 938/a EPC-only metadata
    const terrace65k = searchArchive('65,000').find((g) => g.providerId === 'terrace');
    expect(terrace65k && terrace65k.hits.length > 0).toBe(true);
    const terraceBillings = searchArchive('Billings').find((g) => g.providerId === 'terrace');
    expect(terraceBillings && terraceBillings.hits.length > 0).toBe(true);
    const epc938 = TERRACE_EPC_ONLY.find((e) => e.houseNo === '938');
    if (epc938) {
      const terrace938Epc = searchArchive(epc938.epcRef).find((g) => g.providerId === 'terrace');
      expect(terrace938Epc?.hits.some((h) => h.title.includes('938'))).toBe(true);
    }

    // 7. ArchiveSearchPopover hides desktop keyboard hints on compact/mobile viewports
    const sampleGroups = searchArchive('Bucknall');
    const optionRefs = { current: [] as Array<HTMLDivElement | null> };
    const { rerender } = render(
      <ArchiveSearchPopover
        query="Bucknall"
        groups={sampleGroups}
        allGroups={sampleGroups}
        selectedSection="all"
        onSelectSection={() => {}}
        onSelectSuggestion={() => {}}
        expandedProviders={new Set()}
        totalHits={sampleGroups.reduce((s, g) => s + g.hits.length, 0)}
        activeIndex={0}
        searchError={false}
        waitingForSearch={false}
        isCompactViewport={false}
        optionIndexByKey={new Map()}
        optionRefs={optionRefs}
        onRetrySearch={() => {}}
        onSetActiveIndex={() => {}}
        onActivateOption={() => {}}
      />
    );
    expect(screen.getByText(/↑↓ Navigate · Enter Open · Esc Close/)).toBeTruthy();

    rerender(
      <ArchiveSearchPopover
        query="Bucknall"
        groups={sampleGroups}
        allGroups={sampleGroups}
        selectedSection="all"
        onSelectSection={() => {}}
        onSelectSuggestion={() => {}}
        expandedProviders={new Set()}
        totalHits={sampleGroups.reduce((s, g) => s + g.hits.length, 0)}
        activeIndex={0}
        searchError={false}
        waitingForSearch={false}
        isCompactViewport={true}
        optionIndexByKey={new Map()}
        optionRefs={optionRefs}
        onRetrySearch={() => {}}
        onSetActiveIndex={() => {}}
        onActivateOption={() => {}}
      />
    );
    expect(screen.queryByText(/↑↓ Navigate · Enter Open · Esc Close/)).toBeNull();
  });
});
