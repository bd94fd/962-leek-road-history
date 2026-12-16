/**
 * Zero-dependency persistent filesystem TTL cache with SHA-256 keys,
 * atomic write-then-rename updates, corrupted-file recovery, and
 * process-wide in-flight request coalescing.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalizeUrl, hashCacheKey } from './canonical-url.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const DEFAULT_HTTP_CACHE_DIR = path.join(REPO_ROOT, '.cache', 'research-http');
export const DEFAULT_CACHE_TTL_SECONDS = 24 * 60 * 60; // 24 hours

// Process-wide in-flight promise map for request coalescing
const inFlightRequests = new Map();

/**
 * Atomically writes JSON to targetPath by writing to a temp file in the same
 * directory and renaming it into place.
 *
 * @param {string} targetPath
 * @param {unknown} data
 */
export function writeJsonAtomic(targetPath, data) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    fs.renameSync(tmpPath, targetPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    throw err;
  }
}

/**
 * Creates a provider-neutral filesystem TTL cache instance.
 *
 * @param {{
 *   cacheDir?: string,
 *   defaultTtlSeconds?: number,
 *   now?: () => number,
 * }} [options]
 */
export function createHttpCache({
  cacheDir = DEFAULT_HTTP_CACHE_DIR,
  defaultTtlSeconds = DEFAULT_CACHE_TTL_SECONDS,
  now = () => Date.now(),
} = {}) {
  const resolvedDir = path.resolve(cacheDir);

  function entryPath(key) {
    return path.join(resolvedDir, `${key}.json`);
  }

  /**
   * Computes canonical URL and SHA-256 key for a request.
   */
  function resolveKey(rawUrl, keyExtra = null) {
    let canonicalUrl;
    try {
      canonicalUrl = canonicalizeUrl(rawUrl);
    } catch {
      canonicalUrl = String(rawUrl).trim();
    }
    const key = hashCacheKey(canonicalUrl, keyExtra);
    return { canonicalUrl, key };
  }

  /**
   * Reads a valid, unexpired cache entry from disk. Returns null on miss,
   * expiry, or corrupted JSON (without throwing).
   */
  function get(key, { ignoreExpiry = false } = {}) {
    const filePath = entryPath(key);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.expiresAt !== 'string' ||
        typeof parsed.status !== 'number'
      ) {
        return null;
      }
      if (!ignoreExpiry) {
        const expiresMs = Date.parse(parsed.expiresAt);
        if (!Number.isFinite(expiresMs) || now() >= expiresMs) {
          return null;
        }
      }
      return parsed;
    } catch {
      // Corrupted or truncated JSON falls back cleanly to a cache miss
      return null;
    }
  }

  /**
   * Inspects whether a URL + options currently has a fresh disk cache entry.
   */
  function hasFresh(rawUrl, keyExtra = null) {
    const { key } = resolveKey(rawUrl, keyExtra);
    return get(key) !== null;
  }

  /**
   * Writes a cache entry atomically to disk.
   */
  function set(key, entry) {
    writeJsonAtomic(entryPath(key), entry);
  }

  /**
   * Deletes a cache entry if present.
   */
  function remove(key) {
    const filePath = entryPath(key);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch {
      // ignore
    }
  }

  /**
   * Returns a cached response if fresh and `!noCache`; otherwise coalesces
   * concurrent in-flight requests and invokes `fetcher(canonicalUrl)`.
   *
   * `fetcher` must return `{ status: number, headers?: Record<string, string>, body: unknown }`.
   * Only 2xx responses are persisted by default.
   */
  async function getOrFetch(
    rawUrl,
    fetcher,
    {
      ttlSeconds = defaultTtlSeconds,
      noCache = false,
      keyExtra = null,
      shouldCache = (res) =>
        typeof res?.status === 'number' && res.status >= 200 && res.status < 300,
    } = {}
  ) {
    const { canonicalUrl, key } = resolveKey(rawUrl, keyExtra);

    if (!noCache) {
      const cached = get(key);
      if (cached) {
        return {
          ...cached,
          fromCache: true,
          canonicalUrl,
          cacheKey: key,
        };
      }
    }

    const inFlightKey = `${resolvedDir}::${key}::${noCache ? 'nocache' : 'cache'}`;
    if (inFlightRequests.has(inFlightKey)) {
      return inFlightRequests.get(inFlightKey);
    }

    const pending = (async () => {
      const fetched = await fetcher(canonicalUrl);
      const nowMs = now();
      const ttl = Number.isFinite(ttlSeconds) && ttlSeconds >= 0 ? ttlSeconds : defaultTtlSeconds;
      const record = {
        version: 1,
        key,
        url: canonicalUrl,
        fetchedAt: new Date(nowMs).toISOString(),
        expiresAt: new Date(nowMs + ttl * 1000).toISOString(),
        status: fetched.status,
        headers: fetched.headers ?? {},
        body: fetched.body,
      };

      if (shouldCache(fetched)) {
        set(key, record);
      }

      return {
        ...record,
        fromCache: false,
        canonicalUrl,
        cacheKey: key,
      };
    })();

    inFlightRequests.set(inFlightKey, pending);
    try {
      return await pending;
    } finally {
      inFlightRequests.delete(inFlightKey);
    }
  }

  return {
    cacheDir: resolvedDir,
    defaultTtlSeconds,
    resolveKey,
    entryPath,
    get,
    hasFresh,
    set,
    delete: remove,
    getOrFetch,
  };
}
