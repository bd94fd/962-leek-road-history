const DEG_TO_RAD = Math.PI / 180;

const WGS84_A = 6378137.0;
const WGS84_B = 6356752.314245;
const AIRY_A = 6377563.396;
const AIRY_B = 6356256.909;

const OS_GRID_LETTERS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';

export interface OsGridResult {
  gridRef: string;
  gridSquare: string;
  easting: number;
  northing: number;
}

/**
 * Converts WGS84 latitude/longitude (degrees) to OSGB36 National Grid
 * easting/northing (metres), 6-figure grid reference (e.g. "SJ 898 477"),
 * and 1 km monad square (e.g. "SJ8947") using the 7-parameter Helmert
 * transformation and Airy 1830 Transverse Mercator projection.
 */
export function wgs84ToOsGrid(latDeg: number, lonDeg: number): OsGridResult {
  const lat = latDeg * DEG_TO_RAD;
  const lon = lonDeg * DEG_TO_RAD;

  const e2Wgs = 1 - (WGS84_B * WGS84_B) / (WGS84_A * WGS84_A);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const nu1 = WGS84_A / Math.sqrt(1 - e2Wgs * sinLat * sinLat);
  const x1 = nu1 * cosLat * Math.cos(lon);
  const y1 = nu1 * cosLat * Math.sin(lon);
  const z1 = nu1 * (1 - e2Wgs) * sinLat;

  const scale = 1 + 20.4894e-6;
  const rx = (-0.1502 / 3600) * DEG_TO_RAD;
  const ry = (-0.247 / 3600) * DEG_TO_RAD;
  const rz = (-0.8421 / 3600) * DEG_TO_RAD;
  const x2 = -446.448 + x1 * scale - y1 * rz + z1 * ry;
  const y2 = 125.157 + x1 * rz + y1 * scale - z1 * rx;
  const z2 = -542.06 - x1 * ry + y1 * rx + z1 * scale;

  const e2Airy = 1 - (AIRY_B * AIRY_B) / (AIRY_A * AIRY_A);
  const p = Math.hypot(x2, y2);
  let phi = Math.atan2(z2, p * (1 - e2Airy));
  for (let i = 0; i < 6; i += 1) {
    const sinPhi = Math.sin(phi);
    const nu = AIRY_A / Math.sqrt(1 - e2Airy * sinPhi * sinPhi);
    phi = Math.atan2(z2 + e2Airy * nu * sinPhi, p);
  }
  const lambda = Math.atan2(y2, x2);

  const F0 = 0.9996012717;
  const LAT0 = 49 * DEG_TO_RAD;
  const LON0 = -2 * DEG_TO_RAD;
  const n = (AIRY_A - AIRY_B) / (AIRY_A + AIRY_B);
  const n2 = n * n;
  const n3 = n2 * n;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);
  const cos3Phi = cosPhi ** 3;
  const cos5Phi = cosPhi ** 5;
  const tan2Phi = tanPhi * tanPhi;
  const tan4Phi = tan2Phi * tan2Phi;

  const nu = (AIRY_A * F0) / Math.sqrt(1 - e2Airy * sinPhi * sinPhi);
  const rho = (AIRY_A * F0 * (1 - e2Airy)) / (1 - e2Airy * sinPhi * sinPhi) ** 1.5;
  const eta2 = nu / rho - 1;

  const dLat = phi - LAT0;
  const sLat = phi + LAT0;
  const M =
    AIRY_B *
    F0 *
    ((1 + n + (5 / 4) * n2 + (5 / 4) * n3) * dLat -
      (3 * n + 3 * n2 + (21 / 8) * n3) * Math.sin(dLat) * Math.cos(sLat) +
      ((15 / 8) * n2 + (15 / 8) * n3) * Math.sin(2 * dLat) * Math.cos(2 * sLat) -
      (35 / 24) * n3 * Math.sin(3 * dLat) * Math.cos(3 * sLat));

  const dLon = lambda - LON0;
  const northing =
    M -
    100000 +
    (nu / 2) * sinPhi * cosPhi * dLon ** 2 +
    (nu / 24) * sinPhi * cos3Phi * (5 - tan2Phi + 9 * eta2) * dLon ** 4 +
    (nu / 720) * sinPhi * cos5Phi * (61 - 58 * tan2Phi + tan4Phi) * dLon ** 6;
  const easting =
    400000 +
    nu * cosPhi * dLon +
    (nu / 6) * cos3Phi * (nu / rho - tan2Phi) * dLon ** 3 +
    (nu / 120) *
      cos5Phi *
      (5 - 18 * tan2Phi + tan4Phi + 14 * eta2 - 58 * tan2Phi * eta2) *
      dLon ** 5;

  const e100k = Math.floor(easting / 100000);
  const n100k = Math.floor(northing / 100000);
  const l1 = 19 - n100k - ((19 - n100k) % 5) + Math.floor((e100k + 10) / 5);
  const l2 = (((19 - n100k) * 5) % 25) + (e100k % 5);
  const letters = `${OS_GRID_LETTERS[l1] ?? '?'}${OS_GRID_LETTERS[l2] ?? '?'}`;

  const east3 = String(Math.floor((easting % 100000) / 100)).padStart(3, '0');
  const north3 = String(Math.floor((northing % 100000) / 100)).padStart(3, '0');

  return {
    gridRef: `${letters} ${east3} ${north3}`,
    gridSquare: `${letters}${east3.slice(0, 2)}${north3.slice(0, 2)}`,
    easting: Math.round(easting),
    northing: Math.round(northing),
  };
}
