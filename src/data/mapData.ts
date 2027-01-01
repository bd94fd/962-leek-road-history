import { ARCHIVAL_PALETTE, MAP_DOMAIN_ACCENTS } from '../constants/archivalPalette';
import { wgs84ToOsGrid } from '../utils/osgb';
import { CORRIDOR_CENTER } from './corridorCenter';
import { LANDMARK_INDEX_BY_ID } from './landmarkIndex';
import type {
  BaseLayerId,
  CanonicalGeoJsonOverlayId,
  CanonicalMapLayerId,
  CanonicalPinFilterId,
  CanonicalWmsId,
  HistoricOverlayId,
} from './mapRegistry';
import type { SourceId } from './sources';

export { CORRIDOR_CENTER };

export type MapPinCategory = Exclude<CanonicalPinFilterId, 'All'>;

export interface MapBaseLayer {
  id: BaseLayerId;
  label: string;
  shortLabel: string;
  url: string;
  attribution: string;
  maxZoom: number;
}

export interface HistoricOverlayLayer {
  id: HistoricOverlayId;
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

export type MapComparisonLayerId = CanonicalMapLayerId;

interface MapComparisonLayer {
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
  id: Exclude<CanonicalWmsId, CanonicalGeoJsonOverlayId>;
  label: string;
  shortLabel: string;
  description: string;
  wmsUrl: string;
  layers: string;
  version?: string;
  attribution: string;
  legendColor: string;
  defaultOpacity: number;
}

interface ArcGisGeoJsonSublayer {
  label: string;
  featureServerUrl: string;
  color: string;
  fillOpacity?: number;
  outFields?: string;
  simplifyGeometry?: boolean;
}

export interface ArcGisGeoJsonOverlay {
  id: CanonicalGeoJsonOverlayId;
  label: string;
  shortLabel: string;
  description: string;
  attribution: string;
  legendColor: string;
  sublayers: readonly ArcGisGeoJsonSublayer[];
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
  activeWmsIds: CanonicalWmsId[];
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

interface LocalMapSheet {
  imageFile: string;
  label: string;
  bounds: [[number, number], [number, number]];
}

export interface LocalMapPlate {
  layerId: MapBaseLayer['id'] | HistoricOverlayLayer['id'];
  label: string;
  imageFile: string;
  bounds: [[number, number], [number, number]];
  sheetMode?: 'mosaic' | 'exclusive';
  sheets?: readonly LocalMapSheet[];
}

export const LOCAL_MAP_PLATES: Readonly<Record<LocalMapPlate['layerId'], LocalMapPlate>> = {
  osm: {
    layerId: 'osm',
    label: 'Local OpenStreetMap Corridor Plate (Dec 2026)',
    imageFile: 'osm_corridor_overview.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'bl-osd-346-stoke-1836': {
    layerId: 'bl-osd-346-stoke-1836',
    label: '1836 British Library Ordnance Survey Drawing (OSD 346 Stoke)',
    imageFile: 'commons_1836_osd_346_stoke.jpg',
    bounds: [
      [53.0025, -2.182554],
      [53.0505, -2.123046],
    ],
  },
  'ivy-house-bucknall-1848': {
    layerId: 'ivy-house-bucknall-1848',
    label: '1848 & 1890 Ivy House, Hanley & Bucknall Corridor Plans (2 Sheets)',
    imageFile: 'potteries_maps_ivy_house_1848.jpg',
    bounds: [
      [53.0195, -2.17363],
      [53.0335, -2.14537],
    ],
    sheetMode: 'exclusive',
    sheets: [
      {
        imageFile: 'potteries_maps_ivy_house_1848.jpg',
        label: '1848 Ivy House, Hanley & Bucknall Corridor Plan',
        bounds: [
          [53.0195, -2.17055],
          [53.0335, -2.14845],
        ],
      },
      {
        imageFile: 'potteries_maps_ivy_house_1890.jpg',
        label: '1890 OS Map Extract — Ivy House, Hanley & Caldon Canal',
        bounds: [
          [53.0195, -2.17363],
          [53.0335, -2.14537],
        ],
      },
    ],
  },
  'esri-aerial': {
    layerId: 'esri-aerial',
    label: 'Local Orthographic Esri World Imagery Corridor Plate (EPSG:3857)',
    imageFile: 'esri_2026_world_imagery_corridor.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'nls-6inch': {
    layerId: 'nls-6inch',
    label: 'Local 1888–1913 OS Six-Inch 2nd Ed. Regional Mosaic & Corridor Plate',
    imageFile: 'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
    bounds: [
      [52.988337, -2.219238],
      [53.094024, -2.043457],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'nls_1888_1913_os_six_inch_2nd_ed_regional.png',
        label:
          '1888–1913 OS Six-Inch 2nd Ed. Regional Plate (Hartshill, Hanley, Bucknall, Milton & Norton)',
        bounds: [
          [52.988337, -2.219238],
          [53.067627, -2.109375],
        ],
      },
      {
        imageFile: 'nls_1888_1913_os_six_inch_2nd_ed_corridor.png',
        label: '1888–1913 OS Six-Inch 2nd Ed. Stitched Leek Road Corridor Detail',
        bounds: [
          [53.021392, -2.164307],
          [53.034607, -2.136841],
        ],
      },
      {
        imageFile: 'nls_1888_1913_os_six_inch_2nd_ed_hazelhurst.png',
        label:
          '1888–1913 OS Six-Inch 2nd Ed. Hazelhurst Aqueduct, Locks & Upper Caldon Canal Plate',
        bounds: [
          [53.067627, -2.098389],
          [53.094024, -2.043457],
        ],
      },
    ],
  },
  'nls-6inch-1st': {
    layerId: 'nls-6inch-1st',
    label: 'Local 1874–1894 OS Six-Inch 1st Ed. Regional Mosaic & Corridor Plate',
    imageFile: 'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
    bounds: [
      [52.992, -2.2],
      [53.094024, -2.021484],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
        label: '1883–1894 OS Six-Inch Staffs XII.SW — Hanley, Bucknall & Milton',
        bounds: [
          [53.021, -2.2],
          [53.05, -2.128],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
        label: '1883–1894 OS Six-Inch Staffs XII.SE — Werrington, Ash Hall & Cellarhead',
        bounds: [
          [53.021, -2.128],
          [53.05, -2.056],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
        label: '1883–1894 OS Six-Inch Staffs XVIII.NW — Stoke, Fenton & Hartshill',
        bounds: [
          [52.992, -2.2],
          [53.021, -2.128],
        ],
      },
      {
        imageFile: 'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
        label: '1883–1894 OS Six-Inch Staffs XVIII.NE — Adderley Green, Berry Hill & Ubberley',
        bounds: [
          [52.992, -2.128],
          [53.021, -2.056],
        ],
      },
      {
        imageFile: 'nls_1874_1890_os_six_inch_hazelhurst_upper_caldon.png',
        label: '1874–1890 OS Six-Inch 1st Ed. Upper Caldon & Hazelhurst Aqueduct Plate',
        bounds: [
          [53.054422, -2.087402],
          [53.094024, -2.021484],
        ],
      },
      {
        imageFile: 'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
        label: '1874–1890 OS Six-Inch 1st Ed. Stitched Leek Road Corridor Detail',
        bounds: [
          [53.021392, -2.164307],
          [53.034607, -2.136841],
        ],
      },
    ],
  },
  'nls-25inch': {
    layerId: 'nls-25inch',
    label: 'Local 1898–1900 OS 25-inch Stitched Corridor Plate (Staffs XII.14)',
    imageFile: 'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
    bounds: [
      [53.024696, -2.158813],
      [53.031304, -2.145081],
    ],
  },
  'nls-1inch': {
    layerId: 'nls-1inch',
    label: 'Local 1898–1904 OS One-Inch 2nd Ed. Stitched Corridor Plate',
    imageFile: 'nls_1898_1904_os_one_inch_2nd_ed_corridor.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'nls-popular-1919': {
    layerId: 'nls-popular-1919',
    label: 'Local 1919–1926 OS One-Inch Popular Edition Regional Mosaic & Corridor Plate',
    imageFile: 'nls_1919_1926_os_one_inch_popular_corridor.png',
    bounds: [
      [53.001562, -2.197266],
      [53.054422, -2.109375],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'nls_1919_1926_os_popular_regional.png',
        label:
          '1919–1926 OS One-Inch Popular Regional Plate (Sneyd, Etruria, Hanley, Bucknall & Berry Hill)',
        bounds: [
          [53.001562, -2.197266],
          [53.054422, -2.109375],
        ],
      },
      {
        imageFile: 'nls_1919_1926_os_one_inch_popular_corridor.png',
        label: '1919–1926 OS One-Inch Popular Stitched Leek Road Corridor Detail',
        bounds: [
          [53.014783, -2.175293],
          [53.041213, -2.120361],
        ],
      },
    ],
  },
  'nls-land-use-1930s': {
    layerId: 'nls-land-use-1930s',
    label: 'Local 1930s Land Utilisation Survey Regional Mosaic & Corridor Plate',
    imageFile: 'nls_1930s_land_utilisation_survey_corridor.png',
    bounds: [
      [53.001562, -2.197266],
      [53.041213, -2.109375],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'nls_1930s_land_use_regional.png',
        label: '1930s Land Utilisation Survey Regional Plate (Shelton, Etruria, Hanley & Bucknall)',
        bounds: [
          [53.001562, -2.197266],
          [53.041213, -2.109375],
        ],
      },
      {
        imageFile: 'nls_1930s_land_utilisation_survey_corridor.png',
        label: '1930s Land Utilisation Survey Stitched Leek Road Corridor Detail',
        bounds: [
          [53.021392, -2.164307],
          [53.034607, -2.136841],
        ],
      },
    ],
  },
  'nls-25k': {
    layerId: 'nls-25k',
    label: 'Local 1937–1961 OS 1:25,000 First Series Stitched Corridor Plate (SJ 84/94)',
    imageFile: 'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'nls-newpopular-1945': {
    layerId: 'nls-newpopular-1945',
    label: 'Local 1945–1947 OS One-Inch New Popular Sheet 110 & Corridor Plate',
    imageFile: 'nls_1945_1947_os_one_inch_new_popular_corridor.png',
    bounds: [
      [52.84, -2.46],
      [53.2, -1.949],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'commons_1947_os_one_inch_sheet_110.jpg',
        label: '1947 OS One-Inch Sheet 110 — Stoke-on-Trent & Staffordshire Moorlands',
        bounds: [
          [52.84, -2.46],
          [53.2, -1.949],
        ],
      },
      {
        imageFile: 'nls_1945_1947_os_one_inch_new_popular_corridor.png',
        label: '1945–1947 OS One-Inch New Popular Stitched Leek Road Corridor Detail',
        bounds: [
          [53.021392, -2.164307],
          [53.034607, -2.136841],
        ],
      },
    ],
  },
  'nls-natgrid-10k': {
    layerId: 'nls-natgrid-10k',
    label: 'Local 1949–1969 OS National Grid Corridor & 1962 Sheet 110 Plate',
    imageFile: 'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
    bounds: [
      [52.84, -2.45],
      [53.2, -1.953],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'commons_1962_os_one_inch_sheet_110.jpg',
        label: '1962 OS One-Inch Sheet 110 — Stoke-on-Trent & Upper Caldon Valley',
        bounds: [
          [52.84, -2.45],
          [53.2, -1.953],
        ],
      },
      {
        imageFile: 'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
        label: '1949–1969 OS 1:10,560 National Grid Stitched Leek Road Corridor Detail',
        bounds: [
          [53.021392, -2.164307],
          [53.034607, -2.136841],
        ],
      },
    ],
  },
  'nls-bgs-sheet123': {
    layerId: 'nls-bgs-sheet123',
    label: 'Local Historic BGS Sheet 123 Geology Stitched Corridor Plate',
    imageFile: 'nls_bgs_sheet123_geology_corridor.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'bgs-1906-sheet123-solid': {
    layerId: 'bgs-1906-sheet123-solid',
    label: 'BGS 1-inch Sheet 123 (Stoke-upon-Trent, Solid, 1906)',
    imageFile: 'bgs_1906_sheet123_stoke_upon_trent_solid_1003264.jpg',
    bounds: [
      [52.8937, -2.426036],
      [53.0697, -2.037564],
    ],
  },
  'bgs-1924-sheet123-drift': {
    layerId: 'bgs-1924-sheet123-drift',
    label: 'BGS 1-inch Sheet 123 (Stoke-upon-Trent, Drift, 1924)',
    imageFile: 'bgs_1924_sheet123_stoke_upon_trent_drift_1004042.jpg',
    bounds: [
      [52.8937, -2.433404],
      [53.0697, -2.030196],
    ],
  },
  'bgs-1961-sj84ne': {
    layerId: 'bgs-1961-sj84ne',
    label: 'BGS 1:10,560 Sheet SJ84NE (1961 — Solid & Drift, Solid, Drift)',
    imageFile: 'bgs_1961_sj84ne_solid_drift_10560_13588608.jpg',
    bounds: [
      [53.00215, -2.229311],
      [53.04721, -2.146129],
    ],
    sheetMode: 'exclusive',
    sheets: [
      {
        imageFile: 'bgs_1961_sj84ne_solid_drift_10560_13588608.jpg',
        label: '1961 SJ84NE Solid & Drift (13588608)',
        bounds: [
          [53.00215, -2.229311],
          [53.04721, -2.146129],
        ],
      },
      {
        imageFile: 'bgs_1961_sj84ne_solid_10560_13460389.jpg',
        label: '1961 SJ84NE Solid (13460389)',
        bounds: [
          [53.00215, -2.228742],
          [53.04721, -2.146698],
        ],
      },
      {
        imageFile: 'bgs_1961_sj84ne_drift_10560_13461069.jpg',
        label: '1961 SJ84NE Drift (13461069)',
        bounds: [
          [53.00215, -2.228574],
          [53.04721, -2.146866],
        ],
      },
    ],
  },
  'bgs-1975-sj84ne': {
    layerId: 'bgs-1975-sj84ne',
    label: 'BGS 1:10,000 Sheet SJ84NE (Solid & Drift, 1975)',
    imageFile: 'bgs_1975_sj84ne_solid_drift_10000_13727525.jpg',
    bounds: [
      [53.00215, -2.228408],
      [53.04721, -2.147032],
    ],
  },
  'bgs-1979-sj94nw': {
    layerId: 'bgs-1979-sj94nw',
    label: 'BGS 1:10,000 Sheet SJ94NW (Solid & Drift, 1979)',
    imageFile: 'bgs_1979_sj94nw_solid_drift_10000_13588412.jpg',
    bounds: [
      [53.002265, -2.171237],
      [53.047275, -2.055103],
    ],
  },
  'bgs-1991-sj84ne': {
    layerId: 'bgs-1991-sj84ne',
    label: 'BGS 1:10,000 Sheet SJ84NE (Solid & Drift, 1991)',
    imageFile: 'bgs_1991_sj84ne_solid_drift_10000_13728510.jpg',
    bounds: [
      [53.00215, -2.258064],
      [53.04721, -2.117376],
    ],
  },
  'bucknall-hospital-1902': {
    layerId: 'bucknall-hospital-1902',
    label: '1902 Bucknall Hospital Architectural Block Plan (Wellcome V0047600)',
    imageFile: 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
    bounds: [
      [53.027, -2.137332],
      [53.0298, -2.131468],
    ],
  },
  'nls-1inch-revised-colour': {
    layerId: 'nls-1inch-revised-colour',
    label: 'Local 1898–1904 OS One-Inch Revised New Series Coloured Hills Corridor Plate',
    imageFile: 'nls_1898_1904_os_one_inch_revised_colour_corridor.png',
    bounds: [
      [53.021392, -2.164307],
      [53.034607, -2.136841],
    ],
  },
  'nls-bartholomew-halfinch': {
    layerId: 'nls-bartholomew-halfinch',
    label: 'Local 1897–1907 Bartholomew Half-Inch Great Britain Corridor Plate',
    imageFile: 'nls_1897_1907_bartholomew_halfinch_corridor.png',
    bounds: [
      [53.014783, -2.175293],
      [53.041213, -2.120361],
    ],
  },
  'nls-natgrid-1250': {
    layerId: 'nls-natgrid-1250',
    label: 'Local 1944–1972 OS 1:1,250 National Grid Stitched Corridor Plate (SJ8947)',
    imageFile: 'nls_1944_1972_os_natgrid_1250_corridor.png',
    bounds: [
      [53.024696, -2.158813],
      [53.031304, -2.145081],
    ],
  },
  'crt-caldon-strip-1890': {
    layerId: 'crt-caldon-strip-1890',
    label: '1890–1947 Caldon Canal Strip Plans (CRT BW109/1/2/6 Sheets 1–3)',
    imageFile: 'crt_1890_1947_bw109_1_2_6_caldon_sheet2_hanley_bucknall.png',
    bounds: [
      [53.0155, -2.179422],
      [53.04925, -2.130938],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'crt_1890_1947_bw109_1_2_6_caldon_sheet1_shelton_hanley.png',
        label: 'BW109/1/2/6 Sheet 1 — Shelton & Hanley',
        bounds: [
          [53.0155, -2.179422],
          [53.023, -2.160578],
        ],
      },
      {
        imageFile: 'crt_1890_1947_bw109_1_2_6_caldon_sheet2_hanley_bucknall.png',
        label: 'BW109/1/2/6 Sheet 2 — Hanley, Ivy House & Bucknall',
        bounds: [
          [53.0255, -2.167366],
          [53.0345, -2.144634],
        ],
      },
      {
        imageFile: 'crt_1890_1947_bw109_1_2_6_caldon_sheet3_milton.png',
        label: 'BW109/1/2/6 Sheet 3 — Carmountside & Milton',
        bounds: [
          [53.03975, -2.155062],
          [53.04925, -2.130938],
        ],
      },
    ],
  },
  'crt-fowler-caldon-1932': {
    layerId: 'crt-fowler-caldon-1932',
    label:
      '1932 Fowler Caldon Canal Survey Plans (CRT BW109/1/2/5 Sheets 1 & 8; 890m un-digitized gap along Leek Road)',
    imageFile: 'crt_1932_bw109_1_2_5_fowler_caldon_survey_sheet1.jpg',
    bounds: [
      [53.01675, -2.178446],
      [53.048, -2.133399],
    ],
    sheetMode: 'mosaic',
    sheets: [
      {
        imageFile: 'crt_1932_bw109_1_2_5_fowler_caldon_survey_sheet1.jpg',
        label: '1932 Fowler Survey Sheet 1 — Etruria to Hanley',
        bounds: [
          [53.01675, -2.178446],
          [53.02425, -2.159554],
        ],
      },
      {
        imageFile: 'crt_1932_bw109_1_2_5_fowler_caldon_survey_sheet8.jpg',
        label: '1932 Fowler Survey Sheet 8 — Bucknall to Milton',
        bounds: [
          [53.038, -2.158601],
          [53.048, -2.133399],
        ],
      },
    ],
  },
  'crt-cauldon-bridge-1900': {
    layerId: 'crt-cauldon-bridge-1900',
    label:
      'c.1900 Cauldon Bridge Engineering Cross-Section (CRT D4099/1 — elevation anchored in true proportion)',
    imageFile: 'crt_1900_d4099_1_cauldon_bridge_cross_section.jpg',
    bounds: [
      [53.0235, -2.162844],
      [53.0247, -2.156156],
    ],
  },
  'ash-hall-os-1899': {
    layerId: 'ash-hall-os-1899',
    label: '1899 OS Map Extract — Ash Hall & Werrington Road, Bucknall',
    imageFile: 'thepotteries_maps_1899_ash_p1.jpg',
    bounds: [
      [53.0195, -2.113458],
      [53.0275, -2.103942],
    ],
  },
  'ash-hall-os-1937': {
    layerId: 'ash-hall-os-1937',
    label: '1937 OS Map Extract — Ash Hall & Werrington Road, Bucknall',
    imageFile: 'thepotteries_maps_1937_ash_p1.jpg',
    bounds: [
      [53.0203, -2.116288],
      [53.0267, -2.101112],
    ],
  },
  'bl-osd-347-cheadle-1837': {
    layerId: 'bl-osd-347-cheadle-1837',
    label: '1837 British Library Ordnance Survey Drawing OSD 347 — Cheadle & Eastern Bucknall',
    imageFile: 'commons_1837_osd_347_cheadle.jpg',
    bounds: [
      [52.9825, -2.139968],
      [53.0675, -2.010032],
    ],
  },
  'tithe-bucknall-bagnall-1845': {
    layerId: 'tithe-bucknall-bagnall-1845',
    label: '1845 Bucknall & Bagnall Tithe Map (Staffordshire Past Track 42601)',
    imageFile: 'pasttrack_stoke_upon_trent_staffordshire_buckn_42601.jpg',
    bounds: [
      [53.0185, -2.155019],
      [53.0425, -2.127981],
    ],
  },
  'tithe-botteslow-1849': {
    layerId: 'tithe-botteslow-1849',
    label: '1849 Botteslow Tithe Map (Staffordshire Past Track 42602)',
    imageFile: 'pasttrack_stoke_upon_trent_staffordshire_botte_42602.jpg',
    bounds: [
      [53.016, -2.169932],
      [53.027, -2.139068],
    ],
  },
  'os-milton-caldon-1890': {
    layerId: 'os-milton-caldon-1890',
    label: '1890 OS Maps — Milton, Caldon Canal & River Trent (2 Sheets)',
    imageFile: 'potteries_1890_os_milton_overview.jpg',
    bounds: [
      [53.0395, -2.160735],
      [53.0555, -2.116265],
    ],
    sheetMode: 'exclusive',
    sheets: [
      {
        imageFile: 'potteries_1890_os_milton_overview.jpg',
        label: '1890 OS Map Overview — Milton & Caldon Canal',
        bounds: [
          [53.0395, -2.154259],
          [53.0555, -2.122741],
        ],
      },
      {
        imageFile: 'potteries_1890_os_milton_caldon_trent.jpg',
        label: '1890 OS Map Strip — Milton, Caldon Canal & River Trent',
        bounds: [
          [53.042, -2.160735],
          [53.053, -2.116265],
        ],
      },
    ],
  },
  'os-natgrid-abbey-hulton-1967': {
    layerId: 'os-natgrid-abbey-hulton-1967',
    label: '1967 OS National Grid Map — Abbey Hulton',
    imageFile: 'potteries_districts_abbey_hulton_map_ng_1967_2.jpg',
    bounds: [
      [53.0285, -2.15032],
      [53.0465, -2.12068],
    ],
  },
  'hanley-park-plans-1897': {
    layerId: 'hanley-park-plans-1897',
    label: 'c.1897–1900 Thomas Mawson Hanley Park Plans (2 Archival Sheets)',
    imageFile: 'flickr_29333544505_mawson_plan_hanley_park.jpg',
    bounds: [
      [53.01325, -2.181793],
      [53.02175, -2.168207],
    ],
    sheetMode: 'exclusive',
    sheets: [
      {
        imageFile: 'flickr_29333544505_mawson_plan_hanley_park.jpg',
        label: 'c.1897 Thomas Mawson Landscape Plan of Hanley Park',
        bounds: [
          [53.01325, -2.179685],
          [53.02175, -2.170315],
        ],
      },
      {
        imageFile: 'flickr_8149094138_map_of_hanley_park.jpg',
        label: 'c.1900 Archival Map of Hanley Park',
        bounds: [
          [53.0141, -2.181793],
          [53.0209, -2.168207],
        ],
      },
    ],
  },
  'os-1883-staffordshire-012sw': {
    layerId: 'os-1883-staffordshire-012sw',
    label: '1883 OS Six-Inch Staffordshire Sheet XII.SW (Bucknall, Hanley & Milton)',
    imageFile: 'commons_1883_map_of_staffordshire_os_map_name_012_s_001.jpg',
    bounds: [
      [53.013, -2.215207],
      [53.057, -2.104793],
    ],
  },
  'northwood-park-1898': {
    layerId: 'northwood-park-1898',
    label: '1898 OS Map Extract — Northwood Park & Keelings Road',
    imageFile: 'potteries_1898_parks_northwood_1_1898.jpg',
    bounds: [
      [53.0247, -2.172827],
      [53.0337, -2.154173],
    ],
  },
  'potteries-loop-1902': {
    layerId: 'potteries-loop-1902',
    label: '1902 Map of the Potteries Loop Line — Hanley, Etruria & Bucknall',
    imageFile: 'potteries_1902_1902_map_of_the_potteries_loop_hanley_1902.jpg',
    bounds: [
      [53.0175, -2.193427],
      [53.0355, -2.142573],
    ],
  },
  'crt-caldon-subsidence-1941-1949': {
    layerId: 'crt-caldon-subsidence-1941-1949',
    label: '1941–1949 CRT Annual Mining Subsidence Plans (18 Sheets — D0901.01–18)',
    imageFile: 'crt_1941_d0901_18_caldon_canal_subsidence_plan.jpg',
    bounds: [
      [53.017, -2.222002],
      [53.04, -2.121945],
    ],
    sheetMode: 'exclusive',
    sheets: [
      {
        imageFile: 'crt_1941_d0901_18_caldon_canal_subsidence_plan.jpg',
        label: '1941 Caldon Canal Plan No. 2 (CRT D0901.18)',
        bounds: [
          [53.024, -2.185549],
          [53.04, -2.122451],
        ],
      },
      {
        imageFile: 'crt_1941_d0901_17_mapsplansone980.jpg',
        label: '1941 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.17)',
        bounds: [
          [53.017, -2.221448],
          [53.033, -2.162552],
        ],
      },
      {
        imageFile: 'crt_1942_d0901_16_mapsplansone979.jpg',
        label: '1942 Caldon Canal Plan No. 2 (CRT D0901.16)',
        bounds: [
          [53.024, -2.186055],
          [53.04, -2.121945],
        ],
      },
      {
        imageFile: 'crt_1942_d0901_15_mapsplansone978.jpg',
        label: '1942 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.15)',
        bounds: [
          [53.017, -2.222002],
          [53.033, -2.161998],
        ],
      },
      {
        imageFile: 'crt_1943_d0901_14_mapsplansone977.jpg',
        label: '1943 Caldon Canal Plan No. 2 (CRT D0901.14)',
        bounds: [
          [53.024, -2.185549],
          [53.04, -2.122451],
        ],
      },
      {
        imageFile: 'crt_1943_d0901_13_mapsplansone976.jpg',
        label: '1943 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.13)',
        bounds: [
          [53.017, -2.221667],
          [53.033, -2.162333],
        ],
      },
      {
        imageFile: 'crt_1944_d0901_12_mapsplansone975.jpg',
        label: '1944 Caldon Canal Plan No. 2 (CRT D0901.12)',
        bounds: [
          [53.024, -2.185179],
          [53.04, -2.122821],
        ],
      },
      {
        imageFile: 'crt_1944_d0901_11_mapsplansone974.jpg',
        label: '1944 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.11)',
        bounds: [
          [53.017, -2.221448],
          [53.033, -2.162552],
        ],
      },
      {
        imageFile: 'crt_1945_d0901_10_mapsplansone973.jpg',
        label: '1945 Caldon Canal Plan No. 2 (CRT D0901.10)',
        bounds: [
          [53.024, -2.185674],
          [53.04, -2.122326],
        ],
      },
      {
        imageFile: 'crt_1945_d0901_09_mapsplansone972.jpg',
        label: '1945 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.09)',
        bounds: [
          [53.017, -2.221233],
          [53.033, -2.162767],
        ],
      },
      {
        imageFile: 'crt_1946_d0901_08_mapsplansone971.jpg',
        label: '1946 Caldon Canal Plan No. 2 (CRT D0901.08)',
        bounds: [
          [53.024, -2.185927],
          [53.04, -2.122073],
        ],
      },
      {
        imageFile: 'crt_1946_d0901_07_mapsplansone970.jpg',
        label: '1946 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.07)',
        bounds: [
          [53.017, -2.221233],
          [53.033, -2.162767],
        ],
      },
      {
        imageFile: 'crt_1947_d0901_06_mapsplansone969.jpg',
        label: '1947 Caldon Canal Plan No. 2 (CRT D0901.06)',
        bounds: [
          [53.024, -2.1858],
          [53.04, -2.1222],
        ],
      },
      {
        imageFile: 'crt_1947_d0901_05_mapsplansone968.jpg',
        label: '1947 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.05)',
        bounds: [
          [53.017, -2.221126],
          [53.033, -2.162874],
        ],
      },
      {
        imageFile: 'crt_1948_d0901_04_mapsplansone967.jpg',
        label: '1948 Caldon Canal Plan No. 2 (CRT D0901.04)',
        bounds: [
          [53.024, -2.185674],
          [53.04, -2.122326],
        ],
      },
      {
        imageFile: 'crt_1948_d0901_03_mapsplansone966.jpg',
        label: '1948 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.03)',
        bounds: [
          [53.017, -2.22134],
          [53.033, -2.16266],
        ],
      },
      {
        imageFile: 'crt_1949_d0901_02_caldon_canal_subsidence_plan.jpg',
        label: '1949 Caldon Canal Plan No. 2 (CRT D0901.02)',
        bounds: [
          [53.024, -2.185301],
          [53.04, -2.122699],
        ],
      },
      {
        imageFile: 'crt_1949_d0901_01_mapsplansone964.jpg',
        label: '1949 Main Canal Grange & Etruria Plan No. 1 (CRT D0901.01)',
        bounds: [
          [53.017, -2.221448],
          [53.033, -2.162552],
        ],
      },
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
    id: 'bl-osd-346-stoke-1836',
    label: '1836 Ordnance Survey Drawing (BL OSD 346 Stoke)',
    shortLabel: '1836 Pre-OS Drawing (OSD 346)',
    era: '1836',
    description:
      'Original 1836 British Library Ordnance Survey manuscript drawing (OSD 346 Stoke) showing pre-railway Bucknall, Leek Road, and the Caldon Canal before the 1874 6-inch survey.',
    attribution:
      'Pre-OS Drawing: <a href="https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Stoke_(OSD_346).jpg" target="_blank" rel="noopener noreferrer">British Library / Wikimedia Commons<span class="sr-only"> (opens in new tab)</span></a> (OSD 346, Public Domain)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'ivy-house-bucknall-1848',
    label: '1848 Ivy House & Bucknall Corridor Plan',
    shortLabel: '1848 Ivy House & Bucknall Plan',
    era: '1848',
    description:
      'Mid-19th-century pre-OS corridor plan of Ivy House, Hanley, and Bucknall showing the Caldon Canal, Leek Road, and open valley meadows before Edwardian terrace development.',
    attribution:
      'Archival Plan: <a href="https://www.thepotteries.org/maps/ivy_house.htm" target="_blank" rel="noopener noreferrer">ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1848 Ivy House Map)',
    maxZoom: 19,
    maxNativeZoom: 17,
  },
  {
    id: 'nls-6inch',
    label: 'OS 6-inch 2nd Ed. (1888–1913)',
    shortLabel: 'OS 6-inch (1888–1913)',
    era: '1888–1913',
    description:
      'Ordnance Survey Six-inch to the mile County Series via National Library of Scotland open tiles (stitched local corridor plate offline).',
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
      'First Edition Ordnance Survey Six-inch Staffordshire sheet (Staffs XII.SW) showing Bucknall, Abbey Hulton, and Leek Road before Edwardian terrace housing along the valley.',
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
      'Large-scale 1:2,500 Ordnance Survey County Series (Staffs XII.14) depicting plot 610 (1.407 acres), the Biddulph Valley Railway, and Signal Post along Leek Road in the Bucknall valley.',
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
    id: 'nls-1inch-revised-colour',
    label: 'OS One-Inch Revised Coloured Hills (1898–1904)',
    shortLabel: 'OS 1-inch Coloured (1898–1904)',
    era: '1898–1904',
    description:
      'Ordnance Survey One-Inch Revised New Series with coloured hill shading showing the Trent valley ridge and Potteries roads.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/1inch_revised/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS One-Inch Revised Coloured Hills, 1898–1904)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-bartholomew-halfinch',
    label: 'Bartholomew Half-Inch Relief (1897–1907)',
    shortLabel: 'Bartholomew ½-inch (1897–1907)',
    era: '1897–1907',
    description:
      'John Bartholomew & Son Half-Inch to the Mile layer-coloured relief map depicting Victorian North Staffordshire valleys, turnpikes, and railways.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/bartholomew_great_britain/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (Bartholomew Half-Inch, 1897–1907)',
    maxZoom: 18,
    maxNativeZoom: 15,
  },
  {
    id: 'nls-popular-1919',
    label: 'OS One-Inch Popular Edition (1919–1926)',
    shortLabel: 'OS Popular (1919–1926)',
    era: '1919–1926',
    description:
      'Interwar Ordnance Survey One-Inch Popular Edition (England & Wales) capturing Edwardian Leek Road housing and Bucknall Hospital before the 1927–1939 Abbey Hulton council estate.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/popular-england/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS One-Inch Popular, 1919–1926)',
    maxZoom: 17,
    maxNativeZoom: 15,
  },
  {
    id: 'nls-land-use-1930s',
    label: '1930s Land Utilisation Survey (L. Dudley Stamp)',
    shortLabel: '1930s Land Use',
    era: '1930s',
    description:
      'Colour-coded 1930s Land Utilisation Survey of Britain showing urban housing, industrial workings, meadows, and pasture across Hanley, Leek Road, Birches Head, and the River Trent valley.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/land_uti_eng/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (Land Utilisation Survey, 1930s)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-25k',
    label: 'OS 1:25,000 First Series Colour (1937–1961)',
    shortLabel: 'OS 1:25k Colour (1937–1961)',
    era: '1937–1961',
    description:
      'Coloured interwar and post-war Ordnance Survey 1:25,000 Provisional / First Series (sheets SJ 84 & SJ 94) showing Leek Road, Bucknall Park, and the Caldon Canal.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/25000/{z}/{x}/{y}.png',
    tms: true,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 1:25,000, 1937–1961)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-newpopular-1945',
    label: 'OS One-Inch New Popular Edition (1945–1947)',
    shortLabel: 'OS New Popular (1945–1947)',
    era: '1945–1947',
    description:
      'Post-war Ordnance Survey One-Inch New Popular Edition (Sheet 110) showing the completed Abbey Hulton estate, classified road numbers (A.5008, B.5049), and early National Grid overprint.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/newpopular/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS One-Inch New Popular, 1945–1947)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-natgrid-10k',
    label: 'OS 1:10,560 National Grid (1949–1969)',
    shortLabel: 'OS 1:10,560 Nat. Grid (1949–1969)',
    era: '1949–1969',
    description:
      'Post-war Ordnance Survey Six-inch National Grid series (sheets SJ84NE & SJ94NW) showing Leek Road, Heath House Lane, and Bucknall Park across the Bucknall valley.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/os/britain10knatgrid/{z}/{x}/{y}.png',
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 1:10,560 National Grid, 1949–1969)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'nls-natgrid-1250',
    label: 'OS 1:1,250 National Grid House Plots (1944–1972)',
    shortLabel: 'OS 1:1,250 Plots (1944–1972)',
    era: '1944–1972',
    description:
      'Large-scale 1:1,250 Ordnance Survey National Grid town plans (SJ8947) resolving individual post-war Leek Road house plots and numbers up to zoom level 20.',
    url: 'https://geo.nls.uk/mapdata3/os/1250_A_2/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> (OS 1:1,250 National Grid, 1944–1972)',
    maxZoom: 20,
    maxNativeZoom: 20,
  },
  {
    id: 'nls-bgs-sheet123',
    label: 'Historic BGS Sheet 123 Geology (Stoke-upon-Trent)',
    shortLabel: 'BGS Sheet 123 Geology',
    era: '1902–1924',
    description:
      'Historic British Geological Survey One-Inch Sheet 123 (Stoke-upon-Trent) via NLS open tiles marking coal seams, marl workings, geological dip angles, faults, and River Trent alluvium beneath the corridor.',
    url: 'https://mapseries-tilesets.s3.amazonaws.com/geological/oneincheng/{z}/{x}/{y}.png',
    tms: false,
    attribution:
      'Historic Map: <a href="https://maps.nls.uk/" target="_blank" rel="noopener noreferrer">National Library of Scotland<span class="sr-only"> (opens in new tab)</span></a> / British Geological Survey (Sheet 123)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1906-sheet123-solid',
    label: '1906 BGS 1-inch Sheet 123 Solid Geology (Stoke-upon-Trent)',
    shortLabel: '1906 BGS Sheet 123 (Solid)',
    era: '1906',
    description:
      'British Geological Survey One-Inch Sheet 123 Solid Edition (1906, Scan 1003264) charting the North Staffordshire Coalfield strata, coal seams, and structural faults across Stoke-on-Trent.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=1003264" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (Sheet 123 Solid, 1906, OGL v3.0)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1924-sheet123-drift',
    label: '1924 BGS 1-inch Sheet 123 Drift Geology (Stoke-upon-Trent)',
    shortLabel: '1924 BGS Sheet 123 (Drift)',
    era: '1924',
    description:
      'British Geological Survey One-Inch Sheet 123 Drift Edition (1924, Scan 1004042) shading glacial sand, gravel, boulder clay, and River Trent valley alluvium across the Potteries.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=1004042" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (Sheet 123 Drift, 1924, OGL v3.0)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1961-sj84ne',
    label: '1961 BGS 1:10,560 Sheet SJ84NE (3 Editions: Solid & Drift)',
    shortLabel: '1961 BGS SJ84NE (3 Sheets)',
    era: '1961',
    description:
      'Three-edition 1961 British Geological Survey Six-Inch sheet SJ84NE (Solid & Drift, Solid, and Drift) detailing coal seam outcrops, faults, and Trent alluvium across Hanley, Northwood, and Bucknall.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13588608" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (SJ84NE, 1961, OGL v3.0)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1975-sj84ne',
    label: '1975 BGS 1:10,000 Sheet SJ84NE (Solid & Drift)',
    shortLabel: '1975 BGS SJ84NE',
    era: '1975',
    description:
      '1975 metric British Geological Survey 1:10,000 Solid & Drift sheet SJ84NE (Scan 13727525) documenting post-clearance Hanley, Northwood, and Bucknall geology.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13727525" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (SJ84NE, 1975, OGL v3.0)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1979-sj94nw',
    label: '1979 BGS 1:10,000 Sheet SJ94NW (Bucknall & Abbey Hulton)',
    shortLabel: '1979 BGS SJ94NW',
    era: '1979',
    description:
      '1979 British Geological Survey 1:10,000 Solid & Drift sheet SJ94NW (Scan 13588412) covering Bucknall Village, Abbey Hulton, Ash Hall, and Ubberley east of Leek Road.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13588412" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (SJ94NW, 1979, OGL v3.0)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'bgs-1991-sj84ne',
    label: '1991 BGS 1:10,000 Sheet SJ84NE (Coalfield Revision)',
    shortLabel: '1991 BGS SJ84NE',
    era: '1991',
    description:
      '1991 British Geological Survey 1:10,000 coalfield revision sheet SJ84NE (Scan 13728510) detailing made ground, recorded mine shafts, and coal seams across Hanley, Northwood, and Bucknall.',
    attribution:
      'Geology Sheet: <a href="https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13728510" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> (SJ84NE, 1991, OGL v3.0)',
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
  {
    id: 'crt-caldon-strip-1890',
    label: '1890–1947 Caldon Canal Strip Plans (BW109/1/2/6, 3 Sheets)',
    shortLabel: 'Caldon Strip Plans (1890–1947)',
    era: '1890–1947',
    description:
      'Three-sheet Canal & River Trust engineering strip plan series (BW109/1/2/6) tracing the Caldon Branch from Shelton and Hanley through Ivy House, Bucknall, and Milton.',
    attribution:
      'Canal Plan: <a href="https://collections.canalrivertrust.org.uk/bw109.1.2.6" target="_blank" rel="noopener noreferrer">Canal &amp; River Trust Collections<span class="sr-only"> (opens in new tab)</span></a> (BW109/1/2/6)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'crt-fowler-caldon-1932',
    label: '1932 Fowler Caldon Canal Survey (BW109/1/2/5, 2 Sheets)',
    shortLabel: '1932 Fowler Canal Survey',
    era: '1932',
    description:
      'Two-sheet 1932 Fowler engineering survey of the Caldon Canal (BW109/1/2/5 Sheets 1 & 8) documenting locks, bridges, and waterside wharves between Etruria and Milton. Note: Sheets 2–7 are not digitized in the CRT online archive, leaving an ~890m gap across the Bucknall valley along Leek Road (use the 1890–1947 Caldon Strip Plans Sheet 2 for the intervening Bucknall reach).',
    attribution:
      'Canal Survey: <a href="https://collections.canalrivertrust.org.uk/bw109.1.2.5" target="_blank" rel="noopener noreferrer">Canal &amp; River Trust Collections<span class="sr-only"> (opens in new tab)</span></a> (BW109/1/2/5)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'crt-cauldon-bridge-1900',
    label: 'c.1900 Cauldon Bridge Cross-Section (CRT D4099/1)',
    shortLabel: 'c.1900 Cauldon Bridge Elevation',
    era: 'c.1900',
    description:
      'Archival engineering cross-section elevation of Cauldon Bridge on the Caldon Canal (CRT D4099/1), anchored in true 3.35:1 aspect proportion at the bridge crossing near Ivy House (not a plan-view map).',
    attribution:
      'Bridge Drawing: <a href="https://collections.canalrivertrust.org.uk/d4099.1" target="_blank" rel="noopener noreferrer">Canal &amp; River Trust Collections<span class="sr-only"> (opens in new tab)</span></a> (D4099/1)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'ash-hall-os-1899',
    label: '1899 OS Map Extract — Ash Hall, Bucknall',
    shortLabel: '1899 Ash Hall OS',
    era: '1899',
    description:
      '1899 Ordnance Survey extract showing Ash Hall estate grounds and Werrington Road east of Bucknall village.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/maps/1899_ash.htm" target="_blank" rel="noopener noreferrer">Ordnance Survey / ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1899)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'ash-hall-os-1937',
    label: '1937 OS Map Extract — Ash Hall, Bucknall',
    shortLabel: '1937 Ash Hall OS',
    era: '1937',
    description:
      '1937 Ordnance Survey extract showing Ash Hall Golf Club and surrounding Bucknall fields shortly before wartime Cassel Hospital requisition.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/maps/1937_ash.htm" target="_blank" rel="noopener noreferrer">Ordnance Survey / ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1937)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'hanley-park-plans-1897',
    label: 'c.1897–1900 Hanley Park Plans (Mawson & Archival Map)',
    shortLabel: 'Hanley Park Plans (1897–1900)',
    era: 'c.1897–1900',
    description:
      'Paired late-Victorian plans of Hanley Park showing Thomas H. Mawson’s original landscape layout, lake, pavilion, and Caldon Canal frontage.',
    attribution:
      'Park Plans: <a href="https://www.flickr.com/photos/futurilla/29333544505/" target="_blank" rel="noopener noreferrer">Archival Hanley Park Plans<span class="sr-only"> (opens in new tab)</span></a> (c.1897–1900)',
    maxZoom: 19,
    maxNativeZoom: 18,
  },
  {
    id: 'bl-osd-347-cheadle-1837',
    label: '1837 BL Ordnance Survey Drawing OSD 347 (Cheadle & Eastern Bucknall)',
    shortLabel: '1837 OS Drawing (Cheadle)',
    era: '1837',
    description:
      '1837 British Library Ordnance Survey manuscript drawing (OSD 347, Cheadle) extending immediately east of the 1836 Stoke-on-Trent survey across Bucknall, Abbey Hulton, Ash Hall, and Werrington.',
    attribution:
      'Survey Drawing: <a href="https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Cheadle_(OSD_347).jpg" target="_blank" rel="noopener noreferrer">British Library / Wikimedia Commons<span class="sr-only"> (opens in new tab)</span></a> (OSD 347, 1837)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'tithe-bucknall-bagnall-1845',
    label: '1845 Bucknall & Bagnall Tithe Map (Past Track 42601)',
    shortLabel: '1845 Bucknall Tithe',
    era: '1845',
    description:
      '1845 tithe commutation map of Bucknall and Bagnall showing pre-terrace field enclosures, farmsteads, and the Leek Road turnpike corridor.',
    attribution:
      'Tithe Map: <a href="https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=42601" target="_blank" rel="noopener noreferrer">Staffordshire Past Track<span class="sr-only"> (opens in new tab)</span></a> (42601, 1845)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'tithe-botteslow-1849',
    label: '1849 Botteslow Tithe Map (Past Track 42602)',
    shortLabel: '1849 Botteslow Tithe',
    era: '1849',
    description:
      '1849 Botteslow township tithe map detailing the River Trent meadows, Caldon Canal reach, and lower Leek Road plots prior to Victorian housing expansion.',
    attribution:
      'Tithe Map: <a href="https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=42602" target="_blank" rel="noopener noreferrer">Staffordshire Past Track<span class="sr-only"> (opens in new tab)</span></a> (42602, 1849)',
    maxZoom: 18,
    maxNativeZoom: 16,
  },
  {
    id: 'os-milton-caldon-1890',
    label: '1890 OS Map Overview — Milton & Caldon Canal',
    shortLabel: '1890 Milton OS',
    era: '1890',
    description:
      '1890 Ordnance Survey map extract covering Milton village, Foxley, the Caldon Canal wharf, and the Biddulph Valley railway junction.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/" target="_blank" rel="noopener noreferrer">Ordnance Survey / ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1890)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'os-natgrid-abbey-hulton-1967',
    label: '1967 OS National Grid Map — Abbey Hulton',
    shortLabel: '1967 Abbey Hulton NG',
    era: '1967',
    description:
      '1967 Ordnance Survey National Grid plan showing the post-war Abbey Hulton estate, Leek Road, and Hulton Abbey site after interwar municipal expansion.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/" target="_blank" rel="noopener noreferrer">Ordnance Survey / ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1967)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'os-1883-staffordshire-012sw',
    label: '1883 OS Six-Inch Sheet XII.SW — Bucknall, Hanley & Milton',
    shortLabel: '1883 OS Staffs XII.SW',
    era: '1883',
    description:
      'High-resolution 1883 Ordnance Survey six-inch Staffordshire Sheet XII.SW showing Bucknall village, St Mary the Virgin, Hanley, Milton, and the North Staffordshire Railway lines.',
    attribution:
      'Ordnance Survey / <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">Wikimedia Commons<span class="sr-only"> (opens in new tab)</span></a> (1883)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'northwood-park-1898',
    label: '1898 OS Map Extract — Northwood Park & Keelings Road',
    shortLabel: '1898 Northwood Park',
    era: '1898',
    description:
      '1898 Ordnance Survey extract showing Northwood Park soon after opening, alongside Keelings Road, the Potteries Loop Line, and surrounding Victorian terraces.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/" target="_blank" rel="noopener noreferrer">Ordnance Survey / ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1898)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'potteries-loop-1902',
    label: '1902 Map of the Potteries Loop Line — Hanley & Etruria',
    shortLabel: '1902 Potteries Loop',
    era: '1902',
    description:
      '1902 railway corridor map tracing the North Staffordshire Railway Potteries Loop Line through Etruria, Hanley, and Bucknall Road.',
    attribution:
      'Map Extract: <a href="https://www.thepotteries.org/" target="_blank" rel="noopener noreferrer">ThePotteries.org<span class="sr-only"> (opens in new tab)</span></a> (1902)',
    maxZoom: 18,
    maxNativeZoom: 17,
  },
  {
    id: 'crt-caldon-subsidence-1941-1949',
    label: '1941–1949 CRT Caldon & Main Canal Subsidence Plans (18 Sheets)',
    shortLabel: '1941–49 CRT Subsidence',
    era: '1941–1949',
    description:
      'Eighteen annual Canal & River Trust coal-mining subsidence engineering plans (D0901.01–18, 1941–1949) tracking deep-seam ground movement along the Caldon Canal and Etruria corridor.',
    attribution:
      'Canal & River Trust Archive <a href="https://collections.canalrivertrust.org.uk/" target="_blank" rel="noopener noreferrer">D0901.01–18<span class="sr-only"> (opens in new tab)</span></a> (1941–1949)',
    maxZoom: 18,
    maxNativeZoom: 17,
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
    legendColor: ARCHIVAL_PALETTE.potteriesBrick,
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
  {
    id: 'ea-lidar-dtm-1m-hillshade',
    label: 'Environment Agency 1m LiDAR DTM Hillshade',
    shortLabel: 'Ground Relief (1m Terrain)',
    description:
      'Environment Agency 1-metre bare-earth Digital Terrain Model (DTM) hillshade revealing the River Trent channel, Biddulph Valley Railway embankment, and Caldon Canal cutting.',
    wmsUrl:
      'https://environment.data.gov.uk/spatialdata/lidar-composite-digital-terrain-model-dtm-1m/wms',
    layers: 'Lidar_Composite_Hillshade_DTM_1m',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.forestGreen,
    defaultOpacity: 0.65,
  },
  {
    id: 'ea-lidar-dsm-1m-hillshade',
    label: 'Environment Agency 1m LiDAR DSM Hillshade (Roofs & Trees)',
    shortLabel: 'Rooftop & Tree Relief (1m Surface)',
    description:
      'Environment Agency 1-metre Digital Surface Model (DSM) hillshade showing Leek Road terrace rooflines, garden walls, chimneys, and Bucknall valley tree canopy.',
    wmsUrl:
      'https://environment.data.gov.uk/spatialdata/lidar-composite-digital-surface-model-last-return-dsm-1m/wms',
    layers: 'Lidar_Composite_Hillshade_LZ_DSM_1m',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.forestGreen,
    defaultOpacity: 0.6,
  },
  {
    id: 'ea-flood-zones-2-3',
    label: 'Environment Agency River Flood Zones (Zones 2 & 3)',
    shortLabel: 'River Flood Zones (2 & 3)',
    description:
      'Environment Agency Flood Map for Planning showing River Trent Flood Zones 2 and 3 along the Bucknall valley floor beside Leek Road.',
    wmsUrl: 'https://environment.data.gov.uk/spatialdata/flood-map-for-planning-flood-zones/wms',
    layers: 'Flood_Zones_2_3_Rivers_and_Sea',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: ARCHIVAL_PALETTE.blueBrick,
    defaultOpacity: 0.55,
  },
  {
    id: 'ea-surface-water-1in100',
    label: 'Environment Agency Surface Water Flood Risk (1-in-100 & 1-in-1000)',
    shortLabel: 'Surface Water Flood Risk',
    description:
      'Environment Agency spatial planning surface-water runoff extents (1-in-100 and 1-in-1000 annual probability) along Leek Road and Bucknall New Road.',
    wmsUrl: 'https://environment.data.gov.uk/spatialdata/fmfp-surface_water-extents/wms',
    layers: 'Surface_Water_Spatial_Planning_1in100_1in1000',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.canalTeal,
    defaultOpacity: 0.55,
  },
  {
    id: 'bgs-borehole-records',
    label: 'British Geological Survey Onshore Borehole Records',
    shortLabel: 'Live Borehole Survey Dots',
    description:
      'Live British Geological Survey GeoIndex onshore borehole record markers across the Bucknall and Trent valley corridor.',
    wmsUrl: 'https://map.bgs.ac.uk/arcgis/services/GeoIndex_Onshore/boreholes/MapServer/WmsServer',
    layers: 'Borehole.records',
    version: '1.3.0',
    attribution:
      'Contains <a href="https://www.bgs.ac.uk/" target="_blank" rel="noopener noreferrer">British Geological Survey<span class="sr-only"> (opens in new tab)</span></a> materials &copy; UKRI (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.miningEarth,
    defaultOpacity: 0.85,
  },
  {
    id: 'ea-historic-landfill',
    label: 'Environment Agency Historic Landfill Sites',
    shortLabel: 'Historic Landfill Sites',
    description:
      'Environment Agency authorised historic landfill boundaries across the Bucknall, Botteslow, and Hanley valley floor (including former colliery and municipal tipping grounds).',
    wmsUrl: 'https://environment.data.gov.uk/spatialdata/historic-landfill/wms',
    layers: 'Historic_Landfill_Sites',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.miningEarth,
    defaultOpacity: 0.6,
  },
  {
    id: 'ea-statutory-main-river',
    label: 'Environment Agency Statutory Main River Map',
    shortLabel: 'Statutory Main River (Trent)',
    description:
      'Environment Agency Statutory Main River Map delineating the designated River Trent channel and tributaries through the Bucknall valley.',
    wmsUrl: 'https://environment.data.gov.uk/spatialdata/statutory-main-river-map/wms',
    layers: 'Statutory_Main_River_Map',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: ARCHIVAL_PALETTE.blueBrick,
    defaultOpacity: 0.85,
  },
  {
    id: 'ea-spatial-flood-defences',
    label: 'Environment Agency Spatial Flood Defences',
    shortLabel: 'Flood Defences (EA)',
    description:
      'Environment Agency Spatial Flood Defences (with standardised attributes) mapping engineered embankments, walls, and culvert assets along the River Trent.',
    wmsUrl:
      'https://environment.data.gov.uk/spatialdata/spatial-flood-defences-including-standardised-attributes/wms',
    layers: 'Spatial_Flood_Defences_Including_Standardised_Attributes',
    version: '1.3.0',
    attribution:
      '&copy; <a href="https://www.data.gov.uk/" target="_blank" rel="noopener noreferrer">Environment Agency<span class="sr-only"> (opens in new tab)</span></a> copyright and/or database right (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.canalTeal,
    defaultOpacity: 0.8,
  },
];

export const ARCGIS_GEOJSON_OVERLAYS: readonly ArcGisGeoJsonOverlay[] = [
  {
    id: 'coal-authority-dev-high-risk',
    label: 'Coal Authority Development High Risk Area (Live Vector)',
    shortLabel: 'Coal Mining High Risk Zones',
    description:
      'Live Coal Authority Development High Risk Area polygons showing recorded shallow coal mining and mine-entry risk zones across the Leek Road and Bucknall valley corridor.',
    attribution:
      'Contains <a href="https://www.gov.uk/government/organisations/the-coal-authority" target="_blank" rel="noopener noreferrer">Mining Remediation Authority / Coal Authority<span class="sr-only"> (opens in new tab)</span></a> data &copy; Crown copyright (OGL v3.0)',
    legendColor: ARCHIVAL_PALETTE.potteriesBrick,
    sublayers: [
      {
        label: 'Development High Risk Area',
        featureServerUrl:
          'https://services-eu1.arcgis.com/Qn4lKcPDVHNivEyr/arcgis/rest/services/DevelopmentHighRiskArea/FeatureServer/0',
        color: ARCHIVAL_PALETTE.potteriesBrick,
        fillOpacity: 0.24,
        outFields: 'FID,FEATURE_TY,HYPERLINK',
        simplifyGeometry: true,
      },
    ],
  },
  {
    id: 'historic-england-nhle',
    label: 'Historic England National Heritage List (Live Vector)',
    shortLabel: 'Listed Buildings & Scheduled Sites (Live)',
    description:
      'Live Historic England National Heritage List for England (NHLE) features: Listed Buildings, Scheduled Monuments (including Hulton Abbey), and Registered Parks & Gardens (including Hanley Park).',
    attribution:
      '&copy; <a href="https://historicengland.org.uk/listing/the-list/" target="_blank" rel="noopener noreferrer">Historic England<span class="sr-only"> (opens in new tab)</span></a> (NHLE v02, OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.heritagePurple,
    sublayers: [
      {
        label: 'Listed Building',
        featureServerUrl:
          'https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/0',
        color: MAP_DOMAIN_ACCENTS.heritagePurple,
        fillOpacity: 0.75,
        outFields: 'OBJECTID,Name,Grade,ListEntry,hyperlink',
      },
      {
        label: 'Scheduled Monument',
        featureServerUrl:
          'https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/6',
        color: ARCHIVAL_PALETTE.brassGold,
        fillOpacity: 0.28,
        outFields: 'OBJECTID,Name,ListEntry,hyperlink',
        simplifyGeometry: true,
      },
      {
        label: 'Registered Park & Garden',
        featureServerUrl:
          'https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/7',
        color: MAP_DOMAIN_ACCENTS.forestGreen,
        fillOpacity: 0.22,
        outFields: 'OBJECTID,Name,Grade,ListEntry,hyperlink',
        simplifyGeometry: true,
      },
    ],
  },
  {
    id: 'historic-england-conservation-areas',
    label: 'Historic England Conservation Areas (Live Vector)',
    shortLabel: 'Conservation Areas (Live)',
    description:
      'Live Historic England Conservation Area boundaries across Stoke-on-Trent, including the Caldon Canal, Hanley Park, City Centre, and Trent & Mersey Canal conservation corridors.',
    attribution:
      '&copy; <a href="https://historicengland.org.uk/listing/the-list/" target="_blank" rel="noopener noreferrer">Historic England<span class="sr-only"> (opens in new tab)</span></a> Conservation Areas (OGL v3.0)',
    legendColor: MAP_DOMAIN_ACCENTS.forestGreen,
    sublayers: [
      {
        label: 'Conservation Area',
        featureServerUrl:
          'https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/Conservation_Areas/FeatureServer/0',
        color: MAP_DOMAIN_ACCENTS.forestGreen,
        fillOpacity: 0.2,
        outFields: 'OBJECTID,NAME,DATE_OF_DE,LPA',
        simplifyGeometry: true,
      },
    ],
  },
  {
    id: 'historic-england-heritage-at-risk-2026',
    label: 'Historic England Heritage at Risk Register 2026 (Live Vector)',
    shortLabel: 'Heritage at Risk 2026 (Live)',
    description:
      'Live Historic England Heritage at Risk Register 2026 points highlighting monitored sites along the corridor including Hulton Abbey, the Caldon Canal, and Bethesda Methodist Chapel.',
    attribution:
      '&copy; <a href="https://historicengland.org.uk/advice/heritage-at-risk/" target="_blank" rel="noopener noreferrer">Historic England<span class="sr-only"> (opens in new tab)</span></a> Heritage at Risk Register 2026 (OGL v3.0)',
    legendColor: ARCHIVAL_PALETTE.brassGold,
    sublayers: [
      {
        label: 'Heritage at Risk (2026)',
        featureServerUrl:
          'https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/Historic%20England%20Heritage%20at%20Risk%20Register%202026%20points/FeatureServer/0',
        color: ARCHIVAL_PALETTE.brassGold,
        fillOpacity: 0.88,
        outFields: 'OBJECTID,EntryName,List_Entry,HeritageCa,URL',
      },
    ],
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
    color: ARCHIVAL_PALETTE.potteriesBrick,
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
    color: '#8BA4B8',
    coordinates: [
      [53.027, -2.15236],
      [53.0277, -2.15172],
    ],
  },
];

type RawMapLandmark = Omit<
  MapLandmark,
  'shortTitle' | 'lat' | 'lon' | 'imageFile' | 'secondaryImageFiles' | 'gridRef' | 'gridSquare'
>;

const RAW_MAP_LANDMARKS: readonly RawMapLandmark[] = [
  {
    id: '962-leek-road',
    title: '962 Leek Road / Trent Terrace (ST1 6AT)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    isTarget: true,
    era: 'c.1900–2026',
    summary:
      'Target property at bay 13 from the River Trent bridge in the 41-bay Edwardian red-brick terrace (21 southern + 20 northern bays, formerly Trent Terrace until the early 1950s). Backs directly onto the former Biddulph Valley mineral railway within the Stoke-on-Trent AQMA (entity 35060) and the 69-borehole Bucknall BGS onshore corridor.',
    sourceIds: [
      'osm_terrace',
      'epc_962',
      'property_964_listing',
      'stoke_archives_renumbering',
      'nls_os_maps',
      'planning_stoke_aqma_35060',
      'planning_962_title_boundary_12045481873',
      'planning_962_flood_risk_zone_65366123',
      'planning_962_ward_805455',
      'bgs_boreholes_1971_cromer',
    ],
  },
  {
    id: 'bucknall-northwood-station',
    title: 'Bucknall & Northwood Railway Station',
    category: 'Core Landmark',
    isCoreLandmark: true,
    era: '1864–1962 / 2021',
    summary:
      'North Staffordshire Railway station on the Biddulph Valley branch line immediately east of Leek Road in Bucknall. Opened to minerals in 1859–60, passengers in 1864, served nearby Bucknall Saw Mills private sidings (1956 Official Hand-Book of Stations), closed to passengers in 1956, and was proposed as a bus-rail interchange in the 20 July 2021 Westminster Hall Stoke-to-Leek rail reopening debate.',
    sourceIds: [
      'ukla_1854_nsr_branches',
      'ukla_1866_longton_adderley_green_bucknall',
      'ukla_1872_longton_adderley_green_bucknall',
      'ukla_1894_railway_transfer',
      'yhl_po_pb_1854_p10',
      'yhl_po_pb_1854_c12',
      'yhc_cl_pb_1854_22_43',
      'tna_bt41_786_4249',
      'tna_bt41_892_5328',
      'tna_mt6_28_30',
      'tna_mt6_28_41',
      'tna_mt6_31_2',
      'tna_mt6_49_1',
      'tna_mt6_457_16',
      'tna_rail1053_62_94',
      'tna_rail532_46',
      'tna_rail532_47',
      'tna_rail1057_3039',
      'tna_an155_182',
      'tna_an155_334',
      'london_gazette_1853_biddulph_21496',
      'london_gazette_1903_railway_27619',
      'ia_handbook_stations_1956',
      'hansard_2021_stoke_leek_rail',
      'commons_brooksbank_1962',
      'commons_geograph_1797404',
      'commons_geograph_1810541',
      'pasttrack_35675',
      'pasttrack_38374',
      'sro_d997_maps_23',
      'tna_mt6_1035_3_botteslow_junction_1901',
      'sro_d5569_1_5_sutherland_lagbr_conveyance_1894',
      'london_gazette_23799_botteslow_tramway_bridge_1871',
      'tna_w86_mt54_70_pet_1896',
      'hansard_w86_1923_pet_tramways',
    ],
  },
  {
    id: 'bucknall-saw-mills-gas-depot',
    title: 'Bucknall Saw Mills / H.M. Cylinder Depot (1916–1920)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    era: '1916–1981',
    summary:
      'Site along Abbey Road / Leek Road in Bucknall contracted for WWI poison-gas cylinder processing from 1916 and nationalised in July 1917 (Staffs RO D4452/2/3/1/1) as H.M. Cylinder Depot. An all-female processing workforce handled 650,000+ cylinders (Pringle et al. 2026; 459 escape incidents in HMSO Vol. 11; Dr Frank Shufflebotham 1920 oxygen wards; on-site Ambulance Station led by Matron Ellen Payne M.B.E.). Served by private rail sidings (1956 Handbook of Stations); deeds D4452/2/3/1/4–19 record conveyances through 1970 and liquidation in 1980–81. Unresolved location conflict: Pringle et al. (2026) OS Staffordshire XII.14 (1924) mapping and Past Track 35675 (SD1480/195-18, Sept 1963) place a Bucknall Saw Mill with travelling crane immediately behind Bucknall Station (~600 m south-west of this pin), so the exact footprint of the 1917 depot vs. later Leek Road sawmill parcels remains under review pending original D4452/2/3/1/1 lease-plan and XII.14 sheet inspection.',
    sourceIds: [
      'bjmh_pringle_2026_cylinder_depot',
      'pasttrack_35675',
      'rsm_shufflebotham_1920_gas_wards',
      'tna_wo142_253',
      'tna_mun5_383_1600_14',
      'ia_builder_1920_cylinder_depot',
      'tna_d4452_1_1',
      'tna_d4452_1_3',
      'tna_d4452_1_4',
      'tna_d4452_1_5',
      'tna_d4452_1_6',
      'tna_d4452_1_7',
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
      'tna_d4452_1_2',
      'ia_the_builder_1919_v117_cylinder_depot',
      'ia_electrical_journal_1919_v83_cylinder_depot',
      'ia_the_engineer_1920_v129_cylinder_depot',
    ],
  },
  {
    id: 'finney-gardens',
    title: 'Finney Gardens (Bucknall Park)',
    category: 'Core Landmark',
    isCoreLandmark: true,
    era: '1845–1964',
    summary:
      'Originally "Sandy Finney" and "Big Finney" tithe plots (1845), developed by Theophilus Cartlidge into 16-acre pleasure grounds hosting 1877 brass band contests, Price’s 1879 cash-prize handicap, Allbut & Daniel’s ~1,000-visitor 1891–92 gala, A. Barker’s 1893 nursery, Len Hurst vs F. E. Bacon’s 1899 10-mile race (1,500 spectators), and later Bucknall Park directly east of Leek Road.',
    sourceIds: [
      'thepotteries_hanley_bucknall',
      'musical_times_1877_finney',
      'the_builder_1899_finney',
      'stoke_annual_report_1935',
      'ia_ny_clipper_1882_finney_handicap_1879',
      'ia_british_lithographer_1891_finney_gala',
      'ia_gardeners_chronicle_1893_v13_finney',
      'ia_gardeners_chronicle_1893_v14_finney',
      'ia_ny_clipper_1899_finney_hurst_bacon',
    ],
  },
  {
    id: 'hanley-bucknall-colliery',
    title: 'Hanley & Bucknall Colliery (Fellbrook Shafts)',
    category: 'Geology & Mining',
    isCoreLandmark: true,
    era: '1867–1932',
    summary:
      'Major North Staffordshire colliery complex east/north-east of Leek Road in Bucknall working the Pennine Middle Coal Measures. Documented from 1867 incorporation (TNA BT 31/1376/3816) through the 1869 House of Commons Return, BT 31/BT 34 corporate & Central Colliery files (1874–1932), Chancery proceedings (PL 31/398/1; PL 31/375/3), The Mining Journal (1885), the 1892 Alcock lease opinion (SD4842/42/72), and 2026 Mining Remediation Authority shaft layers.',
    sourceIds: [
      'pasttrack_38825',
      'tna_bt31_1376_3816',
      'tna_bt31_1645_5692',
      'tna_bt31_13871_121423',
      'sro_d3272_1_21_2_67',
      'sro_d3272_5_20_2_53',
      'sro_d3272_5_20_2_54',
      'london_gazette_1878_blakelow_petition',
      'london_gazette_1878_blakelow_order',
      'london_gazette_1904_blakelow_strikeoff',
      'london_gazette_1904_blakelow_dissolution',
      'london_gazette_1916_colliery_strikeoff',
      'tna_ho45_3505',
      'tna_coal80_1268_1',
      'tna_coal80_11_1',
      'sro_d4452_1_19_2_1',
      'sro_d4452_1_19_1_7',
      'sro_d4452_1_19_1_10',
      'sca_sd4842_11_1_149',
      'tna_coal36_634',
      'tna_coal34_1497',
      'tna_coal77_4823',
      'tna_coal77_4824',
      'tna_coal80_1489_1',
      'tna_coal80_687_1',
      'tna_j90_556',
      'sro_d1798_684_26_4',
      'cheshire_ddx426_21',
      'sro_d1798_684_26_7',
      'sro_d1798_684_26_5',
      'sro_d4452_10_1_1',
      'london_gazette_1846_colliery_20647',
      'london_gazette_1869_colliery_23500',
      'london_gazette_1949_colliery_38763',
      'london_gazette_1953_colliery_39928',
      'london_gazette_1955_colliery_40662',
      'london_gazette_1966_railway_44132',
      'ia_geological_survey_1905_north_staffs',
      'potteries_adderley_green_colliery_1925',
      'commons_geograph_331953',
      'commons_geograph_4769094',
      'commons_geograph_4769080',
      'commons_geograph_4068718',
      'commons_geograph_4068716',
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
      'sro_d997_maps_23',
      'tna_bt31_2554_13299_hanley_bucknall_coal',
      'tna_bt34_251_14734_hanley_colliery_liquidator',
      'lancs_ddx1219_1_33_hanley_colliery_brickworks_1890',
      'sro_d3272_5_20_2_51_bucknall_coal_lease_1870',
      'ia_hunt_mineral_statistics_1868',
      'ia_hunt_mineral_statistics_1874',
      'london_gazette_24175_hanley_bucknall_coal_1875',
      'london_gazette_25092_hanley_bucknall_lancaster_1882',
      'hansard_1842_07_21_vol65_c433_hanley_collieries',
      'bgs_w88_mra_2716_hanley_bucknall',
      'bgs_w88_mra_wm789_bucknall',
      'bgs_w88_mra_13412_bucknall',
    ],
  },
  {
    id: 'cauldon-canal',
    title: 'Caldon (Cauldon) Canal — Hanley / Bucknall Reach',
    category: 'Core Landmark',
    isCoreLandmark: true,
    era: '1777–2026',
    summary:
      'Historic Trent & Mersey branch canal running parallel to the Leek Road industrial corridor through Hanley, Northwood, and Bucknall, documented in Staffs RO D3191/1/2 (early 19th-century plan) and TNA COU 1/231 (1963–1964 closure and preservation file).',
    sourceIds: [
      'sro_d3191_1_2',
      'tna_cou1_231',
      'vch_staffs_vol8',
      'thepotteries_goodwin',
      'crt_bw192_3_2_1_5_16',
      'crt_bw192_3_2_1_5_1',
      'crt_bw200_1_18_12',
      'crt_bw200_1_52_1_43',
      'crt_mor_2_19',
      'crt_d4099_3',
      'crt_d4099_2',
      'crt_bw109_1_2_6',
      'crt_d0901_02',
      'crt_d0901_04',
      'crt_d0901_06',
      'crt_d0901_08',
      'crt_d0901_10',
      'crt_d0901_12',
      'crt_d0901_14',
      'crt_d0901_16',
      'crt_d0901_18',
      'bfa_epw042665',
      'bfa_epw042670',
      'bfa_epw042668',
      'bfa_epw058276',
      'bfa_epw058281',
      'bfa_epw036111',
      'bfa_epw028008',
      'sro_4974_b_4_39_caldon_dane_feeder',
      'wyas_c299_caldon_canal_1960_64',
      'hansard_1963_03_27_caldon_canal_closure',
      'hansard_1968_07_22_transport_bill_caldon_lords',
      'london_gazette_45253_caldon_abstraction_1970',
      'tna_bt31_30923_12663_nst_co_ltd_1878',
      'ukla_1896_c166_tramways_orders_confirmation',
      'ia_mot_tramways_return_1928_29',
    ],
  },
  // Additional geo-tagged corridor photographs & architecture pins from imageManifest.json
  {
    id: 'bentley-1964-front',
    title: 'Bert Bentley Survey: Trent Terrace Front (1964)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley street photograph looking south along Leek Road from Heath House Lane, capturing the full Edwardian red-brick frontage of Trent Terrace.',
    sourceIds: ['pasttrack_38889_38886'],
  },
  {
    id: 'bentley-1964-rear',
    title: 'Bert Bentley Survey: Rear Elevation & Railway (1964)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: 'October 1964',
    summary:
      'View from Heath House Lane bridge showing the rear elevations, chimney stacks, and long gardens of Trent Terrace running alongside the Biddulph Valley trackbed.',
    sourceIds: ['pasttrack_38889_38886', 'pasttrack_38886'],
  },
  {
    id: 'heath-house-1942-bomb',
    title: 'WWII Bomb Crater behind Heath House Lane (1942)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '23 August 1942',
    summary:
      'Civil defence record photograph of the 23 August 1942 WWII bomb crater behind Heath House Lane in Bucknall, just east of Leek Road.',
    sourceIds: ['pasttrack_21244'],
  },
  {
    id: 'river-trent-bridge-railway',
    title: 'River Trent Bridge & Disused Railway Crossing',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1813–2009',
    summary:
      'Bucknall Bridge crossing where Leek Road (formerly the 1813/1840 turnpike and 1900 Potteries tramway Railway No. 4 terminus at Bucknall Bridge; nearby, the A.52 Bucknall Road bridge over the Biddulph Valley railway at Bucknall and Northwood station was strengthened under a 16 July 1948 Engineering Vol. 166 p. 58 contracts notice) and the Biddulph Valley line cross the River Trent (realigned 1972; monitored by EA Station 4040 within Flood Alert 033WAF309 and Flood Warning Area 033FWF3TRENT03).',
    sourceIds: [
      'ea_flood_warning',
      'ea_station_4040',
      'ea_flood_alert_033waf309',
      'london_gazette_1972_trent_realignment',
      'london_gazette_1900_tramway',
      'ia_engineering_1948_bridge',
      'ukla_1894_railway_transfer',
      'ukla_1813_shelton_blakeley_bucknall_turnpike',
      'ukla_1857_newcastle_leek_roads_act',
      'yhl_po_pb_3_plan1840_n3_leek_road_turnpike',
      'sro_d1798_191_turnpike_tolls_1769_1827',
      'london_gazette_27318_potteries_light_railways_no8_1901',
      'sca_sd4842_35_2_hanley_sewage_1906',
      'hansard_1948_05_12_river_board_trent',
      'hansard_1957_01_22_hanley_sewage_works',
      'hansard_1957_01_22_gas_liquor_effluent',
      'hansard_1957_03_05_gas_liquor_trent',
    ],
  },
  {
    id: 'goodwin-ivy-house-foundry',
    title: 'R. Goodwin & Sons — Ivy House Foundry (est. 1883)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1883–2011',
    summary:
      'Major local employer at the south-west end of the Leek Road corridor; according to local industrial history, its first casting (20 April 1883) supplied cage guides and gig pulleys to Hanley Colliery Co.',
    sourceIds: [
      'pasttrack_38578',
      'commons_goodwin_foundry_2007',
      'thepotteries_goodwin',
      'tna_bt31_1787_6777_ivy_house_colliery',
      'tna_c16_1018_ivy_house_v_cox_1875',
      'sro_d3447_4_10_ivy_house_mill_plant_1927_36',
      'sro_d3447_6_7_ivy_house_mill_plans_1956',
      'london_gazette_24587_ivy_house_winding_up_1878',
      'london_gazette_27720_ivy_house_strike_off_1904',
    ],
  },
  {
    id: 'bucknall-flint-mill',
    title: "George Edwards' Flint Mill (River Trent Mill Race)",
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1556–1964',
    summary:
      'Water-powered flint grinding mill on the River Trent mill race near Finney Gardens. Bucknall water-mills are documented from 1556–1558 (TNA C 1/1402/86-89) and 1608 (Staffs RO D1798/H.M.ASTON/18/14), flint-mill deeds span 1846–1862 (D3272/1/9/12/1-40; D3272/1/15/2/3-5 involving Ridgway and Meakin), and business records of Geoffrey Edwards & Son survive at Stoke-on-Trent City Archives (SD 1395) alongside this c.1964 photograph.',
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
      'sro_d997_maps_23',
      'sro_d3272_5_11_1_bucknall_mill_charter_c1290',
      'sro_d3272_5_20_2_45_bucknall_mill_wayleave_1862',
      'london_gazette_40919_trent_river_board_bucknall_1956',
      'sro_d3272_1_17_4_39_hallfield_marl_lease_1865',
      'ia_pottery_gazette_v31_p846_bucknall_flint_mill_1906',
    ],
  },
  {
    id: '956-leek-road-comparable',
    title: '956 Leek Road — Comparable Mid-Terrace & Cellar',
    category: 'Terrace & Architecture',
    isCoreLandmark: false,
    era: 'c.1900 / 2026',
    summary:
      'Three doors south of No. 962 (bay 10 from the river). Verified 76.0 m² above-ground floorplan matching No. 962 EPC area, plus an 18.9 m² gross cellar and original rear outbuilding.',
    sourceIds: ['property_956_listing', 'epc_956'],
  },
  {
    id: '1018-leek-road-end-terrace',
    title: '1018 Leek Road — North End-Terrace (Bay 41)',
    category: 'Terrace & Architecture',
    isCoreLandmark: false,
    era: 'c.1900 / 2026',
    summary:
      'Northernmost bay (bay 41) of Trent Terrace with splayed north gable wall, front iron railings, and official 2025 EPC area of 81 m².',
    sourceIds: ['property_1018_listing', 'epc_1018'],
  },
  {
    id: 'mra-shallow-workings-zone',
    title: 'Mining Remediation Authority — ST1 6AT Shafts & Shallow Workings',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '2026 Official Layer',
    summary:
      'No recorded mine entry directly at No. 962, but dense shafts lie east and west, 69 BGS onshore boreholes span the Bucknall corridor (including 60 open PDF scan logs and deep colliery shafts SJ84NE13 and SJ94NW1), and Trent Terrace sits in a narrow gap between probable shallow coal workings. Toggle BGS Bedrock, Coal Seams & Artificial Ground layers above or inspect the Borehole & Heritage Reference Panel below.',
    sourceIds: [
      'pasttrack_38888',
      'coal_authority_2026',
      'bgs_geology',
      'bgs_boreholes_1971_cromer',
      'bgs_boreholes_1973_leek_rd',
      'bgs_boreholes_1974_sewer',
      'bgs_boreholes_1981_1044',
      'bgs_borehole_sj84ne13_northwood_colliery',
      'bgs_borehole_sj94nw1_new_ubberley_colliery',
      'bgs_memoir_1998_stoke_sheet_123',
      'brownfield_61283',
    ],
  },
  // Verified Geograph / Wikimedia Commons & Bert Bentley corridor photo pins
  {
    id: 'ivy-house-lift-bridge',
    title: 'Ivy House Lift Bridge (Caldon Canal, Southern Gateway)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2015 (Geograph 6868887)',
    summary:
      'Steel lift bridge over the Caldon Canal directly beside Goodwin’s Ivy House Foundry and the historic Fourdrinier / Brittains Ivy House Paper Mill (1807–1966) at the southern industrial gateway of the Leek Road corridor (Roger D Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'commons_ivy_house_lift_bridge_2015',
      'commons_geograph_600707',
      'commons_geograph_600713',
      'commons_geograph_2482205',
      'commons_geograph_4074871',
      'commons_geograph_5748194',
      'crt_bw192_3_2_1_5_2',
      'crt_bw192_3_2_1_30_124',
      'pasttrack_38315',
      'pasttrack_21981',
      'pasttrack_31652',
      'thepotteries_goodwin',
      'vch_staffs_vol8',
      'tna_ir132_6_126_hanley_valuation_nw',
      'tna_ir132_6_127_hanley_valuation_sw',
      'london_gazette_32770_stoke_corp_bill_1922',
      'sro_d3272_1_17_4_36_37_ivy_house_mill_leases',
      'sro_d4452_1_10_2_1_ivy_house_mill',
      'sro_d6325_brittains_ivy_house',
      'ia_pottery_gazette_v31_p127_brittains_1906',
    ],
  },
  {
    id: 'ivy-house-bridge-1979-bus',
    title: 'Ivy House Bridge — Stoniers Bus (1979)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1979 (Geograph 7449824)',
    summary:
      '1979 street view of a Stoniers bus crossing Ivy House Bridge on the approach from Hanley towards Bucknall along Leek Road.',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike'],
  },
  {
    id: 'a5009-a52-bucknall-junction',
    title: 'A5009 Leek Road Junction with A52 (Bucknall)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '2014 (Geograph 4074863)',
    summary:
      'Modern road junction where the A5009 Leek Road meets the A52 at Bucknall just south of the River Trent bridge.',
    sourceIds: [
      'ukla_1840_turnpike',
      'vch_staffs_vol8_turnpike',
      'tna_mt6_973_11_pet_assignment_1900',
      'tna_mt6_2460_5_pet_byelaws_1900_17',
      'london_gazette_25997_hanley_electric_lighting_1889',
      'ukla_1923_potteries_tramways_light_railways',
    ],
  },
  {
    id: 'new-finney-gardens-pub',
    title: 'The New Finney Gardens Public House (Bucknall Road)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '2010 & 2014 (Geograph 1878497 / 4068620)',
    summary:
      'Roadside public house on Bucknall Road preserving the historic Finney Gardens name immediately south of Bucknall & Northwood Station.',
    sourceIds: [
      'nls_os_maps',
      'commons_new_finney_gardens_2010',
      'commons_geograph_4068620',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: 'werrington-road-a52-finney',
    title: 'Werrington Road (A52) & Ruxley Approach (1964 / 2015)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1964 & 2015',
    summary:
      'Comparison along Werrington Road (A52) near the southern edge of the former Finney Gardens site, pairing Bert Bentley’s 1964 survey with Geograph 4578288 (2015).',
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38889_38886'],
  },
  {
    id: 'bucknall-park-bowling-greens',
    title: 'Bucknall Park Bowling Greens & Terrace Backdrop (1964)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1964',
    summary:
      '1964 Staffordshire Past Track view across Bucknall Park bowling greens looking west towards the railway embankment and Leek Road roofline.',
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38889_38886'],
  },
  {
    id: 'bucknall-park-pond-aerial',
    title: 'Bucknall Park Pond — Aerial View (2024)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '3 Sep 2024',
    summary:
      'Drone aerial view of Bucknall Park Pond and surrounding woodland on the eastern flank of the Bucknall corridor (CC BY-SA 4.0).',
    sourceIds: [
      'ea_flood_warning',
      'commons_bucknall_park_pond_2024',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: 'river-trent-bucknall-park',
    title: 'River Trent through Bucknall Park (2009)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '20 Sep 2009',
    summary:
      'Series of three September 2009 Geograph views (1501636, 1501676, 1501736) tracing the young River Trent through and below Bucknall Park within EA Flood Warning Area 033FWF3TRENT03.',
    sourceIds: [
      'ea_flood_warning',
      'thepotteries_hanley_bucknall',
      'ukla_1951_trent_river_board_act',
      'london_gazette_34315_trent_catchment_1936',
      'london_gazette_40919_trent_river_board_bucknall_1956',
      'tna_hlg50_2697_trent_pollution_1954_64',
    ],
  },
  {
    id: 'river-trent-waterside-park',
    title: 'River Trent Leaving Waterside Park (2009)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '20 Sep 2009',
    summary:
      'River Trent channel leaving Waterside Park immediately adjacent to Bucknall Bridge on Leek Road (Geograph 1500142).',
    sourceIds: ['ea_flood_warning'],
  },
  {
    id: 'river-trent-northwood-abbey-hulton',
    title: 'River Trent between Northwood & Abbey Hulton (2018)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2018 (Geograph 5748224)',
    summary:
      'Wooded River Trent valley corridor running north of Bucknall between Northwood and Abbey Hulton (Geograph 5748224).',
    sourceIds: ['ea_flood_warning'],
  },
  {
    id: 'disused-railway-trackbed-south',
    title: 'Disused Biddulph Valley Railway Trackbed — South (1963 / 2014–18)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1963–2018',
    summary:
      'Southern approach of the former North Staffordshire Railway Biddulph Valley branch near Bucknall & Northwood Station (Geograph 4068618, 2018 station site, and 1963 Past Track 38374).',
    sourceIds: [
      'ukla_1854_nsr_branches',
      'ukla_1866_longton_adderley_green_bucknall',
      'ukla_1872_longton_adderley_green_bucknall',
      'ukla_1894_railway_transfer',
      'tna_an155_182',
      'pasttrack_38374',
    ],
  },
  {
    id: 'disused-railway-trackbed-north',
    title: 'Disused Biddulph Valley Railway Trackbed — North (2011–2020)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '2011–2020 (Geograph 2483684–6483738)',
    summary:
      'Tree-lined former Biddulph Valley railway cutting and greenway continuing north-east past Abbey Hulton (Geograph 2483684, 2484131, 2484146, 2484242, and 6483738), backed by British Railways closure file TNA AN 155/334 (1967–1968).',
    sourceIds: [
      'ukla_1894_railway_transfer',
      'tna_an155_334',
      'cheshire_east_biddulph',
      'commons_geograph_2484131',
      'commons_geograph_2484146',
      'commons_geograph_2484242',
      'commons_geograph_6483738',
    ],
  },
  {
    id: 'abbey-lane-colliery-ground-1964',
    title: 'Abbey Lane & Former Colliery Ground (1964)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley survey photograph of Abbey Lane immediately north-east of Leek Road in Bucknall near the former Hanley & Bucknall Colliery ground (Past Track 38824). In the same October 1964 survey, Bert Bentley photographed Pool House Farm (Past Track 38852, SD1480/188-04) near the bottom of Broughton Road just north of Causley Brook with Bucknall Station and sawmills behind; the Past Track catalogue records mains water, electricity, and telephone first reaching that farmhouse in 1956. Direct inspection of John Ward (1843, pp. 376–378) separates Messrs. Fourdrinier’s steam-powered Ivy House Paper Mill (est. 1827, pottery tissue and wrapping paper) from John Smith’s separate adjoining Water-Works (est. 1820, 48-hp steam engine, 36-yard well, 138 ft forcing pump to the Hanley hill reservoir) rather than treating them as one hydraulic system at Pool House Farm (wider corridor context only; separate from the Saw Mills conveyances).',
    sourceIds: [
      'pasttrack_38889_38886',
      'pasttrack_38852',
      'ward_1843_ivy_house_waterworks',
      'tna_sd4842_42_72',
      'ukla_1847_staffs_potteries_waterworks',
      'london_gazette_20661_waterworks_bill_1846',
      'london_gazette_22448_waterworks_ext_1860',
      'ukla_1924_staffs_potteries_water_board',
    ],
  },
  {
    id: 'holdcroft-road-1964',
    title: 'Holdcroft Road, Bucknall (October 1964)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: 'October 1964',
    summary:
      'October 1964 Bert Bentley street photograph looking north along Holdcroft Road from the corner of Cliveden Road in Bucknall (Past Track 38887, SD1480/191-17).',
    sourceIds: ['pasttrack_38887', 'pasttrack_38889_38886'],
  },
  {
    id: 'across-trent-valley-ridge',
    title: 'Across the Trent Valley towards Bucknall Ridge (2015)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '31 July 2015 (Geograph 5579837)',
    summary:
      'Wide 31 July 2015 panorama looking across the green Trent Valley floor towards the Bucknall and Abbey Hulton urban ridge (Geograph 5579837).',
    sourceIds: ['bgs_geology', 'ea_flood_warning'],
  },
  {
    id: 'leek-road-a5009-abbey-hulton',
    title: 'Leek Road (A5009) at Abbey Hulton (2014)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1925–1986 / 2013–2014',
    summary:
      'Modern A5009 Leek Road streetscape continuing north-east through Abbey Hulton past the Sutton Dwellings Trust estate (TLA ACC/2983, TNA HLG 49/422, Hansard 1925–1943) and nearby 1950s renamed Bucknall streets including Dividy Road (formerly Longton Road, Geograph 4068649) and Gladwyn Street (Geograph 3568463).',
    sourceIds: [
      'thepotteries_renaming',
      'tna_d4452_1_15',
      'tla_acc2983',
      'tla_acc2983_219',
      'tla_acc2983_221',
      'tla_acc2983_255',
      'tla_acc2983_298',
      'tna_hlg49_422',
      'tna_hlg23_1508',
      'tna_hlg23_24585',
      'tna_hlg23_25616',
      'tna_hlg112_29',
      'hansard_1925_abbey_hulton_housing',
      'hansard_1933_sutton_dwellings_stoke',
      'hansard_1943_abbey_hulton_estate',
      'tna_hlg111_2291',
      'tna_hlg111_3131',
      'tna_hlg111_4078',
      'london_gazette_1950_longton_rd_306',
      'london_gazette_1951_longton_rd_310',
      'london_gazette_1955_dividy_rd_409',
      'london_gazette_1966_gladwyn_st_25',
      'london_gazette_1985_traffic_schedule',
      'london_gazette_1986_traffic_schedule',
      'commons_geograph_4068649',
      'commons_geograph_3568463',
    ],
  },
  {
    id: 'limekiln-bank-1950s-aerial',
    title: 'Limekiln Bank & Leek Road 1950s Oblique Aerials',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1931 & 1950s',
    summary:
      '1950s oblique aerial views over Limekiln Bank, Leek Road, and Finney Gardens paired with the 1931 Britain From Above aerial (EPW036109) showing the industrial corridor before late-20th-century redevelopment.',
    sourceIds: [
      'ukla_1840_turnpike',
      'thepotteries_goodwin',
      'thepotteries_hanley_bucknall',
      'bfa_eaw036100',
      'bfa_eaw036099',
      'bfa_eaw036096',
      'bfa_eaw036104',
      'bfa_eaw036103',
      'bfa_eaw036102',
    ],
  },
  {
    id: 'hulton-abbey-scheduled-monument',
    title: 'Hulton Abbey (Scheduled Monument 1021284)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1219–1538 / 2015–2017',
    summary:
      'Cistercian monastery where monks arrived in 1219 under Henry de Audley adjacent to Leek Road in Abbey Hulton (the traditional 1223 foundation charter transcript is now treated as a likely later forgery by Tomkinson 1994; separate 1232 Mixon/Bradnop grant BL Cotton Ch XI/38). Scheduled Monument 1021284; Heritage at Risk 48270; September 2025 drone survey 2K/24866.',
    sourceIds: [
      'historic_england_hulton_abbey',
      'tomkinson_1994_hulton_abbey_charter',
      'bl_cotton_ch_xi_38_1232',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'pasttrack_33113',
      'commons_geograph_4393311',
      'commons_geograph_4393327',
      'tna_e322_106',
      'sro_d1798_aston_6_1',
      'sro_d1798_aston_6_2',
      'sro_d1798_aston_6_3',
      'tna_e210_11247',
      'tna_pro23_279',
      'he_archive_al0264_079_02',
      'academic_klemperer_boothroyd_2004',
      'academic_lewis_2008_antiquity',
      'academic_wise_1985_hulton_abbey',
      'wsas_vol4_p234_hen3_feet_of_fines_bukenhale',
      'wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow',
      'sro_d1798_hm_aston_6_4_abbey_hulton_1543',
      'sro_d1798_hm_aston_6_5_hulton_manor_1611',
      'sro_d997_maps_1_1_sneyd_abbey_hulton_1795',
      'keele_sneyd_s1838_hulton_manor_survey_1640',
    ],
  },
  {
    id: 'trent-valley-abbey-hulton-1964',
    title: 'Trent Valley & Abbey Hulton (1953–1965 Archival Views)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: 'c.1953–1965',
    summary:
      'Bert Bentley 1964 survey views (Past Track 33007, 33008, 33013, 33092, 33152, 33154), Ewart Morris’s c.1953 Birches Head Road crossing view, and Basil Jeuda’s 23 February 1965 Abbey Crossing photograph documenting the River Trent valley floor, Caldon Canal, Carmountside School, and Biddulph Valley line.',
    sourceIds: [
      'pasttrack_38889_38886',
      'pasttrack_31637',
      'pasttrack_33152',
      'pasttrack_33154',
      'pasttrack_33092',
      'pasttrack_32848',
      'pasttrack_7072',
      'potteries_birches_head_crossing_1953',
      'tna_an155_182',
      'tna_an155_334',
      'tna_rail1053_62_94',
      'vch_staffs_vol8_hulton',
      'ea_flood_warning',
    ],
  },
  {
    id: 'bridge-near-abbey-hulton-2014',
    title: 'Bridge near Abbey Hulton (2014)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '21 Feb 2014 (Geograph 3855954)',
    summary:
      'Northern waterway crossing near Abbey Hulton along the River Trent and historic Abbey Bridge valley corridor (David Weston, Geograph 3855954, CC BY-SA 2.0).',
    sourceIds: ['vch_staffs_vol8_hulton', 'ea_flood_warning'],
  },
  {
    id: 'leek-road-corridor-south-2014',
    title: 'Leek Road Corridor South (2014)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '12 Jul 2014 (Geograph 4068583)',
    summary:
      'Roadside garage on the southern Hanley approach along Leek Road towards Bucknall (JThomas, Geograph 4068583, CC BY-SA 2.0).',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike', 'vch_staffs_vol8_county_borough'],
  },
  {
    id: 'st-mary-the-virgin-church-bucknall',
    title: 'St Mary the Virgin Parish Church, Bucknall (1718 / 1856)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1718–2020 (Geograph 6493201)',
    summary:
      'Bucknall parish church (built 1718, rebuilt 1856 by Ward & Son of Hanley) standing beside the historic Bucknall School site endowed by William Shallcross in 1719 and documented in Staffs RO D3272/1/21/2/1-15 and TNA ED 21 school files (Brian Deegan, 25 May 2020, CC BY-SA 2.0).',
    sourceIds: [
      'sro_d3272_1_21_2',
      'tna_ed21_15920',
      'tna_ed21_39686',
      'tna_ed21_61010',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
      'tna_c54_16824_2',
      'sro_bv6_b28',
      'sro_d3381_bucknall_st_mary',
      'lpl_ece_11_7_118_43',
      'sro_bc12_13_13_bagnall_st_chad',
      'commons_geograph_5618065',
      'commons_geograph_5705042',
      'tna_e179_177_2_lay_subsidy_1332',
      'wsas_1911_p48_final_concord_1293_buckenhale',
      'tna_c134_56_1_verdon_ipm_1316',
      'wsas_vol7_p198_lay_subsidy_1327',
      'wsas_vol11_p26_de_banco_1330_bokenhale',
      'wsas_vol11_p133_verdun_concord_1331',
      'wsas_vol10_p94_lay_subsidy_1332',
      'ia_wsas_1913_p367_bucknall_ipm_1355',
      'wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow',
      'tna_ed103_105_44_bucknall_national_school',
      'tna_ed21_39685_bucknall_cofe_school_1922_34',
      'sro_mdr_1_72_00_bucknall_estreats_1378_79',
      'sro_mdr_1_40_56_00_bucknall_court_rolls_1506_45',
      'sro_dw3222_157_1_12_bucknall_separation_1807',
      'tna_ho129_371_11_bucknall_st_mary_1851',
      'tna_ho129_371_12_bagnall_chapel_1851',
      'ia_sprs_bucknall_cum_bagnall_registers_1762_1812',
      'ia_sprs_stoke_upon_trent_registers_1629_1754',
      'tna_c93_55_13_shallcross_charity_1727',
      'ia_griffith_1860_free_schools_staffs_bucknall',
      'sro_d812_1_122_127_bucknall_school_plans',
      'tna_ed21_15919_bucknall_ce_school',
      'tna_ed21_61008_bucknall_ce_school',
      'tna_ed21_61009_bucknall_chapel_st_school',
    ],
  },
  {
    id: 'caldon-canal-cromer-road-bridge',
    title: 'Cromer Road Bridge, Caldon Canal (Northwood)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2011 (Geograph 2483507)',
    summary:
      'Brick-and-masonry accommodation bridge carrying Cromer Road across the Caldon Canal within the Caldon Canal Conservation Area (Ref 21, designated 15 Dec 2022, entity 44014432) immediately west of Leek Road in Northwood (Roger Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'sro_d3191_1_2',
      'tna_cou1_231',
      'planning_caldon_conservation_21',
      'tna_rail1019_15_36_caldon_bill_1796',
      'tna_rail1019_15_41_caldon_petition_1797',
      'sro_d3191_2_3_caldon_canal_junction_plan',
      'priestley_1831_caldon_canal_froghall',
      'bradshaw_1833_caldon_canal_levels',
    ],
  },
  {
    id: 'caldon-canal-old-milemarker',
    title: 'Old Milemarker by the Caldon Canal (Northwood)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2003 (Geograph 6077232)',
    summary:
      'Surviving historic canal milemarker standing along the Caldon Canal towpath at Northwood, roughly 470 m north of Bucknall Bridge (Milestone Society, CC BY-SA 2.0).',
    sourceIds: [
      'sro_d3191_1_2',
      'tna_cou1_231',
      'commons_caldon_milemarker_2003',
      'crt_bw192_3_2_1_5_20',
    ],
  },
  {
    id: 'caldon-canal-birches-head-winding-hole',
    title: 'Birches Head Winding Hole, Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2019 (Geograph 6370349)',
    summary:
      'Widened narrowboat turning basin (winding hole) on the Caldon Canal near Birches Head immediately due north of the Bucknall / Leek Road corridor (Roger D Kidd, CC BY-SA 2.0).',
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'commons_birches_head_winding_hole_2019'],
  },
  {
    id: 'berry-hill-colliery',
    title: 'Berry Hill Colliery & Spoil Heap Corridor',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1803–1977',
    summary:
      'Major North Staffordshire deep-mining and brickworks complex south of Bucknall & Northwood Station, attested from an 1803 Rowley-to-Sneyd colliery letter (Staffs RO D(W)1733/C/3/96) and the 15 April 1913 London Gazette boundary notice naming Berry Hill Colliery Pumping Station along Leek Road (Issue 28710, p. 2714), through 1943 New Haden miner transfers (Hansard Vol. 425 col. 1032, 16 Jul 1946), NCB nationalisation, pithead baths, and 1959–1962 closure files (TNA COAL 34/74, 34/1049, 35/85, 38/944, 77/558–559, 80/95–96, 80/1292–1293), 1952 liquidation (Issue 39592), 1965 NCB Area Surveying Office (Issue 43568), and 1969–1970 Berry Hill Brickworks Land Registry notices (Issues 44961 & 45024). Its towering spoil heap framed the 1963 Bert Bentley railway view (Past Track 38374).',
    sourceIds: [
      'pasttrack_38374',
      'coal_authority_2026',
      'bgs_geology',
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
      'sro_d4452_2_2_4_1_botteslow_rents_1614_1919',
      'sro_d1229_1_3_9_botteslow_manor_fine_1787',
      'sca_sd4842_12_1_37_botteslow_pottery_1808',
      'tna_coal35_165_botteslow_small_mine_1947',
    ],
  },
  {
    id: 'potteries-loop-line',
    title: 'Potteries Loop Line Junction Corridor',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1873–1964 (MACE Film Archive)',
    summary:
      'North Staffordshire Railway’s Potteries Loop Line through Hanley and Etruria immediately west of the Biddulph Valley mineral branch, captured in its final months of passenger operation by ATV Midlands on 23 September 1964 (MACE Archive).',
    sourceIds: [
      'mace_1964_potteries_loop_line',
      'tna_rail532_47',
      'tna_rail1057_3039',
      'pasttrack_35931',
      'pasttrack_35924',
      'pasttrack_35036',
      'pasttrack_16050',
      'commons_1906_nsr_express_locomotive_no_19',
      'commons_1874_1892_nsr_locomotive_no_39',
      'commons_c1910_nsr_g_class_4_4_0',
      'commons_c1910_nsr_k_class_55',
      'nrm_1976_9284',
      'nrm_1976_9296',
      'nrm_1978_7004',
      'nrm_1990_7043',
      'nrm_1986_8856',
    ],
  },
  // Phase 2B-2: Verified Bucknall Corridor & Caldon Canal Historic Photo Pins
  {
    id: 'bucknall-hospital',
    title: 'Bucknall Hospital (Hanley, Stoke & Fenton Joint Infectious Diseases Hospital)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1880–1998 / 2007–2015',
    summary:
      'Purpose-built pavilion isolation hospital off Eaves Lane, Bucknall, founded under the 1880 Hanley, Stoke & Fenton Joint Hospital District Act (43 & 44 Vict. c. lviii, YHL/PO/PB/1/1880/43and44V1n70) and subsequent 1896–1904 Local Acts and 1921 deposited plan (YHL/PO/PB/3/plan1921/S1), opening at Bucknall in 1886 after the 1883 temporary Penkhull smallpox hospital (VCH Staffs Vol. 8 pp. 194–205). Early sanitary governance and disinfecting facilities are recorded in TNA MH 12/11499, MH 12/11508, MH 48/311, and Staffs RO 3399/Parcel 5, while 1897–1963 Wellcome MOH reports document the 1897 smallpox ban, 1909 161-bed capacity, 1913 isolation pavilions (776 patients), 1939 wartime admissions (1,280 cases), and the 1963 32-bed pneumoconiosis Chest Ward; late-20th-century NHS vesting in North Staffordshire Combined Healthcare NHS Trust is confirmed by SI 1993/2635 and SI 1998/2972. Companion plates pair the 1902 Wellcome block plan V0047600 and October 1964 Bert Bentley views with 2007–2015 Eaves Lane photographs (Geograph 339394, 4255253, 4255269, 4255275, 4255303, 4255312, 3569677, 4397935).',
    sourceIds: [
      'yhl_po_pb_1_1880_43and44v1n70',
      'vch_staffs_vol8_stoke_local_gov',
      'tna_mh12_11499',
      'yhl_po_pb_1_1896_59and60v1n19',
      'tna_mh12_11508',
      'yhl_po_pb_1_1898_61and62v1n277',
      'yhl_po_pb_1_1902_2e7n102',
      'yhl_po_pb_1_1904_4e7clxiv',
      'tna_mh48_311',
      'yhl_po_pb_3_plan1921_s1',
      'sro_3399_parcel_5_bucknall_hospital',
      'uksi_1993_2635_nsch_trust',
      'uksi_1998_2972_nsch_trust',
      'commons_wellcome_v0047600',
      'pasttrack_38833',
      'pasttrack_38832',
      'commons_2007_bucknall_hospital_339394',
      'commons_2012_bucknall_hospital_4255269',
      'commons_2012_bucknall_hospital_4255275',
      'commons_2012_bucknall_hospital_4255312',
      'commons_2015_bucknall_hospital_wall_4397935',
      'wellcome_hanley_moh_1897_b29410009',
      'wellcome_stoke_rural_moh_1900_b30139892',
      'wellcome_stoke_rural_moh_1902_b30139909',
      'wellcome_hanley_moh_1909_b2941006x',
      'wellcome_stoke_rural_moh_1910_b30139958',
      'wellcome_stoke_moh_1913_b30139314',
      'wellcome_stoke_moh_1926_b30139429',
      'wellcome_stoke_moh_1939_b30139508',
      'wellcome_stoke_moh_1963_b30139740',
    ],
  },
  {
    id: 'cromer-road-destructor',
    title: 'Cromer Road Refuse Destructor Works, Hanley',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'October 1964 (Past Track 38983)',
    summary:
      'Stoke-on-Trent City refuse destructor works on Cromer Road between Northwood and the Caldon Canal, recorded by Bert Bentley in October 1964.',
    sourceIds: ['pasttrack_38983', 'commons_geograph_6342028', 'commons_geograph_7769322'],
  },
  {
    id: 'botany-bay-bridge-caldon-canal',
    title: 'Botany Bay Bridge, Caldon Canal (Northwood)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2019 (Geograph 6370228)',
    summary:
      'Historic brick canal bridge carrying local access across the Caldon Canal between Northwood and Birches Head (Roger D Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'planning_caldon_conservation_21',
      'commons_geograph_6370228',
      'commons_2019_botany_bay_bridge_northwood_6370234',
      'commons_geograph_4578284',
    ],
  },
  {
    id: 'bridge-14-caldon-canal',
    title: 'Bridge 14 on the Caldon Canal (Birches Head)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2011–2024 (Geograph 2483660 / 7770331)',
    summary:
      'Brick accommodation bridge No. 14 and nearby Bridge No. 14A over the Caldon Canal north-west of Bucknall (Andrew Abbott & Roger Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'commons_geograph_7770331',
      'commons_2011_bridge_14a_north_bucknall_2483660',
      'sro_d3191_1_2',
    ],
  },
  {
    id: 'meakin-cricket-club',
    title: 'J & G Meakin Cricket Club, Ivy House Road',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '2015 (Geograph 5078882)',
    summary:
      'Historic pottery-works sports ground beside the Caldon Canal and Ivy House Road corridor linked to J. & G. Meakin Ltd’s Eagle Pottery (1879 Gazette, BT 31/4984/33335, 1906–1913 Pottery Gazette, 1910 Cd. 5219 testimony, and 1967–68 TNA LAB 36/318; Brian Deegan, CC BY-SA 2.0).',
    sourceIds: [
      'nls_os_maps',
      'commons_geograph_5078882',
      'london_gazette_24757_meakin_1879',
      'tna_bt31_4984_33335_meakin_ltd',
      'ia_pottery_gazette_v33_p1201_meakin_fire_1908',
      'wellcome_cd5219_1910_meakin_lead_glazes',
      'tna_lab36_318_meakin_1967_68',
    ],
  },
  {
    id: 'bucknall-china-works',
    title: 'Bucknall China Works, Bucknall Village',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1964–1974 / 2015',
    summary:
      'Pottery works premises in Bucknall village close to the River Trent bridge and Finney Gardens, paired with 1964 and 1974 photographs of nearby Bucknall flint-calcining kilns on Ruxley Road and Werrington Road.',
    sourceIds: ['nls_os_maps', 'commons_geograph_4535434', 'pasttrack_38986', 'pasttrack_15362'],
  },
  {
    id: 'railway-bridge-north-bucknall',
    title: 'Disused Biddulph Valley Railway Bridge, North of Bucknall',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '2011–2019 (Geograph 6341108)',
    summary:
      'Surviving Victorian brick arch bridge and wooded cutting along the disused Biddulph Valley railway trackbed north of Bucknall (Roger D Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'ukla_1854_nsr_branches',
      'tna_an155_334',
      'commons_geograph_6341108',
      'commons_2019_railway_bridge_north_bucknall_6341155',
      'commons_geograph_2484135',
    ],
  },
  {
    id: 'trent-valley-caldon-canal-panorama',
    title: 'Trent Valley Overlook from the Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '2015 (Geograph 6868726)',
    summary:
      'Elevated towpath view looking across the River Trent valley floor towards Bucknall and Abbey Hulton from the Caldon Canal embankment (Roger D Kidd, CC BY-SA 2.0).',
    sourceIds: [
      'commons_geograph_6868726',
      'commons_geograph_6868760',
      'crt_bw192_3_2_1_5_24',
      'crt_bw192_3_2_1_5_25',
      'bfa_eaw036100',
    ],
  },
  {
    id: 'milton-railway-station',
    title: 'Milton Railway Station (Stoke–Leek Line)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1867–1964 / 2018–2020',
    summary:
      'Original 1867 North Staffordshire Railway station on Maunders Road along the Stoke–Leek branch line (passenger services ended 1956, freight continued until 1988). Recorded by Bert Bentley in June 1964 alongside modern views of the surviving station building and Biddulph Valley Way.',
    sourceIds: [
      'pasttrack_33178',
      'pasttrack_33141',
      'pasttrack_33155',
      'pasttrack_33197',
      'commons_milton_station_2018',
      'commons_geograph_6067313',
      'commons_geograph_6411441',
      'tna_mt6_28_49_nsr_biddulph_branch_1863',
      'tna_rail532_31_nsr_contract_plans_1864',
      'hansard_1959_05_13_branch_lines_staffordshire',
      'hansard_1964_02_12_leek_stoke_line_closure',
    ],
  },
  {
    id: 'milton-crossroads-caldon-canal',
    title: 'Milton Crossroads, St Philip & St James & Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1900–2019',
    summary:
      'Historic heart of Milton village along Leek Road (A5009) and the Caldon Canal, linking Edwardian views of St Philip & St James Church (1848), Millrise & Leigh Memorial chapels, Johnson Brothers pottery narrowboats, and the 1915–1920 military funeral at Milton crossroads.',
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
      'crt_bw200_1_18_16',
      'crt_r2768',
      'crt_bw109_1_2_6',

      'commons_geograph_2487952',
      'commons_geograph_5564177',
      'commons_geograph_7637948',
    ],
  },
  {
    id: 'hardmans-tar-works-milton-leek-line',
    title: 'Hardman’s Tar Works, British Aluminium & Leek Line, Milton',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1873–2011',
    summary:
      'Industrial canal-and-rail corridor south-west of Milton crossroads anchored by Josiah Hardman’s tar distilling and chemical works (1873 partnership Issue 24036, 1878 anthracene patent Issue 24652, 1897 estate notice Issue 26845, and 1922 Chancery capital reduction TNA J 13/9617 & Issue 32738), alongside British Aluminium Company Ltd (1894 incorporation TNA BT 31/5856/41104, 1897 Milton rolling mills, 1904 Chancery reduction J 13/3628) and Bullers Ltd electrical porcelain works (1890 incorporation BT 31/4891/32518, BT 34/726/32518, 1900 winding-up Issue 27186, 1909 conveyor plan DDX 1219/1/57, 1951–1966 plans 4531/2/5, /9, /11, and 1969 Leek New Road Traffic Order Issue 44772).',
    sourceIds: [
      'london_gazette_1873_hardman_24036',
      'london_gazette_1878_hardman_24652',
      'london_gazette_1897_hardman_26845',
      'london_gazette_1922_hardman_32738',
      'tna_j13_9617_hardman',
      'tna_bt31_5856_41104_british_aluminium',
      'tna_j13_3628_british_aluminium',
      'tna_bt31_4891_32518_bullers',
      'tna_bt34_726_32518_bullers',
      'london_gazette_1900_bullers_27186',
      'london_gazette_1969_bullers_44772',
      'lancs_ddx1219_1_57_bullers',
      'sro_4531_2_5_bullers',
      'sro_4531_2_9_bullers',
      'sro_4531_2_11_bullers',
      'pasttrack_30530',
      'pasttrack_31632',
      'pasttrack_33196',
      'pasttrack_33174',
      'commons_geograph_2488125',
      'crt_bw192_3_2_1_5_9',
      'crt_bw192_3_2_1_5_15',
    ],
  },
  {
    id: 'northwood-park-hanley',
    title: 'Northwood Park & Hanley 1857 Charter Jubilee (1907)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1857 / 1903–1953 / 2014–2017',
    summary:
      'Opened in 1907 to commemorate the golden jubilee of Hanley’s 1857 Charter of Incorporation (TNA HO 45/3628; 20 & 21 Vict. c. 10; London Gazette Issues 22022, 22069 & 22225; VCH Staffs Vol. 8 pp. 142–154 & 157–173). Surrounding Baskerville Road and Eaton Street housing is documented in TNA HLG 49/414 and Staffs RO D3272/1/17/4/47 & D4452/1/1/1, paired with the preserved c.1910 Park Terrace postcard and perimeter views (Bucknall Old Road, Dyke Street, Monsal Grove, Eaton Street). NHLE check confirms unlisted status for the park (0 registered park/garden, conservation area, or scheduled monument entries; only adjacent Grade II Holy Trinity Church, NHLE 1297963, is listed).',
    sourceIds: [
      'tna_hlg49_414',
      'sro_d3272_1_17_4_47',
      'sro_d4452_1_1_1',
      'tna_ho45_3628',
      'yhl_po_pu_1857_20and21v1n42',
      'london_gazette_1857_hanley_charter_22022',
      'london_gazette_1857_hanley_burial_22069',
      'london_gazette_1859_hanley_lga_22225',
      'vch_staffs_vol8_turnpike',
      'vch_staffs_vol8_hanley_charter',
      'potteries_northwood_park_terrace_1910',
      'commons_geograph_5404973',
      'commons_geograph_5405134',
      'commons_geograph_5579831',
      'commons_geograph_4279971',
      'bfa_epw053359',
    ],
  },
  {
    id: 'northwood-school-hanley',
    title: 'Northwood Schools & William Ridgway’s Hamlet (1784–1971)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1784–1971 / 2013–2014',
    summary:
      'Traces William Ridgway’s pre-1829 Northwood hamlet and Keelings Lane deeds (1784–1854: Staffs RO D3272/1/8/1/1-2, D3272/1/15/1/1-2, D3272/1/15/2/1, D3272/1/9/12/41; Stoke City Archives SD4842/42/15 & SD4842/42/22; London Gazette Issue 20886) alongside Northwood National, Church of England, Methodist, Council, Junior, and Nursery Schools (1857–1971: Staffs RO D812/4/68-80 Ward & Son plans, TNA C 54 trust deeds, ED 103/66/47, ED 21, ED 161/13194, and ED 69/623). Preserves the c.1957 Northwood Junior School photograph paired with Birches Head / Grove Junior School corridor views on Oak Street and Turner Street north-northeast of the Holy Trinity Church site. NHLE check confirms the school buildings are unlisted (only adjacent Grade II Holy Trinity Church, NHLE 1297963, is listed).',
    sourceIds: [
      'sro_d812_4_68_80',
      'tna_c54_15235_1',
      'tna_c54_16905_20',
      'tna_c54_18043_31',
      'tna_c54_18010_11',
      'tna_ed103_66_47',
      'tna_ed21_16153',
      'tna_ed21_16152',
      'tna_ed21_39747',
      'tna_ed21_39749',
      'tna_ed21_39748',
      'tna_ed21_39750',
      'tna_ed21_61064',
      'tna_ed21_61065',
      'tna_ed161_13194',
      'tna_ed69_623',
      'sro_d3272_1_8_1_1_2',
      'sro_d3272_1_15_1_1_2',
      'sca_sd4842_42_15',
      'sro_d3272_1_15_2_1',
      'sro_d3272_1_9_12_41',
      'sca_sd4842_42_22',
      'london_gazette_1848_northwood_20886',
      'vch_staffs_vol8_schools',
      'potteries_northwood_junior_school_1957',
      'commons_geograph_3579086',
      'commons_geograph_3856112',
    ],
  },
  {
    id: 'eaves-farmhouse-bucknall',
    title: 'Eaves Farmhouse, Eaves Lane, Bucknall (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Listed 8 Aug 1986 (NHLE 1281183)',
    summary:
      'Grade II listed historic farmhouse on Eaves Lane, Bucknall (NHLE 1281183, listed 8 August 1986), anchored in the historic Bucknall and Eaves townships recorded in the 1670 Hearth Tax exemption (TNA E 179/344/556) and 1841/1851 censuses (TNA HO 107/987, HO 107/2004). Nearby St Mary the Virgin parish church (Bucknall) is unlisted on the NHLE.',
    sourceIds: [
      'wsas_1911_p48_final_concord_1293_buckenhale',
      'ia_wsas_1913_p367_bucknall_ipm_1355',
      'tna_c1_1159_60_62_eaves_1544',
      'sro_dmw_6_46_eaves_farm',
      'sro_dmw_6_91_eaves_farm',
      'tna_c93_55_13_shallcross_charity_1727',
      'sro_d1798_685_387_ubberley_1719',
      'he_listed_1281183',
      'tna_e179_344_556',
      'tna_ho107_987',
      'tna_ho107_2004',
      'commons_geograph_5441392',
      'commons_geograph_4068633',
    ],
  },
  {
    id: 'brookhouse-lane-farmhouse-bucknall',
    title: 'Brookhouse Lane Farmhouse, Bucknall (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Listed 8 Aug 1986 (NHLE 1037998)',
    summary:
      'Grade II listed farmhouse on Brookhouse Lane in eastern Bucknall (NHLE 1037998, listed 8 August 1986), standing close to the Brookhouse Green housing CPO area (TNA HLG 111/4078) and Bucknall parish boundaries (London Gazette Issues 26625, 27504, 43370).',
    sourceIds: [
      'he_listed_1037998',
      'tna_hlg111_4078',
      'london_gazette_1895_bucknall_26625',
      'london_gazette_1902_bucknall_caverswall_27504',
      'london_gazette_1964_bucknall_43370',
      'commons_geograph_5618065',
      'commons_geograph_5705042',
      'sro_d1798_684_26_2_brookhouse_botteslow_minerals',
      'london_gazette_23321_brookhouse_botteslow_1867',
      'sro_qrpl_5_18_botteslow_land_tax_1781_1831',
    ],
  },
  {
    id: 'simfields-moated-site-bucknall',
    title: 'Simfields Moated Site, Bucknall (Scheduled Monument)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Medieval / Scheduled 29 Oct 1968 (NHLE 1009965)',
    summary:
      'Medieval moated site on the eastern edge of Bucknall protected as a Scheduled Monument (NHLE 1009965, scheduled 29 October 1968), reflecting early rural settlement in Bucknall parish alongside the 1670–1674 Hearth Tax exemptions and 1815–1832 Townsend Meadow deeds (Staffs RO D3272/1/21/1/127-132).',
    sourceIds: ['he_scheduled_1009965', 'sro_d3272_1_21_1_127_132', 'tna_e179_344_562'],
  },
  {
    id: 'falcon-pot-works-northwood',
    title: "Falcon Pot Works / Weatherby's, Northwood Edge (Grade II)",
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Listed 25 May 1989 (NHLE 1297938)',
    summary:
      "Grade II listed pottery manufactory (Weatherby's Falcon Pot Works, NHLE 1297938, listed 25 May 1989) on the western Northwood edge of Hanley, photographed in August 2010 (Geograph 1992584).",
    sourceIds: ['he_listed_1297938', 'commons_geograph_1992584'],
  },
  {
    id: 'golden-cup-inn-northwood',
    title: 'The Golden Cup Inn, Northwood Edge (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Listed 28 Apr 2008 (NHLE 1392575)',
    summary:
      'Grade II listed historic public house on the Northwood edge of Hanley (NHLE 1392575, listed 28 April 2008), photographed in August 2010 (Geograph 4435734).',
    sourceIds: ['he_listed_1392575', 'commons_geograph_4435734'],
  },
  {
    id: 'birches-head-st-matthew-corridor',
    title: 'Birches Head & St Matthew’s Parish Corridor',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1820–1980 / 2013–2020',
    summary:
      "Traces Birches Head from Hamilton Road copyhold deeds (Staffs RO D4452/1/29/1/1, 1820–1906) and No. 38 Hamilton Road 1910 Norwich Union fire insurance (D4452/1/29/1/2) through the 1930 Col. Ralph Sneyd conveyance on Birches Head Lane (D4452/4/12/5), Birches Head RC School files (TNA ED 21/16123, ED 21/39678, ED 161/13210), and St Matthew's parish creation (1932–1955 Gazette orders; Staffs RO D6671, B/C/12/8/5; Lambeth Palace ECE/11/7/88/5 and CC/ARCH/4/20/6, completed 1959), including the Men of Birches Head WWI Memorial Window inside St Matthew's Church (WMO 279947 / IWM WMR 83860). NHLE check confirms St Matthew's Church and its memorial window are unlisted; adjacent Caldon Canal Conservation Area Ref 21 skirts Birches Head, and Stoke-on-Trent City Council's March 2012 Conservation Area Review (Sections 12–13, pp. 48–58, secondary synthesis citing Greenslade 1963) summarises 1931–1938 Abbey Hulton municipal and Sutton Dwelling Trust housing growth and the 1951 Keele/Sneyd sale of Abbey Farm, Mill Farm, and Birches Head Farm (wider corridor context).",
    sourceIds: [
      'sro_d6671_birches_head_st_matthew',
      'wmo_279947_birches_head_st_matthew_wwi',
      'lpl_ece_11_7_88_5',
      'lpl_cc_arch_4_20_6',
      'sro_bc12_8_5',
      'tna_ed21_16123',
      'tna_ed21_39678',
      'tna_ed161_13210',
      'sro_d4452_1_29_1_1',
      'sro_d4452_1_29_1_2',
      'sro_d4452_4_12_5',
      'london_gazette_1932_birches_head_33877',
      'london_gazette_1937_birches_head_34448',
      'london_gazette_1941_northwood_birches_head_35241',
      'london_gazette_1952_birches_head_parish_39678',
      'london_gazette_1955_birches_head_40438',
      'planning_caldon_conservation_21',
      'stoke_caldon_canal_caa_2012',
      'commons_geograph_3856888',
      'commons_geograph_3857134',
      'commons_geograph_3579074',
      'commons_geograph_3579116',
      'commons_geograph_6868687',
      'commons_geograph_6526355',
    ],
  },
  {
    id: 'northwood-parish-hall-hanley',
    title: 'Northwood Parish Hall & Northwood Park Aerials',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1845–2025',
    summary:
      'Northwood ecclesiastical and community centre anchored by the 20 August 1845 Order in Council constituting Northwood Peel District (London Gazette Issue 20499), Holy Trinity parish records (Staffs RO D3690, D6673, D6925), the 1954 Church Commissioners scheme (London Gazette Issue 40176), Holy Trinity Church WWI and WWII memorial tablets (WMO 283884 / IWM 83839 and WMO 283885 / IWM 83841, housed inside Grade II listed Holy Trinity Church, NHLE 1297963), WWI Royal Marines Labour Corps attestations for Northwood-born men (TNA ADM 157/3497/6 & ADM 157/3511/37), and 2024–2025 aerial views of Northwood Park and Northwood Community Sport (unlisted on NHLE).',
    sourceIds: [
      'london_gazette_1845_northwood_20499',
      'london_gazette_1954_bucknall_northwood_40176',
      'sro_d3690_northwood_holy_trinity',
      'wmo_283884_northwood_holy_trinity_wwi',
      'wmo_283885_northwood_holy_trinity_wwii',
      'tna_adm157_3497_6',
      'tna_adm157_3511_37',
      'vch_staffs_vol8_hanley_churches',
      'vch_staffs_vol8_stoke_churches',
      'commons_geograph_3857145',
      'commons_geograph_3857151',
      'commons_aerial_northwood_park_2024',
      'commons_aerial_northwood_sport_2025',
      'tna_ho129_371_3_holy_trinity_northwood_1851',
    ],
  },
  {
    id: 'abbey-farmhouse-abbey-hulton',
    title: 'Abbey Farmhouse, Birches Head Road, Abbey Hulton (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Listed 19 Apr 1972 (NHLE 1195823)',
    summary:
      'Grade II listed farmhouse on Birches Head Road, Abbey Hulton (NHLE 1195823, listed 19 April 1972), adjacent to the historic Hulton Abbey estate lands documented in the 1672/3 Booth feoffment (Staffs RO D4452/4/12/1), 1781–1831 Land Tax assessments (Q/RPL/5/47), and 1853 London Gazette notice (Issue 21495). Any claim that Abbey Farmhouse stone was reused from Hulton Abbey remains unverified local tradition only.',
    sourceIds: [
      'he_listed_1195823',
      'sro_d4452_4_12_1',
      'sro_qrpl_5_47',
      'london_gazette_1853_abbey_hulton_21495',
      'commons_geograph_5442435',
      'commons_geograph_6341104',
      'commons_geograph_339384',
      'sro_d1798_hm37_52_abbey_hulton_leases_1639_1763',
      'keele_sneyd_s2690_hulton_court_notice_1826',
      'sro_d5226_61_abbey_hulton_plan_c1900',
      'tna_ed21_15917_abbey_hulton_infants_1899_1912',
      'tna_ed21_39672_abbey_hulton_council_school_1923_35',
    ],
  },
  {
    id: 'carmountside-crematorium-cemetery',
    title: 'Carmountside Crematorium & Cemetery, Leek Road',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1861–1973 / 2006–2019',
    summary:
      'Municipal cemetery and crematorium (29.7 hectares, Parks & Gardens UK) on Leek Road at Carmountside — a locality attested as farmland in an 1861 Poor Law letter (TNA MH 12/11200/343) and marked by OS triangulation station SJ/95/T54 (TNA OS 69/10481, 1935–2008). Documented in Home Office and Ministry of Health primary files (TNA HO 45/21602, HO 45/18583, HLG 45/1283), interwar Carmountside housing sites (TNA HLG 49/423), Carmountside Senior Council School (TNA ED 21/61015, ED 77/190; £6,500 coal-subsidence debate HC Deb 9 Dec 1937), the 1957 probate notice attesting 1501 Leek Road (London Gazette Issue 41110), and the 1973 Lichfield Consistory Court consecrated-ground faculty (Staffs RO B/C/12/13/57). Houses the CWGC Stoke-on-Trent Crematorium Screen Wall war memorial (WMO 255614 / IWM 38416). Historic England NHLE checks confirm Carmountside Crematorium, Cemetery, and Screen Wall are neither Grade II listed nor a Registered Park and Garden.',
    sourceIds: [
      'tna_mh12_11200_343_carmountside',
      'tna_os69_10481_carmountside',
      'hansard_1937_carmountside_school',
      'sro_bc12_13_57_carmountside',
      'parks_gardens_carmountside_cemetery',
      'wmo_255614_carmountside_cwgc_screen_wall',
      'tna_ho45_18583',
      'tna_hlg45_1283',
      'tna_ho45_21602',
      'tna_hlg49_423',
      'tna_ed21_61015',
      'tna_ed77_190',
      'london_gazette_1957_carmountside_41110',
      'commons_geograph_6040360',
      'commons_geograph_6040357',
      'commons_geograph_197894',
    ],
  },
  {
    id: 'st-john-church-abbey-hulton',
    title: "St John's Parish Church, Abbey Hulton",
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1953–c.1956 / 2007',
    summary:
      'Postwar parish church serving the Abbey Hulton estate, documented in Lambeth Palace Library Church Commissioners architectural plans by R. Scrivener and Sons (CC/ARCH/4/20/1, 1953–c.1956), Staffs RO D6640 parish registers, and nearby Abbey Hulton school files (TNA ED 21/39673, ED 21/39674, ED 21/60998; photographed August 2007, Geograph 534233).',
    sourceIds: [
      'lpl_cc_arch_4_20_1',
      'commons_geograph_534233',
      'sro_d6640_st_john_abbey_hulton_registers',
      'tna_ed21_39673_abbey_hulton_junior_school',
      'tna_ed21_39674_abbey_hulton_senior_school',
      'tna_ed21_60998_abbey_hulton_council_school',
    ],
  },
  {
    id: 'st-benedict-rc-church-abbey-hulton',
    title: 'St Benedict Roman Catholic Church, Abbey Hulton',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Mid-20th Century / 2006',
    summary:
      'Roman Catholic parish church serving Abbey Hulton and Carmountside alongside interwar municipal housing and school provision (TNA HLG 49/423, ED 77/190; VCH Staffordshire Vol. 8 pp. 271–276), photographed in October 1963 and July 2006 (Geograph 197901).',
    sourceIds: [
      'tna_hlg49_423',
      'tna_ed77_190',
      'commons_geograph_197901',
      'bho_1963_vch_staffs_vol8_rc_pp271_276',
      'hansard_1978_07_13_stoke_schools_pre1914',
      'lg_1976_47054_s14626_hanley_team_ministry',
      'lg_2024_4651432_our_lady_st_michael_cancel',
    ],
  },
  {
    id: 'the-foxley-milton',
    title: 'The Foxley & Foxley Canal Corridor',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1801–2009',
    summary:
      "Historic landmark at Foxley beside the upper Caldon Canal and Leek Road, anchored by the 1 September 1801 London Gazette notice for the Trent & Mersey Canal branch and Foxley-to-Knipersley railway (Issue 15403, p. 1077) and the early 19th-century Milton/Foxley Brook canal plan (Staffs RO D3191/1/4). Stoke-on-Trent City Council's March 2012 Caldon Canal Conservation Area Review (Sections 12–13, pp. 48–58, secondary synthesis citing Greenslade 1963) further records Josiah Hardman's oil and chemical works at Foxley Bridge (1867–1940), a c.1880–c.1913 vitriol manufactory, and the British Aluminium Company rolling mill (PRN 30831, operating by 1900–1960 before conversion to a Johnson Brothers pottery packing house, cleared by 1994) — wider corridor context only, separate from the Bucknall Saw Mills conveyances. Foxley Hall is not an NHLE listed building.",
    sourceIds: [
      'commons_2011_the_foxley_at_milton_stoke_on_trent_2486300',
      'commons_2009_the_foxley_near_milton_in_stoke_on_trent_6108652',
      'commons_2020_the_remains_of_bridge_17_caldon_canal_6635747',
      'commons_2007_red_bank_farm_milton_339296',
      'sro_b47_s21_foxley_estate',
      'london_gazette_1801_foxley_canal_15403',
      'sro_d3191_1_4',
      'stoke_caldon_canal_caa_2012',
      'commons_geograph_1415775',
      'crt_bw200_1_18_10',
      'crt_bw200_1_18_18',
    ],
  },
  {
    id: 'bridge-15-milton-canal-reach',
    title: 'Bridge No. 15 & Milton Caldon Canal Reach',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1724–1994 / 2006–2015',
    summary:
      'Upper Caldon Canal reach between Abbey Hulton and Milton encompassing Bridge No. 15, cast-iron mile post, and industrial pipe bridges, backed by Staffs RO canal plans (D3191/1/3, D3191/1/4), 1797 Leek branch plan (YHL/PO/PB/3/plan1797/T1), Sparrow Papers (D1798/167, D1798/174), Josiah Hardman tar-works records (1873–1922), British Aluminium corporate & works archives (BT 31/5856/41104, J 13/3628, SD 2018, RAIL 792/4), Bullers Ltd archives (BT 31/4891/32518, BT 34/726/32518, RAIL 532/185, 4531/2/1-11, Gazette 27186 & 44772), and 1994 Stoke-on-Trent Conservation Area notice (London Gazette Issue 53541). St Philip & St James Church (Milton) is not an NHLE listed building.',
    sourceIds: [
      'sro_d3191_1_3',
      'sro_d3191_1_4',
      'yhl_po_pb_3_plan1797_t1',
      'sro_d1798_167',
      'sro_d1798_174',
      'london_gazette_1873_hardman_24036',
      'tna_j13_9617_hardman',
      'tna_bt31_5856_41104_british_aluminium',
      'tna_j13_3628_british_aluminium',
      'sca_sd2018_british_aluminium',
      'tna_rail792_4',
      'tna_bt31_4891_32518_bullers',
      'tna_rail532_185',
      'sro_4531_2_1_4_bullers',
      'sro_4531_2_5_bullers',
      'sro_4531_2_9_bullers',
      'sro_4531_2_11_bullers',
      'london_gazette_1969_bullers_44772',
      'london_gazette_1994_caldon_ca_53541',
      'commons_geograph_2485897',
      'commons_geograph_123515',
      'commons_geograph_2485638',
      'commons_geograph_591182',
      'commons_geograph_2485892',
      'commons_geograph_2486095',
      'commons_geograph_6868648',
      'commons_geograph_6868635',
      'commons_geograph_6868628',
      'commons_geograph_6868601',
    ],
  },
  // Explicit Caldon Canal corridor exception (documented in src/data/homonymExclusions.json#corridorExceptions):
  // Stockton Brook remains excluded as a residential/Leek New Road address homonym, while this Grade II listed
  // upper Caldon Canal lock ensemble (NHLE 1374601) is retained as statutory canal-corridor context.
  {
    id: 'stockton-brook-top-lock-group',
    title: 'Stockton Brook Top Lock Group & Caldon Canal Flight (Grade II)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1779–1996 / 2007–2023',
    summary:
      'Grade II listed lock ensemble at SJ 919 518 comprising Stockton Brook Top Lock (NHLE 1374601), Lock Keepers Cottage (1188517), Stanley Road Bridge (1038128), and Stables (1038127) within Staffordshire Moorlands Caldon Canal Conservation Area Ref 469 (Entity 44006018; London Gazette Issue 54471). Documented through 1961–1977 Ministry of Transport / DoE restoration files (TNA MT 124/646, MT 88/310, ZLIB 3/125) and Transport Act 1968 s. 104 / Sch. 12.',
    sourceIds: [
      'he_listed_1374601',
      'he_listed_1188517',
      'he_listed_1038128',
      'he_listed_1038127',
      'planning_caldon_conservation_469',
      'london_gazette_1996_caldon_ca_54471',
      'tna_mt124_646',
      'tna_mt88_310',
      'tna_zlib3_125',
      'ukpga_1968_transport_act_s104',
      'commons_geograph_1479151',
      'commons_geograph_591149',
      'commons_geograph_591148',
      'commons_geograph_6105681',
      'commons_geograph_597758',
      'commons_geograph_7487676',
      'commons_geograph_3716907',
      'commons_geograph_590891',
      'commons_geograph_6105684',
    ],
  },
  {
    id: 'jack-hayes-farmhouse-milton',
    title: 'Jack Hayes Farmhouse & Upper Caldon Listed Bridges (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Grade II Listed (NHLE 1374602, 1038091, 1188955, 1188897)',
    summary:
      'Grade II listed Jack Hayes Farmhouse on the Milton/Bagnall border (NHLE 1374602), grouped with upper Caldon Canal Grade II structures at SJ 925 527 Bridge (NHLE 1038091), SJ 923 528 Milepost (1188955), and Bridge Number 29 at SJ 932 530 (1188897) within Conservation Area Ref 469.',
    sourceIds: [
      'he_listed_1374602',
      'he_listed_1038091',
      'he_listed_1188955',
      'he_listed_1188897',
      'planning_caldon_conservation_469',
      'commons_geograph_6105684',
    ],
  },
  {
    id: 'lillydale-colliery',
    title: 'Lillydale Colliery (SJ 906 471 · 1881 & 1883 Disasters)',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: 'c.1856–1922',
    summary:
      'Bucknall colliery near SJ 906 471 (~200 m from the Red Lion Inn, 266 Ruxley Road) worked from c.1856 (Forrester, Gerrard & Hawkes; 1884 C.4430 under E. Perrins). On 3 May 1881 an inrush and explosion struck the pit: specialist casualty lists (NMRS & DMM u1881-03, citing C.3241 p. 140 Acc. 10) list 9 named fatalities (including 17-year-old Samuel Biddulph, recorded as "horseman" in NMRS and "hooker on" in DMM), whereas the 1883 published abstract of Inspector Thomas Wynne’s 1881 report (NEIMME Transactions vol. XXXII, appendix pp. 6 & 16) prints 8 deaths and notes manager Enoch Perrins was acquitted at trial—pending direct inspection of original C.3241 p. 140 (Durham RO D/DMA 21/1/10). A second fatal accident claimed 15-year-old W. Moore ("Moor") on 31 Dec 1883 (C.4078 p. 34). Official BGS/MRA abandoned-mine plan catalogue records 2467 (1890), 2801 (1892), 3193 (1894), and 7423 (1922) are linked by metadata only (no public visible scans; MRA terms prohibit unauthorised reproduction).',
    sourceIds: [
      'mineral_statistics_1856_bucknall',
      'mining_mineral_statistics_1884_c4430',
      'hansard_1881_lilly_dale',
      'mines_inspector_1881_c3241',
      'neimme_1883_vol32_wynne',
      'dmm_1881_lillydale_u1881_03',
      'nmrs_1881_lillydale',
      'mines_inspector_1883_c4078',
      'dmm_1883_lillydale_u44602',
      'tna_powe7_c11824',
      'common_room_colliery_guardian',
      'staffs_uni_mining_archive',
      'keele_sneyd_s2138_lillydale',
      'bgs_mra_lillydale_plans',
      'nsmg_lillydale_abandoned_plans',
      'bucknall_st_mary_mis',
      'ia_home_office_abandoned_mines_1889',
      'hansard_1899_05_02_ubberley_eight_hours_petition',
      'tna_powe26_892_mossfield_inquiry_1940',
      'tna_powe8_1053_mossfield_interim_1940',
      'tna_coal74_8190_mossfield_scraper_1954',
    ],
  },
  {
    id: 'eaves-lane-greasley-road-abbey-hulton',
    title: 'Eaves Lane & Greasley Road, Abbey Hulton',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1922–2013',
    summary:
      'Eastern Abbey Hulton residential corridor linking pre-estate Copeland Farm (1922), interwar Stoke-on-Trent Corporation housing estates, the 403-house Sutton Dwellings Trust estate (from 1933, strictly separate from 1929 Trent Vale), and Greasley Road, documented by Bert Bentley in 1964 and revisited in 2007–2013.',
    sourceIds: [
      'pasttrack_38856',
      'tla_acc2983_219',
      'tla_acc2983_032_sutton_minutes_1931_1934',
      'tla_acc2983_033_sutton_minutes_1934_1938',
      'wellcome_b30139454_stoke_moh_1934',
      'wellcome_b30139478_stoke_moh_1936',
      'wellcome_b30139491_stoke_moh_1938',
      'hansard_1933_06_07_stoke_first_five_year_clearance',
      'lg_1922_32717_copeland_farm_abbey_hulton',
    ],
  },
  {
    id: 'bucknall-village-werrington-road-methodist',
    title: 'Bucknall Village, Werrington Road & Methodist Church',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1964–2022',
    summary:
      'Historic village core of Bucknall along Werrington Road (A52) and Townsend, pairing Bert Bentley’s October 1964 street and chapel views with Bucknall Methodist Church and Ash Road Terrace.',
    sourceIds: ['thepotteries_hanley_bucknall', 'pasttrack_38831'],
  },
  {
    id: 'eaton-park-mineral-railway-bridge',
    title: 'Eaton Park & Adderley Green Mineral Railway Bridge',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1925–2020',
    summary:
      'Surviving brick overbridge and reclaimed greenway along the former Adderley Green mineral branch serving Berry Hill and Adderley Green collieries on the southern Bucknall ridge.',
    sourceIds: ['pasttrack_38857', 'coal_authority_2026'],
  },
  {
    id: 'newhouse-court-abbey-hulton',
    title: 'Newhouse Road & Newhouse Court, Bucknall / Abbey Hulton',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1964–2017',
    summary:
      'Hillside residential streetscape off Newhouse Road connecting Bucknall and Abbey Hulton, captured by Bert Bentley in October 1964 and compared against modern Newhouse Court.',
    sourceIds: ['pasttrack_38891', 'pasttrack_38892'],
  },
  {
    id: 'bucknall-war-memorial',
    title: 'Bucknall War Memorial (Marychurch Road & A52 Werrington Road)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Post-WWI / 2006 (WMO 110138)',
    summary:
      'Staffordshire Bucknall WWI stone obelisk at the junction of Marychurch Road and Werrington Road (A52, OSGB36 SJ906474), registered on War Memorials Online (WMO 110138) and the Imperial War Museums War Memorials Register (IWM WMR 13666). Photographed on 25 January 2006 (Phil Eptlett, Geograph 120594, CC BY-SA 2.0). Official UK Planning Data NHLE checks confirm unlisted status (distinct from Lincolnshire Bucknall war memorials WMO 156898 and WMO 266061).',
    sourceIds: ['wmo_110138_bucknall_war_memorial', 'commons_2006_bucknall_war_memorial_120594'],
  },
  {
    id: 'hanley-railway-station',
    title: 'Hanley Railway Station (Potteries Loop Line)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1873–1964 / mid-1970s (Past Track 38312)',
    summary:
      'Principal Hanley station on the North Staffordshire Railway Potteries Loop Line, photographed by Bert Bentley in May 1963 shortly before passenger closure in March 1964, paired with a mid-1970s disused view and the 1897 National Railway Museum tiled mural of the Bridge Inn and Loop Line train.',
    sourceIds: [
      'pasttrack_38312',
      'pasttrack_38311',
      'pasttrack_38395',
      'pasttrack_35583',
      'commons_1970s_hanley_railway_station',
      'nrm_1988_7129',

      'commons_geograph_3006990',
      'commons_geograph_5706472',
      'commons_geograph_7515043',
    ],
  },
  {
    id: 'cobridge-station-and-tunnel',
    title: 'Cobridge Station, Tunnel & Moorcroft’s Pottery (Loop Line)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1932–2018 (Past Track 35746 / Geograph 5141292)',
    summary:
      'Potteries Loop Line corridor at Cobridge combining a 1932 steam coal train passing Cobridge Station with Bert Bentley’s October–November 1963 views of Cobridge Tunnel portal, trackbed, and Moorcroft’s Pottery beside the platforms, paired with 2016–2018 modern views.',
    sourceIds: [
      'pasttrack_35746',
      'pasttrack_35728',
      'pasttrack_35789',
      'pasttrack_16138',
      'commons_2016_cobridge_former_railway_bridge_5141292',
      'commons_2018_moorcroft_pottery_cobridge_5867574',
    ],
  },
  {
    id: 'burslem-railway-station',
    title: 'Burslem Railway Station & Hot Lane Bridge (Loop Line)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1962–2024 (Past Track 35403 / Geograph 7836760)',
    summary:
      'North Staffordshire Railway Loop Line station at Burslem and the nearby Hot Lane railway bridge, captured by Ben Brooksbank in August 1962 and Bert Bentley in November 1963 before the 1964 passenger closure, paired with 2021–2024 Loop Line greenway and Moorland Pottery views.',
    sourceIds: [
      'pasttrack_35403',
      'commons_1962_burslem_railway_station_1952820',
      'pasttrack_37951',
      'commons_2021_ncn_route_5_potteries_loop_line_burslem_6877577',
      'commons_2024_moorland_pottery_burslem_7836760',
    ],
  },
  {
    id: 'fenton-manor-station',
    title: 'Fenton Manor Station (Biddulph Valley Line & Leek Branch)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1963–2024 (Past Track 38752 / Geograph 5546606)',
    summary:
      'North Staffordshire Railway station on the Biddulph Valley line and Leek branch south of Bucknall & Northwood, photographed by Bert Bentley in April 1963 and paired with modern 2017–2024 views of Victoria Road and Fenton Park.',
    sourceIds: [
      'pasttrack_38752',
      'commons_2017_victoria_road_fenton_low_5546606',
      'tna_mt6_500_1_nsr_fenton_manor_1889',
      'tna_mt6_1063_15_nsr_fenton_level_crossing_1897',
      'tna_rail532_145_fenton_sewers_agreement_1884',
      'hansard_1964_02_12_leek_stoke_line_closure',
    ],
  },
  {
    id: 'adderley-green-bucknall-mineral-railway',
    title: 'Adderley Green to Bucknall Mineral Railway (Bentilee)',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: 'September 1964 (Past Track 38993 / 39174)',
    summary:
      'Colliery mineral railway connecting Adderley Green collieries northward toward the Bucknall junction and Biddulph Valley line, recorded by Bert Bentley in September 1964 including the Hall Hill Drive overbridge.',
    sourceIds: ['pasttrack_38993', 'pasttrack_39174'],
  },
  {
    id: 'bedford-street-locks-caldon-canal',
    title: 'Bedford Street Staircase & Planet Locks (Caldon Canal)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1963–2009 (Past Track 38342 / Geograph 603962)',
    summary:
      'Historic lock flight climbing from Etruria and Shelton Bar into Hanley on the Caldon Canal, pairing Bert Bentley’s 1963 photographs of Bedford Street Lock and Mellor’s Millers with 1970–1972 Etruria/Shelton Bar scenes and 1993–2009 Planet Lock narrowboat views.',
    sourceIds: [
      'pasttrack_38342',
      'pasttrack_38343',
      'commons_1993_planet_lock_caldon_canal_603962',
      'commons_2009_narrowboat_planet_lock_shelton_6110622',
      'commons_1993_potteries_boats_caldon_canal_604019',
      'pasttrack_17685',
      'pasttrack_17686',
    ],
  },
  {
    id: 'hanley-park-caldon-canal',
    title: 'Hanley Park & Botteslow Stretch (Caldon Canal)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1963–2010 (Past Track 35801 / Geograph 1682606)',
    summary:
      'Caldon Canal corridor running through Hanley Park and eastward past Botteslow Street and Fenton Road toward Ivy House Foundry, contrasting Bert Bentley’s 1963 photographs with 1982 and 2010 colour canal views.',
    sourceIds: [
      'pasttrack_35801',
      'pasttrack_38353',
      'commons_2010_caldon_canal_hanley_park_1682606',
      'pasttrack_38377',
      'commons_1982_caldon_canal_fenton_road_6437842',
    ],
  },
  {
    id: 'ash-hall-bucknall',
    title: 'Ash Hall, Werrington (overlooking Bucknall; WWII Cassel Hospital)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1802–1948 / 2007–2015 (Historic England, Wellcome, PMC & Geograph)',
    summary:
      'Grade II listed former residence of local potter Job Meigh (NHLE 1204508, listed 3 January 1967, NGR SJ 92882 47315; Lodge to Ash Hall Grade II NHLE 1038007, listed 8 August 1986, NGR SJ 92985 47162; dated circa 1841 by Historic England and 1837 by Staffordshire Past Track 13137; 1929 Ash Hall Golf Hotel) in the civil parish of Werrington overlooking Bucknall off Ash Bank Road / Werrington Road—wholly separate from Bucknall Hospital’s Edwardian fever-hospital pavilion wards off Eaves Lane. Following evacuation from Swaylands, Penshurst, Kent on 12 November 1940 and early-1941 structural alterations, Ash Hall served until December 1947 as the temporary wartime home of the Cassel Hospital for Functional Nervous Disorders (wartime postal address: "Ash Hall, Bucknall, Stoke-on-Trent", telephone Ash Bank 215; 30–34 wartime beds; 90 discharges in 1941), with Medical Director and Physician C. H. Rogerson, Assistant Physician Berta Andratschke, and later therapeutic-community pioneer T. F. Main, documented in Wellcome reports (uhtgrsuz, sa6wzjjn, dnjvbe35, wxkv7hsb), eight PubMed Central articles, and PETA CASSEL archives.',
    sourceIds: [
      'he_listed_1204508',
      'he_listed_1038007',
      'pasttrack_13137',
      'pasttrack_13138',
      'commons_2007_ash_hall_bucknall_335671',
      'commons_2015_ash_bank_road_a52_4578302',
      'commons_2015_the_ashbank_4578303',
      'wellcome_cassel_ash_hall',
      'wellcome_uhtgrsuz_cassel_1940',
      'wellcome_dnjvbe35',
      'wellcome_wxkv7hsb_cassel_1946_1948',
      'pmc_5092785_cassel_ash_hall',
      'peta_cassel_hospital_archive',
      'keele_1929_ash_hall_golf_menu',
      'london_gazette_15536_ash_hall_1802',
    ],
  },
  {
    id: 'all-saints-church-joiners-square',
    title: 'Church of All Saints, Joiners Square (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1913 / 2016 (National Churches Trust)',
    summary:
      'Grade II listed parish church at Joiners Square, Hanley (NHLE 1245925), consecrated as a chapelry serving the southern Leek Road and Hanley corridor (National Churches Trust, CC BY 2.0).',
    sourceIds: [
      'he_listed_1245925',
      'commons_2016_all_saints_joiners_square_30719115083',
      'london_gazette_28987_all_saints_1914',
      'london_gazette_29162_all_saints_1915',
      'london_gazette_29578_all_saints_1916',
    ],
  },
  {
    id: 'hanley-deep-pit-central-forest-park',
    title: 'Hanley Deep Pit & Central Forest Park',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1854–1962 / 1999–2024 (TNA COAL & Geograph)',
    summary:
      'Former Hanley Deep Colliery (Shelton Iron, Steel & Coal Co. Ltd.), site of the 1935 Edward Medal roof-fall rescue (London Gazette 34192) and reclaimed after closure as Central Forest Park with its memorial pithead wheel (photographed 1999–2024).',
    sourceIds: [
      'commons_2024_pithead_wheel_at_central_forest_park_7928041',
      'commons_2024_arches_at_entrance_to_central_forest_park_7928064',
      'commons_2018_central_forest_park_5881539',
      'commons_2018_lake_in_central_forest_park_hanley_6727670',
      'tna_coal74_1309_hanley_deep',
      'tna_coal80_1551_hanley_deep',
      'tna_dl43_30_5_hanley_deep',
      'london_gazette_34192_hanley_deep_1935',
      'hansard_1948_11_15_shelton_steel',
    ],
  },
  {
    id: 'sneyd-colliery-sneyd-hill',
    title: 'Sneyd Colliery (1942 Disaster) & Sneyd Hill Park',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1925–1945 / 2016–2017 (TNA POWE 8 & Geograph)',
    summary:
      'Site overlooking Sneyd Colliery where the 1 January 1942 explosion claimed 57 miners from North Staffordshire communities (documented in TNA Mines Department inquiry POWE 8/1087–1093, Cmd. 6412, and six Commons Hansard proceedings). Reclaimed landscape photographed 2016–2017.',
    sourceIds: [
      'commons_2016_sneyd_green_from_sneyd_hill_park_5207752',
      'commons_2016_cross_on_the_summit_of_sneyd_hill_park_5199966',
      'commons_2016_burslem_sneyd_hill_5209142',
      'commons_2017_holden_viaduct_5570159',
      'tna_powe8_1087_sneyd_1942',
      'tna_ast7_586_sneyd_1942',
      'sro_d4713_sneyd_colliery',
      'london_gazette_37412_sneyd_bem_1945',
      'hansard_1942_01_08_sneyd_explosion',
      'nmrs_sneyd_1942_cmd6412',
    ],
  },
  {
    id: 'botteslow-bucknall-mill-corridor',
    title: 'Botteslow, Bucknall & Milton Mill Corridor',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1795–1968 / 1963–2020 (SRO D1798, Past Track & Geograph)',
    summary:
      'Water- and flint-grinding mill corridor along the River Trent and Caldon Canal documented through Botteslow Flint Mill deeds (SRO D1798/554/2/2, BT 31/13930/122973, 1915 Gazette 29171) and Bucknall Mill on Ruxley Road (1968 Gazette 44710). Photographed 1963–2020.',
    sourceIds: [
      'commons_2020_the_caldon_canal_between_bridges_15_and_14_6644895',
      'commons_2011_caldon_canal_north_of_bucknall_stoke_on_tr_2484121',
      'commons_2007_bagnall_road_milton_342027',
      'sro_d1798_554_2_2_botteslow_mill',
      'tna_bt31_13930_122973_botteslow',
      'london_gazette_29171_botteslow_mill_1915',
      'london_gazette_44710_bucknall_mill_1968',
      'lg_w86_24273_6337_botteslow_arms_1875',
    ],
  },
  {
    id: 'hanley-municipal-cemetery',
    title: 'Hanley Municipal Cemetery & Grade II Chapels/Lodges',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1858–1963 / 2011–2020 (TNA MH 13, NHLE & Geograph)',
    summary:
      'Opened in 1860 after Order in Council 22126 (1858) vested Burial Board powers in Hanley Borough Council and closed overcrowded churchyards (1865 Gazette 22928). Cross-references Grade II listed Chapels (NHLE 1220184) and South/North Lodges (NHLE 1195844, 1290460). Photographed 2011–2020.',
    sourceIds: [
      'commons_2020_hanley_cemetery_chapels_6371060',
      'commons_2011_hanley_cemetery_and_chapels_2629398',
      'commons_2012_hanley_cemetery_5706226',
      'commons_2012_hanley_cemetery_5706307',
      'commons_2015_hanley_cemetery_from_the_trent_mersey_cana_4596237',
      'commons_2011_canal_by_hanley_cemetery_in_stoke_on_trent_7149758',
      'commons_2014_canal_by_hanley_cemetery_stoke_on_trent_6937297',
      'commons_2014_trent_and_mersey_canal_by_hanley_cemetery_6937291',
      'commons_2011_trent_and_mersey_canal_by_hanley_cemetery__2472210',
      'tna_mh13_84_53_hanley_burial',
      'tna_hlg1_742_hanley_cemetery',
      'london_gazette_22126_hanley_burial_board_1858',
      'london_gazette_22928_churchyard_closures_1865',
      'nhle_1220184_hanley_cemetery_chapels',
      'london_gazette_21916_st_johns_hanley_burials_1856',
      'london_gazette_21981_st_marks_shelton_burials_1857',
      'tna_mh13_84_181_stamer_shelton_1860',
      'tna_ho45_10305_119620_hanley_burials_1904',
    ],
  },
  {
    id: 'hanley-etruria-gasworks-utilities',
    title: 'Hanley & Etruria Gasworks, Sewage & Electric Utilities',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1864–1957 / 1974–2016 (SCA SD4842, Hansard & Geograph)',
    summary:
      'Municipal utilities serving Bucknall and Hanley: 1864 Hanley Gas Consumers Co. supply (Gazette 22913; SCA SD 2005), 1890–1891 Cemetery Road electric lighting (Gazette 26109; POWE 12/135), 1906 Leek Road sewage works land conveyance (SCA SD4842/35/2), 1926–1927 Corporation Acts, and the 1957 Commons gas-liquor debate. Photographed 1974–2016.',
    sourceIds: [
      'commons_1974_stoke_on_trent_gas_works_etruria_steam_eng_6250216',
      'commons_2015_gas_works_bridge_no_116_4574930',
      'commons_2016_etruria_gas_installation_on_a53_5143886',
      'sca_sd4842_35_2_hanley_sewage_1906',
      'sca_sd2005_hanley_gas_consumers',
      'tna_powe12_135_hanley_electricity',
      'london_gazette_22913_hanley_gas_1864',
      'london_gazette_26109_hanley_electric_1890',
      'ukla_1926_c100_stoke_corp_act',
      'ukla_1927_c18_stoke_gas_act',
      'hansard_1957_03_05_gas_liquor_trent',
    ],
  },
  {
    id: 'hanley-park-registered-garden',
    title: 'Hanley Park (Grade II* Registered Park & Garden)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1892–1897 / 1928–2021 (NHLE 1001328, CA 22, BfA, Past Track & Geograph)',
    summary:
      'Grade II* Registered Park and Garden (NHLE 1001328; Stoke Conservation Area 22, adjacent to Caldon Canal CA 21), designed by Thomas H. Mawson (WDB 86/9/27; HLG 6/852) and opened in 1897 with Pavilion, Bandstand, Boathouse, and Caldon Canal bridges. Photographed 1928–2021.',
    sourceIds: [
      'commons_2021_hanley_park_bandstand_and_pavilion_6758938',
      'commons_2009_upper_park_bridge_1415672',
      'commons_2017_bridge_5b_caldon_canal_hanley_park_5588387',
      'commons_2009_caldon_canal_near_hanley_park_stoke_on_tre_6110390',
      'commons_2009_caldon_canal_in_hanley_park_stoke_on_trent_6110393',
      'commons_2019_caldon_canal_east_of_hanley_park_stoke_on__6367478',
      'nhle_1001328_hanley_park',
      'planning_hanley_park_conservation_22',
      'tna_wdb86_9_27_mawson_hanley_park',
      'tna_hlg6_852_hanley_park',
      'hansard_2023_09_13_heritage_conservation',
    ],
  },
  {
    id: 'joiners-square-caldon-gateway',
    title: 'Joiners Square, Bullers Works & Caldon Quay Gateway',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1863–1980 / 1900–2024 (SRO 4531, Gazette, Past Track & Geograph)',
    summary:
      'Western Leek Road and Caldon Canal gateway documented by the 1863 ceramic patent (Gazette 22753), 1867 Honey Field conveyance (D3272/5/11/38), 1951–1959 Bullers Ltd. Joiners Square Works plans (4531/3/1–6), 1966 Joiners Square Post Office file (NSC 62/56), and 1980 Pastoral Measure Order (Gazette 48195). Photographed 1900–2024.',
    sourceIds: [
      'commons_2012_joiners_square_3234064',
      'commons_2014_leek_road_a52_4068561',
      'commons_2009_caldon_canal_near_joiner_s_square_in_stoke_6088528',
      'commons_2019_caldon_canal_near_joiner_s_square_stoke_on_6367562',
      'commons_2024_buildings_on_caldon_quay_7769308',
      'sro_d3272_5_11_38_honey_field_1867',
      'sro_4531_3_1_bullers_joiners_sq',
      'tna_nsc62_56_joiners_sq_po_1966',
      'london_gazette_22753_joiners_sq_patent_1863',
      'london_gazette_48195_pastoral_measure_1980',

      'commons_geograph_5747512',
      'commons_geograph_4435765',
      'commons_geograph_1992601',
    ],
  },
  {
    id: 'bentilee-ubberley-postwar-estate',
    title: 'Bentilee, Ubberley & Bucknall New Road Post-War Renewal',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1950–1972 / 1960s–2019 (TNA HLG, Gazette, Past Track & Geograph)',
    summary:
      'Post-war civic renewal across Bentilee, Ubberley, Birches Head, and Bucknall New Road: 1950 atmospheric pollution file (HLG 55/58), 1951 Ubberley Road Housing Order (HLG 23/29056), 1959 Commons Ubberley sub-post office reply, 1962 & 1966 Clean Air Smoke Control Orders (Gazette 42812, 43910), and Birches Head allotments CPOs (MAF 48/807, 847). Photographed 1960s–2019.',
    sourceIds: [
      'commons_2019_bentilee_community_centre_6212250',
      'commons_2019_the_hollybush_bentilee_6212255',
      'commons_2014_houses_off_dividy_road_4068692',
      'commons_2011_regeneration_bucknall_new_road_hanley_2455199',
      'commons_2018_allotments_by_the_caldon_canal_5748202',
      'tna_hlg55_58_stoke_air_pollution_1950',
      'tna_hlg23_29056_ubberley_housing_1951',
      'tna_maf48_807_birches_head_allotments',
      'london_gazette_42812_smoke_control_1962',
      'london_gazette_43910_smoke_control_1966',
      'london_gazette_43994_ubberley_po_1966',
      'hansard_1959_01_21_ubberley_post_office',
    ],
  },
  {
    id: 'travellers-rest-inn-bucknall',
    title: 'Travellers Rest, Queen of Hearts & Corridor Inns',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1618–1939 / 2007–2015 (SRO Licensing, Gazette & Geograph)',
    summary:
      "Historic Bucknall and Milton public houses documented via 1618 Pirehill North alehouse recognisances (Q/SR/146), 1788–1856 Bowling Green Inn deeds (D3272/5/20/2/2-35), Friendly Society notices at Travellers' Rest Bucknall (1876 Gazette 24338; 1912 Gazette 28646), and Parker's Burslem Brewery archives (SD1273). Photographed 2007–2015.",
    sourceIds: [
      'commons_2015_the_travellers_rest_4535448',
      'commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639',
      'commons_2007_travellers_rest_milton_341300',
      'sro_qsr146_pirehill_alehouses_1618',
      'sro_d3272_5_20_2_bowling_green_inn',
      'sca_sd1273_parkers_burslem_brewery',
      'london_gazette_24338_travellers_rest_1876',
      'london_gazette_28646_travellers_rest_1912',
    ],
  },
  {
    id: 'village-tavern-joiners-square',
    title: 'The Village Tavern, Joiners Square & Hanley Licensing',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1878–1939 / 2014–2015 (SRO D3612, Gazette & Geograph)',
    summary:
      'Historic corridor public house at Joiners Square documented alongside Hanley Licensing District registers (D3612/8/2/1, 6), Stoke-on-Trent Compensation Authority minutes (D3612/8/6/1), 1936 Bridge Inn notice (Gazette 34344), and 1939 Parker’s Burslem Brewery transfer (Gazette 34702). Photographed 2014–2015.',
    sourceIds: [
      'commons_2015_the_village_tavern_joiner_s_square_4520552',
      'commons_2014_the_village_tavern_4068564',
      'sro_d3612_8_2_1_hanley_licensing',
      'sro_d3612_8_6_1_stoke_compensation',
      'london_gazette_34344_bridge_inn_1936',
      'london_gazette_34702_parkers_brewery_1939',
    ],
  },
  {
    id: 'bucknall-methodist-pentecostal-chapels',
    title: 'Bucknall Methodist & Pentecostal Chapels (1821–2009)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1813–1851 / 1964–2009 (TNA HO 129, VCH, Past Track & Geograph)',
    summary:
      'Corridor Nonconformist heritage verified through 1813/1821 Quarter Sessions meeting-house certificates (Q/SBm/Bdle 24), 1851 Religious Census returns (HO 129/371/41 Bucknall Methodist New Connexion erected 1821; HO 129/371/13 Bucknall Wesleyan; HO 129/371/9 Northwood; HO 129/371/19 Eastwood Vale), Chancery C 54 trust deeds, 1965–1968 London Gazette cancellations of Ebenezer and Townsend chapels on Ruxley Road, and VCH Staffordshire Vol. 8 pp. 276–307. Photographed 1964–2009.',
    sourceIds: [
      'commons_2009_bucknall_methodist_church_2449041',
      'commons_2007_bucknall_pentecostal_church_339402',
      'tna_ho129_371_41_bucknall_mnc_1851',
      'tna_ho129_371_13_bucknall_wesleyan_1851',
      'tna_ho129_371_19_eastwood_vale_mnc_1851',
      'tna_c54_10698_1_chapel_trust_deed',
      'sro_qsbm_bdle24_1821_chapel_cert',
      'london_gazette_1965_ebenezer_bucknall_43699',
      'london_gazette_1968_townsend_bucknall_44645',
      'ukla_1855_places_of_worship_registration_act',
      'ukla_1929_methodist_church_union_act',
      'vch_staffs_vol8_pp276_307',
    ],
  },
  {
    id: 'milton-baptist-chapel',
    title: 'Milton Baptist Church & Former 1880 Congregational Chapel',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1851–2013 / 2007 (TNA HO 129, Gazette & Geograph)',
    summary:
      'Milton Nonconformist chapel corridor documented from the 1851 Milton Wesleyan Religious Census return (HO 129/372/8) and 1880 Congregational Chapel through the 22 October 2013 London Gazette Marriage Act registration (L-60664-1925018) linking 2–16 Meadow Street to the disused Mill Rise Road chapel. Photographed 2007.',
    sourceIds: [
      'commons_2007_baptist_church_milton_339283',
      'tna_ho129_372_8_milton_wesleyan_1851',
      'london_gazette_60664_milton_baptist_2013',
      'vch_staffs_vol8_pp276_307',
    ],
  },
  {
    id: 'carmountside-caldon-canal-reach',
    title: 'Caldon Canal at Carmountside & Birches Head Reach',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1920 / 2015 (Past Track & Geograph)',
    summary:
      'Industrial and wooded reach of the Caldon Canal running along the Trent valley floor between Birches Head and Carmountside (53.0405, -2.1535).',
    sourceIds: ['pasttrack_32848', 'commons_geograph_6868687', 'crt_caldon_canal_history'],
  },
  {
    id: 'milton-bridge-18-caldon-canal',
    title: 'Milton Bridge (Bridge No. 18), Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1964 / 2011–2024 (Bert Bentley & Geograph)',
    summary:
      'Road bridge carrying Bagnall Road over the Caldon Canal at Milton (Bridge No. 18, 53.04906, -2.14719), photographed by Bert Bentley in June 1964 and revisited 2011–2024.',
    sourceIds: [
      'pasttrack_33171',
      'commons_geograph_7770328',
      'commons_geograph_7637895',
      'commons_geograph_2486980',
    ],
  },
  {
    id: 'hanley-pottery-bucknall-new-road',
    title: 'Hanley Pottery & Bucknall New Road (SJ 888 471)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1937–1951 (Britain from Above Aerofilms)',
    summary:
      'Interwar and post-war Aerofilms aerial coverage (EPW053357, EAW036103–04) over Hanley Pottery and terraced streets flanking Bucknall New Road at OS grid SJ 888 471.',
    sourceIds: ['bfa_epw053357', 'bfa_eaw036104', 'bfa_eaw036103'],
  },
  {
    id: 'trent-sanitary-works-caldon-canal',
    title: 'Trent Sanitary Works & Caldon Canal (SJ 889 470)',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1931–1951 (Britain from Above Aerofilms) & 2012',
    summary:
      'Interwar (1931, 1937) and post-war (18 May 1951) Aerofilms oblique aerials of Trent Sanitary Works along the Caldon Canal at the eastern edge of Aerofilms coverage (SJ 889 470), paired with a 27 June 2012 towpath view of surviving pottery bottle kilns along the same canal reach.',
    sourceIds: [
      'bfa_epw036110',
      'bfa_epw053358',
      'bfa_eaw036100',
      'bfa_eaw036099',
      'bfa_eaw036096',
      'commons_geograph_3022072',
    ],
  },
  {
    id: 'bucknall-new-road-corridor',
    title: 'Bucknall New Road Corridor, Hanley',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1937 / 2011 (Aerofilms EPW053357 & Geograph)',
    summary:
      'Western approach from Hanley towards Limekiln Bank and Bucknall along Bucknall New Road, contrasting dense 1937 potbanks with the post-clearance corridor.',
    sourceIds: ['bfa_epw053357', 'commons_geograph_2455197'],
  },
  {
    id: 'adderley-green-colliery-anchor-road',
    title: 'Adderley Green Colliery & Anchor Road Greenway',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1925 / 2014 (ThePotteries.org & Geograph)',
    summary:
      'Former Adderley Green Colliery pithead and sidings south of Bucknall along Anchor Road, reclaimed into greenway footpaths.',
    sourceIds: [
      'potteries_adderley_green_colliery_1925',
      'commons_geograph_4068716',
      'coal_authority_2026',
    ],
  },
  {
    id: 'ruxley-road-bucknall-village',
    title: 'Ruxley Road (formerly High Street), Bucknall',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1964 / 2012–2017 (Bert Bentley & Geograph)',
    summary:
      'Historic Bucknall village thoroughfare descending towards the River Trent valley and George Edwards’ Flint Mill, photographed by Bert Bentley in October 1964.',
    sourceIds: ['pasttrack_38932', 'sca_sd1395_edwards', 'pasttrack_38889_38886'],
  },
  {
    id: 'birches-head-bridge-15-caldon-canal',
    title: 'Birches Head Crossing & Bridge No. 15, Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: 'c.1953 / 2014–2019 (ThePotteries.org & Geograph)',
    summary:
      'Former mineral railway level crossing and Bridge No. 15 carrying Birches Head Road across the Caldon Canal (53.03868, -2.14917).',
    sourceIds: [
      'planning_caldon_conservation_21',
      'potteries_birches_head_crossing_1953',
      'commons_geograph_3856888',
      'commons_geograph_5564170',
      'commons_geograph_6372217',
    ],
  },
  {
    id: 'etruria-staircase-lock-caldon-junction',
    title: 'Etruria Staircase Lock & Caldon Canal Junction',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1978 / 2004 (Geograph)',
    summary:
      'Two-rise staircase lock at Etruria Junction connecting the Caldon Canal branch with the Trent & Mersey Canal (SJ 871 471).',
    sourceIds: [
      'commons_1978_etruria_bottom_lock_4464810',
      'commons_etruria_staircase_lock_geograph_315836',
      'crt_caldon_canal_history',
      'crt_d0901_01',
      'crt_d0901_03',
      'crt_d0901_05',
      'crt_d0901_07',
      'crt_d0901_09',
      'crt_d0901_11',
      'crt_d0901_13',
      'crt_d0901_15',
      'crt_d0901_17',
    ],
  },
  {
    id: 'travellers-rest-milton',
    title: 'The Travellers Rest, Leek Road, Milton',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1982 / 2007 (Past Track & Geograph)',
    summary:
      'Roadside public house on Leek Road, Milton, photographed in 1982 (Past Track 330) and revisited in February 2007 (Geograph 341300).',
    sourceIds: ['pasttrack_330', 'commons_2007_travellers_rest_milton_341300'],
  },
  {
    id: 'botteslow-street-bridge-caldon-canal',
    title: 'Botteslow Street & Road Bridge, Caldon Canal',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1963 / 2009 (Bert Bentley & Geograph)',
    summary:
      'Caldon Canal road crossing at Botteslow Street in Hanley (SJ 890 464), documented by Bert Bentley in August 1963 and revisited in September 2009.',
    sourceIds: ['pasttrack_38377', 'commons_botteslow_road_bridge_near_hanley_stoke_on'],
  },
  {
    id: 'abbey-level-crossing-hulton',
    title: 'Abbey Level Crossing (Biddulph Valley Line), Abbey Hulton',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1965 / 2019 (Past Track & Geograph)',
    summary:
      'Level crossing where the Biddulph Valley Railway crossed Leek Road at Abbey Hulton (SJ 900 490), photographed in February 1965 and as a disused greenway crossing in February 2019.',
    sourceIds: ['pasttrack_31637', 'commons_2019_abbey_level_crossing_disused_6080367'],
  },
  {
    id: 'eastwood-emma-bridgewater-pottery',
    title: 'Eastwood & Emma Bridgewater Pottery, Lichfield Street',
    category: 'Historic Photo',
    isCoreLandmark: false,
    era: '1963 / 2024 (Bert Bentley & Geograph)',
    summary:
      'Victorian pottery works beside the Caldon Canal on Lichfield Street, Hanley (SJ 887 469), photographed by Bert Bentley in August 1963 and surviving today as the Emma Bridgewater factory.',
    sourceIds: ['pasttrack_32696', 'commons_2024_eastwood_pottery_hanley_7769316'],
  },
  {
    id: 'lichfield-street-bridge-caldon-canal',
    title: 'Lichfield Street Bridge (No. 8), Joiners Square',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1974 / 2019 (Past Track & Geograph)',
    summary:
      'Caldon Canal bridge carrying Lichfield Street near Joiners Square (SJ 885 467), documented in 1974 beside the former Bridge Inn and photographed in September 2019.',
    sourceIds: ['pasttrack_17668', 'commons_2019_lichfield_street_bridge_joiners_square_6367629'],
  },
  {
    id: 'factory-bridge-british-aluminium-milton',
    title: 'Factory Bridge & British Aluminium Works, Milton',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1954 / 2019 (CRT Archive & Geograph)',
    summary:
      'Caldon Canal crossing serving the former British Aluminium works at Milton (SJ 899 497), photographed during the 19 September 1954 British Waterways inspection and in September 2019.',
    sourceIds: ['crt_bw192_3_2_1_5_9', 'commons_2019_factory_bridge_milton_caldon_canal_6372240'],
  },
  {
    id: 'caldon-canal-northwood-towpath',
    title: 'Caldon Canal Northwood & Bucknall Towpath',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1954 / 2023 (CRT Archive & Geograph)',
    summary:
      'Caldon Canal towpath along the Northwood–Bucknall valley edge (SJ 895 479), contrasting the September 1954 British Waterways inspection view with the wooded modern canal reach.',
    sourceIds: ['crt_bw192_3_2_1_5_24', 'commons_2023_caldon_canal_northwood_7491267'],
  },
  {
    id: 'st-bartholomew-norton-in-the-moors',
    title: 'Church of St Bartholomew, Norton-in-the-Moors (NHLE 1195835)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Pre-1800 / Listed 1951 (Grade II)',
    summary:
      'Grade II listed parish church of Norton-in-the-Moors (SJ 893 514, NHLE 1195835, listed 2 October 1951), documented in the 1843 Tithe Award (IR 29/32/162), 1851 Religious Census (HO 129/372/2), and Staffordshire CRO parish registers from 1576.',
    sourceIds: [
      'nhle_1195835_st_bartholomew_norton',
      'tna_ho129_372_2_norton_1851',
      'sro_norton_parish_d3525_d6710',
      'commons_2022_st_bartholomew_norton_7375703',
      'commons_2006_st_bartholomew_norton_488691',
    ],
  },
  {
    id: 'fenton-town-hall-court-house',
    title: 'Fenton Town Hall & Court House (Fenton–Botteslow Boundary)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Victorian',
    summary:
      'Civic heart of historic Fenton Vivian and Fenton Culvert adjoining the Botteslow tithe township (VCH Staffs Vol. 8 pp. 205–224; TNA IR 29/32/32, IR 30/32/32).',
    sourceIds: [
      'vch_w86_staffs_vol8_fenton',
      'tna_w86_ir29_32_32_fenton_tithe',
      'tna_w86_ir30_32_32_fenton_tithe_map',
      'tna_w86_ir18_9359_fenton_tithe_file',
      'tna_w86_ir18_9360_fenton_tithe_file',
      'tna_w86_sd4842_12_1_32_botteslow_1653',
      'tna_w86_sd4842_12_1_34_botteslow_1764',
      'commons_w86_geograph_3194105',
      'commons_w86_geograph_333055',
    ],
  },
  {
    id: 'bagnall-st-chads-church',
    title: 'Church of St Chad & Bagnall Village Heritage (Bucknall-cum-Bagnall)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Medieval',
    summary:
      'Historic chapelry linked to Bucknall parish in Hearth Tax (TNA E 179/344/418, E 179/344/732) and tithe records (IR 18/9247), centred on Grade II Church of St Chad (NHLE 1038123) and ten neighbouring Grade II village buildings.',
    sourceIds: [
      'tna_w86_e179_344_418_bagnall_hearth_1670',
      'tna_w86_e179_344_732_bagnall_hearth_1671',
      'tna_w86_ir18_9247_bagnall_tithe',
      'tna_w86_ece_11_7_143_40_bagnall_map',
      'tna_w86_bc_12_4_4_bagnall_faculty',
      'tna_w86_bc_12_6_2_bagnall_faculty',
      'tna_w86_bc_12_11_6_bagnall_faculty',
      'tna_w86_d1798_182_bagnall_hall_deeds',
      'nhle_w86_1037997',
      'nhle_w86_1038119',
      'nhle_w86_1038120',
      'nhle_w86_1038121',
      'nhle_w86_1038122',
      'nhle_w86_1038123',
      'nhle_w86_1038124',
      'nhle_w86_1038125',
      'nhle_w86_1038126',
      'nhle_w86_1188566',
      'nhle_w86_1374600',
      'lg_w86_26575_7044_bucknall_bagnall_1894',
      'commons_w86_geograph_7949254',
      'commons_w86_geograph_2557482',
      'commons_w86_geograph_1046413',
      'commons_w86_geograph_339373',
      'commons_w86_geograph_339316',
      'commons_w86_geograph_6501550',
    ],
  },
  {
    id: 'st-maria-goretti-bentilee',
    title: 'St Maria Goretti RC Church & St Stephen, Bentilee',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Post-War',
    summary:
      'Post-war Catholic and Anglican estate churches serving Bentilee and eastern Bucknall, documented in Birmingham Archdiocesan Archives (P263) and London Gazette marriage registration (Issue 42358, 1961).',
    sourceIds: [
      'tna_w86_baa_p263_bucknall_st_maria_goretti',
      'tna_w86_baa_p259_abbey_hulton_st_benedict',
      'lg_w86_42358_3785_st_maria_goretti_1961',
      'lg_w86_35373_7007_st_benedict_1941',
      'lg_w86_34565_6713_abbey_hulton_1938',
      'commons_w86_geograph_3562832',
      'commons_w86_geograph_335682',
    ],
  },
  {
    id: 'st-andrews-sneyd-green',
    title: 'St Andrew Parish Church, Sneyd Green & Birches Head Parishes',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Interwar',
    summary:
      'Interwar and post-war corridor parishes documented in Staffs CRO mission records (N14498929), Birmingham Archdiocesan Archives (P261), and London Gazette Ecclesiastical Commissioners grants (1924, 1928, 1939, 1956).',
    sourceIds: [
      'tna_w86_scro_n14498929_sneyd_green_st_andrew',
      'tna_w86_baa_p261_birches_head_st_george',
      'lg_w86_32916_2073_st_george_1924',
      'lg_w86_33432_6801_st_george_1928',
      'lg_w86_34721_7288_st_andrew_1939',
      'lg_w86_40740_1815_st_andrew_1956',
      'commons_w86_geograph_358924',
    ],
  },
  {
    id: 'hazelhurst-aqueduct-and-locks',
    title: 'Hazelhurst Aqueduct, Junction & Locks (Upper Caldon Canal)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: 'Georgian',
    summary:
      'Grade II listed Hazlehurst Aqueduct (NHLE 1038095) carrying the 1797 Leek Branch (37 Geo. 3 c. 36) over the main Caldon Canal, paired with Hazelhurst Junction and lock flight into the Churnet Valley.',
    sourceIds: [
      'ukla_w86_1797_caldon_leek_branch',
      'lg_w86_15408_1153_caldon_1801',
      'lg_w86_16522_1810_endon_branch_1811',
      'hansard_w86_2007_hazelhurst_aqueduct',
      'hansard_w86_2007_caldon_restoration',
      'hansard_w86_2008_caldon_canal',
      'hansard_w86_2020_churnet_caldon',
      'hansard_w86_2022_caldon_waterways',
      'nhle_w86_1038095',
      'nhle_w86_1294551',
      'nhle_w86_1038088',
      'nhle_w86_1374623',
      'nhle_w86_1241426',
      'nhle_w86_1038097',
      'nhle_w86_1037808',
      'nhle_w86_1074944',
      'nhle_w86_1374588',
      'commons_w86_geograph_7935040',
      'geograph_w86_6414693',
      'commons_w86_geograph_3927358',
      'geograph_w86_590299',
      'commons_w86_geograph_5279254',
      'commons_w86_geograph_7935035',
    ],
  },
  {
    id: 'cheddleton-flint-mill',
    title: 'Cheddleton Flint Mill (Grade II* Complex)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: 'Georgian',
    summary:
      'Six Grade II* listed water-powered flint-grinding structures (NHLE 1038107, 1374593, 1188760, 1188754, 1038106, 1294611) preserving the wet flint-grinding process patented by Thomas Benson in 1726 and 1731 (TNA SP 35/62/90, SP 36/25/99).',
    sourceIds: [
      'tna_w86_sp35_62_90_thomas_benson_1726',
      'tna_w86_sp36_25_99_thomas_benson_1731',
      'lg_w86_56237_21_cheddleton_mbe_2001',
      'nhle_w86_1038107',
      'nhle_w86_1374593',
      'nhle_w86_1188760',
      'nhle_w86_1188754',
      'nhle_w86_1038106',
      'nhle_w86_1294611',
      'commons_w86_geograph_2836146',
      'commons_w86_geograph_2836070',
      'commons_w86_geograph_589625',
    ],
  },
  {
    id: 'froghall-basin-upper-caldon',
    title: 'Froghall Basin Wharf, Consall Lime Kilns & Churnet Valley',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: 'Georgian',
    summary:
      'Eastern limestone terminus of the Caldon Canal (Froghall Wharf warehouse NHLE 1038041), Scheduled Monument Consall Lime Kilns (NHLE 1021002), and Churnet Valley Railway corridor (TNA RAIL 532/28; SI 1996/1267).',
    sourceIds: [
      'ukla_w86_1996_churnet_valley_order',
      'lg_w86_20671_4933_churnet_1846',
      'lg_w86_22568_4822_churnet_1861',
      'lg_w86_24906_6302_froghall_1880',
      'tna_w86_rail532_28_churnet_valley',
      'tna_w86_yhl_1846_churnet_plan',
      'tna_w86_yhl_1847_churnet_plan',
      'nhle_w86_1021002',
      'nhle_w86_1038041',
      'nhle_w86_1189068',
      'nhle_w86_1294410',
      'nhle_w86_1374636',
      'nhle_w86_1374662',
      'nhle_w86_1188818',
      'nhle_w86_1189083',
      'nhle_w86_1038042',
      'commons_w86_geograph_1731559',
      'commons_w86_geograph_2449527',
    ],
  },
  {
    id: 'leek-tunnel-east-portal',
    title: 'Leek Tunnel East Portal (Caldon Canal Leek Branch)',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: 'Georgian',
    summary:
      '130-yard brick-lined canal tunnel on the Caldon Canal Leek Branch authorized by 37 Geo. 3 c. 36 (1797) and documented in Parliamentary Acts and plans (1776–1802).',
    sourceIds: [
      'ukla_w86_1797_caldon_leek_branch',
      'tna_w86_yhl_1776_caldon_act',
      'tna_w86_yhl_1783_caldon_act',
      'tna_w86_yhl_1802_caldon_act',
      'tna_w86_yhl_1802_caldon_plan',
      'tna_w86_d1981_1_37_caldon_canal',
      'tna_w86_zspc11_368_19_caldon_rail',
      'commons_w86_geograph_6426552',
    ],
  },
  {
    id: 'falcon-works-hanley',
    title: 'Falcon Works (J. H. Weatherby & Sons), Hanley',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1891–2026',
    summary:
      'Grade II listed pottery manufactory on Town Road / High Street, Hanley, operated by J. H. Weatherby & Sons from 1891 and photographed by Bert Bentley in October 1963.',
    sourceIds: ['nls_os_25inch_staffs', 'vch_staffs_vol8'],
  },
  {
    id: 'bethesda-methodist-chapel-hanley',
    title: 'Bethesda Methodist Chapel, Albion Street, Hanley',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1819–2026',
    summary:
      'Grade II* listed Methodist New Connexion chapel ("Cathedral of the Potteries") on Albion Street, Hanley, rebuilt in 1819 and documented by TNA RG 4/3199 & RG 4/2724 baptism registers (1797–1837), 1837 London Gazette Marriage Act registration (Issue 19542), 1851 Religious Census attendance (HO 129/371/18: 632 morning, 760 evening), and the 1848 Methodist New Connexion Jubilee volume.',
    sourceIds: [
      'nls_os_25inch_staffs',
      'vch_staffs_vol8_hanley_churches',
      'commons_w88_geograph_5614250',
      'tna_rg4_3199_bethesda_shelton_1797_1820',
      'tna_rg4_2724_bethesda_shelton_1803_1837',
      'tna_ho129_371_18_bethesda_shelton_1851',
      'tna_c54_13799_2_shelton_mnc_1849',
      'london_gazette_1837_bethesda_shelton_19542',
      'ia_jubilee_methodist_new_connexion_1848',
    ],
  },
  {
    id: 'moorcroft-pottery-cobridge',
    title: 'Moorcroft Pottery & Former Cobridge Station',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1913–2026',
    summary:
      'Art-pottery factory built in 1913 by William Moorcroft beside the Potteries Loop Line at Cobridge Station on Sandbach Road.',
    sourceIds: ['nls_os_25inch_staffs', 'vch_staffs_vol8'],
  },
  {
    id: 'dividy-road-bucknall',
    title: 'Dividy Road (A5272), Bucknall & Bentilee',
    category: 'Railway & Transport',
    isCoreLandmark: false,
    era: '1950s–2026',
    summary:
      'Arterial corridor (renamed from Longton Road) linking Bucknall village south-eastwards past Bentilee and Fenton Park towards Longton.',
    sourceIds: ['nls_os_natgrid_10k', 'commons_w88_geograph_4068653'],
  },
  {
    id: 'beverley-drive-bentilee',
    title: 'Beverley Drive, Bentilee Estate',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1951–2026',
    summary:
      'Central boulevard of Stoke-on-Trent’s post-war Bentilee municipal housing estate built east of Bucknall in the early 1950s.',
    sourceIds: ['nls_os_natgrid_10k', 'commons_w88_geograph_3562856'],
  },
  {
    id: 'birches-head-water-reservoir',
    title: 'Birches Head Water Reservoir & Staffordshire Potteries Waterworks',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1846–1963 / 2007',
    summary:
      'Ridge-top service reservoir above Birches Head and Sneyd Green fed by Moorlands springs from Wall Grange under the Staffordshire Potteries Waterworks Acts (1847–1928) and Water Board supply network.',
    sourceIds: [
      'ukla_1847_staffs_potteries_waterworks',
      'london_gazette_22448_waterworks_ext_1860',
      'commons_severn_trent_reservoir_at_birches_head_sne',
      'pasttrack_p6a3_38272',
      'pasttrack_p6a3_30528',
    ],
  },
  {
    id: 'berry-hill-brickworks',
    title: 'Berry Hill Colliery & Brickworks (Fenton)',
    category: 'Geology & Mining',
    isCoreLandmark: false,
    era: '1748–1977',
    summary:
      'Historic North Staffordshire deep colliery and fireclay brickworks complex spanning Botteslow and Fenton south of Bucknall & Northwood Station.',
    sourceIds: [
      'sro_dw1733_c_3_96_berry_hill',
      'london_gazette_1969_berry_hill_44961',
      'pasttrack_7089',
    ],
  },
  {
    id: 'hartshill-royal-infirmary-and-workhouse',
    title: 'North Staffordshire Royal Infirmary & Spittals Workhouse, Hartshill',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1866–1948 / 2025',
    summary:
      'Hartshill ridge campus combining the voluntary North Staffordshire Royal Infirmary (moved here from Etruria in 1869) and the neighbouring London Road Public Assistance Institution (formerly Spittals Workhouse, later City General Hospital), now Royal Stoke University Hospital.',
    sourceIds: ['bfa_epw020009', 'bfa_epw020067', 'commons_2025_aerial_view_of_royal_stoke_uni'],
  },
  {
    id: 'botteslow-manor-brook-house',
    title: 'Botteslow Manor & Brook House Valley',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1310–2009',
    summary:
      'Historic Botteslow Manor and the c.1636 timber-framed Brook House valley between Botteslow and Bucknall, documented across 1564 Tudor grants, seventeenth-century wills, 1787–1808 manor fines and potworks, 1851–1893 coal leases beneath Brookhouse Farm, Ubberley Farm Estates (1954), and the 1974 dismantling of Brook House.',
    sourceIds: [
      'sro_d1229_1_3_15i_botteslow_gift_1564',
      'sro_d1229_1_3_9_botteslow_manor_fine_1787',
      'sro_d1798_684_26_2_brookhouse_botteslow_minerals',
      'pasttrack_12310',
      'pasttrack_13145',
      'pasttrack_42602',
    ],
  },
  {
    id: 'ash-hall-lodge-meigh-estate',
    title: 'Ash Hall Entrance Lodge & Meigh Estate, Werrington Road',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1750–1939',
    summary:
      'Grade II listed Entrance Lodge (NHLE 1038007, NGR SJ 92985 47162) and pre-war parkland of the Ash Hall estate built for Hanley potter Job Meigh above Bucknall, traced from 1750s title deeds, 1802–1815 Meigh & Hicks conveyances, the 1853 Chancery suit Meigh v Leak, and the 1929 Ash Hall Golf Hotel.',
    sourceIds: [
      'he_listed_1038007',
      'he_listed_1204508',
      'sca_sd1256_emt11_802_meigh_hicks_1802',
      'tna_c15_53_m76_meigh_v_leak_1853',
      'tna_bt43_66_100816_charles_meigh_design_1855',
      'keele_1929_ash_hall_golf_menu',
      'thepotteries_maps_1899_ash',
      'thepotteries_maps_1937_ash',
    ],
  },
  {
    id: 'milton-parish-cruck-house',
    title: 'SS Philip & James Parish Church & Easters Road Cruck House, Milton',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1848–1968',
    summary:
      'Historic Milton village centre spanning the medieval cruck-built house on Easters Road (photographed 1960 before demolition), the 1848 chapel and 1865 consolidated chapelry of SS Philip and James, Baron Norton’s 1885 burial ground gift and 1921 patronage transfer, Milton’s 1894–1922 civil parish, and the 1963–1968 Forshaw, Greaves & Partners church redesign.',
    sourceIds: [
      'pasttrack_10682',
      'tna_ho129_372_3_milton_1851',
      'london_gazette_1865_milton_chapelry_23014',
      'ba_ms917_114_milton_burial_ground_faculty_1885',
      'gazette_1921_32280_p2657_milton_patronage',
      'lpl_icbs_13383_milton_plans_1963',
    ],
  },
  {
    id: 'norton-in-the-moors-parish-ridge',
    title: 'Norton-in-the-Moors Historic Parish Ridge & Norton Lane',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1576–1916',
    summary:
      'Moorland parish ridge of Norton-in-the-Moors (SJ 893 514) anchored by parish registers from 1576, Richard Trubshaw’s 1738 rebuild of St Bartholomew’s, the 1807 Rectory Act separation, the 1843 Tithe Award, the 1851 Religious Census, 1876 School Board bye-laws for moorland colliery children, and J. H. Beckett’s 1914–1916 chapels.',
    sourceIds: [
      'nhle_1195835_st_bartholomew_norton',
      'sro_norton_parish_d3525_d6710',
      'tna_ho129_372_2_norton_1851',
      'gazette_1876_24377_p5776_norton_school_board',
      'ward_1843_norton_st_bartholomew',
      'pasttrack_p6a3_33183',
    ],
  },
  {
    id: 'hanley-pall-mall-library-museum',
    title: 'Hanley School of Art, Pall Mall Free Library & Potteries Museum',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1847–2023',
    summary:
      'Hanley’s civic learning quarter on Pall Mall, Broad Street, and Bethesda Street: from the 1847 School of Design, 1887 Pall Mall Free Library, and 1890 North Staffordshire Museum to the 1956 Broad Street City Museum, 1968 Bethesda Street Central Library, and 1988–1997 Place of Deposit appointments.',
    sourceIds: [
      'ia_1849_select_committee_schools_of_design_hanley',
      'ia_1859_sixth_report_science_art_hanley_pall_mall',
      'ia_1890_greenwood_public_libraries_3rd_ed_hanley',
      'ia_1901_museums_journal_vol1_hanley_museum',
      'tna_ed37_259_hanley_school_of_art_1887',
      'tna_pro85_92_stoke_central_library_pod_1988',
      'tna_pro85_2045_stoke_central_library_pod_1997',
      'ukpga_1964_75_public_libraries_museums_act',
    ],
  },
  {
    id: 'phoenix-chemical-works-hanley',
    title: 'Phoenix Chemical Works & Caldon Canal Colour Works',
    category: 'Waterway & Canal',
    isCoreLandmark: false,
    era: '1870–2017',
    summary:
      'Caldon Canal colour, glaze, and chemical works centred on Harrison & Son’s Phoenix Chemical Works (Bath Street / Garth Street, Hanley) and Wengers (Etruria) Ltd, alongside Podmore’s potters millers, Blythe Colour Works, and the national struggle over fritted lead glazes and the 1958 Alkali Works Order.',
    sourceIds: [
      'tna_bt31_43723_harrison_son_hanley_fvol',
      'tna_bt31_41298_44182_wengers_etruria_fvol',
      'tna_rail532_181_wengers_etruria_sidings_1899_1957',
      'tna_dsir26_897_thorpe_lead_poisoning_1901_1909',
      'tna_dsir26_67_fritted_lead_glaze_1901_1923',
      'tna_hlg55_224_alkali_works_potteries_1958_1959',
      'lg_1965_43607_phoenix_chemical_creditors',
      'lg_1971_45500_harrison_son_winding_up',
      'uksi_1958_497_alkali_works_order',
    ],
  },
  {
    id: 'etruria-hall-wedgwood-works',
    title: 'Etruria Hall, Wedgwood Works & 1930 Pageant Ground',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1769–2014',
    summary:
      'Josiah Wedgwood’s Grade II Etruria Hall (NHLE 1195817), the Grade II* Round House (NHLE 1291071), and the Grade II Wesleyan Methodist Chapel (NHLE 1297934): heart of the Etruria factory village, the 1930 Wedgwood Bicentenary Historical Pageant, and the 1986 National Garden Festival reclamation into Festival Park.',
    sourceIds: [
      'nhle_etruria_1195817_etruria_hall',
      'nhle_etruria_1291071_the_round_house',
      'nhle_etruria_1297934_wesleyan_chapel',
      'ia_1779_wedgwood_bentley_intaglios_catalogue',
      'ia_1920_barnard_hodgkiss_artes_etruriae',
      'hansard_1936_11_16_lloyd_wedgwood_bicentenary_1930',
      'tna_at42_75_ngf_derelict_land_1980_1986',
      'hansard_1986_06_05_skelmersdale_stoke_garden_festival',
    ],
  },
  {
    id: 'victoria-hall-hanley-cinemas',
    title: 'Victoria Hall & Hanley Picture Palaces',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1910–1985 / 2000',
    summary:
      'Civic concert hall and neighbouring Hanley entertainment quarter around Bagnall Street, Pall Mall, and Albion Street: linking Victoria Hall dances and Hanley Town Hall with the 1910 Staffordshire Cinematograph Company, the Grand Theatre, Capitol Cinema, Empire, Savoy, Odeon Hanley, and the 1943–1947 Parliamentary debates over Sunday cinema opening.',
    sourceIds: [
      'tna_bt31_13069_staffs_cinematograph_1910',
      'sro_d570_60_2_staffs_cinematograph_hanley_plan',
      'twa_dt_trm_1_107_grand_theatre_hanley_plans_1918',
      'tna_bt31_26220_empire_picture_house_hanley_1920',
      'tna_bt31_26224_savoy_picture_house_hanley_1920',
      'pa_yhc_cl_jo_10_536_118_sunday_cinemas_stoke_1943',
      'pa_yhc_cl_jo_10_568_902_sunday_cinemas_stoke_1947',
      'hansard_1943_01_28_sunday_cinema_opening_stoke',
      'hansard_1947_07_29_sunday_cinematograph_stoke',
      'sca_n15660922_north_staffs_cinema_memories_1984',
    ],
  },
  {
    id: 'eastwood-hanley-fc-ground',
    title: 'Eastwood Hanley F.C. Ground, Trentmill Road',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1946–1997 / 2012',
    summary:
      'Former home ground of Eastwood Hanley Football Club off Trentmill Road (SJ 891 464), hosting North West Counties League and FA Cup ties until the club folded in 1997.',
    sourceIds: [
      'nls_os_natgrid_10k',
      'commons_1989_eastwood_hanley_vs_accrington_st',
      'geograph_p6a2_3236172',
    ],
  },
  {
    id: 'lawn-farm-berry-hill-moat',
    title: 'Lawn Farm Moated Site, Berry Hill (Scheduled Monument)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: 'Medieval–1964 / 2018',
    summary:
      'Scheduled medieval moated farmstead site (NHLE 1011060) on Berryhill Fields south of Bucknall, photographed as working Lawn Farm by Bert Bentley in September 1964 before reclamation.',
    sourceIds: ['pasttrack_39175', 'commons_2018_lawn_farm_moated_site'],
  },
  {
    id: 'sacred-heart-church-hanley',
    title: 'Sacred Heart Catholic Church, Jasper Street, Hanley (Grade II)',
    category: 'Civic & Heritage',
    isCoreLandmark: false,
    era: '1891–2022',
    summary:
      'Grade II listed Victorian Roman Catholic church (NHLE 1399864) on Jasper Street in Hanley, registered for marriages in October 1891 and recorded by Bert Bentley in October 1963.',
    sourceIds: ['pasttrack_p6a3_38331', 'commons_geograph_7515043'],
  },
];

export const MAP_LANDMARKS: readonly MapLandmark[] = RAW_MAP_LANDMARKS.map((landmark) => {
  const indexed = LANDMARK_INDEX_BY_ID.get(landmark.id);
  if (!indexed) {
    throw new Error(`Missing landmarkIndex entry for ${landmark.id}`);
  }
  const { gridRef, gridSquare } = wgs84ToOsGrid(indexed.lat, indexed.lon);
  return {
    ...landmark,
    shortTitle: indexed.shortTitle,
    lat: indexed.lat,
    lon: indexed.lon,
    imageFile: indexed.imageFile,
    ...(indexed.secondaryImageFiles
      ? { secondaryImageFiles: [...indexed.secondaryImageFiles] }
      : {}),
    gridRef,
    gridSquare,
  };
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
      'commons_2014_course_disused_railway_4068618.jpg',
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
      'pasttrack_1964_trent_terrace_front.png',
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
    era: '1916–1942',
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
      'Beginning with a 1916 contract at Bucknall Saw Mills just north-east of the terrace and nationalised in July 1917 (Staffs RO D4452/2/3/1/1 & /1/3), H.M. Cylinder Depot employed an all-female processing workforce who handled 650,000+ poison-gas cylinders (Pringle et al. 2026; 459 escape incidents in HMSO Vol. 11; Dr Frank Shufflebotham 1920 oxygen wards; Ambulance Station led by Matron Ellen Payne M.B.E.). Interwar municipal repairs at Trent Terrace were tendered in Dec 1930–Jan 1931, and on 23 August 1942 a German bomb cratered the field behind Heath House Lane.',
    layerNote: 'OS 6-inch (70% opacity) + Trent Terrace Footprint',
    imageFiles: [
      'pasttrack_1942_bomb_damage_heath_house_lane.png',
      'commons_2015_abbey_hulton_low_bridge_4630742.jpg',
      'potteries_1940_os_abbey_hulton.png',
      'ia_1930_builder_trent_terrace_repairs.png',
    ],
    sourceIds: [
      'bjmh_pringle_2026_cylinder_depot',
      'rsm_shufflebotham_1920_gas_wards',
      'tna_wo142_253',
      'tna_mun5_383_1600_14',
      'tna_d4452_1_1',
      'tna_d4452_1_3',
      'hmso_munitions_vol11',
      'london_gazette_1920_ellen_payne',
      'edinburgh_gazette_1920_ellen_payne',
      'ia_builder_1920_cylinder_depot',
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
      'In the early 1950s (by Nov 1953), Stoke-on-Trent consolidated Trent Terrace and Abbey Road into Leek Road (938–1018). Following the 16 July 1948 contracts notice for strengthening the A.52 Bucknall Road railway bridge over the Biddulph Valley line (Engineering Vol. 166, p. 58 in OCR) and 1956 Bucknall Saw Mills private sidings record, passenger trains ended at Bucknall & Northwood Station in 1956 (closing fully in 1962), Bert Bentley photographed the terrace front and rear in October 1964, and Staffs RO conveyances D4452/2/3/1/10–16 (1963–1967) explicitly record "Leek Road (formerly Abbey Road)".',
    layerNote: 'OS 6-inch (40% opacity) over Aerial Satellite + Terrace Footprint',
    imageFiles: [
      'commons_1962_bucknall_northwood_station.jpg',
      'commons_2020_bucknall_northwood_station_6486867.jpg',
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
      'pasttrack_1964_bucknall_park_view.png',
      'commons_2015_ivy_house_lift_bridge_6868887.jpg',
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
    era: '1867–1932',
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
      'commons_2014_anchor_road_adderley_green_4068718.jpg',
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
      'commons_2006_berry_hill_stoke_120585.jpg',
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
    era: '1779–1964',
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
      'commons_2003_caldon_canal_old_milemarker_6077232.jpg',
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
      'Trent Terrace (938–1018 Leek Road) housed the workforce of this industrial triangle—including verified resident G. J. Timmis (No. 61), trade-union secretary and Lord Mayor, alongside a post-war CWGC next-of-kin family-address lead for NSR apprentice fitter Pte Frank Proctor (No. 77) and pottery/colliery households documented from 1910 to 2026.',
    layerNote: 'OS 6-inch (35% opacity) over Aerial Satellite + Terrace Footprint',
    imageFiles: [
      'facade_966_964_962_leek_road.png',
      'os_plan_964_962.png',
      'pasttrack_1964_trent_terrace_rear.png',
    ],
    sourceIds: [
      'epc_962',
      'fallen_railwaymen_proctor',
      'iwm_memorial_13561_nsr_arch',
      'thepotteries_timmis',
      'osm_terrace',
    ],
  },
];

export const GUIDED_TOURS: readonly GuidedTour[] = [
  {
    id: 'chronological-era',
    title: 'Guided Era Tour — Chronological Corridor Walkthrough',
    shortTitle: 'Chronological Era',
    subtitle: '6 stops tracing Bucknall & Trent Terrace from 1840 turnpike meadows to 2026',
    routeColor: ARCHIVAL_PALETTE.potteriesBrick,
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

export interface BgsBoreholeRecord {
  id: string;
  series: string;
  year: number | string;
  location: string;
  lat: number;
  lon: number;
  depthLabel: string;
  depthRecorded: boolean;
  scanUrl?: string;
  accessNote: string;
  landmarkId: string;
  sourceId: SourceId;
}

const BGS_BOREHOLE_COORDS: Readonly<Record<string, { lat: number; lon: number }>> = {
  SJ84NE204: { lat: 53.026757, lon: -2.155466 },
  SJ84NE205: { lat: 53.026937, lon: -2.155616 },
  SJ84NE206: { lat: 53.026756, lon: -2.155913 },
  SJ84NE207: { lat: 53.026577, lon: -2.155764 },
  SJ84NE208: { lat: 53.026757, lon: -2.155764 },
  SJ84NE209: { lat: 53.027026, lon: -2.155765 },
  SJ84NE210: { lat: 53.027385, lon: -2.156214 },
  SJ84NE211: { lat: 53.026935, lon: -2.15651 },
  SJ84NE212: { lat: 53.027206, lon: -2.156064 },
  SJ84NE213: { lat: 53.027116, lon: -2.156213 },
  SJ84NE568: { lat: 53.02586, lon: -2.153674 },
  SJ84NE569: { lat: 53.02613, lon: -2.153377 },
  SJ84NE570: { lat: 53.02784, lon: -2.152041 },
  SJ84NE571: { lat: 53.02892, lon: -2.15115 },
  SJ84NE685: { lat: 53.025497, lon: -2.156803 },
  SJ84NE686: { lat: 53.027386, lon: -2.155618 },
  SJ84NE687: { lat: 53.028376, lon: -2.154428 },
  SJ84NE950: { lat: 53.028471, lon: -2.15085 },
  SJ84NE951: { lat: 53.02856, lon: -2.151149 },
  // Wave 52 — 50 verified open-PDF boreholes across SJ84NE & SJ94NW (OSGB36 -> WGS84)
  SJ84NE13: { lat: 53.025838, lon: -2.160978 },
  SJ94NW1: { lat: 53.018489, lon: -2.14306 },
  SJ84NE214: { lat: 53.02836, lon: -2.157856 },
  SJ84NE215: { lat: 53.02839, lon: -2.157657 },
  SJ84NE216: { lat: 53.02842, lon: -2.157458 },
  SJ84NE217: { lat: 53.02845, lon: -2.157259 },
  SJ84NE218: { lat: 53.024134, lon: -2.15784 },
  SJ84NE219: { lat: 53.02416, lon: -2.1578 },
  SJ84NE220: { lat: 53.024186, lon: -2.15776 },
  SJ84NE221: { lat: 53.02411, lon: -2.15788 },
  SJ84NE222: { lat: 53.024084, lon: -2.15792 },
  SJ84NE223: { lat: 53.02415, lon: -2.1579 },
  SJ84NE2118: { lat: 53.023954, lon: -2.158287 },
  SJ84NE2119: { lat: 53.02399, lon: -2.15821 },
  SJ84NE2120: { lat: 53.024026, lon: -2.158133 },
  SJ84NE2721: { lat: 53.022776, lon: -2.15135 },
  SJ84NE2722: { lat: 53.023064, lon: -2.151306 },
  SJ94NW156: { lat: 53.022801, lon: -2.145609 },
  SJ94NW157: { lat: 53.022906, lon: -2.145411 },
  SJ94NW158: { lat: 53.023011, lon: -2.145212 },
  SJ94NW159: { lat: 53.023117, lon: -2.145014 },
  SJ94NW160: { lat: 53.023222, lon: -2.144816 },
  SJ94NW161: { lat: 53.023327, lon: -2.144617 },
  SJ94NW162: { lat: 53.023432, lon: -2.144419 },
  SJ84NE1610: { lat: 53.030435, lon: -2.152196 },
  SJ84NE1612: { lat: 53.03057, lon: -2.152062 },
  SJ84NE1613: { lat: 53.030705, lon: -2.151929 },
  SJ84NE1614: { lat: 53.03084, lon: -2.151795 },
  SJ84NE1615: { lat: 53.030975, lon: -2.151661 },
  SJ84NE1616: { lat: 53.03111, lon: -2.151528 },
  SJ84NE1617: { lat: 53.031245, lon: -2.151394 },
  SJ84NE1618: { lat: 53.03138, lon: -2.15126 },
  SJ84NE1619: { lat: 53.031515, lon: -2.151126 },
  SJ84NE1620: { lat: 53.03165, lon: -2.150993 },
  SJ84NE1621: { lat: 53.031785, lon: -2.150859 },
  SJ84NE158: { lat: 53.023239, lon: -2.155153 },
  SJ84NE159: { lat: 53.0233, lon: -2.154532 },
  SJ84NE160: { lat: 53.02336, lon: -2.153911 },
  SJ84NE161: { lat: 53.023421, lon: -2.15329 },
  SJ84NE162: { lat: 53.023482, lon: -2.152669 },
  SJ84NE163: { lat: 53.023542, lon: -2.152048 },
  SJ84NE164: { lat: 53.023603, lon: -2.151427 },
  SJ94NW404: { lat: 53.024416, lon: -2.148746 },
  SJ94NW405: { lat: 53.024648, lon: -2.148257 },
  SJ94NW406: { lat: 53.024879, lon: -2.147768 },
  SJ94NW407: { lat: 53.025111, lon: -2.147279 },
  SJ94NW408: { lat: 53.025343, lon: -2.146789 },
  SJ94NW409: { lat: 53.025575, lon: -2.1463 },
  SJ94NW410: { lat: 53.025806, lon: -2.145811 },
  SJ94NW411: { lat: 53.026038, lon: -2.145322 },
};

/**
 * 69 BGS onshore boreholes across the Bucknall corridor (SJ84NE & SJ94NW),
 * queried from the official BGS Onshore Borehole Index (OGC API) — 60 open PDF scan logs
 * plus 9 unrecorded-depth GeoRecords entries within 300 m of 962 Leek Road (ST1 6AT).
 * Kept separate from MAP_LANDMARKS as a toggleable geocoded subsurface layer.
 */
export const BGS_BOREHOLES: readonly BgsBoreholeRecord[] = [
  ...Array.from({ length: 10 }, (_, i) => {
    const num = 204 + i;
    const itemId = 995089 + i;
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: 'Proposed City Works, Cromer Road',
      year: 1971,
      location: 'Cromer Road / Northwood (Bucknall corridor)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: 'Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'caldon-canal-cromer-road-bridge',
      sourceId: 'bgs_boreholes_1971_cromer' as SourceId,
    };
  }),
  ...([568, 569, 570, 571] as const).map((num) => {
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: 'Leek Road Site Investigation',
      year: 1973,
      location: 'Leek Road, Bucknall corridor',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: 'Depth not listed',
      depthRecorded: false,
      accessNote: 'Depth not listed in open index; request log via BGS GeoRecords.',
      landmarkId: '962-leek-road',
      sourceId: 'bgs_boreholes_1973_leek_rd' as SourceId,
    };
  }),
  ...([685, 686, 687] as const).map((num) => {
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: 'Eastern Valley Intercepting Sewer',
      year: 1974,
      location: 'River Trent valley / Eastern Valley corridor (within 300 m)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: 'Depth not listed',
      depthRecorded: false,
      accessNote: 'Depth not listed in open index; request log via BGS GeoRecords.',
      landmarkId: 'river-trent-bridge-railway',
      sourceId: 'bgs_boreholes_1974_sewer' as SourceId,
    };
  }),
  ...([950, 951] as const).map((num) => {
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: '1044 Leek Road Investigation',
      year: 1981,
      location: '1044 Leek Road, Bucknall (within 300 m of River Trent bridge)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: 'Depth not listed',
      depthRecorded: false,
      accessNote: 'Depth not listed in open index; request log via BGS GeoRecords.',
      landmarkId: '1018-leek-road-end-terrace',
      sourceId: 'bgs_boreholes_1981_1044' as SourceId,
    };
  }),
  {
    id: 'SJ84NE13',
    series: 'Northwood Colliery No. 1 Pit',
    year: 'Undated',
    location: 'Northwood Colliery (OSGB 389300,347610 · Bucknall / Northwood corridor)',
    lat: BGS_BOREHOLE_COORDS.SJ84NE13.lat,
    lon: BGS_BOREHOLE_COORDS.SJ84NE13.lon,
    depthLabel: '705.92 m · Open PDF scan log',
    depthRecorded: true,
    scanUrl: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/994893',
    accessNote: 'Deep colliery shaft log (705.92 m); open BGS SOBI scan PDF available.',
    landmarkId: 'hanley-bucknall-colliery',
    sourceId: 'bgs_borehole_sj84ne13_northwood_colliery' as SourceId,
  },
  {
    id: 'SJ94NW1',
    series: 'New Ubberley Colliery, Bucknall',
    year: 'Undated',
    location: 'New Ubberley Colliery (OSGB 390500,346790 · Ubberley / Bucknall corridor)',
    lat: BGS_BOREHOLE_COORDS.SJ94NW1.lat,
    lon: BGS_BOREHOLE_COORDS.SJ94NW1.lon,
    depthLabel: '389.15 m · Open PDF scan log',
    depthRecorded: true,
    scanUrl: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/183606',
    accessNote: 'Deep colliery shaft log (389.15 m); open BGS SOBI scan PDF available.',
    landmarkId: 'bentilee-ubberley-postwar-estate',
    sourceId: 'bgs_borehole_sj94nw1_new_ubberley_colliery' as SourceId,
  },
  ...Array.from({ length: 4 }, (_, i) => {
    const num = 214 + i;
    const itemId = 995099 + i;
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: 'Canal Bridge, Cromer Road',
      year: 1965,
      location: 'Cromer Road Canal Bridge, Northwood (Bucknall corridor)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '12.19–14.96 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'caldon-canal-cromer-road-bridge',
      sourceId: 'bgs_boreholes_1965_canal_bridge_cromer' as SourceId,
    };
  }),
  ...Array.from({ length: 6 }, (_, i) => {
    const num = 218 + i;
    const itemId = 995103 + i;
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: 'Ivy House Canal Bridge',
      year: 1968,
      location: 'Ivy House Canal Bridge, Caldon Canal (Bucknall corridor)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '12.34–17.37 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'ivy-house-lift-bridge',
      sourceId: 'bgs_boreholes_1968_ivy_house_canal_bridge' as SourceId,
    };
  }),
  ...Array.from({ length: 3 }, (_, i) => {
    const num = 2118 + i;
    const itemId = 997003 + i;
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: `Ivy House Drawbridge BH${i + 1}`,
      year: 1984,
      location: 'Ivy House Drawbridge (Caldon Canal, Bucknall corridor)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '30.0 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'ivy-house-lift-bridge',
      sourceId: 'bgs_boreholes_1984_ivy_house_drawbridge' as SourceId,
    };
  }),
  ...(
    [
      { num: 2721, itemId: 18181959, label: 'Trent Service Station Bucknall 1', depth: '5.7 m' },
      { num: 2722, itemId: 18181960, label: 'Trent Service Station Bucknall 2', depth: '6.5 m' },
    ] as const
  ).map(({ num, itemId, label, depth }) => {
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: label,
      year: 1990,
      location: 'Trent Service Station, Leek Road / A52 Bucknall junction',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: `${depth} · Open PDF scan log`,
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'a5009-a52-bucknall-junction',
      sourceId: 'bgs_boreholes_1990_trent_service_station' as SourceId,
    };
  }),
  ...Array.from({ length: 7 }, (_, i) => {
    const num = 156 + i;
    const itemId = 183761 + i;
    const id = `SJ94NW${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: `C of E School, Bucknall ${i + 1}`,
      year: 'Undated',
      location: 'Bucknall C of E School / St Mary parish corridor (SJ94NW)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '21.33–30.48 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'st-mary-the-virgin-church-bucknall',
      sourceId: 'bgs_boreholes_ce_school_bucknall' as SourceId,
    };
  }),
  ...(
    [
      { num: 1610, itemId: 996495, suffix: 'P1' },
      { num: 1612, itemId: 996497, suffix: 'P3' },
      { num: 1613, itemId: 996498, suffix: 'P4' },
      { num: 1614, itemId: 996499, suffix: 'P5' },
      { num: 1615, itemId: 996500, suffix: 'P6' },
      { num: 1616, itemId: 996501, suffix: 'P7' },
      { num: 1617, itemId: 996502, suffix: 'P8' },
      { num: 1618, itemId: 996503, suffix: 'P9' },
      { num: 1619, itemId: 996504, suffix: 'P10' },
      { num: 1620, itemId: 996505, suffix: 'P11' },
      { num: 1621, itemId: 996506, suffix: 'P11A' },
    ] as const
  ).map(({ num, itemId, suffix }) => {
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: `Caldon Canal Stoke ${suffix}`,
      year: 1980,
      location: 'Caldon Canal corridor, Northwood / Birches Head (SJ84NE)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '3.0–30.0 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'cauldon-canal',
      sourceId: 'bgs_boreholes_1980_caldon_canal_stoke' as SourceId,
    };
  }),
  ...Array.from({ length: 7 }, (_, i) => {
    const num = 158 + i;
    const itemId = 995043 + i;
    const id = `SJ84NE${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: `Stoke Site 7 BH${i + 1}`,
      year: 'Undated',
      location: 'River Trent valley / Bucknall southern corridor (SJ84NE)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '4.57–16.76 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'river-trent-bridge-railway',
      sourceId: 'bgs_boreholes_stoke_site_7' as SourceId,
    };
  }),
  ...(
    [
      { num: 404, itemId: 16104545, label: "Stoke UID's 10" },
      { num: 405, itemId: 16104546, label: "Stoke UID's WS 17" },
      { num: 406, itemId: 16104547, label: "Stoke UID's WS 18" },
      { num: 407, itemId: 16104570, label: "Stoke UID's WS 19" },
      { num: 408, itemId: 16104571, label: "Stoke UID's WS 20" },
      { num: 409, itemId: 16104572, label: "Stoke UID's WS 21" },
      { num: 410, itemId: 16104573, label: "Stoke UID's WS 22" },
      { num: 411, itemId: 16104575, label: "Stoke UID's WS 23" },
    ] as const
  ).map(({ num, itemId, label }) => {
    const id = `SJ94NW${num}`;
    const coords = BGS_BOREHOLE_COORDS[id];
    return {
      id,
      series: label,
      year: 2002,
      location: 'Bucknall Park / Eastern Trent corridor (SJ94NW)',
      lat: coords.lat,
      lon: coords.lon,
      depthLabel: '0.6–6.0 m · Open PDF scan log',
      depthRecorded: true,
      scanUrl: `https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/${itemId}`,
      accessNote: 'Open BGS SOBI scan PDF available directly via BGS API.',
      landmarkId: 'finney-gardens',
      sourceId: 'bgs_boreholes_2002_stoke_uids' as SourceId,
    };
  }),
];

export interface StatutoryHeritageRecord {
  id: string;
  designation:
    | 'Conservation Area'
    | 'Grade II Listed Building'
    | 'Grade II* Listed Building'
    | 'Grade II* Registered Park and Garden'
    | 'Scheduled Monument';
  reference: string;
  name: string;
  lat: number;
  lon: number;
  distanceNote: string;
  designatedDate?: string;
  authority: string;
  url: string;
  landmarkId?: string;
  sourceId: SourceId;
}

/**
 * 66 official statutory heritage designations across the Bucknall, Northwood,
 * Bagnall, Upper Caldon Canal, and Trent Valley corridor around 962 Leek Road
 * (ST1 6AT): 3 Conservation Areas — only 2 Stoke-on-Trent City Council
 * conservation areas touch the corridor (Caldon Canal Ref 21 and Hanley Park
 * Ref 22), while Ref 469 is the Staffordshire Moorlands upper reach of the
 * Caldon Canal — plus 1 Grade II* Registered Park and Garden (Hanley Park
 * NHLE 1001328), 6 Grade II* listed buildings, 52 Historic England Grade II
 * listed buildings, and 4 Scheduled Monuments (Hulton Abbey NHLE 1021284,
 * Simfields Moated Site NHLE 1009965, Lawn Farm Moated Site NHLE 1011060, and
 * Consall Lime Kilns NHLE 1021002), verified via planning.data.gov.uk &
 * Historic England.
 */
export const STATUTORY_HERITAGE_RECORDS: readonly StatutoryHeritageRecord[] = [
  {
    id: 'caldon-canal-ca-21',
    designation: 'Conservation Area',
    reference: 'Ref 21 (Entity 44014432)',
    name: 'Caldon Canal Conservation Area',
    lat: 53.035729,
    lon: -2.15949,
    distanceNote: 'Approx. 1.1 km north-west (Caldon Canal corridor)',
    designatedDate: '15 Dec 2022',
    authority: 'Stoke-on-Trent City Council / planning.data.gov.uk',
    url: 'https://www.planning.data.gov.uk/entity/44014432',
    landmarkId: 'birches-head-st-matthew-corridor',
    sourceId: 'planning_caldon_conservation_21',
  },
  {
    id: 'nhle-1119707',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1119707',
    name: "Hanley St Luke's Church of England Aided Primary School Infant Building",
    lat: 53.024368,
    lon: -2.167258,
    distanceNote: 'Within 1.5 km of Leek Road, Bucknall',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1119707',
    sourceId: 'he_listed_1119707',
  },
  {
    id: 'nhle-1245925',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1245925',
    name: 'Church of All Saints',
    lat: 53.01737,
    lon: -2.166566,
    distanceNote: 'Within 1.5 km of Leek Road, Bucknall',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1245925',
    sourceId: 'he_listed_1245925',
    landmarkId: 'all-saints-church-joiners-square',
  },
  {
    id: 'nhle-1290918',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1290918',
    name: 'Pot Bank in Occupation of Allied Insulators Limited',
    lat: 53.018358,
    lon: -2.170193,
    distanceNote: 'Within 1.5 km of Leek Road, Bucknall',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1290918',
    sourceId: 'he_listed_1290918',
  },
  {
    id: 'nhle-1291067',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1291067',
    name: "Pair of Bottle Ovens at Johnson's Pottery",
    lat: 53.021067,
    lon: -2.16822,
    distanceNote: 'Within 1.5 km of Leek Road, Bucknall',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1291067',
    sourceId: 'he_listed_1291067',
  },
  {
    id: 'nhle-1195801',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1195801',
    name: 'Ford Hayes Farmhouse, Hayes Lane, Bucknall / Ubberley',
    lat: 53.012789,
    lon: -2.113666,
    distanceNote: '3.0 km SE of Leek Road, Bucknall (SJ9247146169; listed 27 Nov 1989)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195801',
    sourceId: 'he_listed_1195801',
  },
  {
    id: 'nhle-1297963',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1297963',
    name: 'Church of the Holy Trinity',
    lat: 53.029904,
    lon: -2.16754,
    distanceNote: 'Within 1.5 km of Leek Road, Bucknall',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297963',
    sourceId: 'he_listed_1297963',
  },
  {
    id: 'hulton-abbey-1021284',
    designation: 'Scheduled Monument',
    reference: 'NHLE 1021284',
    name: 'Hulton Abbey (Cistercian Abbey Remains)',
    lat: 53.039,
    lon: -2.1427,
    distanceNote: 'Approx. 1.5 km north along the Trent Valley',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1021284',
    landmarkId: 'hulton-abbey-scheduled-monument',
    sourceId: 'historic_england_hulton_abbey',
  },
  {
    id: 'nhle-1281183',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1281183',
    name: 'Eaves Farmhouse, Eaves Lane, Bucknall',
    lat: 53.033405,
    lon: -2.12332,
    distanceNote: 'Approx. 2.1 km east-north-east in Bucknall',
    designatedDate: '8 Aug 1986',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1281183',
    landmarkId: 'eaves-farmhouse-bucknall',
    sourceId: 'he_listed_1281183',
  },
  {
    id: 'nhle-1037998',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1037998',
    name: 'Brookhouse Lane Farmhouse, Bucknall',
    lat: 53.026547,
    lon: -2.118235,
    distanceNote: 'Approx. 2.3 km east in Bucknall',
    designatedDate: '8 Aug 1986',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037998',
    landmarkId: 'brookhouse-lane-farmhouse-bucknall',
    sourceId: 'he_listed_1037998',
  },
  {
    id: 'nhle-1009965',
    designation: 'Scheduled Monument',
    reference: 'NHLE 1009965',
    name: 'Simfields Moated Site, Bucknall',
    lat: 53.019329,
    lon: -2.119148,
    distanceNote: 'Approx. 2.4 km east-south-east on Bucknall edge',
    designatedDate: '29 Oct 1968',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1009965',
    landmarkId: 'simfields-moated-site-bucknall',
    sourceId: 'he_scheduled_1009965',
  },
  {
    id: 'nhle-1297938',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1297938',
    name: "Falcon Pot Works (Weatherby's), Northwood Edge",
    lat: 53.02969,
    lon: -2.173386,
    distanceNote: 'Approx. 1.4 km west on Northwood edge',
    designatedDate: '25 May 1989',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297938',
    landmarkId: 'falcon-pot-works-northwood',
    sourceId: 'he_listed_1297938',
  },
  {
    id: 'nhle-1392575',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1392575',
    name: 'The Golden Cup, Northwood Edge',
    lat: 53.030417,
    lon: -2.173933,
    distanceNote: 'Approx. 1.5 km west on Northwood edge',
    designatedDate: '28 Apr 2008',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1392575',
    landmarkId: 'golden-cup-inn-northwood',
    sourceId: 'he_listed_1392575',
  },
  {
    id: 'nhle-1195823',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1195823',
    name: 'Abbey Farmhouse, Birches Head Road, Abbey Hulton',
    lat: 53.040219,
    lon: -2.147028,
    distanceNote: 'Approx. 1.6 km north in Abbey Hulton',
    designatedDate: '19 Apr 1972',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195823',
    landmarkId: 'abbey-farmhouse-abbey-hulton',
    sourceId: 'he_listed_1195823',
  },
  {
    id: 'caldon-canal-ca-469',
    designation: 'Conservation Area',
    reference: 'Ref 469 (Entity 44006018)',
    name: 'Caldon Canal Conservation Area (Staffordshire Moorlands)',
    lat: 53.0628,
    lon: -2.1246,
    distanceNote: 'Upper Caldon Canal corridor north of Milton',
    designatedDate: '22 Jun 1996',
    authority: 'Staffordshire Moorlands District Council / planning.data.gov.uk',
    url: 'https://www.planning.data.gov.uk/entity/44006018',
    landmarkId: 'stockton-brook-top-lock-group',
    sourceId: 'planning_caldon_conservation_469',
  },
  {
    id: 'nhle-1374601',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374601',
    name: 'Lock at SJ 919 518 (Stockton Brook Top Lock)',
    lat: 53.064074,
    lon: -2.122726,
    distanceNote: 'Upper Caldon Canal at Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374601',
    landmarkId: 'stockton-brook-top-lock-group',
    sourceId: 'he_listed_1374601',
  },
  {
    id: 'nhle-1188517',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1188517',
    name: 'Lock Keepers Cottage at SJ 919 518',
    lat: 53.063963,
    lon: -2.122571,
    distanceNote: 'Upper Caldon Canal at Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188517',
    landmarkId: 'stockton-brook-top-lock-group',
    sourceId: 'he_listed_1188517',
  },
  {
    id: 'nhle-1038128',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038128',
    name: 'Caldon Canal / Stanley Road Bridge at SJ 919 518',
    lat: 53.064026,
    lon: -2.122009,
    distanceNote: 'Upper Caldon Canal at Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038128',
    landmarkId: 'stockton-brook-top-lock-group',
    sourceId: 'he_listed_1038128',
  },
  {
    id: 'nhle-1038127',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038127',
    name: 'Stables at SJ 919 518 (Stockton Brook Top Lock)',
    lat: 53.064153,
    lon: -2.122729,
    distanceNote: 'Upper Caldon Canal at Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038127',
    landmarkId: 'stockton-brook-top-lock-group',
    sourceId: 'he_listed_1038127',
  },
  {
    id: 'nhle-1038091',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038091',
    name: 'Bridge at SJ 925 527 (Caldon Canal)',
    lat: 53.071767,
    lon: -2.113289,
    distanceNote: 'Upper Caldon Canal north-east of Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038091',
    sourceId: 'he_listed_1038091',
  },
  {
    id: 'nhle-1188955',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1188955',
    name: 'Milepost at SJ 923 528 (Caldon Canal)',
    lat: 53.073037,
    lon: -2.11557,
    distanceNote: 'Upper Caldon Canal north-east of Stockton Brook',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188955',
    sourceId: 'he_listed_1188955',
  },
  {
    id: 'nhle-1188897',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1188897',
    name: 'Bridge Number 29 at SJ 932 530 (Caldon Canal)',
    lat: 53.074628,
    lon: -2.10236,
    distanceNote: 'Upper Caldon Canal towards Endon',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188897',
    sourceId: 'he_listed_1188897',
  },
  {
    id: 'nhle-1374602',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374602',
    name: 'Jack Hayes Farmhouse, Milton / Bagnall Border',
    lat: 53.046141,
    lon: -2.113883,
    distanceNote: 'Milton / Bagnall eastern border',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374602',
    landmarkId: 'jack-hayes-farmhouse-milton',
    sourceId: 'he_listed_1374602',
  },
  {
    id: 'hanley-park-ca-22',
    designation: 'Conservation Area',
    reference: 'Ref 22 (Entity 44014438)',
    name: 'Hanley Park Conservation Area',
    lat: 53.01445,
    lon: -2.176926,
    distanceNote: 'Approx. 2.1 km south-west (western Leek Road & Caldon Canal gateway)',
    designatedDate: '15 Dec 2022',
    authority: 'Stoke-on-Trent City Council / planning.data.gov.uk',
    url: 'https://www.planning.data.gov.uk/entity/44014438',
    landmarkId: 'hanley-park-registered-garden',
    sourceId: 'planning_hanley_park_conservation_22',
  },
  {
    id: 'nhle-1001328',
    designation: 'Grade II* Registered Park and Garden',
    reference: 'NHLE 1001328',
    name: 'Hanley Park (Thomas H. Mawson, opened 1897)',
    lat: 53.014503,
    lon: -2.176591,
    distanceNote: 'Approx. 2.1 km south-west on the Caldon Canal corridor',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1001328',
    landmarkId: 'hanley-park-registered-garden',
    sourceId: 'nhle_1001328_hanley_park',
  },
  {
    id: 'nhle-1220134',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1220134',
    name: 'Church of St Mark, Shelton',
    lat: 53.018925,
    lon: -2.181956,
    distanceNote: 'Western Shelton approach adjacent to Hanley Park',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1220134',
    landmarkId: 'bedford-street-locks-caldon-canal',
    sourceId: 'nhle_1220134_st_mark_shelton',
  },
  {
    id: 'nhle-1220184',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1220184',
    name: 'Hanley Cemetery Chapels',
    lat: 53.014433,
    lon: -2.186569,
    distanceNote: 'Hanley Municipal Cemetery (opened 1860), Shelton / Hanley boundary',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1220184',
    landmarkId: 'hanley-municipal-cemetery',
    sourceId: 'nhle_1220184_hanley_cemetery_chapels',
  },
  {
    id: 'nhle-1195844',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1195844',
    name: 'Hanley Cemetery Lodge (South)',
    lat: 53.014077,
    lon: -2.184276,
    distanceNote: 'Hanley Municipal Cemetery entrance lodge',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195844',
    landmarkId: 'hanley-municipal-cemetery',
    sourceId: 'nhle_1195844_hanley_cemetery_south_lodge',
  },
  {
    id: 'nhle-1290460',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1290460',
    name: 'Hanley Cemetery Lodge (North)',
    lat: 53.014238,
    lon: -2.184351,
    distanceNote: 'Hanley Municipal Cemetery entrance lodge',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1290460',
    landmarkId: 'hanley-municipal-cemetery',
    sourceId: 'nhle_1290460_hanley_cemetery_north_lodge',
  },
  {
    id: 'nhle-1011060',
    designation: 'Scheduled Monument',
    reference: 'NHLE 1011060',
    name: 'Lawn Farm Moated Site (Berry Hill / Fenton)',
    lat: 53.0128,
    lon: -2.1416,
    distanceNote: 'Approx. 1.7 km south-south-east near Berry Hill',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1011060',
    landmarkId: 'eaton-park-mineral-railway-bridge',
    sourceId: 'he_scheduled_1011060_lawn_farm_moated_site',
  },
  {
    id: 'nhle-1195835',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1195835',
    name: 'Church of St Bartholomew, Norton-in-the-Moors',
    lat: 53.060487,
    lon: -2.159572,
    distanceNote: 'Approx. 3.8 km north on the northern parish corridor (SJ 893 514)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195835',
    landmarkId: 'st-bartholomew-norton-in-the-moors',
    sourceId: 'nhle_1195835_st_bartholomew_norton',
  },
  {
    id: 'nhle-1037997',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1037997',
    name: 'K6 TELEPHONE KIOSK',
    lat: 53.05534,
    lon: -2.107945,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037997',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1037997',
  },
  {
    id: 'nhle-1038119',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038119',
    name: 'BANK FARMHOUSE',
    lat: 53.054479,
    lon: -2.106525,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038119',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038119',
  },
  {
    id: 'nhle-1038120',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038120',
    name: 'BAGNALL HALL',
    lat: 53.055008,
    lon: -2.107974,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038120',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038120',
  },
  {
    id: 'nhle-1038121',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038121',
    name: 'BARN APPROXIMATELY 25 METRES SOUTH OF BAGNALL HALL',
    lat: 53.054765,
    lon: -2.107585,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038121',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038121',
  },
  {
    id: 'nhle-1038122',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038122',
    name: 'Perimeter wall and entrance gate to Bagnall Hall',
    lat: 53.055107,
    lon: -2.107929,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038122',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038122',
  },
  {
    id: 'nhle-1038123',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038123',
    name: 'Church of St Chad',
    lat: 53.055852,
    lon: -2.108319,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038123',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038123',
  },
  {
    id: 'nhle-1038124',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038124',
    name: 'CHURCHYARD CROSS APPROXIMATELY 4 METRES SOUTH OF TOWER OF CHURCH OF ST CHAD',
    lat: 53.055816,
    lon: -2.108588,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038124',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038124',
  },
  {
    id: 'nhle-1038125',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038125',
    name: 'CHEST TOMB APPROXIMATELY 2 METRES SOUTH OF NAVE OF CHURCH OF ST CHAD',
    lat: 53.05578,
    lon: -2.108274,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038125',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038125',
  },
  {
    id: 'nhle-1038126',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038126',
    name: 'VILLAGE CROSS APPROXIMATELY 30 METRES NORTH OF BAGNALL HALL',
    lat: 53.05525,
    lon: -2.108004,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038126',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1038126',
  },
  {
    id: 'nhle-1188566',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1188566',
    name: 'WELL HOUSE TO BAGNALL SPRINGS',
    lat: 53.053348,
    lon: -2.104031,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188566',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1188566',
  },
  {
    id: 'nhle-1374600',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374600',
    name: "STAFFORD ARMS PUBLIC HOUSE AND ST CHAD'S HOUSE",
    lat: 53.055474,
    lon: -2.108766,
    distanceNote: 'Bagnall village heritage corridor (approx. 4.4 km north-east of Bucknall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374600',
    landmarkId: 'bagnall-st-chads-church',
    sourceId: 'nhle_w86_1374600',
  },
  {
    id: 'nhle-1038095',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038095',
    name: 'HAZLEHURST AQUEDUCT',
    lat: 53.079853,
    lon: -2.069706,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038095',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1038095',
  },
  {
    id: 'nhle-1294551',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1294551',
    name: 'LOCK AT ENTRY TO LEEK BRANCH OF CANAL',
    lat: 53.081058,
    lon: -2.079209,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294551',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1294551',
  },
  {
    id: 'nhle-1038088',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038088',
    name: "LOCK KEEPER'S COTTAGE",
    lat: 53.08116,
    lon: -2.079214,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038088',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1038088',
  },
  {
    id: 'nhle-1374623',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374623',
    name: 'CANAL LOCK SIDE POND AT SJ 947 537',
    lat: 53.081008,
    lon: -2.079271,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374623',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1374623',
  },
  {
    id: 'nhle-1241426',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1241426',
    name: 'LOCK NO 11 CALDON CANAL AT SJ 9492 5373',
    lat: 53.080794,
    lon: -2.077355,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1241426',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1241426',
  },
  {
    id: 'nhle-1038097',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038097',
    name: 'LOCK AT SJ 950 537',
    lat: 53.080563,
    lon: -2.07547,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038097',
    landmarkId: 'hazelhurst-aqueduct-and-locks',
    sourceId: 'nhle_w86_1038097',
  },
  {
    id: 'nhle-1037808',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1037808',
    name: 'CALDON CANAL TUNNEL ENTRANCE SCREEN AT SJ 974 543',
    lat: 53.086301,
    lon: -2.038789,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037808',
    landmarkId: 'leek-tunnel-east-portal',
    sourceId: 'nhle_w86_1037808',
  },
  {
    id: 'nhle-1074944',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1074944',
    name: 'BRIDGE NUMBER 7 AT SJ 966 537, LEEK BRANCH OF CALDON CANAL',
    lat: 53.080129,
    lon: -2.053412,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1074944',
    sourceId: 'nhle_w86_1074944',
  },
  {
    id: 'nhle-1374588',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374588',
    name: 'Cheddleton Bridge Number 43',
    lat: 53.06988,
    lon: -2.040819,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374588',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1374588',
  },
  {
    id: 'nhle-1038041',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038041',
    name: 'Froghall Wharf warehouse',
    lat: 53.026466,
    lon: -1.961669,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038041',
    landmarkId: 'froghall-basin-upper-caldon',
    sourceId: 'nhle_w86_1038041',
  },
  {
    id: 'nhle-1189068',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1189068',
    name: 'Tramway terminus (that part in Ipstones C.P.) and retaining walls approximately 20 metres east of head of Caldon Canal',
    lat: 53.026663,
    lon: -1.960297,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189068',
    landmarkId: 'froghall-basin-upper-caldon',
    sourceId: 'nhle_w86_1189068',
  },
  {
    id: 'nhle-1294410',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1294410',
    name: 'LIME KILNS',
    lat: 53.025755,
    lon: -1.961461,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294410',
    landmarkId: 'froghall-basin-upper-caldon',
    sourceId: 'nhle_w86_1294410',
  },
  {
    id: 'nhle-1374636',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374636',
    name: 'BRIDGE AT FROGHALL WHARF',
    lat: 53.026547,
    lon: -1.961877,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374636',
    landmarkId: 'froghall-basin-upper-caldon',
    sourceId: 'nhle_w86_1374636',
  },
  {
    id: 'nhle-1374662',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1374662',
    name: 'FROGHALL BRIDGE (COMPRISING CHURNET AND RAILWAY BRIDGES)',
    lat: 53.021897,
    lon: -1.964798,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374662',
    landmarkId: 'froghall-basin-upper-caldon',
    sourceId: 'nhle_w86_1374662',
  },
  {
    id: 'nhle-1188818',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1188818',
    name: 'CHEDDLETON STATION',
    lat: 53.065814,
    lon: -2.02743,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188818',
    sourceId: 'nhle_w86_1188818',
  },
  {
    id: 'nhle-1189083',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1189083',
    name: 'CHERRYEYE BRIDGE AT SK 014 481',
    lat: 53.030932,
    lon: -1.980287,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189083',
    sourceId: 'nhle_w86_1189083',
  },
  {
    id: 'nhle-1038042',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038042',
    name: 'CONSALL NEW LOCK AT SK 004 484',
    lat: 53.033139,
    lon: -1.995195,
    distanceNote: 'Upper Caldon Canal corridor (Hazelhurst–Cheddleton–Froghall)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038042',
    sourceId: 'nhle_w86_1038042',
  },
  {
    id: 'nhle-1038107',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1038107',
    name: 'NORTH MILL TO CHEDDLETON FLINT MILL',
    lat: 53.070969,
    lon: -2.042806,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038107',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1038107',
  },
  {
    id: 'nhle-1374593',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1374593',
    name: 'SOUTH MILL TO CHEDDLETON FLINT MILL',
    lat: 53.070807,
    lon: -2.04297,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374593',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1374593',
  },
  {
    id: 'nhle-1188760',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1188760',
    name: 'Slip drying kiln and sheds to Cheddleton flint mill',
    lat: 53.070825,
    lon: -2.043104,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188760',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1188760',
  },
  {
    id: 'nhle-1188754',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1188754',
    name: 'Furnaces approximately 30 metres south of Cheddleton Mill',
    lat: 53.070855,
    lon: -2.043358,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188754',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1188754',
  },
  {
    id: 'nhle-1038106',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1038106',
    name: 'MILL COTTAGE ADJACENT TO CHEDDLETON MILL (SOUTH)',
    lat: 53.070702,
    lon: -2.042994,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038106',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1038106',
  },
  {
    id: 'nhle-1294611',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1294611',
    name: 'MILL COTTAGE APPROXIMATELY 20 METRES SOUTH EAST OF CHEDDLETON FLINT MILL',
    lat: 53.070572,
    lon: -2.043132,
    distanceNote: 'Cheddleton Flint Mill complex on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294611',
    landmarkId: 'cheddleton-flint-mill',
    sourceId: 'nhle_w86_1294611',
  },
  {
    id: 'nhle-1021002',
    designation: 'Scheduled Monument',
    reference: 'NHLE 1021002',
    name: 'Consall Lime Kilns',
    lat: 53.04053,
    lon: -2.003112,
    distanceNote: 'Consall Lime Kilns on the Upper Caldon Canal & Churnet Valley corridor',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1021002',
    sourceId: 'nhle_w86_1021002',
  },
  {
    id: 'nhle-1195818',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1195818',
    name: "Etruscan Bone Mill (Jesse Shirley's Bone & Flint Mill)",
    lat: 53.018754,
    lon: -2.192043,
    distanceNote: 'Etruria Junction where the Caldon Canal meets the Trent and Mersey Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195818',
    sourceId: 'nhle_caldon_1195818',
  },
  {
    id: 'nhle-1003720',
    designation: 'Scheduled Monument',
    reference: 'SM 1003720',
    name: 'Etruscan Bone Mill, Etruria',
    lat: 53.018625,
    lon: -2.192012,
    distanceNote: 'Scheduled Monument at Etruria Junction on the Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1003720',
    sourceId: 'nhle_caldon_1003720',
  },
  {
    id: 'nhle-1242003',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1242003',
    name: 'Trent and Mersey Canal Milepost at Lock Number 37',
    lat: 53.012155,
    lon: -2.18875,
    distanceNote: 'Trent and Mersey Canal Lock 37 near Etruria Junction (SJ 8743 4610)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1242003',
    sourceId: 'nhle_caldon_1242003',
  },
  {
    id: 'nhle-1268635',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1268635',
    name: 'East Tunnel Entrance on Leek Arm of Caldon Canal',
    lat: 53.086831,
    lon: -2.037266,
    distanceNote: 'Leek Arm tunnel portal on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268635',
    sourceId: 'nhle_caldon_1268635',
  },
  {
    id: 'nhle-1268636',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1268636',
    name: 'West Tunnel Entrance on Leek Arm of Caldon Canal',
    lat: 53.086275,
    lon: -2.038769,
    distanceNote: 'Leek Arm tunnel portal on the Upper Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268636',
    sourceId: 'nhle_caldon_1268636',
  },
  {
    id: 'nhle-1268637',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1268637',
    name: 'Barnfields Canal Aqueduct',
    lat: 53.093647,
    lon: -2.032962,
    distanceNote: 'Leek Arm of Caldon Canal (NGR SJ 979 551)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268637',
    sourceId: 'nhle_caldon_1268637',
  },
  {
    id: 'nhle-1268638',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1268638',
    name: 'Bridge over Canal (Wall Grange Farm)',
    lat: 53.091526,
    lon: -2.031578,
    distanceNote: 'Wall Grange Farm on the Leek Arm of Caldon Canal (NGR SJ 980 549)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268638',
    sourceId: 'nhle_caldon_1268638',
  },
  {
    id: 'nhle-1037807',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1037807',
    name: 'Caldon Canal (Leek Branch) Canal Bridge (SJ 962 537)',
    lat: 53.081282,
    lon: -2.058231,
    distanceNote: 'Leek Branch of the Caldon Canal (SJ 962 537)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037807',
    sourceId: 'nhle_caldon_1037807',
  },
  {
    id: 'nhle-1037809',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1037809',
    name: 'Caldon Canal (Leek Branch) Canal Bridge (SJ 956 536)',
    lat: 53.080199,
    lon: -2.066129,
    distanceNote: 'Leek Branch of the Caldon Canal (SJ 956 536)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037809',
    sourceId: 'nhle_caldon_1037809',
  },
  {
    id: 'nhle-1191276',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1191276',
    name: 'Caldon Canal (Leek Branch) Bridge (SJ 959 536)',
    lat: 53.079865,
    lon: -2.061767,
    distanceNote: 'Leek Branch of the Caldon Canal (SJ 959 536)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1191276',
    sourceId: 'nhle_caldon_1191276',
  },
  {
    id: 'nhle-1038043',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038043',
    name: 'Bridge at Consall Forge',
    lat: 53.039578,
    lon: -2.001821,
    distanceNote: 'Consall Forge on the Upper Caldon Canal (SJ 999 491)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038043',
    sourceId: 'nhle_caldon_1038043',
  },
  {
    id: 'nhle-1038082',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1038082',
    name: 'Consall Forge',
    lat: 53.04052,
    lon: -2.00311,
    distanceNote: 'Consall Forge on the Upper Caldon Canal (SJ 998 492)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038082',
    sourceId: 'nhle_caldon_1038082',
  },
  {
    id: 'nhle-1260518',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1260518',
    name: 'Milestone SE of Bridge No 53 Caldon Canal',
    lat: 53.029862,
    lon: -1.978582,
    distanceNote: 'Upper Caldon Canal towards Froghall (SK 0155 4802)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1260518',
    sourceId: 'nhle_caldon_1260518',
  },
  {
    id: 'nhle-1189143',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1189143',
    name: 'Milepost Against South West Pier of Froghall Bridge',
    lat: 53.021741,
    lon: -1.965076,
    distanceNote: 'Froghall Bridge terminus of the Caldon Canal',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189143',
    sourceId: 'nhle_caldon_1189143',
  },
  {
    id: 'nhle-1195817',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1195817',
    name: 'Etruria Hall',
    lat: 53.02614,
    lon: -2.195227,
    distanceNote: 'Josiah Wedgwood’s former residence at Etruria (listed 19 April 1972)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195817',
    landmarkId: 'etruria-hall-wedgwood-works',
    sourceId: 'nhle_etruria_1195817_etruria_hall',
  },
  {
    id: 'nhle-1291071',
    designation: 'Grade II* Listed Building',
    reference: 'NHLE 1291071',
    name: 'The Round House, Etruria',
    lat: 53.022893,
    lon: -2.196613,
    distanceNote: 'Surviving circular Wedgwood Etruria Works structure (listed 19 April 1972)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1291071',
    landmarkId: 'etruria-hall-wedgwood-works',
    sourceId: 'nhle_etruria_1291071_the_round_house',
  },
  {
    id: 'nhle-1297934',
    designation: 'Grade II Listed Building',
    reference: 'NHLE 1297934',
    name: 'Wesleyan Methodist Chapel, Etruria',
    lat: 53.020948,
    lon: -2.198587,
    distanceNote: 'Etruria village Wesleyan Methodist Chapel (listed 13 May 1986)',
    authority: 'Historic England',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297934',
    sourceId: 'nhle_etruria_1297934_wesleyan_chapel',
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

const NLS_LAYER_CODE: Record<MapComparisonLayerId, string> = {
  'nls-6inch': '6',
  'nls-6inch-1st': '6',
  'nls-25inch': '168',
  'nls-1inch': '1',
  'nls-1inch-revised-colour': '1',
  'nls-bartholomew-halfinch': '1',
  'nls-popular-1919': '168',
  'nls-land-use-1930s': '170',
  'nls-25k': '170',
  'nls-newpopular-1945': '170',
  'nls-natgrid-10k': '193',
  'nls-natgrid-1250': '193',
  'nls-bgs-sheet123': '168',
  'bgs-1906-sheet123-solid': '168',
  'bgs-1924-sheet123-drift': '168',
  'bgs-1961-sj84ne': '193',
  'bgs-1975-sj84ne': '193',
  'bgs-1979-sj94nw': '193',
  'bgs-1991-sj84ne': '193',
  'bucknall-hospital-1902': '168',
  'crt-caldon-strip-1890': '168',
  'crt-fowler-caldon-1932': '170',
  'crt-cauldon-bridge-1900': '168',
  'ash-hall-os-1899': '168',
  'ash-hall-os-1937': '170',
  'hanley-park-plans-1897': '168',
  'bl-osd-346-stoke-1836': '1',
  'ivy-house-bucknall-1848': '6',
  'bl-osd-347-cheadle-1837': '1',
  'tithe-bucknall-bagnall-1845': '6',
  'tithe-botteslow-1849': '6',
  'os-milton-caldon-1890': '6',
  'os-natgrid-abbey-hulton-1967': '193',
  'os-1883-staffordshire-012sw': '6',
  'northwood-park-1898': '168',
  'potteries-loop-1902': '168',
  'crt-caldon-subsidence-1941-1949': '170',
  osm: 'OSM',
  'esri-aerial': 'ESRIWorld',
};

interface NlsSideBySideUrlOptions {
  zoom?: number;
  leftLayerId?: MapComparisonLayerId;
  rightLayerId?: MapComparisonLayerId;
}

export function buildNlsSideBySideUrl(
  lat: number,
  lon: number,
  options?: NlsSideBySideUrlOptions
): string {
  const zoom =
    typeof options?.zoom === 'number' && Number.isFinite(options.zoom)
      ? Math.max(12, Math.min(19, Math.round(options.zoom)))
      : 16;
  const leftCode = options?.leftLayerId ? NLS_LAYER_CODE[options.leftLayerId] : '6';
  const rightCode = options?.rightLayerId ? NLS_LAYER_CODE[options.rightLayerId] : 'ESRIWorld';
  return `https://maps.nls.uk/geo/explore/side-by-side/#zoom=${zoom}&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&layers=${leftCode}&right=${rightCode}`;
}
