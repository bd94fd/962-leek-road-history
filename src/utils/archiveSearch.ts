import { CHECKLIST } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES, type EnrichedLocalStory } from '../data/localStories';
import { MAP_LANDMARKS, type MapLandmark } from '../data/mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } from '../data/overviewData';
import { TERRACE_SALES } from '../data/pricesData';
import { RESIDENTS } from '../data/residentsData';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import type {
  ChecklistItem,
  GalleryItem,
  ResidentRecord,
  TerraceSale,
  TimelineEvent,
} from '../data/types';
import type { TabId } from './hashState';
import {
  getChecklistRecordId,
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getStoryRecordId,
  getTerraceBayRecordId,
  getTimelineRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from './recordIds';

export interface ArchiveSearchHit {
  id: string;
  section:
    | 'Stories'
    | 'Overview'
    | 'Terrace'
    | 'Timeline'
    | 'Residents'
    | 'Sold Prices'
    | 'Gallery'
    | 'Historic Map'
    | 'Checklist';
  tab: TabId;
  title: string;
  subtitle: string;
  galleryItem?: GalleryItem;
  story?: EnrichedLocalStory;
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

export function matchesLandmarkQuery(landmark: MapLandmark, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesChecklistQuery(item: ChecklistItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${item.priority} ${item.title} ${item.reference} ${item.detail}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const groups: ArchiveSearchGroup[] = [];

  const storyHits: ArchiveSearchHit[] = ENRICHED_LOCAL_STORIES.filter((story) =>
    `${story.title} ${story.era} ${story.hook} ${story.paragraphs.join(' ')} ${story.landmark.title}`
      .toLowerCase()
      .includes(q)
  ).map((story) => ({
    id: getStoryRecordId(story.id),
    section: 'Stories',
    tab: 'explore',
    title: story.title,
    subtitle: `${story.era} · ${story.landmark.shortTitle}`,
    story,
  }));
  if (storyHits.length > 0) {
    groups.push({ section: 'Stories', tab: 'explore', hits: storyHits });
  }

  const overviewHits: ArchiveSearchHit[] = [];
  for (const fact of KEY_FACTS) {
    if (`${fact.label} ${fact.value}`.toLowerCase().includes(q)) {
      overviewHits.push({
        id: getOverviewFactId(fact.label),
        section: 'Overview',
        tab: 'overview',
        title: `${fact.label}: ${fact.value}`,
        subtitle: 'Our House · Key Fact',
      });
    }
  }
  for (const audit of AUDIT_CORRECTIONS) {
    if (`${audit.verdict} ${audit.premise} ${audit.reality}`.toLowerCase().includes(q)) {
      overviewHits.push({
        id: getOverviewAuditId(audit.premise),
        section: 'Overview',
        tab: 'overview',
        title: `${audit.verdict}: ${audit.premise}`,
        subtitle: audit.reality,
      });
    }
  }
  for (const ctx of OVERVIEW_CONTEXT_ITEMS) {
    if (`${ctx.heading} ${ctx.searchText}`.toLowerCase().includes(q)) {
      overviewHits.push({
        id: getOverviewContextId(ctx.id),
        section: 'Overview',
        tab: 'overview',
        title: ctx.heading,
        subtitle: ctx.searchText,
      });
    }
  }
  for (const video of VIDEOS) {
    if (`${video.title} ${video.channel} ${video.description}`.toLowerCase().includes(q)) {
      overviewHits.push({
        id: getOverviewVideoId(video.url),
        section: 'Overview',
        tab: 'overview',
        title: video.title,
        subtitle: `${video.channel} · ${video.description}`,
      });
    }
  }
  if (overviewHits.length > 0) {
    groups.push({ section: 'Overview', tab: 'overview', hits: overviewHits });
  }

  const terraceHits: ArchiveSearchHit[] = [];
  for (const bay of TERRACE_BAYS) {
    const blockLabel = bay.block === 'south' ? 'Southern Block' : 'Northern Block';
    const postalJoined = bay.postalAddresses.join(' / ');
    const searchable =
      `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${bay.displayLabel === '942' || bay.displayLabel === '1004' ? 'EPC-only' : ''}`.toLowerCase();
    if (searchable.includes(q)) {
      terraceHits.push({
        id: getTerraceBayRecordId(bay.displayLabel),
        section: 'Terrace',
        tab: 'terrace',
        title: `No. ${postalJoined} Leek Road`,
        subtitle: `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
      });
    }
  }
  if ('central passage between no. 978 and no. 980 divider'.includes(q)) {
    terraceHits.push({
      id: TERRACE_PASSAGE_RECORD_ID,
      section: 'Terrace',
      tab: 'terrace',
      title: 'Central Passage (Between No. 978 & No. 980)',
      subtitle: 'Pedestrian passage dividing Southern (21 bays) & Northern (20 bays) blocks',
    });
  }
  if (terraceHits.length > 0) {
    groups.push({ section: 'Terrace', tab: 'terrace', hits: terraceHits });
  }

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
    matchesLandmarkQuery(landmark, q)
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
    matchesChecklistQuery(item, q)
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
