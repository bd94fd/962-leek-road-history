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
      autoReconcileLiveQuota: false,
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
      autoReconcileLiveQuota: false,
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
      autoReconcileLiveQuota: false,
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
      autoReconcileLiveQuota: false,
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
      autoReconcileLiveQuota: false,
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

  it('reserves credits synchronously under concurrency=2, rolls back on failure, and rolls over live billing windows accurately', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const { createQuotaLedger } = await importScript('scripts/lib/firecrawl-guard.mjs');

    // Concurrent reservation: maxCredits=1 with concurrency=2 allows only 1 live fetch
    const cacheDir = makeTempDir('firecrawl-reserve-');
    let fetchCalls = 0;
    const slowFetch = vi.fn(async () => {
      fetchCalls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return makeJsonResponse({
        success: true,
        data: { markdown: 'Trent Terrace, Bucknall', metadata: { title: 'Record' } },
      });
    });

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      maxCredits: 1,
      concurrency: 2,
      autoReconcileLiveQuota: false,
      fetchImpl: slowFetch,
    });

    const settled = await Promise.allSettled([
      client.scrape('https://www.thegazette.co.uk/London/issue/40001'),
      client.scrape('https://www.thegazette.co.uk/London/issue/40002'),
    ]);
    expect(settled.filter((s) => s.status === 'fulfilled')).toHaveLength(1);
    expect(settled.filter((s) => s.status === 'rejected')).toHaveLength(1);
    expect(fetchCalls).toBe(1);
    expect(client.ledger.getSummary().reservedCredits).toBe(0);

    // Failed request releases reserved credits back to 0
    const failFetch = vi.fn(async () => makeJsonResponse({ error: 'bad request' }, 400));
    const failClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: makeTempDir('firecrawl-rollback-'),
      maxCredits: 1,
      autoReconcileLiveQuota: false,
      fetchImpl: failFetch,
    });
    await expect(
      failClient.scrape('https://www.thegazette.co.uk/London/issue/40003')
    ).rejects.toThrow(/HTTP 400/);
    expect(failClient.ledger.getSummary().creditsUsed).toBe(0);
    expect(failClient.ledger.getSummary().reservedCredits).toBe(0);

    // Live billing window rollover: 2026-12-12 -> 2027-01-12 does NOT reset on Jan 2, DOES reset on Jan 15
    let nowMs = Date.parse('2026-12-20T00:00:00.000Z');
    const ledger = createQuotaLedger({
      ledgerPath: path.join(makeTempDir('firecrawl-billing-'), 'quota-ledger.json'),
      now: () => nowMs,
    });
    ledger.reconcileLiveQuota({
      remainingCredits: 400,
      planCredits: 1000,
      billingPeriodStart: '2026-12-12T00:00:00.000Z',
      billingPeriodEnd: '2027-01-12T00:00:00.000Z',
    });
    expect(ledger.getSummary().creditsUsed).toBe(600);

    nowMs = Date.parse('2027-01-02T00:00:00.000Z');
    expect(ledger.getSummary().creditsUsed).toBe(600);
    expect(ledger.getSummary().billingPeriodEnd).toBe('2027-01-12T00:00:00.000Z');

    nowMs = Date.parse('2027-01-15T00:00:00.000Z');
    const rolled = ledger.getSummary();
    expect(rolled.creditsUsed).toBe(0);
    expect(rolled.billingPeriodStart).toBe('2027-01-12T00:00:00.000Z');
    expect(rolled.billingPeriodEnd).toBe('2027-02-12T00:00:00.000Z');
  });

  it('reconciles live credit & token usage by default, enforces safetyReserveTokens, and skips reconcile on 100% cache hit', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const { parseArgs } = await importScript('scripts/research/crawl-firecrawl.mjs');
    const cacheDir = makeTempDir('firecrawl-live-quota-');

    const defaultOpts = parseArgs(['--url', 'https://www.thegazette.co.uk/London/issue/1']);
    expect(defaultOpts.liveQuotaCheck).toBe(true);
    expect(defaultOpts.safetyReserveCredits).toBe(10);

    const skippedOpts = parseArgs([
      '--url',
      'https://www.thegazette.co.uk/London/issue/1',
      '--skip-live-quota-check',
      '--safety-reserve',
      '25',
    ]);
    expect(skippedOpts.liveQuotaCheck).toBe(false);
    expect(skippedOpts.safetyReserveCredits).toBe(25);

    const noCheckOpts = parseArgs([
      '--url',
      'https://www.thegazette.co.uk/London/issue/1',
      '--no-live-quota-check',
    ]);
    expect(noCheckOpts.liveQuotaCheck).toBe(false);

    const calledEndpoints: string[] = [];
    const mockFetch = vi.fn(async (url: string) => {
      const pathname = new URL(url).pathname;
      calledEndpoints.push(pathname);
      if (pathname === '/v1/team/credit-usage') {
        return makeJsonResponse({
          success: true,
          data: {
            remainingCredits: 800,
            planCredits: 1000,
            billingPeriodStart: '2026-06-10T00:00:00.000Z',
            billingPeriodEnd: '2026-07-10T00:00:00.000Z',
          },
        });
      }
      if (pathname === '/v1/team/token-usage') {
        return makeJsonResponse({
          success: true,
          data: { remaining_tokens: 12000, plan_tokens: 15000 },
        });
      }
      return makeJsonResponse({
        success: true,
        tokensUsed: 150,
        data: {
          claims: ['Caldon Canal served Bucknall in 1777.'],
          dates: ['1777'],
          names: [],
          localities: ['Bucknall', 'Caldon Canal'],
          primaryCitations: ['D4452/2/3/1/1'],
        },
      });
    });

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      safetyReserveCredits: 10,
      safetyReserveTokens: 500,
      fetchImpl: mockFetch,
      sleep: async () => {},
    });

    await client.extract('https://www.thegazette.co.uk/London/issue/50001');
    expect(calledEndpoints).toEqual([
      '/v1/team/credit-usage',
      '/v1/team/token-usage',
      '/v1/extract',
    ]);
    expect(client.ledger.getSummary().safetyReserveTokens).toBe(500);
    expect(client.ledger.getSummary().extractTokensUsed).toBe(3150);

    // Second client pointing at the same warm cache dir makes ZERO network calls (no live quota check)
    const zeroFetch = vi.fn();
    const warmClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir,
      fetchImpl: zeroFetch,
    });
    const batch = await warmClient.processBatch(
      ['https://www.thegazette.co.uk/London/issue/50001'],
      { mode: 'extract' }
    );
    expect(batch.cacheHits).toBe(1);
    expect(zeroFetch).not.toHaveBeenCalled();
  });

  it('isolates per-URL 404 failures, halts early on HTTP 402 preserving drafts, and filters template URLs', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');
    const { collectAllowlistedRepoUrls, runFirecrawlCli } = await importScript(
      'scripts/research/crawl-firecrawl.mjs'
    );

    // Allowlisted collector must never return tile/template URLs
    const allowlisted = collectAllowlistedRepoUrls();
    expect(allowlisted.some((a: { url: string }) => /\$\{|\{[zxy]\}/i.test(a.url))).toBe(false);

    // Per-URL 404 isolation + template URL rejection
    const cacheDir = makeTempDir('firecrawl-isolate-');
    const outPath = path.join(cacheDir, 'partial-out.json');
    const mockFetch = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? '{}'));
      if (body.url.includes('missing-404')) {
        return makeJsonResponse({ error: 'Not found' }, 404);
      }
      return makeJsonResponse({
        success: true,
        data: {
          markdown: '16 Trent Terrace, Leek Road, Bucknall, ST1 6AT.',
          metadata: { title: 'Valid Bucknall Record' },
        },
      });
    });

    const report = await runFirecrawlCli(
      [
        '--url',
        'https://www.thegazette.co.uk/London/issue/ok-1',
        '--url',
        'https://www.thegazette.co.uk/London/issue/missing-404',
        '--url',
        // biome-ignore lint/suspicious/noTemplateCurlyInString: intentionally testing literal template URL rejection
        'https://maps.example.org/tiles/${z}/${x}/${y}.png',
        '--skip-live-quota-check',
        '--out',
        outPath,
      ],
      { apiKey: 'fc-test-key', cacheDir, fetchImpl: mockFetch, sleep: async () => {}, silent: true }
    );

    expect(report.drafts).toHaveLength(1);
    expect(report.failed).toHaveLength(1);
    expect(report.halted).toBe(false);
    expect(
      report.rejected.some((r: { reasons: string[] }) =>
        r.reasons.some((reason) => reason.startsWith('template_url:'))
      )
    ).toBe(true);
    expect(fs.existsSync(outPath)).toBe(true);
    const saved = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    expect(saved.drafts).toHaveLength(1);
    expect(saved.failed).toHaveLength(1);

    // Fatal HTTP 402 halts batch early and preserves earlier completed draft
    let callIdx = 0;
    const fetch402 = vi.fn(async () => {
      callIdx += 1;
      if (callIdx === 1) {
        return makeJsonResponse({
          success: true,
          data: {
            markdown: '16 Trent Terrace, Leek Road, Bucknall.',
            metadata: { title: 'First OK' },
          },
        });
      }
      return makeJsonResponse({ error: 'Payment required' }, 402);
    });

    const client402 = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: makeTempDir('firecrawl-halt402-'),
      concurrency: 1,
      autoReconcileLiveQuota: false,
      fetchImpl: fetch402,
      sleep: async () => {},
    });
    const batch402 = await client402.processBatch([
      'https://www.thegazette.co.uk/London/issue/first-ok',
      'https://www.thegazette.co.uk/London/issue/second-402',
      'https://www.thegazette.co.uk/London/issue/third-skipped',
    ]);
    expect(batch402.drafts).toHaveLength(1);
    expect(batch402.halted).toBe(true);
    expect(batch402.haltReason).toMatch(/402/);
    expect(fetch402).toHaveBeenCalledTimes(2);
  });

  it('rejects non-JSON and success=false 2xx payloads without caching, hashes extract schemas deeply, polls async extract jobs, and enforces direct slot handoff', async () => {
    const { createFirecrawlClient, createSlotPool } = await importScript(
      'scripts/lib/firecrawl/index.mjs'
    );

    // 1. Direct slot handoff prevents >2 active under same-turn microtask race
    const pool = createSlotPool(2);
    let active = 0;
    let peak = 0;
    let releaseFirst!: () => void;
    const firstGate = new Promise<void>((r) => {
      releaseFirst = r;
    });
    const runJob = (waitForGate: boolean) =>
      pool.run(async () => {
        active += 1;
        peak = Math.max(peak, active);
        if (waitForGate) await firstGate;
        else await new Promise((r) => setTimeout(r, 15));
        active -= 1;
      });
    const p1 = runJob(true);
    const p2 = runJob(false);
    const p3 = runJob(false); // queued waiter
    releaseFirst();
    const p4 = runJob(false); // arrives in same turn as releaseFirst()
    await Promise.all([p1, p2, p3, p4]);
    expect(peak).toBeLessThanOrEqual(2);
    expect(pool.activeCount).toBe(0);

    // 2. Non-JSON 2xx & success:false 2xx are rejected and NEVER cached
    const badDir = makeTempDir('firecrawl-bad2xx-');
    const htmlFetch = vi.fn(
      async () => new Response('<html>Cloudflare challenge</html>', { status: 200 })
    );
    const htmlClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: badDir,
      autoReconcileLiveQuota: false,
      fetchImpl: htmlFetch,
    });
    await expect(
      htmlClient.scrape('https://www.thegazette.co.uk/London/issue/html200')
    ).rejects.toThrow(/non-JSON/i);
    expect(
      htmlClient.cache.hasFresh('https://www.thegazette.co.uk/London/issue/html200', {
        mode: 'scrape',
        formats: ['markdown'],
        onlyMainContent: true,
      })
    ).toBe(false);

    const falseFetch = vi.fn(async () =>
      makeJsonResponse({ success: false, error: 'Scrape failed' }, 200)
    );
    const falseClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: makeTempDir('firecrawl-false2xx-'),
      autoReconcileLiveQuota: false,
      fetchImpl: falseFetch,
    });
    await expect(
      falseClient.scrape('https://www.thegazette.co.uk/London/issue/false200')
    ).rejects.toThrow(/Scrape failed/i);

    // 3. Schema hashing differentiates schemas & polls async /v1/extract/{id}
    const extractDir = makeTempDir('firecrawl-async-extract-');
    let extractPosts = 0;
    let extractPolls = 0;
    const asyncExtractFetch = vi.fn(async (url: string, init?: RequestInit) => {
      const pathname = new URL(url).pathname;
      if (pathname === '/v1/extract' && init?.method === 'POST') {
        extractPosts += 1;
        return makeJsonResponse({ success: true, id: `job-${extractPosts}`, status: 'processing' });
      }
      if (pathname.startsWith('/v1/extract/job-')) {
        extractPolls += 1;
        return makeJsonResponse({
          success: true,
          status: 'completed',
          tokensUsed: 80,
          data: { claims: [`Extracted job ${extractPosts}`] },
        });
      }
      return makeJsonResponse({ error: 'unexpected' }, 404);
    });

    const extractClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: extractDir,
      autoReconcileLiveQuota: false,
      extractPollIntervalMs: 0,
      fetchImpl: asyncExtractFetch,
      sleep: async () => {},
    });

    const schemaA = { type: 'object', properties: { claims: { type: 'array' } } };
    const schemaAReordered = { properties: { claims: { type: 'array' } }, type: 'object' };
    const schemaB = { type: 'object', properties: { names: { type: 'array' } } };

    const r1 = await extractClient.extract('https://www.thegazette.co.uk/London/issue/60001', {
      schema: schemaA,
    });
    expect(r1.fromCache).toBe(false);
    expect(extractPolls).toBe(1);

    // Reordered keys produce identical schema hash -> cache hit
    const r2 = await extractClient.extract('https://www.thegazette.co.uk/London/issue/60001', {
      schema: schemaAReordered,
    });
    expect(r2.fromCache).toBe(true);
    expect(extractPosts).toBe(1);

    // Different schema produces distinct schema hash -> cache miss
    const r3 = await extractClient.extract('https://www.thegazette.co.uk/London/issue/60001', {
      schema: schemaB,
    });
    expect(r3.fromCache).toBe(false);
    expect(extractPosts).toBe(2);
  });

  it('enforces cross-process lockfile and leased reservations without exceeding credit caps or losing charges across concurrent Node processes', async () => {
    const { spawn } = await import('node:child_process');
    const { createQuotaLedger } = await importScript('scripts/lib/firecrawl-guard.mjs');
    const guardUrl = pathToFileURL(path.join(REPO_ROOT, 'scripts/lib/firecrawl-guard.mjs')).href;

    const runWorker = (code: string) =>
      new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
        const child = spawn(process.execPath, ['--input-type=module', '-e', code], {
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (d) => {
          stdout += d.toString();
        });
        child.stderr.on('data', (d) => {
          stderr += d.toString();
        });
        child.on('error', reject);
        child.on('close', (exitCode) => resolve({ code: exitCode, stdout, stderr }));
      });

    // 1. Two concurrent processes racing against a 2-credit cap cannot reserve more than 2 total
    const raceDir = makeTempDir('firecrawl-mp-race-');
    const raceLedgerPath = path.join(raceDir, 'quota-ledger.json');
    const raceScript = `
      import { createQuotaLedger } from ${JSON.stringify(guardUrl)};
      const ledger = createQuotaLedger({
        ledgerPath: ${JSON.stringify(raceLedgerPath)},
        monthlyPlanCredits: 2,
        safetyReserveCredits: 0,
      });
      let granted = 0;
      for (let i = 0; i < 3; i++) {
        try {
          const reservation = ledger.reserve({ credits: 1 });
          granted += 1;
          await new Promise((r) => setTimeout(r, 15));
          reservation.commit({ credits: 1 });
        } catch (err) {
          if (err?.name !== 'QuotaError') throw err;
        }
      }
      console.log(JSON.stringify({ granted }));
    `;
    const [w1, w2] = await Promise.all([runWorker(raceScript), runWorker(raceScript)]);
    expect(w1.stderr).toBe('');
    expect(w2.stderr).toBe('');
    expect(w1.code).toBe(0);
    expect(w2.code).toBe(0);
    const totalGranted =
      JSON.parse(w1.stdout.trim()).granted + JSON.parse(w2.stdout.trim()).granted;
    expect(totalGranted).toBe(2);
    const raceLedger = createQuotaLedger({
      ledgerPath: raceLedgerPath,
      monthlyPlanCredits: 2,
      safetyReserveCredits: 0,
    });
    expect(raceLedger.getSummary().creditsUsed).toBe(2);
    expect(raceLedger.getSummary().reservedCredits).toBe(0);

    // 2. Two concurrent processes committing 25 single-credit charges each persist all 50 with zero lost writes
    const chargeDir = makeTempDir('firecrawl-mp-charge-');
    const chargeLedgerPath = path.join(chargeDir, 'quota-ledger.json');
    const chargeScript = `
      import { createQuotaLedger } from ${JSON.stringify(guardUrl)};
      const ledger = createQuotaLedger({
        ledgerPath: ${JSON.stringify(chargeLedgerPath)},
        monthlyPlanCredits: 100,
        maxRunCredits: 50,
        safetyReserveCredits: 0,
      });
      for (let i = 0; i < 25; i++) {
        const reservation = ledger.reserve({ credits: 1 });
        reservation.commit({ credits: 1 });
      }
      console.log('ok');
    `;
    const [c1, c2] = await Promise.all([runWorker(chargeScript), runWorker(chargeScript)]);
    expect(c1.stderr).toBe('');
    expect(c2.stderr).toBe('');
    expect(c1.code).toBe(0);
    expect(c2.code).toBe(0);
    const chargeLedger = createQuotaLedger({
      ledgerPath: chargeLedgerPath,
      monthlyPlanCredits: 100,
      safetyReserveCredits: 0,
    });
    expect(chargeLedger.getSummary().creditsUsed).toBe(50);

    // 3. Dead-PID reservation and stale lockfile are reclaimed automatically
    const staleDir = makeTempDir('firecrawl-mp-stale-');
    const staleLedgerPath = path.join(staleDir, 'quota-ledger.json');
    fs.writeFileSync(
      staleLedgerPath,
      JSON.stringify({
        version: 1,
        billingPeriodStart: new Date(Date.now() - 86_400_000).toISOString(),
        billingPeriodEnd: new Date(Date.now() + 86_400_000 * 25).toISOString(),
        creditsUsed: 0,
        extractTokensUsed: 0,
        reservations: [
          {
            id: 'dead-res-1',
            pid: 999999,
            credits: 500,
            extractTokens: 0,
            expiresAt: Date.now() + 60_000,
          },
        ],
        history: [],
      }),
      'utf8'
    );
    fs.writeFileSync(
      `${staleLedgerPath}.lock`,
      JSON.stringify({ pid: 999999, createdAt: Date.now() - 60_000 }),
      'utf8'
    );
    const recoveredLedger = createQuotaLedger({
      ledgerPath: staleLedgerPath,
      monthlyPlanCredits: 2,
      safetyReserveCredits: 0,
    });
    const reservation = recoveredLedger.reserve({ credits: 1 });
    expect(recoveredLedger.getSummary().reservedCredits).toBe(1);
    reservation.commit({ credits: 1 });
    expect(recoveredLedger.getSummary().creditsUsed).toBe(1);
    expect(recoveredLedger.getSummary().reservedCredits).toBe(0);
  });

  it('resets stale credit and token counters immediately on live billing rollover regardless of reconciliation order', async () => {
    const { createQuotaLedger } = await importScript('scripts/lib/firecrawl-guard.mjs');
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');

    // 1. Credit-first rollover clears stale extractTokensUsed
    let nowMs1 = Date.parse('2026-06-20T00:00:00.000Z');
    const ledger1 = createQuotaLedger({
      ledgerPath: path.join(makeTempDir('fc-rollover-1-'), 'quota-ledger.json'),
      now: () => nowMs1,
    });
    ledger1.reconcileLiveQuota({
      remainingCredits: 100,
      planCredits: 1000,
      remainingTokens: 200,
      planTokens: 15000,
      billingPeriodStart: '2026-06-01T00:00:00.000Z',
      billingPeriodEnd: '2026-07-01T00:00:00.000Z',
    });
    expect(ledger1.getSummary().creditsUsed).toBe(900);
    expect(ledger1.getSummary().extractTokensUsed).toBe(14800);

    // Live renewal returns credit-usage only first (even before local clock passes old end)
    ledger1.reconcileLiveQuota({
      remainingCredits: 1000,
      planCredits: 1000,
      billingPeriodStart: '2026-07-01T00:00:00.000Z',
      billingPeriodEnd: '2026-08-01T00:00:00.000Z',
    });
    nowMs1 = Date.parse('2026-07-02T00:00:00.000Z');
    expect(ledger1.getSummary().creditsUsed).toBe(0);
    expect(ledger1.getSummary().extractTokensUsed).toBe(0);

    // 2. Token-first rollover clears stale creditsUsed
    let nowMs2 = Date.parse('2026-06-20T00:00:00.000Z');
    const ledger2 = createQuotaLedger({
      ledgerPath: path.join(makeTempDir('fc-rollover-2-'), 'quota-ledger.json'),
      now: () => nowMs2,
    });
    ledger2.reconcileLiveQuota({
      remainingCredits: 100,
      planCredits: 1000,
      remainingTokens: 200,
      planTokens: 15000,
      billingPeriodStart: '2026-06-01T00:00:00.000Z',
      billingPeriodEnd: '2026-07-01T00:00:00.000Z',
    });
    ledger2.reconcileLiveQuota({
      remainingTokens: 15000,
      planTokens: 15000,
      billingPeriodStart: '2026-07-01T00:00:00.000Z',
      billingPeriodEnd: '2026-08-01T00:00:00.000Z',
    });
    nowMs2 = Date.parse('2026-07-02T00:00:00.000Z');
    expect(ledger2.getSummary().creditsUsed).toBe(0);
    expect(ledger2.getSummary().extractTokensUsed).toBe(0);

    // 3. End-to-end client.extract succeeds after live renewal even when prior period was near token cap
    const extractDir = makeTempDir('fc-rollover-extract-');
    const preSeed = createQuotaLedger({
      ledgerPath: path.join(extractDir, 'quota-ledger.json'),
      now: () => Date.parse('2026-06-28T00:00:00.000Z'),
    });
    preSeed.reconcileLiveQuota({
      remainingCredits: 50,
      planCredits: 1000,
      remainingTokens: 100,
      planTokens: 15000,
      billingPeriodStart: '2026-06-01T00:00:00.000Z',
      billingPeriodEnd: '2026-07-01T00:00:00.000Z',
    });

    const renewedFetch = vi.fn(async (url: string) => {
      const pathname = new URL(url).pathname;
      if (pathname === '/v1/team/credit-usage') {
        return makeJsonResponse({
          success: true,
          data: {
            remainingCredits: 1000,
            planCredits: 1000,
            billingPeriodStart: '2026-07-01T00:00:00.000Z',
            billingPeriodEnd: '2026-08-01T00:00:00.000Z',
          },
        });
      }
      if (pathname === '/v1/team/token-usage') {
        return makeJsonResponse({
          success: true,
          data: { remaining_tokens: 15000, plan_tokens: 15000 },
        });
      }
      return makeJsonResponse({
        success: true,
        tokensUsed: 120,
        data: { claims: ['Renewed billing window extract'], dates: ['1891'] },
      });
    });

    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: extractDir,
      now: () => Date.parse('2026-07-01T12:00:00.000Z'),
      fetchImpl: renewedFetch,
      sleep: async () => {},
    });
    const extracted = await client.extract('https://www.thegazette.co.uk/London/issue/70001');
    expect(extracted.fromCache).toBe(false);
    expect(client.ledger.getSummary().extractTokensUsed).toBe(120);
  });

  it('rejects upstream non-2xx or metadata.error Firecrawl scrapes with UpstreamScrapeError without caching, commits 1 credit, and recovers on retry', async () => {
    const { createFirecrawlClient, UpstreamScrapeError } = await importScript(
      'scripts/lib/firecrawl/index.mjs'
    );

    for (const badMeta of [
      { statusCode: 503, title: 'Service Unavailable' },
      { statusCode: 429, title: 'Too Many Requests' },
      { statusCode: 403, title: 'Access Denied' },
      { statusCode: 200, error: 'Upstream challenge page' },
    ]) {
      const dir = makeTempDir('fc-upstream-err-');
      let calls = 0;
      const mockFetch = vi.fn(async () => {
        calls += 1;
        if (calls === 1) {
          return makeJsonResponse({
            success: true,
            data: { markdown: 'Error page', metadata: badMeta },
          });
        }
        return makeJsonResponse({
          success: true,
          data: {
            markdown: '# Recovered Bucknall Record',
            metadata: { statusCode: 200, title: 'Recovered' },
          },
        });
      });

      const client = createFirecrawlClient({
        apiKey: 'fc-test-key',
        cacheDir: dir,
        autoReconcileLiveQuota: false,
        fetchImpl: mockFetch,
        sleep: async () => {},
      });

      const url = 'https://www.thegazette.co.uk/London/issue/80001';
      await expect(client.scrape(url)).rejects.toSatisfy((err: unknown) => {
        const upstreamErr = err as {
          code?: string;
          upstreamError?: string;
          upstreamStatus?: number;
        };
        return (
          err instanceof UpstreamScrapeError &&
          upstreamErr.code === 'UPSTREAM_ERROR' &&
          (badMeta.error
            ? upstreamErr.upstreamError === badMeta.error
            : upstreamErr.upstreamStatus === badMeta.statusCode)
        );
      });
      expect(client.ledger.getSummary().runCreditsUsed).toBe(1);
      expect(
        client.cache.hasFresh(url, {
          mode: 'scrape',
          formats: ['markdown'],
          onlyMainContent: true,
        })
      ).toBe(false);

      // Subsequent scrape re-fetches, succeeds, and caches the valid 200 response
      const recovered = await client.scrape(url);
      expect(recovered.fromCache).toBe(false);
      expect(recovered.markdown).toContain('Recovered Bucknall Record');
      expect(calls).toBe(2);
      expect(
        client.cache.hasFresh(url, {
          mode: 'scrape',
          formats: ['markdown'],
          onlyMainContent: true,
        })
      ).toBe(true);
    }

    // Valid response without metadata.statusCode still caches normally
    const noStatusDir = makeTempDir('fc-no-status-');
    const noStatusFetch = vi.fn(async () =>
      makeJsonResponse({
        success: true,
        data: { markdown: 'Valid without statusCode', metadata: { title: 'OK' } },
      })
    );
    const noStatusClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: noStatusDir,
      autoReconcileLiveQuota: false,
      fetchImpl: noStatusFetch,
      sleep: async () => {},
    });
    const res1 = await noStatusClient.scrape('https://www.thegazette.co.uk/London/issue/80002');
    const res2 = await noStatusClient.scrape('https://www.thegazette.co.uk/London/issue/80002');
    expect(res1.fromCache).toBe(false);
    expect(res2.fromCache).toBe(true);
    expect(noStatusFetch).toHaveBeenCalledTimes(1);
  });

  it('rejects upstream errors in extract, isolates them into failed in processBatch, and rejects error metadata in buildFirecrawlDraft', async () => {
    const { createFirecrawlClient, buildFirecrawlDraft, UpstreamScrapeError } = await importScript(
      'scripts/lib/firecrawl/index.mjs'
    );

    // 1. extract() rejects invalid upstream payload with UPSTREAM_ERROR
    const extractDir = makeTempDir('fc-extract-upstream-');
    const extractFetch = vi.fn(async () =>
      makeJsonResponse({
        success: true,
        data: {
          title: '503 Service Unavailable',
          metadata: { statusCode: 503, error: 'Origin unreachable' },
        },
        tokensUsed: 50,
      })
    );
    const extractClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: extractDir,
      autoReconcileLiveQuota: false,
      fetchImpl: extractFetch,
      sleep: async () => {},
    });
    await expect(
      extractClient.extract('https://www.thegazette.co.uk/London/issue/80003')
    ).rejects.toMatchObject({
      name: 'UpstreamScrapeError',
      code: 'UPSTREAM_ERROR',
      upstreamStatus: 503,
      upstreamError: 'Origin unreachable',
    });
    expect(extractClient.ledger.getSummary().runCreditsUsed).toBe(1);

    // 2. processBatch isolates upstream 503 into failed without halting subsequent valid URLs
    const batchDir = makeTempDir('fc-batch-upstream-');
    const batchFetch = vi.fn(async (_url: string, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body ?? '{}'));
      if (String(parsed.url).includes('80004')) {
        return makeJsonResponse({
          success: true,
          data: {
            markdown: 'Service Temporarily Unavailable',
            metadata: { statusCode: 503, title: '503' },
          },
        });
      }
      return makeJsonResponse({
        success: true,
        data: {
          markdown: 'Bucknall Parish historic record from 1891.',
          metadata: { statusCode: 200, title: 'Bucknall Record' },
        },
      });
    });
    const batchClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: batchDir,
      autoReconcileLiveQuota: false,
      fetchImpl: batchFetch,
      sleep: async () => {},
    });
    const batch = await batchClient.processBatch([
      'https://www.thegazette.co.uk/London/issue/80004',
      'https://www.thegazette.co.uk/London/issue/80005',
    ]);
    expect(batch.halted).toBe(false);
    expect(batch.failed).toHaveLength(1);
    expect(batch.failed[0].code).toBe('UPSTREAM_ERROR');
    expect(batch.failed[0].fatal).toBe(false);
    expect(batch.drafts).toHaveLength(1);
    expect(batch.drafts[0].sourceUrl).toContain('80005');

    // 3. Defense-in-depth: buildFirecrawlDraft rejects error metadata directly
    const badDraft503 = buildFirecrawlDraft({
      mode: 'scrape',
      canonicalUrl: 'https://www.thegazette.co.uk/London/issue/80006',
      title: '503 Service Unavailable',
      markdown: 'Upstream error page',
      metadata: { statusCode: 503 },
    });
    expect(badDraft503.accepted).toBe(false);
    expect(badDraft503.gateReasons.some((r: string) => r.startsWith('upstream_error'))).toBe(true);

    const badDraftErr = buildFirecrawlDraft({
      mode: 'scrape',
      canonicalUrl: 'https://www.thegazette.co.uk/London/issue/80007',
      title: 'Blocked',
      markdown: 'Challenge',
      metadata: { statusCode: 200, error: 'Cloudflare challenge' },
    });
    expect(badDraftErr.accepted).toBe(false);
    expect(badDraftErr.gateReasons.some((r: string) => r.startsWith('upstream_error'))).toBe(true);

    const okDraft = buildFirecrawlDraft({
      mode: 'scrape',
      canonicalUrl: 'https://www.thegazette.co.uk/London/issue/80008',
      title: 'Bucknall Canal Note',
      markdown: 'Caldon Canal wharf at Bucknall in 1850.',
      metadata: { title: 'Bucknall Canal Note' },
    });
    expect(okDraft.accepted).toBe(true);
    expect(UpstreamScrapeError).toBeDefined();
  });

  it('reclaims stale malformed JSON locks, preserves foreign owner locks, and keeps reservations retryable after lock timeout', async () => {
    const { createQuotaLedger, QuotaError } = await importScript('scripts/lib/firecrawl-guard.mjs');

    // 1. Stale malformed {} and [] lockfiles are reclaimed via mtime fallback
    for (const malformedBody of ['{}', '[]']) {
      const dir = makeTempDir('firecrawl-malformed-lock-');
      const ledgerPath = path.join(dir, 'quota-ledger.json');
      const lockPath = `${ledgerPath}.lock`;
      fs.writeFileSync(lockPath, malformedBody, 'utf8');
      const past = new Date(Date.now() - 60_000);
      fs.utimesSync(lockPath, past, past);

      const ledger = createQuotaLedger({
        ledgerPath,
        monthlyPlanCredits: 5,
        safetyReserveCredits: 0,
        lockStaleMs: 1_000,
        lockTimeoutMs: 250,
      });
      const res = ledger.reserve({ credits: 1 });
      res.commit({ credits: 1 });
      expect(ledger.getSummary().creditsUsed).toBe(1);
      expect(ledger.getSummary().reservedCredits).toBe(0);
    }

    // 2. Owner-verified unlock does not unlink a lockfile replaced by another owner token
    const ownerDir = makeTempDir('firecrawl-owner-lock-');
    const ownerLedgerPath = path.join(ownerDir, 'quota-ledger.json');
    const ownerLockPath = `${ownerLedgerPath}.lock`;
    const ownerLedger = createQuotaLedger({
      ledgerPath: ownerLedgerPath,
      monthlyPlanCredits: 5,
      safetyReserveCredits: 0,
      lockTimeoutMs: 250,
    });
    const origRenameSync = fs.renameSync;
    const foreignLockPayload = JSON.stringify({
      pid: process.pid,
      createdAt: Date.now(),
      token: 'foreign-owner-token',
    });
    const renameSpy = vi.spyOn(fs, 'renameSync').mockImplementation((oldPath, newPath) => {
      origRenameSync(oldPath, newPath);
      if (String(newPath) === ownerLedgerPath) {
        fs.writeFileSync(ownerLockPath, foreignLockPayload, 'utf8');
      }
    });
    try {
      const res = ownerLedger.reserve({ credits: 1 });
      expect(res.credits).toBe(1);
      expect(fs.existsSync(ownerLockPath)).toBe(true);
      expect(JSON.parse(fs.readFileSync(ownerLockPath, 'utf8')).token).toBe('foreign-owner-token');
    } finally {
      renameSpy.mockRestore();
      if (fs.existsSync(ownerLockPath)) fs.unlinkSync(ownerLockPath);
    }

    // 3. Transient LEDGER_LOCK_TIMEOUT leaves reservation unsettled so retry commit()/release() succeeds
    const retryDir = makeTempDir('firecrawl-retry-settle-');
    const retryLedgerPath = path.join(retryDir, 'quota-ledger.json');
    const retryLockPath = `${retryLedgerPath}.lock`;
    const retryLedger = createQuotaLedger({
      ledgerPath: retryLedgerPath,
      monthlyPlanCredits: 10,
      safetyReserveCredits: 0,
      lockTimeoutMs: 40,
      lockStaleMs: 60_000,
    });

    const commitRes = retryLedger.reserve({ credits: 2 });
    fs.writeFileSync(
      retryLockPath,
      JSON.stringify({ pid: process.pid, createdAt: Date.now(), token: 'blocker-1' }),
      'utf8'
    );
    expect(() => commitRes.commit({ credits: 2 })).toThrow(QuotaError);
    fs.unlinkSync(retryLockPath);
    const committedSummary = commitRes.commit({ credits: 2 });
    expect(committedSummary.creditsUsed).toBe(2);
    expect(committedSummary.reservedCredits).toBe(0);

    const releaseRes = retryLedger.reserve({ credits: 3 });
    fs.writeFileSync(
      retryLockPath,
      JSON.stringify({ pid: process.pid, createdAt: Date.now(), token: 'blocker-2' }),
      'utf8'
    );
    expect(() => releaseRes.release()).toThrow(QuotaError);
    fs.unlinkSync(retryLockPath);
    const releasedSummary = releaseRes.release();
    expect(releasedSummary.creditsUsed).toBe(2);
    expect(releasedSummary.reservedCredits).toBe(0);
  });

  it('rejects synchronous failed and cancelled extract responses without caching or polling and isolates them in processBatch', async () => {
    const { createFirecrawlClient } = await importScript('scripts/lib/firecrawl/index.mjs');

    for (const status of ['failed', 'CANCELLED']) {
      for (const includeEmptyData of [true, false]) {
        const dir = makeTempDir(`fc-extract-${status.toLowerCase()}-`);
        const fetchMock = vi.fn(async () =>
          makeJsonResponse({
            success: true,
            id: 'job-sync-fail',
            status,
            error: `Upstream job ${status.toLowerCase()}`,
            ...(includeEmptyData ? { data: {} } : {}),
          })
        );
        const client = createFirecrawlClient({
          apiKey: 'fc-test-key',
          cacheDir: dir,
          autoReconcileLiveQuota: false,
          fetchImpl: fetchMock,
          sleep: async () => {},
        });

        await expect(
          client.extract('https://www.thegazette.co.uk/London/issue/90001', {
            prompt: 'Extract notices',
          })
        ).rejects.toMatchObject({ code: 'EXTRACT_JOB_FAILED' });

        // Zero redundant GET /v1/extract/<id> polls
        expect(fetchMock).toHaveBeenCalledTimes(1);
        // Local reservation released, zero credits charged
        expect(client.ledger.getSummary().creditsUsed).toBe(0);
        expect(client.ledger.getSummary().reservedCredits).toBe(0);
        // Zero disk-cache files written (only quota-ledger.json may exist)
        const files = fs.readdirSync(dir).filter((f) => f !== 'quota-ledger.json');
        expect(files).toEqual([]);
      }
    }

    // processBatch isolates EXTRACT_JOB_FAILED as non-fatal
    const batchDir = makeTempDir('fc-extract-batch-fail-');
    const batchFetch = vi.fn(async (_url: string, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body ?? '{}'));
      const target = String(parsed.urls?.[0] ?? '');
      if (target.includes('90002')) {
        return makeJsonResponse({
          success: true,
          id: 'job-batch-fail',
          status: 'failed',
          error: 'Extraction failed',
          data: {},
        });
      }
      return makeJsonResponse({
        success: true,
        id: 'job-batch-ok',
        status: 'completed',
        data: { summary: 'Bucknall archive item 1891' },
      });
    });
    const batchClient = createFirecrawlClient({
      apiKey: 'fc-test-key',
      cacheDir: batchDir,
      autoReconcileLiveQuota: false,
      fetchImpl: batchFetch,
      sleep: async () => {},
    });
    const batch = await batchClient.processBatch(
      [
        'https://www.thegazette.co.uk/London/issue/90002',
        'https://www.thegazette.co.uk/London/issue/90003',
      ],
      { mode: 'extract', prompt: 'Extract summary' }
    );
    expect(batch.halted).toBe(false);
    expect(batch.failed).toHaveLength(1);
    expect(batch.failed[0].code).toBe('EXTRACT_JOB_FAILED');
    expect(batch.failed[0].fatal).toBe(false);
    expect(batch.drafts).toHaveLength(1);
    expect(batch.drafts[0].sourceUrl).toContain('90003');
  });
});
