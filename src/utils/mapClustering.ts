import { computeDistanceMeters } from './walkingDistance';

export interface ProjectedPin<T = unknown> {
  id: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
  item: T;
}

export interface SinglePinNode<T> {
  kind: 'single';
  id: string;
  pin: ProjectedPin<T>;
}

export interface ClusterPinNode<T> {
  kind: 'cluster';
  id: string;
  pins: ProjectedPin<T>[];
  lat: number;
  lon: number;
  x: number;
  y: number;
}

export type ClusterNode<T> = SinglePinNode<T> | ClusterPinNode<T>;

export interface SpiderfyOffset {
  x: number;
  y: number;
  dx: number;
  dy: number;
  angleRad: number;
}

/**
 * Returns the screen-space clustering radius in CSS pixels for a given Leaflet zoom level.
 * At zoom >= 18 clustering is disabled (0) and coincident sub-5m pins auto-spiderfy instead.
 */
export function getClusterRadiusForZoom(zoom: number): number {
  if (zoom >= 18) return 0;
  if (zoom >= 17) return 22;
  if (zoom >= 16) return 32;
  if (zoom >= 15) return 40;
  return 48;
}

/**
 * Groups projected pins into screen-space clusters using greedy centroid accumulation.
 * Deterministic for a given input ordering and pixel radius.
 */
export function clusterProjectedPins<T>(
  pins: readonly ProjectedPin<T>[],
  radiusPx: number
): ClusterNode<T>[] {
  if (pins.length === 0) return [];
  if (radiusPx <= 0) {
    return pins.map((pin) => ({ kind: 'single', id: pin.id, pin }));
  }

  const radiusSq = radiusPx * radiusPx;
  const groups: {
    pins: ProjectedPin<T>[];
    sumX: number;
    sumY: number;
    sumLat: number;
    sumLon: number;
  }[] = [];

  for (const pin of pins) {
    let bestGroup: (typeof groups)[number] | null = null;
    let bestDistSq = Number.POSITIVE_INFINITY;

    for (const group of groups) {
      const cx = group.sumX / group.pins.length;
      const cy = group.sumY / group.pins.length;
      const dx = pin.x - cx;
      const dy = pin.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq <= radiusSq && distSq < bestDistSq) {
        bestDistSq = distSq;
        bestGroup = group;
      }
    }

    if (bestGroup) {
      bestGroup.pins.push(pin);
      bestGroup.sumX += pin.x;
      bestGroup.sumY += pin.y;
      bestGroup.sumLat += pin.lat;
      bestGroup.sumLon += pin.lon;
    } else {
      groups.push({
        pins: [pin],
        sumX: pin.x,
        sumY: pin.y,
        sumLat: pin.lat,
        sumLon: pin.lon,
      });
    }
  }

  return groups.map((group) => {
    if (group.pins.length === 1) {
      const only = group.pins[0];
      return { kind: 'single', id: only.id, pin: only };
    }
    const count = group.pins.length;
    const sortedIds = group.pins
      .map((pin) => pin.id)
      .sort()
      .join('|');
    return {
      kind: 'cluster',
      id: `cluster:${sortedIds}`,
      pins: group.pins,
      lat: group.sumLat / count,
      lon: group.sumLon / count,
      x: group.sumX / count,
      y: group.sumY / count,
    };
  });
}

/**
 * Computes evenly spaced radial screen-space positions for spiderfying a cluster
 * or coincident group around a hub point.
 */
export function computeSpiderfyPositions(
  center: { x: number; y: number },
  count: number,
  minRadiusPx = 34
): SpiderfyOffset[] {
  if (count <= 0) return [];
  if (count === 1) {
    return [{ x: center.x, y: center.y, dx: 0, dy: 0, angleRad: 0 }];
  }

  // Ensure ~32px arc spacing between adjacent spiderfied pins
  const circumferenceRadius = (count * 32) / (2 * Math.PI);
  const radius = Math.max(minRadiusPx, Math.min(92, Math.round(circumferenceRadius)));
  const startAngle = count === 2 ? 0 : -Math.PI / 2;

  return Array.from({ length: count }, (_, index) => {
    const angleRad = startAngle + (2 * Math.PI * index) / count;
    const dx = Math.cos(angleRad) * radius;
    const dy = Math.sin(angleRad) * radius;
    return {
      x: center.x + dx,
      y: center.y + dy,
      dx,
      dy,
      angleRad,
    };
  });
}

/**
 * Finds groups of pins whose geographic positions are within `thresholdMetres`
 * of each other (used at zoom >= 18 to auto-spiderfy overlapping pairs without hiding pins).
 */
export function findCoincidentPinGroups<T>(
  pins: readonly ProjectedPin<T>[],
  thresholdMetres = 5
): {
  coincidentGroups: ProjectedPin<T>[][];
  standalonePins: ProjectedPin<T>[];
} {
  const visited = new Set<number>();
  const coincidentGroups: ProjectedPin<T>[][] = [];
  const standalonePins: ProjectedPin<T>[] = [];

  for (let i = 0; i < pins.length; i += 1) {
    if (visited.has(i)) continue;
    visited.add(i);
    const group: ProjectedPin<T>[] = [pins[i]];

    for (let j = i + 1; j < pins.length; j += 1) {
      if (visited.has(j)) continue;
      const dist = computeDistanceMeters(pins[i].lat, pins[i].lon, pins[j].lat, pins[j].lon);
      if (dist <= thresholdMetres) {
        visited.add(j);
        group.push(pins[j]);
      }
    }

    if (group.length > 1) {
      coincidentGroups.push(group);
    } else {
      standalonePins.push(pins[i]);
    }
  }

  return { coincidentGroups, standalonePins };
}
