// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARCHIVAL_DATASET, deriveArchiveSlots } from '../data/deriveHistory';
import { BGS_BOREHOLES } from '../data/mapData';
import { OVERVIEW_SOURCES } from '../data/overviewSources';
import secondaryLeadsJson from '../data/secondaryLeads.json';
import { SOURCES, type SourceRecord } from '../data/sources';
import type { SourceBacklink } from './sourceBacklinks';

function loadAllShardedBacklinks(): Record<string, SourceBacklink[]> {
  const dir = path.resolve(import.meta.dirname, '..', 'data', 'sourceBacklinks');
  const out: Record<string, SourceBacklink[]> = {};
  for (const file of fs
    .readdirSync(dir)
    .filter((f) => /^b\d+\.json$/.test(f))
    .sort()) {
    const payload = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as {
      t: SourceBacklink[];
      m: Record<string, number[]>;
    };
    for (const [sid, indices] of Object.entries(payload.m)) {
      out[sid] = indices.map((idx) => payload.t[idx]);
    }
  }
  return out;
}

const TARGET_LAT = 53.02656;
const TARGET_LON = -2.15276;

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6_371_000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

describe('Wave 65 Archive backlinks, source tiers, secondary leads, and borehole distances', () => {
  it('resolves 100% of Archive backlink pills in sourceBacklinks.json to visible source cards', () => {
    const allSourceIds = new Set<string>([
      ...Object.keys(SOURCES),
      ...Object.keys(OVERVIEW_SOURCES),
    ]);
    const archiveSlotMap = new Map(
      deriveArchiveSlots(ARCHIVAL_DATASET).map((slot) => [slot.id, slot])
    );

    const backlinksBySource = loadAllShardedBacklinks();
    const archivePills = Object.values(backlinksBySource).flatMap((pills) =>
      pills.filter((pill) => pill.section === 'Archive' && pill.tab === 'sources')
    );
    expect(archivePills.length).toBeGreaterThan(0);

    for (const pill of archivePills) {
      expect(typeof pill.item).toBe('string');
      expect(pill.item).toMatch(/^source-/);
      const rawId = (pill.item ?? '').replace(/^source-/, '');
      expect(allSourceIds.has(rawId)).toBe(true);

      if (pill.q?.startsWith('archive-slot:')) {
        const slotId = pill.q.slice('archive-slot:'.length);
        const slot = archiveSlotMap.get(slotId);
        expect(slot).toBeDefined();
        expect(slot?.sourceIds).toContain(rawId);
      } else {
        expect(pill.q).toBeUndefined();
      }
    }
  });

  it('enforces canonical domain-level sourceTier policy across SOURCES and OVERVIEW_SOURCES', () => {
    const officialHosts = new Set([
      'thegazette.co.uk',
      'hansard.parliament.uk',
      'legislation.gov.uk',
      'britainfromabove.org.uk',
    ]);
    const primaryHosts = new Set([
      'discovery.nationalarchives.gov.uk',
      'collections.canalrivertrust.org.uk',
      'collection.sciencemuseumgroup.org.uk',
      'collections.vam.ac.uk',
      'wellcomecollection.org',
    ]);
    const combined: SourceRecord[] = [
      ...(Object.values(SOURCES) as SourceRecord[]),
      ...(Object.values(OVERVIEW_SOURCES) as SourceRecord[]),
    ];
    for (const src of combined) {
      if (!src.url) continue;
      const host = new URL(src.url).hostname.replace(/^www\./, '').toLowerCase();
      if (officialHosts.has(host)) {
        expect(src.sourceTier, `${src.id} (${host})`).toBe('official');
      } else if (primaryHosts.has(host) && !src.url.includes('/details/r/C13339')) {
        expect(src.sourceTier, `${src.id} (${host})`).toBe('primary');
      }
    }
  });

  it('marks the three promoted secondaryLeads.json entries as promoted with valid promotedRecordId', () => {
    const expectedPromoted = [
      'lead_bucknall_memorial_inscriptions_twigg_brownsword',
      'lead_vch_staffs_vol8_hulton_lordship',
      'lead_potteries_abbey_hulton_district',
    ];
    const leadMap = new Map(secondaryLeadsJson.leads.map((l) => [l.id, l]));
    for (const id of expectedPromoted) {
      const lead = leadMap.get(id);
      expect(lead, `Missing lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('promoted');
      expect(typeof lead?.promotedRecordId).toBe('string');
      expect((lead?.promotedRecordId ?? '').length).toBeGreaterThan(0);
    }
  });

  it('keeps Ivy House Drawbridge boreholes SJ84NE2118-2120 at ~460 m SW and all borehole distances within 50 m of haversine', () => {
    for (const id of ['SJ84NE2118', 'SJ84NE2119', 'SJ84NE2120']) {
      const bh = BGS_BOREHOLES.find((b) => b.id === id);
      expect(bh).toBeDefined();
      expect(bh?.location).toBe('Ivy House Drawbridge (~460 m SW of 962 Leek Road)');
    }

    for (const bh of BGS_BOREHOLES) {
      const match = bh.location.match(/~([\d,]+)\s*m\b/);
      if (!match) continue;
      const claimed = Number(match[1].replace(/,/g, ''));
      const actual = haversineMeters(TARGET_LAT, TARGET_LON, bh.lat, bh.lon);
      expect(
        Math.abs(claimed - actual),
        `${bh.id}: claimed ~${claimed} m vs actual ${actual.toFixed(1)} m`
      ).toBeLessThanOrEqual(50);
    }
  });
});
