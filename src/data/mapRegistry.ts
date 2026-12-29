/**
 * Lightweight canonical registry of Historic Map layer IDs, BGS WMS IDs,
 * pin filter categories, walking adventure IDs, and core offline map plates.
 *
 * Intentionally has zero imports so eager entry chunks (`hashState.ts`,
 * `offlineTrails.ts`, `localStoriesIndex.ts`) can derive allowlists and types
 * without pulling heavy map/landmark/story datasets into the landing bundle.
 */

const BASE_LAYER_IDS = ['osm', 'esri-aerial'] as const;
export type BaseLayerId = (typeof BASE_LAYER_IDS)[number];

const HISTORIC_OVERLAY_IDS = [
  'bl-osd-346-stoke-1836',
  'ivy-house-bucknall-1848',
  'nls-6inch',
  'nls-6inch-1st',
  'nls-25inch',
  'nls-1inch',
  'nls-1inch-revised-colour',
  'nls-bartholomew-halfinch',
  'nls-popular-1919',
  'nls-land-use-1930s',
  'nls-25k',
  'nls-newpopular-1945',
  'nls-natgrid-10k',
  'nls-natgrid-1250',
  'nls-bgs-sheet123',
  'bgs-1906-sheet123-solid',
  'bgs-1924-sheet123-drift',
  'bgs-1961-sj84ne',
  'bgs-1975-sj84ne',
  'bgs-1979-sj94nw',
  'bgs-1991-sj84ne',
  'bucknall-hospital-1902',
  'crt-caldon-strip-1890',
  'crt-fowler-caldon-1932',
  'crt-cauldon-bridge-1900',
  'ash-hall-os-1899',
  'ash-hall-os-1937',
  'hanley-park-plans-1897',
  'bl-osd-347-cheadle-1837',
  'tithe-bucknall-bagnall-1845',
  'tithe-botteslow-1849',
  'os-milton-caldon-1890',
  'os-natgrid-abbey-hulton-1967',
  'os-1883-staffordshire-012sw',
  'northwood-park-1898',
  'potteries-loop-1902',
  'crt-caldon-subsidence-1941-1949',
] as const;
export type HistoricOverlayId = (typeof HISTORIC_OVERLAY_IDS)[number];

export const ALL_MAP_LAYER_IDS = [...HISTORIC_OVERLAY_IDS, ...BASE_LAYER_IDS] as const;

const GEOJSON_OVERLAY_IDS = [
  'coal-authority-dev-high-risk',
  'historic-england-nhle',
  'historic-england-conservation-areas',
  'historic-england-heritage-at-risk-2026',
] as const;
export type CanonicalGeoJsonOverlayId = (typeof GEOJSON_OVERLAY_IDS)[number];

export const WMS_LAYER_IDS = [
  'bgs-bedrock',
  'bgs-superficial',
  'bgs-linear',
  'bgs-artificial',
  'ea-lidar-dtm-1m-hillshade',
  'ea-lidar-dsm-1m-hillshade',
  'ea-flood-zones-2-3',
  'ea-surface-water-1in100',
  'bgs-borehole-records',
  'ea-historic-landfill',
  'ea-statutory-main-river',
  'ea-spatial-flood-defences',
  ...GEOJSON_OVERLAY_IDS,
] as const;

export const COMPOSITE_MAP_PIN_FILTERS = {
  '962 & Terrace': ['Core Landmark', 'Terrace & Architecture'],
} as const;

export const MAP_PIN_FILTER_IDS = [
  'All',
  '962 & Terrace',
  'Core Landmark',
  'Terrace & Architecture',
  'Waterway & Canal',
  'Railway & Transport',
  'Civic & Heritage',
  'Historic Photo',
  'Geology & Mining',
] as const;

export const WALKING_ADVENTURE_IDS = [
  'trains-canal',
  'coal-mills-secrets',
  'abbey-village',
] as const;

export const GUIDED_TOUR_IDS = ['chronological-era', 'industrial-mining-railway'] as const;

export type CanonicalMapLayerId = (typeof ALL_MAP_LAYER_IDS)[number];
export type CanonicalWmsId = (typeof WMS_LAYER_IDS)[number];
export type CanonicalPinFilterId = (typeof MAP_PIN_FILTER_IDS)[number];
export type CanonicalWalkingAdventureId = (typeof WALKING_ADVENTURE_IDS)[number];
export type CanonicalGuidedTourId = (typeof GUIDED_TOUR_IDS)[number];
