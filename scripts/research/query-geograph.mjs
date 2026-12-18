#!/usr/bin/env node
/**
 * On-demand Geograph UK corridor photography discovery script.
 * Queries the free public Geograph UK GeoJSON syndication API for OS grid squares
 * covering 962 Leek Road / Trent Terrace (SJ8947 / SJ9047) and adjacent Bucknall squares.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import path from 'node:path';
import { canonicalizeUrl } from '../lib/canonical-url.mjs';
import { defaultFirecrawlPool, FIRECRAWL_MAX_CONCURRENCY } from '../lib/firecrawl-guard.mjs';
import { DEFAULT_CACHE_TTL_SECONDS, DEFAULT_HTTP_CACHE_DIR } from '../lib/http-cache.mjs';
import {
  fetchCachedJson,
  parseCommonResearchArgs,
  runCachedBatchQueries,
  runMain,
  writeJsonFile,
} from './lib.mjs';

const DEFAULT_SQUARES = ['SJ9047', 'SJ8947', 'SJ9046', 'SJ9048', 'SJ9147'];
const DEFAULT_API_BASE_URL = 'https://api.geograph.org.uk/syndicator.php';
export const GEOGRAPH_CONCURRENCY = FIRECRAWL_MAX_CONCURRENCY;

function printHelp() {
  console.log(`Usage: node scripts/research/query-geograph.mjs [options]

Queries the free Geograph UK public GeoJSON API for CC-licensed photographs
across the Trent Terrace / Bucknall OS grid squares.

Options:
  --squares <list>     Comma-separated OS 1km grid squares (default: ${DEFAULT_SQUARES.join(',')})
  --limit <n>          Max items per grid square (default: 20)
  --no-cache           Bypass local disk cache (.cache/research-http/)
  --cache-ttl <sec>    Disk cache TTL in seconds (default: ${DEFAULT_CACHE_TTL_SECONDS})
  --json               Print full JSON output to stdout
  --out <path>         Write structured JSON results to file
  --help, -h           Show this help message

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

  let limit = 20;
  if (typeof values.limit === 'string') {
    const parsed = Number.parseInt(values.limit, 10);
    if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
  }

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

export async function queryGridSquare(
  square,
  limit,
  apiBaseUrl = DEFAULT_API_BASE_URL,
  {
    cache = null,
    cacheDir = DEFAULT_HTTP_CACHE_DIR,
    noCache = false,
    cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
    now,
    sleep,
    circuitBreaker = null,
    fetchImpl,
  } = {}
) {
  const url = `${apiBaseUrl}?text=${encodeURIComponent(square)}&format=JSON`;

  const cachedRes = await fetchCachedJson(url, {
    cache,
    cacheDir,
    noCache,
    cacheTtlSeconds,
    now,
    errorPrefix: `Geograph HTTP (${square})`,
    circuitBreaker,
    sleep,
    fetchImpl,
  });

  const data = cachedRes.body;
  const rawItems = Array.isArray(data?.items) ? data.items : [];
  const items = rawItems.slice(0, limit).map((item) => {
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
  });

  return {
    square,
    count: items.length,
    url: cachedRes.canonicalUrl,
    fromCache: cachedRes.fromCache,
    items,
  };
}

export async function querySquares(
  squares,
  limit,
  {
    apiBaseUrl = DEFAULT_API_BASE_URL,
    concurrency = GEOGRAPH_CONCURRENCY,
    cacheDir = DEFAULT_HTTP_CACHE_DIR,
    noCache = false,
    cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
    now,
    sleep,
    pool = defaultFirecrawlPool,
    circuitBreaker = null,
    fetchImpl,
  } = {}
) {
  const { successes: results, errors } = await runCachedBatchQueries(
    squares,
    (square, ctx) => queryGridSquare(square, limit, apiBaseUrl, ctx),
    {
      concurrency,
      cacheDir,
      noCache,
      cacheTtlSeconds,
      now,
      sleep,
      pool,
      circuitBreaker,
      fetchImpl,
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

  const savedPath = opts.out ? writeJsonFile(opts.out, payload) : null;

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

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
  if (savedPath) {
    console.log(`\nSaved JSON report to ${savedPath}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runMain(main, 'Geograph query failed');
}
