import { CORRIDOR_CENTER } from '../data/corridorCenter';
import {
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
  type GeoPoint,
} from './walkingDirectionsUrl';

export { buildMultiStopWalkingDirectionsUrl, buildWalkingDirectionsUrl, type GeoPoint };

const HOME_COORDS = {
  lat: CORRIDOR_CENTER.lat,
  lon: CORRIDOR_CENTER.lon,
  label: '962 Leek Road',
} as const;

export type WalkingProximityBand = 'doorstep' | 'short' | 'adventure';

export interface WalkingDistanceInfo {
  /** Straight-line Haversine distance in metres from 962 Leek Road */
  meters: number;
  /** Estimated walking time in minutes (accounting for street/path routing at ~4.8 km/h) */
  minutes: number;
  /** Human-readable badge label, e.g. "Right outside", "4 min walk · 260 m", "19 min walk · 1.5 km" */
  label: string;
  /** Compact badge label for tight spaces, e.g. "Right outside", "4 min walk" */
  shortLabel: string;
  /** Formatted distance string, e.g. "Right outside", "260 m", "1.5 km" */
  distanceLabel: string;
  /** Proximity bucket for quick filtering */
  band: WalkingProximityBand;
}

const EARTH_RADIUS_METERS = 6_371_000;
/** Modest footpath/street routing multiplier over straight-line Haversine distance */
const WALK_ROUTE_FACTOR = 1.15;
/** Comfortable family walking pace (~4.6 km/h ≈ 77 m/min) */
const WALKING_METERS_PER_MIN = 77;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export type CardinalDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

const CARDINAL_POINTS: readonly CardinalDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/**
 * Computes initial great-circle forward azimuth (bearing) in degrees [0, 360)
 * from (lat1, lon1) to (lat2, lon2), where 0° is due North and 90° is due East.
 */
export function computeBearingDegrees(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const dLambda = toRadians(lon2 - lon1);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const theta = (Math.atan2(y, x) * 180) / Math.PI;
  return (theta + 360) % 360;
}

/**
 * Formats a bearing in degrees into an 8-point compass cardinal label (N, NE, E, SE, S, SW, W, NW).
 */
export function formatCardinalDirection(bearingDegrees: number): CardinalDirection {
  const normalized = ((bearingDegrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return CARDINAL_POINTS[idx];
}

/**
 * Computes great-circle distance in metres between two WGS84 coordinates using the Haversine formula.
 */
export function computeDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/**
 * Formats a distance in metres to clean UK walking notation (rounded to 10 m below 1 km, 0.1 km at/above 1 km).
 */
function formatDistanceLabel(meters: number): string {
  if (meters < 40) return 'Right outside';
  if (meters < 1000) {
    const rounded = Math.max(10, Math.round(meters / 10) * 10);
    return `${rounded} m`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)} km`;
}

/**
 * Computes walking distance and approximate walking time from any origin coordinate
 * to a target coordinate.
 */
export function getWalkingDistanceFromOrigin(
  origin: GeoPoint,
  targetLat: number,
  targetLon: number
): WalkingDistanceInfo {
  const meters = Math.round(computeDistanceMeters(origin.lat, origin.lon, targetLat, targetLon));
  if (meters < 40) {
    return {
      meters,
      minutes: 0,
      label: 'Right outside',
      shortLabel: 'Right outside',
      distanceLabel: 'Right outside',
      band: 'doorstep',
    };
  }

  const minutes = Math.max(1, Math.round((meters * WALK_ROUTE_FACTOR) / WALKING_METERS_PER_MIN));
  const distanceLabel = formatDistanceLabel(meters);
  const shortLabel = `${minutes} min walk`;
  const label = `${shortLabel} · ${distanceLabel}`;
  const band: WalkingProximityBand =
    minutes <= 5 ? 'doorstep' : minutes <= 10 ? 'short' : 'adventure';

  return {
    meters,
    minutes,
    label,
    shortLabel,
    distanceLabel,
    band,
  };
}

/**
 * Computes walking distance and approximate walking time from 962 Leek Road to any verified coordinate.
 */
export function getWalkingDistanceFromHome(lat: number, lon: number): WalkingDistanceInfo {
  return getWalkingDistanceFromOrigin(HOME_COORDS, lat, lon);
}

/**
 * Finds the nearest stop from an arbitrary origin coordinate (such as a live GPS fix).
 */
export function findNearestStop<T extends { id: string; lat: number; lon: number }>(
  origin: GeoPoint,
  stops: readonly T[]
): { stop: T; walk: WalkingDistanceInfo } | null {
  if (stops.length === 0) return null;
  let bestStop = stops[0];
  let bestMeters = computeDistanceMeters(origin.lat, origin.lon, bestStop.lat, bestStop.lon);

  for (let i = 1; i < stops.length; i += 1) {
    const candidate = stops[i];
    const meters = computeDistanceMeters(origin.lat, origin.lon, candidate.lat, candidate.lon);
    if (meters < bestMeters) {
      bestMeters = meters;
      bestStop = candidate;
    }
  }

  return {
    stop: bestStop,
    walk: getWalkingDistanceFromOrigin(origin, bestStop.lat, bestStop.lon),
  };
}

export interface LoopWalkingEstimate {
  /** Total chained loop straight-line distance in metres (home -> stops -> home) */
  meters: number;
  /** Estimated loop walking time in minutes at WALK_ROUTE_FACTOR / WALKING_METERS_PER_MIN */
  minutes: number;
  /** Human-readable loop duration label, e.g. "36 min loop" */
  label: string;
}

/**
 * Computes total chained loop walking distance and time starting and ending at 962 Leek Road
 * across an ordered sequence of stop coordinates.
 */
export function computeChainedLoopWalkingTime(
  stops: readonly { lat: number; lon: number }[]
): LoopWalkingEstimate {
  if (stops.length === 0) {
    return { meters: 0, minutes: 0, label: '0 min loop' };
  }

  let totalMeters = 0;
  let prevLat: number = HOME_COORDS.lat;
  let prevLon: number = HOME_COORDS.lon;

  for (const stop of stops) {
    totalMeters += computeDistanceMeters(prevLat, prevLon, stop.lat, stop.lon);
    prevLat = stop.lat;
    prevLon = stop.lon;
  }
  totalMeters += computeDistanceMeters(prevLat, prevLon, HOME_COORDS.lat, HOME_COORDS.lon);

  const meters = Math.round(totalMeters);
  const minutes = Math.max(
    1,
    Math.round((totalMeters * WALK_ROUTE_FACTOR) / WALKING_METERS_PER_MIN)
  );
  return {
    meters,
    minutes,
    label: `${minutes} min loop`,
  };
}
