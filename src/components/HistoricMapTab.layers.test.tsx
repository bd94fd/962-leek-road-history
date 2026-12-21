import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HISTORIC_AERIAL_VIEWS, type HISTORIC_OVERLAYS, LOCAL_MAP_PLATES } from '../data/mapData';
import { buildHashState, parseHashState } from '../utils/hashState';

const leafletState = vi.hoisted(() => ({
  tileLayerInstances: [] as import('./HistoricMapTab.testUtils').TileLayerRecord[],
  imageOverlayInstances: [] as import('./HistoricMapTab.testUtils').ImageOverlayRecord[],
  wmsLayerInstances: [] as import('./HistoricMapTab.testUtils').WmsLayerRecord[],
  markerInstances: [] as import('./HistoricMapTab.testUtils').MarkerRecord[],
  polylineInstances: [] as import('./HistoricMapTab.testUtils').PolylineRecord[],
  mapHandlers: {} as Record<string, ((event?: unknown) => void)[]>,
  markerMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn(),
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

const { tileLayerInstances, imageOverlayInstances, markerInstances, mapHandlers } = leafletState;

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock } = await import('./HistoricMapTab.testUtils');
  return createLeafletModuleMock(leafletState);
});

import HistoricMapTab from './HistoricMapTab';
import { resetLeafletMockState } from './HistoricMapTab.testUtils';

describe('HistoricMapTab component — layers, overlays & performance', () => {
  beforeEach(() => {
    for (const m of markerInstances) {
      m.element.remove();
    }
    resetLeafletMockState(leafletState);
    localStorage.clear();
  });

  it('reactively syncs initialMapParams changes after initial mount without echoing back', async () => {
    const onMapStateChange = vi.fn();
    const { rerender } = render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 2 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(
      within(tourRegion).getByRole('heading', {
        level: 3,
        name: /Biddulph Valley Railway & Hanley–Bucknall Colliery/i,
      })
    ).toBeTruthy();
    onMapStateChange.mockClear();

    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 5 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const updatedTourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    const step5Btn = within(updatedTourRegion).getByRole('button', { name: /^5\./ });
    expect(step5Btn.getAttribute('aria-current')).toBe('step');
    expect(onMapStateChange).not.toHaveBeenCalled();

    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ opacity: 35 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const opacitySlider = screen.getByRole('slider') as HTMLInputElement;
    expect(opacitySlider.value).toBe('35');
    expect(onMapStateChange).not.toHaveBeenCalled();
  });

  it('switches guided tours from a coordinate-less deep link and reverts on Browser Back without echoing', async () => {
    const user = userEvent.setup();
    const onMapStateChange = vi.fn();
    const { rerender } = render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 2 }}
        onMapStateChange={onMapStateChange}
      />
    );

    const tourSelect = screen.getByLabelText('Select guided tour') as HTMLSelectElement;
    expect(tourSelect.value).toBe('chronological-era');
    onMapStateChange.mockClear();

    await user.selectOptions(tourSelect, 'industrial-mining-railway');

    expect(tourSelect.value).toBe('industrial-mining-railway');
    expect(onMapStateChange).toHaveBeenCalled();
    const lastCall = onMapStateChange.mock.calls.at(-1);
    expect(lastCall?.[0]).toMatchObject({
      tour: 'industrial-mining-railway',
      tourStep: 1,
    });
    expect(lastCall?.[1]).toBe(false);

    // Simulate App.tsx syncing the emitted mapParams back via URL hash state
    const emittedParams = lastCall?.[0];
    onMapStateChange.mockClear();
    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={emittedParams}
        onMapStateChange={onMapStateChange}
      />
    );
    expect(tourSelect.value).toBe('industrial-mining-railway');
    expect(onMapStateChange).not.toHaveBeenCalled();

    // Simulate Browser Back restoring the previous coordinate-less initialMapParams
    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{ tour: 'chronological-era', tourStep: 2 }}
        onMapStateChange={onMapStateChange}
      />
    );

    expect(tourSelect.value).toBe('chronological-era');
    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    const step2Btn = within(tourRegion).getByRole('button', { name: /^2\./ });
    expect(step2Btn.getAttribute('aria-current')).toBe('step');
    expect(onMapStateChange).not.toHaveBeenCalled();
  });

  it('closes floating Layers & Filters popover on Escape returning focus to trigger, exposes More menu, mounts 4-sheet OS 6-inch local plates, local-only 1902 Hospital plan, and 1931–1937 aerial camera pins', async () => {
    const user = userEvent.setup();
    const onSelectImage = vi.fn();
    render(<HistoricMapTab onSelectImage={onSelectImage} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    // 1. Layers & Filters popover opens and closes on Escape returning focus to trigger
    const layersBtn = screen.getByRole('button', { name: /Layers & Filters/i });
    await user.click(layersBtn);
    expect(screen.getByRole('complementary', { name: 'Layers and Filters' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('complementary', { name: 'Layers and Filters' })).toBeNull();
    expect(document.activeElement).toBe(layersBtn);

    // 2. More menu exposes Copy Link and NLS Side-by-Side
    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    await user.click(moreBtn);
    expect(screen.getByRole('menuitem', { name: /Copy Link to current map view/i })).toBeTruthy();
    expect(
      screen.getByRole('menuitem', { name: /Historic Maps Side-by-Side/i }).getAttribute('href')
    ).toContain('maps.nls.uk');
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(moreBtn);

    // 3. Switching to Local Plates mounts the stitched OS 6-inch corridor plate
    await user.click(layersBtn);
    await user.click(screen.getByRole('button', { name: /Research & Map Layers/i }));
    imageOverlayInstances.length = 0;
    await user.click(screen.getByRole('button', { name: 'Offline Map Scans' }));
    const osPlates = imageOverlayInstances.filter((img) =>
      img.url.includes('nls_1888_1913_os_six_inch_2nd_ed_corridor')
    );
    expect(osPlates).toHaveLength(1);

    // 4. Selecting local-only 1902 Bucknall Hospital plan mounts its local plate and updates Split Curtain labels
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    await user.selectOptions(historicSelect, 'bucknall-hospital-1902');
    expect(
      imageOverlayInstances.some((img) =>
        img.url.includes('commons_1902_bucknall_hospital_plan_wellcome_v0047600')
      )
    ).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    const curtainOverlay = screen.getByTestId('split-curtain-overlay');
    expect(within(curtainOverlay).getByText('1902 Hospital Plan')).toBeTruthy();

    // 5. Enabling 1931–1937 Aerials mounts 6 camera markers and clicking one opens its lightbox plate
    if (!screen.queryByRole('button', { name: /1931–1937 Aerials/i })) {
      await user.click(layersBtn);
    }
    const markerCountBeforeAerials = markerInstances.length;
    await user.click(screen.getByRole('button', { name: /1931–1937 Aerials \(6\)/i }));
    expect(markerInstances.length).toBe(markerCountBeforeAerials + HISTORIC_AERIAL_VIEWS.length);

    const firstAerialMarker = markerInstances[markerCountBeforeAerials];
    act(() => {
      firstAerialMarker.handlers.click?.forEach((cb) => {
        cb();
      });
    });
    expect(onSelectImage).toHaveBeenCalledTimes(1);
    expect(onSelectImage.mock.calls[0][0].file).toBe(HISTORIC_AERIAL_VIEWS[0].imageFile);
  });

  it('mounts all 10 NLS S3 overlays with verified maxNativeZoom, propagates tms: true only for nls-25k, provides local fallbacks, and round-trips URL hashes', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    const layersBtn = screen.getByRole('button', { name: /Layers & Filters/i });
    await user.click(layersBtn);
    const historicSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;

    const expectedOverlays: Array<{
      id: (typeof HISTORIC_OVERLAYS)[number]['id'];
      urlPart: string;
      maxNativeZoom: number;
      tms: boolean;
      fallbackPart: string;
    }> = [
      {
        id: 'nls-6inch',
        urlPart: 'os/6inchsecond/',
        maxNativeZoom: 17,
        tms: false,
        fallbackPart: 'nls_1888_1913_os_six_inch_2nd_ed_corridor',
      },
      {
        id: 'nls-6inch-1st',
        urlPart: 'os/six-inch-staffordshire/',
        maxNativeZoom: 17,
        tms: false,
        fallbackPart: 'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor',
      },
      {
        id: 'nls-25inch',
        urlPart: '25_inch/stafford/',
        maxNativeZoom: 18,
        tms: false,
        fallbackPart: 'nls_1898_1900_os_25inch_staffs_xii_14_corridor',
      },
      {
        id: 'nls-1inch',
        urlPart: '1inch_2nd_ed/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'nls_1898_1904_os_one_inch_2nd_ed_corridor',
      },
      {
        id: 'nls-popular-1919',
        urlPart: 'os/popular-england/',
        maxNativeZoom: 15,
        tms: false,
        fallbackPart: 'nls_1919_1926_os_one_inch_popular_corridor',
      },
      {
        id: 'nls-land-use-1930s',
        urlPart: 'land_uti_eng/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'nls_1930s_land_utilisation_survey_corridor',
      },
      {
        id: 'nls-25k',
        urlPart: 'os/25000/',
        maxNativeZoom: 16,
        tms: true,
        fallbackPart: 'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor',
      },
      {
        id: 'nls-newpopular-1945',
        urlPart: 'os/newpopular/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'nls_1945_1947_os_one_inch_new_popular_corridor',
      },
      {
        id: 'nls-natgrid-10k',
        urlPart: 'os/britain10knatgrid/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor',
      },
      {
        id: 'nls-bgs-sheet123',
        urlPart: 'geological/oneincheng/',
        maxNativeZoom: 16,
        tms: false,
        fallbackPart: 'nls_bgs_sheet123_geology_corridor',
      },
    ];

    for (const cfg of expectedOverlays) {
      // Verify LOCAL_MAP_PLATES fallback exists
      expect(LOCAL_MAP_PLATES[cfg.id]).toBeDefined();
      expect(LOCAL_MAP_PLATES[cfg.id].imageFile).toContain(cfg.fallbackPart);

      // Verify URL hash round-trip
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        map: { historic: cfg.id },
      });
      const parsed = parseHashState(hash);
      if (cfg.id === 'nls-6inch') {
        expect(parsed.map?.historic).toBeUndefined();
      } else {
        expect(hash).toContain(`historic=${cfg.id}`);
        expect(parsed.map?.historic).toBe(cfg.id);
      }

      // Select overlay in UI and verify Leaflet tileLayer arguments
      tileLayerInstances.length = 0;
      if (historicSelect.value !== cfg.id) {
        await user.selectOptions(historicSelect, cfg.id);
        const mounted = tileLayerInstances[tileLayerInstances.length - 1];
        expect(mounted).toBeDefined();
        expect(mounted.url).toContain('https://mapseries-tilesets.s3.amazonaws.com/');
        expect(mounted.url).toContain(cfg.urlPart);
        expect(mounted.options.maxNativeZoom).toBe(cfg.maxNativeZoom);
        expect(mounted.options.tms).toBe(cfg.tms);
      }
    }
  });

  it('supports comparing any two historic or modern layers directly in header with Swap, TMS/mosaic/local-only base slot mounting, and SplitCurtainSlider label sync', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    const leftSelect = screen.getByLabelText(/Historic OS Map Overlay/i) as HTMLSelectElement;
    const rightSelect = screen.getByLabelText(
      /Right comparison layer|Base map layer/i
    ) as HTMLSelectElement;
    const swapBtn = screen.getByRole('button', { name: /Swap/i });

    // Select two historic maps: 1950s OS 1:10,560 on Left vs 1877–1889 OS 6-inch 1st Ed. on Right
    tileLayerInstances.length = 0;
    await user.selectOptions(leftSelect, 'nls-natgrid-10k');
    await user.selectOptions(rightSelect, 'nls-6inch-1st');
    expect(
      tileLayerInstances.some(
        (t) => t.url.includes('os/britain10knatgrid/') && t.options.maxNativeZoom === 16
      )
    ).toBe(true);
    expect(
      tileLayerInstances.some(
        (t) => t.url.includes('os/six-inch-staffordshire/') && t.options.maxNativeZoom === 17
      )
    ).toBe(true);

    // Switch to Split Curtain and verify both labels match the two historic layers
    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    const curtainSlider = screen.getByRole('slider', { name: /Compare|Split/i });
    expect(curtainSlider.getAttribute('aria-valuetext')).toContain('1949');
    expect(curtainSlider.getAttribute('aria-valuetext')).toContain('1874');

    // Swap layers and verify selectors and curtain labels swap
    await user.click(swapBtn);
    expect(leftSelect.value).toBe('nls-6inch-1st');
    expect(rightSelect.value).toBe('nls-natgrid-10k');

    // Mount nls-25k in the right/base slot -> tms: true must propagate
    tileLayerInstances.length = 0;
    await user.selectOptions(rightSelect, 'nls-25k');
    expect(
      tileLayerInstances.some((t) => t.url.includes('os/25000/') && t.options.tms === true)
    ).toBe(true);

    // Mount local-only bucknall-hospital-1902 in the right/base slot -> mounts imageOverlay without crashing
    imageOverlayInstances.length = 0;
    await user.selectOptions(rightSelect, 'bucknall-hospital-1902');
    expect(
      imageOverlayInstances.some((c) =>
        c.url.includes('commons_1902_bucknall_hospital_plan_wellcome_v0047600')
      )
    ).toBe(true);
  });

  it('anchors Layers & Filters popover with top-full mt-2 inside header, wraps mobile Fade slider, and supports WAI-ARIA More menu keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab isActive onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    // Fade slider wraps cleanly on mobile (basis-full sm:basis-auto sm:flex-1)
    const slider = screen.getByLabelText(/Time-Travel Opacity/i);
    expect(slider.parentElement?.className).toContain('basis-full');
    expect(slider.parentElement?.className).toContain('sm:basis-auto');
    expect(slider.parentElement?.className).toContain('sm:flex-1');

    // Layers & Filters popover is anchored inside the header section with top-full mt-2
    const controlsSection = screen.getByRole('region', { name: 'Time Travel Map Controls' });
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    const popover = document.getElementById('historic-map-layers-popover');
    if (!popover) throw new Error('Expected #historic-map-layers-popover to be rendered');
    expect(controlsSection.contains(popover)).toBe(true);
    expect(popover.className).toContain('top-full');
    expect(popover.className).toContain('mt-2');
    expect(popover.className).not.toContain('top-[104px]');
    expect(popover.className).not.toContain('sm:top-[64px]');

    // Close Layers popover and open More menu
    await user.keyboard('{Escape}');
    const moreBtn = screen.getByRole('button', { name: /^More$/i });
    await user.click(moreBtn);

    const moreMenu = document.getElementById('historic-map-more-menu');
    if (!moreMenu) throw new Error('Expected #historic-map-more-menu to be rendered');
    expect(moreMenu.className).toContain('left-0');
    expect(moreMenu.className).toContain('sm:left-auto');
    expect(moreMenu.className).toContain('sm:right-0');
    expect(moreMenu.className).toContain('max-w-[calc(100vw-2rem)]');

    const menuItems = within(moreMenu).getAllByRole('menuitem');
    expect(menuItems.length).toBeGreaterThanOrEqual(2);
    expect(document.activeElement).toBe(menuItems[0]);

    // ArrowDown -> next item, End -> last item, Home -> first item, Escape -> closes & returns focus
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(menuItems[1]);
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(menuItems[menuItems.length - 1]);
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(menuItems[0]);
    await user.keyboard('{Escape}');
    expect(document.getElementById('historic-map-more-menu')).toBeNull();
    expect(document.activeElement).toBe(moreBtn);
  });

  it('gives 1931–1937 aerial camera pins 44x44px touch targets and full keyboard accessibility, and persists Wave 2 params in URL hash', async () => {
    const user = userEvent.setup();
    const onMapStateChange = vi.fn();
    const onSelectImage = vi.fn();

    const { rerender } = render(
      <HistoricMapTab isActive onMapStateChange={onMapStateChange} onSelectImage={onSelectImage} />
    );

    // Enable Split mode, Aerials, and Local Plates and verify Wave 2 params emitted
    await user.click(screen.getByRole('button', { name: /More map tools/i }));
    await user.click(screen.getByRole('button', { name: 'Split Curtain' }));
    await user.click(screen.getByRole('button', { name: /Layers & Filters/i }));
    await user.click(screen.getByRole('button', { name: /1931–1937 Aerials/i }));
    await user.click(screen.getByRole('button', { name: /Research & Map Layers/i }));
    await user.click(screen.getByRole('button', { name: 'Offline Map Scans' }));

    const lastEmit = onMapStateChange.mock.calls[onMapStateChange.mock.calls.length - 1]?.[0];
    expect(lastEmit).toMatchObject({
      comparisonMode: 'split',
      showAerialViews: true,
      tileMode: 'local',
    });

    // Verify 44x44px aerial camera pin iconSize & keyboard accessibility
    const aerialMarkers = markerInstances.filter((m) =>
      String((m.options?.icon as { className?: string } | undefined)?.className ?? '').includes(
        'leek962-aerial-pin'
      )
    );
    expect(aerialMarkers.length).toBeGreaterThanOrEqual(2);
    expect(
      (aerialMarkers[0].options?.icon as { iconSize?: number[] } | undefined)?.iconSize
    ).toEqual([44, 44]);
    expect(
      (aerialMarkers[0].options?.icon as { iconAnchor?: number[] } | undefined)?.iconAnchor
    ).toEqual([22, 22]);
    const firstEl = aerialMarkers[0].element;
    const secondEl = aerialMarkers[1].element;
    expect(firstEl.getAttribute('role')).toBe('button');
    expect(firstEl.getAttribute('aria-label')).toContain('193');
    expect(firstEl.getAttribute('tabindex')).toBe('0');
    expect(secondEl.getAttribute('tabindex')).toBe('-1');

    // ArrowRight moves roving tabindex to second aerial pin
    const arrowRightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    for (const cb of aerialMarkers[0].handlers.keydown ?? []) {
      cb({ originalEvent: arrowRightEvent });
    }
    expect(secondEl.getAttribute('tabindex')).toBe('0');
    expect(firstEl.getAttribute('tabindex')).toBe('-1');

    // Enter activates the aerial pin and opens the lightbox
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    for (const cb of aerialMarkers[1].handlers.keydown ?? []) {
      cb({ originalEvent: enterEvent });
    }
    expect(onSelectImage).toHaveBeenCalled();

    // Inbound initialMapParams update restores Wave 2 params cleanly
    rerender(
      <HistoricMapTab
        isActive
        onMapStateChange={onMapStateChange}
        onSelectImage={onSelectImage}
        initialMapParams={{
          base: 'esri-aerial',
          historic: 'nls-1inch',
          comparisonMode: 'split',
          splitPercent: 75,
          showAerialViews: true,
          tileMode: 'local',
        }}
      />
    );
    const curtainSlider = screen.getByRole('slider', { name: /Compare|Split/i });
    expect(curtainSlider.getAttribute('aria-valuenow')).toBe('75');
  });

  it('isolates Leaflet mousemove OSGB36 readout and opacity slider drag ticks from parent re-renders and per-tick URL state commits', async () => {
    const onMapStateChange = vi.fn();
    let renderCount = 0;
    const onRender = () => {
      renderCount += 1;
    };

    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    const cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    try {
      render(
        <Profiler id="historic-map" onRender={onRender}>
          <HistoricMapTab isActive onMapStateChange={onMapStateChange} onSelectImage={vi.fn()} />
        </Profiler>
      );

      const rendersAfterMount = renderCount;
      onMapStateChange.mockClear();

      // 1. Repeated Leaflet mousemove events update readout via rAF without re-rendering HistoricMapTab
      const handlers = mapHandlers.mousemove ?? [];
      expect(handlers.length).toBeGreaterThan(0);
      act(() => {
        for (let i = 0; i < 6; i += 1) {
          for (const cb of handlers) {
            cb({ latlng: { lat: 53.02656 + i * 0.0001, lng: -2.15276 } });
          }
        }
        while (rafCallbacks.length > 0) {
          const fn = rafCallbacks.shift();
          fn?.(16);
        }
      });

      // Readout updated inside LiveOsgbReadout; 6 mousemoves coalesced into at most 1 child commit
      expect(screen.getByTestId('live-osgb-readout').textContent).toContain('OS Grid: SJ');
      expect(renderCount - rendersAfterMount).toBeLessThanOrEqual(1);

      // 2. Rapid opacity slider drags apply Leaflet opacity immediately without firing onMapStateChange per tick
      fireEvent.click(screen.getByRole('button', { name: /More map tools/i }));
      const opacitySlider = document.getElementById('time-travel-slider') as HTMLInputElement;
      expect(opacitySlider).toBeTruthy();
      fireEvent.change(opacitySlider, { target: { value: '50' } });
      fireEvent.change(opacitySlider, { target: { value: '45' } });
      fireEvent.change(opacitySlider, { target: { value: '40' } });

      expect(onMapStateChange).not.toHaveBeenCalled();
      const historicLayer = tileLayerInstances[tileLayerInstances.length - 1];
      expect(historicLayer.opacity).toBeCloseTo(0.4, 2);

      // Pointer up commits final opacity once
      fireEvent.pointerUp(opacitySlider);
      expect(onMapStateChange).toHaveBeenCalledTimes(1);
      expect(onMapStateChange.mock.calls[0]?.[0]).toMatchObject({ opacity: 40 });
    } finally {
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    }
  });

  it('stacks mobile map layer selectors in a two-row grid, caps mobile canvas height, and uses editorial typography tokens on heritage and borehole cards', async () => {
    const user = userEvent.setup();
    render(<HistoricMapTab onSelectImage={vi.fn()} />);
    const moreToolsBtn = screen.queryByRole('button', { name: /More map tools/i });
    if (moreToolsBtn?.getAttribute('aria-expanded') === 'false') fireEvent.click(moreToolsBtn);

    const dualBar = screen.getByTestId('map-dual-layer-bar');
    expect(dualBar.className).toContain('grid');
    expect(dualBar.className).toContain('grid-cols-[minmax(0,1fr)_auto]');
    expect(dualBar.className).toContain('sm:flex');
    expect(dualBar.className).toContain('sm:flex-nowrap');

    const osSelect = document.getElementById('historic-os-select') as HTMLSelectElement;
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    const initialOs = osSelect.value;
    const initialBase = baseSelect.value;
    await user.click(screen.getByRole('button', { name: 'Swap comparison map layers' }));
    expect(osSelect.value).toBe(initialBase);
    expect(baseSelect.value).toBe(initialOs);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    const mapWrapper = mapCanvas.parentElement?.parentElement;
    expect(mapWrapper?.className).toContain(
      'h-[calc(100dvh-var(--mobile-bottom-nav-height,4.25rem)-env(safe-area-inset-bottom,0px)-10.75rem)]'
    );
    expect(mapWrapper?.className).toContain('min-h-[340px]');
    expect(mapWrapper?.className).toContain('sm:h-[520px]');
    expect(mapWrapper?.className).not.toContain('h-[460px]');

    const refSection = screen.getByRole('region', {
      name: 'Geological Boreholes and Listed Heritage Records',
    });
    await user.click(
      within(refSection).getByRole('button', {
        name: /Geological Boreholes & Listed Heritage Records \(135\)/i,
      })
    );
    const heritageCards = refSection.querySelectorAll(
      'article[data-record-id^="statutory-heritage-"]'
    );
    expect(heritageCards.length).toBeGreaterThan(0);
    for (const card of heritageCards) {
      const paragraphs = card.querySelectorAll('p');
      expect(paragraphs[0]?.className).toContain('text-copy-value');
      expect(paragraphs[0]?.className).not.toContain('text-sm');
      expect(paragraphs[1]?.className).toContain('text-copy-secondary');
      expect(paragraphs[1]?.className).not.toContain('text-sm');
    }

    const boreholeCards = refSection.querySelectorAll('article[data-record-id^="bgs-borehole-"]');
    expect(boreholeCards.length).toBeGreaterThan(0);
    for (const card of boreholeCards) {
      const paragraphs = card.querySelectorAll('p');
      expect(paragraphs[0]?.className).toContain('text-copy-value');
      expect(paragraphs[0]?.className).not.toContain('text-sm');
      expect(paragraphs[1]?.className).toContain('text-copy-secondary');
      expect(paragraphs[1]?.className).not.toContain('text-sm');
    }
  });

  it('Wave 55: switches baseLayerId & reveals under fade on osm/esri-aerial plate chips, handles borehole/heritage focus handoff at zoom 17 with 44x44px ARIA markers, and computes dynamic BGS counts', async () => {
    const user = userEvent.setup();
    const { BGS_BOREHOLES, STATUTORY_HERITAGE_RECORDS } = await import('../data/mapData');
    const expectedScans = BGS_BOREHOLES.filter((bh) => Boolean(bh.scanUrl)).length;
    const expectedGeoRecords = BGS_BOREHOLES.length - expectedScans;

    const firstBh = BGS_BOREHOLES[0];
    const firstHeritage = STATUTORY_HERITAGE_RECORDS[0];

    const { rerender } = render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        focusedItemId={`bgs-borehole-${firstBh.id}`}
        focusRequestNonce={1}
      />
    );

    // Dynamic BGS PDF scan / GeoRecords counts match BGS_BOREHOLES
    expect(
      screen.getByText(
        new RegExp(
          `${expectedScans} open PDF scan logs across SJ84NE & SJ94NW \\+ ${expectedGeoRecords} GeoRecords entries`,
          'i'
        )
      )
    ).toBeTruthy();

    // Borehole focus handoff activates borehole layer and pans to zoom 17
    expect(leafletState.setViewMock).toHaveBeenCalledWith(
      [firstBh.lat, firstBh.lon],
      17,
      expect.anything()
    );

    // Borehole markers use 44x44px hitboxes and ARIA button semantics
    const boreholeMarkers = markerInstances.filter(
      (m) =>
        (m.options?.icon as { className?: string } | undefined)?.className ===
        'leek962-borehole-pin'
    );
    expect(boreholeMarkers.length).toBeGreaterThan(0);
    expect(
      (boreholeMarkers[0].options?.icon as { iconSize?: [number, number] } | undefined)?.iconSize
    ).toEqual([44, 44]);
    expect(boreholeMarkers[0].element.getAttribute('role')).toBe('button');

    // Statutory heritage focus handoff activates heritage layer and pans to zoom 17
    leafletState.setViewMock.mockClear();
    rerender(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        focusedItemId={`statutory-heritage-${firstHeritage.id}`}
        focusRequestNonce={2}
      />
    );
    expect(leafletState.setViewMock).toHaveBeenCalledWith(
      [firstHeritage.lat, firstHeritage.lon],
      17,
      expect.anything()
    );
    const heritageMarkers = markerInstances.filter(
      (m) =>
        (m.options?.icon as { className?: string } | undefined)?.className ===
        'leek962-heritage-pin'
    );
    expect(heritageMarkers.length).toBeGreaterThan(0);
    expect(
      (heritageMarkers[0].options?.icon as { iconSize?: [number, number] } | undefined)?.iconSize
    ).toEqual([44, 44]);
    expect(heritageMarkers[0].element.getAttribute('role')).toBe('button');

    // Clicking esri-aerial local plate search chip sets baseLayerId and reveals under fade (opacity 0)
    const esriPlate = LOCAL_MAP_PLATES['esri-aerial'];
    fireEvent.click(screen.getByRole('button', { name: /More map tools/i }));
    const searchInput = document.getElementById('map-search') as HTMLInputElement;
    expect(searchInput).toBeTruthy();
    await user.type(searchInput, 'esri-aerial');
    const aerialPlateChip = await screen.findByRole('button', {
      name: esriPlate.label,
    });
    await user.click(aerialPlateChip);
    const baseSelect = document.getElementById('historic-base-select') as HTMLSelectElement;
    const opacitySlider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    expect(baseSelect.value).toBe('esri-aerial');
    expect(opacitySlider.value).toBe('0');
  });
});
