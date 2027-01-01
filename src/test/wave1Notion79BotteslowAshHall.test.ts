// @vitest-environment node
import { describe, expect, it } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import { STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import secondaryLeadsData from '../data/secondaryLeads.json';
import { getInlinePhotosForStory } from '../data/storyNarrativePolish';

describe('Wave 1 — Notion Sync #79 + Botteslow Manor & Job Meigh Ash Hall Stories', () => {
  it('corrects lead_fred_hughes_rushton_monks_route and logs 7 Sneyd Colliery, Burslem catalogue leads', () => {
    const byId = new Map(secondaryLeadsData.leads.map((lead) => [lead.id, lead]));

    const monksLead = byId.get('lead_fred_hughes_rushton_monks_route');
    expect(monksLead).toBeDefined();
    expect(monksLead?.verificationStatus).toBe('unverified');
    expect(monksLead?.promotedRecordId).toBeNull();
    expect(monksLead?.dates).not.toContain('1223');
    expect(monksLead?.dates).not.toContain('1538');
    expect(monksLead?.placeNames).not.toContain('Carmountside');
    expect(monksLead?.placeNames).not.toContain('Milton');
    expect(monksLead?.localityTags).not.toContain('Carmountside');
    expect(monksLead?.localityTags).not.toContain('Milton');
    expect(monksLead?.placeNames).toContain('Cobridge Grange');
    expect(monksLead?.placeNames).toContain('Sneyd Street');

    const sneydLeadIds = [
      'lead_sync79_sneyd_colliery_d1117_sc',
      'lead_sync79_sneyd_colliery_d3224_12',
      'lead_sync79_sneyd_colliery_d3224_309',
      'lead_sync79_sneyd_colliery_d1133_1_2',
      'lead_sync79_sneyd_colliery_d1133_1_11',
      'lead_sync79_sneyd_colliery_d321_m_b_72_73',
      'lead_sync79_sneyd_colliery_sd1090_6_1_2',
    ];
    for (const id of sneydLeadIds) {
      const lead = byId.get(id);
      expect(lead, `Missing Sneyd Colliery lead ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
      expect(lead?.notes).toMatch(/Sneyd Green/i);
      expect(lead?.notes).toMatch(/962 Leek Road/i);
    }
  });

  it('publishes botteslow-manor-brook-house and job-meigh-ash-hall-estate with unique landmarks, covers, and plates', () => {
    expect(STORIES_COUNT).toBe(71);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);

    const storyById = new Map(LOCAL_STORIES.map((s) => [s.id, s]));
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const manifestByFile = new Map(imageManifest.map((m) => [m.file, m]));

    const botteslow = storyById.get('botteslow-manor-brook-house');
    expect(botteslow).toBeDefined();
    expect(botteslow?.landmarkId).toBe('botteslow-manor-brook-house');
    expect(botteslow?.heroImageFile).toBe('pasttrack_1930_1940_brook_house_bucknall_12310.jpg');
    expect(landmarkById.has('botteslow-manor-brook-house')).toBe(true);
    expect(getInlinePhotosForStory('botteslow-manor-brook-house').length).toBeGreaterThanOrEqual(8);

    const meigh = storyById.get('job-meigh-ash-hall-estate');
    expect(meigh).toBeDefined();
    expect(meigh?.landmarkId).toBe('ash-hall-lodge-meigh-estate');
    expect(meigh?.heroImageFile).toBe('thepotteries_photo_wk_195_p1.jpg');
    expect(landmarkById.has('ash-hall-lodge-meigh-estate')).toBe(true);
    expect(getInlinePhotosForStory('job-meigh-ash-hall-estate').length).toBeGreaterThanOrEqual(8);

    // Confirm zero wider_potteries_unpinned covers or plates on either new Story
    for (const story of [botteslow, meigh]) {
      if (!story) continue;
      const heroMeta = manifestByFile.get(story.heroImageFile) as { linkageScope?: string };
      expect(heroMeta?.linkageScope).not.toBe('wider_potteries_unpinned');
      for (const cue of getInlinePhotosForStory(story.id)) {
        const plateMeta = manifestByFile.get(cue.file) as { linkageScope?: string };
        expect(plateMeta?.linkageScope).not.toBe('wider_potteries_unpinned');
      }
    }
  });
});
