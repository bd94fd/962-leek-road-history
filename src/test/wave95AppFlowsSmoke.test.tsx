import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const originalMatchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');

function mockMatchMediaForViewport(isMobile: boolean) {
  const prevDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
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
    if (prevDescriptor) {
      Object.defineProperty(window, 'matchMedia', prevDescriptor);
    } else {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  };
}

describe('Wave 95 — PR #155–#164 end-to-end <App /> smoke flows', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  afterEach(() => {
    if (originalMatchMediaDescriptor) {
      Object.defineProperty(window, 'matchMedia', originalMatchMediaDescriptor);
    } else {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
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

  it('supports mobile <768px MobileMapPinCard and MobileMapToolsDrawer', async () => {
    const restoreMatchMedia = mockMatchMediaForViewport(true);

    window.history.replaceState(null, '', '/#tab=map');
    try {
      const user = userEvent.setup();
      render(<App />);

      const moreToolsBtn = await screen.findByRole(
        'button',
        { name: /Eras and fade controls/i },
        { timeout: 5000 }
      );

      // Tap a landmark pin on mobile to reveal MobileMapPinCard
      await waitFor(() => {
        expect((leafletStateRef.current?.markerInstances.length ?? 0) > 0).toBe(true);
      });
      const targetMarker = leafletStateRef.current?.markerInstances.find((m) =>
        String(m.options?.title ?? '').includes('Bucknall & Northwood')
      );
      expect(targetMarker).toBeDefined();
      act(() => {
        for (const handler of targetMarker?.handlers.click ?? []) {
          handler();
        }
      });

      const pinCard = await screen.findByTestId('mobile-map-pin-card', {}, { timeout: 5000 });
      expect(pinCard.textContent).toContain('Bucknall & Northwood');

      // Open MobileMapToolsDrawer -> verify historic comparison modes and fade slider
      await user.click(moreToolsBtn);
      const drawer = await screen.findByTestId('mobile-map-tools-drawer', {}, { timeout: 5000 });
      expect(within(drawer).getByText('Compare historic maps')).toBeTruthy();
      expect(within(drawer).getByLabelText(/Time-Travel Opacity/i)).toBeTruthy();
    } finally {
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

      const dialog = await screen.findByRole('dialog');
      const playBtn = await within(dialog).findByRole('button', { name: 'Play read-aloud' });
      await user.click(playBtn);
      await waitFor(() => {
        expect(playMock).toHaveBeenCalled();
      });

      // Navigate hash to a second story while Story A audio is still playing
      window.history.replaceState(null, '', '/#tab=explore&story=turnpike-road-and-buses');
      fireEvent(window, new HashChangeEvent('hashchange'));

      const notice = await screen.findByTestId('story-other-audio-notice');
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

  it('exposes OSGB E/N readout, Locate Me GPS button, and Era & Fade controls on desktop HistoricMapTab', async () => {
    const restoreMatchMedia = mockMatchMediaForViewport(false);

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

      // Open Era & Fade controls -> verify dual-layer bar and comparison modes
      const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
      await user.click(eraFadeBtn);
      expect(screen.getByTestId('map-dual-layer-bar')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Fade Slider' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Spyglass Lens' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Split Curtain' })).toBeNull();
    } finally {
      restoreMatchMedia();
    }
  });
});
