// @vitest-environment node
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(ROOT, relPath)).href);
}

async function startLocalServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse) => void
) {
  const server = http.createServer((req, res) => {
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-headers', '*');
    res.setHeader('access-control-allow-methods', 'GET, HEAD, OPTIONS');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    handler(req, res);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind local test server');
  }
  const localOrigin = `http://127.0.0.1:${address.port}`;
  const publicBaseUrl = 'https://mock-links.example.org';
  const fetchImpl: typeof fetch = (input, init) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (rawUrl.startsWith(publicBaseUrl)) {
      return fetch(`${localOrigin}${rawUrl.slice(publicBaseUrl.length)}`, init);
    }
    return fetch(input, init);
  };
  return {
    baseUrl: publicBaseUrl,
    localOrigin,
    fetchImpl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

describe('scripts/check-links.mjs — overlapped TNA queue, bounded retries, and body draining', () => {
  it('overlaps TNA Discovery probes with standard workers while preserving >=250 ms TNA spacing', async () => {
    const { runLiveLinkChecks } = await importScript('scripts/check-links.mjs');

    const tnaTimestamps: number[] = [];
    const standardTimestamps: number[] = [];

    const server = await startLocalServer((req, res) => {
      const url = req.url ?? '/';
      if (url.startsWith('/tna-')) {
        tnaTimestamps.push(Date.now());
        setTimeout(() => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ citableReference: 'IR 58/12345' }));
        }, 40);
        return;
      }
      standardTimestamps.push(Date.now());
      setTimeout(() => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('ok');
      }, 60);
    });

    try {
      const standardToCheck = [1, 2, 3, 4].map((i) => ({
        url: `${server.baseUrl}/std-${i}`,
        canonicalUrl: `${server.baseUrl}/std-${i}`,
        file: 'test',
        line: i,
      }));
      const tnaToCheck = [
        {
          item: {
            url: 'https://discovery.nationalarchives.gov.uk/details/r/C1001',
            file: 'test',
            line: 5,
          },
          recordId: 'C1001',
        },
        {
          item: {
            url: 'https://discovery.nationalarchives.gov.uk/details/r/C1002',
            file: 'test',
            line: 6,
          },
          recordId: 'C1002',
        },
      ];

      const customFetch = async (input: string | URL | Request, init?: RequestInit) => {
        const rawUrl =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (
          rawUrl.startsWith('https://discovery.nationalarchives.gov.uk/API/records/v1/details/')
        ) {
          const pieceId = rawUrl.split('/').pop();
          return fetch(`${server.localOrigin}/tna-${pieceId}`, init);
        }
        return server.fetchImpl(input, init);
      };

      const { passed, failed } = await runLiveLinkChecks({
        standardToCheck,
        tnaToCheck,
        sourceArchiveRefsByUrl: new Map(),
        concurrency: 2,
        tnaDelayMs: 250,
        probeOptions: { fetchImpl: customFetch, baseDelayMs: 10 },
        tnaProbeOptions: { fetchImpl: customFetch, baseDelayMs: 10 },
      });

      expect(failed).toHaveLength(0);
      expect(passed).toHaveLength(6);

      // TNA spacing >= 240 ms (allowing minor timer jitter)
      expect(tnaTimestamps).toHaveLength(2);
      expect(tnaTimestamps[1] - tnaTimestamps[0]).toBeGreaterThanOrEqual(230);

      // Standard workers overlapped with TNA queue (first standard request started before second TNA finished)
      expect(standardTimestamps.length).toBe(4);
      expect(Math.min(...standardTimestamps)).toBeLessThan(tnaTimestamps[1]);
    } finally {
      await server.close();
    }
  });

  it('bounds retries on transient 503 responses instead of doubling HEAD + GET retries', async () => {
    const { probeUrl } = await importScript('scripts/check-links.mjs');

    let requestCount = 0;
    const methods: string[] = [];

    const server = await startLocalServer((req, res) => {
      requestCount += 1;
      methods.push(req.method ?? 'UNKNOWN');
      res.writeHead(503, { 'Content-Type': 'text/plain' });
      res.end('Service Unavailable');
    });

    try {
      const result = await probeUrl(`${server.baseUrl}/always-503`, undefined, {
        baseDelayMs: 10,
        fetchImpl: server.fetchImpl,
      });
      expect(result.ok).toBe(false);
      expect(result.status).toBe(503);
      // fetchWithGuard maxRetries=2 => 3 total attempts (1 initial + 2 retries), NOT 6
      expect(requestCount).toBe(3);
      expect(methods).toEqual(['HEAD', 'HEAD', 'HEAD']);
    } finally {
      await server.close();
    }
  });

  it('drains GET response bodies cleanly so sockets are released immediately', async () => {
    const { probeUrl } = await importScript('scripts/check-links.mjs');

    const observedResponses: Response[] = [];
    const spyingFetch: typeof fetch = async (input, init) => {
      const res = await server.fetchImpl(input, init);
      observedResponses.push(res);
      return res;
    };

    const server = await startLocalServer((req, res) => {
      if (req.method === 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('x'.repeat(8192));
    });

    try {
      const r1 = await probeUrl(`${server.baseUrl}/get-only-1`, undefined, {
        baseDelayMs: 10,
        fetchImpl: spyingFetch,
      });
      const r2 = await probeUrl(`${server.baseUrl}/get-only-2`, undefined, {
        baseDelayMs: 10,
        fetchImpl: spyingFetch,
      });
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);

      // Every GET 200 response with a body stream must be drained (bodyUsed === true)
      const getResponses = observedResponses.filter((r) => r.status === 200);
      expect(getResponses).toHaveLength(2);
      for (const res of getResponses) {
        expect(res.bodyUsed).toBe(true);
      }
    } finally {
      await server.close();
    }
  });

  it('reuses a shared TNA parent cache across all probes in runLiveLinkChecks', async () => {
    const { runLiveLinkChecks } = await importScript('scripts/check-links.mjs');

    const requestedIds: string[] = [];
    const mockFetch = async (input: string | URL | Request) => {
      const rawUrl =
        typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const id = rawUrl.split('/').pop() ?? '';
      requestedIds.push(id);

      const records: Record<string, Record<string, unknown>> = {
        C1001: {
          id: 'C1001',
          citableReference: 'IR 58/1001',
          title: 'Bucknall Valuation 1',
          parentId: 'P_SERIES',
        },
        C1002: {
          id: 'C1002',
          citableReference: 'IR 58/1002',
          title: 'Bucknall Valuation 2',
          parentId: 'P_SERIES',
        },
        C1003: {
          id: 'C1003',
          citableReference: 'IR 58/1003',
          title: 'Bucknall Valuation 3',
          parentId: 'P_SERIES',
        },
        P_SERIES: {
          id: 'P_SERIES',
          citableReference: 'IR 58',
          title: 'Inland Revenue Valuation Office Field Books',
          parentId: 'P_DEPT',
        },
        P_DEPT: {
          id: 'P_DEPT',
          citableReference: 'IR',
          title:
            'Records of the Boards of Stamps, Taxes, Excise, Stamps and Taxes, and Inland Revenue',
        },
      };

      const record = records[id];
      if (!record) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response(JSON.stringify(record), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    };

    const tnaToCheck = ['C1001', 'C1002', 'C1003'].map((recordId, idx) => ({
      item: {
        url: `https://discovery.nationalarchives.gov.uk/details/r/${recordId}`,
        file: 'test',
        line: idx + 1,
      },
      recordId,
    }));

    const { passed, failed } = await runLiveLinkChecks({
      standardToCheck: [],
      tnaToCheck,
      sourceArchiveRefsByUrl: new Map(),
      tnaDelayMs: 0,
      tnaProbeOptions: { fetchImpl: mockFetch, baseDelayMs: 1 },
    });

    expect(failed).toHaveLength(0);
    expect(passed).toHaveLength(3);
    // Each shared parent (P_SERIES and P_DEPT) must be fetched only once across all 3 probes
    expect(requestedIds.filter((id) => id === 'P_SERIES')).toHaveLength(1);
    expect(requestedIds.filter((id) => id === 'P_DEPT')).toHaveLength(1);
    expect(requestedIds).toHaveLength(5);
  });

  it('decouples standard multi-host concurrency above 2 while capping per-host concurrency', async () => {
    const { runLiveLinkChecks, CHECK_LINKS_CONCURRENCY, CHECK_LINKS_PER_HOST_CONCURRENCY } =
      await importScript('scripts/check-links.mjs');

    expect(CHECK_LINKS_CONCURRENCY).toBe(8);
    expect(CHECK_LINKS_PER_HOST_CONCURRENCY).toBe(2);

    let totalActive = 0;
    let peakTotal = 0;
    const activeByHost = new Map<string, number>();
    const peakByHost = new Map<string, number>();

    const mockFetch = async (input: string | URL | Request) => {
      const rawUrl =
        typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const host = new URL(rawUrl).hostname;
      totalActive += 1;
      peakTotal = Math.max(peakTotal, totalActive);
      const nextHostActive = (activeByHost.get(host) ?? 0) + 1;
      activeByHost.set(host, nextHostActive);
      peakByHost.set(host, Math.max(peakByHost.get(host) ?? 0, nextHostActive));

      await new Promise((resolve) => setTimeout(resolve, 35));

      totalActive -= 1;
      activeByHost.set(host, (activeByHost.get(host) ?? 1) - 1);
      return new Response('ok', { status: 200 });
    };

    const standardToCheck = [
      // 4 URLs on the same host (must stay <= 2 per host)
      ...[1, 2, 3, 4].map((i) => ({
        url: `https://host-alpha.example.org/page-${i}`,
        hostname: 'host-alpha.example.org',
        location: `alpha-${i}`,
      })),
      // 4 URLs across 4 distinct hosts (total peak should exceed 2)
      ...[1, 2, 3, 4].map((i) => ({
        url: `https://host-${i}.example.org/page`,
        hostname: `host-${i}.example.org`,
        location: `distinct-${i}`,
      })),
    ];

    const { passed, failed } = await runLiveLinkChecks({
      standardToCheck,
      tnaToCheck: [],
      sourceArchiveRefsByUrl: new Map(),
      concurrency: CHECK_LINKS_CONCURRENCY,
      perHostConcurrency: CHECK_LINKS_PER_HOST_CONCURRENCY,
      probeOptions: { fetchImpl: mockFetch, baseDelayMs: 1 },
    });

    expect(failed).toHaveLength(0);
    expect(passed).toHaveLength(8);
    expect(peakTotal).toBeGreaterThan(2);
    expect(peakTotal).toBeLessThanOrEqual(CHECK_LINKS_CONCURRENCY);
    expect(peakByHost.get('host-alpha.example.org')).toBeLessThanOrEqual(2);
  });

  it('probes allowlisted hosts and soft-skips only WAF 403/405/202 while failing 404', async () => {
    const { runLiveLinkChecks } = await importScript('scripts/check-links.mjs');

    const mockFetch = async (input: string | URL | Request) => {
      const rawUrl =
        typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (rawUrl.endsWith('/ok')) return new Response('ok', { status: 200 });
      if (rawUrl.endsWith('/waf-403')) return new Response('forbidden', { status: 403 });
      if (rawUrl.endsWith('/waf-405')) return new Response('method not allowed', { status: 405 });
      return new Response('not found', { status: 404 });
    };

    const standardToCheck = [
      { url: 'https://waf.example.org/ok', hostname: 'waf.example.org', location: 'a:1' },
      { url: 'https://waf.example.org/waf-403', hostname: 'waf.example.org', location: 'a:2' },
      { url: 'https://waf.example.org/waf-405', hostname: 'waf.example.org', location: 'a:3' },
      { url: 'https://waf.example.org/missing-404', hostname: 'waf.example.org', location: 'a:4' },
    ];

    const { passed, skipped, failed } = await runLiveLinkChecks({
      standardToCheck,
      tnaToCheck: [],
      allowlistDomains: [{ domain: 'waf.example.org', reason: 'WAF test' }],
      sourceArchiveRefsByUrl: new Map(),
      concurrency: 4,
      probeOptions: {
        fetchImpl: mockFetch,
        baseDelayMs: 1,
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
      },
    });

    expect(passed).toHaveLength(1);
    expect(skipped).toHaveLength(2);
    expect(failed).toHaveLength(1);
    expect(failed[0].status).toBe(404);
  });
});
