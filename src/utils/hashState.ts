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
  'All' | 'Core Landmark' | 'Terrace & Architecture' | 'Historic Photo' | 'Geology & Mining';
export type HashGallerySort = 'archive' | 'date-asc' | 'date-desc' | 'caption-asc';
export type HashLicenceTier = 'All' | 'open' | 'public-domain' | 'private';
export type HashTimelineEra = 'All' | TimelineEvent['era'];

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
];
const VALID_GALLERY_SORTS: readonly HashGallerySort[] = [
  'archive',
  'date-asc',
  'date-desc',
  'caption-asc',
];
const VALID_LICENCE_TIERS: readonly HashLicenceTier[] = ['All', 'open', 'public-domain', 'private'];
export const DEFAULT_HISTORIC_OPACITY = 65;

const VALID_TIMELINE_ERAS: readonly HashTimelineEra[] = ['All', ...TIMELINE_ERAS];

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
  tour?: string | null;
  tourStep?: number | null;
}

export interface ArchiveUrlState {
  tab: TabId;
  cat: 'All' | GalleryCategory;
  img: string | null;
  story?: string | null;
  item?: string | null;
  q?: string | null;
  bay?: string | null;
  era?: HashTimelineEra;
  compare?: string | null;
  sort?: HashGallerySort;
  lic?: HashLicenceTier;
  geo?: boolean;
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

  const rawMode = params.get('mode');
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

  if (rawEra && (VALID_TIMELINE_ERAS as readonly string[]).includes(rawEra) && rawEra !== 'All') {
    state.era = rawEra as HashTimelineEra;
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

  const mapParams = parseMapParams(params);
  if (mapParams) {
    state.map = mapParams;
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
  const era = state.tab === 'timeline' && state.era && state.era !== 'All' ? state.era : null;
  const compare = state.tab === 'gallery' && state.compare?.trim() ? state.compare.trim() : null;
  const sort =
    state.tab === 'gallery' && state.sort && state.sort !== 'archive' ? state.sort : null;
  const lic = state.tab === 'gallery' && state.lic && state.lic !== 'All' ? state.lic : null;
  const geo = state.tab === 'gallery' && state.geo ? '1' : null;

  const mapParams = state.tab === 'map' ? state.map : undefined;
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
        mapParams.tour)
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
    hasMapOverrides
  ) {
    params.set('tab', effectiveTab);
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
    if (mapParams.tour) {
      params.set('tour', mapParams.tour);
      if (mapParams.tourStep && mapParams.tourStep >= 1) {
        params.set('tourStep', String(mapParams.tourStep));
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
