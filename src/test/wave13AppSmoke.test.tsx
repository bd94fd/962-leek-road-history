import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ImageOverlayRecord,
  MarkerRecord,
  PolylineRecord,
  TileLayerRecord,
  WmsLayerRecord,
} from '../components/HistoricMapTab.testUtils';

const leafletState = vi.hoisted(() => ({
  tileLayerInstances: [] as TileLayerRecord[],
  imageOverlayInstances: [] as ImageOverlayRecord[],
  wmsLayerInstances: [] as WmsLayerRecord[],
  markerInstances: [] as MarkerRecord[],
  polylineInstances: [] as PolylineRecord[],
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
  latLngToLayerPointMock: vi.fn((latlng: [number, number] | { lat: number; lng: number }) => {
    const lat = Array.isArray(latlng) ? latlng[0] : latlng.lat;
    const lng = Array.isArray(latlng) ? latlng[1] : latlng.lng;
    return {
      x: Math.round((lng + 2.15276) * 50000 + 320),
      y: Math.round((53.02656 - lat) * 80000 + 240),
    };
  }),
  layerPointToLatLngMock: vi.fn((pt: { x: number; y: number }) => ({
    lat: 53.02656 - (pt.y - 240) / 80000,
    lng: -2.15276 + (pt.x - 320) / 50000,
  })),
}));

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock } = await import('../components/HistoricMapTab.testUtils');
  return createLeafletModuleMock(leafletState);
});

import App from '../App';
import { resetLeafletMockState } from '../components/HistoricMapTab.testUtils';

describe('Wave 13 App-level shell smoke tests', () => {
  beforeEach(() => {
    for (const m of leafletState.markerInstances) {
      m.element.remove();
    }
    resetLeafletMockState(leafletState);
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('opens the Sources sub-tab directly via /#tab=sources and renders verified bibliography entries', async () => {
    window.history.replaceState(null, '', '/#tab=sources');
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 2, name: /Sources & Repositories/i })
    ).toBeTruthy();
    const houseTablist = await screen.findByRole(
      'tablist',
      { name: '962 & Archive sections' },
      { timeout: 5000 }
    );
    expect(
      within(houseTablist)
        .getByRole('tab', { name: /^Sources \(/ })
        .getAttribute('aria-selected')
    ).toBe('true');
  });

  it('hands off Explore "Walk on Map" to the Map tab with the trail active and syncs #tab=map&trail= hash', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByTestId('trails-passport-toggle'));
    const walkButtons = await screen.findAllByRole('button', { name: /Walk on Map/i });
    expect(walkButtons.length).toBeGreaterThan(0);
    await user.click(walkButtons[0]);

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    await waitFor(() => {
      expect(window.location.hash).toContain('tab=map');
      expect(window.location.hash).toContain('trail=');
    });
  });

  it('syncs #tab=gallery&decade= hash parameter on mount and when changing decade filter', async () => {
    window.history.replaceState(null, '', '/#tab=gallery&decade=1960s');
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Verified Archive Pictures/i,
      })
    ).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));
    const decadeSelect = screen.getByLabelText('Decade') as HTMLSelectElement;
    expect(decadeSelect.value).toBe('1960s');

    await user.selectOptions(decadeSelect, '1930s');
    await waitFor(() => {
      expect(window.location.hash).toContain('tab=gallery');
      expect(window.location.hash).toContain('decade=1930s');
    });
  });

  it('triggers Print Trail (handlePrintTrail), mounts TrailPrintSheet, and cleans up on afterprint', async () => {
    const user = userEvent.setup();
    const originalPrint = window.print;
    const originalCompleteDesc = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'complete'
    );
    const originalDecodeDesc = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'decode'
    );
    let trailSheetMountedAtPrint = false;
    const printSpy = vi.fn(() => {
      trailSheetMountedAtPrint = Boolean(
        document.querySelector('[data-testid="trail-print-sheet"]')
      );
    });

    Object.defineProperty(window, 'print', {
      configurable: true,
      writable: true,
      value: printSpy,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      configurable: true,
      writable: true,
      value: () => Promise.resolve(),
    });

    try {
      render(<App />);
      await user.click(await screen.findByTestId('trails-passport-toggle'));
      const moreBtns = await screen.findAllByRole('button', {
        name: /More actions for/i,
      });
      expect(moreBtns.length).toBeGreaterThan(0);
      await user.click(moreBtns[0]);
      const printTrailBtn = screen.getByRole('menuitem', {
        name: /Print Trail —/i,
      });
      await user.click(printTrailBtn);

      await waitFor(() => {
        expect(printSpy).toHaveBeenCalledTimes(1);
      });
      expect(trailSheetMountedAtPrint).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('afterprint'));
      });
      await waitFor(() => {
        expect(document.querySelector('[data-testid="trail-print-sheet"]')).toBeNull();
      });
    } finally {
      Object.defineProperty(window, 'print', {
        configurable: true,
        writable: true,
        value: originalPrint,
      });
      if (originalCompleteDesc) {
        Object.defineProperty(HTMLImageElement.prototype, 'complete', originalCompleteDesc);
      } else {
        delete (HTMLImageElement.prototype as { complete?: unknown }).complete;
      }
      if (originalDecodeDesc) {
        Object.defineProperty(HTMLImageElement.prototype, 'decode', originalDecodeDesc);
      } else {
        delete (HTMLImageElement.prototype as { decode?: unknown }).decode;
      }
    }
  });

  it('starts live GPS watchPosition in the Map tab and calls clearWatch on unmount', async () => {
    const user = userEvent.setup();
    const watchPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: {
          latitude: 53.0266,
          longitude: -2.1528,
          accuracy: 12,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
          toJSON: () => ({}),
        },
        timestamp: Date.now(),
        toJSON: () => ({}),
      } as GeolocationPosition);
      return 42;
    });
    const clearWatch = vi.fn();
    const originalGeolocation = navigator.geolocation;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn(),
        watchPosition,
        clearWatch,
      },
    });

    try {
      window.history.replaceState(null, '', '/#tab=map');
      const { unmount } = render(<App />);

      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: /Time Travel Map — Bucknall & Hanley/i,
        })
      ).toBeTruthy();

      const locateBtn = screen.getByRole('button', { name: /Locate Me|Live Walk|My Location/i });
      await user.click(locateBtn);

      await waitFor(() => {
        expect(watchPosition).toHaveBeenCalledTimes(1);
      });

      unmount();
      expect(clearWatch).toHaveBeenCalledWith(42);
    } finally {
      Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: originalGeolocation,
      });
    }
  });

  it('clusters nearby map pins at low zoom and expands/spiderfies when clicking a cluster marker', async () => {
    leafletState.getZoomMock.mockImplementation(() => 13);
    leafletState.latLngToLayerPointMock.mockImplementation(() => ({ x: 320, y: 240 }));

    window.history.replaceState(null, '', '/#tab=map&zoom=13');
    render(<App />);

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: /Time Travel Map — Bucknall & Hanley/i,
      })
    ).toBeTruthy();

    await waitFor(() => {
      const clusterMarkers = leafletState.markerInstances.filter((m) =>
        String(m.options.title ?? '').includes('landmarks clustered')
      );
      expect(clusterMarkers.length).toBeGreaterThan(0);
    });

    const clusterMarker = leafletState.markerInstances.find((m) =>
      String(m.options.title ?? '').includes('landmarks clustered')
    );
    expect(clusterMarker).toBeDefined();

    // Clicking the cluster marker triggers zoom/spiderfy expansion
    act(() => {
      for (const handler of clusterMarker?.handlers.click ?? []) {
        handler();
      }
    });

    expect(
      leafletState.fitBoundsMock.mock.calls.length + leafletState.setViewMock.mock.calls.length
    ).toBeGreaterThan(0);
  });
});
