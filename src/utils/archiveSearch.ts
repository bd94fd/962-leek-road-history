import { CHECKLIST, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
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
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } from '../data/overviewData';
import { TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import { SOURCES } from '../data/sources';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem } from '../data/types';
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
  getSourceRecordId,
  getStoryRecordId,
  getTerraceBayRecordId,
  getTimelineRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from './recordIds';
import {
  matchesChecklistQuery,
  matchesFollowUpTaskQuery,
  matchesGalleryQuery,
  matchesLandmarkQuery,
  matchesModernResidentQuery,
  matchesQueryText,
  matchesResidentQuery,
  matchesSaleQuery,
  matchesStoryQuery as matchesStoryQueryBase,
  matchesTimelineQuery,
  matchesUnconfirmedLeadQuery,
  normalizeQuery,
  type StoryAdventureMetadata,
  tokenizeQuery,
} from './searchPredicates';

export {
  matchesChecklistQuery,
  matchesFollowUpTaskQuery,
  matchesGalleryQuery,
  matchesLandmarkQuery,
  matchesModernResidentQuery,
  matchesQueryText,
  matchesResidentQuery,
  matchesSaleQuery,
  matchesTimelineQuery,
  matchesUnconfirmedLeadQuery,
  normalizeQuery,
  type StoryAdventureMetadata,
  tokenizeQuery,
};

export type ArchiveSearchOverflowMode = 'section-filter' | 'inline-expand';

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
  comparePairId?: string;
}

export interface ArchiveSearchGroup {
  providerId: string;
  section: string;
  tab: TabId;
  overflowMode: ArchiveSearchOverflowMode;
  hits: ArchiveSearchHit[];
}

export interface ArchiveSearchProvider {
  id: string;
  section: string;
  tab: TabId;
  overflowMode?: ArchiveSearchOverflowMode;
  search: (normalizedQuery: string) => ArchiveSearchHit[];
}

const ADVENTURE_BY_ID = new Map<WalkingAdventureId, WalkingAdventure>(
  WALKING_ADVENTURES.map((adventure) => [adventure.id, adventure])
);

export function matchesStoryQuery(
  story: EnrichedLocalStory,
  normalizedQuery: string,
  adventure?: StoryAdventureMetadata
): boolean {
  return matchesStoryQueryBase(
    story,
    normalizedQuery,
    adventure ?? ADVENTURE_BY_ID.get(story.adventureId)
  );
}

export const ARCHIVE_SEARCH_PROVIDERS: readonly ArchiveSearchProvider[] = [
  {
    id: 'stories',
    section: 'Explore · Stories',
    tab: 'explore',
    search: (q) =>
      ENRICHED_LOCAL_STORIES.filter((story) => matchesStoryQuery(story, q)).map((story) => ({
        id: getStoryRecordId(story.id),
        section: 'Explore · Stories',
        tab: 'explore',
        title: story.title,
        subtitle: `${story.era} · ${story.landmark.shortTitle}`,
        story,
      })),
  },
  {
    id: 'walking-trails',
    section: 'Explore · Walking Trails',
    tab: 'explore',
    search: (q) =>
      WALKING_ADVENTURES.filter((adventure) =>
        matchesQueryText(
          `${adventure.title} ${adventure.subtitle} ${adventure.description} ${adventure.durationLabel}`,
          q
        )
      ).map((adventure) => ({
        id: `trail-${adventure.id}`,
        section: 'Explore · Walking Trails',
        tab: 'explore',
        title: adventure.title,
        subtitle: `${adventure.subtitle} · ${adventure.durationLabel}`,
        adventureId: adventure.id,
      })),
  },
  {
    id: 'overview',
    section: 'Our House · Overview',
    tab: 'overview',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const fact of KEY_FACTS) {
        if (matchesQueryText(`${fact.label} ${fact.value}`, q)) {
          hits.push({
            id: getOverviewFactId(fact.label),
            section: 'Our House · Overview',
            tab: 'overview',
            title: `${fact.label}: ${fact.value}`,
            subtitle: 'Our House · Key Fact',
          });
        }
      }
      for (const audit of AUDIT_CORRECTIONS) {
        if (matchesQueryText(`${audit.verdict} ${audit.premise} ${audit.reality}`, q)) {
          hits.push({
            id: getOverviewAuditId(audit.premise),
            section: 'Our House · Overview',
            tab: 'overview',
            title: `${audit.verdict}: ${audit.premise}`,
            subtitle: audit.reality,
          });
        }
      }
      for (const ctx of OVERVIEW_CONTEXT_ITEMS) {
        if (matchesQueryText(`${ctx.heading} ${ctx.searchText}`, q)) {
          hits.push({
            id: getOverviewContextId(ctx.id),
            section: 'Our House · Overview',
            tab: 'overview',
            title: ctx.heading,
            subtitle: ctx.searchText,
          });
        }
      }
      for (const video of VIDEOS) {
        if (matchesQueryText(`${video.title} ${video.channel} ${video.description}`, q)) {
          hits.push({
            id: getOverviewVideoId(video.url),
            section: 'Our House · Overview',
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
    section: 'Our House · Terrace',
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
        const searchable = `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcExtra}`;
        if (matchesQueryText(searchable, q)) {
          hits.push({
            id: getTerraceBayRecordId(bay.displayLabel),
            section: 'Our House · Terrace',
            tab: 'terrace',
            title: `No. ${postalJoined} Leek Road`,
            subtitle: `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
          });
        }
      }
      if (matchesQueryText('central passage between no. 978 and no. 980 divider', q)) {
        hits.push({
          id: TERRACE_PASSAGE_RECORD_ID,
          section: 'Our House · Terrace',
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
    section: 'Our House · Residents',
    tab: 'residents',
    search: (q) => [
      ...RESIDENTS.filter((r) => matchesResidentQuery(r, q)).map((r) => ({
        id: getResidentRecordId(r.oldNo, r.name),
        section: 'Our House · Residents',
        tab: 'residents' as TabId,
        title: `${r.oldNo} Trent Terrace — ${r.name}`,
        subtitle: `${r.dates} · ${r.tradeOrRole}`,
      })),
      ...MODERN_RESIDENTS.filter((r) => matchesModernResidentQuery(r, q)).map((r) => ({
        id: getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name),
        section: 'Our House · Residents',
        tab: 'residents' as TabId,
        title: `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
        subtitle: `${r.dates} · ${r.tradeOrRole}`,
      })),
    ],
  },
  {
    id: 'prices',
    section: 'Our House · Sold Prices',
    tab: 'prices',
    search: (q) =>
      TERRACE_SALES.filter((row) => matchesSaleQuery(row, q)).map((row) => ({
        id: getPriceRecordId(row.houseNo),
        section: 'Our House · Sold Prices',
        tab: 'prices',
        title: `${row.houseNo} Leek Road (${row.area})`,
        subtitle: `Latest: ${row.latest} · ${row.notes}`,
      })),
  },
  {
    id: 'gallery',
    section: 'Pictures',
    tab: 'gallery',
    search: (q) =>
      GALLERY_ITEMS.filter((item) => matchesGalleryQuery(item, q)).map((item) => ({
        id: `gallery-${item.file}`,
        section: 'Pictures',
        tab: 'gallery',
        title: item.caption,
        subtitle: `${item.category} · ${item.date}`,
        galleryItem: item,
      })),
  },
  {
    id: 'then-and-now',
    section: 'Pictures · Then & Now',
    tab: 'gallery',
    overflowMode: 'inline-expand',
    search: (q) =>
      COMPARISON_PAIRS.filter((pair) =>
        matchesQueryText(
          `${pair.id} ${pair.title} ${pair.location} ${pair.beforeLabel} ${pair.afterLabel} ${pair.notes} ${pair.landmarkId ?? ''} then and now comparison`,
          q
        )
      ).map((pair) => ({
        id: `compare-${pair.id}`,
        section: 'Pictures · Then & Now',
        tab: 'gallery',
        title: pair.title,
        subtitle: `${pair.beforeLabel} vs ${pair.afterLabel} · ${pair.location}`,
        comparePairId: pair.id,
      })),
  },
  {
    id: 'map',
    section: 'Map',
    tab: 'map',
    search: (q) => [
      ...MAP_LANDMARKS.filter((landmark) => matchesLandmarkQuery(landmark, q)).map((landmark) => ({
        id: landmark.id,
        section: 'Map',
        tab: 'map' as TabId,
        title: landmark.title,
        subtitle: `${landmark.era} · ${landmark.gridRef} · ${landmark.category}`,
      })),
      ...BGS_BOREHOLES.filter((bh) =>
        matchesQueryText(
          `${bh.id} ${bh.series} ${bh.year} ${bh.location} ${bh.depthLabel} ${bh.accessNote} borehole bgs`,
          q
        )
      ).map((bh) => ({
        id: `bgs-borehole-${bh.id}`,
        section: 'Map',
        tab: 'map' as TabId,
        title: `BGS Borehole ${bh.id} — ${bh.series} (${bh.year})`,
        subtitle: `${bh.depthLabel} · ${bh.location}`,
      })),
      ...STATUTORY_HERITAGE_RECORDS.filter((rec) =>
        matchesQueryText(
          `${rec.id} ${rec.designation} ${rec.reference} ${rec.name} ${rec.distanceNote} ${rec.authority} ${rec.designatedDate ?? ''}`,
          q
        )
      ).map((rec) => ({
        id: `statutory-heritage-${rec.id}`,
        section: 'Map',
        tab: 'map' as TabId,
        title: `${rec.name} (${rec.reference})`,
        subtitle: `${rec.designation} · ${rec.distanceNote}`,
      })),
    ],
  },
  {
    id: 'guided-tours',
    section: 'Map · Guided Tours',
    tab: 'map',
    overflowMode: 'inline-expand',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const tour of GUIDED_TOURS) {
        const tourHaystack = `${tour.title} ${tour.shortTitle} ${tour.subtitle}`.toLowerCase();
        for (const stop of tour.stops) {
          const stopHaystack = `${tourHaystack} ${stop.era} ${stop.title} ${stop.shortTitle} ${stop.narrative} ${stop.layerNote}`;
          if (matchesQueryText(stopHaystack, q)) {
            hits.push({
              id: `tour-${tour.id}-${stop.id}`,
              section: 'Map · Guided Tours',
              tab: 'map',
              title: `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.title}`,
              subtitle: `${stop.era} · ${stop.layerNote}`,
              tourId: tour.id,
              tourStep: stop.stepNumber,
            });
          }
        }
      }
      return hits;
    },
  },
  {
    id: 'checklist',
    section: 'Our House · Checklist',
    tab: 'checklist',
    search: (q) =>
      CHECKLIST.filter((item) => matchesChecklistQuery(item, q)).map((item) => ({
        id: getChecklistRecordId(item.id),
        section: 'Our House · Checklist',
        tab: 'checklist',
        title: item.title,
        subtitle: `${item.priority} · ${item.reference}`,
      })),
  },
  {
    id: 'unverified-leads',
    section: 'Our House · Leads to Check',
    tab: 'checklist',
    search: (q) => {
      const hits: ArchiveSearchHit[] = [];
      for (const lead of UNCONFIRMED_LEADS) {
        if (matchesUnconfirmedLeadQuery(lead, q)) {
          hits.push({
            id: getLeadRecordId(lead.id),
            section: 'Our House · Leads to Check',
            tab: 'checklist',
            title: lead.title,
            subtitle: `Lead to check · ${lead.repositoryCode} · ${lead.archiveReference}`,
          });
        }
      }
      for (const task of FOLLOW_UP_TASKS) {
        if (matchesFollowUpTaskQuery(task, q)) {
          hits.push({
            id: getFollowUpRecordId(task.id),
            section: 'Our House · Leads to Check',
            tab: 'checklist',
            title: task.subject,
            subtitle: `Archive follow-up · ${task.repositoryCode} · ${task.archiveReference}`,
          });
        }
      }
      return hits;
    },
  },
  {
    id: 'archival-sources',
    section: 'Our House · Sources',
    tab: 'sources',
    overflowMode: 'inline-expand',
    search: (q) =>
      Object.values(SOURCES)
        .filter((src) => {
          const ref = 'archiveRef' in src ? (src.archiveRef ?? '') : '';
          return matchesQueryText(
            `${src.id} ${src.label} ${src.repository} ${ref} ${src.sourceTier}`,
            q
          );
        })
        .map((src) => {
          const ref = 'archiveRef' in src ? (src.archiveRef ?? '') : '';
          return {
            id: getSourceRecordId(src.id),
            section: 'Our House · Sources',
            tab: 'sources',
            title: src.label,
            subtitle: `${src.repository}${ref ? ` · ${ref}` : ''}`,
          };
        }),
  },
];

function scoreSearchHitPhraseMatch(hit: ArchiveSearchHit, phrase: string): number {
  const titleLower = hit.title.toLowerCase();
  if (titleLower.includes(phrase)) return 2;
  const subtitleLower = hit.subtitle.toLowerCase();
  if (subtitleLower.includes(phrase)) return 1;
  return 0;
}

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const groups: ArchiveSearchGroup[] = [];
  for (const provider of ARCHIVE_SEARCH_PROVIDERS) {
    const rawHits = provider.search(q);
    if (rawHits.length > 0) {
      const hits =
        rawHits.length > 1
          ? [...rawHits].sort(
              (a, b) => scoreSearchHitPhraseMatch(b, q) - scoreSearchHitPhraseMatch(a, q)
            )
          : rawHits;
      groups.push({
        providerId: provider.id,
        section: provider.section,
        tab: provider.tab,
        overflowMode: provider.overflowMode ?? 'section-filter',
        hits,
      });
    }
  }
  return groups;
}
