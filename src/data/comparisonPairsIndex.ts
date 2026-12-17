/**
 * Lightweight eager index mapping Historic Map landmark IDs to their primary
 * Then & Now comparison pair ID.
 *
 * Intentionally avoids importing `src/data/comparisonPairs.ts` so the full
 * 20-site comparison dataset stays out of the eager landing-page bundle.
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
  'werrington-road-a52-finney': 'werrington-road-methodist-church',
  'abbey-lane-colliery-ground-1964': 'newhouse-court-abbey-hulton',
  'berry-hill-colliery': 'eaton-park-mineral-railway',
  'ivy-house-bridge-1979-bus': 'leek-road-a52-corridor',
  'milton-crossroads-caldon-canal': 'st-philip-st-james-milton',
};

/**
 * Multi-pair eager index mapping Historic Map landmark IDs to ALL matching
 * Then & Now comparison pair IDs in canonical `COMPARISON_PAIRS` order
 * (covering all 20 pairs including `leek-road-cartography` and `greasley-road-eaves-lane`).
 */
export const COMPARISON_PAIR_IDS_BY_LANDMARK: Readonly<Record<string, readonly string[]>> = {
  '962-leek-road': ['trent-terrace-facade', 'leek-road-cartography'],
  'bucknall-northwood-station': ['bucknall-northwood-station'],
  'finney-gardens': ['finney-gardens-corridor'],
  'river-trent-bucknall-park': ['river-trent-bucknall-park'],
  'goodwin-ivy-house-foundry': ['goodwin-ivy-house-foundry'],
  'ivy-house-lift-bridge': ['ivy-house-lift-bridge'],
  'hulton-abbey-scheduled-monument': ['hulton-abbey-ruins'],
  'trent-valley-abbey-hulton-1964': ['trent-valley-overlook'],
  'leek-road-a5009-abbey-hulton': ['abbey-lane-a5009', 'greasley-road-eaves-lane'],
  'milton-railway-station': ['milton-railway-station'],
  'st-mary-the-virgin-church-bucknall': ['st-mary-church-bucknall'],
  'bucknall-hospital': ['bucknall-hospital-eaves-lane'],
  'bucknall-flint-mill': ['ruxley-road-bucknall'],
  'werrington-road-a52-finney': ['werrington-road-methodist-church'],
  'abbey-lane-colliery-ground-1964': ['newhouse-court-abbey-hulton'],
  'berry-hill-colliery': ['eaton-park-mineral-railway'],
  'ivy-house-bridge-1979-bus': ['leek-road-a52-corridor'],
  'milton-crossroads-caldon-canal': ['st-philip-st-james-milton'],
};

/**
 * Compact display labels for each Then & Now comparison pair so multi-pair
 * landmarks (`962-leek-road`, `leek-road-a5009-abbey-hulton`) render distinct,
 * concise buttons without pulling `src/data/comparisonPairs.ts` into eager chunks.
 */
export const COMPARISON_PAIR_SHORT_LABELS: Readonly<Record<string, string>> = {
  'trent-terrace-facade': 'Facade (1964 vs 2026)',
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
