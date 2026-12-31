#!/usr/bin/env node
/**
 * On-demand DfT STATS19 collision sync for Lime Kiln Junction
 * (A52 Bucknall Road / Werrington Road x A5009 Leek Road x A5008 Bucknall New Road,
 * OSGB36 389624, 347375; WGS84 53.02355, -2.15615).
 *
 * Supports:
 *   - Live free DfT STATS19 CSV URLs (1979–latest published year + provisional 2026)
 *   - Local CSV paths via repeatable `--csv <path>` for deterministic offline testing
 *
 * Deduplicates by `collision_index`, updates provisional rows to final status,
 * preserves manually attached `evidence` entries and non-STATS19 records on merge,
 * and recomputes `summary` totals deterministically.
 *
 * Strictly on-demand — NEVER run inside offline CI (`npm run verify`).
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { Readable } from 'node:stream';

export const LIME_KILN_CENTER = Object.freeze({
  lat: 53.02355,
  lon: -2.15615,
  easting: 389624,
  northing: 347375,
});

export const LIME_KILN_RADIUS_METRES = 75;
export const LIME_KILN_APPROACH_MAX_METRES = 100;

export const DEFAULT_STATS19_URLS = Object.freeze([
  {
    url: 'https://data.dft.gov.uk/road-accidents-safety-data/dft-road-casualty-statistics-collision-1979-latest-published-year.csv',
    sourceId: 'dft_stats19_collisions_1979_2025',
    status: 'final',
    title: 'DfT STATS19 Road Casualty Statistics (1979–2025 Final Collision Record)',
  },
  {
    url: 'https://data.dft.gov.uk/road-accidents-safety-data/dft-road-casualty-statistics-collision-provisional-2026.csv',
    sourceId: 'dft_stats19_collisions_provisional_2026',
    status: 'provisional',
    title: 'DfT STATS19 Road Casualty Statistics (Provisional 2026 Collision Record)',
  },
]);

const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const DEFAULT_DATASET_PATH = path.join(ROOT, 'src', 'data', 'limeKilnIncidents.json');

/**
 * Convert OSGB36 Easting/Northing (Airy 1830, Transverse Mercator) to WGS84 lat/lon
 * using the standard 7-parameter Helmert datum shift (accurate to ~3–5m).
 * Used for pre-1999 STATS19 rows where DfT leaves latitude/longitude blank.
 */
export function osgb36ToWgs84(easting, northing) {
  const a = 6377563.396;
  const b = 6356256.909;
  const F0 = 0.9996012717;
  const lat0 = (49 * Math.PI) / 180;
  const lon0 = (-2 * Math.PI) / 180;
  const N0 = -100000;
  const E0 = 400000;
  const e2 = 1 - (b * b) / (a * a);
  const n = (a - b) / (a + b);
  const n2 = n * n;
  const n3 = n * n * n;

  let lat = lat0;
  let M = 0;
  do {
    lat = (northing - N0 - M) / (a * F0) + lat;
    const Ma = (1 + n + (5 / 4) * n2 + (5 / 4) * n3) * (lat - lat0);
    const Mb = (3 * n + 3 * n2 + (21 / 8) * n3) * Math.sin(lat - lat0) * Math.cos(lat + lat0);
    const Mc =
      ((15 / 8) * n2 + (15 / 8) * n3) * Math.sin(2 * (lat - lat0)) * Math.cos(2 * (lat + lat0));
    const Md = (35 / 24) * n3 * Math.sin(3 * (lat - lat0)) * Math.cos(3 * (lat + lat0));
    M = b * F0 * (Ma - Mb + Mc - Md);
  } while (Math.abs(northing - N0 - M) >= 0.00001);

  const cosLat = Math.cos(lat);
  const sinLat = Math.sin(lat);
  const nu = (a * F0) / Math.sqrt(1 - e2 * sinLat * sinLat);
  const rho = (a * F0 * (1 - e2)) / (1 - e2 * sinLat * sinLat) ** 1.5;
  const eta2 = nu / rho - 1;
  const tanLat = Math.tan(lat);
  const tan2 = tanLat * tanLat;
  const tan4 = tan2 * tan2;
  const tan6 = tan4 * tan2;
  const secLat = 1 / cosLat;

  const VII = tanLat / (2 * rho * nu);
  const VIII = (tanLat / (24 * rho * nu ** 3)) * (5 + 3 * tan2 + eta2 - 9 * tan2 * eta2);
  const IX = (tanLat / (720 * rho * nu ** 5)) * (61 + 90 * tan2 + 45 * tan4);
  const X = secLat / nu;
  const XI = (secLat / (6 * nu ** 3)) * (nu / rho + 2 * tan2);
  const XII = (secLat / (120 * nu ** 5)) * (5 + 28 * tan2 + 24 * tan4);
  const XIIA = (secLat / (5040 * nu ** 7)) * (61 + 662 * tan2 + 1320 * tan4 + 720 * tan6);

  const dE = easting - E0;
  const osgbLat = lat - VII * dE ** 2 + VIII * dE ** 4 - IX * dE ** 6;
  const osgbLon = lon0 + X * dE - XI * dE ** 3 + XII * dE ** 5 - XIIA * dE ** 7;

  // Cartesian OSGB36 -> WGS84 Helmert transform
  const sinPhi = Math.sin(osgbLat);
  const cosPhi = Math.cos(osgbLat);
  const sinLam = Math.sin(osgbLon);
  const cosLam = Math.cos(osgbLon);
  const v = a / Math.sqrt(1 - e2 * sinPhi * sinPhi);
  const x1 = v * cosPhi * cosLam;
  const y1 = v * cosPhi * sinLam;
  const z1 = (1 - e2) * v * sinPhi;

  const tx = 446.448;
  const ty = -125.157;
  const tz = 542.06;
  const s = -20.4894e-6;
  const rx = (0.1502 / 3600) * (Math.PI / 180);
  const ry = (0.247 / 3600) * (Math.PI / 180);
  const rz = (0.8421 / 3600) * (Math.PI / 180);

  const x2 = tx + (1 + s) * x1 - rz * y1 + ry * z1;
  const y2 = ty + rz * x1 + (1 + s) * y1 - rx * z1;
  const z2 = tz - ry * x1 + rx * y1 + (1 + s) * z1;

  const aWgs = 6378137.0;
  const bWgs = 6356752.3141;
  const e2Wgs = 1 - (bWgs * bWgs) / (aWgs * aWgs);
  const p = Math.sqrt(x2 * x2 + y2 * y2);
  let wgsLat = Math.atan2(z2, p * (1 - e2Wgs));
  for (let i = 0; i < 6; i += 1) {
    const vWgs = aWgs / Math.sqrt(1 - e2Wgs * Math.sin(wgsLat) ** 2);
    wgsLat = Math.atan2(z2 + e2Wgs * vWgs * Math.sin(wgsLat), p);
  }
  const wgsLon = Math.atan2(y2, x2);

  return {
    lat: Number(((wgsLat * 180) / Math.PI).toFixed(5)),
    lon: Number(((wgsLon * 180) / Math.PI).toFixed(5)),
  };
}

/**
 * Simple RFC-4180 CSV line parser supporting quoted fields.
 */
export function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

function mapSeverity(code) {
  const num = Number(code);
  if (num === 1) return 'fatal';
  if (num === 2) return 'serious';
  if (num === 3) return 'slight';
  return 'unknown';
}

function mapLightCondition(code) {
  const num = Number(code);
  if (num === 1) return 'daylight';
  if (num >= 4 && num <= 7) return 'darkness';
  return 'unknown';
}

function mapRoadSurface(code) {
  const num = Number(code);
  if (num === 1) return 'dry';
  if (num === 2) return 'wet_damp';
  if (num === 3 || num === 4) return 'frost_ice_snow';
  if (num === 5) return 'flood';
  return 'unknown';
}

function formatRoadLabel(roadClass, roadNumber) {
  const cls = Number(roadClass);
  const num = Number(roadNumber);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (cls === 1) return `M${num}`;
  if (cls === 2) return `A${num}(M)`;
  if (cls === 3) return `A${num}`;
  if (cls === 4) return `B${num}`;
  if (cls === 5) return `C${num}`;
  return null;
}

function parseDmyDateToIso(rawDate) {
  const trimmed = String(rawDate ?? '').trim();
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function computeDirectionLabel(easting, northing) {
  const dx = easting - LIME_KILN_CENTER.easting;
  const dy = northing - LIME_KILN_CENTER.northing;
  const angleDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
  const normalized = (angleDeg + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(normalized / 45) % 8];
}

function buildIncidentSummaryText(
  severity,
  casualties,
  vehicles,
  roadNumbers,
  lightCondition,
  roadSurface
) {
  const sevLabel =
    severity === 'fatal'
      ? 'Fatal'
      : severity === 'serious'
        ? 'Serious'
        : severity === 'slight'
          ? 'Slight'
          : 'Injury';
  const roadText = roadNumbers.length > 0 ? ` involving ${roadNumbers.join(' / ')}` : '';
  const condParts = [];
  if (lightCondition === 'darkness') condParts.push('in darkness');
  else if (lightCondition === 'daylight') condParts.push('in daylight');
  if (roadSurface === 'wet_damp') condParts.push('on a wet/damp surface');
  else if (roadSurface === 'frost_ice_snow') condParts.push('on frost/ice/snow');
  else if (roadSurface === 'flood') condParts.push('on a flooded surface');
  else if (roadSurface === 'dry') condParts.push('on a dry surface');
  const condText = condParts.length > 0 ? ` (${condParts.join(', ')})` : '';
  return `${sevLabel} police-reported injury collision at Lime Kiln Junction${roadText}: ${casualties} ${casualties === 1 ? 'casualty' : 'casualties'}, ${vehicles} ${vehicles === 1 ? 'vehicle' : 'vehicles'}${condText}.`;
}

/**
 * Recompute deterministic top-level `summary` directly from `incidents[]`.
 */
export function computeLimeKilnSummary(incidents) {
  const bySeverity = {
    fatal: 0,
    serious: 0,
    slight: 0,
    damage_only: 0,
    unknown: 0,
  };
  const byReliabilityTier = {
    official: 0,
    corroborated_press: 0,
    eyewitness_social: 0,
    unverified_lead: 0,
  };
  const stats19Baseline = {
    collisions: 0,
    casualties: 0,
    vehicles: 0,
    fatal: 0,
    serious: 0,
    slight: 0,
    inDarkness: 0,
    wetDampIcy: 0,
  };

  let stats19Incidents = 0;
  let nonStats19Incidents = 0;
  let unverifiedLeads = 0;
  let totalCasualties = 0;
  let totalVehicles = 0;
  let inDarkness = 0;
  let wetDampIcy = 0;

  for (const inc of incidents) {
    bySeverity[inc.severity] = (bySeverity[inc.severity] ?? 0) + 1;
    byReliabilityTier[inc.reliabilityTier] = (byReliabilityTier[inc.reliabilityTier] ?? 0) + 1;
    totalCasualties += inc.casualties ?? 0;
    totalVehicles += inc.vehicles ?? 0;
    const isDark = inc.lightCondition === 'darkness';
    const isWet =
      inc.roadSurface === 'wet_damp' ||
      inc.roadSurface === 'frost_ice_snow' ||
      inc.roadSurface === 'flood';
    if (isDark) inDarkness += 1;
    if (isWet) wetDampIcy += 1;

    if (inc.stats19CollisionIndex) {
      stats19Incidents += 1;
      stats19Baseline.collisions += 1;
      stats19Baseline.casualties += inc.casualties ?? 0;
      stats19Baseline.vehicles += inc.vehicles ?? 0;
      if (inc.severity === 'fatal') stats19Baseline.fatal += 1;
      if (inc.severity === 'serious') stats19Baseline.serious += 1;
      if (inc.severity === 'slight') stats19Baseline.slight += 1;
      if (isDark) stats19Baseline.inDarkness += 1;
      if (isWet) stats19Baseline.wetDampIcy += 1;
    } else {
      nonStats19Incidents += 1;
    }
    if (inc.reliabilityTier === 'unverified_lead') {
      unverifiedLeads += 1;
    }
  }

  return {
    documentedIncidents: incidents.length,
    stats19Incidents,
    nonStats19Incidents,
    unverifiedLeads,
    totalCasualties,
    totalVehicles,
    bySeverity,
    byReliabilityTier,
    inDarkness,
    wetDampIcy,
    stats19Baseline,
  };
}

/**
 * Parse a readable stream of STATS19 CSV lines and extract rows within
 * LIME_KILN_RADIUS_METRES (incidents) or 75–100m (nearbyApproachContext).
 */
export async function extractStats19FromStream(readable, sourceMeta) {
  const rl = readline.createInterface({ input: readable, crlfDelay: Infinity });
  let colIdx = null;
  const junctionRows = [];
  const approachRows = [];

  for await (const rawLine of rl) {
    if (!rawLine) continue;
    if (!colIdx) {
      const headers = parseCsvLine(rawLine).map((h) => h.trim().replace(/^\uFEFF/, ''));
      colIdx = Object.fromEntries(headers.map((h, i) => [h, i]));
      continue;
    }

    const fields = parseCsvLine(rawLine);
    const easting = Number(fields[colIdx.location_easting_osgr]);
    const northing = Number(fields[colIdx.location_northing_osgr]);
    if (!Number.isFinite(easting) || !Number.isFinite(northing)) continue;

    // Fast bounding-box rejection before Math.hypot
    const dx = easting - LIME_KILN_CENTER.easting;
    const dy = northing - LIME_KILN_CENTER.northing;
    if (
      Math.abs(dx) > LIME_KILN_APPROACH_MAX_METRES ||
      Math.abs(dy) > LIME_KILN_APPROACH_MAX_METRES
    ) {
      continue;
    }
    const dist = Math.hypot(dx, dy);
    if (dist > LIME_KILN_APPROACH_MAX_METRES) continue;

    const collisionIndex = String(fields[colIdx.collision_index] ?? '').trim();
    const isoDate = parseDmyDateToIso(fields[colIdx.date]);
    if (!collisionIndex || !isoDate) continue;

    const rawTime = String(fields[colIdx.time] ?? '').trim();
    const time = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : undefined;
    const severity = mapSeverity(fields[colIdx.collision_severity]);
    const casualties = Math.max(0, Number.parseInt(fields[colIdx.number_of_casualties], 10) || 0);
    const vehicles = Math.max(0, Number.parseInt(fields[colIdx.number_of_vehicles], 10) || 0);
    const lightCondition = mapLightCondition(fields[colIdx.light_conditions]);
    const roadSurface = mapRoadSurface(fields[colIdx.road_surface_conditions]);

    const rawLat = Number(fields[colIdx.latitude]);
    const rawLon = Number(fields[colIdx.longitude]);
    const coords =
      Number.isFinite(rawLat) &&
      Number.isFinite(rawLon) &&
      fields[colIdx.latitude] !== '' &&
      fields[colIdx.longitude] !== ''
        ? { lat: Number(rawLat.toFixed(5)), lon: Number(rawLon.toFixed(5)) }
        : osgb36ToWgs84(easting, northing);

    const roads = [];
    const r1 = formatRoadLabel(fields[colIdx.first_road_class], fields[colIdx.first_road_number]);
    const r2 = formatRoadLabel(fields[colIdx.second_road_class], fields[colIdx.second_road_number]);
    if (r1) roads.push(r1);
    if (r2 && !roads.includes(r2)) roads.push(r2);

    const distanceMetres = Number(dist.toFixed(1));
    const stats19Evidence = {
      type: 'stats19',
      title: sourceMeta.title,
      url: sourceMeta.url,
      sourceId: sourceMeta.sourceId,
      publishedDate: isoDate,
      reliabilityTier: 'official',
      notes: `DfT STATS19 collision_index ${collisionIndex} (${sourceMeta.status}, ${distanceMetres}m from junction centre).`,
    };

    if (dist <= LIME_KILN_RADIUS_METRES) {
      const record = {
        id: `lkj-stats19-${collisionIndex.toLowerCase()}`,
        stats19CollisionIndex: collisionIndex,
        stats19Status: sourceMeta.status,
        date: isoDate,
        datePrecision: 'day',
        ...(time ? { time } : {}),
        severity,
        casualties,
        vehicles,
        easting: Math.round(easting),
        northing: Math.round(northing),
        lat: coords.lat,
        lon: coords.lon,
        distanceMetres,
        roadNumbers: roads,
        lightCondition,
        roadSurface,
        reliabilityTier: 'official',
        summary: buildIncidentSummaryText(
          severity,
          casualties,
          vehicles,
          roads,
          lightCondition,
          roadSurface
        ),
        evidence: [stats19Evidence],
      };
      junctionRows.push(record);
    } else {
      const dir = computeDirectionLabel(easting, northing);
      approachRows.push({
        id: `lkj-approach-${collisionIndex.toLowerCase()}`,
        stats19CollisionIndex: collisionIndex,
        date: isoDate,
        category: 'approach_outside_75m',
        severity,
        casualties,
        vehicles,
        easting: Math.round(easting),
        northing: Math.round(northing),
        lat: coords.lat,
        lon: coords.lon,
        distanceMetres,
        directionFromJunction: dir,
        reliabilityTier: 'official',
        summary: `${severity[0].toUpperCase()}${severity.slice(1)} DfT STATS19 collision ${distanceMetres}m ${dir} of Lime Kiln Junction centre (${casualties} ${casualties === 1 ? 'casualty' : 'casualties'}, ${vehicles} ${vehicles === 1 ? 'vehicle' : 'vehicles'}${roads.length ? `, ${roads.join(' / ')}` : ''}).`,
        exclusionReason: `Outside the 75m Lime Kiln Junction radius (${distanceMetres}m ${dir}); tracked strictly as nearby approach context so junction totals remain geographically consistent.`,
        evidence: [stats19Evidence],
      });
    }
  }

  return { junctionRows, approachRows };
}

/**
 * Merge newly extracted STATS19 rows into an existing dataset while:
 * - deduplicating by `stats19CollisionIndex`
 * - upgrading provisional rows to final status when final CSV includes them
 * - preserving manually attached non-STATS19 `evidence` entries and custom `summary`/`statusNote`
 * - preserving non-STATS19 incidents (`corroborated_press`, `unverified_lead`, etc.)
 * - recomputing `summary` deterministically
 */
export function mergeStats19IntoDataset(
  existingDataset,
  extractedJunctionRows,
  extractedApproachRows
) {
  const existingIncidents = Array.isArray(existingDataset?.incidents)
    ? existingDataset.incidents
    : [];
  const existingByCollisionIndex = new Map();
  const nonStats19Incidents = [];

  for (const inc of existingIncidents) {
    if (inc.stats19CollisionIndex) {
      existingByCollisionIndex.set(inc.stats19CollisionIndex, inc);
    } else {
      nonStats19Incidents.push(inc);
    }
  }

  const incomingByCollisionIndex = new Map();
  for (const row of extractedJunctionRows) {
    const prev = incomingByCollisionIndex.get(row.stats19CollisionIndex);
    // Final status always wins over provisional for the same collision_index
    if (!prev || (prev.stats19Status === 'provisional' && row.stats19Status === 'final')) {
      incomingByCollisionIndex.set(row.stats19CollisionIndex, row);
    }
  }

  const mergedStats19 = [];
  const handledCollisionIndices = new Set();

  for (const [collisionIndex, incoming] of incomingByCollisionIndex.entries()) {
    handledCollisionIndices.add(collisionIndex);
    const existing = existingByCollisionIndex.get(collisionIndex);
    if (!existing) {
      mergedStats19.push(incoming);
      continue;
    }
    // Preserve manually attached non-STATS19 evidence entries
    const manualEvidence = (existing.evidence ?? []).filter((ev) => ev.type !== 'stats19');
    const mergedEvidence = [incoming.evidence[0], ...manualEvidence];
    mergedStats19.push({
      ...incoming,
      ...(existing.statusNote ? { statusNote: existing.statusNote } : {}),
      evidence: mergedEvidence,
    });
  }

  // Keep any previously synced STATS19 rows not present in a partial local CSV test run
  for (const [collisionIndex, existing] of existingByCollisionIndex.entries()) {
    if (!handledCollisionIndices.has(collisionIndex)) {
      mergedStats19.push(existing);
    }
  }

  const allIncidents = [...mergedStats19, ...nonStats19Incidents].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if ((a.time ?? '') !== (b.time ?? '')) return (a.time ?? '').localeCompare(b.time ?? '');
    return a.id.localeCompare(b.id);
  });

  // Merge nearbyApproachContext preserving existing manually curated records & evidence
  const existingApproach = Array.isArray(existingDataset?.nearbyApproachContext)
    ? existingDataset.nearbyApproachContext
    : [];
  const approachByCollisionIndex = new Map();
  const nonStats19Approach = [];
  for (const item of existingApproach) {
    if (item.stats19CollisionIndex) {
      approachByCollisionIndex.set(item.stats19CollisionIndex, item);
    } else {
      nonStats19Approach.push(item);
    }
  }

  for (const incoming of extractedApproachRows) {
    const existing = approachByCollisionIndex.get(incoming.stats19CollisionIndex);
    if (!existing) {
      approachByCollisionIndex.set(incoming.stats19CollisionIndex, incoming);
    } else {
      const manualEvidence = (existing.evidence ?? []).filter((ev) => ev.type !== 'stats19');
      approachByCollisionIndex.set(incoming.stats19CollisionIndex, {
        ...existing,
        evidence: [incoming.evidence[0], ...manualEvidence],
      });
    }
  }

  const allApproach = [...approachByCollisionIndex.values(), ...nonStats19Approach].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.id.localeCompare(b.id);
  });

  return {
    ...existingDataset,
    junctionCenter: { ...LIME_KILN_CENTER },
    radiusMetres: LIME_KILN_RADIUS_METRES,
    summary: computeLimeKilnSummary(allIncidents),
    incidents: allIncidents,
    nearbyApproachContext: allApproach,
  };
}

export function parseArgs(argv) {
  const csvPaths = [];
  let outPath = DEFAULT_DATASET_PATH;
  let dryRun = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--csv' && argv[i + 1]) {
      csvPaths.push(argv[++i]);
    } else if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(argv[++i]);
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      help = true;
    }
  }

  return { csvPaths, outPath, dryRun, help };
}

function createSkeletonDataset() {
  return {
    datasetVersion: '1.0.0',
    lastResearchedDate: '2026-12-31',
    junctionCenter: { ...LIME_KILN_CENTER },
    radiusMetres: LIME_KILN_RADIUS_METRES,
    countingDisclaimer:
      'Documented totals reflect only the official DfT STATS19 records (1979 to mid-2026 provisional) and corroborated press or research sources examined so far. Damage-only collisions, unreported near-misses, and pre-1979 individual crashes are largely absent from modern digital logs; the true lifetime number of accidents at Lime Kiln Junction is unknown.',
    summary: computeLimeKilnSummary([]),
    incidents: [],
    historicalSummaries: [],
    nearbyApproachContext: [],
    councilStudies: [],
    communityDiscussions: [],
  };
}

export async function runCli(argv = process.argv.slice(2)) {
  const { csvPaths, outPath, dryRun, help } = parseArgs(argv);
  if (help) {
    console.log(`Usage: node scripts/research/sync-lime-kiln-stats19.mjs [options]

Syncs DfT STATS19 collision records within 75m of Lime Kiln Junction (OSGB36 389624, 347375).

Options:
  --csv <path>   Read from local CSV file(s) instead of fetching live DfT URLs (repeatable)
  --out <path>   Target JSON dataset path (default: src/data/limeKilnIncidents.json)
  --dry-run      Print summary without writing file
  --help         Show this help message
`);
    return;
  }

  const existing = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
    : createSkeletonDataset();

  const allJunctionRows = [];
  const allApproachRows = [];

  if (csvPaths.length > 0) {
    for (const csvPath of csvPaths) {
      const resolved = path.resolve(csvPath);
      const isProvisional = /provisional|2026/i.test(path.basename(resolved));
      const meta = isProvisional ? DEFAULT_STATS19_URLS[1] : DEFAULT_STATS19_URLS[0];
      const stream = fs.createReadStream(resolved, { encoding: 'utf8' });
      const { junctionRows, approachRows } = await extractStats19FromStream(stream, meta);
      allJunctionRows.push(...junctionRows);
      allApproachRows.push(...approachRows);
    }
  } else {
    for (const src of DEFAULT_STATS19_URLS) {
      console.log(`Fetching ${src.url} ...`);
      const res = await fetch(src.url, {
        headers: { 'User-Agent': '962-leek-road-history-stats19-sync/1.0' },
      });
      if (!res.ok || !res.body) {
        throw new Error(`Failed to fetch ${src.url}: HTTP ${res.status}`);
      }
      const nodeStream = Readable.fromWeb(res.body);
      const { junctionRows, approachRows } = await extractStats19FromStream(nodeStream, src);
      console.log(
        `  -> extracted ${junctionRows.length} junction collisions (<=75m) and ${approachRows.length} approach collisions (75-100m)`
      );
      allJunctionRows.push(...junctionRows);
      allApproachRows.push(...approachRows);
    }
  }

  const merged = mergeStats19IntoDataset(existing, allJunctionRows, allApproachRows);
  console.log(
    `Merged summary: ${merged.summary.documentedIncidents} documented incidents (${merged.summary.stats19Incidents} STATS19: ${merged.summary.stats19Baseline.casualties} casualties, ${merged.summary.stats19Baseline.vehicles} vehicles, ${merged.summary.stats19Baseline.fatal} fatal, ${merged.summary.stats19Baseline.serious} serious, ${merged.summary.stats19Baseline.slight} slight, ${merged.summary.stats19Baseline.inDarkness} darkness, ${merged.summary.stats19Baseline.wetDampIcy} wet/damp/icy).`
  );

  if (!dryRun) {
    fs.writeFileSync(outPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
    console.log(`Wrote ${outPath}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
