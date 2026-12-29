import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import { GUIDED_TOURS, MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';

const { flyToMock, setViewMock, wmsLayerInstances, tileLayerInstances } = vi.hoisted(() => ({
  flyToMock: vi.fn(),
  setViewMock: vi.fn(),
  wmsLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    handlers: Record<string, (() => void)[]>;
  }>,
  tileLayerInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    opacity: number;
    container: HTMLDivElement;
    handlers: Record<string, (() => void)[]>;
  }>,
}));

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  const state = createLeafletMockState();
  state.flyToMock = flyToMock;
  state.setViewMock = setViewMock;
  state.wmsLayerInstances = wmsLayerInstances;
  state.tileLayerInstances = tileLayerInstances;
  return createLeafletModuleMock(state);
});

import HistoricMapTab from '../components/HistoricMapTab';
import { PrintModeContext } from '../components/PrintModeContext';

describe('MAP_LANDMARKS & GUIDED_TOUR_STOPS data integrity', () => {
  it('ensures every landmark and guided tour stop references valid imageManifest.json files and SOURCES IDs', () => {
    const manifestFiles = new Set(imageManifest.map((entry) => entry.file));
    const sourceIds = new Set(Object.keys(SOURCES));
    const landmarkIds = new Set(MAP_LANDMARKS.map((lm) => lm.id));

    const guidedTourStops = GUIDED_TOURS[0].stops;
    expect(manifestFiles.size).toBe(imageManifest.length);
    expect(manifestFiles.size).toBeGreaterThan(0);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(40);
    expect(guidedTourStops.length).toBeGreaterThan(0);

    const referencedFiles = new Set<string>();
    for (const lm of MAP_LANDMARKS) {
      expect(manifestFiles.has(lm.imageFile)).toBe(true);
      referencedFiles.add(lm.imageFile);
      for (const extra of lm.secondaryImageFiles ?? []) {
        expect(manifestFiles.has(extra)).toBe(true);
        referencedFiles.add(extra);
      }
      expect(lm.sourceIds.length).toBeGreaterThan(0);
      for (const sid of lm.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    }
    // Expanded photo geo-tagging covers 55+ of the 77 gallery images
    expect(referencedFiles.size).toBeGreaterThanOrEqual(55);

    // Every guided tour stop references valid landmarkId, manifest images, and SourceIds
    guidedTourStops.forEach((stop, idx) => {
      expect(stop.stepNumber).toBe(idx + 1);
      expect(landmarkIds.has(stop.landmarkId)).toBe(true);
      expect(stop.imageFiles.length).toBeGreaterThan(0);
      for (const file of stop.imageFiles) {
        expect(manifestFiles.has(file)).toBe(true);
      }
      expect(stop.sourceIds.length).toBeGreaterThan(0);
      for (const sid of stop.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    });
  });

  it('includes the 5 newly verified TNA Discovery primary records in SOURCES', () => {
    for (const id of [
      'tna_sd4842_42_72',
      'tna_d4452_1_3',
      'tna_d4452_1_13',
      'tna_d4452_1_15',
      'tna_d4452_1_16',
    ] as const) {
      expect(SOURCES[id]).toBeDefined();
      expect(SOURCES[id].sourceTier).toBe('primary');
      expect(SOURCES[id].url).toMatch(
        /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\//
      );
    }
  });

  it('includes the 12 newly verified archival/official/secondary sources and 4 new map landmarks', () => {
    const expectedSources = [
      'tna_bt51_12184',
      'tna_d4452_1_9',
      'tna_d4452_1_14',
      'tna_d4452_1_17',
      'london_gazette_1980_liquidator',
      'london_gazette_1981_sawmills_final',
      'historic_england_hulton_abbey',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'vch_staffs_vol8_county_borough',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
    ] as const;
    for (const id of expectedSources) {
      expect(SOURCES[id]).toBeDefined();
      expect(SOURCES[id].url).toMatch(/^https:\/\//);
    }

    const landmarkIds = new Set(MAP_LANDMARKS.map((lm) => lm.id));
    for (const id of [
      'hulton-abbey-scheduled-monument',
      'trent-valley-abbey-hulton-1964',
      'bridge-near-abbey-hulton-2014',
      'leek-road-corridor-south-2014',
    ]) {
      expect(landmarkIds.has(id)).toBe(true);
    }
  });
});

describe('Guided Era Tour interaction in HistoricMapTab', () => {
  beforeEach(() => {
    flyToMock.mockClear();
    setViewMock.mockClear();
    wmsLayerInstances.length = 0;
    tileLayerInstances.length = 0;
  });

  it('includes the 6 Guided Era Tour stops in the PrintModeContext fallback', async () => {
    render(
      <PrintModeContext value={true}>
        <HistoricMapTab onSelectImage={vi.fn()} />
      </PrintModeContext>
    );

    expect(
      await screen.findByRole('heading', {
        level: 3,
        name: /Guided Era Tour — Chronological Corridor Walkthrough \(6 Stops\)/i,
      })
    ).toBeTruthy();
    for (const stop of GUIDED_TOURS[0].stops) {
      expect(screen.getByText(new RegExp(stop.title))).toBeTruthy();
    }
  });

  it('Wave 55: initializes named tour stop layers synchronously on first mount, honours deep-link opacity override, and exposes Save for offline button', async () => {
    const user = userEvent.setup();
    const stop1 = GUIDED_TOURS[1].stops[0];
    render(
      <HistoricMapTab
        onSelectImage={vi.fn()}
        initialMapParams={{
          tour: GUIDED_TOURS[1].id,
          opacity: 42,
        }}
        includePrivate962
      />
    );

    const tourRegion = screen.getByRole('complementary', { name: 'Guided Era Tour' });
    expect(within(tourRegion).getByRole('heading', { level: 3, name: stop1.title })).toBeTruthy();

    // Save for offline button is rendered in the guided tour header
    expect(within(tourRegion).getByTestId('guided-tour-offline-save')).toBeTruthy();

    // Expand Era & Fade if collapsed to verify deep-link opacity override and Stop 1's historic layer
    const eraFadeBtn = screen.getByRole('button', { name: /Era & Fade/i });
    if (eraFadeBtn.getAttribute('aria-expanded') === 'false') {
      await user.click(eraFadeBtn);
    }
    const slider = screen.getByLabelText(/Time-Travel Opacity/i) as HTMLInputElement;
    expect(slider.value).toBe('42');
    expect((screen.getByLabelText(/Historic Era:/i) as HTMLSelectElement).value).toBe(
      stop1.historicLayerId
    );
  });
});
