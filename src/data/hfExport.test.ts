import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARCHIVAL_DATASET, deriveResidents } from './deriveHistory';
import imageManifestJson from './imageManifest.json';
import { GUIDED_TOUR_STOPS, MAP_LANDMARKS } from './mapData';
import { SOLD_PRICES_962, TERRACE_SALES } from './pricesData';
import { TIMELINE } from './timelineData';

describe('Hugging Face open dataset export (offline)', () => {
  it('exports all 8 JSONL splits and Dataset Card YAML frontmatter without private image binaries', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-hf-export-'));
    try {
      const scriptPath = path.resolve(process.cwd(), 'scripts', 'export-hf-dataset.mjs');
      const stdout = execFileSync(process.execPath, [scriptPath, '--out', tmpDir], {
        encoding: 'utf8',
      });
      expect(stdout).toContain('Hugging Face dataset export complete');

      const expectedFiles = [
        'terrace_ledger.jsonl',
        'timeline.jsonl',
        'residents.jsonl',
        'sources.jsonl',
        'landmarks.jsonl',
        'prices.jsonl',
        'guided_tour.jsonl',
        'image_manifest.jsonl',
        'README.md',
        'SHA256SUMS.txt',
      ];
      const producedFiles = fs.readdirSync(tmpDir);
      expect(producedFiles.sort()).toEqual(expectedFiles.sort());

      // Validate SHA256SUMS.txt covers all 8 JSONL splits + README.md with exact SHA-256 digests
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

      // Ensure zero image binary files were exported
      for (const file of producedFiles) {
        expect(file).not.toMatch(/\.(png|jpg|jpeg|webp)$/i);
      }

      // Validate every JSONL file parses cleanly line-by-line and collect parsed rows
      const rowsByFile: Record<string, Record<string, unknown>[]> = {};
      for (const jsonlFile of expectedFiles.filter((f) => f.endsWith('.jsonl'))) {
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
      expect(rowsByFile['terrace_ledger.jsonl']).toHaveLength(41);
      expect(rowsByFile['timeline.jsonl']).toHaveLength(TIMELINE.length);
      expect(rowsByFile['residents.jsonl']).toHaveLength(verifiedResidents.length);
      expect(rowsByFile['sources.jsonl'].length).toBeGreaterThanOrEqual(100);
      expect(rowsByFile['landmarks.jsonl']).toHaveLength(MAP_LANDMARKS.length);
      expect(rowsByFile['prices.jsonl']).toHaveLength(
        SOLD_PRICES_962.length + TERRACE_SALES.length
      );
      expect(rowsByFile['guided_tour.jsonl']).toHaveLength(GUIDED_TOUR_STOPS.length);
      expect(rowsByFile['image_manifest.jsonl']).toHaveLength(imageManifestJson.length);

      // Residents split must have non-null dates, earliest_attested, latest_attested matching deriveResidents()
      for (const row of rowsByFile['residents.jsonl']) {
        expect(typeof row.dates).toBe('string');
        expect(String(row.dates).length).toBeGreaterThan(0);
        expect(typeof row.earliest_attested).toBe('string');
        expect(typeof row.latest_attested).toBe('string');
        expect(row.transcription_status).toBe('verified');
        expect(row.evidence_confidence).toBe('verified');
      }

      // Prices split includes both 962_leek_road and terrace_comparable scopes
      const scopes = new Set(rowsByFile['prices.jsonl'].map((r) => r.scope));
      expect(scopes).toEqual(new Set(['962_leek_road', 'terrace_comparable']));

      // Image manifest split includes required non-binary creator metadata
      for (const row of rowsByFile['image_manifest.jsonl']) {
        expect(typeof row.creator).toBe('string');
        expect(String(row.creator).length).toBeGreaterThan(0);
      }

      // Validate Dataset Card YAML frontmatter, dynamic resident span (1911–1960), and all 8 splits
      const readme = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
      expect(readme.startsWith('---\n')).toBe(true);
      expect(readme).toContain('configs:');
      expect(readme).toContain('data_files:');
      expect(readme).toContain('license: cc-by-4.0');
      expect(readme).toContain('1911–1960');
      expect(readme).not.toContain('1911–1946');
      for (const splitFile of expectedFiles.filter((f) => f.endsWith('.jsonl'))) {
        expect(readme).toContain(splitFile);
      }
      expect(readme).toContain('huggingface-cli upload');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
