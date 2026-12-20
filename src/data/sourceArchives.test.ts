// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildWaybackUrl, getSourceArchiveById } from './sourceArchives';
import sourceArchivesRaw from './sourceArchives.json';

const CAPTURED = sourceArchivesRaw.captured as Record<string, string>;
const EXEMPT = sourceArchivesRaw.exempt as Record<string, string>;

describe('sourceArchives generated lookup', () => {
  it('reports a captured archive with a derived ISO capture date', () => {
    const [id, timestamp] = Object.entries(CAPTURED)[0];
    const archive = getSourceArchiveById(id);
    expect(archive.status).toBe('captured');
    if (archive.status !== 'captured') return;
    expect(archive.timestamp).toBe(timestamp);
    expect(archive.capturedAt).toBe(
      `${timestamp.slice(0, 4)}-${timestamp.slice(4, 6)}-${timestamp.slice(6, 8)}`
    );
  });

  it('reports the written reason for exempt sources', () => {
    const [id, reason] = Object.entries(EXEMPT)[0];
    expect(getSourceArchiveById(id)).toEqual({ status: 'exempt', reason });
  });

  it('reports pending for sources with no captured timestamp or exemption', () => {
    expect(getSourceArchiveById('definitely_not_a_source_id')).toEqual({ status: 'pending' });
    expect(getSourceArchiveById('')).toEqual({ status: 'pending' });
  });

  it('stores 14-digit capture timestamps and no full snapshot URLs', () => {
    for (const [id, timestamp] of Object.entries(CAPTURED)) {
      expect(timestamp, `${id} has a malformed timestamp`).toMatch(/^\d{14}$/);
    }
    expect(Object.keys(CAPTURED).filter((id) => id in EXEMPT)).toEqual([]);
  });

  it('gives every exempt entry a written reason', () => {
    for (const [id, reason] of Object.entries(EXEMPT)) {
      expect(reason.trim(), `${id} is missing an exemption reason`).toBeTruthy();
    }
  });

  it('rebuilds a canonical Wayback snapshot URL from a timestamp and source URL', () => {
    expect(buildWaybackUrl('20241105042318', 'https://example.org/a?b=1')).toBe(
      'https://web.archive.org/web/20241105042318/https://example.org/a?b=1'
    );
  });
});
