import type { MapUrlParams } from '../utils/hashState';
import type { TimelineEvent } from './types';

export type TimelineEraFilter = 'All' | TimelineEvent['era'];

export type SpatialPinLabelPlacement = 'top' | 'bottom' | 'left' | 'right';

export type TimelineMapHandoff = Pick<
  MapUrlParams,
  'base' | 'historic' | 'wms' | 'showAerialViews' | 'opacity'
>;

export interface SpatialLandmarkPin {
  landmarkId: string;
  label: string;
  xPercent: number;
  yPercent: number;
  labelPlacement?: SpatialPinLabelPlacement;
}

export interface TimelineSpatialLayer {
  era: TimelineEraFilter;
  heading: string;
  mapFile: string;
  mapLabel: string;
  alternateMapFiles: readonly string[];
  summary: string;
  eraPlateFiles: readonly string[];
  landmarks: readonly SpatialLandmarkPin[];
  pinsByMapFile?: Readonly<Record<string, readonly SpatialLandmarkPin[]>>;
  mapHandoff: TimelineMapHandoff;
  mapHandoffByFile?: Readonly<Record<string, Partial<TimelineMapHandoff>>>;
}

export const TIMELINE_SPATIAL_LAYERS: Readonly<Record<TimelineEraFilter, TimelineSpatialLayer>> = {
  All: {
    era: 'All',
    heading: 'Full Corridor Overview (Deep Time–2026)',
    mapFile: 'osm_corridor_overview.png',
    mapLabel: 'OpenStreetMap Corridor (Dec 2026)',
    alternateMapFiles: [
      'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'potteries_1900_os_abbey_hulton.jpg',
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
      'sabre_1951_os25k_leek_road.png',
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
    ],
    summary:
      'Select any era filter or hover/click a timeline event to synchronise the archival map layer, Bucknall landmarks, and era evidence plates.',
    eraPlateFiles: [
      'commons_1775_yates_north_staffordshire.jpg',
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'potteries_1900_os_abbey_hulton.jpg',
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
      'pasttrack_1964_trent_terrace_front.png',
      'facade_966_964_962_leek_road.png',
    ],
    landmarks: [
      {
        landmarkId: 'hulton-abbey-scheduled-monument',
        label: 'Hulton Abbey',
        xPercent: 68,
        yPercent: 14,
        labelPlacement: 'bottom',
      },
      {
        landmarkId: '962-leek-road',
        label: '962 Leek Rd',
        xPercent: 58,
        yPercent: 34,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-northwood-station',
        label: 'Station',
        xPercent: 62,
        yPercent: 54,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'finney-gardens',
        label: 'Finney Gdns',
        xPercent: 80,
        yPercent: 68,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'goodwin-ivy-house-foundry',
        label: 'Goodwin',
        xPercent: 28,
        yPercent: 82,
        labelPlacement: 'top',
      },
    ],
    mapHandoff: {
      base: 'osm',
      historic: 'nls-6inch',
      opacity: 65,
      wms: [],
      showAerialViews: false,
    },
    pinsByMapFile: {
      'commons_1883_1894_os_six_inch_staffs_012_sw.jpg': [
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 62,
          yPercent: 34,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 46,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 54,
          yPercent: 56,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'finney-gardens',
          label: 'Finney Gdns',
          xPercent: 44,
          yPercent: 68,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'goodwin-ivy-house-foundry',
          label: 'Goodwin',
          xPercent: 24,
          yPercent: 78,
          labelPlacement: 'top',
        },
      ],
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png': [
        {
          landmarkId: 'hulton-abbey-scheduled-monument',
          label: 'Hulton Abbey',
          xPercent: 66,
          yPercent: 18,
          labelPlacement: 'bottom',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 52,
          yPercent: 44,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 56,
          yPercent: 56,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'finney-gardens',
          label: 'Finney Gdns',
          xPercent: 46,
          yPercent: 68,
          labelPlacement: 'left',
        },
      ],
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': [
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 62,
          yPercent: 32,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 56,
          yPercent: 60,
          labelPlacement: 'right',
        },
      ],
      'potteries_1900_os_abbey_hulton.jpg': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 50,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-saw-mills-gas-depot',
          label: 'Saw Mills',
          xPercent: 66,
          yPercent: 30,
          labelPlacement: 'top',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 58,
          yPercent: 60,
          labelPlacement: 'bottom',
        },
      ],
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': [
        {
          landmarkId: 'hulton-abbey-scheduled-monument',
          label: 'Hulton Abbey',
          xPercent: 64,
          yPercent: 20,
          labelPlacement: 'bottom',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 56,
          yPercent: 58,
          labelPlacement: 'right',
        },
      ],
      'sabre_1951_os25k_leek_road.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 57,
          yPercent: 56,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'berry-hill-colliery',
          label: 'Berry Hill',
          xPercent: 42,
          yPercent: 78,
          labelPlacement: 'top',
        },
      ],
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 58,
          yPercent: 58,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'finney-gardens',
          label: 'Finney Gdns',
          xPercent: 46,
          yPercent: 68,
          labelPlacement: 'left',
        },
      ],
    },
    mapHandoffByFile: {
      'commons_1883_1894_os_six_inch_staffs_012_sw.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': {
        historic: 'nls-25inch',
        opacity: 80,
      },
      'potteries_1900_os_abbey_hulton.jpg': {
        historic: 'nls-25inch',
        opacity: 80,
      },
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': {
        historic: 'nls-25k',
        opacity: 75,
      },
      'sabre_1951_os25k_leek_road.png': {
        historic: 'nls-25k',
        opacity: 75,
      },
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png': {
        historic: 'nls-natgrid-10k',
        opacity: 75,
      },
    },
  },
  'Deep Time & Early': {
    era: 'Deep Time & Early',
    heading: 'Deep Time, Roman & Anglo-Saxon Bucknall (~315 Ma–1066)',
    mapFile: 'commons_1828_smith_geological_inland_navigation.jpg',
    mapLabel: 'C. Smith Geological & Inland Navigation Map of Staffordshire (1828)',
    alternateMapFiles: ['commons_1775_yates_north_staffordshire.jpg', 'coal_mine_entries_2026.png'],
    summary:
      'From Carboniferous Pennine Middle Coal Measures (~315–310 Ma) through Bronze Age barrows, Celtic river toponymy ("Trisantona"), Roman Rykeneld Street and Trent Vale pottery kilns, to Anglo-Saxon Bucknall ("bucca + halh").',
    eraPlateFiles: [
      'commons_1828_smith_geological_inland_navigation.jpg',
      'coal_mine_entries_2026.png',
      'commons_1775_yates_north_staffordshire.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'hanley-bucknall-colliery',
        label: 'Coal Measures',
        xPercent: 54,
        yPercent: 44,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'river-trent-bucknall-park',
        label: 'River Trent',
        xPercent: 46,
        yPercent: 56,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'Bucknall',
        xPercent: 60,
        yPercent: 58,
        labelPlacement: 'right',
      },
    ],
    mapHandoff: {
      base: 'osm',
      historic: 'nls-1inch',
      opacity: 55,
      wms: ['bgs-bedrock'],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1828_smith_geological_inland_navigation.jpg': {
        wms: ['bgs-bedrock'],
      },
      'commons_1775_yates_north_staffordshire.jpg': {
        historic: 'nls-1inch',
        opacity: 70,
        wms: ['bgs-bedrock'],
      },
      'coal_mine_entries_2026.png': {
        wms: ['bgs-bedrock', 'bgs-linear'],
      },
    },
  },
  Medieval: {
    era: 'Medieval',
    heading: 'Medieval Bucknall & Hulton Abbey (1066–1485)',
    mapFile: 'commons_1775_yates_north_staffordshire.jpg',
    mapLabel: 'William Yates Map of North Staffordshire (1775)',
    alternateMapFiles: ['commons_1818_1819_greenwood_walker_staffordshire.jpg'],
    summary:
      'Before the turnpike and railways, Bucknall (“Buchenole”) and Cistercian Hulton Abbey occupied scattered rural meadows, fishponds, and surface coal outcrops along the River Trent.',
    eraPlateFiles: [
      'commons_1775_yates_north_staffordshire.jpg',
      'commons_2017_hulton_abbey_5487625.jpg',
      'commons_2015_hulton_abbey_ruins_4393300.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'hulton-abbey-scheduled-monument',
        label: 'Hulton Abbey',
        xPercent: 64,
        yPercent: 28,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'abbey-farmhouse-abbey-hulton',
        label: 'Abbey Farm',
        xPercent: 56,
        yPercent: 22,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'trent-valley-abbey-hulton-1964',
        label: 'Trent Valley',
        xPercent: 54,
        yPercent: 38,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'river-trent-bucknall-park',
        label: 'River Trent',
        xPercent: 46,
        yPercent: 52,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-flint-mill',
        label: 'Flint Mill',
        xPercent: 50,
        yPercent: 64,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'Bucknall Village',
        xPercent: 62,
        yPercent: 66,
        labelPlacement: 'right',
      },
    ],
    mapHandoff: {
      base: 'osm',
      historic: 'nls-1inch',
      opacity: 75,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1818_1819_greenwood_walker_staffordshire.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
    },
  },
  'Tudor & Stuart': {
    era: 'Tudor & Stuart',
    heading: 'Tudor & Stuart Dissolution, Water-Mills & Estates (1485–1714)',
    mapFile: 'commons_1775_yates_north_staffordshire.jpg',
    mapLabel: 'William Yates Map of North Staffordshire (1775)',
    alternateMapFiles: ['commons_1818_1819_greenwood_walker_staffordshire.jpg'],
    summary:
      'Following the 1538 Dissolution of Hulton Abbey and 1543 Aston grant, Tudor and Stuart deeds document Bucknall water-mills, Trent Hay Farm, Houldin Farm, and Sneyd manorial estates.',
    eraPlateFiles: [
      'commons_1775_yates_north_staffordshire.jpg',
      'commons_2017_hulton_abbey_5487625.jpg',
      'pasttrack_1964_george_edwards_flint_mill_38984.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'hulton-abbey-scheduled-monument',
        label: 'Hulton Abbey',
        xPercent: 64,
        yPercent: 28,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'abbey-farmhouse-abbey-hulton',
        label: 'Abbey Farm',
        xPercent: 56,
        yPercent: 22,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'trent-valley-abbey-hulton-1964',
        label: 'Trent Valley',
        xPercent: 54,
        yPercent: 38,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-flint-mill',
        label: 'Water-Mill',
        xPercent: 50,
        yPercent: 64,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'Bucknall Village',
        xPercent: 62,
        yPercent: 66,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'eaves-farmhouse-bucknall',
        label: 'Eaves Farm',
        xPercent: 84,
        yPercent: 44,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'travellers-rest-inn-bucknall',
        label: 'Corridor Inns',
        xPercent: 72,
        yPercent: 52,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'brookhouse-lane-farmhouse-bucknall',
        label: 'Botteslow / Brookhouse',
        xPercent: 80,
        yPercent: 58,
        labelPlacement: 'left',
      },
    ],
    mapHandoff: {
      base: 'osm',
      historic: 'nls-1inch',
      opacity: 75,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1818_1819_greenwood_walker_staffordshire.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
    },
  },
  Georgian: {
    era: 'Georgian',
    heading: 'Georgian Parish, Caldon Canal & Land Tax (1716–1836)',
    mapFile: 'commons_1775_yates_north_staffordshire.jpg',
    mapLabel: 'William Yates Map of North Staffordshire (1775)',
    alternateMapFiles: [
      'commons_1771_grand_canal_trent_mersey.jpg',
      'commons_1818_1819_greenwood_walker_staffordshire.jpg',
      'commons_1828_smith_geological_inland_navigation.jpg',
      'commons_1836_osd_346_stoke.jpg',
      'commons_1837_osd_347_cheadle.jpg',
    ],
    summary:
      'During the Georgian period, William Shallcross endowed Bucknall School (1719), the Caldon Canal corridor opened parallel to the Hanley–Bucknall road (1779), and the 1798 Land Tax mapped parish freeholds ahead of the 1840 turnpike.',
    eraPlateFiles: [
      'commons_1771_grand_canal_trent_mersey.jpg',
      'commons_1775_yates_north_staffordshire.jpg',
      'commons_1818_1819_greenwood_walker_staffordshire.jpg',
      'commons_1828_smith_geological_inland_navigation.jpg',
      'commons_1836_osd_346_stoke.jpg',
      'commons_1837_osd_347_cheadle.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'hulton-abbey-scheduled-monument',
        label: 'Hulton Abbey',
        xPercent: 68,
        yPercent: 22,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'bridge-15-milton-canal-reach',
        label: 'Milton Reach',
        xPercent: 50,
        yPercent: 24,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'northwood-school-hanley',
        label: 'Northwood',
        xPercent: 22,
        yPercent: 44,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'caldon-canal-cromer-road-bridge',
        label: 'Caldon Canal',
        xPercent: 32,
        yPercent: 52,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'river-trent-bridge-railway',
        label: 'Trent Crossing',
        xPercent: 48,
        yPercent: 52,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'a5009-a52-bucknall-junction',
        label: 'Leek Rd Jct',
        xPercent: 40,
        yPercent: 64,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'Bucknall Village',
        xPercent: 64,
        yPercent: 60,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-flint-mill',
        label: 'Flint Mill',
        xPercent: 54,
        yPercent: 68,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'berry-hill-colliery',
        label: 'Berry Hill',
        xPercent: 38,
        yPercent: 80,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'eaves-farmhouse-bucknall',
        label: 'Eaves / Ubberley',
        xPercent: 84,
        yPercent: 44,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'travellers-rest-inn-bucknall',
        label: 'Corridor Inns',
        xPercent: 72,
        yPercent: 52,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-methodist-pentecostal-chapels',
        label: 'Bucknall Chapels',
        xPercent: 76,
        yPercent: 38,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'ivy-house-lift-bridge',
        label: 'Ivy House Mill',
        xPercent: 26,
        yPercent: 60,
        labelPlacement: 'left',
      },
    ],
    mapHandoff: {
      base: 'osm',
      historic: 'nls-1inch',
      opacity: 80,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1771_grand_canal_trent_mersey.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
      'commons_1818_1819_greenwood_walker_staffordshire.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
      'commons_1828_smith_geological_inland_navigation.jpg': {
        historic: 'nls-1inch',
        opacity: 70,
        wms: ['bgs-bedrock'],
      },
      'commons_1836_osd_346_stoke.jpg': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'commons_1837_osd_347_cheadle.jpg': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
    },
  },
  Victorian: {
    era: 'Victorian',
    heading: 'Turnpike, Tithe, Railway & Collieries (1840–1900)',
    mapFile: 'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
    mapLabel: 'OS Six-Inch Staffs 012-SW (1883–1894)',
    alternateMapFiles: [
      'commons_1883_1894_os_six_inch_staffs_012_nw.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_ne.jpg',
      'commons_1883_1894_os_six_inch_staffs_012_se.jpg',
      'commons_1883_1894_os_six_inch_staffs_018_nw.jpg',
      'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
      'commons_1836_osd_346_stoke.jpg',
      'commons_1837_osd_347_cheadle.jpg',
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'potteries_1890_os_milton_overview.jpg',
      'potteries_1890_os_milton_caldon_trent.jpg',
      'potteries_1898_map_finney_gardens.png',
    ],
    summary:
      'The 1840 Leek Road Turnpike, 1859–64 Biddulph Valley Railway, Hanley & Bucknall Colliery, Goodwin’s Foundry, and Finney Gardens transformed open tithe meadows into an industrial corridor.',
    eraPlateFiles: [
      'commons_1836_osd_346_stoke.jpg',
      'commons_1837_osd_347_cheadle.jpg',
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png',
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'potteries_1880_os_hanley_bucknall_colliery.png',
      'potteries_1890_os_milton_overview.jpg',
      'potteries_1898_map_finney_gardens.png',
      'potteries_goodwin_foundry_casting.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'bridge-15-milton-canal-reach',
        label: 'Milton Reach',
        xPercent: 52,
        yPercent: 16,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'eaves-farmhouse-bucknall',
        label: 'Eaves Farm',
        xPercent: 80,
        yPercent: 26,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'hanley-bucknall-colliery',
        label: 'Colliery',
        xPercent: 62,
        yPercent: 34,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'northwood-park-hanley',
        label: 'Northwood Pk',
        xPercent: 26,
        yPercent: 30,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'northwood-parish-hall-hanley',
        label: 'Parish Hall',
        xPercent: 18,
        yPercent: 40,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'caldon-canal-cromer-road-bridge',
        label: 'Caldon Canal',
        xPercent: 32,
        yPercent: 45,
        labelPlacement: 'top',
      },
      {
        landmarkId: '962-leek-road',
        label: '962 Leek Rd',
        xPercent: 50,
        yPercent: 46,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'northwood-school-hanley',
        label: 'Northwood Sch',
        xPercent: 16,
        yPercent: 52,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'brookhouse-lane-farmhouse-bucknall',
        label: 'Brookhouse',
        xPercent: 84,
        yPercent: 48,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-northwood-station',
        label: 'Station',
        xPercent: 56,
        yPercent: 56,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'a5009-a52-bucknall-junction',
        label: 'Leek Rd Jct',
        xPercent: 38,
        yPercent: 60,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'finney-gardens',
        label: 'Finney Gdns',
        xPercent: 46,
        yPercent: 68,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'lillydale-colliery',
        label: 'Lillydale Pit',
        xPercent: 68,
        yPercent: 68,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'goodwin-ivy-house-foundry',
        label: 'Goodwin',
        xPercent: 24,
        yPercent: 78,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'hanley-municipal-cemetery',
        label: 'Hanley Cemetery',
        xPercent: 18,
        yPercent: 64,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'St Mary’s Church',
        xPercent: 64,
        yPercent: 58,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'hanley-park-registered-garden',
        label: 'Hanley Park',
        xPercent: 24,
        yPercent: 72,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'abbey-lane-colliery-ground-1964',
        label: 'Abbey Ln / Waterworks',
        xPercent: 58,
        yPercent: 40,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-hospital',
        label: 'Bucknall Hosp',
        xPercent: 78,
        yPercent: 38,
        labelPlacement: 'left',
      },
    ],
    pinsByMapFile: {
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png': [
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 62,
          yPercent: 34,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 46,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 56,
          yPercent: 56,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'finney-gardens',
          label: 'Finney Gdns',
          xPercent: 46,
          yPercent: 68,
          labelPlacement: 'left',
        },
      ],
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': [
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 62,
          yPercent: 32,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 56,
          yPercent: 58,
          labelPlacement: 'right',
        },
      ],
      'potteries_1880_os_hanley_bucknall_colliery.png': [
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 54,
          yPercent: 46,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 38,
          yPercent: 62,
          labelPlacement: 'left',
        },
      ],
      'potteries_1898_map_finney_gardens.png': [
        {
          landmarkId: 'finney-gardens',
          label: 'Finney Gdns',
          xPercent: 46,
          yPercent: 54,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 60,
          yPercent: 44,
          labelPlacement: 'top',
        },
      ],
    },
    mapHandoff: {
      base: 'osm',
      historic: 'nls-6inch',
      opacity: 80,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1883_1894_os_six_inch_staffs_012_nw.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'commons_1883_1894_os_six_inch_staffs_012_ne.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'commons_1883_1894_os_six_inch_staffs_012_se.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'commons_1883_1894_os_six_inch_staffs_018_nw.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'commons_1883_1894_os_six_inch_staffs_018_ne.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'commons_1836_osd_346_stoke.jpg': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'commons_1837_osd_347_cheadle.jpg': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'nls_1874_1890_os_six_inch_staffs_xii_sw_corridor.png': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': {
        historic: 'nls-25inch',
        opacity: 80,
      },
      'potteries_1880_os_hanley_bucknall_colliery.png': {
        historic: 'nls-6inch-1st',
        opacity: 80,
      },
      'potteries_1890_os_milton_overview.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'potteries_1890_os_milton_caldon_trent.jpg': {
        historic: 'nls-6inch',
        opacity: 80,
      },
      'potteries_1898_map_finney_gardens.png': {
        historic: 'nls-25inch',
        opacity: 80,
      },
    },
  },
  'Edwardian & WWI': {
    era: 'Edwardian & WWI',
    heading: 'Trent Terrace Built & WWI Home Front (1900–1920)',
    mapFile: 'potteries_1900_os_abbey_hulton.jpg',
    mapLabel: 'OS 25-inch Extract — Abbey Hulton & Leek Road (1900)',
    alternateMapFiles: [
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
      'commons_1920_north_staffordshire_railway_map.jpg',
      'tna_ir132_6_bucknall.png',
    ],
    summary:
      'All 41 Edwardian bays of Trent Terrace rose between Abbey Road and the Biddulph Valley line c.1900–1910, recorded in the 1910–15 Lloyd George Valuation Survey before WWI munitions use at Bucknall Saw Mills.',
    eraPlateFiles: [
      'potteries_1900_os_abbey_hulton.jpg',
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png',
      'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      'commons_1920_north_staffordshire_railway_map.jpg',
      'tna_ir132_6_bucknall.png',
      'ia_1913_john_bull_16_trent_terrace.png',
      'ia_1914_john_bull_41_trent_terrace.png',
    ],
    landmarks: [
      {
        landmarkId: 'birches-head-st-matthew-corridor',
        label: 'Birches Head',
        xPercent: 24,
        yPercent: 26,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'northwood-park-hanley',
        label: 'Northwood Pk',
        xPercent: 20,
        yPercent: 42,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-hospital',
        label: 'Hospital',
        xPercent: 80,
        yPercent: 34,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-saw-mills-gas-depot',
        label: 'WWI Gas Depot',
        xPercent: 64,
        yPercent: 28,
        labelPlacement: 'top',
      },
      {
        landmarkId: '962-leek-road',
        label: '962 Leek Rd',
        xPercent: 50,
        yPercent: 50,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-northwood-station',
        label: 'Station',
        xPercent: 56,
        yPercent: 60,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-war-memorial',
        label: 'War Memorial',
        xPercent: 72,
        yPercent: 60,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'leek-road-corridor-south-2014',
        label: 'Leek Rd South',
        xPercent: 32,
        yPercent: 76,
        labelPlacement: 'top',
      },
    ],
    pinsByMapFile: {
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-saw-mills-gas-depot',
          label: 'WWI Gas Depot',
          xPercent: 64,
          yPercent: 30,
          labelPlacement: 'top',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station',
          xPercent: 58,
          yPercent: 60,
          labelPlacement: 'right',
        },
      ],
    },
    mapHandoff: {
      base: 'osm',
      historic: 'nls-25inch',
      opacity: 80,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'nls_1898_1900_os_25inch_staffs_xii_14_corridor.png': {
        historic: 'nls-25inch',
        opacity: 80,
      },
      'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg': {
        historic: 'bucknall-hospital-1902',
        opacity: 85,
      },
      'commons_1913_wedgwood_staffordshire_pottery_map.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
      'commons_1920_north_staffordshire_railway_map.jpg': {
        historic: 'nls-popular-1919',
        opacity: 75,
      },
      'tna_ir132_6_bucknall.png': {
        historic: 'nls-25inch',
        opacity: 85,
      },
    },
  },
  'Interwar & WWII': {
    era: 'Interwar & WWII',
    heading: 'Interwar Estates, Civic Life & 1942 Bombing (1917–1945)',
    mapFile: 'potteries_1940_os_abbey_hulton.png',
    mapLabel: 'OS Extract — Abbey Terrace & Leek Road (1940)',
    alternateMapFiles: [
      'commons_1920_north_staffordshire_railway_map.jpg',
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
      'bfa_map_sj898477_coverage.png',
      'bfa_1931_epw036109_hanley.png',
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
      'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
      'bfa_1933_epw042671_phoenix_chemical_works.jpg',
      'bfa_1937_epw053357_bucknall_new_road.jpg',
      'bfa_1937_epw053358_trent_sanitary_works.jpg',
    ],
    summary:
      'Council housing expanded across Abbey Hulton and Bucknall, resident G. J. Timmis served as Lord Mayor (1937–38), and a German bomb fell behind Heath House Lane on 23 August 1942.',
    eraPlateFiles: [
      'potteries_1940_os_abbey_hulton.png',
      'commons_1920_north_staffordshire_railway_map.jpg',
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
      'ia_1930_builder_trent_terrace_repairs.png',
      'michelin_1938_mayor_timmis.png',
      'pasttrack_1942_bomb_damage_heath_house_lane.png',
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
      'bfa_1931_epw036110_trent_sanitary_works_east.jpg',
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg',
      'bfa_1933_epw042671_phoenix_chemical_works.jpg',
      'bfa_1937_epw053357_bucknall_new_road.jpg',
      'bfa_1937_epw053358_trent_sanitary_works.jpg',
    ],
    landmarks: [
      {
        landmarkId: 'carmountside-crematorium-cemetery',
        label: 'Carmountside',
        xPercent: 76,
        yPercent: 14,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'leek-road-a5009-abbey-hulton',
        label: 'Abbey Hulton',
        xPercent: 66,
        yPercent: 20,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'heath-house-1942-bomb',
        label: '1942 Bomb',
        xPercent: 56,
        yPercent: 28,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'birches-head-st-matthew-corridor',
        label: 'Birches Head',
        xPercent: 24,
        yPercent: 34,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'river-trent-bridge-railway',
        label: 'Trent Bridge',
        xPercent: 46,
        yPercent: 54,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-saw-mills-gas-depot',
        label: 'Saw Mills',
        xPercent: 64,
        yPercent: 40,
        labelPlacement: 'right',
      },
      {
        landmarkId: '962-leek-road',
        label: 'Trent Terrace',
        xPercent: 48,
        yPercent: 54,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'cauldon-canal',
        label: 'Caldon Canal',
        xPercent: 26,
        yPercent: 66,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'bucknall-war-memorial',
        label: 'War Memorial',
        xPercent: 66,
        yPercent: 62,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'st-mary-the-virgin-church-bucknall',
        label: 'St Mary Church',
        xPercent: 74,
        yPercent: 72,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'ash-hall-bucknall',
        label: 'Ash Hall (Cassel)',
        xPercent: 88,
        yPercent: 46,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'hanley-deep-pit-central-forest-park',
        label: 'Hanley Deep Pit',
        xPercent: 26,
        yPercent: 34,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'sneyd-colliery-sneyd-hill',
        label: 'Sneyd Colliery',
        xPercent: 24,
        yPercent: 16,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-hospital',
        label: 'Bucknall Hosp',
        xPercent: 80,
        yPercent: 36,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'river-trent-bucknall-park',
        label: 'River Trent',
        xPercent: 50,
        yPercent: 64,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'hanley-bucknall-colliery',
        label: 'Hanley Colliery',
        xPercent: 58,
        yPercent: 34,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'lillydale-colliery',
        label: 'Mossfield / Ubberley',
        xPercent: 68,
        yPercent: 68,
        labelPlacement: 'top',
      },
    ],
    pinsByMapFile: {
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': [
        {
          landmarkId: 'heath-house-1942-bomb',
          label: '1942 Bomb',
          xPercent: 58,
          yPercent: 28,
          labelPlacement: 'top',
        },
        {
          landmarkId: '962-leek-road',
          label: 'Trent Terrace',
          xPercent: 48,
          yPercent: 54,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-saw-mills-gas-depot',
          label: 'Saw Mills',
          xPercent: 64,
          yPercent: 42,
          labelPlacement: 'right',
        },
      ],
    },
    mapHandoff: {
      base: 'osm',
      historic: 'nls-25k',
      opacity: 75,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_1920_north_staffordshire_railway_map.jpg': {
        historic: 'nls-popular-1919',
        opacity: 75,
      },
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': {
        historic: 'nls-25k',
        opacity: 75,
      },
      'bfa_map_sj898477_coverage.png': {
        base: 'osm',
        historic: 'nls-25k',
        opacity: 60,
        showAerialViews: true,
      },
      'bfa_1931_epw036109_hanley.png': { showAerialViews: true },
      'bfa_1931_epw036108_hanley_park_caldon_canal.jpg': { showAerialViews: true },
      'bfa_1931_epw036110_trent_sanitary_works_east.jpg': { showAerialViews: true },
      'bfa_1933_epw042669_electricity_works_caldon_canal.jpg': { showAerialViews: true },
      'bfa_1933_epw042671_phoenix_chemical_works.jpg': { showAerialViews: true },
      'bfa_1937_epw053357_bucknall_new_road.jpg': { showAerialViews: true },
      'bfa_1937_epw053358_trent_sanitary_works.jpg': { showAerialViews: true },
    },
  },
  'Post-War': {
    era: 'Post-War',
    heading: 'Renumbering, Park Opening & Bert Bentley Survey (1946–1983)',
    mapFile: 'sabre_1951_os25k_leek_road.png',
    mapLabel: 'OS 1:25,000 Sheet SJ84 (March 1951)',
    alternateMapFiles: [
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
      'commons_1947_os_one_inch_sheet_110.jpg',
      'sabre_1960_one_inch.png',
      'commons_1962_os_one_inch_sheet_110.jpg',
      'potteries_1950s_aerial_goodwin.png',
    ],
    summary:
      'Trent Terrace became 938–1018 Leek Road by Nov 1953, Bucknall Park opened in 1956, Bucknall & Northwood Station closed in 1962, and Bert Bentley photographed the terrace in October 1964.',
    eraPlateFiles: [
      'sabre_1951_os25k_leek_road.png',
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png',
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png',
      'commons_1962_bucknall_northwood_station.jpg',
      'pasttrack_1964_trent_terrace_front.png',
      'pasttrack_1964_bucknall_park_view.png',
    ],
    landmarks: [
      {
        landmarkId: 'stockton-brook-top-lock-group',
        label: 'Stockton Brook',
        xPercent: 78,
        yPercent: 14,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'st-john-church-abbey-hulton',
        label: 'St John Church',
        xPercent: 68,
        yPercent: 24,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'potteries-loop-line',
        label: 'Loop Line',
        xPercent: 24,
        yPercent: 34,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'hanley-bucknall-colliery',
        label: 'Colliery',
        xPercent: 62,
        yPercent: 34,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-saw-mills-gas-depot',
        label: 'Saw Mills',
        xPercent: 56,
        yPercent: 40,
        labelPlacement: 'left',
      },
      {
        landmarkId: '962-leek-road',
        label: '962 Leek Rd',
        xPercent: 48,
        yPercent: 48,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'river-trent-bridge-railway',
        label: 'Trent Bridge',
        xPercent: 42,
        yPercent: 56,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-northwood-station',
        label: 'Station (1962)',
        xPercent: 57,
        yPercent: 56,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'bucknall-war-memorial',
        label: 'War Memorial',
        xPercent: 72,
        yPercent: 64,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'berry-hill-colliery',
        label: 'Berry Hill',
        xPercent: 42,
        yPercent: 78,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'bentilee-ubberley-postwar-estate',
        label: 'Bentilee / Ubberley',
        xPercent: 82,
        yPercent: 68,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-hospital',
        label: 'Bucknall Hosp',
        xPercent: 80,
        yPercent: 46,
        labelPlacement: 'left',
      },
    ],
    pinsByMapFile: {
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station (1962)',
          xPercent: 57,
          yPercent: 56,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'berry-hill-colliery',
          label: 'Berry Hill',
          xPercent: 42,
          yPercent: 78,
          labelPlacement: 'top',
        },
      ],
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 48,
          labelPlacement: 'left',
        },
        {
          landmarkId: 'bucknall-northwood-station',
          label: 'Station (1962)',
          xPercent: 58,
          yPercent: 58,
          labelPlacement: 'right',
        },
        {
          landmarkId: 'hanley-bucknall-colliery',
          label: 'Colliery',
          xPercent: 62,
          yPercent: 34,
          labelPlacement: 'top',
        },
      ],
    },
    mapHandoff: {
      base: 'osm',
      historic: 'nls-25k',
      opacity: 75,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'nls_1937_1961_os_25k_first_series_sj84_sj94_corridor.png': {
        historic: 'nls-25k',
        opacity: 75,
      },
      'nls_1949_1969_os_natgrid_10k_sj84ne_sj94nw_corridor.png': {
        historic: 'nls-natgrid-10k',
        opacity: 80,
      },
      'commons_1947_os_one_inch_sheet_110.jpg': {
        historic: 'nls-newpopular-1945',
        opacity: 75,
      },
      'sabre_1960_one_inch.png': {
        historic: 'nls-1inch',
        opacity: 75,
      },
      'commons_1962_os_one_inch_sheet_110.jpg': {
        historic: 'nls-1inch',
        opacity: 75,
      },
      'potteries_1950s_aerial_goodwin.png': {
        base: 'esri-aerial',
        opacity: 35,
        showAerialViews: true,
      },
    },
  },
  Modern: {
    era: 'Modern',
    heading: 'Greenway, Land Registry & Modern Terrace (1980–2026)',
    mapFile: 'osm_terrace_blocks_zoom.png',
    mapLabel: 'OpenStreetMap 41-Bay Terrace Zoom (Dec 2026)',
    alternateMapFiles: ['commons_2024_aerial_bucknall_park_pond.jpg', 'os_plan_964_962.png'],
    summary:
      'Today the 41-bay terrace fronts the A5009 Leek Road while the former mineral railway forms a wooded greenway beside Bucknall Park Pond.',
    eraPlateFiles: [
      'epc_962_leek_road.png',
      'facade_966_964_962_leek_road.png',
      'commons_2024_aerial_bucknall_park_pond.jpg',
      'coal_mine_entries_2026.png',
    ],
    landmarks: [
      {
        landmarkId: 'stockton-brook-top-lock-group',
        label: 'Stockton Brook',
        xPercent: 78,
        yPercent: 14,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'river-trent-bucknall-park',
        label: 'River Trent',
        xPercent: 18,
        yPercent: 24,
        labelPlacement: 'bottom',
      },
      {
        landmarkId: 'river-trent-northwood-abbey-hulton',
        label: 'Trent (Abbey)',
        xPercent: 54,
        yPercent: 28,
        labelPlacement: 'top',
      },
      {
        landmarkId: '962-leek-road',
        label: '962 Leek Rd',
        xPercent: 44,
        yPercent: 48,
        labelPlacement: 'left',
      },
      {
        landmarkId: 'bucknall-northwood-station',
        label: 'Greenway',
        xPercent: 64,
        yPercent: 58,
        labelPlacement: 'right',
      },
      {
        landmarkId: 'disused-railway-trackbed-south',
        label: 'Trackbed South',
        xPercent: 34,
        yPercent: 72,
        labelPlacement: 'top',
      },
      {
        landmarkId: 'milton-baptist-chapel',
        label: 'Milton Baptist',
        xPercent: 78,
        yPercent: 16,
        labelPlacement: 'left',
      },
    ],
    pinsByMapFile: {
      'os_plan_964_962.png': [
        {
          landmarkId: '962-leek-road',
          label: '962 Leek Rd',
          xPercent: 50,
          yPercent: 50,
          labelPlacement: 'top',
        },
      ],
    },
    mapHandoff: {
      base: 'esri-aerial',
      historic: 'nls-6inch',
      opacity: 0,
      wms: [],
      showAerialViews: false,
    },
    mapHandoffByFile: {
      'commons_2024_aerial_bucknall_park_pond.jpg': {
        base: 'esri-aerial',
        opacity: 0,
      },
      'os_plan_964_962.png': {
        base: 'osm',
        historic: 'nls-natgrid-10k',
        opacity: 45,
      },
    },
  },
};

/**
 * Resolves the Historic Map layer/overlay handoff overrides for a given
 * Timeline era and optional active map plate filename.
 */
export function resolveTimelineMapHandoff(
  era: TimelineEraFilter,
  activeMapFile?: string
): TimelineMapHandoff {
  const layer = TIMELINE_SPATIAL_LAYERS[era];
  const fileOverrides =
    activeMapFile && layer.mapHandoffByFile && Object.hasOwn(layer.mapHandoffByFile, activeMapFile)
      ? layer.mapHandoffByFile[activeMapFile]
      : undefined;
  return {
    ...layer.mapHandoff,
    ...fileOverrides,
  };
}
