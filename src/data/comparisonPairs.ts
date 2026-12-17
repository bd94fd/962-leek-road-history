import type { ComparisonPair } from './types';

/**
 * Curated "Then & Now" Bucknall location comparison pairs using verified archival plates.
 * Every `beforeFile`, `afterFile`, and `alternates` entry is validated against `imageManifest.json`.
 */
export const COMPARISON_PAIRS: readonly ComparisonPair[] = [
  {
    id: 'trent-terrace-facade',
    title: 'Trent Terrace Frontage (Leek Road)',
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
    location: 'Ivy House Road / Leek Road industrial approach',
    beforeFile: 'potteries_goodwin_foundry_casting.jpg',
    afterFile: 'commons_2011_goodwin_filling_the_ladle.jpg',
    beforeLabel: 'c.1883 (Historic Foundry Casting)',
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
      'nls_os_25k_first_series',
      'nls_os_natgrid_10k',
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
        'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
        'potteries_1900_os_abbey_hulton.jpg',
        'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
        'potteries_1940_os_abbey_hulton.png',
        'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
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
    location: 'Werrington Road (A52) & Townsend, Bucknall',
    beforeFile: 'pasttrack_1964_werrington_road_townsend_38990.jpg',
    afterFile: 'commons_2013_werrington_road_bucknall_3569684.jpg',
    beforeLabel: 'Oct 1964 (Townsend & Werrington Rd)',
    afterLabel: '24 Jul 2013 (Werrington Road A52)',
    notes:
      'Compare 1964 views of Werrington Road, Townsend Chapel, and Ruxley Road Methodist Chapel against the modern A52 streetscape, Ash Road Terrace, and Bucknall Methodist Church.',
    landmarkId: 'werrington-road-a52-finney',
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
    location: 'Newhouse Road, Bucknall / Abbey Hulton',
    beforeFile: 'pasttrack_1964_newhouse_road_court_bucknall_38891.jpg',
    afterFile: 'commons_2017_newhouse_court_abbey_hulton_5442630.jpg',
    beforeLabel: 'Oct 1964 (Newhouse Road Court)',
    afterLabel: '19 Jun 2017 (Newhouse Court)',
    notes:
      'Bert Bentley’s October 1964 photographs of Newhouse Road and Newhouse Court compared against the modern cul-de-sac housing occupying the same Bucknall hillside.',
    landmarkId: 'abbey-lane-colliery-ground-1964',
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
    location: 'Eaves Lane & Greasley Road, Abbey Hulton',
    beforeFile: 'pasttrack_1964_little_eaves_lane_bucknall_38856.jpg',
    afterFile: 'commons_2013_eaves_lane_abbey_hulton_3568354.jpg',
    beforeLabel: 'Oct 1964 (Little Eaves Lane)',
    afterLabel: '24 Jul 2013 (Eaves Lane)',
    notes:
      'Compare 1964 views of Little Eaves Lane and the Sutton Dwellings Trust estate against modern streetscapes along Eaves Lane and Greasley Road.',
    landmarkId: 'leek-road-a5009-abbey-hulton',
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
    location: 'Adderley Green Mineral Branch, Bucknall / Berry Hill',
    beforeFile: 'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
    afterFile: 'commons_2020_disused_railway_bridge_eaton_park_6487779.jpg',
    beforeLabel: 'Sep 1964 (Mineral Railway)',
    afterLabel: '20 May 2020 (Eaton Park Bridge)',
    notes:
      'The active 1964 Adderley Green mineral branch and Fenton Road colliery trackway contrasted with the surviving disused railway bridge at Eaton Park and reclaimed Berry Hill fields.',
    landmarkId: 'berry-hill-colliery',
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
    location: 'Leek Road, Milton Crossroads',
    beforeFile: 'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
    afterFile: 'commons_2015_st_philip_st_james_milton_4518074.jpg',
    beforeLabel: 'c.1900s (Edwardian Postcard)',
    afterLabel: '2015 (St Philip & St James Church)',
    notes:
      'Compare the Edwardian postcard of Milton’s 1848 stone parish church along Leek Road against the surviving Victorian elevation photographed over a century later.',
    landmarkId: 'milton-crossroads-caldon-canal',
    sourceIds: ['potteries_milton_st_philip_james', 'commons_geograph_4518074'],
    alternates: {
      before: [
        'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
        'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      ],
      after: ['commons_2015_st_philip_st_james_milton_4518074.jpg'],
    },
  },
];

export const COMPARISON_BY_ID: ReadonlyMap<string, ComparisonPair> = new Map(
  COMPARISON_PAIRS.map((pair) => [pair.id, pair])
);

/**
 * Returns the first matching ComparisonPair for a given gallery filename
 * (checking primary before/after files and alternates).
 */
export function findComparisonForFile(file: string): ComparisonPair | undefined {
  return COMPARISON_PAIRS.find(
    (pair) =>
      pair.beforeFile === file ||
      pair.afterFile === file ||
      pair.alternates?.before?.includes(file) ||
      pair.alternates?.after?.includes(file)
  );
}

/**
 * Returns the first matching ComparisonPair for a given Historic Map landmark ID.
 */
export function findComparisonForLandmark(landmarkId: string): ComparisonPair | undefined {
  return COMPARISON_PAIRS.find((pair) => pair.landmarkId === landmarkId);
}
