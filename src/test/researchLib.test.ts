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
        maxRetries: 0,
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow('TestAPI HTTP 503');

    await expect(
      fetchJson('https://example.test/fail', {
        errorPrefix: 'TestAPI HTTP',
        includeErrorBody: true,
        maxRetries: 0,
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow('TestAPI HTTP 503: Upstream rate limit exceeded');
  });

  it('routes fetchJson through fetchWithGuard by default and rejects loopback and private-IP URLs with OutboundUrlError', async () => {
    const { fetchJson } = await importScript('scripts/research/lib.mjs');
    const { OutboundUrlError } = await importScript('scripts/lib/firecrawl-guard.mjs');
    const neverFetch = vi.fn(async () => {
      throw new Error('fetchImpl must not be called for blocked URLs');
    }) as unknown as typeof fetch;

    for (const blockedUrl of [
      'http://127.0.0.1/secret',
      'http://169.254.169.254/latest/meta-data/',
      'https://10.0.0.1/internal',
    ]) {
      await expect(
        fetchJson(blockedUrl, {
          fetchImpl: neverFetch,
          maxRetries: 0,
        })
      ).rejects.toBeInstanceOf(OutboundUrlError);
    }
    expect(neverFetch).not.toHaveBeenCalled();
  });

  it('rejects path-traversal and query-injected --model values in ocr-archival-scan.mjs while accepting valid owner/repo IDs', async () => {
    const { parseArgs, validateHuggingFaceModelId, runHuggingFaceOcr } = await importScript(
      'scripts/research/ocr-archival-scan.mjs'
    );

    expect(validateHuggingFaceModelId('microsoft/trocr-large-handwritten')).toBe(
      'microsoft/trocr-large-handwritten'
    );
    expect(validateHuggingFaceModelId('Qwen/Qwen2.5-VL-72B-Instruct')).toBe(
      'Qwen/Qwen2.5-VL-72B-Instruct'
    );

    expect(() => validateHuggingFaceModelId('')).toThrow(/Invalid --model/i);
    const maliciousModels = [
      '../../v1/trocr-canary?probe=1',
      'microsoft/trocr#fragment',
      'microsoft/trocr/extra',
      '../evil/model',
      'invalid-no-slash',
      'owner/..',
    ];
    for (const badModel of maliciousModels) {
      expect(() => validateHuggingFaceModelId(badModel)).toThrow(/Invalid --model/i);
      expect(() => parseArgs(['--input', 'scan.png', '--model', badModel])).toThrow(
        /Invalid --model/i
      );
    }

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ocr-model-guard-'));
    tempDirs.push(tmp);
    const dummyImg = path.join(tmp, 'scan.png');
    fs.writeFileSync(dummyImg, Buffer.from([0x89, 0x50, 0x4e, 0x47]));

    const neverFetch = vi.fn(async () => {
      throw new Error('fetchImpl must not be called for invalid model');
    }) as unknown as typeof fetch;

    await expect(
      runHuggingFaceOcr(dummyImg, '../../v1/trocr-canary?probe=1', 'hf_test_token', {
        fetchImpl: neverFetch,
        maxRetries: 0,
        sleep: async () => {},
      })
    ).rejects.toThrow(/Invalid --model/i);
    expect(neverFetch).not.toHaveBeenCalled();

    // Valid TrOCR model sends encoded request strictly to router.huggingface.co
    const seenUrls: string[] = [];
    const okFetch = vi.fn(async (url: string | URL | Request) => {
      seenUrls.push(String(url));
      return new Response(JSON.stringify([{ generated_text: 'Trent Terrace 1891' }]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const ocrResult = await runHuggingFaceOcr(
      dummyImg,
      'microsoft/trocr-large-handwritten',
      'hf_test_token',
      {
        fetchImpl: okFetch,
        maxRetries: 0,
        sleep: async () => {},
      }
    );
    expect(ocrResult.text).toBe('Trent Terrace 1891');
    expect(seenUrls).toEqual([
      'https://router.huggingface.co/hf-inference/models/microsoft/trocr-large-handwritten',
    ]);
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

  it('fetches cached JSON with cache hit/miss tracking, custom headers, and errorPrefix', async () => {
    const { fetchCachedJson, USER_AGENT } = await importScript('scripts/research/lib.mjs');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'research-lib-cache-'));
    tempDirs.push(tmp);

    let calls = 0;
    const seenHeaders: Array<Record<string, string>> = [];
    const mockFetch = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      calls += 1;
      seenHeaders.push((init?.headers as Record<string, string>) ?? {});
      return new Response(JSON.stringify({ ok: true, calls }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const first = await fetchCachedJson('https://example.test/data?b=2&a=1', {
      cacheDir: tmp,
      headers: { authorization: 'Basic dGVzdDp0ZXN0' },
      fetchImpl: mockFetch,
    });
    expect(first.fromCache).toBe(false);
    expect(first.body).toEqual({ ok: true, calls: 1 });
    expect(first.canonicalUrl).toBe('https://example.test/data?a=1&b=2');
    expect(seenHeaders[0]).toMatchObject({
      'user-agent': USER_AGENT,
      accept: 'application/json',
      authorization: 'Basic dGVzdDp0ZXN0',
    });

    const second = await fetchCachedJson('https://example.test/data?a=1&b=2', {
      cacheDir: tmp,
      fetchImpl: mockFetch,
    });
    expect(second.fromCache).toBe(true);
    expect(second.body).toEqual({ ok: true, calls: 1 });
    expect(calls).toBe(1);

    const failingFetch = vi.fn(
      async () => new Response('nope', { status: 404 })
    ) as unknown as typeof fetch;
    await expect(
      fetchCachedJson('https://example.test/missing', {
        cacheDir: tmp,
        noCache: true,
        errorPrefix: 'CustomAPI HTTP',
        fetchImpl: failingFetch,
      })
    ).rejects.toThrow('CustomAPI HTTP 404');
  });

  it('deduplicates inputs and partitions ordered successes and errors in runCachedBatchQueries', async () => {
    const { runCachedBatchQueries } = await importScript('scripts/research/lib.mjs');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'research-lib-batch-'));
    tempDirs.push(tmp);

    const seen: string[] = [];
    const { successes, errors } = await runCachedBatchQueries(
      [' sj9047 ', 'SJ8947', 'SJ9047', '', 'FAIL_SQ'],
      async (sq: string, ctx: { cache: unknown }) => {
        seen.push(sq);
        expect(ctx.cache).toBeDefined();
        if (sq === 'FAIL_SQ') {
          throw new Error('Upstream 500');
        }
        return { square: sq };
      },
      {
        cacheDir: tmp,
        concurrency: 2,
        normalizeKey: (s: string) => String(s).trim().toUpperCase(),
        errorKey: 'square',
      }
    );

    expect(seen).toHaveLength(3);
    expect(successes).toEqual([{ square: 'SJ9047' }, { square: 'SJ8947' }]);
    expect(errors).toEqual([{ square: 'FAIL_SQ', error: 'Upstream 500' }]);
  });

  it('parses shared research CLI flags and script-specific extra options in parseCommonResearchArgs', async () => {
    const { parseCommonResearchArgs } = await importScript('scripts/research/lib.mjs');

    const parsed = parseCommonResearchArgs(
      ['--json', '--no-cache', '--out', '/tmp/report.json', '--cache-ttl', '90', '--limit', '12'],
      { limit: { type: 'string' } }
    );

    expect(parsed).toMatchObject({
      help: false,
      json: true,
      noCache: true,
      out: '/tmp/report.json',
      cacheTtlSeconds: 90,
    });
    expect(parsed.values.limit).toBe('12');

    const helpParsed = parseCommonResearchArgs(['-h', '--cache-ttl', 'invalid']);
    expect(helpParsed.help).toBe(true);
    expect(helpParsed.out).toBeNull();
    expect(helpParsed.cacheTtlSeconds).toBeGreaterThan(0);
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

  it('parses positive integer flags, formats shared help options, emits JSON/summaries, and guards direct execution', async () => {
    const {
      parsePositiveIntFlag,
      COMMON_RESEARCH_HELP_OPTIONS,
      emitJsonOrSummary,
      runIfDirectExecution,
    } = await importScript('scripts/research/lib.mjs');

    expect(parsePositiveIntFlag('25', 10)).toBe(25);
    expect(parsePositiveIntFlag('0', 10)).toBe(10);
    expect(parsePositiveIntFlag('-3', 10)).toBe(10);
    expect(parsePositiveIntFlag('', 10)).toBe(10);
    expect(parsePositiveIntFlag('abc', 10)).toBe(10);
    expect(parsePositiveIntFlag(undefined, 10)).toBe(10);

    expect(COMMON_RESEARCH_HELP_OPTIONS).toContain('--no-cache');
    expect(COMMON_RESEARCH_HELP_OPTIONS).toContain('--cache-ttl <sec>');
    expect(COMMON_RESEARCH_HELP_OPTIONS).toContain('--json');
    expect(COMMON_RESEARCH_HELP_OPTIONS).toContain('--out <path>');
    expect(COMMON_RESEARCH_HELP_OPTIONS).toContain('--help, -h');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'research-lib-emit-'));
    try {
      const outPath = path.join(tmpDir, 'out.json');
      const logs: string[] = [];
      const summary = vi.fn();

      // --json + --out still writes the file and prints JSON without calling printSummary
      const savedJson = emitJsonOrSummary(
        { ok: true, count: 2 },
        { out: outPath, json: true },
        summary,
        { log: (msg: string) => logs.push(msg) }
      );
      expect(savedJson).toBe(path.resolve(outPath));
      expect(JSON.parse(fs.readFileSync(outPath, 'utf8'))).toEqual({ ok: true, count: 2 });
      expect(summary).not.toHaveBeenCalled();
      expect(JSON.parse(logs[0])).toEqual({ ok: true, count: 2 });

      // Summary mode invokes printSummary and logs saved path
      logs.length = 0;
      const outPath2 = path.join(tmpDir, 'summary.json');
      emitJsonOrSummary({ ok: true }, { out: outPath2, json: false }, summary, {
        log: (msg: string) => logs.push(msg),
      });
      expect(summary).toHaveBeenCalledTimes(1);
      expect(logs[0]).toContain(`Saved JSON report to ${path.resolve(outPath2)}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    // runIfDirectExecution skips when argv1 does not match and runs when it matches
    const skippedMain = vi.fn(async () => {});
    expect(
      runIfDirectExecution('/tmp/script.mjs', skippedMain, 'Failed', { argv1: '/tmp/other.mjs' })
    ).toBeUndefined();
    expect(skippedMain).not.toHaveBeenCalled();

    const ranMain = vi.fn(async () => {});
    await runIfDirectExecution(path.resolve('/tmp/script.mjs'), ranMain, 'Failed', {
      argv1: '/tmp/script.mjs',
    });
    expect(ranMain).toHaveBeenCalledTimes(1);
  });

  it('supports strict mode, validateCacheTtl, tokens ordering, and parseBoundedIntFlag in research/lib.mjs', async () => {
    const { parseCommonResearchArgs, parseBoundedIntFlag } = await importScript(
      'scripts/research/lib.mjs'
    );

    // Strict mode rejects unknown flags
    expect(() => parseCommonResearchArgs(['--unknown-flag'], {}, { strict: true })).toThrow();

    // validateCacheTtl throws RangeError on invalid/negative values
    expect(() =>
      parseCommonResearchArgs(['--cache-ttl=-5'], {}, { strict: true, validateCacheTtl: true })
    ).toThrow(RangeError);
    expect(() =>
      parseCommonResearchArgs(['--cache-ttl', 'abc'], {}, { strict: true, validateCacheTtl: true })
    ).toThrow(RangeError);
    expect(
      parseCommonResearchArgs(['--cache-ttl', '0'], {}, { strict: true, validateCacheTtl: true })
        .cacheTtlSeconds
    ).toBe(0);

    // tokens option preserves flag ordering for last-flag-wins semantics
    const parsedWithTokens = parseCommonResearchArgs(
      ['--skip-live-quota-check', '--live-quota-check'],
      {
        'skip-live-quota-check': { type: 'boolean', default: false },
        'live-quota-check': { type: 'boolean', default: false },
      },
      { strict: true, tokens: true }
    );
    const optionOrder = (parsedWithTokens.tokens ?? [])
      .filter((t: { kind: string }) => t.kind === 'option')
      .map((t: { name: string }) => t.name);
    expect(optionOrder).toEqual(['skip-live-quota-check', 'live-quota-check']);

    // parseBoundedIntFlag enforces integer and min/max bounds
    expect(parseBoundedIntFlag('--max-pages', '3', { min: 1, max: 5 })).toBe(3);
    expect(() => parseBoundedIntFlag('--max-pages', '0', { min: 1, max: 5 })).toThrow(RangeError);
    expect(() => parseBoundedIntFlag('--max-pages', '6', { min: 1, max: 5 })).toThrow(RangeError);
    expect(() => parseBoundedIntFlag('--max-pages', '2.5', { min: 1, max: 5 })).toThrow(RangeError);
  });

  it('follows Geograph nextURL pagination with ID deduplication and 10-page / 150-record ceiling (offline)', async () => {
    const { queryGridSquare, GEOGRAPH_MAX_PAGES, GEOGRAPH_MAX_RECORDS } = await importScript(
      'scripts/research/query-geograph.mjs'
    );

    expect(GEOGRAPH_MAX_PAGES).toBe(10);
    expect(GEOGRAPH_MAX_RECORDS).toBe(150);

    const tmpCacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'geograph-pagination-'));
    try {
      // 1. Multi-page nextURL following + cross-page ID deduplication
      const requestedUrls: string[] = [];
      const mockFetchMulti = vi.fn(async (input: string | URL) => {
        const url = String(input);
        requestedUrls.push(url);
        if (!url.includes('page=2') && !url.includes('page=3')) {
          return new Response(
            JSON.stringify({
              items: [
                { guid: '101', title: 'Bridge A', author: 'A', lat: '53.02', long: '-2.15' },
                { guid: '102', title: 'Bridge B', author: 'B', lat: '53.02', long: '-2.15' },
              ],
              nextURL: 'https://api.geograph.org.uk/syndicator.php?text=SJ9047&page=2&format=JSON',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        if (url.includes('page=2')) {
          return new Response(
            JSON.stringify({
              items: [
                { guid: '102', title: 'Bridge B duplicate', author: 'B' },
                { guid: '103', title: 'Bridge C', author: 'C' },
              ],
              nextURL: 'https://api.geograph.org.uk/syndicator.php?text=SJ9047&page=3',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({
            items: [{ guid: '104', title: 'Bridge D', author: 'D' }],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      });

      const multi = await queryGridSquare(
        'SJ9047',
        150,
        'https://api.geograph.org.uk/syndicator.php',
        { cacheDir: tmpCacheDir, noCache: true, fetchImpl: mockFetchMulti }
      );
      expect(multi.pagesFetched).toBe(3);
      expect(multi.count).toBe(4);
      expect(multi.items.map((i: { id: string }) => i.id)).toEqual(['101', '102', '103', '104']);
      expect(requestedUrls[2]).toContain('format=JSON');

      // 2. Enforces 10-page and 150-record ceiling even if API keeps returning nextURL
      let pageCounter = 0;
      const mockFetchCeiling = vi.fn(async () => {
        pageCounter += 1;
        const pageItems = Array.from({ length: 16 }, (_, idx) => ({
          guid: String(pageCounter * 100 + idx),
          title: `Item ${pageCounter}-${idx}`,
        }));
        return new Response(
          JSON.stringify({
            items: pageItems,
            nextURL: `https://api.geograph.org.uk/syndicator.php?text=SJ8947&page=${pageCounter + 1}&format=JSON`,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      });

      const capped = await queryGridSquare(
        'SJ8947',
        250,
        'https://api.geograph.org.uk/syndicator.php',
        { cacheDir: tmpCacheDir, noCache: true, fetchImpl: mockFetchCeiling }
      );
      expect(capped.pagesFetched).toBeLessThanOrEqual(10);
      expect(capped.count).toBe(150);

      // 3. Cycle guard stops if nextURL repeats an already-visited page
      const mockFetchCycle = vi.fn(async () => {
        return new Response(
          JSON.stringify({
            items: [{ guid: '999', title: 'Cycle item' }],
            nextURL: 'https://api.geograph.org.uk/syndicator.php?text=SJ9147&format=JSON',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      });

      const cycled = await queryGridSquare(
        'SJ9147',
        150,
        'https://api.geograph.org.uk/syndicator.php',
        { cacheDir: tmpCacheDir, noCache: true, fetchImpl: mockFetchCycle }
      );
      expect(cycled.pagesFetched).toBe(1);
      expect(cycled.count).toBe(1);
    } finally {
      fs.rmSync(tmpCacheDir, { recursive: true, force: true });
    }
  });
});
