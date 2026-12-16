#!/usr/bin/env node
/**
 * Offline Hugging Face Open Dataset Exporter for 962 Leek Road / Trent Terrace.
 *
 * Exports verified structured historical data (terrace ledger, timeline,
 * resident attestations, verified sources, and geo-tagged corridor landmarks +
 * image metadata — explicitly EXCLUDING all private image binaries) into a
 * Hugging Face Datasets-ready directory (`dist/hf-dataset/` by default).
 *
 * Does NOT auto-publish externally.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DEFAULT_OUT_DIR = path.join(ROOT, 'dist', 'hf-dataset');

function printHelp() {
  console.log(`Usage: node scripts/export-hf-dataset.mjs [options]

Exports verified structured historical archive data into a Hugging Face
Datasets-ready local directory containing normalized .jsonl splits and a
complete Dataset Card (README.md). Private image binaries are strictly excluded.

Options:
  --out <dir>    Destination directory (default: dist/hf-dataset)
  --help, -h     Show this help message

Examples:
  npm run export:hf-dataset
  node scripts/export-hf-dataset.mjs --out /tmp/hf-dataset
`);
}

async function importTsModule(absPath) {
  const result = await esbuild.build({
    entryPoints: [absPath],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function writeJsonl(filePath, records) {
  const lines = records.map((rec) => JSON.stringify(rec));
  fs.writeFileSync(filePath, `${lines.join('\n')}\n`, 'utf8');
}

function buildDatasetCard({ counts, residentSpan, exportedAt }) {
  return `---
pretty_name: "962 Leek Road (formerly Trent Terrace), Stoke-on-Trent — House History Archive"
license: cc-by-4.0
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
---

# 962 Leek Road (formerly Trent Terrace), Stoke-on-Trent, ST1 6AT — Structured Historical Dataset

A verified, citation-backed local history and historical GIS dataset tracing **962 Leek Road** (formerly **Trent Terrace**, Bucknall / Hanley, Stoke-on-Trent, \`ST1 6AT\`, OS Sheet Staffordshire XII.14, Grid Ref \`SJ 898 477\`) from Domesday (\`1066\`) to \`2026\`.

> **Privacy & Copyright Notice:** This open dataset export contains **structured text, coordinates, archival citations, and metadata only**. All private property-listing images and local archive image binaries under \`public/images/\` are strictly excluded from this export.

## Dataset Splits

| File | Records | Description |
| --- | ---: | --- |
| \`terrace_ledger.jsonl\` | ${counts.terraceLedger} | Complete 41-bay architectural & numbering ledger (21 southern bays 938/938a–978, central passage, 20 northern bays 980–1018) with pre-1950s Trent Terrace numbering bridge status. |
| \`timeline.jsonl\` | ${counts.timeline} | Chronological history from Domesday (\`1066/1086\`) through turnpike, railway, colliery, WWI Gas Depot, WWII bomb damage, and modern HMLR records (\`2026\`). |
| \`residents.jsonl\` | ${counts.residents} | Verified pre-1950s Trent Terrace resident attestations (\`${residentSpan}\`) from primary census, Gazette, CWGC, and Ceramic Society sources (excluding the Norton Green \`ST6 8PE\` homonym). |
| \`sources.jsonl\` | ${counts.sources} | Full provenance registry with \`sourceTier\` (\`primary\`, \`official\`, \`secondary\`), repository, archive reference, and deep links. |
| \`landmarks.jsonl\` | ${counts.landmarks} | Geo-tagged Bucknall / Hanley corridor landmarks and archive photo coordinates (\`WGS84\` + OS Grid Reference) joined with non-binary manifest metadata. |
| \`prices.jsonl\` | ${counts.prices} | Verified HM Land Registry Price Paid records and official GOV.UK EPC metrics for 962 Leek Road and neighbouring Trent Terrace comparables (\`scope\`: \`962_leek_road\` / \`terrace_comparable\`). |
| \`guided_tour.jsonl\` | ${counts.guidedTour} | Curated 6-stop chronological Guided Era Tour waypoints with historic OS overlay presets and camera coordinates. |
| \`image_manifest.jsonl\` | ${counts.imageManifest} | Non-binary provenance metadata (caption, alt text, creator, date, archive reference, licence, source URL) for all ${counts.imageManifest} verified archive plates. |

## Provenance & Verification

- Generated offline from the canonical repository data modules on \`${exportedAt}\`.
- All archival citations are cross-checked against \`src/data/sources.ts\` and \`src/data/archivalRecords.json\` via \`npm run verify\`.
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
  note      = {Structured historical ledger, timeline, resident attestations, citations, prices, guided tour, and corridor GIS metadata (no image binaries)}
}
\`\`\`
`;
}

const EXCLUDED_HOMONYM_REGEX = /ST6\s*8PE|Norton\s+Green|Ball\s+Lane/i;

function isVerifiedResidentRecord(rec) {
  if (
    rec?.recordType !== 'resident_attestation' ||
    rec?.transcriptionStatus !== 'verified' ||
    rec?.evidenceConfidence !== 'verified' ||
    !rec?.resident ||
    !rec?.historicAddress
  ) {
    return false;
  }
  const combined = `${rec.historicAddress.addressAsRecorded ?? ''} ${rec.historicAddress.postcode ?? ''} ${rec.transcriptionText ?? ''} ${rec.resident.biography ?? ''}`;
  return !EXCLUDED_HOMONYM_REGEX.test(combined);
}

function computeResidentSpan(residentRows) {
  const years = [];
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

export async function exportHfDataset({ outDir = DEFAULT_OUT_DIR } = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const [terraceMod, timelineMod, sourcesMod, mapMod, pricesMod] = await Promise.all([
    importTsModule(path.join(ROOT, 'src', 'data', 'terraceLedger.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'sources.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'mapData.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'pricesData.ts')),
  ]);

  const archivalRecords = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
  );
  const imageManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'imageManifest.json'), 'utf8')
  );
  const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));

  // 1. Terrace Ledger split (41 bays)
  const terraceRows = (terraceMod.TERRACE_BAYS ?? []).map((bay) => ({
    bay_index_from_river: bay.bayIndexFromRiver,
    block: bay.block,
    position_from_passage: bay.positionFromPassage,
    display_label: bay.displayLabel,
    postal_addresses: bay.postalAddresses,
    is_target: Boolean(bay.isTarget),
    is_highlighted: Boolean(bay.isHighlighted),
    numbering_bridge_status: bay.numberingBridge?.status ?? 'unproven',
    numbering_bridge_detail:
      bay.numberingBridge?.status === 'proven'
        ? `${bay.numberingBridge.pre1950sNumber} (${bay.numberingBridge.primaryArchiveRef})`
        : (bay.numberingBridge?.reason ?? ''),
    source_ids:
      bay.numberingBridge?.status === 'proven'
        ? [bay.numberingBridge.sourceId]
        : (bay.numberingBridge?.pendingSources ?? []),
  }));

  // 2. Timeline split
  const timelineRows = (timelineMod.TIMELINE ?? []).map((ev, index) => ({
    order: index + 1,
    year: ev.year,
    era: ev.era,
    title: ev.title,
    detail: ev.detail,
    source_ids: ev.sourceIds,
  }));

  // 3. Residents split (verified attestations only, matching deriveResidents())
  const residentRows = (archivalRecords.transcriptions ?? [])
    .filter(isVerifiedResidentRecord)
    .sort((a, b) => (a.historicAddress?.numericOrder ?? 0) - (b.historicAddress?.numericOrder ?? 0))
    .map((rec) => ({
      id: rec.id,
      transcription_status: rec.transcriptionStatus,
      evidence_confidence: rec.evidenceConfidence,
      old_trent_terrace_no: rec.historicAddress?.pre1950sNumber ?? null,
      numeric_order: rec.historicAddress?.numericOrder ?? null,
      address_as_recorded: rec.historicAddress?.addressAsRecorded ?? null,
      name: rec.resident?.name ?? null,
      dates: rec.resident?.attestedDateDisplay ?? null,
      earliest_attested: rec.resident?.earliestAttested ?? null,
      latest_attested: rec.resident?.latestAttested ?? null,
      trade_or_role: rec.resident?.tradeOrRole ?? null,
      biography: rec.resident?.biography ?? null,
      transcription_text: rec.transcriptionText ?? null,
      archive_reference: rec.archiveReference ?? null,
      source_ids: rec.sourceIds ?? [],
    }));

  // 4. Sources split
  const sourceRows = Object.values(sourcesMod.SOURCES ?? {}).map((src) => ({
    id: src.id,
    label: src.label,
    repository: src.repository,
    source_tier: src.sourceTier,
    archive_ref: src.archiveRef ?? null,
    url: src.url ?? null,
    access_note: src.accessNote ?? null,
  }));

  // 5. Landmarks split (mapData.ts joined with non-binary metadata from imageManifest.json)
  const landmarkRows = (mapMod.MAP_LANDMARKS ?? []).map((lm) => {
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
      source_ids: lm.sourceIds,
      linked_image_metadata: meta
        ? {
            file_id: meta.file,
            caption: meta.caption,
            category: meta.category,
            source: meta.source,
            date: meta.date,
            creator: meta.creator,
            license: meta.license,
            archive_ref: meta.archiveRef ?? null,
            source_url: meta.sourceUrl ?? null,
          }
        : null,
    };
  });

  // 6. Prices split (962 Leek Road history + neighbouring terrace comparables)
  const priceRows = [
    ...(pricesMod.SOLD_PRICES_962 ?? []).map((sale) => ({
      scope: '962_leek_road',
      house_no: '962',
      date: sale.date,
      price_display: sale.price,
      price_gbp: sale.numeric,
      type: sale.type,
      tenure: sale.tenure,
      epc_rating: null,
      epc_status: null,
      epc_valid_until: null,
      floor_area: null,
      notes: sale.notes ?? null,
      source_ids: sale.sourceIds ?? [],
    })),
    ...(pricesMod.TERRACE_SALES ?? []).map((row) => ({
      scope: 'terrace_comparable',
      house_no: row.houseNo,
      date: row.latest,
      earliest_sale: row.earliest,
      price_display: row.latest,
      price_gbp: null,
      type: 'Terraced',
      tenure: null,
      epc_rating: row.epc,
      epc_status: row.epcStatus,
      epc_valid_until: row.epcValidUntil ?? null,
      floor_area: row.area,
      notes: row.notes ?? null,
      source_ids: row.sourceIds ?? [],
    })),
  ];

  // 7. Guided Era Tour split
  const guidedTourRows = (mapMod.GUIDED_TOUR_STOPS ?? []).map((stop) => ({
    step_number: stop.stepNumber,
    id: stop.id,
    era: stop.era,
    title: stop.title,
    short_title: stop.shortTitle,
    landmark_id: stop.landmarkId,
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
  }));

  // 8. Image Manifest metadata split (non-binary)
  const imageManifestRows = imageManifest.map((entry) => ({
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
  }));

  writeJsonl(path.join(resolvedOutDir, 'terrace_ledger.jsonl'), terraceRows);
  writeJsonl(path.join(resolvedOutDir, 'timeline.jsonl'), timelineRows);
  writeJsonl(path.join(resolvedOutDir, 'residents.jsonl'), residentRows);
  writeJsonl(path.join(resolvedOutDir, 'sources.jsonl'), sourceRows);
  writeJsonl(path.join(resolvedOutDir, 'landmarks.jsonl'), landmarkRows);
  writeJsonl(path.join(resolvedOutDir, 'prices.jsonl'), priceRows);
  writeJsonl(path.join(resolvedOutDir, 'guided_tour.jsonl'), guidedTourRows);
  writeJsonl(path.join(resolvedOutDir, 'image_manifest.jsonl'), imageManifestRows);

  const counts = {
    terraceLedger: terraceRows.length,
    timeline: timelineRows.length,
    residents: residentRows.length,
    sources: sourceRows.length,
    landmarks: landmarkRows.length,
    prices: priceRows.length,
    guidedTour: guidedTourRows.length,
    imageManifest: imageManifestRows.length,
  };
  const residentSpan = computeResidentSpan(residentRows);

  const exportedAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(resolvedOutDir, 'README.md'),
    buildDatasetCard({ counts, residentSpan, exportedAt }),
    'utf8'
  );

  const checksumFiles = [
    'README.md',
    'guided_tour.jsonl',
    'image_manifest.jsonl',
    'landmarks.jsonl',
    'prices.jsonl',
    'residents.jsonl',
    'sources.jsonl',
    'terrace_ledger.jsonl',
    'timeline.jsonl',
  ].sort();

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

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
  } else {
    exportHfDataset({ outDir: opts.outDir })
      .then(({ outDir, counts }) => {
        console.log(`Hugging Face dataset export complete -> ${outDir}`);
        console.log(
          `  Splits: terrace_ledger (${counts.terraceLedger}), timeline (${counts.timeline}), residents (${counts.residents}), sources (${counts.sources}), landmarks (${counts.landmarks}), prices (${counts.prices}), guided_tour (${counts.guidedTour}), image_manifest (${counts.imageManifest})`
        );
        console.log('  Dataset Card: README.md (private image binaries excluded)');
      })
      .catch((err) => {
        console.error(
          `HF dataset export failed: ${err instanceof Error ? err.message : String(err)}`
        );
        process.exit(1);
      });
  }
}
