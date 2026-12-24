import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ChecklistTab from '../components/ChecklistTab';
import GalleryView from '../components/GalleryView';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import PricesTab from '../components/PricesTab';
import TimelineTab from '../components/TimelineTab';
import { CHECKLIST } from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { findComparisonIdsForLandmark } from '../data/comparisonPairsIndex';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GUIDED_TOURS, LOCAL_MAP_PLATES, MAP_LANDMARKS } from '../data/mapData';
import { SOLD_PRICES_962, TERRACE_SALES } from '../data/pricesData';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { TIMELINE_ERAS } from '../data/types';
import { searchArchive } from '../utils/archiveSearch';
import { formatGalleryCitation, formatSourceCitation } from '../utils/citationFormat';
import {
  buildChecklistCsv,
  buildChecklistJson,
  buildPricesCsv,
  buildPricesJson,
} from '../utils/dataExport';
import {
  getGalleryItemDecade,
  getLicenceTier,
  LANDMARKS_BY_GALLERY_FILE,
  sortGalleryItems,
} from '../utils/galleryFilters';
import { buildHashState, parseHashState } from '../utils/hashState';
import {
  clampLightboxPan,
  clampLightboxScale,
  getLightboxDownloadFilename,
  getLightboxDownloadUrl,
  stepLightboxZoom,
} from '../utils/lightboxViewport';
import {
  computePolygonAreaSqMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
  wgs84ToOsGrid,
  wgs84ToOsgb36EastNorth,
  wgs84ToOsgb36GridRef,
} from '../utils/osgb';
import { computePricePerSqm } from '../utils/priceParsers';

describe('Wave 8 utilities', () => {
  it('converts WGS84 coordinates to accurate OSGB36 British National Grid references and computes distances/areas', () => {
    expect(wgs84ToOsgb36GridRef(53.02656, -2.15276, 6)).toBe('SJ 898 477');
    expect(wgs84ToOsgb36GridRef(53.02656, -2.15276, 8)).toBe('SJ 8985 4770');
    expect(wgs84ToOsgb36GridRef(53.0198, -2.1558, 6)).toBe('SJ 896 469');
    expect(wgs84ToOsgb36GridRef(53.0308, -2.1645, 6)).toBe('SJ 890 481');
    expect(wgs84ToOsgb36GridRef(51.5007, -0.1246, 6)).toBe('TQ 302 796');

    for (const [lat, lon] of [
      [53.02656, -2.15276],
      [51.5007, -0.1246],
    ] as const) {
      const grid = wgs84ToOsGrid(lat, lon);
      const en = wgs84ToOsgb36EastNorth(lat, lon);
      expect(grid.gridRef).toBe(wgs84ToOsgb36GridRef(lat, lon, 6));
      expect(grid.easting).toBe(Math.round(en.easting));
      expect(grid.northing).toBe(Math.round(en.northing));
    }
    const oob = wgs84ToOsGrid(0, 0);
    expect(oob.gridRef).toMatch(/^\?\? \d{3} \d{3}$/);
    expect(oob.gridSquare).toMatch(/^\?\?\d{4}$/);

    const dist = computePolylineDistanceMeters([
      [53.02656, -2.15276],
      [53.0243, -2.1536],
    ]);
    expect(dist).toBeGreaterThan(240);
    expect(dist).toBeLessThan(280);

    const polyDist = computePolylineDistanceMeters([
      [53.02656, -2.15276],
      [53.0243, -2.1536],
      [53.0249, -2.1498],
    ]);
    expect(polyDist).toBeGreaterThan(dist);
    expect(formatDistanceMetricImperial(250)).toContain('250 m');
    expect(formatDistanceMetricImperial(1609.344)).toContain('1.61 km');
    expect(formatDistanceMetricImperial(1609.344)).toContain('1.00 mi');

    const area = computePolygonAreaSqMeters([
      [53.026, -2.153],
      [53.026, -2.151],
      [53.027, -2.151],
      [53.027, -2.153],
    ]);
    expect(area).toBeGreaterThan(10_000);
    expect(formatAreaMetricImperial(area)).toContain('ha');
    expect(formatAreaMetricImperial(area)).toContain('ac');
  });

  it('formats academic citations in BHO, Chicago, and MLA styles', () => {
    const source = SOURCES.tna_ir132_plan;
    expect(formatSourceCitation(source, 'bho')).toContain('IR 132/6/128');
    expect(formatSourceCitation(source, 'chicago')).toContain('The National Archives');
    expect(formatSourceCitation(source, 'mla')).toContain('IR 132/6/128');

    const plate = GALLERY_ITEMS[0];
    expect(formatGalleryCitation(plate, 'bho')).toContain(plate.caption);
    expect(formatGalleryCitation(plate, 'chicago')).toContain(plate.creator);
    expect(formatGalleryCitation(plate, 'mla')).toContain(plate.source);
  });

  it('neutralizes CSV spreadsheet formulas and builds Prices & Checklist CSV/JSON exports', () => {
    const formulaCsv = buildChecklistCsv(CHECKLIST.slice(0, 3), [], {
      [CHECKLIST[0].id]: '=SUM(A1:A2)',
      [CHECKLIST[1].id]: '+cmd',
      [CHECKLIST[2].id]: 'hello, "world"',
    });
    expect(formulaCsv).toContain("'=SUM(A1:A2)");
    expect(formulaCsv).toContain("'+cmd");
    expect(formulaCsv).toContain('"hello, ""world"""');

    const pricesCsv = buildPricesCsv(TERRACE_SALES);
    expect(pricesCsv).toContain('House No.');
    expect(pricesCsv).toContain('Price per m² (£/m²)');
    expect(pricesCsv).toContain('962');
    expect(computePricePerSqm('£84,995 (2015)', '78 m² · D (64)')).toBe(Math.round(84995 / 78));
    expect(computePricePerSqm('£65,000 (2004)', 'No EPC on register')).toBeNull();

    const pricesJson = JSON.parse(buildPricesJson(SOLD_PRICES_962, TERRACE_SALES));
    expect(pricesJson.soldPrices962).toHaveLength(SOLD_PRICES_962.length);
    expect(pricesJson.terraceSales).toHaveLength(TERRACE_SALES.length);

    const checklistCsv = buildChecklistCsv(CHECKLIST, ['ir58'], { ir58: 'Ordered at TNA' });
    expect(checklistCsv).toContain('Ordered at TNA');
    const checklistJson = JSON.parse(
      buildChecklistJson(CHECKLIST, ['ir58'], { ir58: 'Ordered at TNA' })
    );
    expect(checklistJson.version).toBe(2);
    expect(checklistJson.notes.ir58).toBe('Ordered at TNA');
  });

  it('clamps Lightbox pan-zoom and resolves deployed WebP download URLs', () => {
    expect(clampLightboxScale(0.2)).toBe(1);
    expect(clampLightboxScale(8)).toBe(4);
    expect(clampLightboxScale(Number.NaN)).toBe(1);
    expect(clampLightboxScale(Number.POSITIVE_INFINITY)).toBe(1);
    expect(stepLightboxZoom(1, 'in')).toBe(1.5);
    expect(stepLightboxZoom(4, 'in')).toBe(4);
    expect(stepLightboxZoom(2, 'out')).toBe(1.5);
    expect(stepLightboxZoom(1, 'out')).toBe(1);
    expect(clampLightboxPan({ x: 9999, y: -9999 }, 2, 800, 600)).toEqual({ x: 400, y: -300 });
    expect(clampLightboxPan({ x: 50, y: 50 }, 1, 800, 600)).toEqual({ x: 0, y: 0 });

    const withVariant = GALLERY_ITEMS[0];
    expect(getLightboxDownloadUrl(withVariant)).toBe(withVariant.variant?.full);
    expect(getLightboxDownloadFilename(withVariant)).toMatch(/\.webp$/);

    const withoutVariant = { ...withVariant, variant: undefined };
    expect(getLightboxDownloadUrl(withoutVariant)).toBe(`/images/${withVariant.file}`);
    expect(getLightboxDownloadFilename(withoutVariant)).toBe(withVariant.file);
  });

  it('parses gallery dates, classifies licence tiers, and sorts deterministically', () => {
    expect(getGalleryItemDecade('15 May 1942')).toBe('1940s');
    expect(getGalleryItemDecade('c.1890s')).toBe('1890s');
    expect(getLicenceTier('CC BY-SA 2.0')).toBe('open');
    expect(getLicenceTier('Public domain')).toBe('public-domain');
    expect(getLicenceTier('Private archive copy (attributed)')).toBe('private');

    const yearOf = (date: string) => {
      const match = date.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
      return match ? Number(match[1]) : null;
    };
    const asc = sortGalleryItems(GALLERY_ITEMS, 'date-asc');
    const desc = sortGalleryItems(GALLERY_ITEMS, 'date-desc');
    expect(yearOf(asc[0].date) ?? 9999).toBeLessThanOrEqual(yearOf(asc[10].date) ?? 9999);
    expect(yearOf(desc[0].date) ?? 0).toBeGreaterThanOrEqual(yearOf(desc[10].date) ?? 0);
    expect(LANDMARKS_BY_GALLERY_FILE.size).toBeGreaterThan(25);
  });

  it('round-trips Wave 8 URL hash parameters for Timeline, Gallery, and Historic Map', () => {
    const mapHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      item: 'berry-hill-colliery',
      map: {
        base: 'esri-aerial',
        historic: 'nls-1inch',
        opacity: 75,
        wms: ['bgs-bedrock', 'bgs-linear'],
        outline: false,
        pinFilter: 'Geology & Mining',
        tour: 'industrial-mining-railway',
        tourStep: 3,
      },
    });
    const parsedMap = parseHashState(mapHash);
    expect(parsedMap.tab).toBe('map');
    expect(parsedMap.item).toBe('berry-hill-colliery');
    expect(parsedMap.map).toEqual({
      base: 'esri-aerial',
      historic: 'nls-1inch',
      opacity: 75,
      wms: ['bgs-bedrock', 'bgs-linear'],
      outline: false,
      pinFilter: 'Geology & Mining',
      tour: 'industrial-mining-railway',
      tourStep: 3,
    });

    const galleryHash = buildHashState({
      tab: 'gallery',
      cat: 'Maps & Aerials',
      img: null,
      compare: COMPARISON_PAIRS[0].id,
      sort: 'date-asc',
      lic: 'open',
      geo: true,
    });
    expect(parseHashState(galleryHash)).toMatchObject({
      tab: 'gallery',
      cat: 'Maps & Aerials',
      compare: COMPARISON_PAIRS[0].id,
      sort: 'date-asc',
      lic: 'open',
      geo: true,
    });

    for (const era of TIMELINE_ERAS) {
      const timelineHash = buildHashState({
        tab: 'timeline',
        cat: 'All',
        img: null,
        era,
      });
      expect(parseHashState(timelineHash).era).toBe(era);
    }
  });

  it('indexes Guided Tours, gallery licences, and multiple archive sections via searchArchive', () => {
    expect(searchArchive('Bucknall').length).toBeGreaterThanOrEqual(5);
    expect(GUIDED_TOURS.length).toBeGreaterThanOrEqual(2);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(55);
    expect(Object.keys(LOCAL_MAP_PLATES)).toEqual(
      expect.arrayContaining([
        'osm',
        'esri-aerial',
        'nls-6inch',
        'nls-6inch-1st',
        'nls-25inch',
        'nls-1inch',
        'nls-popular-1919',
        'nls-land-use-1930s',
        'nls-25k',
        'nls-newpopular-1945',
        'nls-natgrid-10k',
        'nls-natgrid-1250',
        'nls-bartholomew-halfinch',
        'nls-1inch-revised-colour',
        'nls-bgs-sheet123',
        'bucknall-hospital-1902',
        'crt-caldon-strip-1890',
        'crt-fowler-caldon-1932',
        'crt-cauldon-bridge-1900',
        'ash-hall-os-1899',
        'ash-hall-os-1937',
        'hanley-park-plans-1897',
      ])
    );
    expect(LOCAL_MAP_PLATES['nls-6inch'].imageFile).toBe(
      'nls_1888_1913_os_six_inch_2nd_ed_corridor.png'
    );
    expect(TIMELINE_SPATIAL_LAYERS.Victorian.landmarks.length).toBeGreaterThan(0);

    // Every TimelineEvent.landmarkId resolves to a real MAP_LANDMARKS entry
    const landmarkIdSet = new Set(MAP_LANDMARKS.map((l) => l.id));
    for (const ev of TIMELINE) {
      if (ev.landmarkId) {
        expect(landmarkIdSet.has(ev.landmarkId)).toBe(true);
      }
    }
    const hospitalEvent = TIMELINE.find((ev) => ev.id === '1911-bucknall-hospital-corridor');
    expect(hospitalEvent?.landmarkId).toBe('bucknall-hospital');

    const tourGroups = searchArchive('Loop Line');
    const tourSection = tourGroups.find((g) => g.section === 'Map · Guided Tours');
    expect(tourSection).toBeTruthy();
    expect(tourSection?.hits[0].tourId).toBe('industrial-mining-railway');
    expect(typeof tourSection?.hits[0].tourStep).toBe('number');

    const licGroups = searchArchive('CC BY-SA');
    expect(licGroups.some((g) => g.section === 'Pictures')).toBe(true);
  });
});

describe('Wave 8 UI components', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders ImageComparisonViewer with Wipe Slider, direct pointer drag, synced zoom, lightbox triggers, Side-by-Side, and Toggle', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    render(
      <ImageComparisonViewer
        selectedPairId={COMPARISON_PAIRS[0].id}
        onSelectPair={vi.fn()}
        onSelectImage={onSelectImage}
        onJumpToMap={vi.fn()}
      />
    );

    expect(COMPARISON_PAIRS.length).toBeGreaterThanOrEqual(19);
    expect(findComparisonIdsForLandmark('962-leek-road')[0]).toBe('trent-terrace-facade');
    expect(findComparisonIdsForLandmark('nonexistent-landmark')).toEqual([]);

    const slider = screen.getByRole('slider') as HTMLInputElement;
    expect(slider.value).toBe('50');
    fireEvent.change(slider, { target: { value: '65' } });
    expect(slider.value).toBe('65');

    // Direct pointer drag on the wipe stage updates slider position and uses full-width adaptive bounds
    const stage = screen.getByTestId('comparison-wipe-stage');
    expect(stage.className).toContain('w-full');
    expect(stage.className).toContain('max-h-[min(38vh,400px)]');
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(stage, { pointerId: 1, button: 0, clientX: 100, clientY: 150 });
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 300, clientY: 150 });
    fireEvent.pointerUp(stage, { pointerId: 1, clientX: 300, clientY: 150 });
    expect(Number(slider.value)).toBe(75);

    // Synced zoom controls work inside More menu and reset back to 100%
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    await user.click(screen.getByRole('button', { name: 'Zoom in comparison' }));
    expect(screen.getByText('150%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /reset comparison zoom/i }));
    expect(screen.getByText('100%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^More$/i }));

    // Lightbox triggers work directly in Wipe mode
    await user.click(
      screen.getByRole('button', { name: /Full screen Then.*open full-screen historic plate/i })
    );
    expect(onSelectImage).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Side-by-Side/i }));
    expect(screen.queryByRole('slider')).toBeNull();

    await user.click(screen.getByRole('button', { name: /Toggle/i }));
    expect(screen.getByRole('button', { name: /^Then \(/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Now \(/i })).toBeTruthy();
    const toggleStage = screen.getByTestId('comparison-toggle-stage');
    expect(toggleStage.className).toContain('w-full');
    expect(toggleStage.className).toContain('max-h-[min(38vh,400px)]');

    // Lightbox trigger works in Toggle mode
    await user.click(screen.getByRole('button', { name: /Full screen.*historic plate/i }));
    expect(onSelectImage).toHaveBeenCalledTimes(2);
  });

  it('avoids React commits during ImageComparisonViewer wipe slider scrub and commits on pointerUp/Home/End', () => {
    let updateCommits = 0;
    render(
      <Profiler
        id="comparison-wipe"
        onRender={(_id, phase) => {
          if (phase === 'update') updateCommits += 1;
        }}
      >
        <ImageComparisonViewer
          selectedPairId={COMPARISON_PAIRS[0].id}
          onSelectPair={vi.fn()}
          onSelectImage={vi.fn()}
          onJumpToMap={vi.fn()}
        />
      </Profiler>
    );

    const slider = screen.getByRole('slider') as HTMLInputElement;
    const commitsBeforeScrub = updateCommits;

    for (let pct = 51; pct <= 70; pct += 1) {
      fireEvent.change(slider, { target: { value: String(pct) } });
    }
    expect(updateCommits).toBe(commitsBeforeScrub);

    fireEvent.pointerUp(slider);
    expect(updateCommits).toBe(commitsBeforeScrub + 1);
    expect(slider.value).toBe('70');

    fireEvent.keyDown(slider, { key: 'Home' });
    expect(slider.value).toBe('0');
    fireEvent.keyDown(slider, { key: 'End' });
    expect(slider.value).toBe('100');
    cleanup();
  });

  it('opens every Guided Tour stop with a verified photograph at imageFiles[0]', () => {
    const galleryByFile = new Map(GALLERY_ITEMS.map((item) => [item.file, item]));
    const allStops = GUIDED_TOURS.flatMap((tour) => tour.stops);
    expect(allStops.length).toBeGreaterThanOrEqual(12);
    for (const stop of allStops) {
      const lead = stop.imageFiles[0];
      const item = galleryByFile.get(lead);
      expect(item, `${stop.id} lead ${lead} should exist in gallery`).toBeDefined();
      expect(
        item?.category === 'Historic Photographs' ||
          item?.category === 'Architecture & 962' ||
          (lead.startsWith('bfa_') && !lead.startsWith('bfa_map_')) ||
          lead.startsWith('commons_2024_aerial_'),
        `${stop.id} lead ${lead} (${item?.category}) should be a photograph or aerial`
      ).toBe(true);
    }
  });

  it('pairs every Guided Tour stop with at least one pre-2000 and one 2000-or-later manifest photograph', () => {
    const galleryByFile = new Map(GALLERY_ITEMS.map((item) => [item.file, item]));
    const isPhotoOrAerial = (file: string, category: string | undefined): boolean =>
      category === 'Historic Photographs' ||
      category === 'Architecture & 962' ||
      (file.startsWith('bfa_') && !file.startsWith('bfa_map_')) ||
      file.startsWith('commons_2024_aerial_');

    const extractYear = (dateStr: string): number | null => {
      const match = dateStr.match(/\b(1\d{3}|20\d{2})\b/);
      return match ? Number(match[1]) : null;
    };

    const allStops = GUIDED_TOURS.flatMap((tour) => tour.stops);
    expect(allStops).toHaveLength(12);
    for (const stop of allStops) {
      let hasPre2000 = false;
      let hasModern = false;
      for (const file of stop.imageFiles) {
        const item = galleryByFile.get(file);
        if (!item || !isPhotoOrAerial(file, item.category)) continue;
        const year = extractYear(item.date);
        if (year !== null && year < 2000) hasPre2000 = true;
        if (year !== null && year >= 2000) hasModern = true;
      }
      expect(hasPre2000, `${stop.id} should include a pre-2000 photograph`).toBe(true);
      expect(hasModern, `${stop.id} should include a 2000-or-later photograph`).toBe(true);
    }
  });

  it('supports GalleryView Then & Now mode, sorting, era filters, URL licence filter, and georeferenced toggle', async () => {
    const user = userEvent.setup();
    const onJumpToMap = vi.fn();
    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={onJumpToMap} licenceTier="open" />);

    expect(
      screen.getByRole('button', { name: /Licence: Open & reusable — clear filter/i })
    ).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));
    await user.click(screen.getByRole('button', { name: /1950s-1960s/i }));
    expect(
      screen.getByText(new RegExp(`\\d+ of ${GALLERY_ITEMS.length} pictures`, 'i'))
    ).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /All eras/i }));
    await user.click(screen.getByRole('button', { name: /Georeferenced only/i }));
    const viewOnMapButtons = screen.getAllByRole('button', { name: /^View on map$/i });
    expect(viewOnMapButtons.length).toBeGreaterThan(0);
    await user.click(viewOnMapButtons[0]);
    expect(onJumpToMap).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Then & Now/i }));
    expect(await screen.findByText(/Then & Now Location Comparisons/i)).toBeTruthy();
  });

  it('synchronizes the TimelineTab Era Map Panel, scopes pins to the active plate, and collapses large EvidencePills lists', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    render(<TimelineTab onSelectImage={onSelectImage} onJumpToMap={vi.fn()} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    expect(screen.getByText(TIMELINE_SPATIAL_LAYERS.All.heading)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Victorian \(/i }));
    expect(screen.getByText(TIMELINE_SPATIAL_LAYERS.Victorian.heading)).toBeTruthy();

    // Primary Victorian plate renders landmark pins; switching to an alternate OS sheet hides pins & shows note
    const eraPanel = screen.getByRole('complementary', { name: 'Synchronized Era Map Panel' });
    for (const pin of TIMELINE_SPATIAL_LAYERS.Victorian.landmarks) {
      expect(
        within(eraPanel).getByRole('button', { name: `Open ${pin.label} on Full Map` })
      ).toBeTruthy();
    }

    let altPlateBtn: HTMLElement | undefined;
    await waitFor(() => {
      altPlateBtn = within(eraPanel)
        .getAllByRole('button')
        .find((b) => /012-SE/i.test(b.getAttribute('title') ?? ''));
      expect(altPlateBtn).toBeTruthy();
    });
    if (altPlateBtn) await user.click(altPlateBtn);
    const calibratedPins =
      TIMELINE_SPATIAL_LAYERS.Victorian.pinsByMapFile?.[
        'commons_1883_1894_os_six_inch_staffs_012_se.jpg'
      ] ?? [];
    expect(calibratedPins.length).toBeGreaterThan(0);
    for (const pin of calibratedPins) {
      expect(
        within(eraPanel).getByRole('button', { name: `Open ${pin.label} on Full Map` })
      ).toBeTruthy();
    }

    // Return to All eras and verify EvidencePills collapses large multi-plate events (e.g. 34 Bentley plates)
    await user.click(screen.getByRole('button', { name: /^All \(/i }));
    const expandBentleyBtn = screen.getByRole('button', { name: /Show all 34 plates \(\+28\)/i });
    expect(expandBentleyBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(expandBentleyBtn);
    expect(screen.getByRole('button', { name: /Show fewer plates/i })).toBeTruthy();

    // Caldon Canal multi-plate event also collapses to 6 pills with remaining hidden
    const expandCaldonBtn = screen.getByRole('button', { name: /Show all 261 plates \(\+255\)/i });
    expect(expandCaldonBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders PricesTab SVG chart, sortable £/m² column, house jump links, and export buttons', async () => {
    const user = userEvent.setup();
    const onInspectHouse = vi.fn();
    render(<PricesTab onInspectHouse={onInspectHouse} />);

    expect(
      screen.getByRole('group', {
        name: /962 Leek Road and Trent Terrace Sold-Price Trend/i,
      })
    ).toBeTruthy();
    const table = screen.getByRole('table');
    const sqmBtn = within(table).getByRole('button', { name: /£\/m²/i });
    await user.click(sqmBtn);
    expect(sqmBtn.closest('th')?.getAttribute('aria-sort')).toBe('descending');

    // Nos. 958 and 1012 lack EPC floor area and sort last with em-dash
    const rows = [...table.querySelectorAll('tbody tr')];
    const lastTwoHouses = rows
      .slice(-2)
      .map((r) => r.querySelector('th[scope="row"]')?.textContent?.trim());
    expect(lastTwoHouses).toEqual(expect.arrayContaining(['958', '1012']));

    // Clicking house 938 normalizes to '938/a' for TerraceTab
    await user.click(within(table).getByRole('button', { name: /Inspect No\. 938/i }));
    expect(onInspectHouse).toHaveBeenCalledWith('938/a');
  });

  it('migrates legacy ChecklistTab localStorage, persists notes, and shows an alert on storage errors', async () => {
    const user = userEvent.setup();
    localStorage.setItem('leek962-checklist', JSON.stringify([CHECKLIST[0].id]));
    render(<ChecklistTab />);

    expect(screen.getByText(`1 / ${CHECKLIST.length} completed`)).toBeTruthy();
    const noteBox = screen.getAllByLabelText(/Research notes/i)[0];
    await user.type(noteBox, 'Requested copy');
    fireEvent.blur(noteBox);
    const stored = JSON.parse(localStorage.getItem('leek962-checklist') ?? '{}');
    expect(stored.version).toBe(2);
    expect(stored.notes[CHECKLIST[0].id]).toBe('Requested copy');

    // Simulate QuotaExceededError on next write
    const originalSetItem = window.localStorage.setItem.bind(window.localStorage);
    const setItemSpy = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    try {
      await user.type(noteBox, '!');
      expect(await screen.findByRole('alert')).toBeTruthy();
    } finally {
      setItemSpy.mockRestore();
      window.localStorage.setItem = originalSetItem;
    }
  });

  it('exposes stepped zoom, WebP download link, and citation copy controls in LightboxModal', async () => {
    const user = userEvent.setup();
    const plate = GALLERY_ITEMS[0];
    render(<LightboxModal item={plate} items={[plate]} onClose={vi.fn()} />);

    const downloadLink = screen.getByRole('link', { name: `Download ${plate.caption}` });
    expect(downloadLink.getAttribute('href')).toBe(plate.variant?.full);

    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByText('150%')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Cite photo/i }));
    await user.click(screen.getByRole('button', { name: 'Chicago' }));
    expect(screen.getByRole('button', { name: /Copy citation/i })).toBeTruthy();
  });
});
