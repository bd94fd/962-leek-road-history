export interface GeoPoint {
  lat: number;
  lon: number;
}

const MAX_GOOGLE_MAPS_WAYPOINTS = 9;

/**
 * Builds a general Google Maps directions URL to a destination coordinate,
 * optionally including the user's live origin coordinate (without forcing a travel mode).
 */
export function buildGoogleMapsDirectionsUrl(
  destLat: number,
  destLon: number,
  origin?: GeoPoint | null
): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${destLat.toFixed(6)},${destLon.toFixed(6)}`,
  });
  if (origin && Number.isFinite(origin.lat) && Number.isFinite(origin.lon)) {
    params.set('origin', `${origin.lat.toFixed(6)},${origin.lon.toFixed(6)}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Builds an external walking directions URL (Google Maps walking mode) to a stop,
 * optionally including the walker's live origin coordinate.
 */
export function buildWalkingDirectionsUrl(
  destLat: number,
  destLon: number,
  origin?: GeoPoint | null
): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${destLat.toFixed(6)},${destLon.toFixed(6)}`,
    travelmode: 'walking',
  });
  if (origin && Number.isFinite(origin.lat) && Number.isFinite(origin.lon)) {
    params.set('origin', `${origin.lat.toFixed(6)},${origin.lon.toFixed(6)}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Builds a multi-stop Google Maps walking directions URL across ordered stops.
 * Enforces Google Maps' 9 intermediate waypoint cap (evenly sampling intermediate
 * stops when a route exceeds the limit) and falls back to single-stop directions
 * when only one stop is supplied.
 */
export function buildMultiStopWalkingDirectionsUrl(
  stops: readonly GeoPoint[],
  origin?: GeoPoint | null
): string | null {
  const validStops = stops.filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lon));
  if (validStops.length === 0) return null;

  const hasValidOrigin = Boolean(
    origin && Number.isFinite(origin.lat) && Number.isFinite(origin.lon)
  );

  if (validStops.length === 1) {
    return buildWalkingDirectionsUrl(validStops[0].lat, validStops[0].lon, origin);
  }

  const routeOrigin = hasValidOrigin && origin ? origin : validStops[0];
  const destination = validStops[validStops.length - 1];
  const rawIntermediates = hasValidOrigin ? validStops.slice(0, -1) : validStops.slice(1, -1);

  let intermediates = rawIntermediates;
  if (rawIntermediates.length > MAX_GOOGLE_MAPS_WAYPOINTS) {
    const sampled: GeoPoint[] = [];
    for (let i = 0; i < MAX_GOOGLE_MAPS_WAYPOINTS; i += 1) {
      const idx = Math.round((i * (rawIntermediates.length - 1)) / (MAX_GOOGLE_MAPS_WAYPOINTS - 1));
      sampled.push(rawIntermediates[idx]);
    }
    intermediates = sampled;
  }

  const params = new URLSearchParams({
    api: '1',
    origin: `${routeOrigin.lat.toFixed(6)},${routeOrigin.lon.toFixed(6)}`,
    destination: `${destination.lat.toFixed(6)},${destination.lon.toFixed(6)}`,
    travelmode: 'walking',
  });

  if (intermediates.length > 0) {
    params.set(
      'waypoints',
      intermediates.map((pt) => `${pt.lat.toFixed(6)},${pt.lon.toFixed(6)}`).join('|')
    );
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
