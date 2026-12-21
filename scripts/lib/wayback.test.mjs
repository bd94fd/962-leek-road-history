// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  extractAvailabilitySnapshot,
  isValidWaybackTimestamp,
  parseCdxSnapshot,
} from './wayback.mjs';

describe('scripts/lib/wayback.mjs', () => {
  it('builds canonical archive URLs via parseCdxSnapshot and extractAvailabilitySnapshot', () => {
    expect(
      parseCdxSnapshot([
        ['timestamp', 'original', 'statuscode'],
        ['20241105042318', 'https://example.org/record/1', '200'],
      ])
    ).toEqual({
      timestamp: '20241105042318',
      archivedUrl: 'https://web.archive.org/web/20241105042318/https://example.org/record/1',
    });

    expect(
      extractAvailabilitySnapshot({
        url: 'https://example.org/record/1',
        archived_snapshots: {
          closest: {
            available: true,
            status: '200',
            timestamp: '20241105042318',
            url: 'http://web.archive.org/web/20241105042318/https://example.org/record/1',
          },
        },
      })
    ).toEqual({
      timestamp: '20241105042318',
      archivedUrl: 'https://web.archive.org/web/20241105042318/https://example.org/record/1',
    });
  });

  it('validates real UTC calendar timestamps and rejects invalid or future dates', () => {
    const fixedNow = new Date(Date.UTC(2026, 11, 21, 12, 0, 0));
    expect(isValidWaybackTimestamp('20241105042318', fixedNow)).toBe(true);
    expect(isValidWaybackTimestamp('20240229120000', fixedNow)).toBe(true); // 2024 is leap year
    expect(isValidWaybackTimestamp('20230229120000', fixedNow)).toBe(false); // 2023 not leap year
    expect(isValidWaybackTimestamp('20240230000000', fixedNow)).toBe(false); // Feb 30 impossible
    expect(isValidWaybackTimestamp('19950101000000', fixedNow)).toBe(false); // pre-Wayback
    expect(isValidWaybackTimestamp('20280101000000', fixedNow)).toBe(false); // beyond UTC ceiling
    expect(isValidWaybackTimestamp('20241105', fixedNow)).toBe(false); // too short
  });

  it('rejects non-Wayback hosts or invalid timestamps in availability snapshots', () => {
    expect(
      extractAvailabilitySnapshot({
        archived_snapshots: {
          closest: {
            available: true,
            status: '200',
            url: 'https://evil.example/web/20241105042318/https://example.org/a',
          },
        },
      })
    ).toBeNull();
    expect(
      extractAvailabilitySnapshot({
        archived_snapshots: {
          closest: {
            available: true,
            status: '200',
            url: 'https://web.archive.org/web/20240230000000/https://example.org/a',
          },
        },
      })
    ).toBeNull();
    expect(
      extractAvailabilitySnapshot({
        archived_snapshots: {
          closest: {
            available: true,
            status: '200',
            url: 'https://web.archive.org/web/20241105042318/',
          },
        },
      })
    ).toBeNull();
    expect(
      extractAvailabilitySnapshot({
        archived_snapshots: {
          closest: {
            available: true,
            status: '200',
            url: 'not a url',
          },
        },
      })
    ).toBeNull();
  });
});
