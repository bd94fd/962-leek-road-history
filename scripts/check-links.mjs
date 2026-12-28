import fs from 'node:fs';
import path from 'node:path';
import { canonicalizeUrl } from './lib/canonical-url.mjs';
import { mapWithConcurrency } from './lib/concurrency.mjs';
import {
  createCircuitBreaker,
  createSlotPool,
  drainResponseBody,
  fetchWithGuard,
  OutboundUrlError,
  TRANSIENT_STATUSES,
} from './lib/firecrawl-guard.mjs';
import { DEFAULT_MAX_JSON_BYTES, readBoundedResponseText } from './lib/http-body.mjs';
import {
  isDisallowedUrl,
  isExcludedBankruptcyReference,
  isExcludedHomonym,
} from './lib/ingestion-gate.mjs';
import { loadMediaCatalog, MEDIA_CATALOGS } from './lib/media-catalogs.mjs';
import {
  isDisallowedHostname,
  isExcludedTnaId,
  parseSourcesContent,
  readSourcesRegistryContent,
} from './lib/provenance.mjs';
import { resolveTnaRecordHierarchy } from './lib/tna-discovery.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

export const ALLOWLIST_PATH = path.join(ROOT, 'scripts', 'link-allowlist.json');

export const CHECK_LINKS_CONCURRENCY = 8;
export const CHECK_LINKS_PER_HOST_CONCURRENCY = 2;
const REQUEST_TIMEOUT_MS = 10_000;
const TNA_DETAILS_REGEX =
  /^https:\/\/discovery\.nationalarchives\.gov\.uk\/details\/r\/([A-Za-z0-9-]+)\/?$/;
export const GAZETTE_URL_REGEX =
  /^https:\/\/(?:www\.)?thegazette\.co\.uk\/(?:(London|Edinburgh|Belfast)\/issue\/(\d+)(?:\/(?:supplement\/(\d+)(?:\/page\/(\d+))?|page\/(\d+)))?|notice\/(\d+))(?:\/data\.json)?\/?$/i;
export const TNA_RATE_LIMIT_DELAY_MS = 250;
export const GAZETTE_RATE_LIMIT_DELAY_MS = 250;
export { drainResponseBody };

export function loadAllowlistDomains(allowlistPath = ALLOWLIST_PATH) {
  const raw = fs.readFileSync(allowlistPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.domains)) {
    throw new Error('Expected { "domains": [...] }');
  }
  return parsed.domains.map((d) => ({
    domain: String(d.domain).toLowerCase(),
    reason: String(d.reason || 'Allowlisted'),
    allowTransient: Boolean(d.allowTransient),
  }));
}

export function findAllowlistMatch(hostname, allowlistDomains) {
  const lower = String(hostname ?? '').toLowerCase();
  return allowlistDomains.find(
    (entry) => lower === entry.domain || lower.endsWith(`.${entry.domain}`)
  );
}

/**
 * Deduplicates extracted link items by canonical URL so trailing-slash,
 * default-port, fragment, and tracking-parameter variants collapse into one entry.
 *
 * @template T
 * @param {Iterable<T & { url: string }>} links
 * @returns {Map<string, T & { url: string, canonicalUrl: string }>}
 */
export function buildUniqueLinksMap(links) {
  const uniqueByUrl = new Map();
  for (const item of links) {
    let canonical;
    try {
      canonical = canonicalizeUrl(item.url);
    } catch {
      canonical = String(item.url).trim();
    }
    const loc = item.location ? String(item.location) : undefined;
    const label =
      typeof item.linkLabel === 'string' && item.linkLabel.trim()
        ? item.linkLabel.trim()
        : undefined;
    const existing = uniqueByUrl.get(canonical);
    if (!existing) {
      uniqueByUrl.set(canonical, {
        ...item,
        canonicalUrl: canonical,
        locations: loc ? [loc] : [],
        linkLabels: label ? [label] : [],
      });
    } else {
      if (loc && !existing.locations.includes(loc)) {
        existing.locations.push(loc);
      }
      if (label && !existing.linkLabels.includes(label)) {
        existing.linkLabels.push(label);
      }
      if (!existing.expectedDate && item.expectedDate) {
        existing.expectedDate = item.expectedDate;
      }
      if (Array.isArray(item.expectedKeywords) && item.expectedKeywords.length > 0) {
        const merged = new Set([
          ...(Array.isArray(existing.expectedKeywords) ? existing.expectedKeywords : []),
          ...item.expectedKeywords,
        ]);
        existing.expectedKeywords = [...merged];
      }
    }
  }
  return uniqueByUrl;
}

export function findUnusedAllowlistDomains(externalLinks, allowlistDomains) {
  const hostnames = new Set(externalLinks.map((item) => String(item.hostname ?? '').toLowerCase()));
  return allowlistDomains.filter((entry) => {
    for (const host of hostnames) {
      if (host === entry.domain || host.endsWith(`.${entry.domain}`)) {
        return false;
      }
    }
    return true;
  });
}

export function slugifyGithubHeading(headingText) {
  const plain = String(headingText)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLowerCase();

  return plain.replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/ /g, '-');
}

export function extractMarkdownHeadings(markdownContent) {
  const slugs = new Set();
  const seenCounts = new Map();
  const lines = String(markdownContent).split(/\r?\n/);
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;

    const headingMatch = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (!headingMatch) continue;
    const baseSlug = slugifyGithubHeading(headingMatch[1]);
    if (!baseSlug) continue;
    const prevCount = seenCounts.get(baseSlug) ?? 0;
    seenCounts.set(baseSlug, prevCount + 1);
    const finalSlug = prevCount === 0 ? baseSlug : `${baseSlug}-${prevCount}`;
    slugs.add(finalSlug);
  }
  return slugs;
}

const SHARED_URL_REGEX = /\bhttps?:\/\/[^\s'"`<>]+/gi;

export function stripTrailingUrlPunctuation(rawUrl) {
  let cleaned = String(rawUrl ?? '').trim();
  let prev;
  do {
    prev = cleaned;
    while (/[.,;:!?]$/.test(cleaned)) {
      cleaned = cleaned.slice(0, -1);
    }
    // Balance trailing closing parentheses not matched by an opening parenthesis
    while (cleaned.endsWith(')')) {
      const opens = (cleaned.match(/\(/g) ?? []).length;
      const closes = (cleaned.match(/\)/g) ?? []).length;
      if (closes > opens) {
        cleaned = cleaned.slice(0, -1);
      } else {
        break;
      }
    }
  } while (cleaned !== prev);
  return cleaned;
}

function extractBalancedBlock(src, startIndex, openChar, closeChar) {
  let depth = 0;
  let quote = null;
  for (let i = startIndex; i < src.length; i += 1) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === openChar) {
      depth += 1;
    } else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return src.slice(startIndex + 1, i);
      }
    }
  }
  return null;
}

function extractConstArrayBlock(src, constName) {
  const declRe = new RegExp(`(?:export\\s+)?const\\s+${constName}\\b[^=]*=\\s*\\[`);
  const match = declRe.exec(src);
  if (!match) return null;
  const openIdx = match.index + match[0].length - 1;
  return extractBalancedBlock(src, openIdx, '[', ']');
}

function extractTopLevelArrayObjectIds(arrayBody) {
  const ids = [];
  if (!arrayBody) return ids;
  let braceDepth = 0;
  let bracketDepth = 0;
  let quote = null;
  let i = 0;
  while (i < arrayBody.length) {
    const ch = arrayBody[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '/' && arrayBody[i + 1] === '/') {
      while (i < arrayBody.length && arrayBody[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && arrayBody[i + 1] === '*') {
      i += 2;
      while (i < arrayBody.length && !(arrayBody[i] === '*' && arrayBody[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '{') {
      braceDepth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      i += 1;
      continue;
    }
    if (ch === '[') {
      bracketDepth += 1;
      i += 1;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      i += 1;
      continue;
    }
    if (braceDepth === 1 && bracketDepth === 0) {
      const rest = arrayBody.slice(i);
      const idMatch = /^id\s*:\s*['"]([a-z0-9_-]+)['"]/i.exec(rest);
      if (idMatch && (i === 0 || !/[A-Za-z0-9_$]/.test(arrayBody[i - 1]))) {
        ids.push(idMatch[1]);
        i += idMatch[0].length;
        continue;
      }
    }
    i += 1;
  }
  return ids;
}

export function loadSpaHashValidators(rootDir) {
  const validTabs = new Set([
    'explore',
    'overview',
    'timeline',
    'terrace',
    'residents',
    'prices',
    'gallery',
    'map',
    'checklist',
    'sources',
    'house',
  ]);
  const hashStatePath = path.join(rootDir, 'src', 'utils', 'hashState.ts');
  if (fs.existsSync(hashStatePath)) {
    const src = fs.readFileSync(hashStatePath, 'utf8');
    const match = src.match(/const\s+VALID_TABS\b[\s\S]*?=\s*\[([\s\S]*?)\];/);
    if (match) {
      const parsedTabs = [...match[1].matchAll(/['"]([a-z0-9_-]+)['"]/gi)].map((m) => m[1]);
      if (parsedTabs.length > 0) {
        validTabs.clear();
        for (const t of parsedTabs) validTabs.add(t);
      }
    }
  }

  const validImageFiles = new Set();
  const manifestPath = path.join(rootDir, 'src', 'data', 'imageManifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (Array.isArray(manifest)) {
        for (const entry of manifest) {
          if (typeof entry?.file === 'string' && entry.file.trim()) {
            validImageFiles.add(entry.file.trim());
          }
        }
      }
    } catch {
      // Handled elsewhere
    }
  }

  const validStoryIds = new Set();
  const storiesIndexPath = path.join(rootDir, 'src', 'data', 'localStoriesIndex.ts');
  if (fs.existsSync(storiesIndexPath)) {
    const src = fs.readFileSync(storiesIndexPath, 'utf8');
    const basesBlock = extractConstArrayBlock(src, 'STORY_SUMMARY_BASES');
    for (const id of extractTopLevelArrayObjectIds(basesBlock)) {
      validStoryIds.add(id);
    }
  }

  const validLandmarkIds = new Set();
  const landmarkIndexPath = path.join(rootDir, 'src', 'data', 'landmarkIndex.ts');
  if (fs.existsSync(landmarkIndexPath)) {
    const src = fs.readFileSync(landmarkIndexPath, 'utf8');
    const block = extractConstArrayBlock(src, 'LANDMARK_INDEX');
    for (const id of extractTopLevelArrayObjectIds(block)) {
      validLandmarkIds.add(id);
    }
  }
  const mapDataPath = path.join(rootDir, 'src', 'data', 'mapData.ts');
  if (fs.existsSync(mapDataPath)) {
    const src = fs.readFileSync(mapDataPath, 'utf8');
    const rawBlock = extractConstArrayBlock(src, 'RAW_MAP_LANDMARKS');
    for (const id of extractTopLevelArrayObjectIds(rawBlock)) {
      validLandmarkIds.add(id);
    }
    const directBlock = extractConstArrayBlock(src, 'MAP_LANDMARKS');
    for (const id of extractTopLevelArrayObjectIds(directBlock)) {
      validLandmarkIds.add(id);
    }
  }

  const validTrailIds = new Set();
  const validTourIds = new Set();
  const validMapLayers = new Set();
  const validWmsIds = new Set();
  const validPinFilters = new Set();
  const mapRegistryPath = path.join(rootDir, 'src', 'data', 'mapRegistry.ts');
  if (fs.existsSync(mapRegistryPath)) {
    const src = fs.readFileSync(mapRegistryPath, 'utf8');
    const extractStringLiterals = (constName, targetSet) => {
      const block = extractConstArrayBlock(src, constName);
      if (block) {
        for (const m of block.matchAll(/['"]([^'"]+)['"]/g)) {
          targetSet.add(m[1]);
        }
      }
    };
    extractStringLiterals('WALKING_ADVENTURE_IDS', validTrailIds);
    extractStringLiterals('GUIDED_TOUR_IDS', validTourIds);
    extractStringLiterals('BASE_LAYER_IDS', validMapLayers);
    extractStringLiterals('HISTORIC_OVERLAY_IDS', validMapLayers);
    extractStringLiterals('ALL_MAP_LAYER_IDS', validMapLayers);
    extractStringLiterals('WMS_LAYER_IDS', validWmsIds);
    extractStringLiterals('GEOJSON_OVERLAY_IDS', validWmsIds);
    extractStringLiterals('MAP_PIN_FILTER_IDS', validPinFilters);
  }

  const validTimelineEras = new Set();
  const typesPath = path.join(rootDir, 'src', 'data', 'types.ts');
  if (fs.existsSync(typesPath)) {
    const src = fs.readFileSync(typesPath, 'utf8');
    const eraBlock = extractConstArrayBlock(src, 'TIMELINE_ERAS');
    if (eraBlock) {
      for (const m of eraBlock.matchAll(/['"]([^'"]+)['"]/g)) {
        validTimelineEras.add(m[1]);
      }
    }
  }

  const validCompareIds = new Set();
  const comparisonPairsPath = path.join(rootDir, 'src', 'data', 'comparisonPairs.ts');
  if (fs.existsSync(comparisonPairsPath)) {
    const src = fs.readFileSync(comparisonPairsPath, 'utf8');
    const block = extractConstArrayBlock(src, 'COMPARISON_PAIRS');
    for (const id of extractTopLevelArrayObjectIds(block)) {
      validCompareIds.add(id);
    }
  }
  if (validCompareIds.size > 0) {
    validCompareIds.add('custom');
  }

  const validSourceIds = new Set();
  for (const rel of ['src/data/overviewSources.ts', 'src/data/sources.ts']) {
    const p = path.join(rootDir, rel);
    if (fs.existsSync(p)) {
      const parsed = parseSourcesContent(readSourcesRegistryContent(p), rel);
      for (const id of parsed.definedSourceIds) {
        validSourceIds.add(id);
      }
    }
  }

  const validThemeIds = new Set();
  const storyThemesPath = path.join(rootDir, 'src', 'data', 'storyThemes.ts');
  if (fs.existsSync(storyThemesPath)) {
    const content = fs.readFileSync(storyThemesPath, 'utf8');
    for (const m of content.matchAll(/\bid:\s*'([^']+)'/g)) {
      validThemeIds.add(m[1]);
    }
  }

  return {
    validTabs,
    validImageFiles,
    validStoryIds,
    validLandmarkIds,
    validTrailIds,
    validTourIds,
    validMapLayers,
    validWmsIds,
    validPinFilters,
    validTimelineEras,
    validCompareIds,
    validSourceIds,
    validThemeIds,
  };
}

const SPA_HASH_KNOWN_PARAM_RE =
  /(?:^|&)(?:tab|cat|category|img|image|file|story|landmark|item|q|bay|house|era|compare|cmode|cb|ca|cpos|gview|col|sort|lic|geo|decade|source|trail|walk|saved|tier|repo|page|status|queue|parish|locality|leadCat|dir|layer|base|historic|overlay|opacity|mapMode|mode|split|aerial|boreholes|heritage|tiles|wms|outline|pinFilter|tour|tourStep|lat|lon|lng|zoom|pin|spyglass|theme|measure)=/i;

const DEFAULT_VALID_STORY_THEMES_SET = new Set([
  'all',
  'canal',
  'industry',
  'pottery',
  'village',
  'corridor',
]);
const MAX_HASH_MEASURE_POINTS = 24;

const VALID_GALLERY_CATEGORIES_SET = new Set([
  'All',
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
]);
const VALID_GALLERY_ERAS_SET = new Set([
  'All',
  'pre-1900',
  '1900-1949',
  '1950s-1960s',
  '1970s-1990s',
  '2000s-2020s',
]);
const VALID_RESIDENT_ERAS_SET = new Set(['all', 'pre-1950s', 'post-1950s']);
const VALID_IMAGE_COMPARE_MODES_SET = new Set(['wipe', 'fade', 'side-by-side', 'toggle']);
const VALID_MAP_COMPARE_MODES_SET = new Set(['fade', 'split', 'spyglass', 'side-by-side']);
const VALID_GALLERY_VIEW_MODES_SET = new Set(['grid', 'map']);
const VALID_GALLERY_SORTS_SET = new Set(['archive', 'date-asc', 'date-desc', 'caption-asc']);
const VALID_PRICE_SORTS_SET = new Set([
  'house',
  'area',
  'earliest',
  'latest',
  'latestDate',
  'pricePerSqm',
]);
const VALID_SORT_DIRS_SET = new Set(['asc', 'desc']);
const VALID_LICENCE_TIERS_SET = new Set(['All', 'open', 'public-domain', 'private']);
const VALID_SOURCE_TIERS_SET = new Set(['all', 'primary', 'official', 'secondary']);
const VALID_CHECKLIST_STATUSES_SET = new Set(['all', 'remaining', 'completed']);
const VALID_CHECKLIST_QUEUES_SET = new Set([
  'all',
  'leads',
  'leads-and-followups',
  'followups',
  'homonyms',
  'secondary',
]);
const VALID_CHECKLIST_LOCALITIES_SET = new Set([
  '962 Leek Road',
  'Trent Terrace',
  'Milton',
  'Abbey Hulton',
  'Bucknall',
  'Birches Head',
  'Carmountside',
  'Foxley',
  'Caldon Canal',
]);
const VALID_CHECKLIST_CATEGORIES_SET = new Set([
  'local_blog',
  'heritage_site',
  'parish_page',
  'society_page',
  'regional_article',
]);
const VALID_WALK_PROXIMITIES_SET = new Set(['all', 'doorstep', 'short', 'adventure']);
const VALID_TILE_MODES_SET = new Set(['live', 'local']);
const VALID_BOOL_VALUES_SET = new Set(['0', '1', 'true', 'false']);

function isValidTerraceBayParam(raw) {
  const trimmed = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (!trimmed) return false;
  if (trimmed === '938' || trimmed === '938a' || trimmed === '938/a' || trimmed === '938/938a') {
    return true;
  }
  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    return num >= 940 && num <= 1018 && num % 2 === 0;
  }
  return false;
}

const VALID_SPA_VIEW_VALUES_SET = new Set(['private-962']);

function normalizeSpaTabAlias(rawTab) {
  if (rawTab === null || rawTab === undefined) return null;
  const trimmed = String(rawTab).trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed === 'stories') return 'explore';
  if (trimmed === 'archive' || trimmed === 'house') return 'overview';
  if (trimmed === 'pictures' || trimmed === 'photos') return 'gallery';
  if (trimmed === 'historic-map') return 'map';
  return trimmed;
}

export function validateSpaQueryRoute(dest, loc, spaValidators, addError) {
  if (!dest.startsWith('?')) return false;
  const query = dest.slice(1);
  if (!query) {
    addError(`${loc}: empty query-only SPA route "${dest}"`);
    return true;
  }
  const params = new URLSearchParams(query);
  const rawView = params.get('view');
  if (rawView !== null && !VALID_SPA_VIEW_VALUES_SET.has(rawView.trim())) {
    addError(`${loc}: invalid SPA query route view "${rawView}" in "${dest}"`);
  }
  if (rawView === null && !SPA_HASH_KNOWN_PARAM_RE.test(query)) {
    addError(`${loc}: unrecognised query-only SPA route "${dest}"`);
    return true;
  }
  if (SPA_HASH_KNOWN_PARAM_RE.test(query)) {
    validateSpaHashRoute(`#${query}`, loc, spaValidators, addError);
  }
  return true;
}

export function validateSpaHashRoute(dest, loc, spaValidators, addError) {
  const fragment = dest.slice(1).trim();
  if (!fragment) return false;

  let rawTab = null;
  let params = new URLSearchParams();

  if (fragment.includes('=') && !fragment.startsWith('/') && !fragment.includes('?')) {
    if (!SPA_HASH_KNOWN_PARAM_RE.test(fragment)) {
      return false;
    }
    params = new URLSearchParams(fragment);
    rawTab = params.get('tab');
  } else {
    const [pathPart, queryPart] = fragment.split('?');
    const normalizedPath = pathPart.replace(/^\/+/, '').toLowerCase();
    const isPrivatePath =
      normalizedPath === 'private/962' || normalizedPath.startsWith('private/962/');
    const isSlashPath = pathPart.startsWith('/');
    if (!isPrivatePath && !isSlashPath) {
      return false;
    }
    if (isPrivatePath) {
      const subSegment = normalizedPath.slice('private/962'.length).replace(/^\/+/, '');
      rawTab = subSegment || 'overview';
    } else {
      rawTab = normalizedPath || null;
    }
    if (queryPart) {
      params = new URLSearchParams(queryPart);
    }
  }

  const normalizedTab = normalizeSpaTabAlias(rawTab);
  if (
    normalizedTab !== null &&
    spaValidators?.validTabs?.size > 0 &&
    !spaValidators.validTabs.has(normalizedTab)
  ) {
    addError(`${loc}: invalid SPA hash route tab "${rawTab}" in "${dest}"`);
  }

  const rawView = params.get('view');
  if (rawView !== null && !VALID_SPA_VIEW_VALUES_SET.has(rawView.trim())) {
    addError(`${loc}: invalid SPA hash route view "${rawView}" in "${dest}"`);
  }

  for (const catKey of ['cat', 'category']) {
    const cat = params.get(catKey);
    if (cat !== null && !VALID_GALLERY_CATEGORIES_SET.has(cat)) {
      addError(`${loc}: invalid SPA hash route ${catKey} "${cat}" in "${dest}"`);
    }
  }

  for (const imgKey of ['img', 'image', 'file']) {
    const img = params.get(imgKey);
    if (
      img !== null &&
      spaValidators?.validImageFiles?.size > 0 &&
      !spaValidators.validImageFiles.has(img)
    ) {
      addError(`${loc}: invalid SPA hash route ${imgKey} "${img}" in "${dest}"`);
    }
  }

  const story = params.get('story');
  if (
    story !== null &&
    spaValidators?.validStoryIds?.size > 0 &&
    !spaValidators.validStoryIds.has(story)
  ) {
    addError(`${loc}: invalid SPA hash route story "${story}" in "${dest}"`);
  }

  const landmark = params.get('landmark');
  if (
    landmark !== null &&
    spaValidators?.validLandmarkIds?.size > 0 &&
    !spaValidators.validLandmarkIds.has(landmark)
  ) {
    addError(`${loc}: invalid SPA hash route landmark "${landmark}" in "${dest}"`);
  }

  const pin = params.get('pin');
  if (pin !== null) {
    const parts = pin.trim().split(',');
    const lat = parts.length === 2 && parts[0].trim() !== '' ? Number(parts[0].trim()) : Number.NaN;
    const lon = parts.length === 2 && parts[1].trim() !== '' ? Number(parts[1].trim()) : Number.NaN;
    if (
      parts.length !== 2 ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      addError(`${loc}: invalid SPA hash route pin "${pin}" in "${dest}"`);
    }
  }

  const trail = params.get('trail');
  if (
    trail !== null &&
    spaValidators?.validTrailIds?.size > 0 &&
    !spaValidators.validTrailIds.has(trail)
  ) {
    addError(`${loc}: invalid SPA hash route trail "${trail}" in "${dest}"`);
  }

  const tour = params.get('tour');
  if (
    tour !== null &&
    spaValidators?.validTourIds?.size > 0 &&
    !spaValidators.validTourIds.has(tour)
  ) {
    addError(`${loc}: invalid SPA hash route tour "${tour}" in "${dest}"`);
  }

  const tourStep = params.get('tourStep');
  if (tourStep !== null) {
    const stepNum = /^\d+$/.test(tourStep.trim()) ? Number(tourStep.trim()) : Number.NaN;
    if (!Number.isInteger(stepNum) || stepNum < 1 || stepNum > 20) {
      addError(`${loc}: invalid SPA hash route tourStep "${tourStep}" in "${dest}"`);
    }
  }

  const compare = params.get('compare');
  if (
    compare !== null &&
    spaValidators?.validCompareIds?.size > 0 &&
    !spaValidators.validCompareIds.has(compare)
  ) {
    addError(`${loc}: invalid SPA hash route compare "${compare}" in "${dest}"`);
  }

  const cmode = params.get('cmode');
  if (cmode !== null && !VALID_IMAGE_COMPARE_MODES_SET.has(cmode.trim())) {
    addError(`${loc}: invalid SPA hash route cmode "${cmode}" in "${dest}"`);
  }

  for (const idxKey of ['cb', 'ca']) {
    const val = params.get(idxKey);
    if (val !== null) {
      const trimmed = val.trim();
      if (compare === 'custom') {
        if (
          spaValidators?.validImageFiles?.size > 0 &&
          !spaValidators.validImageFiles.has(trimmed)
        ) {
          addError(`${loc}: invalid SPA hash route ${idxKey} "${val}" in "${dest}"`);
        }
      } else if (!/^\d+$/.test(trimmed) || !Number.isSafeInteger(Number(trimmed))) {
        addError(`${loc}: invalid SPA hash route ${idxKey} "${val}" in "${dest}"`);
      }
    }
  }

  const cpos = params.get('cpos');
  if (cpos !== null) {
    const n = /^\d{1,3}$/.test(cpos.trim()) ? Number(cpos.trim()) : Number.NaN;
    if (!Number.isInteger(n) || n < 0 || n > 100) {
      addError(`${loc}: invalid SPA hash route cpos "${cpos}" in "${dest}"`);
    }
  }

  const gview = params.get('gview');
  if (gview !== null && !VALID_GALLERY_VIEW_MODES_SET.has(gview.trim())) {
    addError(`${loc}: invalid SPA hash route gview "${gview}" in "${dest}"`);
  }

  const sort = params.get('sort');
  if (sort !== null) {
    const validForTab =
      normalizedTab === 'prices'
        ? VALID_PRICE_SORTS_SET.has(sort)
        : VALID_GALLERY_SORTS_SET.has(sort) || VALID_PRICE_SORTS_SET.has(sort);
    if (!validForTab) {
      addError(`${loc}: invalid SPA hash route sort "${sort}" in "${dest}"`);
    }
  }

  const dir = params.get('dir');
  if (dir !== null && !VALID_SORT_DIRS_SET.has(dir.trim())) {
    addError(`${loc}: invalid SPA hash route dir "${dir}" in "${dest}"`);
  }

  const lic = params.get('lic');
  if (lic !== null && !VALID_LICENCE_TIERS_SET.has(lic)) {
    addError(`${loc}: invalid SPA hash route lic "${lic}" in "${dest}"`);
  }

  const decade = params.get('decade');
  if (decade !== null && !/^\d{4}s$/.test(decade.trim())) {
    addError(`${loc}: invalid SPA hash route decade "${decade}" in "${dest}"`);
  }

  for (const bayKey of ['bay', 'house']) {
    const bayVal = params.get(bayKey);
    if (bayVal !== null && !isValidTerraceBayParam(bayVal)) {
      addError(`${loc}: invalid SPA hash route ${bayKey} "${bayVal}" in "${dest}"`);
    }
  }

  const era = params.get('era');
  if (era !== null && era !== 'All' && era !== 'all') {
    const validEra =
      normalizedTab === 'gallery'
        ? VALID_GALLERY_ERAS_SET.has(era)
        : normalizedTab === 'residents'
          ? VALID_RESIDENT_ERAS_SET.has(era)
          : (spaValidators?.validTimelineEras?.size > 0 &&
              spaValidators.validTimelineEras.has(era)) ||
            VALID_GALLERY_ERAS_SET.has(era) ||
            VALID_RESIDENT_ERAS_SET.has(era);
    if (!validEra) {
      addError(`${loc}: invalid SPA hash route era "${era}" in "${dest}"`);
    }
  }

  const walk = params.get('walk');
  if (walk !== null && !VALID_WALK_PROXIMITIES_SET.has(walk.trim())) {
    addError(`${loc}: invalid SPA hash route walk "${walk}" in "${dest}"`);
  }

  const tier = params.get('tier');
  if (tier !== null && !VALID_SOURCE_TIERS_SET.has(tier.trim())) {
    addError(`${loc}: invalid SPA hash route tier "${tier}" in "${dest}"`);
  }

  const page = params.get('page');
  if (page !== null) {
    const pNum = /^\d+$/.test(page.trim()) ? Number(page.trim()) : Number.NaN;
    if (!Number.isSafeInteger(pNum) || pNum < 1) {
      addError(`${loc}: invalid SPA hash route page "${page}" in "${dest}"`);
    }
  }

  const status = params.get('status');
  if (status !== null && !VALID_CHECKLIST_STATUSES_SET.has(status.trim())) {
    addError(`${loc}: invalid SPA hash route status "${status}" in "${dest}"`);
  }

  const queue = params.get('queue');
  if (queue !== null && !VALID_CHECKLIST_QUEUES_SET.has(queue.trim())) {
    addError(`${loc}: invalid SPA hash route queue "${queue}" in "${dest}"`);
  }

  const locality = params.get('locality');
  if (locality !== null && !VALID_CHECKLIST_LOCALITIES_SET.has(locality.trim())) {
    addError(`${loc}: invalid SPA hash route locality "${locality}" in "${dest}"`);
  }

  const leadCat = params.get('leadCat');
  if (leadCat !== null && !VALID_CHECKLIST_CATEGORIES_SET.has(leadCat.trim())) {
    addError(`${loc}: invalid SPA hash route leadCat "${leadCat}" in "${dest}"`);
  }

  for (const boolKey of ['geo', 'saved', 'aerial', 'boreholes', 'heritage', 'outline']) {
    const bVal = params.get(boolKey);
    if (bVal !== null && !VALID_BOOL_VALUES_SET.has(bVal.trim())) {
      addError(`${loc}: invalid SPA hash route ${boolKey} "${bVal}" in "${dest}"`);
    }
  }

  if (params.has('layer')) {
    addError(
      `${loc}: deprecated SPA hash route param layer "${params.get('layer')}" in "${dest}" (use base/historic)`
    );
  }
  if (params.has('lng')) {
    addError(
      `${loc}: invalid SPA hash route param lng "${params.get('lng')}" in "${dest}" (use lon)`
    );
  }

  for (const layerKey of ['base', 'historic', 'overlay']) {
    const layerVal = params.get(layerKey);
    if (
      layerVal !== null &&
      spaValidators?.validMapLayers?.size > 0 &&
      !spaValidators.validMapLayers.has(layerVal)
    ) {
      addError(`${loc}: invalid SPA hash route ${layerKey} "${layerVal}" in "${dest}"`);
    }
  }

  for (const pctKey of ['opacity', 'split']) {
    const pctVal = params.get(pctKey);
    if (pctVal !== null) {
      const n = /^\d{1,3}$/.test(pctVal.trim()) ? Number(pctVal.trim()) : Number.NaN;
      if (!Number.isInteger(n) || n < 0 || n > 100) {
        addError(`${loc}: invalid SPA hash route ${pctKey} "${pctVal}" in "${dest}"`);
      }
    }
  }

  for (const modeKey of ['mapMode', 'mode']) {
    const modeVal = params.get(modeKey);
    if (modeVal !== null && !VALID_MAP_COMPARE_MODES_SET.has(modeVal.trim())) {
      addError(`${loc}: invalid SPA hash route ${modeKey} "${modeVal}" in "${dest}"`);
    }
  }

  const tiles = params.get('tiles');
  if (tiles !== null && !VALID_TILE_MODES_SET.has(tiles.trim())) {
    addError(`${loc}: invalid SPA hash route tiles "${tiles}" in "${dest}"`);
  }

  const wms = params.get('wms');
  if (wms !== null && spaValidators?.validWmsIds?.size > 0) {
    const tokens = wms
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0 || tokens.some((t) => !spaValidators.validWmsIds.has(t))) {
      addError(`${loc}: invalid SPA hash route wms "${wms}" in "${dest}"`);
    }
  }

  const pinFilter = params.get('pinFilter');
  if (
    pinFilter !== null &&
    spaValidators?.validPinFilters?.size > 0 &&
    !spaValidators.validPinFilters.has(pinFilter)
  ) {
    addError(`${loc}: invalid SPA hash route pinFilter "${pinFilter}" in "${dest}"`);
  }

  const rawLat = params.get('lat');
  const rawLon = params.get('lon');
  if (rawLat !== null || rawLon !== null) {
    if (rawLat === null || rawLon === null || rawLat.trim() === '' || rawLon.trim() === '') {
      addError(`${loc}: SPA hash route requires both lat and lon together in "${dest}"`);
    } else {
      const lat = Number(rawLat);
      const lon = Number(rawLon);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        addError(`${loc}: invalid SPA hash route lat "${rawLat}" in "${dest}"`);
      }
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
        addError(`${loc}: invalid SPA hash route lon "${rawLon}" in "${dest}"`);
      }
    }
  }

  const zoom = params.get('zoom');
  if (zoom !== null) {
    const zNum = /^\d{1,2}$/.test(zoom.trim()) ? Number(zoom.trim()) : Number.NaN;
    if (!Number.isInteger(zNum) || zNum < 13 || zNum > 20) {
      addError(`${loc}: invalid SPA hash route zoom "${zoom}" in "${dest}"`);
    }
  }

  const spyglass = params.get('spyglass');
  if (spyglass !== null) {
    const sNum = /^\d{1,4}$/.test(spyglass.trim()) ? Number(spyglass.trim()) : Number.NaN;
    if (!Number.isFinite(sNum) || sNum <= 0) {
      addError(`${loc}: invalid SPA hash route spyglass "${spyglass}" in "${dest}"`);
    }
  }

  const theme = params.get('theme');
  if (theme !== null) {
    const allowedThemes =
      spaValidators?.validThemeIds?.size > 0
        ? spaValidators.validThemeIds
        : DEFAULT_VALID_STORY_THEMES_SET;
    if (!allowedThemes.has(theme.trim())) {
      addError(`${loc}: invalid SPA hash route theme "${theme}" in "${dest}"`);
    }
  }

  const measure = params.get('measure');
  if (measure !== null) {
    const trimmedMeasure = measure.trim();
    const prefix = trimmedMeasure.slice(0, 2);
    const body = trimmedMeasure.slice(2);
    let measureValid = (prefix === 'd:' || prefix === 'a:') && body.length > 0;
    if (measureValid) {
      const rawPairs = body.split(';');
      if (rawPairs.length < 1 || rawPairs.length > MAX_HASH_MEASURE_POINTS) {
        measureValid = false;
      } else {
        for (const pair of rawPairs) {
          const coords = pair.split(',');
          if (coords.length !== 2 || coords[0].trim() === '' || coords[1].trim() === '') {
            measureValid = false;
            break;
          }
          const mLat = Number(coords[0].trim());
          const mLon = Number(coords[1].trim());
          if (
            !Number.isFinite(mLat) ||
            !Number.isFinite(mLon) ||
            mLat < -90 ||
            mLat > 90 ||
            mLon < -180 ||
            mLon > 180
          ) {
            measureValid = false;
            break;
          }
        }
      }
    }
    if (!measureValid) {
      addError(`${loc}: invalid SPA hash route measure "${measure}" in "${dest}"`);
    }
  }

  const source = params.get('source');
  if (source !== null) {
    const effectiveTab = normalizedTab ?? '';
    if (effectiveTab !== 'gallery') {
      addError(`${loc}: SPA hash route source "${source}" requires tab=gallery in "${dest}"`);
    } else if (
      spaValidators?.validSourceIds?.size > 0 &&
      !spaValidators.validSourceIds.has(source)
    ) {
      addError(`${loc}: invalid SPA hash route source "${source}" in "${dest}"`);
    }
  }

  const item = params.get('item');
  if (item !== null) {
    const knownItem =
      (spaValidators?.validImageFiles?.has(item) ?? false) ||
      (spaValidators?.validStoryIds?.has(item) ?? false) ||
      (spaValidators?.validLandmarkIds?.has(item) ?? false);
    const hasAnyIds =
      (spaValidators?.validImageFiles?.size ?? 0) > 0 ||
      (spaValidators?.validStoryIds?.size ?? 0) > 0 ||
      (spaValidators?.validLandmarkIds?.size ?? 0) > 0;
    if (hasAnyIds && !knownItem) {
      addError(`${loc}: invalid SPA hash route item "${item}" in "${dest}"`);
    }
  }
  return true;
}

export function scanMarkdownDocument({
  filePath,
  label,
  validateExternalUrl,
  addError,
  spaValidators = null,
}) {
  if (!fs.existsSync(filePath)) {
    addError(`Missing ${label}`);
    return 0;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const ownHeadings = extractMarkdownHeadings(content);
  const headingCache = new Map([[path.resolve(filePath), ownHeadings]]);
  const lines = content.split(/\r?\n/);
  let urlCount = 0;
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  lines.forEach((line, idx) => {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen) {
        inFence = false;
      }
      return;
    }
    if (inFence) return;

    const lineNum = idx + 1;
    const loc = `${label}:${lineNum}`;

    // Match markdown links [text](dest), supporting balanced parentheses inside URLs
    const mdLinkRegex = /(?<!!)\[([^\]]*)\]\(((?:[^()\\]|\\.|(?:\([^()]*\)))*)\)/g;
    for (const match of line.matchAll(mdLinkRegex)) {
      const linkLabel = match[1].trim();
      const dest = match[2].trim();

      if (!linkLabel) {
        addError(`${loc}: markdown link has empty label for destination "${dest}"`);
      }
      if (!dest) {
        addError(`${loc}: markdown link "[${linkLabel}]()" has empty destination`);
        continue;
      }

      if (/^(?:mailto|tel):/i.test(dest)) {
        continue;
      }

      if (dest.startsWith('#')) {
        if (validateSpaHashRoute(dest, loc, spaValidators, addError)) {
          continue;
        }
        const anchor = decodeURIComponent(dest.slice(1)).toLowerCase();
        if (!ownHeadings.has(anchor)) {
          addError(`${loc}: broken internal heading anchor "${dest}"`);
        }
        continue;
      }

      if (dest.startsWith('?')) {
        validateSpaQueryRoute(dest, loc, spaValidators, addError);
        continue;
      }

      if (/^https?:\/\//i.test(dest) || dest.startsWith('//')) {
        urlCount += 1;
        validateExternalUrl(dest, loc, { linkLabel });
        continue;
      }

      // Local relative path (optionally with #anchor)
      const [rawTarget, rawFragment] = dest.split('#');
      const targetWithoutQuery = rawTarget.split('?')[0];
      const resolvedPath = path.resolve(
        path.dirname(filePath),
        decodeURIComponent(targetWithoutQuery)
      );
      if (!fs.existsSync(resolvedPath)) {
        addError(`${loc}: broken relative link "${dest}" (resolved to ${resolvedPath})`);
        continue;
      }
      if (rawFragment && resolvedPath.toLowerCase().endsWith('.md')) {
        let targetHeadings = headingCache.get(resolvedPath);
        if (!targetHeadings) {
          targetHeadings = extractMarkdownHeadings(fs.readFileSync(resolvedPath, 'utf8'));
          headingCache.set(resolvedPath, targetHeadings);
        }
        const anchor = decodeURIComponent(rawFragment).toLowerCase();
        if (!targetHeadings.has(anchor)) {
          addError(`${loc}: broken cross-document anchor "${dest}"`);
        }
      }
    }

    // Match markdown images ![alt](dest)
    const mdImageRegex = /!\[([^\]]*)\]\(((?:[^()\\]|\\.|(?:\([^()]*\)))*)\)/g;
    for (const match of line.matchAll(mdImageRegex)) {
      const altText = match[1].trim();
      const rawDest = match[2].trim();
      // Strip optional markdown image title: ![alt](path "title")
      const dest = rawDest.replace(/\s+(?:"[^"]*"|'[^']*')\s*$/, '').trim();
      if (!dest) {
        addError(`${loc}: markdown image "![${altText}]()" has empty destination`);
        continue;
      }
      if (/^data:/i.test(dest)) continue;
      if (/^https?:\/\//i.test(dest) || dest.startsWith('//')) {
        urlCount += 1;
        validateExternalUrl(dest, loc, { linkLabel: altText });
        continue;
      }
      const targetWithoutQuery = dest.split('#')[0].split('?')[0];
      const resolvedPath = path.resolve(
        path.dirname(filePath),
        decodeURIComponent(targetWithoutQuery)
      );
      if (!fs.existsSync(resolvedPath)) {
        addError(`${loc}: broken markdown image "${dest}" (resolved to ${resolvedPath})`);
      }
    }

    const withoutMdLinks = line.replace(/!?\[[^\]]*\]\(((?:[^()\\]|\\.|(?:\([^()]*\)))*)\)/g, '');
    for (const match of withoutMdLinks.matchAll(SHARED_URL_REGEX)) {
      const cleaned = stripTrailingUrlPunctuation(match[0]);
      if (cleaned) {
        urlCount += 1;
        validateExternalUrl(cleaned, loc);
      }
    }
  });

  return urlCount;
}

function collectNonTestTsFiles(dir, prefix) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const label = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      results.push(...collectNonTestTsFiles(full, label));
    } else if (
      entry.isFile() &&
      /\.(?:ts|tsx)$/.test(entry.name) &&
      !/\.(?:test|spec)\.(?:ts|tsx)$/.test(entry.name)
    ) {
      results.push([label, full]);
    }
  }
  return results;
}

const EXCLUDED_DYNAMIC_DATA_DIRS = new Set([
  'sourceBacklinks',
  'comparisonPlatesShards',
  'mapPlatesShards',
  'timelinePlatesShards',
]);

function collectDynamicDataFiles(dataDir, prefix = 'src/data') {
  if (!fs.existsSync(dataDir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dataDir, { withFileTypes: true })) {
    const full = path.join(dataDir, entry.name);
    const label = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      if (EXCLUDED_DYNAMIC_DATA_DIRS.has(entry.name)) continue;
      results.push(...collectDynamicDataFiles(full, label));
      continue;
    }
    if (!entry.isFile()) continue;
    if (/\.(?:test|spec)\.(?:ts|tsx|mjs|js)$/.test(entry.name)) continue;
    if (/\.schema\.json$/i.test(entry.name)) continue;
    if (entry.name === 'imageVariants.json') continue;
    if (/\.(?:ts|tsx|json)$/.test(entry.name)) {
      results.push([label, full]);
    }
  }
  return results;
}

/**
 * Extracts and validates all external URLs from repository sources.
 */
const XML_NAMESPACE_URLS = new Set([
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xlink',
  'http://www.topografix.com/GPX/1/1',
  'http://www.opengis.net/kml/2.2',
]);

export function collectRepoExternalLinks(rootDir = ROOT) {
  const dossierPath = path.join(rootDir, 'docs', '962_leek_road_dossier.md');
  const readmePath = path.join(rootDir, 'README.md');
  const designPath = path.join(rootDir, 'DESIGN.md');
  const agentsPath = path.join(rootDir, 'AGENTS.md');
  const overviewDataPath = path.join(rootDir, 'src', 'data', 'overviewData.ts');
  const landingDataPath = path.join(rootDir, 'src', 'data', 'landingData.ts');
  const comparisonPairsIndexPath = path.join(rootDir, 'src', 'data', 'comparisonPairsIndex.ts');
  const overviewSourcesPath = path.join(rootDir, 'src', 'data', 'overviewSources.ts');
  const mapDataPath = path.join(rootDir, 'src', 'data', 'mapData.ts');
  const localStoriesPath = path.join(rootDir, 'src', 'data', 'localStories.ts');
  const sourcesPath = path.join(rootDir, 'src', 'data', 'sources.ts');
  const manifestPath = path.join(rootDir, 'src', 'data', 'imageManifest.json');
  const secondaryLeadsPath = path.join(rootDir, 'src', 'data', 'secondaryLeads.json');
  const secondarySeedsPath = path.join(rootDir, 'scripts', 'research', 'secondary-seeds.json');
  const heroManifestPath = path.join(rootDir, 'src', 'data', 'heroManifest.json');
  const exploreMediaPath = path.join(rootDir, 'src', 'data', 'exploreMedia.json');
  const archivalRecordsPath = path.join(rootDir, 'src', 'data', 'archivalRecords.json');
  const appPath = path.join(rootDir, 'src', 'App.tsx');
  const componentsDir = path.join(rootDir, 'src', 'components');
  const indexHtmlPath = path.join(rootDir, 'index.html');

  const errors = [];
  const externalLinks = [];
  const sourceArchiveRefsByUrl = new Map();

  function addError(message) {
    errors.push(message);
  }

  function validateExternalUrl(rawUrl, location, options = {}) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      addError(`${location}: empty URL`);
      return;
    }
    if (XML_NAMESPACE_URLS.has(trimmed)) {
      return;
    }
    if (/\s/.test(trimmed)) {
      addError(`${location}: URL contains whitespace: "${trimmed}"`);
      return;
    }
    const normalizedForParse = options.normalizeTemplate
      ? trimmed
          .replace(/\{z\}/g, '15')
          .replace(/\{x\}/g, '16188')
          .replace(/\{y\}/g, '10670')
          .replace(/\{s\}/g, 'a')
          .replace(/\$\{[^}]+\}/g, 'placeholder')
      : trimmed;
    let parsed;
    try {
      parsed = new URL(normalizedForParse);
    } catch {
      addError(`${location}: malformed URL "${trimmed}"`);
      return;
    }
    if (parsed.protocol !== 'https:') {
      addError(
        `${location}: external URL must use https: scheme (got "${parsed.protocol}"): ${trimmed}`
      );
      return;
    }
    if (!parsed.hostname?.includes('.')) {
      addError(`${location}: invalid hostname in URL "${trimmed}"`);
      return;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (isDisallowedHostname(hostname)) {
      addError(`${location}: disallowed secondary source domain "${hostname}" in URL "${trimmed}"`);
      return;
    }
    const linkLabel =
      typeof options.linkLabel === 'string' && options.linkLabel.trim()
        ? options.linkLabel.trim()
        : undefined;
    if (
      isExcludedBankruptcyReference(trimmed) ||
      (linkLabel && isExcludedBankruptcyReference(linkLabel))
    ) {
      addError(
        `${location}: excluded personal bankruptcy reference in URL or label ("${trimmed}")`
      );
      return;
    }
    const skipLive =
      Boolean(options.skipLive) ||
      /\{[zxy]\}|\$\{/.test(trimmed) ||
      /\/WMSServer\/?$/i.test(parsed.pathname);
    externalLinks.push({
      url: trimmed,
      hostname,
      location,
      skipLive,
      ...(linkLabel ? { linkLabel } : {}),
    });
  }

  const spaValidators = loadSpaHashValidators(rootDir);

  // 1. Parse docs/962_leek_road_dossier.md, README.md, and DESIGN.md
  const dossierUrlCount = scanMarkdownDocument({
    filePath: dossierPath,
    label: 'docs/962_leek_road_dossier.md',
    validateExternalUrl,
    addError,
    spaValidators,
  });
  let docsUrlCount = 0;
  if (fs.existsSync(readmePath)) {
    docsUrlCount += scanMarkdownDocument({
      filePath: readmePath,
      label: 'README.md',
      validateExternalUrl,
      addError,
      spaValidators,
    });
  }
  if (fs.existsSync(designPath)) {
    docsUrlCount += scanMarkdownDocument({
      filePath: designPath,
      label: 'DESIGN.md',
      validateExternalUrl,
      addError,
      spaValidators,
    });
  }
  if (fs.existsSync(agentsPath)) {
    docsUrlCount += scanMarkdownDocument({
      filePath: agentsPath,
      label: 'AGENTS.md',
      validateExternalUrl,
      addError,
      spaValidators,
    });
  }

  // 2. Parse src/data/overviewData.ts (VIDEOS + all literal URLs) and src/data/archivalRecords.json
  let videoUrlCount = 0;
  let checklistRefCount = 0;
  if (!fs.existsSync(overviewDataPath)) {
    addError('Missing src/data/overviewData.ts');
  } else {
    const content = fs.readFileSync(overviewDataPath, 'utf8');
    const videosMatch = content.match(/export const VIDEOS:\s*VideoLink\[\]\s*=\s*\[([\s\S]*?)\];/);
    const seenVideoUrls = new Set();
    if (!videosMatch) {
      addError('src/data/overviewData.ts: could not locate VIDEOS array');
    } else {
      const videosBlock = videosMatch[1];
      const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
      for (const match of videosBlock.matchAll(urlPropRegex)) {
        videoUrlCount += 1;
        seenVideoUrls.add(match[1].trim());
        validateExternalUrl(match[1], `src/data/overviewData.ts (VIDEOS[${videoUrlCount - 1}])`);
      }
      if (videoUrlCount === 0) {
        addError('src/data/overviewData.ts: VIDEOS array contains no url entries');
      }
    }

    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned && !seenVideoUrls.has(cleaned)) {
          validateExternalUrl(cleaned, `src/data/overviewData.ts:${idx + 1}`);
        }
      }
    });
  }

  // 2a. Parse src/data/landingData.ts (FEATURED_VIDEOS + all literal URLs) and src/data/comparisonPairsIndex.ts
  if (fs.existsSync(landingDataPath)) {
    const landingContent = fs.readFileSync(landingDataPath, 'utf8');
    const seenLandingUrls = new Set();
    const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
    let landingUrlIdx = 0;
    for (const match of landingContent.matchAll(urlPropRegex)) {
      seenLandingUrls.add(match[1].trim());
      validateExternalUrl(match[1], `src/data/landingData.ts (url[${landingUrlIdx}])`);
      landingUrlIdx += 1;
    }
    const landingLines = landingContent.split(/\r?\n/);
    landingLines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned && !seenLandingUrls.has(cleaned)) {
          validateExternalUrl(cleaned, `src/data/landingData.ts:${idx + 1}`);
        }
      }
    });
  }
  if (fs.existsSync(comparisonPairsIndexPath)) {
    const cmpIndexContent = fs.readFileSync(comparisonPairsIndexPath, 'utf8');
    const cmpIndexLines = cmpIndexContent.split(/\r?\n/);
    cmpIndexLines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned) {
          validateExternalUrl(cleaned, `src/data/comparisonPairsIndex.ts:${idx + 1}`);
        }
      }
    });
  }

  // 2b. Parse src/data/overviewSources.ts (URLs + archiveRef mappings + Gazette metadata)
  let sourceUrlCount = 0;
  const gazetteMetaByUrl = new Map();
  const GAZETTE_MONTH_MAP = {
    january: '01',
    jan: '01',
    february: '02',
    feb: '02',
    march: '03',
    mar: '03',
    april: '04',
    apr: '04',
    may: '05',
    june: '06',
    jun: '06',
    july: '07',
    jul: '07',
    august: '08',
    aug: '08',
    september: '09',
    sept: '09',
    sep: '09',
    october: '10',
    oct: '10',
    november: '11',
    nov: '11',
    december: '12',
    dec: '12',
  };
  const GAZETTE_STOPWORDS = new Set([
    'london',
    'edinburgh',
    'belfast',
    'gazette',
    'issue',
    'issues',
    'page',
    'pages',
    'supplement',
    'notice',
    'notices',
    'archive',
    'official',
    'record',
    'records',
    'entry',
    'entries',
    'from',
    'with',
    'that',
    'this',
    'near',
    'over',
    'into',
    'under',
    'about',
    'between',
    'staffordshire',
    'england',
    'wales',
    'britain',
    'british',
    'united',
    'kingdom',
    'january',
    'february',
    'march',
    'april',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ]);
  function extractGazetteDateFromText(text) {
    const s = String(text ?? '');
    const isoMatch = s.match(/\b((?:1[6-9]|20)\d{2}-\d{2}-\d{2})\b/);
    if (isoMatch) return isoMatch[1];
    const dmyMatch = s.match(
      /\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+((?:1[6-9]|20)\d{2})\b/i
    );
    if (dmyMatch) {
      const day = dmyMatch[1].padStart(2, '0');
      const month = GAZETTE_MONTH_MAP[dmyMatch[2].toLowerCase()];
      const year = dmyMatch[3];
      if (month) return `${year}-${month}-${day}`;
    }
    return null;
  }
  function extractGazetteKeywordsFromText(text) {
    const cleaned = String(text ?? '')
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/[^A-Za-z0-9\s'-]/g, ' ');
    const tokens = [];
    for (const rawTok of cleaned.split(/\s+/)) {
      const tok = rawTok.replace(/^['-]+|['-]+$/g, '');
      if (tok.length < 4) continue;
      if (/^\d+$/.test(tok)) continue;
      const lower = tok.toLowerCase();
      if (GAZETTE_STOPWORDS.has(lower)) continue;
      if (!tokens.includes(tok)) tokens.push(tok);
      if (tokens.length >= 6) break;
    }
    return tokens;
  }
  function recordGazetteMeta(url, text) {
    if (!url || !text) return;
    let host = '';
    let canonicalKey;
    try {
      const u = new URL(String(url).trim());
      host = u.hostname.replace(/^www\./, '').toLowerCase();
      canonicalKey = canonicalizeUrl(url);
    } catch {
      return;
    }
    if (host !== 'thegazette.co.uk') return;
    const expectedDate = extractGazetteDateFromText(text);
    const expectedKeywords = extractGazetteKeywordsFromText(text);
    if (!expectedDate && expectedKeywords.length === 0) return;
    const existing = gazetteMetaByUrl.get(canonicalKey) ?? {
      expectedDate: null,
      expectedKeywords: [],
    };
    if (!existing.expectedDate && expectedDate) {
      existing.expectedDate = expectedDate;
    }
    for (const kw of expectedKeywords) {
      if (!existing.expectedKeywords.includes(kw)) {
        existing.expectedKeywords.push(kw);
      }
    }
    gazetteMetaByUrl.set(canonicalKey, existing);
  }
  function scanSourceRegistryFile(filePath, fileLabel, { required = false } = {}) {
    if (!fs.existsSync(filePath)) {
      if (required) addError(`Missing ${fileLabel}`);
      return;
    }
    const content = readSourcesRegistryContent(filePath);
    const lines = content.split(/\r?\n/);
    const urlPropRegex = /\burl\s*:\s*['"`]([^'"`]*)['"`]/g;
    lines.forEach((line, idx) => {
      const seenOnLine = new Set();
      for (const match of line.matchAll(urlPropRegex)) {
        const candidate = match[1].trim();
        seenOnLine.add(candidate);
        sourceUrlCount += 1;
        validateExternalUrl(candidate, `${fileLabel}:${idx + 1}`);
      }
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const candidate = stripTrailingUrlPunctuation(match[0]);
        if (candidate && !seenOnLine.has(candidate)) {
          seenOnLine.add(candidate);
          sourceUrlCount += 1;
          validateExternalUrl(candidate, `${fileLabel}:${idx + 1}`);
        }
      }
    });

    const parsed = parseSourcesContent(content, fileLabel);
    for (const meta of parsed.entries.values()) {
      if (meta?.url && meta?.label) {
        recordGazetteMeta(meta.url, meta.label);
      }
    }
    for (const [urlKey, refs] of parsed.archiveRefsByUrl.entries()) {
      let canonicalKey;
      try {
        canonicalKey = canonicalizeUrl(urlKey);
      } catch {
        canonicalKey = String(urlKey).trim();
      }
      const existing = sourceArchiveRefsByUrl.get(canonicalKey) ?? [];
      existing.push(...refs);
      sourceArchiveRefsByUrl.set(canonicalKey, existing);
    }
  }

  scanSourceRegistryFile(overviewSourcesPath, 'src/data/overviewSources.ts');

  // 2c. Parse src/data/mapData.ts (tile templates, WMS URLs, deep-link builders) and src/data/localStories.ts
  let mapUrlCount = 0;
  if (fs.existsSync(mapDataPath)) {
    const content = fs.readFileSync(mapDataPath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned) {
          mapUrlCount += 1;
          validateExternalUrl(cleaned, `src/data/mapData.ts:${idx + 1}`, {
            normalizeTemplate: true,
          });
        }
      }
    });
    const sobiLoopMatch = content.match(
      /Array\.from\(\{\s*length:\s*(\d+)\s*\}[\s\S]{0,250}?const\s+itemId\s*=\s*(\d+)\s*\+\s*i;[\s\S]{0,400}?scanUrl:\s*`(https:\/\/[^`\s$]+)\$\{itemId\}`/
    );
    if (sobiLoopMatch) {
      const count = Number(sobiLoopMatch[1]);
      const baseId = Number(sobiLoopMatch[2]);
      const urlPrefix = sobiLoopMatch[3];
      for (let i = 0; i < count; i += 1) {
        const concreteId = baseId + i;
        mapUrlCount += 1;
        validateExternalUrl(
          `${urlPrefix}${concreteId}`,
          `src/data/mapData.ts (BGS_BOREHOLES SOBI itemId ${concreteId})`
        );
      }
    }
  }
  if (fs.existsSync(localStoriesPath)) {
    const content = fs.readFileSync(localStoriesPath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned) {
          validateExternalUrl(cleaned, `src/data/localStories.ts:${idx + 1}`);
        }
      }
    });
  }

  if (!fs.existsSync(archivalRecordsPath)) {
    addError('Missing src/data/archivalRecords.json');
  } else {
    try {
      const dataset = JSON.parse(fs.readFileSync(archivalRecordsPath, 'utf8'));
      const archives = Array.isArray(dataset.archives) ? dataset.archives : [];
      archives.forEach((item, idx) => {
        checklistRefCount += 1;
        const refValue = String(item?.archiveReference ?? '').trim();
        if (!refValue) {
          addError(
            `src/data/archivalRecords.json (archives[${idx}]): empty archiveReference string`
          );
        }
        if (item?.sourceUrl) {
          validateExternalUrl(
            item.sourceUrl,
            `src/data/archivalRecords.json (archives[${idx}].sourceUrl)`
          );
        }
      });
      if (checklistRefCount === 0) {
        addError('src/data/archivalRecords.json: archives array contains no reference entries');
      }
      const transcriptions = Array.isArray(dataset.transcriptions) ? dataset.transcriptions : [];
      transcriptions.forEach((rec, idx) => {
        if (rec?.sourceUrl) {
          validateExternalUrl(
            rec.sourceUrl,
            `src/data/archivalRecords.json (transcriptions[${idx}].sourceUrl)`
          );
        }
      });
      const followUps = Array.isArray(dataset.followUpTasks) ? dataset.followUpTasks : [];
      followUps.forEach((task, idx) => {
        if (task?.sourceUrl) {
          validateExternalUrl(
            task.sourceUrl,
            `src/data/archivalRecords.json (followUpTasks[${idx}].sourceUrl)`
          );
        }
      });
    } catch (err) {
      addError(`Failed to parse src/data/archivalRecords.json: ${err.message}`);
    }
  }

  // 3. Parse src/data/sources.ts for external URLs & archiveRef mappings
  scanSourceRegistryFile(sourcesPath, 'src/data/sources.ts', { required: true });

  // 4. Parse src/data/imageManifest.json and src/data/commonsSources.json
  let manifestUrlCount = 0;
  if (!fs.existsSync(manifestPath)) {
    addError('Missing src/data/imageManifest.json');
  } else {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (Array.isArray(manifest)) {
        manifest.forEach((entry, idx) => {
          if (entry?.sourceUrl) {
            manifestUrlCount += 1;
            validateExternalUrl(entry.sourceUrl, `src/data/imageManifest.json[${idx}].sourceUrl`);
          }
          if (entry?.licenseUrl) {
            manifestUrlCount += 1;
            validateExternalUrl(entry.licenseUrl, `src/data/imageManifest.json[${idx}].licenseUrl`);
          }
        });
      }
    } catch (err) {
      addError(`Failed to parse src/data/imageManifest.json: ${err.message}`);
    }
  }

  for (const catalog of MEDIA_CATALOGS) {
    try {
      const { exists, entries } = loadMediaCatalog(catalog, rootDir);
      if (!exists || !Array.isArray(entries)) continue;
      entries.forEach((entry, idx) => {
        for (const urlField of catalog.urlFields) {
          if (entry?.[urlField]) {
            validateExternalUrl(entry[urlField], `${catalog.relativePath}[${idx}].${urlField}`);
          }
        }
      });
    } catch (err) {
      addError(`Failed to parse ${catalog.relativePath}: ${err.message}`);
    }
  }

  for (const [label, jsonPath] of [
    ['src/data/heroManifest.json', heroManifestPath],
    ['src/data/exploreMedia.json', exploreMediaPath],
  ]) {
    if (!fs.existsSync(jsonPath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const walkUrls = (val, loc) => {
        if (typeof val === 'string') {
          if (/^https?:\/\//i.test(val.trim())) {
            manifestUrlCount += 1;
            validateExternalUrl(val, loc);
          }
        } else if (Array.isArray(val)) {
          val.forEach((item, idx) => {
            walkUrls(item, `${loc}[${idx}]`);
          });
        } else if (val && typeof val === 'object') {
          for (const [key, child] of Object.entries(val)) {
            walkUrls(child, `${loc}.${key}`);
          }
        }
      };
      walkUrls(parsed, label);
    } catch (err) {
      addError(`Failed to parse ${label}: ${err.message}`);
    }
  }

  if (fs.existsSync(secondaryLeadsPath)) {
    try {
      const secondaryData = JSON.parse(fs.readFileSync(secondaryLeadsPath, 'utf8'));
      const leads = Array.isArray(secondaryData?.leads) ? secondaryData.leads : [];
      leads.forEach((lead, idx) => {
        if (lead?.sourceUrl) {
          validateExternalUrl(
            lead.sourceUrl,
            `src/data/secondaryLeads.json[${idx}] (${lead.id ?? 'unknown'}).sourceUrl`
          );
        }
      });
    } catch (err) {
      addError(`Failed to parse src/data/secondaryLeads.json: ${err.message}`);
    }
  }

  if (fs.existsSync(secondarySeedsPath)) {
    try {
      const seedsData = JSON.parse(fs.readFileSync(secondarySeedsPath, 'utf8'));
      const seeds = Array.isArray(seedsData?.seeds) ? seedsData.seeds : [];
      seeds.forEach((seed, idx) => {
        if (seed?.url) {
          validateExternalUrl(
            seed.url,
            `scripts/research/secondary-seeds.json[${idx}] (${seed.id ?? 'unknown'}).url`
          );
        }
      });
    } catch (err) {
      addError(`Failed to parse scripts/research/secondary-seeds.json: ${err.message}`);
    }
  }

  // 4b. Dynamically discover and scan remaining non-test, non-schema modules in src/data/
  const alreadyScannedDataLabels = new Set([
    'src/data/overviewData.ts',
    'src/data/landingData.ts',
    'src/data/comparisonPairsIndex.ts',
    'src/data/comparisonFileMatchIndex.ts',
    'src/data/overviewSources.ts',
    'src/data/mapData.ts',
    'src/data/localStories.ts',
    'src/data/sources.ts',
    'src/data/sourcesCore.ts',
    'src/data/sourcesNational.ts',
    'src/data/sourcesMedia.ts',
    'src/data/archiveSearchCoreIndex.json',
    'src/data/archiveSearchResearchIndex.json',
    'src/data/sourcesSummaryIndex.json',
    'src/data/comparisonPlatesIndex.json',
    'src/data/mapPlatesIndex.json',
    'src/data/storyPlatesIndex.json',
    'src/data/timelinePlatesIndex.json',
    'src/data/timelineSpatialPlatesIndex.json',
    'src/data/imageManifest.json',
    'src/data/heroManifest.json',
    'src/data/exploreMedia.json',
    'src/data/archivalRecords.json',
    'src/data/secondaryLeads.json',
    ...MEDIA_CATALOGS.map((c) => c.relativePath),
  ]);
  const dataDir = path.join(rootDir, 'src', 'data');
  for (const [label, filePath] of collectDynamicDataFiles(dataDir, 'src/data')) {
    if (alreadyScannedDataLabels.has(label)) continue;
    if (label.endsWith('.json')) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const walkJson = (val, loc) => {
          if (typeof val === 'string') {
            for (const match of val.matchAll(/\bhttps?:\/\/[^\s'"`<>]+/gi)) {
              const cleaned = stripTrailingUrlPunctuation(match[0]);
              if (cleaned) validateExternalUrl(cleaned, loc);
            }
          } else if (Array.isArray(val)) {
            val.forEach((item, idx) => {
              walkJson(item, `${loc}[${idx}]`);
            });
          } else if (val && typeof val === 'object') {
            for (const [key, child] of Object.entries(val)) {
              walkJson(child, `${loc}.${key}`);
            }
          }
        };
        walkJson(parsed, label);
      } catch (err) {
        addError(`Failed to parse ${label}: ${err.message}`);
      }
    } else {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        for (const match of line.matchAll(SHARED_URL_REGEX)) {
          const cleaned = stripTrailingUrlPunctuation(match[0]);
          if (cleaned) {
            validateExternalUrl(cleaned, `${label}:${idx + 1}`, { normalizeTemplate: true });
          }
        }
      });
    }
  }

  // 5. Parse src/App.tsx and non-test src/{components,utils,contexts,hooks}/ for external links
  const utilsDir = path.join(rootDir, 'src', 'utils');
  const contextsDir = path.join(rootDir, 'src', 'contexts');
  const hooksDir = path.join(rootDir, 'src', 'hooks');
  const appAndComponentTargets = [
    ['src/App.tsx', appPath],
    ...collectNonTestTsFiles(componentsDir, 'src/components'),
    ...collectNonTestTsFiles(utilsDir, 'src/utils'),
    ...collectNonTestTsFiles(contextsDir, 'src/contexts'),
    ...collectNonTestTsFiles(hooksDir, 'src/hooks'),
  ];
  for (const [label, filePath] of appAndComponentTargets) {
    if (!fs.existsSync(filePath)) {
      if (label === 'src/App.tsx') addError('Missing src/App.tsx');
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const match of line.matchAll(SHARED_URL_REGEX)) {
        const cleaned = stripTrailingUrlPunctuation(match[0]);
        if (cleaned) {
          validateExternalUrl(cleaned, `${label}:${idx + 1}`, { normalizeTemplate: true });
        }
      }
    });
  }

  // 6. Parse index.html for any external <link href="...">
  let indexHtmlUrlCount = 0;
  if (!fs.existsSync(indexHtmlPath)) {
    addError('Missing index.html');
  } else {
    const content = fs.readFileSync(indexHtmlPath, 'utf8');
    const linkHrefRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
    for (const match of content.matchAll(linkHrefRegex)) {
      const href = match[1].trim();
      if (/^https?:\/\//i.test(href) || href.startsWith('//')) {
        indexHtmlUrlCount += 1;
        const isOriginHint = /\brel\s*=\s*["'](?:dns-prefetch|preconnect)["']/i.test(match[0]);
        validateExternalUrl(href, 'index.html', { skipLive: isOriginHint });
      }
    }
  }

  // 6b. Scan public UI files under src/ for leaked #private/962 or ?view=private-962 links
  scanPublicUiForPrivateRouteLeaks(rootDir, addError);

  // Enrich thegazette.co.uk entries with expectedDate and expectedKeywords for probeGazetteUrl
  for (const item of externalLinks) {
    const bareHost = String(item.hostname ?? '')
      .replace(/^www\./, '')
      .toLowerCase();
    if (bareHost !== 'thegazette.co.uk') continue;
    let canonicalKey;
    try {
      canonicalKey = canonicalizeUrl(item.url);
    } catch {
      canonicalKey = String(item.url).trim();
    }
    const sourceMeta = gazetteMetaByUrl.get(canonicalKey);
    const labelDate = item.linkLabel ? extractGazetteDateFromText(item.linkLabel) : null;
    const labelKeywords = item.linkLabel ? extractGazetteKeywordsFromText(item.linkLabel) : [];
    const expectedDate = sourceMeta?.expectedDate ?? labelDate;
    const mergedKeywords = [
      ...new Set([...(sourceMeta?.expectedKeywords ?? []), ...labelKeywords]),
    ];
    if (expectedDate) {
      item.expectedDate = expectedDate;
    }
    if (mergedKeywords.length > 0) {
      item.expectedKeywords = mergedKeywords;
    }
  }

  return {
    errors,
    externalLinks,
    sourceArchiveRefsByUrl,
    counts: {
      dossierUrlCount,
      docsUrlCount,
      mapUrlCount,
      sourceUrlCount,
      manifestUrlCount,
      videoUrlCount,
      indexHtmlUrlCount,
      checklistRefCount,
    },
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function citableRefMatchesArchiveRef(citableReference, archiveRef) {
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const c = norm(citableReference);
  const a = norm(archiveRef);
  if (!c) return false;
  if (a.includes(c)) return true;
  const parts = c.split('/');
  if (parts.length >= 3) {
    const seriesPrefix = parts.slice(0, -1).join('/');
    const leaf = parts[parts.length - 1];
    if (a.includes(seriesPrefix) && a.includes(`/${leaf}`)) {
      return true;
    }
  }
  return false;
}

/**
 * Extracts specific slash-delimited archival call numbers from a Markdown link label
 * (e.g. "BT 31/3216/18760", "D3272/1/21/1/126", "YHL/PO/PU/1/1792/32G3n229") while
 * ignoring generic or series-level labels (e.g. "Staffs RO D4452", "1880 Act").
 */
export function extractTnaReferenceTokensFromLabel(label) {
  const cleaned = String(label ?? '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  const matches = [];
  const tokenRegex =
    /\b(?:[A-Z]{1,4}\s+\d+\/\d+(?:\/[A-Za-z0-9-]+)*|[A-Z][A-Za-z0-9()]*\/[A-Za-z0-9.-]+(?:\/[A-Za-z0-9.-]+)+)\b/g;
  for (const m of cleaned.matchAll(tokenRegex)) {
    const token = m[0].trim();
    if (token && !matches.includes(token)) {
      matches.push(token);
    }
  }
  return matches;
}

export async function probeTnaDiscoveryUrl(
  item,
  recordId,
  sourceArchiveRefsByUrl,
  circuitBreaker,
  options = {}
) {
  const {
    apiBaseUrl = 'https://discovery.nationalarchives.gov.uk/API/records/v1/details',
    timeoutMs = REQUEST_TIMEOUT_MS,
    baseDelayMs = 500,
    fetchImpl = globalThis.fetch,
    lookup,
    sleepFn = sleep,
    tnaCache = new Map(),
    maxResponseBytes = DEFAULT_MAX_JSON_BYTES,
  } = options;
  if (isExcludedTnaId(recordId)) {
    return {
      ok: false,
      status: 200,
      error: `TNA Discovery ${recordId} is on the excluded out-of-county TNA ID blocklist`,
    };
  }
  const apiUrl = `${apiBaseUrl}/${recordId}`;
  const headers = {
    'user-agent':
      '962-leek-road-history-link-checker/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
    accept: 'application/json',
  };
  try {
    let data;
    let status = 200;
    if (tnaCache.has(recordId)) {
      data = tnaCache.get(recordId);
    } else {
      const res = await fetchWithGuard(
        apiUrl,
        { method: 'GET', headers },
        {
          timeoutMs,
          maxRetries: 2,
          baseDelayMs,
          circuitBreaker,
          fetchImpl,
          ...(lookup ? { lookup } : {}),
          sleep: sleepFn,
        }
      );
      status = res.status;
      if (status === 204) {
        await drainResponseBody(res);
        return {
          ok: false,
          status: 204,
          error: `TNA API returned HTTP 204 No Content for ${recordId} (${apiUrl})`,
        };
      }
      if (!res.ok) {
        await drainResponseBody(res);
        return { ok: false, status: res.status, error: `TNA API HTTP ${res.status} (${apiUrl})` };
      }
      const rawText = (await readBoundedResponseText(res, maxResponseBytes)).trim();
      if (!rawText) {
        return {
          ok: false,
          status,
          error: `TNA API returned empty response body for ${recordId} (${apiUrl})`,
        };
      }
      data = JSON.parse(rawText);
      tnaCache.set(recordId, data);
    }
    const citableRef = String(data?.citableReference || '').trim();
    if (!citableRef) {
      return {
        ok: false,
        status,
        error: `TNA API returned empty citableReference for ${recordId}`,
      };
    }
    let lookupKey = item?.canonicalUrl;
    if (!lookupKey && item?.url) {
      try {
        lookupKey = canonicalizeUrl(item.url);
      } catch {
        lookupKey = String(item.url).trim();
      }
    }
    const declaredRefs =
      (lookupKey ? sourceArchiveRefsByUrl.get(lookupKey) : undefined) ??
      sourceArchiveRefsByUrl.get(item?.url) ??
      [];
    for (const declared of declaredRefs) {
      if (!citableRefMatchesArchiveRef(citableRef, declared)) {
        return {
          ok: false,
          status,
          error: `TNA Discovery ${recordId} citableReference "${citableRef}" does not match declared archiveRef "${declared}"`,
        };
      }
    }
    const linkLabels = Array.isArray(item?.linkLabels)
      ? item.linkLabels
      : item?.linkLabel
        ? [item.linkLabel]
        : [];
    for (const label of linkLabels) {
      const tokens = extractTnaReferenceTokensFromLabel(label);
      for (const token of tokens) {
        if (!citableRefMatchesArchiveRef(citableRef, token)) {
          return {
            ok: false,
            status,
            error: `TNA Discovery ${recordId} citableReference "${citableRef}" does not match markdown label "${token}"`,
          };
        }
      }
    }
    // Check direct metadata and parent hierarchy for out-of-county homonyms
    const directText = `${data?.title ?? ''} ${data?.scopeContent?.description ?? ''}`;
    if (isExcludedHomonym(directText)) {
      return {
        ok: false,
        status,
        error: `TNA Discovery ${recordId} matches excluded out-of-county homonym in record metadata`,
      };
    }
    if (data?.parentId) {
      const hierarchy = await resolveTnaRecordHierarchy(recordId, {
        detailsBaseUrl: apiBaseUrl,
        cache: tnaCache,
        cacheDir: null,
        fetchImpl,
        ...(lookup ? { lookup } : {}),
        timeoutMs,
        circuitBreaker,
        sleep: sleepFn,
      });
      if (hierarchy.excludedHomonym) {
        return {
          ok: false,
          status,
          error: `TNA Discovery ${recordId} sits under an excluded county hierarchy (${hierarchy.parentChainText})`,
        };
      }
    }
    return { ok: true, status };
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    return { ok: false, status: 0, error: `TNA API error: ${err.message}` };
  }
}

export async function probeUrl(url, circuitBreaker, options = {}) {
  const {
    timeoutMs = REQUEST_TIMEOUT_MS,
    baseDelayMs = 500,
    fetchImpl = globalThis.fetch,
    lookup,
    sleepFn = sleep,
  } = options;
  const headers = {
    'user-agent':
      '962-leek-road-history-link-checker/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
    accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  };
  const validateUrl = (candidateUrl, parsed) => {
    if (isDisallowedHostname(parsed.hostname) || isDisallowedUrl(candidateUrl)) {
      throw new OutboundUrlError(`Disallowed redirect/target domain "${parsed.hostname}"`, {
        code: 'DISALLOWED_HOST',
        url: candidateUrl,
      });
    }
  };

  let headThrew = false;
  try {
    const headRes = await fetchWithGuard(
      url,
      { method: 'HEAD', headers },
      {
        timeoutMs,
        maxRetries: 2,
        baseDelayMs,
        circuitBreaker,
        fetchImpl,
        ...(lookup ? { lookup } : {}),
        validateUrl,
        sleep: sleepFn,
      }
    );
    await drainResponseBody(headRes);
    if (headRes.ok) {
      return { ok: true, status: headRes.status };
    }
    if (TRANSIENT_STATUSES.has(headRes.status)) {
      return { ok: false, status: headRes.status };
    }
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    if (err instanceof OutboundUrlError) {
      return { ok: false, status: 0, error: err.message };
    }
    headThrew = true;
    // Fall through to single GET fallback attempt
  }

  try {
    const getRes = await fetchWithGuard(
      url,
      { method: 'GET', headers },
      {
        timeoutMs,
        maxRetries: headThrew ? 0 : 2,
        baseDelayMs,
        circuitBreaker,
        fetchImpl,
        ...(lookup ? { lookup } : {}),
        validateUrl,
        sleep: sleepFn,
      }
    );
    await drainResponseBody(getRes);
    return { ok: getRes.ok, status: getRes.status };
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    return { ok: false, status: 0, error: err.message };
  }
}

export async function runTnaQueue(
  tnaToCheck,
  sourceArchiveRefsByUrl,
  circuitBreaker,
  options = {}
) {
  const { tnaDelayMs = TNA_RATE_LIMIT_DELAY_MS, sleepFn = sleep, probeOptions = {} } = options;
  const sharedTnaCache = probeOptions.tnaCache ?? new Map();
  const sharedProbeOptions = { ...probeOptions, tnaCache: sharedTnaCache };
  const results = [];
  let rateLimitReason = null;
  for (let i = 0; i < tnaToCheck.length; i += 1) {
    const { item, recordId } = tnaToCheck[i];
    if (rateLimitReason) {
      results.push({
        item,
        result: { ok: false, status: 429, rateLimited: true, error: rateLimitReason },
      });
      continue;
    }
    if (i > 0 && tnaDelayMs > 0) {
      await sleepFn(tnaDelayMs);
    }
    try {
      const result = await probeTnaDiscoveryUrl(
        item,
        recordId,
        sourceArchiveRefsByUrl,
        circuitBreaker,
        sharedProbeOptions
      );
      if (result.status === 429 && circuitBreaker?.isOpen) {
        rateLimitReason =
          circuitBreaker.reason || 'TNA Discovery rate-limited (HTTP 429); skipping remaining URLs';
        console.warn(`Warning: ${rateLimitReason}`);
        results.push({ item, result: { ...result, rateLimited: true } });
      } else {
        results.push({ item, result });
      }
    } catch (err) {
      if (err?.code === 'CIRCUIT_OPEN') {
        rateLimitReason = err.message;
        console.warn(`Warning: ${rateLimitReason}`);
        results.push({
          item,
          result: { ok: false, status: 429, rateLimited: true, error: rateLimitReason },
        });
      } else {
        throw err;
      }
    }
  }
  return results;
}

function getHostKey(item, targetUrl) {
  if (typeof item?.hostname === 'string' && item.hostname.trim()) {
    return item.hostname.trim().toLowerCase();
  }
  try {
    return new URL(targetUrl).hostname.toLowerCase();
  } catch {
    return '__unknown__';
  }
}

export const ALLOWLIST_SOFT_SKIP_STATUSES = new Set([202, 403, 405, 503]);
export const ALLOWLIST_TRANSIENT_SKIP_STATUSES = new Set([0, 500, 502, 503, 504]);

function normalizeIsoDateString(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toISOString().slice(0, 10);
}

function extractGazettePublicationDates(data) {
  const dates = new Set();
  const add = (val) => {
    const iso = normalizeIsoDateString(val);
    if (iso) dates.add(iso);
  };
  add(data?.published);
  add(data?.updated);
  add(data?.['f:publication-date']);
  if (Array.isArray(data?.entry)) {
    for (const entry of data.entry) {
      add(entry?.published);
      add(entry?.updated);
      add(entry?.['f:publication-date']);
    }
  }
  return dates;
}

function extractGazetteHtmlDates(html) {
  const dates = new Set();
  for (const match of String(html ?? '').matchAll(/<time\b[^>]*\bdatetime=["']([^"']+)["']/gi)) {
    const iso = normalizeIsoDateString(match[1]);
    if (iso) dates.add(iso);
  }
  return dates;
}

/**
 * Historical scanned London Gazette pages (/issue/<N>/page/<P>/data.json and
 * /issue/<N>/supplement/<P>/data.json) return a links-only JSON manifest
 * (`{ links: { link: [...] } }`) with no notice text or OCR content.
 */
export function isGazetteLinksOnlyManifest(data) {
  if (!data || typeof data !== 'object') return false;
  const hasNoticeFields =
    data.entry !== undefined ||
    typeof data.title === 'string' ||
    typeof data.content === 'string' ||
    typeof data.summary === 'string' ||
    data['f:notice-code'] !== undefined;
  if (hasNoticeFields) return false;
  return Boolean(data.links && typeof data.links === 'object');
}

function validateGazetteLinksManifest(data, rawUrl) {
  const rawLinks = data?.links?.link;
  const linkList = Array.isArray(rawLinks) ? rawLinks : rawLinks ? [rawLinks] : [];
  if (linkList.length === 0) {
    return 'Gazette links manifest contains no link entries';
  }
  let expectedPath = '';
  try {
    expectedPath = new URL(rawUrl).pathname
      .replace(/\/data\.json\/?$/i, '')
      .replace(/\/+$/, '')
      .toLowerCase();
  } catch {
    expectedPath = '';
  }
  const hasMatchingLink = linkList.some((entry) => {
    const href = String(entry?.['@href'] ?? entry?.href ?? '').trim();
    const rel = String(entry?.['@rel'] ?? entry?.rel ?? '').toLowerCase();
    if (!href) return false;
    if (!expectedPath) return rel === 'self' || rel === 'alternate';
    try {
      const hrefPath = new URL(href).pathname
        .replace(/\/data\.pdf\/?$/i, '')
        .replace(/\/+$/, '')
        .toLowerCase();
      return hrefPath === expectedPath && (rel === 'self' || rel === 'alternate');
    } catch {
      return false;
    }
  });
  if (!hasMatchingLink) {
    return `Gazette links manifest does not reference requested page "${expectedPath || rawUrl}"`;
  }
  return null;
}

export async function probeGazetteUrl(item, circuitBreaker, options = {}) {
  const {
    timeoutMs = REQUEST_TIMEOUT_MS,
    baseDelayMs = 500,
    fetchImpl = globalThis.fetch,
    lookup,
    sleepFn = sleep,
    expectedKeywords = item?.expectedKeywords,
    expectedDate = item?.expectedDate,
    maxResponseBytes = DEFAULT_MAX_JSON_BYTES,
  } = options;
  const rawUrl = String(item?.canonicalUrl ?? item?.url ?? '').trim();
  if (isExcludedBankruptcyReference(rawUrl)) {
    return {
      ok: false,
      status: 200,
      error: `Gazette URL matches excluded personal bankruptcy reference (${rawUrl})`,
    };
  }
  const isNoticeUrl = /\/notice\/\d+(?:\/data\.json)?\/?$/i.test(rawUrl);
  const canonicalNoticeHtmlUrl = rawUrl.replace(/\/data\.json\/?$/i, '').replace(/\/+$/, '');
  const apiUrl = /\/data\.json\/?$/i.test(rawUrl)
    ? rawUrl.replace(/\/+$/, '')
    : `${rawUrl.replace(/\/+$/, '')}/data.json`;
  const headers = {
    'user-agent':
      '962-leek-road-history-link-checker/1.0 (+https://github.com/bd94fd/962-leek-road-history)',
    accept: 'application/json',
  };
  try {
    const res = await fetchWithGuard(
      apiUrl,
      { method: 'GET', headers },
      {
        timeoutMs,
        maxRetries: 2,
        baseDelayMs,
        circuitBreaker,
        fetchImpl,
        ...(lookup ? { lookup } : {}),
        sleep: sleepFn,
      }
    );
    if (res.status === 204) {
      await drainResponseBody(res);
      return {
        ok: false,
        status: 204,
        error: `Gazette JSON API returned HTTP 204 No Content (${apiUrl})`,
      };
    }
    // Modern /notice/<id>/data.json endpoints can return HTTP 500 on The Gazette even when
    // the canonical /notice/<id> HTML page is live with full notice text and publication date.
    if (
      !res.ok &&
      isNoticeUrl &&
      (res.status === 500 || res.status === 406 || res.status === 501)
    ) {
      await drainResponseBody(res);
      const htmlRes = await fetchWithGuard(
        canonicalNoticeHtmlUrl,
        {
          method: 'GET',
          headers: {
            'user-agent': headers['user-agent'],
            accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
          },
        },
        {
          timeoutMs,
          maxRetries: 2,
          baseDelayMs,
          circuitBreaker,
          fetchImpl,
          ...(lookup ? { lookup } : {}),
          sleep: sleepFn,
        }
      );
      if (!htmlRes.ok) {
        await drainResponseBody(htmlRes);
        return {
          ok: false,
          status: htmlRes.status,
          error: `Gazette notice HTML fallback HTTP ${htmlRes.status} (${canonicalNoticeHtmlUrl})`,
        };
      }
      const htmlText = (await readBoundedResponseText(htmlRes, maxResponseBytes)).trim();
      if (!htmlText) {
        return {
          ok: false,
          status: htmlRes.status,
          error: `Gazette notice HTML fallback returned empty body (${canonicalNoticeHtmlUrl})`,
        };
      }
      const visibleText = htmlText
        .replace(
          /<(?:script|style|nav|header|footer)\b[\s\S]*?<\/(?:script|style|nav|header|footer)>/gi,
          ' '
        )
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const isCorporateInsolvency = /Notice category:\s*Corporate Insolvency\b/i.test(visibleText);
      if (!isCorporateInsolvency && isExcludedBankruptcyReference(visibleText)) {
        return {
          ok: false,
          status: htmlRes.status,
          error: `Gazette notice HTML matches excluded personal bankruptcy reference (${canonicalNoticeHtmlUrl})`,
        };
      }
      if (expectedDate) {
        const expectedIso = normalizeIsoDateString(expectedDate);
        const foundDates = extractGazetteHtmlDates(htmlText);
        if (expectedIso && foundDates.size > 0 && !foundDates.has(expectedIso)) {
          return {
            ok: false,
            status: htmlRes.status,
            error: `Gazette publication date mismatch: expected ${expectedIso}, got [${[...foundDates].join(', ')}] (${canonicalNoticeHtmlUrl})`,
          };
        }
      }
      if (Array.isArray(expectedKeywords) && expectedKeywords.length > 0) {
        const lower = htmlText.toLowerCase();
        const matched = expectedKeywords.some((kw) => lower.includes(String(kw).toLowerCase()));
        if (!matched) {
          return {
            ok: false,
            status: htmlRes.status,
            error: `Gazette notice HTML did not match any expected subject keyword [${expectedKeywords.join(', ')}] (${canonicalNoticeHtmlUrl})`,
          };
        }
      }
      return { ok: true, status: htmlRes.status };
    }
    if (!res.ok) {
      await drainResponseBody(res);
      return {
        ok: false,
        status: res.status,
        error: `Gazette JSON API HTTP ${res.status} (${apiUrl})`,
      };
    }
    let data;
    if (
      (res.body && typeof res.body.getReader === 'function') ||
      typeof res.arrayBuffer === 'function' ||
      typeof res.text === 'function'
    ) {
      const rawText = (await readBoundedResponseText(res, maxResponseBytes)).trim();
      if (!rawText) {
        return {
          ok: false,
          status: res.status,
          error: `Gazette JSON API returned empty body (${apiUrl})`,
        };
      }
      data = JSON.parse(rawText);
    } else {
      data = await res.json();
    }
    if (!data || typeof data !== 'object') {
      return {
        ok: false,
        status: res.status,
        error: `Gazette JSON API returned non-object payload (${apiUrl})`,
      };
    }
    if (Array.isArray(data.entry) && data.entry.length === 0) {
      return {
        ok: false,
        status: res.status,
        error: `Gazette JSON API returned 0 entries (${apiUrl})`,
      };
    }
    const serialized = JSON.stringify(data);
    if (isExcludedBankruptcyReference(serialized)) {
      return {
        ok: false,
        status: res.status,
        error: `Gazette JSON payload matches excluded personal bankruptcy reference (${apiUrl})`,
      };
    }
    if (isGazetteLinksOnlyManifest(data)) {
      const manifestError = validateGazetteLinksManifest(data, rawUrl);
      if (manifestError) {
        return {
          ok: false,
          status: res.status,
          error: `${manifestError} (${apiUrl})`,
        };
      }
      return { ok: true, status: res.status };
    }
    if (expectedDate) {
      const expectedIso = normalizeIsoDateString(expectedDate);
      const foundDates = extractGazettePublicationDates(data);
      if (expectedIso && foundDates.size > 0 && !foundDates.has(expectedIso)) {
        return {
          ok: false,
          status: res.status,
          error: `Gazette publication date mismatch: expected ${expectedIso}, got [${[...foundDates].join(', ')}] (${apiUrl})`,
        };
      }
    }
    if (Array.isArray(expectedKeywords) && expectedKeywords.length > 0) {
      const lower = serialized.toLowerCase();
      const matched = expectedKeywords.some((kw) => lower.includes(String(kw).toLowerCase()));
      if (!matched) {
        return {
          ok: false,
          status: res.status,
          error: `Gazette JSON payload did not match any expected subject keyword [${expectedKeywords.join(', ')}] (${apiUrl})`,
        };
      }
    }
    return { ok: true, status: res.status };
  } catch (err) {
    if (err?.code === 'HTTP_402' || err?.code === 'CIRCUIT_OPEN') {
      throw err;
    }
    return { ok: false, status: 0, error: `Gazette API error: ${err.message}` };
  }
}

export async function runGazetteQueue(gazetteToCheck, circuitBreaker, options = {}) {
  const {
    gazetteDelayMs = GAZETTE_RATE_LIMIT_DELAY_MS,
    sleepFn = sleep,
    probeOptions = {},
  } = options;
  const results = [];
  let rateLimitReason = null;
  for (let i = 0; i < gazetteToCheck.length; i += 1) {
    const item = gazetteToCheck[i];
    if (rateLimitReason) {
      results.push({
        item,
        result: { ok: false, status: 429, rateLimited: true, error: rateLimitReason },
      });
      continue;
    }
    if (i > 0 && gazetteDelayMs > 0) {
      await sleepFn(gazetteDelayMs);
    }
    try {
      const result = await probeGazetteUrl(item, circuitBreaker, probeOptions);
      if (result.status === 429 && circuitBreaker?.isOpen) {
        rateLimitReason =
          circuitBreaker.reason ||
          'London Gazette rate-limited (HTTP 429); skipping remaining URLs';
        console.warn(`Warning: ${rateLimitReason}`);
        results.push({ item, result: { ...result, rateLimited: true } });
      } else {
        results.push({ item, result });
      }
    } catch (err) {
      if (err?.code === 'CIRCUIT_OPEN') {
        rateLimitReason = err.message;
        console.warn(`Warning: ${rateLimitReason}`);
        results.push({
          item,
          result: { ok: false, status: 429, rateLimited: true, error: rateLimitReason },
        });
      } else {
        throw err;
      }
    }
  }
  return results;
}

export async function runLiveLinkChecks({
  standardToCheck,
  tnaToCheck,
  gazetteToCheck = [],
  sourceArchiveRefsByUrl,
  allowlistDomains = [],
  circuitBreaker = createCircuitBreaker(),
  concurrency = CHECK_LINKS_CONCURRENCY,
  perHostConcurrency = CHECK_LINKS_PER_HOST_CONCURRENCY,
  tnaDelayMs = TNA_RATE_LIMIT_DELAY_MS,
  gazetteDelayMs = GAZETTE_RATE_LIMIT_DELAY_MS,
  sleepFn = sleep,
  probeOptions = {},
  tnaProbeOptions = {},
  gazetteProbeOptions = {},
}) {
  const hostPools = new Map();
  const getHostPool = (hostKey) => {
    let pool = hostPools.get(hostKey);
    if (!pool) {
      pool = createSlotPool(perHostConcurrency, { enforceFirecrawlCap: false });
      hostPools.set(hostKey, pool);
    }
    return pool;
  };

  // Per-host circuit breakers isolate HTTP 429 rate-limiting to the affected host
  // instead of crashing the entire shard when a single archive throttles CI runners.
  const hostBreakers = new Map();
  const rateLimitedHosts = new Map();
  const getHostBreaker = (hostKey) => {
    let breaker = hostBreakers.get(hostKey);
    if (!breaker) {
      breaker = createCircuitBreaker({ maxConsecutiveRateLimits: 2 });
      hostBreakers.set(hostKey, breaker);
    }
    return breaker;
  };

  const [standardResults, tnaResults, gazetteResults] = await Promise.all([
    standardToCheck.length > 0
      ? mapWithConcurrency(standardToCheck, concurrency, async (item) => {
          const targetUrl = item.canonicalUrl ?? item.url;
          const hostKey = getHostKey(item, targetUrl);
          const existingRateLimit = rateLimitedHosts.get(hostKey);
          if (existingRateLimit) {
            return {
              item,
              result: {
                ok: false,
                status: 429,
                rateLimited: true,
                error: existingRateLimit,
              },
            };
          }
          const hostPool = getHostPool(hostKey);
          const hostBreaker = getHostBreaker(hostKey);
          const result = await hostPool.run(async () => {
            const lockedReason = rateLimitedHosts.get(hostKey);
            if (lockedReason) {
              return { ok: false, status: 429, rateLimited: true, error: lockedReason };
            }
            try {
              const probeRes = await probeUrl(targetUrl, hostBreaker, probeOptions);
              if (probeRes.status === 429) {
                if (hostBreaker.isOpen && !rateLimitedHosts.has(hostKey)) {
                  const reason = `Host "${hostKey}" rate-limited (HTTP 429); skipping remaining URLs on this host`;
                  rateLimitedHosts.set(hostKey, reason);
                  console.warn(`Warning: ${reason}`);
                }
                return {
                  ...probeRes,
                  rateLimited: true,
                  error:
                    probeRes.error ||
                    `Host "${hostKey}" returned HTTP 429 rate limit after retries`,
                };
              }
              return probeRes;
            } catch (err) {
              if (err?.code === 'CIRCUIT_OPEN') {
                const reason = `Host "${hostKey}" rate-limited (HTTP 429); skipping remaining URLs on this host`;
                if (!rateLimitedHosts.has(hostKey)) {
                  rateLimitedHosts.set(hostKey, reason);
                  console.warn(`Warning: ${reason}`);
                }
                return { ok: false, status: 429, rateLimited: true, error: reason };
              }
              throw err;
            }
          });
          return { item, result };
        })
      : Promise.resolve([]),
    tnaToCheck.length > 0
      ? runTnaQueue(tnaToCheck, sourceArchiveRefsByUrl, circuitBreaker, {
          tnaDelayMs,
          sleepFn,
          probeOptions: tnaProbeOptions,
        })
      : Promise.resolve([]),
    gazetteToCheck.length > 0
      ? runGazetteQueue(gazetteToCheck, circuitBreaker, {
          gazetteDelayMs,
          sleepFn,
          probeOptions: gazetteProbeOptions,
        })
      : Promise.resolve([]),
  ]);

  const passed = [];
  const skipped = [];
  const failed = [];
  for (const { item, result } of [...standardResults, ...tnaResults, ...gazetteResults]) {
    if (result.ok) {
      passed.push({ ...item, status: result.status });
    } else if (result.rateLimited || result.status === 429) {
      skipped.push({
        ...item,
        status: 429,
        reason: result.error || 'Host rate-limited (HTTP 429)',
      });
    } else {
      const host = item.hostname ?? getHostKey(item, item.canonicalUrl ?? item.url);
      const allowMatch = findAllowlistMatch(host, allowlistDomains);
      const softSkip =
        Boolean(allowMatch) &&
        (ALLOWLIST_SOFT_SKIP_STATUSES.has(result.status) ||
          (allowMatch.allowTransient && ALLOWLIST_TRANSIENT_SKIP_STATUSES.has(result.status)));
      if (softSkip) {
        skipped.push({ ...item, status: result.status, reason: allowMatch.reason });
      } else {
        failed.push({ ...item, status: result.status, error: result.error });
      }
    }
  }
  return { passed, skipped, failed };
}

const PUBLIC_PRIVATE_ROUTE_LEAK_RE = /(?:#\/*private\/962\b|[?&]view=private-962\b)/i;
const APP_CANONICALIZE_PRIVATE_HASH_LINE_RE =
  /^\s*const\s+nextHash\s*=\s*window\.location\.hash\s*\|\|\s*['"]#private\/962['"];\s*$/;

/**
 * Offline guard: fails if any public UI file under src/, public data JSON,
 * public/manifest.webmanifest, or index.html leaks `#private/962`, `#/private/962`,
 * `?view=private-962`, or `&view=private-962` (excluding hashState.ts, tests, and comments).
 */
export function scanPublicUiForPrivateRouteLeaks(rootDir, addError) {
  const srcDir = path.join(rootDir, 'src');
  if (fs.existsSync(srcDir) && fs.statSync(srcDir).isDirectory()) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === 'test' || entry.name === '__tests__') continue;
          walk(full);
          continue;
        }
        const rel = path.relative(rootDir, full).replace(/\\/g, '/');
        const isSrcDataJson =
          rel.startsWith('src/data/') && rel.endsWith('.json') && !rel.endsWith('.schema.json');
        if (!isSrcDataJson && !/\.(?:ts|tsx|js|jsx|html)$/i.test(entry.name)) continue;
        if (/\.test\.(?:ts|tsx|js|jsx)$/i.test(entry.name)) continue;
        if (rel === 'src/utils/hashState.ts') continue;

        const raw = fs.readFileSync(full, 'utf8');
        if (isSrcDataJson) {
          if (PUBLIC_PRIVATE_ROUTE_LEAK_RE.test(raw)) {
            addError(
              `${rel}: public data JSON leaks unlisted private route reference ("#private/962" or "view=private-962")`
            );
          }
          continue;
        }

        const stripped = raw
          .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');

        if (rel === 'src/App.tsx') {
          const nonCanonicalLines = stripped
            .split(/\r?\n/)
            .filter((line) => !APP_CANONICALIZE_PRIVATE_HASH_LINE_RE.test(line))
            .join('\n');
          if (PUBLIC_PRIVATE_ROUTE_LEAK_RE.test(nonCanonicalLines)) {
            addError(
              `${rel}: public UI must not render links, assignments, or literals containing "#private/962", "#/private/962", or "view=private-962"`
            );
          }
          continue;
        }

        if (PUBLIC_PRIVATE_ROUTE_LEAK_RE.test(stripped)) {
          addError(
            `${rel}: public UI file leaks unlisted private route reference ("#private/962" or "view=private-962")`
          );
        }
      }
    };

    walk(srcDir);
  }

  const publicStoriesDir = path.join(rootDir, 'public', 'data', 'stories');
  if (fs.existsSync(publicStoriesDir) && fs.statSync(publicStoriesDir).isDirectory()) {
    for (const entry of fs.readdirSync(publicStoriesDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const full = path.join(publicStoriesDir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      const raw = fs.readFileSync(full, 'utf8');
      if (PUBLIC_PRIVATE_ROUTE_LEAK_RE.test(raw)) {
        addError(
          `${rel}: public story JSON leaks unlisted private route reference ("#private/962" or "view=private-962")`
        );
      }
    }
  }

  for (const extraRel of ['public/manifest.webmanifest', 'index.html']) {
    const full = path.join(rootDir, extraRel);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
    const raw = fs.readFileSync(full, 'utf8');
    if (PUBLIC_PRIVATE_ROUTE_LEAK_RE.test(raw)) {
      addError(
        `${extraRel}: public shell file leaks unlisted private route reference ("#private/962" or "view=private-962")`
      );
    }
  }
}

const VALID_LIVE_QUEUES = new Set(['all', 'tna', 'gazette', 'standard']);

export function parseLiveLinkCliArgs(argv = process.argv.slice(2)) {
  let liveMode = false;
  let queue = 'all';
  let shard = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--live') {
      liveMode = true;
    } else if (arg.startsWith('--queue=')) {
      queue = arg.slice('--queue='.length).trim().toLowerCase();
    } else if (arg === '--queue' && i + 1 < argv.length) {
      queue = String(argv[i + 1])
        .trim()
        .toLowerCase();
      i += 1;
    } else if (arg.startsWith('--shard=')) {
      shard = arg.slice('--shard='.length).trim();
    } else if (arg === '--shard' && i + 1 < argv.length) {
      shard = String(argv[i + 1]).trim();
      i += 1;
    }
  }

  if (!VALID_LIVE_QUEUES.has(queue)) {
    throw new Error(
      `Invalid --queue value "${queue}" (expected one of: tna, gazette, standard, all)`
    );
  }

  let parsedShard = null;
  if (shard !== null) {
    const match = shard.match(/^(\d+)\/(\d+)$/);
    if (!match) {
      throw new Error(`Invalid --shard value "${shard}" (expected "<index>/<total>", e.g. "1/4")`);
    }
    const index = Number(match[1]);
    const total = Number(match[2]);
    if (
      !Number.isInteger(index) ||
      !Number.isInteger(total) ||
      total < 1 ||
      index < 1 ||
      index > total
    ) {
      throw new Error(`Invalid --shard bounds "${shard}" (index must satisfy 1 <= index <= total)`);
    }
    parsedShard = { index, total };
  }

  return { liveMode, queue, shard: parsedShard };
}

export function selectLiveLinkQueues(
  { tnaToCheck, gazetteToCheck, standardToCheck },
  queue = 'all'
) {
  if (queue === 'all') {
    return { tnaToCheck, gazetteToCheck, standardToCheck };
  }
  return {
    tnaToCheck: queue === 'tna' ? tnaToCheck : [],
    gazetteToCheck: queue === 'gazette' ? gazetteToCheck : [],
    standardToCheck: queue === 'standard' ? standardToCheck : [],
  };
}

/**
 * Deterministic item-level sharding for single-host queues (TNA Discovery and London Gazette)
 * where all URLs share one hostname and host-grouped sharding would place 100% of items in shard 1.
 */
export function partitionSingleHostShard(items, shard) {
  if (!shard || shard.total <= 1) return items;
  const sorted = [...items].sort((a, b) => {
    const aKey = String(a?.recordId ?? a?.item?.canonicalUrl ?? a?.canonicalUrl ?? a?.url ?? '');
    const bKey = String(b?.recordId ?? b?.item?.canonicalUrl ?? b?.canonicalUrl ?? b?.url ?? '');
    return aKey.localeCompare(bKey);
  });
  const bucket = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i % shard.total === shard.index - 1) {
      bucket.push(sorted[i]);
    }
  }
  return bucket;
}

/**
 * Deterministic host-grouped sharding (Longest Processing Time first):
 * assigns all URLs for the same hostname to the same shard so per-host rate limits
 * remain intact while balancing URL counts across shards with zero overlap or drops.
 */
export function partitionItemsByHostShard(items, shard, getHostFn = null) {
  if (!shard || shard.total <= 1) return items;
  const hostGroups = new Map();
  for (const entry of items) {
    const item = entry?.item ?? entry;
    const host = getHostFn
      ? getHostFn(entry)
      : getHostKey(item, item?.canonicalUrl ?? item?.url ?? '');
    let list = hostGroups.get(host);
    if (!list) {
      list = [];
      hostGroups.set(host, list);
    }
    list.push(entry);
  }

  const sortedHosts = [...hostGroups.entries()].sort((a, b) => {
    if (b[1].length !== a[1].length) return b[1].length - a[1].length;
    return a[0].localeCompare(b[0]);
  });

  const buckets = Array.from({ length: shard.total }, () => ({ count: 0, items: [] }));
  for (const [, hostItems] of sortedHosts) {
    let bestIdx = 0;
    for (let i = 1; i < buckets.length; i += 1) {
      if (buckets[i].count < buckets[bestIdx].count) {
        bestIdx = i;
      }
    }
    buckets[bestIdx].items.push(...hostItems);
    buckets[bestIdx].count += hostItems.length;
  }

  return buckets[shard.index - 1]?.items ?? [];
}

async function runCli() {
  const { liveMode, queue, shard } = parseLiveLinkCliArgs(process.argv.slice(2));
  const { errors, externalLinks, sourceArchiveRefsByUrl, counts } = collectRepoExternalLinks(ROOT);

  let allowlistDomains = [];
  try {
    allowlistDomains = loadAllowlistDomains(ALLOWLIST_PATH);
  } catch (err) {
    console.error(`Failed to load scripts/link-allowlist.json: ${err.message}`);
    process.exit(1);
  }

  const unusedAllowlist = findUnusedAllowlistDomains(externalLinks, allowlistDomains);
  for (const unused of unusedAllowlist) {
    errors.push(
      `scripts/link-allowlist.json: allowlisted domain "${unused.domain}" matches 0 repository URLs (prune unused entry)`
    );
  }

  if (errors.length > 0) {
    console.error(`Link verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Offline link check passed: ${counts.dossierUrlCount} dossier URL(s), ${counts.docsUrlCount} README/DESIGN URL(s), ${counts.mapUrlCount} mapData URL(s), ${counts.sourceUrlCount} sources.ts URL(s), ${counts.manifestUrlCount} manifest URL(s), ${counts.videoUrlCount} VIDEOS URL(s), ${counts.indexHtmlUrlCount} index.html URL(s), and ${counts.checklistRefCount} CHECKLIST reference(s) verified.`
  );

  if (!liveMode) {
    process.exit(0);
  }

  const uniqueByUrl = buildUniqueLinksMap(externalLinks);

  const toCheck = [];
  const skipped = [];
  for (const item of uniqueByUrl.values()) {
    if (item.skipLive) {
      skipped.push({ ...item, reason: 'Tile template or bare WMS endpoint' });
      continue;
    }
    toCheck.push(item);
  }

  const tnaToCheck = [];
  const gazetteToCheck = [];
  const standardToCheck = [];
  for (const item of toCheck) {
    const tnaMatch = item.url.match(TNA_DETAILS_REGEX);
    if (tnaMatch) {
      tnaToCheck.push({ item, recordId: tnaMatch[1] });
    } else if (GAZETTE_URL_REGEX.test(item.url)) {
      gazetteToCheck.push(item);
    } else {
      standardToCheck.push(item);
    }
  }

  const selectedQueues = selectLiveLinkQueues(
    { tnaToCheck, gazetteToCheck, standardToCheck },
    queue
  );
  const shardedTna = partitionSingleHostShard(selectedQueues.tnaToCheck, shard);
  const shardedGazette = partitionSingleHostShard(selectedQueues.gazetteToCheck, shard);
  const shardedStandard = partitionItemsByHostShard(selectedQueues.standardToCheck, shard);

  const circuitBreaker = createCircuitBreaker();
  const {
    passed,
    skipped: softSkipped,
    failed,
  } = await runLiveLinkChecks({
    standardToCheck: shardedStandard,
    tnaToCheck: shardedTna,
    gazetteToCheck: shardedGazette,
    sourceArchiveRefsByUrl,
    allowlistDomains,
    circuitBreaker,
  });
  skipped.push(...softSkipped);

  const scopeLabel = [
    queue !== 'all' ? `queue=${queue}` : null,
    shard ? `shard=${shard.index}/${shard.total}` : null,
  ]
    .filter(Boolean)
    .join(', ');
  const checkedTotal = shardedStandard.length + shardedTna.length + shardedGazette.length;
  console.log(
    `Live link check summary${scopeLabel ? ` (${scopeLabel})` : ''}: ${passed.length} passed, ${skipped.length} skipped (allowlisted), ${failed.length} failed (${checkedTotal} checked out of ${uniqueByUrl.size} unique URLs).`
  );

  if (failed.length > 0) {
    console.error('Failed URLs:');
    for (const item of failed) {
      const detail = item.error ? item.error : `HTTP ${item.status}`;
      console.error(`  - [${detail}] ${item.url} (${item.location})`);
    }
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runCli().catch((err) => {
    console.error(`Link check failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
