import type { ComparisonPair } from './types';

/**
 * Curated "Then & Now" Bucknall location comparison pairs using verified archival plates.
 * Every `beforeFile`, `afterFile`, and `alternates` entry is validated against `imageManifest.json`.
 */
export const COMPARISON_PAIRS: readonly ComparisonPair[] = [
  {
    id: 'trent-terrace-facade',
    title: 'Trent Terrace Frontage (Leek Road)',
    shortLabel: 'Facade (1964 vs 2022–2023)',
    location: '938–1018 Leek Road (formerly Trent Terrace)',
    beforeFile: 'pasttrack_1964_trent_terrace_front.png',
    afterFile: 'facade_966_964_962_leek_road.png',
    beforeLabel: 'Oct 1964 (Bert Bentley)',
    afterLabel: '2022–2023 (No. 962–966)',
    notes:
      'Bert Bentley’s October 1964 documentary view along the east-side frontage compared against the surviving Edwardian Flemish-bond facade, Staffordshire blue-brick plinth, chequer string course, and hood lintels at Nos. 966–962.',
    landmarkId: '962-leek-road',
    sourceIds: ['pasttrack_38889_38886', 'property_964_listing'],
    alternates: {
      before: ['pasttrack_1964_trent_terrace_front.png', 'pasttrack_1964_trent_terrace_rear.png'],
      after: [
        'facade_966_964_962_leek_road.png',
        'facade_958_956_954.png',
        'facade_1018_end_terrace.png',
        'rear_elevation_956.png',
        'rear_yard_1018.png',
      ],
    },
  },
  {
    id: 'bucknall-northwood-station',
    title: 'Bucknall & Northwood Station & Trackbed',
    shortLabel: 'Station & Trackbed',
    location: 'Biddulph Valley Railway behind Trent Terrace',
    beforeFile: 'commons_1962_bucknall_northwood_station.jpg',
    afterFile: 'commons_2020_bucknall_northwood_station_6486867.jpg',
    beforeLabel: '3 Aug 1962 (Ben Brooksbank)',
    afterLabel: '20 May 2020 (Disused Trackbed)',
    notes:
      'Photographed two months after final closure in June 1962 and revisited nearly six decades later as a wooded greenway behind the terrace gardens.',
    landmarkId: 'bucknall-northwood-station',
    sourceIds: ['commons_brooksbank_1962', 'pasttrack_35675', 'cheshire_east_biddulph'],
    alternates: {
      before: [
        'commons_1962_bucknall_northwood_station.jpg',
        'pasttrack_1963_bucknall_station_35675.png',
        'pasttrack_1963_bucknall_station_south_38374.jpg',
      ],
      after: [
        'commons_2020_bucknall_northwood_station_6486867.jpg',
        'commons_2018_bucknall_northwood_station_site.jpg',
        'commons_2014_course_disused_railway_4068618.jpg',
        'commons_2011_course_disused_railway_bucknall_2483684.jpg',
        'commons_2019_railway_bridge_north_bucknall_6341108.jpg',
      ],
    },
  },
  {
    id: 'finney-gardens-corridor',
    title: 'Finney Gardens & Werrington Road (A52)',
    shortLabel: 'Finney Gardens (A52)',
    location: 'Finney Gardens / A52 Werrington Road, Bucknall',
    beforeFile: 'pasttrack_1964_werrington_rd_finney_39146.png',
    afterFile: 'commons_2015_werrington_road_a52_4578288.jpg',
    beforeLabel: 'Oct 1964 (Werrington Road, Finney)',
    afterLabel: '2015 (Werrington Road A52)',
    notes:
      'Bert Bentley’s October 1964 street view along Werrington Road beside the former Finney Gardens corner paired with the modern A52 carriageway along the same Bucknall approach.',
    landmarkId: 'finney-gardens',
    sourceIds: ['thepotteries_hanley_bucknall', 'london_gazette_1890_finney'],
    alternates: {
      before: [
        'pasttrack_1964_werrington_rd_finney_39146.png',
        'pasttrack_1964_finney_gardens_police_ground.png',
        'potteries_1898_map_finney_gardens.png',
      ],
      after: [
        'commons_2015_werrington_road_a52_4578288.jpg',
        'commons_2010_new_finney_gardens_1878497.jpg',
        'commons_2014_new_finney_gardens_pub_4068620.jpg',
        'commons_2015_new_finney_gardens_4535439.jpg',
        'commons_2014_a5009_junction_a52_4074863.jpg',
      ],
    },
  },
  {
    id: 'river-trent-bucknall-park',
    title: 'River Trent & Bucknall Park Valley',
    shortLabel: 'Bucknall Park Valley',
    location: 'Bucknall Park & River Trent east of Trent Terrace',
    beforeFile: 'pasttrack_1964_river_trent_33078.png',
    afterFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    beforeLabel: '1964 (River Trent, Bucknall)',
    afterLabel: '20 Sep 2009 (River Trent, Bucknall Park)',
    notes:
      'Compare the open 1964 River Trent channel through the Bucknall valley floor against the mature wooded banks and footbridge of Bucknall Park 45 years later.',
    landmarkId: 'river-trent-bucknall-park',
    sourceIds: ['pasttrack_38889_38886', 'ea_flood_warning'],
    alternates: {
      before: [
        'pasttrack_1964_river_trent_33078.png',
        'pasttrack_1964_river_trent_33007.jpg',
        'pasttrack_1964_bucknall_park_view.png',
        'pasttrack_1964_bowling_greens_terrace.png',
      ],
      after: [
        'commons_2009_river_trent_bucknall_park_1501636.jpg',
        'commons_2009_river_trent_leaving_bucknall_park_1501676.jpg',
        'commons_2009_river_trent_downstream_finney_gardens_1501736.jpg',
        'commons_2024_aerial_bucknall_park_pond.jpg',
        'commons_2018_river_trent_northwood_abbey_hulton_5748224.jpg',
      ],
    },
  },
  {
    id: 'goodwin-ivy-house-foundry',
    title: 'Goodwin’s Ivy House Foundry, Hanley',
    shortLabel: 'Goodwin’s Foundry',
    location: 'Ivy House Road / Leek Road industrial approach',
    beforeFile: 'potteries_goodwin_foundry_casting.jpg',
    afterFile: 'commons_2011_goodwin_filling_the_ladle.jpg',
    beforeLabel: 'Undated (post-1883, Historic Foundry Casting)',
    afterLabel: '26 Jan 2011 (Goodwin Steel Castings)',
    notes:
      'Founded in 1883 supplying cage guides and gig pulleys to Hanley Colliery Co., Goodwin’s Ivy House Foundry continues heavy steel casting on the same industrial corridor more than a century later.',
    landmarkId: 'goodwin-ivy-house-foundry',
    sourceIds: ['thepotteries_goodwin', 'pasttrack_38578'],
    alternates: {
      before: [
        'potteries_goodwin_foundry_casting.jpg',
        'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
        'potteries_1950s_aerial_goodwin.png',
      ],
      after: [
        'commons_2011_goodwin_filling_the_ladle.jpg',
        'commons_2011_goodwin_transferring_molten_metal.jpg',
        'commons_2011_goodwin_castings_heat_treatment.jpg',
      ],
    },
  },
  {
    id: 'leek-road-cartography',
    title: 'Bucknall & Leek Road Cartography (1883 vs 2026)',
    shortLabel: 'Cartography (1883 vs 2026)',
    location: 'SJ 898 477 — Hanley, Bucknall & Abbey Hulton Corridor',
    beforeFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    afterFile: 'osm_corridor_overview.png',
    beforeLabel: '1883–1894 (OS Six-Inch Staffs 012-SW)',
    afterLabel: 'Dec 2026 (OpenStreetMap Corridor)',
    notes:
      'Compare the late-Victorian OS six-inch survey (before Trent Terrace was built, while the Biddulph Valley line and collieries were active) against the 2026 street and greenway layout.',
    landmarkId: '962-leek-road',
    sourceIds: [
      'nls_os_maps',
      'nls_os_6inch_1st',
      'nls_os_25inch_staffs',
      'nls_os_popular_1919',
      'nls_land_use_1930s',
      'nls_os_25k_first_series',
      'nls_os_newpopular_1945',
      'nls_os_natgrid_10k',
      'nls_bgs_sheet123',
      'osm_terrace',
      'vch_staffs_vol8',
    ],
    alternates: {
      before: [
        'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
        'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
        'commons_1883_1894_os_six_inch_staffs_012_nw.jpg',
        'commons_1883_1894_os_six_inch_staffs_012_ne.jpg',
        'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
        'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
        'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
        'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
        'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
        'nls_1898_1904_os_one_inch_2nd_ed_corridor.png',
        'potteries_1900_os_abbey_hulton.jpg',
        'nls_1919_1926_os_one_inch_popular_corridor.png',
        'nls_1930s_land_utilisation_survey_corridor.png',
        'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
        'potteries_1940_os_abbey_hulton.png',
        'nls_1945_1947_os_one_inch_new_popular_corridor.png',
        'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
        'nls_bgs_sheet123_geology_corridor.png',
        'sabre_1951_os25k_leek_road.png',
      ],
      after: [
        'osm_corridor_overview.png',
        'osm_terrace_blocks_zoom.png',
        'commons_2024_aerial_bucknall_park_pond.jpg',
      ],
    },
  },
  {
    id: 'ivy-house-lift-bridge',
    title: 'Ivy House Lift Bridge & Caldon Canal',
    shortLabel: 'Ivy House Lift Bridge',
    location: 'Caldon Canal, Ivy House Road, Hanley',
    beforeFile: 'commons_1993_ivy_house_lift_bridge_604014.jpg',
    afterFile: 'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    beforeLabel: '1993 (Ivy House Lift Bridge)',
    afterLabel: '2018 (Ivy House Lift Bridge)',
    notes:
      'Compare the 1993 towpath view of the counterbalanced steel lift bridge on the Caldon Canal against the same crossing twenty-five years later.',
    landmarkId: 'ivy-house-lift-bridge',
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'commons_ivy_house_lift_bridge_2015'],
    alternates: {
      before: [
        'commons_1993_ivy_house_lift_bridge_604014.jpg',
        'crt_1954_bw192_3_2_1_30_124_ivy_house_lift_bridge.jpg',
        'pasttrack_1963_canal_lift_bridge_ivy_house_road_38315.jpg',
        'pasttrack_1960_1970_canal_bridge_ivy_house_road_21981.jpg',
        'crt_1900_bw192_3_2_1_5_2_ivy_house_bridge.jpg',
        'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
        'bfa_1933_epw042671_phoenix_chemical_works.jpg',
      ],
      after: [
        'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
        'commons_2021_ivy_house_lift_bridge_6868887.jpg',
        'commons_2014_ivy_house_bascule_bridge_4074871.jpg',
        'commons_2007_ivy_house_lift_bridge_600707.jpg',
      ],
    },
  },
  {
    id: 'hulton-abbey-ruins',
    title: 'Hulton Abbey Monastic Ruins',
    shortLabel: 'Hulton Abbey Ruins',
    location: 'Abbey Hulton (Scheduled Monument 1021284)',
    beforeFile: 'pasttrack_1964_hulton_abbey_33113.jpg',
    afterFile: 'commons_2017_hulton_abbey_5487625.jpg',
    beforeLabel: '1964 (Bert Bentley 33113)',
    afterLabel: '2017 (Excavated Abbey Ruins)',
    notes:
      'Bert Bentley’s 1964 photograph of the unexcavated Hulton Abbey site compared against the consolidated medieval stone foundations preserved in Abbey Hulton parkland today.',
    landmarkId: 'hulton-abbey-scheduled-monument',
    sourceIds: ['historic_england_hulton_abbey', 'pasttrack_33113', 'vch_staffs_vol3_hulton_abbey'],
    alternates: {
      before: ['pasttrack_1964_hulton_abbey_33113.jpg', 'pasttrack_1964_fishpond_way_33013.jpg'],
      after: [
        'commons_2017_hulton_abbey_5487625.jpg',
        'commons_2015_hulton_abbey_ruins_4393300.jpg',
        'commons_2015_hulton_abbey_foundations_4393311.jpg',
        'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
      ],
    },
  },
  {
    id: 'trent-valley-overlook',
    title: 'Trent Valley Overlook from Caldon Canal',
    shortLabel: 'Trent Valley Overlook',
    location: 'River Trent Valley & Abbey Hulton Ridge',
    beforeFile: 'pasttrack_1964_trent_valley_33008.jpg',
    afterFile: 'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
    beforeLabel: '1964 (Bert Bentley 33008)',
    afterLabel: '2015 (Caldon Canal Overlook)',
    notes:
      'Fifty-one years apart across the same Trent Valley floor between the Caldon Canal embankment, the dismantled railway line, and the rising Bucknall–Abbey Hulton ridge.',
    landmarkId: 'trent-valley-abbey-hulton-1964',
    sourceIds: ['pasttrack_38889_38886', 'commons_geograph_6868726', 'ea_flood_warning'],
    alternates: {
      before: [
        'pasttrack_1964_trent_valley_33008.jpg',
        'pasttrack_1964_river_trent_33007.jpg',
        'bfa_1937_epw053358_trent_sanitary_works.jpg',
      ],
      after: [
        'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
        'commons_2015_trent_valley_caldon_canal_6868760.jpg',
        'commons_2017_across_trent_valley_5579837.jpg',
      ],
    },
  },
  {
    id: 'abbey-lane-a5009',
    title: 'Leek Road (A5009), Abbey Hulton',
    shortLabel: 'Leek Rd (A5009)',
    location: 'Leek Road A5009, Abbey Hulton',
    beforeFile: 'pasttrack_1964_leek_road_abbey_hulton_33154.jpg',
    afterFile: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    beforeLabel: '1964 (Leek Road, Abbey Hulton)',
    afterLabel: '16 Jul 2014 (Leek Road A5009)',
    notes:
      'Compare Bert Bentley’s 1964 streetscape along Leek Road in Abbey Hulton against the mature tree-lined A5009 carriageway fifty years later.',
    landmarkId: 'leek-road-a5009-abbey-hulton',
    sourceIds: ['pasttrack_33154', 'pasttrack_38889_38886', 'thepotteries_renaming'],
    alternates: {
      before: [
        'pasttrack_1964_leek_road_abbey_hulton_33154.jpg',
        'pasttrack_1964_abbey_lane_38824.png',
        'pasttrack_1964_view_east_abbey_lane_38825.jpg',
        'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
      ],
      after: [
        'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
        'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
        'commons_2018_mill_farm_railway_bridge_14a_5748234.jpg',
      ],
    },
  },
  {
    id: 'milton-railway-station',
    title: 'Milton Railway Station Building',
    shortLabel: 'Milton Station',
    location: 'Maunders Road, Milton (Stoke–Leek Line)',
    beforeFile: 'pasttrack_1964_milton_station_entrance_33178.jpg',
    afterFile: 'commons_2018_former_milton_station_building.jpg',
    beforeLabel: 'Jun 1964 (Milton Station Entrance)',
    afterLabel: '2018 (Former Milton Station Building)',
    notes:
      'Bert Bentley’s June 1964 photograph of the North Staffordshire Railway entrance at Milton Station compared against the surviving station building on Maunders Road over five decades later.',
    landmarkId: 'milton-railway-station',
    sourceIds: ['pasttrack_33178', 'pasttrack_33141', 'commons_milton_station_2018'],
    alternates: {
      before: [
        'pasttrack_1964_milton_station_entrance_33178.jpg',
        'pasttrack_1964_milton_station_platform_33141.jpg',
      ],
      after: [
        'commons_2018_former_milton_station_building.jpg',
        'commons_2019_milton_disused_station_6067313.jpg',
        'commons_2020_biddulph_valley_way_milton_6411441.jpg',
      ],
    },
  },
  {
    id: 'st-mary-church-bucknall',
    title: 'St Mary the Virgin Church, Bucknall',
    shortLabel: 'St Mary’s Church',
    location: 'Werrington Road / Malthouse Road, Bucknall',
    beforeFile: 'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
    afterFile: 'commons_2020_st_mary_church_bucknall_6493201.jpg',
    beforeLabel: '1955–1956 (St Mary’s Church)',
    afterLabel: '25 May 2020 (St Mary the Virgin)',
    notes:
      'Compare the 1955–1956 winter churchyard view of Ward & Son’s 1856 parish church against the same north-east elevation in May 2020.',
    landmarkId: 'st-mary-the-virgin-church-bucknall',
    sourceIds: ['sro_d3272_1_21_2', 'vch_staffs_vol8_schools', 'vision_of_britain_bucknall'],
    alternates: {
      before: [
        'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
        'pasttrack_1964_bucknall_parish_church_hall_39145.jpg',
        'pasttrack_1964_bucknall_secondary_school_malthouse_38890.jpg',
      ],
      after: [
        'commons_2020_st_mary_church_bucknall_6493201.jpg',
        'commons_2017_st_mary_church_bucknall_5441341.jpg',
      ],
    },
  },
  {
    id: 'bucknall-hospital-eaves-lane',
    title: 'Bucknall Hospital, Eaves Lane',
    shortLabel: 'Bucknall Hospital',
    location: 'Eaves Lane, Bucknall (est. 1885 / 1902)',
    beforeFile: 'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
    afterFile: 'commons_2012_bucknall_hospital_4255253.jpg',
    beforeLabel: 'Oct 1964 (Hospital Gates)',
    afterLabel: '14 Sep 2012 (Bucknall Hospital)',
    notes:
      'Compare the 1902 Wellcome pavilion block plan and Bert Bentley’s October 1964 photographs of the hospital gates and ward blocks against the surviving Victorian brick buildings photographed in 2012–2013.',
    landmarkId: 'bucknall-hospital',
    sourceIds: ['commons_wellcome_v0047600', 'pasttrack_38833', 'pasttrack_38832'],
    alternates: {
      before: [
        'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
        'pasttrack_1964_bucknall_hospital_wards_38832.jpg',
        'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      ],
      after: [
        'commons_2012_bucknall_hospital_4255253.jpg',
        'commons_2012_bucknall_hospital_abbey_view_4255303.jpg',
        'commons_2013_bucknall_hospital_waiting_hall_3569677.jpg',
      ],
    },
  },
  {
    id: 'ruxley-road-bucknall',
    title: 'Ruxley Road & Flint Mill Approach',
    shortLabel: 'Ruxley Rd & Flint Mill',
    location: 'Ruxley Road, Bucknall',
    beforeFile: 'pasttrack_1964_ruxley_road_west_38933.jpg',
    afterFile: 'commons_2017_ruxley_road_bucknall_5442403.jpg',
    beforeLabel: 'Oct 1964 (Ruxley Road West)',
    afterLabel: '19 Jun 2017 (Ruxley Road)',
    notes:
      'Bert Bentley’s October 1964 views along Ruxley Road and George Edwards’ Flint Mill compared with the modern residential slope looking down toward the Trent valley.',
    landmarkId: 'bucknall-flint-mill',
    sourceIds: ['sca_sd1395_edwards', 'pasttrack_38889_38886'],
    alternates: {
      before: [
        'pasttrack_1964_ruxley_road_west_38933.jpg',
        'pasttrack_1964_ruxley_road_east_bucknall_38932.jpg',
        'pasttrack_1964_bucknall_flint_mill_38988.png',
      ],
      after: [
        'commons_2017_ruxley_road_bucknall_5442403.jpg',
        'commons_2012_ruxley_road_west_bucknall_5705046.jpg',
      ],
    },
  },
  {
    id: 'werrington-road-methodist-church',
    title: 'Werrington Road & Methodist Church',
    shortLabel: 'Werrington Rd Church',
    location: 'Werrington Road (A52) & Townsend, Bucknall',
    beforeFile: 'pasttrack_1964_werrington_road_townsend_38990.jpg',
    afterFile: 'commons_2013_werrington_road_bucknall_3569684.jpg',
    beforeLabel: 'Oct 1964 (Townsend & Werrington Rd)',
    afterLabel: '24 Jul 2013 (Werrington Road A52)',
    notes:
      'Compare 1964 views of Werrington Road, Townsend Chapel, and Ruxley Road Methodist Chapel against the modern A52 streetscape, Ash Road Terrace, and Bucknall Methodist Church.',
    landmarkId: 'bucknall-village-werrington-road-methodist',
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38831'],
    alternates: {
      before: [
        'pasttrack_1964_werrington_road_townsend_38990.jpg',
        'pasttrack_1964_townsend_chapel_bucknall_38831.jpg',
        'pasttrack_1964_ruxley_road_methodist_chapel_38934.jpg',
      ],
      after: [
        'commons_2013_werrington_road_bucknall_3569684.jpg',
        'commons_2022_ash_road_terrace_werrington_road_7515022.jpg',
        'commons_2009_bucknall_methodist_church_2449033.jpg',
      ],
    },
  },
  {
    id: 'newhouse-court-abbey-hulton',
    title: 'Newhouse Road & Newhouse Court',
    shortLabel: 'Newhouse Court',
    location: 'Newhouse Road, Bucknall / Abbey Hulton',
    beforeFile: 'pasttrack_1964_newhouse_road_court_bucknall_38891.jpg',
    afterFile: 'commons_2017_newhouse_court_abbey_hulton_5442630.jpg',
    beforeLabel: 'Oct 1964 (Newhouse Road Court)',
    afterLabel: '19 Jun 2017 (Newhouse Court)',
    notes:
      'Bert Bentley’s October 1964 photographs of Newhouse Road and Newhouse Court compared against the modern cul-de-sac housing occupying the same Bucknall hillside.',
    landmarkId: 'newhouse-court-abbey-hulton',
    sourceIds: ['pasttrack_38891', 'pasttrack_38892'],
    alternates: {
      before: [
        'pasttrack_1964_newhouse_road_court_bucknall_38891.jpg',
        'pasttrack_1964_newhouse_road_werrington_38892.jpg',
      ],
      after: ['commons_2017_newhouse_court_abbey_hulton_5442630.jpg'],
    },
  },
  {
    id: 'greasley-road-eaves-lane',
    title: 'Greasley Road & Eaves Lane, Abbey Hulton',
    shortLabel: 'Greasley Rd & Eaves Ln',
    location: 'Eaves Lane & Greasley Road, Abbey Hulton',
    beforeFile: 'pasttrack_1964_little_eaves_lane_bucknall_38856.jpg',
    afterFile: 'commons_2013_eaves_lane_abbey_hulton_3568354.jpg',
    beforeLabel: 'Oct 1964 (Little Eaves Lane)',
    afterLabel: '24 Jul 2013 (Eaves Lane)',
    notes:
      'Compare 1964 views of Little Eaves Lane and the Sutton Dwellings Trust estate against modern streetscapes along Eaves Lane and Greasley Road.',
    landmarkId: 'eaves-lane-greasley-road-abbey-hulton',
    sourceIds: ['pasttrack_38856', 'tla_acc2983_219'],
    alternates: {
      before: [
        'pasttrack_1964_little_eaves_lane_bucknall_38856.jpg',
        'pasttrack_1964_sutton_dwellings_trust_abbey_hulton_33079.jpg',
      ],
      after: [
        'commons_2013_eaves_lane_abbey_hulton_3568354.jpg',
        'commons_2013_greasley_road_abbey_hulton_3568375.jpg',
      ],
    },
  },
  {
    id: 'eaton-park-mineral-railway',
    title: 'Eaton Park & Berry Hill Mineral Railway',
    shortLabel: 'Berry Hill Mineral Line',
    location: 'Adderley Green Mineral Branch, Bucknall / Berry Hill',
    beforeFile: 'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
    afterFile: 'commons_2020_disused_railway_bridge_eaton_park_6487779.jpg',
    beforeLabel: 'Sep 1964 (Mineral Railway)',
    afterLabel: '20 May 2020 (Eaton Park Bridge)',
    notes:
      'The active 1964 Adderley Green mineral branch and Fenton Road colliery trackway contrasted with the surviving disused railway bridge at Eaton Park and reclaimed Berry Hill fields.',
    landmarkId: 'eaton-park-mineral-railway-bridge',
    sourceIds: ['pasttrack_38857', 'coal_authority_2026'],
    alternates: {
      before: [
        'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
        'pasttrack_1964_colliery_trackway_fenton_road_38883.jpg',
        'pasttrack_1962_spoil_tips_fenton_road_39144.jpg',
      ],
      after: [
        'commons_2020_disused_railway_bridge_eaton_park_6487779.jpg',
        'commons_2006_berry_hill_stoke_120585.jpg',
      ],
    },
  },
  {
    id: 'leek-road-a52-corridor',
    title: 'Leek Road (A52) & Ivy House Approach',
    shortLabel: 'Leek Rd (A52) Approach',
    location: 'Leek Road A52 / Ivy House Bridge, Hanley–Bucknall',
    beforeFile: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
    afterFile: 'commons_2014_leek_road_a52_4068614.jpg',
    beforeLabel: 'Jul 1979 (Stoniers Bus, Ivy House)',
    afterLabel: '12 Jul 2014 (Leek Road A52)',
    notes:
      'Compare the 1937 Bucknall New Road aerial, 1963 Leek Road Post Office, and July 1979 Stoniers bus climbing Ivy House Bridge against the modern A52 Leek Road approach.',
    landmarkId: 'ivy-house-bridge-1979-bus',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike'],
    alternates: {
      before: [
        'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
        'bfa_1937_epw053357_bucknall_new_road.jpg',
        'pasttrack_1963_new_post_office_leek_road_33082.jpg',
      ],
      after: [
        'commons_2014_leek_road_a52_4068614.jpg',
        'commons_2014_ivy_house_bascule_bridge_4074871.jpg',
      ],
    },
  },
  {
    id: 'st-philip-st-james-milton',
    title: 'St Philip & St James Church, Milton',
    shortLabel: 'St Philip & St James',
    location: 'Leek Road, Milton Crossroads',
    beforeFile: 'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
    afterFile: 'commons_2015_st_philip_st_james_milton_4518074.jpg',
    beforeLabel: 'c.1900s (Edwardian Postcard)',
    afterLabel: '2015 (St Philip & St James Church)',
    notes:
      'Compare the Edwardian postcard of Milton’s 1848 stone parish church along Leek Road against the surviving Victorian elevation photographed over a century later.',
    landmarkId: 'milton-crossroads-caldon-canal',
    sourceIds: [
      'pasttrack_48513',
      'potteries_milton_st_philip_james',
      'commons_geograph_4518074',
      'commons_geograph_339274',
    ],
    alternates: {
      before: [
        'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
        'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      ],
      after: [
        'commons_2015_st_philip_st_james_milton_4518074.jpg',
        'commons_2007_milton_crossroads_339274.jpg',
      ],
    },
  },
  {
    id: 'abbey-hulton-canal-rail-bridge',
    title: 'Caldon Canal & Mill Farm Railway Bridge (14A), Abbey Hulton',
    shortLabel: 'Mill Farm Bridge 14A',
    location: 'Caldon Canal / Disused Mineral Line, Abbey Hulton',
    beforeFile: 'pasttrack_1964_caldon_canal_abbey_hulton_33092.jpg',
    afterFile: 'commons_2018_mill_farm_railway_bridge_14a_5748234.jpg',
    beforeLabel: 'Jun 1964 (Caldon Canal, Abbey Hulton)',
    afterLabel: '18 Apr 2018 (Mill Farm Bridge 14A)',
    notes:
      'Compare Bert Bentley’s June 1964 view of the Caldon Canal railway crossing at Abbey Hulton against the surviving Mill Farm railway bridge (Bridge 14A) carrying the disused trackbed over the canal.',
    landmarkId: 'disused-railway-trackbed-north',
    sourceIds: [
      'pasttrack_33092',
      'commons_2018_mill_farm_railway_bridge_14a_5748234',
      'commons_geograph_3022052',
    ],
    alternates: {
      before: ['pasttrack_1964_caldon_canal_abbey_hulton_33092.jpg'],
      after: [
        'commons_2018_mill_farm_railway_bridge_14a_5748234.jpg',
        'commons_2012_mill_farm_bridge_14a_3022052.jpg',
      ],
    },
  },
  {
    id: 'caldon-canal-milton-narrowboats',
    title: 'Caldon Canal Narrowboats & Milton Corridor',
    shortLabel: 'Milton Narrowboats',
    location: 'Caldon Canal, Milton',
    beforeFile: 'pasttrack_1930_1940_caldon_canal_johnson_boats_milton_30539.jpg',
    afterFile: 'commons_2011_canal_disused_railway_milton_2488125.jpg',
    beforeLabel: '1930–1940 (Johnson Boats, Milton)',
    afterLabel: '27 May 2011 (Caldon Canal, Milton)',
    notes:
      'Working Johnson Brothers narrowboats on the Caldon Canal at Milton in the 1930s compared with the quiet modern canal reach and disused railway embankment.',
    landmarkId: 'milton-crossroads-caldon-canal',
    sourceIds: ['pasttrack_30539', 'commons_geograph_2488125', 'crt_caldon_canal_history'],
    alternates: {
      before: [
        'pasttrack_1930_1940_caldon_canal_johnson_boats_milton_30539.jpg',
        'crt_1950s_r2768_caldon_canal_milton.jpg',
        'crt_1954_bw192_3_2_1_5_9_british_aluminium_bridge.jpg',
        'commons_1985_johnson_narrowboats_milton_3318467.jpg',
      ],
      after: ['commons_2011_canal_disused_railway_milton_2488125.jpg'],
    },
  },
  {
    id: 'adderley-green-colliery-greenway',
    title: 'Adderley Green Colliery & Anchor Road Greenway',
    shortLabel: 'Adderley Green Greenway',
    location: 'Adderley Green / Anchor Road, Bucknall',
    beforeFile: 'potteries_1925_adderley_green_colliery.jpg',
    afterFile: 'commons_2014_path_anchor_road_adderley_green_4068716.jpg',
    beforeLabel: '1925 (Adderley Green Colliery)',
    afterLabel: '12 Jul 2014 (Anchor Road Path)',
    notes:
      'Compare the 1925 pithead winding gear and sidings at Adderley Green Colliery against the greenway footpath skirting Anchor Road after post-mining reclamation.',
    landmarkId: 'eaton-park-mineral-railway-bridge',
    sourceIds: [
      'potteries_adderley_green_colliery_1925',
      'commons_geograph_4068716',
      'coal_authority_2026',
    ],
    alternates: {
      before: ['potteries_1925_adderley_green_colliery.jpg'],
      after: ['commons_2014_path_anchor_road_adderley_green_4068716.jpg'],
    },
  },
  {
    id: 'northwood-park-terrace',
    title: 'Park Terrace & Northwood Park, Hanley',
    shortLabel: 'Northwood Park Terrace',
    location: 'Northwood Park (opened 1907), Hanley',
    beforeFile: 'potteries_1910_park_terrace_northwood_postcard.jpg',
    afterFile: 'commons_2024_aerial_northwood_park.jpg',
    beforeLabel: 'c.1910 (Park Terrace Postcard)',
    afterLabel: '9 Sep 2024 (Northwood Park Aerial)',
    notes:
      'Compare the c.1910 Edwardian postcard of Park Terrace bordering newly opened Northwood Park against the 2024 aerial view of the mature parkland and surrounding streets.',
    landmarkId: 'northwood-park-hanley',
    sourceIds: [
      'tna_hlg49_414',
      'potteries_northwood_park_terrace_1910',
      'commons_aerial_northwood_park_2024',
    ],
    alternates: {
      before: ['potteries_1910_park_terrace_northwood_postcard.jpg'],
      after: ['commons_2024_aerial_northwood_park.jpg'],
    },
  },
  {
    id: 'birches-head-caldon-crossing',
    title: 'Birches Head Crossing & Bridge 15, Caldon Canal',
    shortLabel: 'Birches Head Crossing',
    location: 'Birches Head Road / Caldon Canal, Hanley',
    beforeFile: 'potteries_1953_birches_head_railway_crossing.jpg',
    afterFile: 'commons_2014_the_birches_head_3856888.jpg',
    beforeLabel: 'c.1953 (Birches Head Crossing)',
    afterLabel: '21 Feb 2014 (The Birches Head)',
    notes:
      'Compare the c.1953 view of the Birches Head mineral railway level crossing against modern Birches Head and Bridge 15 carrying Birches Head Road over the Caldon Canal.',
    landmarkId: 'birches-head-st-matthew-corridor',
    sourceIds: [
      'planning_caldon_conservation_21',
      'potteries_birches_head_crossing_1953',
      'commons_geograph_3856888',
      'commons_geograph_5564170',
      'commons_geograph_6372217',
    ],
    alternates: {
      before: ['potteries_1953_birches_head_railway_crossing.jpg'],
      after: [
        'commons_2014_the_birches_head_3856888.jpg',
        'commons_2017_birches_head_bridge_15_5564170.jpg',
        'commons_2019_birches_head_bridge_15_6372217.jpg',
      ],
    },
  },
  {
    id: 'carmountside-caldon-canal',
    title: 'Caldon Canal at Carmountside & Birches Head',
    shortLabel: 'Carmountside Canal',
    location: 'Caldon Canal, Carmountside / Birches Head',
    beforeFile: 'pasttrack_1920_caldon_canal_carmountside_32848.jpg',
    afterFile: 'commons_2015_caldon_canal_birches_head_6868687.jpg',
    beforeLabel: '1920 (Caldon Canal, Carmountside)',
    afterLabel: '2 Aug 2015 (Caldon Canal Reach)',
    notes:
      'Compare the 1920 industrial canal reach at Carmountside against the wooded modern Caldon Canal towpath along the Birches Head–Abbey Hulton valley floor.',
    landmarkId: 'trent-valley-abbey-hulton-1964',
    sourceIds: ['pasttrack_32848', 'commons_geograph_6868687', 'crt_caldon_canal_history'],
    alternates: {
      before: ['pasttrack_1920_caldon_canal_carmountside_32848.jpg'],
      after: ['commons_2015_caldon_canal_birches_head_6868687.jpg'],
    },
  },
  {
    id: 'hanley-park-caldon-canal',
    title: 'Hanley Park & Caldon Canal Corridor',
    shortLabel: 'Hanley Park & Canal',
    location: 'Hanley Park / Caldon Canal, Stoke-on-Trent',
    beforeFile: 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
    afterFile: 'commons_2024_aerial_hanley_park.jpg',
    beforeLabel: '1931 (Britain from Above EPW036108)',
    afterLabel: '3 Sep 2024 (Hanley Park Aerial)',
    notes:
      'Compare the 1931 Aerofilms oblique aerial of Hanley Park and the Caldon Canal amidst surrounding pottery works against the 2024 drone aerial and towpath views of the restored Victorian park.',
    landmarkId: 'cauldon-canal',
    sourceIds: ['bfa_epw036108', 'commons_2024_aerial_hanley_park', 'commons_geograph_7487625'],
    alternates: {
      before: [
        'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
        'pasttrack_1963_caldon_canal_hanley_park_35801.jpg',
        'pasttrack_1963_caldon_canal_hanley_park_38353.jpg',
      ],
      after: [
        'commons_2024_aerial_hanley_park.jpg',
        'commons_2023_hanley_park_caldon_canal_7487625.jpg',
      ],
    },
  },
  {
    id: 'milton-bridge-no18-caldon-canal',
    title: 'Milton Bridge (No. 18) on the Caldon Canal',
    shortLabel: 'Milton Bridge No. 18',
    location: 'Bagnall Road / Bridge 18, Milton',
    beforeFile: 'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg',
    afterFile: 'commons_2024_bridge_18_caldon_canal_7770328.jpg',
    beforeLabel: 'Jun 1964 (Bert Bentley 33171)',
    afterLabel: '4 May 2024 (Bridge 18, Caldon Canal)',
    notes:
      'Bert Bentley’s June 1964 photograph of Milton Bridge on the Caldon Canal compared sixty years later against Bridge 18 and its moored leisure narrowboats.',
    landmarkId: 'the-foxley-milton',
    sourceIds: [
      'pasttrack_33171',
      'commons_geograph_7770328',
      'commons_geograph_7637895',
      'commons_geograph_2486980',
    ],
    alternates: {
      before: [
        'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg',
        'crt_1962_bw200_1_18_10_foxley_milton_1.jpg',
        'crt_1962_bw200_1_18_10_foxley_milton_2.jpg',
      ],
      after: [
        'commons_2024_bridge_18_caldon_canal_7770328.jpg',
        'commons_2023_milton_bridge_caldon_canal_7637895.jpg',
        'commons_2011_milton_bridge_caldon_canal_2486980.jpg',
      ],
    },
  },
  {
    id: 'millrise-road-milton',
    title: 'Millrise Road, Milton',
    shortLabel: 'Millrise Road, Milton',
    location: 'Millrise Road, Milton Crossroads',
    beforeFile: 'pasttrack_1964_millrise_road_milton_33181.jpg',
    afterFile: 'commons_2018_millrise_road_milton_5748328.jpg',
    beforeLabel: 'Jun 1964 (Millrise Road, Milton)',
    afterLabel: '18 Apr 2018 (Millrise Road)',
    notes:
      'Compare Bert Bentley’s June 1964 street view of Millrise Road in Milton village against modern local shops and terraces along the same approach.',
    landmarkId: 'milton-crossroads-caldon-canal',
    sourceIds: ['pasttrack_33181', 'commons_geograph_5748328', 'commons_geograph_4518093'],
    alternates: {
      before: ['pasttrack_1964_millrise_road_milton_33181.jpg'],
      after: [
        'commons_2018_millrise_road_milton_5748328.jpg',
        'commons_2015_millrise_road_milton_4518093.jpg',
      ],
    },
  },
  {
    id: 'lichfield-street-joiners-square-canal',
    title: 'Lichfield Street, Joiners Square & Caldon Canal Kilns',
    shortLabel: 'Lichfield St & Kilns',
    location: 'Lichfield Street / Joiners Square, Hanley',
    beforeFile: 'pasttrack_1940_1960_caldon_canal_lichfield_street_513.jpg',
    afterFile: 'commons_2008_bottle_kilns_bullers_hanley_5110790.jpg',
    beforeLabel: '1940–1960 (Caldon Canal, Lichfield St)',
    afterLabel: '13 Jul 2008 (Bullers Works Bottle Kilns)',
    notes:
      'Compare the mid-20th-century industrial view of the Caldon Canal at Lichfield Street against the surviving bottle kilns at Bullers Works and the regenerated canal reach near Joiners Square.',
    landmarkId: 'leek-road-corridor-south-2014',
    sourceIds: [
      'pasttrack_513',
      'commons_geograph_5110790',
      'commons_geograph_3022072',
      'commons_geograph_5576721',
    ],
    alternates: {
      before: ['pasttrack_1940_1960_caldon_canal_lichfield_street_513.jpg'],
      after: [
        'commons_2008_bottle_kilns_bullers_hanley_5110790.jpg',
        'commons_2012_lichfield_street_caldon_canal_3022072.jpg',
        'commons_2015_joiners_square_caldon_canal_5576721.jpg',
      ],
    },
  },
  {
    id: 'bucknall-new-road-hanley',
    title: 'Bucknall New Road, Hanley',
    shortLabel: 'Bucknall New Road',
    location: 'Bucknall New Road / Limekiln Bank, Hanley',
    beforeFile: 'bfa_1937_epw053357_bucknall_new_road.jpg',
    afterFile: 'commons_2011_bucknall_new_road_hanley_2455197.jpg',
    beforeLabel: '1937 (Britain from Above EPW053357)',
    afterLabel: '11 Jun 2011 (Bucknall New Road)',
    notes:
      'Compare the 1937 Aerofilms view of dense potbanks and terraces flanking Bucknall New Road against the cleared post-industrial corridor and modern road alignment in 2011.',
    landmarkId: 'limekiln-bank-1950s-aerial',
    sourceIds: ['bfa_epw053357', 'commons_geograph_2455197'],
    alternates: {
      before: ['bfa_1937_epw053357_bucknall_new_road.jpg'],
      after: ['commons_2011_bucknall_new_road_hanley_2455197.jpg'],
    },
  },
  {
    id: 'trent-sanitary-works-1931-1951-aerials',
    title: 'Trent Sanitary Works & Caldon Canal (1931/1937 vs 18 May 1951)',
    shortLabel: 'Trent Sanitary Works (1931/37 vs 1951)',
    location: 'Joiners Square / Caldon Canal / Bucknall New Road, Hanley (SJ889470)',
    beforeFile: 'bfa_1937_epw053358_trent_sanitary_works.jpg',
    afterFile: 'bfa_1951_eaw036100_trent_sanitary_works_hanley.jpg',
    beforeLabel: '1937 (Britain from Above EPW053358)',
    afterLabel: '18 May 1951 (Britain from Above EAW036100)',
    notes:
      'Compare interwar 1931 and 1937 Aerofilms obliques of Trent Sanitary Works and the Caldon Canal corridor against the post-war 18 May 1951 Aerofilms sortie at the eastern edge of coverage (no Aerofilms coverage exists east of Easting 389000).',
    landmarkId: 'limekiln-bank-1950s-aerial',
    sourceIds: [
      'bfa_epw036110',
      'bfa_epw053358',
      'bfa_eaw036100',
      'bfa_eaw036099',
      'bfa_eaw036096',
    ],
    alternates: {
      before: [
        'bfa_1937_epw053358_trent_sanitary_works.jpg',
        'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
      ],
      after: [
        'bfa_1951_eaw036100_trent_sanitary_works_hanley.jpg',
        'bfa_1951_eaw036099_trent_sanitary_works_environs.jpg',
        'bfa_1951_eaw036096_trent_sanitary_works_canal.jpg',
      ],
    },
  },
  {
    id: 'bucknall-new-road-hanley-pottery-1937-1951',
    title: 'Bucknall New Road & Hanley Pottery (1937 vs 18 May 1951)',
    shortLabel: 'Hanley Pottery & Bucknall New Rd (1937 vs 1951)',
    location: 'Bucknall New Road / Hanley Pottery, Hanley (SJ888471)',
    beforeFile: 'bfa_1937_epw053357_bucknall_new_road.jpg',
    afterFile: 'bfa_1951_eaw036104_hanley_pottery_bucknall_new_road.jpg',
    beforeLabel: '1937 (Britain from Above EPW053357)',
    afterLabel: '18 May 1951 (Britain from Above EAW036104)',
    notes:
      'Compare the 1937 interwar Aerofilms view along Bucknall New Road against the 18 May 1951 post-war Aerofilms views over Hanley Pottery and adjoining terraced streets approaching Bucknall.',
    landmarkId: 'limekiln-bank-1950s-aerial',
    sourceIds: ['bfa_epw053357', 'bfa_eaw036104', 'bfa_eaw036103'],
    alternates: {
      before: ['bfa_1937_epw053357_bucknall_new_road.jpg'],
      after: [
        'bfa_1951_eaw036104_hanley_pottery_bucknall_new_road.jpg',
        'bfa_1951_eaw036103_hanley_pottery_environs.jpg',
      ],
    },
  },
  {
    id: 'trent-terrace-rightmove-frontages',
    title: 'Trent Terrace Front Elevations (2006–2007 vs 2020–2026)',
    shortLabel: 'Rightmove Frontages (2006 vs 2020–26)',
    location: '950–970 Leek Road (Trent Terrace Southern Bays)',
    beforeFile: 'rightmove_2006_2007_962_leek_road_front_facade.jpg',
    afterFile: 'rightmove_2026_966_leek_road_front_facade.jpg',
    beforeLabel: '2006–2007 (962 Leek Road, Rightmove)',
    afterLabel: 'Mar 2026 (966 Leek Road, Rightmove)',
    notes:
      'Compare the 2006–2007 Rightmove front elevation of 962 Leek Road (Bay 13) against 2020–2026 Rightmove street-facing facades across neighbouring southern Trent Terrace bays (Nos. 950, 952, 966, 968, and 970).',
    landmarkId: '962-leek-road',
    sourceIds: [
      'epc_962',
      'property_962_listing',
      'property_966_listing',
      'property_970_listing',
      'property_968_listing',
      'property_950_listing',
      'property_952_listing',
    ],
    alternates: {
      before: ['rightmove_2006_2007_962_leek_road_front_facade.jpg'],
      after: [
        'rightmove_2026_966_leek_road_front_facade.jpg',
        'rightmove_2026_970_leek_road_front_facade.jpg',
        'rightmove_2021_968_leek_road_front_facade.jpg',
        'rightmove_2021_950_leek_road_front_facade.jpg',
        'rightmove_2020_952_leek_road_front_facade.jpg',
      ],
    },
  },
  {
    id: 'trent-terrace-rightmove-interiors-gardens',
    title: 'Trent Terrace Rear Elevations, Gardens & Interiors (2006–2007 vs 2020–2026)',
    shortLabel: 'Interiors & Rear Gardens (2006 vs 2020–26)',
    location: '950–970 Leek Road (Trent Terrace Rear Yards & Outbuildings)',
    beforeFile: 'rightmove_2006_2007_962_leek_road_conservatory.jpg',
    afterFile: 'rightmove_2026_970_leek_road_rear_elevation.jpg',
    beforeLabel: '2006–2007 (962 Leek Road Conservatory, Rightmove)',
    afterLabel: 'Jun 2026 (970 Leek Road Rear Elevation, Rightmove)',
    notes:
      'Compare 2006–2007 Rightmove interior and rear conservatory views of 962 Leek Road against 2020–2026 rear elevations, canted bay windows, long gardens backing onto the Biddulph Valley line, and surviving brick double outbuildings across Nos. 950–970.',
    landmarkId: '962-leek-road',
    sourceIds: [
      'epc_962',
      'property_962_listing',
      'property_970_listing',
      'property_966_listing',
      'property_968_listing',
      'property_950_listing',
      'property_952_listing',
    ],
    alternates: {
      before: [
        'rightmove_2006_2007_962_leek_road_conservatory.jpg',
        'rightmove_2006_2007_962_leek_road_front_reception.jpg',
        'rightmove_2006_2007_962_leek_road_front_bedroom.jpg',
        'rightmove_2006_2007_962_leek_road_kitchen.jpg',
      ],
      after: [
        'rightmove_2026_970_leek_road_rear_elevation.jpg',
        'rightmove_2026_966_leek_road_rear_bay_window.jpg',
        'rightmove_2021_968_leek_road_rear_outbuilding.jpg',
        'rightmove_2021_950_leek_road_rear_garden.jpg',
        'rightmove_2020_952_leek_road_rear_garden_outbuilding.jpg',
      ],
    },
  },
  {
    id: 'caldon-canal-bucknall-trent-valley-1954',
    title: 'River Trent Valley from Caldon Canal (1954 vs 2015)',
    shortLabel: 'Trent Valley from Canal (1954 vs 2015)',
    location: 'Caldon Canal Towpath overlooking Bucknall & River Trent Valley',
    beforeFile: 'crt_1954_bw192_3_2_1_5_24_river_trent_bucknall.jpg',
    afterFile: 'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
    beforeLabel: '19 Sep 1954 (CRT Inspection BW192/3/2/1/5/24)',
    afterLabel: '2 Aug 2015 (Trent Valley from Caldon Canal)',
    notes:
      'Compare the 19 September 1954 British Waterways inspection photographs of the meandering River Trent valley and cast-iron canal milestone from the Caldon Canal towpath at Bucknall against modern valley views from the same reach.',
    landmarkId: 'trent-valley-abbey-hulton-1964',
    sourceIds: [
      'crt_bw192_3_2_1_5_24',
      'crt_bw192_3_2_1_5_25',
      'crt_bw192_3_2_1_5_20',
      'commons_geograph_6868726',
    ],
    alternates: {
      before: [
        'crt_1954_bw192_3_2_1_5_24_river_trent_bucknall.jpg',
        'crt_1954_bw192_3_2_1_5_25_river_trent_bucknall_valley.jpg',
        'crt_1954_bw192_3_2_1_5_20_caldon_canal_milestone.jpg',
      ],
      after: [
        'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
        'commons_2015_trent_valley_caldon_canal_6868760.jpg',
      ],
    },
  },
  {
    id: 'foxley-lift-bridge-caldon-canal',
    title: 'Foxley Lift Bridge (No. 17) & Milton Reach (1962 vs 2009–2024)',
    shortLabel: 'Foxley Lift Bridge (1962 vs 2009–24)',
    location: 'Foxley Bridge No. 17 & Milton Reach, Caldon Canal',
    beforeFile: 'crt_1962_bw200_1_18_10_foxley_milton_3.jpg',
    afterFile: 'commons_2009_the_foxley_1415775.jpg',
    beforeLabel: 'Jun 1962 (Foxley Lift Bridge, CRT BW200/1/18/10)',
    afterLabel: '25 Jul 2009 (The Foxley, Milton)',
    notes:
      'Compare Whitsun 1962 and June 1971 Canal & River Trust archival views of the pre-restoration wooden Foxley Lift Bridge No. 17 against the modern Foxley canal corridor and Milton reach.',
    landmarkId: 'the-foxley-milton',
    sourceIds: [
      'crt_bw200_1_18_10',
      'crt_bw200_1_18_18',
      'commons_geograph_1415775',
      'commons_geograph_7770328',
    ],
    alternates: {
      before: [
        'crt_1962_bw200_1_18_10_foxley_milton_3.jpg',
        'crt_1962_bw200_1_18_10_foxley_milton_4.jpg',
        'crt_1971_bw200_1_18_18_foxley_lift_bridge_1.jpg',
        'crt_1971_bw200_1_18_18_foxley_lift_bridge_2.jpg',
      ],
      after: [
        'commons_2009_the_foxley_1415775.jpg',
        'commons_2024_bridge_18_caldon_canal_7770328.jpg',
      ],
    },
  },
  {
    id: 'caldon-canal-bedford-botteslow-hanley',
    title: 'Caldon Canal at Bedford Street & Botteslow Bridge (1963 vs 2012–2015)',
    shortLabel: 'Bedford St & Botteslow Bridge (1963 vs 2012)',
    location: 'Bedford Street Lock & Botteslow Street Bridge, Hanley',
    beforeFile: 'pasttrack_1963_bedford_street_lock_mellors_millers_38342.jpg',
    afterFile: 'commons_2012_lichfield_street_caldon_canal_3022072.jpg',
    beforeLabel: 'Oct 1963 (Bedford Street Lock, Bert Bentley 38342)',
    afterLabel: '2012 (Caldon Canal, Hanley Reach)',
    notes:
      'Compare Bert Bentley’s August–October 1963 photographs of Bedford Street Lock, Mellor’s Millers, and Botteslow Street Bridge on the Caldon Canal against the regenerated modern Hanley canal corridor.',
    landmarkId: 'leek-road-corridor-south-2014',
    sourceIds: [
      'pasttrack_38342',
      'pasttrack_38343',
      'pasttrack_38377',
      'commons_geograph_3022072',
    ],
    alternates: {
      before: [
        'pasttrack_1963_bedford_street_lock_mellors_millers_38342.jpg',
        'pasttrack_1963_caldon_canal_bedford_street_bridge_38343.jpg',
        'pasttrack_1963_caldon_canal_botteslow_street_bridge_38377.jpg',
      ],
      after: [
        'commons_2012_lichfield_street_caldon_canal_3022072.jpg',
        'commons_2015_joiners_square_caldon_canal_5576721.jpg',
      ],
    },
  },
];

export interface ComparisonFileMatch {
  pair: ComparisonPair;
  beforeIndex: number;
  afterIndex: number;
}

/**
 * Primary-first resolver for a given gallery filename.
 * Prioritises pairs where `file` is the primary `beforeFile` or `afterFile`
 * so primary plates are never shadowed by earlier alternates, then falls back
 * to the first pair containing `file` in `alternates.before` or `alternates.after`.
 */
const COMPARISON_FILE_MATCH_MAP: ReadonlyMap<string, ComparisonFileMatch> = (() => {
  const map = new Map<string, ComparisonFileMatch>();
  // Pass 1: primary beforeFile / afterFile always win over alternates
  for (const pair of COMPARISON_PAIRS) {
    if (!map.has(pair.beforeFile)) {
      const beforeList = pair.alternates?.before?.length
        ? pair.alternates.before
        : [pair.beforeFile];
      const idx = beforeList.indexOf(pair.beforeFile);
      map.set(pair.beforeFile, { pair, beforeIndex: Math.max(idx, 0), afterIndex: 0 });
    }
    if (!map.has(pair.afterFile)) {
      const afterList = pair.alternates?.after?.length ? pair.alternates.after : [pair.afterFile];
      const idx = afterList.indexOf(pair.afterFile);
      map.set(pair.afterFile, { pair, beforeIndex: 0, afterIndex: Math.max(idx, 0) });
    }
  }
  // Pass 2: alternates fill in any filenames not already matched as primary
  for (const pair of COMPARISON_PAIRS) {
    const altBefore = pair.alternates?.before ?? [];
    for (let i = 0; i < altBefore.length; i += 1) {
      if (!map.has(altBefore[i])) {
        map.set(altBefore[i], { pair, beforeIndex: i, afterIndex: 0 });
      }
    }
    const altAfter = pair.alternates?.after ?? [];
    for (let i = 0; i < altAfter.length; i += 1) {
      if (!map.has(altAfter[i])) {
        map.set(altAfter[i], { pair, beforeIndex: 0, afterIndex: i });
      }
    }
  }
  return map;
})();

export function findComparisonForFile(file: string): ComparisonFileMatch | undefined {
  return COMPARISON_FILE_MATCH_MAP.get(file);
}
