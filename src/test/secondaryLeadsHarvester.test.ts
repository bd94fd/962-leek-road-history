// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
}

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Secondary seed harvester, OCR draft schema alignment & secondaryLeads.json isolation', () => {
  it('covers all 9 eastern corridor localities in scripts/research/secondary-seeds.json', () => {
    const seedsData = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'research', 'secondary-seeds.json'), 'utf8')
    );
    const covered = new Set<string>();
    for (const seed of seedsData.seeds) {
      for (const loc of seed.localities) {
        covered.add(loc);
      }
    }
    for (const expected of [
      '962 Leek Road',
      'Trent Terrace',
      'Milton',
      'Abbey Hulton',
      'Bucknall',
      'Birches Head',
      'Carmountside',
      'Foxley',
      'Caldon Canal',
    ]) {
      expect(covered.has(expected)).toBe(true);
    }
  });

  it('supports --dry-run with zero network calls and refuses to overwrite canonical files', async () => {
    const { runSecondaryHarvester } = await importScript(
      'scripts/research/discover-secondary-leads.mjs'
    );
    const cacheDir = makeTempDir('sec-harvester-dry-');
    const mockFetch = vi.fn();

    const preview = await runSecondaryHarvester(['--dry-run', '--locality', 'Bucknall'], {
      cacheDir,
      fetchImpl: mockFetch,
      silent: true,
    });

    expect(preview.dryRun).toBe(true);
    expect(preview.seedCount).toBeGreaterThanOrEqual(2);
    expect(mockFetch).not.toHaveBeenCalled();

    await expect(
      runSecondaryHarvester(
        ['--dry-run', '--out', path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.json')],
        { cacheDir, fetchImpl: mockFetch, silent: true }
      )
    ).rejects.toThrow(/Refusing to overwrite canonical file/i);

    await expect(
      runSecondaryHarvester(
        ['--dry-run', '--out', path.join(REPO_ROOT, 'src', 'data', 'sources.ts')],
        { cacheDir, fetchImpl: mockFetch, silent: true }
      )
    ).rejects.toThrow(/Refusing to overwrite canonical file/i);
  });

  it('harvests HTML and RSS fixtures into quarantined SecondaryLead records while rejecting homonyms and disallowed domains', async () => {
    const { runSecondaryHarvester } = await importScript(
      'scripts/research/discover-secondary-leads.mjs'
    );
    const { validateSecondaryLeadsDataset, DEFAULT_SECONDARY_LEADS_SCHEMA_PATH } =
      await importScript('scripts/validate-records.mjs');

    const tmpDir = makeTempDir('sec-harvester-live-');
    const seedsPath = path.join(tmpDir, 'seeds.json');
    const outPath = path.join(tmpDir, 'out.json');
    const cacheDir = path.join(tmpDir, 'cache');

    fs.writeFileSync(
      seedsPath,
      JSON.stringify({
        seeds: [
          {
            id: 'html_ok',
            title: 'Bucknall Heritage Page',
            url: 'https://example-heritage.org.uk/bucknall',
            type: 'html',
            sourceCategory: 'heritage_site',
            localities: ['Bucknall', 'Trent Terrace'],
          },
          {
            id: 'rss_mixed',
            title: 'Caldon Canal Local Blog RSS',
            url: 'https://example-blog.org.uk/feed.xml',
            type: 'rss',
            sourceCategory: 'local_blog',
            localities: ['Caldon Canal', 'Milton'],
          },
          {
            id: 'disallowed_seed',
            title: 'Commercial Aggregator',
            url: 'https://www.192.com/atoz/people/stoke-on-trent/',
            type: 'html',
            sourceCategory: 'regional_article',
            localities: ['Bucknall'],
          },
        ],
      }),
      'utf8'
    );

    const mockFetch = vi.fn(async (url: string) => {
      if (url.includes('bucknall')) {
        return new Response(
          `<!doctype html><html><head><title>Bucknall & Trent Terrace Notes</title><meta name="description" content="Local history of Bucknall and Trent Terrace along Leek Road."></head><body><p>In 1910 the valuation survey (IR 58/79861) recorded cottages along Trent Terrace near the River Trent bridge in Bucknall.</p></body></html>`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        );
      }
      return new Response(
        `<?xml version="1.0"?><rss version="2.0"><channel><item><title>Milton Wharf on the Caldon Canal (1777)</title><link>https://example-blog.org.uk/milton-wharf</link><description>Notes on Caldon Canal lime traffic at Milton and Foxley citing SD 1085.</description></item><item><title>Norton Green Homonym</title><link>https://example-blog.org.uk/norton-green</link><description>4 Trent Terrace, Ball Lane, Norton Green, ST6 8PE.</description></item></channel></rss>`,
        { status: 200, headers: { 'content-type': 'application/rss+xml' } }
      );
    });

    const report = await runSecondaryHarvester(['--out', outPath], {
      seedsPath,
      cacheDir,
      fetchImpl: mockFetch,
      sleep: async () => {},
      silent: true,
    });

    expect(report.dryRun).toBe(false);
    expect(report.leads).toHaveLength(2);
    expect(report.rejected).toHaveLength(2); // 192.com seed + Norton Green RSS item
    expect(fs.existsSync(outPath)).toBe(true);

    const schema = JSON.parse(fs.readFileSync(DEFAULT_SECONDARY_LEADS_SCHEMA_PATH, 'utf8'));
    const validationErrors = validateSecondaryLeadsDataset(
      {
        datasetVersion: report.datasetVersion,
        quarantinePolicy: report.quarantinePolicy,
        leads: report.leads,
      },
      schema
    );
    expect(validationErrors).toEqual([]);
  });

  it('produces schema-valid archivalRecords.json drafts from ocr-archival-scan.mjs and isolates secondaryLeads.json from deriveHistory.ts', async () => {
    const { buildArchivalDraft, parseArgs } = await importScript(
      'scripts/research/ocr-archival-scan.mjs'
    );
    const { validateCandidateTranscription } = await importScript('scripts/lib/ingestion-gate.mjs');
    const { loadDefinedSourceIds } = await importScript('scripts/validate-records.mjs');

    const definedSourceIds = loadDefinedSourceIds();
    const parsed = parseArgs([
      '--input',
      '/tmp/scan_sd1085.png',
      '--archive-ref',
      'SD 1085',
      '--repository-code',
      'SCA',
      '--source-id',
      'stoke_archives_renumbering',
      '--parish',
      'Hanley',
      '--numeric-order',
      '24',
    ]);
    expect(parsed.recordType).toBe('unconfirmed_lead');
    expect(parsed.repositoryCode).toBe('SCA');
    expect(parsed.numericOrder).toBe(24);

    const draft = buildArchivalDraft({
      inputPath: '/tmp/scan_sd1085.png',
      archiveRef: parsed.archiveRef,
      recordType: parsed.recordType,
      repositoryCode: parsed.repositoryCode,
      sourceIds: parsed.sourceIds,
      parish: parsed.parish,
      numericOrder: parsed.numericOrder,
      engine: 'tesseract-local',
      text: '24 Trent Terrace, Hanley — transcribed OCR sample.',
      definedSourceIds,
    });

    const validation = validateCandidateTranscription(draft, { definedSourceIds });
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(draft.transcriptionStatus).toBe('transcribed');
    expect(draft.evidenceConfidence).toBe('unconfirmed');

    // Physical isolation: deriveHistory.ts must never import secondaryLeads.json
    const deriveHistorySource = fs.readFileSync(
      path.join(REPO_ROOT, 'src', 'data', 'deriveHistory.ts'),
      'utf8'
    );
    expect(deriveHistorySource).not.toContain('secondaryLeads');
  });
});
