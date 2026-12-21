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

function makeJsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('scripts/lib/tna-discovery.mjs — hierarchy resolution, retries, circuit breaker & disk caching', () => {
  it('resolves parent hierarchy, detects Lincolnshire homonyms and secondary papers, and reuses persistent disk cache across calls', async () => {
    const { resolveTnaRecordHierarchy, enrichTnaSearchHits } = await importScript(
      'scripts/lib/tna-discovery.mjs'
    );
    const cacheDir = makeTempDir('tna-discovery-cache-');

    const records: Record<string, unknown> = {
      C100: {
        id: 'C100',
        citableReference: 'IR 58/79861',
        title: 'Bucknall Valuation Book — Trent Terrace',
        coveringDates: '1910',
        scopeContent: { description: 'Staffordshire valuation survey for Leek Road.' },
        heldBy: [{ xReferenceName: 'The National Archives, Kew' }],
        parentId: 'C10',
      },
      C10: {
        id: 'C10',
        citableReference: 'IR 58',
        title: 'Board of Inland Revenue: Valuation Office: Field Books',
        coveringDates: '1910-1915',
        parentId: null,
      },
      C200: {
        id: 'C200',
        citableReference: 'LINCS 1/2',
        title: 'Historical paper on Bucknall parish',
        coveringDates: '1952',
        parentId: 'C20',
      },
      C20: {
        id: 'C20',
        citableReference: 'LINCS 1',
        title: 'Horncastle and Lindsey Division, Lincolnshire',
        parentId: null,
      },
    };

    const mockFetch = vi.fn(async (url: string) => {
      const id = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');
      if (records[id]) {
        return makeJsonResponse(records[id]);
      }
      return makeJsonResponse({ error: 'Not found' }, 404);
    });

    const first = await resolveTnaRecordHierarchy('C100', {
      cacheDir,
      fetchImpl: mockFetch,
      sleep: async () => {},
    });
    expect(first.excludedHomonym).toBe(false);
    expect(first.parentChain).toHaveLength(1);
    expect(first.parentChain[0].reference).toBe('IR 58');
    expect(mockFetch).toHaveBeenCalledTimes(2);

    // Fresh in-memory Map + same cacheDir hits disk cache with ZERO network calls
    const zeroFetch = vi.fn();
    const cached = await resolveTnaRecordHierarchy('C100', {
      cacheDir,
      fetchImpl: zeroFetch,
    });
    expect(cached.reference).toBe('IR 58/79861');
    expect(zeroFetch).not.toHaveBeenCalled();

    // Enrich search hits flags Lincolnshire homonym & secondary paper
    const enriched = await enrichTnaSearchHits(
      [
        { id: 'C100', title: 'Bucknall Valuation Book' },
        { id: 'C200', title: 'Historical paper on Bucknall parish' },
      ],
      {
        cacheDir,
        fetchImpl: mockFetch,
        sleep: async () => {},
      }
    );
    expect(enriched).toHaveLength(2);
    expect(enriched[1].isSecondaryCandidate).toBe(true);
    expect(enriched[1].parentChainText).toContain('Lincolnshire');
  });

  it('honors injected maxRetries and circuitBreaker on transient failures', async () => {
    const { resolveTnaRecordHierarchy } = await importScript('scripts/lib/tna-discovery.mjs');
    const { createCircuitBreaker } = await importScript('scripts/lib/firecrawl-guard.mjs');

    const fail500Fetch = vi.fn(async () => makeJsonResponse({ error: 'Server error' }, 500));
    await expect(
      resolveTnaRecordHierarchy('C999', {
        cacheDir: null,
        maxRetries: 0,
        fetchImpl: fail500Fetch,
        sleep: async () => {},
      })
    ).rejects.toThrow(/HTTP 500/);
    expect(fail500Fetch).toHaveBeenCalledTimes(1);

    const breaker = createCircuitBreaker();
    breaker.trip('Test trip');
    const neverFetch = vi.fn();
    await expect(
      resolveTnaRecordHierarchy('C999', {
        cacheDir: null,
        circuitBreaker: breaker,
        fetchImpl: neverFetch,
      })
    ).rejects.toThrow(/Circuit breaker open/i);
    expect(neverFetch).not.toHaveBeenCalled();
  });

  it('rejects persistent HTTP 429 on parent lookup with QuotaError (RATE_LIMITED) and sets hierarchyError in enrichTnaSearchHits', async () => {
    const { resolveTnaRecordHierarchy, enrichTnaSearchHits } = await importScript(
      'scripts/lib/tna-discovery.mjs'
    );
    const { createCircuitBreaker, QuotaError } = await importScript(
      'scripts/lib/firecrawl-guard.mjs'
    );
    const cacheDir = makeTempDir('tna-429-');

    const persistent429Fetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C500')) {
        return makeJsonResponse({
          id: 'C500',
          citableReference: 'LINCS 5/1',
          title: 'Bucknall Parish Record',
          parentId: 'C50',
        });
      }
      return new Response('Rate limited', { status: 429, headers: { 'retry-after': '1' } });
    });

    const breaker = createCircuitBreaker();
    await expect(
      resolveTnaRecordHierarchy('C500', {
        cacheDir,
        circuitBreaker: breaker,
        maxRetries: 1,
        fetchImpl: persistent429Fetch,
        sleep: async () => {},
      })
    ).rejects.toMatchObject({
      name: 'QuotaError',
      code: 'RATE_LIMITED',
      status: 429,
    });
    expect(breaker.consecutiveRateLimits).toBeGreaterThanOrEqual(1);

    // enrichTnaSearchHits catches the QuotaError and surfaces hierarchyError instead of false-passing homonym check
    const enriched = await enrichTnaSearchHits([{ id: 'C500', title: 'Bucknall Parish Record' }], {
      cacheDir: makeTempDir('tna-429-enrich-'),
      maxRetries: 1,
      fetchImpl: persistent429Fetch,
      sleep: async () => {},
    });
    expect(enriched).toHaveLength(1);
    expect(enriched[0].hierarchyError).toMatch(/429|rate/i);

    // Transient 429 recovers on retry
    let parentAttempts = 0;
    const transient429Fetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C600')) {
        return makeJsonResponse({
          id: 'C600',
          citableReference: 'IR 58/600',
          title: 'Bucknall Field Book',
          parentId: 'C60',
        });
      }
      parentAttempts += 1;
      if (parentAttempts === 1) {
        return new Response('Rate limited', { status: 429 });
      }
      return makeJsonResponse({
        id: 'C60',
        citableReference: 'IR 58',
        title: 'Valuation Office Field Books',
      });
    });

    const recovered = await resolveTnaRecordHierarchy('C600', {
      cacheDir: makeTempDir('tna-429-recover-'),
      maxRetries: 2,
      fetchImpl: transient429Fetch,
      sleep: async () => {},
    });
    expect(recovered.parentChain).toHaveLength(1);
    expect(recovered.parentChain[0].reference).toBe('IR 58');

    // HTTP 404 on parent still stops gracefully without throwing QuotaError
    const parent404Fetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C700')) {
        return makeJsonResponse({
          id: 'C700',
          citableReference: 'IR 58/700',
          title: 'Bucknall Field Book',
          parentId: 'C70',
        });
      }
      return makeJsonResponse({ error: 'Not found' }, 404);
    });
    const with404Parent = await resolveTnaRecordHierarchy('C700', {
      cacheDir: makeTempDir('tna-404-parent-'),
      maxRetries: 0,
      fetchImpl: parent404Fetch,
      sleep: async () => {},
    });
    expect(with404Parent.id).toBe('C700');
    expect(with404Parent.parentChain).toEqual([]);
    expect(QuotaError).toBeDefined();
  });

  it('defaults TNA hierarchy lookups in queryTnaDiscovery to DEFAULT_HTTP_CACHE_DIR and respects cacheDir: null', async () => {
    const { queryTnaDiscovery } = await importScript('scripts/research/query-uk-open-data.mjs');
    const { resolveTnaRecordHierarchy } = await importScript('scripts/lib/tna-discovery.mjs');
    const { DEFAULT_HTTP_CACHE_DIR, createHttpCache } = await importScript(
      'scripts/lib/http-cache.mjs'
    );
    const defaultCache = createHttpCache({ cacheDir: DEFAULT_HTTP_CACHE_DIR });

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const recordId = `CTEST${suffix.replace(/[^a-z0-9]/gi, '').toUpperCase()}`;
    const parentId = `CPARENT${suffix.replace(/[^a-z0-9]/gi, '').toUpperCase()}`;
    const searchBase = `https://discovery.nationalarchives.gov.uk/API/search/v1/records`;
    const detailsBase = `https://discovery.nationalarchives.gov.uk/API/records/v1/details`;
    const queryText = `"Wave89CacheTest-${suffix}"`;
    const searchUrl = `${searchBase}?sps.searchQuery=${encodeURIComponent(queryText)}&sps.resultsPageSize=10`;
    const recordUrl = `${detailsBase}/${encodeURIComponent(recordId)}`;
    const parentUrl = `${detailsBase}/${encodeURIComponent(parentId)}`;

    let detailFetches = 0;
    const mockFetch = vi.fn(async (url: string) => {
      if (url.startsWith(searchBase)) {
        return makeJsonResponse({
          records: [{ id: recordId, title: 'Bucknall Trent Terrace Survey', reference: 'IR 58/1' }],
        });
      }
      detailFetches += 1;
      if (url.endsWith(`/${recordId}`)) {
        return makeJsonResponse({
          id: recordId,
          citableReference: 'IR 58/1',
          title: 'Bucknall Trent Terrace Survey',
          parentId,
        });
      }
      if (url.endsWith(`/${parentId}`)) {
        return makeJsonResponse({
          id: parentId,
          citableReference: 'IR 58',
          title: 'Valuation Office Field Books, Staffordshire',
          parentId: null,
        });
      }
      return makeJsonResponse({ error: 'Not found' }, 404);
    });

    try {
      const first = await queryTnaDiscovery({
        queries: [queryText],
        noCache: false,
        cacheTtlSeconds: 3600,
        fetchImpl: mockFetch,
        sleep: async () => {},
      });
      expect(first.records).toHaveLength(1);
      expect(detailFetches).toBe(2);

      // Second run with no cacheDir reuses DEFAULT_HTTP_CACHE_DIR with zero live detail fetches
      const second = await queryTnaDiscovery({
        queries: [queryText],
        noCache: false,
        cacheTtlSeconds: 3600,
        fetchImpl: mockFetch,
        sleep: async () => {},
      });
      expect(second.records).toHaveLength(1);
      expect(detailFetches).toBe(2);

      // Explicitly passing cacheDir: null disables disk caching for details lookups
      const uncached = await resolveTnaRecordHierarchy(recordId, {
        cacheDir: null,
        noCache: false,
        cacheTtlSeconds: 3600,
        fetchImpl: mockFetch,
        sleep: async () => {},
      });
      expect(uncached.id).toBe(recordId);
      expect(detailFetches).toBe(4);
    } finally {
      for (const u of [searchUrl, recordUrl, parentUrl]) {
        const { key } = defaultCache.resolveKey(u);
        const p = path.join(DEFAULT_HTTP_CACHE_DIR, `${key}.json`);
        if (fs.existsSync(p)) {
          fs.rmSync(p, { force: true });
        }
      }
    }
  });

  it('fails closed in queryTnaDiscovery when hierarchy lookup hits HTTP 429 or open circuit breaker', async () => {
    const { queryTnaDiscovery } = await importScript('scripts/research/query-uk-open-data.mjs');
    const { createCircuitBreaker } = await importScript('scripts/lib/firecrawl-guard.mjs');

    const cacheDir = makeTempDir('tna-429-fail-closed-');
    const rateLimitedFetch = vi.fn(async (url: string) => {
      if (url.includes('/API/search/v1/records')) {
        return makeJsonResponse({
          records: [
            {
              id: 'C88888',
              title: 'Bucknall Parish Assessment',
              reference: 'IR 58/88888',
            },
          ],
        });
      }
      return new Response('Too Many Requests', { status: 429, headers: { 'retry-after': '0' } });
    });

    const result429 = await queryTnaDiscovery({
      queries: ['"Bucknall"'],
      cacheDir,
      maxRetries: 0,
      fetchImpl: rateLimitedFetch,
      sleep: async () => {},
    });
    expect(result429.records).toEqual([]);
    expect(result429.rejected).toHaveLength(1);
    expect(
      result429.rejected[0].reasons.some((r: string) => r.startsWith('unresolved_tna_hierarchy'))
    ).toBe(true);
    expect(result429.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'C88888',
          query: '"Bucknall"',
          stage: 'hierarchy',
        }),
      ])
    );

    const trippedBreaker = createCircuitBreaker();
    const searchOnlyFetch = vi.fn(async (url: string) => {
      if (url.includes('/API/search/v1/records')) {
        // Trip the breaker right after search returns so hierarchy lookup hits the open breaker
        trippedBreaker.trip('test-breaker');
        return makeJsonResponse({
          records: [{ id: 'C88889', title: 'Bucknall Parish Map', reference: 'MP 1/1' }],
        });
      }
      throw new Error('Details fetch should not run when circuit breaker is open');
    });

    const resultBreaker = await queryTnaDiscovery({
      queries: ['"Bucknall"'],
      cacheDir: makeTempDir('tna-breaker-fail-closed-'),
      circuitBreaker: trippedBreaker,
      fetchImpl: searchOnlyFetch,
      sleep: async () => {},
    });
    expect(resultBreaker.records).toEqual([]);
    expect(resultBreaker.rejected).toHaveLength(1);
    expect(
      resultBreaker.rejected[0].reasons.some((r: string) =>
        r.startsWith('unresolved_tna_hierarchy')
      )
    ).toBe(true);
    expect(resultBreaker.errors.some((e: { stage?: string }) => e.stage === 'hierarchy')).toBe(
      true
    );
  });

  it('fails closed on HTTP 500 and network errors during parent lookup while preserving 404 graceful stop', async () => {
    const { resolveTnaRecordHierarchy, enrichTnaSearchHits } = await importScript(
      'scripts/lib/tna-discovery.mjs'
    );
    const { filterResearchRecords } = await importScript('scripts/lib/ingestion-gate.mjs');

    const parent500Fetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C701')) {
        return makeJsonResponse({
          id: 'C701',
          citableReference: 'IR 58/701',
          title: 'Bucknall Parish Assessment',
          parentId: 'C701P',
        });
      }
      return makeJsonResponse({ error: 'Internal Server Error' }, 500);
    });

    await expect(
      resolveTnaRecordHierarchy('C701', {
        cacheDir: makeTempDir('tna-500-parent-'),
        maxRetries: 0,
        fetchImpl: parent500Fetch,
        sleep: async () => {},
      })
    ).rejects.toThrow(/HTTP 500/);

    const enriched500 = await enrichTnaSearchHits(
      [{ id: 'C701', title: 'Bucknall Parish Assessment' }],
      {
        cacheDir: makeTempDir('tna-500-enrich-'),
        maxRetries: 0,
        fetchImpl: parent500Fetch,
        sleep: async () => {},
      }
    );
    expect(enriched500[0].hierarchyError).toMatch(/HTTP 500/);
    const filtered500 = filterResearchRecords(enriched500);
    expect(filtered500.accepted).toHaveLength(0);
    expect(filtered500.rejected).toHaveLength(1);
    expect(
      filtered500.rejected[0].reasons.some((r: string) => r.startsWith('unresolved_tna_hierarchy'))
    ).toBe(true);

    const networkErrFetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C702')) {
        return makeJsonResponse({
          id: 'C702',
          citableReference: 'IR 58/702',
          title: 'Bucknall Tithe Reference',
          parentId: 'C702P',
        });
      }
      throw new TypeError('network timeout');
    });

    await expect(
      resolveTnaRecordHierarchy('C702', {
        cacheDir: makeTempDir('tna-neterr-parent-'),
        maxRetries: 0,
        fetchImpl: networkErrFetch,
        sleep: async () => {},
      })
    ).rejects.toThrow(/network timeout/);
  });

  it('includes parent heldBy in parentChainText and propagates heldBy and excludedHomonym into filterResearchRecords', async () => {
    const { enrichTnaSearchHits } = await importScript('scripts/lib/tna-discovery.mjs');
    const { filterResearchRecords } = await importScript('scripts/lib/ingestion-gate.mjs');

    const heldByFetch = vi.fn(async (url: string) => {
      if (url.endsWith('/C801')) {
        return makeJsonResponse({
          id: 'C801',
          citableReference: 'LINC/1',
          title: 'Bucknall Parish Register',
          heldBy: 'Lincolnshire Archives',
          parentId: null,
        });
      }
      if (url.endsWith('/C802')) {
        return makeJsonResponse({
          id: 'C802',
          citableReference: 'DOC/2',
          title: 'Bucknall Tithe Award',
          parentId: 'C802P',
        });
      }
      if (url.endsWith('/C802P')) {
        return makeJsonResponse({
          id: 'C802P',
          citableReference: 'DOC',
          title: 'Parish Collection',
          heldBy: 'Lincolnshire Archives',
          parentId: null,
        });
      }
      return makeJsonResponse({ error: 'Not found' }, 404);
    });

    const enriched = await enrichTnaSearchHits(
      [
        { id: 'C801', title: 'Bucknall Parish Register' },
        { id: 'C802', title: 'Bucknall Tithe Award' },
      ],
      {
        cacheDir: makeTempDir('tna-heldby-'),
        maxRetries: 0,
        fetchImpl: heldByFetch,
        sleep: async () => {},
      }
    );

    expect(enriched[0].heldBy).toBe('Lincolnshire Archives');
    expect(enriched[0].excludedHomonym).toBe(true);
    expect(enriched[1].parentChainText).toContain('Lincolnshire Archives');
    expect(enriched[1].excludedHomonym).toBe(true);

    const filtered = filterResearchRecords(enriched);
    expect(filtered.accepted).toHaveLength(0);
    expect(filtered.rejected).toHaveLength(2);
    expect(filtered.rejected[0].reasons.some((r: string) => r.includes('excluded_homonym'))).toBe(
      true
    );
    expect(filtered.rejected[1].reasons.some((r: string) => r.includes('excluded_homonym'))).toBe(
      true
    );
  });
});
