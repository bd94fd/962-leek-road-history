import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPARISON_PAIRS } from './comparisonPairs';
import { ARCHIVAL_DATASET, deriveModernResidents, deriveResidents } from './deriveHistory';
import { HF_EXPORT_ALLOWED_FILES, HF_EXPORT_SPLIT_FILES } from './hfDatasetMappers';
import imageManifestJson from './imageManifest.json';
import { LOCAL_STORIES, WALKING_ADVENTURES } from './localStories';
import { BGS_BOREHOLES, GUIDED_TOURS, MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from './mapData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from './pricesData';
import { SOURCES } from './sources';
import { TIMELINE } from './timelineData';
import { TIMELINE_SPATIAL_LAYERS } from './timelineSpatialLayers';

describe('Hugging Face open dataset export (offline)', () => {
  it('exports all 18 JSONL splits and Dataset Card YAML frontmatter without private image binaries', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-hf-export-'));
    try {
      const scriptPath = path.resolve(process.cwd(), 'scripts', 'export-hf-dataset.mjs');
      const stdout = execFileSync(process.execPath, [scriptPath, '--out', tmpDir], {
        encoding: 'utf8',
      });
      expect(stdout).toContain('Hugging Face dataset export complete');

      const expectedFiles = [...HF_EXPORT_ALLOWED_FILES];
      const producedFiles = fs.readdirSync(tmpDir);
      expect(producedFiles.sort()).toEqual([...expectedFiles].sort());

      // Strict allowlist + zero binary files (including .avif)
      const allowlist = new Set<string>(HF_EXPORT_ALLOWED_FILES);
      for (const file of producedFiles) {
        expect(allowlist.has(file), `Unexpected file in HF export: ${file}`).toBe(true);
        expect(file).not.toMatch(/\.(png|jpg|jpeg|webp|avif|gif|pdf)$/i);
      }

      // Validate SHA256SUMS.txt covers all 18 JSONL splits + README.md with exact SHA-256 digests
      const checksumRaw = fs.readFileSync(path.join(tmpDir, 'SHA256SUMS.txt'), 'utf8').trim();
      const checksumLines = checksumRaw.split('\n');
      const expectedHashedFiles = expectedFiles.filter((f) => f !== 'SHA256SUMS.txt').sort();
      expect(checksumLines).toHaveLength(expectedHashedFiles.length);
      const parsedChecksums = checksumLines.map((line) => {
        const match = line.match(/^([0-9a-f]{64}) {2}(.+)$/);
        expect(match, `Invalid SHA256SUMS.txt line: "${line}"`).not.toBeNull();
        return { hash: match?.[1] ?? '', file: match?.[2] ?? '' };
      });
      expect(parsedChecksums.map((entry) => entry.file)).toEqual(expectedHashedFiles);
      for (const { hash, file } of parsedChecksums) {
        const actualHash = crypto
          .createHash('sha256')
          .update(fs.readFileSync(path.join(tmpDir, file)))
          .digest('hex');
        expect(hash, `SHA-256 mismatch for ${file}`).toBe(actualHash);
      }

      // Validate every JSONL file parses cleanly line-by-line and collect parsed rows
      const rowsByFile: Record<string, Record<string, unknown>[]> = {};
      for (const jsonlFile of HF_EXPORT_SPLIT_FILES) {
        const raw = fs.readFileSync(path.join(tmpDir, jsonlFile), 'utf8').trim();
        const lines = raw.split('\n');
        expect(lines.length).toBeGreaterThan(0);
        rowsByFile[jsonlFile] = lines.map((line) => {
          const parsed = JSON.parse(line) as Record<string, unknown>;
          expect(typeof parsed).toBe('object');
          expect(parsed).not.toBeNull();
          return parsed;
        });
      }

      const verifiedResidents = deriveResidents(ARCHIVAL_DATASET);
      const verifiedModernResidents = deriveModernResidents(ARCHIVAL_DATASET);
      const expectedVerifiedSlots = ARCHIVAL_DATASET.transcriptions.filter(
        (rec) =>
          rec.recordType === 'archive_slot' &&
          rec.transcriptionStatus === 'verified' &&
          rec.evidenceConfidence === 'verified'
      );

      const expectedGuidedTourStops = GUIDED_TOURS.reduce(
        (sum, tour) => sum + tour.stops.length,
        0
      );

      expect(rowsByFile['terrace_ledger.jsonl']).toHaveLength(41);
      expect(rowsByFile['timeline.jsonl']).toHaveLength(TIMELINE.length);
      expect(rowsByFile['residents.jsonl']).toHaveLength(
        verifiedResidents.length + verifiedModernResidents.length
      );
      expect(rowsByFile['sources.jsonl']).toHaveLength(Object.keys(SOURCES).length);
      expect(rowsByFile['landmarks.jsonl']).toHaveLength(MAP_LANDMARKS.length);
      expect(rowsByFile['prices.jsonl']).toHaveLength(
        SOLD_PRICES_962.length + TERRACE_SALES.length + TERRACE_EPC_ONLY.length
      );
      expect(rowsByFile['guided_tour.jsonl']).toHaveLength(expectedGuidedTourStops);
      expect(rowsByFile['image_manifest.jsonl']).toHaveLength(imageManifestJson.length);
      expect(rowsByFile['local_stories.jsonl']).toHaveLength(LOCAL_STORIES.length);
      expect(rowsByFile['walking_adventures.jsonl']).toHaveLength(WALKING_ADVENTURES.length);
      expect(rowsByFile['archival_catalogue.jsonl']).toHaveLength(expectedVerifiedSlots.length);
      expect(rowsByFile['excluded_homonyms.jsonl']).toHaveLength(
        ARCHIVAL_DATASET.excludedHomonyms?.length ?? 0
      );
      expect(rowsByFile['archives.jsonl']).toHaveLength(ARCHIVAL_DATASET.archives.length);
      expect(rowsByFile['follow_up_tasks.jsonl']).toHaveLength(
        ARCHIVAL_DATASET.followUpTasks?.length ?? 0
      );
      expect(rowsByFile['bgs_boreholes.jsonl']).toHaveLength(BGS_BOREHOLES.length);
      expect(rowsByFile['statutory_heritage.jsonl']).toHaveLength(
        STATUTORY_HERITAGE_RECORDS.length
      );
      expect(rowsByFile['comparison_pairs.jsonl']).toHaveLength(COMPARISON_PAIRS.length);
      expect(rowsByFile['timeline_spatial_layers.jsonl']).toHaveLength(
        Object.keys(TIMELINE_SPATIAL_LAYERS).length
      );

      // Guided tour split spans both chronological-era and industrial-mining-railway tours
      const tourIds = new Set(rowsByFile['guided_tour.jsonl'].map((r) => r.tour_id));
      expect(tourIds).toEqual(new Set(['chronological-era', 'industrial-mining-railway']));
      for (const row of rowsByFile['guided_tour.jsonl']) {
        expect(typeof row.tour_id).toBe('string');
        expect(String(row.tour_id).length).toBeGreaterThan(0);
        expect(typeof row.tour_title).toBe('string');
        expect(String(row.tour_title).length).toBeGreaterThan(0);
      }

      // Residents split must have non-null dates, earliest_attested, latest_attested matching deriveResidents()
      for (const row of rowsByFile['residents.jsonl']) {
        expect(typeof row.dates).toBe('string');
        expect(String(row.dates).length).toBeGreaterThan(0);
        expect(typeof row.earliest_attested).toBe('string');
        expect(typeof row.latest_attested).toBe('string');
        expect(row.transcription_status).toBe('verified');
        expect(row.evidence_confidence).toBe('verified');
      }

      // Prices split includes 962_leek_road, terrace_comparable, and terrace_epc_only scopes
      const scopes = new Set(rowsByFile['prices.jsonl'].map((r) => r.scope));
      expect(scopes).toEqual(new Set(['962_leek_road', 'terrace_comparable', 'terrace_epc_only']));
      const epcOnlyRows = rowsByFile['prices.jsonl'].filter((r) => r.scope === 'terrace_epc_only');
      expect(epcOnlyRows.map((r) => r.house_no)).toEqual(['942', '1004']);
      for (const row of rowsByFile['prices.jsonl']) {
        if (row.scope === 'terrace_epc_only') {
          expect(row.price_gbp).toBeNull();
          expect(row.date).toBeNull();
          expect(row.price_display).toBeNull();
          expect(typeof row.wall_construction).toBe('string');
          expect(typeof row.epc_ref).toBe('string');
          expect(String(row.epc_ref).length).toBeGreaterThan(0);
        } else {
          expect(typeof row.price_gbp).toBe('number');
          expect(Number.isInteger(row.price_gbp)).toBe(true);
          expect(Number(row.price_gbp)).toBeGreaterThan(0);
          expect(typeof row.date).toBe('string');
          expect(typeof row.price_display).toBe('string');
          expect(row.date).not.toBe(row.price_display);
          expect(String(row.price_display)).toMatch(/^£[\d,]+$/);
        }
        if (row.scope === '962_leek_road') {
          expect(row.type).toBe('Terraced');
          expect(row.tenure).toBe('Freehold');
          expect(typeof row.notes).toBe('string');
          expect(String(row.notes).length).toBeGreaterThan(0);
        }
      }

      // Archival catalogue split includes only verified archive_slot entries and zero homonyms
      for (const row of rowsByFile['archival_catalogue.jsonl']) {
        expect(row.record_type).toBe('archive_slot');
        expect(row.transcription_status).toBe('verified');
        expect(row.evidence_confidence).toBe('verified');
        expect(JSON.stringify(row)).not.toMatch(/ST6\s*8PE|Norton\s+Green/i);
      }

      // Image manifest split includes required non-binary creator metadata
      for (const row of rowsByFile['image_manifest.jsonl']) {
        expect(typeof row.creator).toBe('string');
        expect(String(row.creator).length).toBeGreaterThan(0);
      }

      // Validate Dataset Card YAML frontmatter, multi-license table, dynamic resident span (1911–1983), and all 18 splits
      const readme = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
      expect(readme.startsWith('---\n')).toBe(true);
      expect(readme).toContain('configs:');
      expect(readme).toContain('data_files:');
      expect(readme).toContain('license: other');
      expect(readme).toContain('license_name:');
      expect(readme).toContain('Total `image_manifest.jsonl` rows:** 251');
      expect(readme).toContain('1911–1983');
      expect(readme).not.toContain('1911–1946');
      expect(readme).toContain('`source_tier`');
      expect(readme).not.toContain('`sourceTier`');
      expect(readme).toContain('secondaryLeads.json');
      expect(HF_EXPORT_SPLIT_FILES).toHaveLength(18);
      for (const splitFile of HF_EXPORT_SPLIT_FILES) {
        expect(readme).toContain(splitFile);
      }
      expect(readme).toContain('bgs_boreholes.jsonl');
      expect(readme).toContain('statutory_heritage.jsonl');
      expect(readme).toContain('comparison_pairs.jsonl');
      expect(readme).toContain('timeline_spatial_layers.jsonl');
      expect(readme).toContain('huggingface-cli upload');

      // Validate residents.jsonl includes source_citation and source_url
      const residentLines = fs
        .readFileSync(path.join(tmpDir, 'residents.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line));
      expect(residentLines).toHaveLength(9);
      for (const row of residentLines) {
        expect(typeof row.source_citation).toBe('string');
        expect(row.source_citation.length).toBeGreaterThan(0);
        expect(typeof row.source_url).toBe('string');
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('keeps publish-hf-dataset.yml EXPECTED_FILES allowlist in exact parity with HF_EXPORT_ALLOWED_FILES', () => {
    const workflowPath = path.resolve(
      process.cwd(),
      '.github',
      'workflows',
      'publish-hf-dataset.yml'
    );
    const workflowContent = fs.readFileSync(workflowPath, 'utf8');
    const match = workflowContent.match(/EXPECTED_FILES=\(([\s\S]*?)\)/);
    expect(match).not.toBeNull();
    const workflowFiles = (match?.[1] ?? '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    expect(workflowFiles).toEqual([...HF_EXPORT_ALLOWED_FILES]);
  });
});
