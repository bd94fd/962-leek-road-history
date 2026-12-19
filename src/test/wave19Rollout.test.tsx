import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import OverviewTab from '../components/OverviewTab';
import PricesTab from '../components/PricesTab';
import SourcesTab from '../components/SourcesTab';
import { deriveArchiveSlots } from '../data/deriveHistory';
import { LOCAL_MAP_PLATES } from '../data/mapData';
import { TIMELINE } from '../data/timelineData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { TIMELINE_ERAS } from '../data/types';
import { searchArchive } from '../utils/archiveSearch';
import { buildHashState, parseHashState } from '../utils/hashState';
import { getEpcOnlyRecordId } from '../utils/recordIds';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

describe('Wave 19 Rollout — Search, Routing, Map Layers & Filter Polish', () => {
  it('Workstream 1: GalleryView supports mobile bottom sheet backdrop, Licence picker, controlled era sync, and Reset all', async () => {
    const user = userEvent.setup();
    const onEraChange = vi.fn();
    const onLicenceChange = vi.fn();
    const onResetFilters = vi.fn();

    render(
      <GalleryView
        onSelectImage={vi.fn()}
        eraFacet="All"
        onEraFacetChange={onEraChange}
        licenceTier="All"
        onLicenceTierChange={onLicenceChange}
        onResetFilters={onResetFilters}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Filters & sort/i });
    await user.click(toggleBtn);

    // Backdrop and Licence dropdown present (restored in Wave 68)
    expect(screen.getByTestId('gallery-filters-backdrop')).toBeTruthy();
    const licenceSelect = screen.getByLabelText('Licence') as HTMLSelectElement;
    expect(licenceSelect).toBeTruthy();
    await user.selectOptions(licenceSelect, 'open');
    expect(onLicenceChange).toHaveBeenCalledWith('open');

    // Era pill triggers controlled callback
    await user.click(screen.getByRole('button', { name: 'Pre-1900' }));
    expect(onEraChange).toHaveBeenCalledWith('pre-1900');

    // Done button closes panel and returns focus to toggle button
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByTestId('gallery-filters-backdrop')).toBeNull();
    expect(document.activeElement).toBe(toggleBtn);

    // Reopen and close via backdrop returns focus
    await user.click(toggleBtn);
    await user.click(screen.getByTestId('gallery-filters-backdrop'));
    expect(screen.queryByTestId('gallery-filters-backdrop')).toBeNull();
    expect(document.activeElement).toBe(toggleBtn);

    // Re-render with active filters to verify Reset all in both chip bar and panel footer
    cleanup();
    render(
      <GalleryView
        onSelectImage={vi.fn()}
        eraFacet="pre-1900"
        licenceTier="open"
        onResetFilters={onResetFilters}
      />
    );
    const chipResetBtn = screen.getByRole('button', { name: 'Reset all' });
    await user.click(chipResetBtn);
    expect(onResetFilters).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));
    const allResetButtons = screen.getAllByRole('button', { name: 'Reset all' });
    expect(allResetButtons.length).toBe(2);
    await user.click(allResetButtons[0]);
    expect(onResetFilters).toHaveBeenCalledTimes(2);
  });

  it('Workstream 1 & 7: URL hash round-trips Gallery era, Timeline Deep Time era, and Explore trail/walk without collisions', () => {
    const galleryHash = buildHashState({
      tab: 'gallery',
      cat: 'All',
      img: null,
      era: 'pre-1900',
    });
    expect(galleryHash).toContain('tab=gallery');
    expect(galleryHash).toContain('era=pre-1900');
    expect(parseHashState(galleryHash).era).toBe('pre-1900');

    const timelineHash = buildHashState({
      tab: 'timeline',
      cat: 'All',
      img: null,
      era: 'Deep Time & Early',
    });
    expect(parseHashState(timelineHash).era).toBe('Deep Time & Early');

    const exploreHash = buildHashState({
      tab: 'explore',
      cat: 'All',
      img: null,
      trail: 'trains-canal',
      walk: 'short',
    });
    expect(exploreHash).toContain('trail=trains-canal');
    expect(exploreHash).toContain('walk=short');
    const parsedExplore = parseHashState(exploreHash);
    expect(parsedExplore.tab).toBe('explore');
    expect(parsedExplore.trail).toBe('trains-canal');
    expect(parsedExplore.walk).toBe('short');
    expect(parsedExplore.map?.trail).toBeUndefined();

    const mapTrailHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: { trail: 'coal-mills-secrets' },
    });
    const parsedMap = parseHashState(mapTrailHash);
    expect(parsedMap.tab).toBe('map');
    expect(parsedMap.map?.trail).toBe('coal-mills-secrets');
    expect(parsedMap.trail).toBeUndefined();
  });

  it('Workstream 2: multi-word filtering works in OverviewTab, SourcesTab resets filters on focus handoff, and PricesTab filters EPC-only & 962 sales', async () => {
    const user = userEvent.setup();

    // OverviewTab multi-word non-contiguous search
    render(<OverviewTab onSelectImage={vi.fn()} />);
    const overviewSearch = screen.getByLabelText(/Filter overview facts, findings/i);
    await user.type(overviewSearch, 'CON29M Mining');
    expect(screen.queryByText(/No overview records match/i)).toBeNull();
    cleanup();

    // SourcesTab resets tier/repository filters on new external initialQuery + focusRequestNonce
    const { rerender } = render(<SourcesTab initialQuery="" focusRequestNonce={0} />);
    await user.click(screen.getByRole('button', { name: /^Official \(/i }));
    rerender(<SourcesTab initialQuery="Bucknall" focusRequestNonce={1} />);
    expect(screen.getByRole('button', { name: /^All \(/i }).getAttribute('aria-pressed')).toBe(
      'true'
    );
    cleanup();

    // PricesTab filters TERRACE_EPC_ONLY (No. 942) with accurate status count
    render(<PricesTab initialQuery="942" />);
    const statuses = screen.getAllByRole('status');
    expect(
      statuses.some((el) => /Showing 1 EPC-only house \(0 HMLR sales\)/i.test(el.textContent ?? ''))
    ).toBe(true);
    expect(document.querySelector(`[data-record-id="${getEpcOnlyRecordId('942')}"]`)).toBeTruthy();
  });

  it('Workstream 3: Story Reader closes cleanly when jumping to Compare Then & Now via Lightbox', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#tab=explore&story=steam-trains-down-the-road');
    render(<App />);

    const storyDialog = await screen.findByRole('dialog');
    const photoBtn = await within(storyDialog).findByRole('button', {
      name: /Zoom photograph/i,
    });
    await user.click(photoBtn);

    await waitFor(() => {
      expect(screen.getAllByRole('dialog').length).toBeGreaterThanOrEqual(2);
    });
    const dialogs = screen.getAllByRole('dialog');
    const lightboxDialog = dialogs[dialogs.length - 1];
    const compareBtn = await within(lightboxDialog).findByRole('button', {
      name: /Compare Then & Now/i,
    });
    await user.click(compareBtn);

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.location.hash).toContain('tab=gallery');
    expect(window.location.hash).toContain('compare=');
    expect(window.location.hash).not.toContain('story=');
  });

  it('Workstream 4: Deep Time era, homonym-filtered archive slots, and expanded Global Search providers work end-to-end', () => {
    expect(TIMELINE_ERAS[0]).toBe('Deep Time & Early');
    const deepTimeEntries = TIMELINE.filter((ev) => ev.era === 'Deep Time & Early');
    expect(deepTimeEntries).toHaveLength(4);
    expect(TIMELINE_SPATIAL_LAYERS['Deep Time & Early']).toBeDefined();

    // Homonym filter excludes non-Bucknall Staffordshire parishes
    const slots = deriveArchiveSlots();
    expect(slots.length).toBeGreaterThan(20);
    const allSlotText = slots
      .map((s) => `${s.sourceCitation} ${s.transcriptionText} ${s.notes ?? ''}`)
      .join(' ');
    expect(allSlotText).not.toMatch(/Bramshall|Abbots Bromley|Milwich|Sandon|Tutbury/i);

    // Global search discovers Deep Time, transcriptions, 962 sales, overlays, aerials, WMS, local plates
    expect(searchArchive('Carboniferous').some((g) => g.providerId === 'timeline')).toBe(true);
    expect(searchArchive('Trisantona').some((g) => g.providerId === 'timeline')).toBe(true);
    expect(searchArchive('bucca').some((g) => g.providerId === 'timeline')).toBe(true);
    expect(
      searchArchive('Stephen Bagot').some((g) => g.providerId === 'archival-transcriptions')
    ).toBe(true);
    expect(
      searchArchive('Lower Botteslow').some((g) => g.providerId === 'archival-transcriptions')
    ).toBe(true);
    expect(searchArchive('£13,500').some((g) => g.providerId === 'prices')).toBe(true);
    expect(searchArchive('National Grid 1:10,560').some((g) => g.providerId === 'map')).toBe(true);
    expect(searchArchive('Superficial Deposits').some((g) => g.providerId === 'map')).toBe(true);
  });

  it('Workstream 6: stitched NLS corridor plates and Timeline spatial layers are wired', () => {
    const sixInch = LOCAL_MAP_PLATES['nls-6inch'];
    expect(sixInch.imageFile).toBe('nls_1888_1913_os_six_inch_2nd_ed_corridor.png');
    expect(sixInch.sheets).toBeUndefined();
    expect(sixInch.bounds[1][0]).toBe(53.034607);

    expect(LOCAL_MAP_PLATES['nls-6inch-1st'].imageFile).toBe(
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-25inch'].imageFile).toBe(
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-1inch'].imageFile).toBe(
      'nls_1898_1904_os_one_inch_2nd_ed_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-popular-1919'].imageFile).toBe(
      'nls_1919_1926_os_one_inch_popular_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-land-use-1930s'].imageFile).toBe(
      'nls_1930s_land_utilisation_survey_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-25k'].imageFile).toBe(
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-newpopular-1945'].imageFile).toBe(
      'nls_1945_1947_os_one_inch_new_popular_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-natgrid-10k'].imageFile).toBe(
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-natgrid-1250'].imageFile).toBe(
      'nls_1944_1972_os_natgrid_1250_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-bartholomew-halfinch'].imageFile).toBe(
      'nls_1897_1907_bartholomew_halfinch_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['nls-1inch-revised-colour'].imageFile).toBe(
      'nls_1898_1904_os_one_inch_revised_colour_corridor.png'
    );
    expect(LOCAL_MAP_PLATES['esri-aerial'].imageFile).toBe('esri_2026_world_imagery_corridor.png');
    expect(LOCAL_MAP_PLATES['nls-bgs-sheet123'].imageFile).toBe(
      'nls_bgs_sheet123_geology_corridor.png'
    );

    const lidarHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        historic: 'nls-natgrid-1250',
        zoom: 20,
        wms: ['ea-lidar-dtm-1m-hillshade'],
      },
    });
    const parsedLidar = parseHashState(lidarHash);
    expect(parsedLidar.map?.historic).toBe('nls-natgrid-1250');
    expect(parsedLidar.map?.zoom).toBe(20);
    expect(parsedLidar.map?.wms).toEqual(['ea-lidar-dtm-1m-hillshade']);

    const allLayerFiles = Object.values(TIMELINE_SPATIAL_LAYERS).flatMap((layer) => [
      ...(layer.eraPlateFiles ?? []),
      ...(layer.alternateMapFiles ?? []),
    ]);
    expect(allLayerFiles).toContain('nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png');
    expect(allLayerFiles).toContain('nls_1898_1900_os_25inch_staffs_xii_14_corridor.png');
    expect(allLayerFiles).toContain('nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png');
    expect(allLayerFiles).toContain('nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png');
    expect(allLayerFiles).toContain('commons_1771_grand_canal_trent_mersey.jpg');
    expect(allLayerFiles).toContain('commons_1920_north_staffordshire_railway_map.jpg');
  });

  it('Workstream 7: SourcesTab displays top page indicator and scrolls on page change; ExploreTab Stamp Book badges expose aria-pressed and scroll', async () => {
    const user = userEvent.setup();
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    render(<SourcesTab />);
    expect(screen.getAllByText(/^Page 1 of \d+$/i).length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getAllByText(/^Page 2 of \d+$/i).length).toBeGreaterThanOrEqual(2);
    expect(scrollIntoViewMock).toHaveBeenCalled();

    cleanup();
    scrollIntoViewMock.mockClear();

    const onSelectAdventure = vi.fn();
    render(
      <ExploreTab
        onSelectTab={vi.fn()}
        onStartGuidedWalk={vi.fn()}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onWalkTrailOnMap={vi.fn()}
        onPrintTrail={vi.fn()}
        onOpenStory={vi.fn()}
        selectedAdventureId={null}
        onSelectAdventure={onSelectAdventure}
      />
    );

    await screen.findByRole('heading', { name: /Stories Around Every Corner/i });
    await user.click(screen.getByTestId('trails-passport-toggle'));
    const canalBadge = screen.getByRole('button', { name: /Filter by Trains & Canal/i });
    expect(canalBadge.getAttribute('aria-pressed')).toBe('false');
    await user.click(canalBadge);
    expect(onSelectAdventure).toHaveBeenCalledWith('trains-canal');
    expect(scrollIntoViewMock).toHaveBeenCalled();
  });
});
