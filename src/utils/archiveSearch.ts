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
  type EnrichedLocalStory,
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
import type {
  GalleryItem,
  ModernResidentRecord,
  TerraceEpcOnlyRecord,
  TerraceSale,
} from '../data/types';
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
  matchesPreNormalizedTokens,
  matchesTokenInHaystack,
  normalizeQuery,
  normalizeSearchText,
  type StoryAdventureMetadata,
  TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT,
  tokenizeQuery,
} from './searchPredicates';

export type { StoryAdventureMetadata };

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

function createIndexedEntry(hit: ArchiveSearchHit, haystack: string): IndexedSearchEntry {
  return {
    hit,
    haystackLower: normalizeSearchText(haystack),
    titleLower: normalizeSearchText(hit.title),
    subtitleLower: normalizeSearchText(hit.subtitle),
  };
}

const INDEX_CHUNK_SIZE = 200;

interface SearchIndexBuildState {
  providers: IndexedProvider[];
  stepIndex: number;
  galleryItems: ManifestSearchItem[];
  galleryCursor: number;
  galleryEntries: IndexedSearchEntry[];
  sourceItems: (typeof SOURCES)[keyof typeof SOURCES][];
  sourceCursor: number;
  sourceEntries: IndexedSearchEntry[];
}

let cachedIndex: IndexedProvider[] | null = null;
let buildState: SearchIndexBuildState | null = null;

function createTerraceProvider(): IndexedProvider {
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
        return createIndexedEntry(
          {
            id: getTerraceBayRecordId(bay.displayLabel),
            section: buildNavSectionLabel('house', 'Terrace'),
            tab: 'terrace',
            title: `No. ${postalJoined} Leek Road`,
            subtitle: `${blockLabel} · Bay ${bay.bayIndexFromRiver} of 41`,
          },
          `No. ${postalJoined} ${bay.displayLabel} Leek Road ${blockLabel} Bay ${bay.bayIndexFromRiver} of 41 ${bay.isTarget ? 'target property 962' : ''} ${epcExtra} ${saleExtra} ${residentsExtra}`
        );
      }),
      createIndexedEntry(
        {
          id: TERRACE_PASSAGE_RECORD_ID,
          section: buildNavSectionLabel('house', 'Terrace'),
          tab: 'terrace',
          title: 'Central Passage (Between No. 978 & No. 980)',
          subtitle: 'Pedestrian passage dividing Southern (21 bays) & Northern (20 bays) blocks',
        },
        TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT
      ),
    ],
  };
}

function initBuildState(): SearchIndexBuildState {
  if (!buildState) {
    buildState = {
      providers: [],
      stepIndex: 0,
      galleryItems: imageManifest as ManifestSearchItem[],
      galleryCursor: 0,
      galleryEntries: [],
      sourceItems: Object.values(SOURCES),
      sourceCursor: 0,
      sourceEntries: [],
    };
  }
  return buildState;
}

/**
 * Advances incremental search-index construction by a single bounded unit of work
 * (one small provider or a slice of `INDEX_CHUNK_SIZE` items for large providers).
 * Returns `true` once the full index is built and cached.
 */
function advanceSearchIndexChunk(): boolean {
  if (cachedIndex) return true;
  const state = initBuildState();

  switch (state.stepIndex) {
    case 0:
      state.providers.push({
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
          return createIndexedEntry(
            {
              id: getStoryRecordId(story.id),
              section: buildNavSectionLabel('explore', 'Stories'),
              tab: 'explore',
              title: story.title,
              subtitle: `${story.era} · ${story.landmark.shortTitle}${audioSubtitle}`,
              story,
            },
            getStorySearchText(story, adventure, audioMeta.searchExtra)
          );
        }),
      });
      state.stepIndex += 1;
      return false;
    case 1:
      state.providers.push({
        id: 'walking-trails',
        section: buildNavSectionLabel('explore', 'Walking Trails'),
        tab: 'explore',
        overflowMode: 'section-filter',
        entries: [
          ...WALKTHROUGHS.filter((wt) => wt.kind === 'walking-trail' && wt.adventureId).map(
            (wt) => {
              const adventure = wt.adventureId ? ADVENTURE_BY_ID.get(wt.adventureId) : undefined;
              const stopTitles = wt.stops.map((s) => `${s.title} ${s.shortTitle}`).join(' ');
              const narratedStopCount = ENRICHED_LOCAL_STORIES.filter(
                (story) =>
                  story.adventureId === wt.adventureId && Boolean(AUDIO_TRACKS[`story:${story.id}`])
              ).length;
              const audioSubtitle = narratedStopCount > 0 ? ' · Audio narration' : '';
              const audioExtra = narratedStopCount > 0 ? AUDIO_NARRATION_KEYWORDS : '';
              return createIndexedEntry(
                {
                  id: `trail-${wt.id}`,
                  section: buildNavSectionLabel('explore', 'Walking Trails'),
                  tab: 'explore',
                  title: wt.title,
                  subtitle: `${wt.subtitle}${wt.durationLabel ? ` · ${wt.durationLabel}` : ''} · ${wt.stops.length} stops${audioSubtitle}`,
                  adventureId: wt.adventureId,
                },
                `${wt.title} ${wt.subtitle} ${adventure?.description ?? ''} ${wt.durationLabel ?? ''} ${stopTitles} walkthrough trail ${audioExtra}`
              );
            }
          ),
          createIndexedEntry(
            {
              id: 'family-stamp-book-heading',
              focusTargetId: 'family-stamp-book-heading',
              section: buildNavSectionLabel('explore', 'Walking Trails'),
              tab: 'explore',
              title: 'Explorer Passport — Family Walk Stamp Book',
              subtitle: 'Track spotted clues across walking adventures and guided map tours',
            },
            'Explorer Passport Family Walk Stamp Book passport stamp book clues spotted walking adventures guided map tours'
          ),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 2:
      state.providers.push({
        id: 'overview',
        section: buildNavSectionLabel('house', 'Overview'),
        tab: 'overview',
        overflowMode: 'section-filter',
        entries: [
          ...KEY_FACTS.map((fact) =>
            createIndexedEntry(
              {
                id: getOverviewFactId(fact.label),
                section: buildNavSectionLabel('house', 'Overview'),
                tab: 'overview',
                title: `${fact.label}: ${fact.value}`,
                subtitle: buildNavSectionLabel('house', 'Key Fact'),
              },
              `${fact.label} ${fact.value}`
            )
          ),
          ...AUDIT_CORRECTIONS.map((audit) =>
            createIndexedEntry(
              {
                id: getOverviewAuditId(audit.premise),
                section: buildNavSectionLabel('house', 'Overview'),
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
                section: buildNavSectionLabel('house', 'Overview'),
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
                section: buildNavSectionLabel('house', 'Overview'),
                tab: 'overview',
                title: video.title,
                subtitle: `${video.channel} · ${video.description}`,
              },
              `${video.title} ${video.channel} ${video.description}`
            )
          ),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 3:
      state.providers.push(createTerraceProvider());
      state.stepIndex += 1;
      return false;
    case 4:
      state.providers.push({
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
      });
      state.stepIndex += 1;
      return false;
    case 5:
      state.providers.push({
        id: 'residents',
        section: buildNavSectionLabel('house', 'Residents'),
        tab: 'residents',
        overflowMode: 'section-filter',
        entries: [
          ...RESIDENTS.map((r) =>
            createIndexedEntry(
              {
                id: getResidentRecordId(r.oldNo, r.name),
                section: buildNavSectionLabel('house', 'Residents'),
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
                section: buildNavSectionLabel('house', 'Residents'),
                tab: 'residents',
                title: `${r.modernHouseNo} Leek Road (Bay ${r.bayIndexFromRiver}) — ${r.name}`,
                subtitle: `${r.dates} · ${r.tradeOrRole}`,
              },
              `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.addressAsRecorded ?? ''} ${r.parish ?? ''} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`
            )
          ),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 6:
      state.providers.push({
        id: 'prices',
        section: buildNavSectionLabel('house', 'Sold Prices'),
        tab: 'prices',
        overflowMode: 'section-filter',
        entries: [
          ...SOLD_PRICES_962.map((record) =>
            createIndexedEntry(
              {
                id: getSoldPrice962RecordId(record.date),
                section: buildNavSectionLabel('house', 'Sold Prices'),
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
                section: buildNavSectionLabel('house', 'Sold Prices'),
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
                section: buildNavSectionLabel('house', 'Sold Prices'),
                tab: 'prices',
                title: `No. ${entry.houseNo} Leek Road (EPC-only · ${entry.area})`,
                subtitle: `EPC ${entry.epc} (${entry.epcRef}) · ${entry.notes}`,
              },
              `${entry.houseNo} Leek Road ${entry.area} ${entry.epc} ${entry.epcStatus} ${entry.epcValidUntil ?? ''} ${entry.wallConstruction ?? ''} ${entry.epcRef} ${entry.notes} epc-only`
            )
          ),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 7: {
      const end = Math.min(state.galleryCursor + INDEX_CHUNK_SIZE, state.galleryItems.length);
      for (let i = state.galleryCursor; i < end; i += 1) {
        const item = state.galleryItems[i];
        const linkedLandmarkTitles = LANDMARK_TITLES_BY_GALLERY_FILE.get(item.file);
        state.galleryEntries.push(
          createIndexedEntry(
            {
              id: `gallery-${item.file}`,
              section: 'Pictures',
              tab: 'gallery',
              title: item.caption,
              subtitle: `${item.category} · ${item.date}`,
              galleryFile: item.file,
            },
            getGallerySearchText(item, linkedLandmarkTitles)
          )
        );
      }
      state.galleryCursor = end;
      if (state.galleryCursor >= state.galleryItems.length) {
        state.providers.push({
          id: 'gallery',
          section: 'Pictures',
          tab: 'gallery',
          overflowMode: 'section-filter',
          entries: state.galleryEntries,
        });
        state.stepIndex += 1;
      }
      return false;
    }
    case 8:
      state.providers.push({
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
      });
      state.stepIndex += 1;
      return false;
    case 9:
      state.providers.push({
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
              getHistoricOverlaySearchText(layer)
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
              getGeologyWmsSearchText(wms)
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
              getHistoricAerialViewSearchText(view)
            )
          ),
          ...Object.values(LOCAL_MAP_PLATES).map((plate) =>
            createIndexedEntry(
              {
                id: `map-local-plate-${plate.layerId}`,
                section: 'Map',
                tab: 'map',
                title: plate.label,
                subtitle: `Local Map Plate · ${plate.imageFile}`,
                localPlateLayerId: plate.layerId,
              },
              getLocalMapPlateSearchText(plate)
            )
          ),
          ...ARCGIS_GEOJSON_OVERLAYS.map((overlay) =>
            createIndexedEntry(
              {
                id: `map-arcgis-${overlay.id}`,
                section: 'Map',
                tab: 'map',
                title: overlay.label,
                subtitle: `Live Vector Layer · ${overlay.shortLabel}`,
              },
              getArcGisOverlaySearchText(overlay)
            )
          ),
          ...CORRIDOR_HIGHLIGHTS.map((outline) =>
            createIndexedEntry(
              {
                id: `map-corridor-${outline.id}`,
                focusTargetId: '962-leek-road',
                section: 'Map',
                tab: 'map',
                title: outline.label,
                subtitle: 'Trent Terrace Corridor Footprint',
              },
              getCorridorHighlightSearchText(outline)
            )
          ),
        ],
      });
      state.providers.push({
        id: 'local-glossary',
        section: buildNavSectionLabel('explore', 'Local Glossary'),
        tab: 'explore',
        overflowMode: 'inline-expand',
        entries: LOCAL_GLOSSARY_TERMS.map((entry) => {
          const matchingStory = ENRICHED_LOCAL_STORIES.find((story) => {
            const text = `${story.title} ${story.hook} ${story.paragraphs.join(' ')}`;
            return entry.patterns.some((pattern) => pattern.test(text));
          });
          return createIndexedEntry(
            {
              id: `glossary-${entry.id}`,
              section: buildNavSectionLabel('explore', 'Local Glossary'),
              tab: 'explore',
              title: entry.term,
              subtitle: entry.plainEnglish,
              ...(matchingStory ? { story: matchingStory } : {}),
            },
            getGlossaryTermSearchText(entry)
          );
        }),
      });
      state.stepIndex += 1;
      return false;
    case 10:
      state.providers.push({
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
            return createIndexedEntry(
              {
                id: `walkthrough-${wt.id}`,
                section: 'Map · Guided Tours',
                tab: 'map',
                title: wt.title,
                subtitle: `Guided Tour · ${wt.stops.length} stops${audioSubtitle} · ${wt.subtitle}`,
                tourId: wt.guidedTourId,
                tourStep: 1,
              },
              `${wt.title} ${wt.shortTitle} ${wt.subtitle} guided tour walkthrough ${audioExtra}`
            );
          }),
          ...GUIDED_TOURS.flatMap((tour) => {
            const tourPrefix = `${tour.title} ${tour.shortTitle} ${tour.subtitle}`;
            return tour.stops.map((stop) => {
              const audioMeta = getAudioTrackMetadata(`guided:${tour.id}:${stop.id}`);
              const audioSubtitle = audioMeta.hasAudio
                ? ` · Audio${audioMeta.durationLabel ? ` (${audioMeta.durationLabel})` : ''}`
                : '';
              return createIndexedEntry(
                {
                  id: `tour-${tour.id}-${stop.id}`,
                  section: 'Map · Guided Tours',
                  tab: 'map',
                  title: `${tour.shortTitle} · Stop ${stop.stepNumber}: ${stop.title}`,
                  subtitle: `${stop.era}${audioSubtitle} · ${stop.layerNote}`,
                  tourId: tour.id,
                  tourStep: stop.stepNumber,
                },
                `${tourPrefix} ${stop.era} ${stop.title} ${stop.shortTitle} ${stop.narrative} ${stop.layerNote} ${audioMeta.searchExtra}`
              );
            });
          }),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 11:
      state.providers.push({
        id: 'checklist',
        section: buildNavSectionLabel('house', 'Checklist'),
        tab: 'checklist',
        overflowMode: 'section-filter',
        entries: CHECKLIST.map((item) =>
          createIndexedEntry(
            {
              id: getChecklistRecordId(item.id),
              section: buildNavSectionLabel('house', 'Checklist'),
              tab: 'checklist',
              title: item.title,
              subtitle: `${item.priority} · ${item.reference}`,
            },
            `${item.priority} ${item.title} ${item.reference} ${item.detail}`
          )
        ),
      });
      state.stepIndex += 1;
      return false;
    case 12:
      state.providers.push({
        id: 'unverified-leads',
        section: buildNavSectionLabel('house', 'Research Leads to Check'),
        tab: 'checklist',
        overflowMode: 'section-filter',
        entries: [
          ...UNCONFIRMED_LEADS.map((lead) =>
            createIndexedEntry(
              {
                id: getLeadRecordId(lead.id),
                section: buildNavSectionLabel('house', 'Research Leads to Check'),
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
                section: buildNavSectionLabel('house', 'Research Leads to Check'),
                tab: 'checklist',
                title: task.subject,
                subtitle: `Archive follow-up · ${task.repositoryCode} · ${task.archiveReference}`,
              },
              `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
            )
          ),
        ],
      });
      state.stepIndex += 1;
      return false;
    case 13:
      state.providers.push({
        id: 'excluded-homonyms',
        section: buildNavSectionLabel('house', 'Excluded Lookalike Places'),
        tab: 'checklist',
        overflowMode: 'section-filter',
        entries: EXCLUDED_HOMONYMS.map((homonym) =>
          createIndexedEntry(
            {
              id: getExcludedHomonymRecordId(homonym.name),
              section: buildNavSectionLabel('house', 'Excluded Lookalike Places'),
              tab: 'checklist',
              title: homonym.name,
              subtitle: `Excluded homonym · ${homonym.location}${homonym.postcode ? ` (${homonym.postcode})` : ''}`,
            },
            getExcludedHomonymSearchText(homonym)
          )
        ),
      });
      state.stepIndex += 1;
      return false;
    case 14:
      state.providers.push({
        id: 'secondary-leads',
        section: buildNavSectionLabel('house', 'Unverified Community Leads'),
        tab: 'checklist',
        overflowMode: 'section-filter',
        entries: SECONDARY_LEADS.map((lead) =>
          createIndexedEntry(
            {
              id: getSecondaryLeadRecordId(lead.id),
              section: buildNavSectionLabel('house', 'Unverified Community Leads'),
              tab: 'checklist',
              title: lead.sourceTitle,
              subtitle: `Unverified secondary lead · ${SECONDARY_LEAD_CATEGORY_LABELS[lead.sourceCategory]} · ${lead.localityTags.join(', ')}`,
            },
            getSecondaryLeadSearchText(lead)
          )
        ),
      });
      state.stepIndex += 1;
      return false;
    case 15: {
      const archiveSlotRecords = deriveArchiveSlots();
      state.providers.push({
        id: 'archival-transcriptions',
        section: buildNavSectionLabel('house', 'Archival Transcriptions'),
        tab: 'sources',
        overflowMode: 'inline-expand',
        entries: archiveSlotRecords.map((rec) =>
          createIndexedEntry(
            {
              id: `archive-slot-${rec.id}`,
              focusTargetId: getSourceRecordId(rec.sourceIds[0]),
              section: buildNavSectionLabel('house', 'Archival Transcriptions'),
              tab: 'sources',
              title: rec.archiveReference,
              subtitle: `${rec.repositoryCode} · ${rec.transcriptionText}`,
            },
            `${rec.id} ${rec.repositoryCode} ${rec.archiveReference} ${rec.sourceCitation} ${rec.transcriptionText} ${rec.notes ?? ''} ${rec.parish ?? ''} ${rec.addressAsRecorded ?? ''}`
          )
        ),
      });
      state.stepIndex += 1;
      return false;
    }
    default: {
      const end = Math.min(state.sourceCursor + INDEX_CHUNK_SIZE, state.sourceItems.length);
      for (let i = state.sourceCursor; i < end; i += 1) {
        const src = state.sourceItems[i];
        const ref = 'archiveRef' in src ? (src.archiveRef ?? '') : '';
        const accessNote = 'accessNote' in src ? (src.accessNote ?? '') : '';
        state.sourceEntries.push(
          createIndexedEntry(
            {
              id: getSourceRecordId(src.id),
              section: buildNavSectionLabel('house', 'Sources'),
              tab: 'sources',
              title: src.label,
              subtitle: `${src.repository}${ref ? ` · ${ref}` : ''}`,
            },
            `${src.id} ${src.label} ${src.repository} ${ref} ${src.sourceTier} ${accessNote}`
          )
        );
      }
      state.sourceCursor = end;
      if (state.sourceCursor >= state.sourceItems.length) {
        state.providers.push({
          id: 'archival-sources',
          section: buildNavSectionLabel('house', 'Sources'),
          tab: 'sources',
          overflowMode: 'section-filter',
          entries: state.sourceEntries,
        });
        cachedIndex = state.providers;
        buildState = null;
        return true;
      }
      return false;
    }
  }
}

function getSearchIndex(): IndexedProvider[] {
  if (cachedIndex) return cachedIndex;
  while (!advanceSearchIndexChunk()) {
    // Finish remaining chunks synchronously when a query arrives mid-warmup
  }
  return cachedIndex ?? [];
}

/**
 * Incrementally warms the search index. When given an `IdleDeadline`-like
 * budget object, processes bounded chunks while `timeRemaining() > 4` ms and
 * returns `false` if more slices remain; when called without a deadline,
 * finishes building synchronously and returns `true`.
 */
export function warmSearchIndex(deadline?: { timeRemaining: () => number }): boolean {
  if (cachedIndex) return true;
  if (!deadline) {
    getSearchIndex();
    return true;
  }
  let chunksRun = 0;
  while (!cachedIndex) {
    const done = advanceSearchIndexChunk();
    chunksRun += 1;
    if (done) return true;
    if (chunksRun >= 1 && deadline.timeRemaining() <= 4) {
      return false;
    }
  }
  return true;
}

const PROVIDER_TIE_PRIORITY: Readonly<Record<string, number>> = {
  overview: 15,
  terrace: 14,
  residents: 13,
  prices: 12,
  map: 11,
  gallery: 10,
  'then-and-now': 9,
  'guided-tours': 8,
  timeline: 7,
  stories: 6,
  'walking-trails': 5,
  checklist: 5,
  'unverified-leads': 4,
  'secondary-leads': 3,
  'excluded-homonyms': 2,
  'archival-transcriptions': 1,
  'archival-sources': 0,
};

function isWordCharCode(code: number): boolean {
  return (code >= 48 && code <= 57) || (code >= 97 && code <= 122);
}

function hasWholeWordOccurrence(text: string, needle: string): boolean {
  if (!needle) return false;
  let fromIndex = 0;
  while (fromIndex <= text.length - needle.length) {
    const idx = text.indexOf(needle, fromIndex);
    if (idx === -1) return false;
    const leftOk = idx === 0 || !isWordCharCode(text.charCodeAt(idx - 1));
    const rightIdx = idx + needle.length;
    const rightOk = rightIdx === text.length || !isWordCharCode(text.charCodeAt(rightIdx));
    if (leftOk && rightOk) return true;
    fromIndex = idx + 1;
  }
  return false;
}

function scoreEntryMatch(
  entry: IndexedSearchEntry,
  phrase: string,
  tokens: readonly string[],
  providerId: string
): number {
  let score = 0;
  const title = entry.titleLower;
  const subtitle = entry.subtitleLower;

  if (title === phrase) {
    score += 130;
  } else if (hasWholeWordOccurrence(title, phrase)) {
    score += 85;
  } else if (matchesTokenInHaystack(title, phrase)) {
    score += 65;
  } else if (tokens.length > 1 && matchesPreNormalizedTokens(title, tokens)) {
    score += 58;
  }

  let titleWholeWordTokens = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    if (hasWholeWordOccurrence(title, tokens[i])) {
      titleWholeWordTokens += 1;
    }
  }
  score += Math.min(titleWholeWordTokens * 12, 36);

  // Primary-entity bonuses so exact house numbers, postcodes, and resident names outrank mentions
  if (providerId === 'residents') {
    const rawTitle = entry.hit.title;
    const namePart = rawTitle.includes('— ')
      ? normalizeSearchText(rawTitle.slice(rawTitle.indexOf('— ') + 2))
      : title;
    if (
      hasWholeWordOccurrence(namePart, phrase) ||
      tokens.some((t) => hasWholeWordOccurrence(namePart, t))
    ) {
      score += 24;
    }
  } else if (providerId === 'terrace') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /^\d/.test(t))) {
      score += 26;
    }
  } else if (providerId === 'overview') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /\d/.test(t))) {
      score += 28;
    }
  } else if (providerId === 'prices') {
    if (titleWholeWordTokens > 0 && tokens.some((t) => /^\d/.test(t))) {
      score += 16;
    }
  }

  if (score === 0) {
    if (hasWholeWordOccurrence(subtitle, phrase)) {
      score += 40;
    } else if (matchesTokenInHaystack(subtitle, phrase)) {
      score += 32;
    } else if (tokens.length > 1 && matchesPreNormalizedTokens(subtitle, tokens)) {
      score += 26;
    } else {
      score += 12;
      if (tokens.every((t) => hasWholeWordOccurrence(entry.haystackLower, t))) {
        score += 6;
      }
    }
  }

  return score;
}

function searchIndexedProviderRanked(
  provider: IndexedProvider,
  phrase: string,
  tokens: readonly string[]
): { hits: ArchiveSearchHit[]; bestScore: number } {
  const scored: { hit: ArchiveSearchHit; score: number; order: number }[] = [];

  for (let i = 0; i < provider.entries.length; i += 1) {
    const entry = provider.entries[i];
    if (!matchesPreNormalizedTokens(entry.haystackLower, tokens)) continue;
    const score = scoreEntryMatch(entry, phrase, tokens, provider.id);
    scored.push({ hit: entry.hit, score, order: i });
  }

  if (scored.length === 0) {
    return { hits: [], bestScore: 0 };
  }

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return {
    hits: scored.map((s) => s.hit),
    bestScore: scored[0].score,
  };
}

const RESEARCH_NOTE_PROVIDER_IDS: ReadonlySet<string> = new Set([
  'unverified-leads',
  'excluded-homonyms',
  'secondary-leads',
]);

export interface ArchiveSearchOptions {
  includeResearchNotes?: boolean;
}

export function countHiddenResearchHits(rawQuery: string): number {
  const q = normalizeQuery(rawQuery);
  if (!q) return 0;
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return 0;

  const index = getSearchIndex();
  let count = 0;
  for (let i = 0; i < index.length; i += 1) {
    const provider = index[i];
    if (!RESEARCH_NOTE_PROVIDER_IDS.has(provider.id)) continue;
    for (let j = 0; j < provider.entries.length; j += 1) {
      if (matchesPreNormalizedTokens(provider.entries[j].haystackLower, tokens)) {
        count += 1;
      }
    }
  }
  return count;
}

export function searchArchive(
  rawQuery: string,
  options?: ArchiveSearchOptions
): ArchiveSearchGroup[] {
  const includeResearchNotes = options?.includeResearchNotes ?? false;
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return [];

  const index = getSearchIndex();
  const scoredGroups: {
    group: ArchiveSearchGroup;
    bestScore: number;
    tiePriority: number;
    order: number;
  }[] = [];

  for (let i = 0; i < index.length; i += 1) {
    const provider = index[i];
    if (!includeResearchNotes && RESEARCH_NOTE_PROVIDER_IDS.has(provider.id)) continue;
    const { hits, bestScore } = searchIndexedProviderRanked(provider, q, tokens);
    if (hits.length > 0) {
      scoredGroups.push({
        group: {
          providerId: provider.id,
          section: provider.section,
          tab: provider.tab,
          overflowMode: provider.overflowMode,
          hits,
        },
        bestScore,
        tiePriority: PROVIDER_TIE_PRIORITY[provider.id] ?? 0,
        order: i,
      });
    }
  }

  scoredGroups.sort(
    (a, b) => b.bestScore - a.bestScore || b.tiePriority - a.tiePriority || a.order - b.order
  );

  return scoredGroups.map((item) => item.group);
}
