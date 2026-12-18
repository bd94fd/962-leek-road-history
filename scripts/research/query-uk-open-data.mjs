#!/usr/bin/env node
/**
 * On-demand UK Gov / Public Open Data research pipeline for ST1 6AT / Bucknall.
 * Queries:
 *  1. The National Archives (TNA) Discovery API (records search)
 *  2. Planning Data (planning.data.gov.uk) near 962 Leek Road (53.02656, -2.15276)
 *  3. The London Gazette public JSON search feed
 *  4. Optional GOV.UK EPC Open Data API (if EPC_API_EMAIL & EPC_API_KEY are set)
 *
 * NOT run during offline CI (`npm run verify`).
 */
import path from 'node:path';
import { canonicalizeUrl } from '../lib/canonical-url.mjs';
import { defaultFirecrawlPool, FIRECRAWL_MAX_CONCURRENCY } from '../lib/firecrawl-guard.mjs';
import { DEFAULT_CACHE_TTL_SECONDS, DEFAULT_HTTP_CACHE_DIR } from '../lib/http-cache.mjs';
import { filterResearchRecords } from '../lib/ingestion-gate.mjs';
import { DEFAULT_TNA_DETAILS_BASE_URL, enrichTnaSearchHits } from '../lib/tna-discovery.mjs';
import {
  fetchCachedJson,
  parseCommonResearchArgs,
  runCachedBatchQueries,
  runMain,
  USER_AGENT,
  writeJsonFile,
} from './lib.mjs';

const CORRIDOR_LAT = 53.02656;
const CORRIDOR_LON = -2.15276;
const POSTCODE = 'ST1 6AT';
export const UK_OPEN_DATA_CONCURRENCY = FIRECRAWL_MAX_CONCURRENCY;

function printHelp() {
  console.log(`Usage: node scripts/research/query-uk-open-data.mjs [options]

Queries free UK Government and public archival APIs for 962 Leek Road / ST1 6AT:
  - The National Archives (TNA) Discovery API
  - Planning Data (planning.data.gov.uk) brownfield, conservation & heritage entities
  - The London Gazette public notice feed
  - Optional GOV.UK EPC Open Data API (when EPC_API_EMAIL & EPC_API_KEY env vars are set)

Options:
  --no-cache           Bypass local disk cache (.cache/research-http/)
  --cache-ttl <sec>    Disk cache TTL in seconds (default: ${DEFAULT_CACHE_TTL_SECONDS})
  --json               Print full JSON output to stdout
  --out <path>         Write structured JSON results to file
  --help, -h           Show this help message

Examples:
  npm run research:uk-gov
  node scripts/research/query-uk-open-data.mjs --out /tmp/uk-open-data.json
`);
}

export function parseArgs(argv) {
  const { json, out, help, noCache, cacheTtlSeconds } = parseCommonResearchArgs(argv);
  return { json, out, help, noCache, cacheTtlSeconds };
}

function dedupeByStableKey(items, getKey) {
  const seen = new Set();
  const unique = [];
  for (const item of items) {
    const key = getKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

function stableRecordKey(rec) {
  if (rec.id != null && String(rec.id).trim()) {
    return `id:${String(rec.id).trim()}`;
  }
  if (rec.url) {
    try {
      return `url:${canonicalizeUrl(rec.url)}`;
    } catch {
      return `url:${rec.url}`;
    }
  }
  return `title:${rec.title ?? ''}`;
}

export async function queryTnaDiscovery({
  apiBaseUrl = 'https://discovery.nationalarchives.gov.uk/API/search/v1/records',
  detailsBaseUrl = DEFAULT_TNA_DETAILS_BASE_URL,
  resolveHierarchy = true,
  queries = ['"Trent Terrace"', '"Hanley and Bucknall Colliery"', '"Bucknall Saw Mills"'],
  concurrency = UK_OPEN_DATA_CONCURRENCY,
  cacheDir = DEFAULT_HTTP_CACHE_DIR,
  noCache = false,
  cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  now,
  sleep,
  pool = defaultFirecrawlPool,
  circuitBreaker = null,
  fetchImpl,
} = {}) {
  const { successes, errors } = await runCachedBatchQueries(
    queries,
    async (q, ctx) => {
      const url = `${apiBaseUrl}?sps.searchQuery=${encodeURIComponent(q)}&sps.resultsPageSize=10`;
      const { body: data } = await fetchCachedJson(url, ctx);
      const hits = Array.isArray(data?.records) ? data.records : [];
      return hits.map((rec) => ({
        query: q,
        id: rec.id ?? null,
        reference: rec.reference ?? null,
        title: rec.title ?? '',
        coveringDates: rec.coveringDates ?? null,
        heldBy: Array.isArray(rec.heldBy) ? rec.heldBy.join('; ') : (rec.heldBy ?? null),
        url: rec.id ? `https://discovery.nationalarchives.gov.uk/details/r/${rec.id}` : null,
      }));
    },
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
      errorKey: 'query',
    }
  );

  const rawRecords = successes.flat();

  const deduped = dedupeByStableKey(rawRecords, stableRecordKey);
  const enriched = resolveHierarchy
    ? await enrichTnaSearchHits(deduped, {
        detailsBaseUrl,
        concurrency,
        cacheDir,
        noCache,
        cacheTtlSeconds,
        now,
        pool,
        circuitBreaker,
        sleep,
        fetchImpl,
        userAgent: USER_AGENT,
      })
    : deduped;
  const { accepted: records, rejected } = filterResearchRecords(enriched);
  return { records, rejected, errors };
}

export async function queryPlanningData({
  apiBaseUrl = 'https://www.planning.data.gov.uk/entity.json',
  datasets = ['brownfield-land', 'conservation-area', 'listed-building'],
  concurrency = UK_OPEN_DATA_CONCURRENCY,
  cacheDir = DEFAULT_HTTP_CACHE_DIR,
  noCache = false,
  cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  now,
  sleep,
  pool = defaultFirecrawlPool,
  circuitBreaker = null,
  fetchImpl,
} = {}) {
  const pointWkt = `POINT(${CORRIDOR_LON} ${CORRIDOR_LAT})`;
  const { successes, errors } = await runCachedBatchQueries(
    datasets,
    async (dataset, ctx) => {
      const url = `${apiBaseUrl}?dataset=${encodeURIComponent(dataset)}&geometry=${encodeURIComponent(pointWkt)}&geometry_relation=intersects&limit=20`;
      const { body: data } = await fetchCachedJson(url, ctx);
      const rows = Array.isArray(data?.entities) ? data.entities : [];
      return rows.map((e) => ({
        dataset,
        entity: e.entity ?? null,
        reference: e.reference ?? null,
        name: e.name ?? e['site-address'] ?? '',
        entryDate: e['entry-date'] ?? null,
        url: e.entity ? `https://www.planning.data.gov.uk/entity/${e.entity}` : null,
      }));
    },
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
      errorKey: 'dataset',
    }
  );

  const rawEntities = successes.flat();

  const entities = dedupeByStableKey(
    rawEntities,
    (e) => `${e.dataset}:${e.entity ?? e.url ?? e.name}`
  );
  return { pointWkt, entities, errors };
}

export async function queryLondonGazette({
  apiBaseUrl = 'https://www.thegazette.co.uk/all-notices/notice/data.json',
  queries = ['"Trent Terrace"', '"Leek Road, Bucknall"'],
  concurrency = UK_OPEN_DATA_CONCURRENCY,
  cacheDir = DEFAULT_HTTP_CACHE_DIR,
  noCache = false,
  cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  now,
  sleep,
  pool = defaultFirecrawlPool,
  circuitBreaker = null,
  fetchImpl,
} = {}) {
  const { successes, errors } = await runCachedBatchQueries(
    queries,
    async (q, ctx) => {
      const url = `${apiBaseUrl}?text=${encodeURIComponent(q)}&results-page-size=10`;
      const { body: data } = await fetchCachedJson(url, ctx);
      const entries = Array.isArray(data?.entry) ? data.entry : data?.entry ? [data.entry] : [];
      return entries.map((entry) => ({
        query: q,
        id: entry.id ?? null,
        title: entry.title ?? '',
        published: entry.published ?? entry.updated ?? null,
        url: Array.isArray(entry.link)
          ? (entry.link.find((l) => l['@rel'] === 'alternate')?.['@href'] ?? entry.id ?? null)
          : (entry.id ?? null),
      }));
    },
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
      errorKey: 'query',
    }
  );

  const rawNotices = successes.flat();

  const deduped = dedupeByStableKey(rawNotices, stableRecordKey);
  const { accepted: notices, rejected } = filterResearchRecords(deduped);
  return { notices, rejected, errors };
}

async function queryOptionalEpc({
  cacheDir = DEFAULT_HTTP_CACHE_DIR,
  noCache = false,
  cacheTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  pool = defaultFirecrawlPool,
} = {}) {
  const email = process.env.EPC_API_EMAIL;
  const apiKey = process.env.EPC_API_KEY;
  if (!email || !apiKey) {
    return {
      status: 'skipped',
      note: 'Optional: set EPC_API_EMAIL and EPC_API_KEY (free registration at epc.opendatacommunities.org) to query live ST1 6AT EPC records. Free HMLR Price Paid bulk data is available at https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads.',
      rows: [],
    };
  }

  const auth = Buffer.from(`${email}:${apiKey}`).toString('base64');
  const url = `https://epc.opendatacommunities.org/api/v1/domestic/search?postcode=${encodeURIComponent(POSTCODE)}`;
  try {
    const { body: data } = await pool.run(() =>
      fetchCachedJson(url, {
        headers: { authorization: `Basic ${auth}` },
        cacheDir,
        noCache,
        cacheTtlSeconds,
      })
    );
    const rows = Array.isArray(data?.rows) ? data.rows : [];
    return { status: 'ok', count: rows.length, rows };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
      rows: [],
    };
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const sharedOpts = {
    noCache: opts.noCache,
    cacheTtlSeconds: opts.cacheTtlSeconds,
  };

  const [tna, planning, gazette, epc] = await Promise.all([
    queryTnaDiscovery(sharedOpts),
    queryPlanningData(sharedOpts),
    queryLondonGazette(sharedOpts),
    queryOptionalEpc(sharedOpts),
  ]);

  const rejected = [...tna.rejected, ...gazette.rejected];

  const payload = {
    corridor: {
      address: '962 Leek Road (Trent Terrace), Stoke-on-Trent',
      postcode: POSTCODE,
      lat: CORRIDOR_LAT,
      lon: CORRIDOR_LON,
    },
    queriedAt: new Date().toISOString(),
    tnaDiscovery: tna,
    planningData: planning,
    londonGazette: gazette,
    epcOpenData: epc,
    rejected,
  };

  const savedPath = opts.out ? writeJsonFile(opts.out, payload) : null;

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`UK Gov & Public Open Data Corridor Report (${payload.queriedAt})`);
  console.log(
    `  - TNA Discovery API: ${tna.records.length} record(s) (${tna.rejected.length} rejected, ${tna.errors.length} error(s))`
  );
  console.log(
    `  - Planning Data API: ${planning.entities.length} entity(ies) (${planning.errors.length} error(s))`
  );
  console.log(
    `  - London Gazette:    ${gazette.notices.length} notice(s) (${gazette.rejected.length} rejected, ${gazette.errors.length} error(s))`
  );
  console.log(`  - GOV.UK EPC API:    ${epc.status}${epc.note ? ` (${epc.note})` : ''}`);

  if (tna.records.length > 0) {
    console.log('\nSample TNA Discovery hits:');
    for (const r of tna.records.slice(0, 5)) {
      console.log(
        `  * [${r.reference ?? r.id}] ${r.title} (${r.coveringDates ?? 'n.d.'}) — ${r.url ?? ''}`
      );
    }
  }
  if (gazette.notices.length > 0) {
    console.log('\nSample London Gazette hits:');
    for (const n of gazette.notices.slice(0, 5)) {
      console.log(`  * [${n.published ?? 'n.d.'}] ${n.title} — ${n.url ?? ''}`);
    }
  }
  if (savedPath) {
    console.log(`\nSaved JSON report to ${savedPath}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runMain(main, 'UK Open Data query failed');
}
