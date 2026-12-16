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
  '1066-domesday-bucknall': ['commons_1775_yates_north_staffordshire.jpg'],
  '1223-hulton-abbey': [
    'commons_2017_hulton_abbey_5487625.jpg',
    'commons_2015_hulton_abbey_ruins_4393300.jpg',
  ],
  '1327-early-village-tax-rolls': [
    'commons_1775_yates_north_staffordshire.jpg',
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
  ],
  '1556-bucknall-water-mills': ['pasttrack_1964_bucknall_flint_mill_38988.png'],
  '1570-trent-hay-farm': ['commons_1775_yates_north_staffordshire.jpg'],
  '1719-bucknall-school': ['commons_2020_st_mary_church_bucknall_6493201.jpg'],
  '1771-turnpike-acts': ['commons_1775_yates_north_staffordshire.jpg'],
  '1777-caldon-canal-corridor': [
    'commons_2019_caldon_canal_east_northwood_6342032.jpg',
    'commons_2011_caldon_canal_near_northwood_2483474.jpg',
    'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
    'commons_2019_winding_hole_birches_head_6370349.jpg',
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
    'commons_1818_1819_greenwood_walker_staffordshire.jpg',
  ],
  '1845-tithe-apportionment-finney': [
    'tithe_1840s_finney_plots.png',
    'commons_1836_osd_346_stoke.jpg',
  ],
  '1851-ubberley-lilly-dale-colliery-explosions': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'coal_mine_entries_2026.png',
  ],
  '1859-biddulph-valley-railway': [
    'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    'pasttrack_1963_bucknall_station_35675.png',
    'commons_1962_bucknall_northwood_station.jpg',
  ],
  '1864-finney-gardens': [
    'potteries_1898_map_finney_gardens.png',
    'pasttrack_1964_finney_gardens_police_ground.png',
    'commons_2010_new_finney_gardens_1878497.jpg',
  ],
  '1869-hanley-bucknall-colliery-goodwin': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'potteries_goodwin_foundry_casting.jpg',
    'commons_2011_goodwin_filling_the_ladle.jpg',
  ],
  '1881-bucknall-railway-bill': ['commons_1883_1894_os_six_inch_staffs_012_sw.jpg'],
  '1884-elijah-brookes-29-abbey-road': ['commons_1883_1894_os_six_inch_staffs_012_sw.jpg'],
  '1895-wellington-ward-hanley': ['potteries_1900_os_abbey_hulton.jpg'],
  '1900-potteries-tramway-railway-no4': ['potteries_1900_os_abbey_hulton.jpg'],
  '1900-trent-terrace-construction': [
    'facade_966_964_962_leek_road.png',
    'potteries_1900_os_abbey_hulton.jpg',
    'os_plan_964_962.png',
  ],
  '1910-lloyd-george-valuation': [
    'tna_ir132_6_bucknall.png',
    'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
  ],
  '1911-bucknall-hospital-corridor': ['commons_1913_wedgwood_staffordshire_pottery_map.jpg'],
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
  '1933-sutton-dwellings-abbey-hulton': [
    'potteries_1940_os_abbey_hulton.png',
    'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
  ],
  '1935-interwar-housing-mains': [
    'bfa_1931_epw036109_hanley.png',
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
  '1953-renumbering-leek-road': [
    'commons_1947_os_one_inch_sheet_110.jpg',
    'sabre_1951_os25k_leek_road.png',
    'potteries_1950s_aerial_goodwin.png',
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
