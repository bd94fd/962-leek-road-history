export declare const TRAIL_CODE_CHUNK_PREFIXES: readonly string[];

export declare function computeIndexHtmlCacheHash(indexHtmlPath: string): string;

export declare function stampServiceWorkerAppCache(
  distDir: string
): { hash: string; distSwPath: string } | null;
