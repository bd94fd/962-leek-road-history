import fs from 'node:fs';
import path from 'node:path';
import { fetchWithGuard } from '../lib/firecrawl-guard.mjs';

export const USER_AGENT =
  '962-leek-road-history/1.0 (+https://github.com/bd94fd/962-leek-road-history; polite-research-script)';
export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * Fetches JSON from a URL with standard research headers, timeout handling,
 * and optional retry/circuit-breaker guard integration.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {Record<string, string>} [options.headers]
 * @param {BodyInit | null} [options.body]
 * @param {number} [options.timeoutMs]
 * @param {string} [options.userAgent]
 * @param {string} [options.errorPrefix]
 * @param {boolean} [options.includeErrorBody]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {boolean} [options.useGuard]
 * @param {number} [options.maxRetries]
 * @param {object | null} [options.circuitBreaker]
 * @param {(ms: number) => Promise<void>} [options.sleep]
 * @returns {Promise<unknown>}
 */
export async function fetchJson(
  url,
  {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = REQUEST_TIMEOUT_MS,
    userAgent = USER_AGENT,
    errorPrefix = 'HTTP',
    includeErrorBody = false,
    fetchImpl,
    useGuard = false,
    maxRetries = 2,
    circuitBreaker = null,
    sleep,
  } = {}
) {
  const mergedHeaders = {
    'user-agent': userAgent,
    accept: 'application/json',
    ...headers,
  };

  const init = {
    method,
    headers: mergedHeaders,
    ...(body !== undefined ? { body } : {}),
  };

  let res;
  if (useGuard) {
    res = await fetchWithGuard(url, init, {
      timeoutMs,
      maxRetries,
      circuitBreaker,
      ...(sleep ? { sleep } : {}),
      ...(fetchImpl ? { fetchImpl } : {}),
    });
  } else {
    const activeFetch = fetchImpl ?? fetch;
    res = await activeFetch(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
  }

  if (!res.ok) {
    if (includeErrorBody) {
      const errText = await res.text().catch(() => '');
      throw new Error(`${errorPrefix} ${res.status}: ${errText.slice(0, 200)}`);
    }
    throw new Error(`${errorPrefix} ${res.status}`);
  }

  return res.json();
}

/**
 * Resolves the target file path, ensures parent directories exist, writes
 * pretty-printed JSON with a trailing newline, and returns the resolved path.
 *
 * @param {string} targetPath
 * @param {unknown} data
 * @returns {string}
 */
export function writeJsonFile(targetPath, data) {
  const resolved = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return resolved;
}

/**
 * Runs an async CLI main function, logging any uncaught error with a script
 * prefix and exiting with status 1.
 *
 * @param {() => Promise<void>} mainFn
 * @param {string} errorPrefix
 * @param {{ error?: (msg: string) => void, exit?: (code: number) => void }} [hooks]
 */
export function runMain(mainFn, errorPrefix, hooks = {}) {
  const logError = hooks.error ?? console.error;
  const exit = hooks.exit ?? ((code) => process.exit(code));
  return Promise.resolve()
    .then(() => mainFn())
    .catch((err) => {
      logError(`${errorPrefix}: ${err instanceof Error ? err.message : String(err)}`);
      exit(1);
    });
}
