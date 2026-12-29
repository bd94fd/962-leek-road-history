// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Notion Sync #69 — Hansard Ingestion, Factual Wording Corrections & Quarantine Guardrails', () => {
  it('registers both newly verified Hansard primary records and keeps SOURCES_COUNT synchronized', () => {
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(4893);

    const h1954 = SOURCES.hansard_1954_03_03_vol524_leek_road;
    expect(h1954).toBeDefined();
    expect(h1954.repository).toBe('UK Parliament Hansard');
    expect(h1954.sourceTier).toBe('official');
    expect(h1954.url).toBe(
      'https://api.parliament.uk/historic-hansard/written_answers/1954/mar/03/leek-road-stoke-on-trent'
    );
    expect(h1954.label).toContain('314 casualties');
    expect(h1954.label).toContain('10 fatal');
    expect(h1954.label).toContain('56 serious');
    expect(h1954.label).toContain('248 slight');

    const h1953 = SOURCES.hansard_1953_07_31_vol518_mining_subsidence;
    expect(h1953).toBeDefined();
    expect(h1953.repository).toBe('UK Parliament Hansard');
    expect(h1953.sourceTier).toBe('official');
    expect(h1953.url).toBe(
      'https://api.parliament.uk/historic-hansard/commons/1953/jul/31/mining-subsidence'
    );
    expect(h1953.label).toContain('Stoke-under-Trent');
    expect(h1953.label).toContain('£36,000/yr');
    expect(h1953.label).toContain('£1.2m NCB');
    expect(h1953.label).toContain('£600k Government');
  });

  it('applies factual wording corrections and Engineering 1948 attribution to potteries-unrest-1842-and-clean-air', () => {
    const story = LOCAL_STORIES.find((s) => s.id === 'potteries-unrest-1842-and-clean-air');
    expect(story).toBeDefined();
    const prose = story?.paragraphs.join(' ') ?? '';
    expect(prose).not.toContain('those 432 names');
    expect(prose).toContain('those 432 recorded casualties');
    expect(prose).not.toContain('Every wet winter evening brought fresh crashes.');
    expect(story?.sourceIds).toContain('ia_engineering_1948_bridge');
    expect(story?.didYouKnow).toContain('16 July 1948');
    expect(story?.didYouKnow).toContain('British Railways (London Midland Region)');
    expect(story?.didYouKnow).toContain('Stoke-on-Trent Corporation');

    const track = audioNarrationScripts.tracks['story:potteries-unrest-1842-and-clean-air'];
    expect(track).toBeDefined();
    const narration = track.segments.join(' ');
    expect(narration).not.toContain('those 432 names');
    expect(narration).toContain('those 432 recorded casualties');
    expect(narration).not.toContain('Every wet winter evening brought fresh crashes.');
  });

  it('keeps 1954 and 1959 Leek Road Hansard returns strictly separate in TIMELINE and links the 1953 subsidence debate', () => {
    const roadEvent = TIMELINE.find((e) => e.id === '1959-leek-road-widening-safety-debate');
    expect(roadEvent).toBeDefined();
    expect(roadEvent?.sourceIds).toContain('hansard_1954_03_03_vol524_leek_road');
    expect(roadEvent?.sourceIds).toContain('hansard_1959_07_22_vol609_stoke_milton_road');
    expect(roadEvent?.detail).toContain('3 March 1954');
    expect(roadEvent?.detail).toContain('314 casualties');
    expect(roadEvent?.detail).toContain('22 July 1959');
    expect(roadEvent?.detail).toContain('432 casualties');

    const subEvent = TIMELINE.find((e) => e.id === '1938-hanley-mining-subsidence-debates');
    expect(subEvent).toBeDefined();
    expect(subEvent?.sourceIds).toContain('hansard_1953_07_31_vol518_mining_subsidence');
    expect(subEvent?.detail).toContain('Stoke-under-Trent');
  });

  it('excludes Northwood Road, Fenton as a homonym and keeps Sync #69 secondary leads strictly quarantined', () => {
    const fentonHomonym = archivalRecords.excludedHomonyms.find((h) =>
      h.name.includes('Northwood Road, Fenton')
    );
    expect(fentonHomonym).toBeDefined();

    const quarantinedIds = [
      'lead_red_haired_stokie_disused_mines',
      'lead_acny_bucknall_about_us',
      'lead_sync58_tollhouse_st176_ivy_house',
      'lead_sync58_staffs_her_mst22343',
      'lead_sync58_staffs_her_mst22374',
    ] as const;

    for (const id of quarantinedIds) {
      const lead = secondaryLeads.leads.find((l) => l.id === id);
      expect(lead).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
    }

    const acny = secondaryLeads.leads.find((l) => l.id === 'lead_acny_bucknall_about_us');
    expect(acny?.notes).toContain('620390');
    expect(acny?.notes).toContain('20-055X');
    expect(acny?.notes).toContain('ST2 9BJ');

    const ivyHouse = secondaryLeads.leads.find(
      (l) => l.id === 'lead_sync58_tollhouse_st176_ivy_house'
    );
    expect(ivyHouse?.notes).toContain('the-ivy-house-trough-bucknall');
  });
});
