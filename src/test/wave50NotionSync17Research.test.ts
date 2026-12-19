// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';

const DOSSIER_PATH = path.resolve(process.cwd(), 'docs/962_leek_road_dossier.md');

describe('Wave 50 — Notion Sync #17 Verified Historical Research Integration', () => {
  it('synchronizes SOURCES_COUNT and registers stoke_city_her_service alongside enriched Past Track 42601 & 21375', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(1276);

    // 1845 Bucknall & Bagnall full township tithe map (Past Track 42601)
    const pt42601 = SOURCES.pasttrack_42601_tithe_map_1845;
    expect(pt42601.archiveRef).toContain('235/42601');
    expect(pt42601.archiveRef).toContain('B/A/15/62');
    expect(pt42601.url).toBe(
      'https://www.search.staffspasttrack.org.uk/Details.aspx?PageIndex=13&ResourceID=42601&SearchType=2&ThemeID=774'
    );
    expect(pt42601.accessNote).toContain('(FoSSA) Tithe Map Digitisation Project');
    expect(pt42601.accessNote).toContain('560.doc');
    expect(pt42601.accessNote).toContain('not yet georeferenced');

    // Visually verified White's 1851 Directory spread (Past Track 21375)
    const pt21375 = SOURCES.pasttrack_21375_whites_1851;
    expect(pt21375.archiveRef).toContain('21375-0.jpg');
    expect(pt21375.accessNote).toContain("*King's Arms (Wm. Adams — Bagnall)");
    expect(pt21375.accessNote).toContain('Sar. Brownsword');
    expect(pt21375.accessNote).toContain('Geo. Brownsword');
    expect(pt21375.accessNote).toContain('Thos. Brownsword (ironfounder, &c.)');
    expect(pt21375.accessNote).toContain('Abner Wedgwood');
    expect(pt21375.accessNote).toContain('do not prove family or business succession');

    // Stoke-on-Trent City Council HER service
    const stokeHer = SOURCES.stoke_city_her_service;
    expect(stokeHer).toBeDefined();
    expect(stokeHer.url).toBe(
      'https://www.stoke.gov.uk/info/20005/planning_and_building/225/request_information_from_the_historic_environment_record'
    );
    expect(stokeHer.accessNote).toContain('Stoke-on-Trent City Council HER');
  });

  it('enriches rec-bucknall-tithe-1845-whites-1851 with Plots 1164–1197, White’s 1851 spread, and provenance guardrails', () => {
    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-bucknall-tithe-1845-whites-1851'
    );
    expect(rec).toBeDefined();
    expect(rec?.sourceIds).toContain('pasttrack_42601_tithe_map_1845');
    expect(rec?.transcriptionText).toContain('Plots 1164–1197');
    expect(rec?.transcriptionText).toContain('Plot 1164 (John Tittensor');
    expect(rec?.transcriptionText).toContain(
      'Plot 1168 (owner George Twigg, occupier John Jackson'
    );
    expect(rec?.transcriptionText).toContain(
      'Plot 1174 (owner Sarah Twigg, occupier Thomas Brownsword'
    );
    expect(rec?.transcriptionText).toContain(
      'Plot 1177 (owner George Twigg, occupier John Brownsword'
    );
    expect(rec?.transcriptionText).toContain('Upper Long Butts');
    expect(rec?.transcriptionText).toContain('Pinfold Croft');
    expect(rec?.transcriptionText).toContain('Wheatley with Road');
    expect(rec?.transcriptionText).toContain('Upper & Lower Hook Wall');
    expect(rec?.transcriptionText).toContain("*King's Arms (Wm. Adams — Bagnall)");
    expect(rec?.transcriptionText).toContain('Hugh Booth Perry');
    expect(rec?.transcriptionText).toContain('Rev. Wm. M. Townsend B.A.');
    expect(rec?.notes).toContain('not yet georeferenced');
    expect(rec?.notes).toContain('Plot 1168 public house named in the index');
    expect(rec?.notes).toContain('do not prove family or business succession');
  });

  it('adds Keele GB 172 S S2279 & S2280 leads, 18 Dec 2026 access status, and Stoke-on-Trent HER jurisdiction to records and dossier', () => {
    expect(SOURCES.keele_sneyd_estate_manorial.archiveRef).toContain('2279–2280');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2279');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('S2280');
    expect(SOURCES.keele_sneyd_estate_manorial.accessNote).toContain('in-person consultation only');

    const keeleRec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-keele-sneyd-abbey-hulton-manorial-1680-1922'
    );
    expect(keeleRec?.transcriptionText).toContain(
      'S2279 (1878, pp. 260–262, plan of Carmountside Farm, Abbey Hulton)'
    );
    expect(keeleRec?.transcriptionText).toContain(
      'S2280 (1878, pp. 260–262, plan of Abbey Farm and the North Staffordshire Railway near Foxley Bridge)'
    );
    expect(keeleRec?.notes).toContain(
      'no transcripts, digital copies, or published versions exist'
    );

    const dossier = fs.readFileSync(DOSSIER_PATH, 'utf8');
    expect(dossier).toContain('S2279');
    expect(dossier).toContain('S2280');
    expect(dossier).toContain('in-person consultation only');
    expect(dossier).toContain('Stoke-on-Trent City Council HER');
    expect(dossier).toContain(
      'https://www.stoke.gov.uk/info/20005/planning_and_building/225/request_information_from_the_historic_environment_record'
    );
  });

  it('quarantines Bucknall Memorial Inscriptions (B19/B25) and 1835 Pigot Brownsword leads strictly in secondaryLeads.json', () => {
    const miLead = secondaryLeads.leads.find(
      (lead) => lead.id === 'lead_bucknall_memorial_inscriptions_twigg_brownsword'
    );
    expect(miLead).toBeDefined();
    expect(miLead?.sourceUrl).toBe('https://places.wishful-thinking.org.uk/STS/Bucknall/MIs.html');
    expect(miLead?.verificationStatus).toBe('promoted');
    expect(miLead?.promotedRecordId).toBe('rec-lillydale-colliery-disasters-1881-1883');
    expect(miLead?.evidenceConfidence).toBe('unconfirmed');
    expect(miLead?.claims.join(' ')).toContain('B19');
    expect(miLead?.claims.join(' ')).toContain('B25');

    const pigotLead = secondaryLeads.leads.find(
      (lead) => lead.id === 'lead_pigot_1835_staffs_brownsword_blacksmith'
    );
    expect(pigotLead).toBeDefined();
    expect(pigotLead?.verificationStatus).toBe('unverified');
    expect(pigotLead?.evidenceConfidence).toBe('unconfirmed');
    expect(pigotLead?.claims.join(' ')).toContain('John Brownsword, Bucknall');

    // Ensure neither lead leaked into primary archivalRecords.json
    const archivalJsonText = JSON.stringify(archivalRecords);
    expect(archivalJsonText).not.toContain('wishful-thinking.org.uk');
    expect(archivalJsonText).not.toContain('Pigot');
  });
});
