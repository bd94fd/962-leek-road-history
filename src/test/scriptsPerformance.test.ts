// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
// @ts-expect-error untyped Node ESM script module
import { validateCandidateSecondaryLead } from '../../scripts/lib/ingestion-gate.mjs';
import {
  getTsModuleLoaderTempDir,
  loadTsModule,
  loadTsModules,
  resetTsModuleLoaderCache,
  // @ts-expect-error untyped Node ESM script module
} from '../../scripts/lib/ts-module-loader.mjs';
import { copyFilteredPublicAssets } from '../../vite.config';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

describe('Scripts & Build Performance Optimizations (Fixes 10, 11, 12)', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('Fix 10: validateCandidateSecondaryLead supports skipSchemaValidation while preserving provenance checks', () => {
    const validLead = {
      id: 'perf-test-1',
      title: 'Trent Terrace 1891 Census Entry',
      sourceTier: 'secondary',
      repository: 'Staffordshire Archives',
      url: 'https://www.nationalarchives.gov.uk/example-record',
      year: 1891,
      summary: 'Census lead for 962 Leek Road, Bucknall, Stoke-on-Trent.',
    };

    const fullResult = validateCandidateSecondaryLead(validLead, {});
    const fastResult = validateCandidateSecondaryLead(validLead, { skipSchemaValidation: true });
    expect(fullResult.valid).toBe(false);
    expect(fullResult.errors.length).toBeGreaterThan(0);
    expect(fastResult.valid).toBe(true);
    expect(fastResult.errors).toEqual([]);

    // Homonym exclusion must still fire even when skipSchemaValidation is true
    const homonymLead = {
      ...validLead,
      id: 'perf-test-homonym',
      title: 'Bucknall, Lincolnshire Parish Record',
      summary: 'A house in Bucknall, Lincolnshire unrelated to Staffordshire.',
    };
    const homonymResult = validateCandidateSecondaryLead(homonymLead, {
      skipSchemaValidation: true,
    });
    expect(homonymResult.valid).toBe(false);
    expect(homonymResult.errors.some((e: string) => /homonym/i.test(e))).toBe(true);
  });

  it('Fix 11: ts-module-loader batches TypeScript builds, caches modules in-process, and cleans up on reset', async () => {
    resetTsModuleLoaderCache();
    expect(getTsModuleLoaderTempDir()).toBeNull();

    const first = await loadTsModules([
      path.join(ROOT, 'src/data/overviewData.ts'),
      path.join(ROOT, 'src/data/residentsData.ts'),
    ]);
    expect(first.length).toBe(2);
    const tempDir = getTsModuleLoaderTempDir();
    expect(tempDir).toBeTruthy();
    if (tempDir) {
      expect(fs.existsSync(tempDir)).toBe(true);
    }

    // Second call returns the exact cached module object without rebuilding
    const overviewMod = await loadTsModule(path.join(ROOT, 'src/data/overviewData.ts'));
    expect(overviewMod).toBe(first[0]);
    expect(typeof overviewMod.GALLERY_COUNT).toBe('number');

    resetTsModuleLoaderCache();
    expect(getTsModuleLoaderTempDir()).toBeNull();
  });

  it('Fix 12: copyFilteredPublicAssets copies allowed files concurrently and filters raw images', async () => {
    const srcDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek-pub-src-'));
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek-pub-out-'));
    tempDirs.push(srcDir, outDir);

    fs.mkdirSync(path.join(srcDir, 'images', 'optimized'), { recursive: true });
    fs.mkdirSync(path.join(srcDir, 'audio'), { recursive: true });
    fs.writeFileSync(path.join(srcDir, '_headers'), '/*\n  X-Test: 1\n');
    fs.writeFileSync(path.join(srcDir, 'images', 'raw-source.jpg'), 'raw-jpg-bytes');
    fs.writeFileSync(path.join(srcDir, 'images', 'optimized', 'plate.full.abc123.webp'), 'webp');
    fs.writeFileSync(path.join(srcDir, 'audio', 'clip.mp3'), 'mp3-bytes');

    await copyFilteredPublicAssets(srcDir, outDir, 4);

    expect(fs.existsSync(path.join(outDir, '_headers'))).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'images', 'optimized', 'plate.full.abc123.webp'))).toBe(
      true
    );
    expect(fs.existsSync(path.join(outDir, 'audio', 'clip.mp3'))).toBe(true);
    // Raw unoptimized images under public/images/ must never be copied into dist/
    expect(fs.existsSync(path.join(outDir, 'images', 'raw-source.jpg'))).toBe(false);
  });
});
