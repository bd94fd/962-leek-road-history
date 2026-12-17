import { GALLERY_BY_FILE } from './galleryData';
import type { GalleryItem } from './types';

export function resolveEvidenceItems(files: readonly string[]): GalleryItem[] {
  const items: GalleryItem[] = [];
  for (const file of files) {
    const match = GALLERY_BY_FILE.get(file);
    if (match) {
      items.push(match);
    } else if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
      throw new Error(`[evidenceLinks] Missing gallery manifest entry for "${file}"`);
    }
  }
  return items;
}

/**
 * Verified archival plate links for Timeline events, keyed by stable `TimelineEvent.id`.
 * Covers all 44 chronological entries.
 */
export const TIMELINE_EVIDENCE: Record<string, readonly string[]> = {
  'carboniferous-pennine-coal-measures': [
    'commons_1828_smith_geological_inland_navigation.jpg',
    'coal_mine_entries_2026.png',
  ],
  'bronze-age-celtic-trent': [
    'commons_1775_yates_north_staffordshire.jpg',
    'commons_2024_aerial_bucknall_park_pond.jpg',
  ],
  'roman-stoke-rykeneld-trent-vale': ['commons_1775_yates_north_staffordshire.jpg'],
  'anglo-saxon-bucknall-etymology': ['commons_1775_yates_north_staffordshire.jpg'],
  '1066-domesday-bucknall': ['commons_1775_yates_north_staffordshire.jpg'],
  '1223-hulton-abbey': [
    'commons_2017_hulton_abbey_5487625.jpg',
    'pasttrack_1964_hulton_abbey_33113.jpg',
    'commons_2015_hulton_abbey_ruins_4393300.jpg',
    'commons_2015_hulton_abbey_foundations_4393311.jpg',
    'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
  ],
  '1327-early-village-tax-rolls': [
    'commons_1775_yates_north_staffordshire.jpg',
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
  ],
  '1556-bucknall-water-mills': [
    'pasttrack_1964_bucknall_flint_mill_38988.png',
    'pasttrack_1964_george_edwards_flint_mill_38984.jpg',
    'pasttrack_1964_bucknall_flint_mill_kilns_38986.jpg',
    'pasttrack_1964_bucknall_flint_mill_courtyard_38987.jpg',
  ],
  '1570-trent-hay-farm': ['commons_1775_yates_north_staffordshire.jpg'],
  '1719-bucknall-school': [
    'commons_2020_st_mary_church_bucknall_6493201.jpg',
    'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
    'pasttrack_1955_1956_rev_pearce_bucknall_49561.jpg',
    'pasttrack_1900_1920_brook_house_bucknall_11571.jpg',
    'pasttrack_1950_1960_grove_junior_school_northwood_26617.jpg',
    'potteries_1957_northwood_junior_school.jpg',
  ],
  '1771-turnpike-acts': ['commons_1775_yates_north_staffordshire.jpg'],
  '1777-caldon-canal-corridor': [
    'commons_1771_grand_canal_trent_mersey.jpg',
    'commons_1828_smith_geological_inland_navigation.jpg',
    'commons_2019_caldon_canal_east_northwood_6342032.jpg',
    'commons_2019_caldon_canal_northwood_6342028.jpg',
    'commons_2024_caldon_canal_northwood_7769322.jpg',
    'commons_2011_caldon_canal_near_northwood_2483474.jpg',
    'commons_2011_caldon_canal_northwood_2483503.jpg',
    'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
    'commons_2015_caldon_canal_mile_marker_6868842.jpg',
    'commons_2019_winding_hole_birches_head_6370349.jpg',
    'commons_2019_botany_bay_bridge_northwood_6370228.jpg',
    'commons_2024_bridge_14_caldon_canal_7770331.jpg',
    'commons_2004_caldon_canal_ivy_house_345112.jpg',
    'commons_2007_ivy_house_lift_bridge_600707.jpg',
    'commons_2007_ivy_house_bridge_lifting_600713.jpg',
    'commons_2011_ivy_house_lift_bridge_east_2482205.jpg',
    'commons_2014_ivy_house_bascule_bridge_4074871.jpg',
    'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    'commons_2015_caldon_canal_hanley_4578284.jpg',
    'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
    'commons_2015_trent_valley_caldon_canal_6868760.jpg',
    'pasttrack_1920_caldon_canal_carmountside_32848.jpg',
    'pasttrack_1930_1940_caldon_canal_johnson_boats_milton_30539.jpg',
    'pasttrack_1940_1960_caldon_canal_lichfield_street_513.jpg',
    'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg',
    'commons_1985_johnson_narrowboats_milton_3318467.jpg',
    'commons_2019_canal_milemarker_milton_6378905.jpg',
  ],
  '1784-william-ridgway-keelings-lane': [
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
    'commons_2013_oak_street_northwood_3579086.jpg',
    'commons_2014_turner_street_northwood_3856112.jpg',
  ],
  '1797-abbey-mill-trent-hay-deed': ['commons_1818_1819_greenwood_walker_staffordshire.jpg'],
  '1798-bucknall-land-tax': [
    'commons_1775_yates_north_staffordshire.jpg',
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
  ],
  '1813-turnpike-trust-bridge-directories': [
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
    'commons_1836_osd_346_stoke.jpg',
  ],
  '1840-leek-road-turnpike-act': [
    'commons_1836_osd_346_stoke.jpg',
    'commons_1837_osd_347_cheadle.jpg',
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
  ],
  '1845-tithe-apportionment-finney': [
    'tithe_1840s_finney_plots.png',
    'commons_1836_osd_346_stoke.jpg',
    'commons_1837_osd_347_cheadle.jpg',
  ],
  '1851-ubberley-lilly-dale-colliery-explosions': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'potteries_1925_adderley_green_colliery.jpg',
    'commons_2006_berryhill_pithead_wheels_331953.jpg',
    'commons_2015_berryhill_pithead_wheels_4769094.jpg',
    'commons_2015_fenton_park_miners_poem_4769080.jpg',
    'commons_2014_anchor_road_adderley_green_4068718.jpg',
    'commons_2014_path_anchor_road_adderley_green_4068716.jpg',
    'coal_mine_entries_2026.png',
  ],
  '1851-hanley-charter-incorporation': [
    'potteries_1910_park_terrace_northwood_postcard.jpg',
    'commons_2017_bucknall_old_road_northwood_5404973.jpg',
    'commons_2017_dyke_street_northwood_5405134.jpg',
  ],
  '1857-northwood-schools-chronology': [
    'potteries_1957_northwood_junior_school.jpg',
    'commons_2013_oak_street_northwood_3579086.jpg',
    'commons_2014_turner_street_northwood_3856112.jpg',
  ],
  '1859-biddulph-valley-railway': [
    'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
    'commons_1883_1894_os_six_inch_staffs_012_nw.jpg',
    'commons_1883_1894_os_six_inch_staffs_012_ne.jpg',
    'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
    'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
    'commons_1920_north_staffordshire_railway_map.jpg',
    'pasttrack_1963_bucknall_station_35675.png',
    'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
    'commons_1962_bucknall_northwood_station.jpg',
    'commons_1962_biddulph_station_remains_1797404.jpg',
    'commons_1962_black_bull_station_remains_1810541.jpg',
    'commons_2011_disused_railway_north_bucknall_2484131.jpg',
    'commons_2011_disused_railway_north_bucknall_2484135.jpg',
    'commons_2011_disused_railway_north_bucknall_2484146.jpg',
    'commons_2011_overgrown_railway_north_bucknall_2484242.jpg',
    'commons_2019_railway_bridge_north_bucknall_6341108.jpg',
    'commons_2020_biddulph_valley_railway_line_6483738.jpg',
    'pasttrack_1900_1910_hardmans_railway_bridge_milton_30530.jpg',
    'pasttrack_1900_1910_hardmans_locomotive_leek_line_milton_31632.jpg',
    'potteries_1953_birches_head_railway_crossing.jpg',
    'pasttrack_1950_1959_millfield_junction_adderley_green_21968.jpg',
    'pasttrack_1964_milton_station_entrance_33178.jpg',
    'pasttrack_1964_milton_station_platform_33141.jpg',
    'pasttrack_1965_abbey_crossing_31637.jpg',
    'commons_2018_former_milton_station_building.jpg',
    'commons_2020_biddulph_valley_way_milton_6411441.jpg',
  ],
  '1864-finney-gardens': [
    'potteries_1898_map_finney_gardens.png',
    'pasttrack_1964_finney_gardens_police_ground.png',
    'commons_2010_new_finney_gardens_1878497.jpg',
    'commons_2014_new_finney_gardens_pub_4068620.jpg',
    'commons_2015_bucknall_china_works_4535434.jpg',
  ],
  '1869-hanley-bucknall-colliery-goodwin': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'potteries_goodwin_foundry_casting.jpg',
    'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
    'pasttrack_1964_view_east_abbey_lane_38825.jpg',
    'pasttrack_1964_victoria_colliery_site_bucknall_38888.jpg',
    'pasttrack_1964_colliery_trackway_fenton_road_38883.jpg',
    'pasttrack_1962_spoil_tips_fenton_road_39144.jpg',
    'commons_2011_goodwin_filling_the_ladle.jpg',
    'commons_2015_meakin_cricket_club_5078882.jpg',
    'potteries_1925_adderley_green_colliery.jpg',
    'pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg',
    'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
  ],
  '1867-blakelow-greasley-abbey-hulton-collieries': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'commons_2013_greasley_road_abbey_hulton_3568375.jpg',
    'coal_mine_entries_2026.png',
  ],
  '1881-bucknall-railway-bill': ['commons_1883_1894_os_six_inch_staffs_012_sw.jpg'],
  '1883-os-six-inch-staffordshire-survey': [
    'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
    'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
    'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
  ],
  '1884-elijah-brookes-29-abbey-road': ['commons_1883_1894_os_six_inch_staffs_012_sw.jpg'],
  '1895-wellington-ward-hanley': ['potteries_1900_os_abbey_hulton.jpg'],
  '1900-potteries-tramway-railway-no4': ['potteries_1900_os_abbey_hulton.jpg'],
  '1900-trent-terrace-construction': [
    'facade_966_964_962_leek_road.png',
    'potteries_1900_os_abbey_hulton.jpg',
    'os_plan_964_962.png',
  ],
  '1903-northwood-park-jubilee-opening': [
    'potteries_1910_park_terrace_northwood_postcard.jpg',
    'commons_2017_bucknall_old_road_northwood_5404973.jpg',
    'commons_2017_dyke_street_northwood_5405134.jpg',
    'commons_2015_monsal_grove_northwood_5579831.jpg',
    'commons_2014_eaton_street_northwood_4279971.jpg',
  ],
  '1910-lloyd-george-valuation': [
    'tna_ir132_6_bucknall.png',
    'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
  ],
  '1911-bucknall-hospital-corridor': [
    'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
    'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
    'pasttrack_1964_bucknall_hospital_wards_38832.jpg',
    'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
  ],
  '1913-all-saints-chapelry': ['commons_1913_wedgwood_staffordshire_pottery_map.jpg'],
  '1913-hanley-attestation-wwi-fallen': [
    'ia_1913_john_bull_16_trent_terrace.png',
    'ia_1914_john_bull_41_trent_terrace.png',
  ],
  '1917-wwi-gas-cylinder-depot': [
    'potteries_1900_os_abbey_hulton.jpg',
    'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
  ],
  '1917-abbey-road-deeds-liquidation': [
    'potteries_1940_os_abbey_hulton.png',
    'pasttrack_1964_abbey_lane_38824.png',
  ],
  '1922-bucknall-incorporation-lockett': ['potteries_1940_os_abbey_hulton.png'],
  '1923-george-henry-dutton-81': [
    'ia_1925_ceramic_society_38_trent_terrace.png',
    'potteries_1940_os_abbey_hulton.png',
  ],
  '1930-council-repairs-tender': ['ia_1930_builder_trent_terrace_repairs.png'],
  '1931-aerofilms-aerial-survey': [
    'bfa_1931_epw036109_hanley.png',
    'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
    'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
    'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
    'bfa_1933_epw042671_phoenix_chemical_works.jpg',
    'bfa_1937_epw053357_bucknall_new_road.jpg',
    'bfa_1937_epw053358_trent_sanitary_works.jpg',
  ],
  '1933-sutton-dwellings-abbey-hulton': [
    'potteries_1940_os_abbey_hulton.png',
    'pasttrack_1964_sutton_dwellings_trust_abbey_hulton_33079.jpg',
    'pasttrack_1964_whitehouse_road_abbey_hulton_33077.jpg',
    'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
  ],
  '1935-interwar-housing-mains': [
    'bfa_1937_epw053357_bucknall_new_road.jpg',
    'potteries_1940_os_abbey_hulton.png',
  ],
  '1937-lord-mayor-timmis': ['michelin_1938_mayor_timmis.png'],
  '1941-cassel-hospital-ash-hall': ['commons_1947_os_one_inch_sheet_110.jpg'],
  '1942-wwii-bomb-damage': ['pasttrack_1942_bomb_damage_heath_house_lane.png'],
  '1946-timmis-obe': ['michelin_1938_mayor_timmis.png', 'commons_1947_os_one_inch_sheet_110.jpg'],
  '1948-a52-bridge-sawmills-sidings': [
    'sabre_1951_os25k_leek_road.png',
    'commons_2014_a5009_junction_a52_4074863.jpg',
  ],
  '1949-colliery-liquidations-railway-closures': [
    'potteries_1925_adderley_green_colliery.jpg',
    'commons_1962_biddulph_station_remains_1797404.jpg',
    'commons_1962_black_bull_station_remains_1810541.jpg',
    'commons_2006_berryhill_pithead_wheels_331953.jpg',
    'commons_2015_berryhill_pithead_wheels_4769094.jpg',
  ],
  '1953-renumbering-leek-road': [
    'commons_1947_os_one_inch_sheet_110.jpg',
    'sabre_1951_os25k_leek_road.png',
    'potteries_1950s_aerial_goodwin.png',
    'commons_2014_dividy_road_bucknall_4068649.jpg',
    'commons_2013_gladwyn_street_bucknall_3568463.jpg',
  ],
  '1956-bucknall-park-bentley-survey': [
    'pasttrack_1964_trent_terrace_front.png',
    'pasttrack_1964_trent_terrace_rear.png',
    'pasttrack_1964_bucknall_park_view.png',
    'pasttrack_1964_bowling_greens_terrace.png',
    'pasttrack_1963_bucknall_station_south_38374.jpg',
    'commons_1962_os_one_inch_sheet_110.jpg',
    'pasttrack_1964_river_trent_33007.jpg',
    'pasttrack_1964_trent_valley_33008.jpg',
    'pasttrack_1964_fishpond_way_33013.jpg',
    'pasttrack_1964_cromer_road_destructor_38983.jpg',
    'pasttrack_1964_ruxley_road_west_38933.jpg',
    'pasttrack_1964_ruxley_road_east_bucknall_38932.jpg',
    'pasttrack_1964_malthouse_road_bucknall_38989.jpg',
    'pasttrack_1964_werrington_road_townsend_38990.jpg',
    'pasttrack_1964_bucknall_parish_church_hall_39145.jpg',
    'pasttrack_1964_deaville_road_townsend_38851.jpg',
    'pasttrack_1964_great_eaves_farm_bucknall_38855.jpg',
    'pasttrack_1964_little_eaves_lane_bucknall_38856.jpg',
    'pasttrack_1964_brookhouse_green_hanley_38826.jpg',
    'pasttrack_1964_hanley_high_school_causley_brook_38980.jpg',
    'pasttrack_1964_hanley_high_school_corneville_road_38836.jpg',
    'pasttrack_1964_hamilton_infants_school_33014.jpg',
    'pasttrack_1964_townsend_chapel_bucknall_38831.jpg',
    'pasttrack_1964_bucknall_secondary_school_malthouse_38890.jpg',
    'pasttrack_1964_newhouse_road_court_bucknall_38891.jpg',
    'pasttrack_1964_newhouse_road_werrington_38892.jpg',
    'pasttrack_1964_bucknall_workingmens_club_38929.jpg',
    'pasttrack_1964_nursing_headquarters_marychurch_38930.jpg',
    'pasttrack_1964_ruxley_road_methodist_chapel_38934.jpg',
    'pasttrack_1963_new_post_office_leek_road_33082.jpg',
    'pasttrack_1964_pool_house_farm_bucknall_38852.jpg',
    'pasttrack_1964_bucknall_road_bridge_trent_38829.jpg',
    'pasttrack_1964_guy_street_bucknall_38885.jpg',
    'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
  ],
  '1972-river-trent-realignment-traffic-order': [
    'commons_2009_river_trent_bucknall_park_1501636.jpg',
    'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
  ],
  '1991-river-trent-footpath-diversion': [
    'commons_2018_river_trent_northwood_abbey_hulton_5748224.jpg',
  ],
  '1998-land-registry-terrace-activity': [
    'epc_962_leek_road.png',
    'floorplan_956_cellar.png',
    'facade_1018_end_terrace.png',
    'commons_2024_aerial_bucknall_park_pond.jpg',
  ],
  '1537-hulton-abbey-dissolution-aston': [
    'commons_2015_hulton_abbey_foundations_4393311.jpg',
    'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
    'commons_2017_hulton_abbey_park_5442435.jpg',
  ],
  '1672-abbey-hulton-feoffment-land-tax': [
    'commons_2017_hulton_abbey_park_5442435.jpg',
    'commons_2019_caldon_canal_abbey_hulton_6341104.jpg',
    'commons_2007_housing_eaves_lane_abbey_hulton_339384.jpg',
  ],
  '1724-milton-sparrow-papers-estates': [
    'commons_2009_the_foxley_1415775.jpg',
    'commons_2011_bridge_15_south_milton_2485897.jpg',
    'commons_2006_mile_post_caldon_canal_milton_123515.jpg',
  ],
  '1807-stoke-parish-division-bucknall': [
    'commons_2017_st_mary_church_bucknall_5618065.jpg',
    'commons_2012_st_mary_church_bucknall_5705042.jpg',
    'commons_2017_red_lion_bucknall_5441392.jpg',
    'commons_2014_trent_tavern_bucknall_4068633.jpg',
  ],
  '1841-bucknall-cum-bagnall-censuses': [
    'commons_2017_st_mary_church_bucknall_5618065.jpg',
    'commons_2017_red_lion_bucknall_5441392.jpg',
  ],
  '1845-northwood-peel-district-holy-trinity': [
    'commons_2014_northwood_parish_hall_3857145.jpg',
    'commons_2014_northwood_parish_hall_3857151.jpg',
    'commons_2024_aerial_northwood_park.jpg',
    'commons_2025_aerial_northwood_community_sport.jpg',
    'commons_2010_golden_cup_inn_hanley_4435734.jpg',
    'commons_2010_falcon_works_hanley_1992584.jpg',
  ],
  '1853-milton-chapelry-building-society-schools': [
    'commons_2015_st_philip_st_james_milton_4518074.jpg',
    'commons_2011_caldon_canal_south_milton_2485638.jpg',
    'commons_2007_caldon_canal_abbey_hulton_591182.jpg',
    'commons_2011_caldon_canal_south_milton_2485892.jpg',
    'commons_2011_caldon_canal_south_milton_2486095.jpg',
  ],
  '1893-milton-junction-aluminium-bullers': [
    'commons_2015_caldon_canal_south_milton_6868648.jpg',
    'commons_2015_pipe_bridge_caldon_canal_milton_6868635.jpg',
    'commons_2015_pipe_bridge_caldon_canal_milton_6868628.jpg',
    'commons_2015_caldon_canal_south_milton_6868601.jpg',
  ],
  '1895-bucknall-tramway15-parish-orders': [
    'commons_2014_trent_tavern_bucknall_4068633.jpg',
    'commons_2017_red_lion_bucknall_5441392.jpg',
    'commons_2024_aerial_northwood_park.jpg',
  ],
  '1913-birches-head-rc-school-hamilton-deeds': [
    'commons_2014_the_birches_head_3856888.jpg',
    'commons_2014_fox_and_duck_birches_head_3857134.jpg',
    'commons_2013_turner_street_birches_head_3579074.jpg',
    'commons_2013_oak_street_rose_street_birches_head_3579116.jpg',
    'commons_2015_caldon_canal_birches_head_6868687.jpg',
    'commons_2020_botany_bay_bridge_14_birches_head_6526355.jpg',
  ],
  '1930-carmountside-estates-school-crematorium': [
    'commons_2019_carmountside_crematorium_6040360.jpg',
    'commons_2019_carmountside_cemetery_6040357.jpg',
    'commons_2006_carmountside_cemetery_197894.jpg',
    'commons_2006_st_benedict_abbey_hulton_197901.jpg',
    'commons_2007_housing_eaves_lane_abbey_hulton_339384.jpg',
  ],
  '1932-birches-head-st-matthew-parish': [
    'commons_2014_the_birches_head_3856888.jpg',
    'commons_2014_fox_and_duck_birches_head_3857134.jpg',
    'commons_2014_northwood_parish_hall_3857145.jpg',
  ],
  '1953-st-john-abbey-hulton-milton-cpo': [
    'commons_2007_st_john_abbey_hulton_534233.jpg',
    'commons_2006_st_benedict_abbey_hulton_197901.jpg',
    'commons_2019_carmountside_crematorium_6040360.jpg',
  ],
  '1961-caldon-canal-restoration-transport-act': [
    'commons_2009_stockton_brook_top_lock_1479151.jpg',
    'commons_2007_caldon_canal_below_stockton_brook_591149.jpg',
    'commons_2007_caldon_canal_below_stockton_brook_591148.jpg',
    'commons_2019_lock_8_caldon_canal_6105681.jpg',
    'commons_2007_caldon_canal_near_stockton_brook_597758.jpg',
  ],
  '1993-caldon-canal-conservation-areas': [
    'commons_2023_caldon_canal_stockton_brook_7487676.jpg',
    'commons_2013_caldon_canal_stockton_brook_3716907.jpg',
    'commons_2007_caldon_canal_below_stockton_brook_590891.jpg',
    'commons_2019_caldon_canal_stockton_brook_6105684.jpg',
    'commons_2009_stockton_brook_top_lock_1479151.jpg',
  ],
  '2011-aqma-stoke-leek-rail-debate': [
    'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    'commons_2014_course_disused_railway_4068618.jpg',
  ],
};

/**
 * Verified archival plate links for Residents, keyed by `oldNo`.
 */
export const RESIDENT_EVIDENCE: Record<string, readonly string[]> = {
  'No. 16': ['ia_1913_john_bull_16_trent_terrace.png'],
  'No. 38': ['ia_1925_ceramic_society_38_trent_terrace.png'],
  'No. 41': ['ia_1914_john_bull_41_trent_terrace.png'],
  'No. 61': ['michelin_1938_mayor_timmis.png'],
};

/**
 * Verified archival plate links for Terrace & Architecture sections.
 */
export const TERRACE_EVIDENCE: Record<string, readonly string[]> = {
  geometry: ['osm_terrace_blocks_zoom.png', 'osm_corridor_overview.png', 'os_plan_964_962.png'],
  elevation: [
    'facade_966_964_962_leek_road.png',
    'facade_958_956_954.png',
    'pasttrack_1964_trent_terrace_front.png',
  ],
  comparables: [
    'floorplan_956_cellar.png',
    'rear_elevation_956.png',
    'outbuilding_956_rear_garden.png',
    'facade_1018_end_terrace.png',
    'rear_yard_1018.png',
    'floorplan_1018.png',
  ],
};

/**
 * House-specific verified images for the interactive Terrace Bay Inspector.
 * Uses explicit house-number mappings so tokens never collide across unrelated filenames.
 */
export const HOUSE_GALLERY_FILES: Record<string, readonly string[]> = {
  '956': [
    'facade_958_956_954.png',
    'rear_elevation_956.png',
    'outbuilding_956_rear_garden.png',
    'floorplan_956_cellar.png',
  ],
  '962': ['facade_966_964_962_leek_road.png', 'epc_962_leek_road.png', 'os_plan_964_962.png'],
  '964': ['facade_966_964_962_leek_road.png', 'os_plan_964_962.png'],
  '1018': ['facade_1018_end_terrace.png', 'rear_yard_1018.png', 'floorplan_1018.png'],
};

/**
 * Verified archival plates intentionally browsed in the Gallery & Archive without a
 * dedicated timeline/resident/terrace/map link, ensuring 100% manifest coverage accounting.
 */
export const GALLERY_ONLY_FILES: readonly string[] = [
  'bfa_map_sj898477_coverage.png',
  'sabre_1960_one_inch.png',
];
