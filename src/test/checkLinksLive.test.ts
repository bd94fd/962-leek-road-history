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
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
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
          return fetch(`${server.baseUrl}/tna-${pieceId}`, init);
        }
        return fetch(input, init);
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
      const result = await probeUrl(`${server.baseUrl}/always-503`, undefined, { baseDelayMs: 10 });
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
      const res = await fetch(input, init);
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
});
