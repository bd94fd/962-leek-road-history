import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

const originalFetch = globalThis.fetch;
if (typeof originalFetch === 'function') {
  globalThis.fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const rawUrl =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (/^https?:\/\/discovery\.nationalarchives\.gov\.uk\b/i.test(rawUrl)) {
      return Promise.reject(
        new Error(
          `Offline test guard blocked live network call to TNA Discovery: ${rawUrl}. Pass resolveHierarchy: false or mock fetchImpl.`
        )
      );
    }
    return originalFetch(input, init);
  }) as typeof fetch;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
