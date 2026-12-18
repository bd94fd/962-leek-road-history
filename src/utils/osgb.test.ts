// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  osgb36EastNorthToWgs84,
  parseCoordinateQuery,
  parseOsgbGridRefToWgs84,
  wgs84ToOsgb36EastNorth,
  wgs84ToOsgb36GridRef,
} from './osgb';
import { computeDistanceMeters } from './walkingDistance';

describe('OSGB36 inverse conversion & coordinate query parsing', () => {
  it('round-trips WGS84 <-> OSGB36 Easting/Northing within 1 metre across Great Britain squares', () => {
    const testPoints = [
      { label: '962 Leek Road, Bucknall (SJ)', lat: 53.02656, lon: -2.15276 },
      { label: 'Central London (TQ)', lat: 51.50073, lon: -0.12463 },
      { label: 'Edinburgh Castle (NT)', lat: 55.94861, lon: -3.19991 },
      { label: 'Land’s End, Cornwall (SW)', lat: 50.06617, lon: -5.71474 },
      { label: 'Inverness (NH)', lat: 57.47777, lon: -4.22472 },
      { label: 'Norwich (TG)', lat: 52.63089, lon: 1.29735 },
    ];

    for (const pt of testPoints) {
      const { easting, northing } = wgs84ToOsgb36EastNorth(pt.lat, pt.lon);
      const back = osgb36EastNorthToWgs84(easting, northing);
      const errorMeters = computeDistanceMeters(pt.lat, pt.lon, back.lat, back.lon);
      expect(errorMeters, `${pt.label} round-trip error`).toBeLessThanOrEqual(1);
    }
  });

  it('parses 4, 6, 8, and 10-figure OS grid references with or without spaces and case-insensitively', () => {
    // Reference point near 962 Leek Road, Bucknall
    const ref10 = wgs84ToOsgb36GridRef(53.02656, -2.15276, 10);
    expect(ref10).toMatch(/^SJ \d{5} \d{5}$/);

    const parsed10 = parseOsgbGridRefToWgs84(ref10 as string);
    if (!parsed10) throw new Error('Expected valid 10-figure OS grid reference');
    expect(parsed10.precisionDigits).toBe(10);
    expect(parsed10.recommendedZoom).toBeGreaterThanOrEqual(17);
    expect(
      computeDistanceMeters(53.02656, -2.15276, parsed10.lat, parsed10.lon)
    ).toBeLessThanOrEqual(2);

    // 6-figure with lowercase and no spaces
    const parsed6 = parseOsgbGridRefToWgs84('sj906471');
    expect(parsed6).not.toBeNull();
    expect(parsed6?.kind).toBe('osgb');
    expect(parsed6?.precisionDigits).toBe(6);
    expect(parsed6?.gridRef).toBe('SJ 906 471');
    expect(parsed6?.lat).toBeGreaterThan(53.0);
    expect(parsed6?.lat).toBeLessThan(53.05);
    expect(parsed6?.lon).toBeGreaterThan(-2.2);
    expect(parsed6?.lon).toBeLessThan(-2.1);

    // 4-figure (1 km square)
    const parsed4 = parseOsgbGridRefToWgs84('SJ 90 47');
    expect(parsed4).not.toBeNull();
    expect(parsed4?.precisionDigits).toBe(4);
    expect(parsed4?.gridRef).toBe('SJ 90 47');

    // 8-figure (10 m square)
    const parsed8 = parseOsgbGridRefToWgs84('SJ 9063 4715');
    expect(parsed8).not.toBeNull();
    expect(parsed8?.precisionDigits).toBe(8);
    expect(parsed8?.gridRef).toBe('SJ 9063 4715');
  });

  it('rejects invalid OS grid references including letter I, odd digit counts, and out-of-GB squares', () => {
    expect(parseOsgbGridRefToWgs84('SI 906 471')).toBeNull(); // I is excluded from OSGB alphabet
    expect(parseOsgbGridRefToWgs84('IJ 906 471')).toBeNull();
    expect(parseOsgbGridRefToWgs84('SJ 90647')).toBeNull(); // 5 digits (odd)
    expect(parseOsgbGridRefToWgs84('SJ 90')).toBeNull(); // 2 digits (too short)
    expect(parseOsgbGridRefToWgs84('AA 123 456')).toBeNull(); // outside GB grid bounds
    expect(parseOsgbGridRefToWgs84('Finney Gardens')).toBeNull();
  });

  it('parses decimal latitude/longitude queries inside and outside Great Britain', () => {
    const bucknall = parseCoordinateQuery('53.02656, -2.15276');
    expect(bucknall).not.toBeNull();
    expect(bucknall?.kind).toBe('wgs84');
    expect(bucknall?.lat).toBeCloseTo(53.02656, 5);
    expect(bucknall?.lon).toBeCloseTo(-2.15276, 5);
    expect(bucknall?.gridRef).toMatch(/^SJ /);

    // Space-separated decimal pair outside GB (Paris) -> valid WGS84 with null gridRef
    const paris = parseCoordinateQuery('48.8566 2.3522');
    expect(paris).not.toBeNull();
    expect(paris?.kind).toBe('wgs84');
    expect(paris?.gridRef).toBeNull();

    // Out-of-range coordinates rejected
    expect(parseCoordinateQuery('95.0, -2.15')).toBeNull();
    expect(parseCoordinateQuery('53.0, 200.0')).toBeNull();
    expect(parseCoordinateQuery('Bucknall Station')).toBeNull();
  });
});
