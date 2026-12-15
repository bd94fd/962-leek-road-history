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
import fs from 'node:fs';
import path from 'node:path';

const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; polite-research-script)';
const CORRIDOR_LAT = 53.02656;
const CORRIDOR_LON = -2.15276;
const POSTCODE = 'ST1 6AT';
const REQUEST_TIMEOUT_MS = 15_000;

function printHelp() {
  console.log(`Usage: node scripts/research/query-uk-open-data.mjs [options]

Queries free UK Government and public archival APIs for 962 Leek Road / ST1 6AT:
  - The National Archives (TNA) Discovery API
  - Planning Data (planning.data.gov.uk) brownfield, conservation & heritage entities
  - The London Gazette public notice feed
  - Optional GOV.UK EPC Open Data API (when EPC_API_EMAIL & EPC_API_KEY env vars are set)

Options:
  --json             Print full JSON output to stdout
  --out <path>       Write structured JSON results to file
  --help, -h         Show this help message

Examples:
  npm run research:uk-gov
  node scripts/research/query-uk-open-data.mjs --out /tmp/uk-open-data.json
`);
}

function parseArgs(argv) {
  const opts = { json: false, out: null, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--out' && argv[i + 1]) opts.out = argv[++i];
  }
  return opts;
}

async function queryTnaDiscovery() {
  const queries = ['"Trent Terrace"', '"Hanley and Bucknall Colliery"', '"Bucknall Saw Mills"'];
  const records = [];
  const errors = [];

  for (const q of queries) {
    const url = `https://discovery.nationalarchives.gov.uk/API/search/v1/records?sps.searchQuery=${encodeURIComponent(q)}&sps.resultsPageSize=10`;
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const hits = Array.isArray(data?.records) ? data.records : [];
      for (const rec of hits) {
        records.push({
          query: q,
          id: rec.id ?? null,
          reference: rec.reference ?? null,
          title: rec.title ?? '',
          coveringDates: rec.coveringDates ?? null,
          heldBy: Array.isArray(rec.heldBy) ? rec.heldBy.join('; ') : (rec.heldBy ?? null),
          url: rec.id ? `https://discovery.nationalarchives.gov.uk/details/r/${rec.id}` : null,
        });
      }
    } catch (err) {
      errors.push({ query: q, error: err instanceof Error ? err.message : String(err) });
    }
  }
  return { records, errors };
}

async function queryPlanningData() {
  const pointWkt = `POINT(${CORRIDOR_LON} ${CORRIDOR_LAT})`;
  const datasets = ['brownfield-land', 'conservation-area', 'listed-building'];
  const entities = [];
  const errors = [];

  for (const dataset of datasets) {
    const url = `https://www.planning.data.gov.uk/entity.json?dataset=${encodeURIComponent(dataset)}&geometry=${encodeURIComponent(pointWkt)}&geometry_relation=intersects&limit=20`;
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rows = Array.isArray(data?.entities) ? data.entities : [];
      for (const e of rows) {
        entities.push({
          dataset,
          entity: e.entity ?? null,
          reference: e.reference ?? null,
          name: e.name ?? e['site-address'] ?? '',
          entryDate: e['entry-date'] ?? null,
          url: e.entity ? `https://www.planning.data.gov.uk/entity/${e.entity}` : null,
        });
      }
    } catch (err) {
      errors.push({ dataset, error: err instanceof Error ? err.message : String(err) });
    }
  }
  return { pointWkt, entities, errors };
}

async function queryLondonGazette() {
  const queries = ['"Trent Terrace"', '"Leek Road, Bucknall"'];
  const notices = [];
  const errors = [];

  for (const q of queries) {
    const url = `https://www.thegazette.co.uk/all-notices/notice/data.json?text=${encodeURIComponent(q)}&results-page-size=10`;
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const entries = Array.isArray(data?.entry)
        ? data.entry
        : data?.entry
          ? [data.entry]
          : [];
      for (const entry of entries) {
        notices.push({
          query: q,
          id: entry.id ?? null,
          title: entry.title ?? '',
          published: entry.published ?? entry.updated ?? null,
          url:
            Array.isArray(entry.link)
              ? (entry.link.find((l) => l['@rel'] === 'alternate')?.['@href'] ?? entry.id ?? null)
              : (entry.id ?? null),
        });
      }
    } catch (err) {
      errors.push({ query: q, error: err instanceof Error ? err.message : String(err) });
    }
  }
  return { notices, errors };
}

async function queryOptionalEpc() {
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
    const res = await fetch(url, {
      headers: {
        'user-agent': USER_AGENT,
        accept: 'application/json',
        authorization: `Basic ${auth}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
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

  const [tna, planning, gazette, epc] = await Promise.all([
    queryTnaDiscovery(),
    queryPlanningData(),
    queryLondonGazette(),
    queryOptionalEpc(),
  ]);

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

  console.log(`UK Gov & Public Open Data Corridor Report (${payload.queriedAt})`);
  console.log(`  - TNA Discovery API: ${tna.records.length} record(s) (${tna.errors.length} error(s))`);
  console.log(`  - Planning Data API: ${planning.entities.length} entity(ies) (${planning.errors.length} error(s))`);
  console.log(`  - London Gazette:    ${gazette.notices.length} notice(s) (${gazette.errors.length} error(s))`);
  console.log(`  - GOV.UK EPC API:    ${epc.status}${epc.note ? ` (${epc.note})` : ''}`);

  if (tna.records.length > 0) {
    console.log('\nSample TNA Discovery hits:');
    for (const r of tna.records.slice(0, 5)) {
      console.log(`  * [${r.reference ?? r.id}] ${r.title} (${r.coveringDates ?? 'n.d.'}) — ${r.url ?? ''}`);
    }
  }
  if (gazette.notices.length > 0) {
    console.log('\nSample London Gazette hits:');
    for (const n of gazette.notices.slice(0, 5)) {
      console.log(`  * [${n.published ?? 'n.d.'}] ${n.title} — ${n.url ?? ''}`);
    }
  }
  if (opts.out) {
    console.log(`\nSaved JSON report to ${path.resolve(opts.out)}`);
  }
}

main().catch((err) => {
  console.error(`UK Open Data query failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
