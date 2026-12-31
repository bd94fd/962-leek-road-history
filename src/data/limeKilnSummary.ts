/**
 * Lightweight static summary metadata for the Lime Kiln Junction Road-Safety
 * Spotlight Card on the public Stories tab.
 *
 * Kept separate from `src/data/limeKilnIncidents.json` so the full 276-incident
 * register, Leaflet incident map, and SVG charts remain strictly inside the
 * lazy-loaded `LimeKilnSafetyDossier` chunk and initial JS gzip stays well
 * within `scripts/check-dist.mjs` budgets.
 *
 * Exact parity with `src/data/limeKilnIncidents.json` is enforced by
 * `src/components/LimeKilnSafetyDossier.test.tsx`.
 */
export const LIME_KILN_SUMMARY = {
  storyId: 'lime-kiln-junction-road-safety',
  landmarkId: 'a5009-a52-bucknall-junction',
  lastResearchedDate: '2026-12-31',
  lastResearchedLabel: '31 December 2026',
  radiusMetres: 75,
  documentedIncidents: 276,
  stats19Collisions: 268,
  stats19Casualties: 429,
  stats19Vehicles: 562,
  stats19Serious: 30,
  stats19Slight: 238,
  stats19Darkness: 99,
  stats19WetDampIcy: 116,
  corroboratedPressIncidents: 7,
  unverifiedLeads: 1,
  historicalSummariesCount: 3,
  nearbyApproachContextCount: 35,
} as const;
