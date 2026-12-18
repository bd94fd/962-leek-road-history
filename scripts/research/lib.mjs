import fs from 'node:fs';
import path from 'node:path';
import { parseArgs as nodeParseArgs } from 'node:util';
import {
  defaultFirecrawlPool,
  FIRECRAWL_MAX_CONCURRENCY,
  fetchWithGuard,
  mapWithFirecrawlConcurrency,
} from '../lib/firecrawl-guard.mjs';
import {
  createHttpCache,
  DEFAULT_CACHE_TTL_SECONDS,
  DEFAULT_HTTP_CACHE_DIR,
} from '../lib/http-cache.mjs';

export const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; polite-research-script)';
export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * Fetches JSON from a URL with standard research headers, timeout handling,
 * and optional retry/circuit-breaker guard integration.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {Record<string, string>} [options.headers]
 * @param {BodyInit | null} [options.body]
 * @param {number} [options.timeoutMs]
 * @param {string} [options.userAgent]
 * @param {string} [options.errorPrefix]
 * @param {boolean} [options.includeErrorBody]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {boolean} [options.useGuard]
 * @param {number} [options.maxRetries]
 * @param {object | null} [options.circuitBreaker]
 * @param {(ms: number) => Promise<void>} [options.sleep]
 * @returns {Promise<unknown>}
 */
export async function fetchJson(
  url,
  {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = REQUEST_TIMEOUT_MS,
    userAgent = USER_AGENT,
    errorPrefix = 'HTTP',
    includeErrorBody = false,
    fetchImpl,
    useGuard = false,
    maxRetries = 2,
    circuitBreaker = null,
    sleep,
  } = {}
) {
  const mergedHeaders = {
    'user-agent': userAgent,
    accept: 'application/json',
    ...headers,
  };

  const init = {
    method,
    headers: mergedHeaders,
    ...(body !== undefined ? { body } : {}),
  };

  let res;
  if (useGuard) {
    res = await fetchWithGuard(url, init, {
      timeoutMs,
      maxRetries,
      circuitBreaker,
      ...(sleep ? { sleep } : {}),
      ...(fetchImpl ? { fetchImpl } : {}),
    });
  } else {
    const activeFetch = fetchImpl ?? fetch;
    res = await activeFetch(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
  }

  if (!res.ok) {
    if (includeErrorBody) {
      const errText = await res.text().catch(() => '');
      throw new Error(`${errorPrefix} ${res.status}: ${errText.slice(0, 200)}`);
    }
    throw new Error(`${errorPrefix} ${res.status}`);
  }

  return res.json();
}

/**
 * Fetches JSON through the local disk HTTP cache with guarded retries and
 * standard research headers.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {ReturnType<typeof createHttpCache> | null} [options.cache]
 * @param {string} [options.cacheDir]
 * @param {boolean} [options.noCache]
 * @param {number} [options.cacheTtlSeconds]
 * @param {() => number} [options.now]
 * @param {Record<string, string>} [options.headers]
 * @param {string} [options.errorPrefix]
 * @param {number} [options.timeoutMs]
 * @param {string} [options.userAgent]
 * @param {number} [options.maxRetries]
 * @param {object | null} [options.circuitBreaker]
 * @param {(ms: number) => Promise<void>} [options.sleep]
 * @param {typeof fetch} [options.fetchImpl]
 * @returns {Promise<{ body: any; fromCache: boolean; canonicalUrl: string }>}
 */
export async function fetchCachedJson(
  url,
  {
    cache = null,
    cacheDir = DEFAULT_HTTP_CACHE_DIR,
    noCache = false,
    cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
    now,
    headers = {},
    errorPrefix = 'HTTP',
    timeoutMs = REQUEST_TIMEOUT_MS,
    userAgent = USER_AGENT,
    maxRetries = 2,
    circuitBreaker = null,
    sleep,
    fetchImpl,
  } = {}
) {
  const activeCache =
    cache ??
    createHttpCache({ cacheDir, defaultTtlSeconds: cacheTtlSeconds, ...(now ? { now } : {}) });

  const cachedRes = await activeCache.getOrFetch(
    url,
    async (canonicalUrl) => {
      const data = await fetchJson(canonicalUrl, {
        headers,
        userAgent,
        timeoutMs,
        errorPrefix,
        useGuard: true,
        maxRetries,
        circuitBreaker,
        ...(sleep ? { sleep } : {}),
        ...(fetchImpl ? { fetchImpl } : {}),
      });
      return {
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: data,
      };
    },
    { ttlSeconds: cacheTtlSeconds, noCache }
  );

  return {
    body: cachedRes.body,
    fromCache: cachedRes.fromCache,
    canonicalUrl: cachedRes.canonicalUrl,
  };
}

/**
 * Runs a deduplicated batch of research queries with a shared disk HTTP cache
 * and bounded Firecrawl slot-pool concurrency, partitioning outcomes into
 * ordered successes and structured error entries.
 *
 * @template T
 * @param {readonly string[]} items
 * @param {(item: string, ctx: {
 *   cache: ReturnType<typeof createHttpCache>;
 *   noCache: boolean;
 *   cacheTtlSeconds: number;
 *   sleep?: (ms: number) => Promise<void>;
 *   circuitBreaker: object | null;
 *   fetchImpl?: typeof fetch;
 * }) => Promise<T>} worker
 * @param {object} [options]
 * @param {number} [options.concurrency]
 * @param {string} [options.cacheDir]
 * @param {boolean} [options.noCache]
 * @param {number} [options.cacheTtlSeconds]
 * @param {() => number} [options.now]
 * @param {(ms: number) => Promise<void>} [options.sleep]
 * @param {object} [options.pool]
 * @param {object | null} [options.circuitBreaker]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {(item: string) => string} [options.normalizeKey]
 * @param {string} [options.errorKey]
 * @returns {Promise<{ successes: T[]; errors: Array<Record<string, string>> }>}
 */
export async function runCachedBatchQueries(
  items,
  worker,
  {
    concurrency = FIRECRAWL_MAX_CONCURRENCY,
    cacheDir = DEFAULT_HTTP_CACHE_DIR,
    noCache = false,
    cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
    now,
    sleep,
    pool = defaultFirecrawlPool,
    circuitBreaker = null,
    fetchImpl,
    normalizeKey = (item) => String(item).trim(),
    errorKey = 'item',
  } = {}
) {
  const cache = createHttpCache({
    cacheDir,
    defaultTtlSeconds: cacheTtlSeconds,
    ...(now ? { now } : {}),
  });
  const uniqueItems = Array.from(new Set(items.map(normalizeKey).filter(Boolean)));
  const ctx = { cache, noCache, cacheTtlSeconds, sleep, circuitBreaker, fetchImpl };

  const outcomes = await mapWithFirecrawlConcurrency(
    uniqueItems,
    concurrency,
    async (item) => {
      try {
        return { ok: true, value: await worker(item, ctx) };
      } catch (err) {
        return { ok: false, item, error: err instanceof Error ? err.message : String(err) };
      }
    },
    { pool }
  );

  const successes = [];
  const errors = [];
  for (const outcome of outcomes) {
    if (outcome.ok) {
      successes.push(outcome.value);
    } else {
      errors.push({ [errorKey]: outcome.item, error: outcome.error });
    }
  }
  return { successes, errors };
}

/**
 * Parses common CLI flags shared across research scripts (`--help`/`-h`,
 * `--json`, `--no-cache`, `--out`, `--cache-ttl`) alongside script-specific
 * `extraOptions`.
 *
 * @param {string[]} argv
 * @param {Record<string, import('node:util').ParseArgsOptionConfig>} [extraOptions]
 * @returns {{
 *   help: boolean;
 *   json: boolean;
 *   noCache: boolean;
 *   out: string | null;
 *   cacheTtlSeconds: number;
 *   values: Record<string, any>;
 * }}
 */
export function parseCommonResearchArgs(argv, extraOptions = {}) {
  const { values } = nodeParseArgs({
    args: argv,
    strict: false,
    options: {
      help: { type: 'boolean', short: 'h', default: false },
      json: { type: 'boolean', default: false },
      'no-cache': { type: 'boolean', default: false },
      out: { type: 'string' },
      'cache-ttl': { type: 'string' },
      ...extraOptions,
    },
  });

  let cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS;
  if (typeof values['cache-ttl'] === 'string') {
    const parsed = Number.parseInt(values['cache-ttl'], 10);
    if (Number.isFinite(parsed) && parsed >= 0) cacheTtlSeconds = parsed;
  }

  return {
    help: Boolean(values.help),
    json: Boolean(values.json),
    noCache: Boolean(values['no-cache']),
    out: typeof values.out === 'string' && values.out ? values.out : null,
    cacheTtlSeconds,
    values,
  };
}

/**
 * Resolves the target file path, ensures parent directories exist, writes
 * pretty-printed JSON with a trailing newline, and returns the resolved path.
 *
 * @param {string} targetPath
 * @param {unknown} data
 * @returns {string}
 */
export function writeJsonFile(targetPath, data) {
  const resolved = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return resolved;
}

/**
 * Runs an async CLI main function, logging any uncaught error with a script
 * prefix and exiting with status 1.
 *
 * @param {() => Promise<void>} mainFn
 * @param {string} errorPrefix
 * @param {{ error?: (msg: string) => void, exit?: (code: number) => void }} [hooks]
 */
export function runMain(mainFn, errorPrefix, hooks = {}) {
  const logError = hooks.error ?? console.error;
  const exit = hooks.exit ?? ((code) => process.exit(code));
  return Promise.resolve()
    .then(() => mainFn())
    .catch((err) => {
      logError(`${errorPrefix}: ${err instanceof Error ? err.message : String(err)}`);
      exit(1);
    });
}
