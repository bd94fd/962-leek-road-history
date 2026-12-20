/**
 * Wayback Machine helpers shared by `archive:citations` (network) and
 * `check:citations` (offline): availability and CDX queries plus timestamp
 * validation.
 */
const WAYBACK_AVAILABILITY_ENDPOINT = 'https://archive.org/wayback/available';
const WAYBACK_CDX_ENDPOINT = 'https://web.archive.org/cdx/search/cdx';
export const WAYBACK_SAVE_ENDPOINT = 'https://web.archive.org/save/';
const WAYBACK_TIMESTAMP_PATTERN = /^\d{14}$/;

const ACCEPTED_SNAPSHOT_STATUS_MAX = 400;

/**
 * Builds the Wayback availability API URL for a target URL.
 *
 * @param {string} url
 * @param {string} [timestamp] Optional `yyyymmdd` (or 14-digit) preference
 * @returns {string}
 */
export function buildAvailabilityUrl(url, timestamp) {
  const params = new URLSearchParams({ url: String(url) });
  if (timestamp) params.set('timestamp', String(timestamp));
  return `${WAYBACK_AVAILABILITY_ENDPOINT}?${params.toString()}`;
}

/**
 * Builds a CDX query returning the newest HTTP-200 captures for one URL.
 * Used as the fallback probe when the availability API fails.
 *
 * @param {string} url
 * @param {number} [limit] Number of newest captures to request
 * @returns {string}
 */
export function buildCdxUrl(url, limit = 2) {
  const params = new URLSearchParams({
    url: String(url),
    output: 'json',
    fl: 'timestamp,original,statuscode',
    filter: 'statuscode:200',
    limit: String(-Math.abs(limit)),
  });
  return `${WAYBACK_CDX_ENDPOINT}?${params.toString()}`;
}

/**
 * Picks the newest capture from a parsed CDX JSON payload.
 *
 * @param {unknown} payload
 * @returns {{ timestamp: string, archivedUrl: string } | null}
 */
export function parseCdxSnapshot(payload) {
  if (!Array.isArray(payload) || payload.length < 2) return null;
  const rows = payload.slice(1).filter((row) => Array.isArray(row) && row.length >= 2);
  if (rows.length === 0) return null;
  const [timestamp, originalUrl] = rows[rows.length - 1];
  if (!isValidWaybackTimestamp(timestamp)) return null;
  const original = String(originalUrl ?? '').trim();
  if (!original) return null;
  return { timestamp: String(timestamp), archivedUrl: buildArchiveUrl(timestamp, original) };
}

/**
 * Builds a canonical HTTPS snapshot URL for a 14-digit Wayback timestamp.
 *
 * @param {string} timestamp
 * @param {string} originalUrl
 * @returns {string}
 */
function buildArchiveUrl(timestamp, originalUrl) {
  if (!WAYBACK_TIMESTAMP_PATTERN.test(String(timestamp))) {
    throw new TypeError(`Invalid Wayback timestamp "${timestamp}": expected 14 digits`);
  }
  return `https://${WAYBACK_HOST}/web/${timestamp}/${String(originalUrl).trim()}`;
}

/**
 * Returns true when a string is a plausible 14-digit Wayback timestamp.
 *
 * @param {unknown} timestamp
 * @returns {boolean}
 */
export function isValidWaybackTimestamp(timestamp) {
  if (!WAYBACK_TIMESTAMP_PATTERN.test(String(timestamp ?? ''))) return false;
  const value = String(timestamp);
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6));
  const day = Number(value.slice(6, 8));
  return year >= 1996 && month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

/**
 * Extracts the closest usable snapshot from a Wayback availability payload.
 *
 * @param {unknown} payload Parsed `archive.org/wayback/available` response
 * @param {string} [fallbackOriginalUrl]
 * @returns {{ timestamp: string, archivedUrl: string } | null}
 */
export function extractAvailabilitySnapshot(payload, fallbackOriginalUrl) {
  const closest = payload?.archived_snapshots?.closest;
  if (closest?.available !== true) return null;

  const status = Number(closest.status);
  if (Number.isFinite(status) && status >= ACCEPTED_SNAPSHOT_STATUS_MAX) return null;

  const parsed = parseArchiveUrl(String(closest.url ?? '').replace(/^http:/, 'https:'));
  const timestamp = parsed?.timestamp ?? String(closest.timestamp ?? '');
  if (!isValidWaybackTimestamp(timestamp)) return null;

  const originalUrl =
    parsed?.originalUrl ?? String(payload?.url ?? fallbackOriginalUrl ?? '').trim();
  if (!originalUrl) return null;

  return { timestamp, archivedUrl: buildArchiveUrl(timestamp, originalUrl) };
}

/**
 * Formats a Date as the `yyyymmdd` timestamp accepted by the availability API.
 *
 * @param {Date} date
 * @returns {string}
 */
export function formatAvailabilityTimestamp(date) {
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}
