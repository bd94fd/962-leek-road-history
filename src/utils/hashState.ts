import { CORRIDOR_CENTER } from '../data/corridorCenter';
import { type GalleryCategory, TIMELINE_ERAS, type TimelineEvent } from '../data/types';

export type PrimaryNavId = 'explore' | 'map' | 'gallery' | 'timeline' | 'house';

export type HouseSubTabId =
  'overview' | 'terrace' | 'residents' | 'prices' | 'checklist' | 'sources';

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

export type HashMapLayerId =
  | 'osm'
  | 'esri-aerial'
  | 'nls-6inch'
  | 'nls-6inch-1st'
  | 'nls-25inch'
  | 'nls-1inch'
  | 'nls-25k'
  | 'nls-natgrid-10k'
  | 'bucknall-hospital-1902';
export type HashBaseLayerId = HashMapLayerId;
export type HashHistoricLayerId = HashMapLayerId;
export type HashComparisonMode = 'fade' | 'split';
export type HashTileMode = 'live' | 'local';
export type HashWmsId = 'bgs-bedrock' | 'bgs-superficial' | 'bgs-linear' | 'bgs-artificial';
export type HashPinFilter =
  | 'All'
  | 'Core Landmark'
  | 'Terrace & Architecture'
  | 'Historic Photo'
  | 'Geology & Mining'
  | 'Waterway & Canal'
  | 'Railway & Transport'
  | 'Civic & Heritage';
export type HashWalkingTrailId = 'trains-canal' | 'coal-mills-secrets' | 'abbey-village';
export type HashWalkProximity = 'all' | 'doorstep' | 'short' | 'adventure';
export type HashGallerySort = 'archive' | 'date-asc' | 'date-desc' | 'caption-asc';
export type HashLicenceTier = 'All' | 'open' | 'public-domain' | 'private';
export type HashTimelineEra = 'All' | TimelineEvent['era'];
export type HashGalleryEra =
  'All' | 'pre-1900' | '1900-1949' | '1950s-1960s' | '1970s-1990s' | '2000s-2020s';
export type HashEra = HashTimelineEra | HashGalleryEra;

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

export const VALID_TABS: readonly TabId[] = [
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

export const HOUSE_SUB_TABS: readonly HouseSubTabId[] = [
  'overview',
  'terrace',
  'residents',
  'prices',
  'checklist',
  'sources',
];

const VALID_MAP_LAYERS: readonly HashMapLayerId[] = [
  'osm',
  'esri-aerial',
  'nls-6inch',
  'nls-6inch-1st',
  'nls-25inch',
  'nls-1inch',
  'nls-25k',
  'nls-natgrid-10k',
  'bucknall-hospital-1902',
];
const VALID_BASE_LAYERS: readonly HashBaseLayerId[] = VALID_MAP_LAYERS;
const VALID_HISTORIC_LAYERS: readonly HashHistoricLayerId[] = VALID_MAP_LAYERS;
export const DEFAULT_SPLIT_PERCENT = 50;
const VALID_WMS_IDS: readonly HashWmsId[] = [
  'bgs-bedrock',
  'bgs-superficial',
  'bgs-linear',
  'bgs-artificial',
];
const VALID_PIN_FILTERS: readonly HashPinFilter[] = [
  'All',
  'Core Landmark',
  'Terrace & Architecture',
  'Historic Photo',
  'Geology & Mining',
  'Waterway & Canal',
  'Railway & Transport',
  'Civic & Heritage',
];
export const VALID_WALKING_TRAIL_IDS: readonly HashWalkingTrailId[] = [
  'trains-canal',
  'coal-mills-secrets',
  'abbey-village',
];
export const VALID_WALK_PROXIMITIES: readonly HashWalkProximity[] = [
  'all',
  'doorstep',
  'short',
  'adventure',
];
const MIN_MAP_ZOOM = 13;
const MAX_MAP_ZOOM = 19;
const DECADE_PATTERN = /^\d{4}s$/;
const VALID_GALLERY_SORTS: readonly HashGallerySort[] = [
  'archive',
  'date-asc',
  'date-desc',
  'caption-asc',
];
const VALID_LICENCE_TIERS: readonly HashLicenceTier[] = ['All', 'open', 'public-domain', 'private'];
export const DEFAULT_HISTORIC_OPACITY = 65;

export const VALID_TIMELINE_ERAS: readonly HashTimelineEra[] = ['All', ...TIMELINE_ERAS];
export const VALID_GALLERY_ERAS: readonly HashGalleryEra[] = [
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
    tab === 'prices' ||
    tab === 'checklist' ||
    tab === 'sources'
  );
}

export function getPrimaryNavId(tab: TabId): PrimaryNavId {
  if (tab === 'explore' || tab === 'map' || tab === 'gallery' || tab === 'timeline') {
    return tab;
  }
  return 'house';
}

export function getHouseSubTab(tab: TabId): HouseSubTabId {
  if (
    tab === 'terrace' ||
    tab === 'residents' ||
    tab === 'prices' ||
    tab === 'checklist' ||
    tab === 'sources'
  ) {
    return tab;
  }
  return 'overview';
}

export const VALID_GALLERY_CATEGORIES: readonly ('All' | GalleryCategory)[] = [
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
];

export const LANDMARK_HASHES: ReadonlySet<string> = new Set(['main-content', 'top']);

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
  sort?: HashGallerySort;
  lic?: HashLicenceTier;
  geo?: boolean;
  decade?: string | null;
  source?: string | null;
  trail?: HashWalkingTrailId | null;
  walk?: HashWalkProximity;
  map?: MapUrlParams;
}

function isValidTab(value: string | null): value is TabId {
  return value !== null && (VALID_TABS as readonly string[]).includes(value);
}

function isValidCategory(value: string | null): value is 'All' | GalleryCategory {
  return value !== null && (VALID_GALLERY_CATEGORIES as readonly string[]).includes(value);
}

function parseMapParams(params: URLSearchParams): MapUrlParams | undefined {
  const result: MapUrlParams = {};
  let hasAny = false;

  const rawBase = params.get('base');
  if (rawBase && (VALID_BASE_LAYERS as readonly string[]).includes(rawBase)) {
    result.base = rawBase as HashBaseLayerId;
    hasAny = true;
  }

  const rawHistoric = params.get('historic') ?? params.get('overlay');
  if (rawHistoric && (VALID_HISTORIC_LAYERS as readonly string[]).includes(rawHistoric)) {
    result.historic = rawHistoric as HashHistoricLayerId;
    hasAny = true;
  }

  const rawOpacity = params.get('opacity');
  if (rawOpacity !== null && /^\d{1,3}$/.test(rawOpacity)) {
    const parsed = Number(rawOpacity);
    if (parsed >= 0 && parsed <= 100) {
      result.opacity = parsed;
      hasAny = true;
    }
  }

  const rawMode = params.get('mapMode') ?? params.get('mode');
  if (rawMode === 'split' || rawMode === 'fade') {
    result.comparisonMode = rawMode;
    hasAny = true;
  }

  const rawSplit = params.get('split');
  if (rawSplit !== null && /^\d{1,3}$/.test(rawSplit)) {
    const parsed = Number(rawSplit);
    if (parsed >= 0 && parsed <= 100) {
      result.splitPercent = parsed;
      hasAny = true;
    }
  }

  const rawAerial = params.get('aerial');
  if (rawAerial === '1' || rawAerial === 'true') {
    result.showAerialViews = true;
    hasAny = true;
  } else if (rawAerial === '0' || rawAerial === 'false') {
    result.showAerialViews = false;
    hasAny = true;
  }

  const rawTiles = params.get('tiles');
  if (rawTiles === 'local' || rawTiles === 'live') {
    result.tileMode = rawTiles;
    hasAny = true;
  }

  const rawWms = params.get('wms');
  if (rawWms) {
    const wmsList = rawWms
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is HashWmsId => (VALID_WMS_IDS as readonly string[]).includes(s));
    if (wmsList.length > 0) {
      result.wms = Array.from(new Set(wmsList));
      hasAny = true;
    }
  }

  const rawOutline = params.get('outline');
  if (rawOutline === '0' || rawOutline === 'false') {
    result.outline = false;
    hasAny = true;
  } else if (rawOutline === '1' || rawOutline === 'true') {
    result.outline = true;
    hasAny = true;
  }

  const rawPinFilter = params.get('pinFilter');
  if (rawPinFilter && (VALID_PIN_FILTERS as readonly string[]).includes(rawPinFilter)) {
    result.pinFilter = rawPinFilter as HashPinFilter;
    hasAny = true;
  }

  const rawTrail = params.get('trail')?.trim();
  if (rawTrail && (VALID_WALKING_TRAIL_IDS as readonly string[]).includes(rawTrail)) {
    result.trail = rawTrail as HashWalkingTrailId;
    hasAny = true;
  }

  const rawTour = params.get('tour')?.trim();
  if (rawTour) {
    result.tour = rawTour;
    hasAny = true;
  }

  const rawTourStep = params.get('tourStep');
  if (rawTourStep && /^\d+$/.test(rawTourStep)) {
    const step = Number(rawTourStep);
    if (step >= 1 && step <= 20) {
      result.tourStep = step;
      hasAny = true;
    }
  }

  const rawLat = params.get('lat');
  const rawLon = params.get('lon');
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
    }
  }

  const rawZoom = params.get('zoom');
  if (rawZoom !== null && /^\d{1,2}$/.test(rawZoom.trim())) {
    const zoom = Number(rawZoom.trim());
    if (zoom >= MIN_MAP_ZOOM && zoom <= MAX_MAP_ZOOM) {
      result.zoom = zoom;
      hasAny = true;
    }
  }

  return hasAny ? result : undefined;
}

/**
 * Parses URL hash parameters into validated archive state.
 * Supports canonical `#tab=gallery&cat=...&img=...&item=...&q=...&bay=...` as well as
 * `#/gallery?category=...&image=...`, shorthand `#residents`, and Wave 8 map/gallery/timeline deep links.
 */
export function parseHashState(hash: string, validFiles?: ReadonlySet<string>): ArchiveUrlState {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned) {
    return { tab: 'explore', cat: 'All', img: null, story: null, item: null, q: null, bay: null };
  }

  let rawTab: string | null = null;
  let params = new URLSearchParams();

  if (cleaned.includes('=') && !cleaned.startsWith('/') && !cleaned.includes('?')) {
    params = new URLSearchParams(cleaned);
    rawTab = params.get('tab');
  } else {
    const [pathPart, queryPart] = cleaned.split('?');
    const normalizedPath = pathPart.replace(/^\/+/, '').toLowerCase();
    rawTab = normalizedPath || null;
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
  const rawSort = params.get('sort');
  const rawLic = params.get('lic');
  const rawGeo = params.get('geo');
  const rawDecade = params.get('decade');
  const rawSource = params.get('source');
  const rawTrail = params.get('trail')?.trim() ?? null;
  const rawWalk = params.get('walk')?.trim() ?? null;

  const normalizedTab: TabId = isValidTab(rawTab)
    ? rawTab === 'house'
      ? 'overview'
      : rawTab
    : 'explore';
  const tab: TabId = normalizedTab;
  const cat: 'All' | GalleryCategory = isValidCategory(rawCat) ? rawCat : 'All';
  const img = rawImg && (!validFiles || validFiles.has(rawImg)) ? rawImg : null;
  const story = rawStory && rawStory.trim().length > 0 ? rawStory.trim() : null;
  const item = rawItem && rawItem.trim().length > 0 ? rawItem.trim() : null;
  const q = rawQuery && rawQuery.trim().length > 0 ? rawQuery.trim() : null;
  const bay = normalizeTerraceBayParam(rawBay);

  const state: ArchiveUrlState = { tab, cat, img, story, item, q, bay };

  if (tab === 'gallery') {
    if (rawEra && isHashGalleryEra(rawEra) && rawEra !== 'All') {
      state.era = rawEra;
    }
  } else if (rawEra && isHashTimelineEra(rawEra) && rawEra !== 'All') {
    state.era = rawEra;
  }
  if (rawCompare && rawCompare.trim().length > 0) {
    state.compare = rawCompare.trim();
  }
  if (
    rawSort &&
    (VALID_GALLERY_SORTS as readonly string[]).includes(rawSort) &&
    rawSort !== 'archive'
  ) {
    state.sort = rawSort as HashGallerySort;
  }
  if (rawLic && (VALID_LICENCE_TIERS as readonly string[]).includes(rawLic) && rawLic !== 'All') {
    state.lic = rawLic as HashLicenceTier;
  }
  if (rawGeo === '1' || rawGeo === 'true') {
    state.geo = true;
  }
  if (rawDecade && DECADE_PATTERN.test(rawDecade.trim())) {
    state.decade = rawDecade.trim();
  }
  if (rawSource && rawSource.trim().length > 0) {
    state.source = rawSource.trim();
  }
  if (tab === 'explore') {
    if (rawTrail && (VALID_WALKING_TRAIL_IDS as readonly string[]).includes(rawTrail)) {
      state.trail = rawTrail as HashWalkingTrailId;
    }
    if (
      rawWalk &&
      (VALID_WALK_PROXIMITIES as readonly string[]).includes(rawWalk) &&
      rawWalk !== 'all'
    ) {
      state.walk = rawWalk as HashWalkProximity;
    }
  }

  const mapParams = parseMapParams(params);
  if (mapParams && tab !== 'explore') {
    state.map = mapParams;
  } else if (mapParams && tab === 'explore') {
    const { trail: _exploreTrail, ...restMapParams } = mapParams;
    if (Object.keys(restMapParams).length > 0) {
      state.map = restMapParams;
    }
  }

  return state;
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
  const exploreWalk =
    state.tab === 'explore' &&
    state.walk &&
    state.walk !== 'all' &&
    (VALID_WALK_PROXIMITIES as readonly string[]).includes(state.walk)
      ? state.walk
      : null;
  const compare = state.tab === 'gallery' && state.compare?.trim() ? state.compare.trim() : null;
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
  const hasMapOverrides = Boolean(
    mapParams &&
      ((mapParams.base && mapParams.base !== 'osm') ||
        (mapParams.historic && mapParams.historic !== 'nls-6inch') ||
        (mapParams.opacity !== undefined && mapParams.opacity !== DEFAULT_HISTORIC_OPACITY) ||
        mapParams.comparisonMode === 'split' ||
        (mapParams.splitPercent !== undefined &&
          mapParams.splitPercent !== DEFAULT_SPLIT_PERCENT) ||
        mapParams.showAerialViews === true ||
        mapParams.tileMode === 'local' ||
        (mapParams.wms && mapParams.wms.length > 0) ||
        mapParams.outline === false ||
        (mapParams.pinFilter && mapParams.pinFilter !== 'All') ||
        mapParams.trail ||
        mapParams.tour ||
        hasCustomCoords ||
        hasCustomZoom)
  );

  const effectiveTab: TabId = state.tab === 'house' ? 'overview' : state.tab;
  if (
    effectiveTab !== 'explore' ||
    state.cat !== 'All' ||
    state.img ||
    story ||
    item ||
    q ||
    bay ||
    era ||
    compare ||
    sort ||
    lic ||
    geo ||
    decade ||
    source ||
    exploreTrail ||
    exploreWalk ||
    hasMapOverrides
  ) {
    params.set('tab', effectiveTab);
  }
  if (exploreTrail) {
    params.set('trail', exploreTrail);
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
  if (era) {
    params.set('era', era);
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
    if (mapParams.comparisonMode === 'split') {
      params.set('mode', 'split');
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
  return serialized ? `#${serialized}` : '';
}
