#!/usr/bin/env node
/**
 * On-demand Firecrawl research CLI for scraping and extracting structured
 * archival text from bot-blocked sources (such as domains in scripts/link-allowlist.json).
 *
 * Strictly free-tier safe:
 *  - Concurrency capped at 2
 *  - Persistent disk TTL cache under .cache/firecrawl/ (default 7 days)
 *  - Persistent monthly & per-run credit ledger (.cache/firecrawl/quota-ledger.json)
 *  - Explicit --max-pages <= 5 and --max-depth <= 1 (no uncapped recursive crawls)
 *  - Outputs reviewable archivalRecords.schema.json-compatible drafts; never overwrites
 *    src/data/archivalRecords.json
 *
 * NOT run during offline CI (`npm run verify`).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ALLOWLIST_PATH,
  buildUniqueLinksMap,
  collectRepoExternalLinks,
  findAllowlistMatch,
  loadAllowlistDomains,
} from '../check-links.mjs';
import {
  createFirecrawlClient,
  DEFAULT_FIRECRAWL_CACHE_DIR,
  DEFAULT_FIRECRAWL_MAX_CREDITS,
  DEFAULT_FIRECRAWL_TTL_HOURS,
  MissingApiKeyError,
} from '../lib/firecrawl/index.mjs';
import {
  DEFAULT_SAFETY_RESERVE_CREDITS,
  FIRECRAWL_MAX_CONCURRENCY,
  MAX_CRAWL_DEPTH,
  MAX_CRAWL_PAGES,
  MONTHLY_PLAN_CREDITS,
} from '../lib/firecrawl-guard.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
const CANONICAL_RECORDS_PATH = path.resolve(REPO_ROOT, 'src', 'data', 'archivalRecords.json');

export function printHelp() {
  console.log(`Usage: node scripts/research/crawl-firecrawl.mjs [options]

On-demand Firecrawl archival scraper & structured extractor for bot-blocked sources.
Outputs reviewable JSON drafts compatible with src/data/archivalRecords.schema.json
without auto-overwriting src/data/archivalRecords.json.

Options:
  --url <url>          Target URL to scrape or extract (repeatable)
  --source-id <id>     Valid SourceId from src/data/sources.ts for generated drafts (repeatable)
  --allowlisted        Collect bot-blocked archive URLs from repository sources matching scripts/link-allowlist.json
  --mode <mode>        Extraction mode: scrape | extract (default: scrape)
  --max-credits <n>    Per-run credit cap (default: ${DEFAULT_FIRECRAWL_MAX_CREDITS}; monthly free-tier ceiling: ${MONTHLY_PLAN_CREDITS})
  --max-pages <n>      Maximum pages per batch/crawl (1..${MAX_CRAWL_PAGES}; default: ${MAX_CRAWL_PAGES} for live runs)
  --max-depth <n>      Maximum crawl depth (0..${MAX_CRAWL_DEPTH}; default: 0)
  --ttl-hours <n>      Disk cache TTL in hours (default: ${DEFAULT_FIRECRAWL_TTL_HOURS} = 7 days)
  --concurrency <n>    Max concurrent requests (1..${FIRECRAWL_MAX_CONCURRENCY}; default: ${FIRECRAWL_MAX_CONCURRENCY})
  --safety-reserve <n> Monthly credit safety reserve (default: ${DEFAULT_SAFETY_RESERVE_CREDITS})
  --no-cache           Bypass local disk cache and fetch fresh responses
  --live-quota-check   Query live /v1/team/credit-usage (and token-usage in extract mode) before uncached requests (default: enabled)
  --skip-live-quota-check, --no-live-quota-check
                       Disable automatic live quota reconciliation before uncached requests
  --dry-run            Preview canonical URLs, cache hits, and estimated credits with zero network calls
  --json               Print full JSON report to stdout
  --out <path>         Write reviewable JSON draft report to file (refuses src/data/archivalRecords.json)
  --help, -h           Show this help message

Environment variables:
  FIRECRAWL_API_KEY    Free-tier Firecrawl API key (required only for uncached live requests)

Free-tier defaults:
  Monthly ceiling: ${MONTHLY_PLAN_CREDITS} credits | Max concurrency: ${FIRECRAWL_MAX_CONCURRENCY} | Cache dir: .cache/firecrawl/

Examples:
  npm run research:firecrawl -- --allowlisted --dry-run
  FIRECRAWL_API_KEY=fc-xxx npm run research:firecrawl -- --allowlisted --max-credits 10 --out /tmp/firecrawl-draft.json
  FIRECRAWL_API_KEY=fc-xxx npm run research:firecrawl -- --url https://www.thegazette.co.uk/London/issue/29000 --mode scrape
`);
}

export function parseArgs(argv) {
  const opts = {
    urls: [],
    sourceIds: [],
    allowlisted: false,
    mode: 'scrape',
    maxCredits: DEFAULT_FIRECRAWL_MAX_CREDITS,
    maxPages: null,
    maxDepth: 0,
    ttlHours: DEFAULT_FIRECRAWL_TTL_HOURS,
    concurrency: FIRECRAWL_MAX_CONCURRENCY,
    safetyReserveCredits: DEFAULT_SAFETY_RESERVE_CREDITS,
    noCache: false,
    liveQuotaCheck: true,
    dryRun: false,
    json: false,
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--allowlisted') {
      opts.allowlisted = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--no-cache') {
      opts.noCache = true;
    } else if (arg === '--live-quota-check') {
      opts.liveQuotaCheck = true;
    } else if (arg === '--skip-live-quota-check' || arg === '--no-live-quota-check') {
      opts.liveQuotaCheck = false;
    } else if (arg === '--safety-reserve' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new RangeError(`Invalid --safety-reserve value: expected integer >= 0`);
      }
      opts.safetyReserveCredits = parsed;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--url' && argv[i + 1]) {
      opts.urls.push(argv[++i]);
    } else if (arg === '--source-id' && argv[i + 1]) {
      opts.sourceIds.push(argv[++i]);
    } else if (arg === '--mode' && argv[i + 1]) {
      opts.mode = argv[++i];
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--max-credits' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(parsed) || parsed < 1) {
        throw new RangeError(`Invalid --max-credits value: expected integer >= 1`);
      }
      opts.maxCredits = parsed;
    } else if (arg === '--max-pages' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > MAX_CRAWL_PAGES) {
        throw new RangeError(
          `Invalid --max-pages value "${parsed}": must be an integer between 1 and ${MAX_CRAWL_PAGES}`
        );
      }
      opts.maxPages = parsed;
    } else if (arg === '--max-depth' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > MAX_CRAWL_DEPTH) {
        throw new RangeError(
          `Invalid --max-depth value "${parsed}": must be an integer between 0 and ${MAX_CRAWL_DEPTH}`
        );
      }
      opts.maxDepth = parsed;
    } else if (arg === '--ttl-hours' && argv[i + 1]) {
      const parsed = Number(argv[++i]);
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new RangeError(`Invalid --ttl-hours value: expected number >= 0`);
      }
      opts.ttlHours = parsed;
    } else if (arg === '--concurrency' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > FIRECRAWL_MAX_CONCURRENCY) {
        throw new RangeError(
          `Invalid --concurrency value "${parsed}": must be an integer between 1 and ${FIRECRAWL_MAX_CONCURRENCY}`
        );
      }
      opts.concurrency = parsed;
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  if (!['scrape', 'extract'].includes(opts.mode)) {
    throw new RangeError(`Invalid --mode "${opts.mode}": expected "scrape" or "extract"`);
  }

  return opts;
}

const TEMPLATE_URL_FILTER_RE = /\$\{|\{[zxy]\}/i;

/**
 * Collects all external URLs across repository sources that match bot-blocked
 * domains in scripts/link-allowlist.json, excluding tile/template URLs and
 * entries marked `skipLive`.
 */
export function collectAllowlistedRepoUrls(rootDir = REPO_ROOT, allowlistPath = ALLOWLIST_PATH) {
  const allowlistDomains = loadAllowlistDomains(allowlistPath);
  const { externalLinks } = collectRepoExternalLinks(rootDir);
  const liveScrapeableLinks = externalLinks.filter(
    (item) => !item.skipLive && !TEMPLATE_URL_FILTER_RE.test(String(item.url ?? ''))
  );
  const uniqueByUrl = buildUniqueLinksMap(liveScrapeableLinks);

  const matched = [];
  for (const item of uniqueByUrl.values()) {
    const match = findAllowlistMatch(item.hostname, allowlistDomains);
    if (match) {
      matched.push({
        url: item.canonicalUrl,
        domain: match.domain,
        reason: match.reason,
        location: item.location,
      });
    }
  }
  return matched;
}

export async function runFirecrawlCli(
  argv,
  {
    rootDir = REPO_ROOT,
    cacheDir = DEFAULT_FIRECRAWL_CACHE_DIR,
    apiKey = process.env.FIRECRAWL_API_KEY?.trim() || '',
    apiBaseUrl,
    fetchImpl,
    sleep,
    now,
    silent = false,
  } = {}
) {
  const opts = parseArgs(argv);
  if (opts.help) {
    if (!silent) printHelp();
    return { help: true };
  }

  if (opts.out) {
    const resolvedOut = path.resolve(opts.out);
    if (resolvedOut === CANONICAL_RECORDS_PATH) {
      throw new Error(
        'Refusing to overwrite src/data/archivalRecords.json directly. Write Firecrawl drafts to a separate review file.'
      );
    }
  }

  const inputUrls = [...opts.urls];
  let allowlistedMeta = [];
  if (opts.allowlisted) {
    allowlistedMeta = collectAllowlistedRepoUrls(rootDir);
    inputUrls.push(...allowlistedMeta.map((m) => m.url));
  }

  if (inputUrls.length === 0) {
    throw new Error('No target URLs provided. Pass --url <url> or --allowlisted (or --help).');
  }

  const client = createFirecrawlClient({
    apiKey,
    ...(apiBaseUrl ? { apiBaseUrl } : {}),
    cacheDir,
    ttlHours: opts.ttlHours,
    maxCredits: opts.maxCredits,
    safetyReserveCredits: opts.safetyReserveCredits,
    autoReconcileLiveQuota: opts.liveQuotaCheck,
    concurrency: opts.concurrency,
    ...(fetchImpl ? { fetchImpl } : {}),
    ...(sleep ? { sleep } : {}),
    ...(now ? { now } : {}),
  });

  let report;
  try {
    const effectiveMaxPages = opts.dryRun ? null : (opts.maxPages ?? MAX_CRAWL_PAGES);
    report = await client.processBatch(inputUrls, {
      mode: opts.mode,
      maxPages: effectiveMaxPages,
      maxDepth: opts.maxDepth,
      dryRun: opts.dryRun,
      noCache: opts.noCache,
      ...(opts.sourceIds.length > 0 ? { sourceIds: opts.sourceIds } : {}),
    });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      const skippedReport = {
        skipped: true,
        reason: err.message,
        mode: opts.mode,
        budget: client.ledger.getSummary(),
      };
      if (!silent) {
        if (opts.json) {
          console.log(JSON.stringify(skippedReport, null, 2));
        } else {
          console.log(`Skipped live Firecrawl run: ${err.message}`);
        }
      }
      return skippedReport;
    }
    throw err;
  }

  const payload = {
    source: 'Firecrawl Research CLI (962 Leek Road / ST1 6AT)',
    generatedAt: new Date(now ? now() : Date.now()).toISOString(),
    allowlistedCount: allowlistedMeta.length,
    ...report,
  };

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

  if (!silent) {
    if (opts.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else if (payload.dryRun) {
      console.log(`Firecrawl Dry-Run Preview (${payload.generatedAt})`);
      console.log(`  Mode:                    ${payload.mode}`);
      console.log(
        `  Canonical URLs:          ${payload.canonicalUrls.length} (${payload.duplicatesRemoved} duplicate(s) removed)`
      );
      console.log(`  Cache hits:              ${payload.cacheHits}`);
      console.log(`  Uncached URLs:           ${payload.uncachedCount}`);
      console.log(`  Estimated credits:       ${payload.estimatedCredits}`);
      console.log(
        `  Monthly budget:          ${payload.budget.creditsRemaining} / ${payload.budget.monthlyPlanCredits} remaining (safety reserve: ${payload.budget.safetyReserveCredits}, per-run cap: ${opts.maxCredits})`
      );
      if (payload.budget.lastReconciledAt) {
        console.log(`  Last live reconcile:     ${payload.budget.lastReconciledAt}`);
      }
      if (payload.rejected.length > 0) {
        console.log(`  Rejected by gate:        ${payload.rejected.length}`);
      }
      console.log('\nCanonical target URLs:');
      for (const u of payload.canonicalUrls) {
        console.log(`  - ${u}`);
      }
    } else {
      console.log(`Firecrawl Research Run (${payload.generatedAt})`);
      console.log(`  Mode:                    ${payload.mode}`);
      console.log(`  Processed URLs:          ${payload.canonicalUrls.length}`);
      console.log(`  Cache hits:              ${payload.cacheHits}`);
      console.log(`  Live requests:           ${payload.liveRequests}`);
      console.log(`  Credits spent:           ${payload.creditsSpent}`);
      console.log(`  Accepted draft records:  ${payload.drafts.length}`);
      console.log(`  Rejected by gate:        ${payload.rejected.length}`);
      console.log(`  Failed requests:         ${payload.failed?.length ?? 0}`);
      if (payload.halted) {
        console.log(`  Halted early:            ${payload.haltReason ?? 'fatal error'}`);
      }
      console.log(
        `  Monthly budget:          ${payload.budget.creditsRemaining} / ${payload.budget.monthlyPlanCredits} remaining (safety reserve: ${payload.budget.safetyReserveCredits})`
      );
      if (payload.budget.lastReconciledAt) {
        console.log(`  Last live reconcile:     ${payload.budget.lastReconciledAt}`);
      }
      if (opts.out) {
        console.log(`\nSaved reviewable JSON drafts to ${path.resolve(opts.out)}`);
      }
    }
  }

  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runFirecrawlCli(process.argv.slice(2))
    .then((payload) => {
      if (payload?.halted || (Array.isArray(payload?.failed) && payload.failed.length > 0)) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error(
        `Firecrawl research CLI failed: ${err instanceof Error ? err.message : String(err)}`
      );
      process.exit(1);
    });
}
