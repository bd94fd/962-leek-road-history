import { CHECKLIST, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import type { FollowUpTask, UnconfirmedLeadItem } from '../data/deriveHistory';
import { GALLERY_ITEMS } from '../data/galleryData';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  WALKING_ADVENTURES,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../data/localStories';
import {
  BGS_BOREHOLES,
  GUIDED_TOURS,
  MAP_LANDMARKS,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } from '../data/overviewData';
import { TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import type {
  ChecklistItem,
  GalleryItem,
  ModernResidentRecord,
  ResidentRecord,
  TerraceSale,
  TimelineEvent,
} from '../data/types';
import type { TabId } from './hashState';
import {
  getChecklistRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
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
  focusTargetId?: string;
  section: string;
  tab: TabId;
  title: string;
  subtitle: string;
  galleryItem?: GalleryItem;
  story?: EnrichedLocalStory;
  adventureId?: WalkingAdventureId;
  tourId?: string;
  tourStep?: number;
}

export interface ArchiveSearchGroup {
  section: string;
  tab: TabId;
  hits: ArchiveSearchHit[];
}

export interface ArchiveSearchProvider {
  id: string;
  section: string;
  tab: TabId;
  search: (normalizedQuery: string) => ArchiveSearchHit[];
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

export function matchesModernResidentQuery(
  r: ModernResidentRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`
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
  return `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.license} ${item.archiveRef ?? ''} ${item.file}`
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

export function matchesUnconfirmedLeadQuery(
  lead: UnconfirmedLeadItem,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export function matchesFollowUpTaskQuery(task: FollowUpTask, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
    .toLowerCase()
    .includes(normalizedQuery);
}

const ADVENTURE_BY_ID = new Map<WalkingAdventureId, WalkingAdventure>(
  WALKING_ADVENTURES.map((adventure) => [adventure.id, adventure])
);

export function matchesStoryQuery(story: EnrichedLocalStory, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const adventure = ADVENTURE_BY_ID.get(story.adventureId);
  return `${story.title} ${story.era} ${story.hook} ${story.paragraphs.join(' ')} ${story.spotToday} ${story.didYouKnow} ${story.landmark.title} ${adventure?.title ?? ''} ${adventure?.subtitle ?? ''} ${adventure?.description ?? ''}`
    .toLowerCase()
    .includes(normalizedQuery);
}

export const ARCHIVE_SEARCH_PROVIDERS: readonly ArchiveSearchProvider[] = [
  {
    id: 'stories',
    section: 'Stories',
    tab: 'explore',
    search: (q) =>
      ENRICHED_LOCAL_STORIES.filter((story) => matchesStoryQuery(story, q)).map((story) => ({
        id: getStoryRecordId(story.id),
        section: 'Stories',
        tab: 'explore',
        title: story.title,
        subtitle: `${story.era} · ${story.landmark.shortTitle}`,
        story,
      })),
  },
  {
    id: 'walking-trails',
    section: 'Walking Trails',
    tab: 'explore',
    search: (q) =>
      WALKING_ADVENTURES.filter((adventure) =>
        `${adventure.title} ${adventure.subtitle} ${adventure.description} ${adventure.durationLabel}`
          .toLowerCase()
          .includes(q)
      ).map((adventure) => ({
        id: `trail-${adventure.id}`,
        section: 'Walking Trails',
        tab: 'explore',
        title: adventure.title,
        subtitle: `${adventure.subtitle} · ${adventure.durationLabel}`,
        adventureId: adventure.id,
      })),
  },
  {
    id: 'overview',
    section: 'Overview',
    tab: 'overview',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const fact of KEY_FACTS) {
        if (`${fact.label} ${fact.value}`.toLowerCase().includes(q)) {
          hits.push({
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
          hits.push({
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
          hits.push({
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
          hits.push({
            id: getOverviewVideoId(video.url),
            section: 'Overview',
            tab: 'overview',
            title: video.title,
            subtitle: `${video.channel} · ${video.description}`,
          });
        }
      }
      return hits;
    },
  },
  {
    id: 'terrace',
    section: 'Terrace',
    tab: 'terrace',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const bay of TERRACE_BAYS) {
        const blockLabel = bay.block === 'south' ? 'Southern Block' : 'Northern Block';
        const postalJoined = bay.postalAddresses.join(' / ');
        const epcOnly = TERRACE_EPC_ONLY.find((e) => e.houseNo === bay.displayLabel);
        const epcExtra = epcOnly
          ? `EPC-only ${epcOnly.epcRef} ${epcOnly.epcValidUntil ?? ''} ${epcOnly.wallConstruction ?? ''}`
          : '';
        const searchable =
          `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcExtra}`.toLowerCase();
        if (searchable.includes(q)) {
          hits.push({
            id: getTerraceBayRecordId(bay.displayLabel),
            section: 'Terrace',
            tab: 'terrace',
            title: `No. ${postalJoined} Leek Road`,
            subtitle: `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
          });
        }
      }
      if ('central passage between no. 978 and no. 980 divider'.includes(q)) {
        hits.push({
          id: TERRACE_PASSAGE_RECORD_ID,
          section: 'Terrace',
          tab: 'terrace',
          title: 'Central Passage (Between No. 978 & No. 980)',
          subtitle: 'Pedestrian passage dividing Southern (21 bays) & Northern (20 bays) blocks',
        });
      }
      return hits;
    },
  },
  {
    id: 'timeline',
    section: 'Timeline',
    tab: 'timeline',
    search: (q) =>
      TIMELINE.filter((ev) => matchesTimelineQuery(ev, q)).map((ev) => ({
        id: getTimelineRecordId(ev.id),
        section: 'Timeline',
        tab: 'timeline',
        title: ev.title,
        subtitle: `${ev.year} · ${ev.era}`,
      })),
  },
  {
    id: 'residents',
    section: 'Residents',
    tab: 'residents',
    search: (q) => [
      ...RESIDENTS.filter((r) => matchesResidentQuery(r, q)).map((r) => ({
        id: getResidentRecordId(r.oldNo, r.name),
        section: 'Residents',
        tab: 'residents' as TabId,
        title: `${r.oldNo} Trent Terrace — ${r.name}`,
        subtitle: `${r.dates} · ${r.tradeOrRole}`,
      })),
      ...MODERN_RESIDENTS.filter((r) => matchesModernResidentQuery(r, q)).map((r) => ({
        id: getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name),
        section: 'Residents',
        tab: 'residents' as TabId,
        title: `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
        subtitle: `${r.dates} · ${r.tradeOrRole}`,
      })),
    ],
  },
  {
    id: 'prices',
    section: 'Sold Prices',
    tab: 'prices',
    search: (q) =>
      TERRACE_SALES.filter((row) => matchesSaleQuery(row, q)).map((row) => ({
        id: getPriceRecordId(row.houseNo),
        section: 'Sold Prices',
        tab: 'prices',
        title: `${row.houseNo} Leek Road (${row.area})`,
        subtitle: `Latest: ${row.latest} · ${row.notes}`,
      })),
  },
  {
    id: 'gallery',
    section: 'Gallery',
    tab: 'gallery',
    search: (q) =>
      GALLERY_ITEMS.filter((item) => matchesGalleryQuery(item, q)).map((item) => ({
        id: `gallery-${item.file}`,
        section: 'Gallery',
        tab: 'gallery',
        title: item.caption,
        subtitle: `${item.category} · ${item.date}`,
        galleryItem: item,
      })),
  },
  {
    id: 'map',
    section: 'Historic Map',
    tab: 'map',
    search: (q) => [
      ...MAP_LANDMARKS.filter((landmark) => matchesLandmarkQuery(landmark, q)).map((landmark) => ({
        id: landmark.id,
        section: 'Historic Map',
        tab: 'map' as TabId,
        title: landmark.title,
        subtitle: `${landmark.era} · ${landmark.gridRef} · ${landmark.category}`,
      })),
      ...BGS_BOREHOLES.filter((bh) =>
        `${bh.id} ${bh.series} ${bh.year} ${bh.location} ${bh.depthLabel} ${bh.accessNote} borehole bgs`
          .toLowerCase()
          .includes(q)
      ).map((bh) => ({
        id: `bgs-borehole-${bh.id}`,
        focusTargetId: bh.landmarkId,
        section: 'Historic Map',
        tab: 'map' as TabId,
        title: `BGS Borehole ${bh.id} — ${bh.series} (${bh.year})`,
        subtitle: `${bh.depthLabel} · ${bh.location}`,
      })),
      ...STATUTORY_HERITAGE_RECORDS.filter((rec) =>
        `${rec.id} ${rec.designation} ${rec.reference} ${rec.name} ${rec.distanceNote} ${rec.authority} ${rec.designatedDate ?? ''}`
          .toLowerCase()
          .includes(q)
      ).map((rec) => ({
        id: `statutory-heritage-${rec.id}`,
        focusTargetId: rec.landmarkId,
        section: 'Historic Map',
        tab: 'map' as TabId,
        title: `${rec.name} (${rec.reference})`,
        subtitle: `${rec.designation} · ${rec.distanceNote}`,
      })),
    ],
  },
  {
    id: 'guided-tours',
    section: 'Guided Tours',
    tab: 'map',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const tour of GUIDED_TOURS) {
        const tourHaystack = `${tour.title} ${tour.shortTitle} ${tour.subtitle}`.toLowerCase();
        for (const stop of tour.stops) {
          const stopHaystack =
            `${tourHaystack} ${stop.era} ${stop.title} ${stop.shortTitle} ${stop.narrative} ${stop.layerNote}`.toLowerCase();
          if (stopHaystack.includes(q)) {
            hits.push({
              id: `tour-${tour.id}-${stop.id}`,
              section: 'Guided Tours',
              tab: 'map',
              title: `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.title}`,
              subtitle: `${stop.era} · ${stop.layerNote}`,
              tourId: tour.id,
              tourStep: stop.stepNumber - 1,
            });
          }
        }
      }
      return hits;
    },
  },
  {
    id: 'checklist',
    section: 'Checklist',
    tab: 'checklist',
    search: (q) =>
      CHECKLIST.filter((item) => matchesChecklistQuery(item, q)).map((item) => ({
        id: getChecklistRecordId(item.id),
        section: 'Checklist',
        tab: 'checklist',
        title: item.title,
        subtitle: `${item.priority} · ${item.reference}`,
      })),
  },
  {
    id: 'unverified-leads',
    section: 'Unverified Leads',
    tab: 'checklist',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const lead of UNCONFIRMED_LEADS) {
        if (matchesUnconfirmedLeadQuery(lead, q)) {
          hits.push({
            id: getLeadRecordId(lead.id),
            section: 'Unverified Leads',
            tab: 'checklist',
            title: lead.title,
            subtitle: `Unverified Lead · ${lead.repositoryCode} · ${lead.archiveReference}`,
          });
        }
      }
      for (const task of FOLLOW_UP_TASKS) {
        if (matchesFollowUpTaskQuery(task, q)) {
          hits.push({
            id: getFollowUpRecordId(task.id),
            section: 'Unverified Leads',
            tab: 'checklist',
            title: task.subject,
            subtitle: `Pending Follow-Up · ${task.repositoryCode} · ${task.archiveReference}`,
          });
        }
      }
      return hits;
    },
  },
];

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const groups: ArchiveSearchGroup[] = [];
  for (const provider of ARCHIVE_SEARCH_PROVIDERS) {
    const hits = provider.search(q);
    if (hits.length > 0) {
      groups.push({ section: provider.section, tab: provider.tab, hits });
    }
  }
  return groups;
}
