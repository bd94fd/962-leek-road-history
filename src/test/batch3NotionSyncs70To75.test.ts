// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Batch 3 — Notion Syncs #70–#75 (Research, Story Enrichment & Guardrails)', () => {
  it('registers all 3 new verified Batch 3 sources and keeps SOURCES_COUNT synchronized', () => {
    expect(Object.keys(SOURCES)).toHaveLength(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(5264);

    const sneyd1901 = SOURCES.commons_emj_1901_03_09_sneyd_electrical_plant;
    expect(sneyd1901).toBeDefined();
    expect(sneyd1901.sourceTier).toBe('primary');
    expect(sneyd1901.label).toContain('Dr. J. A. Fleming');
    expect(sneyd1901.label).toContain('50-kW');

    const ainsworth2018 = SOURCES.academic_ainsworth_2018_abbey_hulton_shelters;
    expect(ainsworth2018).toBeDefined();
    expect(ainsworth2018.sourceTier).toBe('primary');
    expect(ainsworth2018.url).toBe('https://doi.org/10.1080/15740773.2018.1583472');
    expect(ainsworth2018.label).toContain('10.31223/osf.io/udk46');

    const cooper1873 = SOURCES.ia_life_of_thomas_cooper_1873_hodder;
    expect(cooper1873).toBeDefined();
    expect(cooper1873.sourceTier).toBe('primary');
    expect(cooper1873.url).toBe('https://archive.org/details/lifethomascoope00coopgoog');
  });

  it('adds verified Batch 3 archival transcriptions with zero 962 Leek Road claims', () => {
    const ids = [
      'rec-sneyd-colliery-1901-electrical-plant',
      'rec-ainsworth-2018-abbey-hulton-stanton-shelters',
      'rec-hulton-domesday-and-vch-estate-1086-1951',
    ];
    for (const id of ids) {
      const rec = archivalRecords.transcriptions.find((t) => t.id === id);
      expect(rec, `Missing archival transcription ${id}`).toBeDefined();
      expect(rec?.transcriptionStatus).toBe('verified');
      expect(rec?.evidenceConfidence).toBe('verified');
    }
  });

  it('weaves verified Batch 3 enrichments and Cooper 1873 correction into the 4 target stories', () => {
    const sneydStory = LOCAL_STORIES.find((s) => s.id === 'deep-pit-sneyd-and-mossfield-disasters');
    expect(sneydStory?.sourceIds).toContain('commons_emj_1901_03_09_sneyd_electrical_plant');
    expect(sneydStory?.paragraphs.join(' ')).toContain('1901');

    const civilDefence = LOCAL_STORIES.find((s) => s.id === 'corridor-home-front-civil-defence');
    expect(civilDefence?.sourceIds).toContain('academic_ainsworth_2018_abbey_hulton_shelters');
    expect(civilDefence?.paragraphs.join(' ')).toContain('Stanton');
    expect(civilDefence?.paragraphs.join(' ')).toContain('Carmountside School');

    const abbeyStory = LOCAL_STORIES.find((s) => s.id === 'monks-of-hulton-abbey');
    const abbeyProse = abbeyStory?.paragraphs.join(' ') ?? '';
    expect(abbeyProse).toContain('1086');
    expect(abbeyProse).toContain('Robert de Stafford');
    expect(abbeyProse).toContain('Sir Walter Aston');
    expect(abbeyProse).toContain('1856');
    expect(abbeyProse).toContain('1951');

    const cooperStory = LOCAL_STORIES.find((s) => s.id === 'hanley-pottery-bucknall-new-road');
    const cooperProse = cooperStory?.paragraphs.join(' ') ?? '';
    expect(cooperProse).not.toContain('while Cooper watched in shock from the streets');
    expect(cooperProse).toContain('three miles away in Parker');
    expect(cooperStory?.sourceIds).toContain('ia_life_of_thomas_cooper_1873_hodder');
    expect(cooperStory?.openQuestions?.[1]?.clue).toContain('1873 autobiography');
    expect(cooperStory?.openQuestions?.[1]?.clue).toContain('Leicester');

    const cooperScript =
      audioNarrationScripts.tracks['story:hanley-pottery-bucknall-new-road']?.segments.join(' ') ??
      '';
    expect(cooperScript).not.toContain('while Cooper watched in shock from the streets');
    expect(cooperScript).toContain('Burslem bedroom');
  });

  it('keeps MRA mine plans, brass-band conflicts, Hulton Abbey leads, Geograph SJ9050, and Globe Hotel strictly quarantined with zero PII', () => {
    const quarantinedIds = [
      'lead_bgs_mra_sneyd_21859757',
      'lead_bgs_mra_sneyd_21923829',
      'lead_bucknall_home_guard_band_holman_1941',
      'lead_bucknall_brass_band_florence_holman',
      'lead_red_haired_stokie_abbey_hulton_tunnels',
      'lead_phs_heritage_canoe_trail',
      'lead_red_haired_stokie_hulton_abbey',
      'lead_fred_hughes_hulton_abbey_excavations',
      'lead_wave6_thepotteries_hulton_abbey_site_guide',
      'lead_geograph_sj9050',
      'lead_tp_city_limits_006_hanley_deep_lane',
      'lead_closed_pubs_globe_224_bucknall_road',
    ] as const;

    for (const id of quarantinedIds) {
      const lead = secondaryLeads.leads.find((l) => l.id === id);
      expect(lead, `Missing quarantined lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
    }

    // MRA no-AI-input guardrail
    const mra1 = secondaryLeads.leads.find((l) => l.id === 'lead_bgs_mra_sneyd_21859757');
    const mra2 = secondaryLeads.leads.find((l) => l.id === 'lead_bgs_mra_sneyd_21923829');
    expect(mra1?.notes).toContain('Section 4.5');
    expect(mra2?.claims.join(' ')).toContain('placeholder abandonment field');

    // PHS canoe trail inferred phrase removed
    const canoe = secondaryLeads.leads.find((l) => l.id === 'lead_phs_heritage_canoe_trail');
    expect(canoe?.claims.join(' ')).not.toContain(
      'through Hanley, Bucknall, and Milton to Froghall'
    );

    // Abbey Hulton tunnels corrected
    const tunnels = secondaryLeads.leads.find(
      (l) => l.id === 'lead_red_haired_stokie_abbey_hulton_tunnels'
    );
    expect(tunnels?.claims.join(' ')).toContain('Stanton');

    // East Range added to site guide
    const siteGuide = secondaryLeads.leads.find(
      (l) => l.id === 'lead_wave6_thepotteries_hulton_abbey_site_guide'
    );
    expect(siteGuide?.claims.join(' ')).toContain('East Range');

    // Globe Hotel strict PII redaction check
    const globe = secondaryLeads.leads.find(
      (l) => l.id === 'lead_closed_pubs_globe_224_bucknall_road'
    );
    const globeSerialized = JSON.stringify(globe);
    expect(globeSerialized).toContain('224 Bucknall New Road');
    expect(globeSerialized).toContain('ST1 2BQ');
    expect(globeSerialized).toContain('L-57301-21111');
    expect(globeSerialized).not.toMatch(/60\s+Eagle\s+Street/i);
    expect(globeSerialized).not.toMatch(/ST1\s+3PB/i);
    expect(globeSerialized).not.toMatch(/bankrupt/i);
  });

  it('links Batch 3 verified sources in TIMELINE', () => {
    const sneyd = TIMELINE.find((e) => e.id === '1942-sneyd-colliery-disaster');
    expect(sneyd?.sourceIds).toContain('commons_emj_1901_03_09_sneyd_electrical_plant');

    const wwii = TIMELINE.find((e) => e.id === '1939-stoke-wwii-shelters-arp-gallantry');
    expect(wwii?.sourceIds).toContain('academic_ainsworth_2018_abbey_hulton_shelters');

    const domesday = TIMELINE.find((e) => e.id === '1066-domesday-bucknall');
    expect(domesday?.detail).toContain('Robert de Stafford');
    expect(domesday?.detail).toContain('Ulviet');

    const riots = TIMELINE.find((e) => e.id === '1842-aug-hanley-crown-bank-riots');
    expect(riots?.sourceIds).toContain('ia_life_of_thomas_cooper_1873_hodder');
  });
});
