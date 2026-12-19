#!/usr/bin/env node
/**
 * On-demand Internet Archive Advanced Search & IIIF metadata research script.
 * Searches for historical mentions of Trent Terrace, Leek Road (Bucknall),
 * and Abbey Road (Hanley) with direct BookReader and IIIF manifest URLs.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import { FIRECRAWL_MAX_CONCURRENCY } from '../lib/firecrawl-guard.mjs';
import { filterResearchRecords } from '../lib/ingestion-gate.mjs';
import {
  COMMON_RESEARCH_HELP_OPTIONS,
  emitJsonOrSummary,
  fetchCachedJson,
  parseCommonResearchArgs,
  parsePositiveIntFlag,
  runCachedBatchQueries,
  runIfDirectExecution,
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
${COMMON_RESEARCH_HELP_OPTIONS}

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

  const rows = parsePositiveIntFlag(values.rows, 15);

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
  fetchOptions = {}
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
    ...fetchOptions,
    errorPrefix: `Internet Archive HTTP (${query})`,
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
    ...batchOptions
  } = {}
) {
  const { successes: groups, errors } = await runCachedBatchQueries(
    queries,
    (query, ctx) => searchInternetArchive(query, rows, apiBaseUrl, ctx),
    {
      ...batchOptions,
      concurrency,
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

  emitJsonOrSummary(payload, opts, () => {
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
  });
}

runIfDirectExecution(import.meta.filename, main, 'Internet Archive query failed');
