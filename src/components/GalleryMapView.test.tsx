import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import {
  createLeafletModuleMock,
  type LeafletMockState,
  resetLeafletMockState,
} from './HistoricMapTab.testUtils';

const leafletState = vi.hoisted<LeafletMockState>(() => ({
  tileLayerInstances: [],
  imageOverlayInstances: [],
  wmsLayerInstances: [],
  markerInstances: [],
  polylineInstances: [],
  mapHandlers: {},
  markerMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn(),
  getZoomMock: vi.fn(() => 16),
  latLngToContainerPointMock: vi.fn(() => ({ x: 320, y: 240 })),
}));

vi.mock('leaflet', () => createLeafletModuleMock(leafletState));

import GalleryMapView from './GalleryMapView';

const MAPPED_ITEMS = GALLERY_ITEMS.filter((item) => LANDMARKS_BY_GALLERY_FILE.has(item.file)).slice(
  0,
  10
);

describe('GalleryMapView accessibility & keyboard navigation', () => {
  beforeEach(() => {
    resetLeafletMockState(leafletState);
    document.body.innerHTML = '';
  });

  afterEach(() => {
    cleanup();
  });

  it('sets role="button", tabindex="0", aria-label, and aria-pressed on map pins and updates them in place without recreating markers', async () => {
    render(
      <GalleryMapView
        items={MAPPED_ITEMS}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        onSwitchToGrid={vi.fn()}
      />
    );

    expect(leafletState.markerInstances.length).toBeGreaterThan(0);
    const initialMarkerCount = leafletState.markerInstances.length;
    const firstMarker = leafletState.markerInstances[0];

    expect(firstMarker.element.getAttribute('role')).toBe('button');
    expect(firstMarker.element.getAttribute('tabindex')).toBe('0');
    expect(firstMarker.element.getAttribute('aria-label')).toMatch(/\(\d+ plates?\)$/);
    expect(firstMarker.element.getAttribute('aria-pressed')).toBe('false');

    // Activate via Enter keydown on Leaflet marker
    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    for (const handler of firstMarker.handlers.keydown ?? []) {
      handler({ originalEvent: enterEvent });
    }

    const popup = await screen.findByTestId('gallery-map-popup');
    expect(popup).toBeTruthy();
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(firstMarker.element.getAttribute('aria-pressed')).toBe('true');
    // Markers were updated in place rather than torn down and recreated
    expect(leafletState.markerInstances.length).toBe(initialMarkerCount);

    // Close button receives focus when popup opens
    const closeBtn = screen.getByRole('button', { name: 'Close landmark plates popup' });
    await waitFor(() => {
      expect(document.activeElement).toBe(closeBtn);
    });

    // Escape dismisses popup and restores focus to triggering map pin
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('gallery-map-popup')).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(firstMarker.element);
    });
    expect(firstMarker.element.getAttribute('aria-pressed')).toBe('false');
  });

  it('activates pins via Space key and skips Escape dismissal while a modal dialog is open', async () => {
    render(
      <GalleryMapView
        items={MAPPED_ITEMS}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        onSwitchToGrid={vi.fn()}
      />
    );

    const firstMarker = leafletState.markerInstances[0];
    const spaceEvent = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    for (const handler of firstMarker.handlers.keydown ?? []) {
      handler({ originalEvent: spaceEvent });
    }

    expect(await screen.findByTestId('gallery-map-popup')).toBeTruthy();
    expect(spaceEvent.defaultPrevented).toBe(true);

    // While a <dialog open> (e.g. lightbox) is open, Escape must not close the map popup underneath
    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    document.body.appendChild(dialog);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTestId('gallery-map-popup')).toBeTruthy();

    dialog.remove();

    // Once the modal dialog is gone, Escape dismisses the popup
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('gallery-map-popup')).toBeNull();
    });
  });

  it('restores focus to the triggering quick-index chip when the popup closes', async () => {
    render(
      <GalleryMapView
        items={MAPPED_ITEMS}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        onSwitchToGrid={vi.fn()}
      />
    );

    const chipButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'));
    expect(chipButtons.length).toBeGreaterThan(0);
    const firstChip = chipButtons[0];

    fireEvent.click(firstChip);
    expect(await screen.findByTestId('gallery-map-popup')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close landmark plates popup' }));
    await waitFor(() => {
      expect(screen.queryByTestId('gallery-map-popup')).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(firstChip);
    });
  });
});
