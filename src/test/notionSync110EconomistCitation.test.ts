// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';

const ECONOMIST_SOURCE_ID =
  'ia_economist_1875_10_02_p1183_bucknall_church_colliery_whitehead' as const;
const CANONICAL_IA_URL =
  'https://archive.org/details/sim_economist_1875-10-02_33_1675/page/1183/mode/1up';
const VERBATIM_ENTRY =
  'Henry Whitehead, Bucknall Church Colliery, near Hanley, and Winton terrace, Stoke-upon-Trent.';

describe('Notion Sync #110 — The Economist (2 Oct 1875, p. 1183) Bucknall Church Colliery corroboration', () => {
  it('registers the canonical Internet Archive source and keeps SOURCES_COUNT synchronized', () => {
    const src = SOURCES[ECONOMIST_SOURCE_ID];
    expect(src).toBeDefined();
    expect(src.url).toBe(CANONICAL_IA_URL);
    expect(src.url).not.toContain('wikimedia.org');
    expect(src.repository).toBe('Internet Archive');
    expect(src.sourceTier).toBe('primary');
    expect(src.archiveRef).toContain('Vol. XXXIII, No. 1,675');
    expect(src.archiveRef).toContain('2 October 1875');
    expect(src.archiveRef).toContain('p. 1183');
    expect(src.archiveRef).toContain('leaf 24');
    expect(src.accessNote).toContain(VERBATIM_ENTRY);
    expect(src.accessNote).toMatch(/zero link to 962 Leek Road or Trent Terrace/i);

    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5991);
  });

  it('links the corroborating Economist citation to rec-gazette-1875-1876-bucknall-church-colliery-whitehead with strict guardrails', () => {
    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-gazette-1875-1876-bucknall-church-colliery-whitehead'
    );
    expect(rec).toBeDefined();
    expect(rec?.transcriptionStatus).toBe('verified');
    expect(rec?.evidenceConfidence).toBe('verified');
    expect(rec?.sourceIds).toContain(ECONOMIST_SOURCE_ID);
    expect(rec?.transcriptionText).toContain('Vol. XXXIII, No. 1,675 (2 October 1875)');
    expect(rec?.transcriptionText).toContain('printed p. 1183 (Internet Archive leaf 24)');
    expect(rec?.transcriptionText).toContain('THE GAZETTE OF LAST NIGHT. / BANKRUPTS.');
    expect(rec?.transcriptionText).toContain(VERBATIM_ENTRY);
    expect(rec?.notes).toMatch(/zero link to 962 Leek Road or Trent Terrace/i);
    expect(rec?.notes).toMatch(/9307/);
    expect(rec?.notes).toMatch(/loc-375822/);
  });

  it('does not create a duplicate Bucknall Church Colliery story', () => {
    const collieryStories = LOCAL_STORIES.filter((s) => s.id.includes('bucknall-church-colliery'));
    expect(collieryStories).toHaveLength(0);
    expect(LOCAL_STORIES.some((s) => s.id === 'coal-miners-under-bucknall')).toBe(true);
  });
});
