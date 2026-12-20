// @vitest-environment node
import fs from 'node:fs';
import http from 'node:http';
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
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Security hardening — outbound URL & redirect SSRF guard, stream cancellation, and TNA guard forwarding', () => {
  it('blocks non-public IPv4, IPv6, and IPv4-mapped IPv6 ranges while permitting public IPs', async () => {
    const { isPrivateOrReservedIp, assertSafeOutboundUrl } = await importScript(
      'scripts/lib/outbound-url-guard.mjs'
    );

    const blockedIps = [
      '0.0.0.0',
      '10.0.0.1',
      '100.64.0.1',
      '100.127.255.254',
      '127.0.0.1',
      '127.255.255.254',
      '169.254.169.254',
      '172.16.0.1',
      '172.31.255.254',
      '192.168.1.1',
      '224.0.0.1',
      '255.255.255.255',
      '::',
      '::1',
      'fe80::1',
      'fc00::1',
      'fd12:3456:789a::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:169.254.169.254',
      '::ffff:8.8.8.8',
    ];
    for (const ip of blockedIps) {
      expect(isPrivateOrReservedIp(ip), `expected ${ip} to be blocked`).toBe(true);
    }

    expect(isPrivateOrReservedIp('93.184.216.34')).toBe(false);
    expect(isPrivateOrReservedIp('1.1.1.1')).toBe(false);
    expect(isPrivateOrReservedIp('2606:2800:220:1:248:1893:25c8:1946')).toBe(false);

    // DNS resolution to private IP or DNS failure must fail closed
    await expect(
      assertSafeOutboundUrl('https://rebind.example.org/test', {
        lookup: async () => [{ address: '169.254.169.254', family: 4 }],
      })
    ).rejects.toThrow(/non-public IP/i);

    await expect(
      assertSafeOutboundUrl('https://nxdomain.example.org/test', {
        lookup: async () => {
          throw new Error('ENOTFOUND');
        },
      })
    ).rejects.toThrow(/DNS resolution failed/i);

    const safe = await assertSafeOutboundUrl('https://archive.example.org/record', {
      lookup: async () => [{ address: '93.184.216.34', family: 4 }],
    });
    expect(safe).toBe('https://archive.example.org/record');
  });

  it('rejects non-HTTP(S) schemes and embedded credentials in canonicalizeUrl', async () => {
    const { canonicalizeUrl } = await importScript('scripts/lib/canonical-url.mjs');

    expect(() => canonicalizeUrl('file:///etc/passwd')).toThrow(/Disallowed URL scheme/i);
    expect(() => canonicalizeUrl('ftp://example.org/archive.zip')).toThrow(
      /Disallowed URL scheme/i
    );
    expect(() => canonicalizeUrl('javascript:alert(1)')).toThrow(/Disallowed URL scheme/i);
    expect(() => canonicalizeUrl('https://user:secret@example.org/page')).toThrow(
      /embedded credentials/i
    );
    expect(() => canonicalizeUrl('https://user@example.org/page')).toThrow(/embedded credentials/i);
    expect(canonicalizeUrl('https://Example.ORG:443/path/?utm_source=x&a=1#frag')).toBe(
      'https://example.org/path?a=1'
    );
  });

  it('validates relative redirects, enforces hop limits, and blocks redirects to private IPs or disallowed domains', async () => {
    const { fetchWithGuard, OutboundUrlError } = await importScript(
      'scripts/lib/firecrawl-guard.mjs'
    );
    const { isDisallowedUrl } = await importScript('scripts/lib/ingestion-gate.mjs');

    const visited: string[] = [];
    const relativeRedirectFetch = vi.fn(async (url: string) => {
      visited.push(url);
      if (url === 'https://heritage.example.org/start') {
        return new Response(null, { status: 302, headers: { location: '/final-page' } });
      }
      return new Response('ok', { status: 200 });
    });

    const okRes = await fetchWithGuard(
      'https://heritage.example.org/start',
      { method: 'GET' },
      { fetchImpl: relativeRedirectFetch, sleep: async () => {} }
    );
    expect(okRes.status).toBe(200);
    expect(visited).toEqual([
      'https://heritage.example.org/start',
      'https://heritage.example.org/final-page',
    ]);

    // Exceeding redirect hop limit fails closed
    const loopFetch = vi.fn(async (url: string) => {
      const nextHop = Number(new URL(url).searchParams.get('hop') ?? '0') + 1;
      return new Response(null, {
        status: 302,
        headers: { location: `https://heritage.example.org/loop?hop=${nextHop}` },
      });
    });
    await expect(
      fetchWithGuard(
        'https://heritage.example.org/loop?hop=0',
        { method: 'GET' },
        { fetchImpl: loopFetch, maxRedirects: 2, sleep: async () => {} }
      )
    ).rejects.toThrow(/Exceeded maximum redirects/i);

    // Redirect to private IP fails closed without contacting the private target
    const ssrfTargetsHit: string[] = [];
    const ssrfRedirectFetch = vi.fn(async (url: string) => {
      ssrfTargetsHit.push(url);
      return new Response(null, {
        status: 302,
        headers: { location: 'http://169.254.169.254/latest/meta-data/' },
      });
    });
    await expect(
      fetchWithGuard(
        'https://heritage.example.org/redirect-metadata',
        { method: 'GET' },
        { fetchImpl: ssrfRedirectFetch, sleep: async () => {} }
      )
    ).rejects.toBeInstanceOf(OutboundUrlError);
    expect(ssrfTargetsHit).toEqual(['https://heritage.example.org/redirect-metadata']);

    // Redirect to disallowed domain rejected by validateUrl
    const disallowedRedirectFetch = vi.fn(async () => {
      return new Response(null, {
        status: 301,
        headers: { location: 'https://en.wikipedia.org/wiki/Bucknall' },
      });
    });
    await expect(
      fetchWithGuard(
        'https://heritage.example.org/to-wiki',
        { method: 'GET' },
        {
          fetchImpl: disallowedRedirectFetch,
          sleep: async () => {},
          validateUrl: (candidate: string) => {
            if (isDisallowedUrl(candidate)) {
              throw new OutboundUrlError(`Disallowed domain: ${candidate}`);
            }
          },
        }
      )
    ).rejects.toThrow(/Disallowed domain/i);
  });

  it('blocks loopback /internal-canary in both runSecondaryHarvester and probeUrl with zero canary hits', async () => {
    const { runSecondaryHarvester } = await importScript(
      'scripts/research/discover-secondary-leads.mjs'
    );
    const { probeUrl } = await importScript('scripts/check-links.mjs');
    const { createCircuitBreaker } = await importScript('scripts/lib/firecrawl-guard.mjs');

    let canaryHits = 0;
    const server = http.createServer((req, res) => {
      if (req.url === '/seed') {
        const addr = server.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        res.writeHead(302, { location: `http://127.0.0.1:${port}/internal-canary` });
        res.end();
        return;
      }
      if (req.url === '/internal-canary') {
        canaryHits += 1;
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end('<p>962 Leek Road Bucknall INTERNAL_SSRF_CANARY</p>');
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Failed to bind local canary server');
    }
    const port = address.port;

    try {
      const tmpDir = makeTempDir('ssrf-canary-');
      const seedsPath = path.join(tmpDir, 'seeds.json');
      const cacheDir = path.join(tmpDir, 'cache');
      fs.writeFileSync(
        seedsPath,
        JSON.stringify({
          seeds: [
            {
              id: 'loopback_seed',
              title: 'Loopback Canary Seed',
              url: `http://127.0.0.1:${port}/seed`,
              type: 'html',
              sourceCategory: 'heritage_site',
              localities: ['Bucknall'],
            },
          ],
        }),
        'utf8'
      );

      const harvestResult = await runSecondaryHarvester(['--no-cache'], {
        seedsPath,
        cacheDir,
        silent: true,
      });
      const probeResult = await probeUrl(`http://127.0.0.1:${port}/seed`, createCircuitBreaker(), {
        timeoutMs: 5000,
      });

      expect(canaryHits).toBe(0);
      expect(harvestResult.leads).toHaveLength(0);
      expect(probeResult.ok).toBe(false);

      if (fs.existsSync(cacheDir)) {
        for (const file of fs.readdirSync(cacheDir)) {
          const content = fs.readFileSync(path.join(cacheDir, file), 'utf8');
          expect(content).not.toContain('INTERNAL_SSRF_CANARY');
        }
      }

      // Also verify a public seed redirecting to loopback is blocked before hitting /internal-canary
      const redirectSeedsPath = path.join(tmpDir, 'redirect-seeds.json');
      fs.writeFileSync(
        redirectSeedsPath,
        JSON.stringify({
          seeds: [
            {
              id: 'redirect_to_loopback',
              title: 'Redirect Canary Seed',
              url: 'https://public-heritage.example.org/seed',
              type: 'html',
              sourceCategory: 'heritage_site',
              localities: ['Bucknall'],
            },
          ],
        }),
        'utf8'
      );

      const redirectFetch = async (url: string) => {
        if (url === 'https://public-heritage.example.org/seed') {
          return new Response(null, {
            status: 302,
            headers: { location: `http://127.0.0.1:${port}/internal-canary` },
          });
        }
        return fetch(url);
      };

      const redirectHarvest = await runSecondaryHarvester(['--no-cache'], {
        seedsPath: redirectSeedsPath,
        cacheDir: path.join(tmpDir, 'cache2'),
        fetchImpl: redirectFetch,
        silent: true,
      });
      const redirectProbe = await probeUrl(
        'https://public-heritage.example.org/seed',
        createCircuitBreaker(),
        { fetchImpl: redirectFetch, timeoutMs: 5000 }
      );

      expect(canaryHits).toBe(0);
      expect(redirectHarvest.leads).toHaveLength(0);
      expect(redirectProbe.ok).toBe(false);
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('cancels discarded streams in drainResponseBody without reading chunks into memory', async () => {
    const { drainResponseBody } = await importScript('scripts/lib/firecrawl-guard.mjs');

    let bytesRead = 0;
    let cancelled = false;
    let chunkCount = 0;
    const trackedStream = new ReadableStream({
      pull(controller) {
        if (chunkCount >= 100) {
          controller.close();
          return;
        }
        chunkCount += 1;
        const chunk = new Uint8Array(1024).fill(65);
        bytesRead += chunk.byteLength;
        controller.enqueue(chunk);
      },
      cancel() {
        cancelled = true;
      },
    });

    const res = new Response(trackedStream, { status: 200 });
    await drainResponseBody(res);

    expect(bytesRead).toBe(0);
    expect(cancelled).toBe(true);
    expect(res.bodyUsed).toBe(true);
  });

  it('forwards guardOptions in the 3rd argument of fetchWithGuard in resolveTnaRecordHierarchy and propagates fail-closed errors', async () => {
    const { resolveTnaRecordHierarchy } = await importScript('scripts/lib/tna-discovery.mjs');
    const { createCircuitBreaker, QuotaError } = await importScript(
      'scripts/lib/firecrawl-guard.mjs'
    );

    const originalFetch = globalThis.fetch;
    const globalFetchSpy = vi.fn(async () => {
      throw new Error('globalThis.fetch must not be called');
    });
    globalThis.fetch = globalFetchSpy as unknown as typeof fetch;

    try {
      // 1. Tripped circuit breaker fails closed without calling fetchImpl or globalThis.fetch
      const trippedBreaker = createCircuitBreaker();
      trippedBreaker.trip('verification-halt');
      const customFetch = vi.fn();

      await expect(
        resolveTnaRecordHierarchy('C12345', {
          cacheDir: null,
          circuitBreaker: trippedBreaker,
          fetchImpl: customFetch,
          timeoutMs: 250,
          sleep: async () => {},
        })
      ).rejects.toMatchObject({ name: 'CircuitBreakerOpenError' });
      expect(customFetch).not.toHaveBeenCalled();
      expect(globalFetchSpy).not.toHaveBeenCalled();

      // 2. Closed breaker invokes customFetch without leaking guard keys into RequestInit
      const seenInits: Array<Record<string, unknown>> = [];
      const closedFetch = vi.fn(async (url: string, init?: RequestInit) => {
        seenInits.push((init ?? {}) as Record<string, unknown>);
        if (url.endsWith('/C12345')) {
          return new Response(
            JSON.stringify({
              id: 'C12345',
              citableReference: 'IR 58/12345',
              title: 'Bucknall Valuation',
              parentId: 'C100',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({
            id: 'C100',
            citableReference: 'IR 58',
            title: 'Staffordshire Series',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      });

      const closedBreaker = createCircuitBreaker();
      const resolved = await resolveTnaRecordHierarchy('C12345', {
        cacheDir: null,
        circuitBreaker: closedBreaker,
        fetchImpl: closedFetch,
        timeoutMs: 250,
        sleep: async () => {},
      });
      expect(resolved.id).toBe('C12345');
      expect(resolved.parentChain).toHaveLength(1);
      expect(closedFetch).toHaveBeenCalledTimes(2);
      expect(globalFetchSpy).not.toHaveBeenCalled();
      for (const init of seenInits) {
        expect(init).not.toHaveProperty('timeoutMs');
        expect(init).not.toHaveProperty('maxRetries');
        expect(init).not.toHaveProperty('circuitBreaker');
        expect(init).not.toHaveProperty('sleep');
        expect(init).not.toHaveProperty('fetchImpl');
      }

      // 3. HTTP 402 during parent traversal trips the breaker and propagates QuotaError
      const breaker402 = createCircuitBreaker();
      const parent402Fetch = vi.fn(async (url: string) => {
        if (url.endsWith('/C20001')) {
          return new Response(
            JSON.stringify({
              id: 'C20001',
              citableReference: 'IR 58/20001',
              title: 'Child Record',
              parentId: 'C20000',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return new Response('Payment Required', { status: 402 });
      });

      await expect(
        resolveTnaRecordHierarchy('C20001', {
          cacheDir: null,
          circuitBreaker: breaker402,
          fetchImpl: parent402Fetch,
          timeoutMs: 250,
          sleep: async () => {},
        })
      ).rejects.toBeInstanceOf(QuotaError);
      expect(breaker402.isOpen).toBe(true);

      // 4. Persistent HTTP 429 during parent traversal propagates QuotaError (RATE_LIMITED)
      const breaker429 = createCircuitBreaker();
      const parent429Fetch = vi.fn(async (url: string) => {
        if (url.endsWith('/C20002')) {
          return new Response(
            JSON.stringify({
              id: 'C20002',
              citableReference: 'LINCS 1/20002',
              title: 'Child Record',
              parentId: 'C20003',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return new Response('Too Many Requests', { status: 429 });
      });

      await expect(
        resolveTnaRecordHierarchy('C20002', {
          cacheDir: null,
          circuitBreaker: breaker429,
          fetchImpl: parent429Fetch,
          maxRetries: 1,
          timeoutMs: 250,
          sleep: async () => {},
        })
      ).rejects.toMatchObject({
        name: 'QuotaError',
        code: 'RATE_LIMITED',
        status: 429,
      });
      expect(breaker429.consecutiveRateLimits).toBeGreaterThanOrEqual(1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
