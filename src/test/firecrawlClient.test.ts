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

function makeJsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

describe('scripts/lib/firecrawl/ & scripts/research/crawl-firecrawl.mjs', () => {
  it('supports --help and --allowlisted --dry-run identifying all allowlisted bot-blocked URLs with zero network calls', async () => {
    const { collectAllowlistedRepoUrls, runFirecrawlCli } = await importScript(
      'scripts/research/crawl-firecrawl.mjs'
    );
    const cacheDir = makeTempDir('firecrawl-cli-dry-');
    const mockFetch = vi.fn();

    const helpRes = await runFirecrawlCli(['--help'], { silent: true });
    expect(helpRes.help).toBe(true);

    const expectedAllowlisted = collectAllowlistedRepoUrls();
    expect(expectedAllowlisted.length).toBeGreaterThanOrEqual(19);

    const dryRun = await runFirecrawlCli(['--allowlisted', '--dry-run'], {
      cacheDir,
      fetchImpl: mockFetch,
      silent: true,
    });

    expect(dryRun.dryRun).toBe(true);
    expect(dryRun.allowlistedCount).toBe(expectedAllowlisted.length);
    expect(dryRun.canonicalUrls.length).toBeGreaterThanOrEqual(19);
    expect(dryRun.canonicalUrls.length + dryRun.duplicatesRemoved + dryRun.rejected.length).toBe(
      expectedAllowlisted.length
    );
    expect(dryRun.cacheHits).toBe(0);
    expect(dryRun.uncachedCount).toBe(dryRun.canonicalUrls.length);
    expect(dryRun.estimatedCredits).toBe(dryRun.canonicalUrls.length);
    expect(dryRun.budget.monthlyPlanCredits).toBe(1000);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('serves repeated scrapes of canonical URL variants from disk cache with zero fetch calls and zero credits spent', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const cacheDir = makeTempDir('firecrawl-cache-');
    let nowMs = Date.parse('2026-06-15T12:00:00Z');

    const mockFetch = vi.fn(async () =>
      makeJsonResponse({
        success: true,
        data: {
          markdown: '# Trent Terrace, Bucknall (ST1 6AT)\nPrimary archival excerpt.',
          metadata: { title: 'The London Gazette — Bucknall Notice' },
        },
      })
    );

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      ttlHours: 24,
      fetchImpl: mockFetch,
      sleep: async () => {},
      now: () => nowMs,
    });

    const first = await client.scrape(
      'https://WWW.THEGAZETTE.CO.UK:443/London/issue/29000/?utm_source=test&b=2&a=1#top'
    );
    expect(first.fromCache).toBe(false);
    expect(first.creditsSpent).toBe(1);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(client.ledger.getSummary().creditsUsed).toBe(1);

    // Second call with equivalent canonical URL variant hits disk cache
    const second = await client.scrape('https://www.thegazette.co.uk/London/issue/29000?a=1&b=2');
    expect(second.fromCache).toBe(true);
    expect(second.creditsSpent).toBe(0);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(client.ledger.getSummary().creditsUsed).toBe(1);

    // Advance clock past 24h TTL -> refetches and spends 1 more credit
    nowMs += 25 * 3600 * 1000;
    const third = await client.scrape('https://www.thegazette.co.uk/London/issue/29000?a=1&b=2');
    expect(third.fromCache).toBe(false);
    expect(third.creditsSpent).toBe(1);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(client.ledger.getSummary().creditsUsed).toBe(2);
  });

  it('rejects concurrency > 2, uncapped crawls, and batches exceeding remaining credit budget', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const cacheDir = makeTempDir('firecrawl-guard-');
    const mockFetch = vi.fn();

    expect(() =>
      createFirecrawlClient({
        apiKey: 'fc-test-key',
        cacheDir,
        concurrency: 3,
        fetchImpl: mockFetch,
      })
    ).toThrow(RangeError);

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      maxCredits: 2,
      fetchImpl: mockFetch,
    });

    await expect(
      client.processBatch([
        'https://www.thegazette.co.uk/London/issue/1',
        'https://www.thegazette.co.uk/London/issue/2',
        'https://www.thegazette.co.uk/London/issue/3',
      ])
    ).rejects.toThrow(/credit cap exceeded/i);

    // Uncapped crawl or maxPages > 5 / maxDepth > 1 fails before any fetch
    await expect(client.crawl('https://www.thegazette.co.uk/London/issue/1', {})).rejects.toThrow(
      /Uncapped crawl rejected/i
    );
    await expect(
      client.crawl('https://www.thegazette.co.uk/London/issue/1', { maxPages: 6, maxDepth: 1 })
    ).rejects.toThrow(/Invalid crawl maxPages/i);
    await expect(
      client.crawl('https://www.thegazette.co.uk/London/issue/1', { maxPages: 3, maxDepth: 2 })
    ).rejects.toThrow(/Invalid crawl maxDepth/i);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('retries transient HTTP 429 and 503 with backoff and halts immediately on HTTP 402 with zero retries', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const cacheDir = makeTempDir('firecrawl-retry-');
    const sleepCalls: number[] = [];

    let attempt = 0;
    const retryFetch = vi.fn(async () => {
      attempt += 1;
      if (attempt === 1)
        return makeJsonResponse({ error: 'rate limit' }, 429, { 'retry-after': '1' });
      if (attempt === 2) return makeJsonResponse({ error: 'unavailable' }, 503);
      return makeJsonResponse({
        success: true,
        data: { markdown: 'Recovered content', metadata: { title: 'Recovered' } },
      });
    });

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      fetchImpl: retryFetch,
      sleep: async (ms: number) => {
        sleepCalls.push(ms);
      },
    });

    const res = await client.scrape('https://www.thegazette.co.uk/London/issue/30000');
    expect(res.markdown).toBe('Recovered content');
    expect(retryFetch).toHaveBeenCalledTimes(3);
    expect(sleepCalls).toEqual([1000, 1000]);

    // HTTP 402 immediately trips circuit breaker with ZERO retries
    const paymentFetch = vi.fn(async () => makeJsonResponse({ error: 'payment required' }, 402));
    const client402 = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: makeTempDir('firecrawl-402-'),
      fetchImpl: paymentFetch,
      sleep: async () => {},
    });

    await expect(
      client402.scrape('https://www.thegazette.co.uk/London/issue/30001')
    ).rejects.toThrow(/402/);
    expect(paymentFetch).toHaveBeenCalledTimes(1);
    expect(client402.circuitBreaker.isOpen).toBe(true);
  });

  it('rejects excluded homonyms and disallowed domains, skips cleanly when FIRECRAWL_API_KEY is missing, and refuses to overwrite archivalRecords.json', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const { runFirecrawlCli } = await importScript('scripts/research/crawl-firecrawl.mjs');
    const cacheDir = makeTempDir('firecrawl-gate-');

    const mockFetch = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? '{}'));
      if (body.url.includes('homonym')) {
        return makeJsonResponse({
          success: true,
          data: {
            markdown: '4 Trent Terrace, Ball Lane, Norton Green, ST6 8PE',
            metadata: { title: 'Norton Green Homonym' },
          },
        });
      }
      return makeJsonResponse({
        success: true,
        data: {
          markdown: '16 Trent Terrace, Leek Road, Bucknall, ST1 6AT',
          metadata: { title: 'Bucknall Record' },
        },
      });
    });

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      fetchImpl: mockFetch,
      sleep: async () => {},
    });

    const batch = await client.processBatch([
      'https://www.thegazette.co.uk/London/issue/ok-bucknall',
      'https://www.thegazette.co.uk/London/issue/homonym-st6',
      'https://en.wikipedia.org/wiki/Bucknall',
    ]);

    expect(batch.drafts).toHaveLength(1);
    expect(batch.drafts[0].recordType).toBe('unconfirmed_lead');
    expect(batch.drafts[0].evidenceConfidence).toBe('unconfirmed');
    expect(batch.rejected).toHaveLength(2);
    // wikipedia.org was rejected before any network call
    expect(mockFetch).toHaveBeenCalledTimes(2);

    // Missing API key skips live run cleanly
    const skipped = await runFirecrawlCli(
      ['--url', 'https://www.thegazette.co.uk/London/issue/99999'],
      { cacheDir: makeTempDir('firecrawl-nokey-'), apiKey: '', silent: true }
    );
    expect(skipped.skipped).toBe(true);
    expect(skipped.reason).toMatch(/FIRECRAWL_API_KEY/);

    // Refuses to overwrite src/data/archivalRecords.json
    await expect(
      runFirecrawlCli(
        [
          '--url',
          'https://www.thegazette.co.uk/London/issue/99999',
          '--dry-run',
          '--out',
          path.join(REPO_ROOT, 'src', 'data', 'archivalRecords.json'),
        ],
        { cacheDir: makeTempDir('firecrawl-protect-'), silent: true }
      )
    ).rejects.toThrow(/Refusing to overwrite/i);
  });
});
