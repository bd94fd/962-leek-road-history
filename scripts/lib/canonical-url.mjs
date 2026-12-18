/**
 * Zero-dependency canonical URL normalizer and deterministic cache-key helper.
 *
 * Normalizes URLs by:
 *  - Lowercasing scheme and hostname
 *  - Stripping default ports (:80 for http, :443 for https)
 *  - Removing URL fragments (#...)
 *  - Stripping common tracking query parameters (utm_*, fbclid, gclid, etc.)
 *  - Sorting remaining query parameters deterministically
 *  - Stripping non-root trailing slashes
 */
import crypto from 'node:crypto';

const TRACKING_PARAM_NAMES = new Set([
  'fbclid',
  'gclid',
  'dclid',
  'msclkid',
  'mc_cid',
  'mc_eid',
  'igshid',
  'ref',
  'ref_src',
  'ref_url',
  'si',
  '_hsenc',
  '_hsmi',
  'mkt_tok',
  'yclid',
  'wickedid',
  'srsltid',
  'spm',
]);

function isTrackingParam(name) {
  const lower = name.toLowerCase();
  return lower.startsWith('utm_') || TRACKING_PARAM_NAMES.has(lower);
}

/**
 * Canonicalizes an HTTP(S) URL string for deduplication and cache keying.
 *
 * @param {string} rawUrl
 * @returns {string}
 */
export function canonicalizeUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new TypeError(`Invalid URL: expected a non-empty string, got ${typeof rawUrl}`);
  }

  const parsed = new URL(rawUrl.trim());
  parsed.protocol = parsed.protocol.toLowerCase();
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new TypeError(
      `Disallowed URL scheme "${parsed.protocol}": only http: and https: are permitted`
    );
  }
  if (parsed.username || parsed.password) {
    throw new TypeError(
      `Disallowed embedded credentials in URL "${parsed.origin}${parsed.pathname}"`
    );
  }
  parsed.hostname = parsed.hostname.toLowerCase();

  // Strip default ports explicitly
  if (
    (parsed.protocol === 'http:' && parsed.port === '80') ||
    (parsed.protocol === 'https:' && parsed.port === '443')
  ) {
    parsed.port = '';
  }

  // Remove URL fragment
  parsed.hash = '';

  // Strip tracking query parameters and sort remaining entries deterministically
  const kept = [];
  for (const [key, value] of parsed.searchParams.entries()) {
    if (!isTrackingParam(key)) {
      kept.push([key, value]);
    }
  }
  kept.sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    if (a[1] < b[1]) return -1;
    if (a[1] > b[1]) return 1;
    return 0;
  });

  const sortedParams = new URLSearchParams();
  for (const [key, value] of kept) {
    sortedParams.append(key, value);
  }
  const queryString = sortedParams.toString();
  parsed.search = queryString ? `?${queryString}` : '';

  // Strip non-root trailing slashes (preserve single '/' for root path)
  if (parsed.pathname.length > 1) {
    parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  }

  return parsed.toString();
}

/**
 * Deduplicates an iterable of items by canonical URL, preserving first-seen order.
 *
 * @template T
 * @param {Iterable<T>} items
 * @param {(item: T) => string} [getUrl]
 * @returns {{ unique: T[], duplicates: Array<{ item: T, canonicalUrl: string }>, byCanonicalUrl: Map<string, T> }}
 */
export function deduplicateByCanonicalUrl(items, getUrl = (x) => String(x)) {
  const byCanonicalUrl = new Map();
  const unique = [];
  const duplicates = [];

  for (const item of items) {
    const raw = getUrl(item);
    let canonical;
    try {
      canonical = canonicalizeUrl(raw);
    } catch {
      canonical = String(raw).trim();
    }

    if (byCanonicalUrl.has(canonical)) {
      duplicates.push({ item, canonicalUrl: canonical });
    } else {
      byCanonicalUrl.set(canonical, item);
      unique.push(item);
    }
  }

  return { unique, duplicates, byCanonicalUrl };
}

/**
 * Computes a deterministic SHA-256 hex cache key from a canonical URL and
 * optional extra options (e.g. Firecrawl extraction mode / schema).
 *
 * @param {string} canonicalUrl
 * @param {Record<string, unknown> | null} [extra]
 * @returns {string}
 */
export function hashCacheKey(canonicalUrl, extra = null) {
  let payload = canonicalUrl;
  if (extra && typeof extra === 'object') {
    const sortedExtra = {};
    for (const key of Object.keys(extra).sort()) {
      if (extra[key] !== undefined) {
        sortedExtra[key] = extra[key];
      }
    }
    payload = JSON.stringify({ url: canonicalUrl, options: sortedExtra });
  }
  return crypto.createHash('sha256').update(payload).digest('hex');
}
