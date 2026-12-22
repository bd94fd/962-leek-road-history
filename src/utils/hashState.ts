import { CORRIDOR_CENTER } from '../data/corridorCenter';
import {
  ALL_MAP_LAYER_IDS,
  type CanonicalGuidedTourId,
  type CanonicalMapLayerId,
  type CanonicalPinFilterId,
  type CanonicalWalkingAdventureId,
  type CanonicalWmsId,
  GUIDED_TOUR_IDS,
  MAP_PIN_FILTER_IDS,
  WALKING_ADVENTURE_IDS,
  WMS_LAYER_IDS,
} from '../data/mapRegistry';
import type { CorridorLocality, SecondarySourceCategory } from '../data/secondaryLeadsData';
import { type StoryThemeFilterId, VALID_STORY_THEME_IDS } from '../data/storyThemes';
import { type GalleryCategory, TIMELINE_ERAS, type TimelineEvent } from '../data/types';

export const DEFAULT_CUSTOM_BEFORE_FILE = 'epc_962_leek_road.png';
export const DEFAULT_CUSTOM_AFTER_FILE = 'pasttrack_1964_trent_terrace_front.png';

export const DEFAULT_GALLERY_FILTER_RESET = {
  gview: 'grid' as const,
  cat: 'All' as const,
  era: 'All' as const,
  lic: 'All' as const,
  geo: false,
  decade: null,
  source: null,
  gallerySaved: false,
  sort: 'archive' as const,
};

export const DEFAULT_TAB_FILTER_RESET = {
  ...DEFAULT_GALLERY_FILTER_RESET,
  compare: null,
  cmode: 'wipe' as const,
  cb: 0,
  ca: 0,
  cpos: undefined,
  sourceTier: 'all' as const,
  sourceRepo: null,
  sourceSaved: false,
  sourcePage: 1,
  checklistStatus: 'all' as const,
  checklistQueue: 'all' as const,
  checklistParish: null,
  checklistRepo: null,
  checklistLocality: null,
  checklistCategory: null,
  residentEra: 'all' as const,
  priceSort: 'house' as const,
  priceDir: 'asc' as const,
  trail: null,
  walk: 'all' as const,
  theme: 'all' as const,
};

export function resolveDistinctCustomFallback(
  otherFile: string,
  preferred: string,
  alternate: string
): string {
  return otherFile === preferred ? alternate : preferred;
}

export type PrimaryNavId = 'explore' | 'map' | 'house';

export type HouseSubTabId =
  | 'overview'
  | 'terrace'
  | 'residents'
  | 'gallery'
  | 'timeline'
  | 'prices'
  | 'checklist'
  | 'sources';

export type TabId =
  | 'explore'
  | 'overview'
  | 'timeline'
  | 'terrace'
  | 'residents'
  | 'prices'
  | 'gallery'
  | 'map'
  | 'checklist'
  | 'sources'
  | 'house';

export type HashMapLayerId = CanonicalMapLayerId;
type HashBaseLayerId = HashMapLayerId;
export type HashHistoricLayerId = HashMapLayerId;
type HashComparisonMode = 'fade' | 'split' | 'spyglass' | 'side-by-side';
type HashTileMode = 'live' | 'local';
export type HashWmsId = CanonicalWmsId;
type HashPinFilter = CanonicalPinFilterId;
type HashWalkingTrailId = CanonicalWalkingAdventureId;
export type HashStoryTheme = StoryThemeFilterId;
export type HashWalkProximity = 'all' | 'doorstep' | 'short' | 'adventure';
export type HashGallerySort = 'archive' | 'date-asc' | 'date-desc' | 'caption-asc';
export type HashGalleryViewMode = 'grid' | 'map';
export type HashImageCompareMode = 'wipe' | 'fade' | 'side-by-side' | 'toggle';
export type HashLicenceTier = 'All' | 'open' | 'public-domain' | 'private';
export type HashTimelineEra = 'All' | TimelineEvent['era'];
export type HashGalleryEra =
  'All' | 'pre-1900' | '1900-1949' | '1950s-1960s' | '1970s-1990s' | '2000s-2020s';
export type HashEra = HashTimelineEra | HashGalleryEra;
export type HashSourceTier = 'all' | 'primary' | 'official' | 'secondary';
export type HashChecklistStatus = 'all' | 'remaining' | 'completed';
export type HashChecklistQueue =
  'all' | 'leads' | 'leads-and-followups' | 'followups' | 'homonyms' | 'secondary';
export type HashChecklistLocality = CorridorLocality;
export type HashChecklistCategory = SecondarySourceCategory;
export type HashResidentEra = 'all' | 'pre-1950s' | 'post-1950s';
export type HashPriceSort = 'house' | 'area' | 'earliest' | 'latest' | 'latestDate' | 'pricePerSqm';
export type HashSortDir = 'asc' | 'desc';

/**
 * Checks whether a specific decade (e.g. '1960s') falls within a coarse era facet.
 */
export function isDecadeCompatibleWithEra(decade: string, era: HashGalleryEra): boolean {
  if (era === 'All') return true;
  const match = decade.match(/^(\d{4})s$/);
  if (!match) return false;
  const startYear = Number(match[1]);
  switch (era) {
    case 'pre-1900':
      return startYear < 1900;
    case '1900-1949':
      return startYear >= 1900 && startYear <= 1940;
    case '1950s-1960s':
      return startYear >= 1950 && startYear <= 1960;
    case '1970s-1990s':
      return startYear >= 1970 && startYear <= 1990;
    case '2000s-2020s':
      return startYear >= 2000;
  }
}

const VALID_TABS: readonly TabId[] = [
  'explore',
  'overview',
  'timeline',
  'terrace',
  'residents',
  'prices',
  'gallery',
  'map',
  'checklist',
  'sources',
  'house',
];

const VALID_MAP_LAYERS: readonly HashMapLayerId[] = ALL_MAP_LAYER_IDS;
const VALID_BASE_LAYERS: readonly HashBaseLayerId[] = VALID_MAP_LAYERS;
const VALID_HISTORIC_LAYERS: readonly HashHistoricLayerId[] = VALID_MAP_LAYERS;
export const DEFAULT_SPLIT_PERCENT = 50;
const VALID_WMS_IDS: readonly HashWmsId[] = WMS_LAYER_IDS;
const VALID_PIN_FILTERS: readonly HashPinFilter[] = MAP_PIN_FILTER_IDS;
const VALID_WALKING_TRAIL_IDS: readonly HashWalkingTrailId[] = WALKING_ADVENTURE_IDS;
const VALID_WALK_PROXIMITIES: readonly HashWalkProximity[] = [
  'all',
  'doorstep',
  'short',
  'adventure',
];
const MIN_MAP_ZOOM = 13;
const MAX_MAP_ZOOM = 20;
const DECADE_PATTERN = /^\d{4}s$/;
const VALID_GALLERY_SORTS: readonly HashGallerySort[] = [
  'archive',
  'date-asc',
  'date-desc',
  'caption-asc',
];
const VALID_GALLERY_VIEW_MODES: readonly HashGalleryViewMode[] = ['grid', 'map'];
const VALID_IMAGE_COMPARE_MODES: readonly HashImageCompareMode[] = [
  'wipe',
  'fade',
  'side-by-side',
  'toggle',
];
const VALID_LICENCE_TIERS: readonly HashLicenceTier[] = ['All', 'open', 'public-domain', 'private'];
const VALID_SOURCE_TIERS: readonly HashSourceTier[] = ['all', 'primary', 'official', 'secondary'];
const VALID_CHECKLIST_STATUSES: readonly HashChecklistStatus[] = ['all', 'remaining', 'completed'];
const VALID_CHECKLIST_QUEUES: readonly HashChecklistQueue[] = [
  'all',
  'leads',
  'leads-and-followups',
  'followups',
  'homonyms',
  'secondary',
];
const VALID_CHECKLIST_LOCALITIES: readonly HashChecklistLocality[] = [
  '962 Leek Road',
  'Trent Terrace',
  'Milton',
  'Abbey Hulton',
  'Bucknall',
  'Birches Head',
  'Carmountside',
  'Foxley',
  'Caldon Canal',
];
const VALID_CHECKLIST_CATEGORIES: readonly HashChecklistCategory[] = [
  'local_blog',
  'heritage_site',
  'parish_page',
  'society_page',
  'regional_article',
];
const VALID_RESIDENT_ERAS: readonly HashResidentEra[] = ['all', 'pre-1950s', 'post-1950s'];
const VALID_PRICE_SORTS: readonly HashPriceSort[] = [
  'house',
  'area',
  'earliest',
  'latest',
  'latestDate',
  'pricePerSqm',
];
const VALID_SORT_DIRS: readonly HashSortDir[] = ['asc', 'desc'];
export const DEFAULT_HISTORIC_OPACITY = 65;

const VALID_TIMELINE_ERAS: readonly HashTimelineEra[] = ['All', ...TIMELINE_ERAS];
const VALID_GALLERY_ERAS: readonly HashGalleryEra[] = [
  'All',
  'pre-1900',
  '1900-1949',
  '1950s-1960s',
  '1970s-1990s',
  '2000s-2020s',
];

export function isHashTimelineEra(value: string | null | undefined): value is HashTimelineEra {
  return Boolean(value && (VALID_TIMELINE_ERAS as readonly string[]).includes(value));
}

export function isHashGalleryEra(value: string | null | undefined): value is HashGalleryEra {
  return Boolean(value && (VALID_GALLERY_ERAS as readonly string[]).includes(value));
}

export function isHouseTab(tab: TabId): boolean {
  return (
    tab === 'house' ||
    tab === 'overview' ||
    tab === 'terrace' ||
    tab === 'residents' ||
    tab === 'gallery' ||
    tab === 'timeline' ||
    tab === 'prices' ||
    tab === 'checklist' ||
    tab === 'sources'
  );
}

export function getPrimaryNavId(tab: TabId): PrimaryNavId {
  if (tab === 'explore' || tab === 'map') {
    return tab;
  }
  return 'house';
}

export function getHouseSubTab(tab: TabId): HouseSubTabId {
  if (
    tab === 'terrace' ||
    tab === 'residents' ||
    tab === 'gallery' ||
    tab === 'timeline' ||
    tab === 'prices' ||
    tab === 'checklist' ||
    tab === 'sources'
  ) {
    return tab;
  }
  return 'overview';
}

const VALID_GALLERY_CATEGORIES: readonly ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

const LANDMARK_HASHES: ReadonlySet<string> = new Set(['main-content', 'top']);

/**
 * Returns true when a URL hash targets an in-page skip/landmark anchor
 * (such as `#main-content` or `#top`) rather than an archive route.
 */
export function isLandmarkHash(hash: string): boolean {
  const cleaned = hash.replace(/^#/, '').trim().toLowerCase();
  return LANDMARK_HASHES.has(cleaned);
}

/**
 * Normalizes a terrace bay hash parameter (`bay` / `house`) against the 41-bay
 * Trent Terrace ledger (`938/a`, `940`..`1018` in even steps) without hoisting
 * `archivalRecords.json` into the entry chunk.
 */
export function normalizeTerraceBayParam(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed === '938' || trimmed === '938a' || trimmed === '938/a' || trimmed === '938/938a') {
    return '938/a';
  }
  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    if (num >= 940 && num <= 1018 && num % 2 === 0) {
      return String(num);
    }
  }
  return null;
}

export interface MapUrlParams {
  base?: HashBaseLayerId;
  historic?: HashHistoricLayerId;
  opacity?: number;
  comparisonMode?: HashComparisonMode;
  splitPercent?: number;
  showAerialViews?: boolean;
  showBoreholes?: boolean;
  showStatutoryHeritage?: boolean;
  tileMode?: HashTileMode;
  wms?: HashWmsId[];
  outline?: boolean;
  pinFilter?: HashPinFilter;
  trail?: HashWalkingTrailId | null;
  tour?: string | null;
  tourStep?: number | null;
  lat?: number;
  lon?: number;
  zoom?: number;
  pin?: { lat: number; lon: number } | null;
  spyglass?: number;
  measure?: { mode: 'distance' | 'area'; points: [number, number][] } | null;
}

const MAX_HASH_MEASURE_POINTS = 24;

type HashDiagnosticKind =
  | 'invalid_tab'
  | 'invalid_era'
  | 'invalid_compare'
  | 'invalid_compare_param'
  | 'invalid_map_param'
  | 'invalid_explore_trail'
  | 'invalid_img'
  | 'invalid_item'
  | 'invalid_source'
  | 'invalid_filter_param'
  | 'invalid_page_param';

export interface HashDiagnostic {
  kind: HashDiagnosticKind;
  param: string;
  rawValue: string;
}

interface ParseHashOptions {
  validFiles?: ReadonlySet<string>;
  validCompareIds?: ReadonlySet<string>;
  validItemIds?: ReadonlySet<string>;
}

interface ParseHashStateResult {
  state: ArchiveUrlState;
  diagnostics: HashDiagnostic[];
  shouldRewrite: boolean;
}

export interface ArchiveUrlState {
  tab: TabId;
  cat: 'All' | GalleryCategory;
  img: string | null;
  story?: string | null;
  item?: string | null;
  q?: string | null;
  bay?: string | null;
  era?: HashEra;
  compare?: string | null;
  cmode?: HashImageCompareMode;
  cb?: number | string;
  ca?: number | string;
  cpos?: number;
  gview?: HashGalleryViewMode;
  col?: string | null;
  sort?: HashGallerySort;
  lic?: HashLicenceTier;
  geo?: boolean;
  decade?: string | null;
  source?: string | null;
  gallerySaved?: boolean;
  sourceTier?: HashSourceTier;
  sourceRepo?: string | null;
  sourceSaved?: boolean;
  sourcePage?: number;
  checklistStatus?: HashChecklistStatus;
  checklistQueue?: HashChecklistQueue;
  checklistParish?: string | null;
  checklistRepo?: string | null;
  checklistLocality?: HashChecklistLocality | null;
  checklistCategory?: HashChecklistCategory | null;
  residentEra?: HashResidentEra;
  priceSort?: HashPriceSort;
  priceDir?: HashSortDir;
  trail?: HashWalkingTrailId | null;
  theme?: HashStoryTheme;
  walk?: HashWalkProximity;
  map?: MapUrlParams;
}

function isValidTab(value: string | null): value is TabId {
  return value !== null && (VALID_TABS as readonly string[]).includes(value);
}

function isValidCategory(value: string | null): value is 'All' | GalleryCategory {
  return value !== null && (VALID_GALLERY_CATEGORIES as readonly string[]).includes(value);
}

function parseMapParamsWithDiagnostics(
  params: URLSearchParams,
  tab: TabId
): { mapParams: MapUrlParams | undefined; diagnostics: HashDiagnostic[] } {
  const result: MapUrlParams = {};
  const diagnostics: HashDiagnostic[] = [];
  let hasAny = false;

  const rawLayer = params.get('layer');
  if (rawLayer !== null) {
    diagnostics.push({ kind: 'invalid_map_param', param: 'layer', rawValue: rawLayer });
  }

  const rawBase = params.get('base');
  if (rawBase !== null) {
    if ((VALID_BASE_LAYERS as readonly string[]).includes(rawBase)) {
      result.base = rawBase as HashBaseLayerId;
      hasAny = true;
    } else if (rawBase.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'base', rawValue: rawBase });
    }
  }

  const rawHistoric = params.get('historic') ?? params.get('overlay');
  if (rawHistoric !== null) {
    if ((VALID_HISTORIC_LAYERS as readonly string[]).includes(rawHistoric)) {
      result.historic = rawHistoric as HashHistoricLayerId;
      hasAny = true;
    } else if (rawHistoric.trim() !== '') {
      diagnostics.push({
        kind: 'invalid_map_param',
        param: params.has('historic') ? 'historic' : 'overlay',
        rawValue: rawHistoric,
      });
    }
  }

  const rawOpacity = params.get('opacity');
  if (rawOpacity !== null) {
    if (/^\d{1,3}$/.test(rawOpacity)) {
      const parsed = Number(rawOpacity);
      if (parsed >= 0 && parsed <= 100) {
        result.opacity = parsed;
        hasAny = true;
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'opacity', rawValue: rawOpacity });
      }
    } else if (rawOpacity.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'opacity', rawValue: rawOpacity });
    }
  }

  const rawMode = params.get('mapMode') ?? params.get('mode');
  if (rawMode !== null) {
    if (rawMode === 'fade' || rawMode === 'spyglass') {
      result.comparisonMode = rawMode;
      hasAny = true;
    } else if (rawMode === 'split' || rawMode === 'side-by-side') {
      result.comparisonMode = 'fade';
      hasAny = true;
    } else if (rawMode.trim() !== '') {
      diagnostics.push({
        kind: 'invalid_map_param',
        param: params.has('mapMode') ? 'mapMode' : 'mode',
        rawValue: rawMode,
      });
    }
  }

  const rawSplit = params.get('split');
  if (rawSplit !== null) {
    if (/^\d{1,3}$/.test(rawSplit)) {
      const parsed = Number(rawSplit);
      if (parsed >= 0 && parsed <= 100) {
        result.splitPercent = parsed;
        hasAny = true;
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'split', rawValue: rawSplit });
      }
    } else if (rawSplit.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'split', rawValue: rawSplit });
    }
  }

  const rawAerial = params.get('aerial');
  if (rawAerial !== null) {
    if (rawAerial === '1' || rawAerial === 'true') {
      result.showAerialViews = true;
      hasAny = true;
    } else if (rawAerial === '0' || rawAerial === 'false') {
      result.showAerialViews = false;
      hasAny = true;
    } else if (rawAerial.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'aerial', rawValue: rawAerial });
    }
  }

  const rawBoreholes = params.get('boreholes');
  if (rawBoreholes !== null) {
    if (rawBoreholes === '1' || rawBoreholes === 'true') {
      result.showBoreholes = true;
      hasAny = true;
    } else if (rawBoreholes === '0' || rawBoreholes === 'false') {
      result.showBoreholes = false;
      hasAny = true;
    } else if (rawBoreholes.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'boreholes', rawValue: rawBoreholes });
    }
  }

  const rawHeritage = params.get('heritage');
  if (rawHeritage !== null) {
    if (rawHeritage === '1' || rawHeritage === 'true') {
      result.showStatutoryHeritage = true;
      hasAny = true;
    } else if (rawHeritage === '0' || rawHeritage === 'false') {
      result.showStatutoryHeritage = false;
      hasAny = true;
    } else if (rawHeritage.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'heritage', rawValue: rawHeritage });
    }
  }

  const rawTiles = params.get('tiles');
  if (rawTiles !== null) {
    if (rawTiles === 'local' || rawTiles === 'live') {
      result.tileMode = rawTiles;
      hasAny = true;
    } else if (rawTiles.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'tiles', rawValue: rawTiles });
    }
  }

  const rawWms = params.get('wms');
  if (rawWms !== null && rawWms.trim() !== '') {
    const tokens = rawWms
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const wmsList = tokens.filter((s): s is HashWmsId =>
      (VALID_WMS_IDS as readonly string[]).includes(s)
    );
    if (wmsList.length > 0) {
      result.wms = Array.from(new Set(wmsList));
      hasAny = true;
    }
    if (wmsList.length !== tokens.length) {
      diagnostics.push({ kind: 'invalid_map_param', param: 'wms', rawValue: rawWms });
    }
  }

  const rawOutline = params.get('outline');
  if (rawOutline !== null) {
    if (rawOutline === '0' || rawOutline === 'false') {
      result.outline = false;
      hasAny = true;
    } else if (rawOutline === '1' || rawOutline === 'true') {
      result.outline = true;
      hasAny = true;
    } else if (rawOutline.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'outline', rawValue: rawOutline });
    }
  }

  const rawPinFilter = params.get('pinFilter');
  if (rawPinFilter !== null) {
    if ((VALID_PIN_FILTERS as readonly string[]).includes(rawPinFilter)) {
      result.pinFilter = rawPinFilter as HashPinFilter;
      hasAny = true;
    } else if (rawPinFilter.trim() !== '') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'pinFilter', rawValue: rawPinFilter });
    }
  }

  const rawTrail = params.get('trail')?.trim() ?? null;
  if (rawTrail !== null && rawTrail !== '') {
    if ((VALID_WALKING_TRAIL_IDS as readonly string[]).includes(rawTrail)) {
      result.trail = rawTrail as HashWalkingTrailId;
      hasAny = true;
    } else if (tab === 'map') {
      diagnostics.push({ kind: 'invalid_map_param', param: 'trail', rawValue: rawTrail });
    }
  }

  const rawTour = params.get('tour')?.trim() ?? null;
  if (rawTour !== null && rawTour !== '') {
    if ((GUIDED_TOUR_IDS as readonly string[]).includes(rawTour)) {
      result.tour = rawTour as CanonicalGuidedTourId;
      hasAny = true;
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'tour', rawValue: rawTour });
    }
  }

  const rawTourStep = params.get('tourStep');
  if (rawTourStep !== null && rawTourStep.trim() !== '') {
    if (/^\d+$/.test(rawTourStep)) {
      const step = Number(rawTourStep);
      if (step >= 1 && step <= 20) {
        result.tourStep = step;
        hasAny = true;
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'tourStep', rawValue: rawTourStep });
      }
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'tourStep', rawValue: rawTourStep });
    }
  }

  const rawLat = params.get('lat');
  const rawLon = params.get('lon');
  const rawLng = params.get('lng');
  if (rawLng !== null) {
    diagnostics.push({ kind: 'invalid_map_param', param: 'lng', rawValue: rawLng });
  }
  if (rawLat !== null || rawLon !== null) {
    if (rawLat !== null && rawLon !== null && rawLat.trim() !== '' && rawLon.trim() !== '') {
      const lat = Number(rawLat);
      const lon = Number(rawLon);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        lat >= -90 &&
        lat <= 90 &&
        lon >= -180 &&
        lon <= 180
      ) {
        result.lat = Number(lat.toFixed(5));
        result.lon = Number(lon.toFixed(5));
        hasAny = true;
      } else {
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
          diagnostics.push({ kind: 'invalid_map_param', param: 'lat', rawValue: rawLat });
        }
        if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
          diagnostics.push({ kind: 'invalid_map_param', param: 'lon', rawValue: rawLon });
        }
      }
    } else {
      if (rawLat !== null) {
        diagnostics.push({ kind: 'invalid_map_param', param: 'lat', rawValue: rawLat });
      }
      if (rawLon !== null) {
        diagnostics.push({ kind: 'invalid_map_param', param: 'lon', rawValue: rawLon });
      }
    }
  }

  const rawZoom = params.get('zoom');
  if (rawZoom !== null && rawZoom.trim() !== '') {
    if (/^\d{1,2}$/.test(rawZoom.trim())) {
      const zoom = Number(rawZoom.trim());
      if (zoom >= MIN_MAP_ZOOM && zoom <= MAX_MAP_ZOOM) {
        result.zoom = zoom;
        hasAny = true;
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'zoom', rawValue: rawZoom });
      }
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'zoom', rawValue: rawZoom });
    }
  }

  const rawPin = params.get('pin');
  if (rawPin !== null && rawPin.trim() !== '') {
    const parts = rawPin.trim().split(',');
    if (parts.length === 2 && parts[0].trim() !== '' && parts[1].trim() !== '') {
      const pinLat = Number(parts[0].trim());
      const pinLon = Number(parts[1].trim());
      if (
        Number.isFinite(pinLat) &&
        Number.isFinite(pinLon) &&
        pinLat >= -90 &&
        pinLat <= 90 &&
        pinLon >= -180 &&
        pinLon <= 180
      ) {
        result.pin = {
          lat: Number(pinLat.toFixed(5)),
          lon: Number(pinLon.toFixed(5)),
        };
        hasAny = true;
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'pin', rawValue: rawPin });
      }
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'pin', rawValue: rawPin });
    }
  }

  const rawMeasure = params.get('measure');
  if (rawMeasure !== null && rawMeasure.trim() !== '') {
    const trimmedMeasure = rawMeasure.trim();
    const prefix = trimmedMeasure.slice(0, 2);
    const body = trimmedMeasure.slice(2);
    if ((prefix === 'd:' || prefix === 'a:') && body.length > 0) {
      const mode: 'distance' | 'area' = prefix === 'a:' ? 'area' : 'distance';
      const rawPairs = body.split(';');
      if (rawPairs.length >= 1 && rawPairs.length <= MAX_HASH_MEASURE_POINTS) {
        const parsedPoints: [number, number][] = [];
        let valid = true;
        for (const pair of rawPairs) {
          const coords = pair.split(',');
          if (coords.length !== 2 || coords[0].trim() === '' || coords[1].trim() === '') {
            valid = false;
            break;
          }
          const mLat = Number(coords[0].trim());
          const mLon = Number(coords[1].trim());
          if (
            !Number.isFinite(mLat) ||
            !Number.isFinite(mLon) ||
            mLat < -90 ||
            mLat > 90 ||
            mLon < -180 ||
            mLon > 180
          ) {
            valid = false;
            break;
          }
          parsedPoints.push([Number(mLat.toFixed(5)), Number(mLon.toFixed(5))]);
        }
        if (valid && parsedPoints.length > 0) {
          result.measure = { mode, points: parsedPoints };
          hasAny = true;
        } else {
          diagnostics.push({ kind: 'invalid_map_param', param: 'measure', rawValue: rawMeasure });
        }
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'measure', rawValue: rawMeasure });
      }
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'measure', rawValue: rawMeasure });
    }
  }

  const rawSpyglass = params.get('spyglass');
  if (rawSpyglass !== null && rawSpyglass.trim() !== '') {
    if (/^\d{1,4}$/.test(rawSpyglass.trim())) {
      const parsedRadius = Number(rawSpyglass.trim());
      if (Number.isFinite(parsedRadius) && parsedRadius > 0) {
        const clamped = Math.max(60, Math.min(280, Math.round(parsedRadius)));
        if (clamped !== 120) {
          result.spyglass = clamped;
          hasAny = true;
        }
      } else {
        diagnostics.push({ kind: 'invalid_map_param', param: 'spyglass', rawValue: rawSpyglass });
      }
    } else {
      diagnostics.push({ kind: 'invalid_map_param', param: 'spyglass', rawValue: rawSpyglass });
    }
  }

  return { mapParams: hasAny ? result : undefined, diagnostics };
}

/**
 * Parses URL hash parameters into validated archive state along with structured
 * diagnostics for any invalid or dropped parameters. Valid legacy hash aliases
 * (such as `#house`, `#residents`, and `#/gallery?category=...`) produce zero diagnostics.
 */
export function parseHashStateWithDiagnostics(
  hash: string,
  options?: ParseHashOptions
): ParseHashStateResult {
  const validFiles = options?.validFiles;
  const validCompareIds = options?.validCompareIds;
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned) {
    return {
      state: { tab: 'explore', cat: 'All', img: null, story: null, item: null, q: null, bay: null },
      diagnostics: [],
      shouldRewrite: false,
    };
  }

  const diagnostics: HashDiagnostic[] = [];
  let rawTab: string | null = null;
  let params = new URLSearchParams();

  if (cleaned.includes('=') && !cleaned.startsWith('/') && !cleaned.includes('?')) {
    params = new URLSearchParams(cleaned);
    rawTab = params.get('tab');
  } else {
    const [pathPart, queryPart] = cleaned.split('?');
    const normalizedPath = pathPart.replace(/^\/+/, '').toLowerCase();
    if (normalizedPath === 'private/962' || normalizedPath.startsWith('private/962/')) {
      const subSegment = normalizedPath.slice('private/962'.length).replace(/^\/+/, '');
      rawTab = subSegment || 'overview';
    } else {
      rawTab = normalizedPath || null;
    }
    if (queryPart) {
      params = new URLSearchParams(queryPart);
    }
  }

  const rawCat = params.get('cat') ?? params.get('category');
  const rawImg = params.get('img') ?? params.get('image') ?? params.get('file');
  const rawStory = params.get('story');
  const rawItem = params.get('item');
  const rawQuery = params.get('q');
  const rawBay = params.get('bay') ?? params.get('house');
  const rawEra = params.get('era');
  const rawCompare = params.get('compare');
  const rawCmode = params.get('cmode');
  const rawCb = params.get('cb');
  const rawCa = params.get('ca');
  const rawCpos = params.get('cpos');
  const rawGview = params.get('gview');
  const rawCol = params.get('col');
  const rawSort = params.get('sort');
  const rawLic = params.get('lic');
  const rawGeo = params.get('geo');
  const rawDecade = params.get('decade');
  const rawSource = params.get('source');
  const rawTrail = params.get('trail')?.trim() ?? null;
  const rawTheme = params.get('theme')?.trim() ?? null;
  const rawWalk = params.get('walk')?.trim() ?? null;
  const rawSaved = params.get('saved')?.trim() ?? null;
  const rawTier = params.get('tier')?.trim() ?? null;
  const rawRepo = params.get('repo')?.trim() ?? null;
  const rawPage = params.get('page')?.trim() ?? null;
  const rawStatus = params.get('status')?.trim() ?? null;
  const rawQueue = params.get('queue')?.trim() ?? null;
  const rawParish = params.get('parish')?.trim() ?? null;
  const rawLocality = params.get('locality')?.trim() ?? null;
  const rawLeadCat = params.get('leadCat')?.trim() ?? null;
  const rawDir = params.get('dir')?.trim() ?? null;

  const normalizedRawTab =
    rawTab === 'stories' ? 'explore' : rawTab === 'archive' ? 'overview' : rawTab;

  if (
    normalizedRawTab !== null &&
    normalizedRawTab.trim() !== '' &&
    !isValidTab(normalizedRawTab)
  ) {
    diagnostics.push({ kind: 'invalid_tab', param: 'tab', rawValue: rawTab ?? normalizedRawTab });
  }

  const bay = normalizeTerraceBayParam(rawBay);

  let normalizedTab: TabId;
  if (isValidTab(normalizedRawTab)) {
    normalizedTab = normalizedRawTab === 'house' ? 'overview' : normalizedRawTab;
  } else if (!rawTab || rawTab.trim() === '') {
    if (rawCompare && rawCompare.trim().length > 0) {
      normalizedTab = 'gallery';
    } else if (bay !== null) {
      normalizedTab = 'terrace';
    } else {
      normalizedTab = 'explore';
    }
  } else {
    normalizedTab = 'explore';
  }
  const tab: TabId = normalizedTab;
  let cat: 'All' | GalleryCategory = 'All';
  if (rawCat !== null && rawCat.trim() !== '') {
    if (isValidCategory(rawCat)) {
      cat = rawCat;
    } else {
      diagnostics.push({ kind: 'invalid_filter_param', param: 'cat', rawValue: rawCat });
    }
  }
  let img: string | null = null;
  if (rawImg && rawImg.trim().length > 0) {
    if (!validFiles || validFiles.has(rawImg)) {
      img = rawImg;
    } else {
      diagnostics.push({ kind: 'invalid_img', param: 'img', rawValue: rawImg });
    }
  }
  const story = rawStory && rawStory.trim().length > 0 ? rawStory.trim() : null;
  let item: string | null = null;
  if (rawItem && rawItem.trim().length > 0) {
    const trimmedItem = rawItem.trim();
    if (!options?.validItemIds || options.validItemIds.has(trimmedItem)) {
      item = trimmedItem;
    } else {
      diagnostics.push({ kind: 'invalid_item', param: 'item', rawValue: trimmedItem });
    }
  }
  const q = rawQuery && rawQuery.trim().length > 0 ? rawQuery.trim() : null;

  const state: ArchiveUrlState = { tab, cat, img, story, item, q, bay };

  if (rawEra && rawEra.trim().length > 0 && rawEra !== 'All' && rawEra !== 'all') {
    if (tab === 'gallery') {
      if (isHashGalleryEra(rawEra)) {
        state.era = rawEra;
      } else {
        diagnostics.push({ kind: 'invalid_era', param: 'era', rawValue: rawEra });
      }
    } else if (tab === 'residents') {
      if ((VALID_RESIDENT_ERAS as readonly string[]).includes(rawEra)) {
        state.residentEra = rawEra as HashResidentEra;
      } else {
        diagnostics.push({ kind: 'invalid_era', param: 'era', rawValue: rawEra });
      }
    } else if (isHashTimelineEra(rawEra)) {
      state.era = rawEra;
    } else {
      diagnostics.push({ kind: 'invalid_era', param: 'era', rawValue: rawEra });
    }
  }

  if (rawCompare && rawCompare.trim().length > 0) {
    const trimmedCompare = rawCompare.trim();
    if (trimmedCompare === 'custom' || !validCompareIds || validCompareIds.has(trimmedCompare)) {
      state.compare = trimmedCompare;
    } else {
      diagnostics.push({ kind: 'invalid_compare', param: 'compare', rawValue: trimmedCompare });
    }
  }

  if (rawCmode !== null && rawCmode.trim() !== '') {
    const trimmedCmode = rawCmode.trim();
    if ((VALID_IMAGE_COMPARE_MODES as readonly string[]).includes(trimmedCmode)) {
      if (state.compare && trimmedCmode !== 'wipe') {
        state.cmode = trimmedCmode as HashImageCompareMode;
      }
    } else {
      diagnostics.push({ kind: 'invalid_compare_param', param: 'cmode', rawValue: rawCmode });
    }
  }
  if (state.compare === 'custom') {
    if (rawCb !== null && rawCb.trim() !== '') {
      const trimmedCb = rawCb.trim();
      if (!validFiles || validFiles.has(trimmedCb)) {
        state.cb = trimmedCb;
      } else {
        diagnostics.push({ kind: 'invalid_compare_param', param: 'cb', rawValue: rawCb });
      }
    }
    if (rawCa !== null && rawCa.trim() !== '') {
      const trimmedCa = rawCa.trim();
      if (!validFiles || validFiles.has(trimmedCa)) {
        state.ca = trimmedCa;
      } else {
        diagnostics.push({ kind: 'invalid_compare_param', param: 'ca', rawValue: rawCa });
      }
    }
  } else {
    if (rawCb !== null && rawCb.trim() !== '') {
      const trimmedCb = rawCb.trim();
      if (/^\d+$/.test(trimmedCb)) {
        const parsedCb = Number(trimmedCb);
        if (Number.isSafeInteger(parsedCb)) {
          if (state.compare && parsedCb > 0) {
            state.cb = parsedCb;
          }
        } else {
          diagnostics.push({ kind: 'invalid_compare_param', param: 'cb', rawValue: rawCb });
        }
      } else {
        diagnostics.push({ kind: 'invalid_compare_param', param: 'cb', rawValue: rawCb });
      }
    }
    if (rawCa !== null && rawCa.trim() !== '') {
      const trimmedCa = rawCa.trim();
      if (/^\d+$/.test(trimmedCa)) {
        const parsedCa = Number(trimmedCa);
        if (Number.isSafeInteger(parsedCa)) {
          if (state.compare && parsedCa > 0) {
            state.ca = parsedCa;
          }
        } else {
          diagnostics.push({ kind: 'invalid_compare_param', param: 'ca', rawValue: rawCa });
        }
      } else {
        diagnostics.push({ kind: 'invalid_compare_param', param: 'ca', rawValue: rawCa });
      }
    }
  }
  if (rawCpos !== null && rawCpos.trim() !== '') {
    const trimmedCpos = rawCpos.trim();
    if (/^\d{1,3}$/.test(trimmedCpos)) {
      const parsedCpos = Number(trimmedCpos);
      if (parsedCpos >= 0 && parsedCpos <= 100) {
        if (state.compare && parsedCpos !== 50) {
          state.cpos = parsedCpos;
        }
      } else {
        diagnostics.push({ kind: 'invalid_compare_param', param: 'cpos', rawValue: rawCpos });
      }
    } else {
      diagnostics.push({ kind: 'invalid_compare_param', param: 'cpos', rawValue: rawCpos });
    }
  }
  if (rawGview !== null && rawGview.trim() !== '') {
    const trimmedGview = rawGview.trim();
    if ((VALID_GALLERY_VIEW_MODES as readonly string[]).includes(trimmedGview)) {
      if (trimmedGview !== 'grid') {
        state.gview = trimmedGview as HashGalleryViewMode;
      }
    } else {
      diagnostics.push({ kind: 'invalid_filter_param', param: 'gview', rawValue: rawGview });
    }
  }
  if (rawCol && rawCol.trim().length > 0) {
    state.col = rawCol.trim();
  }

  if (tab !== 'prices' && rawSort !== null && rawSort.trim() !== '') {
    if ((VALID_GALLERY_SORTS as readonly string[]).includes(rawSort)) {
      if (rawSort !== 'archive') {
        state.sort = rawSort as HashGallerySort;
      }
    } else {
      diagnostics.push({ kind: 'invalid_filter_param', param: 'sort', rawValue: rawSort });
    }
  }
  if (rawLic !== null && rawLic.trim() !== '') {
    if ((VALID_LICENCE_TIERS as readonly string[]).includes(rawLic)) {
      if (rawLic !== 'All') {
        state.lic = rawLic as HashLicenceTier;
      }
    } else {
      diagnostics.push({ kind: 'invalid_filter_param', param: 'lic', rawValue: rawLic });
    }
  }
  if (rawGeo === '1' || rawGeo === 'true') {
    state.geo = true;
  }
  if (rawDecade !== null && rawDecade.trim() !== '') {
    const trimmedDecade = rawDecade.trim();
    if (DECADE_PATTERN.test(trimmedDecade)) {
      state.decade = trimmedDecade;
    } else {
      diagnostics.push({ kind: 'invalid_filter_param', param: 'decade', rawValue: rawDecade });
    }
  }
  if (rawSource && rawSource.trim().length > 0) {
    const trimmedSource = rawSource.trim();
    if (tab === 'gallery') {
      state.source = trimmedSource;
    } else {
      diagnostics.push({
        kind: 'invalid_source',
        param: 'source',
        rawValue: trimmedSource,
      });
    }
  }
  if (tab === 'gallery' && (rawSaved === '1' || rawSaved === 'true')) {
    state.gallerySaved = true;
  }
  if (tab === 'sources') {
    if (rawTier !== null && rawTier.trim() !== '') {
      if ((VALID_SOURCE_TIERS as readonly string[]).includes(rawTier)) {
        if (rawTier !== 'all') {
          state.sourceTier = rawTier as HashSourceTier;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'tier', rawValue: rawTier });
      }
    }
    if (rawRepo && rawRepo !== 'all') {
      state.sourceRepo = rawRepo;
    }
    if (rawSaved === '1' || rawSaved === 'true') {
      state.sourceSaved = true;
    }
    if (rawPage !== null && rawPage.trim() !== '') {
      const trimmedPage = rawPage.trim();
      if (/^\d+$/.test(trimmedPage)) {
        const parsedPage = Number(trimmedPage);
        if (Number.isSafeInteger(parsedPage) && parsedPage >= 1) {
          if (parsedPage > 1) {
            state.sourcePage = parsedPage;
          }
        } else {
          diagnostics.push({ kind: 'invalid_page_param', param: 'page', rawValue: rawPage });
        }
      } else {
        diagnostics.push({ kind: 'invalid_page_param', param: 'page', rawValue: rawPage });
      }
    }
  }
  if (tab === 'checklist') {
    if (rawStatus !== null && rawStatus.trim() !== '') {
      if ((VALID_CHECKLIST_STATUSES as readonly string[]).includes(rawStatus)) {
        if (rawStatus !== 'all') {
          state.checklistStatus = rawStatus as HashChecklistStatus;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'status', rawValue: rawStatus });
      }
    }
    if (rawQueue !== null && rawQueue.trim() !== '') {
      if ((VALID_CHECKLIST_QUEUES as readonly string[]).includes(rawQueue)) {
        if (rawQueue !== 'all') {
          state.checklistQueue = rawQueue as HashChecklistQueue;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'queue', rawValue: rawQueue });
      }
    }
    if (rawParish && rawParish !== 'all') {
      state.checklistParish = rawParish;
    }
    if (rawRepo && rawRepo !== 'all') {
      state.checklistRepo = rawRepo;
    }
    if (rawLocality !== null && rawLocality.trim() !== '') {
      if ((VALID_CHECKLIST_LOCALITIES as readonly string[]).includes(rawLocality)) {
        state.checklistLocality = rawLocality as HashChecklistLocality;
      } else {
        diagnostics.push({
          kind: 'invalid_filter_param',
          param: 'locality',
          rawValue: rawLocality,
        });
      }
    }
    if (rawLeadCat !== null && rawLeadCat.trim() !== '') {
      if ((VALID_CHECKLIST_CATEGORIES as readonly string[]).includes(rawLeadCat)) {
        state.checklistCategory = rawLeadCat as HashChecklistCategory;
      } else {
        diagnostics.push({
          kind: 'invalid_filter_param',
          param: 'leadCat',
          rawValue: rawLeadCat,
        });
      }
    }
  }
  if (tab === 'prices') {
    if (rawSort !== null && rawSort.trim() !== '') {
      if ((VALID_PRICE_SORTS as readonly string[]).includes(rawSort)) {
        if (rawSort !== 'house') {
          state.priceSort = rawSort as HashPriceSort;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'sort', rawValue: rawSort });
      }
    }
    if (rawDir !== null && rawDir.trim() !== '') {
      if ((VALID_SORT_DIRS as readonly string[]).includes(rawDir)) {
        if (rawDir !== 'asc') {
          state.priceDir = rawDir as HashSortDir;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'dir', rawValue: rawDir });
      }
    }
  }
  if (tab === 'explore') {
    if (rawTrail) {
      if ((VALID_WALKING_TRAIL_IDS as readonly string[]).includes(rawTrail)) {
        state.trail = rawTrail as HashWalkingTrailId;
      } else {
        diagnostics.push({
          kind: 'invalid_explore_trail',
          param: 'trail',
          rawValue: rawTrail,
        });
      }
    }
    if (rawTheme !== null && rawTheme.trim() !== '') {
      if ((VALID_STORY_THEME_IDS as readonly string[]).includes(rawTheme)) {
        if (rawTheme !== 'all') {
          state.theme = rawTheme as HashStoryTheme;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'theme', rawValue: rawTheme });
      }
    }
    if (rawWalk !== null && rawWalk.trim() !== '') {
      if ((VALID_WALK_PROXIMITIES as readonly string[]).includes(rawWalk)) {
        if (rawWalk !== 'all') {
          state.walk = rawWalk as HashWalkProximity;
        }
      } else {
        diagnostics.push({ kind: 'invalid_filter_param', param: 'walk', rawValue: rawWalk });
      }
    }
  }

  const { mapParams, diagnostics: mapDiagnostics } = parseMapParamsWithDiagnostics(params, tab);
  if (mapDiagnostics.length > 0) {
    diagnostics.push(...mapDiagnostics);
  }
  if (mapParams && tab !== 'explore') {
    state.map = mapParams;
  } else if (mapParams && tab === 'explore') {
    const { trail: _exploreTrail, ...restMapParams } = mapParams;
    if (Object.keys(restMapParams).length > 0) {
      state.map = restMapParams;
    }
  }

  return {
    state,
    diagnostics,
    shouldRewrite: diagnostics.length > 0,
  };
}

/**
 * Parses URL hash parameters into validated archive state.
 * Supports canonical `#tab=gallery&cat=...&img=...&item=...&q=...&bay=...` as well as
 * `#/gallery?category=...&image=...`, shorthand `#residents`, and Wave 8 map/gallery/timeline deep links.
 */
export function parseHashState(hash: string, validFiles?: ReadonlySet<string>): ArchiveUrlState {
  return parseHashStateWithDiagnostics(hash, { validFiles }).state;
}

/**
 * Serializes archive state to a canonical URL hash string.
 * Omits default values so URLs stay short and human-readable.
 */
export function buildHashState(state: ArchiveUrlState): string {
  const params = new URLSearchParams();
  const story = state.story?.trim() || null;
  const item = state.item?.trim() || null;
  const q = state.q?.trim() || null;
  const normalizedBay = normalizeTerraceBayParam(state.bay ?? null);
  const bay =
    state.tab === 'terrace' && normalizedBay && normalizedBay !== '962' ? normalizedBay : null;
  const era =
    state.tab === 'timeline' && state.era && state.era !== 'All' && isHashTimelineEra(state.era)
      ? state.era
      : state.tab === 'gallery' && state.era && state.era !== 'All' && isHashGalleryEra(state.era)
        ? state.era
        : null;
  const exploreTrail =
    state.tab === 'explore' &&
    state.trail &&
    (VALID_WALKING_TRAIL_IDS as readonly string[]).includes(state.trail)
      ? state.trail
      : null;
  const exploreTheme =
    state.tab === 'explore' &&
    state.theme &&
    state.theme !== 'all' &&
    (VALID_STORY_THEME_IDS as readonly string[]).includes(state.theme)
      ? state.theme
      : null;
  const exploreWalk =
    state.tab === 'explore' &&
    state.walk &&
    state.walk !== 'all' &&
    (VALID_WALK_PROXIMITIES as readonly string[]).includes(state.walk)
      ? state.walk
      : null;
  const compare = state.tab === 'gallery' && state.compare?.trim() ? state.compare.trim() : null;
  const cmode =
    compare &&
    state.cmode &&
    state.cmode !== 'wipe' &&
    (VALID_IMAGE_COMPARE_MODES as readonly string[]).includes(state.cmode)
      ? state.cmode
      : null;
  const cb =
    compare === 'custom' && typeof state.cb === 'string' && state.cb.trim().length > 0
      ? state.cb.trim()
      : compare &&
          compare !== 'custom' &&
          typeof state.cb === 'number' &&
          Number.isInteger(state.cb) &&
          state.cb > 0
        ? String(state.cb)
        : null;
  const ca =
    compare === 'custom' && typeof state.ca === 'string' && state.ca.trim().length > 0
      ? state.ca.trim()
      : compare &&
          compare !== 'custom' &&
          typeof state.ca === 'number' &&
          Number.isInteger(state.ca) &&
          state.ca > 0
        ? String(state.ca)
        : null;
  const cpos =
    compare && typeof state.cpos === 'number' && Number.isFinite(state.cpos)
      ? (() => {
          const clamped = Math.max(0, Math.min(100, Math.round(state.cpos)));
          return clamped !== 50 ? String(clamped) : null;
        })()
      : null;
  const gview = state.tab === 'gallery' && !compare && state.gview === 'map' ? 'map' : null;
  const col = state.col?.trim() ? state.col.trim() : null;
  const sort =
    state.tab === 'gallery' && state.sort && state.sort !== 'archive' ? state.sort : null;
  const lic = state.tab === 'gallery' && state.lic && state.lic !== 'All' ? state.lic : null;
  const geo = state.tab === 'gallery' && state.geo ? '1' : null;
  const decade =
    state.tab === 'gallery' && state.decade && DECADE_PATTERN.test(state.decade.trim())
      ? state.decade.trim()
      : null;
  const source =
    state.tab === 'gallery' && state.source && state.source.trim().length > 0
      ? state.source.trim()
      : null;
  const gallerySaved = state.tab === 'gallery' && state.gallerySaved ? '1' : null;
  const sourceTier =
    state.tab === 'sources' &&
    state.sourceTier &&
    state.sourceTier !== 'all' &&
    (VALID_SOURCE_TIERS as readonly string[]).includes(state.sourceTier)
      ? state.sourceTier
      : null;
  const sourceRepo =
    state.tab === 'sources' &&
    state.sourceRepo &&
    state.sourceRepo.trim().length > 0 &&
    state.sourceRepo.trim() !== 'all'
      ? state.sourceRepo.trim()
      : null;
  const sourceSaved = state.tab === 'sources' && state.sourceSaved ? '1' : null;
  const sourcePage =
    state.tab === 'sources' &&
    typeof state.sourcePage === 'number' &&
    Number.isInteger(state.sourcePage) &&
    state.sourcePage > 1
      ? String(state.sourcePage)
      : null;
  const checklistStatus =
    state.tab === 'checklist' &&
    state.checklistStatus &&
    state.checklistStatus !== 'all' &&
    (VALID_CHECKLIST_STATUSES as readonly string[]).includes(state.checklistStatus)
      ? state.checklistStatus
      : null;
  const checklistQueue =
    state.tab === 'checklist' &&
    state.checklistQueue &&
    state.checklistQueue !== 'all' &&
    (VALID_CHECKLIST_QUEUES as readonly string[]).includes(state.checklistQueue)
      ? state.checklistQueue
      : null;
  const checklistParish =
    state.tab === 'checklist' &&
    state.checklistParish &&
    state.checklistParish.trim().length > 0 &&
    state.checklistParish.trim() !== 'all'
      ? state.checklistParish.trim()
      : null;
  const checklistRepo =
    state.tab === 'checklist' &&
    state.checklistRepo &&
    state.checklistRepo.trim().length > 0 &&
    state.checklistRepo.trim() !== 'all'
      ? state.checklistRepo.trim()
      : null;
  const checklistLocality =
    state.tab === 'checklist' &&
    state.checklistLocality &&
    (VALID_CHECKLIST_LOCALITIES as readonly string[]).includes(state.checklistLocality)
      ? state.checklistLocality
      : null;
  const checklistCategory =
    state.tab === 'checklist' &&
    state.checklistCategory &&
    (VALID_CHECKLIST_CATEGORIES as readonly string[]).includes(state.checklistCategory)
      ? state.checklistCategory
      : null;
  const residentEra =
    state.tab === 'residents' &&
    state.residentEra &&
    state.residentEra !== 'all' &&
    (VALID_RESIDENT_ERAS as readonly string[]).includes(state.residentEra)
      ? state.residentEra
      : null;
  const priceSort =
    state.tab === 'prices' &&
    state.priceSort &&
    state.priceSort !== 'house' &&
    (VALID_PRICE_SORTS as readonly string[]).includes(state.priceSort)
      ? state.priceSort
      : null;
  const priceDir =
    state.tab === 'prices' &&
    state.priceDir &&
    state.priceDir !== 'asc' &&
    (VALID_SORT_DIRS as readonly string[]).includes(state.priceDir)
      ? state.priceDir
      : null;

  const mapParams = state.tab === 'map' ? state.map : undefined;
  const hasCustomCoords = Boolean(
    mapParams &&
      typeof mapParams.lat === 'number' &&
      typeof mapParams.lon === 'number' &&
      Number.isFinite(mapParams.lat) &&
      Number.isFinite(mapParams.lon) &&
      (Math.abs(mapParams.lat - CORRIDOR_CENTER.lat) > 0.00005 ||
        Math.abs(mapParams.lon - CORRIDOR_CENTER.lon) > 0.00005)
  );
  const hasCustomZoom = Boolean(
    mapParams &&
      typeof mapParams.zoom === 'number' &&
      Number.isFinite(mapParams.zoom) &&
      Math.round(mapParams.zoom) !== CORRIDOR_CENTER.zoom
  );
  const hasCustomPin = Boolean(
    mapParams?.pin &&
      Number.isFinite(mapParams.pin.lat) &&
      Number.isFinite(mapParams.pin.lon) &&
      mapParams.pin.lat >= -90 &&
      mapParams.pin.lat <= 90 &&
      mapParams.pin.lon >= -180 &&
      mapParams.pin.lon <= 180
  );
  const clampedSpyglass =
    mapParams?.spyglass !== undefined && Number.isFinite(mapParams.spyglass)
      ? Math.max(60, Math.min(280, Math.round(mapParams.spyglass)))
      : null;
  const hasCustomSpyglass = clampedSpyglass !== null && clampedSpyglass !== 120;
  const normalizedMeasurePoints =
    mapParams?.measure && mapParams.measure.points.length > 0
      ? mapParams.measure.points
          .slice(0, MAX_HASH_MEASURE_POINTS)
          .filter(
            ([lat, lon]) =>
              Number.isFinite(lat) &&
              Number.isFinite(lon) &&
              lat >= -90 &&
              lat <= 90 &&
              lon >= -180 &&
              lon <= 180
          )
      : [];
  const hasCustomMeasure = normalizedMeasurePoints.length > 0;
  const hasMapOverrides = Boolean(
    mapParams &&
      ((mapParams.base && mapParams.base !== 'osm') ||
        (mapParams.historic && mapParams.historic !== 'nls-6inch') ||
        (mapParams.opacity !== undefined && mapParams.opacity !== DEFAULT_HISTORIC_OPACITY) ||
        mapParams.comparisonMode === 'split' ||
        mapParams.comparisonMode === 'spyglass' ||
        mapParams.comparisonMode === 'side-by-side' ||
        (mapParams.splitPercent !== undefined &&
          mapParams.splitPercent !== DEFAULT_SPLIT_PERCENT) ||
        mapParams.showAerialViews === true ||
        mapParams.showBoreholes === true ||
        mapParams.showStatutoryHeritage === true ||
        mapParams.tileMode === 'local' ||
        (mapParams.wms && mapParams.wms.length > 0) ||
        mapParams.outline === false ||
        (mapParams.pinFilter && mapParams.pinFilter !== 'All') ||
        mapParams.trail ||
        mapParams.tour ||
        hasCustomCoords ||
        hasCustomZoom ||
        hasCustomPin ||
        hasCustomSpyglass ||
        hasCustomMeasure)
  );

  const effectiveTab: TabId = state.tab === 'house' ? 'overview' : state.tab;
  const isPrivateHouseTab = isHouseTab(effectiveTab);
  if (
    !isPrivateHouseTab &&
    (effectiveTab !== 'explore' ||
      state.img ||
      story ||
      item ||
      q ||
      bay ||
      era ||
      compare ||
      cmode ||
      cb ||
      ca ||
      cpos ||
      gview ||
      col ||
      sort ||
      lic ||
      geo ||
      decade ||
      source ||
      exploreTrail ||
      exploreTheme ||
      exploreWalk ||
      hasMapOverrides)
  ) {
    params.set('tab', effectiveTab);
  }
  if (exploreTrail) {
    params.set('trail', exploreTrail);
  }
  if (exploreTheme) {
    params.set('theme', exploreTheme);
  }
  if (exploreWalk) {
    params.set('walk', exploreWalk);
  }
  if (state.tab === 'gallery' && state.cat !== 'All') {
    params.set('cat', state.cat);
  }
  if (compare) {
    params.set('compare', compare);
  }
  if (cmode) {
    params.set('cmode', cmode);
  }
  if (cb) {
    params.set('cb', cb);
  }
  if (ca) {
    params.set('ca', ca);
  }
  if (cpos) {
    params.set('cpos', cpos);
  }
  if (gview) {
    params.set('gview', gview);
  }
  if (col) {
    params.set('col', col);
  }
  if (sort) {
    params.set('sort', sort);
  }
  if (lic) {
    params.set('lic', lic);
  }
  if (geo) {
    params.set('geo', geo);
  }
  if (decade) {
    params.set('decade', decade);
  }
  if (source) {
    params.set('source', source);
  }
  if (gallerySaved) {
    params.set('saved', gallerySaved);
  }
  if (era) {
    params.set('era', era);
  }
  if (residentEra) {
    params.set('era', residentEra);
  }
  if (sourceTier) {
    params.set('tier', sourceTier);
  }
  if (sourceRepo) {
    params.set('repo', sourceRepo);
  }
  if (sourceSaved) {
    params.set('saved', sourceSaved);
  }
  if (sourcePage) {
    params.set('page', sourcePage);
  }
  if (checklistStatus) {
    params.set('status', checklistStatus);
  }
  if (checklistQueue) {
    params.set('queue', checklistQueue);
  }
  if (checklistParish) {
    params.set('parish', checklistParish);
  }
  if (checklistRepo) {
    params.set('repo', checklistRepo);
  }
  if (checklistLocality) {
    params.set('locality', checklistLocality);
  }
  if (checklistCategory) {
    params.set('leadCat', checklistCategory);
  }
  if (priceSort) {
    params.set('sort', priceSort);
  }
  if (priceDir) {
    params.set('dir', priceDir);
  }
  if (mapParams) {
    if (mapParams.base && mapParams.base !== 'osm') {
      params.set('base', mapParams.base);
    }
    if (mapParams.historic && mapParams.historic !== 'nls-6inch') {
      params.set('historic', mapParams.historic);
    }
    if (mapParams.opacity !== undefined && mapParams.opacity !== DEFAULT_HISTORIC_OPACITY) {
      params.set('opacity', String(Math.round(mapParams.opacity)));
    }
    if (
      mapParams.comparisonMode === 'split' ||
      mapParams.comparisonMode === 'spyglass' ||
      mapParams.comparisonMode === 'side-by-side'
    ) {
      params.set('mode', mapParams.comparisonMode);
    }
    if (mapParams.splitPercent !== undefined && mapParams.splitPercent !== DEFAULT_SPLIT_PERCENT) {
      const clampedSplit = Math.max(0, Math.min(100, Math.round(mapParams.splitPercent)));
      if (clampedSplit !== DEFAULT_SPLIT_PERCENT) {
        params.set('split', String(clampedSplit));
      }
    }
    if (mapParams.showAerialViews === true) {
      params.set('aerial', '1');
    }
    if (mapParams.showBoreholes === true) {
      params.set('boreholes', '1');
    }
    if (mapParams.showStatutoryHeritage === true) {
      params.set('heritage', '1');
    }
    if (mapParams.tileMode === 'local') {
      params.set('tiles', 'local');
    }
    if (mapParams.wms && mapParams.wms.length > 0) {
      params.set('wms', mapParams.wms.join(','));
    }
    if (mapParams.outline === false) {
      params.set('outline', '0');
    }
    if (mapParams.pinFilter && mapParams.pinFilter !== 'All') {
      params.set('pinFilter', mapParams.pinFilter);
    }
    if (
      mapParams.trail &&
      (VALID_WALKING_TRAIL_IDS as readonly string[]).includes(mapParams.trail)
    ) {
      params.set('trail', mapParams.trail);
    }
    if (mapParams.tour) {
      params.set('tour', mapParams.tour);
      if (mapParams.tourStep && mapParams.tourStep >= 1) {
        params.set('tourStep', String(mapParams.tourStep));
      }
    }
    if (hasCustomCoords && mapParams.lat !== undefined && mapParams.lon !== undefined) {
      params.set('lat', mapParams.lat.toFixed(5));
      params.set('lon', mapParams.lon.toFixed(5));
    }
    if (hasCustomZoom && mapParams.zoom !== undefined) {
      const clampedZoom = Math.max(
        MIN_MAP_ZOOM,
        Math.min(MAX_MAP_ZOOM, Math.round(mapParams.zoom))
      );
      if (clampedZoom !== CORRIDOR_CENTER.zoom) {
        params.set('zoom', String(clampedZoom));
      }
    }
    if (hasCustomPin && mapParams.pin) {
      params.set('pin', `${mapParams.pin.lat.toFixed(5)},${mapParams.pin.lon.toFixed(5)}`);
    }
    if (hasCustomSpyglass && clampedSpyglass !== null) {
      params.set('spyglass', String(clampedSpyglass));
    }
    if (hasCustomMeasure && mapParams.measure) {
      const prefix = mapParams.measure.mode === 'area' ? 'a' : 'd';
      const serializedPts = normalizedMeasurePoints
        .map(([lat, lon]) => `${lat.toFixed(5)},${lon.toFixed(5)}`)
        .join(';');
      params.set('measure', `${prefix}:${serializedPts}`);
    }
  }
  if (state.img) {
    params.set('img', state.img);
  }
  if (story) {
    params.set('story', story);
  }
  if (item) {
    params.set('item', item);
  }
  if (q) {
    params.set('q', q);
  }
  if (bay) {
    params.set('bay', bay);
  }
  const serialized = params.toString();
  if (isPrivateHouseTab) {
    const privatePrefix =
      effectiveTab === 'overview' ? '#private/962' : `#private/962/${effectiveTab}`;
    return serialized ? `${privatePrefix}?${serialized}` : privatePrefix;
  }
  return serialized ? `#${serialized}` : '';
}
