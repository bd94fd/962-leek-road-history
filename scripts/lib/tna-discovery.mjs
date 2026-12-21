/**
 * Shared The National Archives (TNA) Discovery API hierarchy resolver.
 *
 * Fetches `/API/records/v1/details/<id>`, caches responses by record ID, and
 * walks up to `maxDepth` (default 6) `parentId` levels so callers can verify
 * county/series provenance (e.g. rejecting Lincolnshire/Lindsey/Horncastle
 * Bucknall homonyms) and flag secondary historical papers before ingestion.
 */
import { fetchWithGuard, mapWithFirecrawlConcurrency } from './firecrawl-guard.mjs';
import { DEFAULT_MAX_JSON_BYTES, readBoundedResponseJson } from './http-body.mjs';
import {
  createHttpCache,
  DEFAULT_CACHE_TTL_SECONDS,
  DEFAULT_HTTP_CACHE_DIR,
} from './http-cache.mjs';
import { isExcludedHomonym, isExcludedTnaId } from './ingestion-gate.mjs';

export const DEFAULT_TNA_DETAILS_BASE_URL =
  'https://discovery.nationalarchives.gov.uk/API/records/v1/details';
const DEFAULT_TNA_MAX_DEPTH = 6;
const DEFAULT_TNA_USER_AGENT =
  '962-leek-road-history/1.0 (https://github.com/bd94fd/962-leek-road-history; polite-research-script)';

const SECONDARY_PAPER_REGEX = /\bhistorical\s+paper\b/i;

/**
 * Extracts a TNA Discovery record ID from a details URL or raw ID string.
 *
 * @param {string} urlOrId
 * @returns {string | null}
 */
function extractTnaRecordId(urlOrId) {
  if (typeof urlOrId !== 'string' || !urlOrId.trim()) return null;
  const trimmed = urlOrId.trim();
  const match = trimmed.match(/discovery\.nationalarchives\.gov\.uk\/details\/r\/([^/?#]+)/i);
  if (match) return match[1];
  if (/^[A-Za-z0-9-]+$/.test(trimmed)) return trimmed;
  return null;
}

function extractScopeDescription(details) {
  const scope = details?.scopeContent;
  if (!scope) return '';
  if (typeof scope === 'string') return scope;
  if (typeof scope.description === 'string') return scope.description;
  return '';
}

function summarizeNode(details, fallbackId) {
  const id = String(details?.id ?? fallbackId ?? '').trim();
  const reference = String(details?.citableReference ?? details?.reference ?? '').trim();
  const title = String(details?.title ?? '').trim();
  const coveringDates = String(details?.coveringDates ?? '').trim();
  const scopeContent = extractScopeDescription(details).trim();
  const parentId = details?.parentId ? String(details.parentId).trim() : null;
  const heldBy = Array.isArray(details?.heldBy)
    ? details.heldBy
        .map((h) => (typeof h === 'string' ? h : (h?.xReferenceName ?? h?.name ?? '')))
        .filter(Boolean)
        .join('; ')
    : typeof details?.heldBy === 'string'
      ? details.heldBy
      : '';
  return { id, reference, title, coveringDates, scopeContent, heldBy, parentId };
}

/**
 * Resolves a TNA Discovery record and walks up to `maxDepth` parent levels.
 *
 * @param {string} recordId
 * @param {{
 *   detailsBaseUrl?: string,
 *   maxDepth?: number,
 *   cache?: Map<string, Record<string, unknown>>,
 *   fetchImpl?: typeof fetch,
 *   timeoutMs?: number,
 *   circuitBreaker?: unknown,
 *   sleep?: (ms: number) => Promise<void>,
 *   userAgent?: string,
 * }} [options]
 */
export async function resolveTnaRecordHierarchy(
  recordId,
  {
    detailsBaseUrl = DEFAULT_TNA_DETAILS_BASE_URL,
    maxDepth = DEFAULT_TNA_MAX_DEPTH,
    cache = new Map(),
    httpCache = null,
    cacheDir = DEFAULT_HTTP_CACHE_DIR,
    noCache = false,
    cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
    now,
    fetchImpl,
    lookup,
    timeoutMs = 15_000,
    maxRetries = 2,
    circuitBreaker = null,
    sleep,
    userAgent = DEFAULT_TNA_USER_AGENT,
    maxResponseBytes = DEFAULT_MAX_JSON_BYTES,
  } = {}
) {
  const normalizedId = extractTnaRecordId(recordId);
  if (!normalizedId) {
    throw new Error(`Invalid TNA Discovery record ID: "${recordId}"`);
  }

  const effectiveHttpCache =
    httpCache ??
    (cacheDir
      ? createHttpCache({
          cacheDir,
          defaultTtlSeconds: cacheTtlSeconds,
          ...(now ? { now } : {}),
        })
      : null);

  async function fetchDetailsLive(url, id) {
    const response = await fetchWithGuard(
      url,
      { headers: { 'user-agent': userAgent, accept: 'application/json' } },
      {
        timeoutMs,
        maxRetries,
        circuitBreaker,
        throwOnRateLimit: true,
        ...(sleep ? { sleep } : {}),
        ...(fetchImpl ? { fetchImpl } : {}),
        ...(lookup ? { lookup } : {}),
      }
    );
    if (!response.ok) {
      await response.body?.cancel?.().catch(() => {});
      const err = new Error(`TNA Discovery details HTTP ${response.status} for ${id}`);
      err.status = response.status;
      throw err;
    }
    const body = await readBoundedResponseJson(response, maxResponseBytes);
    return {
      status: response.status,
      headers: response.headers ? Object.fromEntries(response.headers.entries()) : {},
      body,
    };
  }

  async function fetchDetails(id) {
    if (cache.has(id)) {
      return cache.get(id);
    }
    const url = `${detailsBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(id)}`;
    let json;
    if (effectiveHttpCache) {
      const entry = await effectiveHttpCache.getOrFetch(
        url,
        (targetUrl) => fetchDetailsLive(targetUrl, id),
        {
          ttlSeconds: cacheTtlSeconds,
          noCache,
        }
      );
      json = entry.body;
    } else {
      const res = await fetchDetailsLive(url, id);
      json = res.body;
    }
    cache.set(id, json);
    return json;
  }

  const rootDetails = await fetchDetails(normalizedId);
  const root = summarizeNode(rootDetails, normalizedId);

  const parentChain = [];
  const visited = new Set([normalizedId]);
  let currentParentId = root.parentId;
  let depth = 0;

  while (currentParentId && depth < maxDepth && !visited.has(currentParentId)) {
    visited.add(currentParentId);
    try {
      const parentDetails = await fetchDetails(currentParentId);
      const summary = summarizeNode(parentDetails, currentParentId);
      parentChain.push(summary);
      currentParentId = summary.parentId;
      depth += 1;
    } catch (err) {
      if (err?.status === 404) {
        break;
      }
      throw err;
    }
  }

  const parentChainText = parentChain
    .map((p) => [p.reference, p.title, p.scopeContent, p.heldBy].filter(Boolean).join(' — '))
    .filter(Boolean)
    .join(' << ');

  const combinedText = [
    root.id,
    root.reference,
    root.title,
    root.scopeContent,
    root.heldBy,
    parentChainText,
  ]
    .filter(Boolean)
    .join(' | ');

  const excludedHomonym = isExcludedHomonym(combinedText) || isExcludedTnaId(root.id);
  const isSecondaryPaper = SECONDARY_PAPER_REGEX.test(
    `${root.title} ${root.scopeContent} ${parentChainText}`
  );

  return {
    id: root.id,
    reference: root.reference,
    title: root.title,
    coveringDates: root.coveringDates,
    scopeContent: root.scopeContent,
    heldBy: root.heldBy,
    parentChain,
    parentChainText,
    excludedHomonym,
    isSecondaryPaper,
  };
}

/**
 * Enriches an array of TNA search hit objects with resolved parent chains and
 * secondary-paper flags using bounded concurrency and shared per-ID caching.
 *
 * @template {{ id?: string | null, url?: string | null }} T
 * @param {T[]} hits
 * @param {Parameters<typeof resolveTnaRecordHierarchy>[1] & { concurrency?: number, pool?: unknown }} [options]
 */
export async function enrichTnaSearchHits(hits, options = {}) {
  const sharedCache = options.cache ?? new Map();
  const concurrency = options.concurrency ?? 2;
  const resolvedCacheDir =
    options.cacheDir === undefined ? DEFAULT_HTTP_CACHE_DIR : options.cacheDir;
  const sharedHttpCache =
    options.httpCache ??
    (resolvedCacheDir
      ? createHttpCache({
          cacheDir: resolvedCacheDir,
          defaultTtlSeconds: options.cacheTtlSeconds ?? DEFAULT_CACHE_TTL_SECONDS,
          ...(options.now ? { now: options.now } : {}),
        })
      : null);

  return mapWithFirecrawlConcurrency(
    hits,
    concurrency,
    async (hit) => {
      const recordId = extractTnaRecordId(hit?.id ?? hit?.url ?? '');
      if (!recordId) return hit;
      try {
        const resolved = await resolveTnaRecordHierarchy(recordId, {
          ...options,
          cache: sharedCache,
          ...(sharedHttpCache ? { httpCache: sharedHttpCache } : {}),
        });
        return {
          ...hit,
          coveringDates: hit.coveringDates || resolved.coveringDates || null,
          scopeContent: resolved.scopeContent || undefined,
          heldBy: hit.heldBy || resolved.heldBy || null,
          parentChain: resolved.parentChain.map((p) => p.title || p.reference).filter(Boolean),
          parentChainText: resolved.parentChainText,
          excludedHomonym: resolved.excludedHomonym,
          isSecondaryCandidate: resolved.isSecondaryPaper,
        };
      } catch (err) {
        return {
          ...hit,
          hierarchyError: err instanceof Error ? err.message : String(err),
        };
      }
    },
    ...(options.pool ? [{ pool: options.pool }] : [])
  );
}
