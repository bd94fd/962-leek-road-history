import { CHECKLIST } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { MAP_LANDMARKS } from '../data/mapData';
import { TERRACE_SALES } from '../data/pricesData';
import { RESIDENTS } from '../data/residentsData';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem, ResidentRecord, TerraceSale, TimelineEvent } from '../data/types';
import type { TabId } from './hashState';
import {
  getChecklistRecordId,
  getPriceRecordId,
  getResidentRecordId,
  getTimelineRecordId,
} from './recordIds';

export interface ArchiveSearchHit {
  id: string;
  section: 'Timeline' | 'Residents' | 'Sold Prices' | 'Gallery' | 'Historic Map' | 'Checklist';
  tab: TabId;
  title: string;
  subtitle: string;
  galleryItem?: GalleryItem;
}

export interface ArchiveSearchGroup {
  section: ArchiveSearchHit['section'];
  tab: TabId;
  hits: ArchiveSearchHit[];
}

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesTimelineQuery(ev: TimelineEvent, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`.toLowerCase().includes(normalizedQuery);
}

export function matchesResidentQuery(r: ResidentRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesSaleQuery(row: TerraceSale, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesGalleryQuery(item: GalleryItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.archiveRef ?? ''} ${item.file}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const groups: ArchiveSearchGroup[] = [];

  const timelineHits: ArchiveSearchHit[] = TIMELINE.filter((ev) => matchesTimelineQuery(ev, q)).map(
    (ev) => ({
      id: getTimelineRecordId(ev.year, ev.title),
      section: 'Timeline',
      tab: 'timeline',
      title: ev.title,
      subtitle: `${ev.year} · ${ev.era}`,
    })
  );
  if (timelineHits.length > 0) {
    groups.push({ section: 'Timeline', tab: 'timeline', hits: timelineHits });
  }

  const residentHits: ArchiveSearchHit[] = RESIDENTS.filter((r) => matchesResidentQuery(r, q)).map(
    (r) => ({
      id: getResidentRecordId(r.oldNo, r.name),
      section: 'Residents',
      tab: 'residents',
      title: `${r.oldNo} Trent Terrace — ${r.name}`,
      subtitle: `${r.dates} · ${r.tradeOrRole}`,
    })
  );
  if (residentHits.length > 0) {
    groups.push({ section: 'Residents', tab: 'residents', hits: residentHits });
  }

  const priceHits: ArchiveSearchHit[] = TERRACE_SALES.filter((row) => matchesSaleQuery(row, q)).map(
    (row) => ({
      id: getPriceRecordId(row.houseNo),
      section: 'Sold Prices',
      tab: 'prices',
      title: `${row.houseNo} Leek Road (${row.area})`,
      subtitle: `Latest: ${row.latest} · ${row.notes}`,
    })
  );
  if (priceHits.length > 0) {
    groups.push({ section: 'Sold Prices', tab: 'prices', hits: priceHits });
  }

  const galleryHits: ArchiveSearchHit[] = GALLERY_ITEMS.filter((item) =>
    matchesGalleryQuery(item, q)
  ).map((item) => ({
    id: `gallery-${item.file}`,
    section: 'Gallery',
    tab: 'gallery',
    title: item.caption,
    subtitle: `${item.category} · ${item.date}`,
    galleryItem: item,
  }));
  if (galleryHits.length > 0) {
    groups.push({ section: 'Gallery', tab: 'gallery', hits: galleryHits });
  }

  const mapHits: ArchiveSearchHit[] = MAP_LANDMARKS.filter((landmark) =>
    `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`
      .toLowerCase()
      .includes(q)
  ).map((landmark) => ({
    id: landmark.id,
    section: 'Historic Map',
    tab: 'map',
    title: landmark.title,
    subtitle: `${landmark.era} · ${landmark.gridRef} · ${landmark.category}`,
  }));
  if (mapHits.length > 0) {
    groups.push({ section: 'Historic Map', tab: 'map', hits: mapHits });
  }

  const checklistHits: ArchiveSearchHit[] = CHECKLIST.filter((item) =>
    `${item.priority} ${item.title} ${item.reference} ${item.detail}`.toLowerCase().includes(q)
  ).map((item) => ({
    id: getChecklistRecordId(item.id),
    section: 'Checklist',
    tab: 'checklist',
    title: item.title,
    subtitle: `${item.priority} · ${item.reference}`,
  }));
  if (checklistHits.length > 0) {
    groups.push({ section: 'Checklist', tab: 'checklist', hits: checklistHits });
  }

  return groups;
}
