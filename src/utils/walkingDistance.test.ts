// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CORRIDOR_CENTER } from '../data/corridorCenter';
import { MAP_LANDMARKS } from '../data/mapData';
import {
  computeDistanceMeters,
  getWalkingDistanceFromHome,
  getWalkingDistanceFromOrigin,
} from './walkingDistance';

describe('walkingDistance utility', () => {
  it('returns "Right outside" for 962 Leek Road coordinates', () => {
    const info = getWalkingDistanceFromHome(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon);
    expect(info.meters).toBe(0);
    expect(info.minutes).toBe(0);
    expect(info.label).toBe('Right outside');
    expect(info.shortLabel).toBe('Right outside');
    expect(info.band).toBe('doorstep');
  });

  it('computes realistic walking times and formatted labels across all 40 MAP_LANDMARKS', () => {
    for (const landmark of MAP_LANDMARKS) {
      const info = getWalkingDistanceFromHome(landmark.lat, landmark.lon);
      expect(info.meters).toBeGreaterThanOrEqual(0);
      expect(info.meters).toBeLessThan(15000);
      expect(info.label.length).toBeGreaterThan(0);
      if (landmark.isTarget) {
        expect(info.label).toBe('Right outside');
      }
    }

    // Spot-check key nearby walking-distance landmarks
    const station = MAP_LANDMARKS.find((l) => l.id === 'bucknall-northwood-station');
    if (!station) throw new Error('Expected bucknall-northwood-station landmark');
    const stationWalk = getWalkingDistanceFromHome(station.lat, station.lon);
    expect(stationWalk.meters).toBeGreaterThan(200);
    expect(stationWalk.meters).toBeLessThan(350);
    expect(stationWalk.minutes).toBeGreaterThanOrEqual(3);
    expect(stationWalk.minutes).toBeLessThanOrEqual(6);
    expect(stationWalk.label).toMatch(/\d+ min walk · \d+ m/);

    const hultonAbbey = MAP_LANDMARKS.find((l) => l.id === 'hulton-abbey-scheduled-monument');
    if (!hultonAbbey) throw new Error('Expected hulton-abbey-scheduled-monument landmark');
    const abbeyWalk = getWalkingDistanceFromHome(hultonAbbey.lat, hultonAbbey.lon);
    expect(abbeyWalk.meters).toBeGreaterThan(1200);
    expect(abbeyWalk.label).toMatch(/\d+ min walk · 1\.\d km/);
    expect(abbeyWalk.band).toBe('adventure');
  });

  it('formats distances cleanly below and above 1 km', () => {
    const origin = { lat: 53.02656, lon: -2.15276 };
    // ~15 m north (< 40 m threshold) -> "Right outside"
    expect(
      getWalkingDistanceFromOrigin(origin, origin.lat + 0.000135, origin.lon).distanceLabel
    ).toBe('Right outside');
    // ~256 m north -> rounded to nearest 10 m ("260 m")
    expect(
      getWalkingDistanceFromOrigin(origin, origin.lat + 0.002302, origin.lon).distanceLabel
    ).toBe('260 m');
    // ~1480 m north -> formatted in km ("1.5 km")
    expect(
      getWalkingDistanceFromOrigin(origin, origin.lat + 0.01331, origin.lon).distanceLabel
    ).toBe('1.5 km');
    expect(computeDistanceMeters(53.02656, -2.15276, 53.02656, -2.15276)).toBe(0);
  });
});
