// @vitest-environment node
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import imageManifest from '../data/imageManifest.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { ENRICHED_LOCAL_STORIES, LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Phase 5B + Notion Sync #48 & #49 research bundles & companion Local Stories', () => {
  it('maintains live count parity for SOURCES_COUNT, STORIES_COUNT, and TIMELINE', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(4244);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(LOCAL_STORY_SUMMARIES.length).toBe(STORIES_COUNT);
    expect(ENRICHED_LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBeGreaterThanOrEqual(43);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(151);
  });

  it('publishes all 4 new Phase 5B Local Stories with unique covers and subject-matched gallery plates', () => {
    const expected = [
      {
        id: 'bucknall-farms-allotments-charities',
        hero: 'pasttrack_1964_pool_house_farm_bucknall_38852.jpg',
        gallery: [
          'commons_2018_allotments_by_the_caldon_canal_5748202.jpg',
          'commons_2015_baling_hay_off_eaves_lane_4574213.jpg',
          'potteries_walks_ash_hall_big_ash_farm.jpg',
          'potteries_walks_ash_hall_little_ash_farm.jpg',
        ],
      },
      {
        id: 'hanley-fire-brigade-and-berry-hill-rescue',
        hero: 'commons_1999_hanley_fire_station_geograph_344875.jpg',
        gallery: ['pasttrack_berry_hill_mines_rescue_station_hanl_38316.jpg'],
      },
      {
        id: 'corridor-sporting-grounds-and-clubs',
        hero: 'bfa_1937_epw053355_port_vale_ground_hanley.jpg',
        gallery: [
          'bfa_1935_epw047683_greyhound_racing_track_hanley.jpg',
          'pasttrack_sun_street_greyhound_stadium_hanley_39712.jpg',
          'commons_2015_meakin_cricket_club_5078882.jpg',
          'pasttrack_1964_milton_recreation_and_bowling_club_stoke_o_33180.jpg',
        ],
      },
      {
        id: 'hanley-markets-halls-and-theatres',
        hero: 'bfa_1929_epw027585_market_square_fountain_square_hanley.jpg',
        gallery: ['bfa_1937_epw053356_fountain_square_hanley.jpg'],
      },
    ];

    const allCovers = LOCAL_STORIES.map((s) => s.heroImageFile);
    expect(new Set(allCovers).size).toBe(LOCAL_STORIES.length);

    for (const item of expected) {
      const story = LOCAL_STORIES.find((s) => s.id === item.id);
      expect(story, `Missing LocalStory ${item.id}`).toBeDefined();
      expect(story?.heroImageFile).toBe(item.hero);
      expect(story?.paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(story?.paragraphs.length).toBeLessThanOrEqual(6);
      for (const plate of item.gallery) {
        expect(imageManifest.some((m) => m.file === plate)).toBe(true);
      }
    }
  });

  it('cross-references TNA C 6/411/25 on fu-staffs-charity-inquisitions and registers all 5 archival transcriptions', () => {
    const fu = archivalRecords.followUpTasks.find((t) => t.id === 'fu-staffs-charity-inquisitions');
    expect(fu).toBeDefined();
    expect(fu?.sourceIds).toContain('tna_c6_411_25_finney_v_stevenson_1695');

    const expectedRecIds = [
      'rec-phase5b-bucknall-farms-allotments-charities',
      'rec-phase5b-hanley-fire-brigade-berry-hill-rescue',
      'rec-phase5b-corridor-sporting-grounds-clubs',
      'rec-phase5b-hanley-civic-markets-halls-theatres',
      'rec-notion-sync-48-bucknall-st-marys-1718-rebuilding',
    ];
    for (const id of expectedRecIds) {
      expect(archivalRecords.transcriptions.some((t) => t.id === id)).toBe(true);
    }
  });

  it('applies Notion Sync #48 refinements to village-school-and-st-marys while preserving 3 paragraphs', () => {
    const stMarys = LOCAL_STORIES.find((s) => s.id === 'village-school-and-st-marys');
    expect(stMarys).toBeDefined();
    expect(stMarys?.paragraphs.length).toBe(3);

    const prose = stMarys?.paragraphs.join(' ') ?? '';
    expect(prose).toContain('1536 Thomas Adams will');
    expect(prose).toContain('1563 Return');
    expect(prose).toContain('Ligna lapis fiunt, Samuel Lea, curate.—W. Adams, warden.—1718.');
    expect(prose).toContain('1714 Shallcross and Wood chapelry augmentation');
    expect(prose).toContain('1732 Pare bequest');
    expect(prose).not.toContain('Kelly');
    expect(prose).not.toContain('1760 register');

    expect(
      imageManifest.some((m) => m.file === 'pasttrack_bucknall_church_sepia_drawing_7497.jpg')
    ).toBe(true);
    expect(stMarys?.sourceIds).toContain('ia_sprs_bucknall_cum_bagnall_registers_1762_1812');
    expect(stMarys?.sourceIds).toContain('ward_1843_bucknall_st_marys_rebuilding');
    expect(stMarys?.sourceIds).toContain('ia_whites_1834_staffs_bucknall_p579');
  });

  it('archives Notion Sync #49 White’s 1834 Directory p. 579 and enriches public stories while keeping secondary leads quarantined', () => {
    expect(SOURCES.ia_whites_1834_staffs.label).toContain('pp. 564 & 579');
    expect(SOURCES.ia_whites_1834_staffs_bucknall_p579.url).toBe(
      'https://archive.org/details/bub_gb_mw9Mgl6AHr8C/page/n583/mode/1up'
    );

    const rec49 = archivalRecords.transcriptions.find(
      (t) => t.id === 'rec-notion-sync-49-whites-1834-bucknall-p579'
    );
    expect(rec49).toBeDefined();
    expect(rec49?.transcriptionStatus).toBe('verified');
    expect(rec49?.sourceIds).toContain('ia_whites_1834_staffs_bucknall_p579');
    expect(rec49?.transcriptionText).toContain('Brownsword John, beerhouse, & blacksmith');
    expect(rec49?.transcriptionText).toContain('Red Lion, Wm. Ford');
    expect(rec49?.transcriptionText).toContain('Bowling Green, Ralph Scragg');
    expect(rec49?.transcriptionText).toContain('Dog and Partridge, Jph. Scragg, (and butcher)');
    expect(rec49?.transcriptionText).toContain('Bentley George and Jane, school');
    expect(rec49?.transcriptionText).toContain('Twigg Mr. George');

    const innsStory = LOCAL_STORIES.find((s) => s.id === 'corridor-inns-and-pubs');
    expect(innsStory?.paragraphs.length).toBe(3);
    expect(innsStory?.paragraphs.join(' ')).toContain('John Brownsword');
    expect(innsStory?.paragraphs.join(' ')).toContain('Dog and Partridge');
    expect(innsStory?.sourceIds).toContain('ia_whites_1834_staffs_bucknall_p579');

    const stMarys = LOCAL_STORIES.find((s) => s.id === 'village-school-and-st-marys');
    expect(stMarys?.paragraphs.length).toBe(3);
    expect(stMarys?.paragraphs.join(' ')).toContain('George and Jane Bentley');

    const pigotLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_pigot_1835_staffs_brownsword_blacksmith'
    );
    expect(pigotLead?.verificationStatus).toBe('unverified');
    expect(pigotLead?.evidenceConfidence).toBe('unconfirmed');
    expect(pigotLead?.notes).toContain('HTTP 403');
    expect(pigotLead?.notes).toContain('rec-notion-sync-49-whites-1834-bucknall-p579');

    const ubberleyLead = secondaryLeads.leads.find(
      (l) => l.id === 'lead_wave6_thepotteries_ubberley_colliery_1896'
    );
    expect(ubberleyLead?.verificationStatus).toBe('unverified');
    expect(ubberleyLead?.evidenceConfidence).toBe('unconfirmed');
    expect(ubberleyLead?.promotedRecordId).toBeNull();
    expect(ubberleyLead?.notes).toContain('PHELPS Edward');
    expect(ubberleyLead?.notes).toContain('D1798/684/26/5');
    expect(ubberleyLead?.notes).toContain('Harp & Waine');
  });
});
