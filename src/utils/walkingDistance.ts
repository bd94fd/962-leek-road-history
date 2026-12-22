import { CORRIDOR_CENTER } from '../data/corridorCenter';
import {
  buildGoogleMapsDirectionsUrl,
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
  type GeoPoint,
} from './walkingDirectionsUrl';

export {
  buildGoogleMapsDirectionsUrl,
  buildMultiStopWalkingDirectionsUrl,
  buildWalkingDirectionsUrl,
  type GeoPoint,
};

const HOME_COORDS = {
  lat: CORRIDOR_CENTER.lat,
  lon: CORRIDOR_CENTER.lon,
  label: 'Leek Road corridor',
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

type CardinalDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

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
 * Formats a distance in metres to clean UK plain-English distance notation without walking-time framing
 * (e.g. "Right here", "120 m away", "0.3 mi away", "1.4 mi away").
 */
export function formatPlainDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 40) return 'Right here';
  if (meters < 160) {
    const rounded = Math.max(10, Math.round(meters / 10) * 10);
    return `${rounded} m away`;
  }
  const miles = meters / 1609.344;
  return `${miles.toFixed(1)} mi away`;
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

interface LoopWalkingEstimate {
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

export interface WalkingLegCue {
  /** Straight-line Haversine distance in metres from previous stop */
  meters: number;
  /** Estimated walking time in minutes from previous stop */
  minutes: number;
  /** Formatted distance string (e.g. "260 m", "1.2 km", or "Same location") */
  distanceLabel: string;
  /** True when consecutive stops are under 40 m apart */
  isSameLocation: boolean;
  /** Compass bearing in degrees [0, 360), or null when stops are at the same location */
  bearingDeg: number | null;
  /** 8-point cardinal direction, or null when stops are at the same location */
  cardinal: CardinalDirection | null;
  /** Concise human-readable leg cue (e.g. "4 min · 260 m · NE" or "Same location as previous stop") */
  label: string;
}

/**
 * Computes sequential stop-to-stop walking leg cues for an ordered list of stops.
 * Index 0 always returns `null` (starting stop). Consecutive stops under 40 m apart
 * return a clean same-location cue without a meaningless compass bearing.
 */
export function computeWalkingLegs(
  stops: readonly { lat: number; lon: number }[]
): (WalkingLegCue | null)[] {
  return stops.map((stop, index) => {
    if (index === 0) return null;
    const prev = stops[index - 1];
    const walk = getWalkingDistanceFromOrigin({ lat: prev.lat, lon: prev.lon }, stop.lat, stop.lon);
    if (walk.meters < 40) {
      return {
        meters: walk.meters,
        minutes: 0,
        distanceLabel: 'Same location',
        isSameLocation: true,
        bearingDeg: null,
        cardinal: null,
        label: 'Same location as previous stop',
      };
    }
    const bearingDeg = computeBearingDegrees(prev.lat, prev.lon, stop.lat, stop.lon);
    const cardinal = formatCardinalDirection(bearingDeg);
    return {
      meters: walk.meters,
      minutes: walk.minutes,
      distanceLabel: walk.distanceLabel,
      isSameLocation: false,
      bearingDeg,
      cardinal,
      label: `${walk.minutes} min · ${walk.distanceLabel} · ${cardinal}`,
    };
  });
}

export interface ChainedRouteSummary {
  /** Total chained stop-to-stop straight-line distance in metres */
  meters: number;
  /** Estimated chained walking time in minutes */
  minutes: number;
  /** Formatted total distance (e.g. "1.8 km", "450 m", or "0 m") */
  distanceLabel: string;
  /** Formatted duration label (e.g. "25 min walk") */
  durationLabel: string;
}

/**
 * Computes total chained stop-to-stop distance and walking duration across an ordered stop list.
 * Handles empty and single-stop routes cleanly without NaN.
 */
export function computeChainedRouteSummary(
  stops: readonly { lat: number; lon: number }[]
): ChainedRouteSummary {
  if (stops.length < 2) {
    return {
      meters: 0,
      minutes: 0,
      distanceLabel: '0 m',
      durationLabel: stops.length === 1 ? '1 stop' : '0 min walk',
    };
  }
  let totalMeters = 0;
  for (let i = 1; i < stops.length; i += 1) {
    totalMeters += computeDistanceMeters(
      stops[i - 1].lat,
      stops[i - 1].lon,
      stops[i].lat,
      stops[i].lon
    );
  }
  const meters = Math.round(totalMeters);
  if (meters < 40) {
    return {
      meters,
      minutes: 1,
      distanceLabel: `${meters} m`,
      durationLabel: '1 min walk',
    };
  }
  const minutes = Math.max(
    1,
    Math.round((totalMeters * WALK_ROUTE_FACTOR) / WALKING_METERS_PER_MIN)
  );
  return {
    meters,
    minutes,
    distanceLabel: formatDistanceLabel(meters),
    durationLabel: `${minutes} min walk`,
  };
}
