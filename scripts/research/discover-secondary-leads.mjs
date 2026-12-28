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
  isExcludedBankruptcyReference,
  isExcludedHomonym,
  isExcludedTnaId,
  validateCandidateSecondaryLead,
} from '../lib/ingestion-gate.mjs';
import {
  parseBoundedIntFlag,
  parseCommonResearchArgs,
  runIfDirectExecution,
  writeJsonFile,
} from './lib.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
export const DEFAULT_SEEDS_PATH = path.join(import.meta.dirname, 'secondary-seeds.json');
const DEFAULT_EXISTING_LEADS_PATH = path.join(REPO_ROOT, 'src', 'data', 'secondaryLeads.json');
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

const CORRIDOR_LOCALITY_ALIASES = [
  { alias: 'hulton abbey', canonical: 'Abbey Hulton' },
  { alias: 'cauldon canal', canonical: 'Caldon Canal' },
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CORRIDOR_LOCALITY_REGEXES = CORRIDOR_LOCALITIES.map((locality) => ({
  locality,
  regex: new RegExp(`\\b${escapeRegExp(locality)}\\b`, 'i'),
}));

const CORRIDOR_ALIAS_REGEXES = CORRIDOR_LOCALITY_ALIASES.map(({ alias, canonical }) => ({
  canonical,
  regex: new RegExp(`\\b${escapeRegExp(alias)}\\b`, 'i'),
}));

const ARCHIVE_REF_PATTERNS = [
  {
    repository: 'The National Archives (TNA)',
    regex:
      /\b(?:IR|RG|ED|RAIL|BT|HO|WO|MH|WORK|PROB|CP|DL|SC|LR)\s*\d+\/\d+(?:\/\d+)*\b|\b(?:C|E)\s+\d+\/\d+(?:\/\d+)*\b/g,
  },
  {
    repository: 'Historic England (NHLE)',
    regex: /\b(?:NHLE|List\s+Entry(?:\s+Number)?)\s*[:#]?\s*\d{6,8}\b/gi,
  },
  {
    repository: 'HM Land Registry (HMLR)',
    regex: /\bSF\d{4,7}\b/g,
  },
  {
    repository: 'Ordnance Survey (OS)',
    regex: /\bStaffordshire\s+(?:Sheet\s+)?XII\.\d+(?:\s*(?:NE|NW|SE|SW))?\b/gi,
  },
  {
    repository: 'Staffordshire Parish Registers',
    regex:
      /\b(?:St\s+[A-Z][a-z]+(?:\s+the\s+Virgin|\s+(?:&|and)\s+St\s+[A-Z][a-z]+)?\s+parish\s+registers?|parish\s+registers?\s*\(\d{4}[–-]\d{4}\))\b/gi,
  },
  { repository: 'Staffordshire Record Office (SRO)', regex: /\bD\d{3,5}(?:\/\d+)+\b/g },
  { repository: 'Stoke-on-Trent City Archives (SCA)', regex: /\bSD\s*\d+(?:\/\d+)*\b/g },
  { repository: 'The London Archives (TLA)', regex: /\bACC\/\d+\/\d+(?:\/\d+)*\b/g },
];

const KNOWN_CORRIDOR_PLACES = [
  'Leek Road',
  'Cauldon Low',
  'Hazelhurst',
  'Froghall',
  'Hulton Abbey',
  'Ivy House',
  'Finney Gardens',
  'River Trent',
  'Eaves Lane',
  'Greasley Road',
  'Werrington Road',
  'Marychurch Road',
  'Foxley Lane',
  'Foxley Hotel',
  'Carmountside Cemetery',
  'Carmountside Farm',
  'Abbey Farmhouse',
  'Birches Head Farm',
  'Botteslow',
  'Berry Hill',
  'Northwood',
  'Sneyd Green',
  'Bagnall',
  'Norton-in-the-Moors',
  'Etruria',
  'Planet Lock',
  'Bedford Street',
  'Milton Wharf',
  'Rushton Grange',
  'Burslem',
  'Hanley',
  'Stoke-upon-Trent',
  'Stoke-on-Trent',
  'Staffordshire',
];

const PERSONAL_NAME_STOPLIST = new Set([
  'home',
  'menu',
  'search',
  'contact',
  'about',
  'privacy',
  'cookie',
  'copyright',
  'british history',
  'historic england',
  'national archives',
  'county council',
  'city council',
  'stoke on trent',
  'staffordshire',
  'england',
  'united kingdom',
  'caldon canal',
  'trent terrace',
  'leek road',
  'abbey hulton',
  'birches head',
  'carmountside',
  'bucknall',
  'milton',
  'foxley',
  'hanley',
  'hulton abbey',
  'ivy house',
  'finney gardens',
  'mary virgin',
  'st mary',
  'st philip',
  'st james',
  'st bartholomew',
  'st matthew',
  'holy trinity',
]);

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
  const { help, json, noCache, out, cacheTtlSeconds, values } = parseCommonResearchArgs(
    argv,
    {
      locality: { type: 'string', multiple: true },
      seed: { type: 'string', multiple: true },
      'max-pages': { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      'dedupe-existing': { type: 'boolean', default: false },
      'include-disabled': { type: 'boolean', default: false },
    },
    {
      strict: true,
      validateCacheTtl: true,
      defaultCacheTtlSeconds: DEFAULT_CACHE_TTL_SECONDS,
    }
  );

  const maxPages =
    typeof values['max-pages'] === 'string'
      ? parseBoundedIntFlag('--max-pages', values['max-pages'], { min: 1 })
      : null;

  return {
    localities: Array.isArray(values.locality) ? values.locality : [],
    seeds: Array.isArray(values.seed) ? values.seed : [],
    maxPages,
    cacheTtl: cacheTtlSeconds,
    noCache,
    dryRun: Boolean(values['dry-run']),
    dedupeExisting: Boolean(values['dedupe-existing']),
    includeDisabled: Boolean(values['include-disabled']),
    json,
    out,
    help,
  };
}

function safeFromCodePoint(code, fallback) {
  if (
    !Number.isInteger(code) ||
    code < 0 ||
    code > 0x10ffff ||
    (code >= 0xd800 && code <= 0xdfff)
  ) {
    return fallback;
  }
  return String.fromCodePoint(code);
}

export function decodeHtmlEntities(text) {
  return String(text ?? '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&#x([0-9a-f]+);/gi, (match, hex) =>
      safeFromCodePoint(Number.parseInt(hex, 16), match)
    )
    .replace(/&#(\d+);/g, (match, dec) => safeFromCodePoint(Number.parseInt(dec, 10), match))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripBoilerplateBlocks(html) {
  return String(html ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<header\b[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ');
}

export function stripTags(html) {
  return decodeHtmlEntities(stripBoilerplateBlocks(html).replace(/<[^>]+>/g, ' '));
}

export function extractHtmlContent(html) {
  const raw = String(html ?? '');
  const titleMatch = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
  const metaDescMatch =
    raw.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ??
    raw.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const metaDescription = metaDescMatch ? decodeHtmlEntities(metaDescMatch[1]) : '';

  const cleanedHtml = stripBoilerplateBlocks(raw);
  const paragraphs = [];
  const seenBlocks = new Set();
  const pushBlock = (rawBlock) => {
    const clean = stripTags(rawBlock);
    if (clean.length >= 25 && !seenBlocks.has(clean)) {
      seenBlocks.add(clean);
      paragraphs.push(clean);
    }
  };

  for (const m of cleanedHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    pushBlock(m[1]);
  }

  // Fall back to <li> and <td> elements when <p> blocks are short or scarce
  const totalParagraphChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
  if (paragraphs.length < 3 || totalParagraphChars < 150) {
    for (const m of cleanedHtml.matchAll(/<(?:li|td)\b[^>]*>([\s\S]*?)<\/(?:li|td)>/gi)) {
      pushBlock(m[1]);
    }
  }

  const bodyText = stripTags(cleanedHtml);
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
    let rawLink = '';
    const linkTags = [...block.matchAll(/<link\b([^>]*)>/gi)];
    for (const tag of linkTags) {
      const attrs = tag[1];
      const relMatch = attrs.match(/\brel=["']([^"']+)["']/i);
      const hrefMatch = attrs.match(/\bhref=["']([^"']+)["']/i);
      if (relMatch && relMatch[1].toLowerCase() === 'alternate' && hrefMatch) {
        rawLink = hrefMatch[1];
        break;
      }
    }
    if (!rawLink) {
      const fallbackMatch =
        block.match(/<link[^>]+href=["']([^"']+)["']/i) ??
        block.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
      rawLink = fallbackMatch ? fallbackMatch[1] : '';
    }
    const link = rawLink ? decodeHtmlEntities(rawLink) : '';
    const descMatch = block.match(
      /<(description|summary|content)(?:\s[^>]*)?>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/\1>/i
    );
    const contentEncodedMatch = block.match(
      /<content:encoded(?:\s[^>]*)?>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/i
    );
    const descText = stripTags(descMatch?.[2] ?? '');
    const encodedText = stripTags(contentEncodedMatch?.[1] ?? '');
    const summaryParts = [];
    if (descText) summaryParts.push(descText);
    if (encodedText && !descText.includes(encodedText)) {
      if (descText && encodedText.includes(descText)) {
        summaryParts.length = 0;
      }
      summaryParts.push(encodedText);
    }
    const summary = summaryParts.join(' ').trim();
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

export function extractCitedReferences(text) {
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

export function detectLocalities(text) {
  const input = String(text ?? '');
  const matched = new Set();
  for (const { locality, regex } of CORRIDOR_LOCALITY_REGEXES) {
    if (regex.test(input)) {
      matched.add(locality);
    }
  }
  for (const { canonical, regex } of CORRIDOR_ALIAS_REGEXES) {
    if (regex.test(input)) {
      matched.add(canonical);
    }
  }
  return CORRIDOR_LOCALITIES.filter((loc) => matched.has(loc));
}

function isLikelyPersonalName(candidate) {
  const cleaned = candidate.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 5 || cleaned.length > 50) return false;
  const lower = cleaned.toLowerCase();
  if (PERSONAL_NAME_STOPLIST.has(lower)) return false;
  if (
    /\b(?:road|lane|street|terrace|canal|abbey|church|chapel|parish|school|farm|mill|colliery|pottery|works|bridge|lock|station|hotel|inn|cemetery|memorial|trust|society|council|county|borough|archive|library|museum|history|guide|index|page|menu|search|login|register)\b/i.test(
      cleaned
    )
  ) {
    return false;
  }
  return true;
}

export function extractPersonalNames(text) {
  const input = String(text ?? '');
  const found = [];
  const seen = new Set();

  const addCandidate = (raw) => {
    const cleaned = String(raw ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!isLikelyPersonalName(cleaned)) return;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(cleaned);
    }
  };

  // 1. Titled personal names (e.g. Revd. William Adams, Sir John Sneyd, Mr. Thomas Brittain)
  const titledRegex =
    /\b(?:Revd?\.?|Sir|Lord|Lady|Mr\.?|Mrs\.?|Miss|Dr\.?|Capt\.?|Col\.?|Alderman|Councillor)\s+([A-Z][a-z]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z]+){1,2})\b/g;
  for (const m of input.matchAll(titledRegex)) {
    addCandidate(m[1]);
  }

  // 2. Contextual historical roles / actions (e.g. built by Hugh Henshall, owned by Ralph Sneyd)
  const contextualRegex =
    /\b(?:built\s+by|owned\s+by|founded\s+by|excavated\s+by|surveyed\s+by|designed\s+by|established\s+by|purchased\s+by|erected\s+by|written\s+by|historian|rector|vicar|landlord|tenant|proprietor)\s+([A-Z][a-z]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-z]+)\b/g;
  for (const m of input.matchAll(contextualRegex)) {
    addCandidate(m[1]);
  }

  return found.slice(0, 12);
}

export function extractPlaceNames(text, localityTags = []) {
  const input = String(text ?? '');
  const lower = input.toLowerCase();
  const found = [];
  const seen = new Set();

  const addPlace = (place) => {
    const cleaned = String(place ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || isExcludedHomonym(cleaned)) return;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(cleaned);
    }
  };

  for (const place of KNOWN_CORRIDOR_PLACES) {
    if (lower.includes(place.toLowerCase())) {
      addPlace(place);
    }
  }

  const featureRegex =
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\s+(?:Road|Lane|Street|Terrace|Wharf|Lock|Bridge|Mill|Colliery|Pottery|Works|Abbey|Farm|Farmhouse|Church|Chapel|School|Cemetery|Gardens|Park|Hall|Grange|Hotel|Inn|Station|Tunnel|Canal))\b/g;
  for (const m of input.matchAll(featureRegex)) {
    const candidate = m[1].trim();
    if (!/^(?:The|This|That|Our|Your|Their|Main|Old|New|Local|Public)\s+/i.test(candidate)) {
      addPlace(candidate);
    }
  }

  for (const loc of localityTags) {
    addPlace(loc);
  }

  return found.length > 0 ? found.slice(0, 16) : [...localityTags];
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
  retrievedDate = new Date().toISOString().slice(0, 10),
  curatedSeed = false,
}) {
  const canonicalUrl = canonicalizeUrl(url);
  const combined = `${title} ${claims.join(' ')} ${bodyText}`;
  const localityTags = detectLocalities(combined);
  const dates = extractDates(combined);
  const citedPrimaryReferences = extractCitedReferences(combined);
  const personalNames = extractPersonalNames(combined).filter((name) => !isExcludedHomonym(name));
  const placeNames = extractPlaceNames(combined, localityTags);

  let candidateClaims = claims.map((c) => c.trim()).filter(Boolean);
  if (curatedSeed) {
    candidateClaims = candidateClaims.filter(
      (c) => !isExcludedHomonym(c) && !isExcludedBankruptcyReference(c)
    );
  }
  const cleanClaims = candidateClaims.slice(0, 5);
  if (cleanClaims.length === 0) {
    if (curatedSeed && bodyText) {
      const cleanSentences = String(bodyText)
        .split(/(?<=[.!?])\s+|\n+/)
        .map((s) => s.trim())
        .filter(
          (s) => s.length >= 25 && !isExcludedHomonym(s) && !isExcludedBankruptcyReference(s)
        );
      const corridorSentence = cleanSentences.find((s) => detectLocalities(s).length > 0);
      if (corridorSentence) {
        cleanClaims.push(corridorSentence.slice(0, 320));
      } else if (cleanSentences.length > 0) {
        cleanClaims.push(cleanSentences[0].slice(0, 320));
      } else {
        cleanClaims.push(`Unverified secondary reference from ${title || canonicalUrl}`);
      }
    } else {
      cleanClaims.push(
        bodyText
          ? bodyText.slice(0, 320)
          : `Unverified secondary reference from ${title || canonicalUrl}`
      );
    }
  }

  const lead = {
    id: makeLeadId(canonicalUrl),
    sourceCategory,
    sourceTitle: title || canonicalUrl,
    sourceUrl: canonicalUrl,
    retrievedDate,
    verificationStatus: 'unverified',
    evidenceConfidence: 'unconfirmed',
    promotedRecordId: null,
    claims: cleanClaims,
    dates,
    personalNames,
    placeNames,
    localityTags,
    citedPrimaryReferences,
    notes:
      'Harvested by direct HTTP/RSS secondary seed script; quarantined pending primary or official archive verification.',
  };

  if (localityTags.length === 0) {
    return {
      accepted: false,
      rejectionReason: 'no_corridor_locality_match',
      lead,
      reasons: ['no_corridor_locality_match: page text mentions zero eastern corridor localities'],
    };
  }

  const gateReasons = [];
  if (isDisallowedUrl(canonicalUrl)) {
    gateReasons.push(`disallowed_domain: ${canonicalUrl}`);
  }
  const hasExcludedHomonym = curatedSeed
    ? isExcludedHomonym(title) ||
      isExcludedHomonym(canonicalUrl) ||
      lead.claims.some((c) => isExcludedHomonym(c))
    : isExcludedHomonym(combined);
  if (hasExcludedHomonym) {
    gateReasons.push('excluded_homonym: matched excluded homonym or off-corridor locality');
  }
  const hasExcludedBankruptcy = curatedSeed
    ? isExcludedBankruptcyReference(title) ||
      isExcludedBankruptcyReference(canonicalUrl) ||
      lead.claims.some((c) => isExcludedBankruptcyReference(c))
    : isExcludedBankruptcyReference(combined);
  if (hasExcludedBankruptcy) {
    gateReasons.push('excluded_bankruptcy: matched blocked or modern personal bankruptcy notice');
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
    existingLeadsPath = DEFAULT_EXISTING_LEADS_PATH,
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
  } else if (!opts.includeDisabled) {
    seeds = seeds.filter((s) => !s.disabled);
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

  const hostBreakers = new Map();
  const getHostBreaker = (targetUrl) => {
    let hostKey = '__unknown__';
    try {
      hostKey = new URL(targetUrl).hostname.toLowerCase();
    } catch {
      hostKey = '__unknown__';
    }
    let breaker = hostBreakers.get(hostKey);
    if (!breaker) {
      breaker = createCircuitBreaker();
      hostBreakers.set(hostKey, breaker);
    }
    return breaker;
  };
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
              circuitBreaker: getHostBreaker(targetUrl),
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
      const status = typeof cachedEntry.status === 'number' ? cachedEntry.status : 0;
      if (status < 200 || status >= 300) {
        return {
          seed,
          ok: false,
          httpStatus: status,
          rejectionReason: 'http_error',
          fromCache: cachedEntry.fromCache,
          error: `HTTP ${status}`,
        };
      }
      return {
        seed,
        ok: true,
        httpStatus: status,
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
      if (item.rejectionReason === 'http_error') {
        rejected.push({
          url: item.seed.canonicalUrl,
          rejectionReason: 'http_error',
          status: item.httpStatus,
          reasons: [`http_error: HTTP ${item.httpStatus}`],
        });
      } else {
        rejected.push({ url: item.seed.canonicalUrl, reasons: [`fetch_error: ${item.error}`] });
      }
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
          claims: entry.summary ? [entry.summary.slice(0, 500)] : [entry.title],
          bodyText: `${entry.title} ${entry.summary}`,
          sourceCategory: item.seed.sourceCategory ?? 'local_blog',
          retrievedDate,
          curatedSeed: false,
        });
        if (built.accepted) {
          leads.push(built.lead);
        } else {
          rejected.push({
            url: entryUrl,
            ...(built.rejectionReason ? { rejectionReason: built.rejectionReason } : {}),
            reasons: built.reasons,
          });
        }
      }
    } else {
      const parsed = extractHtmlContent(item.text);
      const claims = [];
      if (parsed.metaDescription) claims.push(parsed.metaDescription);
      claims.push(...parsed.paragraphs);
      const built = buildQuarantinedLead({
        url: item.seed.canonicalUrl,
        title: parsed.title || item.seed.title,
        claims,
        bodyText: parsed.bodyText,
        sourceCategory: item.seed.sourceCategory ?? 'heritage_site',
        retrievedDate,
        curatedSeed: true,
      });
      if (built.accepted) {
        leads.push(built.lead);
      } else {
        rejected.push({
          url: item.seed.canonicalUrl,
          ...(built.rejectionReason ? { rejectionReason: built.rejectionReason } : {}),
          reasons: built.reasons,
        });
      }
    }
  }

  const { unique: dedupedLeads, duplicates: leadDuplicates } = deduplicateByCanonicalUrl(
    leads,
    (lead) => lead.sourceUrl
  );

  let finalLeads = dedupedLeads;
  let existingDuplicatesSkipped = 0;
  if (opts.dedupeExisting && existingLeadsPath && fs.existsSync(existingLeadsPath)) {
    const parsedExisting = JSON.parse(fs.readFileSync(existingLeadsPath, 'utf8'));
    const existingArr = Array.isArray(parsedExisting?.leads) ? parsedExisting.leads : [];
    const existingUrls = new Set();
    for (const existing of existingArr) {
      if (typeof existing?.sourceUrl === 'string' && existing.sourceUrl.trim()) {
        try {
          existingUrls.add(canonicalizeUrl(existing.sourceUrl));
        } catch {
          existingUrls.add(existing.sourceUrl.trim());
        }
      }
    }
    const filtered = [];
    for (const lead of dedupedLeads) {
      let key = lead.sourceUrl;
      try {
        key = canonicalizeUrl(lead.sourceUrl);
      } catch {
        // use raw URL
      }
      if (existingUrls.has(key)) {
        existingDuplicatesSkipped += 1;
      } else {
        filtered.push(lead);
      }
    }
    finalLeads = filtered;
  }

  const report = {
    dryRun: false,
    generatedAt: new Date(now()).toISOString(),
    datasetVersion: '1.0.0',
    quarantinePolicy:
      'Quarantined secondary research leads harvested via direct HTTP/RSS. Requires human verification against primary or official archive records before promotion.',
    seedCount: targets.length,
    cacheHits: fetched.filter((f) => f.fromCache).length,
    leadDuplicatesRemoved: leadDuplicates.length,
    existingDuplicatesSkipped,
    leads: finalLeads,
    rejected,
  };

  if (opts.out) {
    writeJsonFile(opts.out, report);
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

runIfDirectExecution(
  import.meta.filename,
  () => runSecondaryHarvester(process.argv.slice(2)),
  'Secondary seed harvester failed'
);
