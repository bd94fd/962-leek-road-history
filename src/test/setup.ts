import { afterEach, vi } from 'vitest';

if (typeof document !== 'undefined') {
  const { cleanup, configure } = await import('@testing-library/react');
  configure({ asyncUtilTimeout: 5000 });
  afterEach(() => {
    cleanup();
  });
}

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const originalFetch = globalThis.fetch;
if (typeof originalFetch === 'function') {
  globalThis.fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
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
    }
    return originalFetch(input, init);
  }) as typeof fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
    window.history.replaceState(null, '', '/');
  }
  if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
    localStorage.clear();
  }
});
