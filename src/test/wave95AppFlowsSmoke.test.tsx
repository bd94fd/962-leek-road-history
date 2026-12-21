import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LeafletMockState } from '../components/HistoricMapTab.testUtils';

const { leafletStateRef } = vi.hoisted(() => ({
  leafletStateRef: { current: null as LeafletMockState | null },
}));

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  const state = createLeafletMockState();
  leafletStateRef.current = state;
  return createLeafletModuleMock(state);
});

import App from '../App';

function mockMatchMediaForViewport(isMobile: boolean) {
  const original = window.matchMedia;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => {
      const matches =
        query.includes('max-width: 767px') || query.includes('max-width: 639px')
          ? isMobile
          : query.includes('min-width: 768px') || query.includes('min-width: 1024px')
            ? !isMobile
            : false;
      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    },
  });
  return () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: original,
    });
  };
}

describe('Wave 95 — PR #155–#164 end-to-end <App /> smoke flows', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('renders Wayback Archived copy pills on #tab=sources pointing to web.archive.org', async () => {
    window.history.replaceState(null, '', '/#tab=sources');
    render(<App />);

    const archivedLinks = await screen.findAllByRole(
      'link',
      { name: /^Archived copy · .* \(opens in new tab\)$/i },
      { timeout: 5000 }
    );
    expect(archivedLinks.length).toBeGreaterThan(0);
    const firstHref = archivedLinks[0].getAttribute('href') ?? '';
    expect(firstHref).toMatch(/^https:\/\/web\.archive\.org\/web\/\d{14}\/https?:\/\//);
    expect(archivedLinks[0].getAttribute('rel')).toContain('noopener');
  });

  it('supports mobile <768px MobileMapPinCard and MobileMapToolsDrawer with KML export', async () => {
    const restoreMatchMedia = mockMatchMediaForViewport(true);
    const originalCreateObjectURL = URL.createObjectURL;
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-kml');
    const revokeObjectUrlSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createObjectUrlSpy,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeObjectUrlSpy,
    });
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    window.history.replaceState(null, '', '/#tab=map');
    try {
      const user = userEvent.setup();
      render(<App />);

      const moreToolsBtn = await screen.findByRole(
        'button',
        { name: /More map tools/i },
        { timeout: 5000 }
      );

      // Tap a landmark pin on mobile to reveal MobileMapPinCard
      await waitFor(() => {
        expect((leafletStateRef.current?.markerInstances.length ?? 0) > 0).toBe(true);
      });
      const targetMarker = leafletStateRef.current?.markerInstances.find((m) =>
        String(m.options?.title ?? '').includes('962 Leek Road')
      );
      expect(targetMarker).toBeDefined();
      act(() => {
        for (const handler of targetMarker?.handlers.click ?? []) {
          handler();
        }
      });

      const pinCard = await screen.findByTestId('mobile-map-pin-card', {}, { timeout: 5000 });
      expect(pinCard.textContent).toContain('962 Leek Road');

      // Open MobileMapToolsDrawer -> expand Coal Seams, Boreholes & Heritage Layers -> click KML export
      await user.click(moreToolsBtn);
      const drawer = await screen.findByTestId('mobile-map-tools-drawer', {}, { timeout: 5000 });
      const researchToggle = within(drawer).getByRole('button', {
        name: /Coal Seams, Boreholes & Heritage Layers/i,
      });
      await user.click(researchToggle);

      const kmlBtn = await within(drawer).findByRole(
        'button',
        { name: /^KML$/i },
        { timeout: 5000 }
      );
      await user.click(kmlBtn);
      expect(createObjectUrlSpy).toHaveBeenCalled();
    } finally {
      anchorClickSpy.mockRestore();
      Object.defineProperty(URL, 'createObjectURL', {
        configurable: true,
        writable: true,
        value: originalCreateObjectURL,
      });
      restoreMatchMedia();
    }
  });

  it('shows StoryReaderModal cross-story audio notice and switches playback to the newly opened story', async () => {
    const originalAudio = globalThis.Audio;
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();

    class MockAudio {
      src = '';
      preload = '';
      currentTime = 0;
      duration = 60;
      paused = true;
      playbackRate = 1;
      private listeners = new Map<string, Set<() => void>>();

      addEventListener(event: string, cb: () => void) {
        if (!this.listeners.has(event)) this.listeners.set(event, new Set());
        this.listeners.get(event)?.add(cb);
      }
      removeEventListener(event: string, cb: () => void) {
        this.listeners.get(event)?.delete(cb);
      }
      play() {
        this.paused = false;
        playMock(this.src);
        for (const cb of this.listeners.get('playing') ?? []) cb();
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        pauseMock();
      }
      load() {}
    }

    vi.stubGlobal('Audio', MockAudio);
    window.history.replaceState(null, '', '/#tab=explore&story=steam-trains-down-the-road');

    try {
      const user = userEvent.setup();
      render(<App />);

      const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
      const playBtn = await within(dialog).findByRole(
        'button',
        { name: 'Play read-aloud' },
        { timeout: 5000 }
      );
      await user.click(playBtn);
      await waitFor(() => {
        expect(playMock).toHaveBeenCalled();
      });

      // Navigate hash to a second story while Story A audio is still playing
      window.history.replaceState(null, '', '/#tab=explore&story=turnpike-road-and-buses');
      fireEvent(window, new HashChangeEvent('hashchange'));

      const notice = await screen.findByTestId('story-other-audio-notice', {}, { timeout: 5000 });
      expect(notice.textContent).toContain('Currently playing:');
      const switchBtn = within(notice).getByRole('button', { name: /Switch to this story/i });
      const callsBeforeSwitch = playMock.mock.calls.length;
      await user.click(switchBtn);

      await waitFor(() => {
        expect(playMock.mock.calls.length).toBeGreaterThan(callsBeforeSwitch);
      });
      await waitFor(() => {
        expect(screen.queryByTestId('story-other-audio-notice')).toBeNull();
      });
    } finally {
      vi.stubGlobal('Audio', originalAudio);
    }
  });

  it('exposes OSGB E/N readout, Measure mode, Locate Me GPS button, and KML export on desktop HistoricMapTab', async () => {
    const restoreMatchMedia = mockMatchMediaForViewport(false);
    const originalCreateObjectURL = URL.createObjectURL;
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-desktop-kml');
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createObjectUrlSpy,
    });
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    window.history.replaceState(null, '', '/#tab=map');
    try {
      const user = userEvent.setup();
      render(<App />);

      // OSGB E/N readout & Locate Me GPS control are rendered on the map canvas
      const osgbReadout = await screen.findByTestId('live-osgb-readout', {}, { timeout: 5000 });
      expect(osgbReadout.textContent).toContain('OS Grid: SJ');
      const eastNorth = screen.getByTestId('live-osgb-eastnorth');
      expect(eastNorth.textContent).toMatch(/\d+\s*E,\s*\d+\s*N/);

      const locateBtn = screen.getByRole('button', { name: 'Locate me on the map' });
      expect(locateBtn).toBeTruthy();

      // Open More map tools -> Layers & Filters -> Research & Map Layers -> Distance measure mode
      const moreToolsBtn = screen.getByRole('button', { name: /More map tools/i });
      await user.click(moreToolsBtn);

      const layersBtn = await screen.findByRole(
        'button',
        { name: /Layers & Filters/i },
        { timeout: 5000 }
      );
      await user.click(layersBtn);

      const researchLayersBtn = await screen.findByRole(
        'button',
        { name: /Research & Map Layers/i },
        { timeout: 5000 }
      );
      await user.click(researchLayersBtn);

      const measureGroup = await screen.findByRole(
        'group',
        { name: 'Map measurement tool' },
        { timeout: 5000 }
      );
      const distanceBtn = within(measureGroup).getByRole('button', { name: /Distance/i });
      await user.click(distanceBtn);
      await waitFor(() => {
        expect(screen.getByText(/Distance Measure:/i)).toBeTruthy();
      });

      // Open More menu -> KML export
      const moreMenuBtn = screen.getByRole('button', { name: /^More$/i });
      await user.click(moreMenuBtn);

      const kmlBtn = await screen.findByRole('menuitem', { name: /KML/i }, { timeout: 5000 });
      await user.click(kmlBtn);
      expect(createObjectUrlSpy).toHaveBeenCalled();
    } finally {
      anchorClickSpy.mockRestore();
      Object.defineProperty(URL, 'createObjectURL', {
        configurable: true,
        writable: true,
        value: originalCreateObjectURL,
      });
      restoreMatchMedia();
    }
  });
});
