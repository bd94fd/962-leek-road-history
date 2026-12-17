import { CHECKLIST, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { deriveArchiveSlots } from '../data/deriveHistory';
import imageManifest from '../data/imageManifest.json';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  WALKING_ADVENTURES,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../data/localStories';
import {
  BGS_BOREHOLES,
  GEOLOGY_WMS_OVERLAYS,
  GUIDED_TOURS,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } from '../data/overviewData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from '../data/pricesData';
import { MODERN_RESIDENTS, RESIDENTS } from '../data/residentsData';
import { SOURCES } from '../data/sources';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import type { GalleryItem, TerraceEpcOnlyRecord } from '../data/types';
import { WALKTHROUGHS } from '../data/walkthroughs';
import type { HashHistoricLayerId, HashMapLayerId, HashWmsId, TabId } from './hashState';
import {
  getChecklistRecordId,
  getEpcOnlyRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getSoldPrice962RecordId,
  getSourceRecordId,
  getStoryRecordId,
  getTerraceBayRecordId,
  getTimelineRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from './recordIds';
import {
  matchesBoreholeQuery,
  matchesChecklistQuery,
  matchesEpcOnlyQuery,
  matchesFollowUpTaskQuery,
  matchesGalleryQuery,
  matchesLandmarkQuery,
  matchesModernResidentQuery,
  matchesPreNormalizedTokens,
  matchesQueryText,
  matchesResidentQuery,
  matchesSaleQuery,
  matchesSoldPrice962Query,
  matchesStatutoryHeritageQuery,
  matchesStoryQuery as matchesStoryQueryBase,
  matchesTimelineQuery,
  matchesUnconfirmedLeadQuery,
  normalizeQuery,
  type StoryAdventureMetadata,
  tokenizeQuery,
} from './searchPredicates';

export {
  matchesBoreholeQuery,
  matchesChecklistQuery,
  matchesEpcOnlyQuery,
  matchesFollowUpTaskQuery,
  matchesGalleryQuery,
  matchesLandmarkQuery,
  matchesModernResidentQuery,
  matchesPreNormalizedTokens,
  matchesQueryText,
  matchesResidentQuery,
  matchesSaleQuery,
  matchesSoldPrice962Query,
  matchesStatutoryHeritageQuery,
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
  galleryFile?: string;
  galleryItem?: GalleryItem;
  story?: EnrichedLocalStory;
  adventureId?: WalkingAdventureId;
  tourId?: string;
  tourStep?: number;
  comparePairId?: string;
  historicLayerId?: HashHistoricLayerId;
  wmsLayerId?: HashWmsId;
  aerialViewId?: string;
  localPlateLayerId?: HashMapLayerId;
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

interface ManifestSearchItem {
  file: string;
  caption: string;
  alt: string;
  category: string;
  source: string;
  date: string;
  creator?: string;
  license: string;
  archiveRef?: string;
}

interface IndexedSearchEntry {
  hit: ArchiveSearchHit;
  haystackLower: string;
  titleLower: string;
  subtitleLower: string;
}

interface IndexedProvider {
  id: string;
  section: string;
  tab: TabId;
  overflowMode: ArchiveSearchOverflowMode;
  entries: IndexedSearchEntry[];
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

function createIndexedEntry(hit: ArchiveSearchHit, haystack: string): IndexedSearchEntry {
  return {
    hit,
    haystackLower: haystack.toLowerCase(),
    titleLower: hit.title.toLowerCase(),
    subtitleLower: hit.subtitle.toLowerCase(),
  };
}

let cachedIndex: IndexedProvider[] | null = null;
let cachedIndexById: Map<string, IndexedProvider> | null = null;

function buildSearchIndex(): IndexedProvider[] {
  const archiveSlotRecords = deriveArchiveSlots();
  const epcOnlyByHouse = new Map<string, TerraceEpcOnlyRecord>(
    TERRACE_EPC_ONLY.map((entry) => [entry.houseNo, entry])
  );

  const providers: IndexedProvider[] = [
    {
      id: 'stories',
      section: 'Explore · Stories',
      tab: 'explore',
      overflowMode: 'section-filter',
      entries: ENRICHED_LOCAL_STORIES.map((story) => {
        const adventure = ADVENTURE_BY_ID.get(story.adventureId);
        return createIndexedEntry(
          {
            id: getStoryRecordId(story.id),
            section: 'Explore · Stories',
            tab: 'explore',
            title: story.title,
            subtitle: `${story.era} · ${story.landmark.shortTitle}`,
            story,
          },
          `${story.title} ${story.era} ${story.hook} ${story.paragraphs.join(' ')} ${story.spotToday} ${story.didYouKnow} ${story.landmark.title} ${adventure?.title ?? ''} ${adventure?.subtitle ?? ''} ${adventure?.description ?? ''}`
        );
      }),
    },
    {
      id: 'walking-trails',
      section: 'Explore · Walking Trails',
      tab: 'explore',
      overflowMode: 'section-filter',
      entries: WALKTHROUGHS.filter((wt) => wt.kind === 'walking-trail' && wt.adventureId).map(
        (wt) => {
          const adventure = wt.adventureId ? ADVENTURE_BY_ID.get(wt.adventureId) : undefined;
          const stopTitles = wt.stops.map((s) => `${s.title} ${s.shortTitle}`).join(' ');
          return createIndexedEntry(
            {
              id: `trail-${wt.id}`,
              section: 'Explore · Walking Trails',
              tab: 'explore',
              title: wt.title,
              subtitle: `${wt.subtitle}${wt.durationLabel ? ` · ${wt.durationLabel}` : ''} · ${wt.stops.length} stops`,
              adventureId: wt.adventureId,
            },
            `${wt.title} ${wt.subtitle} ${adventure?.description ?? ''} ${wt.durationLabel ?? ''} ${stopTitles} walkthrough trail`
          );
        }
      ),
    },
    {
      id: 'overview',
      section: 'Our House · Overview',
      tab: 'overview',
      overflowMode: 'section-filter',
      entries: [
        ...KEY_FACTS.map((fact) =>
          createIndexedEntry(
            {
              id: getOverviewFactId(fact.label),
              section: 'Our House · Overview',
              tab: 'overview',
              title: `${fact.label}: ${fact.value}`,
              subtitle: 'Our House · Key Fact',
            },
            `${fact.label} ${fact.value}`
          )
        ),
        ...AUDIT_CORRECTIONS.map((audit) =>
          createIndexedEntry(
            {
              id: getOverviewAuditId(audit.premise),
              section: 'Our House · Overview',
              tab: 'overview',
              title: `${audit.verdict}: ${audit.premise}`,
              subtitle: audit.reality,
            },
            `${audit.verdict} ${audit.premise} ${audit.reality}`
          )
        ),
        ...OVERVIEW_CONTEXT_ITEMS.map((ctx) =>
          createIndexedEntry(
            {
              id: getOverviewContextId(ctx.id),
              section: 'Our House · Overview',
              tab: 'overview',
              title: ctx.heading,
              subtitle: ctx.searchText,
            },
            `${ctx.heading} ${ctx.searchText}`
          )
        ),
        ...VIDEOS.map((video) =>
          createIndexedEntry(
            {
              id: getOverviewVideoId(video.url),
              section: 'Our House · Overview',
              tab: 'overview',
              title: video.title,
              subtitle: `${video.channel} · ${video.description}`,
            },
            `${video.title} ${video.channel} ${video.description}`
          )
        ),
      ],
    },
    {
      id: 'terrace',
      section: 'Our House · Terrace',
      tab: 'terrace',
      overflowMode: 'section-filter',
      entries: [
        ...TERRACE_BAYS.map((bay) => {
          const blockLabel = bay.block === 'south' ? 'Southern Block' : 'Northern Block';
          const postalJoined = bay.postalAddresses.join(' / ');
          const epcOnly = epcOnlyByHouse.get(bay.displayLabel);
          const epcExtra = epcOnly
            ? `EPC-only ${epcOnly.epcRef} ${epcOnly.epcValidUntil ?? ''} ${epcOnly.wallConstruction ?? ''}`
            : '';
          return createIndexedEntry(
            {
              id: getTerraceBayRecordId(bay.displayLabel),
              section: 'Our House · Terrace',
              tab: 'terrace',
              title: `No. ${postalJoined} Leek Road`,
              subtitle: `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
            },
            `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcExtra}`
          );
        }),
        createIndexedEntry(
          {
            id: TERRACE_PASSAGE_RECORD_ID,
            section: 'Our House · Terrace',
            tab: 'terrace',
            title: 'Central Passage (Between No. 978 & No. 980)',
            subtitle: 'Pedestrian passage dividing Southern (21 bays) & Northern (20 bays) blocks',
          },
          'central passage between no. 978 and no. 980 divider'
        ),
      ],
    },
    {
      id: 'timeline',
      section: 'Timeline',
      tab: 'timeline',
      overflowMode: 'section-filter',
      entries: TIMELINE.map((ev) =>
        createIndexedEntry(
          {
            id: getTimelineRecordId(ev.id),
            section: 'Timeline',
            tab: 'timeline',
            title: ev.title,
            subtitle: `${ev.year} · ${ev.era}`,
          },
          `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`
        )
      ),
    },
    {
      id: 'residents',
      section: 'Our House · Residents',
      tab: 'residents',
      overflowMode: 'section-filter',
      entries: [
        ...RESIDENTS.map((r) =>
          createIndexedEntry(
            {
              id: getResidentRecordId(r.oldNo, r.name),
              section: 'Our House · Residents',
              tab: 'residents',
              title: `${r.oldNo} Trent Terrace — ${r.name}`,
              subtitle: `${r.dates} · ${r.tradeOrRole}`,
            },
            `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`
          )
        ),
        ...MODERN_RESIDENTS.map((r) =>
          createIndexedEntry(
            {
              id: getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name),
              section: 'Our House · Residents',
              tab: 'residents',
              title: `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
              subtitle: `${r.dates} · ${r.tradeOrRole}`,
            },
            `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.addressAsRecorded ?? ''} ${r.parish ?? ''} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`
          )
        ),
      ],
    },
    {
      id: 'prices',
      section: 'Our House · Sold Prices',
      tab: 'prices',
      overflowMode: 'section-filter',
      entries: [
        ...SOLD_PRICES_962.map((record) =>
          createIndexedEntry(
            {
              id: getSoldPrice962RecordId(record.date),
              section: 'Our House · Sold Prices',
              tab: 'prices',
              title: `962 Leek Road — ${record.price} (${record.date})`,
              subtitle: record.note,
            },
            `962 Leek Road ${record.date} ${record.price} ${record.note} freehold sale`
          )
        ),
        ...TERRACE_SALES.map((row) =>
          createIndexedEntry(
            {
              id: getPriceRecordId(row.houseNo),
              section: 'Our House · Sold Prices',
              tab: 'prices',
              title: `${row.houseNo} Leek Road (${row.area})`,
              subtitle: `Latest: ${row.latest} · ${row.notes}`,
            },
            `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
          )
        ),
        ...TERRACE_EPC_ONLY.map((entry) =>
          createIndexedEntry(
            {
              id: getEpcOnlyRecordId(entry.houseNo),
              section: 'Our House · Sold Prices',
              tab: 'prices',
              title: `No. ${entry.houseNo} Leek Road (EPC-only · ${entry.area})`,
              subtitle: `EPC ${entry.epc} (${entry.epcRef}) · ${entry.notes}`,
            },
            `${entry.houseNo} Leek Road ${entry.area} ${entry.epc} ${entry.epcStatus} ${entry.epcValidUntil ?? ''} ${entry.wallConstruction ?? ''} ${entry.epcRef} ${entry.notes} epc-only`
          )
        ),
      ],
    },
    {
      id: 'gallery',
      section: 'Pictures',
      tab: 'gallery',
      overflowMode: 'section-filter',
      entries: (imageManifest as ManifestSearchItem[]).map((item) =>
        createIndexedEntry(
          {
            id: `gallery-${item.file}`,
            section: 'Pictures',
            tab: 'gallery',
            title: item.caption,
            subtitle: `${item.category} · ${item.date}`,
            galleryFile: item.file,
          },
          `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.license} ${item.archiveRef ?? ''} ${item.file}`
        )
      ),
    },
    {
      id: 'then-and-now',
      section: 'Pictures · Then & Now',
      tab: 'gallery',
      overflowMode: 'inline-expand',
      entries: COMPARISON_PAIRS.map((pair) =>
        createIndexedEntry(
          {
            id: `compare-${pair.id}`,
            section: 'Pictures · Then & Now',
            tab: 'gallery',
            title: pair.title,
            subtitle: `${pair.beforeLabel} vs ${pair.afterLabel} · ${pair.location}`,
            comparePairId: pair.id,
          },
          `${pair.id} ${pair.title} ${pair.location} ${pair.beforeLabel} ${pair.afterLabel} ${pair.notes} ${pair.landmarkId ?? ''} then and now comparison`
        )
      ),
    },
    {
      id: 'map',
      section: 'Map',
      tab: 'map',
      overflowMode: 'section-filter',
      entries: [
        ...MAP_LANDMARKS.map((landmark) =>
          createIndexedEntry(
            {
              id: landmark.id,
              section: 'Map',
              tab: 'map',
              title: landmark.title,
              subtitle: `${landmark.era} · ${landmark.gridRef} · ${landmark.category}`,
            },
            `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`
          )
        ),
        ...BGS_BOREHOLES.map((bh) =>
          createIndexedEntry(
            {
              id: `bgs-borehole-${bh.id}`,
              section: 'Map',
              tab: 'map',
              title: `BGS Borehole ${bh.id} — ${bh.series} (${bh.year})`,
              subtitle: `${bh.depthLabel} · ${bh.location}`,
            },
            `${bh.id} ${bh.series} ${bh.year} ${bh.location} ${bh.depthLabel} ${bh.accessNote} borehole bgs`
          )
        ),
        ...STATUTORY_HERITAGE_RECORDS.map((rec) =>
          createIndexedEntry(
            {
              id: `statutory-heritage-${rec.id}`,
              section: 'Map',
              tab: 'map',
              title: `${rec.name} (${rec.reference})`,
              subtitle: `${rec.designation} · ${rec.distanceNote}`,
            },
            `${rec.id} ${rec.designation} ${rec.reference} ${rec.name} ${rec.distanceNote} ${rec.authority} ${rec.designatedDate ?? ''}`
          )
        ),
        ...HISTORIC_OVERLAYS.map((layer) =>
          createIndexedEntry(
            {
              id: `map-overlay-${layer.id}`,
              section: 'Map',
              tab: 'map',
              title: layer.label,
              subtitle: `Historic Map Overlay · ${layer.era}`,
              historicLayerId: layer.id,
            },
            `${layer.id} ${layer.label} ${layer.shortLabel} ${layer.era} ${layer.description} historic map overlay`
          )
        ),
        ...GEOLOGY_WMS_OVERLAYS.map((wms) =>
          createIndexedEntry(
            {
              id: `map-wms-${wms.id}`,
              section: 'Map',
              tab: 'map',
              title: wms.label,
              subtitle: `BGS Geology Layer · ${wms.shortLabel}`,
              wmsLayerId: wms.id,
            },
            `${wms.id} ${wms.label} ${wms.shortLabel} ${wms.description} ${wms.layers} geology wms`
          )
        ),
        ...HISTORIC_AERIAL_VIEWS.map((view) =>
          createIndexedEntry(
            {
              id: `map-aerial-${view.id}`,
              section: 'Map',
              tab: 'map',
              title: `${view.title} (${view.year}, ${view.archiveRef})`,
              subtitle: `1931–1937 Aerial View · ${view.viewDirection}`,
              aerialViewId: view.id,
            },
            `${view.id} ${view.archiveRef} ${view.year} ${view.title} ${view.viewDirection} ${view.imageFile} aerial britain from above`
          )
        ),
        ...Object.values(LOCAL_MAP_PLATES).map((plate) => {
          const sheetText = (plate.sheets ?? []).map((s) => `${s.label} ${s.imageFile}`).join(' ');
          return createIndexedEntry(
            {
              id: `map-local-plate-${plate.layerId}`,
              section: 'Map',
              tab: 'map',
              title: plate.label,
              subtitle: `Local Map Plate · ${plate.imageFile}`,
              localPlateLayerId: plate.layerId,
            },
            `${plate.layerId} ${plate.label} ${plate.imageFile} ${sheetText} local map plate`
          );
        }),
      ],
    },
    {
      id: 'guided-tours',
      section: 'Map · Guided Tours',
      tab: 'map',
      overflowMode: 'inline-expand',
      entries: [
        ...WALKTHROUGHS.filter((wt) => wt.kind === 'guided-tour' && wt.guidedTourId).map((wt) =>
          createIndexedEntry(
            {
              id: `walkthrough-${wt.id}`,
              section: 'Map · Guided Tours',
              tab: 'map',
              title: wt.title,
              subtitle: `Guided Tour · ${wt.stops.length} stops · ${wt.subtitle}`,
              tourId: wt.guidedTourId,
              tourStep: 1,
            },
            `${wt.title} ${wt.shortTitle} ${wt.subtitle} guided tour walkthrough`
          )
        ),
        ...GUIDED_TOURS.flatMap((tour) => {
          const tourPrefix = `${tour.title} ${tour.shortTitle} ${tour.subtitle}`;
          return tour.stops.map((stop) =>
            createIndexedEntry(
              {
                id: `tour-${tour.id}-${stop.id}`,
                section: 'Map · Guided Tours',
                tab: 'map',
                title: `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.title}`,
                subtitle: `${stop.era} · ${stop.layerNote}`,
                tourId: tour.id,
                tourStep: stop.stepNumber,
              },
              `${tourPrefix} ${stop.era} ${stop.title} ${stop.shortTitle} ${stop.narrative} ${stop.layerNote}`
            )
          );
        }),
      ],
    },
    {
      id: 'checklist',
      section: 'Our House · Checklist',
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: CHECKLIST.map((item) =>
        createIndexedEntry(
          {
            id: getChecklistRecordId(item.id),
            section: 'Our House · Checklist',
            tab: 'checklist',
            title: item.title,
            subtitle: `${item.priority} · ${item.reference}`,
          },
          `${item.priority} ${item.title} ${item.reference} ${item.detail}`
        )
      ),
    },
    {
      id: 'unverified-leads',
      section: 'Our House · Leads to Check',
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: [
        ...UNCONFIRMED_LEADS.map((lead) =>
          createIndexedEntry(
            {
              id: getLeadRecordId(lead.id),
              section: 'Our House · Leads to Check',
              tab: 'checklist',
              title: lead.title,
              subtitle: `Lead to check · ${lead.repositoryCode} · ${lead.archiveReference}`,
            },
            `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`
          )
        ),
        ...FOLLOW_UP_TASKS.map((task) =>
          createIndexedEntry(
            {
              id: getFollowUpRecordId(task.id),
              section: 'Our House · Leads to Check',
              tab: 'checklist',
              title: task.subject,
              subtitle: `Archive follow-up · ${task.repositoryCode} · ${task.archiveReference}`,
            },
            `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
          )
        ),
      ],
    },
    {
      id: 'archival-transcriptions',
      section: 'Our House · Archival Transcriptions',
      tab: 'sources',
      overflowMode: 'section-filter',
      entries: archiveSlotRecords.map((rec) =>
        createIndexedEntry(
          {
            id: `archive-slot-${rec.id}`,
            focusTargetId: getSourceRecordId(rec.sourceIds[0]),
            section: 'Our House · Archival Transcriptions',
            tab: 'sources',
            title: rec.archiveReference,
            subtitle: `${rec.repositoryCode} · ${rec.transcriptionText}`,
          },
          `${rec.id} ${rec.repositoryCode} ${rec.archiveReference} ${rec.sourceCitation} ${rec.transcriptionText} ${rec.notes ?? ''} ${rec.parish ?? ''} ${rec.addressAsRecorded ?? ''}`
        )
      ),
    },
    {
      id: 'archival-sources',
      section: 'Our House · Sources',
      tab: 'sources',
      overflowMode: 'section-filter',
      entries: Object.values(SOURCES).map((src) => {
        const ref = 'archiveRef' in src ? (src.archiveRef ?? '') : '';
        return createIndexedEntry(
          {
            id: getSourceRecordId(src.id),
            section: 'Our House · Sources',
            tab: 'sources',
            title: src.label,
            subtitle: `${src.repository}${ref ? ` · ${ref}` : ''}`,
          },
          `${src.id} ${src.label} ${src.repository} ${ref} ${src.sourceTier}`
        );
      }),
    },
  ];

  cachedIndex = providers;
  cachedIndexById = new Map(providers.map((provider) => [provider.id, provider]));
  return providers;
}

function getSearchIndex(): IndexedProvider[] {
  return cachedIndex ?? buildSearchIndex();
}

function getIndexedProvider(id: string): IndexedProvider {
  if (!cachedIndexById) {
    buildSearchIndex();
  }
  const provider = cachedIndexById?.get(id);
  if (!provider) {
    throw new Error(`[archiveSearch] Unknown search provider "${id}"`);
  }
  return provider;
}

function searchIndexedProviderRaw(
  provider: IndexedProvider,
  tokens: readonly string[]
): ArchiveSearchHit[] {
  const hits: ArchiveSearchHit[] = [];
  for (let i = 0; i < provider.entries.length; i += 1) {
    const entry = provider.entries[i];
    if (tokens.length === 0 || matchesPreNormalizedTokens(entry.haystackLower, tokens)) {
      hits.push(entry.hit);
    }
  }
  return hits;
}

function searchIndexedProviderRanked(
  provider: IndexedProvider,
  phrase: string,
  tokens: readonly string[]
): ArchiveSearchHit[] {
  const titleMatches: ArchiveSearchHit[] = [];
  const subtitleMatches: ArchiveSearchHit[] = [];
  const otherMatches: ArchiveSearchHit[] = [];

  for (let i = 0; i < provider.entries.length; i += 1) {
    const entry = provider.entries[i];
    if (!matchesPreNormalizedTokens(entry.haystackLower, tokens)) continue;
    if (entry.titleLower.includes(phrase)) {
      titleMatches.push(entry.hit);
    } else if (entry.subtitleLower.includes(phrase)) {
      subtitleMatches.push(entry.hit);
    } else {
      otherMatches.push(entry.hit);
    }
  }

  if (titleMatches.length === 0 && subtitleMatches.length === 0) return otherMatches;
  if (subtitleMatches.length === 0 && otherMatches.length === 0) return titleMatches;
  if (titleMatches.length === 0 && otherMatches.length === 0) return subtitleMatches;
  return [...titleMatches, ...subtitleMatches, ...otherMatches];
}

const PROVIDER_META: ReadonlyArray<{
  id: string;
  section: string;
  tab: TabId;
  overflowMode?: ArchiveSearchOverflowMode;
}> = [
  { id: 'stories', section: 'Explore · Stories', tab: 'explore' },
  { id: 'walking-trails', section: 'Explore · Walking Trails', tab: 'explore' },
  { id: 'overview', section: 'Our House · Overview', tab: 'overview' },
  { id: 'terrace', section: 'Our House · Terrace', tab: 'terrace' },
  { id: 'timeline', section: 'Timeline', tab: 'timeline' },
  { id: 'residents', section: 'Our House · Residents', tab: 'residents' },
  { id: 'prices', section: 'Our House · Sold Prices', tab: 'prices' },
  { id: 'gallery', section: 'Pictures', tab: 'gallery' },
  {
    id: 'then-and-now',
    section: 'Pictures · Then & Now',
    tab: 'gallery',
    overflowMode: 'inline-expand',
  },
  { id: 'map', section: 'Map', tab: 'map' },
  { id: 'guided-tours', section: 'Map · Guided Tours', tab: 'map', overflowMode: 'inline-expand' },
  { id: 'checklist', section: 'Our House · Checklist', tab: 'checklist' },
  { id: 'unverified-leads', section: 'Our House · Leads to Check', tab: 'checklist' },
  {
    id: 'archival-transcriptions',
    section: 'Our House · Archival Transcriptions',
    tab: 'sources',
    overflowMode: 'section-filter',
  },
  {
    id: 'archival-sources',
    section: 'Our House · Sources',
    tab: 'sources',
    overflowMode: 'section-filter',
  },
];

export const ARCHIVE_SEARCH_PROVIDERS: readonly ArchiveSearchProvider[] = PROVIDER_META.map(
  (meta) => ({
    ...meta,
    search: (normalizedQuery: string) => {
      const tokens = tokenizeQuery(normalizedQuery);
      return searchIndexedProviderRaw(getIndexedProvider(meta.id), tokens);
    },
  })
);

export function searchArchive(rawQuery: string): ArchiveSearchGroup[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return [];

  const index = getSearchIndex();
  const groups: ArchiveSearchGroup[] = [];
  for (let i = 0; i < index.length; i += 1) {
    const provider = index[i];
    const hits = searchIndexedProviderRanked(provider, q, tokens);
    if (hits.length > 0) {
      groups.push({
        providerId: provider.id,
        section: provider.section,
        tab: provider.tab,
        overflowMode: provider.overflowMode,
        hits,
      });
    }
  }
  return groups;
}
