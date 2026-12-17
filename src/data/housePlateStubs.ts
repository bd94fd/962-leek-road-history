import type { ImageVariant } from './types';

export interface PlateStub {
  file: string;
  caption: string;
  archiveRef?: string;
}

export interface HousePlateStub extends PlateStub {
  alt: string;
  variant: ImageVariant;
}

/**
 * Lightweight plate stubs for ResidentsTab (4 plates), validated against
 * src/data/imageManifest.json by scripts/validate-archive.mjs.
 */
export const RESIDENT_EVIDENCE_STUBS: Record<string, readonly PlateStub[]> = {
  'No. 16': [
    {
      file: 'ia_1913_john_bull_16_trent_terrace.png',
      caption:
        'John Bull, 19 Jul 1913 (p. 107) — W. Callear, 16, Trent-terr., Hanley (earliest exact-date Hanley attestation)',
      archiveRef: 'John Bull Vol. 15, #372 (19 Jul 1913), p. 107',
    },
  ],
  'No. 38': [
    {
      file: 'ia_1925_ceramic_society_38_trent_terrace.png',
      caption:
        'Transactions of the Ceramic Society Vol. 24 (1925, p. xii) — H. F. Cooper, 38 Trent Terrace',
      archiveRef: 'Trans. Ceramic Soc. Vol. 24 (1925), p. xii',
    },
  ],
  'No. 41': [
    {
      file: 'ia_1914_john_bull_41_trent_terrace.png',
      caption: 'John Bull, 7 Nov 1914 — Sam Brereton, 41 Trent Terrace, Abbey Rd., Hanley',
      archiveRef: 'John Bull Vol. 17, #440 (7 Nov 1914)',
    },
  ],
  'No. 61': [
    {
      file: 'michelin_1938_mayor_timmis.png',
      caption:
        'Michelin Index — Timmis, G. J., Lord Mayor of Stoke-on-Trent, June 1938 (SD 1680/3/1)',
      archiveRef: 'SD 1680/3/1',
    },
  ],
};

/**
 * Lightweight plate stubs for TerraceTab (13 unique plates), validated against
 * src/data/imageManifest.json and src/data/imageVariants.json by scripts/validate-archive.mjs.
 */
export const TERRACE_PLATE_STUBS_BY_FILE: Record<string, HousePlateStub> = {
  'osm_terrace_blocks_zoom.png': {
    file: 'osm_terrace_blocks_zoom.png',
    caption:
      'Zoomed OpenStreetMap view of the east-side terrace polygons and dividing passage on Leek Road',
    alt: 'Close-up OpenStreetMap street plan highlighting the two east-side terraced building footprints along Leek Road separated by the central pedestrian passage',
    archiveRef: 'OSM Ways 556817736 & 556817735',
    variant: {
      width: 1230,
      height: 560,
      profile: 'photo',
      full: '/images/optimized/osm_terrace_blocks_zoom.full.083b4860.webp',
      w480: '/images/optimized/osm_terrace_blocks_zoom.480w.ef696d11.webp',
      w640: '/images/optimized/osm_terrace_blocks_zoom.640w.db03f832.webp',
      w800: '/images/optimized/osm_terrace_blocks_zoom.800w.c3dcbf8f.webp',
      w1200: '/images/optimized/osm_terrace_blocks_zoom.1200w.3d1061b8.webp',
      avif: {
        full: '/images/optimized/osm_terrace_blocks_zoom.full.50bfe0d7.avif',
        w480: '/images/optimized/osm_terrace_blocks_zoom.480w.ae4a4026.avif',
        w640: '/images/optimized/osm_terrace_blocks_zoom.640w.e48b0fac.avif',
        w800: '/images/optimized/osm_terrace_blocks_zoom.800w.6fc0be74.avif',
        w1200: '/images/optimized/osm_terrace_blocks_zoom.1200w.afe20853.avif',
      },
    },
  },
  'osm_corridor_overview.png': {
    file: 'osm_corridor_overview.png',
    caption:
      'OpenStreetMap overview from Holdcroft and River Trent Bridge to Heath House Lane and Bucknall Park',
    alt: 'Colour OpenStreetMap cartographic overview tracing Leek Road from Holdcroft and the River Trent bridge north-eastwards to Heath House Lane and Bucknall Park',
    archiveRef: 'OSM SJ 898 477 corridor',
    variant: {
      width: 1230,
      height: 560,
      profile: 'photo',
      full: '/images/optimized/osm_corridor_overview.full.5a6a55d5.webp',
      w480: '/images/optimized/osm_corridor_overview.480w.f094873e.webp',
      w640: '/images/optimized/osm_corridor_overview.640w.420045a7.webp',
      w800: '/images/optimized/osm_corridor_overview.800w.8831b7ac.webp',
      w1200: '/images/optimized/osm_corridor_overview.1200w.4a6b8b1f.webp',
      avif: {
        full: '/images/optimized/osm_corridor_overview.full.f092b8a9.avif',
        w480: '/images/optimized/osm_corridor_overview.480w.75af21ec.avif',
        w640: '/images/optimized/osm_corridor_overview.640w.e1510930.avif',
        w800: '/images/optimized/osm_corridor_overview.800w.e430c85f.avif',
        w1200: '/images/optimized/osm_corridor_overview.1200w.31276378.avif',
      },
    },
  },
  'os_plan_964_962.png': {
    file: 'os_plan_964_962.png',
    caption:
      'OS plan from the 964 listing — plots back onto the former "Mineral Railway" (Biddulph Valley line)',
    alt: 'Black-and-white Ordnance Survey location plan marking the terraced plots at 964 and 962 Leek Road backing directly onto the labelled Mineral Railway corridor',
    archiveRef: 'OnTheMarket 12615548 (OS plan)',
    variant: {
      width: 760,
      height: 244,
      profile: 'document-lossless',
      full: '/images/optimized/os_plan_964_962.full.5853ee1c.webp',
      thumbNative: '/images/optimized/os_plan_964_962.thumb.db40854c.webp',
      w480: '/images/optimized/os_plan_964_962.480w.a1d2c69e.webp',
      w640: '/images/optimized/os_plan_964_962.640w.7a88b4c1.webp',
      avif: {
        thumbNative: '/images/optimized/os_plan_964_962.thumb.d2ade21a.avif',
        w480: '/images/optimized/os_plan_964_962.480w.b02e1688.avif',
        w640: '/images/optimized/os_plan_964_962.640w.fd71203b.avif',
      },
    },
  },
  'facade_966_964_962_leek_road.png': {
    file: 'facade_966_964_962_leek_road.png',
    caption:
      'Facade of 966, 964 and 962 Leek Road — the "962" number plaque is visible at the right edge (OnTheMarket listing for 964)',
    alt: 'Street-level colour photograph of Edwardian red-brick terraced houses at 966, 964 and 962 Leek Road with white-painted keystone lintels, Staffordshire blue-brick plinth and the 962 door plaque visible at the right edge',
    archiveRef: 'OnTheMarket 12615548 (facade)',
    variant: {
      width: 760,
      height: 530,
      profile: 'photo',
      full: '/images/optimized/facade_966_964_962_leek_road.full.8ded55e3.webp',
      thumbNative: '/images/optimized/facade_966_964_962_leek_road.thumb.ebf1b31f.webp',
      w480: '/images/optimized/facade_966_964_962_leek_road.480w.836ff0c6.webp',
      w640: '/images/optimized/facade_966_964_962_leek_road.640w.bf9e3b7c.webp',
      avif: {
        thumbNative: '/images/optimized/facade_966_964_962_leek_road.thumb.15011660.avif',
        w480: '/images/optimized/facade_966_964_962_leek_road.480w.ee694d7e.avif',
        w640: '/images/optimized/facade_966_964_962_leek_road.640w.1f7e3de5.avif',
      },
    },
  },
  'facade_958_956_954.png': {
    file: 'facade_958_956_954.png',
    caption: '958 / 956 / 954 Leek Road front elevation (comparable mid-terrace bays)',
    alt: 'Street-level colour photograph of comparable mid-terrace Edwardian frontages at 958, 956 and 954 Leek Road showing Flemish-bond brickwork, blue-brick plinth and paired front entrances',
    archiveRef: 'Rightmove 96156552 (facade)',
    variant: {
      width: 852,
      height: 568,
      profile: 'photo',
      full: '/images/optimized/facade_958_956_954.full.6e2b2439.webp',
      w480: '/images/optimized/facade_958_956_954.480w.f6587c3f.webp',
      w640: '/images/optimized/facade_958_956_954.640w.3343164d.webp',
      w800: '/images/optimized/facade_958_956_954.800w.36a1dc07.webp',
      avif: {
        full: '/images/optimized/facade_958_956_954.full.ec95dee6.avif',
        w480: '/images/optimized/facade_958_956_954.480w.2715c12d.avif',
        w640: '/images/optimized/facade_958_956_954.640w.47d1cf27.avif',
        w800: '/images/optimized/facade_958_956_954.800w.a6417bf3.avif',
      },
    },
  },
  'pasttrack_1964_trent_terrace_front.png': {
    file: 'pasttrack_1964_trent_terrace_front.png',
    caption:
      'October 1964 Bert Bentley front view of Trent Terrace looking south from Heath House Lane (38889)',
    alt: 'Monochrome street photograph looking south along Leek Road from Heath House Lane showing the red-brick frontage of Trent Terrace, parked 1960s vehicles and streetlamps',
    archiveRef: 'Past Track 38889 (SD1480/191-21)',
    variant: {
      width: 720,
      height: 480,
      profile: 'photo',
      full: '/images/optimized/pasttrack_1964_trent_terrace_front.full.4765b896.webp',
      thumbNative: '/images/optimized/pasttrack_1964_trent_terrace_front.thumb.508598af.webp',
      w480: '/images/optimized/pasttrack_1964_trent_terrace_front.480w.f72dec91.webp',
      w640: '/images/optimized/pasttrack_1964_trent_terrace_front.640w.4be57910.webp',
      avif: {
        thumbNative: '/images/optimized/pasttrack_1964_trent_terrace_front.thumb.a2fee833.avif',
        w480: '/images/optimized/pasttrack_1964_trent_terrace_front.480w.7f1553cd.avif',
        w640: '/images/optimized/pasttrack_1964_trent_terrace_front.640w.8911fb58.avif',
      },
    },
  },
  'floorplan_956_cellar.png': {
    file: 'floorplan_956_cellar.png',
    caption:
      '956 Leek Road agent floorplan — 76.0 m² above ground plus 18.9 m² gross cellar (main room 4.50 × 3.46 m = 15.57 m²)',
    alt: 'Architectural estate agent floorplan of 956 Leek Road illustrating ground-floor reception rooms, kitchen offshoot, first-floor bedrooms and a 18.9 square metre lower-ground cellar',
    archiveRef: 'Rightmove 96156552 (floorplan)',
    variant: {
      width: 1010,
      height: 706,
      profile: 'document-lossless',
      full: '/images/optimized/floorplan_956_cellar.full.e948843a.webp',
      thumbNative: '/images/optimized/floorplan_956_cellar.thumb.99022bae.webp',
      w480: '/images/optimized/floorplan_956_cellar.480w.15b6afd0.webp',
      w640: '/images/optimized/floorplan_956_cellar.640w.a58466cd.webp',
      w800: '/images/optimized/floorplan_956_cellar.800w.0e439e7b.webp',
      avif: {
        thumbNative: '/images/optimized/floorplan_956_cellar.thumb.6b0b0bb7.avif',
        w480: '/images/optimized/floorplan_956_cellar.480w.372b83ce.avif',
        w640: '/images/optimized/floorplan_956_cellar.640w.5555b9b4.avif',
        w800: '/images/optimized/floorplan_956_cellar.800w.00b47cba.avif',
      },
    },
  },
  'rear_elevation_956.png': {
    file: 'rear_elevation_956.png',
    caption: '956 Leek Road rear elevation in English Garden Wall bond with canted bay',
    alt: 'Colour photograph of the rear brickwork of 956 Leek Road in English Garden Wall bond showing the ground-floor canted bay window, first-floor casements and yard',
    archiveRef: 'Rightmove 96156552 (rear)',
    variant: {
      width: 852,
      height: 568,
      profile: 'photo',
      full: '/images/optimized/rear_elevation_956.full.88292d02.webp',
      w480: '/images/optimized/rear_elevation_956.480w.5da2c213.webp',
      w640: '/images/optimized/rear_elevation_956.640w.aab6fa08.webp',
      w800: '/images/optimized/rear_elevation_956.800w.a346f81b.webp',
      avif: {
        full: '/images/optimized/rear_elevation_956.full.7e9a6188.avif',
        w480: '/images/optimized/rear_elevation_956.480w.3dddd035.avif',
        w640: '/images/optimized/rear_elevation_956.640w.9c764a58.avif',
        w800: '/images/optimized/rear_elevation_956.800w.2163d8c4.avif',
      },
    },
  },
  'outbuilding_956_rear_garden.png': {
    file: 'outbuilding_956_rear_garden.png',
    caption:
      '956 Leek Road original red-brick double outbuilding with pitched slate roof at rear garden foot',
    alt: 'Colour photograph looking down the rear garden of 956 Leek Road towards an original red-brick double outbuilding with a pitched slate roof at the boundary',
    archiveRef: 'Rightmove 96156552 (outbuilding)',
    variant: {
      width: 852,
      height: 568,
      profile: 'photo',
      full: '/images/optimized/outbuilding_956_rear_garden.full.270359a9.webp',
      w480: '/images/optimized/outbuilding_956_rear_garden.480w.fa1b58cf.webp',
      w640: '/images/optimized/outbuilding_956_rear_garden.640w.fc42ea86.webp',
      w800: '/images/optimized/outbuilding_956_rear_garden.800w.0e862548.webp',
      avif: {
        full: '/images/optimized/outbuilding_956_rear_garden.full.b2750847.avif',
        w480: '/images/optimized/outbuilding_956_rear_garden.480w.1994f128.avif',
        w640: '/images/optimized/outbuilding_956_rear_garden.640w.96a696e7.avif',
        w800: '/images/optimized/outbuilding_956_rear_garden.800w.c4bdd110.avif',
      },
    },
  },
  'facade_1018_end_terrace.png': {
    file: 'facade_1018_end_terrace.png',
    caption: '1018 Leek Road north end-terrace front (splayed north gable, railings, arched gate)',
    alt: 'Colour exterior photograph of the north end-terrace house at 1018 Leek Road showing its splayed brick gable wall, front iron railings and arched side gateway',
    archiveRef: 'Debra Timmis 34896866 (facade)',
    variant: {
      width: 852,
      height: 567,
      profile: 'photo',
      full: '/images/optimized/facade_1018_end_terrace.full.9446f987.webp',
      w480: '/images/optimized/facade_1018_end_terrace.480w.11a240b9.webp',
      w640: '/images/optimized/facade_1018_end_terrace.640w.f1868272.webp',
      w800: '/images/optimized/facade_1018_end_terrace.800w.c472a513.webp',
      avif: {
        full: '/images/optimized/facade_1018_end_terrace.full.97fac12f.avif',
        w480: '/images/optimized/facade_1018_end_terrace.480w.e339a10b.avif',
        w640: '/images/optimized/facade_1018_end_terrace.640w.b3c5ab5b.avif',
        w800: '/images/optimized/facade_1018_end_terrace.800w.2b341bae.avif',
      },
    },
  },
  'rear_yard_1018.png': {
    file: 'rear_yard_1018.png',
    caption: '1018 Leek Road rear yard and lean-to kitchen offshoot',
    alt: 'Colour photograph of the enclosed rear yard behind 1018 Leek Road showing the single-storey brick lean-to kitchen offshoot, paved patio and garden wall',
    archiveRef: 'Debra Timmis 34896866 (rear yard)',
    variant: {
      width: 852,
      height: 567,
      profile: 'photo',
      full: '/images/optimized/rear_yard_1018.full.45388dcd.webp',
      w480: '/images/optimized/rear_yard_1018.480w.ca42436a.webp',
      w640: '/images/optimized/rear_yard_1018.640w.3cbcf5d0.webp',
      w800: '/images/optimized/rear_yard_1018.800w.f2eddd4d.webp',
      avif: {
        full: '/images/optimized/rear_yard_1018.full.e4eb48b4.avif',
        w480: '/images/optimized/rear_yard_1018.480w.89c9c961.avif',
        w640: '/images/optimized/rear_yard_1018.640w.8ee2af1a.avif',
        w800: '/images/optimized/rear_yard_1018.800w.e9512ca2.avif',
      },
    },
  },
  'floorplan_1018.png': {
    file: 'floorplan_1018.png',
    caption: '1018 Leek Road agent floorplan — 72 m² (official 2025 EPC: 81 m²), 2 bed, no cellar',
    alt: 'Estate agent floorplan diagram for 1018 Leek Road detailing two reception rooms, rear kitchen, two upstairs bedrooms and bathroom with no cellar level depicted',
    archiveRef: 'Debra Timmis 34896866 (floorplan)',
    variant: {
      width: 900,
      height: 1045,
      profile: 'document-lossless',
      full: '/images/optimized/floorplan_1018.full.9c0dd891.webp',
      thumbNative: '/images/optimized/floorplan_1018.thumb.0d615075.webp',
      w480: '/images/optimized/floorplan_1018.480w.4a239890.webp',
      w640: '/images/optimized/floorplan_1018.640w.8a076661.webp',
      w800: '/images/optimized/floorplan_1018.800w.dfd5a6f0.webp',
      avif: {
        thumbNative: '/images/optimized/floorplan_1018.thumb.5189f11d.avif',
        w480: '/images/optimized/floorplan_1018.480w.ae24627c.avif',
        w640: '/images/optimized/floorplan_1018.640w.bbd1cdc8.avif',
        w800: '/images/optimized/floorplan_1018.800w.552f1829.avif',
      },
    },
  },
  'epc_962_leek_road.png': {
    file: 'epc_962_leek_road.png',
    caption: 'Official GOV.UK EPC Certificate for 962 Leek Road, ST1 6AT (Band D 64, 76 m²)',
    alt: 'Document capture of the GOV.UK Energy Performance Certificate for 962 Leek Road showing energy rating Band D (64), total floor area of 76 square metres and certificate reference 0857-2826-7964-9103-2761',
    archiveRef: '0857-2826-7964-9103-2761',
    variant: {
      width: 1024,
      height: 322,
      profile: 'document-lossless',
      full: '/images/optimized/epc_962_leek_road.full.24d1f9de.webp',
      thumbNative: '/images/optimized/epc_962_leek_road.thumb.11bf8cac.webp',
      w480: '/images/optimized/epc_962_leek_road.480w.9efb3151.webp',
      w640: '/images/optimized/epc_962_leek_road.640w.d9695f76.webp',
      w800: '/images/optimized/epc_962_leek_road.800w.741a972f.webp',
      avif: {
        thumbNative: '/images/optimized/epc_962_leek_road.thumb.b51a498b.avif',
        w480: '/images/optimized/epc_962_leek_road.480w.bff99cb1.avif',
        w640: '/images/optimized/epc_962_leek_road.640w.39763e66.avif',
        w800: '/images/optimized/epc_962_leek_road.800w.35e30592.avif',
      },
    },
  },
};

export function resolveTerracePlateStubs(files: readonly string[]): HousePlateStub[] {
  const result: HousePlateStub[] = [];
  for (const file of files) {
    const stub = TERRACE_PLATE_STUBS_BY_FILE[file];
    if (stub) {
      result.push(stub);
    }
  }
  return result;
}

export async function loadGalleryItemsByFiles(targetFile: string, groupFiles?: readonly string[]) {
  const { GALLERY_BY_FILE, GALLERY_ITEMS } = await import('./galleryData');
  const target = GALLERY_BY_FILE.get(targetFile);
  if (!target) return null;
  const files = groupFiles && groupFiles.length > 0 ? groupFiles : [targetFile];
  const groupItems = files
    .map((file) => GALLERY_BY_FILE.get(file))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  return {
    target,
    groupItems: groupItems.length > 0 ? groupItems : GALLERY_ITEMS,
  };
}
