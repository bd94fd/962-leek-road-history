import {
  computeChainedLoopWalkingTime,
  getWalkingDistanceFromHome,
  type WalkingDistanceInfo,
} from '../utils/walkingDistance';
import type { CanonicalWalkingAdventureId } from './mapRegistry';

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
  era: string;
  landmarkId: string;
  heroImageFile: string;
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
    era: '1859–1962',
    landmarkId: 'bucknall-northwood-station',
    heroImageFile: 'commons_1962_bucknall_northwood_station.jpg',
    plateCount: 15,
    lat: 53.0243,
    lon: -2.1536,
  },
  {
    id: 'narrowboats-caldon-canal',
    title: 'Narrowboats & the Lift Bridge on the Caldon Canal',
    hook: 'Opened in 1779 to carry limestone and coal, this quiet waterway still has a real steel bridge that lifts into the air for boats.',
    adventureId: 'trains-canal',
    era: '1779–Today',
    landmarkId: 'ivy-house-lift-bridge',
    heroImageFile: 'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    plateCount: 31,
    lat: 53.02235,
    lon: -2.16097,
  },
  {
    id: 'secret-wwi-gas-depot',
    title: 'The Secret WWI Poison Gas Depot',
    hook: 'During the First World War, a quiet sawmill yard just up Leek Road became a top-secret Ministry of Munitions cylinder depot.',
    adventureId: 'coal-mills-secrets',
    era: '1916–1920',
    landmarkId: 'bucknall-saw-mills-gas-depot',
    heroImageFile: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    plateCount: 5,
    lat: 53.0291,
    lon: -2.1489,
  },
  {
    id: 'coal-miners-under-bucknall',
    title: 'Deep Underground: Coal Miners Beneath Bucknall',
    hook: 'Long before there were streets or parks here, tropical swamps turned into thick black seams of coal—and miners dug deep shafts to fetch it.',
    adventureId: 'coal-mills-secrets',
    era: '1831–1932',
    landmarkId: 'hanley-bucknall-colliery',
    heroImageFile: 'potteries_1925_adderley_green_colliery.jpg',
    plateCount: 12,
    lat: 53.0298,
    lon: -2.1462,
  },
  {
    id: 'glowing-steel-ivy-house-foundry',
    title: 'White-Hot Metal at Ivy House Foundry',
    hook: 'In 1883, engineers beside the canal poured their very first glowing casting for a local coal mine—and the furnaces still roar today.',
    adventureId: 'coal-mills-secrets',
    era: '1883–Today',
    landmarkId: 'goodwin-ivy-house-foundry',
    heroImageFile: 'commons_2007_goodwin_transferring_molten_metal.jpg',
    plateCount: 14,
    lat: 53.0226,
    lon: -2.1604,
  },
  {
    id: 'waterwheel-flint-mill',
    title: 'The Waterwheel & Flint Mill by the River Trent',
    hook: 'Documented Bucknall water-mills span from a 1556 Tudor mill dispute through 1795–1814 Paddock Mill and Victorian flint grinding to George Edwards’ Flint Mill in 1964.',
    adventureId: 'coal-mills-secrets',
    era: '1556–1964',
    landmarkId: 'bucknall-flint-mill',
    heroImageFile: 'pasttrack_1964_george_edwards_flint_mill_38984.jpg',
    plateCount: 6,
    lat: 53.0241,
    lon: -2.1489,
  },
  {
    id: 'when-bombs-fell-1942',
    title: 'When a Wartime Bomb Fell Behind Heath House Lane',
    hook: 'On an August night in 1942, a huge explosion shook the rooftops of Bucknall—leaving a giant crater in the field behind the houses.',
    adventureId: 'coal-mills-secrets',
    era: '23 August 1942',
    landmarkId: 'heath-house-1942-bomb',
    heroImageFile: 'pasttrack_1942_bomb_damage_heath_house_lane.png',
    plateCount: 5,
    lat: 53.0274,
    lon: -2.149,
  },
  {
    id: 'monks-of-hulton-abbey',
    title: 'The Medieval Monks of Hulton Abbey',
    hook: 'Walk 20 minutes up the valley and you can step right inside the stone ruins of an 800-year-old monastery.',
    adventureId: 'abbey-village',
    era: '1219–1538',
    landmarkId: 'hulton-abbey-scheduled-monument',
    heroImageFile: 'commons_2017_hulton_abbey_5487625.jpg',
    plateCount: 12,
    lat: 53.039,
    lon: -2.1427,
  },
  {
    id: 'finney-gardens-brass-bands',
    title: 'Brass Bands, Rose Shows & Fun at Finney Gardens',
    hook: 'Before Bucknall Park existed, families poured into a 16-acre Victorian pleasure garden for music contests, cricket, and flower shows.',
    adventureId: 'abbey-village',
    era: '1845–1964',
    landmarkId: 'finney-gardens',
    heroImageFile: 'pasttrack_1964_bowling_greens_terrace.png',
    plateCount: 6,
    lat: 53.0249,
    lon: -2.1498,
  },
  {
    id: 'village-school-and-st-marys',
    title: 'Bucknall’s 300-Year-Old Village School & St Mary’s Church',
    hook: 'High up in old Bucknall village, a 1719 promise to teach 12 poor children started a school beside a hilltop church.',
    adventureId: 'abbey-village',
    era: '1718–Today',
    landmarkId: 'st-mary-the-virgin-church-bucknall',
    heroImageFile: 'commons_2020_st_mary_church_bucknall_6493201.jpg',
    plateCount: 21,
    lat: 53.024517,
    lon: -2.142219,
  },
  {
    id: 'young-river-trent',
    title: 'Follow the Young River Trent Through the Valley',
    hook: 'One of England’s greatest rivers starts just a few miles north and winds right past Bucknall Park as a lively little stream.',
    adventureId: 'abbey-village',
    era: '1086–Today',
    landmarkId: 'river-trent-bucknall-park',
    heroImageFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    plateCount: 7,
    lat: 53.02429,
    lon: -2.152,
  },
  {
    id: 'turnpike-road-and-buses',
    title: 'Turnpike Road, Stoniers Buses & the Old Street Name',
    hook: 'Before modern cars, Parliamentary Turnpike Acts from 1771, 1792, 1813, and 1840 built a toll road through the valley—and for decades this stretch wasn’t even called Leek Road.',
    adventureId: 'trains-canal',
    era: '1771–1979',
    landmarkId: 'ivy-house-bridge-1979-bus',
    heroImageFile: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
    plateCount: 20,
    lat: 53.02414,
    lon: -2.15844,
  },
  {
    id: 'canal-milemarker-winding-hole',
    title: 'The Secret Boat-Turning Pool & Cast-Iron Milemarker',
    hook: 'How do you turn a 70-foot narrowboat around on a narrow canal? Walk five minutes to the towpath to find out!',
    adventureId: 'trains-canal',
    era: '1779–Today',
    landmarkId: 'caldon-canal-birches-head-winding-hole',
    heroImageFile: 'commons_2019_winding_hole_birches_head_6370349.jpg',
    plateCount: 11,
    lat: 53.030985,
    lon: -2.151903,
  },
  {
    id: 'bucknall-hospital-and-ash-hall',
    title: 'Pavilion Wards at Bucknall Hospital & Ash Hall, Werrington',
    hook: 'High above Eaves Lane stood an Edwardian fever hospital—while nearby Ash Hall in Werrington parish (overlooking Bucknall) hosted the pioneering Cassel Hospital during the Second World War.',
    adventureId: 'abbey-village',
    era: '1902–1964',
    landmarkId: 'bucknall-hospital',
    heroImageFile: 'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
    plateCount: 13,
    lat: 53.0285,
    lon: -2.13518,
  },
  {
    id: 'statutory-heritage-caldon-and-abbey',
    title: 'Protected Heritage: Caldon Conservation Area & Listed Landmarks',
    hook: 'From three Conservation Areas, a Grade II* Registered Park and Garden, and 22 Grade II listed buildings to three Scheduled Monuments including Hulton Abbey (monks arrived 1219), 29 statutory designations trace the valley’s story.',
    adventureId: 'trains-canal',
    era: '1219–2022',
    landmarkId: 'caldon-canal-cromer-road-bridge',
    heroImageFile: 'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    plateCount: 10,
    lat: 53.028031,
    lon: -2.157767,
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
