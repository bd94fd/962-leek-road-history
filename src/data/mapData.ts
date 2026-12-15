import type { SourceId } from './sources';

export type MapPinCategory =
  | 'Core Landmark'
  | 'Terrace & Architecture'
  | 'Historic Photo'
  | 'Geology & Mining';

export interface MapBaseLayer {
  id: 'osm' | 'esri-aerial';
  label: string;
  shortLabel: string;
  url: string;
  attribution: string;
  maxZoom: number;
}

export interface HistoricOverlayLayer {
  id: 'nls-6inch' | 'nls-25inch' | 'nls-1inch';
  label: string;
  era: string;
  description: string;
  url: string;
  attribution: string;
  maxZoom: number;
  maxNativeZoom: number;
}

export interface GeologyWmsOverlay {
  id: 'bgs-bedrock' | 'bgs-superficial' | 'bgs-linear' | 'bgs-artificial';
  label: string;
  shortLabel: string;
  description: string;
  wmsUrl: string;
  layers: string;
  attribution: string;
  legendColor: string;
  defaultOpacity: number;
}

export interface MapLandmark {
  id: string;
  title: string;
  shortTitle: string;
  category: MapPinCategory;
  isCoreLandmark: boolean;
  isTarget?: boolean;
  lat: number;
  lon: number;
  gridRef: string;
  gridSquare: string;
  era: string;
  summary: string;
  imageFile: string;
  secondaryImageFiles?: string[];
  sourceIds: SourceId[];
}

export interface TerraceCorridorOutline {
  id: string;
  label: string;
  description: string;
  color: string;
  coordinates: [number, number][];
}

export const CORRIDOR_CENTER = {
  lat: 53.02656,
  lon: -2.15276,
  zoom: 16,
  gridRef: 'SJ 898 477',
  gridSquare: 'SJ9047',
  postcode: 'ST1 6AT',
} as const;

export const BASE_LAYERS: readonly MapBaseLayer[] = [
  {
    id: 'osm',
    label: 'OpenStreetMap Standard',
    shortLabel: 'OSM Street',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  {
    id: 'esri-aerial',
    label: 'Esri World Imagery (Aerial)',
    shortLabel: 'Aerial Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    maxZoom: 19,
  },
];

export const HISTORIC_OVERLAYS: readonly HistoricOverlayLayer[] = [
  {
    id: 'nls-6inch',
    label: 'OS 6-inch 2nd Ed. (1888–1913)',
    era: '1888–1913',
    description: 'Ordnance Survey Six-inch to the mile County Series via National Library of Scotland open tiles.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/6inchsecond/{z}/{x}/{y}.png',
    attribution: 'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland</a> (OS 6-inch, 1888–1913)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-25inch',
    label: 'OS 25-inch GB (1892–1914)',
    era: '1892–1914',
    description: 'High-detail 1:2,500 Ordnance Survey County Series showing individual terrace bays, gardens, and railway sidings.',
    url: 'https://nls.tileserver.com/fpsUZbqQLWLT/{z}/{x}/{y}.jpg',
    attribution: 'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland</a> (OS 25-inch, 1892–1914)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'nls-1inch',
    label: 'OS One-Inch 2nd Ed. (1898–1904)',
    era: '1898–1904',
    description: 'Regional Ordnance Survey One-Inch Revised New Series showing the Hanley–Bucknall–Leek turnpike corridor.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/1inch_2nd_ed/{z}/{x}/{y}.png',
    attribution: 'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland</a> (OS One-Inch, 1898–1904)',
    maxZoom: 17,
    maxNativeZoom: 15,
  },
];

export const GEOLOGY_WMS_OVERLAYS: readonly GeologyWmsOverlay[] = [
  {
    id: 'bgs-bedrock',
    label: 'BGS 1:50k Bedrock Geology',
    shortLabel: 'Bedrock (Coal Measures)',
    description: 'British Geological Survey 1:50,000 Bedrock — Pennine Middle Coal Measures (mudstone, siltstone, sandstone & coal seams).',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Bedrock',
    attribution: 'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey</a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#7C5A3B',
    defaultOpacity: 0.55,
  },
  {
    id: 'bgs-superficial',
    label: 'BGS 1:50k Superficial Deposits',
    shortLabel: 'Superficial (Trent Alluvium)',
    description: 'Devensian glaciofluvial sand & gravel and River Trent valley alluvium beneath the Bucknall corridor.',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Superficial.deposits',
    attribution: 'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey</a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#4A7C8C',
    defaultOpacity: 0.55,
  },
  {
    id: 'bgs-linear',
    label: 'BGS Coal Seams & Geological Faults',
    shortLabel: 'Coal Seams & Faults',
    description: 'Mapped coal outcrop lines and structural faults across the Hanley & Bucknall coalfield.',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Linear.features',
    attribution: 'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey</a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#9E3B2E',
    defaultOpacity: 0.85,
  },
  {
    id: 'bgs-artificial',
    label: 'BGS Artificial & Worked Ground',
    shortLabel: 'Colliery Spoil & Made Ground',
    description: 'Historic colliery spoil heaps, worked ground, and controlled municipal tipping (including 1935 Finney Gardens tipping).',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Artificial.ground',
    attribution: 'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey</a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#6B4E71',
    defaultOpacity: 0.6,
  },
];

/**
 * Verified corridor footprints drawn as subtle vector highlights when the
 * Underground Colliery & Mining Context overlay is enabled.
 */
export const CORRIDOR_HIGHLIGHTS: readonly TerraceCorridorOutline[] = [
  {
    id: 'trent-terrace-south',
    label: 'Trent Terrace — Southern Block (Nos. 938–978, 21 bays)',
    description: 'OSM Way 556817736. Contains 962 Leek Road at bay 13 from the River Trent bridge (9th bay south of the central passage).',
    color: '#9E3B2E',
    coordinates: [
      [53.02602, -2.15325],
      [53.02693, -2.15243],
    ],
  },
  {
    id: 'trent-terrace-north',
    label: 'Trent Terrace — Northern Block (Nos. 980–1018, 20 bays)',
    description: 'OSM Way 556817735. North of the central pedestrian passage, terminating at splayed end-terrace No. 1018.',
    color: '#2B3A4A',
    coordinates: [
      [53.02700, -2.15236],
      [53.02770, -2.15172],
    ],
  },
];

export const MAP_LANDMARKS: readonly MapLandmark[] = [
  {
    id: '962-leek-road',
    title: '962 Leek Road / Trent Terrace (ST1 6AT)',
    shortTitle: '962 Leek Road (Trent Terrace)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    isTarget: true,
    lat: 53.02656,
    lon: -2.15276,
    gridRef: 'SJ 898 477',
    gridSquare: 'SJ8947',
    era: 'c.1900–2026',
    summary:
      'Target property at bay 13 from the River Trent bridge in the 41-bay Edwardian red-brick terrace (21 southern + 20 northern bays, formerly Trent Terrace until the early 1950s). Backs directly onto the former Biddulph Valley mineral railway.',
    imageFile: 'facade_966_964_962_leek_road.png',
    secondaryImageFiles: ['os_plan_964_962.png', 'epc_962_leek_road.png'],
    sourceIds: ['osm_terrace', 'epc_962', 'property_964_listing', 'stoke_archives_renumbering', 'nls_os_maps'],
  },
  {
    id: 'bucknall-northwood-station',
    title: 'Bucknall & Northwood Railway Station',
    shortTitle: 'Bucknall & Northwood Station',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.02430,
    lon: -2.15360,
    gridRef: 'SJ 897 474',
    gridSquare: 'SJ8947',
    era: '1859–1964',
    summary:
      'North Staffordshire Railway station on the Biddulph Valley branch line immediately south-east of Trent Terrace. Opened to minerals in 1859–60, passengers in 1864, closed to passengers in 1956, and photographed by Ben Brooksbank (1962) and Staffordshire Past Track (1963).',
    imageFile: 'commons_1962_bucknall_northwood_station.jpg',
    secondaryImageFiles: ['pasttrack_1963_bucknall_station_35675.png', 'commons_2020_bucknall_northwood_station_6486867.jpg'],
    sourceIds: ['cheshire_east_biddulph', 'commons_brooksbank_1962', 'pasttrack_35675', 'pasttrack_38374'],
  },
  {
    id: 'bucknall-saw-mills-gas-depot',
    title: 'Bucknall Saw Mills / 1917 WWI Gas Cylinder Depot',
    shortTitle: 'Bucknall Saw Mills (1917 Gas Depot)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.02910,
    lon: -2.14890,
    gridRef: 'SJ 901 480',
    gridSquare: 'SJ9048',
    era: '1917–1970',
    summary:
      'Site along Abbey Road / Leek Road just north-east of Trent Terrace leased in July 1917 (Staffs RO D4452/2/3/1/1) and used by the Ministry of Munitions as a WWI National Poison Gas Cylinder Depot (HMSO Vol. 11). Subsequent deeds D4452/2/3/1/10–11 bracket the 1963–64 Abbey Road to Leek Road renaming.',
    imageFile: 'potteries_1940_os_abbey_hulton.png',
    secondaryImageFiles: ['potteries_1900_os_abbey_hulton.jpg'],
    sourceIds: ['tna_d4452_1_1', 'hmso_munitions_vol11', 'staffs_ro_d4452', 'tna_d4452_1_10', 'tna_d4452_1_11'],
  },
  {
    id: 'finney-gardens',
    title: 'Finney Gardens (Bucknall Park)',
    shortTitle: 'Finney Gardens',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.02490,
    lon: -2.14980,
    gridRef: 'SJ 900 475',
    gridSquare: 'SJ9047',
    era: '1845–1964',
    summary:
      'Originally "Sandy Finney" and "Big Finney" tithe plots (1845), developed by Theophilus Cartlidge into 16-acre pleasure grounds hosting 1877 brass band contests, athletic grounds, and later Bucknall Park directly east of Trent Terrace.',
    imageFile: 'potteries_1898_map_finney_gardens.png',
    secondaryImageFiles: ['pasttrack_1964_finney_gardens_police_ground.png', 'pasttrack_1964_bucknall_park_view.png'],
    sourceIds: ['thepotteries_hanley_bucknall', 'musical_times_1877_finney', 'the_builder_1899_finney', 'stoke_annual_report_1935'],
  },
  {
    id: 'hanley-bucknall-colliery',
    title: 'Hanley & Bucknall Colliery (Fellbrook Shafts)',
    shortTitle: 'Hanley & Bucknall Colliery',
    category: 'Geology & Mining',
    isCoreLandmark: true,
    lat: 53.02980,
    lon: -2.14620,
    gridRef: 'SJ 902 480',
    gridSquare: 'SJ9048',
    era: '1869–1905',
    summary:
      'Major North Staffordshire colliery complex east/north-east of Trent Terrace working the Pennine Middle Coal Measures. Documented in the 1869 House of Commons Return, TNA BT 31 company files (1874, 1880), The Mining Journal (1885), and 2026 Mining Remediation Authority shaft layers.',
    imageFile: 'potteries_1880_os_hanley_bucknall_colliery.png',
    secondaryImageFiles: ['coal_mine_entries_2026.png', 'coal_shallow_workings_2026.png', 'bgs_geology_st1_6at.png'],
    sourceIds: ['hoc_return_1869_colliery', 'tna_bt31_1963_8315', 'mining_journal_1885_colliery', 'coal_authority_2026', 'bgs_geology'],
  },
  {
    id: 'cauldon-canal',
    title: 'Caldon (Cauldon) Canal — Hanley / Bucknall Reach',
    shortTitle: 'Cauldon Canal',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.02350,
    lon: -2.15980,
    gridRef: 'SJ 893 473',
    gridSquare: 'SJ8947',
    era: '1777–2026',
    summary:
      'Historic Trent & Mersey branch canal running parallel to the Leek Road industrial corridor through Hanley and Bucknall, crossed by the Biddulph Valley railway bridge near Ivy House Foundry.',
    imageFile: 'commons_2019_disused_railway_bridge_canal_6080362.jpg',
    secondaryImageFiles: ['potteries_1950s_aerial_goodwin.png'],
    sourceIds: ['vch_staffs_vol8', 'thepotteries_goodwin'],
  },
  // Additional geo-tagged corridor photographs & architecture pins from imageManifest.json
  {
    id: 'bentley-1964-front',
    title: 'Bert Bentley Survey: Trent Terrace Front (1964)',
    shortTitle: '1964 Trent Terrace Front',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02735,
    lon: -2.15160,
    gridRef: 'SJ 899 478',
    gridSquare: 'SJ8947',
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley street photograph looking south along Leek Road from Heath House Lane, capturing the full Edwardian red-brick frontage of Trent Terrace.',
    imageFile: 'pasttrack_1964_trent_terrace_front.png',
    sourceIds: ['pasttrack_38889_38886'],
  },
  {
    id: 'bentley-1964-rear',
    title: 'Bert Bentley Survey: Rear Elevation & Railway (1964)',
    shortTitle: '1964 Terrace Rear & Railway',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02710,
    lon: -2.15100,
    gridRef: 'SJ 899 478',
    gridSquare: 'SJ8947',
    era: 'October 1964',
    summary:
      'View from Heath House Lane bridge showing the rear elevations, chimney stacks, and long gardens of Trent Terrace running alongside the Biddulph Valley trackbed.',
    imageFile: 'pasttrack_1964_trent_terrace_rear.png',
    sourceIds: ['pasttrack_38889_38886'],
  },
  {
    id: 'heath-house-1942-bomb',
    title: 'WWII Bomb Crater behind Heath House Lane (1942)',
    shortTitle: '1942 WWII Bomb Crater',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02740,
    lon: -2.14900,
    gridRef: 'SJ 901 478',
    gridSquare: 'SJ9047',
    era: '23 August 1942',
    summary:
      'Civil defence record photograph of the 23 August 1942 WWII bomb crater behind Heath House Lane in Bucknall, just east of the northern end of Trent Terrace.',
    imageFile: 'pasttrack_1942_bomb_damage_heath_house_lane.png',
    sourceIds: ['pasttrack_21244'],
  },
  {
    id: 'river-trent-bridge-railway',
    title: 'River Trent Bridge & Disused Railway Crossing',
    shortTitle: 'River Trent & Railway Bridge',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02565,
    lon: -2.15285,
    gridRef: 'SJ 898 476',
    gridSquare: 'SJ8947',
    era: '1859–2009',
    summary:
      'Southern anchor of Trent Terrace where Leek Road and the Biddulph Valley line cross the River Trent (EA Flood Warning Area 033FWF3TRENT03).',
    imageFile: 'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
    secondaryImageFiles: ['pasttrack_1964_river_trent_33078.png'],
    sourceIds: ['ea_flood_warning', 'cheshire_east_biddulph'],
  },
  {
    id: 'goodwin-ivy-house-foundry',
    title: 'R. Goodwin & Sons — Ivy House Foundry (est. 1883)',
    shortTitle: 'Goodwin Ivy House Foundry',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02260,
    lon: -2.16040,
    gridRef: 'SJ 893 472',
    gridSquare: 'SJ8947',
    era: '1883–2011',
    summary:
      'Major local employer at the south-west end of the Leek Road corridor; its first casting (20 April 1883) supplied cage guides and gig pulleys to Hanley Colliery Co.',
    imageFile: 'potteries_goodwin_foundry_casting.jpg',
    secondaryImageFiles: ['commons_2011_goodwin_filling_the_ladle.jpg'],
    sourceIds: ['thepotteries_goodwin'],
  },
  {
    id: 'bucknall-flint-mill',
    title: "George Edwards' Flint Mill (River Trent Mill Race)",
    shortTitle: 'Bucknall Flint Mill',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02410,
    lon: -2.14890,
    gridRef: 'SJ 901 474',
    gridSquare: 'SJ9047',
    era: 'c.1964',
    summary:
      'Water-powered flint grinding mill on the River Trent mill race near Finney Gardens serving the Potteries ceramic trade, photographed c.1964.',
    imageFile: 'pasttrack_1964_bucknall_flint_mill_38988.png',
    sourceIds: ['thepotteries_hanley_bucknall'],
  },
  {
    id: '956-leek-road-comparable',
    title: '956 Leek Road — Comparable Mid-Terrace & Cellar',
    shortTitle: '956 Leek Road (Comparable)',
    category: 'Terrace & Architecture',
    isCoreLandmark: false,
    lat: 53.02640,
    lon: -2.15292,
    gridRef: 'SJ 898 477',
    gridSquare: 'SJ8947',
    era: 'c.1900 / 2026',
    summary:
      'Three doors south of No. 962 (bay 10 from the river). Verified 76.0 m² above-ground floorplan matching No. 962 EPC area, plus an 18.9 m² gross cellar and original rear outbuilding.',
    imageFile: 'facade_958_956_954.png',
    secondaryImageFiles: ['floorplan_956_cellar.png', 'rear_elevation_956.png'],
    sourceIds: ['property_956_listing', 'epc_956'],
  },
  {
    id: '1018-leek-road-end-terrace',
    title: '1018 Leek Road — North End-Terrace (Bay 41)',
    shortTitle: '1018 Leek Road (North End)',
    category: 'Terrace & Architecture',
    isCoreLandmark: false,
    lat: 53.02765,
    lon: -2.15175,
    gridRef: 'SJ 899 478',
    gridSquare: 'SJ8947',
    era: 'c.1900 / 2026',
    summary:
      'Northernmost bay (bay 41) of Trent Terrace with splayed north gable wall, front iron railings, and official 2025 EPC area of 81 m².',
    imageFile: 'facade_1018_end_terrace.png',
    secondaryImageFiles: ['floorplan_1018.png'],
    sourceIds: ['property_1018_listing', 'epc_1018'],
  },
  {
    id: 'mra-shallow-workings-zone',
    title: 'Mining Remediation Authority — ST1 6AT Shafts & Shallow Workings',
    shortTitle: 'ST1 6AT Mining & Geology Zone',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    lat: 53.02685,
    lon: -2.15020,
    gridRef: 'SJ 900 477',
    gridSquare: 'SJ9047',
    era: '2026 Official Layer',
    summary:
      'No recorded mine entry directly at No. 962, but dense shafts lie east and west and Trent Terrace sits in a narrow gap between probable shallow coal workings. Toggle BGS Bedrock, Coal Seams & Artificial Ground layers above or inspect the captured 2026 MRA plates.',
    imageFile: 'coal_mine_entries_2026.png',
    secondaryImageFiles: ['coal_shallow_workings_2026.png', 'bgs_geology_st1_6at.png'],
    sourceIds: ['coal_authority_2026', 'bgs_geology', 'brownfield_61283'],
  },
];

export function buildPanoramaxUrl(lat: number, lon: number): string {
  return `https://api.panoramax.xyz/#focus=map&map=17/${lat.toFixed(5)}/${lon.toFixed(5)}`;
}

export function buildMapillaryUrl(lat: number, lon: number): string {
  return `https://www.mapillary.com/app/?lat=${lat.toFixed(5)}&lng=${lon.toFixed(5)}&z=17`;
}

export function buildGeographUrl(gridSquare: string): string {
  return `https://www.geograph.org.uk/gridref/${encodeURIComponent(gridSquare)}`;
}

export function buildNlsSideBySideUrl(lat: number, lon: number): string {
  return `https://maps.nls.uk/geo/explore/side-by-side/#zoom=16&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&layers=6&right=ESRIWorld`;
}
