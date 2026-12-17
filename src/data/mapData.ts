import { wgs84ToOsGrid } from '../utils/osGrid';
import { CORRIDOR_CENTER } from './corridorCenter';
import type { SourceId } from './sources';

export { CORRIDOR_CENTER };

export type MapPinCategory =
  'Core Landmark' | 'Terrace & Architecture' | 'Historic Photo' | 'Geology & Mining';

export interface MapBaseLayer {
  id: 'osm' | 'esri-aerial';
  label: string;
  shortLabel: string;
  url: string;
  attribution: string;
  maxZoom: number;
}

export interface HistoricOverlayLayer {
  id:
    | 'nls-6inch'
    | 'nls-6inch-1st'
    | 'nls-25inch'
    | 'nls-1inch'
    | 'nls-25k'
    | 'nls-natgrid-10k'
    | 'bucknall-hospital-1902';
  label: string;
  shortLabel: string;
  era: string;
  description: string;
  url?: string;
  tms?: boolean;
  attribution: string;
  maxZoom: number;
  maxNativeZoom: number;
}

export type MapComparisonLayerId = MapBaseLayer['id'] | HistoricOverlayLayer['id'];

export interface MapComparisonLayer {
  id: MapComparisonLayerId;
  group: 'historic' | 'modern';
  label: string;
  shortLabel: string;
  era: string;
  url?: string;
  tms?: boolean;
  attribution: string;
  maxZoom: number;
  maxNativeZoom?: number;
}

export interface HistoricAerialView {
  id: string;
  archiveRef: string;
  year: string;
  title: string;
  viewDirection: string;
  lat: number;
  lon: number;
  imageFile: string;
  sourceId: SourceId;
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

export interface GuidedTourStop {
  id: string;
  stepNumber: number;
  era: string;
  title: string;
  shortTitle: string;
  landmarkId: string;
  zoom: number;
  baseLayerId: MapBaseLayer['id'];
  historicLayerId: HistoricOverlayLayer['id'];
  historicOpacity: number;
  activeWmsIds: GeologyWmsOverlay['id'][];
  showTerraceOutline: boolean;
  narrative: string;
  layerNote: string;
  imageFiles: string[];
  sourceIds: SourceId[];
}

export interface GuidedTour {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  routeColor: string;
  routeDashed?: boolean;
  stops: readonly GuidedTourStop[];
}

export interface LocalMapSheet {
  imageFile: string;
  label: string;
  bounds: [[number, number], [number, number]];
}

export interface LocalMapPlate {
  layerId: MapBaseLayer['id'] | HistoricOverlayLayer['id'];
  label: string;
  imageFile: string;
  bounds: [[number, number], [number, number]];
  sheets?: readonly LocalMapSheet[];
}

export const LOCAL_MAP_PLATES: Readonly<Record<LocalMapPlate['layerId'], LocalMapPlate>> = {
  osm: {
    layerId: 'osm',
    label: 'Local OpenStreetMap Corridor Plate (Dec 2026)',
    imageFile: 'osm_corridor_overview.png',
    bounds: [
      [53.0202, -2.1645],
      [53.0332, -2.1412],
    ],
  },
  'esri-aerial': {
    layerId: 'esri-aerial',
    label: 'Local Bucknall Park & Terrace Aerial Plate (2024)',
    imageFile: 'commons_2024_aerial_bucknall_park_pond.jpg',
    bounds: [
      [53.0215, -2.1615],
      [53.0322, -2.1435],
    ],
  },
  'nls-6inch': {
    layerId: 'nls-6inch',
    label: 'Local 1883–1894 OS Six-Inch 4-Sheet Mosaic (Staffs 012-SW/SE & 018-NW/NE)',
    imageFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    bounds: [
      [53.0015, -2.1675],
      [53.0355, -2.1095],
    ],
    sheets: [
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
        label: 'OS Six-Inch Staffs 012-SW (Bucknall, Trent Terrace & Hanley North)',
        bounds: [
          [53.0185, -2.1675],
          [53.0355, -2.1385],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
        label: 'OS Six-Inch Staffs 012-SE (Eastern Bucknall, Eaves Lane & Bucknall Hospital)',
        bounds: [
          [53.0185, -2.1385],
          [53.0355, -2.1095],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
        label: 'OS Six-Inch Staffs 018-NW (Hanley, Ivy House, Caldon Canal & Berry Hill)',
        bounds: [
          [53.0015, -2.1675],
          [53.0185, -2.1385],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
        label: 'OS Six-Inch Staffs 018-NE (Adderley Green, Bucknall Mineral Railway & Ubberley)',
        bounds: [
          [53.0015, -2.1385],
          [53.0185, -2.1095],
        ],
      },
    ],
  },
  'nls-6inch-1st': {
    layerId: 'nls-6inch-1st',
    label: 'Local 1883–1894 OS Six-Inch Sheet Staffs 012-SW Fallback Plate',
    imageFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    bounds: [
      [53.0185, -2.1675],
      [53.0355, -2.1385],
    ],
  },
  'nls-25inch': {
    layerId: 'nls-25inch',
    label: 'Local c.1900 OS 25-inch Abbey Hulton & Leek Road Fallback Plate',
    imageFile: 'potteries_1900_os_abbey_hulton.jpg',
    bounds: [
      [53.0225, -2.1595],
      [53.0325, -2.1425],
    ],
  },
  'nls-1inch': {
    layerId: 'nls-1inch',
    label: 'Local 1947 OS One-Inch Sheet 110 Plate',
    imageFile: 'commons_1947_os_one_inch_sheet_110.jpg',
    bounds: [
      [53.0155, -2.1725],
      [53.0385, -2.1325],
    ],
  },
  'nls-25k': {
    layerId: 'nls-25k',
    label: 'Local 1951 OS 1:25,000 First Series Corridor Fallback Plate (SJ 84/94)',
    imageFile: 'sabre_1951_os25k_leek_road.png',
    bounds: [
      [53.0175, -2.1695],
      [53.0365, -2.1355],
    ],
  },
  'nls-natgrid-10k': {
    layerId: 'nls-natgrid-10k',
    label: 'Local 1951 OS National Grid Corridor Fallback Plate (SJ 84NE / SJ 94NW)',
    imageFile: 'sabre_1951_os25k_leek_road.png',
    bounds: [
      [53.0175, -2.1695],
      [53.0365, -2.1355],
    ],
  },
  'bucknall-hospital-1902': {
    layerId: 'bucknall-hospital-1902',
    label: '1902 Bucknall Hospital Architectural Block Plan (Wellcome V0047600)',
    imageFile: 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
    bounds: [
      [53.0294, -2.1362],
      [53.0322, -2.1314],
    ],
  },
};

export const BASE_LAYERS: readonly MapBaseLayer[] = [
  {
    id: 'osm',
    label: 'OpenStreetMap Standard',
    shortLabel: 'Street Map',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap<span class="sr-only"> (opens in new tab)</span></a> contributors',
    maxZoom: 19,
  },
  {
    id: 'esri-aerial',
    label: 'Esri World Imagery (Aerial)',
    shortLabel: 'Aerial Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
    maxZoom: 19,
  },
];

export const HISTORIC_OVERLAYS: readonly HistoricOverlayLayer[] = [
  {
    id: 'nls-6inch',
    label: 'OS 6-inch 2nd Ed. (1888–1913)',
    shortLabel: 'OS 6-inch (1888–1913)',
    era: '1888–1913',
    description:
      'Ordnance Survey Six-inch to the mile County Series via National Library of Scotland open tiles (4-sheet local mosaic offline).',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/6inchsecond/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 6-inch, 1888–1913)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'nls-6inch-1st',
    label: 'OS 6-inch 1st Ed. Staffordshire (1874–1890)',
    shortLabel: 'OS 6-inch 1st Ed. (1874–1890)',
    era: '1874–1890',
    description:
      'First Edition Ordnance Survey Six-inch Staffordshire sheet (Staffs XII.SW) showing Bucknall, Abbey Hulton, and Leek Road before Trent Terrace was built.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/six-inch-staffordshire/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 6-inch 1st Ed., 1874–1890)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'nls-25inch',
    label: 'OS 25-inch Staffordshire (1898–1900)',
    shortLabel: 'OS 25-inch (1898–1900)',
    era: '1898–1900',
    description:
      'Large-scale 1:2,500 Ordnance Survey County Series (Staffs XII.14) depicting plot 610 (1.407 acres), the Biddulph Valley Railway, and Signal Post immediately before Trent Terrace was built.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/25_inch/stafford/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 25-inch Staffordshire, 1898–1900)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'nls-1inch',
    label: 'OS One-Inch 2nd Ed. (1898–1904)',
    shortLabel: 'OS One-Inch (1898–1904)',
    era: '1898–1904',
    description:
      'Regional Ordnance Survey One-Inch Revised New Series showing the Hanley–Bucknall–Leek turnpike corridor.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/1inch_2nd_ed/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS One-Inch, 1898–1904)',
    maxZoom: 17,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-25k',
    label: 'OS 1:25,000 First Series Colour (1937–1961)',
    shortLabel: 'OS 1:25k Colour (1937–1961)',
    era: '1937–1961',
    description:
      'Coloured interwar and post-war Ordnance Survey 1:25,000 Provisional / First Series (sheets SJ 84 & SJ 94) showing Trent Terrace, Bucknall Park, and the Caldon Canal.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/25000/{z}/{x}/{y}.png',
    tms: true,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 1:25,000, 1937–1961)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-natgrid-10k',
    label: 'OS 1:10,560 National Grid (1949–1969)',
    shortLabel: 'OS 1:10,560 Nat. Grid (1949–1969)',
    era: '1949–1969',
    description:
      'Post-war Ordnance Survey Six-inch National Grid series (sheets SJ84NE & SJ94NW) showing completed Trent Terrace, Heath House Lane, and Bucknall Park.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/britain10knatgrid/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 1:10,560 National Grid, 1949–1969)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bucknall-hospital-1902',
    label: '1902 Bucknall Hospital Block Plan (Wellcome V0047600)',
    shortLabel: '1902 Hospital Plan',
    era: '1902',
    description:
      'Verified 1902 architectural site and ward block plan of the Hanley, Stoke & Fenton Joint Infectious Diseases Hospital off Eaves Lane, Bucknall (local archival plate).',
    attribution:
      'Block Plan: <a href="https://wellcomecollection.org/" target="_blank" rel="noopener noreferrer">Wellcome Collection<span class="sr-only"> (opens in new tab)</span></a> (V0047600, CC BY 4.0)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
];

export const ALL_MAP_LAYERS: readonly MapComparisonLayer[] = [
  ...HISTORIC_OVERLAYS.map(
    (layer): MapComparisonLayer => ({
      id: layer.id,
      group: 'historic',
      label: layer.label,
      shortLabel: layer.shortLabel,
      era: layer.era,
      url: layer.url,
      tms: layer.tms,
      attribution: layer.attribution,
      maxZoom: layer.maxZoom,
      maxNativeZoom: layer.maxNativeZoom,
    })
  ),
  ...BASE_LAYERS.map(
    (layer): MapComparisonLayer => ({
      id: layer.id,
      group: 'modern',
      label: layer.label,
      shortLabel: layer.shortLabel,
      era: layer.shortLabel,
      url: layer.url,
      attribution: layer.attribution,
      maxZoom: layer.maxZoom,
    })
  ),
];

export const HISTORIC_AERIAL_VIEWS: readonly HistoricAerialView[] = [
  {
    id: 'aerial-epw053357',
    archiveRef: 'EPW053357',
    year: '1937',
    title: 'Residential Area off Bucknall New Road, Hanley',
    viewDirection: 'Looking east across interwar terraces and potbanks towards Bucknall',
    lat: 53.0258,
    lon: -2.1618,
    imageFile: 'bfa_1937_epw053357_bucknall_new_road.jpg',
    sourceId: 'bfa_epw053357',
  },
  {
    id: 'aerial-epw036110',
    archiveRef: 'EPW036110',
    year: '1931',
    title: 'Trent Sanitary Works & Environs from the East, Hanley',
    viewDirection: 'Looking west over Trent Sanitary Works and bottle kilns from Bucknall side',
    lat: 53.0226,
    lon: -2.1642,
    imageFile: 'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
    sourceId: 'bfa_epw036110',
  },
  {
    id: 'aerial-epw053358',
    archiveRef: 'EPW053358',
    year: '1937',
    title: 'Trent Sanitary Works (Earthenware), Hanley',
    viewDirection: 'Looking across the earthenware manufactory, kilns and canal basin',
    lat: 53.0221,
    lon: -2.1665,
    imageFile: 'bfa_1937_epw053358_trent_sanitary_works.jpg',
    sourceId: 'bfa_epw053358',
  },
  {
    id: 'aerial-epw042671',
    archiveRef: 'EPW042671',
    year: '1933',
    title: 'Harrison & Son Phoenix Chemical Works, Hanley',
    viewDirection: 'Looking over Phoenix Chemical Works chimneys and Caldon Canal wharves',
    lat: 53.0205,
    lon: -2.1682,
    imageFile: 'bfa_1933_epw042671_phoenix_chemical_works.jpg',
    sourceId: 'bfa_epw042671',
  },
  {
    id: 'aerial-epw042669',
    archiveRef: 'EPW042669',
    year: '1933',
    title: 'Stoke-on-Trent Electricity Works & Flint Mills, Caldon Canal',
    viewDirection: 'Looking along the cooling towers and flint mills lining the Caldon Canal',
    lat: 53.0208,
    lon: -2.1712,
    imageFile: 'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
    sourceId: 'bfa_epw042669',
  },
  {
    id: 'aerial-epw036108',
    archiveRef: 'EPW036108',
    year: '1931',
    title: 'Hanley Park, Caldon Canal & Environs, Hanley',
    viewDirection:
      'Looking north-east across Hanley Park and the winding Caldon Canal towards the Trent valley',
    lat: 53.0168,
    lon: -2.1745,
    imageFile: 'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
    sourceId: 'bfa_epw036108',
  },
];

export const GEOLOGY_WMS_OVERLAYS: readonly GeologyWmsOverlay[] = [
  {
    id: 'bgs-bedrock',
    label: 'BGS 1:50k Bedrock Geology',
    shortLabel: 'Bedrock (Coal Measures)',
    description:
      'British Geological Survey 1:50,000 Bedrock — Pennine Middle Coal Measures (mudstone, siltstone, sandstone & coal seams).',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Bedrock',
    attribution:
      'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#7C5A3B',
    defaultOpacity: 0.55,
  },
  {
    id: 'bgs-superficial',
    label: 'BGS 1:50k Superficial Deposits',
    shortLabel: 'Superficial (Trent Alluvium)',
    description:
      'Devensian glaciofluvial sand & gravel and River Trent valley alluvium beneath the Bucknall corridor.',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Superficial.deposits',
    attribution:
      'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#4A7C8C',
    defaultOpacity: 0.55,
  },
  {
    id: 'bgs-linear',
    label: 'BGS Coal Seams & Geological Faults',
    shortLabel: 'Coal Seams & Faults',
    description:
      'Mapped coal outcrop lines and structural faults across the Hanley & Bucknall coalfield.',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Linear.features',
    attribution:
      'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> materials &copy; UKRI (OGL v3.0)',
    legendColor: '#9E3B2E',
    defaultOpacity: 0.85,
  },
  {
    id: 'bgs-artificial',
    label: 'BGS Artificial & Worked Ground',
    shortLabel: 'Colliery Spoil & Made Ground',
    description:
      'Historic colliery spoil heaps, worked ground, and controlled municipal tipping (including 1935 Finney Gardens tipping).',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/BGS_Detailed_Geology/MapServer/WMSServer',
    layers: 'BGS.50k.Artificial.ground',
    attribution:
      'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> materials &copy; UKRI (OGL v3.0)',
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
    description:
      'OSM Way 556817736. Contains 962 Leek Road at bay 13 from the River Trent bridge (9th bay south of the central passage).',
    color: '#9E3B2E',
    coordinates: [
      [53.02602, -2.15325],
      [53.02693, -2.15243],
    ],
  },
  {
    id: 'trent-terrace-north',
    label: 'Trent Terrace — Northern Block (Nos. 980–1018, 20 bays)',
    description:
      'OSM Way 556817735. North of the central pedestrian passage, terminating at splayed end-terrace No. 1018.',
    color: '#2B3A4A',
    coordinates: [
      [53.027, -2.15236],
      [53.0277, -2.15172],
    ],
  },
];

type RawMapLandmark = Omit<MapLandmark, 'gridRef' | 'gridSquare'>;

const RAW_MAP_LANDMARKS: readonly RawMapLandmark[] = [
  {
    id: '962-leek-road',
    title: '962 Leek Road / Trent Terrace (ST1 6AT)',
    shortTitle: '962 Leek Road (Trent Terrace)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    isTarget: true,
    lat: 53.02656,
    lon: -2.15276,
    era: 'c.1900–2026',
    summary:
      'Target property at bay 13 from the River Trent bridge in the 41-bay Edwardian red-brick terrace (21 southern + 20 northern bays, formerly Trent Terrace until the early 1950s). Backs directly onto the former Biddulph Valley mineral railway within the Stoke-on-Trent AQMA (entity 35060) and 300 m of 19 BGS onshore boreholes.',
    imageFile: 'facade_966_964_962_leek_road.png',
    secondaryImageFiles: [
      'os_plan_964_962.png',
      'epc_962_leek_road.png',
      'osm_terrace_blocks_zoom.png',
      'ia_1913_john_bull_16_trent_terrace.png',
      'ia_1914_john_bull_41_trent_terrace.png',
      'ia_1925_ceramic_society_38_trent_terrace.png',
      'ia_1930_builder_trent_terrace_repairs.png',
    ],
    sourceIds: [
      'osm_terrace',
      'epc_962',
      'property_964_listing',
      'stoke_archives_renumbering',
      'nls_os_maps',
      'planning_stoke_aqma_35060',
      'bgs_boreholes_1971_cromer',
    ],
  },
  {
    id: 'bucknall-northwood-station',
    title: 'Bucknall & Northwood Railway Station',
    shortTitle: 'Bucknall & Northwood Station',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.0243,
    lon: -2.1536,
    era: '1864–1962 / 2021',
    summary:
      'North Staffordshire Railway station on the Biddulph Valley branch line immediately south-east of Trent Terrace. Opened to minerals in 1859–60, passengers in 1864, served nearby Bucknall Saw Mills private sidings (1956 Official Hand-Book of Stations), closed to passengers in 1956, and was proposed as a bus-rail interchange in the 20 July 2021 Westminster Hall Stoke-to-Leek rail reopening debate.',
    imageFile: 'commons_1962_bucknall_northwood_station.jpg',
    secondaryImageFiles: [
      'pasttrack_1963_bucknall_station_35675.png',
      'commons_2020_bucknall_northwood_station_6486867.jpg',
    ],
    sourceIds: [
      'ukla_1894_railway_transfer',
      'tna_bt41_786_4249',
      'tna_mt6_457_16',
      'tna_rail532_47',
      'tna_rail1057_3039',
      'ia_handbook_stations_1956',
      'hansard_2021_stoke_leek_rail',
      'commons_brooksbank_1962',
      'pasttrack_35675',
      'pasttrack_38374',
    ],
  },
  {
    id: 'bucknall-saw-mills-gas-depot',
    title: 'Bucknall Saw Mills / 1917 WWI Gas Cylinder Depot',
    shortTitle: 'Bucknall Saw Mills (1917 Gas Depot)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.0291,
    lon: -2.1489,
    era: '1917–1981',
    summary:
      'Site along Abbey Road / Leek Road just north-east of Trent Terrace leased in July 1917 (Staffs RO D4452/2/3/1/1) and used by the Ministry of Munitions as a WWI National Poison Gas Cylinder Depot with an on-site Ambulance Station led by Matron Ellen Payne M.B.E. (1920 Gazettes). Served by private rail sidings (1956 Handbook of Stations); subsequent deeds D4452/2/3/1/4–19 record conveyances through 1970 and liquidation in 1980–81.',
    imageFile: 'potteries_1940_os_abbey_hulton.png',
    secondaryImageFiles: [
      'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
      'commons_2018_mill_farm_railway_bridge_14a_5748234.jpg',
      'potteries_1900_os_abbey_hulton.jpg',
    ],
    sourceIds: [
      'tna_d4452_1_1',
      'tna_d4452_1_3',
      'tna_d4452_1_4',
      'tna_d4452_1_5',
      'tna_d4452_1_6',
      'tna_d4452_1_8',
      'tna_d4452_1_9',
      'hmso_munitions_vol11',
      'london_gazette_1920_ellen_payne',
      'edinburgh_gazette_1920_ellen_payne',
      'ia_handbook_stations_1956',
      'staffs_ro_d4452',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'tna_d4452_1_12',
      'tna_d4452_1_13',
      'tna_d4452_1_14',
      'tna_d4452_1_15',
      'tna_d4452_1_16',
      'tna_d4452_1_17',
      'tna_d4452_1_18',
      'london_gazette_1980_liquidation',
      'london_gazette_1980_liquidator',
      'london_gazette_1981_sawmills_final',
    ],
  },
  {
    id: 'finney-gardens',
    title: 'Finney Gardens (Bucknall Park)',
    shortTitle: 'Finney Gardens',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.0249,
    lon: -2.1498,
    era: '1845–1964',
    summary:
      'Originally "Sandy Finney" and "Big Finney" tithe plots (1845), developed by Theophilus Cartlidge into 16-acre pleasure grounds hosting 1877 brass band contests, athletic grounds, and later Bucknall Park directly east of Trent Terrace.',
    imageFile: 'pasttrack_1964_bucknall_park_view.png',
    secondaryImageFiles: [
      'pasttrack_1964_finney_gardens_police_ground.png',
      'commons_2015_new_finney_gardens_4535439.jpg',
      'potteries_1898_map_finney_gardens.png',
      'tithe_1840s_finney_plots.png',
    ],
    sourceIds: [
      'thepotteries_hanley_bucknall',
      'musical_times_1877_finney',
      'the_builder_1899_finney',
      'stoke_annual_report_1935',
    ],
  },
  {
    id: 'hanley-bucknall-colliery',
    title: 'Hanley & Bucknall Colliery (Fellbrook Shafts)',
    shortTitle: 'Hanley & Bucknall Colliery',
    category: 'Geology & Mining',
    isCoreLandmark: true,
    lat: 53.0298,
    lon: -2.1462,
    era: '1867–1932',
    summary:
      'Major North Staffordshire colliery complex east/north-east of Trent Terrace working the Pennine Middle Coal Measures. Documented from 1867 incorporation (TNA BT 31/1376/3816) through the 1869 House of Commons Return, BT 31/BT 34 corporate & Central Colliery files (1874–1932), Chancery proceedings (PL 31/398/1; PL 31/375/3), The Mining Journal (1885), the 1892 Alcock lease opinion (SD4842/42/72), and 2026 Mining Remediation Authority shaft layers.',
    imageFile: 'pasttrack_1964_view_east_abbey_lane_38825.jpg',
    secondaryImageFiles: [
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
      'coal_mine_entries_2026.png',
      'coal_shallow_workings_2026.png',
      'bgs_geology_st1_6at.png',
    ],
    sourceIds: [
      'pasttrack_38825',
      'tna_bt31_1376_3816',
      'hoc_return_1869_colliery',
      'tna_bt31_1963_8315',
      'tna_bt31_3216_18760',
      'tna_bt34_337_18760',
      'tna_pl31_398_1',
      'tna_pl31_375_3',
      'tna_bt31_23980_149770',
      'mining_journal_1885_colliery',
      'tna_sd4842_42_72',
      'coal_authority_2026',
      'bgs_geology',
    ],
  },
  {
    id: 'cauldon-canal',
    title: 'Caldon (Cauldon) Canal — Hanley / Bucknall Reach',
    shortTitle: 'Cauldon Canal',
    category: 'Core Landmark',
    isCoreLandmark: true,
    lat: 53.0235,
    lon: -2.1598,
    era: '1777–2026',
    summary:
      'Historic Trent & Mersey branch canal running parallel to the Leek Road industrial corridor through Hanley, Northwood, and Bucknall, documented in Staffs RO D3191/1/2 (early 19th-century plan) and TNA COU 1/231 (1963–1964 closure and preservation file).',
    imageFile: 'commons_2019_disused_railway_bridge_canal_6080362.jpg',
    secondaryImageFiles: [
      'commons_2019_caldon_canal_east_northwood_6342032.jpg',
      'commons_2011_caldon_canal_near_northwood_2483474.jpg',
      'potteries_1950s_aerial_goodwin.png',
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
      'bfa_1933_epw042671_phoenix_chemical_works.jpg',
      'commons_1993_ivy_house_lift_bridge_604014.jpg',
    ],
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'vch_staffs_vol8', 'thepotteries_goodwin'],
  },
  // Additional geo-tagged corridor photographs & architecture pins from imageManifest.json
  {
    id: 'bentley-1964-front',
    title: 'Bert Bentley Survey: Trent Terrace Front (1964)',
    shortTitle: '1964 Trent Terrace Front',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02735,
    lon: -2.1516,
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
    lat: 53.0271,
    lon: -2.151,
    era: 'October 1964',
    summary:
      'View from Heath House Lane bridge showing the rear elevations, chimney stacks, and long gardens of Trent Terrace running alongside the Biddulph Valley trackbed.',
    imageFile: 'pasttrack_1964_trent_terrace_rear.png',
    sourceIds: ['pasttrack_38889_38886', 'pasttrack_38886'],
  },
  {
    id: 'heath-house-1942-bomb',
    title: 'WWII Bomb Crater behind Heath House Lane (1942)',
    shortTitle: '1942 WWII Bomb Crater',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0274,
    lon: -2.149,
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
    era: '1813–2009',
    summary:
      'Southern anchor of Trent Terrace where Leek Road (formerly the 1813/1840 turnpike and 1900 Potteries tramway Railway No. 4 terminus at Bucknall Bridge, strengthened 1948 per Engineering Vol. 166 p. 59) and the Biddulph Valley line cross the River Trent (realigned 1972; monitored by EA Station 4040 within Flood Alert 033WAF309 and Flood Warning Area 033FWF3TRENT03).',
    imageFile: 'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_river_trent_33078.png',
      'pasttrack_1964_bucknall_road_bridge_trent_38829.jpg',
    ],
    sourceIds: [
      'ea_flood_warning',
      'ea_station_4040',
      'ea_flood_alert_033waf309',
      'london_gazette_1972_trent_realignment',
      'london_gazette_1900_tramway',
      'ia_engineering_1948_bridge',
      'ukla_1894_railway_transfer',
    ],
  },
  {
    id: 'goodwin-ivy-house-foundry',
    title: 'R. Goodwin & Sons — Ivy House Foundry (est. 1883)',
    shortTitle: 'Goodwin Ivy House Foundry',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0226,
    lon: -2.1604,
    era: '1883–2011',
    summary:
      'Major local employer at the south-west end of the Leek Road corridor; its first casting (20 April 1883) supplied cage guides and gig pulleys to Hanley Colliery Co.',
    imageFile: 'potteries_goodwin_foundry_casting.jpg',
    secondaryImageFiles: [
      'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
      'commons_2011_goodwin_filling_the_ladle.jpg',
      'commons_2011_goodwin_transferring_molten_metal.jpg',
      'commons_2011_goodwin_castings_heat_treatment.jpg',
    ],
    sourceIds: ['pasttrack_38578', 'commons_goodwin_foundry_2007', 'thepotteries_goodwin'],
  },
  {
    id: 'bucknall-flint-mill',
    title: "George Edwards' Flint Mill (River Trent Mill Race)",
    shortTitle: 'Bucknall Flint Mill',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0241,
    lon: -2.1489,
    era: '1556–1964',
    summary:
      'Water-powered flint grinding mill on the River Trent mill race near Finney Gardens. Bucknall water-mills are documented from 1556–1558 (TNA C 1/1402/86-89) and 1608 (Staffs RO D1798/H.M.ASTON/18/14), flint-mill deeds span 1846–1862 (D3272/1/9/12/1-40; D3272/1/15/2/3-5 involving Ridgway and Meakin), and business records of Geoffrey Edwards & Son survive at Stoke-on-Trent City Archives (SD 1395) alongside this c.1964 photograph.',
    imageFile: 'pasttrack_1964_george_edwards_flint_mill_38984.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_bucknall_flint_mill_38988.png',
      'pasttrack_1964_bucknall_flint_mill_kilns_38986.jpg',
      'pasttrack_1964_bucknall_flint_mill_courtyard_38987.jpg',
      'commons_2017_ruxley_road_bucknall_5442403.jpg',
      'commons_2012_ruxley_road_west_bucknall_5705046.jpg',
      'pasttrack_1964_guy_street_bucknall_38885.jpg',
      'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
    ],
    sourceIds: [
      'tna_c1_1402_86_89',
      'sro_d1798_aston_18_14',
      'sro_d3272_1_9_12',
      'sro_d3272_1_15_2_3_5',
      'sca_sd1395_edwards',
      'pasttrack_38984',
      'pasttrack_38986',
      'pasttrack_38987',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: '956-leek-road-comparable',
    title: '956 Leek Road — Comparable Mid-Terrace & Cellar',
    shortTitle: '956 Leek Road (Comparable)',
    category: 'Terrace & Architecture',
    isCoreLandmark: false,
    lat: 53.0264,
    lon: -2.15292,
    era: 'c.1900 / 2026',
    summary:
      'Three doors south of No. 962 (bay 10 from the river). Verified 76.0 m² above-ground floorplan matching No. 962 EPC area, plus an 18.9 m² gross cellar and original rear outbuilding.',
    imageFile: 'facade_958_956_954.png',
    secondaryImageFiles: [
      'floorplan_956_cellar.png',
      'rear_elevation_956.png',
      'outbuilding_956_rear_garden.png',
    ],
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
    era: 'c.1900 / 2026',
    summary:
      'Northernmost bay (bay 41) of Trent Terrace with splayed north gable wall, front iron railings, and official 2025 EPC area of 81 m².',
    imageFile: 'facade_1018_end_terrace.png',
    secondaryImageFiles: ['floorplan_1018.png', 'rear_yard_1018.png'],
    sourceIds: ['property_1018_listing', 'epc_1018'],
  },
  {
    id: 'mra-shallow-workings-zone',
    title: 'Mining Remediation Authority — ST1 6AT Shafts & Shallow Workings',
    shortTitle: 'ST1 6AT Mining & Geology Zone',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    lat: 53.02685,
    lon: -2.1502,
    era: '2026 Official Layer',
    summary:
      'No recorded mine entry directly at No. 962, but dense shafts lie east and west, 19 BGS onshore boreholes lie within 300 m (including 10 open 1971 PDF scan logs at Cromer Road), and Trent Terrace sits in a narrow gap between probable shallow coal workings. Toggle BGS Bedrock, Coal Seams & Artificial Ground layers above or inspect the Borehole & Heritage Reference Panel below.',
    imageFile: 'pasttrack_1964_victoria_colliery_site_bucknall_38888.jpg',
    secondaryImageFiles: [
      'commons_2006_berry_hill_stoke_120585.jpg',
      'coal_mine_entries_2026.png',
      'coal_shallow_workings_2026.png',
      'bgs_geology_st1_6at.png',
    ],
    sourceIds: [
      'pasttrack_38888',
      'coal_authority_2026',
      'bgs_geology',
      'bgs_boreholes_1971_cromer',
      'bgs_boreholes_1973_leek_rd',
      'bgs_boreholes_1974_sewer',
      'bgs_boreholes_1981_1044',
      'brownfield_61283',
    ],
  },
  // Verified Geograph / Wikimedia Commons & Bert Bentley corridor photo pins
  {
    id: 'ivy-house-lift-bridge',
    title: 'Ivy House Lift Bridge (Caldon Canal, Southern Gateway)',
    shortTitle: 'Ivy House Lift Bridge',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02235,
    lon: -2.16097,
    era: '2015 (Geograph 6868887)',
    summary:
      'Steel lift bridge over the Caldon Canal directly beside Goodwin’s Ivy House Foundry at the southern industrial gateway of the Leek Road corridor (Roger D Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2021_ivy_house_lift_bridge_6868887.jpg',
    secondaryImageFiles: [
      'commons_2007_ivy_house_lift_bridge_600707.jpg',
      'commons_2007_ivy_house_bridge_lifting_600713.jpg',
      'commons_2011_ivy_house_lift_bridge_east_2482205.jpg',
      'commons_2014_ivy_house_bascule_bridge_4074871.jpg',
      'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
      'commons_2004_caldon_canal_ivy_house_345112.jpg',
      'commons_2015_caldon_canal_mile_marker_6868842.jpg',
    ],
    sourceIds: [
      'commons_ivy_house_lift_bridge_2015',
      'commons_geograph_600707',
      'commons_geograph_600713',
      'commons_geograph_2482205',
      'commons_geograph_4074871',
      'commons_geograph_5748194',
      'thepotteries_goodwin',
      'vch_staffs_vol8',
    ],
  },
  {
    id: 'ivy-house-bridge-1979-bus',
    title: 'Ivy House Bridge — Stoniers Bus (1979)',
    shortTitle: '1979 Ivy House Bridge Bus',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02414,
    lon: -2.15844,
    era: '1979 (Geograph 7449824)',
    summary:
      '1979 street view of a Stoniers bus crossing Ivy House Bridge on the approach from Hanley towards Bucknall and Trent Terrace.',
    imageFile: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike'],
  },
  {
    id: 'a5009-a52-bucknall-junction',
    title: 'A5009 Leek Road Junction with A52 (Bucknall)',
    shortTitle: 'A5009 / A52 Junction',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02397,
    lon: -2.1559,
    era: '2014 (Geograph 4074863)',
    summary:
      'Modern road junction where the A5009 Leek Road meets the A52 at Bucknall just south of the River Trent bridge and Trent Terrace.',
    imageFile: 'commons_2014_a5009_junction_a52_4074863.jpg',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike'],
  },
  {
    id: 'new-finney-gardens-pub',
    title: 'The New Finney Gardens Public House (Bucknall Road)',
    shortTitle: 'New Finney Pub (Bucknall Rd)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02343,
    lon: -2.15381,
    era: '2010 (Geograph 1878497)',
    summary:
      'Roadside public house on Bucknall Road preserving the historic Finney Gardens name immediately south of Bucknall & Northwood Station.',
    imageFile: 'commons_2010_new_finney_gardens_1878497.jpg',
    sourceIds: ['commons_new_finney_gardens_2010', 'thepotteries_hanley_bucknall'],
  },
  {
    id: 'werrington-road-a52-finney',
    title: 'Werrington Road (A52) & Ruxley Approach (1964 / 2015)',
    shortTitle: 'Werrington Road (A52)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02382,
    lon: -2.14895,
    era: '1964 & 2015',
    summary:
      'Comparison along Werrington Road (A52) near the southern edge of the former Finney Gardens site, pairing Bert Bentley’s 1964 survey with Geograph 4578288 (2015).',
    imageFile: 'pasttrack_1964_werrington_rd_finney_39146.png',
    secondaryImageFiles: [
      'commons_2015_werrington_road_a52_4578288.jpg',
      'pasttrack_1964_werrington_road_townsend_38990.jpg',
      'pasttrack_1964_deaville_road_townsend_38851.jpg',
      'pasttrack_1964_ruxley_road_east_bucknall_38932.jpg',
      'pasttrack_1964_ruxley_road_west_38933.jpg',
      'commons_2013_werrington_road_bucknall_3569684.jpg',
      'commons_2022_ash_road_terrace_werrington_road_7515022.jpg',
      'commons_2009_bucknall_methodist_church_2449033.jpg',
    ],
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38889_38886'],
  },
  {
    id: 'bucknall-park-bowling-greens',
    title: 'Bucknall Park Bowling Greens & Terrace Backdrop (1964)',
    shortTitle: '1964 Park Bowling Greens',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0259,
    lon: -2.1496,
    era: '1964',
    summary:
      '1964 Staffordshire Past Track view across Bucknall Park bowling greens looking west towards the railway embankment and Trent Terrace roofline.',
    imageFile: 'pasttrack_1964_bowling_greens_terrace.png',
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38889_38886'],
  },
  {
    id: 'bucknall-park-pond-aerial',
    title: 'Bucknall Park Pond — Aerial View (2024)',
    shortTitle: 'Bucknall Park Pond (Aerial)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02754,
    lon: -2.14091,
    era: '3 Sep 2024',
    summary:
      'Drone aerial view of Bucknall Park Pond and surrounding woodland on the eastern flank of the Bucknall corridor (CC BY-SA 4.0).',
    imageFile: 'commons_2024_aerial_bucknall_park_pond.jpg',
    sourceIds: ['commons_bucknall_park_pond_2024', 'thepotteries_hanley_bucknall'],
  },
  {
    id: 'river-trent-bucknall-park',
    title: 'River Trent through Bucknall Park (2009)',
    shortTitle: 'River Trent (Bucknall Park)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02429,
    lon: -2.152,
    era: '20 Sep 2009',
    summary:
      'Series of three September 2009 Geograph views (1501636, 1501676, 1501736) tracing the young River Trent through and below Bucknall Park within EA Flood Warning Area 033FWF3TRENT03.',
    imageFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    secondaryImageFiles: [
      'commons_2009_river_trent_leaving_bucknall_park_1501676.jpg',
      'commons_2009_river_trent_downstream_finney_gardens_1501736.jpg',
    ],
    sourceIds: ['ea_flood_warning', 'thepotteries_hanley_bucknall'],
  },
  {
    id: 'river-trent-waterside-park',
    title: 'River Trent Leaving Waterside Park (2009)',
    shortTitle: 'River Trent (Waterside Park)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.026,
    lon: -2.1532,
    era: '20 Sep 2009',
    summary:
      'River Trent channel leaving Waterside Park immediately adjacent to the southern end of Trent Terrace (Geograph 1500142).',
    imageFile: 'commons_2009_river_trent_waterside_park_1500142.jpg',
    sourceIds: ['ea_flood_warning'],
  },
  {
    id: 'river-trent-northwood-abbey-hulton',
    title: 'River Trent between Northwood & Abbey Hulton (2018)',
    shortTitle: 'River Trent (Abbey Hulton)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.03036,
    lon: -2.15071,
    era: '2018 (Geograph 5748224)',
    summary:
      'Wooded River Trent valley corridor running north of Trent Terrace between Northwood and Abbey Hulton (Geograph 5748224).',
    imageFile: 'commons_2018_river_trent_northwood_abbey_hulton_5748224.jpg',
    sourceIds: ['ea_flood_warning'],
  },
  {
    id: 'disused-railway-trackbed-south',
    title: 'Disused Biddulph Valley Railway Trackbed — South (1963 / 2014–18)',
    shortTitle: 'Disused Railway Trackbed (South)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.02316,
    lon: -2.15501,
    era: '1963–2018',
    summary:
      'Southern approach of the former North Staffordshire Railway Biddulph Valley branch near Bucknall & Northwood Station (Geograph 4068618, 2018 station site, and 1963 Past Track 38374).',
    imageFile: 'commons_2014_course_disused_railway_4068618.jpg',
    secondaryImageFiles: [
      'commons_2018_bucknall_northwood_station_site.jpg',
      'pasttrack_1963_bucknall_station_south_38374.jpg',
    ],
    sourceIds: ['ukla_1894_railway_transfer', 'pasttrack_38374'],
  },
  {
    id: 'disused-railway-trackbed-north',
    title: 'Disused Biddulph Valley Railway Trackbed — North (2011)',
    shortTitle: 'Disused Railway Trackbed (North)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.03358,
    lon: -2.1478,
    era: '2011 (Geograph 2483684)',
    summary:
      'Tree-lined former Biddulph Valley railway cutting and greenway continuing north-east past Abbey Hulton (Geograph 2483684).',
    imageFile: 'commons_2011_course_disused_railway_bucknall_2483684.jpg',
    sourceIds: ['ukla_1894_railway_transfer', 'cheshire_east_biddulph'],
  },
  {
    id: 'abbey-lane-colliery-ground-1964',
    title: 'Abbey Lane & Former Colliery Ground (1964)',
    shortTitle: '1964 Abbey Lane',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0289,
    lon: -2.1481,
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley survey photograph of Abbey Lane immediately north-east of Trent Terrace near the former Hanley & Bucknall Colliery ground (Past Track 38824).',
    imageFile: 'pasttrack_1964_abbey_lane_38824.png',
    secondaryImageFiles: [
      'pasttrack_1964_pool_house_farm_bucknall_38852.jpg',
      'pasttrack_1964_great_eaves_farm_bucknall_38855.jpg',
      'pasttrack_1964_little_eaves_lane_bucknall_38856.jpg',
      'pasttrack_1964_newhouse_road_court_bucknall_38891.jpg',
      'pasttrack_1964_newhouse_road_werrington_38892.jpg',
      'commons_2017_newhouse_court_abbey_hulton_5442630.jpg',
    ],
    sourceIds: ['pasttrack_38889_38886', 'tna_sd4842_42_72'],
  },
  {
    id: 'holdcroft-road-1964',
    title: 'Holdcroft Road, Bucknall (October 1964)',
    shortTitle: '1964 Holdcroft Road',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0252,
    lon: -2.1552,
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley street photograph of Holdcroft Road immediately west of the Leek Road / Trent Terrace corridor (Past Track 38887).',
    imageFile: 'pasttrack_1964_holdcroft_road_38887.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_hanley_high_school_causley_brook_38980.jpg',
      'pasttrack_1964_hanley_high_school_corneville_road_38836.jpg',
      'pasttrack_1964_hamilton_infants_school_33014.jpg',
      'pasttrack_1964_brookhouse_green_hanley_38826.jpg',
      'pasttrack_1963_new_post_office_leek_road_33082.jpg',
    ],
    sourceIds: ['pasttrack_38889_38886'],
  },
  {
    id: 'across-trent-valley-ridge',
    title: 'Across the Trent Valley towards Bucknall Ridge (2015)',
    shortTitle: 'Trent Valley Panorama',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.03108,
    lon: -2.15175,
    era: '31 July 2015 (Geograph 5579837)',
    summary:
      'Wide 31 July 2015 panorama looking across the green Trent Valley floor towards the Bucknall and Abbey Hulton urban ridge (Geograph 5579837).',
    imageFile: 'commons_2017_across_trent_valley_5579837.jpg',
    sourceIds: ['bgs_geology', 'ea_flood_warning'],
  },
  {
    id: 'leek-road-a5009-abbey-hulton',
    title: 'Leek Road (A5009) at Abbey Hulton (2014)',
    shortTitle: 'Leek Road A5009 (Abbey Hulton)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.03612,
    lon: -2.14357,
    era: '16 Jul 2014 (Geograph 4074856)',
    summary:
      'Modern A5009 Leek Road streetscape continuing north-east through Abbey Hulton past the historic Abbey Road consolidation boundary (Geograph 4074856).',
    imageFile: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
      'pasttrack_1964_whitehouse_road_abbey_hulton_33077.jpg',
      'pasttrack_1964_sutton_dwellings_trust_abbey_hulton_33079.jpg',
      'commons_2013_greasley_road_abbey_hulton_3568375.jpg',
      'commons_2013_eaves_lane_abbey_hulton_3568354.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
    ],
    sourceIds: ['thepotteries_renaming', 'tna_d4452_1_15'],
  },
  {
    id: 'limekiln-bank-1950s-aerial',
    title: 'Limekiln Bank & Leek Road 1950s Oblique Aerials',
    shortTitle: '1950s Limekiln Bank Aerial',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0218,
    lon: -2.1592,
    era: '1931 & 1950s',
    summary:
      '1950s oblique aerial views over Limekiln Bank, Leek Road, and Finney Gardens paired with the 1931 Britain From Above aerial (EPW036109) showing the industrial corridor before late-20th-century redevelopment.',
    imageFile: 'potteries_1950s_aerial_limekiln_leek_road.png',
    secondaryImageFiles: [
      'potteries_1950s_aerial_leek_road_finney.png',
      'bfa_1931_epw036109_hanley.png',
    ],
    sourceIds: ['ukla_1840_turnpike', 'thepotteries_goodwin', 'thepotteries_hanley_bucknall'],
  },
  {
    id: 'hulton-abbey-scheduled-monument',
    title: 'Hulton Abbey (Scheduled Monument 1021284)',
    shortTitle: 'Hulton Abbey Ruins',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.039,
    lon: -2.1427,
    era: '1223–1538 / 2015–2017',
    summary:
      'Cistercian monastery founded in 1223 by Henry de Audley adjacent to Leek Road in Abbey Hulton (Scheduled Monument 1021284; Heritage at Risk 48270; September 2025 drone survey 2K/24866). Endowed with Bucknall lands, mill, and fishery.',
    imageFile: 'commons_2017_hulton_abbey_5487625.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_hulton_abbey_33113.jpg',
      'commons_2015_hulton_abbey_ruins_4393300.jpg',
      'commons_2015_hulton_abbey_foundations_4393311.jpg',
      'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
    ],
    sourceIds: [
      'historic_england_hulton_abbey',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'pasttrack_33113',
      'commons_geograph_4393311',
      'commons_geograph_4393327',
    ],
  },
  {
    id: 'trent-valley-abbey-hulton-1964',
    title: 'Trent Valley & Abbey Hulton (1953–1965 Archival Views)',
    shortTitle: 'Trent Valley & Abbey Hulton',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0355,
    lon: -2.1475,
    era: 'c.1953–1965',
    summary:
      'Bert Bentley 1964 survey views (Past Track 33007, 33008, 33013, 33092, 33152, 33154), Ewart Morris’s c.1953 Birches Head Road crossing view, and Basil Jeuda’s 23 February 1965 Abbey Crossing photograph documenting the River Trent valley floor, Caldon Canal, Carmountside School, and Biddulph Valley line.',
    imageFile: 'pasttrack_1964_river_trent_33007.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_trent_valley_33008.jpg',
      'pasttrack_1964_fishpond_way_33013.jpg',
      'potteries_1953_birches_head_railway_crossing.jpg',
      'pasttrack_1965_abbey_crossing_31637.jpg',
      'pasttrack_1964_carmountside_school_33152.jpg',
      'pasttrack_1964_leek_road_abbey_hulton_33154.jpg',
      'pasttrack_1964_caldon_canal_abbey_hulton_33092.jpg',
      'pasttrack_1920_caldon_canal_carmountside_32848.jpg',
      'pasttrack_1900_birches_head_coop_7072.jpg',
    ],
    sourceIds: [
      'pasttrack_38889_38886',
      'pasttrack_31637',
      'pasttrack_33152',
      'pasttrack_33154',
      'pasttrack_33092',
      'pasttrack_32848',
      'pasttrack_7072',
      'potteries_birches_head_crossing_1953',
      'vch_staffs_vol8_hulton',
      'ea_flood_warning',
    ],
  },
  {
    id: 'bridge-near-abbey-hulton-2014',
    title: 'Bridge near Abbey Hulton (2014)',
    shortTitle: 'Bridge near Abbey Hulton',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.04,
    lon: -2.1457,
    era: '21 Feb 2014 (Geograph 3855954)',
    summary:
      'Northern waterway crossing near Abbey Hulton along the River Trent and historic Abbey Bridge valley corridor (David Weston, Geograph 3855954, CC BY-SA 2.0).',
    imageFile: 'commons_2014_bridge_abbey_hulton_3855954.jpg',
    sourceIds: ['vch_staffs_vol8_hulton', 'ea_flood_warning'],
  },
  {
    id: 'leek-road-corridor-south-2014',
    title: 'Leek Road Corridor South (2014)',
    shortTitle: 'Leek Road Corridor South',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0213,
    lon: -2.1595,
    era: '12 Jul 2014 (Geograph 4068583)',
    summary:
      'Roadside garage on the southern Hanley approach along Leek Road towards Bucknall and Trent Terrace (JThomas, Geograph 4068583, CC BY-SA 2.0).',
    imageFile: 'commons_2014_leek_road_garage_4068583.jpg',
    secondaryImageFiles: [
      'commons_2014_leek_road_a52_4068614.jpg',
      'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
    ],
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike', 'vch_staffs_vol8_county_borough'],
  },
  {
    id: 'st-mary-the-virgin-church-bucknall',
    title: 'St Mary the Virgin Parish Church, Bucknall (1718 / 1856)',
    shortTitle: 'St Mary the Virgin Church',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.024517,
    lon: -2.142219,
    era: '1718–2020 (Geograph 6493201)',
    summary:
      'Bucknall parish church (built 1718, rebuilt 1856 by Ward & Son of Hanley) standing beside the historic Bucknall School site endowed by William Shallcross in 1719 and documented in Staffs RO D3272/1/21/2/1-15 and TNA ED 21 school files (Brian Deegan, 25 May 2020, CC BY-SA 2.0).',
    imageFile: 'commons_2020_st_mary_church_bucknall_6493201.jpg',
    secondaryImageFiles: [
      'commons_2017_st_mary_church_bucknall_5441341.jpg',
      'pasttrack_1964_bucknall_parish_church_hall_39145.jpg',
      'pasttrack_1964_bucknall_secondary_school_malthouse_38890.jpg',
      'pasttrack_1964_malthouse_road_bucknall_38989.jpg',
      'pasttrack_1964_townsend_chapel_bucknall_38831.jpg',
      'pasttrack_1964_ruxley_road_methodist_chapel_38934.jpg',
      'pasttrack_1964_bucknall_workingmens_club_38929.jpg',
      'pasttrack_1964_nursing_headquarters_marychurch_38930.jpg',
    ],
    sourceIds: [
      'sro_d3272_1_21_2',
      'tna_ed21_15920',
      'tna_ed21_39686',
      'tna_ed21_61010',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
    ],
  },
  {
    id: 'caldon-canal-cromer-road-bridge',
    title: 'Cromer Road Bridge, Caldon Canal (Northwood)',
    shortTitle: 'Cromer Road Bridge (Canal)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.028031,
    lon: -2.157767,
    era: '2011 (Geograph 2483507)',
    summary:
      'Brick-and-masonry accommodation bridge carrying Cromer Road across the Caldon Canal within the Caldon Canal Conservation Area (Ref 21, designated 15 Dec 2022, entity 44014432) immediately west of Trent Terrace in Northwood (Roger Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    secondaryImageFiles: ['commons_2011_caldon_canal_near_northwood_2483474.jpg'],
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'planning_caldon_conservation_21'],
  },
  {
    id: 'caldon-canal-old-milemarker',
    title: 'Old Milemarker by the Caldon Canal (Northwood)',
    shortTitle: 'Caldon Canal Milemarker',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.030753,
    lon: -2.151798,
    era: '2003 (Geograph 6077232)',
    summary:
      'Surviving historic canal milemarker standing along the Caldon Canal towpath at Northwood, roughly 470 m north of 962 Leek Road (Milestone Society, CC BY-SA 2.0).',
    imageFile: 'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
    secondaryImageFiles: [
      'commons_2019_caldon_canal_east_northwood_6342032.jpg',
      'commons_2003_caldon_canal_replica_milemarker_6076505.jpg',
    ],
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'commons_caldon_milemarker_2003'],
  },
  {
    id: 'caldon-canal-birches-head-winding-hole',
    title: 'Birches Head Winding Hole, Caldon Canal',
    shortTitle: 'Birches Head Winding Hole',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.030985,
    lon: -2.151903,
    era: '2019 (Geograph 6370349)',
    summary:
      'Widened narrowboat turning basin (winding hole) on the Caldon Canal near Birches Head immediately due north of the Trent Terrace / Leek Road corridor (Roger D Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2019_winding_hole_birches_head_6370349.jpg',
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'commons_birches_head_winding_hole_2019'],
  },
  {
    id: 'berry-hill-colliery',
    title: 'Berry Hill Colliery & Spoil Heap Corridor',
    shortTitle: 'Berry Hill Colliery',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    lat: 53.0198,
    lon: -2.1558,
    era: '19th–20th Century',
    summary:
      'Major North Staffordshire deep-mining complex south of Bucknall & Northwood Station whose towering spoil heap framed the 1963 Bert Bentley railway view (Past Track 38374) and sits within the documented Coal Measures workings.',
    imageFile: 'pasttrack_1963_bucknall_station_south_38374.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_colliery_trackway_fenton_road_38883.jpg',
      'pasttrack_1962_spoil_tips_fenton_road_39144.jpg',
      'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
      'commons_2020_disused_railway_bridge_eaton_park_6487779.jpg',
      'coal_mine_entries_2026.png',
      'coal_shallow_workings_2026.png',
    ],
    sourceIds: ['pasttrack_38374', 'coal_authority_2026', 'bgs_geology'],
  },
  {
    id: 'potteries-loop-line',
    title: 'Potteries Loop Line Junction Corridor',
    shortTitle: 'Potteries Loop Line',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0308,
    lon: -2.1645,
    era: '1873–1964 (MACE Film Archive)',
    summary:
      'North Staffordshire Railway’s Potteries Loop Line through Hanley and Etruria immediately west of the Biddulph Valley mineral branch, captured in its final months of passenger operation by ATV Midlands on 23 September 1964 (MACE Archive).',
    imageFile: 'commons_1983_cobridge_station_site_3311600.jpg',
    secondaryImageFiles: [
      'commons_2025_hanley_railway_station_site.jpg',
      'commons_1962_os_one_inch_sheet_110.jpg',
      'commons_2019_disused_railway_bridge_canal_6080362.jpg',
      'commons_1947_os_one_inch_sheet_110.jpg',
    ],
    sourceIds: ['mace_1964_potteries_loop_line', 'tna_rail532_47', 'tna_rail1057_3039'],
  },
  // Phase 2B-2: Verified Bucknall Corridor & Caldon Canal Historic Photo Pins
  {
    id: 'bucknall-hospital',
    title: 'Bucknall Hospital (Hanley, Stoke & Fenton Joint Infectious Diseases Hospital)',
    shortTitle: 'Bucknall Hospital',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0308,
    lon: -2.1338,
    era: '1902–1964 (Wellcome & Bert Bentley)',
    summary:
      'Purpose-built pavilion isolation hospital off Eaves Lane, Bucknall, photographed at its main gates and ward blocks by Bert Bentley in October 1964, with the 1902 Wellcome Collection architectural block plan V0047600 and 2012–2013 demolition views in the companion plates.',
    imageFile: 'pasttrack_1964_bucknall_hospital_gates_38833.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_bucknall_hospital_wards_38832.jpg',
      'commons_2012_bucknall_hospital_4255253.jpg',
      'commons_2012_bucknall_hospital_abbey_view_4255303.jpg',
      'commons_2013_bucknall_hospital_waiting_hall_3569677.jpg',
      'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
    ],
    sourceIds: ['commons_wellcome_v0047600', 'pasttrack_38833', 'pasttrack_38832'],
  },
  {
    id: 'cromer-road-destructor',
    title: 'Cromer Road Refuse Destructor Works, Hanley',
    shortTitle: 'Cromer Road Destructor',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0273,
    lon: -2.1566,
    era: 'October 1964 (Past Track 38983)',
    summary:
      'Stoke-on-Trent City refuse destructor works on Cromer Road between Northwood and the Caldon Canal, recorded by Bert Bentley in October 1964.',
    imageFile: 'pasttrack_1964_cromer_road_destructor_38983.jpg',
    secondaryImageFiles: [
      'commons_2019_caldon_canal_northwood_6342028.jpg',
      'commons_2024_caldon_canal_northwood_7769322.jpg',
      'commons_2011_caldon_canal_northwood_2483503.jpg',
    ],
    sourceIds: ['pasttrack_38983', 'commons_geograph_6342028', 'commons_geograph_7769322'],
  },
  {
    id: 'botany-bay-bridge-caldon-canal',
    title: 'Botany Bay Bridge, Caldon Canal (Northwood)',
    shortTitle: 'Botany Bay Bridge',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.029992,
    lon: -2.157565,
    era: '2019 (Geograph 6370228)',
    summary:
      'Historic brick canal bridge carrying local access across the Caldon Canal between Northwood and Birches Head (Roger D Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2019_botany_bay_bridge_northwood_6370228.jpg',
    secondaryImageFiles: ['commons_2015_caldon_canal_hanley_4578284.jpg'],
    sourceIds: ['commons_geograph_6370228', 'commons_geograph_4578284'],
  },
  {
    id: 'bridge-14-caldon-canal',
    title: 'Bridge 14 on the Caldon Canal (Birches Head)',
    shortTitle: 'Caldon Canal Bridge 14',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.030531,
    lon: -2.156673,
    era: '2024 (Geograph 7770331)',
    summary:
      'Brick accommodation bridge No. 14 over the Caldon Canal north-west of Trent Terrace (Andrew Abbott, CC BY-SA 2.0).',
    imageFile: 'commons_2024_bridge_14_caldon_canal_7770331.jpg',
    sourceIds: ['commons_geograph_7770331', 'sro_d3191_1_2'],
  },
  {
    id: 'meakin-cricket-club',
    title: 'J & G Meakin Cricket Club, Ivy House Road',
    shortTitle: 'Meakin Cricket Club',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.023336,
    lon: -2.159926,
    era: '2015 (Geograph 5078882)',
    summary:
      'Historic pottery-works sports ground beside the Caldon Canal and Ivy House Road corridor (Brian Deegan, CC BY-SA 2.0).',
    imageFile: 'commons_2015_meakin_cricket_club_5078882.jpg',
    sourceIds: ['commons_geograph_5078882'],
  },
  {
    id: 'bucknall-china-works',
    title: 'Bucknall China Works, Bucknall Village',
    shortTitle: 'Bucknall China Works',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.023547,
    lon: -2.149402,
    era: '2015 (Geograph 4535434)',
    summary:
      'Pottery works premises in Bucknall village close to the River Trent bridge and Finney Gardens (JThomas, CC BY-SA 2.0).',
    imageFile: 'commons_2015_bucknall_china_works_4535434.jpg',
    secondaryImageFiles: ['commons_2014_new_finney_gardens_pub_4068620.jpg'],
    sourceIds: ['commons_geograph_4535434', 'commons_geograph_4068620'],
  },
  {
    id: 'railway-bridge-north-bucknall',
    title: 'Disused Biddulph Valley Railway Bridge, North of Bucknall',
    shortTitle: 'Railway Bridge (North Bucknall)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.033868,
    lon: -2.146992,
    era: '2011–2019 (Geograph 6341108)',
    summary:
      'Surviving Victorian brick arch bridge and wooded cutting along the disused Biddulph Valley railway trackbed north of Bucknall (Roger D Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2019_railway_bridge_north_bucknall_6341108.jpg',
    secondaryImageFiles: ['commons_2011_disused_railway_north_bucknall_2484135.jpg'],
    sourceIds: ['commons_geograph_6341108', 'commons_geograph_2484135'],
  },
  {
    id: 'trent-valley-caldon-canal-panorama',
    title: 'Trent Valley Overlook from the Caldon Canal',
    shortTitle: 'Trent Valley Overlook',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.030715,
    lon: -2.151902,
    era: '2015 (Geograph 6868726)',
    summary:
      'Elevated towpath view looking across the River Trent valley floor towards Bucknall and Abbey Hulton from the Caldon Canal embankment (Roger D Kidd, CC BY-SA 2.0).',
    imageFile: 'commons_2015_trent_valley_from_caldon_canal_6868726.jpg',
    secondaryImageFiles: [
      'commons_2015_trent_valley_caldon_canal_6868760.jpg',
      'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
      'bfa_1937_epw053358_trent_sanitary_works.jpg',
      'bfa_1937_epw053357_bucknall_new_road.jpg',
    ],
    sourceIds: ['commons_geograph_6868726', 'commons_geograph_6868760'],
  },
  {
    id: 'milton-railway-station',
    title: 'Milton Railway Station (Stoke–Leek Line)',
    shortTitle: 'Milton Station',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0496,
    lon: -2.1372,
    era: '1867–1964 / 2018–2020',
    summary:
      'Original 1867 North Staffordshire Railway station on Maunders Road along the Stoke–Leek branch line (passenger services ended 1956, freight continued until 1988). Recorded by Bert Bentley in June 1964 alongside modern views of the surviving station building and Biddulph Valley Way.',
    imageFile: 'pasttrack_1964_milton_station_entrance_33178.jpg',
    secondaryImageFiles: [
      'pasttrack_1964_milton_station_platform_33141.jpg',
      'commons_2018_former_milton_station_building.jpg',
      'commons_2019_milton_disused_station_6067313.jpg',
      'commons_2020_biddulph_valley_way_milton_6411441.jpg',
      'pasttrack_1964_biddulph_valley_milton_road_33155.jpg',
      'pasttrack_1964_biddulph_valley_norton_colliery_33197.jpg',
    ],
    sourceIds: [
      'pasttrack_33178',
      'pasttrack_33141',
      'pasttrack_33155',
      'pasttrack_33197',
      'commons_milton_station_2018',
      'commons_geograph_6067313',
      'commons_geograph_6411441',
    ],
  },
  {
    id: 'milton-crossroads-caldon-canal',
    title: 'Milton Crossroads, St Philip & St James & Caldon Canal',
    shortTitle: 'Milton Crossroads & Canal',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0468,
    lon: -2.1338,
    era: '1900–2019',
    summary:
      'Historic heart of Milton village along Leek Road (A5009) and the Caldon Canal, linking Edwardian views of St Philip & St James Church (1848), Millrise & Leigh Memorial chapels, Johnson Brothers pottery narrowboats, and the 1915–1920 military funeral at Milton crossroads.',
    imageFile: 'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg',
    secondaryImageFiles: [
      'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
      'commons_2015_st_philip_st_james_milton_4518074.jpg',
      'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      'pasttrack_1910_1912_ancient_shepherds_milton_48508.jpg',
      'pasttrack_1930_1940_caldon_canal_johnson_boats_milton_30539.jpg',
      'commons_1985_johnson_narrowboats_milton_3318467.jpg',
      'commons_2019_canal_milemarker_milton_6378905.jpg',
      'pasttrack_1960_cruck_house_easters_road_milton_10682.jpg',
      'pasttrack_1964_congregational_chapel_millrise_milton_33157.jpg',
      'pasttrack_1964_millrise_road_milton_33181.jpg',
      'pasttrack_1964_leigh_memorial_chapel_milton_33177.jpg',
    ],
    sourceIds: [
      'pasttrack_33171',
      'potteries_milton_st_philip_james',
      'commons_geograph_4518074',
      'pasttrack_48513',
      'pasttrack_48508',
      'pasttrack_30539',
      'commons_geograph_3318467',
      'commons_geograph_6378905',
      'pasttrack_10682',
      'pasttrack_33157',
      'pasttrack_33181',
      'pasttrack_33177',
    ],
  },
  {
    id: 'hardmans-tar-works-milton-leek-line',
    title: 'Hardman’s Tar Works, British Aluminium & Leek Line, Milton',
    shortTitle: 'Hardman’s & Milton Works',
    category: 'Historic Photo',
    isCoreLandmark: false,
    lat: 53.0442,
    lon: -2.1384,
    era: '1900–2011',
    summary:
      'Industrial canal-and-rail corridor south-west of Milton crossroads where Josiah Hardman’s chemical and tar works sidings crossed the Caldon Canal alongside British Aluminium’s Redhills Road rolling mills (1897) and Buller’s electrical porcelain works.',
    imageFile: 'pasttrack_1900_1910_hardmans_railway_bridge_milton_30530.jpg',
    secondaryImageFiles: [
      'pasttrack_1900_1910_hardmans_locomotive_leek_line_milton_31632.jpg',
      'pasttrack_1964_milton_aluminium_works_redhills_33196.jpg',
      'pasttrack_1964_stoke_leek_line_bullers_milton_33174.jpg',
      'commons_2011_canal_disused_railway_milton_2488125.jpg',
    ],
    sourceIds: [
      'pasttrack_30530',
      'pasttrack_31632',
      'pasttrack_33196',
      'pasttrack_33174',
      'commons_geograph_2488125',
    ],
  },
];

export const MAP_LANDMARKS: readonly MapLandmark[] = RAW_MAP_LANDMARKS.map((landmark) => {
  const { gridRef, gridSquare } = wgs84ToOsGrid(landmark.lat, landmark.lon);
  return { ...landmark, gridRef, gridSquare };
});

const CHRONOLOGICAL_ERA_STOPS: readonly GuidedTourStop[] = [
  {
    id: 'tour-1840-turnpike-tithe',
    stepNumber: 1,
    era: '1840–1845',
    title: 'Pre-Terrace Turnpike & Tithe Meadow',
    shortTitle: 'Turnpike & Tithe',
    landmarkId: 'finney-gardens',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-1inch',
    historicOpacity: 85,
    activeWmsIds: [],
    showTerraceOutline: false,
    narrative:
      'Before Trent Terrace existed, the 1771/1792 and 1813 (53 Geo. III c. 135) Turnpike Acts and the 1840 Leek Road Turnpike Act (3 & 4 Vict. c. 116) straightened the Hanley–Bucknall highway across open Trent Valley meadows. The 1845–46 Tithe Apportionment records "Sandy Finney" and "Big Finney" plots along the River Trent—later developed into Finney Gardens and Bucknall Park.',
    layerNote: 'OS One-Inch (85% opacity) over Street Map',
    imageFiles: [
      'pasttrack_1964_bucknall_park_view.png',
      'commons_2015_new_finney_gardens_4535439.jpg',
      'tithe_1840s_finney_plots.png',
      'commons_1836_osd_346_stoke.jpg',
      'potteries_1898_map_finney_gardens.png',
    ],
    sourceIds: [
      'sro_qrut_3_31_1_51',
      'london_gazette_1862_turnpike',
      'vch_staffs_vol8_turnpike',
      'tna_tithe_1845',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: 'tour-1859-railway-colliery',
    stepNumber: 2,
    era: '1859–1892',
    title: 'Biddulph Valley Railway & Hanley–Bucknall Colliery',
    shortTitle: 'Railway & Colliery',
    landmarkId: 'hanley-bucknall-colliery',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 75,
    activeWmsIds: ['bgs-linear', 'bgs-artificial'],
    showTerraceOutline: false,
    narrative:
      'The North Staffordshire Railway’s Biddulph Valley mineral branch opened in 1859–60 directly behind the future terrace site, serving Hanley & Bucknall Colliery (Fellbrook). Primary records from 1869–1892—including TNA BT 31 company files, The Mining Journal (1885), and Stoke-on-Trent City Archives SD4842/42/72 (1892 Alcock lease opinion)—document the coal seams and colliery workings shown in the active BGS overlays.',
    layerNote: 'OS 6-inch (75% opacity) + Coal Seams & Made Ground layers',
    imageFiles: [
      'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
      'potteries_goodwin_foundry_casting.jpg',
    ],
    sourceIds: [
      'ukla_1894_railway_transfer',
      'hoc_return_1869_colliery',
      'tna_bt31_1963_8315',
      'mining_journal_1885_colliery',
      'tna_sd4842_42_72',
    ],
  },
  {
    id: 'tour-1900-trent-terrace',
    stepNumber: 3,
    era: 'c.1900–1914',
    title: 'Building of Trent Terrace & Earliest Residents',
    shortTitle: 'Trent Terrace Built',
    landmarkId: '962-leek-road',
    zoom: 17,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 80,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'Between c.1900 and 1910, 41 Edwardian red-brick bays (21 southern + 20 northern, separated by a central passage) were erected along the east side of Abbey Road as Trent Terrace, with 962 Leek Road at bay 13 from the River Trent bridge. Primary press attestations capture W. Callear at No. 16 (19 July 1913) and Sam Brereton at No. 41 (7 November 1914).',
    layerNote: 'Close-up · OS 6-inch (80% opacity) + Trent Terrace Footprint',
    imageFiles: [
      'facade_966_964_962_leek_road.png',
      'ia_1913_john_bull_16_trent_terrace.png',
      'ia_1914_john_bull_41_trent_terrace.png',
      'tna_ir132_6_bucknall.png',
    ],
    sourceIds: [
      'epc_962',
      'tna_ir132_plan',
      'ia_john_bull_1913',
      'ia_john_bull_1914',
      'osm_terrace',
    ],
  },
  {
    id: 'tour-1917-wwi-wwii',
    stepNumber: 4,
    era: '1917–1942',
    title: 'WWI Poison Gas Depot & WWII Home Front',
    shortTitle: 'WWI & WWII Era',
    landmarkId: 'bucknall-saw-mills-gas-depot',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 70,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'In July 1917, Bucknall Saw Mills just north-east of the terrace was leased (Staffs RO D4452/2/3/1/1 & /1/3) and operated by the Ministry of Munitions as a WWI National Poison Gas Cylinder Depot (459 escape incidents in HMSO Vol. 11), with an on-site Ambulance Station led by Matron Ellen Payne M.B.E. (1920 Gazettes). Interwar municipal repairs at Trent Terrace were tendered in Dec 1930–Jan 1931, and on 23 August 1942 a German bomb cratered the field behind Heath House Lane.',
    layerNote: 'OS 6-inch (70% opacity) + Trent Terrace Footprint',
    imageFiles: [
      'pasttrack_1942_bomb_damage_heath_house_lane.png',
      'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
      'potteries_1940_os_abbey_hulton.png',
      'ia_1930_builder_trent_terrace_repairs.png',
    ],
    sourceIds: [
      'tna_d4452_1_1',
      'tna_d4452_1_3',
      'hmso_munitions_vol11',
      'london_gazette_1920_ellen_payne',
      'edinburgh_gazette_1920_ellen_payne',
      'ia_builder_1930_trent_terrace',
      'pasttrack_21244',
    ],
  },
  {
    id: 'tour-1950s-renumbering-bentley',
    stepNumber: 5,
    era: '1950s–1967',
    title: 'Renumbering, Station Closure & Bert Bentley Survey',
    shortTitle: '1950s–67 Transition',
    landmarkId: 'bucknall-northwood-station',
    zoom: 16,
    baseLayerId: 'esri-aerial',
    historicLayerId: 'nls-6inch',
    historicOpacity: 40,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'In the early 1950s (by Nov 1953), Stoke-on-Trent consolidated Trent Terrace and Abbey Road into Leek Road (938–1018). Following the 1948 A.52 Bucknall bridge strengthening (Engineering Vol. 166 p. 59) and 1956 Bucknall Saw Mills private sidings record, passenger trains ended at Bucknall & Northwood Station in 1956 (closing fully in 1962), Bert Bentley photographed the terrace front and rear in October 1964, and Staffs RO conveyances D4452/2/3/1/10–16 (1963–1967) explicitly record "Leek Road (formerly Abbey Road)".',
    layerNote: 'OS 6-inch (40% opacity) over Aerial Satellite + Terrace Footprint',
    imageFiles: [
      'commons_1962_bucknall_northwood_station.jpg',
      'pasttrack_1964_trent_terrace_front.png',
      'pasttrack_1964_trent_terrace_rear.png',
      'pasttrack_1963_bucknall_station_35675.png',
      'pasttrack_1963_new_post_office_leek_road_33082.jpg',
      'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
    ],
    sourceIds: [
      'stoke_archives_renumbering',
      'ia_engineering_1948_bridge',
      'ia_handbook_stations_1956',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'tna_d4452_1_13',
      'tna_d4452_1_15',
      'tna_d4452_1_16',
      'pasttrack_38889_38886',
    ],
  },
  {
    id: 'tour-2009-2026-modern-corridor',
    stepNumber: 6,
    era: '2009–2026',
    title: 'Modern Corridor, Greenway & Subsurface Legacy',
    shortTitle: 'Modern Corridor',
    landmarkId: '962-leek-road',
    zoom: 16,
    baseLayerId: 'esri-aerial',
    historicLayerId: 'nls-6inch',
    historicOpacity: 0,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'Today, the former Biddulph Valley line behind 962 Leek Road forms a wooded greenway beside Bucknall Park, while the 41-bay Edwardian terrace remains intact across ST1 6AT. Official 2026 Mining Remediation Authority plates, BGS Coal Measures layers, and Environment Agency Flood Area 033FWF3TRENT03 document the enduring subsurface and river-valley legacy.',
    layerNote: 'Aerial Satellite (0% historic overlay) + Trent Terrace Footprint',
    imageFiles: [
      'commons_2024_aerial_bucknall_park_pond.jpg',
      'commons_2021_ivy_house_lift_bridge_6868887.jpg',
      'coal_mine_entries_2026.png',
      'coal_shallow_workings_2026.png',
    ],
    sourceIds: [
      'coal_authority_2026',
      'bgs_geology',
      'ea_flood_warning',
      'brownfield_61283',
      'hmlr_price_paid',
    ],
  },
];

const INDUSTRIAL_MINING_RAILWAY_STOPS: readonly GuidedTourStop[] = [
  {
    id: 'ind-hanley-bucknall-colliery',
    stepNumber: 1,
    era: '1869–1905',
    title: 'Hanley & Bucknall Colliery (Fellbrook)',
    shortTitle: 'Fellbrook Colliery',
    landmarkId: 'hanley-bucknall-colliery',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 80,
    activeWmsIds: ['bgs-linear', 'bgs-artificial'],
    showTerraceOutline: false,
    narrative:
      'Deep-mined seams beneath Fellbrook powered Bucknall’s late-Victorian expansion. Company registrations (TNA BT 31), the 1869 House of Commons Return, and the 1892 Alcock lease opinion anchor this colliery directly beside the Biddulph Valley mineral branch.',
    layerNote: 'OS 6-inch (80% opacity) + BGS Coal Seams & Artificial Ground',
    imageFiles: [
      'pasttrack_1964_view_east_abbey_lane_38825.jpg',
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'coal_shallow_workings_2026.png',
      'potteries_goodwin_foundry_casting.jpg',
    ],
    sourceIds: [
      'hoc_return_1869_colliery',
      'tna_bt31_1963_8315',
      'mining_journal_1885_colliery',
      'tna_sd4842_42_72',
    ],
  },
  {
    id: 'ind-berry-hill-colliery',
    stepNumber: 2,
    era: '1880s–1963',
    title: 'Berry Hill Colliery & Spoil Horizon',
    shortTitle: 'Berry Hill Colliery',
    landmarkId: 'berry-hill-colliery',
    zoom: 15,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 75,
    activeWmsIds: ['bgs-bedrock', 'bgs-linear'],
    showTerraceOutline: false,
    narrative:
      'Looking south along the Biddulph Valley metals from Bucknall & Northwood Station in September 1963, Berry Hill Colliery’s spoil heap dominated the valley skyline. BGS Coal Measures mapping shows the contiguous productive seams running beneath the Leek Road corridor.',
    layerNote: 'OS 6-inch (75% opacity) + BGS Bedrock & Coal Seams',
    imageFiles: [
      'pasttrack_1963_bucknall_station_south_38374.jpg',
      'coal_mine_entries_2026.png',
      'bgs_geology_st1_6at.png',
    ],
    sourceIds: ['pasttrack_38374', 'coal_authority_2026', 'bgs_geology'],
  },
  {
    id: 'ind-bucknall-northwood-station',
    stepNumber: 3,
    era: '1859–1962',
    title: 'Bucknall & Northwood Station & Mineral Line',
    shortTitle: 'Bucknall Station',
    landmarkId: 'bucknall-northwood-station',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 75,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'Opened for mineral traffic in 1859–60 and passenger trains in June 1864, the North Staffordshire Railway’s Biddulph Valley line ran directly behind Trent Terrace’s rear gardens. Regular passenger trains ceased in 1956 and the station closed in June 1962, with goods and mineral traffic continuing on the line after passenger closure.',
    layerNote: 'OS 6-inch (75% opacity) + Trent Terrace Footprint',
    imageFiles: [
      'commons_1962_bucknall_northwood_station.jpg',
      'pasttrack_1963_bucknall_station_35675.png',
      'commons_2020_bucknall_northwood_station_6486867.jpg',
    ],
    sourceIds: ['ukla_1894_railway_transfer', 'pasttrack_35675', 'commons_brooksbank_1962'],
  },
  {
    id: 'ind-potteries-loop-line',
    stepNumber: 4,
    era: '1873–1964',
    title: 'Potteries Loop Line & MACE 1964 Film Record',
    shortTitle: 'Potteries Loop Line',
    landmarkId: 'potteries-loop-line',
    zoom: 15,
    baseLayerId: 'osm',
    historicLayerId: 'nls-1inch',
    historicOpacity: 80,
    activeWmsIds: [],
    showTerraceOutline: false,
    narrative:
      'Immediately west across Hanley lay the Potteries Loop Line, linking the six towns with North Staffordshire’s mineral branches. ATV Midlands filmed the Loop Line on 23 September 1964 (MACE Archive) during the same post-Beeching era that Bert Bentley photographed Trent Terrace.',
    layerNote: 'OS One-Inch (80% opacity) over Street Map',
    imageFiles: [
      'commons_1983_cobridge_station_site_3311600.jpg',
      'commons_2025_hanley_railway_station_site.jpg',
      'commons_1962_os_one_inch_sheet_110.jpg',
      'commons_1947_os_one_inch_sheet_110.jpg',
      'commons_2019_disused_railway_bridge_canal_6080362.jpg',
    ],
    sourceIds: ['mace_1964_potteries_loop_line', 'tna_rail532_47', 'tna_rail1057_3039'],
  },
  {
    id: 'ind-caldon-canal-corridor',
    stepNumber: 5,
    era: '1777–1964',
    title: 'Caldon Canal Towpath, Bridges & Winding Hole',
    shortTitle: 'Caldon Canal',
    landmarkId: 'caldon-canal-cromer-road-bridge',
    zoom: 16,
    baseLayerId: 'osm',
    historicLayerId: 'nls-6inch',
    historicOpacity: 65,
    activeWmsIds: [],
    showTerraceOutline: false,
    narrative:
      'Built to haul limestone from Cauldon Low to the Potteries’ ironworks and kilns, the Caldon Canal runs parallel to Leek Road less than 450 metres west of No. 962. Cromer Road Bridge, the cast-iron towpath milemarker, and the Birches Head winding hole survive from this waterway corridor.',
    layerNote: 'OS 6-inch (65% opacity) over Street Map',
    imageFiles: [
      'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
      'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
      'commons_2019_winding_hole_birches_head_6370349.jpg',
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
    ],
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'vch_staffs_vol8'],
  },
  {
    id: 'ind-trent-terrace-miners-railmen',
    stepNumber: 6,
    era: '1900–2026',
    title: 'Trent Terrace — Homes for Railwaymen, Colliers & Foundry Workers',
    shortTitle: '962 Leek Road',
    landmarkId: '962-leek-road',
    zoom: 17,
    baseLayerId: 'esri-aerial',
    historicLayerId: 'nls-6inch',
    historicOpacity: 35,
    activeWmsIds: [],
    showTerraceOutline: true,
    narrative:
      'Trent Terrace (938–1018 Leek Road) housed the workforce of this industrial triangle—including NSR apprentice fitter Pte Frank Proctor (No. 77), trade-union secretary and Lord Mayor G. J. Timmis (No. 61), and pottery/colliery households documented from 1910 to 2026.',
    layerNote: 'OS 6-inch (35% opacity) over Aerial Satellite + Terrace Footprint',
    imageFiles: [
      'facade_966_964_962_leek_road.png',
      'os_plan_964_962.png',
      'pasttrack_1964_trent_terrace_rear.png',
    ],
    sourceIds: ['epc_962', 'fallen_railwaymen_proctor', 'thepotteries_timmis', 'osm_terrace'],
  },
];

export const GUIDED_TOURS: readonly GuidedTour[] = [
  {
    id: 'chronological-era',
    title: 'Guided Era Tour — Chronological Corridor Walkthrough',
    shortTitle: 'Chronological Era',
    subtitle: '6 stops tracing Bucknall & Trent Terrace from 1840 turnpike meadows to 2026',
    routeColor: '#9A3412',
    routeDashed: false,
    stops: CHRONOLOGICAL_ERA_STOPS,
  },
  {
    id: 'industrial-mining-railway',
    title: 'Industrial Mining & Railway Tour',
    shortTitle: 'Mining & Rail',
    subtitle:
      '6 stops across collieries, Biddulph Valley & Loop Line railways, and the Caldon Canal',
    routeColor: '#3B6E8C',
    routeDashed: true,
    stops: INDUSTRIAL_MINING_RAILWAY_STOPS,
  },
];

export const GUIDED_TOUR_STOPS: readonly GuidedTourStop[] = GUIDED_TOURS[0].stops;

export interface BgsBoreholeRecord {
  id: string;
  series: string;
  year: number;
  location: string;
  depthLabel: string;
  depthRecorded: boolean;
  scanUrl?: string;
  accessNote: string;
  landmarkId: string;
  sourceId: SourceId;
}

/**
 * 19 BGS onshore boreholes within 300 m of 962 Leek Road (ST1 6AT),
 * queried from the official BGS Onshore Borehole Index (OGC API).
 * Kept separate from MAP_LANDMARKS to preserve the 42 photo-backed map pins.
 */
export const BGS_BOREHOLES: readonly BgsBoreholeRecord[] = [
  ...Array.from({ length: 10 }, (_, i) => {
    const num = 204 + i;
    const itemId = 995089 + i;
    return {
      id: `SJ84NE${num}`,
      series: 'Proposed City Works, Cromer Road',
      year: 1971,
      location: 'Cromer Road / Northwood (within 300 m west of 962 Leek Road)',
      depthLabel: 'Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'caldon-canal-cromer-road-bridge',
      sourceId: 'bgs_boreholes_1971_cromer' as SourceId,
    };
  }),
  ...([568, 569, 570, 571] as const).map((num) => ({
    id: `SJ84NE${num}`,
    series: 'Leek Road Site Investigation',
    year: 1973,
    location: 'Leek Road corridor (within 300 m of 962 Leek Road)',
    depthLabel: 'Unrecorded depth (-1.0 m sentinel)',
    depthRecorded: false,
    accessNote: 'Depth unrecorded in open index; request log via BGS GeoRecords.',
    landmarkId: '962-leek-road',
    sourceId: 'bgs_boreholes_1973_leek_rd' as SourceId,
  })),
  ...([685, 686, 687] as const).map((num) => ({
    id: `SJ84NE${num}`,
    series: 'Eastern Valley Intercepting Sewer',
    year: 1974,
    location: 'River Trent valley / Eastern Valley corridor (within 300 m)',
    depthLabel: 'Unrecorded depth (-1.0 m sentinel)',
    depthRecorded: false,
    accessNote: 'Depth unrecorded in open index; request log via BGS GeoRecords.',
    landmarkId: 'river-trent-bridge-railway',
    sourceId: 'bgs_boreholes_1974_sewer' as SourceId,
  })),
  ...([950, 951] as const).map((num) => ({
    id: `SJ84NE${num}`,
    series: '1044 Leek Road Investigation',
    year: 1981,
    location: '1044 Leek Road, immediately north of Trent Terrace (within 300 m)',
    depthLabel: 'Unrecorded depth (-1.0 m sentinel)',
    depthRecorded: false,
    accessNote: 'Depth unrecorded in open index; request log via BGS GeoRecords.',
    landmarkId: '1018-leek-road-end-terrace',
    sourceId: 'bgs_boreholes_1981_1044' as SourceId,
  })),
];

export interface StatutoryHeritageRecord {
  id: string;
  designation: 'Conservation Area' | 'Grade II Listed Building';
  reference: string;
  name: string;
  distanceNote: string;
  designatedDate?: string;
  authority: string;
  url: string;
  landmarkId: string;
  sourceId: SourceId;
}

/**
 * 6 official statutory heritage designations near 962 Leek Road (ST1 6AT):
 * Caldon Canal Conservation Area Ref 21 (within 500 m) and 5 Historic England
 * Grade II listed buildings within 1.2 km (verified via planning.data.gov.uk).
 */
export const STATUTORY_HERITAGE_RECORDS: readonly StatutoryHeritageRecord[] = [
  {
    id: 'caldon-canal-ca-21',
    designation: 'Conservation Area',
    reference: 'Ref 21 (Entity 44014432)',
    name: 'Caldon Canal Conservation Area',
    distanceNote: 'Within 500 m west of 962 Leek Road',
    designatedDate: '15 Dec 2022',
    authority: 'Stoke-on-Trent City Council / planning.data.gov.uk',
    url: 'https://www.planning.data.gov.uk/entity/44014432',
    landmarkId: 'caldon-canal-cromer-road-bridge',
    sourceId: 'planning_caldon_conservation_21',
  },
  {
    id: 'nhle-1119707',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1119707',
    name: 'Historic England Grade II Listed Entry 1119707',
    distanceNote: 'Within 1.2 km of ST1 6AT',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1119707',
    landmarkId: 'st-mary-the-virgin-church-bucknall',
    sourceId: 'he_listed_1119707',
  },
  {
    id: 'nhle-1245925',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1245925',
    name: 'Historic England Grade II Listed Entry 1245925',
    distanceNote: 'Within 1.2 km of ST1 6AT',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1245925',
    landmarkId: 'cauldon-canal',
    sourceId: 'he_listed_1245925',
  },
  {
    id: 'nhle-1290918',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1290918',
    name: 'Historic England Grade II Listed Entry 1290918',
    distanceNote: 'Within 1.2 km of ST1 6AT',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1290918',
    landmarkId: 'cauldon-canal',
    sourceId: 'he_listed_1290918',
  },
  {
    id: 'nhle-1291067',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1291067',
    name: 'Historic England Grade II Listed Entry 1291067',
    distanceNote: 'Within 1.2 km of ST1 6AT',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1291067',
    landmarkId: 'st-mary-the-virgin-church-bucknall',
    sourceId: 'he_listed_1291067',
  },
  {
    id: 'nhle-1297963',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1297963',
    name: 'Historic England Grade II Listed Entry 1297963',
    distanceNote: 'Within 1.2 km of ST1 6AT',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297963',
    landmarkId: 'hulton-abbey-scheduled-monument',
    sourceId: 'he_listed_1297963',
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
