#!/usr/bin/env node
/**
 * Offline Hugging Face Open Dataset Exporter for 962 Leek Road / Trent Terrace.
 *
 * Exports verified structured historical data across 11 normalized .jsonl splits
 * (terrace ledger, timeline, resident attestations, verified sources, corridor
 * landmarks, sold prices, guided tour, image metadata, local stories, walking
 * adventures, and verified archival catalogue records — explicitly EXCLUDING all
 * private image binaries) into a Hugging Face Datasets-ready directory
 * (`dist/hf-dataset/` by default).
 *
 * Does NOT auto-publish externally.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_OUT_DIR = path.join(ROOT, 'dist', 'hf-dataset');

function printHelp() {
  console.log(`Usage: node scripts/export-hf-dataset.mjs [options]

Exports verified structured historical archive data into a Hugging Face
Datasets-ready local directory containing 11 normalized .jsonl splits and a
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
| \`prices.jsonl\` | ${counts.prices} | Verified HM Land Registry Price Paid records (parsed integer \`price_gbp\`, separate \`date\` and \`price_display\`) and official GOV.UK EPC metrics for 962 Leek Road and neighbouring Trent Terrace comparables (\`scope\`: \`962_leek_road\` / \`terrace_comparable\`). |
| \`guided_tour.jsonl\` | ${counts.guidedTour} | Curated 6-stop chronological Guided Era Tour waypoints with historic OS overlay presets and camera coordinates. |
| \`image_manifest.jsonl\` | ${counts.imageManifest} | Non-binary provenance metadata (caption, alt text, creator, date, archive reference, licence, source URL) for all ${counts.imageManifest} verified archive plates. |
| \`local_stories.jsonl\` | ${counts.localStories} | Verified read-aloud local history stories along the Bucknall & Caldon Canal walking corridor (with image filenames as metadata only). |
| \`walking_adventures.jsonl\` | ${counts.walkingAdventures} | Curated themed walking adventure loops derived from verified corridor landmark coordinates (with image filenames as metadata only). |
| \`archival_catalogue.jsonl\` | ${counts.archivalCatalogue} | Verified primary-source \`archive_slot\` catalogue transcriptions from The National Archives, Staffordshire Record Office, Stoke-on-Trent City Archives, and UK official records (excluding pending leads and Norton Green \`ST6 8PE\` homonyms). |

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
  note      = {Structured historical ledger, timeline, resident attestations, citations, prices, guided tour, local stories, walking adventures, archival catalogue, and corridor GIS metadata (no image binaries)}
}
\`\`\`
`;
}

export async function exportHfDataset({ outDir = DEFAULT_OUT_DIR } = {}) {
  const resolvedOutDir = path.resolve(outDir);
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  const [terraceMod, timelineMod, sourcesMod, mapMod, pricesMod, localStoriesMod, mappersMod] =
    await Promise.all([
      importTsModule(path.join(ROOT, 'src', 'data', 'terraceLedger.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'timelineData.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'sources.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'mapData.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'pricesData.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'localStories.ts')),
      importTsModule(path.join(ROOT, 'src', 'data', 'hfDatasetMappers.ts')),
    ]);

  const archivalRecords = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'archivalRecords.json'), 'utf8')
  );
  const imageManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'imageManifest.json'), 'utf8')
  );
  const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));

  const terraceRows = mappersMod.mapTerraceLedgerRows(terraceMod.TERRACE_BAYS ?? []);
  const timelineRows = mappersMod.mapTimelineRows(timelineMod.TIMELINE ?? []);
  const residentRows = mappersMod.mapResidentRows(archivalRecords);
  const sourceRows = mappersMod.mapSourceRows(sourcesMod.SOURCES ?? {});
  const landmarkRows = mappersMod.mapLandmarkRows(mapMod.MAP_LANDMARKS ?? [], manifestByFile);
  const priceRows = mappersMod.mapPriceRows(
    pricesMod.SOLD_PRICES_962 ?? [],
    pricesMod.TERRACE_SALES ?? []
  );
  const guidedTourRows = mappersMod.mapGuidedTourRows(mapMod.GUIDED_TOUR_STOPS ?? []);
  const imageManifestRows = mappersMod.mapImageManifestRows(imageManifest);
  const localStoryRows = mappersMod.mapLocalStoryRows(localStoriesMod.LOCAL_STORIES ?? []);
  const walkingAdventureRows = mappersMod.mapWalkingAdventureRows(
    localStoriesMod.WALKING_ADVENTURES ?? []
  );
  const archivalCatalogueRows = mappersMod.mapArchivalCatalogueRows(archivalRecords);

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
  };
  const residentSpan = mappersMod.computeResidentSpan(residentRows);

  const exportedAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(resolvedOutDir, 'README.md'),
    buildDatasetCard({ counts, residentSpan, exportedAt }),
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
          `  Splits (11): terrace_ledger (${counts.terraceLedger}), timeline (${counts.timeline}), residents (${counts.residents}), sources (${counts.sources}), landmarks (${counts.landmarks}), prices (${counts.prices}), guided_tour (${counts.guidedTour}), image_manifest (${counts.imageManifest}), local_stories (${counts.localStories}), walking_adventures (${counts.walkingAdventures}), archival_catalogue (${counts.archivalCatalogue})`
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
