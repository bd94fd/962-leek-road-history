import { buildNavSectionLabel } from '../constants/navigationLabels';
import audioManifest from '../data/audioManifest.json';
import {
  CHECKLIST,
  EXCLUDED_HOMONYMS,
  FOLLOW_UP_TASKS,
  UNCONFIRMED_LEADS,
} from '../data/checklistData';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { deriveArchiveSlots } from '../data/deriveHistory';
import imageManifest from '../data/imageManifest.json';
import { LOCAL_GLOSSARY_TERMS } from '../data/localGlossary';
import {
  ENRICHED_LOCAL_STORIES,
  WALKING_ADVENTURES,
  type WalkingAdventure,
  type WalkingAdventureId,
} from '../data/localStories';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  CORRIDOR_HIGHLIGHTS,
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
import { SECONDARY_LEAD_CATEGORY_LABELS, SECONDARY_LEADS } from '../data/secondaryLeadsData';
import { SOURCES } from '../data/sources';
import { TERRACE_BAYS } from '../data/terraceLedger';
import { TIMELINE } from '../data/timelineData';
import type { ModernResidentRecord, TerraceEpcOnlyRecord, TerraceSale } from '../data/types';
import { WALKTHROUGHS } from '../data/walkthroughs';
import { LANDMARK_TITLES_BY_GALLERY_FILE } from './galleryFilters';
import type { HashHistoricLayerId, HashMapLayerId, HashWmsId, TabId } from './hashState';
import {
  getChecklistRecordId,
  getEpcOnlyRecordId,
  getExcludedHomonymRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
  getPriceRecordId,
  getResidentRecordId,
  getSecondaryLeadRecordId,
  getSoldPrice962RecordId,
  getSourceRecordId,
  getStoryRecordId,
  getTerraceBayRecordId,
  getTimelineRecordId,
  TERRACE_PASSAGE_RECORD_ID,
} from './recordIds';
import {
  getArcGisOverlaySearchText,
  getCorridorHighlightSearchText,
  getExcludedHomonymSearchText,
  getGallerySearchText,
  getGeologyWmsSearchText,
  getGlossaryTermSearchText,
  getHistoricAerialViewSearchText,
  getHistoricOverlaySearchText,
  getLocalMapPlateSearchText,
  getSecondaryLeadSearchText,
  getStorySearchText,
  normalizeSearchText,
  TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT,
} from './searchPredicates';

export interface CompactSearchNavMeta {
  ft?: string; // focusTargetId
  gf?: string; // galleryFile
  sid?: string; // storyId
  aid?: WalkingAdventureId; // adventureId
  tid?: string; // tourId
  ts?: number; // tourStep
  cp?: string; // comparePairId
  hl?: HashHistoricLayerId; // historicLayerId
  wl?: HashWmsId; // wmsLayerId
  av?: string; // aerialViewId
  lp?: HashMapLayerId; // localPlateLayerId
}

/**
 * Compact serialized entry tuple:
 * `[id, title, subtitle, extraLower, nav?]`
 *
 * `extraLower` stores deduplicated normalized tokens from the full haystack
 * that are not already present in `normalizeSearchText(title)` or
 * `normalizeSearchText(subtitle)`.
 */
export type CompactSearchEntryTuple =
  [string, string, string, string] | [string, string, string, string, CompactSearchNavMeta];

export interface CompactSearchProvider {
  id: string;
  section: string;
  tab: TabId;
  overflowMode: 'section-filter' | 'inline-expand';
  entries: CompactSearchEntryTuple[];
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

const RESEARCH_NOTE_PROVIDER_IDS = new Set([
  'unverified-leads',
  'excluded-homonyms',
  'secondary-leads',
]);

const ADVENTURE_BY_ID = new Map<WalkingAdventureId, WalkingAdventure>(
  WALKING_ADVENTURES.map((adventure) => [adventure.id, adventure])
);

const AUDIO_TRACKS: Readonly<
  Record<
    string,
    {
      male?: { durationSec?: number };
      female?: { durationSec?: number };
    }
  >
> = audioManifest.tracks;

const AUDIO_VOICE_LABELS = Object.values(audioManifest.voices)
  .map((voice) => voice.label)
  .join(' ');

const AUDIO_NARRATION_KEYWORDS = `audio narration audio tour spoken British ${AUDIO_VOICE_LABELS}`;

function formatAudioDurationLabel(durationSec?: number): string {
  if (!durationSec || !Number.isFinite(durationSec) || durationSec <= 0) return '';
  const totalSec = Math.round(durationSec);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
}

function getAudioTrackMetadata(trackKey: string): {
  hasAudio: boolean;
  durationLabel: string;
  searchExtra: string;
} {
  const track = AUDIO_TRACKS[trackKey];
  if (!track) {
    return { hasAudio: false, durationLabel: '', searchExtra: '' };
  }
  const durationLabel = formatAudioDurationLabel(
    track.male?.durationSec ?? track.female?.durationSec
  );
  return {
    hasAudio: true,
    durationLabel,
    searchExtra: `${AUDIO_NARRATION_KEYWORDS} ${durationLabel}`,
  };
}

function compactExtraHaystack(title: string, subtitle: string, haystack: string): string {
  const titleLower = normalizeSearchText(title);
  const subtitleLower = normalizeSearchText(subtitle);
  const haystackLower = normalizeSearchText(haystack);

  const coveredTokens = new Set<string>();
  for (const tok of titleLower.split(' ')) {
    if (tok) coveredTokens.add(tok);
  }
  for (const tok of subtitleLower.split(' ')) {
    if (tok) coveredTokens.add(tok);
  }

  const extraTokens: string[] = [];
  const seenExtra = new Set<string>();
  for (const tok of haystackLower.split(' ')) {
    if (!tok || coveredTokens.has(tok) || seenExtra.has(tok)) continue;
    seenExtra.add(tok);
    extraTokens.push(tok);
  }
  return extraTokens.join(' ');
}

function createCompactEntry(
  id: string,
  title: string,
  subtitle: string,
  haystack: string,
  nav?: CompactSearchNavMeta
): CompactSearchEntryTuple {
  const extraLower = compactExtraHaystack(title, subtitle, haystack);
  if (nav && Object.keys(nav).length > 0) {
    return [id, title, subtitle, extraLower, nav];
  }
  return [id, title, subtitle, extraLower];
}

function createTerraceProvider(): CompactSearchProvider {
  const epcOnlyByHouse = new Map<string, TerraceEpcOnlyRecord>(
    TERRACE_EPC_ONLY.map((entry) => [entry.houseNo, entry])
  );
  const salesByHouse = new Map<string, TerraceSale>(TERRACE_SALES.map((row) => [row.houseNo, row]));
  const modernResidentsByHouse = new Map<string, ModernResidentRecord[]>();
  for (const resident of MODERN_RESIDENTS) {
    const existing = modernResidentsByHouse.get(resident.modernHouseNo);
    if (existing) {
      existing.push(resident);
    } else {
      modernResidentsByHouse.set(resident.modernHouseNo, [resident]);
    }
  }
  return {
    id: 'terrace',
    section: buildNavSectionLabel('house', 'Terrace'),
    tab: 'terrace',
    overflowMode: 'section-filter',
    entries: [
      ...TERRACE_BAYS.map((bay) => {
        const blockLabel = bay.block === 'south' ? 'Southern Block' : 'Northern Block';
        const postalJoined = bay.postalAddresses.join(' / ');
        const normalizedHouseNo = bay.displayLabel === '938/a' ? '938' : bay.displayLabel;
        const epcOnly = epcOnlyByHouse.get(normalizedHouseNo);
        const epcExtra = epcOnly
          ? `EPC-only ${epcOnly.area} ${epcOnly.epc} ${epcOnly.epcStatus} ${epcOnly.epcRef} ${epcOnly.epcValidUntil ?? ''} ${epcOnly.wallConstruction ?? ''} ${epcOnly.notes}`
          : '';
        const sale = salesByHouse.get(normalizedHouseNo);
        const saleExtra = sale
          ? `${sale.area} ${sale.epc} ${sale.epcStatus ?? ''} ${sale.epcValidUntil ?? ''} ${sale.earliest} ${sale.latest} ${sale.notes}`
          : '';
        const residents = modernResidentsByHouse.get(normalizedHouseNo) ?? [];
        const residentsExtra = residents
          .map(
            (r) =>
              `${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} ${r.addressAsRecorded ?? ''}`
          )
          .join(' ');
        return createCompactEntry(
          getTerraceBayRecordId(bay.displayLabel),
          `No. ${postalJoined} Leek Road`,
          `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
          `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcExtra} ${saleExtra} ${residentsExtra}`
        );
      }),
      createCompactEntry(
        TERRACE_PASSAGE_RECORD_ID,
        'Central Passage (Between No. 978 & No. 980)',
        'Pedestrian passage dividing Southern (21 bays) & Northern (20 bays) blocks',
        TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT
      ),
    ],
  };
}

/**
 * Build-time generator for compact pre-normalized archive search index artifacts.
 * Consumed by `scripts/generate-storytelling-indexes.mjs` (never imported at runtime).
 */
export function buildArchiveSearchArtifacts(): {
  coreProviders: CompactSearchProvider[];
  researchProviders: CompactSearchProvider[];
} {
  const allProviders: CompactSearchProvider[] = [
    {
      id: 'stories',
      section: buildNavSectionLabel('explore', 'Stories'),
      tab: 'explore',
      overflowMode: 'section-filter',
      entries: ENRICHED_LOCAL_STORIES.map((story) => {
        const adventure = ADVENTURE_BY_ID.get(story.adventureId);
        const audioMeta = getAudioTrackMetadata(`story:${story.id}`);
        const audioSubtitle = audioMeta.hasAudio
          ? ` · Audio${audioMeta.durationLabel ? ` (${audioMeta.durationLabel})` : ''}`
          : '';
        return createCompactEntry(
          getStoryRecordId(story.id),
          story.title,
          `${story.era} · ${story.landmark.shortTitle}${audioSubtitle}`,
          getStorySearchText(story, adventure, audioMeta.searchExtra),
          { sid: story.id }
        );
      }),
    },
    {
      id: 'walking-trails',
      section: buildNavSectionLabel('explore', 'Walking Trails'),
      tab: 'explore',
      overflowMode: 'section-filter',
      entries: [
        ...WALKTHROUGHS.filter((wt) => wt.kind === 'walking-trail' && wt.adventureId).map((wt) => {
          const adventure = wt.adventureId ? ADVENTURE_BY_ID.get(wt.adventureId) : undefined;
          const stopTitles = wt.stops.map((s) => `${s.title} ${s.shortTitle}`).join(' ');
          const narratedStopCount = ENRICHED_LOCAL_STORIES.filter(
            (story) =>
              story.adventureId === wt.adventureId && Boolean(AUDIO_TRACKS[`story:${story.id}`])
          ).length;
          const audioSubtitle = narratedStopCount > 0 ? ' · Audio narration' : '';
          const audioExtra = narratedStopCount > 0 ? AUDIO_NARRATION_KEYWORDS : '';
          return createCompactEntry(
            `trail-${wt.id}`,
            wt.title,
            `${wt.subtitle}${wt.durationLabel ? ` · ${wt.durationLabel}` : ''} · ${wt.stops.length} stops${audioSubtitle}`,
            `${wt.title} ${wt.subtitle} ${adventure?.description ?? ''} ${wt.durationLabel ?? ''} ${stopTitles} walkthrough trail ${audioExtra}`,
            wt.adventureId ? { aid: wt.adventureId } : undefined
          );
        }),
        createCompactEntry(
          'family-stamp-book-heading',
          'Explorer Passport — Family Walk Stamp Book',
          'Track spotted clues across walking adventures and guided map tours',
          'Explorer Passport Family Walk Stamp Book passport stamp book clues spotted walking adventures guided map tours',
          { ft: 'family-stamp-book-heading' }
        ),
      ],
    },
    {
      id: 'overview',
      section: buildNavSectionLabel('house', 'Overview'),
      tab: 'overview',
      overflowMode: 'section-filter',
      entries: [
        ...KEY_FACTS.map((fact) =>
          createCompactEntry(
            getOverviewFactId(fact.label),
            `${fact.label}: ${fact.value}`,
            buildNavSectionLabel('house', 'Key Fact'),
            `${fact.label} ${fact.value}`
          )
        ),
        ...AUDIT_CORRECTIONS.map((audit) =>
          createCompactEntry(
            getOverviewAuditId(audit.premise),
            `${audit.verdict}: ${audit.premise}`,
            audit.reality,
            `${audit.verdict} ${audit.premise} ${audit.reality}`
          )
        ),
        ...OVERVIEW_CONTEXT_ITEMS.map((ctx) =>
          createCompactEntry(
            getOverviewContextId(ctx.id),
            ctx.heading,
            ctx.searchText,
            `${ctx.heading} ${ctx.searchText}`
          )
        ),
        ...VIDEOS.map((video) =>
          createCompactEntry(
            getOverviewVideoId(video.url),
            video.title,
            `${video.channel} · ${video.description}`,
            `${video.title} ${video.channel} ${video.description}`
          )
        ),
      ],
    },
    createTerraceProvider(),
    {
      id: 'timeline',
      section: 'Timeline',
      tab: 'timeline',
      overflowMode: 'section-filter',
      entries: TIMELINE.map((ev) =>
        createCompactEntry(
          getTimelineRecordId(ev.id),
          ev.title,
          `${ev.year} · ${ev.era}`,
          `${ev.year} ${ev.era} ${ev.title} ${ev.detail}`
        )
      ),
    },
    {
      id: 'residents',
      section: buildNavSectionLabel('house', 'Residents'),
      tab: 'residents',
      overflowMode: 'section-filter',
      entries: [
        ...RESIDENTS.map((r) =>
          createCompactEntry(
            getResidentRecordId(r.oldNo, r.name),
            `${r.oldNo} Trent Terrace — ${r.name}`,
            `${r.dates} · ${r.tradeOrRole}`,
            `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`
          )
        ),
        ...MODERN_RESIDENTS.map((r) =>
          createCompactEntry(
            getResidentRecordId(`${r.modernHouseNo} Leek Road`, r.name),
            `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
            `${r.dates} · ${r.tradeOrRole}`,
            `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.addressAsRecorded ?? ''} ${r.parish ?? ''} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`
          )
        ),
      ],
    },
    {
      id: 'prices',
      section: buildNavSectionLabel('house', 'Sold Prices'),
      tab: 'prices',
      overflowMode: 'section-filter',
      entries: [
        ...SOLD_PRICES_962.map((record) =>
          createCompactEntry(
            getSoldPrice962RecordId(record.date),
            `962 Leek Road — ${record.price} (${record.date})`,
            record.note,
            `962 Leek Road ${record.date} ${record.price} ${record.note} freehold sale`
          )
        ),
        ...TERRACE_SALES.map((row) =>
          createCompactEntry(
            getPriceRecordId(row.houseNo),
            `${row.houseNo} Leek Road (${row.area})`,
            `Latest: ${row.latest} · ${row.notes}`,
            `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`
          )
        ),
        ...TERRACE_EPC_ONLY.map((entry) =>
          createCompactEntry(
            getEpcOnlyRecordId(entry.houseNo),
            `No. ${entry.houseNo} Leek Road (EPC-only · ${entry.area})`,
            `EPC ${entry.epc} (${entry.epcRef}) · ${entry.notes}`,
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
      entries: (imageManifest as ManifestSearchItem[]).map((item) => {
        const linkedLandmarkTitles = LANDMARK_TITLES_BY_GALLERY_FILE.get(item.file);
        return createCompactEntry(
          `gallery-${item.file}`,
          item.caption,
          `${item.category} · ${item.date}`,
          getGallerySearchText(item, linkedLandmarkTitles),
          { gf: item.file }
        );
      }),
    },
    {
      id: 'then-and-now',
      section: 'Pictures · Then & Now',
      tab: 'gallery',
      overflowMode: 'inline-expand',
      entries: COMPARISON_PAIRS.map((pair) =>
        createCompactEntry(
          `compare-${pair.id}`,
          pair.title,
          `${pair.beforeLabel} vs ${pair.afterLabel} · ${pair.location}`,
          `${pair.id} ${pair.title} ${pair.location} ${pair.beforeLabel} ${pair.afterLabel} ${pair.notes} ${pair.landmarkId ?? ''} then and now comparison`,
          { cp: pair.id }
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
          createCompactEntry(
            landmark.id,
            landmark.title,
            `${landmark.era} · ${landmark.gridRef} · ${landmark.category}`,
            `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`
          )
        ),
        ...BGS_BOREHOLES.map((bh) =>
          createCompactEntry(
            `bgs-borehole-${bh.id}`,
            `BGS Borehole ${bh.id} — ${bh.series} (${bh.year})`,
            `${bh.depthLabel} · ${bh.location}`,
            `${bh.id} ${bh.series} ${bh.year} ${bh.location} ${bh.depthLabel} ${bh.accessNote} borehole bgs`
          )
        ),
        ...STATUTORY_HERITAGE_RECORDS.map((rec) =>
          createCompactEntry(
            `statutory-heritage-${rec.id}`,
            `${rec.name} (${rec.reference})`,
            `${rec.designation} · ${rec.distanceNote}`,
            `${rec.id} ${rec.designation} ${rec.reference} ${rec.name} ${rec.distanceNote} ${rec.authority} ${rec.designatedDate ?? ''}`
          )
        ),
        ...HISTORIC_OVERLAYS.map((layer) =>
          createCompactEntry(
            `map-overlay-${layer.id}`,
            layer.label,
            `Historic Map Overlay · ${layer.era}`,
            getHistoricOverlaySearchText(layer),
            { hl: layer.id }
          )
        ),
        ...GEOLOGY_WMS_OVERLAYS.map((wms) =>
          createCompactEntry(
            `map-wms-${wms.id}`,
            wms.label,
            `BGS Geology Layer · ${wms.shortLabel}`,
            getGeologyWmsSearchText(wms),
            { wl: wms.id }
          )
        ),
        ...HISTORIC_AERIAL_VIEWS.map((view) =>
          createCompactEntry(
            `map-aerial-${view.id}`,
            `${view.title} (${view.year}, ${view.archiveRef})`,
            `1931–1937 Aerial View · ${view.viewDirection}`,
            getHistoricAerialViewSearchText(view),
            { av: view.id }
          )
        ),
        ...Object.values(LOCAL_MAP_PLATES).map((plate) =>
          createCompactEntry(
            `map-local-plate-${plate.layerId}`,
            plate.label,
            `Local Map Plate · ${plate.imageFile}`,
            getLocalMapPlateSearchText(plate),
            { lp: plate.layerId }
          )
        ),
        ...ARCGIS_GEOJSON_OVERLAYS.map((overlay) =>
          createCompactEntry(
            `map-arcgis-${overlay.id}`,
            overlay.label,
            `Live Vector Layer · ${overlay.shortLabel}`,
            getArcGisOverlaySearchText(overlay),
            { wl: overlay.id }
          )
        ),
        ...CORRIDOR_HIGHLIGHTS.map((outline) =>
          createCompactEntry(
            `map-corridor-${outline.id}`,
            outline.label,
            'Trent Terrace Corridor Footprint',
            getCorridorHighlightSearchText(outline),
            { ft: '962-leek-road' }
          )
        ),
      ],
    },
    {
      id: 'local-glossary',
      section: buildNavSectionLabel('explore', 'Local Glossary'),
      tab: 'explore',
      overflowMode: 'inline-expand',
      entries: LOCAL_GLOSSARY_TERMS.map((entry) => {
        const matchingStory = ENRICHED_LOCAL_STORIES.find((story) => {
          const text = `${story.title} ${story.hook} ${story.paragraphs.join(' ')}`;
          return entry.patterns.some((pattern) => pattern.test(text));
        });
        return createCompactEntry(
          `glossary-${entry.id}`,
          entry.term,
          entry.plainEnglish,
          getGlossaryTermSearchText(entry),
          matchingStory ? { sid: matchingStory.id } : undefined
        );
      }),
    },
    {
      id: 'guided-tours',
      section: 'Map · Guided Tours',
      tab: 'map',
      overflowMode: 'inline-expand',
      entries: [
        ...WALKTHROUGHS.filter((wt) => wt.kind === 'guided-tour' && wt.guidedTourId).map((wt) => {
          const matchedTour = GUIDED_TOURS.find((tour) => tour.id === wt.guidedTourId);
          const hasAudioStops = Boolean(
            matchedTour?.stops.some((stop) =>
              Boolean(AUDIO_TRACKS[`guided:${matchedTour.id}:${stop.id}`])
            )
          );
          const audioSubtitle = hasAudioStops ? ' · Audio narration' : '';
          const audioExtra = hasAudioStops ? AUDIO_NARRATION_KEYWORDS : '';
          return createCompactEntry(
            `walkthrough-${wt.id}`,
            wt.title,
            `Guided Tour · ${wt.stops.length} stops${audioSubtitle} · ${wt.subtitle}`,
            `${wt.title} ${wt.shortTitle} ${wt.subtitle} guided tour walkthrough ${audioExtra}`,
            { tid: wt.guidedTourId, ts: 1 }
          );
        }),
        ...GUIDED_TOURS.flatMap((tour) => {
          const tourPrefix = `${tour.title} ${tour.shortTitle} ${tour.subtitle}`;
          return tour.stops.map((stop) => {
            const audioMeta = getAudioTrackMetadata(`guided:${tour.id}:${stop.id}`);
            const audioSubtitle = audioMeta.hasAudio
              ? ` · Audio${audioMeta.durationLabel ? ` (${audioMeta.durationLabel})` : ''}`
              : '';
            return createCompactEntry(
              `tour-${tour.id}-${stop.id}`,
              `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.title}`,
              `${stop.era}${audioSubtitle} · ${stop.layerNote}`,
              `${tourPrefix} ${stop.era} ${stop.title} ${stop.shortTitle} ${stop.narrative} ${stop.layerNote} ${audioMeta.searchExtra}`,
              { tid: tour.id, ts: stop.stepNumber }
            );
          });
        }),
      ],
    },
    {
      id: 'checklist',
      section: buildNavSectionLabel('house', 'Checklist'),
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: CHECKLIST.map((item) =>
        createCompactEntry(
          getChecklistRecordId(item.id),
          item.title,
          `${item.priority} · ${item.reference}`,
          `${item.priority} ${item.title} ${item.reference} ${item.detail}`
        )
      ),
    },
    {
      id: 'unverified-leads',
      section: buildNavSectionLabel('house', 'Research Leads to Check'),
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: [
        ...UNCONFIRMED_LEADS.map((lead) =>
          createCompactEntry(
            getLeadRecordId(lead.id),
            lead.title,
            `Lead to check · ${lead.repositoryCode} · ${lead.archiveReference}`,
            `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`
          )
        ),
        ...FOLLOW_UP_TASKS.map((task) =>
          createCompactEntry(
            getFollowUpRecordId(task.id),
            task.subject,
            `Archive follow-up · ${task.repositoryCode} · ${task.archiveReference}`,
            `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
          )
        ),
      ],
    },
    {
      id: 'excluded-homonyms',
      section: buildNavSectionLabel('house', 'Excluded Lookalike Places'),
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: EXCLUDED_HOMONYMS.map((homonym) =>
        createCompactEntry(
          getExcludedHomonymRecordId(homonym.name),
          homonym.name,
          `Excluded homonym · ${homonym.location}${homonym.postcode ? ` (${homonym.postcode})` : ''}`,
          getExcludedHomonymSearchText(homonym)
        )
      ),
    },
    {
      id: 'secondary-leads',
      section: buildNavSectionLabel('house', 'Unverified Community Leads'),
      tab: 'checklist',
      overflowMode: 'section-filter',
      entries: SECONDARY_LEADS.map((lead) =>
        createCompactEntry(
          getSecondaryLeadRecordId(lead.id),
          lead.sourceTitle,
          `Unverified secondary lead · ${SECONDARY_LEAD_CATEGORY_LABELS[lead.sourceCategory]} · ${lead.localityTags.join(', ')}`,
          getSecondaryLeadSearchText(lead)
        )
      ),
    },
    {
      id: 'archival-transcriptions',
      section: buildNavSectionLabel('house', 'Archival Transcriptions'),
      tab: 'sources',
      overflowMode: 'inline-expand',
      entries: deriveArchiveSlots().map((rec) =>
        createCompactEntry(
          `archive-slot-${rec.id}`,
          rec.archiveReference,
          `${rec.repositoryCode} · ${rec.transcriptionText}`,
          `${rec.id} ${rec.repositoryCode} ${rec.archiveReference} ${rec.sourceCitation} ${rec.transcriptionText} ${rec.notes ?? ''} ${rec.parish ?? ''} ${rec.addressAsRecorded ?? ''}`,
          { ft: getSourceRecordId(rec.sourceIds[0]) }
        )
      ),
    },
    {
      id: 'archival-sources',
      section: buildNavSectionLabel('house', 'Sources'),
      tab: 'sources',
      overflowMode: 'section-filter',
      entries: Object.values(SOURCES).map((src) => {
        const ref = 'archiveRef' in src ? (src.archiveRef ?? '') : '';
        const accessNote = 'accessNote' in src ? (src.accessNote ?? '') : '';
        return createCompactEntry(
          getSourceRecordId(src.id),
          src.label,
          `${src.repository}${ref ? ` · ${ref}` : ''}`,
          `${src.id} ${src.label} ${src.repository} ${ref} ${src.sourceTier} ${accessNote}`
        );
      }),
    },
  ];

  const coreProviders = allProviders.filter((p) => !RESEARCH_NOTE_PROVIDER_IDS.has(p.id));
  const researchProviders = allProviders.filter((p) => RESEARCH_NOTE_PROVIDER_IDS.has(p.id));

  return { coreProviders, researchProviders };
}
