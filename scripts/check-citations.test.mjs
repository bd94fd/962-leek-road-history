// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { countStatuses } from './archive-citations.mjs';
import { validateArchives } from './check-citations.mjs';
import { extractAvailabilitySnapshot } from './lib/wayback.mjs';

const TIMESTAMP = '20241105042318';

function buildFixture(overrides = {}) {
  return {
    sources: new Map([
      ['record_one', { id: 'record_one', url: 'https://www.example.org/record/1' }],
      ['offline_box', { id: 'offline_box', url: null }],
    ]),
    archives: {
      pendingBudget: 0,
      captured: { record_one: TIMESTAMP },
      exempt: { offline_box: 'Offline archive; no URL to snapshot' },
    },
    exemptions: { hosts: [], sources: [] },
    ...overrides,
  };
}

describe('scripts/check-citations.mjs validateArchives', () => {
  it('accepts a fully captured and exempt dataset', () => {
    const { errors, counts } = validateArchives(buildFixture());
    expect(errors).toEqual([]);
    expect(counts).toMatchObject({ total: 2, withUrl: 1, captured: 1, exempt: 1, pending: 0 });
  });

  it('treats a URL-bearing source with no captured timestamp as pending', () => {
    const fixture = buildFixture();
    delete fixture.archives.captured.record_one;
    const { errors, counts } = validateArchives(fixture);
    expect(counts.pending).toBe(1);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('record_one');
    expect(errors[0]).toContain('still pending');
  });

  it('fails on a malformed snapshot timestamp', () => {
    const fixture = buildFixture();
    fixture.archives.captured.record_one = '2024';
    const { errors } = validateArchives(fixture);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('malformed snapshot timestamp');
  });

  it('fails on an impossible snapshot timestamp', () => {
    const fixture = buildFixture();
    fixture.archives.captured.record_one = '20241399042318';
    const { errors } = validateArchives(fixture);
    expect(errors[0]).toContain('malformed snapshot timestamp');
  });

  it('fails when an entry names an unknown source id', () => {
    const fixture = buildFixture();
    fixture.archives.exempt.ghost_source = 'gone';
    const { errors } = validateArchives(fixture);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('unknown source id');
  });

  it('accepts pending sources within the committed pendingBudget', () => {
    const fixture = buildFixture();
    fixture.archives.pendingBudget = 1;
    delete fixture.archives.captured.record_one;
    const { errors, counts } = validateArchives(fixture);
    expect(errors).toEqual([]);
    expect(counts.pending).toBe(1);
  });

  it('fails when the pending backlog grows past pendingBudget', () => {
    const fixture = buildFixture();
    fixture.archives.pendingBudget = 1;
    delete fixture.archives.captured.record_one;
    fixture.sources.set('record_two', {
      id: 'record_two',
      url: 'https://www.example.org/record/2',
    });
    const { errors } = validateArchives(fixture);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('above the committed pendingBudget of 1');
  });

  it('fails when an exempt entry has no reason', () => {
    const fixture = buildFixture();
    fixture.archives.exempt.offline_box = '   ';
    const { errors } = validateArchives(fixture);
    expect(errors[0]).toContain('non-empty reason');
  });

  it('fails when a URL-bearing exempt entry is not backed by the exemptions file', () => {
    const fixture = buildFixture();
    delete fixture.archives.captured.record_one;
    fixture.archives.exempt.record_one = 'no snapshot';
    const { errors } = validateArchives(fixture);
    expect(errors[0]).toContain('not backed by scripts/source-archive-exemptions.json');
  });

  it('accepts a URL-bearing exempt entry backed by a host exemption', () => {
    const fixture = buildFixture();
    delete fixture.archives.captured.record_one;
    fixture.archives.exempt.record_one = 'Paywalled';
    fixture.exemptions = { hosts: [{ host: 'example.org', reason: 'Paywalled' }], sources: [] };
    expect(validateArchives(fixture).errors).toEqual([]);
  });

  it('fails when a source is both captured and exempt', () => {
    const fixture = buildFixture();
    fixture.archives.exempt.record_one = 'Duplicate';
    fixture.exemptions = { hosts: [{ host: 'example.org', reason: 'Duplicate' }], sources: [] };
    const { errors } = validateArchives(fixture);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('both captured and exempt');
  });

  it('fails when a captured entry belongs to a source with no URL', () => {
    const fixture = buildFixture();
    fixture.archives.captured.offline_box = TIMESTAMP;
    const { errors } = validateArchives(fixture);
    expect(errors[0]).toContain('no source URL to archive');
  });

  it('fails when a source with no URL carries no exemption', () => {
    const fixture = buildFixture();
    delete fixture.archives.exempt.offline_box;
    const { errors } = validateArchives(fixture);
    expect(errors[0]).toContain('no URL and no exemption');
  });

  it('validates archives.version as a positive integer when present', () => {
    const fixture = buildFixture();
    fixture.archives.version = 0;
    const { errors } = validateArchives(fixture);
    expect(errors.some((e) => e.includes('version'))).toBe(true);

    const okFixture = buildFixture();
    okFixture.archives.version = 1;
    expect(validateArchives(okFixture).errors).toEqual([]);
  });

  it('excludes both captured and URL-bearing exempt entries from pending in archive-citations countStatuses', () => {
    const entries = {
      src_captured: { status: 'captured', timestamp: TIMESTAMP },
      src_exempt_url: { status: 'exempt', reason: 'Paywalled' },
      src_offline: { status: 'exempt', reason: 'Offline' },
    };
    const withUrl = [{ id: 'src_captured' }, { id: 'src_exempt_url' }, { id: 'src_pending' }];
    expect(countStatuses(entries, withUrl)).toEqual({
      captured: 1,
      exempt: 2,
      pending: 1,
    });
  });

  it('requires HTTP 200 in extractAvailabilitySnapshot and rejects 204 and 302 captures', () => {
    const okPayload = {
      url: 'https://www.gov.uk/example',
      archived_snapshots: {
        closest: {
          available: true,
          status: '200',
          timestamp: TIMESTAMP,
          url: `http://web.archive.org/web/${TIMESTAMP}/https://www.gov.uk/example`,
        },
      },
    };
    expect(extractAvailabilitySnapshot(okPayload)).toEqual({
      timestamp: TIMESTAMP,
      archivedUrl: `https://web.archive.org/web/${TIMESTAMP}/https://www.gov.uk/example`,
    });

    for (const badStatus of ['204', '301', '302', '404', '500', undefined]) {
      const badPayload = {
        url: 'https://www.gov.uk/example',
        archived_snapshots: {
          closest: {
            available: true,
            status: badStatus,
            timestamp: TIMESTAMP,
            url: `http://web.archive.org/web/${TIMESTAMP}/https://www.gov.uk/example`,
          },
        },
      };
      expect(extractAvailabilitySnapshot(badPayload)).toBeNull();
    }
  });
});
