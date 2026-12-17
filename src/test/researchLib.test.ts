// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
}

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('scripts/research/lib.mjs', () => {
  it('exports standard research constants', async () => {
    const { REQUEST_TIMEOUT_MS, USER_AGENT } = await importScript('scripts/research/lib.mjs');
    expect(USER_AGENT).toContain('962-leek-road-history');
    expect(REQUEST_TIMEOUT_MS).toBe(15_000);
  });

  it('fetches JSON with standard headers and supports POST bodies', async () => {
    const { fetchJson, USER_AGENT } = await importScript('scripts/research/lib.mjs');
    const seenRequests: Array<{ url: string; init: RequestInit }> = [];
    const mockFetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      seenRequests.push({ url: String(url), init: init ?? {} });
      return new Response(JSON.stringify({ ok: true, count: 2 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const payload = await fetchJson('https://example.test/api', {
      method: 'POST',
      headers: { 'x-test': '1' },
      body: JSON.stringify({ query: 'Hanley' }),
      fetchImpl: mockFetch,
    });

    expect(payload).toEqual({ ok: true, count: 2 });
    expect(seenRequests).toHaveLength(1);
    expect(seenRequests[0].init.method).toBe('POST');
    expect(seenRequests[0].init.headers).toMatchObject({
      'user-agent': USER_AGENT,
      accept: 'application/json',
      'x-test': '1',
    });
  });

  it('throws descriptive errors on non-OK HTTP responses with optional body excerpt', async () => {
    const { fetchJson } = await importScript('scripts/research/lib.mjs');
    const failingFetch = vi.fn(async () => {
      return new Response('Upstream rate limit exceeded', { status: 503 });
    }) as unknown as typeof fetch;

    await expect(
      fetchJson('https://example.test/fail', {
        errorPrefix: 'TestAPI HTTP',
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow('TestAPI HTTP 503');

    await expect(
      fetchJson('https://example.test/fail', {
        errorPrefix: 'TestAPI HTTP',
        includeErrorBody: true,
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow('TestAPI HTTP 503: Upstream rate limit exceeded');
  });

  it('writes pretty-printed JSON with trailing newline and creates parent directories', async () => {
    const { writeJsonFile } = await importScript('scripts/research/lib.mjs');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'research-lib-test-'));
    tempDirs.push(tmp);
    const outPath = path.join(tmp, 'nested', 'result.json');

    const resolved = writeJsonFile(outPath, { hello: 'archive' });
    expect(resolved).toBe(path.resolve(outPath));
    expect(fs.readFileSync(resolved, 'utf8')).toBe('{\n  "hello": "archive"\n}\n');
  });

  it('logs prefixed error and exits with code 1 when runMain rejects', async () => {
    const { runMain } = await importScript('scripts/research/lib.mjs');
    const errors: string[] = [];
    const exitCodes: number[] = [];

    await runMain(
      async () => {
        throw new Error('boom');
      },
      'Sample script failed',
      {
        error: (msg: string) => errors.push(msg),
        exit: (code: number) => exitCodes.push(code),
      }
    );

    expect(errors).toEqual(['Sample script failed: boom']);
    expect(exitCodes).toEqual([1]);
  });
});

describe('research script parseArgs & CLI smoke tests', () => {
  it('parses CLI options for query-geograph, query-internet-archive, query-uk-open-data, and ocr-archival-scan', async () => {
    const { parseArgs: parseGeographArgs } = await importScript(
      'scripts/research/query-geograph.mjs'
    );
    const { parseArgs: parseIaArgs } = await importScript(
      'scripts/research/query-internet-archive.mjs'
    );
    const { parseArgs: parseUkArgs } = await importScript(
      'scripts/research/query-uk-open-data.mjs'
    );
    const { parseArgs: parseOcrArgs } = await importScript(
      'scripts/research/ocr-archival-scan.mjs'
    );

    expect(
      parseGeographArgs(['--squares', 'SJ8947,SJ9047', '--limit', '10', '--no-cache'])
    ).toMatchObject({
      squares: ['SJ8947', 'SJ9047'],
      limit: 10,
      noCache: true,
      help: false,
    });

    expect(parseIaArgs(['--query', 'Hanley', '--rows', '5', '--cache-ttl', '120'])).toMatchObject({
      queries: ['Hanley'],
      rows: 5,
      cacheTtlSeconds: 120,
      help: false,
    });

    expect(
      parseUkArgs(['--json', '--out', 'out.json', '--no-cache', '--cache-ttl', '60'])
    ).toMatchObject({
      json: true,
      out: 'out.json',
      noCache: true,
      cacheTtlSeconds: 60,
      help: false,
    });

    expect(
      parseOcrArgs(['--input', 'scan.png', '--local', '--archive-ref', 'SD 1085'])
    ).toMatchObject({
      input: 'scan.png',
      local: true,
      archiveRef: 'SD 1085',
      help: false,
    });
  });

  it('supports --help on all 4 research scripts and exits 1 when ocr-archival-scan lacks --input', () => {
    const scripts = [
      'scripts/research/query-geograph.mjs',
      'scripts/research/query-internet-archive.mjs',
      'scripts/research/query-uk-open-data.mjs',
      'scripts/research/ocr-archival-scan.mjs',
    ];

    for (const relScript of scripts) {
      const output = execFileSync(process.execPath, [path.join(REPO_ROOT, relScript), '--help'], {
        encoding: 'utf8',
      });
      expect(output).toContain('Usage:');
    }

    let exitCode = 0;
    try {
      execFileSync(process.execPath, [
        path.join(REPO_ROOT, 'scripts/research/ocr-archival-scan.mjs'),
      ]);
    } catch (err) {
      exitCode = (err as { status?: number }).status ?? -1;
    }
    expect(exitCode).toBe(1);
  });
});
