export const FIRECRAWL_DEFAULT_CONCURRENCY = 2;
export const FIRECRAWL_MAX_CONCURRENCY = 2;

/**
 * Zero-dependency bounded concurrency pool with deterministic output ordering.
 *
 * @template T, R
 * @param {Iterable<T>} items
 * @param {number} concurrency
 * @param {(item: T, index: number) => Promise<R> | R} workerFn
 * @returns {Promise<R[]>}
 */
export async function mapWithConcurrency(items, concurrency, workerFn) {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError(
      `Invalid concurrency limit "${concurrency}": expected a positive integer >= 1`
    );
  }
  if (typeof workerFn !== 'function') {
    throw new TypeError('workerFn must be a function');
  }

  const list = Array.from(items);
  if (list.length === 0) {
    return [];
  }

  const results = new Array(list.length);
  let nextIndex = 0;
  let aborted = false;

  const workerCount = Math.min(concurrency, list.length);
  const workers = Array.from({ length: workerCount }, async () => {
    while (!aborted) {
      const currentIndex = nextIndex;
      if (currentIndex >= list.length) {
        return;
      }
      nextIndex += 1;
      try {
        results[currentIndex] = await workerFn(list[currentIndex], currentIndex);
      } catch (err) {
        aborted = true;
        throw err;
      }
    }
  });

  await Promise.all(workers);
  return results;
}
