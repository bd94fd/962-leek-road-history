// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

describe('Wave 63 — Historic Photos, Aerials & Primary Corridor Records', () => {
  it('maintains synchronized gallery, source, landmark, and statutory heritage totals', () => {
    expect(GALLERY_ITEMS).toHaveLength(GALLERY_COUNT);
    expect(GALLERY_COUNT).toBeGreaterThanOrEqual(1271);
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(127);
    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(66);
  });

  it('applies mandatory Staffordshire Past Track capture-date corrections', () => {
    const spt12087 = GALLERY_ITEMS.find((i) => i.sourceId === 'pasttrack_12087');
    const spt32665 = GALLERY_ITEMS.find((i) => i.sourceId === 'pasttrack_32665');
    const spt17676 = GALLERY_ITEMS.find((i) => i.sourceId === 'pasttrack_17676');
    const spt7090 = GALLERY_ITEMS.find((i) => i.sourceId === 'pasttrack_7090');

    expect(spt12087?.date).toBe('1900–1940');
    expect(spt12087?.caption).toContain('1861');
    expect(spt32665?.date).toBe('February 1964');
    expect(spt32665?.caption).toContain('1930–1931');
    expect(spt17676?.date).toBe('1971');
    expect(spt7090?.date).toBe('1950–1961');
    expect(spt7090?.caption).toContain('pre-1962');
  });

  it('never commits BFI fallback icon and keeps 2 BFI records source-only', () => {
    expect(GALLERY_ITEMS.some((i) => i.file.includes('bfi.png'))).toBe(false);
    expect(SOURCES.bfi_1925_stoke_on_trent_city_status_ceremony).toBeDefined();
    expect(SOURCES.bfi_1901_congregation_at_hanley_old_church).toBeDefined();
  });

  it('repairs the truncated Hansard 2020 flooding UUID and registers Parts 5–7 primary records', () => {
    expect(SOURCES.hansard_2020_10_07_flooding_staffordshire_bucknall.url).toContain(
      '15FC9CA3-C786-4DB2-B1BD-4C6B35D34011'
    );
    expect(SOURCES.tna_bt51_107_371877).toBeDefined();
    expect(SOURCES.uksi_1994_551_downfields_bridge).toBeDefined();
    expect(SOURCES.gazette_1863_22776_p4788_charles_billington).toBeDefined();
    expect(SOURCES.nhle_1195835_st_bartholomew_norton).toBeDefined();
    expect(SOURCES.lpl_icbs_13383_milton_plans_1963).toBeDefined();
  });

  it('adds Grade II St Bartholomew Norton-in-the-Moors pin and updates Cluster A/B/C leads', () => {
    const stBart = MAP_LANDMARKS.find((l) => l.id === 'st-bartholomew-norton-in-the-moors');
    expect(stBart).toBeDefined();
    expect(stBart?.lat).toBeCloseTo(53.060487, 5);
    expect(stBart?.lon).toBeCloseTo(-2.159572, 5);
    expect(GALLERY_BY_FILE.get('commons_2022_st_bartholomew_norton_7375703.jpg')).toBeDefined();

    const trough = secondaryLeads.leads.find(
      (l) => l.id === 'lead_red_haired_stokie_ivy_house_trough'
    );
    expect(trough?.placeNames).toContain('Bucknall New Road');
    expect(trough?.personalNames).toContain('Godfrey Wedgwood');
    expect(trough?.dates).toContain('September 1879');

    const miltonLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_acny_milton_st_philip_james'
    );
    expect(miltonLead?.promotedRecordId).toBe('w63_milton_st_philip_james_primary');

    const sneydStreets = secondaryLeads.leads.find(
      (l) => l.id === 'lead_potteries_streets_sneyd_green'
    );
    expect(sneydStreets?.promotedRecordId).toBeNull();

    expect(archivalRecords.excludedHomonyms.some((h) => h.name.includes('54007'))).toBe(true);
  });
});
