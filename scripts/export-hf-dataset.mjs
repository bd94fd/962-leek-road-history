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

function buildDatasetCard({ counts, exportedAt }) {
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
---

# 962 Leek Road (formerly Trent Terrace), Stoke-on-Trent, ST1 6AT — Structured Historical Dataset

A verified, citation-backed local history and historical GIS dataset tracing **962 Leek Road** (formerly **Trent Terrace**, Bucknall / Hanley, Stoke-on-Trent, \`ST1 6AT\`, OS Sheet Staffordshire XII.14, Grid Ref \`SJ 898 477\`) from Domesday (\`1066\`) to \`2026\`.

> **Privacy & Copyright Notice:** This open dataset export contains **structured text, coordinates, archival citations, and metadata only**. All private property-listing images and local archive image binaries under \`public/images/\` are strictly excluded from this export.

## Dataset Splits

| File | Records | Description |
| --- | ---: | --- |
| \`terrace_ledger.jsonl\` | ${counts.terraceLedger} | Complete 41-bay architectural & numbering ledger (21 southern bays 938/938a–978, central passage, 20 northern bays 980–1018) with pre-1950s Trent Terrace numbering bridge status. |
| \`timeline.jsonl\` | ${counts.timeline} | Chronological history from Domesday (\`1066/1086\`) through turnpike, railway, colliery, WWI Gas Depot, WWII bomb damage, and modern HMLR records (\`2026\`). |
| \`residents.jsonl\` | ${counts.residents} | Verified pre-1950s Trent Terrace resident attestations (\`1911–1946\`) from primary census, Gazette, CWGC, and Ceramic Society sources (excluding the Norton Green \`ST6 8PE\` homonym). |
| \`sources.jsonl\` | ${counts.sources} | Full provenance registry with \`sourceTier\` (\`primary\`, \`official\`, \`secondary\`), repository, archive reference, and deep links. |
| \`landmarks.jsonl\` | ${counts.landmarks} | Geo-tagged Bucknall / Hanley corridor landmarks and archive photo coordinates (\`WGS84\` + OS Grid Reference) joined with non-binary manifest metadata. |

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
  note      = {Structured historical ledger, timeline, resident attestations, citations, and corridor GIS metadata (no image binaries)}
}
\`\`\`
`;
}

export async function exportHfDataset({ outDir = DEFAULT_OUT_DIR } = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const [terraceMod, timelineMod, sourcesMod, mapMod] = await Promise.all([
    importTsModule(path.join(ROOT, 'src', 'data', 'terraceLedger.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'sources.ts')),
    importTsModule(path.join(ROOT, 'src', 'data', 'mapData.ts')),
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
        : bay.numberingBridge?.reason ?? '',
    source_ids:
      bay.numberingBridge?.status === 'proven'
        ? [bay.numberingBridge.sourceId]
        : bay.numberingBridge?.pendingSources ?? [],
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

  // 3. Residents split (from archivalRecords.json transcriptions)
  const residentRows = (archivalRecords.transcriptions ?? [])
    .filter((rec) => rec.recordType === 'resident_attestation')
    .map((rec) => ({
      id: rec.id,
      transcription_status: rec.transcriptionStatus,
      evidence_confidence: rec.evidenceConfidence,
      old_trent_terrace_no: rec.historicAddress?.pre1950sNumber ?? null,
      numeric_order: rec.historicAddress?.numericOrder ?? null,
      address_as_recorded: rec.historicAddress?.addressAsRecorded ?? null,
      name: rec.resident?.name ?? null,
      dates: rec.resident?.dates ?? null,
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
            license: meta.license,
            archive_ref: meta.archiveRef ?? null,
            source_url: meta.sourceUrl ?? null,
          }
        : null,
    };
  });

  writeJsonl(path.join(resolvedOutDir, 'terrace_ledger.jsonl'), terraceRows);
  writeJsonl(path.join(resolvedOutDir, 'timeline.jsonl'), timelineRows);
  writeJsonl(path.join(resolvedOutDir, 'residents.jsonl'), residentRows);
  writeJsonl(path.join(resolvedOutDir, 'sources.jsonl'), sourceRows);
  writeJsonl(path.join(resolvedOutDir, 'landmarks.jsonl'), landmarkRows);

  const counts = {
    terraceLedger: terraceRows.length,
    timeline: timelineRows.length,
    residents: residentRows.length,
    sources: sourceRows.length,
    landmarks: landmarkRows.length,
  };

  const exportedAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(resolvedOutDir, 'README.md'),
    buildDatasetCard({ counts, exportedAt }),
    'utf8'
  );

  return { outDir: resolvedOutDir, counts, exportedAt };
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
          `  Splits: terrace_ledger (${counts.terraceLedger}), timeline (${counts.timeline}), residents (${counts.residents}), sources (${counts.sources}), landmarks (${counts.landmarks})`
        );
        console.log('  Dataset Card: README.md (private image binaries excluded)');
      })
      .catch((err) => {
        console.error(`HF dataset export failed: ${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
      });
  }
}
