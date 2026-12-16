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
      ],
    },
  },
  {
    id: 'finney-gardens-corridor',
    title: 'Finney Gardens & Werrington Road Junction',
    location: 'Finney Gardens / A52 Werrington Road, Bucknall',
    beforeFile: 'pasttrack_1964_finney_gardens_police_ground.png',
    afterFile: 'commons_2010_new_finney_gardens_1878497.jpg',
    beforeLabel: 'Oct 1964 (Police Athletic Ground)',
    afterLabel: '4 Apr 2010 (New Finney Gardens)',
    notes:
      'Theophilus Cartlidge’s Victorian pleasure grounds became the police athletic ground by 1964; today the New Finney Gardens pub and modern A52 junction mark the historic corner.',
    landmarkId: 'finney-gardens',
    sourceIds: ['thepotteries_hanley_bucknall', 'london_gazette_1890_finney'],
    alternates: {
      before: [
        'pasttrack_1964_finney_gardens_police_ground.png',
        'pasttrack_1964_werrington_rd_finney_39146.png',
        'potteries_1898_map_finney_gardens.png',
      ],
      after: [
        'commons_2010_new_finney_gardens_1878497.jpg',
        'commons_2015_werrington_road_a52_4578288.jpg',
        'commons_2014_a5009_junction_a52_4074863.jpg',
      ],
    },
  },
  {
    id: 'river-trent-bucknall-park',
    title: 'River Trent & Bucknall Park Valley',
    location: 'Bucknall Park & River Trent east of Trent Terrace',
    beforeFile: 'pasttrack_1964_bucknall_park_view.png',
    afterFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    beforeLabel: 'Oct 1964 (Bert Bentley)',
    afterLabel: '20 Sep 2009 (River Trent, Bucknall Park)',
    notes:
      'Opened in 1956 across 17 acres of valley floor directly east of Trent Terrace, Bucknall Park preserves the open green corridor along the meandering River Trent.',
    landmarkId: 'river-trent-bucknall-park',
    sourceIds: ['pasttrack_38889_38886', 'ea_flood_warning'],
    alternates: {
      before: [
        'pasttrack_1964_bucknall_park_view.png',
        'pasttrack_1964_bowling_greens_terrace.png',
        'pasttrack_1964_river_trent_33078.png',
        'pasttrack_1964_river_trent_33007.jpg',
      ],
      after: [
        'commons_2009_river_trent_bucknall_park_1501636.jpg',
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
    sourceIds: ['thepotteries_goodwin'],
    alternates: {
      before: ['potteries_goodwin_foundry_casting.jpg', 'potteries_1950s_aerial_goodwin.png'],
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
    sourceIds: ['osm_terrace', 'vch_staffs_vol8'],
    alternates: {
      before: [
        'commons_1883_1894_os_six_inch_staffs_012_sw.jpg',
        'potteries_1900_os_abbey_hulton.jpg',
        'potteries_1940_os_abbey_hulton.png',
        'sabre_1951_os25k_leek_road.png',
      ],
      after: [
        'osm_corridor_overview.png',
        'osm_terrace_blocks_zoom.png',
        'commons_2024_aerial_bucknall_park_pond.jpg',
      ],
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
