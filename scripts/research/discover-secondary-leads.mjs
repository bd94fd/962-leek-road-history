#!/usr/bin/env node
/**
 * Zero-dependency Direct HTTP/RSS Secondary Seed Harvester for the
 * 962 Leek Road / Trent Terrace / Stoke-on-Trent eastern corridor.
 *
 * Fetches curated local blogs, heritage sites, parish pages, society pages,
 * and regional articles with:
 *  - Persistent disk TTL cache under .cache/secondary-leads/
 *  - Concurrency capped at 2
 *  - URL canonicalization & deduplication
 *  - Strict schema + homonym/domain quarantine via validateCandidateSecondaryLead()
 *  - Hard refusal to overwrite src/data/archivalRecords.json or src/data/sources.ts
 *
 * NOT run during offline CI (`npm run verify`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { canonicalizeUrl, deduplicateByCanonicalUrl } from '../lib/canonical-url.mjs';
import { mapWithConcurrency } from '../lib/concurrency.mjs';
import { createCircuitBreaker, fetchWithGuard, OutboundUrlError } from '../lib/firecrawl-guard.mjs';
import { readBoundedResponseText } from '../lib/http-body.mjs';
import { createHttpCache } from '../lib/http-cache.mjs';
import {
  isDisallowedUrl,
  isExcludedHomonym,
  isExcludedTnaId,
  validateCandidateSecondaryLead,
} from '../lib/ingestion-gate.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
export const DEFAULT_SEEDS_PATH = path.join(import.meta.dirname, 'secondary-seeds.json');
export const DEFAULT_CACHE_DIR = path.join(REPO_ROOT, '.cache', 'secondary-leads');
export const DEFAULT_CACHE_TTL_SECONDS = 7 * 24 * 3600;
export const MAX_SECONDARY_CONCURRENCY = 2;
export const MAX_SECONDARY_RESPONSE_BYTES = 5 * 1024 * 1024;

const PROTECTED_CANONICAL_FILES = new Set([
  path.resolve(REPO_ROOT, 'src', 'data', 'archivalRecords.json'),
  path.resolve(REPO_ROOT, 'src', 'data', 'sources.ts'),
  path.resolve(REPO_ROOT, 'src', 'data', 'overviewSources.ts'),
]);

export const CORRIDOR_LOCALITIES = [
  '962 Leek Road',
  'Trent Terrace',
  'Milton',
  'Abbey Hulton',
  'Bucknall',
  'Birches Head',
  'Carmountside',
  'Foxley',
  'Caldon Canal',
];

const ARCHIVE_REF_PATTERNS = [
  {
    repository: 'The National Archives (TNA)',
    regex: /\b(?:IR|RG|ED|RAIL|BT|HO|WO|MH|WORK)\s*\d+\/\d+(?:\/\d+)*\b/g,
  },
  { repository: 'Staffordshire Record Office (SRO)', regex: /\bD\d{3,5}(?:\/\d+)+\b/g },
  { repository: 'Stoke-on-Trent City Archives (SCA)', regex: /\bSD\s*\d+(?:\/\d+)*\b/g },
  { repository: 'The London Archives (TLA)', regex: /\bACC\/\d+\/\d+(?:\/\d+)*\b/g },
];

export function printHelp() {
  console.log(`Usage: node scripts/research/discover-secondary-leads.mjs [options]

Zero-dependency direct HTTP/RSS harvester for curated secondary corridor leads.
Outputs quarantined SecondaryLead candidates validated against
src/data/secondaryLeads.schema.json; never overwrites archivalRecords.json or sources.ts.

Options:
  --locality <name>     Filter seeds by corridor locality (repeatable)
  --seed <id>           Filter seeds by seed ID (repeatable)
  --max-pages <n>       Maximum seed pages/feeds to fetch (default: all matching seeds)
  --cache-ttl <secs>    Disk cache TTL in seconds (default: ${DEFAULT_CACHE_TTL_SECONDS})
  --no-cache            Bypass disk cache and fetch live responses
  --dry-run             Preview selected canonical seed URLs with zero network calls
  --json                Print full JSON report to stdout
  --out <path>          Write quarantined lead report JSON to file (refuses archivalRecords.json & sources.ts)
  --help, -h            Show this help message

Examples:
  npm run research:secondary -- --dry-run
  npm run research:secondary -- --locality Bucknall --locality Milton --dry-run
  npm run research:secondary -- --seed potteries_bucknall --out /tmp/secondary-leads-draft.json
`);
}

export function parseArgs(argv) {
  const opts = {
    localities: [],
    seeds: [],
    maxPages: null,
    cacheTtl: DEFAULT_CACHE_TTL_SECONDS,
    noCache: false,
    dryRun: false,
    json: false,
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--no-cache') {
      opts.noCache = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--locality' && argv[i + 1]) {
      opts.localities.push(argv[++i]);
    } else if (arg === '--seed' && argv[i + 1]) {
      opts.seeds.push(argv[++i]);
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--max-pages' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isInteger(parsed) || parsed < 1) {
        throw new RangeError('Invalid --max-pages value: expected integer >= 1');
      }
      opts.maxPages = parsed;
    } else if (arg === '--cache-ttl' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (!Number.isInteger(parsed) || parsed < 0) {
        throw new RangeError('Invalid --cache-ttl value: expected integer >= 0');
      }
      opts.cacheTtl = parsed;
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  return opts;
}

function decodeHtmlEntities(text) {
  return String(text ?? '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeHtmlEntities(
    String(html ?? '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

export function extractHtmlContent(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const metaDescription = metaDescMatch ? decodeHtmlEntities(metaDescMatch[1]) : '';

  const paragraphs = [];
  for (const m of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const clean = stripTags(m[1]);
    if (clean.length >= 25) {
      paragraphs.push(clean);
    }
    if (paragraphs.length >= 8) break;
  }

  const bodyText = paragraphs.length > 0 ? paragraphs.join(' ') : stripTags(html).slice(0, 3000);
  return { title, metaDescription, paragraphs, bodyText };
}

export function extractFeedEntries(xml) {
  const entries = [];
  const itemMatches = [
    ...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi),
    ...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi),
  ];

  for (const m of itemMatches) {
    const block = m[1];
    const title = decodeHtmlEntities(
      block.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] ?? ''
    );
    const linkMatch =
      block.match(/<link[^>]+href=["']([^"']+)["']/i) ??
      block.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
    const link = linkMatch ? decodeHtmlEntities(linkMatch[1]) : '';
    const summary = stripTags(
      block.match(
        /<(?:description|summary|content)[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/(?:description|summary|content)>/i
      )?.[1] ?? ''
    );
    if (title || summary) {
      entries.push({ title, link, summary });
    }
  }
  return entries;
}

function extractDates(text) {
  const found = new Set();
  for (const m of String(text ?? '').matchAll(/\b(1[2-9]\d{2}|20[0-2]\d)\b/g)) {
    found.add(m[1]);
  }
  return [...found].slice(0, 12);
}

function extractCitedReferences(text) {
  const refs = [];
  const seen = new Set();
  for (const { repository, regex } of ARCHIVE_REF_PATTERNS) {
    for (const m of String(text ?? '').matchAll(regex)) {
      const ref = m[0].trim();
      const key = `${repository}:${ref}`;
      if (!seen.has(key)) {
        seen.add(key);
        refs.push({ repository, reference: ref });
      }
    }
  }
  return refs;
}

function detectLocalities(text, fallbackLocalities = []) {
  const lower = String(text ?? '').toLowerCase();
  const matched = CORRIDOR_LOCALITIES.filter((loc) => lower.includes(loc.toLowerCase()));
  if (matched.length > 0) return matched;
  const validFallback = fallbackLocalities.filter((loc) => CORRIDOR_LOCALITIES.includes(loc));
  return validFallback.length > 0 ? validFallback : ['Bucknall'];
}

function makeLeadId(canonicalUrl) {
  const hash = crypto.createHash('sha256').update(canonicalUrl).digest('hex').slice(0, 10);
  return `sec_lead_${hash}`;
}

export function buildQuarantinedLead({
  url,
  title,
  claims,
  bodyText,
  sourceCategory = 'heritage_site',
  fallbackLocalities = [],
  retrievedDate = new Date().toISOString().slice(0, 10),
}) {
  const canonicalUrl = canonicalizeUrl(url);
  const combined = `${title} ${claims.join(' ')} ${bodyText}`;
  const localityTags = detectLocalities(combined, fallbackLocalities);
  const dates = extractDates(combined);
  const citedPrimaryReferences = extractCitedReferences(combined);
  const cleanClaims = claims
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 5);
  if (cleanClaims.length === 0) {
    cleanClaims.push(
      bodyText
        ? bodyText.slice(0, 320)
        : `Unverified secondary reference from ${title || canonicalUrl}`
    );
  }

  const lead = {
    id: makeLeadId(canonicalUrl),
    sourceCategory,
    sourceTitle: title || canonicalUrl,
    sourceUrl: canonicalUrl,
    retrievedDate,
    verificationStatus: 'unverified',
    evidenceConfidence: 'unconfirmed',
    claims: cleanClaims,
    dates,
    personalNames: [],
    placeNames: localityTags,
    localityTags,
    citedPrimaryReferences,
    notes:
      'Harvested by direct HTTP/RSS secondary seed script; quarantined pending primary or official archive verification.',
  };

  const gateReasons = [];
  if (isDisallowedUrl(canonicalUrl)) {
    gateReasons.push(`disallowed_domain: ${canonicalUrl}`);
  }
  if (isExcludedHomonym(combined)) {
    gateReasons.push('excluded_homonym: matched Norton Green / ST6 8PE / Lincolnshire');
  }
  if (isExcludedTnaId(combined) || isExcludedTnaId(canonicalUrl)) {
    gateReasons.push('excluded_tna_id: matched blocked Lincolnshire TNA ID');
  }

  const validation = validateCandidateSecondaryLead(lead);
  return {
    accepted: gateReasons.length === 0 && validation.valid,
    lead,
    reasons: [...gateReasons, ...validation.errors],
  };
}

export function loadSeeds(seedsPath = DEFAULT_SEEDS_PATH) {
  const parsed = JSON.parse(fs.readFileSync(seedsPath, 'utf8'));
  return Array.isArray(parsed.seeds) ? parsed.seeds : [];
}

export async function runSecondaryHarvester(
  argv,
  {
    seedsPath = DEFAULT_SEEDS_PATH,
    cacheDir = DEFAULT_CACHE_DIR,
    fetchImpl = globalThis.fetch,
    lookup,
    sleep,
    now = () => Date.now(),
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
    if (PROTECTED_CANONICAL_FILES.has(resolvedOut)) {
      throw new Error(
        `Refusing to overwrite canonical file ${path.basename(resolvedOut)}. Write quarantined secondary leads to a separate review file.`
      );
    }
  }

  let seeds = loadSeeds(seedsPath);
  if (opts.seeds.length > 0) {
    const wantedIds = new Set(opts.seeds.map((s) => s.toLowerCase()));
    seeds = seeds.filter((s) => wantedIds.has(String(s.id ?? '').toLowerCase()));
  }
  if (opts.localities.length > 0) {
    const wantedLocs = new Set(opts.localities.map((l) => l.toLowerCase()));
    seeds = seeds.filter(
      (s) =>
        Array.isArray(s.localities) &&
        s.localities.some((loc) => wantedLocs.has(String(loc).toLowerCase()))
    );
  }

  const { unique: dedupedSeeds, duplicates } = deduplicateByCanonicalUrl(seeds, (s) => s.url);
  const eligible = [];
  const rejected = [];

  for (const seed of dedupedSeeds) {
    let canonicalUrl;
    try {
      canonicalUrl = canonicalizeUrl(seed.url);
    } catch (err) {
      rejected.push({
        url: seed.url,
        reasons: [`invalid_url: ${err instanceof Error ? err.message : String(err)}`],
      });
      continue;
    }
    if (isDisallowedUrl(canonicalUrl)) {
      rejected.push({ url: canonicalUrl, reasons: [`disallowed_domain: ${canonicalUrl}`] });
      continue;
    }
    eligible.push({ ...seed, canonicalUrl });
  }

  const targets = opts.maxPages ? eligible.slice(0, opts.maxPages) : eligible;
  const cache = createHttpCache({
    cacheDir,
    defaultTtlSeconds: opts.cacheTtl,
    now,
  });

  if (opts.dryRun) {
    const preview = {
      dryRun: true,
      generatedAt: new Date(now()).toISOString(),
      seedCount: targets.length,
      duplicatesRemoved: duplicates.length,
      rejected,
      seeds: targets.map((s) => ({
        id: s.id,
        title: s.title,
        canonicalUrl: s.canonicalUrl,
        type: s.type ?? 'html',
        sourceCategory: s.sourceCategory ?? 'heritage_site',
        localities: s.localities ?? [],
        cached: !opts.noCache && cache.hasFresh(s.canonicalUrl, { kind: 'secondary_seed' }),
      })),
    };
    if (!silent) {
      if (opts.json) {
        console.log(JSON.stringify(preview, null, 2));
      } else {
        console.log(`Secondary Seed Harvester Dry-Run (${preview.generatedAt})`);
        console.log(
          `  Selected seeds: ${preview.seedCount} (${preview.duplicatesRemoved} duplicates removed)`
        );
        for (const s of preview.seeds) {
          console.log(`  - [${s.id}] ${s.canonicalUrl} (${s.localities.join(', ')})`);
        }
      }
    }
    return preview;
  }

  const circuitBreaker = createCircuitBreaker();
  const retrievedDate = new Date(now()).toISOString().slice(0, 10);
  const leads = [];

  const fetched = await mapWithConcurrency(targets, MAX_SECONDARY_CONCURRENCY, async (seed) => {
    try {
      const cachedEntry = await cache.getOrFetch(
        seed.canonicalUrl,
        async (targetUrl) => {
          const res = await fetchWithGuard(
            targetUrl,
            {
              method: 'GET',
              headers: {
                'user-agent':
                  '962-leek-road-history-secondary-harvester/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
                accept:
                  'text/html,application/rss+xml,application/atom+xml,application/xml;q=0.9,*/*;q=0.8',
              },
            },
            {
              timeoutMs: 20_000,
              maxRetries: 2,
              baseDelayMs: 500,
              circuitBreaker,
              fetchImpl,
              ...(lookup ? { lookup } : {}),
              validateUrl: (candidateUrl) => {
                if (isDisallowedUrl(candidateUrl)) {
                  throw new OutboundUrlError(`Disallowed secondary domain: ${candidateUrl}`, {
                    code: 'DISALLOWED_HOST',
                    url: candidateUrl,
                  });
                }
              },
              ...(sleep ? { sleep } : {}),
              now,
            }
          );
          const text = await readBoundedResponseText(res, MAX_SECONDARY_RESPONSE_BYTES);
          return {
            status: res.status,
            headers: Object.fromEntries(res.headers.entries()),
            body: text,
          };
        },
        { ttlSeconds: opts.cacheTtl, noCache: opts.noCache, keyExtra: { kind: 'secondary_seed' } }
      );
      return {
        seed,
        ok: true,
        fromCache: cachedEntry.fromCache,
        text: String(cachedEntry.body ?? ''),
      };
    } catch (err) {
      return {
        seed,
        ok: false,
        fromCache: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  for (const item of fetched) {
    if (!item.ok) {
      rejected.push({ url: item.seed.canonicalUrl, reasons: [`fetch_error: ${item.error}`] });
      continue;
    }

    const isFeed =
      item.seed.type === 'rss' ||
      item.seed.type === 'atom' ||
      /<(?:rss|feed)\b/i.test(item.text.slice(0, 500));

    if (isFeed) {
      const feedEntries = extractFeedEntries(item.text);
      for (const entry of feedEntries) {
        const entryUrl = entry.link || item.seed.canonicalUrl;
        const built = buildQuarantinedLead({
          url: entryUrl,
          title: entry.title || item.seed.title,
          claims: entry.summary ? [entry.summary] : [entry.title],
          bodyText: `${entry.title} ${entry.summary}`,
          sourceCategory: item.seed.sourceCategory ?? 'local_blog',
          fallbackLocalities: item.seed.localities ?? [],
          retrievedDate,
        });
        if (built.accepted) {
          leads.push(built.lead);
        } else {
          rejected.push({ url: entryUrl, reasons: built.reasons });
        }
      }
    } else {
      const parsed = extractHtmlContent(item.text);
      const claims = [];
      if (parsed.metaDescription) claims.push(parsed.metaDescription);
      claims.push(...parsed.paragraphs.slice(0, 3));
      const built = buildQuarantinedLead({
        url: item.seed.canonicalUrl,
        title: parsed.title || item.seed.title,
        claims,
        bodyText: parsed.bodyText,
        sourceCategory: item.seed.sourceCategory ?? 'heritage_site',
        fallbackLocalities: item.seed.localities ?? [],
        retrievedDate,
      });
      if (built.accepted) {
        leads.push(built.lead);
      } else {
        rejected.push({ url: item.seed.canonicalUrl, reasons: built.reasons });
      }
    }
  }

  const report = {
    dryRun: false,
    generatedAt: new Date(now()).toISOString(),
    datasetVersion: '1.0.0',
    quarantinePolicy:
      'Quarantined secondary research leads harvested via direct HTTP/RSS. Requires human verification against primary or official archive records before promotion.',
    seedCount: targets.length,
    cacheHits: fetched.filter((f) => f.fromCache).length,
    leads,
    rejected,
  };

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  if (!silent) {
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`Secondary Seed Harvester Run (${report.generatedAt})`);
      console.log(`  Seeds fetched:   ${report.seedCount} (${report.cacheHits} cache hits)`);
      console.log(`  Accepted leads:  ${report.leads.length}`);
      console.log(`  Rejected items:  ${report.rejected.length}`);
      if (opts.out) {
        console.log(`  Saved report to: ${path.resolve(opts.out)}`);
      }
    }
  }

  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runSecondaryHarvester(process.argv.slice(2)).catch((err) => {
    console.error(
      `Secondary seed harvester failed: ${err instanceof Error ? err.message : String(err)}`
    );
    process.exit(1);
  });
}
