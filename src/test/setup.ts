import fs from 'node:fs';
import path from 'node:path';
import { afterEach, vi } from 'vitest';

if (typeof document !== 'undefined') {
  const { cleanup, configure } = await import('@testing-library/react');
  configure({ asyncUtilTimeout: 12000 });
  afterEach(() => {
    cleanup();
  });

  // happy-dom v21 disables external iframe page loading by default and logs a
  // DOMException [NotSupportedError] via browserFrame.page.console.error whenever
  // an iframe with an external src (e.g. YouTube embed) mounts. Silence only that
  // noise so iframe.src assertions remain intact and real errors still surface.
  const isDisabledIframeLoadMessage = (text: string): boolean =>
    text.includes('NotSupportedError') && text.includes('Iframe page loading is disabled.');

  const isDisabledIframeLoadError = (arg: unknown): boolean => {
    if (arg && typeof arg === 'object') {
      const err = arg as { name?: unknown; message?: unknown };
      if (
        err.name === 'NotSupportedError' &&
        typeof err.message === 'string' &&
        err.message.includes('Iframe page loading is disabled.')
      ) {
        return true;
      }
    }
    return typeof arg === 'string' && isDisabledIframeLoadMessage(arg);
  };

  const patchConsoleError = (targetConsole: Console | undefined) => {
    if (!targetConsole || typeof targetConsole.error !== 'function') return;
    const originalError = targetConsole.error.bind(targetConsole);
    targetConsole.error = (...args: unknown[]) => {
      if (args.length > 0 && args.some(isDisabledIframeLoadError)) {
        return;
      }
      originalError(...args);
    };
  };

  patchConsoleError(globalThis.console);
  if (typeof window !== 'undefined' && window.console && window.console !== globalThis.console) {
    patchConsoleError(window.console);
  }

  // Vitest constructs happy-dom's GlobalWindow with Node's original console before
  // setupFiles run, so browserFrame.page.console.error writes directly to stderr.
  const originalStderrWrite = process.stderr.write.bind(process.stderr);
  process.stderr.write = ((
    chunk: string | Uint8Array,
    encodingOrCallback?: BufferEncoding | ((err?: Error | null) => void),
    callback?: (err?: Error | null) => void
  ): boolean => {
    const text = typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
    if (isDisabledIframeLoadMessage(text)) {
      if (typeof encodingOrCallback === 'function') {
        encodingOrCallback(null);
      } else if (typeof callback === 'function') {
        callback(null);
      }
      return true;
    }
    if (typeof encodingOrCallback === 'function') {
      return originalStderrWrite(chunk, encodingOrCallback);
    }
    if (encodingOrCallback !== undefined) {
      return originalStderrWrite(chunk, encodingOrCallback, callback);
    }
    return originalStderrWrite(chunk);
  }) as typeof process.stderr.write;
}

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const PUBLIC_DATA_ROOT = path.resolve(process.cwd(), 'public', 'data');

function resolveLocalPublicDataPath(rawUrl: string): string | null {
  let pathname = '';
  if (rawUrl.startsWith('/')) {
    pathname = rawUrl.split(/[?#]/)[0] ?? '';
  } else if (/^https?:\/\//i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname.toLowerCase() === 'localhost' && parsed.port === '3000') {
        pathname = parsed.pathname;
      }
    } catch {
      return null;
    }
  }
  const match = pathname.match(/^\/(?:962-leek-road-history\/)?data\/(.+)$/);
  if (!match) return null;
  const relative = decodeURIComponent(match[1]);
  const resolved = path.resolve(PUBLIC_DATA_ROOT, relative);
  if (resolved !== PUBLIC_DATA_ROOT && !resolved.startsWith(`${PUBLIC_DATA_ROOT}${path.sep}`)) {
    return null;
  }
  return resolved;
}

const originalFetch = globalThis.fetch;
if (typeof originalFetch === 'function') {
  globalThis.fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

    const localDataPath = resolveLocalPublicDataPath(rawUrl);
    if (localDataPath) {
      if (fs.existsSync(localDataPath) && fs.statSync(localDataPath).isFile()) {
        const body = fs.readFileSync(localDataPath, 'utf8');
        return Promise.resolve(
          new Response(body, {
            status: 200,
            headers: { 'content-type': 'application/json; charset=utf-8' },
          })
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'content-type': 'application/json; charset=utf-8' },
        })
      );
    }

    if (rawUrl.startsWith('//')) {
      return Promise.reject(
        new Error(
          `Offline test guard blocked protocol-relative network call: ${rawUrl}. Mock fetch or pass fetchImpl.`
        )
      );
    }

    if (/^https?:\/\//i.test(rawUrl)) {
      let hostname = '';
      try {
        hostname = new URL(rawUrl).hostname.toLowerCase();
      } catch {
        hostname = '';
      }
      if (!LOOPBACK_HOSTS.has(hostname)) {
        return Promise.reject(
          new Error(
            `Offline test guard blocked live network call to non-loopback host: ${rawUrl}. Mock fetch or pass fetchImpl.`
          )
        );
      }
      return originalFetch(input, init);
    }

    return Promise.reject(
      new Error(
        `Offline test guard blocked non-/data/ relative or unsupported fetch URL: ${rawUrl}. Mock fetch or pass fetchImpl.`
      )
    );
  }) as typeof fetch;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', '/');
  }
  if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
    localStorage.clear();
  }
  if (typeof sessionStorage !== 'undefined' && typeof sessionStorage.clear === 'function') {
    sessionStorage.clear();
  }
});
