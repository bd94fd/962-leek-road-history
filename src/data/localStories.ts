import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../utils/walkingDistance';
import {
  STORY_SUMMARY_BASES,
  type StoryRouteTier,
  WALKING_ADVENTURES_INDEX,
  type WalkingAdventure,
  type WalkingAdventureId,
} from './localStoriesIndex';
import { MAP_LANDMARKS, type MapLandmark } from './mapData';
import type { HistoricOverlayId } from './mapRegistry';
import type { SourceId } from './sources';
import type { StoryThemeId } from './storyThemes';
import type { TimelineEra } from './types';

export type { WalkingAdventure, WalkingAdventureId };
export const WALKING_ADVENTURES: readonly WalkingAdventure[] = WALKING_ADVENTURES_INDEX;

export type StoryTone =
  'uplifting' | 'tragic' | 'uncanny' | 'eerie' | 'dramatic' | 'everyday' | 'investigative';

export interface StoryOpenQuestion {
  question: string;
  clue?: string;
  leadIds?: readonly string[];
}

export interface StoryMatchedYouTubeFilm {
  kind: 'youtube';
  youtubeId: string;
  title: string;
  channel?: string;
  startSeconds?: number;
  matchNote: string;
}

export interface StoryMatchedArchiveFilm {
  kind: 'archive';
  archive: 'MACE' | 'BFI' | 'MACE / BFI';
  title: string;
  year?: string;
  url: string;
  matchNote: string;
  stillImageFile?: string;
}

export type StoryMatchedFilm = StoryMatchedYouTubeFilm | StoryMatchedArchiveFilm;

export interface LocalStory {
  id: string;
  title: string;
  hook: string;
  adventureId: WalkingAdventureId;
  routeTier: StoryRouteTier;
  themeIds: readonly StoryThemeId[];
  timelineEras: readonly TimelineEra[];
  era: string;
  landmarkId: string;
  heroImageFile: string;
  preferredHistoricLayerId?: HistoricOverlayId;
  focalMapYear?: number;
  galleryQuery: string;
  tone?: StoryTone;
  paragraphs: string[];
  spotToday: string;
  didYouKnow: string;
  openQuestions?: readonly StoryOpenQuestion[];
  matchedFilms?: readonly StoryMatchedFilm[];
  sourceIds: SourceId[];
}

export interface EnrichedLocalStory extends LocalStory {
  landmark: MapLandmark;
  walk: WalkingDistanceInfo;
}

interface LocalStoryBody {
  routeTier: StoryRouteTier;
  themeIds: readonly StoryThemeId[];
  timelineEras: readonly TimelineEra[];
  tone?: StoryTone;
  paragraphs: string[];
  spotToday: string;
  didYouKnow: string;
  openQuestions?: readonly StoryOpenQuestion[];
  matchedFilms?: readonly StoryMatchedFilm[];
  sourceIds: SourceId[];
}

const LOCAL_STORY_BODIES: Readonly<Record<string, LocalStoryBody>> = {
  'steam-trains-down-the-road': {
    routeTier: 'core',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Victorian', 'Post-War'],
    tone: 'everyday',
    paragraphs: [
      'In 1854, Parliament approved a new railway branch to haul coal out of the Biddulph Valley. The line held a partial opening in August 1859 and carried full mineral trains soon after. On 1 June 1864, passenger trains began stopping at Bucknall and Northwood Station.',
      "Living beside the tracks meant living by the train clock. Steam engines puffed past Bucknall back yards toward Fenton Manor or north to Milton Junction. There, the Leek branch split east for Cheddleton. In 1865, parish orders even used the middle of the rails as Milton's boundary.",
      'Coal stayed king on the branch. Side tracks served Hanley and Bucknall Colliery, Bucknall Saw Mills, and the Adderley Green coal line. Danger lurked too. A fatal derailment hit the line in 1873, and rail worker J. Mould was hurt at Milton in January 1918.',
      'Ticket sales fell sharply once motor buses began running along Leek Road. Regular passenger trains stopped decades before the rails came up. Still, heavy coal trains and day trips kept rolling past the quiet platforms into the 1960s.',
      'When Ben Brooksbank photographed Bucknall and Northwood Station in August 1962, weeds already crossed the gravel. Today, trees and footpaths cover the old banks. Yet stone bridges still trace every curve of the vanished branch.',
    ],
    spotToday:
      'Look east from Leek Road just south of the River Trent bridge. The overgrown trackbed and stone bridge walls of Bucknall and Northwood Station still thread past Bucknall Park.',
    didYouKnow:
      "Even in 1956, British Railways' Official Handbook of Stations still listed private freight sidings serving Bucknall Saw Mills right beside the old station!",
    openQuestions: [
      {
        question:
          'In which exact year did the last regular passenger train stop at Bucknall and Northwood Station?',
        clue: 'Passenger services ended in 1927 according to railway histories, and Ministry of Transport closure files (TNA MT 6/457/16) plus NSR photo album RAIL 532/47 document the branch.',
      },
      {
        question:
          "Are any original photographs of Bucknall and Northwood Station's Victorian ticket office still held in railway archives?",
        clue: 'TNA RAIL 532/47 preserves 37 North Staffordshire Railway photographs along the Biddulph Valley and Leek lines, including Fenton Manor and Ford Green.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'iAAhVvActs4',
        title: 'Stoke to Leek Mothballed Railway Line (Drone & Historic Photos)',
        channel: '@cowboyonrail (YouTube)',
        startSeconds: 520,
        matchNote:
          'Chapter 8:40 flies directly over Bucknall and Northwood Station and the Biddulph Valley trackbed.',
      },
      {
        kind: 'youtube',
        youtubeId: 'k0Hcpi4JNOg',
        title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
        channel: '@5DVIDEO (YouTube)',
        matchNote:
          'Archive film of a working coal train travelling the exact Biddulph Valley rails through Bucknall.',
      },
    ],
    sourceIds: [
      'commons_brooksbank_1962',
      'london_gazette_1853_biddulph_21496',
      'yhl_po_pb_1854_p10',
      'tna_rail532_47',
      'ia_handbook_stations_1956',
      'commons_2018_bucknall_northwood_station_site',
      'commons_geograph_6483738',
      'nrm_cat_co8057585',
      'nrm_cat_co8057592',
      'nrm_cat_co8057593',
      'nrm_cat_co8057595',
      'nrm_cat_co8057596',
      'nrm_cat_co522940',
      'nrm_cat_co522967',
      'smg_co414553',
      'smg_co8192760',
    ],
  },
  'narrowboats-caldon-canal': {
    routeTier: 'core',
    themeIds: ['canal'],
    timelineEras: ['Georgian'],
    tone: 'everyday',
    paragraphs: [
      "Walk down from Leek Road to the Caldon Canal. City traffic suddenly drops to a quiet splash. Opened in 1779 as a branch of the Trent and Mersey, this narrow cut was built for hard work. For nearly two centuries, it acted as the Potteries' watery conveyor belt.",
      'Long narrowboats glided past Northwood and Birches Head loaded low with limestone, coal, clay, and ground flint. They pulled up to wharves at Ivy House Paper Mill and Westwood Mills on Lichfield Street. Others ran down to Mellor Mineral Mills at Etruria Vale, saving dozens of bumpy cart trips.',
      'At Ivy House Road, water and road traffic met head-on at Bridge No. 11. Because the canal sat too high for a stone arch, engineers built a wooden lift bridge. Whenever a narrowboat neared, someone hauled the deck skyward while carts, horses, and buses waited.',
      'Turning a seventy-foot working boat in a narrow channel was no easy trick. Boatmen aimed for a widened pool called a winding hole, like the one still tucked beside the towpath at Birches Head. Along the bank, cast-iron milemarkers tracked every mile so clerks could charge the right toll.',
      'Today, painted leisure narrowboats have replaced the stone barges. A motorised steel lift bridge now stands at Ivy House. Yet pause by the railings when the warning bell rings, and you still watch the street stop for the canal.',
    ],
    spotToday:
      'Stand beside Ivy House Lift Bridge (Bridge No. 11) on Ivy House Road. Then follow the towpath north toward Birches Head to spot the old boat-turning winding hole.',
    didYouKnow:
      "A surviving photograph from around 1900 catches a stone-laden 'knobstick' narrowboat slipping right under the old timber Ivy House Lift Bridge!",
    openQuestions: [
      {
        question:
          'Which boatmen families worked the regular flint and coal runs past Ivy House Lift Bridge in the 1890s?',
        clue: 'Canal & River Trust photo BW192/3/2/1/5/2 captures a stone-laden narrowboat around 1900, but Stoke-on-Trent canal boat registration books are not yet transcribed online. (Suggested archive: Canal & River Trust Archive (Ellesmere Port) & Stoke City Archives)',
      },
      {
        question:
          'When was the hand-worked timber lift bridge at Ivy House finally replaced by a steel structure?',
        clue: 'CRT photograph BW192/3/2/1/30/124 shows the wooden lift bridge still semi-lifted in September 1954; British Waterways engineering files (NWA 2022/1) should pin down the exact replacement year. (Suggested archive: Canal & River Trust Archive (BW192/3/2/1/30/124 & BTC/BW repairs))',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          '17-minute colour documentary filmed during the volunteer restoration campaign along the Caldon Canal through Hanley, Milton, and Cheddleton.',
      },
      {
        kind: 'youtube',
        youtubeId: 'ZaE3eIv60Ls',
        title: 'Staffordshire Walk: Along the Caldon Canal (Botany Bay Rd to Birches Head Rd)',
        channel: '@JohnJoss1',
        matchNote:
          'Real-time towpath walk along the parallel Caldon Canal immediately west across Leek Road.',
      },
    ],
    sourceIds: [
      'flickr_32721842531',
      'flickr_32722514371',
      'flickr_5984616669',
      'commons_w81_commons_2014_caldon_canal_passes_through_han',
      'commons_ivy_house_lift_bridge_2015',
      'commons_1993_ivy_house_lift_bridge_604014',
      'geograph_5748207',
      'geograph_5748298',
      'pasttrack_35852',
      'pasttrack_35947',
      'pasttrack_32968',
      'pasttrack_33326',
      'crt_bw192_3_2_1_30_86',
      'crt_bw192_3_2_1_30_87',
      'crt_bw192_3_2_1_30_88',
      'crt_bw192_3_2_1_30_90',
      'crt_bw192_3_2_1_30_70',
      'crt_bw192_3_2_1_30_71',
      'crt_bw192_3_2_1_30_72',
      'crt_bw192_3_2_1_30_73',
      'crt_bw192_3_2_1_30_74',
      'crt_bw192_3_2_1_30_75',
      'crt_bw192_3_2_1_30_76',
      'crt_bw192_3_2_1_30_77',
      'crt_bw192_3_2_1_30_78',
      'crt_bw192_3_2_1_30_79',
      'crt_bw192_3_2_1_30_80',
      'crt_bw192_3_2_1_30_81',
      'crt_bw192_3_2_1_30_82',
      'crt_bw192_3_2_1_30_83',
      'crt_bw192_3_2_1_30_84',
      'crt_bw192_3_2_1_30_85',
      'crt_bw192_3_2_1_30_89',
      'crt_bw192_3_2_1_30_91',
      'crt_bw192_3_2_1_30_92',
      'crt_bw192_3_2_1_30_93',
      'crt_bw192_3_2_1_30_94',
      'crt_bw192_3_2_1_30_96',
      'crt_bw192_3_2_1_30_97',
      'crt_bw192_3_2_1_30_99',
      'crt_bw192_3_2_1_30_100',
      'bfa_epw028093',
      'bfa_epw028094',
      'bfa_epw028096',
      'bfa_epw028097',
      'bfa_epw028098',
      'commons_drone_commons_2026_aerial_view_of_emma_bridgewat',
      'crt_caldon_canal_history',
      'sro_d3191_1_2',
      'tna_cou1_231',
      'vch_staffs_vol8',
      'thepotteries_goodwin',
      'tna_rail1019_15_36_caldon_bill_1796',
      'tna_rail1019_15_41_caldon_petition_1797',
      'priestley_1831_caldon_canal_froghall',
      'bradshaw_1833_caldon_canal_levels',
      'va_o596464',
      'ukla_w86_1797_caldon_leek_branch',
      'tna_w86_yhl_1776_caldon_act',
      'tna_w86_yhl_1783_caldon_act',
      'tna_w86_yhl_1802_caldon_act',
      'lg_w86_15408_1153_caldon_1801',
      'lg_w86_16522_1810_endon_branch_1811',
      'hansard_w86_2007_caldon_restoration',
      'hansard_1983_07_25_caldon_canal',
      'commons_geograph_2487952',
      'commons_geograph_5564177',
      'commons_geograph_7637948',
      'commons_geograph_6868772',
      'commons_geograph_6371204',
      'tna_scro_d3191_1_1_caldon_canal',
      'crt_bw200_1_18_4',
      'flickr_6258055891',
      'commons_2010_caldon_canal_hanley_geograph_org',
      'commons_2011_caldon_canal_east_of_hanley_stok',
      'commons_2015_caldon_canal_east_of_hanley_stok',
      'commons_2015_caldon_canal_near_hanley_stoke_o',
      'geograph_p6a2_3022063',
      'geograph_p6a2_6868821',
      'geograph_p6a2_6371190',
      'pasttrack_p6a3_47309',
      'pasttrack_p6a3_31772',
      'pasttrack_p6a3_30435',
      'pasttrack_p6a3_31640',
      'pasttrack_p6a3_30464',
      'pasttrack_p6a3_17371',
      'pasttrack_p6a3_17385',
      'pasttrack_p6a3_17387',
      'pasttrack_p6a3_17370',
      'pasttrack_p6a3_17382',
      'pasttrack_p6a3_16655',
      'pasttrack_p6a3_33183',
      'pasttrack_p6a3_17372',
      'pasttrack_p6a3_17378',
      'pasttrack_p6a3_17377',
      'pasttrack_p6a3_17379',
      'pasttrack_p6a3_33331',
    ],
  },
  'secret-wwi-gas-depot': {
    routeTier: 'core',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Edwardian & WWI'],
    tone: 'eerie',
    paragraphs: [
      'Walk past the old timber-yard ground off Abbey Road today and it feels completely ordinary. Yet in 1916, right in the middle of the First World War, Bucknall Saw Mills took on a grim secret job. By July 1917, the government took over the yard and renamed it H.M. Cylinder Depot.',
      'Behind its fences, more than 650,000 poison-gas cylinders were cleaned, tested, and sent on for the war. Every day, an all-female workforce handled heavy metal canisters built to carry lethal gas to the Western Front. Rail sidings ran straight into the yard so loads could come and go quietly.',
      'The danger never left the air. Wartime records count 459 gas-escape incidents inside the depot. When a valve hissed or a seal failed, workers had seconds to get clear before the fumes burned their lungs.',
      'An on-site Ambulance Station stood ready for every shift, led by Matron Ellen Payne. When leaks grew too bad in October 1918, local doctor Frank Shufflebotham treated gassed casualties in special oxygen wards at the North Staffordshire Infirmary.',
      'After the war ended, the secret slipped away almost overnight. Matron Payne received the M.B.E. in 1920, surplus cylinders were quietly sold off, and the yard went back to sawing timber. For decades, most people passing along Leek Road had no idea what had once sat behind those gates.',
    ],
    spotToday:
      'Head along Leek Road near the old Bucknall Saw Mills frontage and the line of the former railway siding. Look how close the depot sat to ordinary terraced homes along Leek Road.',
    didYouKnow:
      "Once the war ended, the government actually advertised Bucknall's leftover gas cylinders for public sale in engineering and building magazines!",
    openQuestions: [
      {
        question: 'Which exact piece of ground held the 1917 gas depot?',
        clue: 'A 1924 map and a 1963 photo show a Bucknall Saw Mill with a travelling crane right behind Bucknall Station, roughly 600 metres south-west of the later Leek Road sawmill yard. Inspecting the original 1917 lease plan at Staffordshire History Centre will pin down the exact footprint. (Suggested archive: Staffordshire History Centre (1917 Bucknall Saw Mills lease plan))',
      },
      {
        question: 'Who were the Bucknall and Hanley women who worked the cylinder lines?',
        clue: 'Offline chemical-warfare files at Kew (WO 142/253 and MUN 5/383/1600/14) may still hold wage sheets, shift rosters, or accident logs naming local workers. (Suggested archive: The National Archives, Kew (WO 142/253 & MUN 5/383/1600/14))',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'k7JFFtv_K4o',
        title: '(Is This The Way To) Abbey Hulton',
        channel: 'YouTube Local Archive',
        matchNote:
          'Passes along the modern Leek Road stretch that carried the 1917 Abbey Road address of H.M. Cylinder Depot.',
      },
    ],
    sourceIds: [
      'bjmh_pringle_2026_cylinder_depot',
      'rsm_shufflebotham_1920_gas_wards',
      'tna_wo142_253',
      'tna_mun5_383_1600_14',
      'hmso_munitions_vol11',
      'tna_d4452_1_1',
      'tna_d4452_1_2',
      'tna_d4452_1_4',
      'tna_d4452_1_5',
      'tna_d4452_1_7',
      'tna_d4452_1_8',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'tna_d4452_1_19',
      'london_gazette_23753_homer_chatterley_1871',
      'london_gazette_23758_homer_chatterley_1871',
      'london_gazette_23794_homer_chatterley_1871',
      'london_gazette_26484_homer_estate_1894',
      'london_gazette_1899_colliery',
      'london_gazette_28187_cowlishaw_stoke_fc_1908',
      'ia_builder_1920_cylinder_depot',
      'ia_electrical_journal_1919_v83_cylinder_depot',
      'ia_jbis_1953_1039_leek_road',
      'staffs_ro_d4452',
    ],
  },
  'coal-miners-under-bucknall': {
    routeTier: 'core',
    themeIds: ['industry'],
    timelineEras: ['Deep Time & Early', 'Victorian'],
    tone: 'dramatic',
    paragraphs: [
      'Coal mining under Bucknall began long before steam engines roared. Early deeds from 1649 and 1655 already traded coal seams across Abbey Hulton, with local landowners leasing pits to yeomen from Birches Head. By May 1831, coal-masters William and John Forrister were posting pit notices across the district.',
      'In 1867, a big new venture registered as Hanley and Bucknall Colliery at Fellbrook, just east of Leek Road. Miners drove roadways into rich seams with colourful names like Bowling Alley, Holly Lane, Hardmine, Banbury, and Bullhurst. Wagons rolled straight out onto the Biddulph Valley railway.',
      'Other pits crowded the same ridge. Blakelow Colliery opened in 1871, though money troubles forced winding-up orders by 1878 before the firm finally closed. Nearby Abbey Hulton Colliery also worked the valley from 1912 until the First World War.',
      'Taking millions of tons of coal from beneath a busy town came at a heavy price. Tunnels sagged, roofs shifted, and the ground above sank. In 1938 and 1939, local MPs warned Parliament that mining subsidence had wrecked buildings across Hanley, forcing a £60,000 replacement for Hanley High School.',
      "Today, grass and brick homes cover the old Fellbrook and Blakelow pit yards. Only old mine-shaft markers and dipping rooflines hint at the honeycomb of dark galleries still sleeping beneath Bucknall's feet.",
    ],
    spotToday:
      'Follow Abbey Lane just east of Leek Road and look across the open slope toward Blakelow. You are standing right beside the former Hanley and Bucknall Colliery ground.',
    didYouKnow:
      "Fifteen surviving abandonment sheets for Bucknall's pits map seven separate coal seams stacked beneath the valley, from Winpenny down to Bullhurst!",
    openQuestions: [
      {
        question: 'How many Bucknall miners worked at Fellbrook during its peak 1880s output?',
        clue: 'Board of Trade files (TNA BT 31/1376/3816 and BT 31/2554/13299) and MRA 2716 map the company and seams, but surviving pay books and shift counts are not yet digitised. (Suggested archive: The National Archives (BT 31/2554/13299) & Staffordshire History Centre)',
      },
      {
        question: 'Which exact seams were worked beneath Abbey Lane before the 1891 abandonment?',
        clue: 'The 7-sheet BGS/MRA 2716 abandonment set lists Bowling Alley, Holly Lane, Hardmine, Banbury, and Bullhurst, but inspecting the full-scale mine plans is needed to plot individual headings. (Suggested archive: Mining Remediation Authority (MRA 2716 & WM789))',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: "There's Diamonds Under the Dirt (1972)",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          '1972 MACE archival documentary exploring Stoke-on-Trent’s coal-mining heritage and industrial landscape.',
      },
      {
        kind: 'youtube',
        youtubeId: 'k0Hcpi4JNOg',
        title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
        channel: '@5DVIDEO',
        matchNote:
          'Archive footage of coal wagons rolling along the Biddulph Valley line directly past the old Bucknall pit grounds.',
      },
    ],
    sourceIds: [
      'pasttrack_16477_1831_coal_masters',
      'hansard_1842_07_21_vol65_c433_hanley_collieries',
      'mineral_statistics_1856_bucknall',
      'ia_hunt_mineral_statistics_1879',
      'mining_mineral_statistics_1884_c4430',
      'nmrs_coal_mining_accidents_bucknall_ubberley_1900_1904',
      'nmrs_coal_mining_accidents_northwood_hanley_1900_1911',
      'tna_bt31_37657_33178_chatterley_whitfield',
      'tna_bt31_37658_33178_chatterley_whitfield',
      'tna_bt31_15802_53098_scotia_sneyd_green_marl',
      'london_gazette_24640_ivy_house_colliery_1878',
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
      'bgs_w88_mra_2716_hanley_bucknall',
      'bgs_w88_mra_wm789_bucknall',
      'bgs_w88_mra_13412_bucknall',
      'tna_bt31_2554_13299_hanley_bucknall_coal',
      'ia_hunt_mineral_statistics_1868',
      'ia_home_office_abandoned_mines_1889',
      'hansard_1899_05_02_ubberley_eight_hours_petition',
      'hansard_1939_02_17_mining_subsidence_hanley_high_school',
      'tna_powe8_1053_mossfield_interim_1940',
      'tna_powe26_892_mossfield_inquiry_1940',
      'tna_bt31_1062_1898c_chatterley_iron',
      'tna_bt34_39_1898c_chatterley_iron',
      'tna_c26_108_chatterley_iron',
      'tna_c26_109_chatterley_iron',
      'tna_coal36_275_chatterley_whitfield',
      'tna_coal34_180_chatterley_whitfield',
      'sro_d1798_684_26_6_chatterley_iron',
      'sro_d1798_684_26_8_chatterley_iron',
      'sro_d4890_chatterley_whitfield',
      'keele_n13642417_chatterley_whitfield',
      'london_gazette_1878_chatterley_iron_24647',
      'london_gazette_1878_chatterley_iron_24661',
      'london_gazette_1891_chatterley_iron_26141',
      'london_gazette_1891_chatterley_iron_26146',
      'commons_geograph_3350593',
      'commons_geograph_5446173',
      'bgs_mapsportal_13461069',
      'bgs_mapsportal_13460389',
      'bgs_mapsportal_13588608',
      'bgs_mapsportal_13727525',
      'bgs_mapsportal_13588412',
      'bgs_mapsportal_13728510',
      'bgs_mra_lillydale_colliery',
      'bgs_mra_townsend_colliery',
      'bgs_mra_ubberley_hall_colliery',
      'bgs_sj84ne_sj94nw_environmental_hazard_sheets',
      'commons_2026_aerial_view_of_chatterley_whit',
    ],
  },
  'glowing-steel-ivy-house-foundry': {
    routeTier: 'core',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Victorian', 'Post-War'],
    tone: 'dramatic',
    paragraphs: [
      'On 20 April 1883, ironfounders R. Goodwin and Sons poured their very first casting at Ivy House Foundry. That opening order was fifteen iron cage guides and three gig pulleys for Hanley Colliery. Right from day one, the foundry built the heavy gear that kept local pits spinning.',
      'Location made Ivy House work. The Caldon Canal ran right past the yard wall, bringing coal and iron while Ivy House Lift Bridge carried wagons out onto Leek Road. Just down the same canal stretch stood Bullers Works, incorporated in 1890 to make heavy porcelain insulators and iron fittings.',
      "Inside Goodwin's foundry bays, heat ruled every shift. Men in thick protective gear tilted glowing ladles of liquid metal into sand moulds, throwing sparks across the dark floor. Fresh castings emerged cherry-red from heat-treatment furnaces before cranes swung them out to cool.",
      "When Bert Bentley photographed Goodwin's Engineering Works on Ivy House Road in September 1963, nearby potbanks were already starting to close. Bullers' Hanley kilns eventually went cold too, leaving only preserved bottle ovens beside the towpath as reminders of its electrical porcelain trade.",
      "Yet Goodwin's furnaces never went out. More than a century after those first colliery pulleys, Goodwin Steel Castings still pours specialist alloys at Ivy House Foundry. Pass the brick walls on a still evening and you can still hear the deep hum of heavy steel work.",
    ],
    spotToday:
      'Pause by Ivy House Lift Bridge on the Caldon Canal and look up at the long brick bays of Ivy House Foundry. Molten steel is still cast inside the same working site.',
    didYouKnow:
      "Goodwin's very first foundry order book opened in April 1883 with heavy iron winding gear made for a neighbouring Hanley pit!",
    openQuestions: [
      {
        question:
          'Which historic castings from Ivy House Foundry still survive inside North Staffordshire bridges or mine museums?',
        clue: 'Early order books and pattern registers from R. Goodwin and Sons have not yet been catalogued in public county archives.',
      },
      {
        question:
          "How closely did Goodwin's metalworkers supply iron fittings to nearby Bullers Works before 1914?",
        clue: 'Bullers Ltd incorporation and liquidation records (TNA BT 31/4891/32518 and BT 34/726/32518) and the 1909 Hanley conveyor plan (Lancashire Archives DDX 1219/1/57) may note local metal suppliers.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          "Captures Stoke-on-Trent's heavy industrial workshops and canal-side factories at mid-century.",
      },
    ],
    sourceIds: [
      'thepotteries_goodwin',
      'pasttrack_38578',
      'bfa_epw036110',
      'commons_goodwin_foundry_2007',
      'commons_2011_goodwin_filling_the_ladle',
      'commons_2011_goodwin_castings_heat_treatment',
      'tna_bt31_4891_32518_bullers',
      'lancs_ddx1219_1_57_bullers',
    ],
  },
  'waterwheel-flint-mill': {
    routeTier: 'core',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Deep Time & Early', 'Victorian', 'Post-War'],
    tone: 'eerie',
    paragraphs: [
      'Long before steam chimneys blackened the sky, rushing water drove heavy timber wheels beside Bucknall. Back in 1556, neighbours even dragged each other to royal court after a Bucknall water-mill dam flooded a nearby coalmine. Another deed from 1608 traded a water mill and meadows stretching between Abbey Hulton and Milton.',
      'Pottery changed what those stones ground. Potters needed pure white calcined flint mixed into clay so plates and cups came out bright and tough. By 1795, deeds around Bucknall already name Paddock Mill as a flint-grinding water-mill. Grinding dry flint filled the air with razor-sharp silica dust that scarred lungs.',
      'Wet grinding inside circular stone pans saved lives, turning the grey slurry into thick white cream. By 1846, Bucknall Mill had its own dam, mill pool, and cottages beside the River Trent. Leading pottery families like Ridgway and Meakin leased the pans between 1854 and 1862.',
      'Further west along the Caldon Canal, bigger steam-driven flint mills joined the trade. Westwood Mills and New Mills on Lichfield Street drew boats straight to their doors. George Goodwin and Son still ran Westwood as potters millers in 1966, long after smaller rural wheels had fallen silent.',
      "On Ruxley Road, George Edwards kept Bucknall's old mill standing into October 1964, when photographer Bert Bentley caught its dark brick walls beside the mill race. Soon after, road works erased the wheelpit. Yet the quiet channel of the young Trent still curves past the vanished mill ground.",
    ],
    spotToday:
      'Pause beside the River Trent bridge on Ruxley Road near Finney Gardens and look down at the narrow channel. The old mill race and stone pans stood just beside this bend.',
    didYouKnow:
      'Flint pebbles had to be roasted red-hot in kilns until they cracked white before waterwheels could crush them in wet pans!',
    openQuestions: [
      {
        question:
          "When did Bucknall's waterwheel finally stop turning and switch over to steam or electric power?",
        clue: 'Business records of Geoffrey Edwards and Son survive at Stoke-on-Trent City Archives (SD 1395), alongside 1854–1862 Bucknall Mill leases at Staffordshire History Centre (D3272/1/15/2/3-5).',
      },
      {
        question: 'Where exactly did the 1795 Paddock Mill sit along the Bucknall mill stream?',
        clue: 'The Keele University Sneyd Papers (GB 172 S) hold 1795–1814 deeds and an 1814 sale bill for Paddock Mill that have not yet been mapped onto modern streets.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote: 'Shows the Caldon Canal corridor past the old Hanley flint-mill wharves.',
      },
    ],
    sourceIds: [
      'pasttrack_38984',
      'pasttrack_38988',
      'sro_d3272_1_15_2_3_5',
      'ia_pottery_gazette_v31_p846_bucknall_flint_mill_1906',
      'bfa_epw042665',
      'bfa_epw042668',
      'london_gazette_44033_goodwin_westwood_mills_1966',
    ],
  },
  'when-bombs-fell-1942': {
    routeTier: 'core',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Interwar & WWII'],
    tone: 'eerie',
    paragraphs: [
      'When war began in 1939, German maps already marked Hanley as an industrial target. Across Stoke-on-Trent, civil defence crews raced to dig shelters and check cellars. In 1940 alone, city officers logged 2,323 shelter checks. They even turned rail tunnels at Campbell Place and Slippery Pit into public refuges.',
      'Out in Bucknall, families sank tin Anderson shelters into back yards. Across the city, 246 static water tanks stood ready for fire pumps. Air-raid wardens patrolled the blackout along Leek Road, watching for stray chinks of light.',
      'On 23 August 1942, the sirens wailed for real. A German bomb fell into a field behind Heath House Lane, shaking nearby brick rows and tearing a muddy crater in the grass. Local man David Salt recalled huddling in an Anderson shelter as the blast rolled past.',
      'Neighbours thought the lone bomber was hunting the British Aluminium rolling mills north at Milton. Official Home Security reports for 23 and 24 August 1942 logged the raid. Wardens Captain Thomas Lockett and Inspector William Edward Singleton later won wartime honours.',
      'One stark photo from the next morning shows the raw crater behind Heath House Lane, just short of the homes. Today, quiet gardens and flats cover the blast site. Almost no trace remains of the night the Blitz reached Bucknall.',
    ],
    spotToday:
      'Look east off Leek Road along Heath House Lane toward the open ground and Abbey Lane. The 23 August 1942 bomb fell in the field directly behind these houses.',
    didYouKnow:
      "German military planners drew detailed 1941–1942 target maps labelling Hanley an 'Industriestadt', yet the bomb behind Heath House Lane landed harmlessly in an open field!",
    openQuestions: [
      {
        question:
          'Which exact Luftwaffe unit flew the 23/24 August 1942 raid over North Staffordshire?',
        clue: 'Ministry of Home Security damage file TNA HO 192/944 and Bomb Census volume HO 198/63 at Kew preserve the official raid report and blast plot.',
      },
      {
        question:
          'Did any stray incendiary bombs or shrapnel damage roofs along Abbey Lane on the same night?',
        clue: 'Six further Stoke-on-Trent Bomb Census files (TNA HO 198/62, 96, 224, 236, 243, and 247) hold uninspected wartime incident slips.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'csTu0OtPNrM',
        title: 'Bucknall Park & Abbey Hulton Flyby — Part 1',
        channel: 'FLYBYPHIL (YouTube)',
        matchNote:
          'Aerial drone view across Bucknall and Abbey Hulton showing the open ground around Heath House Lane.',
      },
    ],
    sourceIds: [
      'pasttrack_21244',
      'tna_ho192_944_stoke_air_raid_1942',
      'tna_ho198_63_bomb_census_stoke_1942',
      'tna_ho207_1071',
      'tna_ho207_1144',
      'hansard_1941_07_29_morrey_air_raid_injury',
      'pasttrack_38824',
    ],
  },
  'monks-of-hulton-abbey': {
    routeTier: 'core',
    themeIds: ['village'],
    timelineEras: ['Medieval', 'Tudor & Stuart'],
    tone: 'eerie',
    paragraphs: [
      'Tucked behind modern streets in Abbey Hulton, low stone walls trace the ghost of a medieval church. In 1219, white-robed Cistercian monks arrived on this wet valley ground under Baron Henry de Audley. They chose the quiet marshy edge of the Trent to build Hulton Abbey.',
      "For generations, historians repeated a neat foundation date of 1223. Yet modern detective work by scholar John Tomkinson in 1994 exposed that famous charter copy as a likely later forgery. Even the abbey's earliest story hides a medieval cover-up.",
      'Life inside the cloisters was hard, cold, and strict. The monks farmed sheep, drained valley meadows, and dug early iron and coal on their estates. When archaeologists excavated the ruins, they found graves, carved stone, and even ancient prehistoric flints buried beneath the church floor.',
      'The end came swiftly under King Henry VIII. A royal licence in 1537 briefly let the abbey stay open, giving the brothers false hope. Just a year later, on 18 September 1538, the abbot and eight monks signed the surrender deed and walked out forever.',
      'Crown auditors soon stripped the lead, timber, and rents. By 1543, Sir Edward Aston was trading old abbey meadows with local landowner Hugh Ford, and in 1611 Hulton Manor passed to William Sneyd of Keele. Today only grass-covered footings whisper where the choir once sang.',
    ],
    spotToday:
      'Step into the open green behind Carmountside Primary Academy in Abbey Hulton. You can trace the low sandstone outlines of the abbey church, transepts, and cloister right in the turf.',
    didYouKnow:
      'When Hulton Abbey closed in September 1538, the wax cast of its medieval monastic seal survived and is still preserved at Kew!',
    openQuestions: [
      {
        question: "Why was Hulton Abbey's famous 1223 foundation charter forged, and who wrote it?",
        clue: 'John Tomkinson (1994, ADS 3099471) showed the surviving 1223 transcript likely dates from a later dispute over Audley land grants; comparing it against British Library Cotton Charter XI 38 (1232) could pinpoint the motive. (Suggested archive: British Library (Cotton Ch. XI 38) & Staffordshire Studies (1994))',
      },
      {
        question:
          'Where did the eight surviving monks go after signing the surrender deed on 18 September 1538?',
        clue: "TNA E 322/106 records the surrender and E 315/293/1 audits the dissolved estates, but pension lists and local parish wills still need cross-checking to trace each monk's later life. (Suggested archive: The National Archives, Kew (E 322/106 & SC 6/HENVIII/7428))",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'csTu0OtPNrM',
        title: 'Bucknall Park & Abbey Hulton Flyby — Part 1',
        channel: 'FLYBYPHIL',
        matchNote:
          'Aerial drone flight over Abbey Hulton showing the River Trent valley surrounding the Scheduled Monument site.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          '1937 colour/silent newsreel featuring Abbey Hulton Queens processions across the modern estate built beside the medieval abbey.',
      },
    ],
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
      'tna_e31_2_2_2067_domesday_hulton',
      'tna_e326_12466_audley_charter_1226_27',
      'wsas_1921_bradnop_deed_64_1306',
      'tna_c143_216_19_hulton_croxden_1331_32',
      'sro_d3272_5_13_6_hulton_abbey_bradnop_1343',
      'tna_e135_1_6_hulton_abbey_1400',
      'tna_c146_3967_hulton_abbey_1438_48',
      'tna_stac2_21_230_abbot_hulton_v_egge',
      'tna_e315_398_hulton_abbey_valor',
      'tna_e315_293_1_hulton_dissolution_1538_40',
      'tna_e315_293_2_hulton_dissolution_1540_41',
      'tna_e179_344_441_hulton_hearth_tax_1670',
    ],
  },
  'finney-gardens-brass-bands': {
    routeTier: 'core',
    themeIds: ['village'],
    timelineEras: ['Victorian'],
    tone: 'uplifting',
    paragraphs: [
      'Back in the 1860s, a local nurseryman named Theophilus Cartlidge had a bold idea. He took sixteen acres of green valley fields near Bucknall and turned them into Finney Gardens. Soon, families were pouring in every summer weekend for fresh air and fun.',
      'On gala days, the gardens burst with noise and colour. Visitors strolled past prize rose beds, cheered cricket matches, and gathered round gleaming brass bands competing for trophies. In 1891, local printers Allbut & Daniel brought roughly a thousand guests for their annual sports day, led by the Hanley Excelsior Prize Band.',
      'Finney Gardens was famous for serious footracing, too. Sprinters chased cash prizes in a 120-yard handicap in 1879. Twenty years later, on 26 June 1899, a crowd of 1,500 packed the track. They came to watch champion runners Len Hurst and F. E. Bacon battle over ten gruelling miles.',
      'That duel was so big it made sports news all the way in New York. Yet running a huge pleasure ground was a tough way to make a living. Proprietor Mary Price went bankrupt in 1890, and nurseryman A. Barker had to step in to revive the flower beds in 1893.',
      'By the 1920s, the Victorian crowds were gone and the council began tipping earth and ash to level the hollow. Thousands of tons went in during 1935, paving the way for modern playing fields and Bucknall Park. Even today, the New Finney Gardens pub on the corner keeps that joyful old name alive.',
    ],
    spotToday:
      'Pass the New Finney Gardens pub on Bucknall Road and look across toward Bucknall Park. You are standing right on the edge of the old sixteen-acre Victorian pleasure ground.',
    didYouKnow:
      'To flatten the old Victorian hollow into modern sports pitches, Stoke-on-Trent tipped 408 cartloads in 1925 and another 3,668 tons of earth and ash in 1935!',
    openQuestions: [
      {
        question: "Where exactly did the 1899 running track sit under today's park and streets?",
        clue: 'Overlaying late-Victorian large-scale maps onto modern Bucknall Park and the old police athletic ground photo from 1964 could pinpoint the exact oval. (Suggested archive: Staffordshire Past Track & OS 1:2,500 Staffordshire Sheet XII.14)',
      },
      {
        question: 'Who won the big August 1877 brass band contest at Finney Gardens?',
        clue: 'The Musical Times noted the contest on 1 August 1877; checking Staffordshire Sentinel reports from that same week should name the winning band and test pieces. (Suggested archive: Stoke-on-Trent City Archives (Staffordshire Sentinel, August 1877))',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'D9lKTqq31xY',
        title: 'Finney Gardens Miniature Railway — Bucknall Park',
        channel: 'YouTube Archive',
        matchNote:
          'Early footage of the now-closed 7¼-inch gauge steam railway running through Bucknall Park beside Finney Gardens.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          '1937 colour/silent newsreel capturing Abbey Hulton Queens processions and summer community pageantry right beside Bucknall.',
      },
    ],
    sourceIds: [
      'flickr_35887536884',
      'flickr_35913183623',
      'pasttrack_42601_tithe_map_1845',
      'pasttrack_42594_hanley_shelton_tithe_map_1849',
      'thepotteries_hanley_bucknall',
      'musical_times_1877_finney',
      'the_builder_1899_finney',
      'stoke_annual_report_1935',
      'academic_cooke_2021_midland_history_potteries_sport',
      'commons_bucknall_park_pond_2024',
      'commons_2015_new_finney_gardens_4535439',
      'commons_2010_sign_for_the_new_finney_gardens',
      'commons_2015_sign_for_the_new_finney_gardens',
    ],
  },
  'village-school-and-st-marys': {
    routeTier: 'core',
    themeIds: ['village'],
    timelineEras: ['Tudor & Stuart', 'Victorian'],
    tone: 'investigative',
    paragraphs: [
      'Bucknall was already an old farming ridge when Norman clerks wrote it down as Buchenole in 1086. By 1536, local wills mention its chapel of ease under Stoke-upon-Trent. For centuries, families climbed the hill to a plain timber house of prayer.',
      'In 1718, the parish replaced those wooden walls with stone. A Latin carving inside St Mary the Virgin boasted that timber had turned to stone under curate Samuel Lea and warden William Adams. In 1856, Hanley builders Ward and Son raised the church again in sturdy Victorian stone.',
      "High on the windy ridge three miles north-east stood Bucknall's twin chapelry, St Chad's at Bagnall. Together they formed the joint parish of Bucknall with Bagnall, paying tithes side by side. In 1807, Parliament split the pair from Stoke-upon-Trent to create their own rectory.",
      "Step onto Bagnall village green and history crowds close around St Chad's tower. Eleven protected landmarks huddle within a few paces. They range from a medieval wayside cross and chest tomb to Bagnall Hall, the Stafford Arms, and the stone Well House over Bagnall Springs.",
      'Yet one old print puzzle still catches sharp eyes. In 1831, writer Samuel Lewis logged exact mileages for Bagnall and Bucknall. Somehow he misprinted nearby Norton-on-the-Moors church as St James instead of St Bartholomew, proving even printed books kept parish secrets.',
    ],
    spotToday:
      "Pause beside St Mary the Virgin on Werrington Road in Bucknall. Up on Bagnall green, St Chad's stone tower, the medieval cross, and the Stafford Arms cluster together.",
    didYouKnow:
      "An inscription inside St Mary's once read 'Ligna lapis fiunt' — Latin for 'timber becomes stone' — celebrating the 1718 rebuild of the old wooden chapel!",
    openQuestions: [
      {
        question:
          "Did the timber-framed pre-1718 Bucknall chapel leave any medieval stone footings buried beneath St Mary's 1856 floor?",
        clue: "John Buckler's 1848 sepia drawing preserves the 1718 stone church before Ward & Son's 1856 rebuild, but no floor excavation has checked earlier layers.",
      },
      {
        question:
          "Why did Samuel Lewis's 1831 Topographical Dictionary misprint St Bartholomew's Church at Norton-on-the-Moors as 'St James'?",
        clue: "Comparing Lichfield diocesan terriers against Lewis's 1831 parish questionnaire returns may reveal whether a local correspondent misreported the name.",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk',
        matchNote:
          'Remastered Bert Bentley 1960s views of Bucknall village, Eaves Lane, and Werrington Road around St Mary’s ridge.',
      },
    ],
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
      'tna_ed16_272_stoke_lea_supply_1870_1878',
      'tna_ed16_273_stoke_lea_supply_1879_1908',
      'tna_ed16_274_stoke_lea_supply_1908_1921',
      'tna_ed21_16128_hanley_eastwood_vale_1879_1912',
      'tna_ed21_39699_eastwood_council_1921_1932',
      'tna_ed21_39738_milton_girls_council_1923',
      'tna_ed49_7045_smallthorne_milton_national_1905_1908',
      'sca_sd1532_eastwood_vale_infants_punishment_book',
      'london_gazette_1871_hanley_school_board_23769',
      'london_gazette_1872_stoke_school_board_23831',
      'london_gazette_1877_hanley_school_board_24497',
      'london_gazette_1893_stoke_school_board_26419',
      'london_gazette_1898_stoke_school_board_26933',
      'ia_cce_1868_69_report_106851',
      'ia_cce_1869_70_report_112436',
      'ia_cce_1891_92_report_grea',
      'ia_board_of_ed_schools_parliamentary_grants',
      'ia_griffith_1860_free_schools_staffs_bucknall',
      'cced_loc_3114_bucknall_school_1767',
      'tna_w86_e179_344_418_bagnall_hearth_1670',
      'tna_w86_e179_344_732_bagnall_hearth_1671',
      'tna_w86_ir18_9247_bagnall_tithe',
      'lg_w86_26575_7044_bucknall_bagnall_1894',
      'lg_w86_34565_6713_abbey_hulton_1938',
      'he_listed_1195801',
      'sro_d5438_3_ford_hayes_1798_1868',
      'tna_copy1_398_437_bourne_1889',
      'tna_copy1_15_231_pm_ministers_1869',
      'ia_petty_1860_primitive_methodist',
      'ia_lewis_1831_bucknall',
      'commons_geograph_4578290',
      'tna_maf19_7_bucknall_tithe_1926',
      'ia_sprs_bucknall_cum_bagnall_registers_1762_1812',
      'ward_1843_bucknall_st_marys_rebuilding',
      'ia_whites_1834_staffs_bucknall_p579',
    ],
  },
  'young-river-trent': {
    routeTier: 'core',
    themeIds: ['canal'],
    timelineEras: ['Deep Time & Early', 'Modern'],
    tone: 'uncanny',
    paragraphs: [
      'Look down at the narrow stream winding through Bucknall Park and it feels gentle and small. Yet this is the young River Trent, still near its Staffordshire source. Beneath its muddy bed sits a vast rock layer laid down more than 310 million years ago.',
      'Back in the Carboniferous age, this whole valley was a steaming delta swamp. Fallen giant ferns sank into thick peat and slowly compressed into coal seams up to 600 metres deep. Modern geologists logged 69 deep boreholes across this corridor, probing shafts that drop more than 700 metres underground.',
      'Long after the swamps turned to stone, people followed the water. Prehistoric flint tools turned up in the soil at Hulton Abbey, while Bronze Age burial mounds crowned the nearby hills. Early Celtic speakers called the river Trisantona, and Roman potters fired kilns downstream at Trent Vale.',
      "A young river does not stay tame for long. In 1936 and 1956, river boards drew strict rules over Bucknall's mill stream and the channel down to Stoke. After heavy floods, engineers even straightened and realigned the Bucknall bend in 1972.",
      'Even today, the Trent keeps watch over the valley floor. An automatic river gauge at Bucknall tracks every storm surge rolling off the moorlands. Stand on the footbridge after rain, and you can hear three hundred million years of earth and water still at work.',
    ],
    spotToday:
      'Follow the paved path through Bucknall Park to the bridge over the River Trent. Notice how flat the valley meadow sits beside the banks, shaped by centuries of floodwater and the 1972 channel works.',
    didYouKnow:
      "The North Staffordshire Coalfield beneath Stoke-on-Trent is the official geological type area for Britain's Pennine Middle Coal Measures!",
    openQuestions: [
      {
        question:
          'Where did the original pre-1972 meanders of the River Trent curve across Bucknall Park?',
        clue: 'Comparing the 1845 Bucknall tithe map (SRO B/A/15/62) and 1883 six-inch sheets against the 1972 London Gazette realignment order could map every lost oxbow bend. (Suggested archive: Staffordshire History Centre & Environment Agency Station 4040 records)',
      },
      {
        question: 'What prehistoric camp left the worked flint tools found beneath Hulton Abbey?',
        clue: 'Klemperer and Boothroyd (2004, SMA Monograph 21) logged prehistoric flints from the abbey trenches, but no wider Mesolithic or Bronze Age valley-floor survey has yet traced the settlement. (Suggested archive: Potteries Museum & Art Gallery Archaeology Archive)',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'csTu0OtPNrM',
        title: 'Bucknall Park & Abbey Hulton Flyby — Part 1',
        channel: 'FLYBYPHIL',
        matchNote:
          'Aerial drone view tracing the young River Trent winding through Bucknall Park toward Abbey Hulton.',
      },
    ],
    sourceIds: [
      'bfa_epw041807',
      'bfa_epw041808',
      'ea_flood_warning',
      'ea_flood_alert_033waf309',
      'hansard_2020_10_07_flooding_staffordshire_bucknall',
      'vch_staffs_vol8_hulton',
      'ukla_1894_railway_transfer',
      'ukla_1951_trent_river_board_act',
      'london_gazette_34315_trent_catchment_1936',
      'london_gazette_40919_trent_river_board_bucknall_1956',
      'tna_hlg50_2697_trent_pollution_1954_64',
      'london_gazette_2004_bq_leek_road_storm_overflow',
      'geograph_p6a2_3236236',
      'geograph_p6a2_3236157',
    ],
  },
  'turnpike-road-and-buses': {
    routeTier: 'core',
    themeIds: ['corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'everyday',
    paragraphs: [
      'Before tarmac and traffic lights, riders between Hanley, Bucknall, and Leek paid at wooden tollgates. A 1771 Turnpike Act set up a trust to stone and drain the muddy lane, and a 1792 Act renewed it. A fresh Act in 1840 straightened the main road that became Abbey Road and Leek Road.',
      'Fifty-one account books survive for the local turnpike trust from 1822 to 1875. They log every penny paid by carts and coaches. Once tollgates came down, street rails took over. In November 1895, orders planned Tramway No. 15 along Bucknall Road and Ivy House Road.',
      'By 1900, the Potteries Electric Traction firm planned Railway No. 4 toward Bucknall Bridge. Overhead wires crossed Joiners Square as electric trams hummed up the hills. Tram crews also fought hard over pay during wartime hearings in 1916 and 1917.',
      "Motor buses soon pushed rigid iron tram tracks aside. On 25 November 1919, Stoke-on-Trent launched Omnibus Route No. 3 from Crown Bank through Bucknall and Abbey Hulton to Milton. Private firms joined in too, led by familiar Stonier's buses.",
      "For decades, Stonier's buses climbed the rise over Ivy House Bridge. They carried shoppers and shift workers between Bentilee, Bucknall, and Hanley. Today, modern buses still follow the exact same Georgian turnpike line.",
    ],
    spotToday:
      "Watch traffic crest Ivy House Bridge or cross Joiners Square. Turnpike wagons, electric trams, and Stonier's buses all followed this exact route out of Hanley.",
    didYouKnow:
      'Fifty-one unbroken ledgers from the Hanley and Bucknall toll road still sit in Stafford, tracking every cart penny from 1822 right to 1875!',
    openQuestions: [
      {
        question:
          'Where exactly did the Bucknall turnpike tollhouse stand before the trust wound up on 1 May 1878?',
        clue: 'The 1800–1819 turnpike deeds (Staffs RO D3272/1/21/1/68-78) and 51 volumes of Quarter Sessions accounts (Q/RUt/3/31/1-51) list tollgates and keepers.',
      },
      {
        question: 'When did the last electric tram run past Joiners Square toward Bucknall?',
        clue: 'Potteries Electric Traction tramways were debated in Parliament in February 1923, with buses replacing routes across the late 1920s.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk (YouTube)',
        matchNote: "Shows 1960s street scenes along Bucknall's main bus routes and crossroads.",
      },
    ],
    sourceIds: [
      'yhl_po_pu_1771_11g3n135',
      'yhl_po_pu_1792_32g3n229',
      'sro_qrut_3_31_1_51',
      'vch_staffs_vol8_turnpike',
      'gazette_1895_26684_p6922_botteslow_tramways',
      'london_gazette_1900_tramway',
      'tna_lab2_100_ic6054_pet_arbitration_1916_17',
      'hansard_w86_1923_pet_tramways',
    ],
  },
  'canal-milemarker-winding-hole': {
    routeTier: 'extension',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Georgian', 'Victorian', 'Post-War'],
    tone: 'uncanny',
    paragraphs: [
      'In 1807, brothers Henry and Sealy Fourdrinier backed a radical machine that turned wet pulp into an unbroken ribbon of paper. Before them, makers dipped moulds one slow sheet at a time. The machine changed printing worldwide, yet heavy costs pushed the brothers into bankruptcy by 1810.',
      "Looking for a fresh start, Henry Fourdrinier came to Hanley. He opened Ivy House Paper Mill beside the Caldon Canal in 1827. Clear water pumped from John Smith's nearby works fed the vats. In 1837 and 1839, MPs debated paying the brothers for the fortune they had lost.",
      "Potteries factories loved what Ivy House made. Potters needed ultra-thin tissue paper to press engraved patterns onto cups and dinner plates. Leases from 1852 and 1853 list the mill's steam engine house, boiler house, and full machinery list right beside the canal wharf.",
      'Later, Brittains Limited took over Ivy House Paper Mills and became a world leader in fine papers. By 1906, trade notices sold Brittains pottery tissue across the globe. The firm also expanded up the Caldon Canal to Cheddleton, linking both mills by water.',
      "Bert Bentley photographed Brittains' brick paper works on Commercial Road in August 1963. It still hummed beside Joiners Square. Today the vats and heated rollers are gone, leaving quiet canal water where miles of fine tissue once rolled off the line.",
    ],
    spotToday:
      'Stand on the Caldon Canal towpath near Joiners Square and Commercial Road. Look across the water where Ivy House Paper Mill once drew clear stream water and canal coal.',
    didYouKnow:
      "Modern paper mills around the world still call their giant continuous rolling machines 'Fourdrinier machines' after the brothers who worked right here in Hanley!",
    openQuestions: [
      {
        question:
          'Which exact early machines stayed inside Ivy House when Brittains took over from the Fourdriniers?',
        clue: "Counterpart leases with an 1852 machinery schedule (Staffs RO D3272/1/17/4/36-37) and Brittains' plant registers (D3447/4/20-21 and D6325) hold the equipment lists.",
      },
      {
        question:
          'How many women worked in the rag-sorting and tissue-finishing rooms at Ivy House?',
        clue: 'The Brittains corporate archive at Staffordshire History Centre (Acc. No. D6325 and D3447/31) may preserve wage books and staffing rolls.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          "Traces the Caldon Canal between Hanley's Ivy House reach and Brittains' sister mill at Cheddleton.",
      },
    ],
    sourceIds: [
      'thepotteries_ivy_house_mill',
      'london_gazette_16015_fourdrinier_1807',
      'tna_b3_1669_fourdrinier_bankruptcy_1810',
      'hansard_1837_06_15_fourdriniers_patent',
      'hansard_1839_04_25_fourdriniers_claim',
      'sro_d3272_1_17_4_36_37_ivy_house_mill_leases',
      'ia_pottery_gazette_v31_p127_brittains_1906',
      'pasttrack_38454',
    ],
  },
  'bucknall-hospital-and-ash-hall': {
    routeTier: 'core',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'In crowded brick terraces, scarlet fever, typhoid, and diphtheria swept down whole streets in days. To stop the spread, Hanley, Stoke, and Fenton joined under an 1880 Act to build a fever hospital away from town smoke. In 1886, red-brick wards opened high on Eaves Lane in Bucknall.',
      "Those airy, spaced-out wards saved lives fast. Hanley's health officer logged 122 scarlet fever cases sent to Bucknall in 1893, and 121 more in 1894. That year, hospital death rates stood at 1.6 percent, versus 7.3 percent for children kept at home.",
      'Demand kept rising. Cases hit 279 in 1898 after officials banned smallpox from the site in 1897 to shield other wards. By 1913, Bucknall held 161 beds and treated 776 patients in one year, adding fresh fever blocks across its lawns.',
      "Once vaccines tamed childhood fevers, Bucknall turned to the Potteries' other great killer: dust. In June 1956, MPs debated long-stay beds at Bucknall. By 1963, the site ran a 32-bed Chest Ward caring for miners and potters with lung disease.",
      'Later NHS wards and Abbey View Rehab served older local patients until demolition began in 2012. Today, new houses sit off Eaves Lane. For over a century, quiet courage on this hillside held deadly outbreaks at bay.',
    ],
    spotToday:
      'Turn up Eaves Lane from Bucknall crossroads toward the modern housing overlooking the valley. For more than a century, red-brick fever pavilions stood across this windy hillside.',
    didYouKnow:
      "In 1894, children with scarlet fever had more than four times better odds of surviving inside Bucknall's airy fever wards than if they stayed in crowded town homes!",
    openQuestions: [
      {
        question:
          'Do any surviving patient admission registers from Bucknall Isolation Hospital name early Bucknall and Hanley families?',
        clue: 'Staffordshire History Centre (3399/Parcel 5) and Kew files (TNA MH 48/311 and MH 48/413) hold building plans and administrative papers, while clinical registers remain restricted or unindexed.',
      },
      {
        question:
          "How did Bucknall's nurses cope during the 1918–1919 influenza pandemic alongside regular fever admissions?",
        clue: "Stoke-on-Trent's 1918–1919 Medical Officer of Health reports in the Wellcome Collection hold the ward statistics awaiting transcription.",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk (YouTube)',
        matchNote: "Includes Bert Bentley's 1960s views around Eaves Lane and Bucknall's hillside.",
      },
    ],
    sourceIds: [
      'sro_3399_parcel_5_bucknall_hospital',
      'wellcome_y2fw37n3_hanley_moh_1893',
      'wellcome_mjcnvnuj_hanley_moh_1898',
      'wellcome_stoke_moh_1913_b30139314',
      'hansard_1956_bucknall_hospital',
      'commons_2012_bucknall_hospital_4255253',
      'commons_2013_bucknall_hospital_waiting_hall_3569677',
    ],
  },
  'statutory-heritage-caldon-and-abbey': {
    routeTier: 'core',
    themeIds: ['canal', 'village'],
    timelineEras: ['Medieval', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Walk beside the clean water under Cromer Road Bridge today and it is hard to believe how close the Caldon Canal came to disappearing. By the early 1960s, commercial barges had almost vanished. Silt choked the locks, reeds swallowed the channel, and old wooden gates rotted away.',
      "Behind closed doors in London, transport officials debated shutting the Caldon Branch for good between 1961 and 1964. Things looked even bleaker under the Transport Act of 1968. The law downgraded the canal to a 'Remainder Waterway', which meant no guarantee that boats would ever cruise it again.",
      'Local people refused to accept a muddy ditch. Volunteers formed the Caldon Canal Society, wading into freezing silt with shovels and wheelbarrows every weekend. In 1972, film cameras captured their gritty campaign in a colour documentary called A Cut Above the Rest.',
      'Their persistence won over councils and engineers alike. Around 1973, Sir Frank Price lowered a brand-new lock gate into Engine Lock to launch the official restoration. Crews rebuilt crumbling brickwork, dredged the bed, and fixed leaky paddles all the way up the valley.',
      "In 1974, the full Caldon Canal finally reopened from Etruria to Froghall, celebrated with a souvenir brochure and crowds lining the towpath. Two decades later, in 1993 and 1996, both the Stoke-on-Trent and Moorlands stretches earned formal conservation protection. What was almost buried is now one of Staffordshire's favourite greenways.",
    ],
    spotToday:
      'Stand on Cromer Road Bridge in Northwood and look down along the leafy Caldon Canal towpath. Every boat gliding past owes its journey to the volunteers who dug the cut back open between 1963 and 1974.',
    didYouKnow:
      'When the restored canal reopened in 1974, British Waterways printed a special souvenir brochure marking 195 years since its 1779 opening!',
    openQuestions: [
      {
        question:
          'Which local factories along Hanley and Milton backed or opposed the 1963–1964 closure proposals?',
        clue: 'Ministry of Transport closure file TNA MT 124/646 (1961–1964) and Department of the Environment restoration papers MT 88/310 (1971–1977) remain uninspected offline at Kew. (Suggested archive: The National Archives, Kew (MT 124/646 & MT 88/310))',
      },
      {
        question:
          'Who were the individual North Staffordshire volunteers filmed clearing locks in 1972?',
        clue: "The 1972 MACE documentary 'A Cut Above the Rest' captures dozens of volunteer diggers on camera, but no full name index has yet been paired with Caldon Canal Society newsletters. (Suggested archive: MACE Archive & Caldon and Uttoxeter Canals Trust)",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          'Filmed along the exact waterway later protected as the Caldon Canal Conservation Area.',
      },
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Strongroom tour with City Archivist Rebecca Jackson showing the local plans and Bert Bentley collections that document protected corridor sites.',
      },
    ],
    sourceIds: [
      'planning_caldon_conservation_21',
      'planning_caldon_conservation_469',
      'he_listed_1119707',
      'he_listed_1291067',
      'historic_england_hulton_abbey',
      'tomkinson_1994_hulton_abbey_charter',
      'nhle_1001328_hanley_park',
      'nhle_w86_1021002',
      'planning_hanley_park_conservation_22',
      'he_scheduled_1011060_lawn_farm_moated_site',
      'he_listed_1195801',
      'he_listed_1195823',
      'london_gazette_54183_caldon_canal_article4_1995',
      'london_gazette_4245098_caldon_hanley_park_2022',
      'hansard_2023_09_13_heritage_conservation',
    ],
  },

  'hanley-park-and-joiners-square': {
    routeTier: 'extension',
    themeIds: ['canal', 'corridor'],
    timelineEras: ['Victorian', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      "For much of the nineteenth century, the ground between Joiners Square and Shelton was scarred by clay pits and spoil heaps. Bottle ovens at Cauldon Place and Bullers' Works threw soot over nearby yards. Hanley's town leaders vowed their potters deserved green trees and clean water.",
      'They hired park planner Thomas Mawson to work a minor miracle. Opened in 1897, Hanley Park wove sixty acres of lawns, a boating lake, a grand pavilion, and a bandstand around the working Caldon Canal. Stone bridges carried Sunday crowds right over boats hauling flint and clay.',
      "Old views from 1931 and 1963 catch that sharp contrast. Green walks and white rowing boats gleamed just yards from the smoking cones of Bullers' works and Cauldon Place. Off Hampton Street, one lone bottle oven still stands beside the park edge.",
      'Ten years after Hanley Park opened, the town threw another party. In 1907, Hanley marked fifty years since its 1857 town charter by opening Northwood Park above Bucknall Old Road. Neat rows like Park Terrace soon lined Baskerville Road to share the fresh hill air.',
      "Today, Hanley Park shines after a full repair as one of England's finest Victorian town parks. Together with Northwood Park's hilltop grass, these two green spaces prove civic pride could heal hard-worked clay ground.",
    ],
    spotToday:
      "Step into Hanley Park off Cleveland Road to see Thomas Mawson's restored Pavilion, Bandstand, and canal bridges. Northwood Park also awaits up off Keelings Road.",
    didYouKnow:
      'The working Caldon Canal slices straight through the middle of Hanley Park, so Victorian families could watch loaded narrowboats glide under ornamental park bridges!',
    openQuestions: [
      {
        question:
          "How much of Thomas Mawson's original 1897 planting plan around the Caldon Canal bridges survived post-war repairs before the modern restoration?",
        clue: "Comparing Mawson's archival Hanley Park drawings at Cumbria Archive Centre with 1931 aerial views and Stoke-on-Trent parks minutes would trace the changes.",
      },
      {
        question:
          "What civic ceremonies and brass-band concerts marked Northwood Park's 1907 Jubilee opening day?",
        clue: 'Staffordshire Sentinel editions from 1907 and Hanley Corporation parks committee minutes should preserve the full opening-day programme.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          'Follows the Caldon Canal corridor right through Hanley Park and Joiners Square during the 1970s waterway restoration.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          'Interwar civic pageant and park-era celebrations across the Potteries during the heyday of Hanley Park’s pavilion and bandstand.',
      },
    ],
    sourceIds: [
      'commons_w81_commons_2019_st_george_and_st_martin_birches',
      'pasttrack_10922',
      'pasttrack_32863',
      'pasttrack_38286',
      'flickr_12778506075',
      'flickr_52157579969',
      'commons_w81_commons_1874_physic_brummy1',
      'commons_w81_commons_2002_stoke_on_trent_terrace_housing',
      'commons_w81_commons_2005_hanley_hanley_park',
      'commons_w81_commons_2012_bethesda_methodist_church_hanle',
      'commons_w81_commons_2018_albion_hotel_lichfield_street_s',
      'commons_w81_commons_2018_all_saints_church_stoke_on_tren',
      'commons_w81_commons_2018_all_saints_church_stoke_o_2',
      'commons_w81_commons_2019_73_square',
      'va_o1376344',
      'va_o1161586',
      'va_o1376147',
      'va_o77500',
      'va_o281349',
      'va_o281348',
      'va_o149416',
      'va_o229011',
      'va_o281512',
      'va_o281511',
      'va_o281510',
      'va_o280386',
      'va_o112063',
      'va_o149314',
      'bfa_epw026965',
      'bfa_epw026966',
      'bfa_epw026967',
      'bfa_epw026972',
      'bfa_epw026973',
      'mace_1984_here_and_now_programme_128',
      'commons_drone_commons_2024_arial_view_of_holden_lane_poo',
      'nhle_1001328_hanley_park',
      'planning_hanley_park_conservation_22',
      'tna_wdb86_9_27_mawson_hanley_park',
      'tna_hlg6_852_hanley_park',
      'he_listed_1245925',
      'sro_d3272_5_11_38_honey_field_1867',
      'sro_4531_3_1_bullers_joiners_sq',
      'london_gazette_22753_joiners_sq_patent_1863',
      'commons_2021_hanley_park_bandstand_and_pavilion_6758938',
      'commons_2012_joiners_square_3234064',
      'he_listed_1290918',
      'tna_j13_18632_allied_insulators_1948',
      'sca_sd1237_allied_insulators',
      'sro_4531_4_13_taylor_tunnicliffe_allied',
      'commons_geograph_5747512',
      'commons_geograph_4435765',
      'commons_geograph_1992601',
      'commons_geograph_5182764',
      'commons_geograph_4520527',
      'london_gazette_4245098_caldon_hanley_park_2022',
      'commons_2024_aerial_view_of_hanley_town_hal',
      'flickr_6766137551',
      'flickr_53295100171',
      'commons_2013_caldon_canal_hanley_park_geograp',
      'commons_2015_caldon_canal_south_of_hanley_sto',
      'commons_2016_hanley_park_caldon_canal_geograp',
      'commons_2019_caldon_canal_in_hanley_park_stok',
      'geograph_p6a2_6088530',
      'thepotteries_parks_hanley_12',
      'tna_mh13_84_37_ridgway_cauldon_place_1853',
      'london_gazette_23941_cauldon_place_vienna_1873',
      'tna_bt31_32417_166637_cauldon_potteries_1920_1948',
    ],
  },
  'corridor-inns-and-pubs': {
    routeTier: 'core',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Tudor & Stuart', 'Georgian'],
    tone: 'everyday',
    paragraphs: [
      "Long before community centres or town halls existed, roadside alehouses were the valley's meeting rooms. County magistrates logged licensed alehouses across north Pirehill as early as 1618. Deeds from 1788 already name Bucknall's Bowling Green Inn beside the village lanes.",
      "An 1834 trade directory lets us peek through Bucknall's taproom doors. William Ford kept the Red Lion, Ralph Scragg ran the Bowling Green, and butcher Joseph Scragg pulled pints at the Dog and Partridge. Nearby, blacksmith John Brownsword ran a combined forge and beerhouse.",
      "Victorian pubs hosted far more than a quiet pint after a pit shift. Benefit clubs held their monthly meetings at the Travellers Rest and the Trent Tavern. In May 1881, the Red Lion on Ruxley Road even became a solemn coroner's court for the victims of the Lillydale Colliery disaster just 200 metres away.",
      "Down the hill toward Hanley, rival regional brewers fought hard for every tap. Parker's Burslem Brewery and Ind Coope bought up tied houses along the turnpike, while beerseller James Dabbs ran the Botteslow Arms Inn on Leek Road by 1875. Every corner from the Ash Inn to the Vine Inn had its regulars.",
      'Many of those brick locals have since called last orders, including the Red Lion after a 2017 fire. Yet the Travellers Rest and Trent Tavern still remind passers-by how much valley life unfolded over a scrubbed wooden table.',
    ],
    spotToday:
      'Pass the Travellers Rest on Werrington Road or the Trent Tavern near Bucknall crossroads to see two historic valley inns that anchored neighbourhood life for generations.',
    didYouKnow:
      'Back in 1834, village smith John Brownsword poured pints right next to his Bucknall anvil, letting travellers shoe a horse and quench their thirst in one stop!',
    openQuestions: [
      {
        question:
          "Did William Ford's 1834 Red Lion occupy the exact same Ruxley Road building kept by William Austin in 1851?",
        clue: 'Pirehill North petty-sessions licensing registers at Staffordshire Record Office can confirm whether the licence stayed on the same plot.',
      },
      {
        question:
          'When did the Botteslow Arms Inn on Leek Road, Hanley close and vanish from the streetscape?',
        clue: 'An 1875 notice proves beerseller James Dabbs traded there; late-Victorian Hanley licensing books should trace its final renewal.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk',
        matchNote:
          'Remastered 1960s Bert Bentley views along Werrington Road and Bucknall village when the roadside inns were thriving social hubs.',
      },
    ],
    sourceIds: [
      'sro_qsr146_pirehill_alehouses_1618',
      'sro_d3272_5_20_2_bowling_green_inn',
      'sro_d3211_95_plough_inn_1878',
      'sro_d5272_1_3_2_pirehill_licensing',
      'sro_d3612_8_2_1_hanley_licensing',
      'london_gazette_24338_travellers_rest_1876',
      'london_gazette_28646_travellers_rest_1912',
      'london_gazette_24495_trent_tavern_1877',
      'sca_sd1273_parkers_burslem_brewery',
      'london_gazette_34702_parkers_brewery_1939',
      'tna_bt31_41280_24057_ind_coope',
      'tna_bt31_41281_24057_ind_coope',
      'london_gazette_43896_ind_coope_1966',
      'london_gazette_44078_ind_coope_1966',
      'commons_2015_the_travellers_rest_4535448',
      'commons_2017_red_lion_bucknall_5441386',
      'pasttrack_21375_whites_1851',
      'lg_w86_24273_6337_botteslow_arms_1875',
      'commons_w86_geograph_4068563',
      'commons_geograph_5607390',
      'commons_geograph_5618068',
      'ia_whites_1834_staffs_bucknall_p579',
      'ia_whites_1834_staffs',
      'mace_1964_midland_montage_30071964_wakes_fortnig',
      'commons_1950_cobridge_greyhound_stadium_c_1',
      'commons_2025_aerial_view_of_bet_365_stadium',
      'geograph_p6a2_4535450',
      'pasttrack_p6a3_418',
      'pasttrack_p6a3_3759',
      'pasttrack_p6a3_36141',
      'pasttrack_p6a3_10450',
      'pasttrack_p6a3_35467',
      'pasttrack_p6a3_35539',
    ],
  },
  'deep-pit-sneyd-and-mossfield-disasters': {
    routeTier: 'extension',
    themeIds: ['industry'],
    timelineEras: ['Interwar & WWII', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'During the Second World War, Britain desperately needed North Staffordshire coal. Miners worked long, punishing shifts deep underground while air raids threatened their homes above. Twice in less than two years, disaster struck from below instead of the sky.',
      'The first blow hit Mossfield Colliery on 21 March 1940. An underground explosion tore through the workings and brought Chief Inspector of Mines F. H. Wynne to Hanley Town Hall for a tense public inquiry. Families barely had time to recover before an even darker morning arrived.',
      'On New Year’s Day, 1 January 1942, a massive blast ripped through Sneyd Colliery in Burslem. Fifty-seven North Staffordshire miners never came back up the shaft. Grief swept through terraced streets across Burslem, Hanley, and Bucknall.',
      "Rescue teams fought smoke and wreckage in the dark, and one miner's bravery at the pit later earned a British Empire Medal in 1945. Back above ground, government investigators filled seven volumes trying to trace what had ignited the blast. MPs demanded answers in Parliament in February and October 1942.",
      'Sneyd and Mossfield eventually closed after coal nationalisation, and grass grew over their towering spoil tips. Yet in Burslem, the Sneyd Colliery Disaster Memorial still stands in stone, keeping all fifty-seven names alive for a new generation.',
    ],
    spotToday:
      'Visit the Sneyd Colliery Disaster Memorial in Burslem or look north from Sneyd Hill Park. Quiet green slopes now cover the deep pit ground that once shook on New Year’s Day 1942.',
    didYouKnow:
      'The official wartime inquiry into the 1942 Sneyd Colliery explosion filled seven thick Mines Department volumes alongside a separate national relief fund file!',
    openQuestions: [
      {
        question:
          'How many of the fifty-seven Sneyd victims lived along the Bucknall and Hanley corridor?',
        clue: 'The seven-volume Mines Department inquiry (TNA POWE 8/1087–1093) and relief file (AST 7/586) document the casualties, but full home-address mapping across Bucknall and Hanley has not yet been compiled. (Suggested archive: The National Archives, Kew (POWE 8/1087–1093 & AST 7/586))',
      },
      {
        question:
          "What exact safety changes followed Chief Inspector F. H. Wynne's 1940 Mossfield inquiry?",
        clue: 'TNA POWE 8/1053–1060 holds the Hanley Town Hall inquiry transcripts, which can be compared directly against the 1942 Sneyd Command Paper (Cmd. 6412) to see which warnings went unheeded. (Suggested archive: The National Archives, Kew (POWE 8/1053–1060 & Cmd. 6412))',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: "There's Diamonds Under the Dirt (1972)",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          '1972 documentary capturing Stoke-on-Trent’s pioneering reclamation of Hanley Deep Pit’s spoil heaps into Central Forest Park.',
      },
    ],
    sourceIds: [
      'pasttrack_7036',
      'pasttrack_21234',
      'pasttrack_52626',
      'pasttrack_370',
      'pasttrack_371',
      'pasttrack_372',
      'pasttrack_33686',
      'pasttrack_38667',
      'bfa_epw034085',
      'bfa_epw034087',
      'bfa_epw034092',
      'bfa_epw034094',
      'bfa_eaw001876',
      'bfa_eaw001877',
      'bfa_eaw001878',
      'bfa_eaw001879',
      'bfa_eaw001883',
      'bfa_epw028018',
      'bfa_epw034093',
      'bfa_epw034089',
      'bfa_epw054087',
      'bfa_eaw001884',
      'bfa_eaw001885',
      'london_gazette_34192_hanley_deep_1935',
      'tna_coal74_1309_hanley_deep',
      'tna_coal80_1551_hanley_deep',
      'hansard_1940_03_21_mossfield_colliery_explosion',
      'tna_powe26_892_mossfield_inquiry_1940',
      'tna_powe8_1053_mossfield_interim_1940',
      'tna_powe8_1087_sneyd_1942',
      'hansard_1942_01_08_sneyd_explosion',
      'nmrs_sneyd_1942_cmd6412',
      'commons_2018_central_forest_park_5881539',
      'commons_drone_commons_2024_arial_view_of_central_forest_',
      'bgs_mapsportal_1003264',
      'bgs_mapsportal_1004042',
      'bgs_mra_northwood_colliery',
      'flickr_52035605112',
      'commons_2026_the_1942_sneyd_colliery_disaster',
      'commons_2026_1942_sneyd_colliery_disaster_mem',
    ],
  },
  'carmountside-and-bucknall-war-memorials': {
    routeTier: 'core',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Edwardian & WWI', 'Interwar & WWII', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'Where Marychurch Road meets Werrington Road in Bucknall, a pale stone obelisk rises above the traffic. Built after the First World War, Bucknall War Memorial bears the names of village sons. They marched off from local pits, farms, and potbanks between 1914 and 1918.',
      'Behind each carved name sits a real local life. Private F. J. Leese appears on war graves rolls among the fallen. Royal Marines Labour Corps papers also name Northwood men John Challinor and Joseph Bailey. Churches at Birches Head and Northwood added stained glass and stone tablets.',
      'When war returned in 1939, fresh names had to be carved. North along Leek Road, Carmountside Cemetery and Crematorium spread across nearly thirty hectares of quiet hillside. There, a stone screen wall honours Second World War service men and women cremated at Stoke-on-Trent.',
      'Before the Carmountside panels, visitors read the names of young airmen, soldiers, and sailors from Hanley, Bucknall, and Milton. In March 1973, church courts approved extra consecrated ground at Carmountside, extending the quiet hillside.',
      "Each November, poppy wreaths still brighten Bucknall's obelisk and the panels at Carmountside. Pits and factories have vanished from the valley. Yet these carved stones remain the corridor's most lasting roll call.",
    ],
    spotToday:
      'Pause at Bucknall War Memorial on the corner of Marychurch Road and Werrington Road, or visit the Commonwealth War Graves screen wall inside Carmountside Cemetery off Leek Road.',
    didYouKnow:
      "Five separate verified war memorials line this single corridor, from Bucknall's stone obelisk to the First World War stained-glass window at St Matthew's in Birches Head!",
    openQuestions: [
      {
        question:
          'Can every single name carved on Bucknall War Memorial be matched to a local street address in 1911?',
        clue: 'War Memorials Online (WMO 110138) records the obelisk, while cross-checking each surname against Commonwealth War Graves Commission registers and parish rolls will complete the village biography.',
      },
      {
        question: "Who designed and sculpted Bucknall's post-First World War stone obelisk?",
        clue: 'Local parish council minutes and Staffordshire Sentinel unveiling reports from 1919–1921 have not yet been transcribed into the archive.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk (YouTube)',
        matchNote:
          "Includes historic 1960s views along Werrington Road past Bucknall's village centre.",
      },
    ],
    sourceIds: [
      'wmo_110138_bucknall_war_memorial',
      'commons_2006_bucknall_war_memorial_120594',
      'wmo_255614_carmountside_cwgc_screen_wall',
      'flickr_39205757732',
      'cwgc_leese',
      'parks_gardens_carmountside_cemetery',
      'sro_bc12_13_57_carmountside',
    ],
  },
  'potteries-unrest-1842-and-clean-air': {
    routeTier: 'core',
    themeIds: ['corridor'],
    timelineEras: ['Interwar & WWII', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'As lorries and buses replaced horse carts in the 1930s, the old Georgian turnpike through Bucknall turned into a deadly bottleneck. Narrow bends, tight stone bridges, and new housing estates packed traffic together. In 1938, engineers drew up an urgent plan to widen Leek Road between Stoke and Milton.',
      'Then the Second World War froze the roadworks, and post-war spending cuts delayed them again. In July 1948, a contracts notice in Engineering recorded work to strengthen the A52 Bucknall Road bridge over the Biddulph Valley railway at Bucknall and Northwood station. Contractors replaced its old cast-iron girders and timber floor with steel joists encased in concrete. Even so, the narrow carriageway and the separate River Trent crossing stayed tight and dangerous.',
      'On 22 July 1959, Stoke-on-Trent MP Dr. Barnett Stross finally forced the issue in the House of Commons. Pressing Transport Secretary Richard Nugent for action, Stross demanded to know why the 1938 widening scheme was still stalled. Nugent read out the stark parliamentary toll since 1938: 432 casualties along the stretch.',
      'Fifteen people had died, 74 suffered serious injuries, and 343 were slightly hurt on that single corridor. Even after £40,000 and £10,000 in government grants were discussed, safety fixes arrived piecemeal. In December 1967 and February 1968, the city council banned dangerous right turns from Leek Road into Heath House Lane.',
      'Later widening and modern junctions finally reshaped the A5009 and A52 crossroads at Bucknall. Yet those 432 recorded casualties in the 1959 Commons debate remain a sobering reminder of how long it took to make an industrial highway safe for ordinary families.',
    ],
    spotToday:
      'Look across the wide A5009 and A52 junction at Bucknall just south of the River Trent bridge. Imagine that same stream of buses and heavy lorries squeezing through a narrow pre-war turnpike lane.',
    didYouKnow:
      'On 16 July 1948, Engineering reported that British Railways (London Midland Region) placed the contract on behalf of Stoke-on-Trent Corporation. Mansfield builders Fletcher and Company rebuilt the railway bridge deck.',
    openQuestions: [
      {
        question:
          'Do local police accident books confirm the exact locations of the 15 fatal crashes cited in Parliament in 1959?',
        clue: "Parliamentary Secretary Richard Nugent's 22 July 1959 Commons reply gave aggregate figures since 1938 rather than independently audited Staffordshire Constabulary crash logs.",
      },
      {
        question:
          'Which exact buildings along Leek Road were demolished when the widening scheme finally went ahead in the 1960s?',
        clue: "Stoke-on-Trent City Council highway plans and Bert Bentley's October 1964 road-frontage photographs record the pre-widening corners.",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'XnPRUdPZbRA',
        title: '4609 Telent Toucan Crossing in A5009 Leek Road, Whitehouse',
        channel: 'YouTube Local Archive',
        matchNote:
          'Shows modern pedestrian crossing safety infrastructure along the busy A5009 Leek Road.',
      },
      {
        kind: 'youtube',
        youtubeId: '8xGR2boyymg',
        title: 'A5009 Leek Road Crossing Clip',
        channel: 'YouTube Local Archive',
        matchNote:
          'Street-level clip of traffic along the widened Abbey Hulton and Bucknall stretch of Leek Road.',
      },
    ],
    sourceIds: [
      'ia_engineering_1948_bridge',
      'hansard_1959_07_22_vol609_stoke_milton_road',
      'london_gazette_1967_heath_house_turn_44479',
      'london_gazette_1968_heath_house_turn_44516',
      'commons_2000_old_milepost_a5009',
    ],
  },
  'medieval-buckenhale-manor-and-subsidies': {
    routeTier: 'extension',
    themeIds: ['village'],
    timelineEras: ['Medieval'],
    tone: 'investigative',
    paragraphs: [
      "Even the name Bucknall is a clue left by Anglo-Saxon settlers. It comes from Old English words meaning a buck's nook or a quiet corner of the valley. Before 1066, a Saxon lord named Ketil held the land.",
      "Twenty years later, King William's clerks wrote down the village as Buchenole. They marked it as waste, which did not mean nobody lived there. It simply meant the king could collect no tax from its three ploughlands yet.",
      'Over the next two centuries, powerful Norman lords fought over every penny from Buckenhale. A court agreement in 1204 set forty shillings in rent for Henry de Verdon. By 1292, Theobald de Verdun and Robert de Staundon were arguing in court over who owned the hunting rights.',
      'Ordinary villagers finally step into the light through medieval tax rolls. In 1302, Robert de Buckenhale served as seneschal of Theobald de Verdun and chief bailiff of Pirehill Hundred. A 1328 estate survey counted a working water-mill and over ten pounds in rent, while the 1332 tax roll named sixteen local taxpayers.',
      "Out on Bucknall's eastern edge, a quiet earthwork still guards that medieval past. Simfields Moated Site once held a defended homestead surrounded by water-filled ditches. Follow the farm track today, and you are walking straight into the lost world of Buckenhale.",
    ],
    spotToday:
      'Follow the eastern edge of Bucknall toward Simfields off Eaves Lane. Look across the quiet pasture fields where the protected medieval moated earthwork still sits beneath the turf.',
    didYouKnow:
      'In 1365, Bucknall manor changed hands in a royal court deal from Bartholomew de Burgherssh, one of the founding knights of the Order of the Garter!',
    openQuestions: [
      {
        question: 'Which medieval family built and lived inside the moat at Simfields?',
        clue: 'Simfields Moated Site has been protected since 1968 (NHLE 1009965), yet no full excavation has linked the earthwork to a named family on the 1327 or 1332 Lay Subsidy rolls (TNA E 179/177/1–2). (Suggested archive: Historic England NHLE 1009965 & TNA E 179/177/1–2)',
      },
      {
        question: 'Where along the Trent did the 1327–1328 Buckenhale water-mill stand?',
        clue: 'The Verdon estate extent (TNA C 135/7, CIPM Vol. 7 no. 83) values a Buckenhale water-mill in 1327–1328, but its exact weir has not yet been tied to the later Bucknall Flint Mill site. (Suggested archive: The National Archives, Kew (C 135/7))',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Inside the local archive strongroom that cares for historic maps, manor records, and parish rolls tracing Bucknall back to medieval times.',
      },
    ],
    sourceIds: [
      'tna_e31_2_2_1840_domesday_bucknall',
      'tna_e31_2_2_2088_domesday_norton',
      'open_domesday_norton_sj8951',
      'wsas_vol3_pt1_p170_de_verdun_fine_1204',
      'academic_hagger_1998_de_verdun_thesis',
      'tna_e326_12466_audley_charter_1226_27',
      'wsas_vol6_pt1_p277_quo_warranto_1292_93',
      'wsas_1911_p48_final_concord_1293_buckenhale',
      'wsas_vol7_p103_edw1_assize_bukenhale',
      'wsas_vol11_p26_de_banco_1330_bokenhale',
      'tna_c134_56_1_verdon_ipm_1316',
      'wsas_vol11_p133_verdun_concord_1331',
      'wsas_vol7_p198_lay_subsidy_1327',
      'tna_e179_177_2_lay_subsidy_1332',
      'wsas_vol10_p94_lay_subsidy_1332',
      'ia_wsas_1913_p367_bucknall_ipm_1355',
      'wsas_vol11_p175_delves_burgherssh_concord_1365',
      'wsas_1921_hearth_tax_1666_norton_moors',
      'tna_e179_344_516_norton_hearth_tax_1670',
      'tna_e179_344_521_norton_hearth_tax_1674',
      'tna_c1_1159_60_62_eaves_1544',
      'sro_dmw_6_46_eaves_farm',
      'sro_mdr_1_72_00_bucknall_estreats_1378_79',
      'tna_w88_os26_9576_burslem_abbey_hulton',
      'tna_w88_os26_9751_hanley_boundary',
      'tna_w88_os26_9600_stoke_boundary',
      'tna_w88_ir30_32_112_hanley_shelton_tithe',
      'commons_w88_map_hollar_blome_1671',
      'commons_w88_map_plot_1686',
      'commons_w88_map_osd_329_betley',
    ],
  },
  'northwood-park-schools-and-loop-line': {
    routeTier: 'core',
    themeIds: ['corridor', 'industry'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'uncanny',
    paragraphs: [
      'For nearly ninety years, commuters crossed the Potteries by train, not ring road. Opened in 1873, the Potteries Loop Line swung off the main line at Etruria Junction. Its curving rails linked Hanley, Waterloo Road, Cobridge, Burslem, and Tunstall.',
      'Hanley Station was one of the oddest stops in Staffordshire. Squeezed into a deep brick cutting on a tight bend, its platforms sat beneath echoing street bridges. Trains steamed out of Hanley and dived straight into dark Cobridge Tunnel.',
      'North of the tunnel, engines climbed past potbanks and schools toward Burslem and Tunstall. Coal wagons rattled through Cobridge Station right beside packed commuter coaches. On cold mornings, steam drifted up through iron bridge grates into the streets above.',
      "By the early 1960s, cars and the Beeching cuts sealed the line's fate. Bert Bentley hurried out in 1963 and March 1964 to shoot Hanley's canopies, Cobridge Tunnel, and Etruria Junction. By September 1964, TV cameras filmed silent, empty platforms.",
      'Workmen lifted the rusted steel rails in 1977. Yet the route never truly vanished. Today, cyclists follow Route 5 along the sunken cuttings, passing ghost brick bridges and a preserved signal post where steam once roared.',
    ],
    spotToday:
      'Follow National Cycle Network Route 5 along the former Potteries Loop Line greenway between Etruria, Cobridge, and Burslem to see the surviving brick bridges and deep cuttings.',
    didYouKnow:
      'Hanley Railway Station was squeezed into such a tight, deep cutting on a sharp curve that trains practically disappeared beneath the town centre streets!',
    openQuestions: [
      {
        question:
          'How much of the brick-lined Cobridge Tunnel still survives intact beneath modern Cobridge streets?',
        clue: "Bert Bentley's October 1963 photograph (Past Track 35728) shows the open portal before infilling, while British Rail closure engineering records remain in national railway archives.",
      },
      {
        question:
          'How many daily passengers used Hanley Station in its final year before the 1964 closure?',
        clue: 'Mid-1960s British Railways Western and London Midland Region traffic returns for the Potteries Loop Line have not yet been transcribed locally.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Includes rare September 1964 footage of the newly closed Potteries Loop Line stations.',
      },
    ],
    sourceIds: [
      'mace_1964_potteries_loop_line',
      'pasttrack_35728',
      'commons_former_potteries_loop_line_bridge_geograph',
      'commons_railway_signal_potteries_loop_line_dismant',
      'flickr_8235991210',
      'commons_1970s_hanley_railway_station',
      'commons_2025_hanley_railway_station_site',
    ],
  },
  'botteslow-eastwood-industrial-corridor': {
    routeTier: 'extension',
    themeIds: ['pottery', 'industry', 'canal'],
    timelineEras: ['Victorian', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'Tucked off Ruxley Road in Bucknall, Lillydale was never a giant colliery. Only about a dozen men worked a normal shift there, and the pit ran without a certified manager. Yet its narrow seams ran right under the valley where local families lived.',
      "Two brothers, Joseph and William Biddulph, worked Lillydale together as pit contractors. William's seventeen-year-old son, Samuel, went down the shaft alongside them. Some lists call him a horseman, tending pit ponies in the dark, while others call him a hooker-on at the shaft bottom.",
      'On 3 May 1881, water and gas burst into the workings and exploded. Nine names were written onto mining disaster rolls, including young Samuel Biddulph. Neighbours carried the grief just two hundred metres down the road to the Red Lion Inn, where the coroner held the inquest.',
      "Nobody even agreed on the final count. Early news in Parliament spoke of at least seven dead, while a later summary of the mine inspector's report printed eight. Pit manager Enoch Perrins stood trial and was cleared, even though the pit owner had already been fined thirty pounds for negligence.",
      "Less than three years later, the same shaft took another boy. On New Year's Eve 1883, fifteen-year-old W. Moore fell from the pit cage into the flooded sump below. Today green grass covers the old workings, while Samuel Biddulph's stone in St Mary's churchyard still keeps his short life in view.",
    ],
    spotToday:
      "Stand near the old Red Lion corner on Ruxley Road and look east toward the open slope. Lillydale's shaft lay roughly two hundred metres away, beneath quiet ground that gives no hint of the coal seams below.",
    didYouKnow:
      'Lillydale was so small that it legally operated without a qualified pit manager, even though its coal seams ran right beside Bucknall village.',
    openQuestions: [
      {
        question: 'Did eight people die at Lillydale in May 1881, or nine?',
        clue: "Mining casualty rolls name nine victims, while the 1883 abstract of Inspector Thomas Wynne's report prints eight. Reading the original 1881 report at Durham Record Office should settle whether a ninth injured miner died later. (Suggested archive: Durham Record Office (D/DMA 21/1/10, C.3241 p. 140))",
      },
      {
        question:
          "Was the fifteen-year-old boy killed on New Year's Eve 1883 named W. Moore or W. Moor, and where is he buried?",
        clue: 'North Staffordshire casualty lists spell his surname both ways; checking Bucknall burial registers for January 1884 could finally give him back his full first name. (Suggested archive: Staffordshire History Centre (Bucknall St Mary burial register, Jan 1884))',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: "There's Diamonds Under the Dirt (1972)",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          "1972 documentary exploring Stoke-on-Trent's coal-mining heritage and the valley slopes around Bucknall's vanished pits.",
      },
      {
        kind: 'youtube',
        youtubeId: 'k0Hcpi4JNOg',
        title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
        channel: '@5DVIDEO',
        matchNote:
          "Archive footage of coal wagons moving along the Biddulph Valley line just west of Bucknall's former colliery grounds.",
      },
    ],
    sourceIds: [
      'nmrs_1881_lillydale',
      'dmm_1881_lillydale_u1881_03',
      'neimme_1883_vol32_wynne',
      'dmm_1883_lillydale_u44602',
      'mines_inspector_1881_c3241',
      'mines_inspector_1883_c4078',
      'hansard_1881_lilly_dale',
      'bgs_mra_lillydale_colliery',
      'bgs_mra_lillydale_plans',
      'keele_sneyd_s2138_lillydale',
      'nsmg_lillydale_abandoned_plans',
      'commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639',
    ],
  },
  'eastwood-emma-bridgewater-pottery': {
    routeTier: 'extension',
    themeIds: ['pottery', 'canal'],
    timelineEras: ['Victorian', 'Post-War'],
    tone: 'everyday',
    paragraphs: [
      "Step down to the Caldon Canal at Eastwood and you reach Hanley's busy potbank belt. On Lichfield Street stood Eastwood Pottery, a Victorian courtyard works built right on the water. Narrowboats unloaded clay and coal at its gate. Years later, Emma Bridgewater bought those brick sheds and brought bright mugs back to life.",
      "Nearby on the edge of Northwood stood J. H. Weatherby's Falcon Works. This Grade II listed potbank had classic brick workshops and bottle-oven yards. Bert Bentley photographed Falcon Works in October 1963. By then, clean-air rules were starting to swap coal kilns for gas and electric ovens.",
      "Not far away at Ivy House rose a true global giant: J. and G. Meakin's Eagle Pottery. Founded in 1859, Meakin shipped tough ironstone plates and cups across the world. Trade notices from 1906 to 1913 show Eagle Pottery logging dozens of everyday table patterns.",
      'Along Eastwood Road, Johnson Brothers ran another huge canal-side works. Bulldozers cleared its old bottle kilns in June 2004. Even out in Bucknall village, smaller firms like Bucknall China kept clay work close to local doorsteps.',
      "Most of those tall bottle ovens vanished after the 1960s, replaced by shops and towpath trees. Yet Emma Bridgewater's lively yard on Lichfield Street still smells of wet clay. It keeps the corridor's oldest craft beating strong.",
    ],
    spotToday:
      'Visit Lichfield Street beside the Caldon Canal to see the restored Victorian brick courtyard of Eastwood Works, now the Emma Bridgewater factory, with surviving bottle kilns nearby.',
    didYouKnow:
      'A May 1972 Land Registry notice grouped Eagle Pottery, Eastwood Mill, and Milton Works together under one giant Wedgwood freehold!',
    openQuestions: [
      {
        question:
          'When did the very last coal-fired bottle oven finish firing along the Eastwood and Lichfield Street canal reach?',
        clue: "Stoke-on-Trent smoke-control orders from 1962 and 1966 phased out coal firing, and Bert Bentley's August–October 1963 photos capture several ovens just before demolition.",
      },
      {
        question:
          'What patterns did Bucknall China produce in Bucknall village during the late twentieth century?',
        clue: 'Local trade directories and company filings for Bucknall China have not yet been digitised into the main archive.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote: "Documents Hanley's working potbanks and changing skyline in September 1964.",
      },
    ],
    sourceIds: [
      'pasttrack_32696',
      'commons_2024_eastwood_pottery_hanley_7769316',
      'he_listed_1297938',
      'pasttrack_32786',
      'thepotteries_eagle_pottery',
      'ia_pottery_gazette_v33_p75_meakin_1908',
      'london_gazette_1972_wedgwood_freehold_45662',
      'commons_geograph_4535434',
    ],
  },
  'hanley-pottery-bucknall-new-road': {
    routeTier: 'extension',
    themeIds: ['pottery', 'corridor'],
    timelineEras: ['Interwar & WWII', 'Post-War'],
    tone: 'dramatic',
    paragraphs: [
      'By August 1842, wage cuts and hunger had pushed the Potteries to breaking point. On 13 August, Queen Victoria issued a stern royal warning against crowds entering mines or factories. She even offered a fifty-pound reward for help catching the ringleaders.',
      'Over the next two days, huge crowds packed Crown Bank in Hanley. Radical speaker Thomas Cooper stood before striking workers who wanted fair pay and the vote. Within hours, anger boiled over into something no speaker could control.',
      "On 14 and 15 August, flames lit the night sky across Hanley, Shelton, and Stoke. Rioters set fire to Earl Granville's colliery office in Stoke and torched the home of his agent, Mr Forrester. In Hanley, William Parker's house burned too, while Cooper watched in shock from the streets.",
      "The payback was fast and harsh. In October 1842, special judges sat at Stafford to try the accused. Elijah Simpson faced trial for burning William Parker's home, while James Slack was sentenced to ten years' transportation for firing Earl Granville's office.",
      'Behind the court verdicts sat broken families. Dinah Slack sent a desperate plea begging the government to spare James from exile across the sea. Months later, in February 1843, Lord Ashley told Parliament that the house-burnings could not be ignored. Around the same time, government inspectors had examined 150 Potteries children working in local pits and potbanks.',
    ],
    spotToday:
      'Head up to Crown Bank in Hanley and look out across the valley toward Shelton and Stoke. It is hard to picture those quiet streets packed with angry strikers and glowing with fire in August 1842.',
    didYouKnow:
      'Radical speaker Thomas Cooper later wrote a vivid eyewitness account of those fiery Hanley nights in his 1872 autobiography!',
    openQuestions: [
      {
        question:
          "Did Dinah Slack's 1842 mercy petition save James Slack from ten years' transportation?",
        clue: 'Her original petition survives at The National Archives in Kew (HO 18/89/62) and can be checked alongside Tasmanian convict shipping lists. (Suggested archive: The National Archives, Kew (HO 18/89/62))',
      },
      {
        question:
          'Did Thomas Cooper also address striking miners on the open fields near Hanley Deep Pit on 13 August 1842?',
        clue: 'Local historian Fred Hughes recounts a rally on the fields that are now Hanley Forest Park; checking August 1842 Staffordshire Advertiser reports can verify the exact site. (Suggested archive: Staffordshire History Centre (Staffordshire Advertiser, August 1842))',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          '1960 documentary survey of Stoke-on-Trent filmed right as the post-war Clean Air transformation reshaped Hanley’s bottle-oven skyline.',
      },
    ],
    sourceIds: [
      'bfa_epw053357',
      'bfa_eaw036104',
      'bfa_eaw036103',
      'pasttrack_38294',
      'pasttrack_43854',
      'pasttrack_35839',
      'pasttrack_38329',
      'pasttrack_38332',
      'pasttrack_38439',
      'pasttrack_38502',
      'pasttrack_32786',
      'pasttrack_50024',
      'thepotteries_eagle_pottery',
      'ia_pottery_gazette_v31_p960_meakin_1906',
      'ia_pottery_gazette_v33_p1201_meakin_fire_1908',
      'wellcome_cd5219_1910_meakin_lead_glazes',
      'tna_bt43_68_193844_dudson_hanley_1865',
      'tna_bt45_30_6571_twyford_hanley_1882',
      'tna_bt50_419_372095_woolliscroft_hanley_1901',
      'tna_ir62_1019_twyford_hanley_museum_bequest_1921_1924',
      'ia_pottery_gazette_v34_1909_twyford',
      'ia_pottery_gazette_v36_1911_twyford',
      'hansard_1949_03_03_pottery_industry_development',
      'hansard_1958_05_13_clean_air_pottery_kilns',
      'loc_2020708333',
      'smg_co1684',
      'smg_co66595',
      'va_o596453',
      'va_o596444',
      'smg_co23866',
      'europeana_2059516_data_foodanddrink_o38197',
      'europeana_2059516_data_foodanddrink_o38196',
      'europeana_2059516_data_foodanddrink_o34257',
      'europeana_188_item_2m5louiy4sebqi5xfd2tmfp',
      'europeana_2059516_data_foodanddrink_o27985',
      'europeana_2059516_data_foodanddrink_o27967',
      'europeana_440_item_xahgm5aon4upzmx6t5li75l',
      'europeana_437_item_kiaqsm6go3x2m56ojgo7k6o',
      'europeana_440_item_ptwr64fthosvdtczfx22uwu',
      'europeana_440_item_reopsbk74nuzg3my7wn4omn',
      'europeana_463_item_ld42byoa44r3vkepieav4hx',
      'europeana_945_europeanheritageawardsxarchi',
      'crt_bw192_3_1_2_13_17',
      'crt_bw192_3_1_2_13_22',
      'crt_bw192_3_1_2_13_21',
      'crt_bw192_3_1_2_13_20',
      'crt_bw192_3_2_1_30_29',
      'crt_bw192_3_1_23_5_6',
      'crt_bw192_3_1_23_5_17',
      'mace_1958_midlands_news_21051958_duke_edinburgh',
      'mace_1913_royal_tour_through_potteries',
      'mace_1960_midlands_news_04041960_stoke_trent_wom',
      'mace_1971_atv_today_24081971_potteries_road_cons',
      'mace_1985_central_news_east_01051985_pottery',
      'mace_1982_central_news_15121982_potteries_recess',
      'mace_1975_atv_today_24041975_pottery_museum_long',
      'mace_1975_atv_today_22101975_lord_snowdon_visiti',
      'mace_1967_midlands_news_03111967_ray_gunter_visi',
      'mace_2025_something_treasure_bottle_kilns_and_ir',
      'mace_1969_atv_today_26111969_longton_spiritualis',
      'mace_1972_atv_today_24011972_miners_strike',
      'mace_2025_mauing_saggar',
      'mace_1981_atv_today_03061981_prince_charles_staf',
      'bfa_eaw045902',
      'bfa_eaw045903',
      'bfa_eaw045907',
      'bfa_eaw045910',
      'bfa_eaw045905',
      'bfa_epw047618',
      'bfa_eaw045908',
      'bfa_eaw045904',
      'bfa_eaw045911',
      'bfa_eaw045909',
      'bfa_eaw045906',
      'bfa_epw047619',
      'bfa_epw047621',
      'bfa_epw028016',
      'bfa_epw047620',
      'bfa_epw047617',
      'bfa_epw047616',
      'bfa_epw045344',
      'bfa_epw028017',
      'bfa_eaw027934',
      'bfa_epw045342',
      'bfa_epw045345',
      'bfa_eaw027933',
      'bfa_epw045343',
      'bfa_eaw027932',
      'bfa_eaw027935',
      'bfa_eaw038485',
      'bfa_eaw027938',
      'bfa_epw045341',
      'bfa_eaw027937',
      'bfa_eaw027936',
      'bfa_eaw038487',
      'bfa_eaw027939',
      'bfa_eaw038488',
      'bfa_eaw038491',
      'bfa_eaw038495',
      'bfa_epw036113',
      'bfa_eaw038493',
      'bfa_eaw038496',
      'bfa_eaw038494',
      'bfa_eaw038497',
      'bfa_eaw038499',
      'commons_2026_aerial_view_of_gladstone_potte',
      'commons_2024_aerial_view_of_longton_park_po',
      'flickr_52976988873',
      'flickr_24654706808',
      'flickr_49595498977',
      'commons_1999_bottle_kiln_at_dudson_pottery_ha',
      'commons_2007_enclosed_bottle_kiln_smithfield',
      'commons_2010_preserved_bottle_ovens_hanley_ge',
      'commons_2010_bottle_ovens_kilns_hanley_geogra',
      'commons_2017_bottle_kilns_hanley_geograph_org',
      'pasttrack_p6a3_315',
      'pasttrack_p6a3_365',
      'pasttrack_p6a3_364',
      'pasttrack_p6a3_257',
      'pasttrack_p6a3_16182',
      'pasttrack_p6a3_16180',
      'pasttrack_p6a3_16515',
      'pasttrack_p6a3_16606',
      'pasttrack_p6a3_17223',
      'pasttrack_p6a3_35747',
      'pasttrack_p6a3_35784',
      'pasttrack_p6a3_16231',
      'thepotteries_p6a3_streets_hanley_bucknall_new_rd_i_three_t',
    ],
  },
  'bagnall-and-corridor-churches': {
    routeTier: 'extension',
    themeIds: ['village'],
    timelineEras: ['Tudor & Stuart', 'Georgian', 'Victorian', 'Post-War'],
    tone: 'everyday',
    paragraphs: [
      'As new red-brick estates climbed across Birches Head, Abbey Hulton, and Bentilee, church builders followed the bricklayers. Families leaving crowded Hanley streets needed nearby rooms for weddings, christenings, and youth clubs. Over seventy years, a ring of modern parishes took shape.',
      'Catholic families first looked to the tall Church of the Sacred Heart on Jasper Street, registered for weddings in 1891. As outer estates grew, Birches Head and Abbey Hulton split off in 1923. Later came Our Lady and St Benedict in Abbey Hulton, then St Maria Goretti in Bentilee in 1961.',
      "In Birches Head, St Matthew's grew from an early mission into a full parish with its own map in 1954. Builder Tom Foster and Sons finished the new brick church in 1959. Inside, stained glass still honours local men lost in the First World War.",
      "Methodists and Anglicans built side by side across the same ridges. Abbey Hulton Primitive Methodist Church opened for weddings in 1932, and Carmountside Methodist served Abbots Road from 1954 to 1979. St Andrew's anchored Sneyd Green while St Stephen's gave post-war Bentilee an Anglican hub.",
      'Parish lines kept shifting to match real streets. In May 1980, a formal order redrew the border between All Saints Hanley and Bucknall. None of these estate churches carry listed status, yet their halls held the daily joys and grief of thousands of homes.',
    ],
    spotToday:
      "Pass St Matthew's on Birches Head Road or St Andrew's in Sneyd Green. In Bentilee, St Stephen's and St Maria Goretti still anchor the post-war estate.",
    didYouKnow:
      "St Matthew's Church in Birches Head keeps a stained-glass window bearing the names of neighbourhood soldiers killed during the 1914–1918 conflict!",
    openQuestions: [
      {
        question:
          'Where are the surviving minute books and baptism registers of Carmountside Methodist School Church on Abbots Road (1954–1979)?',
        clue: "Marriage registrations confirm its 1954 opening and 1979 closure; Hanley Circuit deposits at Staffordshire Record Office may hold the congregation's books.",
      },
      {
        question:
          "Which local craftsmen built the altar rail and furnishings installed at St Matthew's, Birches Head in September 1968?",
        clue: 'The 1968 Lichfield Consistory Court faculty (Staffs RO B/C/12/8/5) and Lambeth Palace architectural plans (CC/ARCH/4/20/6) may name the joiners.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'k7JFFtv_K4o',
        title: '(Is This The Way To) Abbey Hulton',
        channel: 'YouTube Local Archive',
        matchNote:
          'Local neighbourhood film sweeping across Abbey Hulton’s interwar and post-war streets served by St John’s and Our Lady and St Benedict’s.',
      },
    ],
    sourceIds: [
      'tna_w86_e179_344_418_bagnall_hearth_1670',
      'tna_w86_e179_344_732_bagnall_hearth_1671',
      'tna_w86_ir18_9247_bagnall_tithe',
      'tna_w86_ece_11_7_143_40_bagnall_map',
      'tna_w86_bc_12_4_4_bagnall_faculty',
      'tna_w86_bc_12_6_2_bagnall_faculty',
      'tna_w86_bc_12_11_6_bagnall_faculty',
      'tna_w86_d1798_182_bagnall_hall_deeds',
      'tna_w86_baa_p259_abbey_hulton_st_benedict',
      'tna_w86_baa_p261_birches_head_st_george',
      'tna_w86_baa_p263_bucknall_st_maria_goretti',
      'tna_w86_scro_n14498929_sneyd_green_st_andrew',
      'nhle_w86_1038123',
      'nhle_w86_1038124',
      'nhle_w86_1038125',
      'nhle_w86_1038120',
      'nhle_w86_1038121',
      'nhle_w86_1038122',
      'nhle_w86_1038126',
      'nhle_w86_1374600',
      'nhle_w86_1188566',
      'nhle_w86_1038119',
      'nhle_w86_1037997',
      'lg_w86_26575_7044_bucknall_bagnall_1894',
      'lg_w86_32916_2073_st_george_1924',
      'lg_w86_33432_6801_st_george_1928',
      'lg_w86_34565_6713_abbey_hulton_1938',
      'lg_w86_34721_7288_st_andrew_1939',
      'lg_w86_35373_7007_st_benedict_1941',
      'lg_w86_40740_1815_st_andrew_1956',
      'lg_w86_42358_3785_st_maria_goretti_1961',
      'commons_w86_geograph_7949254',
      'commons_w86_geograph_3562832',
      'commons_w86_geograph_358924',
      'commons_w86_geograph_335682',
      'ia_lewis_1831_vol1_bagnall',
      'ia_lewis_1831_vol1_bermersley',
      'ia_lewis_1831_vol3_norton_on_the_moors',
      'he_listed_1399864',
      'tna_c54_19467_5_sacred_heart_1890',
      'baa_p269_sacred_heart_hanley',
      'baa_z6_6_2_3_sacred_heart_plan',
      'baa_z0001_1_4_8_8_sacred_heart_rescript',
      'baa_z0001_2_8_3_266_4_sacred_heart_letter',
      'london_gazette_1891_sacred_heart_26217',
      'london_gazette_1932_abbey_hulton_pm_33791',
      'london_gazette_1954_carmountside_methodist_40121',
      'london_gazette_1979_carmountside_methodist_47777',
      'commons_geograph_3006990',
      'commons_geograph_5706472',
      'commons_geograph_7515043',
      'pasttrack_p6a3_7755',
      'pasttrack_p6a3_7172',
      'pasttrack_p6a3_30217',
      'pasttrack_p6a3_7754',
      'pasttrack_12855_abbey_hulton_tithe',
      'pasttrack_p6a3_7175',
      'pasttrack_p6a3_16658',
      'pasttrack_p6a3_7176',
      'pasttrack_p6a3_51986',
      'pasttrack_p6a3_2967',
      'pasttrack_p6a3_33074',
      'pasttrack_p6a3_28136',
      'pasttrack_p6a3_855',
      'pasttrack_p6a3_778',
      'pasttrack_p6a3_779',
      'pasttrack_p6a3_35625',
      'thepotteries_p6a3_church_hanley_st_john_st_john_1900',
      'thepotteries_p6a3_church_hanley_st_lukes_church',
      'thepotteries_p6a3_church_hanley_st_mark_st_mark_tower',
      'thepotteries_p6a3_church_hanley_all_saints_all_saints',
      'thepotteries_p6a3_church_hanley_michaels_2000',
      'thepotteries_p6a3_church_hanley_sacred_heart_sacred_heart',
      'london_gazette_20226_st_marks_shelton_district_1843',
      'tna_ho129_371_15_st_marks_shelton_1851',
      'tna_ho129_371_3_holy_trinity_northwood_1851',
      'london_gazette_23493_milton_parish_grant_1869',
      'london_gazette_26843_milton_parish_grant_1897',
    ],
  },
  'hazelhurst-aqueduct-and-upper-caldon': {
    routeTier: 'extension',
    themeIds: ['canal', 'pottery'],
    timelineEras: ['Georgian', 'Victorian', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Leave the brick streets of Milton behind and the Caldon Canal suddenly feels like a mountain stream. Backed by Acts of Parliament between 1776 and 1802, engineers drove this cut deep into the Staffordshire Moorlands. Their prize was the rich limestone waiting at Froghall.',
      "First, boats had to climb a steep flight of five stone locks north of Milton. Stone lock chambers, a lock-keeper's cottage, and sturdy stables still cluster at the top lock. From there, the canal winds past Endon toward one of Staffordshire's cleverest pieces of Georgian engineering.",
      'At Hazelhurst, the canal splits in two. An Act of 1797 authorised a branch line to Leek, so builders carried the Leek Arm right over the main canal on the stone arches of Hazelhurst Aqueduct. Stand below the bridge and you can watch one narrowboat sail straight over another.',
      "Further down the Churnet Valley stands Cheddleton Flint Mill, where waterwheels turned wet flint-grinding pans. Inventor Thomas Benson had patented wet grinding in 1726 and 1731 to stop deadly dry flint dust from wrecking potters' lungs. Ground flint and limestone kept the whole valley humming.",
      'At the end of the line lay Froghall Wharf and the low arch of Froghall Tunnel. Old photographs from 1905 and 1910 show working boats like Ellen and Dorothy loading limestone there for the trip back to Stoke. Today walkers, heritage trains, and narrowboats share that same green valley.',
    ],
    spotToday:
      'Follow the towpath at Hazelhurst Junction to see the Leek Branch cross overhead on Hazelhurst Aqueduct, then continue down to Cheddleton Flint Mill or Froghall Basin.',
    didYouKnow:
      'In 1910, canal photographers caught two named narrowboats—Ellen and Dorothy—loading raw Staffordshire limestone right beside Froghall Wharf!',
    openQuestions: [
      {
        question:
          'How many tons of limestone left Froghall Wharf for the Potteries in a peak Victorian year?',
        clue: 'Parliamentary Acts (1776–1802) and Froghall Wharf photographs (CRT R0390, R0407, R2633) show the scale of transhipment, but surviving North Staffordshire Railway toll ledgers still await tallying. (Suggested archive: The National Archives (RAIL 532) & Staffordshire History Centre)',
      },
      {
        question:
          'What emergency masonry repairs did Hazelhurst Aqueduct need after the 2007 maintenance backlog debate?',
        clue: "A 25 April 2007 House of Commons debate raised Hazelhurst Aqueduct's maintenance arrears; comparing British Waterways inspection logs would trace the exact stonework restored. (Suggested archive: Canal & River Trust Engineering Archive & Hansard (25 April 2007))",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          '1972 archival film documenting the restoration of the Caldon Canal and its upper reaches toward Cheddleton and Froghall.',
      },
    ],
    sourceIds: [
      'ukla_w86_1797_caldon_leek_branch',
      'ukla_w86_1996_churnet_valley_order',
      'tna_w86_sp35_62_90_thomas_benson_1726',
      'tna_w86_sp36_25_99_thomas_benson_1731',
      'tna_w86_yhl_1776_caldon_act',
      'tna_w86_yhl_1783_caldon_act',
      'tna_w86_yhl_1802_caldon_act',
      'tna_w86_yhl_1802_caldon_plan',
      'tna_w86_rail532_28_churnet_valley',
      'nhle_w86_1038095',
      'nhle_w86_1038107',
      'nhle_w86_1038041',
      'nhle_w86_1021002',
      'lg_w86_15408_1153_caldon_1801',
      'lg_w86_16522_1810_endon_branch_1811',
      'lg_w86_20671_4933_churnet_1846',
      'lg_w86_24906_6302_froghall_1880',
      'hansard_w86_2007_hazelhurst_aqueduct',
      'hansard_w86_2007_caldon_restoration',
      'hansard_w86_2020_churnet_caldon',
      'hansard_w86_2022_caldon_waterways',
      'commons_w86_geograph_7935040',
      'geograph_w86_6414693',
      'geograph_w86_590299',
      'commons_w86_geograph_1731559',
      'commons_w86_geograph_6426552',
      'crt_bw192_3_1_23_1_3',
      'crt_bw192_3_1_23_1_8',
      'crt_bw110_1_16',
      'crt_bw192_3_1_23_1_2',
      'crt_bw192_3_1_23_1_4',
      'crt_bw192_3_1_23_1_7',
      'crt_bw192_3_1_23_1_5',
      'crt_bw192_3_1_23_1_9',
      'crt_bw192_3_1_23_1_6',
      'pasttrack_p6a3_30463',
      'pasttrack_p6a3_30470',
      'pasttrack_p6a3_27853',
      'pasttrack_p6a3_30528',
      'pasttrack_p6a3_49966',
      'pasttrack_p6a3_30506',
      'pasttrack_p6a3_31967',
      'pasttrack_p6a3_31972',
      'pasttrack_p6a3_30292',
      'pasttrack_p6a3_30534',
      'pasttrack_p6a3_31633',
      'pasttrack_p6a3_31639',
      'pasttrack_p6a3_30462',
      'pasttrack_p6a3_13376',
      'pasttrack_p6a3_31642',
      'pasttrack_p6a3_30452',
      'pasttrack_p6a3_30459',
      'pasttrack_p6a3_31658',
      'pasttrack_p6a3_52379',
    ],
  },
  '962-leek-road-trent-terrace': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Edwardian & WWI', 'Post-War', 'Modern'],
    tone: 'uncanny',
    paragraphs: [
      'Built around 1900 beside old Abbey Road, Trent Terrace sweeps in one unbroken line of forty-one brick bays. Twenty-one southern homes climb from 938 to 978 Leek Road. Beyond a narrow middle entry, twenty northern bays run from 980 to 1018.',
      "Count thirteen bays north from the River Trent bridge to reach 962 Leek Road. Behind the back walls once ran the Biddulph Valley coal line, shaking cups as wagons rolled past. Nearby deeds name Charles James Homer's sawmill estate, yet whether this row stood on his land stays unproven.",
      'Old records bring nine real neighbours back to life from 1911 through 1983. John and Annie Matthews lived here alongside Francis James Leese, Sam Brereton, and Frank Proctor at old number 77. Clean-air champion George James Timmis lived at 61 Trent Terrace while Lord Mayor in 1937.',
      'In the early 1950s, every front door changed number overnight. A March 1955 council booklet folded Trent Terrace and Abbey Road into one long Leek Road. Later notices pin May Billings at 964, Mary Jane Lawton at 978, and Arthur Bratt Chell at 980.',
      'That sudden shift left an eerie gap at bay thirteen. Early homes used mixed low numbers from 16 to 81. Nobody has yet proved which old number belonged to 962 Leek Road, so the house keeps its first name locked behind red brick.',
    ],
    spotToday:
      'Count thirteen bays north from the River Trent bridge along Leek Road to spot 962 beside the central passage of the 41-bay Edwardian terrace.',
    didYouKnow:
      "Clean-air pioneer George James Timmis served as Stoke-on-Trent's civic head in 1937 while living right inside this 41-bay row at old number 61!",
    openQuestions: [
      {
        question:
          "What was 962 Leek Road's exact pre-1950s Trent Terrace house number before the council renumbered the street?",
        clue: 'Inspecting the 1910–1915 Inland Revenue Valuation Office field book for Bucknall, 1950s Ward 28 electoral registers, or HM Land Registry title deeds will solve the exact bay-to-number match.',
      },
      {
        question:
          "Did Trent Terrace stand on Charles James Homer's Bucknall Saw Mills estate, and who actually built the 41-bay row around 1900?",
        clue: 'Staffordshire Record Office deed bundles for the Homer estate and Stoke-on-Trent building-plan registers have not yet been inspected in person.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'xyDcDSQwNAU',
        title: 'Mahonsters Leaflet Distribution (964 Leek Road, 2012)',
        channel: '@yell',
        matchNote:
          'Street-level 2012 clip filmed right next door at 964 Leek Road on the same Trent Terrace frontage.',
      },
      {
        kind: 'youtube',
        youtubeId: 'MwNUbswGAmA',
        title: '1051 Leek Road Virtual Viewing',
        channel: '@austerberryestateagents',
        matchNote:
          'Modern walkthrough of a neighbouring Edwardian Leek Road terrace house just north of Trent Terrace.',
      },
    ],
    sourceIds: [
      'osm_terrace',
      'epc_962',
      'epc_census_st1_6at',
      'property_964_listing',
      'stoke_archives_renumbering',
      'thepotteries_renaming',
      'tna_ir58_valuation',
      'hmlr_search_service',
      'tna_1911_census_rg14',
      'thepotteries_timmis',
      'london_gazette_1923_dutton',
      'london_gazette_1983_billings_964',
      'london_gazette_1969_lawton_978',
      'london_gazette_1967_chell_980',
      'planning_962_title_boundary_12045481873',
      'planning_962_flood_risk_zone_65366123',
      'planning_962_ward_805455',
      'staffs_ro_d4452',
      'tna_os42_7424_sj84ne',
      'tna_os42_7425_sj84ne',
      'tna_os42_18220_sj84ne',
      'tna_os42_18221_sj84ne',
      'tna_os42_18222_sj84ne',
      'tna_os75_3242_sj8947',
      'tna_cals_dcn_m36_staffs_xii_14_1900',
    ],
  },
  'hardmans-tar-works-milton-works': {
    routeTier: 'extension',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'Follow the Caldon Canal north to Milton and the potbank chimneys give way to tar stills and light metal. In November 1873, Josiah Hardman set up a tar-distilling firm here. By December 1878, he sought a patent on anthracene, a prized coal-tar chemical used in bright dyes.',
      'Hardman built his own private railway bridge across the canal. Stubby tank engines hauled black wagons straight onto the Leek railway line. After Hardman died in 1896, the firm reshaped its finances in Chancery in 1922, cutting capital from £50,000 to £29,805.',
      'Right beside the tar stills rose a bold metal plant. The British Aluminium Company formed in 1894 and built rolling mills at Milton. Early wage and purchase books from 1897 survive in city archives. In March 1936, railway engineers even measured rolling-mill shakes along the tracks.',
      "Bullers' huge porcelain factory on Norton Lane completed Milton's industrial trio. Site plans from 1951 and 1966 show rows of kilns, sagger houses, and drying stoves. They fired heavy porcelain insulators for high-voltage power lines, piling broken white shards beside the railway.",
      "Bert Bentley photographed all three plants in June 1964, just before closures changed Milton crossroads. Today Factory Bridge still spans the quiet canal. The towpath passes sites that once supplied Britain's power grid and aircraft works.",
    ],
    spotToday:
      'Cross Factory Bridge over the Caldon Canal at Milton or pause at Milton crossroads. Notice how the canal, road, and old railway embankment still squeeze together in one tight industrial pinch-point.',
    didYouKnow:
      "In March 1936, railway scientists brought vibration gauges to Milton to measure how hard British Aluminium's rolling mills shook the passing trains!",
    openQuestions: [
      {
        question:
          "What exact war contracts did British Aluminium's Milton rolling mills fulfil during 1939–1945?",
        clue: 'Local residents believed the 23 August 1942 German bomber over Bucknall was aiming for the Milton aluminium works, yet wartime Ministry of Aircraft Production contracts for Milton have not been traced.',
      },
      {
        question:
          "How many local workers were on Josiah Hardman's chemical payroll at the turn of the century?",
        clue: "Chancery file TNA J 13/9617 (1922) records capital changes, while British Aluminium's 1897–1913 wage books sit at Stoke-on-Trent City Archives (SD 2018).",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'Qyi4LJoEyBY',
        title: 'Discovering the Old Milton Junction on the Leek to Stoke-on-Trent Line',
        channel: '@HenrysAdventures (YouTube)',
        matchNote:
          "Explores the railway junction and trackbed right beside Milton's former tar, aluminium, and insulator works.",
      },
    ],
    sourceIds: [
      'london_gazette_1873_hardman_24036',
      'london_gazette_1878_hardman_24652',
      'tna_j13_9617_hardman',
      'tna_bt31_5856_41104_british_aluminium',
      'sca_sd2018_british_aluminium',
      'tna_rail792_4',
      'sro_4531_2_9_bullers',
      'crt_bw192_3_2_1_5_9',
    ],
  },
  'bentilee-ubberley-postwar-renewal': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Post-War', 'Modern'],
    tone: 'everyday',
    paragraphs: [
      'Between the wars, Stoke-on-Trent set out to clear its dampest back-to-back rows. Town plans in 1925 and clearance orders in 1935 and 1936 opened the way for hilltop estates. In Abbey Hulton, the council and the Sutton Dwellings Trust built bright homes with real gardens.',
      "After the Second World War, the pace jumped fast. A 1951 housing order at Ubberley and Hanley purchases launched one of Britain's largest post-war council estates. Thousands of families unpacked along Beverley Drive, Ubberley Road, and Dawlish Drive, trading yard privies for indoor baths.",
      'Moving onto open hills brought real growing pains too. In 1959, local MPs pressed Westminster for a sub-post office to serve Ubberley homes. In 1962, the National Coal Board signed a council deal so incoming miners could settle on the new estates.',
      "Year by year, bricks turned into real neighbourhoods. New schools, churches, pubs like The Hollybush, and Bentilee Community Centre filled the week. Red PMT and Stoniers buses hummed down Dividy Road, linking the hilltop rows back to Hanley's shops and potbanks.",
      'Even the sky cleared above the new roofs. After a 1950 air study, Smoke Control Orders in 1962 and 1966 cut coal smog across Bucknall, Ubberley, and Bentilee. When MP Robert Cant spoke on renewal years later, a whole generation had grown up under cleaner air.',
    ],
    spotToday:
      'Pass Beverley Drive and Dawlish Drive in Bentilee to see the post-war crescents and community centre. On Greasley Road in Abbey Hulton, spot the 1930s Sutton Dwellings Trust plaque.',
    didYouKnow:
      'Miners moving into the Potteries got a boost when coal bosses and Stoke-on-Trent City Council agreed in 1962 to reserve new estate homes for pit families!',
    openQuestions: [
      {
        question:
          'When did the first families officially receive house keys on Beverley Drive and Ubberley Road under the 1951 housing order?',
        clue: 'Stoke-on-Trent Housing Committee minutes and Evening Sentinel estate-opening reports from 1951–1953 will confirm the exact handover day.',
      },
      {
        question:
          'Which cleared Hanley streets sent the largest groups of neighbours together into the Sutton Dwellings Trust estate at Abbey Hulton?',
        clue: 'The Sutton Dwellings Trust Indexed Tenants Register (1934–1964) at The London Archives (ACC/2983/219) lists original household names and dates.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk',
        matchNote:
          'Remastered 1960s views around Bucknall and its eastern approaches just as Bentilee and Ubberley settled into everyday post-war life.',
      },
    ],
    sourceIds: [
      'nls_os_natgrid_10k',
      'commons_w88_geograph_4068653',
      'commons_2019_bentilee_community_centre_6212250',
      'commons_2019_the_hollybush_bentilee_6212255',
      'commons_2014_houses_off_dividy_road_4068692',
      'commons_2011_regeneration_bucknall_new_road_hanley_2455199',
      'commons_2018_allotments_by_the_caldon_canal_5748202',
      'tna_hlg55_58_stoke_air_pollution_1950',
      'tna_hlg23_29056_ubberley_housing_1951',
      'tna_hlg4_2152_stoke_planning_scheme_506_1925_1938',
      'tna_hlg23_5733_hanley_housing_order_6_1935',
      'tna_hlg47_870_hanley_clearance_area_17_1936_1937',
      'tna_hlg23_28853_nelson_place_hanley_cpo_1950',
      'tna_powe52_5_ncb_stoke_mineworker_housing_1962_1963',
      'hansard_1972_11_27_stoke_urban_renewal_cant',
      'tna_maf48_807_birches_head_allotments',
      'london_gazette_42812_smoke_control_1962',
      'london_gazette_43910_smoke_control_1966',
      'london_gazette_43994_ubberley_po_1966',
      'hansard_1959_01_21_ubberley_post_office',
      'geograph_p6a2_4068646',
      'tna_ed152_394_stoke_1944_dev_plan_1945',
      'tna_ed152_395_stoke_1944_dev_plan_1946_1956',
      'tna_ed69_618_broom_nursery_school_1957_1963',
    ],
  },
  'hanley-etruria-gasworks-and-junction': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'uncanny',
    paragraphs: [
      'Before switches lit up electric bulbs, coal gas glowed along the road. In 1864, the Hanley Gas Consumers Company pushed pipes toward Bucknall. Giant dark gasholders rose beside Etruria. Each dusk, lamplighters walked the damp streets lighting iron posts by hand.',
      "Then came electric power. On 26 July 1894, the Mayor of Hanley opened Hanley Power Station on Ridgway Road beside Hanley Park. Starting with £46,110 in funds, it grew to £93,774 and 923 users by 1905. By 1913, Hanley's central plant fed the whole six-town city.",
      "Power needed water and waste pits too. Beside the Caldon Canal, cooling towers steamed next to flint mills while new power lines spread in the 1930s. Nearby on Cromer Road, Hanley's Refuse Destructor burned town rubbish in hot brick furnaces.",
      'All that coal came with a choking price. Smog hung so thick across Hanley and Bucknall that officials wrote to Health Minister Aneurin Bevan in 1950. In May 1958, Parliament put smoking potbank kilns under strict clean-air inspectors.',
      'Smoke Control Orders in 1962 and 1966 banned raw coal smoke across Northwood and Bucknall. By the mid-1970s, the old 1894 power station and Cromer Road Destructor had closed. Blue skies returned where yellow winter fog once hid whole streets.',
    ],
    spotToday:
      'Look beside Hanley Park along Ridgway Road and the Caldon Canal, or across the A53 at Etruria where huge Victorian gasworks and generating stations once dominated the skyline.',
    didYouKnow:
      "By 1913, Stoke-on-Trent Town Council had to merge all six towns' electricity accounts because Hanley's central station was generating power for the entire city!",
    openQuestions: [
      {
        question:
          'Did Cromer Road Refuse Destructor ever generate steam power for nearby municipal workshops or street lights?',
        clue: "Bert Bentley photographed Cromer Road Destructor in October 1964 (Past Track 38983), but Hanley Borough's early twentieth-century destructor engineering logs remain unexamined at Stoke City Archives.",
      },
      {
        question:
          'Which exact streets in Bucknall were the first to switch from coal gas to electric street lighting?',
        clue: 'Electricity order files (TNA POWE 12/135 and POWE 12/411) and North West Midlands JEA wayleaves (SRO D5457/B/2/9) map the main feeders.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote: "Shows Stoke-on-Trent's skyline during the exact 1960s Clean Air transition.",
      },
    ],
    sourceIds: [
      'pasttrack_6657',
      'ia_electrical_review_1894_07_27_hanley_opening',
      'ia_municipal_year_book_1897_hanley_electricity',
      'ia_municipal_year_book_1907_hanley_electricity',
      'bfa_epw042670',
      'pasttrack_38983',
      'london_gazette_34415_nwmjea_1937',
    ],
  },

  'corridor-nonconformist-chapels': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII'],
    tone: 'uplifting',
    paragraphs: [
      "In April 1772, a carpenter's son named Hugh Bourne was born at Ford Hayes Farm east of Bucknall. Baptised at St Mary's, he grew up to co-found Primitive Methodism. His open-air preaching spoke straight to miners and potters and sparked a wave of chapel building.",
      "In Hanley, Bethesda Chapel rose on Albion Street in 1819 on a grand scale. Locals soon nicknamed it the Cathedral of the Potteries. Early birth books also trace Hanley Tabernacle, Hope Chapel in Shelton, and Stoke Wesley Chapel, all built from workers' weekly coins.",
      "On one Sunday in March 1851, national church counts froze that boom in ink. Bethesda packed 632 morning and 760 evening worshippers into its sweeping seats. Hanley Tabernacle drew 560, Eastwood Vale logged 196, and Bucknall's own 1821 chapel stood nearby.",
      "Across Stoke-upon-Trent, official counts listed 40,723 seats for 84,027 townspeople. Methodists, Baptists, Independents, and Quakers on Thomas Street all sang within earshot of each other. Even Hanley's Secular Club found a strong local voice from 1884 onward.",
      "After the 1929 Methodist union and post-war clearance, smaller chapels on Ruxley Road and Cauldon Road shut their doors. Yet Bethesda's clean stone front still commands Albion Street. Bucknall's chapel roots show how working people built pride with their own hands.",
    ],
    spotToday:
      'Stand outside Bethesda Methodist Chapel on Albion Street in Hanley to admire its restored portico. Along Werrington Road and Ruxley Road in Bucknall, local chapels anchored Sunday life.',
    didYouKnow:
      'In 1851, Stoke-upon-Trent had more than forty thousand chapel and church seats — enough for nearly half the entire town to sit down at once!',
    openQuestions: [
      {
        question:
          'What happened to the interior galleries and memorial tablets of Eastwood Vale Methodist New Connexion Chapel after post-war clearance?',
        clue: 'Hanley Circuit chapel closure files at Staffordshire Record Office may record its demolition date and where its memorial plaques were moved.',
      },
      {
        question: 'Was Hugh Bourne born on 3 April or 7 April 1772 at Ford Hayes Farmhouse?',
        clue: "John Petty's 1860 history gives 7 April while later biographies cite 3 April; comparing St Mary's Bucknall baptism entries with Bourne family papers may settle the date.",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          '1960 documentary capturing Hanley’s streets and chapels just before the 1965–1971 wave of Methodist chapel closures.',
      },
    ],
    sourceIds: [
      'tna_rg4_1871_hanley_tabernacle_1786_1816',
      'tna_rg4_2881_hanley_independent_1816_1837',
      'tna_rg4_3199_bethesda_shelton_1797_1820',
      'tna_rg4_2724_bethesda_shelton_1803_1837',
      'tna_rg4_2723_hope_chapel_shelton_1809_1837',
      'tna_rg4_3091_stoke_wesley_chapel_1813_1837',
      'tna_ho129_371_4_hanley_tabernacle_1851',
      'tna_ho129_371_5_hanley_wesleyan_1851',
      'tna_ho129_371_7_hanley_new_street_baptist_1851',
      'tna_ho129_371_18_bethesda_shelton_1851',
      'tna_ho129_371_19_eastwood_vale_mnc_1851',
      'tna_ho129_371_20_brunswick_presbyterian_shelton_1851',
      'tna_ho129_371_21_hope_chapel_shelton_1851',
      'tna_ho129_371_35_friends_meeting_thomas_st_1851',
      'tna_ho129_371_41_bucknall_mnc_1851',
      'tna_c54_9941_11_hanley_methodists_1820',
      'tna_c54_9953_2_hanley_particular_baptists_1820',
      'tna_c54_10321_5_shelton_independents_1825',
      'tna_c54_13799_2_shelton_mnc_1849',
      'tna_c54_17147_4_hanley_primitive_methodists_1870',
      'tna_c54_17380_35_hanley_congregationalists_1872',
      'london_gazette_1837_hanley_tabernacle_19527',
      'london_gazette_1837_bethesda_shelton_19542',
      'london_gazette_1932_abbey_hulton_pm_33791',
      'london_gazette_1932_hanley_clifford_st_baptist_33791',
      'london_gazette_1965_ebenezer_bucknall_43699',
      'london_gazette_1968_townsend_bucknall_44645',
      'london_gazette_1971_cauldon_road_hanley_45377',
      'ia_1851_religious_worship_census_blue_book_1853',
      'ia_jubilee_methodist_new_connexion_1848',
      'ia_petty_history_primitive_methodist_1864',
      'ukla_1855_places_of_worship_registration_act',
      'ukla_1929_methodist_church_union_act',
      'geograph_p6a2_2449065',
      'pasttrack_p6a3_6601',
      'pasttrack_21120',
      'pasttrack_p6a3_6600',
      'pasttrack_p6a3_38280',
      'pasttrack_p6a3_38287',
      'pasttrack_p6a3_6651',
      'pasttrack_p6a3_33636',
      'pasttrack_p6a3_38272',
      'pasttrack_p6a3_38336',
      'pasttrack_p6a3_35740',
      'pasttrack_p6a3_38380',
      'pasttrack_p6a3_35339',
      'thepotteries_p6a3_church_hanley_beth_mission_trowel',
      'thepotteries_p6a3_church_hanley_bedford_bedford',
      'thepotteries_p6a3_church_hanley_high_st_meth_1926',
      'thepotteries_p6a3_church_hanley_providence_methodist',
      'thepotteries_p6a3_church_hanley_bethesda_bethesda_front',
      'thepotteries_p6a3_church_hanley_elim_elim',
      'thepotteries_p6a3_church_hanley_bethel_photo_2010',
      'thepotteries_p6a3_church_hanley_trinity_meth_wesleyan',
      'thepotteries_p6a3_church_hanley_tabernacle_tabernacle',
      'thepotteries_p6a3_streets_hanley_bethesda_rd_index_view',
      'tna_bt31_31011_19926_hanley_secular_club_1884_1948',
      'london_gazette_21981_st_marks_shelton_burials_1857',
    ],
  },
  'corridor-home-front-civil-defence': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Edwardian & WWI', 'Interwar & WWII'],
    tone: 'uncanny',
    paragraphs: [
      'High on the ridge above Bucknall, off Ash Bank Road in Werrington parish, stands Ash Hall. Local potter Job Meigh built the stone mansion around 1841 to show off his wealth. By 1929, guests were dining there as a smart country golf hotel.',
      'Then, on 12 November 1940, the war changed the house overnight. Bombs were falling near Kent, so the Cassel Hospital for Functional Nervous Disorders packed up and moved north. Its wartime address simply read Ash Hall, Bucknall, telephone Ash Bank 215.',
      'This was nothing like the brick fever wards over on Eaves Lane, and nothing like a locked Victorian asylum. Between thirty and thirty-four patients stayed in the mansion at a time, with ninety going home in 1941 alone. They tended flower beds, dug vegetable plots, and built things in a craft workshop.',
      "Evenings inside the old mansion had an almost dreamlike calm. Patients borrowed books from the library, watched weekly cinema shows, danced country reels, and joined women's Keep Fit classes. From the drive outside, it must have looked like a quiet country retreat.",
      'Yet behind those polite routines sat the sharp edge of 1940s psychiatry. Doctors C. H. Rogerson and Berta Andratschke tested early electric shock treatment there, reviewing its results in 1944. Alongside them worked T. F. Main, who later reshaped British mental health care before the hospital left Ash Hall in late 1947.',
    ],
    spotToday:
      'Head up Ash Bank Road into Werrington parish to see the stone lodge and approach to Ash Hall overlooking the Trent valley. Keep it distinct from the former Bucknall Hospital fever wards down on Eaves Lane.',
    didYouKnow:
      'Before wartime doctors moved in, Ash Hall was a luxury golf hotel whose 1929 dinner menu still survives at Keele University!',
    openQuestions: [
      {
        question: 'Did Bucknall villagers mix with the evacuated Cassel patients during the war?',
        clue: 'The hospital ran weekly cinema nights, gardens, and country dancing at Ash Hall from 1940 to 1947; wartime editions of the Evening Sentinel may record local concerts or Red Cross visits. (Suggested archive: Stoke-on-Trent City Archives (Evening Sentinel, 1940–1947))',
      },
      {
        question:
          "What happened to the patients' workshop and gardens after the hospital moved to London in December 1947?",
        clue: 'Comparing the 1946–1948 Cassel archive at the Planned Environment Therapy Archive with post-war estate photos could trace how the house changed back. (Suggested archive: Planned Environment Therapy Archive (Cassel Hospital, 1946–1948))',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Inside the Hanley archive that preserves wartime civil defence maps, rationing notices, and local Air Raid Precautions files.',
      },
    ],
    sourceIds: [
      'tna_ho207_1142_staffs_wardens_posts_1944_1950',
      'tna_work28_178_campbell_place_tunnel_1952',
      'tna_work28_179_clough_street_footpath_1952_1953',
      'tna_ed134_186_stoke_lea_evacuation_1940_1944',
      'tna_ed66_137_stoke_nursery_evacuation_1942',
      'tna_wo199_3365_13th_bn_north_staffs_home_guard_1940_1945',
      'tna_supp5_1212_rof_swynnerton_accident_1944',
      'tna_maf32_606_117_stoke_farm_survey_1941_1943',
      'tna_hlg82_21_stoke_area_report_1943',
      'tna_lab2_477_t10590_1919_wolfe_hanley',
      'london_gazette_1916_staffs_liquor_control_29552',
      'london_gazette_1941_lockett_arp_35184',
      'london_gazette_1942_civil_defence_35460',
      'london_gazette_1942_singleton_bem_35843',
      'london_gazette_1943_calderbank_transport_36312',
      'hansard_1918_02_19_wwi_civilian_clerks_tribunal',
      'hansard_1918_03_12_ubberley_food_control_hanley',
      'hansard_1918_07_31_fuel_lighting_order_hanley',
      'hansard_1939_09_21_stoke_wartime_finance',
      'hansard_1939_10_31_stoke_petrol_rationing',
      'hansard_1940_03_11_fire_helper_compensation_stoke',
      'hansard_1940_04_11_evacuated_children_stoke',
      'hansard_1941_07_29_morrey_air_raid_injury',
      'hansard_1943_02_23_british_restaurants_stoke',
      'hansard_1944_03_15_stoke_wartime_housing_defence',
      'ia_wellcome_b30139326_stoke_moh_1914',
      'ia_wellcome_b30139351_stoke_moh_1917',
      'ia_wellcome_b3029907x_cassel_hospital_1940',
      'ia_wellcome_b3013951x_stoke_moh_1940',
      'ia_wellcome_b30139521_stoke_moh_1941',
      'ia_wellcome_b30139533_stoke_moh_1942',
      'ia_wellcome_b31684993_haywood_hospital_1940',
      'ia_okw_1941_industriestadt_hanley_bb16',
      'ia_okw_1942_stadtplan_stoke_on_trent',
      'tna_mh114_4882_hanley_home_guard_1942_1944',
      'sro_d421_2_6_staffs_wvs_mar_1940',
      'sro_d421_2_7_staffs_wvs_nov_1940',
      'sro_d421_2_9_staffs_wvs_1940',
      'sro_d421_2_12_staffs_wvs_jul_1941',
      'sro_d1002_staffs_wla_1939_1943',
      'hansard_1916_07_25_stoke_tribunal_halliwell',
      'hansard_1916_08_02_stoke_tribunal_thompson',
    ],
  },
  'corridor-post-office-savings-building-societies': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'Every letter, wire, and sixpence in a savings book crossed a local post desk. Old postal lists show offices spreading from Hanley in 1856 to Northwood by 1875. By 1881, Bucknall village ran its own Money Order and Savings Bank desk. A wire line soon joined it.',
      'In Hanley, growing mail and phone calls needed larger rooms. A grand new Hanley Post Office opened in October 1906. Phone staff joined Post Office service by 1912. In 1928, Hanley moved over to dial phone lines.',
      "Behind those desks ran a steady habit of thrift. Wartime drives in 1917 and a 1966 Joiners Square push urged every home to save. Along Holdcroft Road and Bucknall Road, small post shops handled stamps, pensions, and children's penny books.",
      'Bigger dreams — buying a brick house outright — belonged to local building clubs. Hanley and Shelton Provident began in 1841. Next came Stoke-on-Trent Permanent in 1853 and Hanley Economic in 1913, turning weekly savings into home loans. Starr-Bowkett clubs even drew lots for zero-interest loans.',
      "In time, small local clubs joined wider names. That 1853 club merged with Britannia in 1980. Hanley Economic won trustee rank in 1959 and still trades today. On Leek Road, Royal Mail's sorting office kept that old post lifeline running into the 1990s.",
    ],
    spotToday:
      'Notice the ornate Edwardian Telephone Buildings in central Hanley or pass Holdcroft Road in Bucknall, where twentieth-century corner shops and sub-post counters kept neighbourhood finances ticking.',
    didYouKnow:
      'Victorian Starr-Bowkett building societies in Hanley used regular prize ballots to pick which member won the next interest-free loan to buy a house!',
    openQuestions: [
      {
        question:
          'Which exact building in Bucknall village housed the 1881 Money Order and Savings Bank office and the 1902 Telegraph counter?',
        clue: "Checking 1881–1904 Kelly's Directories alongside Post Office Archive appointment books should identify the sub-postmaster and exact shopfront.",
      },
      {
        question:
          'How many Bucknall and Northwood households held early mortgage accounts with Hanley Economic Building Society after its 1913 founding?',
        clue: 'Surviving annual returns in the Registry of Friendly Societies (TNA FS series) record aggregate membership and mortgage totals awaiting transcription.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk',
        matchNote:
          'Remastered 1960s street scenes of Bucknall’s everyday shops, sub-post office corridor, and neighbouring terraces.',
      },
    ],
    sourceIds: [
      'tna_t1_13371_hanley_post_office_1883',
      'tna_work13_181_hanley_post_office_1904',
      'tna_copy1_502_443_hanley_post_office_opening_1906',
      'tna_t1_11452_16048_hanley_telephone_exchange_1912',
      'sro_3399_parcel_27_hanley_telephone_exchange',
      'tna_nsc25_511_joiners_square_savings_1966',
      'tna_ndo20_46_newcastle_savings_bank_1917_1918',
      'tna_fs6_196_4staff_hanley_shelton_provident_1841_1850',
      'tna_fs6_199_126staff_hanley_169th_starr_bowkett_1850_1872',
      'tna_fs6_198_65staff_stoke_permanent_bs_1853_1872',
      'tna_fs13_118_north_staffs_50_benefit_bs_1850_1924',
      'tna_fs14_145_hanley_economic_bs_1913_1950',
      'tna_fs14_626_hanley_economic_bs_1951_1960',
      'tna_fs14_1028_hanley_economic_bs_1961_1970',
      'tna_fs14_1416_hanley_economic_bs_1971_1980',
      'tna_fs14_449_north_staffs_perm_economic_bs_1913_1950',
      'tna_fs14_726_north_staffs_perm_economic_bs_1951_1955',
      'tna_fs14_310_stoke_permanent_bs_1913_1950',
      'tna_bt31_32935_230079_hanley_trust_ltd_1928_1948',
      'london_gazette_1895_second_hanley_starr_bowkett_26686',
      'london_gazette_1955_north_staffs_bs_transfer_40618',
      'edinburgh_gazette_1959_hanley_economic_trustee_17726',
      'london_gazette_1971_tunstall_bs_transfer_45343',
      'london_gazette_1980_stoke_permanent_britannia_48293',
      'hansard_1899_07_27_hanley_post_office',
      'hansard_1905_04_05_hanley_telegraph_staff',
      'hansard_1909_08_30_national_telephone_stoke',
      'hansard_1911_08_01_telephone_staff_stoke_district',
      'hansard_1914_03_17_post_office_wages_stoke',
      'hansard_1914_03_30_hanley_post_office',
      'hansard_1914_05_18_girl_probation_class_hanley',
      'hansard_1928_03_20_hanley_telephone_operators',
      'hansard_1959_05_12_new_central_post_office_stoke',
      'ia_gpo_british_postal_guide_1856_may',
      'ia_gpo_british_postal_guide_1868',
      'ia_gpo_british_postal_guide_1875',
      'ia_gpo_post_office_guide_1881',
      'ia_gpo_post_office_guide_1902',
      'ia_gpo_post_office_guide_1911',
      'hansard_1959_06_15_harriet_slater_coop_penny_banks',
      'tna_fs8_12_378b_burslem_coop_1852_1863',
      'london_gazette_48971_north_staffs_coop_dairy_1982',
    ],
  },
  'shelton-bar-ironworks-and-corridor-industry': {
    routeTier: 'extension',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'dramatic',
    paragraphs: [
      'Looking west from Hanley toward Etruria Staircase Lock, nobody could miss Shelton Bar. Samuel Griffiths drew its smoking blast furnaces in 1873, right beside the Trent and Mersey Canal. By 1891, it became the Shelton Iron, Steel and Coal Company, feeding furnaces straight from local pits.',
      'At night, tipping red-hot slag lit the whole sky bright orange. Workers laid branch rails in 1906 and wired up electric power for pits and mills by 1912. Inside the bays, steam engines shunted glowing steel billets through clouds of hiss and steam.',
      'In February 1951, the state took over Shelton Iron, Steel and Coal. For twenty more years, thousands of local homes relied on its blast furnaces and steel plant. Then British Steel laid plans to end steelmaking in the valley.',
      "Workers fought back hard. In April 1972, MPs voiced North Staffordshire's anger in Parliament. The February 1975 Beswick Review left Shelton's fate on a knife-edge. Despite big marches and strong local backing, the blast furnaces fell cold and came down in the late 1970s.",
      "The rolling mill held on for two more decades. It rolled brought-in steel until its final farewell in April 2000. Today, green slopes and Etruria's staircase lock sit quietly below the trig point where red skies once glowed.",
    ],
    spotToday:
      'Stand beside Etruria Staircase Lock where the Caldon Canal meets the Trent and Mersey. Or climb to the Shelton Bar trig point overlooking the green valley where blast furnaces stood.',
    didYouKnow:
      "Long after Shelton's blast furnaces closed, a classic Bagnall steam locomotive named 'Hawarden' kept shunting steel billets in the rolling mill right up to April 2000!",
    openQuestions: [
      {
        question:
          'How many Bucknall and Abbey Hulton residents commuted down to Shelton Bar before the 1970s steelmaking closure?',
        clue: 'National Coal Board and British Steel valuation files (TNA COAL 36/91-92 and TS 74/384) record corporate assets, but post-war worker address rolls have not yet been published.',
      },
      {
        question:
          "Which technical innovations did Shelton's 1912 colliery and ironworks electrification introduce first in North Staffordshire?",
        clue: "The Colliery Guardian (Vols. 104 and 114, 1912) published detailed engineering features on Shelton's power plant that invite a closer technical comparison with Hanley Power Station.",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          "Shows Shelton Bar's dramatic skyline and heavy industry at the height of post-war steel production.",
      },
    ],
    sourceIds: [
      'commons_1873_etruria1',
      'tna_c16_1065_s14a_shelton_bar_iron_1875',
      'ia_colliery_guardian_v104_1912_shelton_electrification',
      'pasttrack_p6a3_21982',
      'flickr_2653689860',
      'flickr_50116307602',
      'commons_2019_shelton_bar_trigpoint_geograph_o',
      'smg_co8028835',
      'smg_co8828941',
    ],
  },
  'corridor-policing-courts-and-elections': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'How do you police six fast-growing towns? Early canal crimes exposed weak parish constables, so Parliament passed an Act in 1839 naming a paid magistrate. In May 1845, Hanley gained its own coroner district under William Harding, whose 1851 pit-inquest letters survive.',
      "Hanley soon won strong civic powers of its own. The borough gained Quarter Sessions by 1880 and chose pottery boss William Woodall as its first MP in 1885. By 1910, voters backed miners' leader Enoch Edwards, showing the rising voice of the pits.",
      'That same year, the Six Towns joined into one borough of Stoke-on-Trent. Hanley Borough Police merged with county officers into one city force. Wartime tensions tested them hard, sparking a 1917 Commons clash over policing a rally at Victoria Hall.',
      'Three years later, a quiet shift took place on the bench. On 27 September 1920, Lucy Wedgwood was sworn in as a woman Justice of the Peace. Her Hanley Police Court Diary through 1924 logs daily cases with sharp eyes and warmth.',
      "Voting maps and court laws kept shifting through the 1918 and 1948 reforms and the 1945 Justice Act. From Fenton's stone court house to Hanley Town Hall and Finney Gardens, local law took shape case by case.",
    ],
    spotToday:
      "See the classical stone front of Fenton Town Hall and Magistrates' Court on Albert Square. In Hanley, the old Town Hall on Albion Street still recalls borough justice.",
    didYouKnow:
      "Sworn in as a magistrate in September 1920, Lucy Wedgwood kept a private four-year court diary. It offers a rare woman's-eye view of 1920s justice!",
    openQuestions: [
      {
        question:
          "Do any entries in Lucy Wedgwood's 1920–1924 Hanley Police Court Diary record cases involving Bucknall or Abbey Road residents?",
        clue: 'The original manuscript diary survives at Staffordshire Record Office and awaits full street-by-street indexing.',
      },
      {
        question:
          "How did Hanley's 1882–1898 licensing justices handle applications from new roadside beerhouses along the Bucknall corridor?",
        clue: "Hanley's surviving licensing justices minute book at Stoke-on-Trent City Archives holds the full annual brewster-sessions decisions.",
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Inside the archive strongroom holding Stoke-on-Trent Borough Police ledgers and municipal court records.',
      },
    ],
    sourceIds: [
      'tna_ho64_7_48_hanley_canal_murder_1837',
      'tna_ho45_3601_harding_coroner_mines_1851',
      'tna_ts25_1675_stipendiary_justices_1870',
      'tna_ho45_9569_76574_hanley_quarter_sessions_1878_1880',
      'tna_yhc_cl_jo_10_185_41_hanley_polling_1896',
      'tna_ho45_10590_184418_stoke_borough_police_1909_1919',
      'tna_yhc_cl_jo_10_245_169_stoke_polling_1913',
      'tna_ho45_24713_stoke_police_strength_1929_1940',
      'tna_ho45_19858_stipendiary_justice_bill_1944_1945',
      'tna_af1_258_stoke_boundary_commission_1953_1954',
      'tna_lco2_7730_potteries_stipendiary_magistracy_1959_1965',
      'sro_q_rua_7_stipendiary_justice_accounts_1863',
      'sro_d3612_8_2_2_hanley_licensing_minutes_1882_1898',
      'sro_d4347_b_3_46_lucy_wedgwood_police_court_diary_1920_1924',
      'sca_c_pc_14_stoke_borough_police_1885_1968',
      'london_gazette_1838_staffs_polling_places_19587',
      'london_gazette_1845_hanley_coroner_district_20471',
      'london_gazette_1847_staffs_polling_places_20796',
      'london_gazette_1870_hanley_magistracy_23612',
      'london_gazette_1885_hanley_mp_woodall_25541',
      'london_gazette_1897_hanley_chief_constable_26876',
      'london_gazette_1910_hanley_mp_edwards_28338',
      'london_gazette_1951_stoke_chief_constable_39104',
      'ukla_1839_potteries_stipendiary_justice_act',
      'ukla_1918_representation_of_the_people_act',
      'ukla_1945_potteries_stipendiary_justice_act',
      'ukla_1948_representation_of_the_people_act',
      'hansard_1879_05_09_hanley_criminal_law',
      'hansard_1880_03_05_hanley_martin_leonard',
      'hansard_1887_05_19_hanley_magistracy',
      'hansard_1917_12_10_hanley_prohibited_meeting',
      'hansard_1959_02_19_civil_defence_policy',
      'ia_representation_of_people_act_1918_mayer',
      'ia_collections_history_staffs_1917_1918',
      'ia_collections_history_staffs_vol3_1919',
      'mace_1966_midlands_news_10031966_lord_mayor_stok',
      'mace_1974_atv_today_21051974_shortage_statues_st',
      'mace_1965_midlands_news_30061965_princess_margar',
      'mace_1968_meet_mayor_10111968_stoke_trent',
    ],
  },
  'corridor-friendly-societies-unions-whitley-council': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Interwar & WWII'],
    tone: 'dramatic',
    paragraphs: [
      "Before the welfare state, losing a week's wages could push a family toward the parish workhouse. Along this valley, which side of a brook you slept on decided your fate. Bucknall belonged to Stoke's union, Milton looked north to Leek, and Abbey Hulton answered to Wolstanton and Burslem.",
      'Those stone workhouses cast a grim pall across every terrace. In 1836, Wolstanton overseers begged for a separate house, but officials refused. By June 1838, one stark return listed 124 able-bodied paupers in their care, while the Leek union rose on Ashbourne Road.',
      'To stay clear of the workhouse gates, workers pooled pennies in friendly societies and loan clubs. From the 1850s onward, Northwood, Shelton, and Bucknall families joined the Oddfellows, Ancient Shepherds, and provident clubs. Sick pay and funeral grants kept pride alive when pots went unsold.',
      'In the potbanks and pits, solidarity turned fierce. Trade societies grew among flat pressers, mould makers, and miners. Between March and May 1900, twenty thousand earthenware workers walked out, losing 640,000 working days in a bitter fight over pay.',
      "Out of that pain came a national first. After the 1912 coal strike and wartime talks, pottery became Britain's first industry to launch a National Joint Industrial Whitley Council in 1918. Even through the grim 1926 coal lock-out, workers proved that collective voice could beat the workhouse threat.",
    ],
    spotToday:
      'Visit Northwood Parish Hall off Keelings Road, where community meetings have echoed for generations. Up in Leek, the old union workhouse still stands in stone on Ashbourne Road as Staffordshire Moorlands Hospital.',
    didYouKnow:
      'Pottery bosses and union leaders sat down together in 1918 to create a peace-making council that became the model for British workplaces!',
    openQuestions: [
      {
        question:
          'Which Bucknall and Abbey Road pottery workers drew strike pay during the 640,000-day 1900 Potteries Earthenware Strike?',
        clue: 'National Society of Pottery Workers branch ledgers at Staffordshire Record Office and Hanley union halls may preserve local strike-pay rolls.',
      },
      {
        question:
          'How many Abbey Hulton and Milton families entered the Chell and Leek workhouses during the 1842 coalfield slump?',
        clue: 'Poor Law Union admission registers at Staffordshire Record Office, checked against the 1838 pauper returns, would reveal valley-level hardship.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures the working-class potbank neighbourhoods where friendly societies, unions, and workingmen’s clubs anchored daily solidarity.',
      },
    ],
    sourceIds: [
      'sro_qrsl_26_northwood_loan_society',
      'tna_fs9_15_2278_northwood_loan_society_1864_1865',
      'tna_fs9_6_530_potteries_loan_society_shelton_1852_1854',
      'tna_fs9_7_683_staffs_economic_loan_hanley_1854_1859',
      'tna_fs8_11_332_potteries_industrial_coop_1850_1863',
      'tna_fs8_29_1426_staffs_coop_printing_1854_1871',
      'tna_fs7_3_110_potteries_flat_pressers_1873',
      'tna_fs7_4_148_potteries_mould_makers_1873_1874',
      'tna_fs7_6_241_north_staffs_western_miners_1876_1877',
      'tna_fs7_26_1253_potteries_cratemakers_1900_1902',
      'tna_fs12_196_north_staffs_colliery_overmen_1912_1950',
      'tna_fs12_214_national_society_pottery_workers_1914_1919',
      'tna_fs12_213_national_society_pottery_workers_1920_1950',
      'tna_fs15_617_earl_talbot_lodge_staffs_1856_1914',
      'tna_fs16_63_north_staffs_provident_friendly_1927_1950',
      'tna_lab2_139_ic2887_potteries_arbitration_1916',
      'tna_lab2_452_ir277_pottery_jic_whitley_1921',
      'tna_lab83_1692_pottery_north_staffs_1919_1926',
      'london_gazette_1899_oddfellows_bucknall_road_27055',
      'london_gazette_1901_shelton_hanley_friendly_27297',
      'london_gazette_1905_lichfield_st_hanley_society_27788',
      'london_gazette_1912_mollart_st_hanley_society_28599',
      'london_gazette_1913_lichfield_st_hanley_society_28698',
      'london_gazette_1922_derwent_st_hanley_society_32645',
      'london_gazette_1926_mollart_st_hanley_society_33208',
      'hansard_1843_03_28_outbreak_north_magistrates',
      'hansard_1912_03_26_coal_mines_minimum_wage_north_staffs',
      'hansard_1912_03_27_staffs_potteries_water_labour',
      'hansard_1918_04_23_pottery_first_whitley_council',
      'hansard_1926_07_05_coal_mines_bill_north_staffs',
      'hansard_1934_02_23_industrial_councils_bill_pottery',
      'ia_board_of_trade_1913_strikes_lockouts_cu31924091712293',
      'ia_board_of_trade_1911_trade_union_benefits_b32178013',
      'ia_board_of_trade_trade_unions_report',
      'ia_royal_commission_labour_1892_group_a',
      'ia_mines_eight_hours_bill_1893_labour_digest',
      'tna_fs8_8_252_hanley_equitable_pioneers_1859_1863',
      'tna_bt31_9266_68856_hanley_wmc_glass_st_1900_1916',
      'london_gazette_56345_bucknall_wmc_2001',
      'london_gazette_43616_abbey_hulton_wmc_1965',
      'ia_hall_1912_our_fifty_years_ciu_hanley',
      'tna_mh12_11297_leek_union_1834_1839',
      'tna_mh14_19_leek_workhouse_plans',
      'tna_mh13_229_150_leek_mortality_1858',
      'tna_mh12_11196_wolstanton_burslem_union',
      'tna_mh12_11196_7_wolstanton_1836',
      'tna_mh12_11196_54_wolstanton_1838',
      'london_gazette_1889_leek_union_25996',
      'london_gazette_1874_wolstanton_union_24141',
      'london_gazette_1879_wolstanton_highway_24733',
      'london_gazette_1884_wolstanton_union_25382',
      'he_listed_1268665',
      'commons_geograph_1842141',
      'commons_geograph_5326111',
      'tna_mh13_84_181_stamer_shelton_1860',
      'tna_ho45_10305_119620_hanley_burials_1904',
    ],
  },
  'bucknall-farms-allotments-charities': {
    routeTier: 'extension',
    themeIds: ['village'],
    timelineEras: ['Tudor & Stuart', 'Georgian', 'Interwar & WWII', 'Post-War'],
    tone: 'eerie',
    paragraphs: [
      'It is easy to forget that Bucknall and Milton were once a patchwork of stone farmhouses and cow pastures. Crown court witnesses in 1634 and 1636 named working holdings at The Eeves, Brookhouse Farm, and Eaves Farms. Those quiet lanes carried hay carts long before buses or coal trains arrived.',
      "In May 1845, surveyors drew every hedge and meadow of Bucknall and Bagnall onto a giant sheet nearly six feet wide. The map showed ancient steadings like Jack Hayes Farmhouse on the Milton border and William Ridgway's mill pool. Every single field had a name, a tenant, and a yearly church tax.",
      'Down near Causley Brook stood eighteenth-century Pool House Farm. Even as factories and railway sidings crept right up to its yard, the farmhouse stayed oddly cut off from the modern city. It did not receive mains water, electricity, or a telephone until 1956.',
      'Piece by piece, the city swallowed the meadows. In 1925, Stoke-on-Trent planned to buy thirty-nine acres of farmland to build the new Abbey Hulton housing estate. Brick avenues replaced grazing fields, leaving only old farm names on street signs.',
      'Yet when the Second World War broke out, the soil was needed all over again. In December 1940, farmer Thomas Shortland of Grove Farm leased land at Water Street for Dig-for-Victory allotments. Families who had watched their green fields vanish picked up spades to grow food in the shadows of the kilns.',
    ],
    spotToday:
      'Head out along Jack Hayes Lane near Milton or Eaves Lane above Bucknall. Between the modern rooftops, you can still spot old stone farm walls and narrow hedged fields that escaped the builders.',
    didYouKnow:
      'The surviving 1845 Bucknall and Bagnall township field map is a massive hand-drawn sheet measuring 42 by 66 inches!',
    openQuestions: [
      {
        question:
          'Why does a 2020 bridleway dossier date the Bucknall tithe map to 1850 when the original sheet is dated May 1845?',
        clue: "Staffordshire County Council's January 2025 CROW Panel pack notes an unresolved 1845 versus 1850 date clash against the digitised map (SRO B/A/15/62 / Past Track 42601). (Suggested archive: Staffordshire History Centre (SRO B/A/15/62 & B/A/15/420))",
      },
      {
        question:
          'Which Bucknall families worked the wartime Dig-for-Victory plots leased in December 1940?',
        clue: 'The Water Street allotment lease (SRO D4452/4/12/21) names landlord Thomas Shortland of Grove Farm, but plot-holder lists remain unindexed in Stoke-on-Trent wartime committee minutes. (Suggested archive: Staffordshire History Centre (D4452/4/12/21) & Stoke City Archives)',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'csTu0OtPNrM',
        title: 'Bucknall Park & Abbey Hulton Flyby — Part 1',
        channel: 'FLYBYPHIL',
        matchNote:
          'Aerial flight over the surviving green slopes and former farmland transformed into Bucknall Park and the Abbey Hulton estate.',
      },
    ],
    sourceIds: [
      'tna_e134_10chas1_east35_eeves_bucknall_1634',
      'tna_e134_11chas1_hil5_brookhouse_eaves_1636',
      'dro_d231m_e5086_lees_bucknall_eaves_1710',
      'sro_d3272_5_10_2_5_bucknall_hanley_farms_1783',
      'sro_d3272_5_20_2_50_bucknall_near_yeld_1859',
      'sca_sd1256_fpp7_834_bucknall_mill_auction_1834',
      'sca_sd1256_fl2_829_brownfields_bentilee_1829',
      'sro_d5226_43_holly_greave_farm_bentilee_1873',
      'tna_ir23_79_42_hulton_abbey_land_tax_1798',
      'tna_ir29_32_57_caverswall_tithe_apportionment_1840',
      'tna_ir30_32_57_caverswall_tithe_map_1841',
      'tna_ir18_9504_stoke_upon_trent_tithe_file',
      'tna_maf14_28_826_bagnall_glebe_exchange_1859',
      'tna_maf11_156_6160_stoke_land_exchange_1889',
      'tna_maf32_584_102_bagnall_farm_survey_1941',
      'tna_maf32_588_21_caverswall_farm_survey_1941',
      'tna_maf32_602_114_norton_farm_survey_1941',
      'tna_maf35_1000_fenton_manor_farm_fluorosis_1952',
      'ia_pitt_1794_general_view_agriculture_staffs',
      'ia_meigh_1919_ash_hall_correspondence',
      'london_gazette_1902_bucknall_caverswall_27504',
      'london_gazette_1845_northwood_20499',
      'hansard_1925_06_29_abbey_hulton_housing_39_acres',
      'hansard_1937_03_18_allotments_ellis_smith',
      'sro_d5569_1_81_normacot_allotments_1920',
      'sro_d4452_4_12_21_water_st_allotments_1940',
      'tna_maf239_101_stoke_smallholdings_1950',
      'tna_maf48_849_druberry_lane_allotments_cpo_1964',
      'tna_hlg111_3404_wood_farm_meir_cpo_1954',
      'london_gazette_28803_hanford_allotments_1914',
      'tna_c6_411_25_finney_v_stevenson_1695',
      'pa_yhl_1807_47g3s2n243_bucknall_bagnall_act',
      'tna_char4_11_stoke_war_charities_1916',
      'tna_ed49_7035_shelton_bagnall_foundation_1911',
      'tna_ed49_7051_woodhouse_endowment_1903',
    ],
  },
  'hanley-fire-brigade-and-berry-hill-rescue': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Georgian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'dramatic',
    paragraphs: [
      "In a city packed with glowing bottle ovens and deep coal shafts, fire was never far away. Back in 1808, a blaze tore through Miss Margaret Simpson's earthenware factory in Hanley, leaving county officials to tally the ruins. Thirty-four years later, arson lit the sky during the 1842 riots.",
      'Underground, the danger was even more unforgiving. Coal and fireclay had been dug at Berry Hill, just south of Bucknall, since at least 1803. When fire or gas struck a deep pit, ordinary fire hoses were useless and miners needed specialist rescue teams in heavy breathing gear.',
      "That courage shone brightly during the 1937 Holditch Colliery disaster. Rescue men crawled back into choked galleries to pull trapped comrades clear, earning Edward Medals for bravery in 1938. Only three years later, wartime air raids forced Hanley's firefighters into Fire Force Area No. 25.",
      'After the war, both services rebuilt for a modern city. Local control returned under the Fire Services Act of 1947, with Stoke-on-Trent drawing up new mutual-aid plans across its stations. Around 1956, the foreground building at Berry Hill Colliery became the North Staffordshire Mines Rescue Station.',
      "Their skill saved countless lives above and below ground. Fire officers William Smith in 1953 and Deputy Chief Officer John Kelly in 1964 both received national honours. Today Berry Hill's pit heaps are green fields, but the legacy of those brass helmets and rescue teams still runs deep.",
    ],
    spotToday:
      'Head up onto Berryhill Fields overlooking Bucknall and Hanley, or pass the former Hanley Fire Station site on Lower Bethesda Street. Both places anchor two centuries of local emergency response.',
    didYouKnow:
      "Staffordshire's central mines rescue brigade operated right out of the foreground building of the working Berry Hill Colliery!",
    openQuestions: [
      {
        question:
          'Which Bucknall and Hanley miners trained on the Berry Hill Mines Rescue brigade rosters?',
        clue: 'TNA COAL 80/96/10 (c. 1956) and Past Track 38316 document the Berry Hill rescue station building, while brigade training logbooks remain offline in local coal archive holdings. (Suggested archive: Staffordshire History Centre & Apedale Heritage Centre)',
      },
      {
        question:
          "How many wartime air-raid callouts did Hanley's Fire Force Area No. 25 answer in 1942?",
        clue: "Home Office files TNA HO 187/534 and HO 192/944 record Stoke-on-Trent's wartime fire force and 1942 raid responses, awaiting full callout transcription. (Suggested archive: The National Archives, Kew (HO 187/534 & HO 192/944))",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: "There's Diamonds Under the Dirt (1972)",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          '1972 documentary surveying the North Staffordshire coalfield landscape around Hanley and Berry Hill just after pit closures.',
      },
    ],
    sourceIds: [
      'sro_q_sb_eph_1808_simpson_hanley_fire',
      'sro_dw1733_c_3_96_berry_hill',
      'sro_dw1733_c_3_102_berry_hill_valuation_1806',
      'tna_ts36_32_2_hanley_arson_1842',
      'tna_powe8_966_holditch_rescue_1937',
      'tna_powe10_155_holditch_courage_1937',
      'london_gazette_34539_holditch_rescue_1938',
      'tna_ho187_534_nfs_area25_wartime',
      'tna_ho192_944_stoke_air_raid_1942',
      'uk_legislation_fire_services_act_1947',
      'tna_ho187_1671',
      'london_gazette_39863_william_smith_obe_1953',
      'london_gazette_43529_john_kelly_qfsm_1964',
      'tna_coal80_96_10_berry_hill_rescue_station_1956',
      'tna_coal80_96_berry_hill',
      'tna_coal80_96_9_berry_hill_view_1956',
      'tna_coal80_96_11_berry_hill_headgear_1956',
      'tna_coal80_96_12_berry_hill_1951',
      'tna_coal80_96_8_berry_hill_pithead_baths_1956',
      'tna_ho287_1935_staffs_stoke_fire_1968',
      'tna_ho287_1940_staffs_stoke_fire_1973',
      'london_gazette_54044_lower_bethesda_fire_access_1995',
      'uk_legislation_si_1996_2917_staffs_fire_combination',
      'geograph_p6a2_345823',
    ],
  },
  'corridor-sporting-grounds-and-clubs': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      "When the Saturday factory horn blew down the valley, clay aprons came off and scarves went on. For decades, Hanley's Old Recreation Ground was home to Port Vale Football Club. Club files run back to 1886 and 1897, and a 1937 aerial view shows packed stands right beside town.",
      'Just streets away on Sun Street, floodlights lit up another Saturday night thrill. In 1927, Northern Greyhound Racers turned an old brick and marl pit into a loud oval track. Crowds cheered the dogs for nearly forty years until the firm wound up in 1964.',
      "In summer, bat met ball on works and village grounds. Near Ivy House and Leek Road, J and G Meakin's Cricket Club gave potters their own square. Bernard Meakin's cricket score books sit alongside bowls clubs from Hanley in 1885 to Milton.",
      'Local football pride stayed fierce after Port Vale moved to Burslem in 1950. Up the valley, Abbey Hulton United kept local football strong on Birches Head Road. In August 2025, the club reached the FA Cup first qualifying round for the first time in 78 years.',
      'From railway bowls medals in the 1920s to MPs backing Stoke-on-Trent playing fields in 1954, sport bound working streets together. Every cheer from a touchline or boundary rope turned a hard week into shared joy.',
    ],
    spotToday:
      'Spot the green pitch of J and G Meakin Cricket Club near Ivy House and Leek Road. On Saturdays, Abbey Hulton United still plays on Birches Head Road.',
    didYouKnow:
      "Until 1950, Port Vale's home pitch stood right in Hanley before the switch to Vale Park. Nearby Sun Street even raced greyhounds inside a former brickworks pit!",
    openQuestions: [
      {
        question:
          "What was the official attendance at Port Vale's final match at Hanley's Old Recreation Ground before the 1950 move to Vale Park?",
        clue: 'Port Vale club archives and Evening Sentinel sports editions from spring 1950 will confirm the exact farewell fixture and crowd.',
      },
      {
        question:
          'Where were the earliest 1947–1950 home matches of Abbey Hulton United played before their Birches Head Road ground was laid out?',
        clue: "Staffordshire County FA handbooks and post-war Evening Sentinel junior league tables should trace the club's first pitches.",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          'Filmed in 1937—the very same year Aerofilms photographed Port Vale’s Old Recreation Ground in Hanley—capturing interwar Potteries leisure.',
      },
    ],
    sourceIds: [
      'tna_bt31_3557_21754_hanley_bowling_club_1885',
      'london_gazette_27671_hanley_bowling_1904',
      'london_gazette_27774_hanley_bowling_2037_1905',
      'london_gazette_27774_hanley_bowling_2038_1905',
      'tna_bt31_14825_22615_burslem_portvale_fc_1886',
      'tna_bt34_2533_22615_burslem_portvale_liq',
      'tna_bt31_7232_51133_port_vale_afc_1897',
      'tna_bt34_1294_51133_port_vale_afc_liq',
      'tna_copy1_502_36_burslem_port_vale_photo_1906',
      'london_gazette_28090_port_vale_cobridge_1907',
      'tna_bt31_20204_117614_sun_street_brick_marl_1911',
      'tna_bt31_41131_225196_northern_greyhound_fvol',
      'tna_bt31_41132_225196_northern_greyhound_avol',
      'london_gazette_33749_northern_greyhound_1931',
      'london_gazette_33780_northern_greyhound_1931',
      'london_gazette_43327_northern_greyhound_4431_1964',
      'london_gazette_43327_northern_greyhound_4433_1964',
      'london_gazette_43610_northern_greyhound_1965',
      'sro_d4245_5_1_meakin_cricket_scrapbook_1907',
      'sro_d4998_c_5_meakin_cricket_scorebook',
      'tna_rail532_73_nsr_bowls_medallions_1922',
      'hansard_1947_07_25_greyhound_racing_stoke',
      'hansard_1950_05_22_port_vale_stadium_move',
      'hansard_1952_05_06_port_vale_entertainments_duty',
      'hansard_1954_07_29_stoke_playing_fields',
      'hansard_1962_05_31_greyhound_betting_offices',
      'hansard_1977_04_06_stoke_urban_leisure_pilot',
      'london_gazette_55487_hanley_park_ca_1999',
      'commons_1989_eastwood_hanley_vs_accrington_st',
      'geograph_p6a2_3236172',
      'london_gazette_61387_birches_head_gardeners_club_2015',
      'hansard_1961_06_19_ellis_smith_wmc_licensing',
    ],
  },
  'hanley-markets-halls-and-theatres': {
    routeTier: 'extension',
    themeIds: ['corridor', 'pottery'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'dramatic',
    paragraphs: [
      "Climb Bucknall New Road out of the valley and Hanley's town heart burst into view. Parliament granted Hanley its Market Act in 1813, an Improvement Act in 1825, and a Borough Charter in 1857. Around Market Square and Tontine Street, stalls teemed with meat, cloth, and pots.",
      'Books and politics crowded right next to the market baskets. In 1849, trustees set up the Pottery Mechanics Institute, and Hanley Town Hall hosted art talks in 1863. Over on Bagnall Street, grand Victoria Hall shook with roaring rallies in 1893.',
      'Aerial shots from 1929 and 1937 freeze the tight grid of Market Square and Fountain Square at full tilt. Shoppers rode in from Bucknall, Northwood, and Abbey Hulton on trams and buses. Even in wartime, Victoria Hall stayed at the centre of heated public debate.',
      'After dark, live theatre stole the show. Printed bills from 1879 advertise shows at Theatre Royal under James Elphinstone, while the Grand Theatre drew crowds from 1920 onward. Disaster hit in 1949 when fire gutted Theatre Royal, spurring MP Hugh Fraser to plead in Parliament for a rebuild.',
      "Rebuilt and loved, the Theatre Royal and Victoria Hall still anchor Hanley's Cultural Quarter today. In June 1993, the council protected Albion Street's grand stone triangle as a Conservation Area. Those bright footlights in the smoke never went out for good.",
    ],
    spotToday:
      "Head up Bucknall New Road into Hanley's Cultural Quarter around Pall Mall and Bagnall Street. The Theatre Royal, Victoria Hall, and the old Town Hall still stand proud.",
    didYouKnow:
      "When flames wrecked Hanley's playhouse in 1949, MP Hugh Fraser urged Westminster to grant a rebuilding permit. Half a million Potteries residents depended on that stage!",
    openQuestions: [
      {
        question:
          'Which touring companies and Potteries performers appeared on the Theatre Royal stage in the final season before the 1949 fire?',
        clue: 'Stoke-on-Trent City Archives holds post-1950 Theatre Royal programmes, while 1948–1949 Evening Sentinel theatre listings can reconstruct the pre-fire bill.',
      },
      {
        question:
          "What happened to the original ironwork and stalls of Hanley's Victorian Meat Market after the 1960s redevelopment?",
        clue: 'Stoke-on-Trent Markets Committee minutes from 1963–1968 should record the clearance and salvage of the old Parliament Square market hall.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          '1960 documentary capturing Hanley’s bustling Market Square, civic halls, and shopping streets at the heart of the Six Towns.',
      },
    ],
    sourceIds: [
      'uk_legislation_hanley_market_act_1813',
      'uk_legislation_hanley_improvement_act_1825',
      'uk_legislation_hanley_borough_charter_act_1857',
      'sro_d1798_hm48_4_1_2_lower_market_hanley_1821',
      'tna_c54_13814_20_hanley_museum_deed_1849',
      'tna_mh13_84_56_hanley_town_hall_1853',
      'tna_mh13_84_57_hanley_town_hall_reply_1853',
      'tna_mh13_84_190_hanley_burgesses_1861',
      'tna_mh13_84_192_hanley_market_trustees_1861',
      'sro_d5226_121_victoria_hall_hanley_1893',
      'sro_d1502_21_22_market_street_hanley_1900',
      'tna_ylg_a11_1_50_victoria_hall_hanley_1903',
      'tna_bt31_32451_170621_grand_theatre_hanley_1920',
      'tna_bt31_81811_theatre_royal_hanley_plc_1984',
      'sca_sd1326_theatre_royal_hanley_1950_2000',
      'london_gazette_20419_hanley_market_1844',
      'london_gazette_23058_hanley_civic_1866',
      'london_gazette_27236_elphinstone_theatre_1900',
      'london_gazette_27251_hanley_theatre_1900',
      'london_gazette_33883_hanley_civic_1932',
      'london_gazette_42244_hanley_civic_1961',
      'london_gazette_46426_hanley_civic_1974',
      'london_gazette_53341_albion_street_ca_1993',
      'london_gazette_54009_hanley_civic_1995',
      'hansard_1917_12_12_victoria_hall_hanley',
      'hansard_1949_11_21_theatre_royal_hanley_licence',
      'hansard_1977_06_27_hanley_museum_works',
      'ia_beresford_hope_1863_hanley_town_hall_lecture',
      'ia_bp_trha_0001_theatre_royal_hanley_1879',
      'ia_bp_trha_0005_theatre_royal_hanley_1879',
      'ia_bp_trha_0011_theatre_royal_hanley_1880',
      'tna_bt31_33001_234078_mcilroys_stores_hanley_1928_1948',
      'london_gazette_34239_mcilroys_stores_hanley_1936',
      'tna_bt31_18594_100101_hanley_liberal_club_1908_1932',
      'tna_bt31_2224_10517_hanley_conservative_club_1876_1916',
    ],
  },
  'corridor-secondary-nursery-catholic-schools': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'Long before state classrooms existed, one village gift opened the door to reading. In 1719, William Shallcross left a £5 yearly rent-charge on Blakelow Farm so twelve poor Bucknall children could learn for free. By 1834, George and Jane Bentley ran that schoolroom together.',
      'As terraces multiplied, cramped rooms burst at the seams. In 1868, architect Henry Ward built a new Bucknall school 150 yards away on land given by John Tomlinson. Rolls surged from 45 pupils to 428 school places by 1891 under strict attendance rules.',
      'Down the hill, Hanley built its own ladder of learning. An early science-school loan grew into Hanley High School in 1894, before council control arrived in 1903. Off Keelings Road in Northwood, Grove School taught local pupils for nearly eighty years until 1969.',
      'Every corner of the valley added its own bell and playground. Hamilton Infants opened in Birches Head in 1913, Broom Nursery welcomed toddlers from 1920, and Saints George and Martin served Catholic families from 1922. Yet building over coal seams brought hidden perils.',
      'In December 1937, Parliament debated a £6,500 coal-subsidence bill to steady Carmountside Senior School against shifting mine workings below. After the war, Hanley High moved to a new Causley Brook campus. Chalk dust, crates of milk, and braced brick walls shaped three centuries of local childhood.',
    ],
    spotToday:
      'Look across Causley Brook from Corneville Road toward the old Hanley High campus, or pass the red-brick school fronts on Malthouse Road and Keelings Road in Northwood.',
    didYouKnow:
      "In 1937, MPs in Westminster had to debate a £6,500 bill just to stop Carmountside's brand-new school from cracking over old coal tunnels!",
    openQuestions: [
      {
        question:
          "Where did George and Jane Bentley's 1834 Bucknall schoolroom stand before Henry Ward built the 1868 replacement 150 yards away?",
        clue: 'The 1868 Chancery trust deed and Blakelow Farm rent-charge deeds at Staffordshire Record Office may pinpoint the original 1721 schoolhouse plot.',
      },
      {
        question:
          "Where do the original pupil admission registers for Broom Nursery School and Birches Head's Catholic school survive?",
        clue: 'Checking Stoke-on-Trent City Archives education rolls alongside Birmingham Archdiocesan parish registers could recover individual class lists.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Filmed in September 1964, the very same autumn Bert Bentley photographed Hanley High School and Carmountside’s schoolyards.',
      },
    ],
    sourceIds: [
      'tna_ed35_5916_hanley_high_school_1924_1935',
      'tna_ed35_5917_hanley_high_school_1936_1944',
      'tna_ed109_5310_hanley_high_inspection_1911',
      'tna_ed109_5311_hanley_high_inspection_1920',
      'tna_ed109_5312_hanley_high_inspection_1925',
      'tna_ed70_3783_hanley_municipal_secondary_1906_1917',
      'tna_ed21_39688_carmountside_junior_1933_1935',
      'tna_ed21_39689_carmountside_senior_1934_1935',
      'tna_ed21_61014_carmountside_junior_1936_1938',
      'tna_ed21_39683_broom_street_council_1920_1932',
      'tna_ed21_61006_broom_street_council_1937',
      'tna_ed69_618_broom_nursery_school_1957_1963',
      'tna_ed21_16130_hanley_grove_council_1890_1911',
      'tna_ed21_39715_grove_council_school_1922_1935',
      'tna_ed21_61038_grove_council_school_1936_1938',
      'tna_ed109_9084_9_grove_county_secondary_1948_1955',
      'tna_ed162_2592_grove_secondary_1945_1969',
      'tna_ed162_2593_wellington_secondary_1945_1971',
      'tna_ed16_609_stoke_lea_supply_1922_1934',
      'tna_ed16_816_stoke_lea_supply_1936_1940',
      'tna_ed53_469_stoke_secondary_major_1905_1906',
      'tna_ed53_470_stoke_secondary_major_1910_1921',
      'tna_ed53_685_stoke_secondary_area_1922_1934',
      'tna_ed66_342_stoke_nursery_lea_1945_1949',
      'tna_ed66_345_stoke_nursery_lea_1951_1955',
      'tna_ed110_116_stoke_secondary_general_1932_1933',
      'tna_ed152_394_stoke_1944_dev_plan_1945',
      'tna_ed152_395_stoke_1944_dev_plan_1946_1956',
      'tna_ed152_535_stoke_1944_dev_plan_1965_1966',
      'sro_d4268_11_1_8_hanley_secondary_webb_1919_1952',
      'baa_p261_ss_george_martin_birches_head_1922_1973',
      'hansard_1901_03_05_hanley_higher_grade_science_school',
      'ia_board_of_education_1904_hanley_secondary_4730',
      'london_gazette_27537_hanley_education_act_1903',
      'london_gazette_27537_stoke_education_act_1903',
    ],
  },
  'corridor-sanitary-ware-and-china-works': {
    routeTier: 'extension',
    themeIds: ['pottery', 'canal'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      "Clean water and indoor toilets changed Victorian towns, and Hanley's canal works built the basins. John Ridgway fired early ware at Cauldon Place in 1853, and George Howson ran Eastwood Sanitary Works by 1893. Nearby, Johnson Brothers' Trent Sanitary Works and Twyfords shipped white fixtures worldwide.",
      "Inside those hot sheds, however, workers breathed a hidden killer. In 1864, Dr. J. T. Arlidge studied local death tables and proved how flint dust wrecked potters' lungs. Parliament answered with the Factory Acts Extension Act 1864. For the first time, inspectors could enter pottery workshops.",
      'Still, the toll stayed grim. An 1893 inquiry found bronchitis caused 42 percent of potter deaths in Stoke and Hanley. Oven men drew hot ware in 150 to 200 degree heat. Dippers who plunged pots into raw lead glaze suffered palsy, blindness, and early death.',
      'Change took years of inquests and union pressure. In 1910, Hanley boss G. E. Meakin gave sworn evidence on lead and dust rules. Stricter laws arrived with the 1932 Silicosis Regulations and the tough Health and Welfare rules of 1950.',
      "Even in 1947, Stoke's Silicosis Medical Board logged 73 new cases in one year. Sanitary ware stayed huge into 1985, when 1,100 people still worked at Twyfords. Today, calm canal banks hide the human price paid for clean white bathrooms.",
    ],
    spotToday:
      'Look along the Caldon Canal near Joiners Square where Trent Sanitary Works once filled the bank with huge firing sheds and clay basins.',
    didYouKnow:
      'In 1976, Johnson Brothers held a licence to draw twenty million gallons of water a year straight from the Caldon Canal for Trent Sanitary Works!',
    openQuestions: [
      {
        question:
          "How many workers from Hanley's sanitary-ware plants appear in Stoke's local silicosis registers?",
        clue: 'Stoke-on-Trent City Archives holds local silicosis registers (SD4842/1/61) alongside Home Office lead-poisoning inquest files at Kew (HO 45/9933/B26610).',
      },
      {
        question:
          'When did Trent Sanitary Works fully replace raw-lead glazes with leadless alternatives?',
        clue: "Plant drawings from 1918–1925 survive at Lancashire Archives (DDX 1219/1/109), but Johnson Brothers' internal glaze-room logs remain unlocated.",
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: "There's Diamonds Under the Dirt",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          "Explores Stoke-on-Trent's working-class industrial heritage and the toll of heavy local trades.",
      },
    ],
    sourceIds: [
      'bfa_eaw036100',
      'pasttrack_38439',
      'lancs_ddx1219_1_109_trent_sanitary_works_1918_1925',
      'sro_d5196_twyfords_sanitary_ware_1830_1990',
      'wellcome_cd5219_1910_meakin_lead_glazes',
      'hansard_1953_03_12_stoke_sanitary_ware_workers',
      'ia_twyfords_catalogue_1894_cliffe_vale',
    ],
  },

  'corridor-coops-workingmens-clubs-and-retail': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Long before big chain stores arrived, working families along Leek Road built shops they owned themselves. Every loaf or bag of tea went into a dividend book, paying cash back twice a year. Burslem Co-op led the way in 1852.',
      "Hanley Equitable Pioneers followed in 1859, and Hanley's wider provident store grew strong from 1895. Soon Co-op counters lined Abbey Hulton, Bucknall, and Northwood, fed by the dairy on Leek New Road. Those local stores ran for over a century before joining United Co-operatives in 1983.",
      "When shift whistles blew, neighbours headed for the stages and games rooms of workingmen's clubs. Bucknall Club met at Grove House on Marychurch Road, while Abbey Hulton Club stood on Blakelow Road. Down the hill, Hanley's Glass Street club, Eastwood Vale, and Birches Head Gardeners Club stayed packed.",
      'Trips up into Hanley brought extra sparkle too, from Ruxley Road bakers to the bright counters of McIlroys store. Yet big-town trade never beat the warmth of a local club or Co-op shop where staff knew your number.',
      'That pride reached all the way to Westminster. In June 1959, MP Harriet Slater praised Co-op penny banks where children saved coins each week. Fellow MP Ellis Smith spoke up in 1960 and 1961 to back clubs built by ordinary neighbours for themselves.',
    ],
    spotToday:
      'Visit Ruxley Road and Marychurch Road in Bucknall village or Blakelow Road in Abbey Hulton, where local shops and social clubs still anchor everyday errands and evening gatherings.',
    didYouKnow:
      'Many Potteries families memorised their Co-op dividend number as faithfully as their own home address, because every grocery purchase earned a share of the profits!',
    openQuestions: [
      {
        question:
          "Do surviving dividend ledgers for the Hanley Equitable Pioneers or committee minute books for Bucknall Workingmen's Club still exist?",
        clue: 'Checking Stoke-on-Trent City Archives and the Co-operative Heritage Trust in Manchester could uncover member rolls and concert-room programmes.',
      },
      {
        question:
          "Which local bands and touring comedians topped the bill at Bucknall Workingmen's Club in the 1960s?",
        clue: 'Evening Sentinel club-land listings from 1960–1969 would reconstruct the Saturday concert-room bills at Grove House.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures 1964 Potteries street life, local shops, and working-class social clubs the same autumn Bert Bentley photographed Bucknall Workingmen’s Club.',
      },
      {
        kind: 'youtube',
        youtubeId: 'IZLZKK2m8tw',
        title: "Bucknall 60's Stoke-on-Trent in Pictures (Remastered)",
        channel: '@destinationdiscoveryuk',
        matchNote:
          'Remastered 1960s Bucknall sequence showing village streets, corner shops, and neighbourhood gathering places.',
      },
    ],
    sourceIds: [
      'tna_fs8_12_378b_burslem_coop_1852_1863',
      'tna_fs8_8_252_hanley_equitable_pioneers_1859_1863',
      'tna_fs8_43_3271_hanley_industrial_provident_1895',
      'tna_bt31_9266_68856_hanley_wmc_glass_st_1900_1916',
      'tna_bt31_33001_234078_mcilroys_stores_hanley_1928_1948',
      'tna_bt31_2224_10517_hanley_conservative_club_1876_1916',
      'tna_bt31_31011_19926_hanley_secular_club_1884_1948',
      'tna_bt31_18594_100101_hanley_liberal_club_1908_1932',
      'tna_bt31_3450_20854_hanley_granville_club_1885_1916',
      'tna_fs15_408_friendly_societies_staffs_1865_1915',
      'tna_n13877091_north_staffs_coop_coal_1874_1876',
      'sro_d3319_a_burslem_coop_minutes_1904_1971',
      'sro_d3319_g_north_staffs_coop_property_1972_1981',
      'sro_d3319_c_longton_coop_minutes_1888_1904',
      'sca_sd1426_north_staffs_coop_1970_1980',
      'sca_sd1706_burslem_wmc_1906_1997',
      'london_gazette_56345_bucknall_wmc_2001',
      'london_gazette_43616_abbey_hulton_wmc_1965',
      'london_gazette_61387_birches_head_gardeners_club_2015',
      'london_gazette_48887_burslem_coop_3751r_1982',
      'london_gazette_48971_north_staffs_coop_dairy_1982',
      'london_gazette_49477_united_cooperatives_1983',
      'london_gazette_27525_hanley_industrial_provident_1903',
      'london_gazette_27713_hanley_wmc_glass_st_1904',
      'london_gazette_28349_hanley_wmc_glass_st_1910',
      'london_gazette_33610_eastwood_vale_wmc_1930',
      'london_gazette_34239_mcilroys_stores_hanley_1936',
      'london_gazette_33221_eastwood_vale_wmc_1926',
      'london_gazette_27539_hanley_wmc_1903',
      'london_gazette_27752_hanley_wmc_1905',
      'hansard_1959_06_15_harriet_slater_coop_penny_banks',
      'hansard_1960_05_31_ellis_smith_coop_profits_tax',
      'hansard_1961_06_19_ellis_smith_wmc_licensing',
      'ia_british_cooperation_today_1934_sir_fred_hayward',
      'ia_hall_1912_our_fifty_years_ciu_hanley',
    ],
  },
  'hanley-cemetery-and-victorian-parishes': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Victorian', 'Edwardian & WWI'],
    tone: 'eerie',
    paragraphs: [
      "As Victorian potbanks drew thousands into Shelton, Northwood, and Hanley, the living crowded close to the dead. New Anglican districts had already split off to keep pace: St Mark's in Shelton formed in 1843, and Holy Trinity opened in Northwood. Up the valley, Saints Philip and James served Milton from 1848.",
      "Beneath the flagstones of old town churchyards, space ran out fast. Smoke hung low over packed graves pressing right against garden walls and drinking wells. In 1856 and 1857, government orders began restricting burials at St John's in Hanley and St Mark's in Shelton on health grounds.",
      'The crisis forced the young borough to act. In April 1858, Hanley Borough Council took on formal burial board powers to lay out new ground away from the tightest streets. In February 1860, Rector Lovelace Stamer petitioned the Home Secretary as the old yards marched toward full statutory closure in December 1866.',
      "That same year, Hanley Municipal Cemetery opened on a quiet slope above the Trent and Mersey Canal. Twin Gothic chapels and matching stone lodges rose in pale ashlar among dark cypress trees. From its hillside paths, mourners could still hear narrowboats and watch Cliffe Vale's bottle ovens smoking below.",
      "Even decades later, the sealed churchyards did not rest entirely undisturbed. In 1904, Home Office papers still recorded formal removals of human remains from Hanley's closed Victorian burial grounds. Today, weathered angels and mossy headstones keep silent watch above the canal.",
    ],
    spotToday:
      'Enter Hanley Municipal Cemetery off Cemetery Road in Shelton. The twin 1860 Gothic chapels and stone gate lodges still frame the cypress-lined hillside above the Trent and Mersey Canal.',
    didYouKnow:
      "St Mark's in Shelton counted 550 Sunday attendances in 1851 — just five years before health officials stepped in to curb burials in its crowded churchyard!",
    openQuestions: [
      {
        question:
          "Is there a complete burial-register index linking families moved from closed St John's and St Mark's churchyards to plots inside Hanley Municipal Cemetery?",
        clue: 'Cross-checking Hanley Burial Board registers at Stoke-on-Trent City Archives with the 1904 Home Office burial-removal file would connect both grounds.',
      },
      {
        question:
          'Which local masons carved the Gothic tracery on the twin 1860 cemetery chapels and entrance lodges?',
        clue: 'Hanley Burial Board minute books and tenders from 1858–1860 at Stoke-on-Trent City Archives should name the stone contractors.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Inside the Hanley strongroom holding Stoke-on-Trent’s parish records, burial registers, and municipal plans.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          '1960 survey of Hanley and Shelton’s Victorian skyline, churches, and canalside landscape.',
      },
    ],
    sourceIds: [
      'london_gazette_20226_st_marks_shelton_district_1843',
      'tna_ho129_371_15_st_marks_shelton_1851',
      'london_gazette_22394_st_marks_shelton_rector_1860',
      'tna_c54_12007_14_st_marks_shelton_school_deed_1838',
      'tna_ed103_102_1_st_marks_shelton_school_app_1',
      'tna_ed103_138_66_st_marks_shelton_school_app_2',
      'tna_ed21_16157_st_marks_shelton_school_1873_1912',
      'tna_ho129_371_3_holy_trinity_northwood_1851',
      'tna_ed103_126_52_milton_national_school_app',
      'london_gazette_23493_milton_parish_grant_1869',
      'london_gazette_24574_milton_parish_grant_1878',
      'london_gazette_25349_milton_parish_grant_1884',
      'london_gazette_26843_milton_parish_grant_1897',
      'tna_mh13_84_53_hanley_burial',
      'tna_mh13_84_218_hanley_burial',
      'tna_mh13_84_179_hanley_sanitary',
      'tna_mh13_84_180_hanley_sanitary',
      'tna_mh13_189_78_hanley_sewage',
      'tna_mh13_189_92_hanley_sewage',
      'tna_hlg6_853_hanley_utilities',
      'tna_hlg1_742_hanley_cemetery',
      'tna_hlg23_2_hanley_sewage',
      'tna_hlg23_114_hanley_sewage',
      'tna_hlg50_751_hanley_sewage',
      'tna_hlg127_55_hanley_utilities',
      'tna_powe12_135_hanley_electricity',
      'tna_bt31_4805_31832_hanley_utility',
      'tna_bt31_5093_34286_hanley_utility',
      'tna_yhl_po_pb_1891_hanley_electric',
      'sca_sd4842_35_2_hanley_sewage_1906',
      'sca_sd2005_hanley_gas_consumers',
      'london_gazette_21998_st_marks_burial_1857',
      'london_gazette_22126_hanley_burial_board_1858',
      'london_gazette_22913_hanley_gas_1864',
      'london_gazette_22928_churchyard_closures_1865',
      'london_gazette_26109_hanley_electric_1890',
      'london_gazette_33148_sewage_effluent_1926',
      'hansard_1957_03_05_gas_liquor_trent',
      'ukla_1926_c100_stoke_corp_act',
      'ukla_1927_c18_stoke_gas_act',
      'london_gazette_21916_st_johns_hanley_burials_1856',
      'london_gazette_21981_st_marks_shelton_burials_1857',
      'tna_mh13_84_181_stamer_shelton_1860',
      'tna_ho45_10305_119620_hanley_burials_1904',
    ],
  },
  'staffordshire-potteries-waterworks': {
    routeTier: 'extension',
    themeIds: ['corridor', 'village'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'uplifting',
    paragraphs: [
      'In the early Victorian Potteries, clean water was hard to find. Families in Hanley and Bucknall drew buckets from shallow yard wells or smoky streams. As terraced streets packed tighter, dirty water spread fever through every valley.',
      'In November 1846, engineers published a bold rescue plan. They would tap cold Moorlands springs at Wall Grange and pipe them south over the ridge. Parliament passed the founding Waterworks Act in 1847, and local backers subscribed in full by 1848.',
      'In July 1850, the Duke of Sutherland conveyed the Wall Grange springs to the young company. Soon cast-iron mains carried fresh water through Abbey Hulton, The Birches, and Northwood into Hanley. By 1852, local potters like Ridgway and Twemlow backed fresh capital to keep the pipes spreading.',
      'Demand kept growing as the towns boomed. A new extension notice in 1860 linked Ladderedge to the ridge-top reservoir at Birches Head. Deep boreholes followed at Wall Grange in 1890, and a public Water Board took charge in 1924.',
      'Fresh taps changed daily life across North Staffordshire. Even in 1959 and 1960, MPs still debated cast-iron pipe tenders for the growing network. Today, the covered reservoir above Birches Head still holds clean water high above the valley.',
    ],
    spotToday:
      'Head up the Birches Head ridge near Sneyd Green to spot the grass-banked Severn Trent service reservoir overlooking Bucknall and the Caldon Canal valley.',
    didYouKnow:
      'Eight separate Acts of Parliament between 1847 and 1928 expanded the Staffordshire Potteries mains before the network later became part of Severn Trent Water!',
    openQuestions: [
      {
        question:
          'What exact route did engineers Simpson and Elliot survey for the first 1847 water main through Abbey Hulton and The Birches?',
        clue: 'The original 1847 deposited plans, sections, and book of reference survive in the Parliamentary Archives (YHL/PO/PB/3/plan1847/S297) alongside Staffordshire Record Office Wall Grange deeds (D5569/1/2–3).',
      },
      {
        question:
          'When did the first piped standpipes and indoor cold taps reach the terraced streets of Bucknall and Northwood?',
        clue: 'Stoke-on-Trent City Archives holds the 1848–1852 Staffordshire Potteries Waterworks subscription contracts (SD1256/EMT6/848 and FM8/852) and Water Board supply records.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          'Follows the Caldon Canal valley past Hanley, Milton, and the Moorlands corridor from which Wall Grange springs were piped.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Filmed in the same year MPs debated Staffordshire Potteries Water Board pipe tenders for Stoke-on-Trent.',
      },
    ],
    sourceIds: [
      'ukla_1847_staffs_potteries_waterworks',
      'ukla_1849_staffs_potteries_waterworks_ext',
      'ukla_1853_staffs_potteries_waterworks_consol',
      'ukla_1888_staffs_potteries_waterworks',
      'ukla_1912_staffs_potteries_waterworks',
      'ukla_1922_staffs_potteries_waterworks',
      'ukla_1924_staffs_potteries_water_board',
      'ukla_1928_staffs_potteries_water_board',
      'yhl_po_pb_3_plan1847_s297_waterworks',
      'sca_sd1256_emt6_848_waterworks_subscription_1848',
      'sro_d5569_1_2_wall_grange_springs_1850',
      'sca_sd1256_fm8_852_waterworks_contract_1852',
      'sro_d5569_1_3_wall_grange_boreholes_1890',
      'london_gazette_20661_waterworks_bill_1846',
      'london_gazette_22448_waterworks_ext_1860',
      'london_gazette_32882_water_board_bill_1923',
      'london_gazette_33331_water_board_bill_1927',
      'hansard_1959_04_14_water_board_cast_iron_pipes',
      'hansard_1960_06_19_water_board_tenders',
      'commons_severn_trent_reservoir_at_birches_head_sne',
    ],
  },
  'potters-lead-poisoning-and-silicosis': {
    routeTier: 'extension',
    themeIds: ['pottery', 'industry'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Interwar & WWII', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'Behind every glossy teapot and dinner plate made in Hanley and Bucknall lay two hidden killers. Dippers plunged bare hands into raw lead glaze every shift. Across the yard, crushed flint dust hung in the air and scarred workers’ lungs.',
      'Government inquiries exposed the toll early. In 1842, inspectors questioned 150 child potters across Staffordshire. By 1864, Dr John Arlidge studied 1,353 male potters in Stoke and Hanley and proved their lungs gave out far too young.',
      'The Factory Acts Extension Act of 1864 brought potbanks under national rules for the first time. Still, danger raged on. An 1893 inquiry found bronchitis caused 42 per cent of local potters’ deaths, while workers drew blazing ovens at up to 200 degrees.',
      'Reform came slowly through fierce local pressure. A Lady Factory Inspector arrived in 1898, and chemist William Burton tested safer low-lead glazes across Hanley potbanks in 1899. In 1913, MP Josiah Wedgwood still pressed Parliament over fresh lead-poisoning returns.',
      'Even as lead cases fell, flint-dust silicosis stayed deadly. Special dust rules took effect in 1932, yet 33 Stoke potters were still certified with silicosis in 1947. Strict 1950 health and welfare rules finally banned raw lead glazes and made dust control mandatory.',
    ],
    spotToday:
      'Look along Werrington Road and Bucknall village near the old Bucknall China Works and Ruxley Road flint mills, where local families worked daily with clay, flint, and glaze.',
    didYouKnow:
      'In May 1948, Stoke doctor and MP Barnett Stross told Parliament that the Silicosis Medical Board had certified 73 local workers in one year!',
    openQuestions: [
      {
        question:
          'Which Bucknall and Hanley workers appear in the surviving 1930s and 1940s pottery silicosis medical registers?',
        clue: 'Stoke-on-Trent City Archives holds the original bundle of pottery workers’ examination registers kept under the Silicosis and Asbestosis Medical Arrangements Scheme (SD4842/1/61).',
      },
      {
        question:
          'Which local potbanks were first inspected after the Home Office appointed a Lady Inspector for the Potteries in 1898?',
        clue: 'Home Office Registered Papers at The National Archives (TNA HO 45/9851–9853/B12393E, HO 45/9933/B26610, and HO 45/9988/X74420) preserve the 1892–1900 inspection files and lead-poisoning inquests.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Shows Stoke-on-Trent pottery workers, factory floors, and modernised post-war potbanks fourteen years after the 1950 Health and Welfare Regulations.',
      },
      {
        kind: 'archive',
        archive: 'MACE / BFI',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Captures the bottle ovens, kiln yards, and pottery communities of Stoke-on-Trent at the end of the smoke-and-dust era.',
      },
    ],
    sourceIds: [
      'tna_ho45_7570_potteries_factory_acts_1864_1866',
      'tna_ho45_9851_b12393e_potteries_lead_vol1',
      'tna_ho45_9852_b12393e_potteries_lead_vol2',
      'tna_ho45_9853_b12393e_potteries_lead_vol3',
      'tna_ho45_9933_b26610_potteries_lady_inspector',
      'tna_ho45_9988_x74420_potteries_lead_inquests',
      'tna_ho45_10420_r69_lead_poisoning_return',
      'tna_pin12_25_diseases_pottery_workers',
      'tna_pin12_26_silicosis_committee_pottery',
      'tna_pin12_82_silicosis_medical_scheme_pottery',
      'tna_lab2_2152_shw529084_8_silicosis_draft_1930',
      'tna_lab2_2152_shw529084_28_bpmf_silicosis_1931',
      'tna_lab2_2152_shw529084_31_silicosis_agreement_1932',
      'tna_lab62_36_silicosis_pottery_1942_1943',
      'tna_lab14_270_draft_pottery_welfare_1938_1947',
      'tna_lab14_1014_pottery_welfare_inquiry_1949',
      'tna_lab14_577_pottery_jsc_1954_1959',
      'tna_lab14_653_pottery_pilot_survey_1956_1958',
      'sca_sd4842_1_61_pottery_silicosis_registers',
      'wellcome_qf2g94xt_1843_childrens_employment',
      'wellcome_ue2au54w_1863_childrens_employment',
      'wellcome_x8jwujfw_1864_arlidge_stoke_mortality',
      'wellcome_yb4b65uj_1892_arlidge_occupations',
      'wellcome_px3u7h7w_1893_potteries_inquiry_c7240',
      'wellcome_tfgdgda4_1899_burton_lead_pottery',
      'ukpga_1864_c48_factory_acts_extension',
      'gazette_1932_33829_p3414_pottery_silicosis_regs',
      'gazette_1947_38097_p4807_pottery_health_regs',
      'gazette_1949_38518_p388_draft_pottery_welfare_regs',
      'gazette_1950_38822_p417_pottery_welfare_regs',
      'uksi_1950_65_pottery_health_welfare_regs',
      'hansard_1913_05_01_vol52_potteries_lead_poisoning',
      'hansard_1948_05_11_vol450_stoke_silicosis',
      'hansard_1949_02_01_vol460_north_staffs_pneumoconiosis',
      'hansard_1950_07_13_vol477_north_staffs_disabled_men',
      'pasttrack_15362',
    ],
  },
  'berry-hill-colliery-and-brickworks': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'dramatic',
    paragraphs: [
      'South of Bucknall and Northwood Station, Berry Hill rose as a powerhouse of coal and fireclay. As early as 1748, Godfrey Clarke leased Berry Hill coal mines to Jeremiah Smith of Great Fenton. By 1803, estate letters already tracked the expanding pits.',
      'Pottery masters soon saw the value of fuel right beside their ovens. By 1841, William Taylor Copeland was operating Berry Hill Colliery. Across the next century, the colliery spread over three neighbouring sites between Botteslow and Fenton.',
      'Deep shafts needed heavy steam pumps to keep underground galleries dry. A 1913 parish boundary order even marked Berry Hill Colliery Pumping Station as a landmark beside Leek Road. In 1943, wartime miners transferred here from New Haden Colliery to keep coal flowing.',
      'Nationalisation brought pithead baths and fresh investment in 1947, while the old private colliery company wound up in 1952. Yet the deep coal seams could not last forever. National Coal Board files closed Berry Hill Colliery for good by 1962.',
      'Even after the winding wheels stopped, Berry Hill stayed busy. The National Coal Board ran an Area Surveying Office, a Computer Centre, and an Archive Centre there into 1977. Meanwhile, Berry Hill Brickworks kept firing clay bricks well into 1970.',
    ],
    spotToday:
      'Look south from the Bucknall valley toward Berry Hill Fields and Fenton, where green reclaimed slopes now cover the vanished spoil tips, pit yards, and brickworks.',
    didYouKnow:
      'In May 1956, Berry Hill Colliery earned a Queen’s Birthday Honours citation just a few years before the deep pit closed for good!',
    openQuestions: [
      {
        question:
          'Where exactly did Berry Hill Colliery’s three successive shaft sites stand across Botteslow and Fenton?',
        clue: 'National Coal Board closure and photographic files (TNA COAL 77/559, COAL 80/96, and COAL 80/1293) alongside 19th-century OS 25-inch sheets chart the three pit yards.',
      },
      {
        question:
          'What survives in the National Coal Board photographic negatives of Berry Hill’s 1962 Computer Centre and 1977 Archive Centre?',
        clue: 'TNA COAL 80/95 (1962–1963) and COAL 80/1292 (1977) hold official NCB photographs of Berry Hill’s post-closure technical and archive buildings.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: "There's Diamonds Under the Dirt (1972)",
        year: '1972',
        url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
        matchNote:
          'Documents Stoke-on-Trent’s coal-mining heritage and the green reclamation of pit tips like Berry Hill.',
      },
      {
        kind: 'youtube',
        youtubeId: 'k0Hcpi4JNOg',
        title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
        channel: '@5DVIDEO (YouTube)',
        matchNote:
          'Follows the coal-hauling railway corridor immediately north of Berry Hill Colliery and its spoil horizon.',
      },
    ],
    sourceIds: [
      'sro_dw1733_c_3_96_berry_hill',
      'london_gazette_1913_all_saints',
      'hansard_1946_berry_hill_new_haden',
      'london_gazette_1952_berry_hill_39592',
      'london_gazette_1956_berry_hill_40787',
      'london_gazette_1965_berry_hill_43568',
      'london_gazette_1969_berry_hill_44961',
      'london_gazette_1970_berry_hill_45024',
      'tna_coal34_74_berry_hill',
      'tna_coal34_1049_berry_hill',
      'tna_coal35_85_berry_hill',
      'tna_coal38_944_berry_hill',
      'tna_coal77_558_berry_hill',
      'tna_coal77_559_berry_hill',
      'tna_coal80_95_berry_hill',
      'tna_coal80_96_berry_hill',
      'tna_coal80_1292_berry_hill',
      'tna_coal80_1293_berry_hill',
      'vch_w86_staffs_vol8_fenton',
      'pasttrack_7089',
    ],
  },
  'milton-fenton-manor-branch-railways': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Post-War'],
    tone: 'tragic',
    paragraphs: [
      'Before roads took over, North Staffordshire Railway branch lines stitched this valley together. In 1863, Board of Trade inspectors walked the new Biddulph branch. Engineer Charles Cheffins signed contract plans for the Leek and Tunstall lines in February 1864. Within a year, Parliament backed the Potteries Loop Line through Hanley.',
      'Running trains over a working coalfield was never easy. On 14 August 1872, an accident at Cheddleton Junction brought railway inspectors north to learn what went wrong. A year later, engineers drew urgent plans of Chatterley Company coal galleries dug directly beneath Loop Line tracks at Pinnox Colliery.',
      'Still, branch stations anchored daily life from Fenton to the Moorlands. Safety inspectors checked Fenton Manor in 1889, Ford Green in 1895, and Hanley in 1896. They also watched busy crossings at Fenton and Birches Head. Meanwhile, Endon and Leek Brook East Junction kept trains flowing toward the Churnet Valley.',
      'That busy rail web faded far faster than locals expected. Passenger trains stopped running between Leek and Stoke in 1956. The move cut off Milton, Bucknall, and Fenton Manor overnight. In May 1959 and February 1964, Leek MP Harold Davies pressed ministers in Parliament. He learned no social-cost study had ever been done.',
      'In July 1964, ministers boasted of spending £1.75 million on main-line station upgrades while local branches withered. Hanley York Street closed for good in 1969. By 1972, British Railways had sold the Potteries Loop Line trackbed to Stoke-on-Trent. Steel rails soon gave way to quiet greenway paths.',
    ],
    didYouKnow:
      'In 1887, the North Staffordshire Railway leased the Railway Tavern on Mill Street in Hanley to Northampton Brewery for seven years. Station pubs and branch lines grew side by side.',
    spotToday:
      'Follow the Biddulph Valley Way past Milton’s surviving stone station building, or trace the greenway cut where the Potteries Loop Line once curved out of Hanley.',
    openQuestions: [
      {
        question:
          'What exact signalling changes did Board of Trade inspectors demand at Fenton Manor Station in 1889 and Fenton Level Crossing in 1897?',
        clue: 'TNA MT 6/500/1 (1889) and MT 6/1063/15 (1897–1902) hold the original handwritten inspector notes and diagrams at Kew.',
      },
      {
        question:
          'How much did the City of Stoke-on-Trent pay British Railways for the Potteries Loop Line trackbed in 1970–1972?',
        clue: 'TNA AN 169/686 preserves the British Railways Board property disposal file and conveyance plans for the Tunstall and Newfields branches.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'k0Hcpi4JNOg',
        title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
        channel: '@5DVIDEO (YouTube)',
        matchNote:
          'Follows the exact Biddulph Valley coal-train route south from Milton through Bucknall toward Fenton Manor.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures Stoke-on-Trent in September 1964, weeks after Parliament debated the 1956 Leek–Stoke branch closure and main-line upgrades.',
      },
    ],
    sourceIds: [
      'tna_mt6_28_49_nsr_biddulph_branch_1863',
      'tna_mt6_28_64_nsr_biddulph_branch_1863',
      'tna_mt6_108_6_nsr_wall_grange_station_1873',
      'tna_mt6_109_6_nsr_potteries_loop_line_1873',
      'tna_mt6_109_21_nsr_potteries_loop_line_ext_1873',
      'tna_mt6_500_1_nsr_fenton_manor_1889',
      'tna_mt6_730_1_nsr_ford_green_station_1895',
      'tna_mt6_735_13_nsr_hanley_1896',
      'tna_mt6_1063_15_nsr_fenton_level_crossing_1897',
      'tna_mt6_1035_4_nsr_cheddleton_junction_1901',
      'tna_mt6_1425_12_nsr_fenton_1905',
      'tna_mt6_1701_16_nsr_endon_station_1908',
      'tna_mt6_1958_8_nsr_endon_leek_brook_1910',
      'tna_mt6_2294_7_nsr_leek_brook_east_junction_1914',
      'tna_rail532_31_nsr_contract_plans_1864',
      'pa_yhl_po_pb_3_plan1865_n17_loop_line',
      'pa_yhl_po_pb_1_1865_loop_line_act',
      'tna_rail1053_61_238_cheddleton_accident_1872',
      'tna_rail532_188_pinnox_coal_workings_1873',
      'tna_rail532_145_fenton_sewers_agreement_1884',
      'tna_rail532_150_railway_tavern_hanley_1887',
      'tna_an155_369_etruria_hanley_york_street_1969',
      'tna_an169_686_potteries_loop_line_sale_1970',
      'ukla_1863_c158_nsr_additional_powers',
      'ukla_1864_c232_nsr_tunstall_line',
      'ukla_1864_c308_nsr_new_works',
      'ukla_1864_c309_nsr_branches',
      'london_gazette_22913_potteries_loop_line_1864',
      'london_gazette_23360_nsr_tunstall_loop_1868',
      'london_gazette_23403_potteries_loop_alignment_1868',
      'london_gazette_23497_nsr_branches_loop_1869',
      'hansard_1959_05_13_branch_lines_staffordshire',
      'hansard_1964_02_12_leek_stoke_line_closure',
      'hansard_1964_07_01_north_staffs_stations_modernisation',
      'ia_nsr_official_illustrated_guide_1908',
      'ia_bot_railway_returns_1874',
    ],
  },
  'street-rails-to-motor-buses-pet-pmt': {
    routeTier: 'extension',
    themeIds: ['corridor', 'industry'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Interwar & WWII', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'Before red buses ruled Leek Road, steel rails ran down the middle of Potteries streets. North Staffordshire Tramways formed in 1878. By 1882, it held four orders to run steam trams from Stoke and Longton into Hanley. Smoky engines rattled past shops under strict Board of Trade speed rules.',
      'A cleaner electric era arrived as the new century dawned. After the 1896 extension order passed, crews strung overhead wires across Hanley. In 1905, engineers raised Cauldon Bridge so tram rails could climb smoothly toward Bucknall. By 1907, Potteries Electric Traction cars hummed along the valley.',
      'Yet streetcars soon met a nimble rival after the Great War: the motor bus. In 1922, the tram firms asked Parliament for powers to run buses and drop old tracks. Abandonment orders began stripping lines away by 1926. Even then, the network still held £845,000 in authorized capital.',
      'The end came on one crisp summer day. Government transport returns fix 11 July 1928 as the final day electric trams ran across the Potteries. The old tram company voted to wind up in March 1932. It handed its books to Potteries Motor Traction in October 1935.',
      'With trams gone, riders felt trapped by bus fares and took their fight to Parliament. In late 1935 and February 1936, local MPs MacLaren, Ellis Smith, Wedgwood, and Hollins pressed Minister Leslie Hore-Belisha over rejected fare cuts. They showed how a 1933 inquiry had refused to inspect the bus firm’s books.',
    ],
    didYouKnow:
      'In its last full operating year before 11 July 1928, the Potteries tram system still carried £735,000 in paid-up capital across its Six Towns street network.',
    spotToday:
      'Stand at Cauldon Bridge where Bucknall New Road crosses the Caldon Canal, and picture the raised 1905 road deck built to carry electric tram rails out of Hanley.',
    openQuestions: [
      {
        question:
          'What fare tables and profit margins were hidden inside the Potteries Motor Traction books that Sir Henry Wynne declined to inspect in 1933?',
        clue: 'Check post-war Ministry of Transport and British Transport Commission files (TNA AN 13/864 and BD 23/111) alongside local Stoke-on-Trent council minutes.',
      },
      {
        question:
          'How quickly were the steel tram rails lifted from Bucknall Road and Cauldon Bridge after services ended on 11 July 1928?',
        clue: 'Stoke-on-Trent City Highways Committee minutes from 1928–1930 should record track-lifting and road-reinstatement contracts with PET.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Shows PMT motor omnibuses crowding Hanley’s streets in 1960, thirty-two years after the last Potteries electric tram ran.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures daily bus commuters and street life along the Hanley–Bucknall corridor during the height of PMT operations.',
      },
    ],
    sourceIds: [
      'tna_bt31_30923_12663_nst_co_ltd_1878',
      'tna_mt6_306_1_nst_stoke_longton_1879',
      'tna_mt6_285_7_nst_byelaws_1881',
      'tna_mt6_882_9_nst_steam_electric_1886',
      'tna_mt6_899_4_pet_extension_time_1897',
      'tna_mt6_915_6_pet_byelaws_1899',
      'tna_mt6_932_2_pet_electrification_1899',
      'tna_mt6_1009_11_pet_construction_1896',
      'tna_mt6_1158_pet_consolidated_working_1897',
      'tna_mt6_1423_4_pet_tunstall_extension_1905',
      'tna_mt6_1455_2_potteries_light_railway_regs_1906',
      'tna_mt6_1856_potteries_ns_light_railway_1897',
      'tna_an13_864_stoke_omnibus_group_1950',
      'tna_bd23_111_pmt_ltd_1959',
      'pa_yhl_po_pb_3_plan1880_n6_nst_order',
      'pa_yhl_po_pb_3_plan1896_p10_pet_order',
      'london_gazette_24787_nst_order_1879',
      'london_gazette_24908_nst_extensions_1880',
      'london_gazette_25417_nst_steam_power_1884',
      'london_gazette_26684_pet_order_1895',
      'london_gazette_27379_nst_electric_bill_1901',
      'london_gazette_27985_pet_byelaws_1907',
      'london_gazette_32770_pet_nst_abandonment_bill_1922',
      'london_gazette_33166_pet_abandonment_order_1926',
      'london_gazette_33445_pet_nst_abandonment_order_1928',
      'london_gazette_33806_nst_winding_up_1932',
      'london_gazette_34205_nst_books_to_pmt_1935',
      'ukla_1879_c193_tramways_orders_confirmation',
      'ukla_1880_c173_tramways_orders_confirmation',
      'ukla_1881_c105_tramways_orders_confirmation',
      'ukla_1882_c138_tramways_orders_confirmation',
      'ukla_1896_c166_tramways_orders_confirmation',
      'hansard_1935_12_11_omnibus_fares_stoke',
      'hansard_1936_02_12_omnibus_fares_stoke',
      'hansard_1936_02_19_omnibus_fares_stoke',
      'ia_mot_tramways_return_1927_28',
      'ia_mot_tramways_return_1928_29',
    ],
  },
  'corridor-catholic-missions-and-parishes': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Quiet faith took root here long before the first streetcars clanged past. As early as 1657, Catholic families kept their worship alive in Bucknall and Cobridge. By the 1780s, St Peter’s mission had opened in Cobridge. In November 1837, its chapel gained legal power to host weddings.',
      'As pottery rows climbed the hills, churches followed the workers. In January 1845, Christ Church in Cobridge received its own district reaching across Sneyd Green and Abbey Hulton. Soon after, Hanley’s Catholics gathered in a modest chapel school on Foundry Lane, registered for marriages in 1861. Thirty years later, in October 1891, a grander Sacred Heart church on Jasper Street took its place.',
      'Parish lines shifted again as streets filled in. Anglican grants strengthened St Jude in Hanley and Christ Church in Cobridge, while Bucknall with Bagnall moved deaneries in 1920. Mission churches like St Michael on Bucknall Old Road and St Margaret on Victoria Road brought Sunday bells close to cramped terraces. Catholic families built new homes of worship at Birches Head in 1928 and at Our Lady and St Benedict in Abbey Hulton by 1938.',
      'Old brick schools stood beside those altars for generations. St Peter’s moved from Grange Street to a new Waterloo Road church in 1937, yet its classrooms kept serving local children for decades. In July 1978, education ministers still listed Sacred Heart and Birches Head Catholic schools in Victorian buildings, with Cobridge and Abbey Hulton Middle in Edwardian rooms. By December 1989, fresh capital funds still backed St Peter’s governors in Cobridge.',
      'Some doors eventually closed as congregations shrank and neighbourhoods changed. Holy Trinity at Hope came down in the early post-war years, and St Michael in Fenton closed in 1972. In October 1976, seven Anglican parishes from Birches Head to Cobridge joined forces as the Hanley Team Ministry. Even the old Bucknall Old Road mission saw its marriage licence end in June 2024, leaving brick facades as quiet witnesses to centuries of devotion.',
    ],
    didYouKnow:
      'In 1876, Father Hendren led Cobridge’s Catholic mission while Father William Molloy served Hanley’s Foundry Lane congregation.',
    spotToday:
      'Pause by Our Lady and St Benedict on Abbey Lane in Abbey Hulton, then glance down toward Bucknall Old Road where brick church walls still anchor the hillside.',
    openQuestions: [
      {
        question:
          'Where did Bucknall and Cobridge recusant families gather quietly for Mass between 1657 and the founding of St Peter’s mission in the 1780s?',
        clue: 'Check Birmingham Archdiocesan Archives mission registers and Staffordshire Quarter Sessions recusant rolls for Cobridge and Bucknall.',
      },
      {
        question:
          'What happened to the interior fittings and stained glass of St Michael’s mission church on Bucknall Old Road after its marriage licence ended in June 2024?',
        clue: 'Diocese of Lichfield faculty papers and Stoke-on-Trent planning notices for Bucknall Old Road should record any recent conversion or fittings transfer.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          'Captures Abbey Hulton community processions in 1937, the very year St Peter’s moved to Waterloo Road and Our Lady and St Benedict began rising on Abbey Lane.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Shows the surrounding Hanley, Cobridge, and Bucknall streets in 1964, just months after Bert Bentley photographed these corridor churches and schools.',
      },
    ],
    sourceIds: [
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
    ],
  },
  'corridor-breweries-bakeries-and-markets': {
    routeTier: 'extension',
    themeIds: ['village', 'industry'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'everyday',
    paragraphs: [
      'Every shift at the kilns and pits began with warm bread, market meat, and a pint after work. In 1825, a local Act gave Burslem formal rules for its markets and streets. Near Bucknall, corn mills ground grain while Malthouse Road took its name from local brewing. By 1901, Shelton Brewery became Dix and Company Limited. Nearby on Hope Street, Young’s Hanley Brewery ran until creditors wound it up after 1907.',
      'Keeping food clean in dense terraced streets was a hard daily fight. In 1895, Hanley officers checked bakehouses under new rules banning fresh cellar ovens. They also tested 120 samples of milk, butter, and whiskey. Burslem inspectors tackled dirty bakehouses and yards too, facing a sharp court appeal over a cellar bakery in 1905. By 1909, Hanley counted 49 bakehouses with zero cellar ovens left, beside 22 meat yards.',
      'After the Six Towns joined together, city officers patrolled hundreds of corner shops and ovens. Fresh powers under the 1923 Act backed their rounds from Milton’s Maunders Road bakery to Caudwell’s in Shelton. In 1930, trader Albert Matthias ran stalls in both Hanley and Stoke Markets. Five years later, in 1935, officers counted 48 slaughterhouses across the city. Two sat right in Bucknall, ten in Hanley, and eight in Burslem.',
      'Meat supply soon became a national fight. In July 1939, ministers named Stoke-on-Trent a reserve finalist for new central meat plants. War rationing pushed Hanley’s Public Abattoir hard, with over 92,000 animals checked in 1947 alone. Through the 1950s, local MPs Barnett Stross and Harriet Slater spoke up in Parliament. They pressed for cleaner bread, fair night hours for small bakers, and strict checks on bad meat.',
      'Inspectors stayed busy even as old sites gave way to concrete. In 1957, city officers checked over 51,000 animal units and condemned 178 tons of unfit meat. By 1960, courts fined traders for dirty ovens and for selling washing soda as pure cane sugar. Six years later, civic leaders planned to clear Hanley’s old Public Abattoir for the new Civic Centre. Yet local brewing lived on when Parliament praised Burslem’s Titanic Brewery in 2020.',
    ],
    didYouKnow:
      'In 1932, Stoke-on-Trent inspectors oversaw eight tripe-boiling works, the Mollart Street Skin Yard in Hanley, and 348 shops and bakehouses.',
    spotToday:
      'Look along Malthouse Road in Bucknall and Maunders Road in Milton to picture the small bakeries, corner shops, and brewhouses that fed nearby terraces.',
    openQuestions: [
      {
        question:
          'Which exact Bucknall yards held the one registered and one licensed slaughterhouse recorded in Stoke-on-Trent’s 1935 health tally?',
        clue: 'Stoke-on-Trent Sanitary Committee slaughterhouse registers at Stoke-on-Trent City Archives should name the Bucknall licensees and street addresses.',
      },
      {
        question:
          'When did the last independent family bakehouse stop firing its ovens on Maunders Road in Milton?',
        clue: 'Check 1960s Kelly’s Directories for Milton alongside Stoke-on-Trent planning registers after the 1968–1970 Maunders Road bridge weight orders.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Filmed in 1960, the exact year Stoke-on-Trent’s health officers brought food-hygiene prosecutions over dirty bakehouses and adulterated sugar.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures everyday Potteries street markets, corner shops, and working life in the same year Bert Bentley photographed Milton’s bakery and Bucknall’s Malthouse Road.',
      },
    ],
    sourceIds: [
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
    ],
  },
  'corridor-hartshill-infirmary-and-workhouse': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Edwardian & WWI', 'Interwar & WWII', 'Post-War'],
    tone: 'uplifting',
    paragraphs: [
      'Before the National Health Service, getting sick in the Potteries meant facing a hard choice. One road led to the North Staffordshire Infirmary, which began by public subscription at Etruria in 1815. By the 1860s the old wards were bursting at the seams. Local trustees bought fresh land up on the hill at Hartshill and built a bright new pavilion hospital.',
      'Good buildings were only half the battle. In 1868, the Earl of Harrowby and local committee men wrote straight to Florence Nightingale’s training school in London, begging for skilled nurses. Trained matrons soon reshaped ward life, and by 1875 the hospital was training new surgeons too. Doctor John Thomas Arlidge spent thirty-seven years on those wards, proving to the nation how potters’ flint dust and lead glaze ruined working lungs.',
      'Keeping the Hartshill wards open took real grit from ordinary families. Pottery workers and miners dropped weekly pennies into Hospital Saturday books and workplace collections. In 1917, house governor Basil Rhodes explained how those steady weekly coins kept the infirmary running through the First World War. When King George the Fifth laid an extension stone in 1925, the hospital won its Royal title.',
      'Just down London Road stood a far harsher roof: the old Spittals Workhouse. For generations, Stoke and Wolstanton families dreaded its gates, where paupers were logged in admission and creed books. Slowly, local pride began to turn the workhouse into a proper civic hospital. By the late 1930s, the council had added new mental wards and a modern maternity unit.',
      'Everything changed in 1948. Parliament swept away the old Poor Law, and both Hartshill Royal Infirmary and the former workhouse—now City General Hospital—joined the new National Health Service. Even then, the fight was not over. In 1957, local MPs pressed ministers in Westminster to replace aging wooden hospital huts and tackle lung disease across the kilns and pits.',
    ],
    didYouKnow:
      'In June 1925, King George the Fifth noted that his extension stone at Hartshill continued the exact hospital work his own father had started in 1866.',
    spotToday:
      'Head along the ridge between Etruria, Hartshill, and London Road to see where the voluntary infirmary and the former workhouse hospital grew side by side.',
    openQuestions: [
      {
        question:
          'Which Bucknall and Hanley pottery firms ran the largest workplace penny-a-week clubs in the 1935–1948 Hospital Saturday books?',
        clue: 'Inspect the Hospital Saturday workers’ subscription ledger at Staffordshire County Record Office to trace individual factory totals.',
      },
      {
        question:
          'How long did the post-war wooden hospital huts questioned in Parliament in March 1957 remain in patient use at Hartshill?',
        clue: 'Compare Stoke-on-Trent Hospital Management Committee capital minutes with 1960s aerial surveys of the Hartshill site.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Filmed a year after the 1959 pottery industrial health survey, showing the civic institutions and working streets served by Hartshill and City General.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Captures Potteries working life and urban renewal during the post-war NHS era across Stoke-on-Trent.',
      },
    ],
    sourceIds: [
      'tna_birm_1815_nsi_subscribers_ms3219',
      'tna_c54_10321_6_hartshill_infirmary_1825',
      'tna_c54_16183_16_hartshill_infirmary_1864',
      'lma_nightingale_1868_harrowby_wardroper',
      'lma_nightingale_1868_bishop_wardroper',
      'lma_nightingale_1871_nsi_byelaws',
      'lma_nightingale_1873_wedgwood_bonham_carter',
      'tna_copy1_392_294_nsi_medical_staff_1888',
      'sro_d5188_a_nsri_committee_minutes',
      'sro_d3357_nsri_institutional_records',
      'sca_sd1321_nsri_admin_records',
      'sro_d6140_nsri_hospital_saturday_1935',
      'epmc_1899_bmj_arlidge_obituary',
      'epmc_1913_hospital_nsi_remodelling',
      'epmc_1917_hospital_nsi_workers_subscriptions',
      'epmc_1922_bmj_spanton_obituary',
      'tna_mh13_84_76_stoke_guardians_1853',
      'tna_mh12_11500_stoke_union_1897',
      'sro_ad12_stoke_wolstanton_poor_law_union',
      'sca_sd1891_city_general_hospital_london_road',
      'sro_d4883_london_road_chaplain_reports',
      'tna_mh52_727_london_road_mental_wards_1936',
      'tna_mh52_728_london_road_maternity_unit_1936',
      'lg_1875_24233_nsi_rcs_accreditation',
      'eg_1919_13483_nsi_sister_marian_gilmore',
      'tna_ho144_5282_nsri_royal_prefix_1925',
      'lg_1925_33057_king_george_v_nsi_stone',
      'tna_mh66_911_stoke_health_survey_1935',
      'tna_dt33_1538_city_general_nurse_training',
      'sca_sd2007_stoke_hmc_nhs_finance_1948',
      'tna_mh52_729_national_assistance_scheme_1949',
      'wellcome_stoke_moh_1893',
      'wellcome_stoke_moh_1947',
      'hansard_1947_national_assistance_bill_stross',
      'hansard_1956_pneumoconiosis_north_staffs',
      'hansard_1957_nsi_wooden_huts_extensions',
      'ia_hmso_1959_pottery_industrial_health_survey',
    ],
  },
  'corridor-brickworks-and-marl-holes': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'dramatic',
    paragraphs: [
      'Long before a single terraced street rose along the corridor, the Potteries sat on a buried treasure of tough red clay. Geologists call this thick band of mudstone the Etruria Marl. Paired with shallow coal seams, it gave local builders red bricks, blue roof tiles, and heat-proof saggers for the bottle ovens. By 1802, landowners in Fenton were already leasing fields to dig clay and marl.',
      'As the Six Towns exploded in size, brickmakers tore straight into the hillsides. In 1847, builders dug clay right along the line of a planned Hanley street and fired their bricks on the spot. Potworks in Shelton bought up adjoining marl banks to keep kilns fed. Around Berry Hill, Fenton Manor, Cobridge, and Sneyd, deep terraced quarries opened right beside the pit headstocks.',
      'The brick trade was a brutal boom-and-bust game. Between 1896 and 1907, a whole wave of local clay firms at Hanley, Northwood, Cobridge Hall, and Burslem went bust and wound up their books. Yet tough survivors hung on for decades. Sneyd Brickworks passed into National Coal Board hands after the war, traded land at Hot Lane in 1965, and drew water to keep its presses running.',
      'All that digging left giant scars across the city. In 1954, Stoke MP Harriet Slater warned Parliament that marl holes and spoil heaps left children with almost no playing fields. Five years later, MP Ellis Smith described craters four times the size of the House of Commons. Even when housing slowed in 1957, unsold bricks stacked up across Berry Hill Works for five straight months.',
      'By 1971, Stoke-on-Trent was spending roughly one million pounds every year to fill those yawning pits and reclaim the ground. Yet the clay had one last surprise. Local MP Robert Cant noted in 1975 that the soft cushion of Etruria marl actually helped absorb mining subsidence beneath the city. When Berry Hill Brickworks finally wound up in 1986, grass and parkland were already healing the rim.',
    ],
    didYouKnow:
      'In December 1959, Stoke MP Ellis Smith told Parliament that some local marl holes gaped four times wider than the House of Commons chamber itself.',
    spotToday:
      'Pause near Berry Hill, Fenton Manor, and Cobridge to spot the sudden dips, greened embankments, and parkland hollows left where deep red clay quarries once dropped away.',
    openQuestions: [
      {
        question:
          'Where exactly did the 1847 Church Street brick-burning trench run in Hanley before terraces covered the cut?',
        clue: 'Overlay the 1847 Staffordshire deed plan onto the 1878 Ordnance Survey 1:2,500 sheet for Hanley.',
      },
      {
        question:
          'Which filled-in marl pits around Berry Hill and Fenton Manor received the earliest 1970s city reclamation grants?',
        clue: 'Check Stoke-on-Trent City Council derelict-land reclamation schedules from 1971–1976 at Stoke-on-Trent City Archives.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Filmed just months after Stoke MPs described giant marl holes in Parliament, capturing the scarred industrial skyline before 1970s reclamation.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Shows the working brickfields, pit tips, and changing industrial landscape photographed by Bert Bentley across Fenton, Cobridge, and Sneyd in 1963.',
      },
    ],
    sourceIds: [
      'tna_coal36_96_sneyd_collieries_brickworks',
      'sro_d4452_4_12_3_sneyd_brickworks_exchange_1965',
      'tna_bt31_9325_cobridge_hall_fireclay_1901',
      'tna_bt34_1741_cobridge_hall_fireclay_liquidator',
      'cheshire_sp4_4937_7_cobridge_brickworks_lease_1914',
      'cheshire_sp4_5098_19_cobridge_mines_barrier_1915',
      'sro_d5102_20_eastwood_mousecroft_brickworks',
      'sro_d5102_41_highfield_tileries_etruria_marl_1915',
      'sro_d5102_69_sun_street_hanley_marl_workings',
      'sro_d5374_4_22_23_oldfield_brickworks_fenton_1955',
      'tna_bt31_6624_hanley_brick_co_1896',
      'tna_bt31_9419_northwood_brick_marl_1901',
      'sca_sd4842_1802_fenton_vivian_marl_lease',
      'sro_d3272_3_3_fenton_low_brick_tile_1878',
      'sro_d3272_1_17_hanley_church_street_marl_1847',
      'sro_dw1752_1844_shelton_hanley_marl_bank',
      'tna_bt31_10240_burslem_brick_marl_1903',
      'tna_bt34_1898_burslem_brick_marl_liquidator',
      'tna_bt51_107_woolliscroft_brick_design_1901',
      'lpl_ece_1930_hanley_rectory_johnson_fireclay',
      'lg_1878_24565_fenton_low_brick_dissolution',
      'lg_1902_27476_cobridge_hall_fireclay_egm',
      'lg_1902_27498_cobridge_hall_fireclay_creditors',
      'lg_1905_27814_burslem_brick_marl_winding_up',
      'lg_1906_27899_hanley_brick_co_winding_up',
      'lg_1907_28019_northwood_brick_marl_strikeoff',
      'lg_1966_43946_sneyd_brickworks_water_licence',
      'lg_1985_50320_berry_hill_brickworks_winding_up',
      'lg_1986_50585_berry_hill_brickworks_final_meeting',
      'hansard_1954_marl_holes_sports_facilities',
      'hansard_1956_marl_holes_housing_subsidies',
      'hansard_1957_berry_hill_brick_stockpiles',
      'hansard_1959_marl_holes_four_times_chamber',
      'hansard_1971_stoke_marl_hole_reclamation',
      'hansard_1975_etruria_marl_cushion_subsidence',
      'bgs_lexicon_etruria_formation_etm',
      'bgs_borehole_sj94nw17_berry_hill',
      'bgs_borehole_sj84se76_fenton_manor',
    ],
  },
  'corridor-sewage-destructor-baths': {
    routeTier: 'extension',
    themeIds: ['industry', 'corridor'],
    timelineEras: ['Victorian', 'Edwardian & WWI', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'investigative',
    paragraphs: [
      'In Victorian Hanley, dirty drains and pit back-water turned low streets into a daily health threat. By 1853, local surveyor Liddle Elliot was already mapping broken roads and open sewers across Hanley and Shelton. In 1862, Henry Peters at the Shakespeare Inn complained that coal-pit water was backing straight into town drains. Within six years, inspector Robert Rawlinson arrived to examine the mess as local boards tried to clean up the upper Trent.',
      'Rubbish piled just as fast as sewage. In 1896, Hanley health officer Dr John Clare condemned the foul refuse tips at Tinkersclough and demanded a modern furnace. The next year, councillors travelled to Leeds to inspect a working destructor plant. Soon the Hanley Refuse Destructor Works was roaring beside Cromer Road and the Caldon Canal, burning household ash and condemned waste out of sight.',
      'Down along Leek Road, engineers tackled an even bigger puzzle. Between 1902 and 1905, Staffordshire health officer Dr George Reid teamed up with engineers Willcox and Raikes to build experimental biological filter beds at Hanley Sewage Works. Their fine-grain beds used living bacteria to purify foul water on a grand scale. Soon two and a half acres of percolating filters were running smoothly, turning Hanley into a national model.',
      'Yet the ground beneath Stoke-on-Trent never stayed still. Coal seams mined below the city cracked pipes, buckled drains, and wrecked civic buildings. In 1951, Dr Barnett Stross praised a new sewerage section serving over 200,000 people. Even so, MP Ellis Smith warned Parliament in 1957 that mining subsidence had shut public baths and collapsed sewage works across the city.',
      'Industrial waste kept testing local streams for decades. In 1947, MPs described Fowlea Brook running deep red-brown with tar acids and phenol, and in 1970 the city backed a £1.5 million works upgrade. Two decades later, permanent storm-overflow consents still emptied into the Trent near Ivy House Road. Even in 2024, Stoke MPs pressed Westminster over hundreds of sewage dumps still hitting the Trent and Fowlea Brook.',
    ],
    spotToday:
      'Pause beside the Caldon Canal towpath near Cromer Road Bridge in Northwood. The old destructor yard stood right beside the cut, while the green valley south along Leek Road marks where Hanley’s pioneering filter beds once ran.',
    didYouKnow:
      'Dr George Reid’s Hanley trials achieved over sixty percent purification in septic tanks alone, earning twenty-two separate mentions in Arthur Martin’s 1905 national engineering handbook!',
    openQuestions: [
      {
        question:
          'When did the last brick furnace chimney come down at the Cromer Road Refuse Destructor Works?',
        clue: 'Bert Bentley photographed the standing destructor buildings in October 1964 (Past Track 38983), and city cleansing committee minutes in Stoke-on-Trent City Archives should pin down demolition.',
      },
      {
        question:
          'How much of the original 1905 Willcox and Raikes filter-bed brickwork still lies buried beside Leek Road?',
        clue: 'Staffordshire MOH reports (1904–1908) and the 1923 compulsory sewage-land plan (YHL/PO/PB/3/plan1923/S3) map the exact boundaries of the Leek Road works.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          'Follows the exact Northwood and Cromer Road canal stretch that ran past Hanley’s refuse destructor yard.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Look Around: 23.09.1964: The Potteries (1964)',
        year: '1964',
        url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
        matchNote:
          'Filmed weeks before Bert Bentley photographed the Cromer Road Refuse Destructor in October 1964.',
      },
    ],
    sourceIds: [
      'tna_mh13_84_45_hanley_shelton_sewerage_1853',
      'tna_mh13_84_208_hanley_drainage_flooding_1862',
      'tna_mh13_84_239_hanley_sanitary_byelaws_1867',
      'tna_mh13_84_249_hanley_nuisances_removal_1868',
      'tna_mh13_84_257_hanley_rawlinson_report_1868',
      'tna_mh113_41_53_copeman_hanley_sanitary_1905',
      'tna_hlg1_741_stoke_sewerage_public_buildings_1901_1919',
      'tna_yhl_po_pb_3_plan1923_s3_stoke_sewage_lands_1923',
      'tna_hlg50_752_strongford_sewage_works_1927_1928',
      'tna_maf326_197_fowlea_brook_sewage_dept_1929',
      'wellcome_wab97a7e_hanley_moh_1896_destructor_call',
      'wellcome_x589vprq_hanley_moh_1897_leeds_destructor',
      'wellcome_sszwupbt_hanley_moh_1907_sewage_enteric',
      'wellcome_zrpa3he5_hanley_moh_1908_destructor_works',
      'wellcome_uypvqw4y_staffs_moh_1902_hanley_experimental_filters',
      'wellcome_mse9d7kq_staffs_moh_1903_hanley_trials',
      'wellcome_dcj8kn6m_staffs_moh_1904_willcox_raikes_fowlea',
      'wellcome_juyeh9hp_staffs_moh_1905_hanley_2_5_acres',
      'wellcome_x4gfny6z_staffs_moh_1906_hanley_dry_weather',
      'wellcome_shkkjv72_staffs_moh_1908_hanley_regional_model',
      'hansard_1947_07_16_fowlea_brook_phenol_pollution',
      'hansard_1951_05_31_stoke_modern_sewerage_works',
      'hansard_1957_01_31_subsidence_baths_sewage_works',
      'hansard_1958_05_19_trent_pollution_gas_liquor',
      'hansard_1970_10_29_trent_pollution_1_5m_sewage_works',
      'hansard_2021_06_22_fowlea_brook_culverts_rewilding',
      'hansard_2024_12_16_trent_fowlea_sewage_discharges',
      'london_gazette_23327_trent_purification_1867',
      'london_gazette_23681_potteries_joint_sewage_committee_1870',
      'london_gazette_23799_fowlea_brook_burslem_1871',
      'london_gazette_52294_cliffe_vale_fowlea_storm_sewage_1990',
      'london_gazette_52426_ivy_house_hanley_green_overflow_1991',
      'ia_b21358229_martin_sewage_problem_hanley_1905',
      'ia_b21358266_kershaw_royal_commission_guide_hanley_1915',
      'uk_legislation_stoke_corporation_act_1970',
    ],
  },
  'corridor-cinemas-dance-halls': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Edwardian & WWI', 'Interwar & WWII', 'Post-War'],
    tone: 'everyday',
    paragraphs: [
      'After a long shift at the potbank or pit, nothing beat a glowing screen or a lively dance floor. By 1910, the Staffordshire Cinematograph Company was already drawing plans for a new picture theatre in Hanley. Musicians from the Grand Theatre band even formed a string quintet to play local dances. In 1920, a fresh wave of venues burst open, led by the Empire, the Savoy, and the Majestic.',
      'Running a picture house was exciting, yet tough on the purse. The Savoy in Hanley faced winding-up papers in 1922, and the Empire went into liquidation in 1927. Still, bright new rivals stepped straight into the limelight. On Goodson Street stood the Capitol, while families in Fenton packed the Royal and Smallthorne crowds queued outside the Queen’s on Jupiter Street. On summer weekends, gleaming charabancs rolled out from Hanley and Mossfield for grand day trips.',
      'During the Second World War, the biggest battle over Potteries cinemas broke out over Sundays. Under the 1932 law, towns needed a formal order before screens could open on the Sabbath. On 24 September 1942, Stoke-on-Trent City Council voted forty-eight to forty-three to allow wartime Sunday shows. Four months later, Burslem MP Andrew MacLaren fought the order in Parliament, arguing loudly against Sunday opening.',
      'The crowds won out in the end. In July 1947, Parliament approved a permanent post-war Sunday cinema order for Stoke-on-Trent. Soon after, Victoria Hall in Hanley was bursting with dance troupes and packed audiences in the early 1950s. Meanwhile, local MP Dr Barnett Stross spoke up for everyday filmgoers, backing non-commercial film clubs in 1952 and pressing ministers to cut heavy entertainment taxes.',
      'Television slowly drew families away from the plush red velvet seats. Smallthorne Picture Palace was struck off the company books in 1963, the same year Bert Bentley photographed the Capitol and the Royal. Potteries Theatres wound up in 1976, and Fenton Picture Palace closed its books a year later. Yet when a local paper asked for cinema memories in 1984, hundreds of readers wrote in to remember their Saturday nights.',
    ],
    spotToday:
      'Visit Victoria Hall on Bagnall Street and the neighbouring streets around Albion Street and Goodson Street in Hanley. While the old picture palaces have mostly vanished, Victoria Hall still hosts live music and crowds.',
    didYouKnow:
      'In 1924, workers from Mossfield Colliery hired open-top charabancs to travel all the way from the Potteries to the British Empire Exhibition in London!',
    openQuestions: [
      {
        question:
          'What exact stories did North Staffordshire filmgoers send in to the 1984 newspaper appeal?',
        clue: 'Stoke-on-Trent City Archives holds the contributed letters under reference N15660922, preserving first-hand memories of usherettes, Saturday matinees, and ticket prices.',
      },
      {
        question:
          'Which Hanley street held the proposed 1910 Staffordshire Cinematograph Company theatre shown on the surviving elevation?',
        clue: 'Staffordshire Record Office D570/60/2 preserves the original front elevation drawing and district map for the proposed Hanley picture house.',
      },
    ],
    matchedFilms: [
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Six Towns (1960)',
        year: '1960',
        url: 'https://www.macearchive.org/films/six-towns',
        matchNote:
          'Captures Hanley, Fenton, and Burslem street life during the final golden years of the local picture palaces.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'Carnival of the Queens (1937)',
        year: '1937',
        url: 'https://www.macearchive.org/films/carnival-queens-1937',
        matchNote:
          'Shows 1937 Potteries community pageantry and dress at the height of the interwar cinema and dance-hall boom.',
      },
    ],
    sourceIds: [
      'tna_bt31_13069_staffs_cinematograph_1910',
      'tna_bt34_2304_staffs_cinematograph_liquidator_1910',
      'sro_d570_60_2_staffs_cinematograph_hanley_plan',
      'twa_dt_trm_1_107_grand_theatre_hanley_plans_1918',
      'tna_bt31_26220_empire_picture_house_hanley_1920',
      'tna_bt34_4617_empire_picture_house_liquidator_1920',
      'tna_bt31_26224_savoy_picture_house_hanley_1920',
      'tna_bt34_4618_savoy_picture_house_liquidator_1920',
      'tna_j13_9812_savoy_picture_house_winding_up_1922',
      'tna_bt31_32451_majestic_cinema_stoke_1920',
      'gmcro_308_1_grand_theatre_hanley_quintet',
      'pa_yhc_cl_jo_10_536_118_sunday_cinemas_stoke_1943',
      'pa_yhl_po_jo_10_10_1260_179_sunday_entertainments_stoke_1943',
      'pa_yhc_cl_jo_10_568_902_sunday_cinemas_stoke_1947',
      'sca_n15660922_north_staffs_cinema_memories_1984',
      'lg_1911_28516_staffs_cinematograph_winding_up',
      'lg_1912_28643_staffs_cinematograph_final_meeting',
      'lg_1922_32565_staffs_cinematograph_1912_resolution',
      'lg_1922_32658_savoy_picture_house_petition',
      'lg_1927_33275_empire_picture_house_liquidation',
      'lg_1932_33883_grand_theatre_hanley_creditors',
      'lg_1935_34188_majestic_cinema_stoke_resolution',
      'lg_1938_34571_danilo_stoke_land_registry',
      'lg_1943_36060_odeon_hanley_liquidation',
      'lg_1948_38262_danilo_stoke_ritz_tunstall_winding_up',
      'lg_1963_42912_smallthorne_picture_palace_strikeoff',
      'lg_1976_46847_potteries_theatres_winding_up',
      'lg_1977_47330_fenton_picture_palace_dissolved',
      'hansard_1943_01_28_sunday_cinema_opening_stoke',
      'hansard_1947_07_29_sunday_cinematograph_stoke',
      'hansard_1951_06_04_theatres_cinemas_smoking_stross',
      'hansard_1952_10_27_cinematograph_bill_clause5_stross',
      'hansard_1956_06_26_entertainments_duty_stross',
      'ukpga_1932_sunday_entertainments_act',
      'ukpga_1952_cinematograph_act',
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

export function getStoriesForLandmark(landmarkId: string): readonly EnrichedLocalStory[] {
  return ENRICHED_LOCAL_STORIES.filter((story) => story.landmarkId === landmarkId);
}

export function getStoryForLandmark(landmarkId: string): EnrichedLocalStory | undefined {
  return getStoriesForLandmark(landmarkId)[0];
}

export function getAdventureById(adventureId: WalkingAdventureId): WalkingAdventure | undefined {
  return WALKING_ADVENTURES.find((adventure) => adventure.id === adventureId);
}

export function getStoriesForAdventure(adventureId: WalkingAdventureId): EnrichedLocalStory[] {
  return ENRICHED_LOCAL_STORIES.filter((story) => story.adventureId === adventureId);
}
