import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../utils/walkingDistance';
import {
  STORY_SUMMARY_BASES,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventure,
  type WalkingAdventureId,
} from './localStoriesIndex';
import { MAP_LANDMARKS, type MapLandmark } from './mapData';
import type { SourceId } from './sources';

export type { WalkingAdventure, WalkingAdventureId };
export const WALKING_ADVENTURES: readonly WalkingAdventure[] = WALKING_ADVENTURES_INDEX;

export interface LocalStory {
  id: string;
  title: string;
  hook: string;
  adventureId: WalkingAdventureId;
  era: string;
  landmarkId: string;
  heroImageFile: string;
  galleryImageFiles?: string[];
  paragraphs: string[];
  spotToday: string;
  didYouKnow: string;
  sourceIds: SourceId[];
}

export interface EnrichedLocalStory extends LocalStory {
  landmark: MapLandmark;
  walk: WalkingDistanceInfo;
}

interface LocalStoryBody {
  galleryImageFiles?: string[];
  paragraphs: string[];
  spotToday: string;
  didYouKnow: string;
  sourceIds: SourceId[];
}

const LOCAL_STORY_BODIES: Readonly<Record<string, LocalStoryBody>> = {
  'steam-trains-down-the-road': {
    galleryImageFiles: [
      'pasttrack_1963_bucknall_station_35675.png',
      'pasttrack_1963_bucknall_station_south_38374.jpg',
      'pasttrack_1900_1910_hardmans_locomotive_leek_line_milton_31632.jpg',
      'potteries_1953_birches_head_railway_crossing.jpg',
      'pasttrack_1950_1959_millfield_junction_adderley_green_21968.jpg',
      'pasttrack_1964_milton_station_entrance_33178.jpg',
      'pasttrack_1965_abbey_crossing_31637.jpg',
      'commons_2020_bucknall_northwood_station_6486867.jpg',
      'commons_2014_course_disused_railway_4068618.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
      'crt_1954_bw192_3_2_1_5_15_railway_swing_bridge.jpg',
      'crt_1998_crt_mor_2_19_caldon_canal_railway_bridge.jpg',
      'bfa_1933_epw042665_westwood_new_mills_caldon_canal.jpg',
    ],
    paragraphs: [
      'Imagine standing near the bottom of Bucknall and hearing a sharp whistle echo across the valley. In August 1859, the North Staffordshire Railway opened the Biddulph Valley line right behind the houses, first hauling heavy wagons of coal and ironstone, and from 1 June 1864 welcoming families onto the platforms of Bucknall & Northwood Station.',
      'For generations, this little station connected the neighbourhood to Hanley, Leek, and the moorlands beyond. Commuters climbed aboard morning steam trains in clouds of white smoke, while day-trippers poured out for summer outings at nearby Finney Gardens.',
      'Regular passenger trains ended on 7 May 1956 and the station closed completely on 4 June 1962—just weeks before railway photographer Ben Brooksbank captured the quiet platform and signal box you see here. Goods and mineral trains continued using the line after passenger closure before nature reclaimed the trackbed into a leafy greenway.',
    ],
    spotToday:
      'Walk along the tree-lined footpath behind Leek Road and Bucknall Park—that flat, straight trail is the exact old railway trackbed, and you can still spot the stone bridge abutments where trains crossed the River Trent and the Caldon Canal.',
    didYouKnow:
      'Regular passenger trains ended on 7 May 1956 and Bucknall & Northwood Station closed completely on 4 June 1962—and railway photographer Ben Brooksbank photographed the quiet station and signal box two months later on 3 August 1962!',
    sourceIds: [
      'commons_brooksbank_1962',
      'pasttrack_35675',
      'pasttrack_38374',
      'ukla_1894_railway_transfer',
    ],
  },
  'narrowboats-caldon-canal': {
    galleryImageFiles: [
      'commons_1993_ivy_house_lift_bridge_604014.jpg',
      'pasttrack_1930_1940_caldon_canal_johnson_boats_milton_30539.jpg',
      'pasttrack_1940_1960_caldon_canal_lichfield_street_513.jpg',
      'commons_1985_johnson_narrowboats_milton_3318467.jpg',
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
      'bfa_1933_epw042671_phoenix_chemical_works.jpg',
      'commons_2019_disused_railway_bridge_canal_6080362.jpg',
      'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
      'commons_2011_caldon_canal_near_northwood_2483474.jpg',
      'pasttrack_1979_milton_queen_caldon_canal_17662.jpg',
      'pasttrack_1974_lichfield_street_bridge_inn_caldon_canal_17668.jpg',
      'pasttrack_1974_1975_hanley_power_station_ridgway_road_6657.jpg',
      'pasttrack_1970s_lake_hanley_park_caldon_canal_46013.jpg',
      'pasttrack_1984_top_staircase_lock_caldon_canal_33643.jpg',
      'commons_1978_etruria_bottom_lock_caldon_canal_4464810.jpg',
      'commons_1978_bottom_chamber_etruria_locks_6996438.jpg',
      'commons_1978_locks_1_and_2_caldon_canal_2464313.jpg',
      'commons_1981_bedford_street_staircase_caldon_canal_603944.jpg',
      'commons_1985_loading_johnsons_pottery_imperial_works_3318415.jpg',
      'commons_1986_shirleys_etruscan_bone_stone_mill_637717.jpg',
      'commons_1993_caldon_canal_hanley_3858.jpg',
      'commons_1993_etruria_caldon_canal_junction.jpg',
      'commons_1999_canal_lock_etruria_344859.jpg',
      'crt_1900_bw192_3_2_1_5_2_ivy_house_bridge.jpg',
      'crt_1954_bw192_3_2_1_30_124_ivy_house_lift_bridge.jpg',
      'crt_1954_bw192_3_2_1_5_16_inspection_boat_vide.jpg',
      'crt_1973_bw192_3_2_1_5_1_engine_lock_restoration.jpg',
      'crt_1969_bw200_1_18_12_etruria_junction_1.jpg',
      'crt_1969_bw200_1_18_12_etruria_junction_2.jpg',
      'crt_1969_bw200_1_52_1_43_etruria_staircase_locks.jpg',
    ],
    paragraphs: [
      'Just across from Leek Road runs the Caldon Canal—a branch of the Trent & Mersey Canal that opened in 1779 (per Canal & River Trust history) to bring limestone from the Staffordshire hills straight into the Potteries. Long before lorries existed, painted wooden narrowboats pulled by horses glided slowly along this towpath laden with stone, flint, and coal.',
      'Down beside Goodwin’s foundry stands Ivy House Lift Bridge. Instead of arching high over the water like the brick bridge at Cromer Road, its steel deck is counterbalanced so it can rise up to let tall boats slip underneath, then lower back down for people crossing on foot.',
      'In 1963–64 the canal came dangerously close to being closed and filled in—the official closure papers still sit in The National Archives. Local volunteers and boaters fought to save it, and today it is one of the prettiest walking routes in Stoke-on-Trent.',
    ],
    spotToday:
      'Stroll down to Ivy House Lift Bridge to inspect its heavy steel lifting frame, then walk north along the towpath under the old brick arch of Cromer Road Bridge and the disused Biddulph Valley railway bridge.',
    didYouKnow:
      'A single canal horse could pull a loaded narrowboat weighing around 30 tons—more than ten times what the same horse could pull in a wheeled cart on a muddy road!',
    sourceIds: [
      'crt_caldon_canal_history',
      'sro_d3191_1_2',
      'tna_cou1_231',
      'vch_staffs_vol8',
      'thepotteries_goodwin',
      'tna_rail1019_15_36_caldon_bill_1796',
      'tna_rail1019_15_41_caldon_petition_1797',
      'priestley_1831_caldon_canal_froghall',
      'bradshaw_1833_caldon_canal_levels',
    ],
  },
  'secret-wwi-gas-depot': {
    galleryImageFiles: [
      'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
      'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
      'potteries_1940_os_abbey_hulton.png',
      'potteries_1900_os_abbey_hulton.jpg',
    ],
    paragraphs: [
      'Hardly anyone walking past the northern end of Bucknall today guesses what happened here during the First World War. Beginning with a 1916 contract at Bucknall Saw Mills—right beside the railway line—the government nationalised the site in July 1917 as H.M. Cylinder Depot.',
      'An all-female processing workforce handled more than 650,000 heavy metal gas cylinders, testing and dispatching them onto railway wagons bound for the Western Front. It was nerve-wracking, hazardous work: the official History of the Ministry of Munitions records 459 gas-escape incidents, and Dr Frank Shufflebotham’s 1920 medical paper confirms dedicated oxygen wards opened at the North Staffordshire Infirmary in October 1918.',
      'Once peace returned, the depot was dismantled. In January 1920, an advert in The Builder magazine offered surplus government cylinders for sale from the "Cylinder Depot, Abbey-road, Hanley, Staffs."—and the yard eventually went back to timber and local trades.',
    ],
    spotToday:
      'Walk north along Leek Road past Heath House Lane toward Abbey Hulton; back in 1917 this stretch was called Abbey Road, and the old sawmill sidings sat right between the road and the railway embankment.',
    didYouKnow:
      'A November 2026 peer-reviewed study in the British Journal for Military History (Pringle et al.) traced more than 650,000 cylinders through H.M. Cylinder Depot, Bucknall, alongside 19 surviving Staffordshire Record Office deeds for the Bucknall Saw Mills site!',
    sourceIds: [
      'bjmh_pringle_2026_cylinder_depot',
      'rsm_shufflebotham_1920_gas_wards',
      'tna_wo142_253',
      'tna_mun5_383_1600_14',
      'hmso_munitions_vol11',
      'tna_d4452_1_1',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'ia_builder_1920_cylinder_depot',
      'ia_jbis_1953_1039_leek_road',
      'staffs_ro_d4452',
    ],
  },
  'coal-miners-under-bucknall': {
    galleryImageFiles: [
      'pasttrack_1964_view_east_abbey_lane_38825.jpg',
      'pasttrack_1964_abbey_lane_38824.png',
      'pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg',
      'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
      'commons_2006_berry_hill_stoke_120585.jpg',
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'coal_mine_entries_2026.png',
      'coal_shallow_workings_2026.png',
      'commons_1999_reclaimed_coal_spoil_heap_hanley_344864.jpg',
      'bfa_1933_epw042670_electricity_works_flint_mills_caldon_canal.jpg',
      'bfa_1933_epw042668_central_flint_mill_hanley.jpg',
    ],
    paragraphs: [
      'More than 300 million years ago, Bucknall was a steamy prehistoric swamp whose fallen giant ferns became the Pennine Middle Coal Measures. By 1831, coal-masters notices already list William and John Forrister working Bucknall coal, and during the July 1842 Potteries colliery stoppages T. S. Duncombe read a 20 July letter from "Apsdall Hall" to the House of Commons (21 July 1842, HC Deb vol. 65, col. 433) reporting that striking colliers had stopped every colliery within ten miles of Hanley—a radius encompassing Bucknall, though the parliamentary transcript does not name any individual Bucknall pit. Official 1856 and 1884 Mineral Statistics later list collieries at Brownfield, Townsend, Ubberley Hall, Standing’s Bucknall, Hanley & Bucknall, and Lillydale.',
      'Mining here carried grave danger. On 3 May 1881, an inrush and explosion struck Lillydale Colliery—with the inquest held nearby at the Red Lion Inn on Ruxley Road. Specialist casualty lists (NMRS and Durham Mining Museum u1881-03, citing C.3241 p. 140, Accident No. 10) record nine named fatalities, whereas an 1883 published abstract of Inspector Thomas Wynne’s 1881 report (NEIMME Transactions vol. XXXII, appendix pp. 6 & 16) prints eight deaths and notes manager Enoch Perrins was acquitted at trial—pending direct inspection of the original C.3241 p. 140 schedule (Durham RO D/DMA 21/1/10, legacy ref D/DMA 263). NMRS records detail the local roles of brothers Joseph Biddulph (butty of Abbey Terrace, Leek Road) and William Biddulph (butty), whose 17-year-old son Samuel Biddulph (recorded as "horseman" in NMRS and "hooker on" in DMM u1881-03) was among those killed—followed by a second fatal shaft accident on 31 December 1883 claiming 15-year-old W. Moore (also spelled "Moor" in North Staffs casualty lists).',
      'The colliery buildings are long gone, and Bert Bentley photographed the quiet open ground along Abbey Lane in 1964. Yet official 2026 Mining Remediation Authority maps and BGS/MRA abandoned-mine plan records (1890–1922) still trace the buried shafts and shallow workings sleeping quietly beneath the valley.',
    ],
    spotToday:
      'Look east up the slope from Abbey Lane and Bucknall Park—then switch to the Time Travel Map and toggle the underground "Coal Seams & Faults" layer to see where the coal beds run beneath your feet.',
    didYouKnow:
      'Specialist casualty lists (NMRS and Durham Mining Museum u1881-03, citing C.3241 p. 140, Accident No. 10) record nine named fatalities in the 3 May 1881 Lillydale Colliery disaster, while an 1883 published abstract of Inspector Thomas Wynne’s 1881 report (NEIMME Transactions vol. XXXII, appendix pp. 6 & 16) prints eight deaths and notes manager Enoch Perrins was acquitted at trial—updating the interim parliamentary figure of "at least 7" given ten days later in Hansard, pending direct inspection of original C.3241 p. 140 (Durham RO D/DMA 21/1/10).',
    sourceIds: [
      'pasttrack_16477_1831_coal_masters',
      'hansard_1842_07_21_vol65_c433_hanley_collieries',
      'mineral_statistics_1856_bucknall',
      'mining_mineral_statistics_1884_c4430',
      'hansard_1881_lilly_dale',
      'mines_inspector_1881_c3241',
      'neimme_1883_vol32_wynne',
      'dmm_1881_lillydale_u1881_03',
      'mines_inspector_1883_c4078',
      'tna_powe7_c11824',
      'nmrs_1881_lillydale',
      'common_room_colliery_guardian',
      'staffs_uni_mining_archive',
      'bucknall_st_mary_mis',
      'dmm_1883_lillydale_u44602',
      'keele_sneyd_s2138_lillydale',
      'bgs_mra_lillydale_plans',
      'nsmg_lillydale_abandoned_plans',
      'hoc_return_1869_colliery',
      'tna_bt31_1963_8315',
      'mining_journal_1885_colliery',
      'tna_sd4842_42_72',
      'coal_authority_2026',
      'bgs_geology',
      'tna_bt31_2554_13299_hanley_bucknall_coal',
      'ia_hunt_mineral_statistics_1868',
      'ia_home_office_abandoned_mines_1889',
      'hansard_1899_05_02_ubberley_eight_hours_petition',
      'hansard_1939_02_17_mining_subsidence_hanley_high_school',
      'tna_powe8_1053_mossfield_interim_1940',
      'tna_powe26_892_mossfield_inquiry_1940',
    ],
  },
  'glowing-steel-ivy-house-foundry': {
    galleryImageFiles: [
      'potteries_goodwin_foundry_casting.jpg',
      'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
      'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
      'commons_2011_goodwin_filling_the_ladle.jpg',
      'commons_2011_goodwin_castings_heat_treatment.jpg',
      'pasttrack_1974_pottery_calcining_ovens_werrington_road_15362.jpg',
      'commons_1982_bottle_kilns_dresden_mills_hanley_6437845.jpg',
      'commons_1999_bridgewater_pottery_works_eastwood_344857.jpg',
      'potteries_1958_jackson_bros_milton_foundry.jpg',
      'crt_1954_bw192_3_2_1_5_9_british_aluminium_bridge.jpg',
      'crt_1971_bw200_1_18_16_milton_pottery_factory.jpg',
      'bfa_1938_epw058276_howard_pottery_cauldon_place_canal.jpg',
      'bfa_1938_epw058281_howard_pottery_caldon_canal_shelton.jpg',
    ],
    paragraphs: [
      'Right beside the Caldon Canal at the bottom of Leek Road sits one of the most remarkable working places in the neighbourhood: R. Goodwin & Sons’ Ivy House Foundry. According to local industrial history, when it opened in 1883, its first casting—poured on 20 April 1883—was 15 cage guides and 3 gig pulleys for the Hanley Colliery Company.',
      'Inside a foundry, solid metal is heated in roaring furnaces until it glows bright orange and pours like lava into a giant ladle. Skilled foundry workers tip the white-hot liquid steel into carefully shaped moulds to create massive parts for ships, bridges, and power stations.',
      'Most Victorian factories along the canal have vanished, but Ivy House Foundry has kept casting heavy metal on the very same canalside spot for more than 140 years.',
    ],
    spotToday:
      'Stand by Ivy House Lift Bridge and look across at the foundry buildings right beside the water—imagine barges unloading iron and coal at this exact wharf in 1883.',
    didYouKnow:
      'Local industrial histories record that Goodwin’s first casting in April 1883 supplied cage guides and gig pulleys for Hanley Colliery just up the road!',
    sourceIds: [
      'pasttrack_38578',
      'bfa_epw036110',
      'commons_goodwin_foundry_2007',
      'thepotteries_goodwin',
      'tna_bt31_1787_6777_ivy_house_colliery',
      'tna_c16_1018_ivy_house_v_cox_1875',
      'sro_d3447_4_10_ivy_house_mill_plant_1927_36',
      'sro_d3447_6_7_ivy_house_mill_plans_1956',
    ],
  },
  'waterwheel-flint-mill': {
    galleryImageFiles: [
      'pasttrack_1964_bucknall_flint_mill_38988.png',
      'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
      'commons_2009_river_trent_bucknall_park_1501636.jpg',
      'pasttrack_1964_river_trent_33078.png',
      'potteries_1904_abbey_hulton_corn_mill.jpg',
    ],
    paragraphs: [
      'People have used the rushing water of the River Trent in Bucknall to turn mill wheels since Tudor times. Back in 1556—when Mary I was queen—two neighbours even ended up in the royal Chancery court arguing because a Bucknall water-mill dam had flooded a nearby coalmine!',
      'By the 1840s and 1850s, famous Potteries makers like Ridgway and Meakin leased Bucknall Mill to grind calcined flint. Why grind stone? Mixing silky white flint powder into clay made Staffordshire plates and teacups brighter, stronger, and whiter.',
      'The brick mill beside the river near Finney Gardens—known in its final decades as George Edwards’ Flint Mill—stood right into the 1960s, when this atmospheric photograph was taken shortly before the road was reshaped.',
    ],
    spotToday:
      'Listen to the flow of the River Trent as it curves past Bucknall Park and Finney Gardens—the gentle drop in the river valley is what gave the old mill race enough power to turn its heavy wheel.',
    didYouKnow:
      'Tudor court papers from 1556–1558 (still preserved in The National Archives) prove there was already both a water-mill AND a coalmine working side by side in Bucknall nearly 470 years ago!',
    sourceIds: [
      'tna_c1_1402_86_89',
      'sro_d1798_aston_18_14',
      'sro_d3272_1_9_12',
      'sro_d3272_1_15_2_3_5',
      'sca_sd1395_edwards',
      'sro_d3272_5_11_1_bucknall_mill_charter_c1290',
      'sro_d3272_5_20_2_45_bucknall_mill_wayleave_1862',
      'london_gazette_40919_trent_river_board_bucknall_1956',
    ],
  },
  'when-bombs-fell-1942': {
    galleryImageFiles: [
      'commons_2018_mill_farm_railway_bridge_14a_5748234.jpg',
      'commons_2011_course_disused_railway_bucknall_2483684.jpg',
      'pasttrack_1964_trent_terrace_rear.png',
      'potteries_1950s_aerial_leek_road_finney.png',
    ],
    paragraphs: [
      'During the Second World War, blackout curtains covered every window along Leek Road so enemy bombers flying overhead could not spot the factories, railways, and collieries of Stoke-on-Trent.',
      'On 23 August 1942, the war landed right on Bucknall’s doorstep. A German bomb plunged into a field directly behind Heath House Lane—just a short walk from Leek Road—blasting a deep crater into the ground and damaging nearby houses.',
      'Staffordshire Past Track (Ref. 21244) preserves this wartime photograph alongside David Salt’s attributed recollection of sheltering in an Anderson shelter during the raid and the local belief that the aircraft had been aiming for the British Aluminium Works at Milton.',
    ],
    spotToday:
      'Walk up to Heath House Lane and look out across the open green ground behind the houses—it is hard to picture a wartime bomb crater where birds and walkers pass peacefully today.',
    didYouKnow:
      'Staffordshire Past Track (Ref. 21244) pairs this 23 August 1942 photograph with David Salt’s recollection of waiting out the blast in an Anderson shelter and believing the bomber aimed at the British Aluminium Works at Milton.',
    sourceIds: ['pasttrack_21244'],
  },
  'monks-of-hulton-abbey': {
    galleryImageFiles: [
      'pasttrack_1964_hulton_abbey_33113.jpg',
      'commons_2015_hulton_abbey_ruins_4393300.jpg',
      'commons_2015_hulton_abbey_foundations_4393311.jpg',
      'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
      'commons_2014_bridge_abbey_hulton_3855954.jpg',
      'pasttrack_1964_fishpond_way_33013.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
      'potteries_1963_1964_abbey_lane_rc_junior_school.jpg',
      'potteries_1963_1964_abbey_lane_infants_school.jpg',
      'potteries_1963_1964_abbey_lane_st_benedict_church.jpg',
      'potteries_1963_1964_abbey_lane_st_benedict_chapter_walk.jpg',
    ],
    paragraphs: [
      'Cistercian monks arrived beside the River Trent at Hulton Abbey in 1219 under the local baron Henry de Audley. Although a famous 1223 foundation charter transcript was long quoted, historians (including Tomkinson 1994 and The Place-Names of Staffordshire vol. II) now treat that 1223 text as a likely later forgery, separating the 1219 arrival from later grants such as the separate 1232 Mixon/Bradnop charter (BL Cotton Ch XI/38).',
      'Archaeology reveals far more than legends: excavations published by Klemperer & Boothroyd (2004, SMA Monograph 21) uncovered 91 medieval burials, a wax chalice, wooden burial wands, pollen from flax, hemp, and hops, and even prehistoric flint tools beneath the abbey grounds—alongside evidence of medieval fishponds and valley farming.',
      'Hulton Abbey stood for more than 300 years until the abbot and eight monks signed the surrender deed in September 1538. Today its excavated stone foundations sit in open parkland—a protected Scheduled Monument where you can still trace the abbey church and cloister on foot.',
    ],
    spotToday:
      'Walk around the low stone walls of the abbey ruins in Abbey Hulton and look for the street name "Fishpond Way" nearby—it remembers the medieval monks’ fishponds!',
    didYouKnow:
      'Archaeologists excavating Hulton Abbey (Klemperer & Boothroyd 2004) found 91 individuals, a rare wax chalice, wooden wands, and pollen from flax, hemp, and hops—plus prehistoric flint tools predating the monks by millennia!',
    sourceIds: [
      'historic_england_hulton_abbey',
      'academic_klemperer_boothroyd_2004',
      'tomkinson_1994_hulton_abbey_charter',
      'bl_cotton_ch_xi_38_1232',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'vch_staffs_vol8',
      'wsas_vol4_p234_hen3_feet_of_fines_bukenhale',
      'sro_d1798_hm_aston_6_4_abbey_hulton_1543',
      'sro_d1798_hm_aston_6_5_hulton_manor_1611',
      'sro_d997_maps_1_1_sneyd_abbey_hulton_1795',
    ],
  },
  'finney-gardens-brass-bands': {
    galleryImageFiles: [
      'potteries_1898_map_finney_gardens.png',
      'pasttrack_1964_finney_gardens_police_ground.png',
      'pasttrack_1964_bucknall_park_view.png',
      'commons_2014_new_finney_gardens_pub_4068620.jpg',
      'commons_2024_aerial_bucknall_park_pond.jpg',
    ],
    paragraphs: [
      'In 1845, the green fields just across the railway line were farmland with wonderful old names on the tithe map: "Sandy Finney" and "Big Finney". Soon after, a nurseryman named Theophilus Cartlidge transformed 16 acres into Finney Gardens—a bustling Victorian pleasure ground.',
      'On sunny summer weekends, trains pulled into Bucknall & Northwood Station packed with visitors. Families strolled past prize-winning rose beds, cheered on runners and cricketers, and listened to gleaming brass bands competing for prizes—one big contest in August 1877 was even reported in The Musical Times.',
      'In 1956, the 17-acre Bucknall Park opened right alongside, complete with immaculate bowling greens, sports pitches, and a wildlife pond that families still enjoy every day.',
    ],
    spotToday:
      'Walk into Bucknall Park to see the pond and open lawns, and spot "The New Finney Gardens" pub on Bucknall Road—still keeping the 1845 field name alive!',
    didYouKnow:
      'In 1935, Stoke-on-Trent’s city engineers recorded tipping 3,668 tons of earth and ash to level part of the old Finney Gardens ground before the modern park and sports fields took shape.',
    sourceIds: [
      'thepotteries_hanley_bucknall',
      'musical_times_1877_finney',
      'the_builder_1899_finney',
      'stoke_annual_report_1935',
    ],
  },
  'village-school-and-st-marys': {
    galleryImageFiles: [
      'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
      'pasttrack_1955_1956_rev_pearce_bucknall_49561.jpg',
      'pasttrack_1900_1920_brook_house_bucknall_11571.jpg',
      'pasttrack_1900_1920_brook_house_bucknall_side_11573.jpg',
      'pasttrack_1900_1940_brook_house_bucknall_detail_11671.jpg',
      'pasttrack_1930_1940_brook_house_bucknall_12310.jpg',
      'pasttrack_1950s_midwife_rhoda_hordern_bucknall_21428.jpg',
      'potteries_1957_northwood_junior_school.jpg',
      'pasttrack_1950_1960_grove_junior_school_northwood_26617.jpg',
      'pasttrack_1946_northwood_football_team_hanley_6637.jpg',
      'pasttrack_1964_bucknall_parish_church_hall_39145.jpg',
      'pasttrack_1964_bucknall_secondary_school_malthouse_38890.jpg',
      'commons_2017_st_mary_church_bucknall_5441341.jpg',
      'commons_1775_yates_north_staffordshire.jpg',
      'commons_2015_across_trent_valley_5579837.jpg',
      'pasttrack_1974_brook_house_bucknall_13145.jpg',
      'pasttrack_1972_shop_northwood_6654.jpg',
      'potteries_2001_st_mary_church_bucknall_front.jpg',
      'potteries_2001_st_mary_church_bucknall_side.jpg',
      'potteries_2001_bucknall_methodist_church_chapel_st.jpg',
    ],
    paragraphs: [
      'Bucknall is much older than the streets of Stoke-on-Trent around it. Back in 1086, William the Conqueror’s inspectors wrote it into the Domesday Book as "Buchenole"—and by 1718 villagers built St Mary the Virgin parish church (later rebuilt in 1856 by Hanley architects Ward & Son), where Hugh Bourne (1772–1852), co-founder of Primitive Methodism born at Ford Hayes, was baptised.',
      'In 1719, a local benefactor named William Shallcross (spelled Shallcrosse/Shawcross in early deeds) left money in his will—paid from the rent of Blakelow Farm—so 12 poor Bucknall children could learn to read and write for free. As the village grew, the school was rebuilt in 1868 by Henry Ward (architect of Stoke Town Hall) under an enrolled Chancery charitable trust deed (TNA C 54/16824/2).',
      'Local-history exhibition notes preserved on Staffordshire Past Track (Ref. 21120) also collect village traditions awaiting primary verification—including timber-framed Brook House (traditionally dated c. 1636 and reconstructed at Knighton in 1974), Bucknall Pickled Onion Wakes, John Tomlinson’s 1868 school land gift, and stories of reused Hulton Abbey stone.',
    ],
    spotToday:
      'Climb the gentle hill up to St Mary’s Church in Bucknall—look back across the valley from the ridge to see how the old hilltop village watched over the river, railway, and canal below.',
    didYouKnow:
      'In the 1666 Hearth Tax roll, 41 chargeable households (plus 29 exempt) covered Bucknall, Eaves, and Ubberley combined—not Bucknall village alone—with John Beech assessed on 5 hearths!',
    sourceIds: [
      'open_domesday_bucknall',
      'hearth_tax_1666',
      'tna_e179_344_556',
      'tna_e179_344_562',
      'dnb_hugh_bourne_1885',
      'pasttrack_21120',
      'sro_bv6_b28',
      'tna_c54_16824_2',
      'sro_d3272_1_21_2',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
      'wsas_vol7_p198_lay_subsidy_1327',
      'wsas_vol10_p94_lay_subsidy_1332',
      'wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow',
      'tna_ed103_105_44_bucknall_national_school',
      'tna_ed21_39685_bucknall_cofe_school_1922_34',
    ],
  },
  'young-river-trent': {
    galleryImageFiles: [
      'pasttrack_1964_bucknall_road_bridge_trent_38829.jpg',
      'pasttrack_1964_river_trent_33007.jpg',
      'bfa_1937_epw053358_trent_sanitary_works.jpg',
      'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
      'commons_2009_river_trent_waterside_park_1500142.jpg',
      'commons_2018_river_trent_northwood_abbey_hulton_5748224.jpg',
    ],
    paragraphs: [
      'Before the River Trent becomes a mighty, wide river flowing past Burton, Nottingham, and all the way to the North Sea, it passes right through Bucknall as a bright, winding stream you can easily toss a Pooh-stick into.',
      'For centuries, this little river shaped everything around it. Medieval monks at Hulton Abbey used it to fill their fishponds, Tudor millers built dams to spin waterwheels, and by 1733 "Abbey Bridge" carried travellers safely across the water on the road to Hanley.',
      'When Victorian engineers arrived in 1859, they built a sturdy brick-and-iron railway bridge straight over the Trent. Even today, after heavy rain, the river remembers its ancient valley floor through Bucknall Park and Waterside Park.',
    ],
    spotToday:
      'Stand on the footbridges in Bucknall Park or beside Waterside Park and watch the water heading south—every drop you see is starting a 185-mile journey to the sea!',
    didYouKnow:
      'The River Trent is the third-longest river in the United Kingdom—and here in Bucknall it is still young enough to jump across in places further upstream!',
    sourceIds: [
      'ea_flood_warning',
      'vch_staffs_vol8_hulton',
      'ukla_1894_railway_transfer',
      'ukla_1951_trent_river_board_act',
      'london_gazette_34315_trent_catchment_1936',
      'london_gazette_40919_trent_river_board_bucknall_1956',
      'tna_hlg50_2697_trent_pollution_1954_64',
    ],
  },
  'turnpike-road-and-buses': {
    galleryImageFiles: [
      'bfa_1937_epw053357_bucknall_new_road.jpg',
      'potteries_1910_park_terrace_northwood_postcard.jpg',
      'pasttrack_1916_werrington_windmill_postcard_48496.jpg',
      'pasttrack_1944_windmill_hotel_werrington_postcard_48753.jpg',
      'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
      'potteries_1950s_aerial_limekiln_leek_road.png',
      'commons_2014_a5009_junction_a52_4074863.jpg',
      'pasttrack_1964_holdcroft_road_38887.jpg',
      'commons_1970_bus_leaving_hanley_bus_station_7052508.jpg',
      'pasttrack_1972_windsor_street_botteslow_street_17687.jpg',
      'pasttrack_1974_lichfield_street_joiners_square_17667.jpg',
      'pasttrack_1982_roebuck_hotel_leek_road_435.jpg',
      'pasttrack_1985_public_sculpture_bucknall_new_road_35085.jpg',
      'pasttrack_1992_royal_mail_sorting_office_leek_road_33627.jpg',
      'potteries_1960s_bucknall_new_road_clearance.jpg',
      'potteries_1960s_bucknall_new_road_flats_1.jpg',
      'potteries_1960s_bucknall_new_road_flats_2.jpg',
      'potteries_1960s_bucknall_new_road_flats_3.jpg',
      'potteries_1960s_bucknall_new_road_footbridge.jpg',
    ],
    paragraphs: [
      'More than two centuries ago, travelling between Hanley, Bucknall, and Leek meant bumping over narrow, muddy lanes. Parliamentary Turnpike Acts in 1771, 1792, 1813 (Hanley & Bucknall Turnpike Trust, accounts surviving 1822–1875), and 1840 built and improved a wide, straighter toll road along the valley floor—creating the route we know as Leek Road today.',
      'For more than a century, this stretch of road was known as Abbey Road, lined with named rows such as Trent Terrace and Abbey Terrace. In the early 1950s—recorded in Stoke-on-Trent’s official March 1955 street-renaming booklet, with property deeds and numbering records catching up across the post-war decades—the council absorbed Abbey Road and its terraces into one continuous Leek Road numbered in the 900s and 1000s.',
      'After the local steam trains stopped carrying passengers in 1956, colourful buses took over. This July 1979 photo catches a classic Stoniers bus climbing the hump of Ivy House Bridge on its run between Hanley and Bucknall.',
    ],
    spotToday:
      'Notice the gentle rise as you cross Ivy House Bridge toward Hanley—buses, horse carts, and turnpike travellers have been climbing that exact hump over the canal for nearly two centuries.',
    didYouKnow:
      'In 1884, a machinist named Elijah Brookes at 29 Abbey Road (now part of Leek Road) registered Board of Trade Registered Design No. 12184 (Class 1 metal goods: toasting forks)—the earliest National Archives tradesman record on this stretch!',
    sourceIds: [
      'yhl_po_pu_1771_11g3n135',
      'yhl_po_pu_1792_32g3n229',
      'sro_qrut_3_31_1_51',
      'ukla_1840_turnpike',
      'vch_staffs_vol8_turnpike',
      'thepotteries_renaming',
      'tna_bt51_12184',
    ],
  },
  'canal-milemarker-winding-hole': {
    galleryImageFiles: [
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
      'commons_1993_ivy_house_lift_bridge_604014.jpg',
      'commons_2019_canal_milemarker_milton_6378905.jpg',
      'commons_2003_caldon_canal_replica_milemarker_6076505.jpg',
      'commons_2003_caldon_canal_old_milemarker_6077232.jpg',
      'commons_2019_caldon_canal_east_northwood_6342032.jpg',
      'crt_1954_bw192_3_2_1_5_20_caldon_canal_milestone.jpg',
      'crt_1962_bw200_1_18_10_foxley_milton_1.jpg',
      'crt_1971_bw200_1_18_18_foxley_lift_bridge_1.jpg',
      'crt_1969_bw200_1_18_12_etruria_junction_2.jpg',
    ],
    paragraphs: [
      'Here is a great canal puzzle: a traditional narrowboat is only 7 feet wide, but it can be up to 70 feet long—longer than two double-decker buses! On a narrow canal like the Caldon, you simply cannot do a U-turn.',
      'To solve the problem, 18th-century canal builders dug special wide bays called "winding holes" (traditionally pronounced wind-ing, like the breeze in canal usage, reflecting boatmen swinging the bow round with wind and pole). Just north-west of Bucknall at Birches Head, you can still see a classic winding hole cut right into the bank.',
      'Keep your eyes peeled along the very same stretch of towpath for another survivor: an old cast-iron canal milemarker. In the days when boatmen were paid by the mile, sturdy iron posts told skippers and toll clerks exactly how far they had travelled.',
    ],
    spotToday:
      'Walk along the Caldon Canal towpath north of Cromer Road Bridge toward Birches Head—see who can spot the cast-iron milemarker first, then look for the extra-wide turning bay in the water.',
    didYouKnow:
      'In traditional canal usage, "winding" in "winding hole" is pronounced to rhyme with "wind" (the breeze) rather than "find"—recalling how boatmen worked with the breeze and a pole to swing a narrowboat’s bow round!',
    sourceIds: [
      'sro_d3191_1_2',
      'tna_cou1_231',
      'commons_caldon_milemarker_2003',
      'commons_birches_head_winding_hole_2019',
    ],
  },
  'bucknall-hospital-and-ash-hall': {
    galleryImageFiles: [
      'pasttrack_1964_bucknall_hospital_wards_38832.jpg',
      'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      'commons_2007_bucknall_hospital_339394.jpg',
      'commons_2012_bucknall_hospital_4255253.jpg',
      'commons_2012_bucknall_hospital_abbey_view_4255303.jpg',
      'commons_2013_bucknall_hospital_waiting_hall_3569677.jpg',
      'commons_2007_ash_hall_bucknall_335671.jpg',
      'wellcome_1941_cassel_hospital_ash_hall.jpg',
      'wellcome_1943_cassel_hospital_ash_hall.jpg',
      'wellcome_1945_cassel_hospital_ash_hall.jpg',
      'commons_2015_ash_bank_road_a52_4578302.jpg',
      'commons_2015_the_ashbank_4578303.jpg',
    ],
    paragraphs: [
      'Built on airy high ground off Eaves Lane to serve Hanley, Stoke, and Fenton, Bucknall Hospital was designed around detached brick pavilion wards so fresh hillside air could circulate between patients with scarlet fever, diphtheria, and typhoid. The 1902 Wellcome Collection architectural block plan (V0047600) maps every ward, administrative block, and laundry yard on the ridge.',
      'In October 1964, local photographer Bert Bentley recorded the hospital’s stone gateposts and long single-storey wards still standing in active NHS use—the very same month he photographed Trent Terrace and Bucknall village. Modern redevelopment replaced the wards after 2013, leaving the archival photographs and 1902 block plan as a vivid record of local public health.',
      'Bucknall’s medical story also reaches east to Ash Hall, Werrington (overlooking Bucknall)—local potter Job Meigh’s Grade II listed mansion off Ash Bank Road and Werrington Road (dated circa 1841 in Historic England List Entries 1204508 and 1038007 for Ash Hall and its Lodge, and 1837 in Staffordshire Past Track 13137), a wholly separate site in Werrington parish from Bucknall Hospital’s detached fever-hospital pavilion wards off Eaves Lane. During the Second World War, Ash Hall became the temporary evacuated home of the Cassel Hospital for Functional Nervous Disorders (using the wartime postal address "Ash Hall, Bucknall, Stoke-on-Trent", telephone Ash Bank 215): patients were evacuated from Swaylands, Penshurst, Kent on 12 November 1940, with structural alterations completed in early 1941. In its General Committee Report dated 23 April 1942 (signed Sir Felix Cassel; Wellcome sa6wzjjn / b30299093), the committee described Ash Hall as temporary premises with unavoidably curtailed scope, where available beds rose from 30 at the start of 1941 to 34 during the year (averaging 30.72 occupied beds, with 90 patients discharged in 1941). According to the hospital’s own 1941 Annual Report, daily routine included an occupational therapy workshop (making comforts for the forces alongside a weekly Red Cross knitting party), patient-tended flower and vegetable gardens dug from derelict ground, a patient-run library, weekly cinema shows, weekly country dancing, and twice-weekly “Keep Fit” classes for women patients. Documented across its 1940–1946 annual reports—including the 1944 report (Wellcome dnjvbe35 / b30299196) by Medical Director and Physician C. H. Rogerson and Assistant Physician Berta Andratschke, which contains the institutional historical medical review “The Results of Electric Shock Therapy” (cited here strictly as a wartime archival account)—before therapeutic-community pioneer T. F. Main and eight wartime BMJ and Mental Health articles through the November 1947 Ash Hall lease expiry and December 1947 move to Ham Common (Wellcome wxkv7hsb / b30299226), Ash Hall gave the Werrington–Bucknall hillside a quiet but pioneering role in twentieth-century British psychiatric care.',
    ],
    spotToday:
      'Walk up Eaves Lane from Bucknall village toward the former hospital ridge overlooking the Trent Valley, and open the Historic Map tab to toggle the 1902 Bucknall Hospital Block Plan overlay directly over modern streets.',
    didYouKnow:
      'The 1902 pavilion plan kept infectious wards deliberately separated by open grassed courts—a Victorian and Edwardian public-health design principle pioneered after Florence Nightingale’s hospital reforms.',
    sourceIds: [
      'commons_wellcome_v0047600',
      'pasttrack_38833',
      'pasttrack_38832',
      'pasttrack_13137',
      'he_listed_1204508',
      'he_listed_1038007',
      'commons_2007_bucknall_hospital_339394',
      'commons_2007_ash_hall_bucknall_335671',
      'wellcome_cassel_ash_hall',
      'wellcome_uhtgrsuz_cassel_1940',
      'wellcome_tbmmrb6c',
      'wellcome_p9uqmacr_cassel_1943',
      'wellcome_dnjvbe35',
      'wellcome_kfptadws_cassel_1945',
      'wellcome_wxkv7hsb_cassel_1946_1948',
      'pmc_5092785_cassel_ash_hall',
      'peta_cassel_hospital_archive',
      'wellcome_hanley_moh_1897_b29410009',
      'wellcome_hanley_moh_1909_b2941006x',
      'wellcome_stoke_moh_1913_b30139314',
      'wellcome_stoke_moh_1939_b30139508',
      'wellcome_stoke_moh_1963_b30139740',
    ],
  },
  'statutory-heritage-caldon-and-abbey': {
    galleryImageFiles: [
      'commons_2011_caldon_canal_near_northwood_2483474.jpg',
      'commons_2019_caldon_canal_east_northwood_6342032.jpg',
      'commons_2017_hulton_abbey_5487625.jpg',
      'pasttrack_1964_hulton_abbey_33113.jpg',
      'potteries_1957_northwood_junior_school.jpg',
      'commons_1993_ivy_house_lift_bridge_604014.jpg',
      'crt_1905_d4099_3_caldon_place_bridge_girder_plan.png',
      'crt_1905_d4099_2_cauldon_bridge_raising_section.png',
      'crt_1890_1947_bw109_1_2_6_caldon_sheet2_hanley_bucknall.png',
    ],
    paragraphs: [
      'Across the wider Bucknall, Northwood, and Trent Valley corridor around Trent Terrace, 29 official statutory heritage designations protect the physical evidence of the area’s past (3 Conservation Areas, 1 Grade II* Registered Park and Garden, 22 Grade II listed buildings, and 3 Scheduled Monuments). Closest of all is the Caldon Canal Conservation Area (Ref 21, Entity 44014432), designated by Stoke-on-Trent City Council to safeguard the historic bridges, locks, and brick towpath boundaries less than 500 metres west of Leek Road.',
      'Within the surrounding corridor, Historic England’s National Heritage List protects 22 Grade II listed buildings—including the Pair of Bottle Ovens at Johnson’s Pottery (NHLE 1291067), the Pot Bank in Occupation of Allied Insulators Limited (NHLE 1290918), Hanley St Luke’s C of E Primary School Infant Building (NHLE 1119707), Church of All Saints (NHLE 1245925), Church of the Holy Trinity (NHLE 1297963), Eaves Farmhouse (NHLE 1281183), Brookhouse Lane Farmhouse (NHLE 1037998), and Abbey Farmhouse (NHLE 1195823).',
      'Further north along the Trent Valley stands Hulton Abbey (NHLE 1021284), one of three nationally protected Scheduled Monuments (alongside Simfields Moated Site, NHLE 1009965, and Lawn Farm Moated Site, NHLE 1011060), preserving the Cistercian monastery where monks arrived in 1219 under Henry de Audley (with the traditional 1223 charter now treated by historians as a likely later forgery). On the Historic Map tab, toggle the Statutory Heritage layer to plot all 29 designations at their verified Historic England and planning.data.gov.uk coordinates.',
    ],
    spotToday:
      'Stand on Cromer Road Bridge over the Caldon Canal to see the red-brick towpath wall inside Conservation Area Ref 21, then switch on the Statutory Heritage layer on the Historic Map to inspect all 29 protected sites.',
    didYouKnow:
      'The Statutory Heritage layer plots 29 verified designations across the corridor—3 Conservation Areas (Caldon Canal Refs 21 & 469 and Hanley Park Ref 22), 1 Grade II* Registered Park and Garden (Hanley Park), 22 Grade II listed buildings, and 3 Scheduled Monuments (Hulton Abbey, Simfields Moated Site, and Lawn Farm Moated Site).',
    sourceIds: [
      'planning_caldon_conservation_21',
      'he_listed_1119707',
      'he_listed_1291067',
      'historic_england_hulton_abbey',
      'tomkinson_1994_hulton_abbey_charter',
      'nhle_1001328_hanley_park',
      'planning_hanley_park_conservation_22',
      'he_scheduled_1011060_lawn_farm_moated_site',
    ],
  },
};

export const LOCAL_STORIES: readonly LocalStory[] = STORY_SUMMARY_BASES.map((summary) => {
  const body = LOCAL_STORY_BODIES[summary.id];
  if (!body) {
    throw new Error(`localStories.ts: missing body entry for story "${summary.id}"`);
  }
  const { lat: _lat, lon: _lon, plateCount: _plateCount, ...header } = summary;
  return {
    ...header,
    ...body,
  };
});

const LANDMARK_BY_ID = new Map<string, MapLandmark>(
  MAP_LANDMARKS.map((landmark) => [landmark.id, landmark])
);

export const ENRICHED_LOCAL_STORIES: readonly EnrichedLocalStory[] = LOCAL_STORIES.map((story) => {
  const landmark = LANDMARK_BY_ID.get(story.landmarkId) ?? MAP_LANDMARKS[0];
  return {
    ...story,
    landmark,
    walk: getWalkingDistanceFromHome(landmark.lat, landmark.lon),
  };
});

export function getStoryForLandmark(landmarkId: string): EnrichedLocalStory | undefined {
  return ENRICHED_LOCAL_STORIES.find((story) => story.landmarkId === landmarkId);
}

export function getAdventureById(adventureId: WalkingAdventureId): WalkingAdventure | undefined {
  return WALKING_ADVENTURES.find((adventure) => adventure.id === adventureId);
}

export function getStoriesForAdventure(adventureId: WalkingAdventureId): EnrichedLocalStory[] {
  return ENRICHED_LOCAL_STORIES.filter((story) => story.adventureId === adventureId);
}
