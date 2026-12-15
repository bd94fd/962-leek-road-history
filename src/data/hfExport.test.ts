import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecordsJson from './archivalRecords.json';
import { TIMELINE } from './timelineData';

describe('Hugging Face open dataset export (offline)', () => {
  it('exports valid JSONL splits and Dataset Card YAML frontmatter without private image binaries', () => {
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
        'README.md',
      ];
      const producedFiles = fs.readdirSync(tmpDir);
      expect(producedFiles.sort()).toEqual(expectedFiles.sort());

      // Ensure zero image binary files were exported
      for (const file of producedFiles) {
        expect(file).not.toMatch(/\.(png|jpg|jpeg|webp)$/i);
      }

      // Validate every JSONL file parses cleanly line-by-line and has expected counts
      const counts: Record<string, number> = {};
      for (const jsonlFile of expectedFiles.filter((f) => f.endsWith('.jsonl'))) {
        const raw = fs.readFileSync(path.join(tmpDir, jsonlFile), 'utf8').trim();
        const lines = raw.split('\n');
        expect(lines.length).toBeGreaterThan(0);
        counts[jsonlFile] = lines.length;
        for (const line of lines) {
          const parsed = JSON.parse(line);
          expect(typeof parsed).toBe('object');
          expect(parsed).not.toBeNull();
        }
      }

      const expectedResidentCount = archivalRecordsJson.transcriptions.filter(
        (rec) => rec.recordType === 'resident_attestation'
      ).length;

      expect(counts['terrace_ledger.jsonl']).toBe(41);
      expect(counts['timeline.jsonl']).toBe(TIMELINE.length);
      expect(counts['timeline.jsonl']).toBeGreaterThanOrEqual(22);
      expect(counts['residents.jsonl']).toBe(expectedResidentCount);
      expect(counts['residents.jsonl']).toBeGreaterThanOrEqual(7);
      expect(counts['sources.jsonl']).toBeGreaterThanOrEqual(100);
      expect(counts['landmarks.jsonl']).toBeGreaterThanOrEqual(6);

      // Validate Dataset Card YAML frontmatter & required keys
      const readme = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
      expect(readme.startsWith('---\n')).toBe(true);
      expect(readme).toContain('configs:');
      expect(readme).toContain('data_files:');
      expect(readme).toContain('license: cc-by-4.0');
      expect(readme).toContain('terrace_ledger.jsonl');
      expect(readme).toContain('landmarks.jsonl');
      expect(readme).toContain('huggingface-cli upload');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
