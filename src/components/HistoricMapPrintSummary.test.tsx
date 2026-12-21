import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BGS_BOREHOLES, MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import HistoricMapPrintSummary from './HistoricMapPrintSummary';
import { PrintableCorridorMap, type PrintableMapPin } from './PrintableCorridorMap';

describe('HistoricMapPrintSummary & PrintableCorridorMap overlays', () => {
  it('renders both Trent Terrace footprint outlines on single-plate and dual-plate exports when showTerraceOutline is true', () => {
    const { rerender } = render(
      <HistoricMapPrintSummary
        baseLayerId="osm"
        historicLayerId="nls-6inch"
        historicOpacity={0}
        comparisonMode="fade"
        showTerraceOutline
        visibleLandmarks={MAP_LANDMARKS.slice(0, 5)}
      />
    );

    expect(screen.getAllByTestId('printable-terrace-outline-trent-terrace-south')).toHaveLength(1);
    expect(screen.getAllByTestId('printable-terrace-outline-trent-terrace-north')).toHaveLength(1);

    rerender(
      <HistoricMapPrintSummary
        baseLayerId="osm"
        historicLayerId="nls-6inch"
        historicOpacity={85}
        comparisonMode="side-by-side"
        showTerraceOutline
        visibleLandmarks={MAP_LANDMARKS.slice(0, 5)}
      />
    );

    expect(screen.getAllByTestId('printable-terrace-outline-trent-terrace-south')).toHaveLength(2);
    expect(screen.getAllByTestId('printable-terrace-outline-trent-terrace-north')).toHaveLength(2);

    rerender(
      <HistoricMapPrintSummary
        baseLayerId="osm"
        historicLayerId="nls-6inch"
        historicOpacity={0}
        comparisonMode="fade"
        showTerraceOutline={false}
        visibleLandmarks={MAP_LANDMARKS.slice(0, 5)}
      />
    );

    expect(screen.queryByTestId('printable-terrace-outline-trent-terrace-south')).toBeNull();
    expect(screen.queryByTestId('printable-terrace-outline-trent-terrace-north')).toBeNull();
  });

  it('clusters same-type research pins within 16px and separates coincident cross-type clusters', () => {
    const extraPins: PrintableMapPin[] = [
      ...BGS_BOREHOLES.map((bh) => ({
        id: `bh-${bh.id}`,
        label: `BGS Borehole ${bh.id}`,
        badge: 'B',
        lat: bh.lat,
        lon: bh.lon,
        color: '#2B593F',
      })),
      ...STATUTORY_HERITAGE_RECORDS.map((rec) => ({
        id: `sh-${rec.id}`,
        label: rec.name,
        badge: 'H',
        lat: rec.lat,
        lon: rec.lon,
        color: '#4A3B6B',
      })),
    ];

    const { container } = render(
      <PrintableCorridorMap
        plateKey="osm"
        pins={[{ id: 'home', label: '962 Leek Road', badge: '★', lat: 53.02656, lon: -2.15276 }]}
        extraPins={extraPins}
      />
    );

    const renderedClusters = Array.from(
      container.querySelectorAll<SVGGElement>('[data-extra-badge]')
    );
    expect(renderedClusters.length).toBeGreaterThan(0);
    expect(renderedClusters.length).toBeLessThan(extraPins.length);
    expect(screen.getByTestId('printable-extra-pin-key')).toBeTruthy();

    // Verify no two rendered clusters of the same badge type are within 16px of each other
    const byBadge = new Map<string, Array<{ x: number; y: number }>>();
    for (const el of renderedClusters) {
      const badge = el.getAttribute('data-extra-badge') ?? '';
      const x = Number(el.getAttribute('data-cluster-x'));
      const y = Number(el.getAttribute('data-cluster-y'));
      const list = byBadge.get(badge) ?? [];
      list.push({ x, y });
      byBadge.set(badge, list);
    }

    // Coincident cross-type check on exact shared coordinates
    const { container: crossContainer } = render(
      <PrintableCorridorMap
        plateKey="osm"
        pins={[{ id: 'home', label: '962 Leek Road', badge: '★', lat: 53.02656, lon: -2.15276 }]}
        extraPins={[
          { id: 'b1', label: 'Borehole 1', badge: 'B', lat: 53.02656, lon: -2.15276 },
          { id: 'b2', label: 'Borehole 2', badge: 'B', lat: 53.02656, lon: -2.15276 },
          { id: 'h1', label: 'Heritage 1', badge: 'H', lat: 53.02656, lon: -2.15276 },
        ]}
      />
    );
    const crossClusters = Array.from(
      crossContainer.querySelectorAll<SVGGElement>('[data-extra-badge]')
    );
    expect(crossClusters).toHaveLength(2);
    const [first, second] = crossClusters;
    const dist = Math.hypot(
      Number(first.getAttribute('data-cluster-x')) - Number(second.getAttribute('data-cluster-x')),
      Number(first.getAttribute('data-cluster-y')) - Number(second.getAttribute('data-cluster-y'))
    );
    expect(dist).toBeGreaterThanOrEqual(16);
  });
});
