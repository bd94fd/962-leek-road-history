// @vitest-environment node
import { describe, expect, it } from 'vitest';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS } from '../data/storyNarrativePolish';

const STORY_A_SOURCE_IDS = [
  'lg_1837_19562_p3081_st_peter_cobridge',
  'lg_1845_20435_p205_christ_church_cobridge',
  'lg_1861_22556_p4063_christ_church_fenton',
  'lg_1861_22576_p5378_st_mary_st_patrick_hanley',
  'lg_1874_24116_p3675_christ_church_cobridge_grant',
  'ia_1876_catholic_directory_cobridge_hanley',
  'lg_1886_25618_p4072_christ_church_fenton_dissever',
  'lg_1891_26125_p281_hanley_district_chapelry',
  'lg_1891_26217_p5597_sacred_heart_substitutes_foundry',
  'lg_1896_26725_p1974_st_jude_hanley_grant',
  'lg_1906_27914_p3477_st_jude_hanley_benefaction',
  'lg_1913_28710_p2713_all_saints_hanley_wellington',
  'lg_1915_29047_p720_christ_church_cobridge_stipend',
  'lg_1920_31911_p5731_bucknall_bagnall_deanery',
  'lg_1921_32360_p4817_fenton_hanley_boundaries',
  'lg_1936_34263_p1601_st_peter_grange_st_cobridge',
  'lg_1937_34459_p7535_st_peter_waterloo_rd_cobridge',
  'lg_1941_35196_p3510_hanley_hope_union',
  'lg_1950_39038_p5027_holy_trinity_hope_hanley',
  'lg_1952_39678_p5590_northwood_cobridge_boundary',
  'lg_1956_40706_p822_st_paul_burslem_cobridge',
  'bho_1963_vch_staffs_vol8_rc_pp271_276',
  'bho_1963_vch_staffs_vol8_burslem_churches_pp121_125',
  'lg_1969_44790_p1706_hanley_hope_variation',
  'lg_1970_45204_p10764_st_michael_fenton_pastoral',
  'lg_1972_45662_p5228_st_michael_fenton_redundant',
  'lg_1976_47054_s14626_hanley_team_ministry',
  'hansard_1978_07_13_stoke_schools_pre1914',
  'hansard_1989_12_20_st_peter_cobridge_capital',
  'lg_2024_4651432_our_lady_st_michael_cancel',
] as const;

const STORY_B_SOURCE_IDS = [
  'ukla_1825_burslem_markets_act',
  'ukla_1923_stoke_corporation_act',
  'wellcome_hanley_moh_1895',
  'wellcome_burslem_moh_1899',
  'wellcome_burslem_moh_1904',
  'wellcome_burslem_moh_1905',
  'wellcome_hanley_moh_1909',
  'wellcome_stoke_moh_1914',
  'wellcome_stoke_moh_1919',
  'wellcome_stoke_moh_1932',
  'wellcome_stoke_moh_1935',
  'wellcome_stoke_moh_1947',
  'wellcome_stoke_moh_1957',
  'wellcome_stoke_moh_1960',
  'wellcome_stoke_moh_1966',
  'gazette_1901_dix_shelton_brewery',
  'gazette_1907_youngs_hanley_brewery_petition',
  'gazette_1907_youngs_hanley_brewery_hope_street',
  'gazette_1910_youngs_hanley_brewery_strikeoff',
  'gazette_1915_youngs_hanley_brewery_dissolved',
  'gazette_1930_hanley_stoke_markets_stallholder',
  'gazette_1958_brewery_street_hanley_anchor_pottery',
  'gazette_1968_maunders_road_milton_bridge_order',
  'gazette_1970_maunders_road_milton_revocation',
  'hansard_1939_central_slaughterhouses_stoke',
  'hansard_1951_food_handling_cleanliness',
  'hansard_1951_food_chemical_additives',
  'hansard_1954_baking_industry_hours_bill',
  'hansard_1957_slaughterhouses_bill',
  'hansard_1958_slaughterhouses_meat_inspection_grant',
  'hansard_1959_slaughter_of_animals_regulations',
  'hansard_2020_small_breweries_relief_titanic_burslem',
] as const;

describe('Corridor Parishes & Breweries/Markets Stories regression suite', () => {
  it('registers all 62 cited primary records (61 net-new + reused 1923 Act) with synced counts', () => {
    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(LOCAL_STORIES.length).toBe(STORIES_COUNT);
    expect(STORIES_COUNT).toBe(71);

    for (const sid of [...STORY_A_SOURCE_IDS, ...STORY_B_SOURCE_IDS]) {
      expect(sid in SOURCES, `Missing sourceId: ${sid}`).toBe(true);
    }
  });

  it('publishes both new stories with unique covers, inline cues, and aligned audio scripts', () => {
    const storyA = LOCAL_STORIES.find((s) => s.id === 'corridor-catholic-missions-and-parishes');
    const storyB = LOCAL_STORIES.find((s) => s.id === 'corridor-breweries-bakeries-and-markets');
    expect(storyA).toBeDefined();
    expect(storyB).toBeDefined();

    expect(storyA?.heroImageFile).toBe(
      'pasttrack_1963_our_lady_st_benedict_roman_catholic_church_33110.jpg'
    );
    expect(storyB?.heroImageFile).toBe('pasttrack_1964_malthouse_road_bucknall_38989.jpg');

    const covers = LOCAL_STORIES.map((s) => s.heroImageFile);
    expect(new Set(covers).size).toBe(covers.length);

    expect(
      STORY_INLINE_PHOTOS['corridor-catholic-missions-and-parishes']?.length
    ).toBeGreaterThanOrEqual(7);
    expect(
      STORY_INLINE_PHOTOS['corridor-breweries-bakeries-and-markets']?.length
    ).toBeGreaterThanOrEqual(6);

    const tracks = audioNarrationScripts.tracks as Record<
      string,
      { slug: string; segments: string[] }
    >;
    expect(tracks['story:corridor-catholic-missions-and-parishes']?.segments.length).toBe(
      (storyA?.paragraphs.length ?? 0) + 1
    );
    expect(tracks['story:corridor-breweries-bakeries-and-markets']?.segments.length).toBe(
      (storyB?.paragraphs.length ?? 0) + 1
    );
  });
});
