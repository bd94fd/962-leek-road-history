// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { probeTnaDiscoveryUrl } from '../check-links.mjs';
import { fetchJson } from '../research/lib.mjs';
import { queryCommonsImageInfoBatch } from '../sync-commons-assets.mjs';
import { createFirecrawlClient } from './firecrawl/index.mjs';
import { createCircuitBreaker } from './firecrawl-guard.mjs';
import {
  DEFAULT_MAX_JSON_BYTES,
  readBoundedResponseBuffer,
  readBoundedResponseJson,
  readBoundedResponseText,
} from './http-body.mjs';
import { resolveTnaRecordHierarchy } from './tna-discovery.mjs';

function createStreamingOversizedResponse(totalBytes, chunkSize = 64 * 1024, status = 200) {
  let bytesEnqueued = 0;
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) {
      if (bytesEnqueued >= totalBytes) {
        controller.close();
        return;
      }
      const remaining = totalBytes - bytesEnqueued;
      const size = Math.min(chunkSize, remaining);
      bytesEnqueued += size;
      controller.enqueue(new Uint8Array(size).fill(97)); // 'a'
    },
    cancel() {
      cancelled = true;
    },
  });
  return {
    response: new Response(stream, {
      status,
      headers: { 'content-type': 'application/json' },
    }),
    getStats: () => ({ bytesEnqueued, cancelled }),
  };
}

describe('scripts/lib/http-body.mjs & bounded HTTP body reads across callers', () => {
  it('rejects oversized Content-Length and chunked 20 MiB streams early and cancels the underlying stream', async () => {
    // 1. Oversized Content-Length rejects immediately without reading stream
    const headerStream = createStreamingOversizedResponse(20 * 1024 * 1024);
    const resWithHeader = new Response(headerStream.response.body, {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'content-length': String(20 * 1024 * 1024),
      },
    });
    await expect(readBoundedResponseJson(resWithHeader, DEFAULT_MAX_JSON_BYTES)).rejects.toThrow(
      /exceeds maximum allowed/i
    );
    expect(headerStream.getStats().cancelled).toBe(true);
    expect(headerStream.getStats().bytesEnqueued).toBeLessThanOrEqual(64 * 1024);

    // 2. Chunked streaming 20 MiB response without Content-Length rejects early and cancels stream
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024, 64 * 1024);
    await expect(readBoundedResponseJson(chunked.response, 512 * 1024)).rejects.toThrow(
      /exceeds maximum allowed/i
    );
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(2 * 1024 * 1024);

    // 3. Valid JSON and text within bounds succeed
    const okJson = await readBoundedResponseJson(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
      1024
    );
    expect(okJson).toEqual({ ok: true });

    const okText = await readBoundedResponseText(new Response('hello', { status: 200 }), 1024);
    expect(okText).toBe('hello');

    const okBuf = await readBoundedResponseBuffer(new Response('abc', { status: 200 }), 1024);
    expect(okBuf.toString('utf8')).toBe('abc');
  });

  it('enforces bounded response reads in fetchJson (scripts/research/lib.mjs)', async () => {
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024);
    const mockFetch = vi.fn(async () => chunked.response);

    await expect(
      fetchJson('https://example.test/oversized', {
        fetchImpl: mockFetch,
        maxRetries: 0,
        maxResponseBytes: 256 * 1024,
      })
    ).rejects.toThrow(/exceeds maximum allowed/i);
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(1024 * 1024);
  });

  it('enforces bounded response reads in resolveTnaRecordHierarchy (scripts/lib/tna-discovery.mjs)', async () => {
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024);
    const mockFetch = vi.fn(async () => chunked.response);

    await expect(
      resolveTnaRecordHierarchy('C999999', {
        cacheDir: null,
        fetchImpl: mockFetch,
        maxRetries: 0,
        maxResponseBytes: 256 * 1024,
        sleep: async () => {},
      })
    ).rejects.toThrow(/exceeds maximum allowed/i);
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(1024 * 1024);
  });

  it('enforces bounded response reads in probeTnaDiscoveryUrl (scripts/check-links.mjs)', async () => {
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024);
    const breaker = createCircuitBreaker();

    const result = await probeTnaDiscoveryUrl(
      { url: 'https://discovery.nationalarchives.gov.uk/details/r/C999999' },
      'C999999',
      new Map(),
      breaker,
      {
        fetchImpl: async () => chunked.response,
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
        maxResponseBytes: 256 * 1024,
      }
    );
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/exceeds maximum allowed/i);
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(1024 * 1024);
  });

  it('enforces bounded response reads in Firecrawl requestJson (scripts/lib/firecrawl/client.mjs)', async () => {
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024);
    const client = createFirecrawlClient({
      apiKey: 'fc-test-key',
      autoReconcileLiveQuota: false,
      maxResponseBytes: 256 * 1024,
      fetchImpl: async () => chunked.response,
      sleep: async () => {},
    });

    await expect(client.checkCreditUsage()).rejects.toThrow(/exceeds maximum allowed/i);
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(1024 * 1024);
  });

  it('enforces bounded response reads in queryCommonsImageInfoBatch (scripts/sync-commons-assets.mjs)', async () => {
    const chunked = createStreamingOversizedResponse(20 * 1024 * 1024);
    const mockFetch = vi.fn(async () => chunked.response);

    await expect(
      queryCommonsImageInfoBatch(['File:Sample.jpg'], {
        fetchImpl: mockFetch,
        maxResponseBytes: 256 * 1024,
        sleepImpl: async () => {},
      })
    ).rejects.toThrow(/exceeds maximum allowed/i);
    expect(chunked.getStats().cancelled).toBe(true);
    expect(chunked.getStats().bytesEnqueued).toBeLessThan(1024 * 1024);
  });
});
