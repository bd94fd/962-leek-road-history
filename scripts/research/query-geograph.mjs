#!/usr/bin/env node
/**
 * On-demand Geograph UK corridor photography discovery script.
 * Queries the free public Geograph UK GeoJSON syndication API for OS grid squares
 * covering 962 Leek Road / Trent Terrace (SJ8947 / SJ9047) and adjacent Bucknall squares.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import { canonicalizeUrl } from '../lib/canonical-url.mjs';
import { FIRECRAWL_MAX_CONCURRENCY } from '../lib/firecrawl-guard.mjs';
import {
  COMMON_RESEARCH_HELP_OPTIONS,
  emitJsonOrSummary,
  fetchCachedJson,
  parseCommonResearchArgs,
  parsePositiveIntFlag,
  runCachedBatchQueries,
  runIfDirectExecution,
} from './lib.mjs';

const DEFAULT_SQUARES = ['SJ9047', 'SJ8947', 'SJ9046', 'SJ9048', 'SJ9147'];
const DEFAULT_API_BASE_URL = 'https://api.geograph.org.uk/syndicator.php';
export const GEOGRAPH_CONCURRENCY = FIRECRAWL_MAX_CONCURRENCY;
export const GEOGRAPH_MAX_PAGES = 10;
export const GEOGRAPH_MAX_RECORDS = 150;

function printHelp() {
  console.log(`Usage: node scripts/research/query-geograph.mjs [options]

Queries the free Geograph UK public GeoJSON API for CC-licensed photographs
across the Trent Terrace / Bucknall OS grid squares, following nextURL pagination
up to ${GEOGRAPH_MAX_PAGES} pages / ${GEOGRAPH_MAX_RECORDS} unique records per square.

Options:
  --squares <list>     Comma-separated OS 1km grid squares (default: ${DEFAULT_SQUARES.join(',')})
  --limit <n>          Max items per grid square (default: ${GEOGRAPH_MAX_RECORDS}, max: ${GEOGRAPH_MAX_RECORDS})
${COMMON_RESEARCH_HELP_OPTIONS}

Examples:
  npm run research:geograph
  node scripts/research/query-geograph.mjs --squares SJ9047,SJ8947 --out /tmp/geograph.json
`);
}

export function parseArgs(argv) {
  const { noCache, cacheTtlSeconds, json, out, help, values } = parseCommonResearchArgs(argv, {
    squares: { type: 'string' },
    limit: { type: 'string' },
  });

  let squares = [...DEFAULT_SQUARES];
  if (typeof values.squares === 'string' && values.squares) {
    squares = values.squares
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
  }

  const limit = Math.min(
    parsePositiveIntFlag(values.limit, GEOGRAPH_MAX_RECORDS),
    GEOGRAPH_MAX_RECORDS
  );

  return {
    squares,
    limit,
    noCache,
    cacheTtlSeconds,
    json,
    out,
    help,
  };
}

function normalizeGeographItem(square, item) {
  const id = item.guid ?? null;
  const lat = item.lat !== undefined ? Number(item.lat) : null;
  const lon = item.long !== undefined ? Number(item.long) : null;
  const pageUrl =
    item.link ??
    (id ? `https://www.geograph.org.uk/photo/${String(id).replace(/\D+/g, '')}` : null);
  const licenceUrl =
    typeof item.licence === 'string' && item.licence.startsWith('http')
      ? item.licence.replace(/^http:\/\//, 'https://')
      : 'https://creativecommons.org/licenses/by-sa/2.0/';
  return {
    gridSquare: square,
    gridRef: square,
    id,
    title: item.title ?? '',
    description: item.description ?? '',
    author: item.author ?? '',
    taken: item.imageTaken ?? null,
    license: 'CC BY-SA 2.0',
    licenseUrl: licenceUrl,
    lat: Number.isFinite(lat) ? lat : null,
    lon: Number.isFinite(lon) ? lon : null,
    thumbnailUrl: item.thumb ?? null,
    pageUrl,
    attribution: `${item.title ?? 'Geograph photo'} by ${item.author ?? 'Geograph contributor'} (CC BY-SA 2.0 via Geograph UK)`,
  };
}

function resolveNextPageUrl(rawNextUrl, currentUrl) {
  if (typeof rawNextUrl !== 'string') return null;
  const trimmed = rawNextUrl.trim();
  if (!trimmed) return null;
  try {
    const resolved = new URL(trimmed, currentUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
    if (!resolved.searchParams.has('format')) {
      resolved.searchParams.set('format', 'JSON');
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

export async function queryGridSquare(
  square,
  limit = GEOGRAPH_MAX_RECORDS,
  apiBaseUrl = DEFAULT_API_BASE_URL,
  fetchOptions = {}
) {
  const effectiveLimit = Math.min(
    Math.max(1, Number(limit) || GEOGRAPH_MAX_RECORDS),
    GEOGRAPH_MAX_RECORDS
  );
  const maxPages = Math.min(
    Math.max(1, Number(fetchOptions.maxPages) || GEOGRAPH_MAX_PAGES),
    GEOGRAPH_MAX_PAGES
  );
  const { maxPages: _ignoredMaxPages, ...requestOptions } = fetchOptions;

  let nextUrl = `${apiBaseUrl}?text=${encodeURIComponent(square)}&format=JSON`;
  const visitedUrls = new Set();
  const seenIds = new Set();
  const items = [];
  let pagesFetched = 0;
  let firstCanonicalUrl = nextUrl;
  let allFromCache = true;

  while (nextUrl && pagesFetched < maxPages && items.length < effectiveLimit) {
    if (visitedUrls.has(nextUrl)) break;
    visitedUrls.add(nextUrl);

    const cachedRes = await fetchCachedJson(nextUrl, {
      ...requestOptions,
      errorPrefix: `Geograph HTTP (${square})`,
    });

    if (pagesFetched === 0) {
      firstCanonicalUrl = cachedRes.canonicalUrl;
    }
    if (!cachedRes.fromCache) {
      allFromCache = false;
    }
    pagesFetched += 1;

    const data = cachedRes.body;
    const rawItems = Array.isArray(data?.items) ? data.items : [];
    for (const rawItem of rawItems) {
      if (items.length >= effectiveLimit) break;
      const normalized = normalizeGeographItem(square, rawItem);
      const dedupeKey =
        normalized.id !== null && normalized.id !== undefined && String(normalized.id).trim() !== ''
          ? `id:${String(normalized.id).trim()}`
          : normalized.pageUrl
            ? `url:${normalized.pageUrl}`
            : `fallback:${square}:${normalized.title}`;
      if (seenIds.has(dedupeKey)) continue;
      seenIds.add(dedupeKey);
      items.push(normalized);
    }

    if (rawItems.length === 0 || items.length >= effectiveLimit) break;
    nextUrl = resolveNextPageUrl(data?.nextURL, nextUrl);
  }

  return {
    square,
    count: items.length,
    pagesFetched,
    url: firstCanonicalUrl,
    fromCache: allFromCache,
    items,
  };
}

export async function querySquares(
  squares,
  limit,
  { apiBaseUrl = DEFAULT_API_BASE_URL, concurrency = GEOGRAPH_CONCURRENCY, ...batchOptions } = {}
) {
  const { successes: results, errors } = await runCachedBatchQueries(
    squares,
    (square, ctx) => queryGridSquare(square, limit, apiBaseUrl, ctx),
    {
      ...batchOptions,
      concurrency,
      normalizeKey: (s) => String(s).trim().toUpperCase(),
      errorKey: 'square',
    }
  );
  return { results, errors };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const { results, errors } = await querySquares(opts.squares, opts.limit, {
    noCache: opts.noCache,
    cacheTtlSeconds: opts.cacheTtlSeconds,
  });

  const deduped = new Map();
  for (const group of results) {
    for (const item of group.items) {
      let key;
      if (item.pageUrl) {
        try {
          key = canonicalizeUrl(item.pageUrl);
        } catch {
          key = item.pageUrl;
        }
      } else {
        key = `${item.gridSquare}:${item.title}`;
      }
      if (!deduped.has(key)) deduped.set(key, item);
    }
  }

  const payload = {
    source: 'Geograph Britain and Ireland (api.geograph.org.uk)',
    queriedAt: new Date().toISOString(),
    squares: opts.squares,
    totalUniquePhotos: deduped.size,
    bySquare: results.map((r) => ({ square: r.square, count: r.count })),
    errors,
    photos: [...deduped.values()],
  };

  emitJsonOrSummary(payload, opts, () => {
    console.log(`Geograph UK Corridor Discovery (${payload.queriedAt})`);
    console.log(`Squares queried: ${opts.squares.join(', ')}`);
    for (const row of payload.bySquare) {
      console.log(`  - ${row.square}: ${row.count} photo(s)`);
    }
    console.log(`Total unique CC-licensed photos: ${payload.totalUniquePhotos}`);
    if (payload.photos.length > 0) {
      console.log('\nSample hits:');
      for (const p of payload.photos.slice(0, 8)) {
        console.log(`  * [${p.gridRef}] ${p.title} — ${p.author} (${p.pageUrl ?? 'no URL'})`);
      }
    }
    if (errors.length > 0) {
      console.error('\nWarnings/errors:');
      for (const e of errors) console.error(`  ! ${e.square}: ${e.error}`);
    }
  });
}

runIfDirectExecution(import.meta.filename, main, 'Geograph query failed');
