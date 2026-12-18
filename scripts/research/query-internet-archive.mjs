#!/usr/bin/env node
/**
 * On-demand Internet Archive Advanced Search & IIIF metadata research script.
 * Searches for historical mentions of Trent Terrace, Leek Road (Bucknall),
 * and Abbey Road (Hanley) with direct BookReader and IIIF manifest URLs.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import path from 'node:path';
import { defaultFirecrawlPool, FIRECRAWL_MAX_CONCURRENCY } from '../lib/firecrawl-guard.mjs';
import { DEFAULT_CACHE_TTL_SECONDS, DEFAULT_HTTP_CACHE_DIR } from '../lib/http-cache.mjs';
import { filterResearchRecords } from '../lib/ingestion-gate.mjs';
import {
  fetchCachedJson,
  parseCommonResearchArgs,
  runCachedBatchQueries,
  runMain,
  writeJsonFile,
} from './lib.mjs';

const DEFAULT_QUERIES = [
  '"Trent Terrace"',
  '"Trent-terr"',
  '"Leek Road, Bucknall"',
  '"Abbey Road, Hanley"',
];
const DEFAULT_API_BASE_URL = 'https://archive.org/advancedsearch.php';
export const INTERNET_ARCHIVE_CONCURRENCY = FIRECRAWL_MAX_CONCURRENCY;

function printHelp() {
  console.log(`Usage: node scripts/research/query-internet-archive.mjs [options]

Queries the free Internet Archive Advanced Search API for historic directories,
trade journals, and newspapers mentioning Trent Terrace or the Bucknall/Hanley corridor,
returning direct BookReader and IIIF manifest URLs.

Options:
  --query <phrase>     Add/override search query (repeatable; defaults to 4 corridor phrases)
  --rows <n>           Max hits per query (default: 15)
  --no-cache           Bypass local disk cache (.cache/research-http/)
  --cache-ttl <sec>    Disk cache TTL in seconds (default: ${DEFAULT_CACHE_TTL_SECONDS})
  --json               Print full JSON output to stdout
  --out <path>         Write structured JSON results to file
  --help, -h           Show this help message

Examples:
  npm run research:ia
  node scripts/research/query-internet-archive.mjs --rows 25 --out /tmp/ia-hits.json
`);
}

export function parseArgs(argv) {
  const { noCache, cacheTtlSeconds, json, out, help, values } = parseCommonResearchArgs(argv, {
    query: { type: 'string', multiple: true },
    rows: { type: 'string' },
  });

  const customQueries = Array.isArray(values.query)
    ? values.query.filter((q) => typeof q === 'string' && q.length > 0)
    : [];

  let rows = 15;
  if (typeof values.rows === 'string') {
    const parsed = Number.parseInt(values.rows, 10);
    if (Number.isFinite(parsed) && parsed > 0) rows = parsed;
  }

  return {
    queries: customQueries.length > 0 ? customQueries : [...DEFAULT_QUERIES],
    rows,
    noCache,
    cacheTtlSeconds,
    json,
    out,
    help,
  };
}

export async function searchInternetArchive(
  query,
  rows,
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
  const params = new URLSearchParams();
  params.set('q', `${query} AND mediatype:(texts)`);
  for (const field of [
    'identifier',
    'title',
    'date',
    'year',
    'creator',
    'publisher',
    'collection',
  ]) {
    params.append('fl[]', field);
  }
  params.set('rows', String(rows));
  params.set('page', '1');
  params.set('output', 'json');

  const url = `${apiBaseUrl}?${params.toString()}`;
  const cachedRes = await fetchCachedJson(url, {
    cache,
    cacheDir,
    noCache,
    cacheTtlSeconds,
    now,
    errorPrefix: `Internet Archive HTTP (${query})`,
    circuitBreaker,
    sleep,
    fetchImpl,
  });

  const data = cachedRes.body;
  const docs = Array.isArray(data?.response?.docs) ? data.response.docs : [];
  const numFound = Number(data?.response?.numFound ?? docs.length);
  const cleanSearchParam = query.replace(/^"|"$/g, '');

  const rawHits = docs.map((doc) => {
    const id = String(doc.identifier ?? '');
    return {
      query,
      identifier: id,
      title: Array.isArray(doc.title) ? doc.title[0] : (doc.title ?? ''),
      year: doc.year ?? doc.date ?? null,
      creator: Array.isArray(doc.creator) ? doc.creator.join('; ') : (doc.creator ?? null),
      publisher: Array.isArray(doc.publisher) ? doc.publisher.join('; ') : (doc.publisher ?? null),
      detailsUrl: `https://archive.org/details/${encodeURIComponent(id)}`,
      bookReaderSearchUrl: `https://archive.org/details/${encodeURIComponent(id)}?q=${encodeURIComponent(`"${cleanSearchParam}"`)}`,
      iiifManifestUrl: `https://iiif.archive.org/iiif/${encodeURIComponent(id)}/manifest.json`,
      metadataUrl: `https://archive.org/metadata/${encodeURIComponent(id)}`,
    };
  });

  const { accepted: hits, rejected } = filterResearchRecords(rawHits);

  return { query, numFound, returned: hits.length, fromCache: cachedRes.fromCache, hits, rejected };
}

export async function searchQueries(
  queries,
  rows,
  {
    apiBaseUrl = DEFAULT_API_BASE_URL,
    concurrency = INTERNET_ARCHIVE_CONCURRENCY,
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
  const { successes: groups, errors } = await runCachedBatchQueries(
    queries,
    (query, ctx) => searchInternetArchive(query, rows, apiBaseUrl, ctx),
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

  const rejected = groups.flatMap((group) => (Array.isArray(group.rejected) ? group.rejected : []));
  return { groups, rejected, errors };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const { groups, rejected, errors } = await searchQueries(opts.queries, opts.rows, {
    noCache: opts.noCache,
    cacheTtlSeconds: opts.cacheTtlSeconds,
  });

  const deduped = new Map();
  for (const g of groups) {
    for (const hit of g.hits) {
      if (!deduped.has(hit.identifier)) {
        deduped.set(hit.identifier, { ...hit, matchedQueries: [hit.query] });
      } else {
        deduped.get(hit.identifier).matchedQueries.push(hit.query);
      }
    }
  }

  const payload = {
    source: 'Internet Archive Advanced Search & IIIF (archive.org)',
    queriedAt: new Date().toISOString(),
    queries: groups.map((g) => ({ query: g.query, numFound: g.numFound, returned: g.returned })),
    totalUniqueItems: deduped.size,
    errors,
    rejected,
    items: [...deduped.values()],
  };

  const savedPath = opts.out ? writeJsonFile(opts.out, payload) : null;

  if (opts.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Internet Archive Corridor Search (${payload.queriedAt})`);
  for (const q of payload.queries) {
    console.log(`  - ${q.query}: ${q.numFound} total match(es) (fetched ${q.returned})`);
  }
  console.log(
    `Total unique candidate texts: ${payload.totalUniqueItems} (${rejected.length} rejected by governance gate)`
  );
  if (payload.items.length > 0) {
    console.log('\nTop candidate hits:');
    for (const item of payload.items.slice(0, 10)) {
      console.log(`  * [${item.year ?? 'n.d.'}] ${item.title} (${item.identifier})`);
      console.log(`    BookReader: ${item.bookReaderSearchUrl}`);
      console.log(`    IIIF:       ${item.iiifManifestUrl}`);
    }
  }
  if (errors.length > 0) {
    console.error('\nWarnings/errors:');
    for (const e of errors) console.error(`  ! ${e.query}: ${e.error}`);
  }
  if (savedPath) {
    console.log(`\nSaved JSON report to ${savedPath}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runMain(main, 'Internet Archive query failed');
}
