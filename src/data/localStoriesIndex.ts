import {
  computeChainedLoopWalkingTime,
  getWalkingDistanceFromHome,
  type WalkingDistanceInfo,
} from '../utils/walkingDistance';
import type { CanonicalWalkingAdventureId } from './mapRegistry';
import type { StoryThemeId } from './storyThemes';

export type WalkingAdventureId = CanonicalWalkingAdventureId;

export interface WalkingAdventure {
  id: WalkingAdventureId;
  title: string;
  shortTitle: string;
  subtitle: string;
  durationLabel: string;
  accentColor: string;
  heroImageFile: string;
  description: string;
}

export interface LocalStorySummaryBase {
  id: string;
  title: string;
  hook: string;
  adventureId: WalkingAdventureId;
  themeIds: readonly StoryThemeId[];
  era: string;
  landmarkId: string;
  heroImageFile: string;
  galleryQuery: string;
  plateCount: number;
  lat: number;
  lon: number;
}

export interface LocalStorySummary extends LocalStorySummaryBase {
  walk: WalkingDistanceInfo;
}

// BEGIN GENERATED: STORY_SUMMARY_BASES
export const STORY_SUMMARY_BASES: readonly LocalStorySummaryBase[] = [
  {
    id: 'steam-trains-down-the-road',
    title: 'When Steam Trains Stopped Down the Road',
    hook: 'For nearly a hundred years, puffing locomotives rattled right past the back gardens on their way to Biddulph and Leek.',
    adventureId: 'trains-canal',
    themeIds: ['industry', 'corridor'],
    era: '1859–1962',
    landmarkId: 'bucknall-northwood-station',
    heroImageFile: 'commons_1962_bucknall_northwood_station.jpg',
    galleryQuery: 'railway',
    plateCount: 61,
    lat: 53.0227,
    lon: -2.1557,
  },
  {
    id: 'turnpike-road-and-buses',
    title: 'Turnpike Road, Stoniers Buses & the Old Street Name',
    hook: 'Before modern cars, Parliamentary Turnpike Acts from 1771, 1792, 1813, and 1840 built a toll road through the valley—and for decades this stretch wasn’t even called Leek Road.',
    adventureId: 'trains-canal',
    themeIds: ['corridor'],
    era: '1771–1979',
    landmarkId: 'ivy-house-bridge-1979-bus',
    heroImageFile: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
    galleryQuery: 'Leek Road',
    plateCount: 50,
    lat: 53.02414,
    lon: -2.15844,
  },
  {
    id: 'narrowboats-caldon-canal',
    title: 'Narrowboats & the Lift Bridge on the Caldon Canal',
    hook: 'Opened in 1779 to carry limestone and coal, this quiet waterway still has a real steel bridge that lifts into the air for boats.',
    adventureId: 'trains-canal',
    themeIds: ['canal'],
    era: '1779–Today',
    landmarkId: 'ivy-house-lift-bridge',
    heroImageFile: 'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    galleryQuery: 'Caldon Canal',
    plateCount: 120,
    lat: 53.02235,
    lon: -2.16097,
  },
  {
    id: 'northwood-park-schools-and-loop-line',
    title: 'Northwood Park, Ridgway’s Hamlet & the Potteries Loop Line',
    hook: 'Just west of the Caldon Canal, William Ridgway’s early Northwood hamlet grew into Edwardian parkland, neighbourhood schools, and Hanley’s bustling Loop Line railway.',
    adventureId: 'trains-canal',
    themeIds: ['industry', 'village'],
    era: '1784–1983',
    landmarkId: 'northwood-park-hanley',
    heroImageFile: 'commons_2024_aerial_northwood_park.jpg',
    galleryQuery: 'Northwood',
    plateCount: 51,
    lat: 53.02815,
    lon: -2.16589,
  },
  {
    id: 'statutory-heritage-caldon-and-abbey',
    title: 'Protected Heritage: Caldon Conservation Area & Listed Landmarks',
    hook: 'From three Conservation Areas, a Grade II* Registered Park and Garden, six Grade II* flint-mill buildings, and 51 Grade II listed buildings to four Scheduled Monuments including Hulton Abbey (1219) and Consall Lime Kilns, 65 statutory designations trace the corridor’s story.',
    adventureId: 'trains-canal',
    themeIds: ['canal', 'village'],
    era: '1219–2022',
    landmarkId: 'caldon-canal-cromer-road-bridge',
    heroImageFile: 'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    galleryQuery: 'Cromer Road',
    plateCount: 13,
    lat: 53.028031,
    lon: -2.157767,
  },
  {
    id: 'canal-milemarker-winding-hole',
    title: 'The Secret Boat-Turning Pool & Cast-Iron Milemarker',
    hook: 'How do you turn a 70-foot narrowboat around on a narrow canal? Walk five minutes to the towpath to find out!',
    adventureId: 'trains-canal',
    themeIds: ['canal'],
    era: '1779–Today',
    landmarkId: 'caldon-canal-birches-head-winding-hole',
    heroImageFile: 'commons_2019_winding_hole_birches_head_6370349.jpg',
    galleryQuery: 'Birches Head',
    plateCount: 13,
    lat: 53.030985,
    lon: -2.151903,
  },
  {
    id: 'milton-canal-wharves-and-station',
    title: 'Milton’s Caldon Canal Wharves, Aluminium Works & Railway Station',
    hook: 'Follow the Caldon Canal north-east to Milton, where wooden lift bridges, tar and aluminium works, and the Stoke–Leek railway once met at a busy valley crossroads.',
    adventureId: 'trains-canal',
    themeIds: ['canal', 'industry'],
    era: '1724–Today',
    landmarkId: 'milton-crossroads-caldon-canal',
    heroImageFile: 'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg',
    galleryQuery: 'Milton',
    plateCount: 49,
    lat: 53.04863,
    lon: -2.14479,
  },
  {
    id: 'when-bombs-fell-1942',
    title: 'When a Wartime Bomb Fell Behind Heath House Lane',
    hook: 'On an August night in 1942, a huge explosion shook the rooftops of Bucknall—leaving a giant crater in the field behind the houses.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['corridor'],
    era: '23 August 1942',
    landmarkId: 'heath-house-1942-bomb',
    heroImageFile: 'pasttrack_1942_bomb_damage_heath_house_lane.png',
    galleryQuery: 'Bucknall',
    plateCount: 5,
    lat: 53.0274,
    lon: -2.149,
  },
  {
    id: 'secret-wwi-gas-depot',
    title: 'Bucknall Saw Mills: Ground Landlord Charles James Homer & the WWI Gas Depot',
    hook: 'From an 1875 Bucknall conveyance to ironmaster Charles James Homer through a secret First World War cylinder depot and 1963–1970 sell-offs, surviving deed catalogues trace a century of landholding along Abbey Road.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry', 'corridor'],
    era: '1871–1970',
    landmarkId: 'bucknall-saw-mills-gas-depot',
    heroImageFile: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    galleryQuery: 'Abbey Hulton',
    plateCount: 5,
    lat: 53.0291,
    lon: -2.1489,
  },
  {
    id: 'coal-miners-under-bucknall',
    title: 'Deep Underground: Coal Miners Beneath Bucknall',
    hook: 'Long before there were streets or parks here, tropical swamps turned into thick black seams of coal—and miners dug deep shafts to fetch it.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry'],
    era: '1831–1932',
    landmarkId: 'hanley-bucknall-colliery',
    heroImageFile: 'potteries_1925_adderley_green_colliery.jpg',
    galleryQuery: 'colliery',
    plateCount: 23,
    lat: 53.0298,
    lon: -2.1462,
  },
  {
    id: 'waterwheel-flint-mill',
    title: 'The Waterwheel & Flint Mill by the River Trent',
    hook: 'Documented Bucknall water-mills span from a 1556 Tudor mill dispute through 1795–1814 Paddock Mill and Victorian flint grinding to George Edwards’ Flint Mill in 1964.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry', 'pottery'],
    era: '1556–1964',
    landmarkId: 'bucknall-flint-mill',
    heroImageFile: 'pasttrack_1964_george_edwards_flint_mill_38984.jpg',
    galleryQuery: 'mill',
    plateCount: 10,
    lat: 53.0241,
    lon: -2.1489,
  },
  {
    id: 'potteries-unrest-1842-and-clean-air',
    title: '1842 Potteries Unrest & the Clean-Air Fight in Bucknall',
    hook: 'From the dramatic August 1842 coalfield strikes to Trent Terrace’s own Alderman George Timmis campaigning for clean air a century later, ordinary people reshaped life in this valley.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry', 'pottery', 'corridor'],
    era: '1842–1972',
    landmarkId: 'cromer-road-destructor',
    heroImageFile: 'pasttrack_1964_cromer_road_destructor_38983.jpg',
    galleryQuery: 'Sanitary',
    plateCount: 47,
    lat: 53.0273,
    lon: -2.1566,
  },
  {
    id: 'glowing-steel-ivy-house-foundry',
    title: 'White-Hot Metal at Ivy House Foundry',
    hook: 'In 1883, engineers beside the canal poured their very first glowing casting for a local coal mine—and the furnaces still roar today.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry'],
    era: '1883–Today',
    landmarkId: 'goodwin-ivy-house-foundry',
    heroImageFile: 'commons_2007_goodwin_transferring_molten_metal.jpg',
    galleryQuery: 'Goodwin',
    plateCount: 34,
    lat: 53.0226,
    lon: -2.1604,
  },
  {
    id: 'hanley-pottery-bucknall-new-road',
    title: 'Hanley & Bucknall New Road Potbanks',
    hook: 'Looking west along Bucknall New Road into wider Hanley, 1930s–1950s Aerofilms aerials and Past Track surveys capture a dense landscape of potbanks, tile works, and terraced streets.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['pottery', 'corridor'],
    era: '1930–2024',
    landmarkId: 'hanley-pottery-bucknall-new-road',
    heroImageFile: 'bfa_1951_eaw036104_hanley_pottery_bucknall_new_road.jpg',
    galleryQuery: 'Pottery',
    plateCount: 38,
    lat: 53.0228,
    lon: -2.1675,
  },
  {
    id: 'eastwood-emma-bridgewater-pottery',
    title: 'Eastwood & Emma Bridgewater Pottery on Lichfield Street',
    hook: 'Just west of Trent Terrace in the wider Hanley canal corridor, Victorian bottle-oven potbanks along Lichfield Street gave rise to the surviving Emma Bridgewater works beside the Caldon Canal.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['pottery', 'canal'],
    era: '1930–2024',
    landmarkId: 'eastwood-emma-bridgewater-pottery',
    heroImageFile: 'pasttrack_1963_eastwood_pottery_lichfield_street_hanley_32696.jpg',
    galleryQuery: 'Eastwood',
    plateCount: 19,
    lat: 53.0209,
    lon: -2.1695,
  },
  {
    id: 'botteslow-eastwood-industrial-corridor',
    title: 'Botteslow & Eastwood: Potteries, Wharves & Lost Streets',
    hook: 'Where Leek Road meets the Caldon Canal, Botteslow Street and Eastwood Road packed potteries, foundries, schools, and canal wharves into one bustling industrial belt.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['pottery', 'industry', 'canal'],
    era: '1860–2022',
    landmarkId: 'joiners-square-caldon-gateway',
    heroImageFile: 'pasttrack_1963_caldon_canal_botteslow_street_bridge_38377.jpg',
    galleryQuery: 'Botteslow',
    plateCount: 11,
    lat: 53.0148,
    lon: -2.1699,
  },
  {
    id: 'hanley-park-and-joiners-square',
    title: 'Hanley Park, Joiners Square & the Southern Leek Road Corridor',
    hook: 'Follow the wider southern Leek Road and Caldon Canal gateway past Joiners Square and bottle-oven potteries into Thomas Mawson’s 1897 Grade II* Hanley Park.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['canal', 'corridor'],
    era: '1863–Today',
    landmarkId: 'hanley-park-registered-garden',
    heroImageFile: 'commons_2021_hanley_park_bandstand_and_pavilion_6758938.jpg',
    galleryQuery: 'Hanley Park',
    plateCount: 76,
    lat: 53.0146,
    lon: -2.1759,
  },
  {
    id: 'deep-pit-sneyd-and-mossfield-disasters',
    title: 'Hanley Deep Pit, Sneyd Colliery & Mossfield Mining Disasters',
    hook: 'Across the wider coalfield around Bucknall, rescue gallantry at Hanley Deep Pit and devastating explosions at Mossfield (1940) and Sneyd (1942) left lasting memorials in today’s reclaimed parks.',
    adventureId: 'coal-mills-secrets',
    themeIds: ['industry'],
    era: '1935–1968',
    landmarkId: 'hanley-deep-pit-central-forest-park',
    heroImageFile: 'commons_2024_pithead_wheel_at_central_forest_park_7928041.jpg',
    galleryQuery: 'Deep Pit',
    plateCount: 69,
    lat: 53.0305,
    lon: -2.1755,
  },
  {
    id: 'young-river-trent',
    title: 'Follow the Young River Trent Through the Valley',
    hook: 'One of England’s greatest rivers starts just a few miles north and winds right past Bucknall Park as a lively little stream.',
    adventureId: 'abbey-village',
    themeIds: ['canal'],
    era: '1086–Today',
    landmarkId: 'river-trent-bucknall-park',
    heroImageFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    galleryQuery: 'River Trent',
    plateCount: 12,
    lat: 53.02429,
    lon: -2.152,
  },
  {
    id: 'finney-gardens-brass-bands',
    title: 'Brass Bands, Rose Shows & Fun at Finney Gardens',
    hook: 'Before Bucknall Park existed, families poured into a 16-acre Victorian pleasure garden for music contests, cricket, and flower shows.',
    adventureId: 'abbey-village',
    themeIds: ['village'],
    era: '1845–1964',
    landmarkId: 'finney-gardens',
    heroImageFile: 'pasttrack_1964_bowling_greens_terrace.png',
    galleryQuery: 'Bucknall Park',
    plateCount: 12,
    lat: 53.0249,
    lon: -2.1498,
  },
  {
    id: 'carmountside-and-bucknall-war-memorials',
    title: 'Carmountside & Bucknall’s War Memorials',
    hook: 'From Bucknall’s hillside obelisk to the Commonwealth War Graves Screen Wall at Carmountside Crematorium, five verified corridor memorials honour local service and sacrifice.',
    adventureId: 'abbey-village',
    themeIds: ['village', 'corridor'],
    era: '1914–1973',
    landmarkId: 'bucknall-war-memorial',
    heroImageFile: 'commons_2006_bucknall_war_memorial_120594.jpg',
    galleryQuery: 'Carmountside',
    plateCount: 27,
    lat: 53.024879,
    lon: -2.143158,
  },
  {
    id: 'village-school-and-st-marys',
    title: 'Bucknall’s 300-Year-Old Village School & St Mary’s Church',
    hook: 'High up in old Bucknall village, a 1719 promise to teach 12 poor children started a school beside a hilltop church.',
    adventureId: 'abbey-village',
    themeIds: ['village'],
    era: '1718–Today',
    landmarkId: 'st-mary-the-virgin-church-bucknall',
    heroImageFile: 'commons_2020_st_mary_church_bucknall_6493201.jpg',
    galleryQuery: 'St Mary',
    plateCount: 26,
    lat: 53.024517,
    lon: -2.142219,
  },
  {
    id: 'corridor-inns-and-pubs',
    title: 'Corridor Inns & Pubs: Bowling Green, Red Lion & Travellers Rest',
    hook: 'From 1618 Jacobean alehouse licences and 1788 Bowling Green Inn deeds to friendly-society meetings at the Travellers Rest and inquests at the Red Lion, local inns were the corridor’s social hub.',
    adventureId: 'abbey-village',
    themeIds: ['village', 'corridor'],
    era: '1618–Today',
    landmarkId: 'travellers-rest-inn-bucknall',
    heroImageFile: 'commons_2015_the_travellers_rest_4535448.jpg',
    galleryQuery: 'public house',
    plateCount: 31,
    lat: 53.0258,
    lon: -2.1355,
  },
  {
    id: 'bucknall-hospital-and-ash-hall',
    title: 'Pavilion Wards at Bucknall Hospital & Ash Hall, Werrington',
    hook: 'High above Eaves Lane stood an Edwardian fever hospital—while nearby Ash Hall in Werrington parish (overlooking Bucknall) hosted the pioneering Cassel Hospital during the Second World War.',
    adventureId: 'abbey-village',
    themeIds: ['village', 'corridor'],
    era: '1902–1964',
    landmarkId: 'bucknall-hospital',
    heroImageFile: 'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
    galleryQuery: 'Bucknall Hospital',
    plateCount: 23,
    lat: 53.0285,
    lon: -2.13518,
  },
  {
    id: 'medieval-buckenhale-manor-and-subsidies',
    title: 'Medieval Buckenhale: 1293–1355 Manor, Estates & Tax Rolls',
    hook: 'Centuries before brick terraces lined Leek Road, medieval Buckenhale appeared in 1293 court concords, de Verdun barony partitions, the 1327 and 1332–33 tax rolls, and a 1355 inquest held in the village.',
    adventureId: 'abbey-village',
    themeIds: ['village'],
    era: '1293–1355',
    landmarkId: 'eaves-farmhouse-bucknall',
    heroImageFile: 'commons_2015_track_to_simfields_bucknall_4578296.jpg',
    galleryQuery: 'Farm',
    plateCount: 23,
    lat: 53.033405,
    lon: -2.12332,
  },
  {
    id: 'monks-of-hulton-abbey',
    title: 'The Medieval Monks of Hulton Abbey',
    hook: 'Walk 20 minutes up the valley and you can step right inside the stone ruins of an 800-year-old monastery.',
    adventureId: 'abbey-village',
    themeIds: ['village'],
    era: '1219–1538',
    landmarkId: 'hulton-abbey-scheduled-monument',
    heroImageFile: 'commons_2017_hulton_abbey_5487625.jpg',
    galleryQuery: 'Hulton Abbey',
    plateCount: 21,
    lat: 53.039,
    lon: -2.1427,
  },
  {
    id: 'bagnall-and-corridor-churches',
    title: 'Bagnall St Chad & the Corridor Churches',
    hook: 'From the medieval chapelry of Bucknall-cum-Bagnall and Grade II St Chad’s Church to 20th-century Catholic and estate parishes across Birches Head, Abbey Hulton, Sneyd Green, and Bentilee.',
    adventureId: 'abbey-village',
    themeIds: ['village'],
    era: '1670–1961',
    landmarkId: 'bagnall-st-chads-church',
    heroImageFile: 'commons_2024_st_chads_church_bagnall_geograph_7949254.jpg',
    galleryQuery: 'Church',
    plateCount: 11,
    lat: 53.055852,
    lon: -2.108319,
  },
  {
    id: 'hazelhurst-aqueduct-and-upper-caldon',
    title: 'Hazelhurst Aqueduct, Cheddleton Flint Mill & Upper Caldon',
    hook: 'Follow the Caldon Canal north-east past the Grade II Hazlehurst Aqueduct and 1797 Leek Branch to Grade II* Cheddleton Flint Mill, Scheduled Consall Lime Kilns, and Froghall Wharf.',
    adventureId: 'trains-canal',
    themeIds: ['canal', 'pottery'],
    era: '1726–2022',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    heroImageFile: 'commons_2024_hazelhurst_aqueduct_geograph_7935040.jpg',
    galleryQuery: 'Caldon Canal',
    plateCount: 10,
    lat: 53.0802,
    lon: -2.0744,
  },
];
// END GENERATED: STORY_SUMMARY_BASES

export const LOCAL_STORY_SUMMARIES: readonly LocalStorySummary[] = STORY_SUMMARY_BASES.map(
  (story) => ({
    ...story,
    walk: getWalkingDistanceFromHome(story.lat, story.lon),
  })
);

function deriveAdventureDurationLabel(adventureId: WalkingAdventureId): string {
  const stops = STORY_SUMMARY_BASES.filter((story) => story.adventureId === adventureId).map(
    (story) => ({ lat: story.lat, lon: story.lon })
  );
  return computeChainedLoopWalkingTime(stops).label;
}

export const WALKING_ADVENTURES_INDEX: readonly WalkingAdventure[] = [
  {
    id: 'trains-canal',
    title: 'Trains & Canal Walk',
    shortTitle: 'Trains & Canal',
    subtitle: 'Steam engines, lift bridges & narrowboats',
    durationLabel: deriveAdventureDurationLabel('trains-canal'),
    accentColor: '#1F5E5B',
    heroImageFile: 'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    description:
      'Follow the old steam railway behind the houses and stroll down to the Caldon Canal to spot the lift bridge, cast-iron milemarker, and boat-turning pool.',
  },
  {
    id: 'coal-mills-secrets',
    title: 'Coal, Mills & Wartime Secrets',
    shortTitle: 'Coal & Mills',
    subtitle: 'Underground mines, glowing steel & 1917–1942 stories',
    durationLabel: deriveAdventureDurationLabel('coal-mills-secrets'),
    accentColor: '#9B3D26',
    heroImageFile: 'commons_2007_goodwin_transferring_molten_metal.jpg',
    description:
      'Discover coal seams deep beneath your shoes, glowing steel at Ivy House Foundry, Bucknall’s river water-mills and flint mill, and wartime secrets along Leek Road.',
  },
  {
    id: 'abbey-village',
    title: 'Abbey, Park & Old Village',
    shortTitle: 'Abbey & Park',
    subtitle: '800-year-old monks, brass bands & the River Trent',
    durationLabel: deriveAdventureDurationLabel('abbey-village'),
    accentColor: '#3E5C45',
    heroImageFile: 'commons_2017_hulton_abbey_5487625.jpg',
    description:
      'Step back to medieval monks by the young River Trent, Victorian rose shows at Finney Gardens, and Bucknall’s 300-year-old village church and school.',
  },
];

export function getStorySummaryById(storyId: string): LocalStorySummary | undefined {
  return LOCAL_STORY_SUMMARIES.find((story) => story.id === storyId);
}

export function getStorySummariesForAdventure(
  adventureId: WalkingAdventureId
): LocalStorySummary[] {
  return LOCAL_STORY_SUMMARIES.filter((story) => story.adventureId === adventureId);
}
