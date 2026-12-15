import { CHECKLIST } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { TERRACE_SALES } from '../data/pricesData';
import { RESIDENTS } from '../data/residentsData';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem } from '../data/types';
import type { TabId } from './hashState';

export interface ArchiveSearchHit {
  id: string;
  section: 'Timeline' | 'Residents' | 'Sold Prices' | 'Gallery' | 'Checklist';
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

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const groups: ArchiveSearchGroup[] = [];

  const timelineHits: ArchiveSearchHit[] = TIMELINE.filter((ev) =>
    `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`.toLowerCase().includes(q)
  ).map((ev) => ({
    id: `timeline-${ev.year}-${ev.title}`,
    section: 'Timeline',
    tab: 'timeline',
    title: ev.title,
    subtitle: `${ev.year} · ${ev.era}`,
  }));
  if (timelineHits.length > 0) {
    groups.push({ section: 'Timeline', tab: 'timeline', hits: timelineHits });
  }

  const residentHits: ArchiveSearchHit[] = RESIDENTS.filter((r) =>
    `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`
      .toLowerCase()
      .includes(q)
  ).map((r) => ({
    id: `resident-${r.oldNo}-${r.name}`,
    section: 'Residents',
    tab: 'residents',
    title: `${r.oldNo} Trent Terrace — ${r.name}`,
    subtitle: `${r.dates} · ${r.tradeOrRole}`,
  }));
  if (residentHits.length > 0) {
    groups.push({ section: 'Residents', tab: 'residents', hits: residentHits });
  }

  const priceHits: ArchiveSearchHit[] = TERRACE_SALES.filter((row) =>
    `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
      .toLowerCase()
      .includes(q)
  ).map((row) => ({
    id: `price-${row.houseNo}`,
    section: 'Sold Prices',
    tab: 'prices',
    title: `${row.houseNo} Leek Road (${row.area})`,
    subtitle: `Latest: ${row.latest} · ${row.notes}`,
  }));
  if (priceHits.length > 0) {
    groups.push({ section: 'Sold Prices', tab: 'prices', hits: priceHits });
  }

  const galleryHits: ArchiveSearchHit[] = GALLERY_ITEMS.filter((item) =>
    `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.archiveRef ?? ''} ${item.file}`
      .toLowerCase()
      .includes(q)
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

  const checklistHits: ArchiveSearchHit[] = CHECKLIST.filter((item) =>
    `${item.priority} ${item.title} ${item.reference} ${item.detail}`.toLowerCase().includes(q)
  ).map((item) => ({
    id: `checklist-${item.id}`,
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

/**
 * Numeric extraction helpers for Sold Prices sorting.
 */
export function parseHouseNumber(houseNo: string): number {
  const m = houseNo.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export function parseAreaSqm(area: string): number {
  const m = area.match(/(\d+(?:\.\d+)?)\s*m²/);
  return m ? Number(m[1]) : -1;
}

export function parsePoundPrice(saleText: string): number {
  const m = saleText.match(/£([\d,]+)/);
  return m ? Number(m[1].replace(/,/g, '')) : -1;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export function parseSaleTimestamp(saleText: string): number {
  const m = saleText.match(/(?:(\d{1,2})\s+)?([A-Za-z]{3})\s+(\d{4})/);
  if (!m) return 0;
  const day = m[1] ? Number(m[1]) : 1;
  const month = MONTH_INDEX[m[2].toLowerCase()] ?? 1;
  const year = Number(m[3]);
  return year * 10000 + month * 100 + day;
}
