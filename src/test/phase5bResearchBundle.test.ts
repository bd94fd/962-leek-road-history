import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { ENRICHED_LOCAL_STORIES, LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { SOURCES } from '../data/sources';
import { TIMELINE } from '../data/timelineData';

describe('Phase 5B + Notion Sync #48 research bundles & companion Local Stories', () => {
  it('maintains live count parity for SOURCES_COUNT (3913), STORIES_COUNT (43), and TIMELINE (151)', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBe(3913);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(LOCAL_STORY_SUMMARIES.length).toBe(STORIES_COUNT);
    expect(ENRICHED_LOCAL_STORIES.length).toBe(43);
    expect(TIMELINE.length).toBe(151);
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
      expect(story?.paragraphs.length).toBe(3);
      for (const plate of item.gallery) {
        expect(story?.galleryImageFiles).toContain(plate);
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

    expect(stMarys?.galleryImageFiles).toContain(
      'pasttrack_bucknall_church_sepia_drawing_7497.jpg'
    );
    expect(stMarys?.sourceIds).toContain('ia_sprs_bucknall_cum_bagnall_registers_1762_1812');
    expect(stMarys?.sourceIds).toContain('ward_1843_bucknall_st_marys_rebuilding');
  });
});
