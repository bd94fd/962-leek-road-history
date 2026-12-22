import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import imageManifest from '../data/imageManifest.json';
import { GALLERY_COUNT, SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Phase 5A research bundles (Notion Syncs #39–47 & Quarantined Lead Promotions)', () => {
  it('maintains live count parity for SOURCES_COUNT (4402), GALLERY_COUNT (2434), and TIMELINE (163)', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBe(4402);
    expect(imageManifest.length).toBe(GALLERY_COUNT);
    expect(GALLERY_COUNT).toBe(2434);
    expect(TIMELINE.length).toBe(163);
  });

  it('replaces the 1881 Sneyd predecessor with the 1942 operator on rec-sneyd-colliery-1942-explosion-inquiry', () => {
    const rec = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-sneyd-colliery-1942-explosion-inquiry'
    );
    expect(rec).toBeDefined();
    expect(rec?.sourceIds).toContain('tna_bt31_37489_68090_sneyd_1900_1958');
    expect(rec?.sourceIds).toContain('sro_d876_add_sneyd_1896_1949');
    expect(rec?.sourceIds).not.toContain('tna_bt31_2902_16126_sneyd');
  });

  it('registers the 1204–1227 medieval milestone and logs excluded homonyms', () => {
    const milestone = TIMELINE.find((e) => e.id === '1204-de-verdun-audley-bucknall');
    expect(milestone).toBeDefined();
    expect(milestone?.year).toBe('1204–1227');
    expect(milestone?.sourceIds).toContain('wsas_vol3_pt1_p170_de_verdun_fine_1204');
    expect(milestone?.sourceIds).toContain('tna_e326_12466_audley_charter_1226_27');

    const excludedText = JSON.stringify(archivalRecords.excludedHomonyms);
    expect(excludedText).toContain('D7334132');
    expect(excludedText).toContain('BT 31/7130/50289');
    expect(excludedText).toContain('MT 6/1820/5');
    expect(excludedText).toContain('D615/PX/9/3');
    expect(excludedText).toContain('SY/385/K63/3');
  });

  it('registers 1850 Ivy House (Manchester M136/2/3/1414) and 1862–63 NSR statute records', () => {
    const m136 = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-manchester-m136-haslam-ivy-house-1850'
    );
    expect(m136).toBeDefined();
    expect(m136?.sourceIds).toContain('manchester_m136_2_3_1414_haslam_ivy_house_1850');

    const nsr = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-gazette-1862-1863-nsr-burslem-cheddleton-act'
    );
    expect(nsr).toBeDefined();
    expect(nsr?.sourceIds).toContain('london_gazette_22683_nsr_burslem_cheddleton_1862');
    expect(nsr?.sourceIds).toContain('london_gazette_22753_nsr_royal_assent_1863');
  });

  it('registers both 2017 CC BY-SA 2.0 Red Lion plates with unlisted-building caveat on corridor-inns-and-pubs', () => {
    const redLionFiles = [
      'commons_2017_red_lion_bucknall_5607390.jpg',
      'commons_2017_red_lion_bucknall_5618068.jpg',
    ];
    for (const file of redLionFiles) {
      const item = imageManifest.find((m) => m.file === file);
      expect(item).toBeDefined();
      expect(item?.caption.toLowerCase()).toContain('unlisted');
    }

    const pubsStory = LOCAL_STORIES.find((s) => s.id === 'corridor-inns-and-pubs');
    expect(pubsStory).toBeDefined();
    const storyFiles = pubsStory?.galleryImageFiles ?? [];
    expect(storyFiles).toContain('commons_2017_red_lion_bucknall_5607390.jpg');
    expect(storyFiles).toContain('commons_2017_red_lion_bucknall_5618068.jpg');
  });

  it('reconciles secondaryLeads.json promotions, rejections, quarantines, and factual corrections', () => {
    const byId = new Map(secondaryLeads.leads.map((l) => [l.id, l]));

    // Sampson Hawkins correction (not Moses Hawkins)
    const hawkins = byId.get('lead_staffs_name_indexes_shelton_finney_township_boundary');
    expect(hawkins).toBeDefined();
    expect(JSON.stringify(hawkins)).toContain('Sampson Hawkins');

    // Cooke (2021) Midland History correction
    const cooke = byId.get('lead_finney_gardens_cricket_1874_health');
    expect(cooke?.verificationStatus).toBe('promoted');
    expect(cooke?.notes).toContain('Midland History');

    // Strictly quarantined leads stay unverified
    expect(byId.get('lead_bham_cadbury_xms489_7a_1293_buckenhale')?.verificationStatus).toBe(
      'unverified'
    );
    expect(byId.get('lead_epns_d593_b_1_20_bokenhale_13c')?.verificationStatus).toBe('unverified');

    // Home Guard & WVS SRO promotions & out-of-locality rejections
    const d421_6 = secondaryLeads.leads.find((l) =>
      l.citedPrimaryReferences.some((c) => c.reference === 'D421/2/6')
    );
    const d615 = secondaryLeads.leads.find((l) =>
      l.citedPrimaryReferences.some((c) => c.reference === 'D615/PX/9/3')
    );
    expect(d421_6?.verificationStatus).toBe('promoted');
    expect(d615?.verificationStatus).toBe('rejected');
  });
});
