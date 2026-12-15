#!/usr/bin/env node
/**
 * On-demand Internet Archive Advanced Search & IIIF metadata research script.
 * Searches for historical mentions of Trent Terrace, Leek Road (Bucknall),
 * and Abbey Road (Hanley) with direct BookReader and IIIF manifest URLs.
 *
 * NOT run during offline CI (`npm run verify`).
 */
import fs from 'node:fs';
import path from 'node:path';

const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; polite-research-script)';
const DEFAULT_QUERIES = [
  '"Trent Terrace"',
  '"Trent-terr"',
  '"Leek Road, Bucknall"',
  '"Abbey Road, Hanley"',
];
const REQUEST_TIMEOUT_MS = 15_000;

function printHelp() {
  console.log(`Usage: node scripts/research/query-internet-archive.mjs [options]

Queries the free Internet Archive Advanced Search API for historic directories,
trade journals, and newspapers mentioning Trent Terrace or the Bucknall/Hanley corridor,
returning direct BookReader and IIIF manifest URLs.

Options:
  --query <phrase>   Add/override search query (repeatable; defaults to 4 corridor phrases)
  --rows <n>         Max hits per query (default: 15)
  --json             Print full JSON output to stdout
  --out <path>       Write structured JSON results to file
  --help, -h         Show this help message

Examples:
  npm run research:ia
  node scripts/research/query-internet-archive.mjs --rows 25 --out /tmp/ia-hits.json
`);
}

function parseArgs(argv) {
  const customQueries = [];
  const opts = {
    queries: [...DEFAULT_QUERIES],
    rows: 15,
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
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--query' && argv[i + 1]) {
      customQueries.push(argv[++i]);
    } else if (arg === '--rows' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) opts.rows = parsed;
    }
  }
  if (customQueries.length > 0) {
    opts.queries = customQueries;
  }
  return opts;
}

async function searchInternetArchive(query, rows) {
  const params = new URLSearchParams();
  params.set('q', `${query} AND mediatype:(texts)`);
  for (const field of ['identifier', 'title', 'date', 'year', 'creator', 'publisher', 'collection']) {
    params.append('fl[]', field);
  }
  params.set('rows', String(rows));
  params.set('page', '1');
  params.set('output', 'json');

  const url = `https://archive.org/advancedsearch.php?${params.toString()}`;
  const res = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Internet Archive HTTP ${res.status} for ${query}`);
  }
  const data = await res.json();
  const docs = Array.isArray(data?.response?.docs) ? data.response.docs : [];
  const numFound = Number(data?.response?.numFound ?? docs.length);
  const cleanSearchParam = query.replace(/^"|"$/g, '');

  const hits = docs.map((doc) => {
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

  return { query, numFound, returned: hits.length, hits };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const groups = [];
  const errors = [];
  for (const query of opts.queries) {
    try {
      groups.push(await searchInternetArchive(query, opts.rows));
    } catch (err) {
      errors.push({ query, error: err instanceof Error ? err.message : String(err) });
    }
  }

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
    items: [...deduped.values()],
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

  console.log(`Internet Archive Corridor Search (${payload.queriedAt})`);
  for (const q of payload.queries) {
    console.log(`  - ${q.query}: ${q.numFound} total match(es) (fetched ${q.returned})`);
  }
  console.log(`Total unique candidate texts: ${payload.totalUniqueItems}`);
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
  if (opts.out) {
    console.log(`\nSaved JSON report to ${path.resolve(opts.out)}`);
  }
}

main().catch((err) => {
  console.error(`Internet Archive query failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
