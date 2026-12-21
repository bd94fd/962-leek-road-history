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
import crypto from 'node:crypto';
import path from 'node:path';
import { canonicalizeUrl, deduplicateByCanonicalUrl } from '../canonical-url.mjs';
import { mapWithConcurrency } from '../concurrency.mjs';
import {
  CircuitBreakerOpenError,
  createCircuitBreaker,
  createQuotaLedger,
  createSlotPool,
  DEFAULT_PER_RUN_EXTRACT_TOKENS,
  DEFAULT_SAFETY_RESERVE_CREDITS,
  defaultFirecrawlPool,
  FIRECRAWL_MAX_CONCURRENCY,
  fetchWithGuard,
  MONTHLY_EXTRACT_TOKENS,
  MONTHLY_PLAN_CREDITS,
  QuotaError,
  validateCrawlOptions,
} from '../firecrawl-guard.mjs';
import { readBoundedResponseText } from '../http-body.mjs';
import { createHttpCache } from '../http-cache.mjs';
import { isDisallowedUrl } from '../ingestion-gate.mjs';
import { buildFirecrawlDraft } from './draft.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

export const DEFAULT_FIRECRAWL_API_BASE_URL = 'https://api.firecrawl.dev';
export const DEFAULT_FIRECRAWL_CACHE_DIR = path.join(REPO_ROOT, '.cache', 'firecrawl');
export const DEFAULT_FIRECRAWL_TTL_HOURS = 168; // 7 days
export const DEFAULT_FIRECRAWL_MAX_CREDITS = 10;
export const DEFAULT_FIRECRAWL_TIMEOUT_MS = 30_000;
const DEFAULT_FIRECRAWL_MAX_RESPONSE_BYTES = 10 * 1024 * 1024;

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

const TEMPLATE_URL_PATTERN = /\$\{|\$%7B/i;

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function canonicalizeValue(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  const sorted = {};
  for (const key of Object.keys(value).sort()) {
    if (value[key] !== undefined) {
      sorted[key] = canonicalizeValue(value[key]);
    }
  }
  return sorted;
}

function hashExtractSchema(schema) {
  if (!schema) return null;
  const serialized = JSON.stringify(canonicalizeValue(schema));
  return crypto.createHash('sha256').update(serialized).digest('hex');
}

export class UpstreamScrapeError extends Error {
  constructor(message, { upstreamStatus = null, upstreamError = null } = {}) {
    super(message);
    this.name = 'UpstreamScrapeError';
    this.code = 'UPSTREAM_ERROR';
    this.upstreamStatus = upstreamStatus;
    this.upstreamError = upstreamError;
  }
}

function normalizeFirecrawlStatus(status) {
  return typeof status === 'string' ? status.trim().toLowerCase() : '';
}

function isFailedFirecrawlStatus(status) {
  const normalized = normalizeFirecrawlStatus(status);
  return normalized === 'failed' || normalized === 'cancelled';
}

function throwIfExtractJobFailed(body, jobId = null) {
  const status = normalizeFirecrawlStatus(body?.status);
  if (status === 'failed' || status === 'cancelled') {
    const label = jobId ? `Firecrawl extract job ${jobId}` : 'Firecrawl extract job';
    const err = new Error(`${label} ${status}: ${body?.error ?? 'unknown error'}`);
    err.code = 'EXTRACT_JOB_FAILED';
    throw err;
  }
}

function isValidFirecrawlSuccessBody(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    body.success !== true ||
    body.data === undefined ||
    body.data === null ||
    isFailedFirecrawlStatus(body.status)
  ) {
    return false;
  }

  const metadata =
    typeof body.data === 'object' && !Array.isArray(body.data) ? body.data.metadata : null;
  if (metadata && typeof metadata === 'object') {
    if (metadata.error !== undefined && metadata.error !== null) {
      const errorText = typeof metadata.error === 'string' ? metadata.error.trim() : metadata.error;
      if (errorText) {
        return false;
      }
    }
    if (
      metadata.statusCode !== undefined &&
      metadata.statusCode !== null &&
      metadata.statusCode !== ''
    ) {
      const statusCode =
        typeof metadata.statusCode === 'number'
          ? metadata.statusCode
          : Number(String(metadata.statusCode).trim());
      if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) {
        return false;
      }
    }
  }

  return true;
}

function assertValidFirecrawlSuccessBody(body, canonicalUrl, mode) {
  if (isValidFirecrawlSuccessBody(body)) {
    return;
  }
  const metadata =
    body &&
    typeof body === 'object' &&
    body.data &&
    typeof body.data === 'object' &&
    !Array.isArray(body.data)
      ? body.data.metadata
      : null;
  const rawStatus =
    metadata &&
    metadata.statusCode !== undefined &&
    metadata.statusCode !== null &&
    metadata.statusCode !== ''
      ? typeof metadata.statusCode === 'number'
        ? metadata.statusCode
        : Number(String(metadata.statusCode).trim())
      : null;
  const upstreamStatus = Number.isFinite(rawStatus) ? rawStatus : null;
  const topLevelStatus =
    body && typeof body === 'object' && !Array.isArray(body)
      ? normalizeFirecrawlStatus(body.status)
      : '';
  const topLevelError =
    body &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    body.error !== undefined &&
    body.error !== null
      ? typeof body.error === 'string'
        ? body.error.trim()
        : String(body.error)
      : '';
  const rawError =
    metadata && metadata.error !== undefined && metadata.error !== null
      ? typeof metadata.error === 'string'
        ? metadata.error.trim()
        : String(metadata.error)
      : topLevelError;
  const upstreamError =
    rawError || (isFailedFirecrawlStatus(topLevelStatus) ? `status=${topLevelStatus}` : null);
  const details = [
    upstreamStatus !== null ? `HTTP ${upstreamStatus}` : null,
    isFailedFirecrawlStatus(topLevelStatus) ? `status=${topLevelStatus}` : null,
    rawError ? rawError : null,
  ]
    .filter(Boolean)
    .join(' — ');
  throw new UpstreamScrapeError(
    `Firecrawl ${mode} upstream error for ${canonicalUrl}${details ? `: ${details}` : ''}`,
    { upstreamStatus, upstreamError }
  );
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
  safetyReserveCredits = DEFAULT_SAFETY_RESERVE_CREDITS,
  safetyReserveTokens = 0,
  autoReconcileLiveQuota = true,
  reconcileTtlMs = 5 * 60 * 1000,
  extractPollIntervalMs = 500,
  extractMaxPolls = 20,
  concurrency = FIRECRAWL_MAX_CONCURRENCY,
  timeoutMs = DEFAULT_FIRECRAWL_TIMEOUT_MS,
  maxResponseBytes = DEFAULT_FIRECRAWL_MAX_RESPONSE_BYTES,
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
    safetyReserveTokens,
    now,
  });

  let lastCreditReconcileMs = 0;
  let lastTokenReconcileMs = 0;
  let inFlightReconcile = null;

  function requireApiKey() {
    if (!apiKey) {
      throw new MissingApiKeyError();
    }
  }

  async function requestJson(
    endpointPath,
    { method = 'POST', body = null, requireSuccess = false, maxResponseBytes: reqMaxBytes } = {}
  ) {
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

    const text = await readBoundedResponseText(res, reqMaxBytes ?? maxResponseBytes);
    let parsed = null;
    let parseFailed = false;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parseFailed = true;
    }

    if (!res.ok) {
      const detail = (!parseFailed && (parsed?.error || parsed?.message)) || text.slice(0, 200);
      const err = new Error(
        `Firecrawl ${method} ${endpointPath} failed with HTTP ${res.status}: ${detail}`
      );
      err.status = res.status;
      err.code = `HTTP_${res.status}`;
      throw err;
    }

    if (parseFailed || parsed === null || typeof parsed !== 'object') {
      const err = new Error(
        `Firecrawl ${method} ${endpointPath} returned non-JSON payload with HTTP ${res.status}: ${text.slice(0, 200)}`
      );
      err.status = res.status;
      err.code = 'INVALID_JSON_RESPONSE';
      throw err;
    }

    if (parsed.success === false) {
      const detail = parsed.error || parsed.message || 'Firecrawl returned success=false';
      const err = new Error(`Firecrawl ${method} ${endpointPath} failed: ${detail}`);
      err.status = res.status;
      err.code = 'FIRECRAWL_UNSUCCESSFUL';
      throw err;
    }

    if (requireSuccess && parsed.success !== true) {
      const err = new Error(
        `Firecrawl ${method} ${endpointPath} returned HTTP ${res.status} without success=true`
      );
      err.status = res.status;
      err.code = 'FIRECRAWL_MISSING_SUCCESS';
      throw err;
    }

    return { status: res.status, headers: Object.fromEntries(res.headers.entries()), body: parsed };
  }

  /**
   * Live credit pre-check against `/v1/team/credit-usage`.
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
    const billingPeriodStart =
      typeof data.billing_period_start === 'string'
        ? data.billing_period_start
        : typeof data.billingPeriodStart === 'string'
          ? data.billingPeriodStart
          : undefined;
    const billingPeriodEnd =
      typeof data.billing_period_end === 'string'
        ? data.billing_period_end
        : typeof data.billingPeriodEnd === 'string'
          ? data.billingPeriodEnd
          : undefined;
    const summary = ledger.reconcileLiveQuota({
      remainingCredits,
      planCredits,
      billingPeriodStart,
      billingPeriodEnd,
    });
    lastCreditReconcileMs = now();
    return { live: data, summary };
  }

  /**
   * Live extract token pre-check against `/v1/team/token-usage`.
   */
  async function checkTokenUsage() {
    const res = await requestJson('/v1/team/token-usage', { method: 'GET' });
    const data = res.body?.data ?? res.body ?? {};
    const remainingTokens =
      typeof data.remaining_tokens === 'number'
        ? data.remaining_tokens
        : typeof data.remainingTokens === 'number'
          ? data.remainingTokens
          : undefined;
    const planTokens =
      typeof data.plan_tokens === 'number'
        ? data.plan_tokens
        : typeof data.planTokens === 'number'
          ? data.planTokens
          : undefined;
    const billingPeriodStart =
      typeof data.billing_period_start === 'string'
        ? data.billing_period_start
        : typeof data.billingPeriodStart === 'string'
          ? data.billingPeriodStart
          : undefined;
    const billingPeriodEnd =
      typeof data.billing_period_end === 'string'
        ? data.billing_period_end
        : typeof data.billingPeriodEnd === 'string'
          ? data.billingPeriodEnd
          : undefined;
    const summary = ledger.reconcileLiveQuota({
      remainingTokens,
      planTokens,
      billingPeriodStart,
      billingPeriodEnd,
    });
    lastTokenReconcileMs = now();
    return { live: data, summary };
  }

  async function ensureLiveQuotaReconciled({ includeTokens = false } = {}) {
    if (!autoReconcileLiveQuota || !apiKey) {
      return null;
    }
    const nowMs = now();
    const needsCredits =
      lastCreditReconcileMs === 0 || nowMs - lastCreditReconcileMs >= reconcileTtlMs;
    const needsTokens =
      includeTokens &&
      (lastTokenReconcileMs === 0 || nowMs - lastTokenReconcileMs >= reconcileTtlMs);
    if (!needsCredits && !needsTokens) {
      return ledger.getSummary();
    }

    if (inFlightReconcile) {
      await inFlightReconcile;
      return ensureLiveQuotaReconciled({ includeTokens });
    }

    const pending = (async () => {
      if (needsCredits) {
        await checkCreditUsage();
      }
      if (needsTokens) {
        await checkTokenUsage();
      }
      return ledger.getSummary();
    })();
    inFlightReconcile = pending;
    try {
      return await pending;
    } finally {
      inFlightReconcile = null;
    }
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
        await ensureLiveQuotaReconciled({ includeTokens: false });
        const reservation = ledger.reserve({ credits: 1 });
        try {
          const response = await pool.run(() =>
            requestJson('/v1/scrape', {
              method: 'POST',
              body: { url: targetUrl, formats, onlyMainContent },
              requireSuccess: true,
            })
          );
          reservation.commit({ credits: 1 });
          return response;
        } catch (err) {
          reservation.release();
          if (err instanceof QuotaError && err.status === 402) {
            ledger.reconcileLiveQuota({ remainingCredits: 0 });
          }
          throw err;
        }
      },
      {
        ttlSeconds: effectiveTtlSeconds,
        noCache,
        keyExtra,
        shouldCache: (res) =>
          typeof res?.status === 'number' &&
          res.status >= 200 &&
          res.status < 300 &&
          isValidFirecrawlSuccessBody(res.body),
      }
    );

    assertValidFirecrawlSuccessBody(entry.body, canonicalUrl, 'scrape');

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
   * Supports both synchronous and asynchronous (`/v1/extract/{id}`) job responses.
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

    const keyExtra = {
      mode: 'extract',
      prompt,
      schemaHash: hashExtractSchema(schema),
    };
    const effectiveTtlSeconds =
      typeof ttlHoursOverride === 'number' ? Math.max(0, ttlHoursOverride * 3600) : ttlSeconds;
    const sleepFn = sleep ?? defaultSleep;

    const entry = await cache.getOrFetch(
      canonicalUrl,
      async (targetUrl) => {
        requireApiKey();
        await ensureLiveQuotaReconciled({ includeTokens: true });
        const reservation = ledger.reserve({ credits: 1, extractTokens: estimatedTokens });
        try {
          const body = {
            urls: [targetUrl],
            prompt,
            ...(schema ? { schema } : {}),
          };
          let response = await pool.run(() =>
            requestJson('/v1/extract', { method: 'POST', body, requireSuccess: true })
          );

          const jobId = typeof response.body?.id === 'string' ? response.body.id : null;
          throwIfExtractJobFailed(response.body, jobId);
          const initialStatus = normalizeFirecrawlStatus(response.body?.status);
          const isPending =
            jobId &&
            (response.body?.data === undefined ||
              response.body?.data === null ||
              initialStatus === 'processing' ||
              initialStatus === 'pending');

          if (isPending) {
            let completed = false;
            for (let poll = 0; poll < extractMaxPolls; poll += 1) {
              if (extractPollIntervalMs > 0) {
                await sleepFn(extractPollIntervalMs);
              }
              const pollRes = await pool.run(() =>
                requestJson(`/v1/extract/${encodeURIComponent(jobId)}`, {
                  method: 'GET',
                  requireSuccess: true,
                })
              );
              throwIfExtractJobFailed(pollRes.body, jobId);
              const pollStatus = normalizeFirecrawlStatus(pollRes.body?.status);
              if (
                pollStatus === 'completed' ||
                (pollRes.body?.data !== undefined &&
                  pollRes.body?.data !== null &&
                  pollStatus !== 'processing' &&
                  pollStatus !== 'pending')
              ) {
                response = pollRes;
                completed = true;
                break;
              }
            }
            if (!completed) {
              const err = new Error(
                `Firecrawl extract job ${jobId} timed out after ${extractMaxPolls} polls`
              );
              err.code = 'EXTRACT_JOB_TIMEOUT';
              throw err;
            }
          }

          const tokensUsed =
            typeof response.body?.tokensUsed === 'number'
              ? response.body.tokensUsed
              : estimatedTokens;
          reservation.commit({ credits: 1, extractTokens: tokensUsed });
          return response;
        } catch (err) {
          reservation.release();
          if (err instanceof QuotaError && err.status === 402) {
            ledger.reconcileLiveQuota({ remainingCredits: 0 });
          }
          throw err;
        }
      },
      {
        ttlSeconds: effectiveTtlSeconds,
        noCache,
        keyExtra,
        shouldCache: (res) =>
          typeof res?.status === 'number' &&
          res.status >= 200 &&
          res.status < 300 &&
          isValidFirecrawlSuccessBody(res.body),
      }
    );

    assertValidFirecrawlSuccessBody(entry.body, canonicalUrl, 'extract');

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
    await ensureLiveQuotaReconciled({ includeTokens: false });
    const reservation = ledger.reserve({ credits: validated.maxPages });

    try {
      const response = await pool.run(() =>
        requestJson('/v1/crawl', {
          method: 'POST',
          body: {
            url: canonicalUrl,
            limit: validated.maxPages,
            maxDepth: validated.maxDepth,
          },
          requireSuccess: true,
        })
      );
      reservation.commit({ credits: validated.maxPages });
      return {
        mode: 'crawl',
        canonicalUrl,
        maxPages: validated.maxPages,
        maxDepth: validated.maxDepth,
        raw: response.body,
      };
    } catch (err) {
      reservation.release();
      if (err instanceof QuotaError && err.status === 402) {
        ledger.reconcileLiveQuota({ remainingCredits: 0 });
      }
      throw err;
    }
  }

  /**
   * Processes a batch of URLs with canonical deduplication, disallowed-domain
   * rejection, optional dry-run cost estimation, bounded concurrency (<= 2),
   * per-URL error isolation, and schema-validated draft generation.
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
      estimatedTokens = 100,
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

    const rejected = [];
    const nonTemplateUrls = [];
    for (const raw of urls) {
      const str = String(raw);
      if (TEMPLATE_URL_PATTERN.test(str)) {
        rejected.push({ url: str, reasons: [`template_url: ${str}`] });
        continue;
      }
      nonTemplateUrls.push(str);
    }

    const { unique, duplicates } = deduplicateByCanonicalUrl(nonTemplateUrls, (u) => String(u));
    const eligible = [];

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
            schemaHash: hashExtractSchema(extractSchema),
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
      await ensureLiveQuotaReconciled({ includeTokens: mode === 'extract' });
      ledger.checkBudget({
        credits: targetUncached,
        extractTokens: mode === 'extract' ? targetUncached * estimatedTokens : 0,
      });
    }

    let halted = false;
    let haltReason = null;

    const outcomes = await mapWithConcurrency(targets, concurrency, async (canonicalUrl) => {
      if (halted || circuitBreaker.isOpen) {
        if (!halted && circuitBreaker.isOpen) {
          halted = true;
          haltReason = circuitBreaker.reason ?? 'Circuit breaker open';
        }
        return { ok: false, skippedAfterHalt: true, canonicalUrl };
      }

      try {
        const data =
          mode === 'extract'
            ? await extract(canonicalUrl, {
                prompt: extractPrompt,
                schema: extractSchema,
                estimatedTokens,
                noCache,
              })
            : await scrape(canonicalUrl, { noCache });
        return { ok: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const code = err?.code ?? 'REQUEST_FAILED';
        const isFatal =
          err instanceof QuotaError ||
          err instanceof MissingApiKeyError ||
          err instanceof CircuitBreakerOpenError ||
          code === 'HTTP_402' ||
          code === 'CIRCUIT_OPEN';
        if (isFatal && !halted) {
          halted = true;
          haltReason = message;
        }
        return {
          ok: false,
          skippedAfterHalt: false,
          canonicalUrl,
          error: message,
          code,
          fatal: isFatal,
        };
      }
    });

    const results = outcomes.filter((o) => o.ok).map((o) => o.data);
    const failed = outcomes
      .filter((o) => !o.ok && !o.skippedAfterHalt)
      .map((o) => ({
        url: o.canonicalUrl,
        error: o.error,
        code: o.code,
        fatal: o.fatal,
      }));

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
      failed,
      halted,
      haltReason,
      budget: ledger.getSummary(),
    };
  }

  return {
    cache,
    ledger,
    circuitBreaker,
    checkCreditUsage,
    checkTokenUsage,
    scrape,
    extract,
    crawl,
    processBatch,
  };
}

export { CircuitBreakerOpenError, createSlotPool, QuotaError };
