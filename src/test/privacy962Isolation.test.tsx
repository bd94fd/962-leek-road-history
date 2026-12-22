import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type createLeafletMockState,
  resetLeafletMockState,
} from '../components/HistoricMapTab.testUtils';

const leafletState = vi.hoisted(() => ({
  tileLayerInstances: [] as ReturnType<typeof createLeafletMockState>['tileLayerInstances'],
  imageOverlayInstances: [] as ReturnType<typeof createLeafletMockState>['imageOverlayInstances'],
  wmsLayerInstances: [] as ReturnType<typeof createLeafletMockState>['wmsLayerInstances'],
  markerInstances: [] as ReturnType<typeof createLeafletMockState>['markerInstances'],
  polylineInstances: [] as ReturnType<typeof createLeafletMockState>['polylineInstances'],
  mapHandlers: {} as ReturnType<typeof createLeafletMockState>['mapHandlers'],
  markerMock: vi.fn(),
  flyToMock: vi.fn(),
  setViewMock: vi.fn(),
  panToMock: vi.fn(),
  fitBoundsMock: vi.fn(),
  invalidateSizeMock: vi.fn(),
  removeMapMock: vi.fn(),
  removeLayerMock: vi.fn(),
  markersClearLayersMock: vi.fn<() => void>(),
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

vi.mock('leaflet', async () => {
  const { createLeafletModuleMock: buildMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return buildMock(leafletState);
});

import App from '../App';
import ExploreBelowFold from '../components/ExploreBelowFold';
import HistoricMapTab from '../components/HistoricMapTab';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { PUBLIC_DEFAULT_LANDMARK_ID } from '../utils/publicVisibility';

const OFFLINE_TRAIL_STATUS_STUB = {
  savedTrailCount: 0,
  savingTrailId: null,
  offlineError: null,
  saveTrail: vi.fn().mockResolvedValue(undefined),
  isTrailSaved: () => false,
};

describe('962 Leek Road public privacy isolation & #private/962 access', () => {
  beforeEach(() => {
    resetLeafletMockState(leafletState);
    window.history.replaceState(null, '', '/');
  });

  it('filters 962-leek-road-trent-terrace out of public Stories feed and search (38 public stories)', async () => {
    const user = userEvent.setup();
    render(
      <ExploreBelowFold
        selectedAdventure={null}
        setSelectedAdventure={vi.fn()}
        proximityFilter="all"
        setProximityFilter={vi.fn()}
        initialQuery={null}
        focusRequestNonce={0}
        initialAdventureId={null}
        isOnline={true}
        offlineTrailStatus={OFFLINE_TRAIL_STATUS_STUB}
        onSelectTab={vi.fn()}
        isPreparingPrint={false}
        onOpenStory={vi.fn()}
      />
    );

    const storyCards = screen.getAllByTestId(/^story-card-/);
    expect(storyCards).toHaveLength(LOCAL_STORY_SUMMARIES.length - 1);
    expect(screen.queryByTestId('story-card-962-leek-road-trent-terrace')).toBeNull();

    const searchInput = screen.getByPlaceholderText(/Search stories/i);
    await user.type(searchInput, '962 Leek Road');
    expect(screen.queryByTestId('story-card-962-leek-road-trent-terrace')).toBeNull();
  });

  it('defaults LookAroundYouPanel to a public anchor, hides 962 / Trent Terrace publicly, and excludes 962 story from nearby hits', () => {
    render(<LookAroundYouPanel onOpenStory={vi.fn()} onShowOnMap={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /962 \/ Trent Terrace/i })).toBeNull();
    expect(screen.queryByTestId('look-around-card-962-leek-road-trent-terrace')).toBeNull();

    const publicDefaultBtn = screen.getByRole('button', { name: /Bucknall Village/i });
    expect(publicDefaultBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('opens public Map on a public corridor landmark with terrace outline off, no 962 Target legend badge, no 6 private pins, and neutral aria-label', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} />);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('aria-label')).not.toMatch(/962 Leek Road/i);
    expect(mapCanvas.getAttribute('aria-label')).toMatch(/Bucknall and Leek Road/i);

    const legend = screen.getByTestId('historic-map-legend');
    expect(within(legend).queryByText(/962 Target/i)).toBeNull();
    expect(within(legend).getByText(/Core Landmark/i)).toBeTruthy();

    // Terrace outline polylines must not draw publicly by default
    expect(leafletState.polylineInstances).toHaveLength(0);

    // None of the 6 private 962/Trent Terrace landmarks should render as markers publicly
    const privateTitles = [
      '962 Leek Road',
      '956 Leek Road',
      '1018 Leek Road',
      'Bentley 1964 Front',
      'Bentley 1964 Rear',
      'MRA Shallow Workings',
    ];
    for (const marker of leafletState.markerInstances) {
      const label = marker.element.getAttribute('aria-label') ?? '';
      for (const title of privateTitles) {
        expect(label).not.toContain(title);
      }
    }

    // Default selected landmark in right rail is the public corridor landmark, not 962
    const inspector = screen.getByRole('complementary', {
      name: 'Selected map landmark details',
    });
    expect(inspector.textContent).not.toContain('962 Leek Road (Bay 13');
    expect(inspector.textContent).toMatch(/Bucknall & Northwood/i);
    expect(PUBLIC_DEFAULT_LANDMARK_ID).toBe('bucknall-northwood-station');
  });

  it('retains full 962 pins, terrace outlines, and 962 Target legend badge when includePrivate962 is enabled', () => {
    render(<HistoricMapTab onSelectImage={vi.fn()} includePrivate962 />);

    const mapCanvas = screen.getByTestId('historic-map-canvas');
    expect(mapCanvas.getAttribute('aria-label')).toMatch(/962 Leek Road/i);

    const legend = screen.getByTestId('historic-map-legend');
    expect(within(legend).getByText(/962 Target/i)).toBeTruthy();

    // Trent Terrace south + north polylines draw in private mode by default
    expect(leafletState.polylineInstances.length).toBeGreaterThanOrEqual(2);
  });

  it('preserves full owner access on unlisted #private/962 route', async () => {
    window.history.replaceState(null, '', '/#private/962');
    render(<App />);

    const banner = await screen.findByTestId('private-archive-banner');
    expect(banner.textContent).toContain('962 Leek Road');
    expect(banner.textContent).toContain('Trent Terrace');
  });
});
