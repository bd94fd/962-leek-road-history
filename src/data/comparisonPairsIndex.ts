/**
 * Lightweight eager index mapping Historic Map landmark IDs to their primary
 * Then & Now comparison pair ID.
 *
 * Intentionally avoids importing `src/data/comparisonPairs.ts` so the full
 * 31-site comparison dataset stays out of the eager landing-page bundle.
 * 1:1 parity (including first-match semantics for duplicate landmarkIds) is
 * enforced by `src/data/comparisonPairsIndex.test.ts`.
 */
export const COMPARISON_PAIR_ID_BY_LANDMARK: Readonly<Record<string, string>> = {
  '962-leek-road': 'trent-terrace-facade',
  'bucknall-northwood-station': 'bucknall-northwood-station',
  'finney-gardens': 'finney-gardens-corridor',
  'river-trent-bucknall-park': 'river-trent-bucknall-park',
  'goodwin-ivy-house-foundry': 'goodwin-ivy-house-foundry',
  'ivy-house-lift-bridge': 'ivy-house-lift-bridge',
  'hulton-abbey-scheduled-monument': 'hulton-abbey-ruins',
  'trent-valley-abbey-hulton-1964': 'trent-valley-overlook',
  'leek-road-a5009-abbey-hulton': 'abbey-lane-a5009',
  'milton-railway-station': 'milton-railway-station',
  'st-mary-the-virgin-church-bucknall': 'st-mary-church-bucknall',
  'bucknall-hospital': 'bucknall-hospital-eaves-lane',
  'bucknall-flint-mill': 'ruxley-road-bucknall',
  'bucknall-village-werrington-road-methodist': 'werrington-road-methodist-church',
  'newhouse-court-abbey-hulton': 'newhouse-court-abbey-hulton',
  'eaves-lane-greasley-road-abbey-hulton': 'greasley-road-eaves-lane',
  'eaton-park-mineral-railway-bridge': 'eaton-park-mineral-railway',
  'ivy-house-bridge-1979-bus': 'leek-road-a52-corridor',
  'milton-crossroads-caldon-canal': 'st-philip-st-james-milton',
  'disused-railway-trackbed-north': 'abbey-hulton-canal-rail-bridge',
  'northwood-park-hanley': 'northwood-park-terrace',
  'birches-head-st-matthew-corridor': 'birches-head-caldon-crossing',
  'cauldon-canal': 'hanley-park-caldon-canal',
  'the-foxley-milton': 'milton-bridge-no18-caldon-canal',
  'leek-road-corridor-south-2014': 'lichfield-street-joiners-square-canal',
  'limekiln-bank-1950s-aerial': 'bucknall-new-road-hanley',
};

/**
 * Multi-pair eager index mapping Historic Map landmark IDs to ALL matching
 * Then & Now comparison pair IDs in canonical `COMPARISON_PAIRS` order
 * (covering all 31 pairs).
 */
export const COMPARISON_PAIR_IDS_BY_LANDMARK: Readonly<Record<string, readonly string[]>> = {
  '962-leek-road': ['trent-terrace-facade', 'leek-road-cartography'],
  'bucknall-northwood-station': ['bucknall-northwood-station'],
  'finney-gardens': ['finney-gardens-corridor'],
  'river-trent-bucknall-park': ['river-trent-bucknall-park'],
  'goodwin-ivy-house-foundry': ['goodwin-ivy-house-foundry'],
  'ivy-house-lift-bridge': ['ivy-house-lift-bridge'],
  'hulton-abbey-scheduled-monument': ['hulton-abbey-ruins'],
  'trent-valley-abbey-hulton-1964': ['trent-valley-overlook', 'carmountside-caldon-canal'],
  'leek-road-a5009-abbey-hulton': ['abbey-lane-a5009'],
  'milton-railway-station': ['milton-railway-station'],
  'st-mary-the-virgin-church-bucknall': ['st-mary-church-bucknall'],
  'bucknall-hospital': ['bucknall-hospital-eaves-lane'],
  'bucknall-flint-mill': ['ruxley-road-bucknall'],
  'bucknall-village-werrington-road-methodist': ['werrington-road-methodist-church'],
  'newhouse-court-abbey-hulton': ['newhouse-court-abbey-hulton'],
  'eaves-lane-greasley-road-abbey-hulton': ['greasley-road-eaves-lane'],
  'eaton-park-mineral-railway-bridge': [
    'eaton-park-mineral-railway',
    'adderley-green-colliery-greenway',
  ],
  'ivy-house-bridge-1979-bus': ['leek-road-a52-corridor'],
  'milton-crossroads-caldon-canal': [
    'st-philip-st-james-milton',
    'caldon-canal-milton-narrowboats',
    'millrise-road-milton',
  ],
  'disused-railway-trackbed-north': ['abbey-hulton-canal-rail-bridge'],
  'northwood-park-hanley': ['northwood-park-terrace'],
  'birches-head-st-matthew-corridor': ['birches-head-caldon-crossing'],
  'cauldon-canal': ['hanley-park-caldon-canal'],
  'the-foxley-milton': ['milton-bridge-no18-caldon-canal'],
  'leek-road-corridor-south-2014': ['lichfield-street-joiners-square-canal'],
  'limekiln-bank-1950s-aerial': ['bucknall-new-road-hanley'],
};

/**
 * Compact display labels for each Then & Now comparison pair so multi-pair
 * landmarks render distinct, concise buttons without pulling
 * `src/data/comparisonPairs.ts` into eager chunks.
 */
export const COMPARISON_PAIR_SHORT_LABELS: Readonly<Record<string, string>> = {
  'trent-terrace-facade': 'Facade (1964 vs 2022–2023)',
  'leek-road-cartography': 'Cartography (1883 vs 2026)',
  'bucknall-northwood-station': 'Station & Trackbed',
  'finney-gardens-corridor': 'Finney Gardens (A52)',
  'river-trent-bucknall-park': 'Bucknall Park Valley',
  'goodwin-ivy-house-foundry': 'Goodwin’s Foundry',
  'ivy-house-lift-bridge': 'Ivy House Lift Bridge',
  'hulton-abbey-ruins': 'Hulton Abbey Ruins',
  'trent-valley-overlook': 'Trent Valley Overlook',
  'abbey-lane-a5009': 'Leek Rd (A5009)',
  'greasley-road-eaves-lane': 'Greasley Rd & Eaves Ln',
  'milton-railway-station': 'Milton Station',
  'st-mary-church-bucknall': 'St Mary’s Church',
  'bucknall-hospital-eaves-lane': 'Bucknall Hospital',
  'ruxley-road-bucknall': 'Ruxley Rd & Flint Mill',
  'werrington-road-methodist-church': 'Werrington Rd Church',
  'newhouse-court-abbey-hulton': 'Newhouse Court',
  'eaton-park-mineral-railway': 'Berry Hill Mineral Line',
  'leek-road-a52-corridor': 'Leek Rd (A52) Approach',
  'st-philip-st-james-milton': 'St Philip & St James',
  'abbey-hulton-canal-rail-bridge': 'Mill Farm Bridge 14A',
  'caldon-canal-milton-narrowboats': 'Milton Narrowboats',
  'adderley-green-colliery-greenway': 'Adderley Green Greenway',
  'northwood-park-terrace': 'Northwood Park Terrace',
  'birches-head-caldon-crossing': 'Birches Head Crossing',
  'carmountside-caldon-canal': 'Carmountside Canal',
  'hanley-park-caldon-canal': 'Hanley Park & Canal',
  'milton-bridge-no18-caldon-canal': 'Milton Bridge No. 18',
  'millrise-road-milton': 'Millrise Road, Milton',
  'lichfield-street-joiners-square-canal': 'Lichfield St & Kilns',
  'bucknall-new-road-hanley': 'Bucknall New Road',
};

/**
 * Returns a compact label for a comparison pair ID without importing `comparisonPairs.ts`.
 */
export function getComparisonPairLabel(pairId: string): string {
  return Object.hasOwn(COMPARISON_PAIR_SHORT_LABELS, pairId)
    ? COMPARISON_PAIR_SHORT_LABELS[pairId]
    : pairId;
}

/**
 * Returns the first matching comparison pair ID for a given Historic Map landmark ID.
 */
export function findComparisonIdForLandmark(landmarkId: string): string | undefined {
  return Object.hasOwn(COMPARISON_PAIR_ID_BY_LANDMARK, landmarkId)
    ? COMPARISON_PAIR_ID_BY_LANDMARK[landmarkId]
    : undefined;
}

/**
 * Returns all matching comparison pair IDs for a given Historic Map landmark ID.
 */
export function findComparisonIdsForLandmark(landmarkId: string): readonly string[] {
  return Object.hasOwn(COMPARISON_PAIR_IDS_BY_LANDMARK, landmarkId)
    ? COMPARISON_PAIR_IDS_BY_LANDMARK[landmarkId]
    : [];
}
