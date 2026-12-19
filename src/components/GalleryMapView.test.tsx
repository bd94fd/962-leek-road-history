import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import GalleryMapView from './GalleryMapView';

const MAPPED_ITEMS = GALLERY_ITEMS.filter((item) => LANDMARKS_BY_GALLERY_FILE.has(item.file)).slice(
  0,
  12
);

describe('GalleryMapView — Time Travel Map deep-link bridge', () => {
  afterEach(() => {
    cleanup();
  });

  it('deep-links cleanly to the main Time Travel Map without mounting a duplicate Leaflet instance', () => {
    const onJumpToMap = vi.fn();
    const onSwitchToGrid = vi.fn();

    const { container } = render(
      <GalleryMapView
        items={MAPPED_ITEMS}
        onSelectImage={vi.fn()}
        onJumpToMap={onJumpToMap}
        onSwitchToGrid={onSwitchToGrid}
        eraFacet="pre-1900"
      />
    );

    // No duplicate Leaflet map container
    expect(container.querySelector('.leaflet-container')).toBeNull();
    expect(screen.getByTestId('gallery-map-view')).toBeTruthy();

    // Primary CTA hands off to the main Time Travel Map with suggested historic layer
    const openMapBtn = screen.getByTestId('gallery-open-time-travel-map');
    expect(openMapBtn.className).toContain('min-h-[44px]');
    fireEvent.click(openMapBtn);
    expect(onJumpToMap).toHaveBeenCalledTimes(1);
    expect(onJumpToMap.mock.calls[0][1]).toMatchObject({ historic: 'nls-25inch' });

    // Back to Pictures Grid button switches back to grid mode
    fireEvent.click(screen.getByRole('button', { name: /Back to Pictures Grid/i }));
    expect(onSwitchToGrid).toHaveBeenCalledTimes(1);
  });

  it('lists quick landmark jump chips that deep-link directly to that landmark on the Time Travel Map', () => {
    const onJumpToMap = vi.fn();

    render(
      <GalleryMapView
        items={MAPPED_ITEMS}
        onSelectImage={vi.fn()}
        onJumpToMap={onJumpToMap}
        onSwitchToGrid={vi.fn()}
        selectedDecade="1960s"
      />
    );

    const heading = screen.getByText(/Jump straight to a mapped landmark/i);
    const chipContainer = heading.parentElement;
    const chipButtons = chipContainer?.querySelectorAll('button') ?? [];
    expect(chipButtons.length).toBeGreaterThan(0);

    fireEvent.click(chipButtons[0]);
    expect(onJumpToMap).toHaveBeenCalledTimes(1);
    expect(typeof onJumpToMap.mock.calls[0][0]).toBe('string');
    expect(onJumpToMap.mock.calls[0][1]).toMatchObject({ historic: 'nls-natgrid-10k' });
  });

  it('shows 0 mapped photos and still offers Open Time Travel Map & Back to Pictures Grid when empty', () => {
    const onSwitchToGrid = vi.fn();
    const onJumpToMap = vi.fn();

    render(
      <GalleryMapView
        items={[]}
        onSelectImage={vi.fn()}
        onJumpToMap={onJumpToMap}
        onSwitchToGrid={onSwitchToGrid}
      />
    );

    expect(screen.getByText(/0 mapped photos/i)).toBeTruthy();
    fireEvent.click(screen.getByTestId('gallery-open-time-travel-map'));
    expect(onJumpToMap).toHaveBeenCalledWith('962-leek-road', undefined);
    fireEvent.click(screen.getByRole('button', { name: /Back to Pictures Grid/i }));
    expect(onSwitchToGrid).toHaveBeenCalledTimes(1);
  });
});
