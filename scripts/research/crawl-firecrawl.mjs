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
import { parseBoundedIntFlag, parseCommonResearchArgs, runIfDirectExecution } from './lib.mjs';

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
  const { help, json, noCache, out, values, tokens } = parseCommonResearchArgs(
    argv,
    {
      allowlisted: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      'live-quota-check': { type: 'boolean', default: false },
      'skip-live-quota-check': { type: 'boolean', default: false },
      'no-live-quota-check': { type: 'boolean', default: false },
      'safety-reserve': { type: 'string' },
      url: { type: 'string', multiple: true },
      'source-id': { type: 'string', multiple: true },
      mode: { type: 'string' },
      'max-credits': { type: 'string' },
      'max-pages': { type: 'string' },
      'max-depth': { type: 'string' },
      'ttl-hours': { type: 'string' },
      concurrency: { type: 'string' },
    },
    { strict: true, tokens: true }
  );

  let liveQuotaCheck = true;
  for (const token of tokens ?? []) {
    if (token.kind !== 'option') continue;
    if (token.name === 'live-quota-check') {
      liveQuotaCheck = true;
    } else if (token.name === 'skip-live-quota-check' || token.name === 'no-live-quota-check') {
      liveQuotaCheck = false;
    }
  }

  const safetyReserveCredits =
    typeof values['safety-reserve'] === 'string'
      ? parseBoundedIntFlag('--safety-reserve', values['safety-reserve'], { min: 0 })
      : DEFAULT_SAFETY_RESERVE_CREDITS;

  const maxCredits =
    typeof values['max-credits'] === 'string'
      ? parseBoundedIntFlag('--max-credits', values['max-credits'], { min: 1 })
      : DEFAULT_FIRECRAWL_MAX_CREDITS;

  const maxPages =
    typeof values['max-pages'] === 'string'
      ? parseBoundedIntFlag('--max-pages', values['max-pages'], { min: 1, max: MAX_CRAWL_PAGES })
      : null;

  const maxDepth =
    typeof values['max-depth'] === 'string'
      ? parseBoundedIntFlag('--max-depth', values['max-depth'], { min: 0, max: MAX_CRAWL_DEPTH })
      : 0;

  let ttlHours = DEFAULT_FIRECRAWL_TTL_HOURS;
  if (typeof values['ttl-hours'] === 'string') {
    const parsed = Number(values['ttl-hours']);
    if (!Number.isFinite(parsed) || parsed < 0) {
      throw new RangeError(`Invalid --ttl-hours value: expected number >= 0`);
    }
    ttlHours = parsed;
  }

  const concurrency =
    typeof values.concurrency === 'string'
      ? parseBoundedIntFlag('--concurrency', values.concurrency, {
          min: 1,
          max: FIRECRAWL_MAX_CONCURRENCY,
        })
      : FIRECRAWL_MAX_CONCURRENCY;

  const mode = typeof values.mode === 'string' && values.mode ? values.mode : 'scrape';
  if (!['scrape', 'extract'].includes(mode)) {
    throw new RangeError(`Invalid --mode "${mode}": expected "scrape" or "extract"`);
  }

  return {
    urls: Array.isArray(values.url) ? values.url : [],
    sourceIds: Array.isArray(values['source-id']) ? values['source-id'] : [],
    allowlisted: Boolean(values.allowlisted),
    mode,
    maxCredits,
    maxPages,
    maxDepth,
    ttlHours,
    concurrency,
    safetyReserveCredits,
    noCache,
    liveQuotaCheck,
    dryRun: Boolean(values['dry-run']),
    json,
    out,
    help,
  };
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

runIfDirectExecution(
  import.meta.filename,
  async () => {
    const payload = await runFirecrawlCli(process.argv.slice(2));
    if (payload?.halted || (Array.isArray(payload?.failed) && payload.failed.length > 0)) {
      process.exitCode = 1;
    }
  },
  'Firecrawl research CLI failed'
);
