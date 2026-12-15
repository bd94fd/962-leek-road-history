import { GALLERY_ITEMS } from './galleryData';
import type { GalleryItem } from './types';

const GALLERY_BY_FILE = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);

export function resolveEvidenceItems(files: readonly string[]): GalleryItem[] {
  const items: GalleryItem[] = [];
  for (const file of files) {
    const match = GALLERY_BY_FILE.get(file);
    if (match) {
      items.push(match);
    } else if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
      console.warn(`[evidenceLinks] Missing gallery manifest entry for "${file}"`);
    }
  }
  return items;
}

/**
 * Verified archival plate links for Timeline events, keyed by `${ev.year}::${ev.title}`.
 */
export const TIMELINE_EVIDENCE: Record<string, readonly string[]> = {
  '1223–1538::Hulton Abbey Cistercian Coal & Fishponds': [
    'commons_2017_hulton_abbey_5487625.jpg',
    'commons_2015_hulton_abbey_ruins_4393300.jpg',
  ],
  '1719 / 1868::Bucknall School Endowment & Rebuilding': [
    'commons_2020_st_mary_church_bucknall_6493201.jpg',
  ],
  '1777–1964::Caldon Canal Corridor — Early Plan & 1963–64 Closure File': [
    'commons_2019_caldon_canal_east_northwood_6342032.jpg',
    'commons_2011_caldon_canal_near_northwood_2483474.jpg',
    'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
    'commons_2019_winding_hole_birches_head_6370349.jpg',
  ],
  '1845–1846::Tithe Apportionment — Finney Fields & Bucknall Plots': [
    'tithe_1840s_finney_plots.png',
    'commons_1836_osd_346_stoke.jpg',
  ],
  '1556–1964::Bucknall Water-Mills & George Edwards’ Flint Mill': [
    'pasttrack_1964_bucknall_flint_mill_38988.png',
  ],
  '1859 / 1860 / 1864::Biddulph Valley Railway & Bucknall & Northwood Station': [
    'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    'pasttrack_1963_bucknall_station_35675.png',
    'commons_1962_bucknall_northwood_station.jpg',
  ],
  '1864–1935::Finney Gardens Pleasure Grounds, Events & 1935 Controlled Tipping': [
    'potteries_1898_map_finney_gardens.png',
    'pasttrack_1964_finney_gardens_police_ground.png',
    'commons_2010_new_finney_gardens_1878497.jpg',
  ],
  '1869–1905::Hanley & Bucknall Colliery & Goodwin’s Foundry (1883)': [
    'potteries_1880_os_hanley_bucknall_colliery.png',
    'potteries_goodwin_foundry_casting.jpg',
    'commons_2011_goodwin_filling_the_ladle.jpg',
  ],
  'c.1900–1910::Trent Terrace Construction (41 Bays)': [
    'facade_966_964_962_leek_road.png',
    'potteries_1900_os_abbey_hulton.jpg',
    'os_plan_964_962.png',
  ],
  '1910–1915::Lloyd George "Domesday" Valuation Survey': ['tna_ir132_6_bucknall.png'],
  '1913–1918::Earliest Hanley Attestation & Two Confirmed WWI Fallen': [
    'ia_1913_john_bull_16_trent_terrace.png',
    'ia_1914_john_bull_41_trent_terrace.png',
  ],
  '1930–1931::Stoke-on-Trent Town Council Repairs Tender for Trent Terrace, Bucknall': [
    'ia_1930_builder_trent_terrace_repairs.png',
  ],
  '1937–1938::Resident G. J. Timmis Serves as Lord Mayor of Stoke-on-Trent': [
    'michelin_1938_mayor_timmis.png',
  ],
  '23 Aug 1942::WWII Bomb Damage Behind Heath House Lane': [
    'pasttrack_1942_bomb_damage_heath_house_lane.png',
  ],
  'Early 1950s (by Nov 1953)::Renumbering into Leek Road (938–1018)': [
    'commons_1947_os_one_inch_sheet_110.jpg',
    'sabre_1951_os25k_leek_road.png',
    'potteries_1950s_aerial_goodwin.png',
  ],
  '1956–1964::Bucknall Park Opens, Station Closes & Bert Bentley Survey': [
    'pasttrack_1964_trent_terrace_front.png',
    'pasttrack_1964_trent_terrace_rear.png',
    'pasttrack_1964_bucknall_park_view.png',
    'pasttrack_1964_bowling_greens_terrace.png',
    'pasttrack_1963_bucknall_station_south_38374.jpg',
    'pasttrack_1964_river_trent_33007.jpg',
    'pasttrack_1964_trent_valley_33008.jpg',
    'pasttrack_1964_fishpond_way_33013.jpg',
  ],
  '1998–2026::31-Year Land Registry Record & Recent Terrace Activity': [
    'epc_962_leek_road.png',
    'floorplan_956_cellar.png',
    'facade_1018_end_terrace.png',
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
