/**
 * Pure TypeScript WGS84 -> OSGB36 British National Grid conversion
 * (7-parameter Helmert transformation + Airy 1830 Transverse Mercator)
 * plus geodesic distance and spherical polygon area utilities.
 */

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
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

interface OsgbEastNorth {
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
function formatOsgbGridRef(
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
 * Formats WGS84 lat/lon as numeric OSGB36 Easting & Northing metres (e.g. `389824 E, 347714 N`).
 * Returns `null` if coordinates fall outside the GB National Grid bounds.
 */
export function formatOsgbEastNorth(latDeg: number, lonDeg: number): string | null {
  const { easting, northing } = wgs84ToOsgb36EastNorth(latDeg, lonDeg);
  if (!Number.isFinite(easting) || !Number.isFinite(northing)) return null;
  if (easting < 0 || easting >= 700000 || northing < 0 || northing >= 1300000) return null;
  return `${Math.round(easting)} E, ${Math.round(northing)} N`;
}

interface OsGridResult {
  gridRef: string;
  gridSquare: string;
  easting: number;
  northing: number;
}

/**
 * Converts WGS84 latitude/longitude (degrees) to OSGB36 National Grid
 * easting/northing (metres), 6-figure grid reference (e.g. "SJ 898 477"),
 * and 1 km monad square (e.g. "SJ8947"). Falls back to `??` grid letters
 * when coordinates fall outside Great Britain bounds.
 */
export function wgs84ToOsGrid(latDeg: number, lonDeg: number): OsGridResult {
  const { easting, northing } = wgs84ToOsgb36EastNorth(latDeg, lonDeg);
  const formatted = formatOsgbGridRef(easting, northing, 6);
  if (formatted) {
    const [letters, east3, north3] = formatted.split(' ');
    return {
      gridRef: formatted,
      gridSquare: `${letters}${east3.slice(0, 2)}${north3.slice(0, 2)}`,
      easting: Math.round(easting),
      northing: Math.round(northing),
    };
  }
  const east3 = String(Math.floor((((easting % 100000) + 100000) % 100000) / 100)).padStart(3, '0');
  const north3 = String(Math.floor((((northing % 100000) + 100000) % 100000) / 100)).padStart(
    3,
    '0'
  );
  return {
    gridRef: `?? ${east3} ${north3}`,
    gridSquare: `??${east3.slice(0, 2)}${north3.slice(0, 2)}`,
    easting: Math.round(easting),
    northing: Math.round(northing),
  };
}

interface Wgs84Coords {
  lat: number;
  lon: number;
}

export interface ParsedCoordinateQuery {
  kind: 'osgb' | 'wgs84';
  lat: number;
  lon: number;
  gridRef: string | null;
  easting?: number;
  northing?: number;
  precisionDigits?: 4 | 6 | 8 | 10;
  recommendedZoom: number;
  displayLabel: string;
}

/**
 * Converts OSGB36 Easting & Northing (metres) back to WGS84 latitude/longitude (degrees)
 * using the inverse Airy 1830 Transverse Mercator projection and the negated 7-parameter
 * Helmert transformation.
 */
function osgb36EastNorthToWgs84(easting: number, northing: number): Wgs84Coords {
  const e2Airy = 1 - (AIRY_B * AIRY_B) / (AIRY_A * AIRY_A);
  const n = (AIRY_A - AIRY_B) / (AIRY_A + AIRY_B);
  const n2 = n * n;
  const n3 = n2 * n;

  // 1. Inverse Transverse Mercator: iteratively converge footpoint latitude phi
  let phi = LAT0;
  let M = 0;
  for (let i = 0; i < 12; i += 1) {
    phi = (northing - N0 - M) / (AIRY_A * F0) + phi;
    const dLat = phi - LAT0;
    const sLat = phi + LAT0;
    const Ma = (1 + n + (5 / 4) * n2 + (5 / 4) * n3) * dLat;
    const Mb = (3 * n + 3 * n2 + (21 / 8) * n3) * Math.sin(dLat) * Math.cos(sLat);
    const Mc = ((15 / 8) * n2 + (15 / 8) * n3) * Math.sin(2 * dLat) * Math.cos(2 * sLat);
    const Md = (35 / 24) * n3 * Math.sin(3 * dLat) * Math.cos(3 * sLat);
    M = AIRY_B * F0 * (Ma - Mb + Mc - Md);
    if (Math.abs(northing - N0 - M) < 1e-6) break;
  }

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);
  const tan2Phi = tanPhi * tanPhi;
  const tan4Phi = tan2Phi * tan2Phi;
  const tan6Phi = tan4Phi * tan2Phi;
  const secPhi = 1 / cosPhi;

  const nu = (AIRY_A * F0) / Math.sqrt(1 - e2Airy * sinPhi * sinPhi);
  const rho = (AIRY_A * F0 * (1 - e2Airy)) / (1 - e2Airy * sinPhi * sinPhi) ** 1.5;
  const eta2 = nu / rho - 1;

  const nu3 = nu * nu * nu;
  const nu5 = nu3 * nu * nu;
  const nu7 = nu5 * nu * nu;

  const VII = tanPhi / (2 * rho * nu);
  const VIII = (tanPhi / (24 * rho * nu3)) * (5 + 3 * tan2Phi + eta2 - 9 * tan2Phi * eta2);
  const IX = (tanPhi / (720 * rho * nu5)) * (61 + 90 * tan2Phi + 45 * tan4Phi);
  const X = secPhi / nu;
  const XI = (secPhi / (6 * nu3)) * (nu / rho + 2 * tan2Phi);
  const XII = (secPhi / (120 * nu5)) * (5 + 28 * tan2Phi + 24 * tan4Phi);
  const XIIA = (secPhi / (5040 * nu7)) * (61 + 662 * tan2Phi + 1320 * tan4Phi + 720 * tan6Phi);

  const dE = easting - E0;
  const dE2 = dE * dE;
  const dE3 = dE2 * dE;
  const dE4 = dE3 * dE;
  const dE5 = dE4 * dE;
  const dE6 = dE5 * dE;
  const dE7 = dE6 * dE;

  const phiOsgb = phi - VII * dE2 + VIII * dE4 - IX * dE6;
  const lamOsgb = LON0 + X * dE - XI * dE3 + XII * dE5 - XIIA * dE7;

  // 2. Airy 1830 geodetic -> 3D Cartesian
  const sinO = Math.sin(phiOsgb);
  const cosO = Math.cos(phiOsgb);
  const sinL = Math.sin(lamOsgb);
  const cosL = Math.cos(lamOsgb);
  const nuO = AIRY_A / Math.sqrt(1 - e2Airy * sinO * sinO);
  const x1 = nuO * cosO * cosL;
  const y1 = nuO * cosO * sinL;
  const z1 = nuO * (1 - e2Airy) * sinO;

  // 3. Inverse 7-parameter Helmert transform OSGB36 -> WGS84 (negated constants)
  const scaleInv = 1 - S;
  const txInv = -TX;
  const tyInv = -TY;
  const tzInv = -TZ;
  const rxInv = -RX;
  const ryInv = -RY;
  const rzInv = -RZ;

  const x2 = txInv + x1 * scaleInv - y1 * rzInv + z1 * ryInv;
  const y2 = tyInv + x1 * rzInv + y1 * scaleInv - z1 * rxInv;
  const z2 = tzInv - x1 * ryInv + y1 * rxInv + z1 * scaleInv;

  // 4. 3D Cartesian -> WGS84 geodetic (iterative)
  const e2Wgs = 1 - (WGS84_B * WGS84_B) / (WGS84_A * WGS84_A);
  const p = Math.hypot(x2, y2);
  let latWgs = Math.atan2(z2, p * (1 - e2Wgs));
  for (let i = 0; i < 6; i += 1) {
    const sinW = Math.sin(latWgs);
    const nuW = WGS84_A / Math.sqrt(1 - e2Wgs * sinW * sinW);
    latWgs = Math.atan2(z2 + e2Wgs * nuW * sinW, p);
  }
  const lonWgs = Math.atan2(y2, x2);

  return {
    lat: latWgs * RAD_TO_DEG,
    lon: lonWgs * RAD_TO_DEG,
  };
}

function isValidOsgb100kSquare(c1Upper: string, c2Upper: string): boolean {
  let l1 = c1Upper.charCodeAt(0) - 65;
  let l2 = c2Upper.charCodeAt(0) - 65;
  if (l1 > 7) l1 -= 1; // undo skip 'I'
  if (l2 > 7) l2 -= 1; // undo skip 'I'

  const e100k = ((l1 - 2) % 5) * 5 + (l2 % 5);
  const n100k = 19 - Math.floor(l1 / 5) * 5 - Math.floor(l2 / 5);
  return e100k >= 0 && e100k < 7 && n100k >= 0 && n100k < 13;
}

const OSGB_COMPACT_OR_SPACED_RE =
  /(?<![a-z0-9])([a-hj-z])([a-hj-z])(?:(\d{4}|\d{6}|\d{8}|\d{10})|\s+(\d{6}|\d{8}|\d{10}))(?![a-z0-9])/g;
const OSGB_SPLIT_RE = /(?<![a-z0-9])([a-hj-z])([a-hj-z])\s*(\d{2,5})\s+(\d{2,5})(?![a-z0-9])/g;

/**
 * Canonicalizes 4-, 6-, 8-, and 10-figure British National Grid references inside already-lowercased
 * search text to spaced form (e.g. `sj906471` / `sj 906 471` -> `sj 906 471`), aligned with
 * `parseOsgbGridRefToWgs84` GB 100 km square bounds.
 */
export function canonicalizeOsgbGridRefs(lowercasedText: string): string {
  const afterCompact = lowercasedText.replace(
    OSGB_COMPACT_OR_SPACED_RE,
    (match, c1: string, c2: string, compactDigits?: string, spacedDigits?: string) => {
      if (!isValidOsgb100kSquare(c1.toUpperCase(), c2.toUpperCase())) return match;
      const digits = compactDigits ?? spacedDigits ?? '';
      const half = digits.length / 2;
      return `${c1}${c2} ${digits.slice(0, half)} ${digits.slice(half)}`;
    }
  );
  return afterCompact.replace(
    OSGB_SPLIT_RE,
    (match, c1: string, c2: string, easting: string, northing: string) => {
      if (easting.length !== northing.length) return match;
      if (!isValidOsgb100kSquare(c1.toUpperCase(), c2.toUpperCase())) return match;
      return `${c1}${c2} ${easting} ${northing}`;
    }
  );
}

/**
 * Parses a 4-, 6-, 8-, or 10-figure British National Grid reference (e.g. `SJ 906 471`, `SJ89824771`)
 * into WGS84 coordinates centred at the midpoint of the grid square.
 * Rejects references containing the letter `I`, odd digit counts, or squares outside GB bounds.
 */
function parseOsgbGridRefToWgs84(raw: string): ParsedCoordinateQuery | null {
  const compact = raw.trim().toUpperCase().replace(/\s+/g, '');
  const match = /^([A-HJ-Z])([A-HJ-Z])(\d{4}|\d{6}|\d{8}|\d{10})$/.exec(compact);
  if (!match) return null;

  const [, c1, c2, digitsStr] = match;
  let l1 = c1.charCodeAt(0) - 65;
  let l2 = c2.charCodeAt(0) - 65;
  if (l1 > 7) l1 -= 1; // undo skip 'I'
  if (l2 > 7) l2 -= 1; // undo skip 'I'

  const e100k = ((l1 - 2) % 5) * 5 + (l2 % 5);
  const n100k = 19 - Math.floor(l1 / 5) * 5 - Math.floor(l2 / 5);

  if (e100k < 0 || e100k >= 7 || n100k < 0 || n100k >= 13) {
    return null;
  }

  const precision = digitsStr.length as 4 | 6 | 8 | 10;
  const half = precision / 2;
  const ePart = digitsStr.slice(0, half);
  const nPart = digitsStr.slice(half);
  const step = 10 ** (5 - half);
  const midpointOffset = step / 2;

  const easting = e100k * 100000 + Number(ePart) * step + midpointOffset;
  const northing = n100k * 100000 + Number(nPart) * step + midpointOffset;

  if (easting < 0 || easting >= 700000 || northing < 0 || northing >= 1300000) {
    return null;
  }

  const { lat, lon } = osgb36EastNorthToWgs84(easting, northing);
  const formattedGrid = `${c1}${c2} ${ePart} ${nPart}`;
  const recommendedZoom = precision === 4 ? 14 : precision === 6 ? 16 : 17;

  return {
    kind: 'osgb',
    lat,
    lon,
    gridRef: formattedGrid,
    easting,
    northing,
    precisionDigits: precision,
    recommendedZoom,
    displayLabel: formattedGrid,
  };
}

/**
 * Parses numeric OSGB36 Easting/Northing coordinates (e.g. `389824, 347714`, `389824 347714`,
 * `E389824 N347714`, `389824E 347714N`, `E:389824, N:347714`) into WGS84 coordinates.
 * Rejects 4-digit year ranges like `1900 1914` and coordinates outside GB bounds.
 */
function parseOsgbEastNorthToWgs84(raw: string): ParsedCoordinateQuery | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const prefixMatch = /^E[:\s]*(\d{1,6}(?:\.\d+)?)\s*[,;\s]+\s*N[:\s]*(\d{1,7}(?:\.\d+)?)$/i.exec(
    trimmed
  );
  const suffixMatch = /^(\d{1,6}(?:\.\d+)?)\s*E\s*[,;\s]+\s*(\d{1,7}(?:\.\d+)?)\s*N$/i.exec(
    trimmed
  );
  const bareMatch = /^(\d{5,6}(?:\.\d+)?)\s*[,;\s]+\s*(\d{5,7}(?:\.\d+)?)$/.exec(trimmed);

  const match = prefixMatch ?? suffixMatch ?? bareMatch;
  if (!match) return null;

  const easting = Number(match[1]);
  const northing = Number(match[2]);
  if (!Number.isFinite(easting) || !Number.isFinite(northing)) return null;
  if (easting < 0 || easting >= 700000 || northing < 0 || northing >= 1300000) return null;

  const { lat, lon } = osgb36EastNorthToWgs84(easting, northing);
  const roundedE = Math.round(easting);
  const roundedN = Math.round(northing);
  const gridRef = formatOsgbGridRef(easting, northing, 8);
  const enLabel = `${roundedE} E, ${roundedN} N`;
  const displayLabel = gridRef ? `${gridRef} (${enLabel})` : enLabel;

  return {
    kind: 'osgb',
    lat,
    lon,
    gridRef,
    easting: roundedE,
    northing: roundedN,
    recommendedZoom: 17,
    displayLabel,
  };
}

/**
 * Parses either a British National Grid reference (4/6/8/10-figure, case-insensitive, with or
 * without spaces), numeric OSGB36 Easting/Northing metres, or a decimal WGS84 `lat, lon` pair.
 * Returns `null` for ordinary text queries.
 */
export function parseCoordinateQuery(raw: string): ParsedCoordinateQuery | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const gridResult = parseOsgbGridRefToWgs84(trimmed);
  if (gridResult) return gridResult;

  const eastNorthResult = parseOsgbEastNorthToWgs84(trimmed);
  if (eastNorthResult) return eastNorthResult;

  // Decimal lat, lon pair (comma or whitespace separated, optional degree symbols)
  const decMatch = /^([+-]?\d{1,2}(?:\.\d+)?)\s*°?\s*[,\s]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*°?$/.exec(
    trimmed
  );
  if (!decMatch) return null;

  const lat = Number(decMatch[1]);
  const lon = Number(decMatch[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  // Require at least one decimal point or comma separator so plain year ranges like "1900 1914" never match
  if (!trimmed.includes(',') && !decMatch[1].includes('.') && !decMatch[2].includes('.')) {
    return null;
  }

  const gridRef = wgs84ToOsgb36GridRef(lat, lon, 8);
  const displayLabel = gridRef
    ? `${gridRef} (${lat.toFixed(5)}, ${lon.toFixed(5)})`
    : `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

  return {
    kind: 'wgs84',
    lat,
    lon,
    gridRef,
    recommendedZoom: 17,
    displayLabel,
  };
}

/**
 * Haversine geodesic distance between two WGS84 points in metres.
 */
function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

export interface MeasureSegmentInfo {
  index: number;
  from: [number, number];
  to: [number, number];
  midpoint: [number, number];
  meters: number;
  label: string;
}

/**
 * Computes per-segment geodesic lengths and midpoints for a polyline or closed polygon.
 */
export function computeMeasureSegments(
  points: readonly [number, number][],
  closed = false
): MeasureSegmentInfo[] {
  if (points.length < 2) return [];
  const segments: MeasureSegmentInfo[] = [];
  const limit = closed && points.length >= 3 ? points.length : points.length - 1;
  for (let i = 0; i < limit; i += 1) {
    const from = points[i];
    const to = points[(i + 1) % points.length];
    const meters = haversineMeters(from[0], from[1], to[0], to[1]);
    segments.push({
      index: i + 1,
      from,
      to,
      midpoint: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
      meters,
      label: formatDistanceMetricImperial(meters),
    });
  }
  return segments;
}

/**
 * Computes closed polygon perimeter in metres (including the closing edge from last to first vertex).
 */
export function computePolygonPerimeterMeters(points: readonly [number, number][]): number {
  if (points.length < 2) return 0;
  let total = computePolylineDistanceMeters(points);
  if (points.length >= 3) {
    const last = points[points.length - 1];
    const first = points[0];
    total += haversineMeters(last[0], last[1], first[0], first[1]);
  }
  return total;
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
