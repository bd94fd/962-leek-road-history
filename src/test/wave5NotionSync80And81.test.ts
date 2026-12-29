// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import sourceArchives from '../data/sourceArchives.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

const WAVE5_SOURCE_IDS = [
  'london_gazette_1918_berry_hill_warrington_30741',
  'london_gazette_1963_berry_hill_ncb_42909',
  'london_gazette_1976_berry_hill_ncb_46830',
  'london_gazette_1857_fenton_vivian_manor_21958',
  'cccbr_dove_11221_norton_st_bartholomew_bells',
] as const;

describe('Wave 5 — Notion Sync #80 (Berry Hill, Fenton Vivian, 1853 Ivy House Mill) & #81 (St Bartholomew Norton Bells & Quarantined Leads)', () => {
  it('registers all 5 net-new verified primary/official records and syncs counts', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5758);
    expect(sourceArchives.pendingBudget).toBeGreaterThanOrEqual(5087);
    expect(STORIES_COUNT).toBe(70);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(230);

    for (const sid of WAVE5_SOURCE_IDS) {
      expect(sid in SOURCES, `Missing Wave 5 sourceId: ${sid}`).toBe(true);
    }

    // 1857 Fenton Vivian Manor House guardrail
    const fentonManor = SOURCES.london_gazette_1857_fenton_vivian_manor_21958;
    expect(fentonManor.url).toBe('https://www.thegazette.co.uk/London/issue/21958/page/147');
    expect(fentonManor.accessNote).toContain('Philip Barnes Broade');
    expect(fentonManor.accessNote).toContain(
      'unverified Berryhill Fields medieval hall excavation'
    );

    // Enriched 1853 Gazette 21495 record with Ivy House Mill clause and non-NSR guardrail
    const gazette1853 = SOURCES.london_gazette_1853_abbey_hulton_21495;
    expect(gazette1853.url).toBe('https://www.thegazette.co.uk/London/issue/21495/page/3134');
    expect(gazette1853.accessNote).toContain('Richard Mountford Baddeley');
    expect(gazette1853.accessNote).toContain('Brock and Dunn');
    expect(gazette1853.accessNote).toContain('distinct from the North Staffordshire Railway');

    // CCCBR Dove's Guide Tower 11221 record for St Bartholomew's Norton bells
    const doveBells = SOURCES.cccbr_dove_11221_norton_st_bartholomew_bells;
    expect(doveBells.url).toBe('https://dove.cccbr.org.uk/tower/11221');
    expect(doveBells.accessNote).toContain('1930');
    expect(doveBells.accessNote).toContain('1949');
    expect(doveBells.accessNote).toContain('1948 cast-iron frame');
    expect(doveBells.accessNote).toContain('636 kg');
  });

  it('links new records in archivalRecords.json and timelineData.ts', () => {
    const berryHillRec = archivalRecords.transcriptions.find(
      (t) => t.id === 'cat-berry-hill-colliery-brickworks-1803-1977'
    );
    expect(berryHillRec?.sourceIds).toEqual(
      expect.arrayContaining([
        'london_gazette_1918_berry_hill_warrington_30741',
        'london_gazette_1963_berry_hill_ncb_42909',
        'london_gazette_1976_berry_hill_ncb_46830',
        'london_gazette_1857_fenton_vivian_manor_21958',
      ])
    );

    const ivyHouseRec = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-gazette-ivy-house-contextual-1829-1905'
    );
    expect(ivyHouseRec?.sourceIds).toContain('london_gazette_1853_abbey_hulton_21495');

    const nortonRec = archivalRecords.transcriptions.find(
      (t) => t.id === 'w63_norton_st_bartholomew_primary'
    );
    expect(nortonRec?.sourceIds).toContain('cccbr_dove_11221_norton_st_bartholomew_bells');

    const nortonBellsTimeline = TIMELINE.find(
      (e) => e.id === '1930-st-bartholomew-norton-taylor-bells'
    );
    expect(nortonBellsTimeline).toBeDefined();
    expect(nortonBellsTimeline?.sourceIds).toContain(
      'cccbr_dove_11221_norton_st_bartholomew_bells'
    );
  });

  it('weaves verified Wave 5 discoveries into both target Stories with zero homonyms', () => {
    const berryHill = LOCAL_STORIES.find((s) => s.id === 'berry-hill-colliery-and-brickworks');
    const norton = LOCAL_STORIES.find((s) => s.id === 'norton-in-the-moors-and-st-bartholomews');

    expect(berryHill).toBeDefined();
    expect(norton).toBeDefined();

    const berryProse = berryHill?.paragraphs.join(' ') ?? '';
    expect(berryProse).toContain('1918');
    expect(berryProse).toContain('Henry Warrington');
    expect(berryProse).toContain('1963');
    expect(berryProse).toContain('1976');
    expect(berryHill?.sourceIds).toEqual(
      expect.arrayContaining([
        'london_gazette_1918_berry_hill_warrington_30741',
        'london_gazette_1963_berry_hill_ncb_42909',
        'london_gazette_1976_berry_hill_ncb_46830',
        'london_gazette_1857_fenton_vivian_manor_21958',
      ])
    );

    const nortonProse = norton?.paragraphs.join(' ') ?? '';
    expect(nortonProse).toContain('John Taylor');
    expect(nortonProse).toContain('1930');
    expect(nortonProse).toContain('1948');
    expect(nortonProse).toContain('1949');
    expect(nortonProse).toContain('636-kilogram');
    expect(nortonProse).not.toMatch(/Norton Green|ST6 8PE/i);
    expect(norton?.sourceIds).toContain('cccbr_dove_11221_norton_st_bartholomew_bells');
  });

  it('keeps quarantined secondary leads strictly unverified with refined metadata and copyright guardrails', () => {
    const byId = new Map(secondaryLeads.leads.map((l) => [l.id, l]));

    for (const id of [
      'lead_tp_city_limits_015_berryhill',
      'lead_cmhrc_1880_ivy_house_colliery',
      'lead_acny_norton_st_bartholomew_guide',
      'lead_phs_how_created_caldon_canal',
    ]) {
      const lead = byId.get(id);
      expect(lead, `Missing lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const nortonGuide = byId.get('lead_acny_norton_st_bartholomew_guide');
    expect(nortonGuide?.notes).toContain('St Barts Guide 2024.pdf');
    expect(nortonGuide?.notes).toContain('1538 Hulton Abbey');
    expect(nortonGuide?.notes).toContain('1920 Norton Colliery');

    const phsCanal = byId.get('lead_phs_how_created_caldon_canal');
    expect(phsCanal?.notes).toContain('Billy%20Weston%20Hanley%20Park.mp3');
    expect(phsCanal?.notes).toContain('awc-127-B-extract-CaldonOpens.mp3');
    expect(phsCanal?.notes).toContain('Potteries Heritage Society');
    expect(phsCanal?.notes).toContain('NEVER download or republish');
  });
});
