/**
 * Shared Firecrawl guard module and persistent quota ledger.
 *
 * Enforces free-tier Firecrawl guardrails:
 *  - Hard max concurrency of 2 (matching live free-tier maxConcurrency: 2)
 *  - Shared process-wide concurrency slot pool across parallel stages
 *  - Persistent atomic JSON quota ledger under .cache/firecrawl/quota-ledger.json
 *  - Per-run caps (default 20 credits, 1000 extract tokens) & monthly ceilings
 *    (1000 plan credits, 15000 extract tokens) with configurable safety reserve
 *  - Explicit crawl caps (maxPages <= 5, maxDepth <= 1); defaults to single-page scrape
 *  - Fail-closed circuit breaker & bounded retry helper (immediate halt on HTTP 402;
 *    Retry-After / exponential backoff on HTTP 429 & 5xx up to 2 retries / 3 attempts)
 */
import fs from 'node:fs';
import path from 'node:path';
import { mapWithConcurrency } from './concurrency.mjs';
import { writeJsonAtomic } from './http-cache.mjs';
import {
  assertSafeOutboundUrl,
  DEFAULT_MAX_REDIRECTS,
  OutboundUrlError,
  REDIRECT_STATUSES,
} from './outbound-url-guard.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

export const FIRECRAWL_MAX_CONCURRENCY = 2;
export const MONTHLY_PLAN_CREDITS = 1000;
export const MONTHLY_EXTRACT_TOKENS = 15_000;
export const DEFAULT_SAFETY_RESERVE_CREDITS = 10;
const DEFAULT_PER_RUN_CREDITS = 20;
export const DEFAULT_PER_RUN_EXTRACT_TOKENS = 1000;
export const MAX_CRAWL_PAGES = 5;
export const MAX_CRAWL_DEPTH = 1;
const DEFAULT_LEDGER_PATH = path.join(REPO_ROOT, '.cache', 'firecrawl', 'quota-ledger.json');

export const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);

export { OutboundUrlError };

export async function drainResponseBody(res) {
  try {
    if (!res?.body || res.bodyUsed) return;
    if (typeof res.body.cancel === 'function') {
      await res.body.cancel();
    } else if (typeof res.body.dump === 'function') {
      await res.body.dump();
    }
  } catch {
    // Ignore cleanup errors on aborted or bodyless responses
  }
}

export class QuotaError extends Error {
  constructor(message, { code = 'QUOTA_EXCEEDED', status = null } = {}) {
    super(message);
    this.name = 'QuotaError';
    this.code = code;
    this.status = status;
  }
}

export class CircuitBreakerOpenError extends Error {
  constructor(reason) {
    super(`Circuit breaker open: ${reason}`);
    this.name = 'CircuitBreakerOpenError';
    this.code = 'CIRCUIT_OPEN';
    this.reason = reason;
  }
}

/**
 * Creates a bounded concurrency slot pool. When `enforceFirecrawlCap` is true
 * (default), rejects any `maxConcurrency > 2`.
 *
 * @param {number} [maxConcurrency=2]
 * @param {{ enforceFirecrawlCap?: boolean }} [options]
 */
export function createSlotPool(
  maxConcurrency = FIRECRAWL_MAX_CONCURRENCY,
  { enforceFirecrawlCap = true } = {}
) {
  if (!Number.isInteger(maxConcurrency) || maxConcurrency < 1) {
    throw new RangeError(`Invalid concurrency limit "${maxConcurrency}": expected an integer >= 1`);
  }
  if (enforceFirecrawlCap && maxConcurrency > FIRECRAWL_MAX_CONCURRENCY) {
    throw new RangeError(
      `Concurrency ${maxConcurrency} exceeds Firecrawl free-tier maximum of ${FIRECRAWL_MAX_CONCURRENCY}`
    );
  }

  let active = 0;
  const waiters = [];

  async function acquire() {
    if (active < maxConcurrency) {
      active += 1;
      return;
    }
    await new Promise((resolve) => waiters.push(resolve));
  }

  function release() {
    const next = waiters.shift();
    if (next) {
      // Hand the slot directly to the next queued waiter without decrementing
      // active so a newly arriving caller cannot steal an extra slot.
      next();
    } else {
      active = Math.max(0, active - 1);
    }
  }

  async function run(fn) {
    await acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }

  return {
    maxConcurrency,
    get activeCount() {
      return active;
    },
    run,
  };
}

/**
 * Shared process-wide concurrency slot pool (max 2) so parallel stages
 * such as Promise.all in query-uk-open-data.mjs never exceed 2 active jobs.
 */
export const defaultFirecrawlPool = createSlotPool(FIRECRAWL_MAX_CONCURRENCY);

/**
 * Wraps `mapWithConcurrency` while rejecting any concurrency > 2 and
 * routing work through a shared concurrency slot pool.
 *
 * @template T, R
 * @param {Iterable<T>} items
 * @param {number} concurrency
 * @param {(item: T, index: number) => Promise<R> | R} workerFn
 * @param {{ pool?: ReturnType<typeof createSlotPool> }} [options]
 * @returns {Promise<R[]>}
 */
export async function mapWithFirecrawlConcurrency(
  items,
  concurrency = FIRECRAWL_MAX_CONCURRENCY,
  workerFn,
  { pool = defaultFirecrawlPool } = {}
) {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError(
      `Invalid Firecrawl concurrency "${concurrency}": expected an integer between 1 and ${FIRECRAWL_MAX_CONCURRENCY}`
    );
  }
  if (concurrency > FIRECRAWL_MAX_CONCURRENCY) {
    throw new RangeError(
      `Concurrency ${concurrency} exceeds Firecrawl free-tier maximum of ${FIRECRAWL_MAX_CONCURRENCY}`
    );
  }

  return mapWithConcurrency(items, concurrency, (item, index) =>
    pool.run(() => workerFn(item, index))
  );
}

/**
 * Validates Firecrawl crawl/scrape request options.
 * Defaults to single-page `scrape` mode and rejects any multi-page `crawl`
 * request that lacks explicit `maxPages <= 5` and `maxDepth <= 1`.
 *
 * @param {{ mode?: string, maxPages?: number, maxDepth?: number }} [options]
 */
export function validateCrawlOptions(options = {}) {
  const mode = options.mode ?? 'scrape';
  if (!['scrape', 'extract', 'crawl'].includes(mode)) {
    throw new RangeError(
      `Unsupported Firecrawl mode "${mode}": expected scrape, extract, or crawl`
    );
  }

  if (mode === 'crawl') {
    if (options.maxPages === undefined || options.maxPages === null) {
      throw new RangeError(
        `Uncapped crawl rejected: explicit maxPages (1..${MAX_CRAWL_PAGES}) is required`
      );
    }
    if (
      !Number.isInteger(options.maxPages) ||
      options.maxPages < 1 ||
      options.maxPages > MAX_CRAWL_PAGES
    ) {
      throw new RangeError(
        `Invalid crawl maxPages "${options.maxPages}": must be an integer between 1 and ${MAX_CRAWL_PAGES}`
      );
    }
    if (options.maxDepth === undefined || options.maxDepth === null) {
      throw new RangeError(
        `Uncapped crawl rejected: explicit maxDepth (0..${MAX_CRAWL_DEPTH}) is required`
      );
    }
    if (
      !Number.isInteger(options.maxDepth) ||
      options.maxDepth < 0 ||
      options.maxDepth > MAX_CRAWL_DEPTH
    ) {
      throw new RangeError(
        `Invalid crawl maxDepth "${options.maxDepth}": must be an integer between 0 and ${MAX_CRAWL_DEPTH}`
      );
    }
    return { mode, maxPages: options.maxPages, maxDepth: options.maxDepth };
  }

  // Even in scrape/extract mode, validate optional page/depth bounds if provided
  if (options.maxPages !== undefined) {
    if (
      !Number.isInteger(options.maxPages) ||
      options.maxPages < 1 ||
      options.maxPages > MAX_CRAWL_PAGES
    ) {
      throw new RangeError(
        `Invalid maxPages "${options.maxPages}": must be an integer between 1 and ${MAX_CRAWL_PAGES}`
      );
    }
  }
  if (options.maxDepth !== undefined) {
    if (
      !Number.isInteger(options.maxDepth) ||
      options.maxDepth < 0 ||
      options.maxDepth > MAX_CRAWL_DEPTH
    ) {
      throw new RangeError(
        `Invalid maxDepth "${options.maxDepth}": must be an integer between 0 and ${MAX_CRAWL_DEPTH}`
      );
    }
  }

  return {
    mode,
    maxPages: options.maxPages ?? 1,
    maxDepth: options.maxDepth ?? 0,
  };
}

function getBillingPeriodBounds(timestampMs) {
  const date = new Date(timestampMs);
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0, 0));
  return {
    billingPeriodStart: start.toISOString(),
    billingPeriodEnd: end.toISOString(),
  };
}

function addUtcMonths(anchorDate, monthsToAdd) {
  const year = anchorDate.getUTCFullYear();
  const month = anchorDate.getUTCMonth() + monthsToAdd;
  const day = anchorDate.getUTCDate();
  const hours = anchorDate.getUTCHours();
  const minutes = anchorDate.getUTCMinutes();
  const seconds = anchorDate.getUTCSeconds();
  const ms = anchorDate.getUTCMilliseconds();

  const targetFirst = new Date(Date.UTC(year, month, 1, hours, minutes, seconds, ms));
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetFirst.getUTCFullYear(), targetFirst.getUTCMonth() + 1, 0)
  ).getUTCDate();
  return new Date(
    Date.UTC(
      targetFirst.getUTCFullYear(),
      targetFirst.getUTCMonth(),
      Math.min(day, lastDayOfTargetMonth),
      hours,
      minutes,
      seconds,
      ms
    )
  );
}

function advanceLiveBillingPeriod(previousEndMs, nowMs) {
  const anchor = new Date(previousEndMs);
  let months = 0;
  let periodStart = anchor;
  let periodEnd = addUtcMonths(anchor, 1);
  while (periodEnd.getTime() <= nowMs) {
    months += 1;
    periodStart = periodEnd;
    periodEnd = addUtcMonths(anchor, months + 1);
  }
  return {
    billingPeriodStart: periodStart.toISOString(),
    billingPeriodEnd: periodEnd.toISOString(),
  };
}

/**
 * Persistent atomic JSON quota ledger with per-run and monthly free-tier ceilings,
 * synchronous in-flight credit/token reservation, and live billing-period rollover.
 */
export function createQuotaLedger({
  ledgerPath = DEFAULT_LEDGER_PATH,
  monthlyPlanCredits = MONTHLY_PLAN_CREDITS,
  monthlyExtractTokens = MONTHLY_EXTRACT_TOKENS,
  maxRunCredits = DEFAULT_PER_RUN_CREDITS,
  maxRunExtractTokens = DEFAULT_PER_RUN_EXTRACT_TOKENS,
  safetyReserveCredits = 0,
  safetyReserveTokens = 0,
  now = () => Date.now(),
} = {}) {
  const resolvedPath = path.resolve(ledgerPath);
  let runCreditsUsed = 0;
  let runExtractTokensUsed = 0;
  let reservedCredits = 0;
  let reservedExtractTokens = 0;

  function freshState(
    nowMs,
    {
      billingPeriodStart = null,
      billingPeriodEnd = null,
      billingPeriodSource = 'calendar',
      planCredits = monthlyPlanCredits,
      planTokens = monthlyExtractTokens,
    } = {}
  ) {
    const bounds =
      billingPeriodStart && billingPeriodEnd
        ? { billingPeriodStart, billingPeriodEnd }
        : getBillingPeriodBounds(nowMs);
    return {
      version: 1,
      billingPeriodStart: bounds.billingPeriodStart,
      billingPeriodEnd: bounds.billingPeriodEnd,
      billingPeriodSource,
      monthlyPlanCredits: planCredits,
      monthlyExtractTokens: planTokens,
      creditsUsed: 0,
      extractTokensUsed: 0,
      lastReconciledAt: null,
      updatedAt: new Date(nowMs).toISOString(),
    };
  }

  function loadState() {
    const nowMs = now();
    let state = null;
    if (fs.existsSync(resolvedPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
        if (parsed && typeof parsed === 'object' && typeof parsed.billingPeriodEnd === 'string') {
          state = parsed;
        }
      } catch {
        state = null;
      }
    }

    if (!state) {
      return freshState(nowMs);
    }

    const effectivePlanCredits =
      typeof state.monthlyPlanCredits === 'number' && Number.isFinite(state.monthlyPlanCredits)
        ? state.monthlyPlanCredits
        : monthlyPlanCredits;
    const effectivePlanTokens =
      typeof state.monthlyExtractTokens === 'number' && Number.isFinite(state.monthlyExtractTokens)
        ? state.monthlyExtractTokens
        : monthlyExtractTokens;

    const endMs = Date.parse(state.billingPeriodEnd);
    if (!Number.isFinite(endMs) || nowMs >= endMs) {
      if (state.billingPeriodSource === 'live' && Number.isFinite(endMs)) {
        const advanced = advanceLiveBillingPeriod(endMs, nowMs);
        return freshState(nowMs, {
          ...advanced,
          billingPeriodSource: 'live',
          planCredits: effectivePlanCredits,
          planTokens: effectivePlanTokens,
        });
      }
      // New calendar billing period started — roll over totals cleanly
      return freshState(nowMs);
    }

    return {
      ...freshState(nowMs),
      ...state,
      billingPeriodSource: state.billingPeriodSource === 'live' ? 'live' : 'calendar',
      monthlyPlanCredits: effectivePlanCredits,
      monthlyExtractTokens: effectivePlanTokens,
    };
  }

  function saveState(state) {
    writeJsonAtomic(resolvedPath, {
      ...state,
      updatedAt: new Date(now()).toISOString(),
    });
  }

  function getSummary() {
    const state = loadState();
    const effectivePlanCredits = state.monthlyPlanCredits ?? monthlyPlanCredits;
    const effectivePlanTokens = state.monthlyExtractTokens ?? monthlyExtractTokens;
    const effectiveMonthlyCredits = Math.max(0, effectivePlanCredits - safetyReserveCredits);
    const effectiveMonthlyTokens = Math.max(0, effectivePlanTokens - safetyReserveTokens);
    return {
      ledgerPath: resolvedPath,
      billingPeriodStart: state.billingPeriodStart,
      billingPeriodEnd: state.billingPeriodEnd,
      billingPeriodSource: state.billingPeriodSource ?? 'calendar',
      monthlyPlanCredits: effectivePlanCredits,
      monthlyExtractTokens: effectivePlanTokens,
      safetyReserveCredits,
      safetyReserveTokens,
      creditsUsed: state.creditsUsed,
      reservedCredits,
      creditsRemaining: Math.max(0, effectiveMonthlyCredits - state.creditsUsed - reservedCredits),
      extractTokensUsed: state.extractTokensUsed,
      reservedExtractTokens,
      extractTokensRemaining: Math.max(
        0,
        effectiveMonthlyTokens - state.extractTokensUsed - reservedExtractTokens
      ),
      runCreditsUsed,
      runCreditsRemaining: Math.max(0, maxRunCredits - runCreditsUsed - reservedCredits),
      runExtractTokensUsed,
      runExtractTokensRemaining: Math.max(
        0,
        maxRunExtractTokens - runExtractTokensUsed - reservedExtractTokens
      ),
      lastReconciledAt: state.lastReconciledAt,
      updatedAt: state.updatedAt,
    };
  }

  function checkBudget({ credits = 1, extractTokens = 0 } = {}) {
    const summary = getSummary();
    if (credits > 0 && runCreditsUsed + reservedCredits + credits > maxRunCredits) {
      throw new QuotaError(
        `Per-run credit cap exceeded: requested ${credits} credit(s), used ${runCreditsUsed} (+${reservedCredits} reserved)/${maxRunCredits} in this run`,
        { code: 'PER_RUN_CREDIT_CAP' }
      );
    }
    if (credits > 0 && credits > summary.creditsRemaining) {
      throw new QuotaError(
        `Monthly free-tier credit budget exceeded: requested ${credits} credit(s), only ${summary.creditsRemaining} remaining (used ${summary.creditsUsed}, reserved ${reservedCredits}/${summary.monthlyPlanCredits}, safety reserve ${safetyReserveCredits})`,
        { code: 'MONTHLY_CREDIT_CAP' }
      );
    }
    if (
      extractTokens > 0 &&
      runExtractTokensUsed + reservedExtractTokens + extractTokens > maxRunExtractTokens
    ) {
      throw new QuotaError(
        `Per-run extract token cap exceeded: requested ${extractTokens} token(s), used ${runExtractTokensUsed} (+${reservedExtractTokens} reserved)/${maxRunExtractTokens} in this run`,
        { code: 'PER_RUN_TOKEN_CAP' }
      );
    }
    if (extractTokens > 0 && extractTokens > summary.extractTokensRemaining) {
      throw new QuotaError(
        `Monthly extract token budget exceeded: requested ${extractTokens} token(s), only ${summary.extractTokensRemaining} remaining (used ${summary.extractTokensUsed}, reserved ${reservedExtractTokens}/${summary.monthlyExtractTokens}, safety reserve ${safetyReserveTokens})`,
        { code: 'MONTHLY_TOKEN_CAP' }
      );
    }
    return summary;
  }

  function recordUsage({ credits = 1, extractTokens = 0 } = {}) {
    const state = loadState();
    state.creditsUsed += credits;
    state.extractTokensUsed += extractTokens;
    runCreditsUsed += credits;
    runExtractTokensUsed += extractTokens;
    saveState(state);
    return getSummary();
  }

  function reserve({ credits = 1, extractTokens = 0 } = {}) {
    checkBudget({ credits, extractTokens });
    reservedCredits += credits;
    reservedExtractTokens += extractTokens;
    let settled = false;

    function release() {
      if (settled) return getSummary();
      settled = true;
      reservedCredits = Math.max(0, reservedCredits - credits);
      reservedExtractTokens = Math.max(0, reservedExtractTokens - extractTokens);
      return getSummary();
    }

    function commit(actualUsage = {}) {
      if (settled) return getSummary();
      settled = true;
      reservedCredits = Math.max(0, reservedCredits - credits);
      reservedExtractTokens = Math.max(0, reservedExtractTokens - extractTokens);
      const actualCredits =
        typeof actualUsage.credits === 'number' && Number.isFinite(actualUsage.credits)
          ? actualUsage.credits
          : credits;
      const actualTokens =
        typeof actualUsage.extractTokens === 'number' && Number.isFinite(actualUsage.extractTokens)
          ? actualUsage.extractTokens
          : extractTokens;
      return recordUsage({ credits: actualCredits, extractTokens: actualTokens });
    }

    return {
      credits,
      extractTokens,
      commit,
      release,
    };
  }

  function reconcileLiveQuota({
    remainingCredits,
    planCredits,
    remainingTokens,
    planTokens,
    billingPeriodStart,
    billingPeriodEnd,
  } = {}) {
    const state = loadState();

    const parsedStartMs =
      typeof billingPeriodStart === 'string' ? Date.parse(billingPeriodStart) : Number.NaN;
    const parsedEndMs =
      typeof billingPeriodEnd === 'string' ? Date.parse(billingPeriodEnd) : Number.NaN;
    let periodChanged = false;
    if (
      Number.isFinite(parsedStartMs) &&
      Number.isFinite(parsedEndMs) &&
      parsedEndMs > parsedStartMs
    ) {
      const normalizedStart = new Date(parsedStartMs).toISOString();
      const normalizedEnd = new Date(parsedEndMs).toISOString();
      if (state.billingPeriodSource === 'live' && state.billingPeriodEnd !== normalizedEnd) {
        periodChanged = true;
      }
      state.billingPeriodStart = normalizedStart;
      state.billingPeriodEnd = normalizedEnd;
      state.billingPeriodSource = 'live';
    }

    if (typeof planCredits === 'number' && Number.isFinite(planCredits) && planCredits >= 0) {
      state.monthlyPlanCredits = planCredits;
    }
    if (typeof planTokens === 'number' && Number.isFinite(planTokens) && planTokens >= 0) {
      state.monthlyExtractTokens = planTokens;
    }

    if (typeof remainingCredits === 'number' && Number.isFinite(remainingCredits)) {
      const effectivePlan = state.monthlyPlanCredits ?? monthlyPlanCredits;
      const impliedUsed = Math.max(0, effectivePlan - remainingCredits);
      state.creditsUsed = periodChanged ? impliedUsed : Math.max(state.creditsUsed, impliedUsed);
    }
    if (typeof remainingTokens === 'number' && Number.isFinite(remainingTokens)) {
      const effectiveTokenPlan = state.monthlyExtractTokens ?? monthlyExtractTokens;
      const impliedTokensUsed = Math.max(0, effectiveTokenPlan - remainingTokens);
      state.extractTokensUsed = periodChanged
        ? impliedTokensUsed
        : Math.max(state.extractTokensUsed, impliedTokensUsed);
    }
    state.lastReconciledAt = new Date(now()).toISOString();
    saveState(state);
    return getSummary();
  }

  return {
    ledgerPath: resolvedPath,
    loadState,
    getSummary,
    checkBudget,
    reserve,
    recordUsage,
    reconcileLiveQuota,
  };
}

/**
 * Fail-closed circuit breaker for quota exhaustion (HTTP 402) and sustained
 * rate limiting (HTTP 429).
 */
export function createCircuitBreaker({ maxConsecutiveRateLimits = 2 } = {}) {
  let open = false;
  let openReason = null;
  let consecutiveRateLimits = 0;

  function trip(reason) {
    open = true;
    openReason = reason;
  }

  function assertClosed() {
    if (open) {
      throw new CircuitBreakerOpenError(openReason ?? 'circuit tripped');
    }
  }

  function recordSuccess() {
    consecutiveRateLimits = 0;
  }

  function recordRateLimit(detail = 'Sustained HTTP 429 rate limiting') {
    consecutiveRateLimits += 1;
    if (consecutiveRateLimits >= maxConsecutiveRateLimits) {
      trip(detail);
    }
  }

  function reset() {
    open = false;
    openReason = null;
    consecutiveRateLimits = 0;
  }

  return {
    get isOpen() {
      return open;
    },
    get reason() {
      return openReason;
    },
    get consecutiveRateLimits() {
      return consecutiveRateLimits;
    },
    trip,
    assertClosed,
    recordSuccess,
    recordRateLimit,
    reset,
  };
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerValue, nowMs = Date.now(), maxDelayMs = 30_000) {
  if (!headerValue) return null;
  const trimmed = String(headerValue).trim();
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, maxDelayMs);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.min(Math.max(0, dateMs - nowMs), maxDelayMs);
  }
  return null;
}

function stripSensitiveHeadersForCrossOrigin(headers) {
  if (!headers) return headers;
  if (headers instanceof Headers) {
    const cloned = new Headers(headers);
    cloned.delete('authorization');
    cloned.delete('cookie');
    return cloned;
  }
  if (Array.isArray(headers)) {
    return headers.filter(([key]) => {
      const lower = String(key).toLowerCase();
      return lower !== 'authorization' && lower !== 'cookie';
    });
  }
  if (typeof headers === 'object') {
    const cleaned = {};
    for (const [key, value] of Object.entries(headers)) {
      const lower = key.toLowerCase();
      if (lower !== 'authorization' && lower !== 'cookie') {
        cleaned[key] = value;
      }
    }
    return cleaned;
  }
  return headers;
}

/**
 * Shared fail-closed HTTP fetch helper with outbound SSRF validation, manual
 * per-hop redirect validation, AbortSignal.timeout, Retry-After / exponential
 * backoff on HTTP 429 & 5xx (up to maxRetries), and immediate zero-retry
 * circuit-breaker tripping on HTTP 402.
 */
export async function fetchWithGuard(
  url,
  fetchOptions = {},
  {
    timeoutMs = 15_000,
    maxRetries = 2,
    baseDelayMs = 500,
    maxDelayMs = 30_000,
    maxRedirects = DEFAULT_MAX_REDIRECTS,
    circuitBreaker = null,
    fetchImpl = globalThis.fetch,
    lookup,
    validateUrl = null,
    sleep = defaultSleep,
    now = () => Date.now(),
    throwOnRateLimit = false,
  } = {}
) {
  if (circuitBreaker) {
    circuitBreaker.assertClosed();
  }

  const skipDnsLookup = !lookup && fetchImpl !== globalThis.fetch;
  const guardUrlOptions = {
    ...(lookup ? { lookup } : {}),
    skipDnsLookup,
    validateUrl,
  };

  const validatedInitialUrl = await assertSafeOutboundUrl(url, guardUrlOptions);

  const maxAttempts = Math.max(1, maxRetries + 1);
  let lastRes = null;
  let lastErr = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (circuitBreaker) {
      circuitBreaker.assertClosed();
    }

    try {
      let currentUrl = validatedInitialUrl;
      let currentOptions = { ...fetchOptions };
      let res = null;

      for (let hop = 0; hop <= maxRedirects; hop += 1) {
        res = await fetchImpl(currentUrl, {
          ...currentOptions,
          redirect: 'manual',
          signal: currentOptions.signal ?? AbortSignal.timeout(timeoutMs),
        });

        if (!REDIRECT_STATUSES.has(res.status)) {
          break;
        }

        const location = res.headers?.get?.('location');
        await drainResponseBody(res);

        if (!location) {
          throw new OutboundUrlError(
            `Redirect HTTP ${res.status} for ${currentUrl} without Location header`,
            { code: 'REDIRECT_MISSING_LOCATION', url: currentUrl }
          );
        }
        if (hop === maxRedirects) {
          throw new OutboundUrlError(
            `Exceeded maximum redirects (${maxRedirects}) starting from ${validatedInitialUrl}`,
            { code: 'TOO_MANY_REDIRECTS', url: currentUrl }
          );
        }

        let resolvedNext;
        try {
          resolvedNext = new URL(location, currentUrl).toString();
        } catch {
          throw new OutboundUrlError(
            `Malformed redirect Location "${location}" from ${currentUrl}`,
            { code: 'INVALID_REDIRECT_URL', url: currentUrl }
          );
        }

        const nextSafeUrl = await assertSafeOutboundUrl(resolvedNext, guardUrlOptions);

        const prevOrigin = new URL(currentUrl).origin;
        const nextOrigin = new URL(nextSafeUrl).origin;
        if (prevOrigin !== nextOrigin && currentOptions.headers) {
          currentOptions = {
            ...currentOptions,
            headers: stripSensitiveHeadersForCrossOrigin(currentOptions.headers),
          };
        }
        if (res.status === 303 && currentOptions.method) {
          const upper = String(currentOptions.method).toUpperCase();
          if (upper !== 'GET' && upper !== 'HEAD') {
            const { body: _ignoredBody, ...restOptions } = currentOptions;
            currentOptions = { ...restOptions, method: 'GET' };
          }
        }

        currentUrl = nextSafeUrl;
      }

      lastRes = res;

      // Immediate fail-closed halt on HTTP 402 (zero retries)
      if (res.status === 402) {
        await drainResponseBody(res);
        const msg = `HTTP 402 Payment Required / Quota Exhausted for ${currentUrl}`;
        if (circuitBreaker) {
          circuitBreaker.trip(msg);
        }
        throw new QuotaError(msg, { code: 'HTTP_402', status: 402 });
      }

      if (!TRANSIENT_STATUSES.has(res.status)) {
        if (circuitBreaker) {
          circuitBreaker.recordSuccess();
        }
        return res;
      }

      // Transient HTTP 429 or 5xx
      if (attempt < maxAttempts) {
        const retryAfterHeader = res.headers?.get?.('retry-after') ?? null;
        await drainResponseBody(res);
        const retryAfterMs = parseRetryAfterMs(retryAfterHeader, now(), maxDelayMs);
        const backoffMs =
          retryAfterMs !== null
            ? retryAfterMs
            : Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
        await sleep(backoffMs);
        continue;
      }

      // Exhausted retries on transient status
      if (res.status === 429) {
        if (circuitBreaker) {
          circuitBreaker.recordRateLimit(
            `HTTP 429 persisted after ${maxAttempts} attempts for ${currentUrl}`
          );
        }
        if (throwOnRateLimit) {
          throw new QuotaError(
            `HTTP 429 Rate Limited after ${maxAttempts} attempts for ${currentUrl}`,
            {
              code: 'RATE_LIMITED',
              status: 429,
            }
          );
        }
      }
      return res;
    } catch (err) {
      if (
        err instanceof QuotaError ||
        err instanceof CircuitBreakerOpenError ||
        err instanceof OutboundUrlError
      ) {
        throw err;
      }
      lastErr = err;
      if (attempt >= maxAttempts) {
        throw err;
      }
      const backoffMs = Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
      await sleep(backoffMs);
    }
  }

  if (lastRes) return lastRes;
  throw lastErr;
}
