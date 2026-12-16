/**
 * Zero-dependency Firecrawl HTTP client using native Node `fetch` and
 * `AbortSignal.timeout`. Enforces:
 *  - URL canonicalization & deduplication
 *  - Persistent disk TTL cache under .cache/firecrawl/ (default 7 days)
 *  - Hard concurrency ceiling of 2 via shared firecrawl-guard slot pool
 *  - Persistent monthly & per-run quota ledger (1000 monthly credits, 15000 extract tokens)
 *  - Bounded retries on HTTP 429/5xx and immediate fail-closed halt on HTTP 402
 *  - Disallowed domain rejection before spending credits
 */
import path from 'node:path';
import { canonicalizeUrl, deduplicateByCanonicalUrl } from '../canonical-url.mjs';
import { mapWithConcurrency } from '../concurrency.mjs';
import {
  createCircuitBreaker,
  createQuotaLedger,
  createSlotPool,
  DEFAULT_PER_RUN_EXTRACT_TOKENS,
  defaultFirecrawlPool,
  FIRECRAWL_MAX_CONCURRENCY,
  fetchWithGuard,
  MONTHLY_EXTRACT_TOKENS,
  MONTHLY_PLAN_CREDITS,
  QuotaError,
  validateCrawlOptions,
} from '../firecrawl-guard.mjs';
import { createHttpCache } from '../http-cache.mjs';
import { isDisallowedUrl } from '../ingestion-gate.mjs';
import { buildFirecrawlDraft } from './draft.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

export const DEFAULT_FIRECRAWL_API_BASE_URL = 'https://api.firecrawl.dev';
export const DEFAULT_FIRECRAWL_CACHE_DIR = path.join(REPO_ROOT, '.cache', 'firecrawl');
export const DEFAULT_FIRECRAWL_TTL_HOURS = 168; // 7 days
export const DEFAULT_FIRECRAWL_MAX_CREDITS = 10;
export const DEFAULT_FIRECRAWL_TIMEOUT_MS = 30_000;

export const DEFAULT_CORRIDOR_EXTRACT_PROMPT =
  'Extract structured local history claims, dates, personal names, localities, and cited primary archive references relevant to the Stoke-on-Trent eastern corridor: 962 Leek Road / Trent Terrace (ST1 6AT), Bucknall, Hanley, Abbey Hulton, Caldon Canal, Milton, Birches Head, Carmountside, and Foxley. Strictly exclude Norton Green (Ball Lane, ST6 8PE) and Bucknall, Lincolnshire.';

export const DEFAULT_CORRIDOR_EXTRACT_SCHEMA = {
  type: 'object',
  properties: {
    claims: {
      type: 'array',
      items: { type: 'string' },
      description: 'Concise factual claims made by the page about the corridor',
    },
    dates: {
      type: 'array',
      items: { type: 'string' },
      description: 'Historic years or specific dates mentioned in connection with the corridor',
    },
    names: {
      type: 'array',
      items: { type: 'string' },
      description: 'Personal or family names mentioned in connection with the corridor',
    },
    localities: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Matching corridor localities (962 Leek Road, Trent Terrace, Bucknall, Hanley, Abbey Hulton, Caldon Canal, Milton, Birches Head, Carmountside, Foxley)',
    },
    primaryCitations: {
      type: 'array',
      items: { type: 'string' },
      description: 'Primary archival references or official documents cited on the page',
    },
  },
};

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      'Missing FIRECRAWL_API_KEY environment variable. Set FIRECRAWL_API_KEY=<your-free-tier-key> ' +
        'to run live Firecrawl scrapes, or pass --dry-run to preview cached vs. uncached URLs.'
    );
    this.name = 'MissingApiKeyError';
    this.code = 'MISSING_API_KEY';
  }
}

/**
 * Creates a quota-enforced, disk-cached Firecrawl client.
 */
export function createFirecrawlClient({
  apiKey = process.env.FIRECRAWL_API_KEY?.trim() || '',
  apiBaseUrl = DEFAULT_FIRECRAWL_API_BASE_URL,
  cacheDir = DEFAULT_FIRECRAWL_CACHE_DIR,
  ledgerPath = path.join(cacheDir, 'quota-ledger.json'),
  ttlHours = DEFAULT_FIRECRAWL_TTL_HOURS,
  maxCredits = DEFAULT_FIRECRAWL_MAX_CREDITS,
  maxExtractTokens = DEFAULT_PER_RUN_EXTRACT_TOKENS,
  monthlyPlanCredits = MONTHLY_PLAN_CREDITS,
  monthlyExtractTokens = MONTHLY_EXTRACT_TOKENS,
  safetyReserveCredits = 0,
  concurrency = FIRECRAWL_MAX_CONCURRENCY,
  timeoutMs = DEFAULT_FIRECRAWL_TIMEOUT_MS,
  maxRetries = 2,
  baseDelayMs = 500,
  fetchImpl = globalThis.fetch,
  sleep,
  now = () => Date.now(),
  pool = defaultFirecrawlPool,
  circuitBreaker = createCircuitBreaker(),
} = {}) {
  if (
    !Number.isInteger(concurrency) ||
    concurrency < 1 ||
    concurrency > FIRECRAWL_MAX_CONCURRENCY
  ) {
    throw new RangeError(
      `Invalid Firecrawl concurrency "${concurrency}": must be an integer between 1 and ${FIRECRAWL_MAX_CONCURRENCY}`
    );
  }

  const normalizedBaseUrl = String(apiBaseUrl).replace(/\/+$/, '');
  const ttlSeconds = Math.max(0, Number(ttlHours) * 3600);
  const cache = createHttpCache({ cacheDir, defaultTtlSeconds: ttlSeconds, now });
  const ledger = createQuotaLedger({
    ledgerPath,
    monthlyPlanCredits,
    monthlyExtractTokens,
    maxRunCredits: maxCredits,
    maxRunExtractTokens: maxExtractTokens,
    safetyReserveCredits,
    now,
  });

  function requireApiKey() {
    if (!apiKey) {
      throw new MissingApiKeyError();
    }
  }

  async function requestJson(endpointPath, { method = 'POST', body = null } = {}) {
    requireApiKey();
    const url = `${normalizedBaseUrl}${endpointPath}`;
    const headers = {
      authorization: `Bearer ${apiKey}`,
      accept: 'application/json',
      ...(body !== null ? { 'content-type': 'application/json' } : {}),
    };

    const res = await fetchWithGuard(
      url,
      {
        method,
        headers,
        ...(body !== null ? { body: JSON.stringify(body) } : {}),
      },
      {
        timeoutMs,
        maxRetries,
        baseDelayMs,
        circuitBreaker,
        fetchImpl,
        ...(sleep ? { sleep } : {}),
        now,
        throwOnRateLimit: true,
      }
    );

    const text = await res.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { rawText: text };
    }

    if (!res.ok) {
      const detail = parsed?.error || parsed?.message || text.slice(0, 200);
      throw new Error(
        `Firecrawl ${method} ${endpointPath} failed with HTTP ${res.status}: ${detail}`
      );
    }

    return { status: res.status, headers: Object.fromEntries(res.headers.entries()), body: parsed };
  }

  /**
   * Optional live credit pre-check against `/v1/team/credit-usage`.
   */
  async function checkCreditUsage() {
    const res = await requestJson('/v1/team/credit-usage', { method: 'GET' });
    const data = res.body?.data ?? res.body ?? {};
    const remainingCredits =
      typeof data.remaining_credits === 'number'
        ? data.remaining_credits
        : typeof data.remainingCredits === 'number'
          ? data.remainingCredits
          : undefined;
    const planCredits =
      typeof data.plan_credits === 'number'
        ? data.plan_credits
        : typeof data.planCredits === 'number'
          ? data.planCredits
          : undefined;
    const summary = ledger.reconcileLiveQuota({ remainingCredits, planCredits });
    return { live: data, summary };
  }

  /**
   * Scrapes a single URL via `/v1/scrape` with canonicalization, disk TTL caching,
   * disallowed-domain gating, concurrency slot enforcement, and quota tracking.
   */
  async function scrape(
    rawUrl,
    { formats = ['markdown'], onlyMainContent = true, noCache = false, ttlHoursOverride } = {}
  ) {
    const canonicalUrl = canonicalizeUrl(rawUrl);
    if (isDisallowedUrl(canonicalUrl)) {
      throw new Error(`Disallowed secondary source domain rejected before scrape: ${canonicalUrl}`);
    }

    const keyExtra = { mode: 'scrape', formats: [...formats].sort(), onlyMainContent };
    const effectiveTtlSeconds =
      typeof ttlHoursOverride === 'number' ? Math.max(0, ttlHoursOverride * 3600) : ttlSeconds;

    const entry = await cache.getOrFetch(
      canonicalUrl,
      async (targetUrl) => {
        requireApiKey();
        ledger.checkBudget({ credits: 1 });
        const response = await pool.run(() =>
          requestJson('/v1/scrape', {
            method: 'POST',
            body: { url: targetUrl, formats, onlyMainContent },
          })
        );
        ledger.recordUsage({ credits: 1 });
        return response;
      },
      { ttlSeconds: effectiveTtlSeconds, noCache, keyExtra }
    );

    const payload = entry.body?.data ?? entry.body ?? {};
    return {
      mode: 'scrape',
      canonicalUrl,
      fromCache: entry.fromCache,
      creditsSpent: entry.fromCache ? 0 : 1,
      title: payload?.metadata?.title ?? payload?.title ?? '',
      markdown: payload?.markdown ?? '',
      metadata: payload?.metadata ?? {},
      raw: entry.body,
    };
  }

  /**
   * Extracts structured archival fields from a single URL via `/v1/extract`.
   */
  async function extract(
    rawUrl,
    {
      prompt = DEFAULT_CORRIDOR_EXTRACT_PROMPT,
      schema = DEFAULT_CORRIDOR_EXTRACT_SCHEMA,
      estimatedTokens = 100,
      noCache = false,
      ttlHoursOverride,
    } = {}
  ) {
    const canonicalUrl = canonicalizeUrl(rawUrl);
    if (isDisallowedUrl(canonicalUrl)) {
      throw new Error(
        `Disallowed secondary source domain rejected before extract: ${canonicalUrl}`
      );
    }

    const keyExtra = { mode: 'extract', prompt, hasSchema: Boolean(schema) };
    const effectiveTtlSeconds =
      typeof ttlHoursOverride === 'number' ? Math.max(0, ttlHoursOverride * 3600) : ttlSeconds;

    const entry = await cache.getOrFetch(
      canonicalUrl,
      async (targetUrl) => {
        requireApiKey();
        ledger.checkBudget({ credits: 1, extractTokens: estimatedTokens });
        const body = {
          urls: [targetUrl],
          prompt,
          ...(schema ? { schema } : {}),
        };
        const response = await pool.run(() => requestJson('/v1/extract', { method: 'POST', body }));
        const tokensUsed =
          typeof response.body?.tokensUsed === 'number'
            ? response.body.tokensUsed
            : estimatedTokens;
        ledger.recordUsage({ credits: 1, extractTokens: tokensUsed });
        return response;
      },
      { ttlSeconds: effectiveTtlSeconds, noCache, keyExtra }
    );

    const payload = entry.body?.data ?? entry.body ?? {};
    return {
      mode: 'extract',
      canonicalUrl,
      fromCache: entry.fromCache,
      creditsSpent: entry.fromCache ? 0 : 1,
      title: payload?.title ?? '',
      extracted: payload,
      markdown: typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2),
      raw: entry.body,
    };
  }

  /**
   * Bounded crawl helper: strictly enforces explicit maxPages <= 5 and maxDepth <= 1
   * before any outbound HTTP call is made.
   */
  async function crawl(rawUrl, { maxPages, maxDepth } = {}) {
    const validated = validateCrawlOptions({ mode: 'crawl', maxPages, maxDepth });
    const canonicalUrl = canonicalizeUrl(rawUrl);
    if (isDisallowedUrl(canonicalUrl)) {
      throw new Error(`Disallowed secondary source domain rejected before crawl: ${canonicalUrl}`);
    }
    requireApiKey();
    ledger.checkBudget({ credits: validated.maxPages });

    const response = await pool.run(() =>
      requestJson('/v1/crawl', {
        method: 'POST',
        body: {
          url: canonicalUrl,
          limit: validated.maxPages,
          maxDepth: validated.maxDepth,
        },
      })
    );
    ledger.recordUsage({ credits: validated.maxPages });
    return {
      mode: 'crawl',
      canonicalUrl,
      maxPages: validated.maxPages,
      maxDepth: validated.maxDepth,
      raw: response.body,
    };
  }

  /**
   * Processes a batch of URLs with canonical deduplication, disallowed-domain
   * rejection, optional dry-run cost estimation, bounded concurrency (<= 2),
   * and schema-validated draft generation.
   */
  async function processBatch(
    urls,
    {
      mode = 'scrape',
      maxPages = null,
      maxDepth = 0,
      dryRun = false,
      noCache = false,
      extractPrompt = DEFAULT_CORRIDOR_EXTRACT_PROMPT,
      extractSchema = DEFAULT_CORRIDOR_EXTRACT_SCHEMA,
      sourceIds,
      definedSourceIds,
    } = {}
  ) {
    if (mode !== 'scrape' && mode !== 'extract') {
      throw new RangeError(`Unsupported batch mode "${mode}": expected "scrape" or "extract"`);
    }
    if (maxPages !== null && maxPages !== undefined) {
      validateCrawlOptions({ mode, maxPages, maxDepth });
    }

    const { unique, duplicates } = deduplicateByCanonicalUrl(urls, (u) => String(u));
    const eligible = [];
    const rejected = [];

    for (const raw of unique) {
      let canonical;
      try {
        canonical = canonicalizeUrl(raw);
      } catch (err) {
        rejected.push({
          url: raw,
          reasons: [`invalid_url: ${err instanceof Error ? err.message : String(err)}`],
        });
        continue;
      }
      if (isDisallowedUrl(canonical)) {
        rejected.push({ url: canonical, reasons: [`disallowed_domain: ${canonical}`] });
        continue;
      }
      eligible.push(canonical);
    }

    const keyExtra =
      mode === 'extract'
        ? {
            mode: 'extract',
            prompt: extractPrompt,
            hasSchema: Boolean(extractSchema),
          }
        : { mode: 'scrape', formats: ['markdown'], onlyMainContent: true };

    const cacheStatus = eligible.map((canonicalUrl) => ({
      canonicalUrl,
      cached: !noCache && cache.hasFresh(canonicalUrl, keyExtra),
    }));

    const cacheHits = cacheStatus.filter((c) => c.cached).length;
    const uncachedUrls = cacheStatus.filter((c) => !c.cached).map((c) => c.canonicalUrl);
    const budget = ledger.getSummary();

    if (dryRun) {
      return {
        dryRun: true,
        mode,
        canonicalUrls: eligible,
        duplicatesRemoved: duplicates.length,
        rejected,
        cacheHits,
        uncachedCount: uncachedUrls.length,
        estimatedCredits: uncachedUrls.length,
        budget,
      };
    }

    // Fail fast if uncached count exceeds remaining monthly or per-run budget
    const targets = maxPages ? eligible.slice(0, maxPages) : eligible;
    const targetUncached = targets.filter((u) => noCache || !cache.hasFresh(u, keyExtra)).length;
    if (targetUncached > 0) {
      requireApiKey();
      ledger.checkBudget({ credits: targetUncached });
    }

    const results = await mapWithConcurrency(targets, concurrency, async (canonicalUrl) => {
      if (mode === 'extract') {
        return extract(canonicalUrl, {
          prompt: extractPrompt,
          schema: extractSchema,
          noCache,
        });
      }
      return scrape(canonicalUrl, { noCache });
    });

    const drafts = [];
    const gatedRejected = [...rejected];
    for (const res of results) {
      const built = buildFirecrawlDraft(res, {
        ...(Array.isArray(sourceIds) && sourceIds.length > 0 ? { sourceIds } : {}),
        ...(definedSourceIds ? { definedSourceIds } : {}),
      });
      if (built.accepted) {
        drafts.push(built.draft);
      } else {
        gatedRejected.push({
          url: res.canonicalUrl,
          reasons: [...built.gateReasons, ...built.schemaErrors],
          draft: built.draft,
        });
      }
    }

    const creditsSpent = results.reduce((sum, r) => sum + (r.creditsSpent ?? 0), 0);
    const hits = results.filter((r) => r.fromCache).length;

    return {
      dryRun: false,
      mode,
      canonicalUrls: targets,
      duplicatesRemoved: duplicates.length,
      cacheHits: hits,
      liveRequests: results.length - hits,
      creditsSpent,
      drafts,
      rejected: gatedRejected,
      budget: ledger.getSummary(),
    };
  }

  return {
    cache,
    ledger,
    circuitBreaker,
    checkCreditUsage,
    scrape,
    extract,
    crawl,
    processBatch,
  };
}

export { createSlotPool, QuotaError };
