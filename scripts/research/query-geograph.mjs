#!/usr/bin/env node
/**
 * On-demand Geograph UK corridor photography discovery script.
 * Queries the free public Geograph UK GeoJSON syndication API for OS grid squares
 * covering 962 Leek Road / Trent Terrace (SJ8947 / SJ9047) and adjacent Bucknall squares.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalizeUrl } from '../lib/canonical-url.mjs';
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

const __filename = fileURLToPath(import.meta.url);
const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; polite-research-script)';
const DEFAULT_SQUARES = ['SJ9047', 'SJ8947', 'SJ9046', 'SJ9048', 'SJ9147'];
const DEFAULT_API_BASE_URL = 'https://api.geograph.org.uk/syndicator.php';
const REQUEST_TIMEOUT_MS = 15_000;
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

function parseArgs(argv) {
  const opts = {
    squares: [...DEFAULT_SQUARES],
    limit: 20,
    noCache: false,
    cacheTtlSeconds: DEFAULT_CACHE_TTL_SECONDS,
    json: false,
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--no-cache') {
      opts.noCache = true;
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--squares' && argv[i + 1]) {
      opts.squares = argv[++i]
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
    } else if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) opts.limit = parsed;
    } else if (arg === '--cache-ttl' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed >= 0) opts.cacheTtlSeconds = parsed;
    }
  }
  return opts;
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
  const activeCache =
    cache ??
    createHttpCache({ cacheDir, defaultTtlSeconds: cacheTtlSeconds, ...(now ? { now } : {}) });
  const url = `${apiBaseUrl}?text=${encodeURIComponent(square)}&format=JSON`;

  const cachedRes = await activeCache.getOrFetch(
    url,
    async (canonicalUrl) => {
      const res = await fetchWithGuard(
        canonicalUrl,
        {
          headers: {
            'user-agent': USER_AGENT,
            accept: 'application/json',
          },
        },
        {
          timeoutMs: REQUEST_TIMEOUT_MS,
          maxRetries: 2,
          circuitBreaker,
          ...(sleep ? { sleep } : {}),
          ...(fetchImpl ? { fetchImpl } : {}),
        }
      );

      if (!res.ok) {
        throw new Error(`Geograph HTTP ${res.status} for ${square}`);
      }

      const data = await res.json();
      return {
        status: res.status,
        headers: { 'content-type': res.headers?.get?.('content-type') ?? 'application/json' },
        body: data,
      };
    },
    { ttlSeconds: cacheTtlSeconds, noCache }
  );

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
  const cache = createHttpCache({
    cacheDir,
    defaultTtlSeconds: cacheTtlSeconds,
    ...(now ? { now } : {}),
  });
  const uniqueSquares = Array.from(
    new Set(squares.map((s) => String(s).trim().toUpperCase()).filter(Boolean))
  );

  const outcomes = await mapWithFirecrawlConcurrency(
    uniqueSquares,
    concurrency,
    async (square) => {
      try {
        return {
          ok: true,
          result: await queryGridSquare(square, limit, apiBaseUrl, {
            cache,
            noCache,
            cacheTtlSeconds,
            sleep,
            circuitBreaker,
            fetchImpl,
          }),
        };
      } catch (err) {
        return { ok: false, square, error: err instanceof Error ? err.message : String(err) };
      }
    },
    { pool }
  );

  const results = [];
  const errors = [];
  for (const outcome of outcomes) {
    if (outcome.ok) {
      results.push(outcome.result);
    } else {
      errors.push({ square: outcome.square, error: outcome.error });
    }
  }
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

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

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
  if (opts.out) {
    console.log(`\nSaved JSON report to ${path.resolve(opts.out)}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`Geograph query failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
