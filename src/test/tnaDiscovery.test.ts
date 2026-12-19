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
});
