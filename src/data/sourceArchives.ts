import sourceArchivesRaw from './sourceArchives.json';

export type SourceArchiveStatus = 'captured' | 'exempt' | 'pending';

export type SourceArchive =
  | { status: 'captured'; timestamp: string; capturedAt: string }
  | { status: 'exempt'; reason: string }
  | { status: 'pending' };

interface RawSourceArchives {
  version: number;
  pendingBudget?: number;
  captured?: Record<string, string>;
  exempt?: Record<string, string>;
}

const WAYBACK_SNAPSHOT_PREFIX = 'https://web.archive.org/web/';

const raw = sourceArchivesRaw as RawSourceArchives;
const CAPTURED_TIMESTAMP_BY_ID: Readonly<Record<string, string>> = raw.captured ?? {};
const EXEMPT_REASON_BY_ID: Readonly<Record<string, string>> = raw.exempt ?? {};

function capturedAtFromTimestamp(timestamp: string): string {
  return `${timestamp.slice(0, 4)}-${timestamp.slice(4, 6)}-${timestamp.slice(6, 8)}`;
}

/**
 * Snapshot URLs are rebuilt from the capture timestamp and the source's own URL
 * so `sourceArchives.json` stores a few KiB of timestamps instead of a full
 * Wayback URL for every citation.
 */
export function buildWaybackUrl(timestamp: string, sourceUrl: string): string {
  return `${WAYBACK_SNAPSHOT_PREFIX}${timestamp}/${sourceUrl}`;
}

export function getSourceArchiveById(id: string): SourceArchive {
  const timestamp = CAPTURED_TIMESTAMP_BY_ID[id];
  if (timestamp) {
    return { status: 'captured', timestamp, capturedAt: capturedAtFromTimestamp(timestamp) };
  }
  const reason = EXEMPT_REASON_BY_ID[id];
  if (reason) return { status: 'exempt', reason };
  return { status: 'pending' };
}
