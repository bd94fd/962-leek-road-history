// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Wave 71 (Notion Sync #22): Medieval Bucknall lordship records, lay subsidies, 1842 stoppages & quarantined leads', () => {
  it('synchronizes SOURCES_COUNT to 2407 and registers the four newly verified medieval primary sources', () => {
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(2407);
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

    expect(SOURCES.tna_c134_56_1_verdon_ipm_1316.url).toBe(
      'https://discovery.nationalarchives.gov.uk/details/r/C9719931'
    );
    expect(SOURCES.ia_cipm_vol7_no83_verdon_1327_1332.url).toBe(
      'https://archive.org/details/calendarofinquis07lond'
    );
    expect(SOURCES.bho_wsas_vol7_1327_buckenale.url).toBe(
      'https://www.british-history.ac.uk/staffs-hist-collection/vol7/pt1/pp197-215'
    );
    expect(SOURCES.bho_wsas_vol10_1332_fenton_buckenhale.url).toBe(
      'https://www.british-history.ac.uk/staffs-hist-collection/vol10/pt1/pp87-102'
    );
  });

  it('fixes the 1355 Bartholomew de Burghersh IPM citation to printed p. 162 (IA scan p. 367) and enriches timeline details', () => {
    const ipmSource = SOURCES.ia_wsas_1913_p367_bucknall_ipm_1355;
    expect(ipmSource.label).toContain('printed p. 162 (IA scan p. 367)');
    expect(ipmSource.label).toContain('Bartholomew de Burghersh the elder');
    expect(ipmSource.archiveRef).toContain('printed p. 162');
    expect(ipmSource.archiveRef).toContain('367');

    const ipmEvent = TIMELINE.find((e) => e.id === '1355-bucknall-inquisition-post-mortem');
    expect(ipmEvent).toBeDefined();
    expect(ipmEvent?.detail).toContain('WSAS 1913, p. 162 [IA scan p. 367]');
    expect(ipmEvent?.detail).toContain('Bartholomew de Burghersh the elder');
    expect(ipmEvent?.detail).toContain('Barony of Alveton');
    expect(ipmEvent?.detail).toContain('Thomas Benet');
    expect(ipmEvent?.detail).toContain('John Aleyn');
  });

  it('adds the dedicated 1316-1332 Alveton / de Verdun Buckenhale extents timeline entry', () => {
    expect(TIMELINE.length).toBeGreaterThanOrEqual(114);
    const extentsEvent = TIMELINE.find(
      (e) => e.id === '1316-1332-alveton-verdon-buckenhale-extents'
    );
    expect(extentsEvent).toBeDefined();
    expect(extentsEvent?.era).toBe('Medieval');
    expect(extentsEvent?.year).toBe('1316–1332');
    expect(extentsEvent?.landmarkId).toBe('st-mary-the-virgin-church-bucknall');
    expect(extentsEvent?.sourceIds).toEqual(
      expect.arrayContaining([
        'tna_c134_56_1_verdon_ipm_1316',
        'ia_cipm_vol7_no83_verdon_1327_1332',
        'wsas_vol11_p133_verdun_concord_1331',
        'wsas_vol11_p139_burgherssh_concord_1334',
      ])
    );
    expect(extentsEvent?.detail).toContain('Stuthe');
    expect(extentsEvent?.detail).toContain('27 May, 2 Edw. III');
    expect(extentsEvent?.detail).toContain('D3272/5/11/1');
  });

  it('refines 1327 and 1332-33 lay subsidy precision and links BHO printed-transcript sources', () => {
    expect(SOURCES.wsas_vol7_p198_lay_subsidy_1327.label).toContain('18 taxpayer rows');
    expect(SOURCES.wsas_vol7_p198_lay_subsidy_1327.label).not.toContain('15 named taxpayers');

    const taxEvent = TIMELINE.find((e) => e.id === '1327-early-village-tax-rolls');
    expect(taxEvent).toBeDefined();
    expect(taxEvent?.detail).toContain('18 taxpayer rows');
    expect(taxEvent?.detail).toContain('Henrico');
    expect(taxEvent?.detail).toContain('101s. 8d.');
    expect(taxEvent?.detail).toContain('Fenton’ Culvart et Buckenhale');
    expect(taxEvent?.sourceIds).toEqual(
      expect.arrayContaining([
        'bho_wsas_vol7_1327_buckenale',
        'bho_wsas_vol10_1332_fenton_buckenhale',
      ])
    );
  });

  it('expands coal-miners-under-bucknall with 1842 colliery stoppages and tightens 1959 casualty attribution', () => {
    const coalStory = LOCAL_STORIES.find((s) => s.id === 'coal-miners-under-bucknall');
    expect(coalStory).toBeDefined();
    expect(coalStory?.sourceIds).toContain('hansard_1842_07_21_vol65_c433_hanley_collieries');
    const storyText = (coalStory?.paragraphs ?? []).join(' ');
    expect(storyText).toContain('Hanley and Bucknall Colliery');
    expect(storyText).toContain('Blakelow Colliery');
    expect(storyText).toContain('Abbey Hulton Colliery');

    const roadEvent = TIMELINE.find((e) => e.id === '1959-leek-road-widening-safety-debate');
    expect(roadEvent?.detail).toContain('Nugent’s Commons reply');
    expect(roadEvent?.detail).toContain('independently audited police returns');
  });

  it('quarantines both unverified Wave 71 medieval leads in secondaryLeads.json', () => {
    const cadburyLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_bham_cadbury_xms489_7a_1293_buckenhale'
    );
    const haggerLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_hagger_1998_de_verdun_thesis_bucknall'
    );

    expect(cadburyLead).toBeDefined();
    expect(cadburyLead?.verificationStatus).toBe('unverified');
    expect(cadburyLead?.evidenceConfidence).toBe('unconfirmed');
    expect(cadburyLead?.promotedRecordId).toBeNull();

    expect(haggerLead).toBeDefined();
    expect(haggerLead?.verificationStatus).toBe('promoted');
    expect(haggerLead?.evidenceConfidence).toBe('unconfirmed');
    expect(haggerLead?.promotedRecordId).toBeTruthy();
  });
});
