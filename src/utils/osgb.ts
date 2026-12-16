/**
 * Pure TypeScript WGS84 -> OSGB36 British National Grid conversion
 * (7-parameter Helmert transformation + Airy 1830 Transverse Mercator)
 * plus geodesic distance and spherical polygon area utilities.
 */

const DEG_TO_RAD = Math.PI / 180;
const EARTH_RADIUS_M = 6371008.8;

// WGS84 ellipsoid
const WGS84_A = 6378137.0;
const WGS84_B = 6356752.314245;

// Airy 1830 ellipsoid (OSGB36)
const AIRY_A = 6377563.396;
const AIRY_B = 6356256.909;

// Helmert parameters: WGS84 -> OSGB36 (Ordnance Survey standard)
const TX = -446.448;
const TY = 125.157;
const TZ = -542.06;
const S = 20.4894e-6; // ppm -> scale factor
const RX = (-0.1502 / 3600) * DEG_TO_RAD;
const RY = (-0.247 / 3600) * DEG_TO_RAD;
const RZ = (-0.8421 / 3600) * DEG_TO_RAD;

// National Grid Transverse Mercator parameters
const F0 = 0.9996012717;
const LAT0 = 49 * DEG_TO_RAD;
const LON0 = -2 * DEG_TO_RAD;
const N0 = -100000;
const E0 = 400000;

export interface OsgbEastNorth {
  easting: number;
  northing: number;
}

/**
 * Converts WGS84 latitude/longitude (degrees) to OSGB36 Easting & Northing (metres).
 */
export function wgs84ToOsgb36EastNorth(latDeg: number, lonDeg: number): OsgbEastNorth {
  const lat = latDeg * DEG_TO_RAD;
  const lon = lonDeg * DEG_TO_RAD;

  // 1. WGS84 geodetic -> 3D Cartesian
  const e2Wgs = 1 - (WGS84_B * WGS84_B) / (WGS84_A * WGS84_A);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const sinLon = Math.sin(lon);
  const cosLon = Math.cos(lon);
  const nu1 = WGS84_A / Math.sqrt(1 - e2Wgs * sinLat * sinLat);
  const x1 = nu1 * cosLat * cosLon;
  const y1 = nu1 * cosLat * sinLon;
  const z1 = nu1 * (1 - e2Wgs) * sinLat;

  // 2. 7-parameter Helmert transform WGS84 -> OSGB36
  const scale = 1 + S;
  const x2 = TX + x1 * scale - y1 * RZ + z1 * RY;
  const y2 = TY + x1 * RZ + y1 * scale - z1 * RX;
  const z2 = TZ - x1 * RY + y1 * RX + z1 * scale;

  // 3. 3D Cartesian -> Airy 1830 geodetic (iterative)
  const e2Airy = 1 - (AIRY_B * AIRY_B) / (AIRY_A * AIRY_A);
  const p = Math.hypot(x2, y2);
  let phi = Math.atan2(z2, p * (1 - e2Airy));
  for (let i = 0; i < 6; i += 1) {
    const sinPhi = Math.sin(phi);
    const nu = AIRY_A / Math.sqrt(1 - e2Airy * sinPhi * sinPhi);
    phi = Math.atan2(z2 + e2Airy * nu * sinPhi, p);
  }
  const lambda = Math.atan2(y2, x2);

  // 4. Transverse Mercator projection onto British National Grid
  const n = (AIRY_A - AIRY_B) / (AIRY_A + AIRY_B);
  const n2 = n * n;
  const n3 = n2 * n;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);
  const cos2Phi = cosPhi * cosPhi;
  const cos3Phi = cos2Phi * cosPhi;
  const cos5Phi = cos3Phi * cos2Phi;
  const tan2Phi = tanPhi * tanPhi;
  const tan4Phi = tan2Phi * tan2Phi;

  const nu = (AIRY_A * F0) / Math.sqrt(1 - e2Airy * sinPhi * sinPhi);
  const rho = (AIRY_A * F0 * (1 - e2Airy)) / (1 - e2Airy * sinPhi * sinPhi) ** 1.5;
  const eta2 = nu / rho - 1;

  const dLat = phi - LAT0;
  const sLat = phi + LAT0;

  const Ma = (1 + n + (5 / 4) * n2 + (5 / 4) * n3) * dLat;
  const Mb = (3 * n + 3 * n2 + (21 / 8) * n3) * Math.sin(dLat) * Math.cos(sLat);
  const Mc = ((15 / 8) * n2 + (15 / 8) * n3) * Math.sin(2 * dLat) * Math.cos(2 * sLat);
  const Md = (35 / 24) * n3 * Math.sin(3 * dLat) * Math.cos(3 * sLat);
  const M = AIRY_B * F0 * (Ma - Mb + Mc - Md);

  const I = M + N0;
  const II = (nu / 2) * sinPhi * cosPhi;
  const III = (nu / 24) * sinPhi * cos3Phi * (5 - tan2Phi + 9 * eta2);
  const IIIA = (nu / 720) * sinPhi * cos5Phi * (61 - 58 * tan2Phi + tan4Phi);
  const IV = nu * cosPhi;
  const V = (nu / 6) * cos3Phi * (nu / rho - tan2Phi);
  const VI = (nu / 120) * cos5Phi * (5 - 18 * tan2Phi + tan4Phi + 14 * eta2 - 58 * tan2Phi * eta2);

  const dLon = lambda - LON0;
  const dLon2 = dLon * dLon;
  const dLon3 = dLon2 * dLon;
  const dLon4 = dLon3 * dLon;
  const dLon5 = dLon4 * dLon;
  const dLon6 = dLon5 * dLon;

  const northing = I + II * dLon2 + III * dLon4 + IIIA * dLon6;
  const easting = E0 + IV * dLon + V * dLon3 + VI * dLon5;

  return { easting, northing };
}

/**
 * Formats OSGB36 Easting & Northing into a British National Grid reference
 * (e.g. 8-figure `SJ 8982 4771` or 6-figure `SJ 898 477`).
 * Returns `null` if coordinates fall outside the GB National Grid bounds.
 */
export function formatOsgbGridRef(
  easting: number,
  northing: number,
  digits: 6 | 8 | 10 = 8
): string | null {
  if (!Number.isFinite(easting) || !Number.isFinite(northing)) return null;
  if (easting < 0 || easting >= 700000 || northing < 0 || northing >= 1300000) return null;

  const e100k = Math.floor(easting / 100000);
  const n100k = Math.floor(northing / 100000);

  // 500km square letter (S=17, T=18, N=12, O=13, H=7, J=8 before skipping 'I')
  let l1 = 17 - Math.floor(n100k / 5) * 5 + Math.floor(e100k / 5);
  // 100km square letter within 500km square (A..E on top row n%5===4 down to V..Z on n%5===0)
  let l2 = (4 - (n100k % 5)) * 5 + (e100k % 5);

  if (l1 > 7) l1 += 1; // skip 'I'
  if (l2 > 7) l2 += 1; // skip 'I'

  const letters = String.fromCharCode(l1 + 65, l2 + 65);
  const half = digits / 2;
  const divisor = 10 ** (5 - half);

  const eRem = Math.floor((easting % 100000) / divisor)
    .toString()
    .padStart(half, '0');
  const nRem = Math.floor((northing % 100000) / divisor)
    .toString()
    .padStart(half, '0');

  return `${letters} ${eRem} ${nRem}`;
}

/**
 * Converts WGS84 lat/lon directly into a formatted British National Grid reference.
 */
export function wgs84ToOsgb36GridRef(
  latDeg: number,
  lonDeg: number,
  digits: 6 | 8 | 10 = 8
): string | null {
  const { easting, northing } = wgs84ToOsgb36EastNorth(latDeg, lonDeg);
  return formatOsgbGridRef(easting, northing, digits);
}

/**
 * Haversine geodesic distance between two WGS84 points in metres.
 */
export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = (lat2 - lat1) * DEG_TO_RAD;
  const dLon = (lon2 - lon1) * DEG_TO_RAD;
  const rLat1 = lat1 * DEG_TO_RAD;
  const rLat2 = lat2 * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Total geodesic length of a polyline in metres.
 */
export function computePolylineDistanceMeters(points: readonly [number, number][]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += haversineMeters(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
  }
  return total;
}

/**
 * Computes closed polygon area in square metres using the spherical excess formula.
 */
export function computePolygonAreaSqMeters(points: readonly [number, number][]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  const count = points.length;
  for (let i = 0; i < count; i += 1) {
    const [lat1, lon1] = points[i];
    const [lat2, lon2] = points[(i + 1) % count];
    sum +=
      (lon2 - lon1) * DEG_TO_RAD * (2 + Math.sin(lat1 * DEG_TO_RAD) + Math.sin(lat2 * DEG_TO_RAD));
  }
  return Math.abs((sum * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2);
}

/**
 * Formats a distance in metres with metric + imperial equivalents.
 */
export function formatDistanceMetricImperial(meters: number): string {
  const feet = meters * 3.28084;
  if (meters >= 1000) {
    const km = meters / 1000;
    const miles = meters / 1609.344;
    return `${km.toFixed(2)} km (${miles.toFixed(2)} mi)`;
  }
  return `${Math.round(meters)} m (${Math.round(feet)} ft)`;
}

/**
 * Formats an area in square metres with metric + imperial (acres) equivalents.
 */
export function formatAreaMetricImperial(sqMeters: number): string {
  const acres = sqMeters / 4046.8564224;
  if (sqMeters >= 10000) {
    const hectares = sqMeters / 10000;
    return `${hectares.toFixed(2)} ha (${acres.toFixed(2)} ac)`;
  }
  return `${Math.round(sqMeters).toLocaleString('en-GB')} m² (${acres.toFixed(2)} ac)`;
}
