/**
 * Precomputed OS National Grid literals for CORRIDOR_CENTER (53.02656, -2.15276)
 * so the entry chunk does not bundle src/utils/osGrid.ts. Verified against
 * wgs84ToOsGrid(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon) in governance tests.
 */
export const CORRIDOR_CENTER = {
  lat: 53.02656,
  lon: -2.15276,
  zoom: 16,
  gridRef: 'SJ 898 477',
  gridSquare: 'SJ8947',
  postcode: 'ST1 6AT',
} as const;
