/**
 * Offline Hugging Face Open Dataset Exporter for 962 Leek Road / Trent Terrace.
 *
 * Exports verified structured historical data across 31 normalized .jsonl splits
 * (terrace ledger, timeline, resident attestations, verified sources, corridor
 * landmarks, sold prices & EPC-only records, guided tours, image metadata, local
 * stories, walking adventures, verified archival catalogue records, excluded
 * homonyms, archive checklist templates, follow-up tasks, BGS boreholes,
 * statutory heritage designations, curated Then & Now comparison pairs,
 * timeline spatial layers, historic aerial views, archival videos, unified
 * walkthroughs, structured map layers, overview key facts, audit corrections,
 * audio narration manifest metadata, ArcGIS GeoJSON overlays, corridor highlights,
 * local glossary terms, overview context items, spoken audio narration scripts,
 * and story theme filter definitions — explicitly EXCLUDING all
 * private image binaries, audio MP3 binaries, and quarantined unconfirmed
 * secondary leads) into a Hugging Face Datasets-ready directory
 * (`dist/hf-dataset/` by default).
 *
 * Does NOT auto-publish externally.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadTsModule } from './generate-storytelling-indexes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_OUT_DIR = path.join(ROOT, 'dist', 'hf-dataset');

function printHelp() {
  console.log(`Usage: node scripts/export-hf-dataset.mjs [options]

Exports verified structured historical archive data into a Hugging Face
Datasets-ready local directory containing 31 normalized .jsonl splits and a
complete Dataset Card (README.md). Private image and audio binaries are strictly excluded.

Options:
  --out <dir>    Destination directory (default: dist/hf-dataset)
  --help, -h     Show this help message

Examples:
  npm run export:hf-dataset
  node scripts/export-hf-dataset.mjs --out /tmp/hf-dataset
`);
}

function writeJsonl(filePath, records) {
  const lines = records.map((rec) => JSON.stringify(rec));
  fs.writeFileSync(filePath, `${lines.join('\n')}\n`, 'utf8');
}

function haversineMetres(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildDatasetCard({
  counts,
  residentSpan,
  licenseSummary,
  exportedAt,
  heritageSummary,
  aerialYearSpan,
  walkthroughSummary,
  boreholeMaxDistanceM,
}) {
  const licenseRows = licenseSummary
    .map(({ license, count }) => `| ${license} | ${count} |`)
    .join('\n');
  const heritageBreakdown = heritageSummary || `${counts.statutoryHeritage} statutory designations`;
  const aerialSpanText = aerialYearSpan || 'historic';
  const walkthroughText = walkthroughSummary || 'all walking trails and guided tours';
  const boreholeRangeText =
    typeof boreholeMaxDistanceM === 'number' && boreholeMaxDistanceM > 0
      ? `up to ${boreholeMaxDistanceM.toLocaleString('en-GB')} m from 962 Leek Road, \`ST1 6AT\``
      : 'across the 962 Leek Road corridor (`ST1 6AT`)';
  return `---
pretty_name: "962 Leek Road (formerly Trent Terrace), Stoke-on-Trent — House History Archive"
license: other
license_name: cc-by-4.0-with-third-party-metadata
language:
  - en
task_categories:
  - tabular-classification
  - text-retrieval
  - question-answering
tags:
  - local-history
  - uk-heritage
  - stoke-on-trent
  - historical-gis
  - archival-research
  - genealogy
configs:
  - config_name: terrace_ledger
    data_files:
      - split: train
        path: terrace_ledger.jsonl
  - config_name: timeline
    data_files:
      - split: train
        path: timeline.jsonl
  - config_name: residents
    data_files:
      - split: train
        path: residents.jsonl
  - config_name: sources
    data_files:
      - split: train
        path: sources.jsonl
  - config_name: landmarks
    data_files:
      - split: train
        path: landmarks.jsonl
  - config_name: prices
    data_files:
      - split: train
        path: prices.jsonl
  - config_name: guided_tour
    data_files:
      - split: train
        path: guided_tour.jsonl
  - config_name: image_manifest
    data_files:
      - split: train
        path: image_manifest.jsonl
  - config_name: local_stories
    data_files:
      - split: train
        path: local_stories.jsonl
  - config_name: walking_adventures
    data_files:
      - split: train
        path: walking_adventures.jsonl
  - config_name: archival_catalogue
    data_files:
      - split: train
        path: archival_catalogue.jsonl
  - config_name: excluded_homonyms
    data_files:
      - split: train
        path: excluded_homonyms.jsonl
  - config_name: archives
    data_files:
      - split: train
        path: archives.jsonl
  - config_name: follow_up_tasks
    data_files:
      - split: train
        path: follow_up_tasks.jsonl
  - config_name: bgs_boreholes
    data_files:
      - split: train
        path: bgs_boreholes.jsonl
  - config_name: statutory_heritage
    data_files:
      - split: train
        path: statutory_heritage.jsonl
  - config_name: comparison_pairs
    data_files:
      - split: train
        path: comparison_pairs.jsonl
  - config_name: timeline_spatial_layers
    data_files:
      - split: train
        path: timeline_spatial_layers.jsonl
  - config_name: historic_aerial_views
    data_files:
      - split: train
        path: historic_aerial_views.jsonl
  - config_name: videos
    data_files:
      - split: train
        path: videos.jsonl
  - config_name: walkthroughs
    data_files:
      - split: train
        path: walkthroughs.jsonl
  - config_name: map_layers
    data_files:
      - split: train
        path: map_layers.jsonl
  - config_name: key_facts
    data_files:
      - split: train
        path: key_facts.jsonl
  - config_name: audit_corrections
    data_files:
      - split: train
        path: audit_corrections.jsonl
  - config_name: audio_manifest
    data_files:
      - split: train
        path: audio_manifest.jsonl
  - config_name: arcgis_geojson_overlays
    data_files:
      - split: train
        path: arcgis_geojson_overlays.jsonl
  - config_name: corridor_highlights
    data_files:
      - split: train
        path: corridor_highlights.jsonl
  - config_name: local_glossary_terms
    data_files:
      - split: train
        path: local_glossary_terms.jsonl
  - config_name: overview_context_items
    data_files:
      - split: train
        path: overview_context_items.jsonl
  - config_name: audio_narration_scripts
    data_files:
      - split: train
        path: audio_narration_scripts.jsonl
  - config_name: story_themes
    data_files:
      - split: train
        path: story_themes.jsonl
---

# 962 Leek Road (formerly Trent Terrace), Stoke-on-Trent, ST1 6AT — Structured Historical Dataset

A verified, citation-backed local history and historical GIS dataset tracing **962 Leek Road** (formerly **Trent Terrace**, Bucknall / Hanley, Stoke-on-Trent, \`ST1 6AT\`, OS Sheet Staffordshire XII.14, Grid Ref \`SJ 898 477\`) from Deep Time (\`~315–310 Ma\`) to \`2026\`.

> **Privacy & Copyright Notice:** This open dataset export contains **structured text, coordinates, archival citations, and metadata only**. All private property-listing images, local archive image binaries under \`public/images/\`, and spoken audio binaries under \`public/audio/\` are strictly excluded from this export.

## Dataset Splits

| File | Records | Description |
| --- | ---: | --- |
| \`terrace_ledger.jsonl\` | ${counts.terraceLedger} | Complete 41-bay architectural & numbering ledger (21 southern bays 938/938a–978, central passage, 20 northern bays 980–1018) with pre-1950s Trent Terrace numbering bridge status and joined \`evidence_image_files\`. |
| \`timeline.jsonl\` | ${counts.timeline} | Chronological history from Deep Time (\`~315–310 Ma\`) and Domesday (\`1066/1086\`) through turnpike, railway, colliery, WWI Gas Depot, WWII bomb damage, and modern HMLR records (\`2026\`). |
| \`residents.jsonl\` | ${counts.residents} | Verified Trent Terrace & Leek Road resident attestations (\`${residentSpan}\`) from primary census, Gazette, CWGC, and Ceramic Society sources with \`source_citation\` and \`source_url\` (excluding the Norton Green \`ST6 8PE\` and Lincolnshire homonyms). |
| \`sources.jsonl\` | ${counts.sources} | Full provenance registry with \`source_tier\` (\`primary\`, \`official\`, \`secondary\`), repository, archive reference, deep links, and Wayback Machine \`archived_url\` / \`archived_at\` snapshots. |
| \`landmarks.jsonl\` | ${counts.landmarks} | Geo-tagged Bucknall / Hanley corridor landmarks and archive photo coordinates (\`WGS84\` + OS Grid Reference) joined with non-binary manifest metadata. |
| \`prices.jsonl\` | ${counts.prices} | Verified HM Land Registry Price Paid records (parsed integer \`price_gbp\`, separate \`date\` and \`price_display\`) and official GOV.UK EPC metrics for 962 Leek Road, neighbouring Trent Terrace comparables, and EPC-only terrace houses (\`scope\`: \`962_leek_road\` / \`terrace_comparable\` / \`terrace_epc_only\`). |
| \`guided_tour.jsonl\` | ${counts.guidedTour} | Curated multi-tour Guided Map waypoints (\`chronological-era\` and \`industrial-mining-railway\`) with \`tour_id\`, \`tour_title\`, \`tour_short_title\`, \`tour_subtitle\`, \`route_color\`, \`route_dashed\`, historic OS overlay presets, and resolved WGS84 \`lat\`/\`lon\` coordinates. |
| \`image_manifest.jsonl\` | ${counts.imageManifest} | Non-binary provenance metadata (caption, alt text, creator, date, archive reference, licence, source URL) for all ${counts.imageManifest} verified archive plates. |
| \`local_stories.jsonl\` | ${counts.localStories} | Verified read-aloud local history stories along the Bucknall & Caldon Canal walking corridor (with image filenames as metadata only). |
| \`walking_adventures.jsonl\` | ${counts.walkingAdventures} | Curated themed walking adventure loops derived from verified corridor landmark coordinates (with image filenames as metadata only). |
| \`archival_catalogue.jsonl\` | ${counts.archivalCatalogue} | Verified primary-source \`archive_slot\` catalogue transcriptions from The National Archives, Staffordshire Record Office, Stoke-on-Trent City Archives, and UK official records (excluding pending leads and homonyms). |
| \`excluded_homonyms.jsonl\` | ${counts.excludedHomonyms} | Explicit homonym exclusion rules (e.g. Trent Terrace, Ball Lane, Norton Green \`ST6 8PE\`; Bucknall, Lincolnshire) enforced across ingestion and validation. |
| \`archives.jsonl\` | ${counts.archives} | Prioritised offline archive checklist templates (TNA, Stoke City Archives, HMLR, NLS, Staffordshire RO, census/tithe, mining, turnpike accounts) with repository codes and request guidance. |
| \`follow_up_tasks.jsonl\` | ${counts.followUpTasks} | Open offline research follow-up tasks awaiting primary-source verification. |
| \`bgs_boreholes.jsonl\` | ${counts.bgsBoreholes} | British Geological Survey (BGS) Onshore Borehole Index records across the Bucknall / Leek Road corridor (corridor-wide coverage ${boreholeRangeText}) with WGS84 \`lat\`/\`lon\` coordinates and direct SOBI PDF scan links where available. |
| \`statutory_heritage.jsonl\` | ${counts.statutoryHeritage} | Official statutory heritage designations along the Bucknall, Hanley & Caldon Canal corridor (${heritageBreakdown}) with WGS84 \`lat\`/\`lon\` coordinates. |
| \`comparison_pairs.jsonl\` | ${counts.comparisonPairs} | Curated Then & Now corridor comparison pairs referencing verified archival plate filenames as metadata only (zero image binaries). |
| \`timeline_spatial_layers.jsonl\` | ${counts.timelineSpatialLayers} | Era-scoped timeline spatial map layers and landmark overlay coordinates (image filenames as metadata only). |
| \`historic_aerial_views.jsonl\` | ${counts.historicAerialViews} | Georeferenced Aerofilms / Britain from Above aerial views (${aerialSpanText}) across Hanley, Bucknall New Road, and the Caldon Canal with WGS84 \`lat\`/\`lon\` coordinates (image filenames as metadata only). |
| \`videos.jsonl\` | ${counts.videos} | Curated MACE archival newsreels, BFI documentaries, and local corridor film references with channel, URL, description, and \`source_ids\`. |
| \`walkthroughs.jsonl\` | ${counts.walkthroughs} | Unified walkthrough registry combining ${walkthroughText} with stop coordinates (\`lat\`/\`lon\`) and canonical \`stamp_id\` links. |
| \`map_layers.jsonl\` | ${counts.mapLayers} | Structured Historic Map overlay registry combining modern base layers, NLS historic OS overlays, BGS geology & EA 1m LiDAR WMS layers, and calibrated local map plate bounds (no image binaries). |
| \`key_facts.jsonl\` | ${counts.keyFacts} | Verified high-level property summary facts for 962 Leek Road / Trent Terrace with canonical \`source_ids\`. |
| \`audit_corrections.jsonl\` | ${counts.auditCorrections} | Documented archival audit corrections and provenance reviews with verdicts and \`source_ids\`. |
| \`audio_manifest.jsonl\` | ${counts.audioManifest} | Spoken audio tour narration manifest metadata (track IDs, voice engines, durations, and paragraph timestamp segments; zero MP3 audio binaries). |
| \`arcgis_geojson_overlays.jsonl\` | ${counts.arcgisGeoJsonOverlays} | ArcGIS FeatureServer GeoJSON overlay definitions (Coal Authority / Mining Remediation Authority and heritage feature services) with sublayer styling metadata. |
| \`corridor_highlights.jsonl\` | ${counts.corridorHighlights} | Calibrated WGS84 polygon/polyline highlight geometries for Trent Terrace and corridor landmarks. |
| \`local_glossary_terms.jsonl\` | ${counts.localGlossaryTerms} | Plain-English glossary definitions and matching patterns for authentic North Staffordshire & Potteries industrial and heritage terminology. |
| \`overview_context_items.jsonl\` | ${counts.overviewContextItems} | Structured Overview property context summaries (bedrock geology, mining remediation, flood & planning references). |
| \`audio_narration_scripts.jsonl\` | ${counts.audioNarrationScripts} | Spoken audio narration text scripts for all local stories and guided tour stops (segmented text and joined \`full_text\`; zero MP3 audio binaries). |
| \`story_themes.jsonl\` | ${counts.storyThemes} | Canonical story theme filter taxonomy (\`id\`, \`label\`, \`is_all_filter\`) used to classify and filter \`local_stories.jsonl\`. |

## Licensing

Original structured research text, coordinates, and curated split tables authored for this archive are released under **CC BY 4.0**. Third-party image metadata rows in \`image_manifest.jsonl\` and \`landmarks.jsonl\` retain their individual per-row source licences (no image binaries are included in this export).

| Image Manifest Licence | Rows |
| --- | ---: |
${licenseRows}

**Total \`image_manifest.jsonl\` rows:** ${counts.imageManifest}

## Provenance & Verification

- Generated offline from the canonical repository data modules on \`${exportedAt}\`.
- All archival citations are cross-checked against \`src/data/sources.ts\` and \`src/data/archivalRecords.json\` via \`npm run verify\`.
- Quarantined unconfirmed leads in \`src/data/secondaryLeads.json\` (\`evidenceConfidence: "unconfirmed"\`) are intentionally excluded from this verified open dataset export.
- Primary & official repositories cited include The National Archives (Kew), Staffordshire Record Office, Stoke-on-Trent City Archives, HM Land Registry, British Geological Survey (OGL v3.0), Mining Remediation Authority, Commonwealth War Graves Commission, and the National Library of Scotland.

## Publishing to Hugging Face Hub

This repository automatically publishes this structured dataset to [\`Bd94/962-leek-road-history-archive\`](https://huggingface.co/datasets/Bd94/962-leek-road-history-archive) via \`.github/workflows/publish-hf-dataset.yml\` when \`HF_TOKEN\` is configured in GitHub Actions secrets.

Running \`npm run export:hf-dataset\` locally does **not** publish automatically. To upload manually:

\`\`\`bash
pip install huggingface_hub
huggingface-cli login
huggingface-cli upload Bd94/962-leek-road-history-archive dist/hf-dataset . --repo-type dataset
\`\`\`

## Citation

\`\`\`bibtex
@dataset{leek_road_962_history_2026,
  title     = {962 Leek Road (formerly Trent Terrace), Stoke-on-Trent, ST1 6AT — Structured House History Archive},
  year      = {2026},
  url       = {https://github.com/bd94fd/962-leek-road-history},
  note      = {Structured historical ledger, timeline, resident attestations, citations, prices, guided tour, local stories, walking adventures, archival catalogue, and corridor GIS metadata (no image binaries)}
}
\`\`\`
`;
}

export async function exportHfDataset({ outDir = DEFAULT_OUT_DIR } = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const [
    terraceMod,
    timelineMod,
    sourcesMod,
    mapMod,
    pricesMod,
    localStoriesMod,
    comparisonMod,
    spatialLayersMod,
    evidenceLinksMod,
    overviewMod,
    walkthroughsMod,
    localGlossaryMod,
    storyThemesMod,
    storyNarrativePolishMod,
    mappersMod,
  ] = await Promise.all([
    loadTsModule(path.join(ROOT, 'src', 'data', 'terraceLedger.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'sources.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'mapData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'pricesData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'localStories.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'comparisonPairs.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'timelineSpatialLayers.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'evidenceLinkFiles.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'overviewData.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'walkthroughs.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'localGlossary.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'storyThemes.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')),
    loadTsModule(path.join(ROOT, 'src', 'data', 'hfDatasetMappers.ts')),
  ]);

  const archivalRecords = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
  );
  const imageManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'imageManifest.json'), 'utf8')
  );
  const audioManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'audioManifest.json'), 'utf8')
  );
  const audioNarrationScripts = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'audioNarrationScripts.json'), 'utf8')
  );
  const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));
  const landmarksById = new Map((mapMod.MAP_LANDMARKS ?? []).map((lm) => [lm.id, lm]));

  const terraceRows = mappersMod.mapTerraceLedgerRows(
    terraceMod.TERRACE_BAYS ?? [],
    evidenceLinksMod.TERRACE_EVIDENCE ?? {}
  );
  const timelineRows = mappersMod.mapTimelineRows(
    timelineMod.TIMELINE ?? [],
    evidenceLinksMod.TIMELINE_EVIDENCE ?? {}
  );
  const residentRows = mappersMod.mapResidentRows(
    archivalRecords,
    evidenceLinksMod.RESIDENT_EVIDENCE ?? {}
  );
  const sourceRows = mappersMod.mapSourceRows(sourcesMod.SOURCES ?? {});
  const landmarkRows = mappersMod.mapLandmarkRows(mapMod.MAP_LANDMARKS ?? [], manifestByFile);
  const priceRows = mappersMod.mapPriceRows(
    pricesMod.SOLD_PRICES_962 ?? [],
    pricesMod.TERRACE_SALES ?? [],
    pricesMod.TERRACE_EPC_ONLY ?? []
  );
  const guidedTourRows = mappersMod.mapGuidedTourRows(mapMod.GUIDED_TOURS ?? [], landmarksById);
  const imageManifestRows = mappersMod.mapImageManifestRows(imageManifest);
  const localStoryRows = mappersMod.mapLocalStoryRows(
    localStoriesMod.LOCAL_STORIES ?? [],
    storyNarrativePolishMod.STORY_INLINE_PHOTOS ?? {}
  );
  const walkingAdventureRows = mappersMod.mapWalkingAdventureRows(
    localStoriesMod.WALKING_ADVENTURES ?? []
  );
  const archivalCatalogueRows = mappersMod.mapArchivalCatalogueRows(archivalRecords);
  const excludedHomonymRows = mappersMod.mapExcludedHomonymRows(archivalRecords);
  const archiveRows = mappersMod.mapArchiveRows(archivalRecords);
  const followUpTaskRows = mappersMod.mapFollowUpTaskRows(archivalRecords);
  const bgsBoreholeRows = mappersMod.mapBgsBoreholeRows(mapMod.BGS_BOREHOLES ?? []);
  const statutoryHeritageRows = mappersMod.mapStatutoryHeritageRows(
    mapMod.STATUTORY_HERITAGE_RECORDS ?? []
  );
  const comparisonPairRows = mappersMod.mapComparisonPairRows(comparisonMod.COMPARISON_PAIRS ?? []);
  const timelineSpatialLayerRows = mappersMod.mapTimelineSpatialLayerRows(
    spatialLayersMod.TIMELINE_SPATIAL_LAYERS ?? {}
  );
  const historicAerialViewRows = mappersMod.mapHistoricAerialViewRows(
    mapMod.HISTORIC_AERIAL_VIEWS ?? []
  );
  const videoRows = mappersMod.mapVideoRows(overviewMod.VIDEOS ?? []);
  const walkthroughRows = mappersMod.mapWalkthroughRows(walkthroughsMod.WALKTHROUGHS ?? []);
  const mapLayerRows = mappersMod.mapMapLayerRows(
    mapMod.LOCAL_MAP_PLATES ?? {},
    mapMod.HISTORIC_OVERLAYS ?? [],
    mapMod.GEOLOGY_WMS_OVERLAYS ?? [],
    mapMod.BASE_LAYERS ?? []
  );
  const keyFactRows = mappersMod.mapKeyFactRows(overviewMod.KEY_FACTS ?? []);
  const auditCorrectionRows = mappersMod.mapAuditCorrectionRows(
    overviewMod.AUDIT_CORRECTIONS ?? []
  );
  const trackBytesBySrc = {};
  for (const voicesMap of Object.values(audioManifest.tracks ?? {})) {
    for (const track of Object.values(voicesMap ?? {})) {
      if (typeof track?.src !== 'string' || !track.src) continue;
      const mp3Path = path.join(ROOT, 'public', track.src.replace(/^\/+/, ''));
      if (fs.existsSync(mp3Path) && fs.statSync(mp3Path).isFile()) {
        trackBytesBySrc[track.src] = fs.statSync(mp3Path).size;
      }
    }
  }
  const audioManifestRows = mappersMod.mapAudioManifestRows(audioManifest, trackBytesBySrc);
  const arcgisGeoJsonOverlayRows = mappersMod.mapArcGisGeoJsonOverlayRows(
    mapMod.ARCGIS_GEOJSON_OVERLAYS ?? []
  );
  const corridorHighlightRows = mappersMod.mapCorridorHighlightRows(
    mapMod.CORRIDOR_HIGHLIGHTS ?? []
  );
  const localGlossaryTermRows = mappersMod.mapLocalGlossaryTermRows(
    localGlossaryMod.LOCAL_GLOSSARY_TERMS ?? []
  );
  const overviewContextItemRows = mappersMod.mapOverviewContextItemRows(
    overviewMod.OVERVIEW_CONTEXT_ITEMS ?? []
  );
  const audioNarrationScriptRows = mappersMod.mapAudioNarrationScriptRows(audioNarrationScripts);
  const storyThemeRows = mappersMod.mapStoryThemeRows(storyThemesMod.STORY_THEMES ?? []);
  const licenseSummary = mappersMod.summarizeImageManifestLicenses(imageManifest);

  writeJsonl(path.join(resolvedOutDir, 'terrace_ledger.jsonl'), terraceRows);
  writeJsonl(path.join(resolvedOutDir, 'timeline.jsonl'), timelineRows);
  writeJsonl(path.join(resolvedOutDir, 'residents.jsonl'), residentRows);
  writeJsonl(path.join(resolvedOutDir, 'sources.jsonl'), sourceRows);
  writeJsonl(path.join(resolvedOutDir, 'landmarks.jsonl'), landmarkRows);
  writeJsonl(path.join(resolvedOutDir, 'prices.jsonl'), priceRows);
  writeJsonl(path.join(resolvedOutDir, 'guided_tour.jsonl'), guidedTourRows);
  writeJsonl(path.join(resolvedOutDir, 'image_manifest.jsonl'), imageManifestRows);
  writeJsonl(path.join(resolvedOutDir, 'local_stories.jsonl'), localStoryRows);
  writeJsonl(path.join(resolvedOutDir, 'walking_adventures.jsonl'), walkingAdventureRows);
  writeJsonl(path.join(resolvedOutDir, 'archival_catalogue.jsonl'), archivalCatalogueRows);
  writeJsonl(path.join(resolvedOutDir, 'excluded_homonyms.jsonl'), excludedHomonymRows);
  writeJsonl(path.join(resolvedOutDir, 'archives.jsonl'), archiveRows);
  writeJsonl(path.join(resolvedOutDir, 'follow_up_tasks.jsonl'), followUpTaskRows);
  writeJsonl(path.join(resolvedOutDir, 'bgs_boreholes.jsonl'), bgsBoreholeRows);
  writeJsonl(path.join(resolvedOutDir, 'statutory_heritage.jsonl'), statutoryHeritageRows);
  writeJsonl(path.join(resolvedOutDir, 'comparison_pairs.jsonl'), comparisonPairRows);
  writeJsonl(path.join(resolvedOutDir, 'timeline_spatial_layers.jsonl'), timelineSpatialLayerRows);
  writeJsonl(path.join(resolvedOutDir, 'historic_aerial_views.jsonl'), historicAerialViewRows);
  writeJsonl(path.join(resolvedOutDir, 'videos.jsonl'), videoRows);
  writeJsonl(path.join(resolvedOutDir, 'walkthroughs.jsonl'), walkthroughRows);
  writeJsonl(path.join(resolvedOutDir, 'map_layers.jsonl'), mapLayerRows);
  writeJsonl(path.join(resolvedOutDir, 'key_facts.jsonl'), keyFactRows);
  writeJsonl(path.join(resolvedOutDir, 'audit_corrections.jsonl'), auditCorrectionRows);
  writeJsonl(path.join(resolvedOutDir, 'audio_manifest.jsonl'), audioManifestRows);
  writeJsonl(path.join(resolvedOutDir, 'arcgis_geojson_overlays.jsonl'), arcgisGeoJsonOverlayRows);
  writeJsonl(path.join(resolvedOutDir, 'corridor_highlights.jsonl'), corridorHighlightRows);
  writeJsonl(path.join(resolvedOutDir, 'local_glossary_terms.jsonl'), localGlossaryTermRows);
  writeJsonl(path.join(resolvedOutDir, 'overview_context_items.jsonl'), overviewContextItemRows);
  writeJsonl(path.join(resolvedOutDir, 'audio_narration_scripts.jsonl'), audioNarrationScriptRows);
  writeJsonl(path.join(resolvedOutDir, 'story_themes.jsonl'), storyThemeRows);

  const counts = {
    terraceLedger: terraceRows.length,
    timeline: timelineRows.length,
    residents: residentRows.length,
    sources: sourceRows.length,
    landmarks: landmarkRows.length,
    prices: priceRows.length,
    guidedTour: guidedTourRows.length,
    imageManifest: imageManifestRows.length,
    localStories: localStoryRows.length,
    walkingAdventures: walkingAdventureRows.length,
    archivalCatalogue: archivalCatalogueRows.length,
    excludedHomonyms: excludedHomonymRows.length,
    archives: archiveRows.length,
    followUpTasks: followUpTaskRows.length,
    bgsBoreholes: bgsBoreholeRows.length,
    statutoryHeritage: statutoryHeritageRows.length,
    comparisonPairs: comparisonPairRows.length,
    timelineSpatialLayers: timelineSpatialLayerRows.length,
    historicAerialViews: historicAerialViewRows.length,
    videos: videoRows.length,
    walkthroughs: walkthroughRows.length,
    mapLayers: mapLayerRows.length,
    keyFacts: keyFactRows.length,
    auditCorrections: auditCorrectionRows.length,
    audioManifest: audioManifestRows.length,
    arcgisGeoJsonOverlays: arcgisGeoJsonOverlayRows.length,
    corridorHighlights: corridorHighlightRows.length,
    localGlossaryTerms: localGlossaryTermRows.length,
    overviewContextItems: overviewContextItemRows.length,
    audioNarrationScripts: audioNarrationScriptRows.length,
    storyThemes: storyThemeRows.length,
  };
  const residentSpan = mappersMod.computeResidentSpan(residentRows);

  // Dynamically derive Dataset Card breakdown summaries from exported rows
  const heritageByDesignation = new Map();
  for (const row of statutoryHeritageRows) {
    const key = String(row.designation ?? 'Designation');
    heritageByDesignation.set(key, (heritageByDesignation.get(key) ?? 0) + 1);
  }
  const heritageSummary = Array.from(heritageByDesignation.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([designation, count]) => `${count} ${designation}${count === 1 ? '' : 's'}`)
    .join(', ');

  const aerialYears = historicAerialViewRows
    .map((r) => Number(String(r.year ?? '').match(/\d{4}/)?.[0]))
    .filter((y) => Number.isFinite(y));
  const aerialYearSpan =
    aerialYears.length > 0
      ? Math.min(...aerialYears) === Math.max(...aerialYears)
        ? `${Math.min(...aerialYears)}`
        : `${Math.min(...aerialYears)}–${Math.max(...aerialYears)}`
      : 'historic';

  const trailIds = new Set(
    walkthroughRows.filter((r) => r.kind === 'walking-trail').map((r) => r.walkthrough_id)
  );
  const tourIds = new Set(
    walkthroughRows.filter((r) => r.kind === 'guided-tour').map((r) => r.walkthrough_id)
  );
  const walkthroughSummary = `all ${trailIds.size} walking trail${trailIds.size === 1 ? '' : 's'} and ${tourIds.size} guided tour${tourIds.size === 1 ? '' : 's'}`;

  const rawCenter = mapMod.CORRIDOR_CENTER;
  const centerLat =
    typeof rawCenter?.lat === 'number'
      ? rawCenter.lat
      : Array.isArray(rawCenter) && typeof rawCenter[0] === 'number'
        ? rawCenter[0]
        : 53.02656;
  const centerLon =
    typeof rawCenter?.lon === 'number'
      ? rawCenter.lon
      : Array.isArray(rawCenter) && typeof rawCenter[1] === 'number'
        ? rawCenter[1]
        : -2.15276;
  const boreholeDistances = bgsBoreholeRows
    .filter((r) => typeof r.lat === 'number' && typeof r.lon === 'number')
    .map((r) => Math.round(haversineMetres(centerLat, centerLon, r.lat, r.lon)));
  const boreholeMaxDistanceM = boreholeDistances.length > 0 ? Math.max(...boreholeDistances) : null;

  const exportedAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(resolvedOutDir, 'README.md'),
    buildDatasetCard({
      counts,
      residentSpan,
      licenseSummary,
      exportedAt,
      heritageSummary,
      aerialYearSpan,
      walkthroughSummary,
      boreholeMaxDistanceM,
    }),
    'utf8'
  );

  const checksumFiles = ['README.md', ...mappersMod.HF_EXPORT_SPLIT_FILES].sort();

  const checksumLines = checksumFiles.map((fileName) => {
    const fileBytes = fs.readFileSync(path.join(resolvedOutDir, fileName));
    const digest = crypto.createHash('sha256').update(fileBytes).digest('hex');
    return `${digest}  ${fileName}`;
  });
  fs.writeFileSync(
    path.join(resolvedOutDir, 'SHA256SUMS.txt'),
    `${checksumLines.join('\n')}\n`,
    'utf8'
  );

  return { outDir: resolvedOutDir, counts, residentSpan, exportedAt };
}

function parseCliArgs(argv) {
  const opts = { outDir: DEFAULT_OUT_DIR, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--out' && argv[i + 1]) opts.outDir = argv[++i];
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
  } else {
    exportHfDataset({ outDir: opts.outDir })
      .then(({ outDir, counts }) => {
        console.log(`Hugging Face dataset export complete -> ${outDir}`);
        console.log(
          `  Splits (31): terrace_ledger (${counts.terraceLedger}), timeline (${counts.timeline}), residents (${counts.residents}), sources (${counts.sources}), landmarks (${counts.landmarks}), prices (${counts.prices}), guided_tour (${counts.guidedTour}), image_manifest (${counts.imageManifest}), local_stories (${counts.localStories}), walking_adventures (${counts.walkingAdventures}), archival_catalogue (${counts.archivalCatalogue}), excluded_homonyms (${counts.excludedHomonyms}), archives (${counts.archives}), follow_up_tasks (${counts.followUpTasks}), bgs_boreholes (${counts.bgsBoreholes}), statutory_heritage (${counts.statutoryHeritage}), comparison_pairs (${counts.comparisonPairs}), timeline_spatial_layers (${counts.timelineSpatialLayers}), historic_aerial_views (${counts.historicAerialViews}), videos (${counts.videos}), walkthroughs (${counts.walkthroughs}), map_layers (${counts.mapLayers}), key_facts (${counts.keyFacts}), audit_corrections (${counts.auditCorrections}), audio_manifest (${counts.audioManifest}), arcgis_geojson_overlays (${counts.arcgisGeoJsonOverlays}), corridor_highlights (${counts.corridorHighlights}), local_glossary_terms (${counts.localGlossaryTerms}), overview_context_items (${counts.overviewContextItems}), audio_narration_scripts (${counts.audioNarrationScripts}), story_themes (${counts.storyThemes})`
        );
        console.log('  Dataset Card: README.md (private image and audio binaries excluded)');
      })
      .catch((err) => {
        console.error(
          `HF dataset export failed: ${err instanceof Error ? err.message : String(err)}`
        );
        process.exit(1);
      });
  }
}
