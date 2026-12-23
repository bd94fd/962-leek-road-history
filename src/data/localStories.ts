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
    tone: 'everyday',
    paragraphs: [
      'Bucknall is far older than the brick terraces of Stoke-on-Trent below it. Back in 1086, William the Conqueror’s surveyors entered it in the Domesday Book as "Buchenole", and early chapel life surfaces in the 1536 Thomas Adams will and the 1563 Return. John Ward’s 1843 history records St Mary the Virgin’s 1718 stone rebuilding via an inscription in the interior: "Ligna lapis fiunt, Samuel Lea, curate.—W. Adams, warden.—1718." Rebuilt again in 1856 by Hanley architects Ward & Son—with J. Buckler’s 1848 sepia drawing preserving the earlier walls—the church was where Primitive Methodist co-founder Hugh Bourne was baptised.',
      'Separate from the 1714 Shallcross and Wood chapelry augmentation and the later 1732 Pare bequest, local benefactor William Shallcross left money in 1719—secured by a £5 yearly rent-charge on Blakelow Farm—so twelve poor Bucknall children could learn to read and write for free. White’s 1834 directory shows George and Jane Bentley running the Bucknall school together, linking directly to George Bentley as National schoolmaster in 1851. By 1868, Henry Ward built a replacement school 150 yards away on land donated by John Tomlinson, adding a girls’ and infants’ wing in 1871 as rolls climbed from 45 pupils in 1869–70 to 428 school places and 302 average attendance by 1891–92 under compulsory attendance bye-laws.',
      'Three kilometres south-east on Hayes Lane stands Grade II Ford Hayes Farmhouse, birthplace of Hugh Bourne in April 1772—dated 7 April in John Petty’s 1860 history and 3 April in later biographies. For centuries, St Mary’s at Bucknall and hilltop St Chad’s at Bagnall shared life as the united parish of Bucknall-cum-Bagnall, attested from 1670–1674 Hearth Tax rolls and the 1894 Rural Deanery schedule through the 1938 Ecclesiastical Commissioners grant serving the new Abbey Hulton estate.',
    ],
    spotToday:
      'Climb the gentle hill up to St Mary’s Church in Bucknall—look back across the valley from the ridge to see how the old hilltop village watched over the river, railway, and canal below.',
    didYouKnow:
      'In the 1666 Hearth Tax roll, 41 chargeable households (plus 29 exempt) covered Bucknall, Eaves, and Ubberley combined—not Bucknall village alone—with John Beech assessed on 5 hearths! The National Archives also preserves the 5 November 1926 Parish of Bucknall Tithe Redemption Map, recording twentieth-century parish tithe boundaries across Bucknall.',
    openQuestions: [
      {
        question:
          'Did the timber-framed pre-1718 Bucknall chapel ("Ligna lapis fiunt" — timber becomes stone) leave any medieval stonework buried beneath St Mary’s 1856 floor?',
        clue: 'J. Buckler’s 1848 sepia drawing captures the 1718 stone church before Ward & Son’s 1856 rebuild, but no archaeological floor investigation has yet recorded earlier footings.',
      },
      {
        question:
          'Where did George and Jane Bentley’s 1834 schoolroom stand before Henry Ward built the 1868 replacement 150 yards away?',
        clue: 'The 1868 Chancery trust deed and Blakelow Farm rent-charge deeds at Staffordshire Record Office may pinpoint the original 1721 schoolhouse plot.',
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
      'Before tarmac and traffic lights, riders between Hanley, Bucknall, and Leek paid at wooden tollgates. Turnpike Acts in 1771 and 1792 set up trusts to stone and drain the muddy lane. A fresh Act in 1840 straightened the main road that became Abbey Road and Leek Road.',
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
          'Where exactly did the Bucknall turnpike tollhouse stand before the trust wound up in 1875?',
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
  'milton-canal-wharves-and-station': {
    routeTier: 'extension',
    tone: 'investigative',
    themeIds: ['canal', 'industry'],
    timelineEras: ['Georgian', 'Victorian'],
    paragraphs: [
      'Follow the Caldon Canal north-east from Bucknall and the valley opens onto Milton, a busy industrial crossroads that began far more quietly. Estate papers from 1724 to 1806 record Milton Mill and Hugh Ford’s local holdings long before the cut arrived. Once canal wharves, timber lift bridges, and the Stoke-to-Leek railway line converged here in the mid-nineteenth century, Milton became a working junction of water, coal, and iron.',
      'Company files and London Gazette notices trace the heavy industries that crowded onto those sidings: Josiah Hardman’s tar-distilling and chemical works from 1873, the British Aluminium Company’s rolling mills, and Bullers Ltd.’s electrical porcelain factory. Around them grew a self-contained village with its own chapelry of St Philip and St James from 1865, benefit building society, and schools.',
      'Johnson Brothers’ narrowboats still worked the wharves well into the twentieth century, and Bert Bentley’s 1964 photographs caught the bridges, works, and Milton Station just before passenger trains stopped. In January 1975, a Land Registry notice recorded Allied Insulators Ltd. registering freehold title to part of Milton Works on Leek New Road alongside Albion Works in Longton—showing how electrical porcelain manufacturing carried on along the valley long after the steam engines left.',
    ],
    spotToday:
      'Along the Caldon Canal towpath past Carmountside to Milton Bridge and Foxley Bridge, you can still trace the old wharf edges, canal bridges, and the wooded embankment of the Stoke-to-Leek railway running beside the water.',
    didYouKnow:
      'During the Second World War, Bucknall residents sheltering from the 23 August 1942 Heath House Lane bomb believed the German aircraft had been aiming for the British Aluminium Works rolling mills up the canal at Milton!',
    openQuestions: [
      {
        question:
          'Do any surviving British Aluminium Company shift logs or wartime ARP records confirm whether Milton’s rolling mills were targeted during the August 1942 raid?',
        clue: 'Stoke-on-Trent City Archives (SD 2018 British Aluminium records) and wartime Civil Defence incident books.',
      },
      {
        question:
          'Which of the early nineteenth-century wharf basins shown on Staffordshire Record Office Caldon Canal plans can still be traced beneath modern Milton banks?',
        clue: 'Staffordshire Record Office (D3191/1/4 early Caldon Canal Milton plan) compared against current towpath brickwork.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'Qyi4LJoEyBY',
        title: 'Discovering the Old Milton Junction on the Leek to Stoke-on-Trent Line',
        channel: '@HenrysAdventures (YouTube)',
        matchNote:
          'Ground-level walk exploring the former Milton Junction north of Abbey Hulton along the Stoke-to-Leek railway corridor.',
      },
      {
        kind: 'archive',
        archive: 'MACE',
        title: 'The Caldon Canal — A Cut Above the Rest (1972)',
        year: '1972',
        url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
        matchNote:
          '1972 colour documentary following the Caldon Canal through Hanley, Milton, and Cheddleton.',
      },
      {
        kind: 'youtube',
        youtubeId: 'iAAhVvActs4',
        title: 'Stoke to Leek Mothballed Railway Line (Drone & Historic Photos)',
        channel: '@cowboyonrail (YouTube)',
        matchNote:
          'Aerial drone flight tracing the mothballed Stoke-to-Leek line north from Bucknall toward Milton.',
      },
    ],
    sourceIds: [
      'commons_w81_commons_2017_st_philip_and_st_james_church_a',
      'commons_w81_commons_2017_st_philip_and_st_james_milton',
      'sro_d1798_167',
      'sro_d1798_174',
      'sro_d3191_1_4',
      'yhl_po_pb_3_plan1797_t1',
      'potteries_milton_st_philip_james',
      'london_gazette_1865_milton_chapelry_23014',
      'london_gazette_1873_hardman_24036',
      'london_gazette_1897_hardman_26845',
      'tna_bt31_5856_41104_british_aluminium',
      'sca_sd2018_british_aluminium',
      'sro_4531_2_1_4_bullers',
      'commons_milton_station_2018',
      'gazette_1919_31656_p14444_omnibus_route_3',
      'london_gazette_1975_allied_insulators_46480',
      'commons_geograph_6868599',
      'flickr_26592027585',
      'flickr_51404818747',
      'commons_2009_caldon_canal_near_milton_stoke_o',
      'commons_2019_caldon_canal_approaching_milton',
      'commons_2019_caldon_canal_at_milton_stoke_on',
      'commons_2019_caldon_canal_near_milton_in_stok',
      'commons_2019_caldon_canal_near_milton_stoke_o',
      'pasttrack_p6a3_43862',
      'pasttrack_p6a3_43860',
      'pasttrack_p6a3_43853',
      'pasttrack_p6a3_33353',
      'pasttrack_p6a3_33184',
      'pasttrack_p6a3_7079',
      'mace_archive',
      'youtube_local_films',
    ],
  },
  'hanley-park-and-joiners-square': {
    routeTier: 'extension',
    themeIds: ['canal', 'corridor'],
    timelineEras: ['Victorian', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Follow Leek Road and the Caldon Canal south-west and the valley opens into the southern corridor gateway of Joiners Square and Hanley Park. Distinct from Bucknall village yet bound to it by the same turnpike road, towpath, and commuter bus routes, Joiners Square appears in archival deeds and London Gazette notices from an 1863 ceramic patent and an 1867 Honey Field conveyance through Bullers Ltd.’s Joiners Square Works, John Ridgway’s Cauldon Place sanitary-ware designs, and the Grade II listed Church of All Saints.',
      'Just beyond the square, Thomas H. Mawson carved one of England’s finest Victorian municipal parks out of scarred clay pits and spoil heaps. Opened in 1897 and protected today as a Grade II* Registered Park and Garden and Conservation Area 22—re-designated under Section 69 in December 2022—Hanley Park’s 60-plus acres weave a sunlit boating lake, main pavilion, bandstand, boathouse, and ornamental stone bridges straight across the working Caldon Canal.',
      'Britain from Above’s 1931 aerial views and Bert Bentley’s 1963–64 photographs show bottle ovens at Cauldon Place and Bullers’ Works rising right beside the green canopy. Off Hampton Street and Lichfield Road, the Grade II listed bottle oven of the former Buller’s Works and Allied Insulators facility still stands—backed by Supreme Court Companies Court files, Stoke-on-Trent City Archives records, and Staffordshire Record Office works plans—framing how Victorian civic pride turned an industrial canal valley into lasting public green space.',
    ],
    spotToday:
      'Follow the Caldon Canal towpath south-west from Ivy House Lift Bridge past Joiners Square straight into Hanley Park—the towpath passes directly beneath the park’s bridges and emerges beside Mawson’s restored Pavilion and Bandstand.',
    didYouKnow:
      'Hanley Park is protected at Grade II* on Historic England’s Register of Parks and Gardens—one of the highest landscape designations in Stoke-on-Trent—and the Caldon Canal runs right through the middle of the park!',
    openQuestions: [
      {
        question:
          'How much of Thomas Mawson’s original 1897 planting plan around the Caldon Canal bridges survived post-war repairs before the modern restoration?',
        clue: 'Compare Thomas Mawson’s archival Hanley Park drawings at Cumbria Archive Centre with 1931 Aerofilms views and Stoke-on-Trent City Archives parks committee minutes.',
      },
      {
        question:
          'When did the last coal-fired bottle oven beside Cauldon Place and Joiners Square cease firing?',
        clue: 'Stoke-on-Trent building-control registers and Cauldon Potteries company papers (1920–1963) may pinpoint the final firing year.',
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
      'Long before community centres or civic halls existed, local alehouses and roadside inns were the everyday meeting rooms of the Bucknall and Leek Road corridor. Staffordshire Quarter Sessions recognisances record licensed alehouses across Pirehill North as early as 1618, while local deeds from 1788 to 1856 trace Bucknall’s Bowling Green Inn alongside the 1878 sale of the Far Green Plough Inn. White’s 1834 directory names three Bucknall inns—the Red Lion under William Ford, the Bowling Green under Ralph Scragg, and the Dog and Partridge under Joseph Scragg, also a butcher—plus John Brownsword’s combined beerhouse and blacksmith shop, the earliest printed directory record of a Bucknall beerhouse keeper.',
      'Through the nineteenth and early twentieth centuries, corridor pubs doubled as benefit-club headquarters, auction rooms, and even coroner’s courts. London Gazette notices record friendly societies gathering at the Travellers Rest in Bucknall and the Trent Tavern. In May 1881, the unlisted Red Lion Inn on Ruxley Road—photographed boarded-up and fire-damaged in late 2017—hosted the harrowing coroner’s inquest into the Lillydale Colliery disaster just 200 metres away.',
      'South-west along Leek Road toward Hanley, a 7 December 1875 London Gazette notice gives statutory proof of the Botteslow Arms Inn kept by beerseller James Dabbs. Together with local licensing registers, Parker’s Burslem Brewery and Ind Coope company records, and photographs from the 1960s to the 2010s, pubs from the Travellers Rest and Red Lion to the Village Tavern, Trent Tavern, Ash Inn, and New Finney Gardens anchored everyday social life for pottery workers and miners walking home.',
    ],
    spotToday:
      'Along Bucknall Road past the New Finney Gardens and Trent Tavern up to the Red Lion on Ruxley Road and the Travellers Rest on Werrington Road, many of these corner plots have hosted travellers and neighbours for well over a century.',
    didYouKnow:
      'In May 1881, the official coroner’s inquest into the Lillydale Colliery disaster was held in the clubroom of the Red Lion Inn on Ruxley Road—just 200 metres from the pithead! Official Planning Data confirms the Red Lion at 266 Ruxley Road is an unlisted building.',
    openQuestions: [
      {
        question:
          'Did William Ford’s 1834 Red Lion occupy the same Ruxley Road building later kept by William Austin in 1851, or an earlier village house?',
        clue: 'White’s 1834 and 1851 directories confirm both landlords, while Pirehill North petty-sessions licensing registers at Staffordshire Record Office can confirm whether the licence stayed on the same plot.',
      },
      {
        question:
          'When did the Botteslow Arms Inn on Leek Road, Hanley close and vanish from the streetscape?',
        clue: 'The December 1875 London Gazette notice confirms beerseller James Dabbs there; late-Victorian Hanley licensing registers should trace its final renewal.',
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
      'Then the Second World War froze the roadworks, and post-war spending cuts delayed them again. Engineers strengthened the A52 Bucknall Bridge in 1948 to stop heavy trucks cracking its arches, yet the narrow carriageway itself stayed dangerous. Every wet winter evening brought fresh crashes.',
      'On 22 July 1959, Stoke-on-Trent MP Dr. Barnett Stross finally forced the issue in the House of Commons. Pressing Transport Secretary Richard Nugent for action, Stross demanded to know why the 1938 widening scheme was still stalled. Nugent read out the stark parliamentary toll since 1938: 432 casualties along the stretch.',
      'Fifteen people had died, 74 suffered serious injuries, and 343 were slightly hurt on that single corridor. Even after £40,000 and £10,000 in government grants were discussed, safety fixes arrived piecemeal. In December 1967 and February 1968, the city council banned dangerous right turns from Leek Road into Heath House Lane.',
      'Later widening and modern junctions finally reshaped the A5009 and A52 crossroads at Bucknall. Yet those 432 names in the 1959 Commons debate remain a sobering reminder of how long it took to make an industrial highway safe for ordinary families.',
    ],
    spotToday:
      'Look across the wide A5009 and A52 junction at Bucknall just south of the River Trent bridge. Imagine that same stream of buses and heavy lorries squeezing through a narrow pre-war turnpike lane.',
    didYouKnow:
      "In 1948, the journal Engineering published a special structural paper just on the tricky job of strengthening Bucknall's A52 bridge!",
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
      'bfa_eaw039842',
      'bfa_eaw027936',
      'bfa_eaw038487',
      'bfa_eaw027939',
      'bfa_eaw038488',
      'bfa_eaw038491',
      'bfa_eaw038495',
      'bfa_epw036113',
      'bfa_eaw039838',
      'bfa_eaw038493',
      'bfa_eaw039837',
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
    tone: 'uncanny',
    paragraphs: [
      'High on the windswept ridge north-east of Bucknall sits Bagnall, bound to Bucknall for centuries as the united parish of Bucknall-cum-Bagnall. Seventeenth-century Hearth Tax rolls, the combined tithe file, Lambeth Palace’s parish map, Staffordshire Record Office faculties, and Bagnall Hall deeds preserve the village’s medieval and early-modern footprint.',
      'Step onto Bagnall village green and eleven Grade II listed landmarks crowd into a single hush: the Church of St Chad, its churchyard cross and chest tomb, Bagnall Hall with its barn and perimeter wall, the medieval Village Cross, the Stafford Arms and St Chad’s House, the Well House to Bagnall Springs, Bank Farmhouse, and a red K6 telephone kiosk. First-edition scans of Samuel Lewis’s 1831 Topographical Dictionary restore the exact half-mile distances for Bagnall (3½ miles north-east of Hanley, severed from Stoke-upon-Trent in 1807), Bermersley (6½ miles from Newcastle-under-Lyme), and Norton-on-the-Moors (2½ miles north of Hanley—where Lewis uncannily misprinted St Bartholomew’s Church as St James).',
      'As Victorian and twentieth-century streets crept up the corridor, new Anglican, Catholic, and Methodist parishes multiplied. An 1843 Order in Council carved out St Mark’s, Shelton, the 1851 Religious Census tallied congregations at St Mark’s and Holy Trinity, Northwood, and London Gazette grants (1869–1897) endowed Milton parish. On Jasper Street in Hanley, the Grade II Church of the Sacred Heart—begun by H. V. Krolow, completed by R. Scrivener & Sons, registered for marriages in October 1891, and enriched with a 1927 Boulton marble pulpit and 1949 Hardman war-memorial window—anchored Catholic life before Birches Head and Abbey Hulton separated in 1923, followed by St George’s Birches Head, Abbey Hulton Primitive Methodist Church (1932), St Andrew’s Sneyd Green, Our Lady and St Benedict’s Abbey Hulton (1941), Carmountside Methodist School Church on Abbots Road (1954–1979), and St Maria Goretti’s Bentilee (1961).',
    ],
    spotToday:
      'Visit Bagnall village green to see Grade II Church of St Chad, the medieval wayside cross, and the Stafford Arms clustered within a few paces—then trace the 20th-century corridor parishes back through Sneyd Green, Abbey Hulton, and Bentilee.',
    didYouKnow:
      'Bucknall and Bagnall shared a single parish administration for centuries, and Bagnall village green alone preserves eleven Grade II Historic England listed structures—from a medieval wayside cross to a classic K6 telephone kiosk!',
    openQuestions: [
      {
        question:
          'Why did Samuel Lewis’s 1831 Topographical Dictionary misprint St Bartholomew’s Church at Norton-on-the-Moors as "St James"?',
        clue: 'Checking earlier diocesan terriers at Lichfield Record Office against Lewis’s questionnaire returns may reveal whether a local correspondent misreported the dedication.',
      },
      {
        question:
          'Where are the surviving minute books and baptism registers of Carmountside Methodist School Church on Abbots Road (1954–1979)?',
        clue: 'London Gazette marriage registrations confirm its 1954 opening and 1979 cancellation; Hanley Circuit Methodist deposits at Staffordshire Record Office may hold the congregation’s books.',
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
      'pasttrack_p6a3_37194',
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
    tone: 'investigative',
    paragraphs: [
      'Raised around 1900 beside the old Abbey Road turnpike, Trent Terrace is an unbroken 41-bay Edwardian red-brick row—21 southern bays from 938/938a to 978 Leek Road, a narrow central pedestrian passage, and 20 northern houses from 980 to 1018. Count thirteen bays north from the River Trent bridge and you stand outside Number 962, the twelfth house north of 940 and ninth bay south of the passage, backing straight onto the old Biddulph Valley mineral railway. Nearby Staffordshire Record Office deed catalogues trace Charles James Homer’s Bucknall Saw Mills estate, though whether Trent Terrace rose on Homer land remains unproven until the original deed plans are examined.',
      'Verified primary records from 1911 to 1983 recover nine named neighbours along the terrace—six historic Trent Terrace households and three modern Leek Road entries: John Frederick and Annie Matthews in the 1911 census, Private Francis James Leese, W. Callear, Sam Brereton, H. F. Cooper, George Henry Dutton, Frank Proctor’s post-war family address link at No. 77, and clean-air pioneer Alderman George James Timmis (Lord Mayor of Stoke-on-Trent 1937–1938) at 61 Trent Terrace. Later London Gazette statutory notices anchor modern house numbers along the row, including May Billings at 964, Mary Jane Lawton at 978, and Arthur Bratt Chell at 980 Leek Road (bay 22).',
      'In the early 1950s—recorded in Stoke-on-Trent’s official March 1955 street-renaming booklet—the council folded Trent Terrace, Abbey Terrace, and Abbey Road into one continuous Leek Road numbered in the 900s and 1000s. Because early residents used low mixed odd and even Trent Terrace numbers (16 to 81) while derivative 1930s probate card-index leads remain unverified, Number 962’s exact pre-1950s house number remains an open detective trail pending offline Valuation Office, 1950s renumbering schedule, or HM Land Registry title checks. Separately, modern statutory open-data metadata from planning.data.gov.uk records the site’s current HM Land Registry title boundary, Environment Agency flood-risk zone, and Birches Head & Northwood ward boundary.',
    ],
    spotToday:
      'Walk along the eastern pavement of Leek Road from the River Trent bridge past 938/938a and count thirteen bays north to Number 962—notice the matching red-brick lintels, cellar grilles, and the central brick passage dividing bays 21 and 22.',
    didYouKnow:
      'Trent Terrace contains 41 physical bays—21 south of the central passage and 20 to the north—and because 938 and 938a occupy bay 1 beside the river, Number 962 is the thirteenth bay from the River Trent bridge! National Archives Ordnance Survey revision records (1931–2005) alongside Cheshire Archives’ 1900 Staffordshire 25-inch map trace Trent Terrace across more than a century of surveying.',
    openQuestions: [
      {
        question:
          'What was 962 Leek Road’s exact pre-1950s Trent Terrace house number before the council renumbered the street?',
        clue: 'Inspecting the 1910–1915 Inland Revenue Valuation Office field book for Bucknall, Stoke-on-Trent’s 1950s Ward 28 electoral registers, or the HM Land Registry title register will solve the exact bay-to-number match.',
      },
      {
        question:
          'Did Trent Terrace stand on Charles James Homer’s Bucknall Saw Mills estate, and who built the 41-bay row around 1900?',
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
      'East and south-east of Bucknall village, Dividy Road—once called Longton Road—became the gateway to one of Stoke-on-Trent’s largest post-war housing renewals. National Archives planning and clearance schemes trace the statutory build-up from Stoke-on-Trent Planning Scheme 506 (1925–1938), Hanley Housing Confirmation Order No. 6 (1935), and Hanley Clearance Area No. 17 (1936–1937) through the 1950 Nelson Place Hanley Compulsory Purchase Order and 1951 Ubberley Road housing order, before thousands of families moved into modern council homes along Beverley Drive, Ubberley Road, and Dawlish Drive.',
      'Building a whole new community brought everyday civic milestones recorded in national and parliamentary files: a 1959 House of Commons question pressing for a local sub-post office for Ubberley residents, a 1962–1963 National Coal Board agreement with Stoke-on-Trent City Council to house incoming mineworkers, post-war 1944 Education Act school development plans and Broom Nursery School, a 1966 post-office notice, new churches and pubs such as The Hollybush and Bentilee Community Centre, regular Stoniers and PMT buses down Dividy Road linking the new estates to Hanley, and R. B. Cant MP’s November 1972 Commons speech on Stoke-on-Trent Central urban renewal.',
      'Post-war renewal also transformed the air people breathed across the hillside. Building on a 1950 Stoke-on-Trent atmospheric pollution study, Clean Air Smoke Control Orders in 1962 and 1966 steadily cleared coal smoke between Bucknall, Ubberley, and Bentilee, while protected allotments beside the Caldon Canal and regeneration along Bucknall New Road reshaped the valley floor.',
    ],
    spotToday:
      'South-east along Dividy Road from Bucknall village toward Bentilee, compare the wide tree-lined post-war avenues and semi-detached gardens with the tightly packed Victorian terraces down on Leek Road.',
    didYouKnow:
      'Dividy Road was originally called Longton Road until the post-war expansion of Bentilee and Ubberley reshaped the eastern side of Bucknall in the 1950s and 1960s!',
    openQuestions: [
      {
        question:
          'When did the first families officially receive keys on Beverley Drive and Ubberley Road under the 1951 housing order?',
        clue: 'Stoke-on-Trent Housing Committee minutes and Evening Sentinel estate-opening reports from 1951–1953 will confirm the exact handover date.',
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
  'corridor-poor-law-unions-and-workhouses': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Georgian', 'Victorian'],
    tone: 'tragic',
    paragraphs: [
      'Before the welfare state, hard times along the Leek Road and Caldon Canal corridor pushed families into three neighbouring Poor Law Unions depending on which side of a parish ditch they slept. While Bucknall-cum-Bagnall lay in Stoke-upon-Trent Registration District, the northern flank was split between the Leek Poor Law Union—covering Norton-in-the-Moors and Milton—and the Wolstanton and Burslem Poor Law Union, which governed Burslem, Chell, and the Lordship of Abbey Hulton.',
      'For the Leek Union, The National Archives preserves the founding 1834–1839 correspondence volume anchoring a 27-volume nineteenth-century subseries, union workhouse plans, an 1858 mortality report, and an 1889 London Gazette sanitary order—paired in neighbouring Hanley and Shelton with 1860 sanitary-burial letters and 1904 Home Office burial correspondence. The grim Victorian stone workhouse on Ashbourne Road in Leek still stands today as Grade II listed Staffordshire Moorlands Hospital.',
      'On the western flank, National Archives correspondence for the Wolstanton and Burslem Union preserves Spencer Rogers’s October 1836 letter to Edwin Chadwick—annotated by Assistant Poor Law Commissioner Richard Hall rejecting Wolstanton’s bid for a separate workhouse—alongside a stark June 1838 return listing 124 able-bodied paupers. Later London Gazette orders of 1874, 1879 (scheduling Chell and the Lordship of Abbey Hulton), and 1884 document sanitary and highway administration around the Turnhurst Road, Chell workhouse site, later Westcliffe Hospital.',
    ],
    spotToday:
      'Trace the parish borders north of Abbey Hulton towards Milton (formerly Leek Union) and west towards Sneyd Green and Turnhurst Road, Chell (formerly Wolstanton & Burslem Union), or visit Ashbourne Road in Leek where the Grade II former Leek Union Workhouse still stands as Moorlands Hospital.',
    didYouKnow:
      'In June 1838—just months after the Wolstanton and Burslem Poor Law Union was formed—official Poor Law returns recorded 124 able-bodied paupers across the union, after Assistant Commissioner Richard Hall had personally overruled a separate Wolstanton workhouse proposal in October 1836.',
    openQuestions: [
      {
        question:
          'How many families from Abbey Hulton and Milton were admitted to the Chell and Leek workhouses during the 1842 pottery and coalfield depression?',
        clue: 'Union admission and discharge registers at Staffordshire Record Office, cross-checked against the 1838 pauper returns, could reveal corridor-level hardship.',
      },
    ],
    matchedFilms: [
      {
        kind: 'youtube',
        youtubeId: 'ALHJnWncT2I',
        title: "What's Really Inside Stoke-on-Trent Archives? Behind the Scenes",
        channel: '@PotteriesAuthor',
        matchNote:
          'Inside the Hanley archive strongroom preserving Stoke-upon-Trent Registration District and Poor Law governance records.',
      },
    ],
    sourceIds: [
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
  'corridor-nonconformist-chapels': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Georgian', 'Victorian', 'Interwar & WWII'],
    tone: 'uncanny',
    paragraphs: [
      'Long before Edwardian brick terraces lined Leek Road, Nonconformist chapels anchored Sunday singing and weekday conscience between Bucknall, Eastwood Vale, Shelton, and Hanley. Seven pre-1837 Staffordshire non-parochial birth and baptism registers preserved at The National Archives trace Independent, Methodist New Connexion, and Wesleyan families from 1786 onward—including Hanley Tabernacle, Bethesda Chapel on Albion Street (rebuilt in 1819 as recorded in the 1848 Methodist New Connexion Jubilee), Hope Chapel Shelton, and Stoke Wesley Chapel—alongside six Chancery Close Roll charitable trust deeds enrolled between 1820 and 1872 and even Hanley’s 1884–1948 Secular Club.',
      'On Census Sunday, 30 March 1851, official Ecclesiastical Census returns froze a vanished world of packed galleries. Bethesda Chapel in Shelton recorded 632 morning and 760 evening worshippers; Hanley Tabernacle recorded 310 morning and 250 evening attenders; Eastwood Vale Methodist New Connexion Chapel (erected circa 1827) logged 126 afternoon and 70 evening worshippers; and neighbouring returns documented Bucknall Methodist New Connexion (erected 1821), Hanley Wesleyan, New Street Baptist, Brunswick Presbyterian, Hope Chapel, and the Society of Friends Meeting House on Thomas Street. Horace Mann’s 1853 Parliamentary Blue Book tallied 40,723 total sittings across Stoke-upon-Trent borough’s 84,027 residents.',
      'Statutory Marriage Act notices in The London Gazette trace those congregations across more than a century of rise and quiet closure: from 1837 registrations for Hanley Tabernacle and Bethesda Chapel Shelton and 1857 churchyard burial closures at St Mark’s, through the Places of Worship Registration Act 1855 and Methodist Church Union Act 1929, to 1932 registrations for Abbey Hulton Primitive Methodist and Clifford Street Baptist Church in Hanley, and post-union marriage cancellations for Ebenezer (1965) and Townsend (1968) Methodist chapels on Ruxley Road, Bucknall and Cauldon Road, Hanley (1971).',
    ],
    spotToday:
      'From Bucknall’s Chapel Street and Ruxley Road westward toward Albion Street in Hanley, Grade II* listed Bethesda Methodist Chapel still commands the skyline as the "Cathedral of the Potteries."',
    didYouKnow:
      'On Census Sunday, 30 March 1851, Bethesda Chapel on Albion Street recorded 760 evening worshippers—while nearby Eastwood Vale Methodist New Connexion Chapel, built around 1827 right on the Bucknall–Hanley road, drew 126 afternoon attenders.',
    openQuestions: [
      {
        question:
          'What became of the interior galleries and memorial tablets of Eastwood Vale Methodist New Connexion Chapel after post-war clearance?',
        clue: 'The 1851 Ecclesiastical Census proves its lively congregation; Hanley Circuit chapel closure files at Staffordshire Record Office may record its demolition and dispersed memorials.',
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
    tone: 'everyday',
    paragraphs: [
      'Between 1856 and 1911, six official General Post Office Guides trace how everyday letters, postal orders, and telegrams reached every doorstep along Leek Road: Hanley in 1856, Milton by 1868, Northwood by 1875, Bucknall’s Money Order and Post Office Savings Bank office by 1881, Bucknall’s Telegraph office by 1902, and Bucknall Road sub-office by 1911. At Hanley, Treasury records document the 1883 branch site purchase, Office of Works contracts record the 23 September 1904 erection contract with Messrs. Meiklejohn for the new Hanley Post Office, and copyright photographs mark its official opening on 24 October 1906.',
      'Nine UK Parliament Hansard debates between 1899 and 1959 follow the human side of postal, telegraph, and telephone work—from Hanley telegraph staffing in 1905 and the 1909–1912 General Post Office transfer of National Telephone Company staff (paired with Treasury and Staffordshire county records for Hanley Telephone Exchange), to Hanley’s 1928 automatic telephone exchange conversion and the 1959 debate over Stoke-on-Trent’s New Central Post Office. Meanwhile, national savings records from 1917–1918, Harriet Slater MP’s June 1959 Commons praise for Co-operative penny banks, and the 1966 Joiners Square National Savings campaign record how corridor families tucked away every shilling.',
      'Mutual building societies and local co-ops—from Burslem Industrial Co-operative Society (1852) and North Staffs Co-operative Dairy (1982) to dedicated mortgage societies—financed working-class home ownership across the same streets for nearly 140 years. Registry of Friendly Societies rules and annual returns document Hanley and Shelton Provident Building Society (1841–1850), Hanley 169th Starr-Bowkett (1850–1872), Stoke-on-Trent Permanent (1853–1950), North Staffordshire Permanent Fifty Pounds Benefit (1850–1924), North Staffordshire Permanent Economic (1913–1955), and Hanley Economic Building Society (1913–1980). Official Gazette notices trace Second Hanley 455th Starr-Bowkett’s 1895 cancellation, North Staffordshire Permanent Economic’s 1955 transfer to Leek and Moorlands, Hanley Economic’s 19 June 1959 trustee-status designation, Tunstall’s 1971 transfer, and Stoke-on-Trent Permanent’s 1 September 1980 transfer to Britannia.',
    ],
    spotToday:
      'In central Hanley, spot the surviving Edwardian Telephone Buildings masonry photographed in 2009, and picture Bucknall families visiting the 1881 Money Order & Savings Bank office or Hanley’s 1906 Post Office.',
    didYouKnow:
      'Bucknall gained a Money Order and Post Office Savings Bank office by October 1881 and a Telegraph office by January 1902—just as new Edwardian terraces were rising along Abbey Road—while Hanley Economic Building Society’s annual returns run continuously in the Registry of Friendly Societies archive from 1913 to 1980.',
    openQuestions: [
      {
        question:
          'Which building in Bucknall village housed the 1881 Money Order & Savings Bank office and 1902 Telegraph counter?',
        clue: 'Checking 1881–1904 Kelly’s Directories for Bucknall alongside Post Office Archive appointment books should identify the exact sub-postmaster and premises.',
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
      'From early Victorian policing to post-war elections, primary statutes, Home Office dossiers, and London Gazette notices let us piece together how Bucknall and Hanley were policed and governed. Following early criminal inquiries such as the April 1837 Hanley canal case, Parliament enacted the Staffordshire Potteries Stipendiary Justice Act 1839 to appoint a salaried professional magistrate—tracked in 1863 accounts, 1870 Treasury Solicitor opinions, and Hanley’s 1882–1898 licensing justices minute book. Meanwhile, an Order in Council of 16 May 1845 in The London Gazette established No. 1 Hanley Coroner District under William Harding, whose 1851 mining-inquest correspondence survives in The National Archives.',
      'Hanley won its own Separate Court of Quarter Sessions in 1878–1880 and elected William Woodall as its first Member of Parliament on 18 December 1885, later returning miners’ leader Enoch Edwards in February 1910. After the 1910 Federation of the Six Towns, Home Office and City Archives records (1885–1968) trace the merger of Hanley Borough Police and county divisions into the Stoke-on-Trent Borough Police Force—tested during the December 1917 Victoria Hall wartime policing debate in the Commons and recorded firsthand in Lucy Wedgwood’s 1920–1924 Hanley Police Court Diary in Staffordshire Record Office after she was sworn as a JP on 27 September 1920.',
      'Parliamentary representation and local justice kept shifting through the twentieth century: polling district orders for Hanley (1896) and Stoke-on-Trent (1913), the Representation of the People Acts of 1918 and 1948, the 1945 Potteries Stipendiary Justice Act, the 1953–1954 Boundary Commission review, Home Office police strength files, New Year Honours for Stoke-on-Trent City Police (1951), and the 1959 Commons civil defence policing debate.',
    ],
    spotToday:
      'Up Bucknall New Road in central Hanley near Victoria Hall and the former municipal buildings lies the civic heart where Hanley’s stipendiary court, quarter sessions, polling counts, and Lucy Wedgwood’s 1920–1924 Police Court sittings took place.',
    didYouKnow:
      'Sworn as a Justice of the Peace at Hanley on 27 September 1920, Lucy Wedgwood kept a firsthand Police Court Diary from 1920 to 1924 in Staffordshire Record Office—preserving an eye-witness record of everyday justice in Stoke-on-Trent just after women joined the bench.',
    openQuestions: [
      {
        question:
          'Do any entries in Lucy Wedgwood’s 1920–1924 Hanley Police Court Diary record cases involving Bucknall or Abbey Road residents?',
        clue: 'The original manuscript diary survives at Staffordshire Record Office and awaits full local-street indexing.',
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
    tone: 'tragic',
    paragraphs: [
      'Between 1843 and 1934, Bucknall, Northwood, and Hanley families built tight networks of mutual aid to survive sickness, short-time working, and bitter lock-outs. Registry of Friendly Societies files in The National Archives record Staffordshire Potteries Industrial Provident Co-operative Society (1850–1863), Hanley Equitable Pioneers (1859–1863), Staffordshire Potteries Loan Society in Shelton (1852–1854), Staffordshire Economic Loan Society (1854–1859), Northwood and District Loan Society (1864–1865, preserved in both The National Archives and Staffordshire Record Office), North Staffordshire Provident Friendly Society (1927–1950), and workingmen’s clubs from Glass Street, Hanley to Abbey Hulton and Bucknall. Directly on the corridor linking Bucknall to Hanley, a 21 February 1899 London Gazette notice places the Oddfellows Juvenile Friendly Society at 16 Bucknall-road, alongside six companion 1901–1926 Hanley society notices on Lichfield Street, Shelton, Derwent Street, and Mollart Street.',
      'In the potbanks and pits, workers forged trade societies whose rules and annual returns survive in The National Archives—from Operative Flat Pressers (1873), Mould Makers (1873–1874), Western Miners of North Staffordshire (1876–1877), and Operative Cratemakers (1900–1902) to the National Society of Pottery Workers (1914–1950) and North Staffordshire Colliery Overmen (1912–1950). At the turn of the century in 1900, the Board of Trade’s 1913 Strikes and Lock-Outs Report (pp. 74, 190) tallied the bruising 26 March to 28 May 1900 Potteries Earthenware Strike—20,000 workers out and 640,000 lost working days—flanked by 1892–1893 Royal Commission on Labour evidence and 1911 Board of Trade union benefit tables.',
      'Out of that hardship grew a national industrial landmark. After the 1912 coal strike (debated in the Commons on 26 March 1912) and wartime pottery arbitrations in 1916, Parliamentary Secretary Mr. Bridgeman confirmed in the House of Commons on 23 April 1918 that pottery was the first industry in Britain to establish a National Joint Industrial (Whitley) Council—documented in Ministry of Labour files and recalled in the February 1934 Industrial Councils Bill debate, even as the 1926 coal lock-out brought grim 35s.–40s. weekly day-wage struggles to North Staffordshire collieries debated in the House of Lords in July 1926.',
    ],
    spotToday:
      'Follow Bucknall Road west from Leek Road toward Hanley—past the old corridor address of 16 Bucknall Road where the Oddfellows Juvenile Friendly Society met in 1899, and into Northwood where the 1864 Loan Society served local families.',
    didYouKnow:
      'On 23 April 1918, the House of Commons confirmed that the pottery industry formed Britain’s very first National Joint Industrial (Whitley) Council—pioneering collective industrial bargaining across the nation from Stoke-on-Trent.',
    openQuestions: [
      {
        question:
          'Which Bucknall and Abbey Road pottery workers drew strike pay during the 640,000-day 1900 Potteries Earthenware Strike?',
        clue: 'National Society of Pottery Workers branch ledgers at Staffordshire Record Office and Hanley union halls may preserve local strike-pay rolls.',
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
      'When the Saturday hooter blew between Hanley, Northwood, and Milton, working-class pride poured onto football terraces, greyhound tracks, cricket fields, and clipped bowling greens. Board of Trade company files in The National Archives trace Burslem Portvale Football and Athletic Co Ltd (1886) and Port Vale Association Football Club Ltd (1897), backed by a 1906 Stationers’ Hall copyright team photograph, a December 1907 Cobridge Extraordinary General Meeting notice, a 1937 aerial view of Port Vale’s Old Recreation Ground in Hanley, and 1950–1952 Hansard debates on the club’s move out of Hanley.',
      'A short stroll away on Sun Street, Northern Greyhound Racers (Hanley) Ltd—incorporated in 1927 on the former Sun Street Brick and Marl Company site—ran Hanley’s greyhound racing stadium under floodlights for nearly four decades. Aerofilms aerial photography from June 1935 and a 1945 view capture the oval track before parliamentary debates in 1947 and 1962 noted shifting betting laws and 1964–1965 London Gazette notices recorded the company’s voluntary winding-up.',
      'Neighbourhood clubs kept everyday recreation alive across the same corridor. Records preserve Hanley Bowling and Recreation Club Co Ltd (1885–1905), Bernard and J. F. Meakin’s North Staffordshire cricket scrapbooks and score books, North Staffordshire Railway bowls medallions (1922–1924), Milton Recreation and Bowling Club photographed in June 1964, Ellis Smith MP’s 1961 Commons defence of workingmen’s club licensing, Birches Head Gardeners Club, Harriet Slater MP’s 1954 parliamentary questions on Stoke-on-Trent school playing fields, and Stoke-on-Trent’s selection in April 1977 as one of four national urban leisure action-research areas.',
    ],
    spotToday:
      'From Hanley Park and Northwood out toward Milton, open greens and club grounds still echo the corridor’s Victorian and twentieth-century sporting life.',
    didYouKnow:
      'Before moving to Vale Park in Burslem in 1950, Port Vale played at Hanley’s Old Recreation Ground—captured from the air by Aerofilms on 30 May 1937.',
    openQuestions: [
      {
        question:
          'What was the attendance at Port Vale’s final match at Hanley’s Old Recreation Ground before the 1950 move to Vale Park?',
        clue: 'Port Vale club archives and Evening Sentinel sports editions from spring 1950 will confirm the exact farewell match and crowd.',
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
      'Climb the western end of the Bucknall-to-Hanley road and the market stalls, brass bands, and theatre marquees of the Potteries’ civic capital come roaring into view. Hanley rose through a bold sequence of parliamentary statutes: the Hanley Market Act 1813, the Hanley and Shelton Improvement Act 1825, and the Hanley Borough Charter Amendment Act 1857. Enrolled deeds and General Board of Health correspondence in The National Archives trace Lower Market Place, the Market Trustees, Hanley Town Hall, and the 1849 charitable trust deed founding the North Staffordshire Museum and Pottery Mechanics Institute.',
      'Public life surged through Market Square, Fountain Square, McIlroys department store, political clubs, and the grand civic halls around Albion Street. A. J. B. Beresford Hope delivered his 1863 lecture The World’s Debt to Art at Hanley Town Hall; Victoria Hall hosted roaring political demonstrations in 1893 and 1903 and featured in a December 1917 parliamentary question; and Aerofilms aerial views from June 1929 and May 1937 capture the packed geometry of Market Square and Fountain Square.',
      'Live theatre lit Hanley’s evenings for generations. Digitised 1879–1880 playbills printed on Market Street advertise Theatre Royal, Hanley under lessee James H. Elphinstone; Board of Trade files trace Grand Theatre (Hanley) Ltd (1920–1948) and The Theatre Royal, Hanley PLC (1984–1996); in November 1949 Hugh Fraser MP fought in Parliament against the refusal of a post-fire rebuilding licence for the Theatre Royal serving over 500,000 people; and on 14 June 1993 Stoke-on-Trent City Council designated the Albion Street Conservation Area encompassing Hanley Town Hall, Victoria Hall, and Bethesda Methodist Church.',
    ],
    spotToday:
      'Along Albion Street and Fountain Square in Hanley, see Hanley Town Hall, Victoria Hall, and Bethesda Methodist Church standing together inside the 1993 Conservation Area.',
    didYouKnow:
      'When Hugh Fraser MP questioned the Minister of Works in Parliament on 21 November 1949 over the refused rebuilding licence for Theatre Royal, Hanley, he noted it provided live theatre for more than 500,000 people.',
    openQuestions: [
      {
        question:
          'Which touring companies and Potteries performers appeared on the Theatre Royal, Hanley stage in the final season before the 1949 fire?',
        clue: 'Stoke-on-Trent City Archives holds Theatre Royal programmes (1950–2000), while 1948–1949 Evening Sentinel theatre listings can fill in the pre-fire final season.',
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
    tone: 'everyday',
    paragraphs: [
      'Every weekday morning along the Leek Road corridor, satchels, chalk dust, and crates of school milk marked the rhythm of growing Potteries neighbourhoods. In 1892, Hanley School Board secured a loan for an organised science school that led directly to Hanley Municipal Secondary School—better known as Hanley High School—founded in 1894, before the Education Act appointed 1 May 1903 as the day municipal control reshaped local classrooms across Hanley and Stoke-on-Trent.',
      'Beyond the grammar school, a ring of neighbourhood schools served every age from toddlers to teenagers. Off Keelings Road in Northwood, Grove Council and County Secondary School taught generations from 1890 through 1969, while Broom Street Council School and Broom Nursery School cared for the youngest children between 1920 and 1963. Further north, Carmountside Junior and Senior Council Schools opened in the 1930s alongside Wellington Secondary School to match expanding interwar estates.',
      'Faith communities built parallel classrooms of their own: the Roman Catholic parish of Saints George and Martin in Birches Head maintained parish records from 1922 to 1973, serving families across the valley. After the Second World War, Stoke-on-Trent’s 1944 Education Act development plans mapped new secondary and nursery places across the city, leaving Bert Bentley’s 1960s red-brick schoolyard photographs as a crisp window onto everyday childhood along the road.',
    ],
    spotToday:
      'Along Northwood’s Keelings Road streets and up Leek Road toward Carmountside and Birches Head, many of the interwar brick school sites and playing fields still anchor the modern neighbourhood.',
    didYouKnow:
      'Hanley High School grew out of Hanley School Board’s 1892 organised science school loan—debated in Parliament in March 1901—before becoming one of the Potteries’ best-known secondary schools!',
    openQuestions: [
      {
        question:
          'Where do the original pupil admission registers for Broom Nursery School and Birches Head’s Catholic school survive?',
        clue: 'Checking Staffordshire Record Office and Stoke-on-Trent City Archives education rolls alongside Birmingham Archdiocesan parish registers would recover individual class lists.',
      },
      {
        question:
          'How did the move from Hanley’s Victorian secondary site to Bucknall’s Causley Brook campus change daily bus and walking routes for pupils?',
        clue: 'Comparing post-war Stoke-on-Trent Local Education Authority catchment maps with former pupils’ memories from the 1960s would trace the shift.',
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
  'hanley-power-station-and-caldon-flint-mills': {
    routeTier: 'extension',
    themeIds: ['industry', 'canal'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War'],
    tone: 'investigative',
    paragraphs: [
      'On 26 July 1894, Hanley threw the switches on its new Municipal Electricity Works beside the Caldon Canal, turning coal barges and condensing water into glowing streetlamps. Within a decade, municipal year books tracked capital investment climbing from forty-six thousand pounds to nearly ninety-four thousand pounds, lighting 923 consumers by 1905. Eight years later, in October 1913, the federated county borough amalgamated its electricity accounts around Hanley’s central generating station.',
      'As demand surged across North Staffordshire, electricity became a fiercely contested paper trail. Throughout the late 1930s and wartime 1940s, the North West Midlands Joint Electricity Authority fought wayleave disputes, land objections, compulsory purchase orders, and public enquiries backed by parliamentary Acts of 1938, 1944, and 1946—until nationalisation vested the entire regional network into public hands in June 1947.',
      'Sharing the very same canal banks were the grinding mills that crushed flint and stone for the Potteries. Archival deeds trace Botteslow’s copyhold flint mill back to 1869 and Etruria Vale’s grinding mills in 1901 to 1903, while later statutory notices follow George Goodwin and Son at Westwood Mills on Lichfield Street in 1966 and Mellor Mineral Mills drawing Caldon Canal water at Etruria Vale in 1969—a century-long partnership of water, coal, and stone.',
    ],
    spotToday:
      'Follow the Caldon Canal beside Hanley Park and north toward Botteslow and Lichfield Street—the old cooling-water wharves and mill embankments still trace where electricity and flint grinding met the cut.',
    didYouKnow:
      'When Hanley’s municipal power station opened on 26 July 1894, it sat directly beside the Caldon Canal so barges could deliver coal and the canal itself could supply condensing water!',
    openQuestions: [
      {
        question:
          'How many tons of North Staffordshire coal were landed by canal barge each year at Hanley Power Station and Westwood Flint Mills?',
        clue: 'Inspecting the Ministry of Power station enquiry files at The National Archives alongside Stoke-on-Trent City Archives electricity ledgers may preserve the exact annual fuel tonnages.',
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
          '1972 colour documentary along the Caldon Canal stretch that once supplied Hanley Power Station and its neighbouring flint mills.',
      },
    ],
    sourceIds: [
      'tna_lab2_797_nwmjea_industrial_relations_1925_1929',
      'tna_powe12_411_nwmjea_wayleaves_1935',
      'tna_powe12_638_nwmjea_station_enquiry_1939',
      'tna_powe12_649_nwmjea_objections_1939_1940',
      'tna_powe12_650_nwmjea_objections_1939_1940',
      'tna_powe12_685_nwmjea_objections_1940',
      'tna_powe12_686_nwmjea_cpo_land_1940',
      'tna_powe12_688_nwmjea_objections_1940_1941',
      'tna_powe12_710_nwmjea_special_order_1941_1943',
      'tna_t163_134_2_nwmjea_borrowing_powers_1939_1945',
      'sro_d5566_42_etruria_vale_mill_hanley_1901_1903',
      'sro_d5457_b_2_9_nwmjea_wayleave_1935',
      'tna_yhl_po_pb_1938_nwmjea_c13',
      'london_gazette_44033_goodwin_westwood_mills_1966',
      'london_gazette_44815_mellor_mineral_mills_1969',
      'london_gazette_25404_flint_grinding_hanley_1884',
      'london_gazette_34512_nwmjea_1938',
      'london_gazette_26399_hanley_electricity_1893',
      'london_gazette_27025_hanley_electricity_1898',
      'london_gazette_34609_nwmjea_1939',
      'london_gazette_32824_stoke_electricity_1923',
      'london_gazette_33922_nwmjea_1933',
      'london_gazette_34415_nwmjea_1937',
      'london_gazette_37171_nwmjea_1945',
      'ukla_1938_nwmjea_1and2geo6_c13',
      'ukla_1944_nwmjea_7and8geo6_c9',
      'ukla_1946_nwmjea_9and10geo6_c19',
      'hansard_1947_06_25_nwmjea_nationalisation',
      'hansard_1946_05_22_nwmjea_royal_assent',
      'ia_electrical_review_1894_07_27_hanley_opening',
      'ia_electrical_review_1913_10_10_hanley_central_station',
      'ia_municipal_year_book_1897_hanley_electricity',
      'ia_municipal_year_book_1907_hanley_electricity',
      'ia_electrical_review_1904_06_03_hanley_supply',
    ],
  },
  'corridor-coops-workingmens-clubs-and-retail': {
    routeTier: 'extension',
    themeIds: ['village', 'corridor'],
    timelineEras: ['Victorian', 'Interwar & WWII', 'Post-War', 'Modern'],
    tone: 'uplifting',
    paragraphs: [
      'Long before supermarkets arrived, working families along the Leek Road corridor built their own shops and shared the profits through the cherished dividend book. Burslem Industrial Co-operative Society registered in 1852, followed by the Hanley Equitable Pioneers in 1859 and the Hanley Industrial and Provident Society in 1895. Over the next century, those neighbourhood societies ran grocery branches and the North Staffs Co-operative Dairy on Leek New Road in Sneyd Green before merging into United Co-operatives in 1983.',
      'When factory whistles blew at the end of a shift, social life moved to the concert rooms and reading rooms of local workingmen’s clubs. Company files and Gazette notices trace the Hanley and District Working-men’s Club at 1 Glass Street, Eastwood Vale Workingmen’s Club on Palmerston Street, Abbey Hulton Workingmen’s Club on Blakelow Road, Bucknall Workingmen’s Club at Grove House on Marychurch Road, and the Birches Head and District Gardeners Club on Upper Oak Street—alongside Hanley shoppers browsing McIlroys Stores.',
      'This everyday culture of thrift and fellowship carried all the way to Westminster. In June 1959, Stoke-on-Trent MP Harriet Slater rose in the House of Commons to defend co-operative penny banks where children saved coppers each week, while in 1960 and 1961 fellow local MP Ellis Smith spoke up for co-operative societies and workingmen’s club licensing, celebrating institutions built by ordinary neighbours for themselves.',
    ],
    spotToday:
      'Along Ruxley Road and Marychurch Road in Bucknall or past Abbey Hulton’s Leek Road shops, several former co-op stonework fronts and neighbourhood social-club plots still anchor the streetscape.',
    didYouKnow:
      'Hanley’s own Equitable Pioneers registered in 1859—just fifteen years after the famous Rochdale Pioneers—helping launch more than a century of co-operative shopping across North Staffordshire!',
    openQuestions: [
      {
        question:
          'Do surviving dividend ledgers for the Hanley Equitable Pioneers or committee minute books for Bucknall Workingmen’s Club still exist?',
        clue: 'Checking Stoke-on-Trent City Archives and the Co-operative Heritage Trust in Manchester could uncover member rolls and concert-room programmes.',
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
      'As Victorian terraced rows thickened along the Leek Road corridor, new Anglican parishes carved fresh districts out of ancient mother churches. St Mark’s in Shelton gained its own ecclesiastical district in 1843 and counted 380 morning and 170 evening worshippers in the 1851 Religious Census, while Holy Trinity in Northwood recorded 136 morning and 190 afternoon attendees. Up the valley, Saints Philip and James in Milton built its National School and won four Ecclesiastical Commissioners endowment grants between 1869 and 1897.',
      'Yet rapid industrial growth soon overwhelmed the town’s burial grounds. By 1856 and 1857, Orders in Council restricted burials at St John’s in Hanley and St Mark’s in Shelton as crowded graves pressed close to housing. In April 1858, burial board powers vested in Hanley Borough Council, and in February 1860 Rector Lovelace Stamer petitioned the Home Secretary as the old churchyards marched toward full statutory closure on 31 December 1866.',
      'The answer rose in solemn Victorian stone beside the Trent and Mersey Canal. Hanley Municipal Cemetery opened in 1860 with twin Grade II listed Gothic chapels and matching stone entrance lodges—quiet, cypress-lined ground watching over the smoking Cliffe Vale potbanks below. Even forty-four years later, in 1904, Home Office files still recorded formal burial removals from Hanley’s closed Victorian churchyards.',
    ],
    spotToday:
      'Visit Hanley Cemetery off Cemetery Road beside the Trent and Mersey Canal—its Grade II listed 1860 Gothic chapels and stone lodges still frame the hillside, while St Philip and St James stands on Leek Road at Milton.',
    didYouKnow:
      'In the 1851 Religious Census, St Mark’s in Shelton recorded 550 Sunday attendances and Holy Trinity in Northwood recorded 326—just five years before overcrowding forced the first statutory burial restrictions!',
    openQuestions: [
      {
        question:
          'Is there a complete digitised burial-register index linking families moved from closed St John’s and St Mark’s churchyards to plots inside the 1860 Hanley Municipal Cemetery?',
        clue: 'Cross-checking Hanley Burial Board registers at Stoke-on-Trent City Archives with the 1904 Home Office burial removal file would connect both grounds.',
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
