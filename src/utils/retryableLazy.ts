import { type ComponentType, type LazyExoticComponent, lazy } from 'react';

// biome-ignore lint/suspicious/noExplicitAny: React.lazy requires ComponentType<any> constraint
type AnyComponent = ComponentType<any>;

export interface RetryableLazyHandle<T extends AnyComponent> {
  getComponent: () => LazyExoticComponent<T>;
  retry: () => void;
  preload: () => Promise<{ default: T }>;
}

/**
 * Wraps a dynamic import in a retryable React.lazy handle.
 * When a chunk fails to load, calling `retry()` clears the rejected lazy wrapper
 * so the next render attempts a fresh dynamic import instead of staying stuck on
 * React.lazy's cached rejection.
 */
export function createRetryableLazy<T extends AnyComponent>(
  loader: () => Promise<{ default: T }>
): RetryableLazyHandle<T> {
  let Component = lazy(loader);

  return {
    getComponent: () => Component,
    retry: () => {
      Component = lazy(loader);
    },
    preload: () => loader(),
  };
}
