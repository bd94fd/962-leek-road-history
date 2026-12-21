/**
 * Populates `src/data/sourceArchives.json` with Wayback Machine snapshots for
 * every source URL in the registry.
 *
 * Network-dependent and never run in CI:
 *   node scripts/archive-citations.mjs [--save] [--max-saves 25] [--concurrency 2]
 *     [--per-host 1] [--delay 100] [--limit n] [--max-runtime seconds]
 *     [--no-cache] [--raise-budget] [--help]
 *
 * Without `--save` it only asks the Wayback availability API what already
 * exists, falling back to the CDX index when that endpoint fails. With `--save`
 * it requests new captures for sources that have no snapshot, using the SPN2
 * API when WAYBACK_ACCESS_KEY / WAYBACK_SECRET are set and the anonymous save
 * endpoint otherwise (rate-limited, aborts cleanly on HTTP 429).
 *
 * The backfill is resumable: probes are cached for a week under
 * `.cache/wayback`, verified snapshots are never demoted, and sources a run
 * could not reach stay `pending` for the next run. `pendingBudget` records the
 * accepted backlog so `npm run check:citations` fails only when it grows.
 */
import fs from 'node:fs';
import path from 'node:path';
import { canonicalizeUrl } from './lib/canonical-url.mjs';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import {
  createCircuitBreaker,
  createSlotPool,
  drainResponseBody,
  fetchWithGuard,
} from './lib/firecrawl-guard.mjs';
import { readBoundedResponseText } from './lib/http-body.mjs';
import { createHttpCache } from './lib/http-cache.mjs';
import { parseSourceFiles } from './lib/provenance.mjs';
import {
  EXEMPTIONS_PATH,
  findExemption,
  loadExemptions,
  NO_URL_EXEMPTION_REASON,
} from './lib/source-archive-exemptions.mjs';
import {
  buildAvailabilityUrl,
  buildCdxUrl,
  extractAvailabilitySnapshot,
  formatAvailabilityTimestamp,
  parseCdxSnapshot,
  WAYBACK_SAVE_ENDPOINT,
} from './lib/wayback.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
export const ARCHIVES_PATH = path.join(ROOT, 'src', 'data', 'sourceArchives.json');
export { EXEMPTIONS_PATH };
export const WAYBACK_CACHE_DIR = path.join(ROOT, '.cache', 'wayback');
export const WAYBACK_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60;
export const ANONYMOUS_SAVE_DELAY_MS = 5_000;
export const REQUEST_TIMEOUT_MS = 10_000;
export const MAX_AVAILABILITY_BYTES = 200_000;
// Stop a run once archive.org is clearly refusing us, instead of churning
// through every remaining source and recording them all as failures.
export const MAX_CONSECUTIVE_FAILURES = 25;
export { NO_URL_EXEMPTION_REASON };

const USER_AGENT =
  '962-leek-road-history-archive-citations/1.0 (+https://github.com/bd94fd/962-leek-road-history)';

/**
 * Serialises the archive maps with sorted ids so repeated runs produce
 * byte-identical output.
 *
 * Only captured timestamps and exempt reasons are stored: a source with no
 * entry is pending, and snapshot URLs are rebuilt at render time from the
 * timestamp plus the source URL, keeping the file small enough to ship.
 *
 * `pendingBudget` is the committed ceiling on unverified sources: the backfill
 * runs across sessions, so the count may fall but only a deliberate edit may
 * raise it.
 *
 * @param {Record<string, { status: string, timestamp?: string, reason?: string }>} entries
 * @param {number} pendingBudget
 * @returns {string}
 */
export function serializeArchives(entries, pendingBudget = 0) {
  const captured = {};
  const exempt = {};
  for (const id of Object.keys(entries).sort()) {
    const entry = entries[id];
    if (entry.status === 'captured' && entry.timestamp) captured[id] = entry.timestamp;
    else if (entry.status === 'exempt' && entry.reason) exempt[id] = entry.reason;
  }
  return `${JSON.stringify({ version: 2, pendingBudget, captured, exempt }, null, 2)}\n`;
}

/**
 * Counts entries by status, treating any URL-bearing source without an entry as
 * pending.
 *
 * @param {Record<string, { status: string }>} entries
 * @param {Array<{ id: string }>} withUrl
 * @returns {{ captured: number, exempt: number, pending: number }}
 */
export function countStatuses(entries, withUrl) {
  const counts = { captured: 0, exempt: 0, pending: 0 };
  for (const entry of Object.values(entries)) {
    if (entry?.status === 'captured') counts.captured += 1;
    else if (entry?.status === 'exempt') counts.exempt += 1;
  }
  counts.pending = withUrl.filter((entry) => {
    const status = entries[entry.id]?.status;
    return status !== 'captured' && status !== 'exempt';
  }).length;
  return counts;
}

function parseArgs(argv) {
  const options = {
    save: false,
    maxSaves: 25,
    concurrency: 2,
    perHost: 1,
    delayMs: 100,
    limit: 0,
    maxRuntimeMs: 0,
    noCache: false,
    raiseBudget: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      i += 1;
      return argv[i];
    };
    if (arg === '--save') options.save = true;
    else if (arg === '--max-saves') options.maxSaves = Number(next());
    else if (arg === '--concurrency') options.concurrency = Number(next());
    else if (arg === '--per-host') options.perHost = Number(next());
    else if (arg === '--delay') options.delayMs = Number(next());
    else if (arg === '--limit') options.limit = Number(next());
    else if (arg === '--max-runtime') options.maxRuntimeMs = Number(next()) * 1000;
    else if (arg === '--no-cache') options.noCache = true;
    else if (arg === '--raise-budget') options.raiseBudget = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`Unknown argument "${arg}"`);
  }
  for (const key of ['maxSaves', 'concurrency', 'perHost', 'delayMs', 'limit', 'maxRuntimeMs']) {
    if (!Number.isFinite(options[key]) || options[key] < 0) {
      throw new Error(`Invalid numeric value for --${key}`);
    }
  }
  return options;
}

function printHelp() {
  console.log(`Usage: node scripts/archive-citations.mjs [options]

  --save            Request Wayback captures for sources without a snapshot
  --max-saves <n>   Maximum new captures per run (default 25)
  --concurrency <n> Overall request concurrency (default 2)
  --per-host <n>    Concurrent requests per host (default 1)
  --delay <ms>      Spacing between availability requests (default 100)
  --limit <n>       Only query the first n URL-bearing sources (0 = all)
  --max-runtime <s> Stop querying after s seconds and record the rest as pending
  --no-cache        Bypass the .cache/wayback TTL cache
  --raise-budget    Raise pendingBudget to the current pending count
  --help            Show this message`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJsonWithCache(cache, requestUrl, circuitBreaker, options, bypassCache) {
  const response = await cache.getOrFetch(
    requestUrl,
    async () => {
      const res = await fetchWithGuard(
        requestUrl,
        { headers: { 'user-agent': USER_AGENT, accept: 'application/json' } },
        {
          timeoutMs: REQUEST_TIMEOUT_MS,
          maxRetries: 3,
          baseDelayMs: 1_000,
          circuitBreaker,
          throwOnRateLimit: true,
        }
      );
      const body = res.ok ? await readBoundedResponseText(res, MAX_AVAILABILITY_BYTES) : '';
      if (!res.ok) await drainResponseBody(res);
      return { status: res.status, body };
    },
    { noCache: options.noCache || bypassCache, ttlSeconds: WAYBACK_CACHE_TTL_SECONDS }
  );
  if (response.status < 200 || response.status >= 300 || !response.body) return { ok: false };
  try {
    return { ok: true, payload: JSON.parse(response.body) };
  } catch {
    return { ok: false };
  }
}

async function probeViaCdx(cache, url, circuitBreaker, options, bypassCache) {
  const result = await fetchJsonWithCache(
    cache,
    buildCdxUrl(canonicalizeUrl(url)),
    circuitBreaker,
    options,
    bypassCache
  );
  return result.ok ? { ok: true, snapshot: parseCdxSnapshot(result.payload) } : { ok: false };
}

async function probeViaAvailabilityApi(cache, url, circuitBreaker, options, bypassCache) {
  const result = await fetchJsonWithCache(
    cache,
    buildAvailabilityUrl(canonicalizeUrl(url), formatAvailabilityTimestamp(new Date())),
    circuitBreaker,
    options,
    bypassCache
  );
  return result.ok
    ? { ok: true, snapshot: extractAvailabilitySnapshot(result.payload, url) }
    : { ok: false };
}

async function fetchAvailability(
  cache,
  url,
  circuitBreaker,
  options,
  { bypassCache = false } = {}
) {
  try {
    const availability = await probeViaAvailabilityApi(
      cache,
      url,
      circuitBreaker,
      options,
      bypassCache
    );
    if (availability.ok && availability.snapshot) return availability.snapshot;
  } catch {
    // Fall through to the CDX index
  }
  const fallback = await probeViaCdx(cache, url, circuitBreaker, options, bypassCache);
  return fallback.ok ? fallback.snapshot : null;
}

async function requestSave(url, circuitBreaker) {
  const accessKey = process.env.WAYBACK_ACCESS_KEY;
  const secret = process.env.WAYBACK_SECRET;
  const headers = { 'user-agent': USER_AGENT };
  if (accessKey && secret) {
    headers.authorization = `LOW ${accessKey}:${secret}`;
  }
  const res = await fetchWithGuard(
    `${WAYBACK_SAVE_ENDPOINT}${url}`,
    { method: 'GET', headers },
    { timeoutMs: 30_000, maxRetries: 0, circuitBreaker }
  );
  const status = res.status;
  const contentLocation = res.headers?.get?.('content-location') ?? '';
  await drainResponseBody(res);
  return { status, contentLocation };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const parsed = parseSourceFiles([
    path.join(ROOT, 'src', 'data', 'overviewSources.ts'),
    path.join(ROOT, 'src', 'data', 'sources.ts'),
  ]);
  const entries = [...parsed.entries.values()].sort((a, b) => a.id.localeCompare(b.id));
  const exemptions = loadExemptions();
  const cache = createHttpCache({
    cacheDir: WAYBACK_CACHE_DIR,
    defaultTtlSeconds: WAYBACK_CACHE_TTL_SECONDS,
  });
  // archive.org answers a short burst then throttles hard, so the breaker is
  // deliberately tolerant: it aborts only on a sustained block, not a blip.
  const circuitBreaker = createCircuitBreaker({ maxConsecutiveRateLimits: 25 });

  const withUrl = entries.filter((entry) => entry.url);
  const exemptEntries = [];
  const toQuery = [];
  for (const entry of entries) {
    const exemption = findExemption(entry, exemptions);
    if (exemption) {
      exemptEntries.push({ id: entry.id, reason: exemption.reason });
    } else if (!entry.url) {
      exemptEntries.push({ id: entry.id, reason: NO_URL_EXEMPTION_REASON });
    } else {
      toQuery.push(entry);
    }
  }

  // Seed from the previous run so a partial or throttled pass never discards
  // snapshots that were already verified, and prioritize pending sources first.
  const previousDocument = fs.existsSync(ARCHIVES_PATH)
    ? JSON.parse(fs.readFileSync(ARCHIVES_PATH, 'utf8'))
    : {};
  const previouslyCaptured = new Set(Object.keys(previousDocument?.captured ?? {}));
  toQuery.sort((a, b) => {
    const aPending = previouslyCaptured.has(a.id) ? 1 : 0;
    const bPending = previouslyCaptured.has(b.id) ? 1 : 0;
    return aPending - bPending || a.id.localeCompare(b.id);
  });

  const hostPools = new Map();
  const getHostPool = (hostname) => {
    let pool = hostPools.get(hostname);
    if (!pool) {
      pool = createSlotPool(options.perHost, { enforceFirecrawlCap: false });
      hostPools.set(hostname, pool);
    }
    return pool;
  };

  const queryTargets = options.limit > 0 ? toQuery.slice(0, options.limit) : toQuery;
  let consecutiveFailures = 0;
  const deadline =
    options.maxRuntimeMs > 0 ? Date.now() + options.maxRuntimeMs : Number.POSITIVE_INFINITY;
  const results = await mapWithConcurrency(
    queryTargets,
    options.concurrency,
    async (entry, index) => {
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES || Date.now() >= deadline) {
        return { entry, snapshot: null, error: new Error('backfill paused') };
      }
      if (options.delayMs > 0 && index > 0) await sleep(options.delayMs);
      const hostname = new URL(entry.url).hostname.toLowerCase();
      try {
        const snapshot = await getHostPool(hostname).run(() =>
          fetchAvailability(cache, entry.url, circuitBreaker, options)
        );
        consecutiveFailures = 0;
        return { entry, snapshot, error: null };
      } catch (err) {
        consecutiveFailures += 1;
        return { entry, snapshot: null, error: err };
      }
    }
  );

  const archiveEntries = {};
  for (const [id, timestamp] of Object.entries(previousDocument?.captured ?? {})) {
    archiveEntries[id] = { status: 'captured', timestamp };
  }
  for (const [id, reason] of Object.entries(previousDocument?.exempt ?? {})) {
    archiveEntries[id] = { status: 'exempt', reason };
  }
  // Migrate version-1 files, which stored full snapshot URLs per entry.
  for (const [id, entry] of Object.entries(previousDocument?.entries ?? {})) {
    if (entry?.status === 'captured' && entry.archivedUrl) {
      const timestamp = String(entry.archivedUrl).match(/\/web\/(\d{14})\//)?.[1];
      if (timestamp) archiveEntries[id] = { status: 'captured', timestamp };
    } else if (entry?.status === 'exempt' && entry.reason) {
      archiveEntries[id] = { status: 'exempt', reason: entry.reason };
    }
  }
  for (const { id, reason } of exemptEntries) {
    archiveEntries[id] = { status: 'exempt', reason };
  }

  const pending = [];
  let captured = 0;
  let failed = 0;
  for (const { entry, snapshot, error } of results) {
    if (error) {
      failed += 1;
      if (!archiveEntries[entry.id]) pending.push(entry);
      continue;
    }
    if (snapshot) {
      captured += 1;
      archiveEntries[entry.id] = { status: 'captured', timestamp: snapshot.timestamp };
    } else {
      pending.push(entry);
    }
  }

  let savesAttempted = 0;
  let rateLimited = false;
  if (options.save && pending.length > 0) {
    const savePool = getHostPool('web.archive.org');
    for (const entry of pending) {
      if (savesAttempted >= options.maxSaves) break;
      savesAttempted += 1;
      if (savesAttempted > 1) await sleep(ANONYMOUS_SAVE_DELAY_MS);
      try {
        const { status } = await savePool.run(() => requestSave(entry.url, circuitBreaker));
        if (status === 429) {
          rateLimited = true;
          break;
        }
        const snapshot = await fetchAvailability(cache, entry.url, circuitBreaker, options, {
          bypassCache: true,
        });
        if (snapshot) {
          captured += 1;
          archiveEntries[entry.id] = { status: 'captured', timestamp: snapshot.timestamp };
        }
      } catch {
        // Save failures stay pending; the next run retries them.
      }
    }
  }

  // Sources with no captured timestamp and no exemption are pending, so the
  // next run picks them up. A verified snapshot is never demoted.
  const remainingPending = toQuery.filter(
    (entry) => archiveEntries[entry.id]?.status !== 'captured'
  );

  const statusCounts = countStatuses(archiveEntries, withUrl);
  const previousBudget = Number(previousDocument?.pendingBudget ?? 0);
  const pendingBudget = options.raiseBudget
    ? statusCounts.pending
    : Math.min(Math.max(previousBudget, 0), statusCounts.pending);
  fs.writeFileSync(ARCHIVES_PATH, serializeArchives(archiveEntries, pendingBudget), 'utf8');
  if (statusCounts.pending > pendingBudget) {
    console.warn(
      `Warning: ${statusCounts.pending} source(s) remain unverified, above pendingBudget ${pendingBudget}. ` +
        'Re-run later to continue the backfill, or pass --raise-budget to record the larger backlog deliberately.'
    );
  }

  console.log(
    `archive:citations — ${entries.length} sources, ${withUrl.length} with URLs: ` +
      `${statusCounts.captured} captured, ${statusCounts.exempt} exempt, ${statusCounts.pending} pending` +
      ` (${captured} verified this run` +
      (failed > 0 ? `, ${failed} request failure(s)` : '') +
      (savesAttempted > 0 ? `, ${savesAttempted} save attempt(s)` : '') +
      (rateLimited ? ', stopped early on HTTP 429' : '') +
      ')'
  );
  if (remainingPending.length > 0 && remainingPending.length <= 10) {
    console.log(
      `Pending sources (first 10): ${remainingPending
        .slice(0, 10)
        .map((e) => e.id)
        .join(', ')}`
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  main().catch((err) => {
    console.error(`archive:citations failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
