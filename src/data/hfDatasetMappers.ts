import type { ArchivalDataset, TranscriptionRecord } from './deriveHistory';
import { EXCLUDED_HOMONYM_REGEX, isModernPersonalBankruptcy } from './homonymExclusions';
import type { LocalGlossaryTerm } from './localGlossary';
import type { LocalStory, WalkingAdventure } from './localStories';
import type {
  ArcGisGeoJsonOverlay,
  BgsBoreholeRecord,
  GeologyWmsOverlay,
  GuidedTour,
  HistoricAerialView,
  HistoricOverlayLayer,
  LocalMapPlate,
  MapBaseLayer,
  MapLandmark,
  StatutoryHeritageRecord,
  TerraceCorridorOutline,
} from './mapData';
import type { OverviewContextItem } from './overviewData';
import { buildWaybackUrl, getSourceArchiveById } from './sourceArchives';
import type { SourceRecord } from './sources';
import type { StoryThemeDefinition } from './storyThemes';
import type { TerraceBay } from './terraceLedger';
import type {
  SpatialLandmarkPin,
  TimelineEraFilter,
  TimelineSpatialLayer,
} from './timelineSpatialLayers';
import type {
  AuditCorrection,
  ComparisonPair,
  KeyFact,
  SoldPriceRecord,
  TerraceEpcOnlyRecord,
  TerraceSale,
  TimelineEvent,
  VideoLink,
} from './types';
import type { Walkthrough } from './walkthroughs';

interface ImageManifestRecord {
  file: string;
  caption: string;
  alt: string;
  category: string;
  source: string;
  sourceId?: string;
  archiveRef?: string;
  date: string;
  creator: string;
  license: string;
  licenseUrl?: string;
  sourceUrl?: string;
  linkageScope?: string;
}

export interface AudioManifestJson {
  version: number;
  voices: Record<string, { id: string; label: string; engine: string }>;
  tracks: Record<
    string,
    Record<
      string,
      {
        src: string;
        durationSec: number;
        segments: Array<{ startSec: number; endSec: number }>;
        revision?: number;
        bytes?: number;
      }
    >
  >;
}

export interface AudioNarrationScriptsJson {
  version: number;
  tracks: Record<
    string,
    {
      slug: string;
      segments: readonly string[];
    }
  >;
}

export const HF_EXPORT_SPLIT_FILES = [
  'terrace_ledger.jsonl',
  'timeline.jsonl',
  'residents.jsonl',
  'sources.jsonl',
  'landmarks.jsonl',
  'prices.jsonl',
  'guided_tour.jsonl',
  'image_manifest.jsonl',
  'local_stories.jsonl',
  'walking_adventures.jsonl',
  'archival_catalogue.jsonl',
  'excluded_homonyms.jsonl',
  'archives.jsonl',
  'follow_up_tasks.jsonl',
  'bgs_boreholes.jsonl',
  'statutory_heritage.jsonl',
  'comparison_pairs.jsonl',
  'timeline_spatial_layers.jsonl',
  'historic_aerial_views.jsonl',
  'videos.jsonl',
  'walkthroughs.jsonl',
  'map_layers.jsonl',
  'key_facts.jsonl',
  'audit_corrections.jsonl',
  'audio_manifest.jsonl',
  'arcgis_geojson_overlays.jsonl',
  'corridor_highlights.jsonl',
  'local_glossary_terms.jsonl',
  'overview_context_items.jsonl',
  'audio_narration_scripts.jsonl',
  'story_themes.jsonl',
] as const;

export const HF_EXPORT_ALLOWED_FILES = [
  ...HF_EXPORT_SPLIT_FILES,
  'README.md',
  'SHA256SUMS.txt',
] as const;

function parseGbpAmount(rawPrice: string): number {
  const match = rawPrice.match(/£\s*([\d,]+)/);
  if (!match) {
    throw new Error(`Unable to parse GBP amount from "${rawPrice}"`);
  }
  const parsed = Number.parseInt(match[1].replace(/,/g, ''), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid GBP amount parsed from "${rawPrice}"`);
  }
  return parsed;
}

function splitTerraceSaleLatest(latest: string): {
  date: string;
  priceDisplay: string;
  priceGbp: number;
} {
  const match = latest.trim().match(/^(.+?)\s*\((£[\d,]+)\)$/);
  if (!match) {
    throw new Error(`Unable to split TerraceSale.latest "${latest}" into date and GBP price`);
  }
  const date = match[1].trim();
  const priceDisplay = match[2].trim();
  return {
    date,
    priceDisplay,
    priceGbp: parseGbpAmount(priceDisplay),
  };
}

function isVerifiedResidentRecord(rec: TranscriptionRecord): boolean {
  if (
    rec.recordType !== 'resident_attestation' ||
    rec.transcriptionStatus !== 'verified' ||
    rec.evidenceConfidence !== 'verified' ||
    !rec.resident ||
    (!rec.historicAddress && !rec.modernAddress)
  ) {
    return false;
  }
  const combined = `${rec.historicAddress?.addressAsRecorded ?? ''} ${rec.historicAddress?.postcode ?? ''} ${rec.modernAddress?.addressAsRecorded ?? ''} ${rec.modernAddress?.postcode ?? ''} ${rec.transcriptionText ?? ''} ${rec.resident.biography ?? ''}`;
  return !EXCLUDED_HOMONYM_REGEX.test(combined) && !isModernPersonalBankruptcy(combined);
}

function isVerifiedArchiveSlotRecord(rec: TranscriptionRecord): boolean {
  if (
    rec.recordType !== 'archive_slot' ||
    rec.transcriptionStatus !== 'verified' ||
    rec.evidenceConfidence !== 'verified'
  ) {
    return false;
  }
  const combined = `${rec.archiveReference ?? ''} ${rec.sourceCitation ?? ''} ${rec.transcriptionText ?? ''} ${rec.notes ?? ''}`;
  return !EXCLUDED_HOMONYM_REGEX.test(combined) && !isModernPersonalBankruptcy(combined);
}

export function mapTerraceLedgerRows(
  bays: readonly TerraceBay[],
  terraceEvidence: Readonly<Record<string, readonly string[]>> = {}
) {
  const allTerraceEvidenceFiles = Array.from(new Set(Object.values(terraceEvidence).flat()));
  const sharedCoreFiles = Array.from(
    new Set([...(terraceEvidence.geometry ?? []), ...(terraceEvidence.elevation ?? [])])
  );
  return bays.map((bay) => {
    const bayMatches = new Set<string>();
    if (bay.isTarget) {
      for (const file of sharedCoreFiles) bayMatches.add(file);
    }
    for (const addr of bay.postalAddresses) {
      const houseNum = addr.replace(/[^0-9a-z]/gi, '').toLowerCase();
      if (!houseNum) continue;
      const re = new RegExp(`(?:^|_)${houseNum}(?:_|\\.)`, 'i');
      for (const file of allTerraceEvidenceFiles) {
        if (re.test(file)) bayMatches.add(file);
      }
    }
    return {
      bay_index_from_river: bay.bayIndexFromRiver,
      block: bay.block,
      position_from_passage: bay.positionFromPassage,
      display_label: bay.displayLabel,
      postal_addresses: bay.postalAddresses,
      is_target: Boolean(bay.isTarget),
      is_highlighted: Boolean(bay.isHighlighted),
      numbering_bridge_status: bay.numberingBridge.status,
      numbering_bridge_detail:
        bay.numberingBridge.status === 'proven'
          ? `${bay.numberingBridge.pre1950sNumber} (${bay.numberingBridge.primaryArchiveRef})`
          : bay.numberingBridge.reason,
      evidence_image_files: Array.from(bayMatches),
      source_ids:
        bay.numberingBridge.status === 'proven'
          ? [bay.numberingBridge.sourceId]
          : bay.numberingBridge.pendingSources,
    };
  });
}

export function mapTimelineRows(
  events: readonly TimelineEvent[],
  timelineEvidence: Readonly<Record<string, readonly string[]>> = {}
) {
  return events.map((ev, index) => ({
    order: index + 1,
    id: ev.id,
    year: ev.year,
    era: ev.era,
    title: ev.title,
    detail: ev.detail,
    landmark_id: ev.landmarkId ?? null,
    evidence_image_files: [...(timelineEvidence[ev.id] ?? [])],
    source_ids: ev.sourceIds,
  }));
}

export function mapResidentRows(
  dataset: ArchivalDataset,
  residentEvidence: Readonly<Record<string, readonly string[]>> = {}
) {
  return dataset.transcriptions
    .filter(isVerifiedResidentRecord)
    .sort((a, b) => {
      const aOrder =
        a.historicAddress?.numericOrder ?? 1000 + (a.modernAddress?.bayIndexFromRiver ?? 0);
      const bOrder =
        b.historicAddress?.numericOrder ?? 1000 + (b.modernAddress?.bayIndexFromRiver ?? 0);
      return aOrder - bOrder;
    })
    .map((rec) => {
      const oldNo = rec.historicAddress?.pre1950sNumber ?? null;
      const evidenceFiles = oldNo ? [...(residentEvidence[oldNo] ?? [])] : [];
      return {
        id: rec.id,
        era_group: rec.modernAddress ? 'post_1950s' : 'pre_1950s',
        repository_code: rec.repositoryCode,
        transcription_status: rec.transcriptionStatus,
        evidence_confidence: rec.evidenceConfidence,
        old_trent_terrace_no: oldNo,
        numeric_order: rec.historicAddress?.numericOrder ?? null,
        modern_house_no: rec.modernAddress?.modernHouseNo ?? null,
        bay_index_from_river: rec.modernAddress?.bayIndexFromRiver ?? null,
        address_as_recorded:
          rec.historicAddress?.addressAsRecorded ?? rec.modernAddress?.addressAsRecorded ?? null,
        parish: rec.historicAddress?.parish ?? rec.modernAddress?.parish ?? null,
        postcode: rec.historicAddress?.postcode ?? rec.modernAddress?.postcode ?? null,
        name: rec.resident?.name ?? null,
        surname_variants: [...(rec.resident?.surnameVariants ?? [])],
        dates: rec.resident?.attestedDateDisplay ?? null,
        earliest_attested: rec.resident?.earliestAttested ?? null,
        latest_attested: rec.resident?.latestAttested ?? null,
        trade_or_role: rec.resident?.tradeOrRole ?? null,
        biography: rec.resident?.biography ?? null,
        highlight: rec.resident?.highlight ?? null,
        transcription_text: rec.transcriptionText ?? null,
        archive_reference: rec.archiveReference ?? null,
        source_citation: rec.sourceCitation ?? null,
        source_url: rec.sourceUrl ?? null,
        evidence_image_files: evidenceFiles,
        source_ids: rec.sourceIds ?? [],
      };
    });
}

export function mapSourceRows(sources: Record<string, SourceRecord>) {
  return Object.values(sources).map((src) => {
    const archive = getSourceArchiveById(src.id);
    const captured =
      archive.status === 'captured' && src.url
        ? {
            archivedUrl: buildWaybackUrl(archive.timestamp, src.url),
            capturedAt: archive.capturedAt,
          }
        : undefined;
    return {
      id: src.id,
      label: src.label,
      repository: src.repository,
      source_tier: src.sourceTier,
      archive_ref: src.archiveRef ?? null,
      url: src.url ?? null,
      archive_status: archive.status,
      archive_exempt_reason: archive.status === 'exempt' ? archive.reason : null,
      archived_url: captured?.archivedUrl ?? null,
      archived_at: captured?.capturedAt ?? null,
      access_note: src.accessNote ?? null,
    };
  });
}

export function mapLandmarkRows(
  landmarks: readonly MapLandmark[],
  manifestByFile: ReadonlyMap<string, ImageManifestRecord>
) {
  return landmarks.map((lm) => {
    const meta = manifestByFile.get(lm.imageFile);
    return {
      id: lm.id,
      title: lm.title,
      short_title: lm.shortTitle,
      category: lm.category,
      is_core_landmark: lm.isCoreLandmark,
      is_target: Boolean(lm.isTarget),
      lat: lm.lat,
      lon: lm.lon,
      os_grid_ref: lm.gridRef,
      os_grid_square: lm.gridSquare,
      era: lm.era,
      summary: lm.summary,
      secondary_image_files: [...(lm.secondaryImageFiles ?? [])],
      source_ids: lm.sourceIds,
      linked_image_metadata: meta
        ? {
            file_id: meta.file,
            caption: meta.caption,
            alt: meta.alt,
            category: meta.category,
            source: meta.source,
            source_id: meta.sourceId ?? null,
            date: meta.date,
            creator: meta.creator,
            license: meta.license,
            license_url: meta.licenseUrl ?? null,
            archive_ref: meta.archiveRef ?? null,
            source_url: meta.sourceUrl ?? null,
            linkage_scope: meta.linkageScope ?? null,
          }
        : null,
    };
  });
}

interface HfPriceRow {
  scope: '962_leek_road' | 'terrace_comparable' | 'terrace_epc_only';
  house_no: string;
  is_target: boolean;
  date: string | null;
  earliest_sale: string | null;
  price_display: string | null;
  price_gbp: number | null;
  type: string;
  tenure: string | null;
  epc_rating: string | null;
  epc_status: string | null;
  epc_valid_until: string | null;
  wall_construction: string | null;
  epc_ref: string | null;
  floor_area: string | null;
  notes: string | null;
  source_ids: string[];
}

export function mapPriceRows(
  soldPrices962: readonly SoldPriceRecord[],
  terraceSales: readonly TerraceSale[],
  terraceEpcOnly: readonly TerraceEpcOnlyRecord[] = []
): HfPriceRow[] {
  const targetRows: HfPriceRow[] = soldPrices962.map((sale) => ({
    scope: '962_leek_road',
    house_no: '962',
    is_target: true,
    date: sale.date,
    earliest_sale: null,
    price_display: sale.price,
    price_gbp: parseGbpAmount(sale.price),
    type: 'Terraced',
    tenure: 'Freehold',
    epc_rating: null,
    epc_status: null,
    epc_valid_until: null,
    wall_construction: null,
    epc_ref: null,
    floor_area: null,
    notes: sale.note,
    source_ids: [...sale.sourceIds],
  }));

  const comparableRows: HfPriceRow[] = terraceSales.map((row) => {
    const parsedLatest = splitTerraceSaleLatest(row.latest);
    return {
      scope: 'terrace_comparable',
      house_no: row.houseNo,
      is_target: Boolean(row.isTarget),
      date: parsedLatest.date,
      earliest_sale: row.earliest,
      price_display: parsedLatest.priceDisplay,
      price_gbp: parsedLatest.priceGbp,
      type: 'Terraced',
      tenure: null,
      epc_rating: row.epc,
      epc_status: row.epcStatus ?? null,
      epc_valid_until: row.epcValidUntil ?? null,
      wall_construction: null,
      epc_ref: null,
      floor_area: row.area,
      notes: row.notes || null,
      source_ids: [...row.sourceIds],
    };
  });

  const epcOnlyRows: HfPriceRow[] = terraceEpcOnly.map((row) => ({
    scope: 'terrace_epc_only',
    house_no: row.houseNo,
    is_target: false,
    date: null,
    earliest_sale: null,
    price_display: null,
    price_gbp: null,
    type: 'Terraced',
    tenure: null,
    epc_rating: row.epc,
    epc_status: row.epcStatus,
    epc_valid_until: row.epcValidUntil ?? null,
    wall_construction: row.wallConstruction ?? null,
    epc_ref: row.epcRef ?? null,
    floor_area: row.area,
    notes: row.notes || null,
    source_ids: [...row.sourceIds],
  }));

  return [...targetRows, ...comparableRows, ...epcOnlyRows];
}

export function mapGuidedTourRows(
  tours: readonly GuidedTour[],
  landmarksById: ReadonlyMap<string, Pick<MapLandmark, 'lat' | 'lon'>> = new Map()
) {
  return tours.flatMap((tour) =>
    tour.stops.map((stop) => {
      const landmark = landmarksById.get(stop.landmarkId);
      return {
        tour_id: tour.id,
        tour_title: tour.title,
        tour_short_title: tour.shortTitle,
        tour_subtitle: tour.subtitle,
        route_color: tour.routeColor,
        route_dashed: Boolean(tour.routeDashed),
        step_number: stop.stepNumber,
        id: stop.id,
        era: stop.era,
        title: stop.title,
        short_title: stop.shortTitle,
        landmark_id: stop.landmarkId,
        lat: landmark?.lat ?? null,
        lon: landmark?.lon ?? null,
        zoom: stop.zoom,
        base_layer_id: stop.baseLayerId,
        historic_layer_id: stop.historicLayerId,
        historic_opacity: stop.historicOpacity,
        active_wms_ids: stop.activeWmsIds ?? [],
        show_terrace_outline: Boolean(stop.showTerraceOutline),
        narrative: stop.narrative,
        layer_note: stop.layerNote,
        image_files: stop.imageFiles ?? [],
        source_ids: stop.sourceIds ?? [],
      };
    })
  );
}

export function mapImageManifestRows(manifest: readonly ImageManifestRecord[]) {
  return manifest.map((entry) => ({
    file_id: entry.file,
    caption: entry.caption,
    alt: entry.alt,
    category: entry.category,
    source: entry.source,
    source_id: entry.sourceId ?? null,
    archive_ref: entry.archiveRef ?? null,
    date: entry.date,
    creator: entry.creator,
    license: entry.license,
    license_url: entry.licenseUrl ?? null,
    source_url: entry.sourceUrl ?? null,
    linkage_scope: entry.linkageScope ?? null,
  }));
}

export function mapLocalStoryRows(
  stories: readonly LocalStory[],
  inlinePhotosByStory: Readonly<Record<string, readonly { file: string }[]>> = {}
) {
  return stories.map((story, index) => {
    const inlineFiles = Array.from(
      new Set((inlinePhotosByStory[story.id] ?? []).map((cue) => cue.file).filter(Boolean))
    );
    return {
      order: index + 1,
      id: story.id,
      title: story.title,
      hook: story.hook,
      adventure_id: story.adventureId,
      route_tier: story.routeTier ?? null,
      theme_ids: [...(story.themeIds ?? [])],
      timeline_eras: [...(story.timelineEras ?? [])],
      era: story.era,
      landmark_id: story.landmarkId,
      hero_image_file: story.heroImageFile,
      gallery_image_files: inlineFiles,
      gallery_query: story.galleryQuery ?? null,
      tone: story.tone ?? null,
      paragraphs: story.paragraphs,
      spot_today: story.spotToday,
      did_you_know: story.didYouKnow,
      open_questions: (story.openQuestions ?? []).map(({ question, clue }) => ({
        question,
        ...(clue ? { clue } : {}),
      })),
      matched_films: (story.matchedFilms ?? []).map((film) => ({
        kind: film.kind,
        title: film.title,
        match_note: film.matchNote,
        youtube_id: film.kind === 'youtube' ? film.youtubeId : null,
        channel: film.kind === 'youtube' ? (film.channel ?? null) : null,
        start_seconds: film.kind === 'youtube' ? (film.startSeconds ?? null) : null,
        archive: film.kind === 'archive' ? film.archive : null,
        year: film.kind === 'archive' ? (film.year ?? null) : null,
        url: film.kind === 'archive' ? film.url : null,
        still_image_file: film.kind === 'archive' ? (film.stillImageFile ?? null) : null,
      })),
      source_ids: story.sourceIds,
    };
  });
}

export function mapWalkingAdventureRows(adventures: readonly WalkingAdventure[]) {
  return adventures.map((adventure, index) => ({
    order: index + 1,
    id: adventure.id,
    title: adventure.title,
    short_title: adventure.shortTitle,
    subtitle: adventure.subtitle,
    duration_label: adventure.durationLabel,
    accent_color: adventure.accentColor,
    hero_image_file: adventure.heroImageFile,
    description: adventure.description,
  }));
}

function normalizeArchiveSourceUrl(rawUrl?: string): string | null {
  if (!rawUrl?.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = '';
    parsed.hostname = parsed.hostname.toLowerCase();
    parsed.pathname = parsed.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const sortedParams = [...parsed.searchParams.entries()]
      .filter(([k]) => Boolean(k))
      .sort(([a], [b]) => a.localeCompare(b));
    parsed.search = '';
    for (const [k, v] of sortedParams) {
      parsed.searchParams.append(k.toLowerCase(), v);
    }
    return parsed.toString();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

const INTERNAL_LEAD_ID_PATTERN = /\b(?:\(?lead_[a-z0-9_]+\)?)\b/gi;

function scrubInternalLeadIdTokens(text: string): string {
  return text
    .replace(/\s*\(lead_[a-z0-9_]+\)/gi, '')
    .replace(INTERNAL_LEAD_ID_PATTERN, '[quarantined internal lead]')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function mapArchivalCatalogueRows(dataset: ArchivalDataset) {
  const quarantinedUrls = new Set(
    dataset.transcriptions
      .filter((rec) => rec.recordType === 'unconfirmed_lead')
      .map((rec) => normalizeArchiveSourceUrl(rec.sourceUrl))
      .filter((u): u is string => Boolean(u))
  );

  return dataset.transcriptions
    .filter((rec) => {
      if (!isVerifiedArchiveSlotRecord(rec)) return false;
      const normUrl = normalizeArchiveSourceUrl(rec.sourceUrl);
      if (normUrl && quarantinedUrls.has(normUrl)) return false;
      return true;
    })
    .map((rec) => ({
      id: rec.id,
      record_type: rec.recordType,
      repository_code: rec.repositoryCode,
      archive_reference: rec.archiveReference,
      transcription_status: rec.transcriptionStatus,
      evidence_confidence: rec.evidenceConfidence,
      source_citation: rec.sourceCitation,
      source_url: rec.sourceUrl ?? null,
      source_ids: rec.sourceIds ?? [],
      transcription_text: rec.transcriptionText ?? null,
      notes: rec.notes ? scrubInternalLeadIdTokens(rec.notes) : null,
      related_archive_id: rec.relatedArchiveId ?? null,
    }));
}

export function mapExcludedHomonymRows(dataset: ArchivalDataset) {
  const entries = dataset.excludedHomonyms ?? [];
  return entries.map((entry, index) => ({
    order: index + 1,
    name: entry.name,
    location: entry.location,
    postcode: entry.postcode,
    reason: scrubInternalLeadIdTokens(entry.reason),
  }));
}

export function mapArchiveRows(dataset: ArchivalDataset) {
  return dataset.archives.map((arch, index) => ({
    order: index + 1,
    id: arch.id,
    priority: arch.priority,
    title: arch.title,
    repository_code: arch.repositoryCode,
    archive_reference: arch.archiveReference,
    archive_references: arch.archiveReferences ?? [],
    detail: arch.detail,
    transcription_status: arch.transcriptionStatus,
    evidence_confidence: arch.evidenceConfidence,
    source_citation: arch.sourceCitation,
    source_url: arch.sourceUrl ?? null,
    provides_numbering_bridge: Boolean(arch.providesNumberingBridge),
    expected_fields: arch.expectedFields ?? [],
    source_ids: arch.sourceIds ?? [],
  }));
}

export function mapFollowUpTaskRows(dataset: ArchivalDataset) {
  const tasks = dataset.followUpTasks ?? [];
  return tasks.map((task, index) => ({
    order: index + 1,
    id: task.id,
    subject: task.subject,
    related_old_no: task.relatedOldNo ?? null,
    repository_code: task.repositoryCode,
    archive_reference: task.archiveReference,
    transcription_status: task.transcriptionStatus,
    evidence_confidence: task.evidenceConfidence,
    source_citation: task.sourceCitation,
    source_url: task.sourceUrl ?? null,
    notes: task.notes,
    source_ids: task.sourceIds ?? [],
  }));
}

export function mapBgsBoreholeRows(boreholes: readonly BgsBoreholeRecord[]) {
  return boreholes.map((bh, index) => ({
    order: index + 1,
    id: bh.id,
    series: bh.series,
    year: bh.year,
    location: bh.location,
    lat: bh.lat,
    lon: bh.lon,
    depth_label: bh.depthLabel,
    depth_recorded: bh.depthRecorded,
    scan_url: bh.scanUrl ?? null,
    access_note: bh.accessNote,
    landmark_id: bh.landmarkId,
    source_id: bh.sourceId,
  }));
}

export function mapStatutoryHeritageRows(records: readonly StatutoryHeritageRecord[]) {
  return records.map((rec, index) => ({
    order: index + 1,
    id: rec.id,
    designation: rec.designation,
    reference: rec.reference,
    name: rec.name,
    lat: rec.lat,
    lon: rec.lon,
    distance_note: rec.distanceNote,
    designated_date: rec.designatedDate ?? null,
    authority: rec.authority,
    url: rec.url,
    landmark_id: rec.landmarkId ?? null,
    source_id: rec.sourceId,
  }));
}

export function mapComparisonPairRows(pairs: readonly ComparisonPair[]) {
  return pairs.map((pair, index) => ({
    order: index + 1,
    id: pair.id,
    title: pair.title,
    short_label: pair.shortLabel,
    location: pair.location,
    before_file: pair.beforeFile,
    after_file: pair.afterFile,
    before_label: pair.beforeLabel,
    after_label: pair.afterLabel,
    notes: pair.notes,
    landmark_id: pair.landmarkId ?? null,
    timeline_event_id: pair.timelineEventId ?? null,
    story_id: pair.storyId ?? null,
    source_ids: [...pair.sourceIds],
    alternate_before_files: [...(pair.alternates?.before ?? [])],
    alternate_after_files: [...(pair.alternates?.after ?? [])],
  }));
}

function mapSpatialPin(pin: SpatialLandmarkPin) {
  return {
    landmark_id: pin.landmarkId,
    label: pin.label,
    x_percent: pin.xPercent,
    y_percent: pin.yPercent,
    label_placement: pin.labelPlacement ?? null,
  };
}

function mapSpatialHandoff(
  handoff: Partial<TimelineSpatialLayer['mapHandoff']>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (handoff.base !== undefined) out.base = handoff.base;
  if (handoff.historic !== undefined) out.historic = handoff.historic;
  if (handoff.wms !== undefined) out.wms = [...handoff.wms];
  if (handoff.showAerialViews !== undefined) out.show_aerial_views = handoff.showAerialViews;
  if (handoff.opacity !== undefined) out.opacity = handoff.opacity;
  return out;
}

export function mapTimelineSpatialLayerRows(
  layers: Readonly<Record<TimelineEraFilter, TimelineSpatialLayer>>
) {
  return Object.values(layers).map((layer, index) => ({
    order: index + 1,
    era: layer.era,
    heading: layer.heading,
    map_file: layer.mapFile,
    map_label: layer.mapLabel,
    alternate_map_files: [...layer.alternateMapFiles],
    summary: layer.summary,
    era_plate_files: [...layer.eraPlateFiles],
    plate_coverage_by_file: layer.plateCoverageByFile ?? null,
    map_handoff: layer.mapHandoff ? mapSpatialHandoff(layer.mapHandoff) : null,
    map_handoff_by_file: layer.mapHandoffByFile
      ? Object.fromEntries(
          Object.entries(layer.mapHandoffByFile).map(([file, handoff]) => [
            file,
            mapSpatialHandoff(handoff),
          ])
        )
      : null,
    pins_by_map_file: layer.pinsByMapFile
      ? Object.fromEntries(
          Object.entries(layer.pinsByMapFile).map(([file, pins]) => [file, pins.map(mapSpatialPin)])
        )
      : null,
    landmarks: layer.landmarks.map(mapSpatialPin),
  }));
}

export function mapHistoricAerialViewRows(views: readonly HistoricAerialView[]) {
  return views.map((view, index) => ({
    order: index + 1,
    id: view.id,
    archive_ref: view.archiveRef,
    year: view.year,
    title: view.title,
    view_direction: view.viewDirection,
    lat: view.lat,
    lon: view.lon,
    image_file: view.imageFile,
    source_id: view.sourceId,
  }));
}

export function mapVideoRows(videos: readonly VideoLink[]) {
  return videos.map((video, index) => ({
    order: index + 1,
    title: video.title,
    channel: video.channel,
    url: video.url,
    description: video.description,
    source_ids: [...video.sourceIds],
  }));
}

export function mapWalkthroughRows(walkthroughs: readonly Walkthrough[]) {
  let rowOrder = 0;
  return walkthroughs.flatMap((wt) =>
    wt.stops.map((stop, stopIdx) => {
      rowOrder += 1;
      return {
        order: rowOrder,
        walkthrough_id: wt.id,
        kind: wt.kind,
        walkthrough_title: wt.title,
        walkthrough_short_title: wt.shortTitle,
        subtitle: wt.subtitle,
        accent_color: wt.accentColor,
        route_dashed: Boolean(wt.routeDashed),
        duration_label: wt.durationLabel ?? null,
        adventure_id: wt.adventureId ?? null,
        guided_tour_id: wt.guidedTourId ?? null,
        stop_order: stopIdx + 1,
        stop_id: stop.id,
        stamp_id: stop.stampId,
        landmark_id: stop.landmarkId,
        title: stop.title,
        short_title: stop.shortTitle,
        era: stop.era,
        lat: stop.lat,
        lon: stop.lon,
        story_id: stop.story?.id ?? null,
        tour_stop_id: stop.tourStop?.id ?? null,
      };
    })
  );
}

export function mapMapLayerRows(
  localMapPlates: Readonly<Record<string, LocalMapPlate>>,
  historicOverlays: readonly HistoricOverlayLayer[],
  geologyWmsOverlays: readonly GeologyWmsOverlay[],
  baseLayers: readonly MapBaseLayer[] = []
) {
  const baseLayerById = new Map(baseLayers.map((bl) => [bl.id, bl]));
  let order = 0;
  const rows: Array<Record<string, unknown>> = [];

  for (const overlay of historicOverlays) {
    order += 1;
    const plate = localMapPlates[overlay.id];
    rows.push({
      order,
      layer_kind: 'historic_overlay',
      id: overlay.id,
      label: overlay.label,
      short_label: overlay.shortLabel,
      era: overlay.era,
      description: overlay.description,
      tile_url: overlay.url ?? null,
      wms_url: null,
      wms_layers: null,
      wms_version: null,
      tms: Boolean(overlay.tms),
      max_zoom: overlay.maxZoom,
      max_native_zoom: overlay.maxNativeZoom,
      legend_color: null,
      default_opacity: null,
      local_plate_file: plate?.imageFile ?? null,
      bounds: plate?.bounds ?? null,
      sheet_mode: plate?.sheetMode ?? null,
      sheets:
        plate?.sheets?.map((sheet) => ({
          image_file: sheet.imageFile,
          label: sheet.label,
          bounds: sheet.bounds,
        })) ?? [],
      attribution: overlay.attribution,
    });
  }

  for (const wms of geologyWmsOverlays) {
    order += 1;
    rows.push({
      order,
      layer_kind: 'geology_wms',
      id: wms.id,
      label: wms.label,
      short_label: wms.shortLabel,
      era: null,
      description: wms.description,
      tile_url: null,
      wms_url: wms.wmsUrl,
      wms_layers: wms.layers,
      wms_version: wms.version ?? null,
      tms: false,
      max_zoom: null,
      max_native_zoom: null,
      legend_color: wms.legendColor,
      default_opacity: wms.defaultOpacity,
      local_plate_file: null,
      bounds: null,
      sheet_mode: null,
      sheets: [],
      attribution: wms.attribution,
    });
  }

  const historicIds = new Set<string>(historicOverlays.map((o) => o.id));
  for (const plate of Object.values(localMapPlates)) {
    if (historicIds.has(plate.layerId)) continue;
    const baseLayer = baseLayerById.get(plate.layerId as MapBaseLayer['id']);
    order += 1;
    rows.push({
      order,
      layer_kind: 'local_base_plate',
      id: plate.layerId,
      label: baseLayer?.label ?? plate.label,
      short_label: baseLayer?.shortLabel ?? plate.layerId,
      era: null,
      description: plate.label,
      tile_url: baseLayer?.url ?? null,
      wms_url: null,
      wms_layers: null,
      wms_version: null,
      tms: false,
      max_zoom: baseLayer?.maxZoom ?? null,
      max_native_zoom: null,
      legend_color: null,
      default_opacity: null,
      local_plate_file: plate.imageFile,
      bounds: plate.bounds,
      sheet_mode: plate.sheetMode ?? null,
      sheets:
        plate.sheets?.map((sheet) => ({
          image_file: sheet.imageFile,
          label: sheet.label,
          bounds: sheet.bounds,
        })) ?? [],
      attribution: baseLayer?.attribution ?? null,
    });
  }

  return rows;
}

export function mapKeyFactRows(keyFacts: readonly KeyFact[]) {
  return keyFacts.map((fact, idx) => ({
    order: idx + 1,
    label: fact.label,
    value: fact.value,
    source_ids: fact.sourceIds ?? [],
  }));
}

export function mapAuditCorrectionRows(corrections: readonly AuditCorrection[]) {
  return corrections.map((item, idx) => ({
    order: idx + 1,
    premise: item.premise,
    verdict: item.verdict,
    reality: item.reality,
    source_ids: item.sourceIds ?? [],
  }));
}

export function mapAudioManifestRows(manifest: AudioManifestJson) {
  const rows: Array<Record<string, unknown>> = [];
  let order = 0;
  for (const [trackId, voicesMap] of Object.entries(manifest.tracks ?? {})) {
    for (const [voiceId, track] of Object.entries(voicesMap ?? {})) {
      order += 1;
      const voiceMeta = manifest.voices?.[voiceId];
      rows.push({
        order,
        manifest_version: manifest.version,
        track_id: trackId,
        voice_id: voiceId,
        voice_label: voiceMeta?.label ?? voiceId,
        engine: voiceMeta?.engine ?? null,
        src: track.src,
        duration_sec: track.durationSec,
        revision: track.revision ?? null,
        bytes: track.bytes ?? null,
        segment_count: track.segments.length,
        segments: track.segments.map((seg) => ({
          start_sec: seg.startSec,
          end_sec: seg.endSec,
        })),
      });
    }
  }
  return rows;
}

export function mapArcGisGeoJsonOverlayRows(overlays: readonly ArcGisGeoJsonOverlay[]) {
  return overlays.map((overlay, idx) => ({
    order: idx + 1,
    id: overlay.id,
    label: overlay.label,
    short_label: overlay.shortLabel,
    description: overlay.description,
    attribution: overlay.attribution,
    legend_color: overlay.legendColor,
    sublayers: overlay.sublayers.map((sub) => ({
      label: sub.label,
      feature_server_url: sub.featureServerUrl,
      color: sub.color,
      fill_opacity: sub.fillOpacity ?? null,
    })),
  }));
}

export function mapCorridorHighlightRows(highlights: readonly TerraceCorridorOutline[]) {
  return highlights.map((item, idx) => ({
    order: idx + 1,
    id: item.id,
    label: item.label,
    description: item.description,
    color: item.color,
    coordinates: item.coordinates.map(([lat, lon]) => [lat, lon]),
  }));
}

export function mapLocalGlossaryTermRows(terms: readonly LocalGlossaryTerm[]) {
  return terms.map((item, idx) => ({
    order: idx + 1,
    id: item.id,
    term: item.term,
    patterns: item.patterns.map((re) => re.source),
    plain_english: item.plainEnglish,
  }));
}

export function mapOverviewContextItemRows(items: readonly OverviewContextItem[]) {
  return items.map((item, idx) => ({
    order: idx + 1,
    id: item.id,
    heading: item.heading,
    search_text: item.searchText,
  }));
}

export function mapAudioNarrationScriptRows(scripts: AudioNarrationScriptsJson) {
  return Object.entries(scripts.tracks ?? {}).map(([trackKey, track], idx) => ({
    order: idx + 1,
    manifest_version: scripts.version,
    track_key: trackKey,
    slug: track.slug,
    segment_count: track.segments.length,
    segments: [...track.segments],
    full_text: track.segments.join(' '),
  }));
}

export function mapStoryThemeRows(themes: readonly StoryThemeDefinition[]) {
  return themes.map((theme, idx) => ({
    order: idx + 1,
    id: theme.id,
    label: theme.label,
    is_all_filter: theme.id === 'all',
  }));
}

export function summarizeImageManifestLicenses(
  manifest: readonly ImageManifestRecord[]
): Array<{ license: string; count: number }> {
  const counts = new Map<string, number>();
  for (const entry of manifest) {
    const label = entry.license || 'Unspecified';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([license, count]) => ({ license, count }));
}

export function computeResidentSpan(
  residentRows: readonly { earliest_attested: string | null; latest_attested: string | null }[]
): string {
  const years: number[] = [];
  for (const row of residentRows) {
    const start = String(row.earliest_attested ?? '').match(/^(\d{4})\b/)?.[1];
    const end = String(row.latest_attested ?? '').match(/^(\d{4})\b/)?.[1];
    if (start) years.push(Number(start));
    if (end) years.push(Number(end));
  }
  if (years.length === 0) return 'unattested';
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  return minYear === maxYear ? `${minYear}` : `${minYear}–${maxYear}`;
}
