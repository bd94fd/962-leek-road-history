import type { GalleryCategory } from '../data/types';

export type PrimaryNavId = 'explore' | 'map' | 'gallery' | 'timeline' | 'house';

export type HouseSubTabId = 'overview' | 'terrace' | 'residents' | 'prices' | 'checklist';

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
  | 'house';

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
  'house',
];

export const HOUSE_SUB_TABS: readonly HouseSubTabId[] = [
  'overview',
  'terrace',
  'residents',
  'prices',
  'checklist',
];

export function isHouseTab(tab: TabId): boolean {
  return (
    tab === 'house' ||
    tab === 'overview' ||
    tab === 'terrace' ||
    tab === 'residents' ||
    tab === 'prices' ||
    tab === 'checklist'
  );
}

export function getPrimaryNavId(tab: TabId): PrimaryNavId {
  if (tab === 'explore' || tab === 'map' || tab === 'gallery' || tab === 'timeline') {
    return tab;
  }
  return 'house';
}

export function getHouseSubTab(tab: TabId): HouseSubTabId {
  if (tab === 'terrace' || tab === 'residents' || tab === 'prices' || tab === 'checklist') {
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

export interface ArchiveUrlState {
  tab: TabId;
  cat: 'All' | GalleryCategory;
  img: string | null;
  item?: string | null;
  q?: string | null;
}

function isValidTab(value: string | null): value is TabId {
  return value !== null && (VALID_TABS as readonly string[]).includes(value);
}

function isValidCategory(value: string | null): value is 'All' | GalleryCategory {
  return value !== null && (VALID_GALLERY_CATEGORIES as readonly string[]).includes(value);
}

/**
 * Parses URL hash parameters into validated archive state.
 * Supports canonical `#tab=gallery&cat=...&img=...&item=...&q=...` as well as
 * `#/gallery?category=...&image=...` and shorthand `#residents`.
 */
export function parseHashState(hash: string, validFiles?: ReadonlySet<string>): ArchiveUrlState {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned) {
    return { tab: 'explore', cat: 'All', img: null, item: null, q: null };
  }

  let rawTab: string | null = null;
  let rawCat: string | null = null;
  let rawImg: string | null = null;
  let rawItem: string | null = null;
  let rawQuery: string | null = null;

  if (cleaned.includes('=') && !cleaned.startsWith('/') && !cleaned.includes('?')) {
    const params = new URLSearchParams(cleaned);
    rawTab = params.get('tab');
    rawCat = params.get('cat') ?? params.get('category');
    rawImg = params.get('img') ?? params.get('image') ?? params.get('file');
    rawItem = params.get('item');
    rawQuery = params.get('q');
  } else {
    const [pathPart, queryPart] = cleaned.split('?');
    const normalizedPath = pathPart.replace(/^\/+/, '').toLowerCase();
    rawTab = normalizedPath || null;
    if (queryPart) {
      const params = new URLSearchParams(queryPart);
      rawCat = params.get('cat') ?? params.get('category');
      rawImg = params.get('img') ?? params.get('image') ?? params.get('file');
      rawItem = params.get('item');
      rawQuery = params.get('q');
    }
  }

  const normalizedTab: TabId = isValidTab(rawTab)
    ? rawTab === 'house'
      ? 'overview'
      : rawTab
    : 'explore';
  const tab: TabId = normalizedTab;
  const cat: 'All' | GalleryCategory = isValidCategory(rawCat) ? rawCat : 'All';
  const img =
    rawImg && (!validFiles || validFiles.has(rawImg)) ? rawImg : null;
  const item = rawItem && rawItem.trim().length > 0 ? rawItem.trim() : null;
  const q = rawQuery && rawQuery.trim().length > 0 ? rawQuery.trim() : null;

  return { tab, cat, img, item, q };
}

/**
 * Serializes archive state to a canonical URL hash string.
 */
export function buildHashState(state: ArchiveUrlState): string {
  const params = new URLSearchParams();
  const item = state.item?.trim() || null;
  const q = state.q?.trim() || null;

  const effectiveTab: TabId = state.tab === 'house' ? 'overview' : state.tab;
  if (effectiveTab !== 'explore' || state.cat !== 'All' || state.img || item || q) {
    params.set('tab', effectiveTab);
  }
  if (state.tab === 'gallery' && state.cat !== 'All') {
    params.set('cat', state.cat);
  }
  if (state.img) {
    params.set('img', state.img);
  }
  if (item) {
    params.set('item', item);
  }
  if (q) {
    params.set('q', q);
  }
  const serialized = params.toString();
  return serialized ? `#${serialized}` : '';
}
