import type { SourceId } from './sources';

export type NumberingBridge =
  | {
      status: 'unproven';
      reason: string;
      pendingSources: SourceId[];
    }
  | {
      status: 'proven';
      pre1950sNumber: string;
      primaryArchiveRef: string;
      sourceId: SourceId;
    };

export interface TerraceBay {
  bayIndexFromRiver: number; // 1..41
  block: 'south' | 'north';
  positionFromPassage: number; // 1..21 south of passage (978=1, 962=9, 938/938a=21); 1..20 north of passage (980=1, 1018=20)
  displayLabel: string;
  postalAddresses: string[];
  isTarget?: boolean;
  isHighlighted?: boolean;
  numberingBridge: NumberingBridge;
}

export interface CitedDateBound {
  earliestAttested: string;
  latestAttested: string;
  precision: 'exact-date' | 'year' | 'period';
  note?: string;
}

export interface UnmappedHousehold {
  pre1950sNumber: string;
  numericOrder: number;
  householders: string;
  surnameVariants: string[];
  attestedSpan: CitedDateBound;
  addressAsRecorded: string;
  sourceIds: SourceId[];
  openFollowUps?: string[];
}

export interface ExcludedHomonym {
  name: string;
  location: string;
  postcode: string;
  reason: string;
}

const UNPROVEN_BRIDGE: NumberingBridge = {
  status: 'unproven',
  reason:
    'Pre-1950s Trent Terrace used low mixed odd-and-even numbers (attested Nos. 16–81); mapping to modern 938–1018 Leek Road requires TNA IR 58 / IR 132/6/128, Stoke City Archives SD 1085 / SD 1222 renumbering schedules, or the HMLR Title Register.',
  pendingSources: ['tna_ir58_valuation', 'tna_ir132_plan', 'stoke_archives_renumbering', 'hmlr_search_service'],
};

const SOUTH_SPECS: { label: string; postalAddresses: string[]; isTarget?: boolean; isHighlighted?: boolean }[] = [
  { label: '938/a', postalAddresses: ['938', '938a'] },
  { label: '940', postalAddresses: ['940'] },
  { label: '942', postalAddresses: ['942'] },
  { label: '944', postalAddresses: ['944'] },
  { label: '946', postalAddresses: ['946'] },
  { label: '948', postalAddresses: ['948'] },
  { label: '950', postalAddresses: ['950'] },
  { label: '952', postalAddresses: ['952'] },
  { label: '954', postalAddresses: ['954'] },
  { label: '956', postalAddresses: ['956'], isHighlighted: true },
  { label: '958', postalAddresses: ['958'] },
  { label: '960', postalAddresses: ['960'] },
  { label: '962', postalAddresses: ['962'], isTarget: true },
  { label: '964', postalAddresses: ['964'], isHighlighted: true },
  { label: '966', postalAddresses: ['966'] },
  { label: '968', postalAddresses: ['968'] },
  { label: '970', postalAddresses: ['970'] },
  { label: '972', postalAddresses: ['972'] },
  { label: '974', postalAddresses: ['974'] },
  { label: '976', postalAddresses: ['976'] },
  { label: '978', postalAddresses: ['978'] },
];

const NORTH_SPECS: { label: string; postalAddresses: string[]; isHighlighted?: boolean }[] = [
  { label: '980', postalAddresses: ['980'] },
  { label: '982', postalAddresses: ['982'] },
  { label: '984', postalAddresses: ['984'] },
  { label: '986', postalAddresses: ['986'] },
  { label: '988', postalAddresses: ['988'], isHighlighted: true },
  { label: '990', postalAddresses: ['990'] },
  { label: '992', postalAddresses: ['992'] },
  { label: '994', postalAddresses: ['994'] },
  { label: '996', postalAddresses: ['996'] },
  { label: '998', postalAddresses: ['998'] },
  { label: '1000', postalAddresses: ['1000'] },
  { label: '1002', postalAddresses: ['1002'] },
  { label: '1004', postalAddresses: ['1004'] },
  { label: '1006', postalAddresses: ['1006'] },
  { label: '1008', postalAddresses: ['1008'] },
  { label: '1010', postalAddresses: ['1010'] },
  { label: '1012', postalAddresses: ['1012'] },
  { label: '1014', postalAddresses: ['1014'] },
  { label: '1016', postalAddresses: ['1016'] },
  { label: '1018', postalAddresses: ['1018'], isHighlighted: true },
];

export const TERRACE_BAYS: TerraceBay[] = [
  ...SOUTH_SPECS.map((spec, idx): TerraceBay => ({
    bayIndexFromRiver: idx + 1,
    block: 'south',
    positionFromPassage: SOUTH_SPECS.length - idx,
    displayLabel: spec.label,
    postalAddresses: spec.postalAddresses,
    isTarget: spec.isTarget,
    isHighlighted: spec.isHighlighted,
    numberingBridge: UNPROVEN_BRIDGE,
  })),
  ...NORTH_SPECS.map((spec, idx): TerraceBay => ({
    bayIndexFromRiver: SOUTH_SPECS.length + idx + 1,
    block: 'north',
    positionFromPassage: idx + 1,
    displayLabel: spec.label,
    postalAddresses: spec.postalAddresses,
    isHighlighted: spec.isHighlighted,
    numberingBridge: UNPROVEN_BRIDGE,
  })),
];

export const SOUTH_BLOCK: string[] = TERRACE_BAYS.filter((bay) => bay.block === 'south').map(
  (bay) => bay.displayLabel
);

export const NORTH_BLOCK: string[] = TERRACE_BAYS.filter((bay) => bay.block === 'north').map(
  (bay) => bay.displayLabel
);

export const TARGET_BAY = TERRACE_BAYS.find((bay) => bay.isTarget)!;

export const UNMAPPED_PRE1950S_HOUSEHOLDS: UnmappedHousehold[] = [
  {
    pre1950sNumber: 'No. 16',
    numericOrder: 16,
    householders: 'W. Callear',
    surnameVariants: ['Callear'],
    attestedSpan: {
      earliestAttested: '19 July 1913',
      latestAttested: '19 July 1913',
      precision: 'exact-date',
      note: 'Earliest exact-date Hanley postal attestation for Trent Terrace (16 months before Sam Brereton’s 7 Nov 1914 entry), lowering the attested pre-1950s numbering floor from No. 24 to No. 16.',
    },
    addressAsRecorded: '16, Trent-terr., Hanley',
    sourceIds: ['ia_john_bull_1913'],
    openFollowUps: [
      'Confirm W. Callear’s full forename and household in the 1911/1921 Censuses and civil BMD records.',
    ],
  },
  {
    pre1950sNumber: 'No. 24',
    numericOrder: 24,
    householders: 'Private Francis James Leese & Louisa Emma Leese (née Bentley)',
    surnameVariants: ['Leese'],
    attestedSpan: {
      earliestAttested: '21 March 1918',
      latestAttested: '1918 (post-war CWGC register)',
      precision: 'exact-date',
      note: 'Married Louisa Emma Bentley in 1907 (Stoke civil marriage, SRO/48/092); children Dorothea (1908, HAN/135/071) and Edward (1914, Stoke Rural/Bucknall, SR/004/047). CWGC 782781 records Louisa Emma Leese at 24 Trent Terrace following Francis James Leese’s death on 21 March 1918.',
    },
    addressAsRecorded: '24 Trent Terrace, Abbey Road, Hanley',
    sourceIds: ['cwgc_leese', 'staffs_bmd'],
    openFollowUps: ['Confirm Louisa Emma Leese’s occupation/residency span in 1921 Census and 1939 Register.'],
  },
  {
    pre1950sNumber: 'No. 38',
    numericOrder: 38,
    householders: 'H. F. Cooper',
    surnameVariants: ['Cooper'],
    attestedSpan: {
      earliestAttested: '1921–22 (Vol. 21)',
      latestAttested: '1925 (Vol. 24)',
      precision: 'period',
      note: 'Continuous member listing across Transactions of the Ceramic Society Vols. 21–24; confirmed absent from Vols. 17, 19, and 20 on Internet Archive, proving membership commenced in Vol. 21 (1921–22).',
    },
    addressAsRecorded: '38 Trent Terrace, Hanley',
    sourceIds: ['ia_ceramic_soc_v21', 'ia_ceramic_soc_v22', 'ia_ceramic_soc_v23', 'ia_ceramic_soc_v24'],
    openFollowUps: [
      'Check later Transactions of the Ceramic Society volumes (Vol. 25+) for continued membership.',
      'Check 1921 Census and BMD records for H. F. Cooper’s full forenames and occupation.',
    ],
  },
  {
    pre1950sNumber: 'No. 41',
    numericOrder: 41,
    householders: 'Sam Brereton',
    surnameVariants: ['Brereton'],
    attestedSpan: {
      earliestAttested: '7 November 1914',
      latestAttested: '7 November 1914',
      precision: 'exact-date',
    },
    addressAsRecorded: '41 Trent Terrace, Abbey Rd., Hanley',
    sourceIds: ['ia_john_bull_1914'],
    openFollowUps: ['Verify Sam Brereton’s household details in 1911 and 1921 Censuses and BMD records.'],
  },
  {
    pre1950sNumber: 'No. 57',
    numericOrder: 57,
    householders: 'John Frederick & Annie Maude Mary Matthews (and son Charles)',
    surnameVariants: ['Matthews'],
    attestedSpan: {
      earliestAttested: '2 April 1911',
      latestAttested: '1919 (death registered in Hanley)',
      precision: 'year',
      note: '1911 Census transcription awaits direct TNA RG 14 piece check; Hanley death HAN/096/063 in 1919.',
    },
    addressAsRecorded: '57 Leek Road Trent Terrace, Bucknall',
    sourceIds: ['tna_1911_census_rg14', 'staffs_bmd'],
  },
  {
    pre1950sNumber: 'No. 61',
    numericOrder: 61,
    householders: 'Alderman George James Timmis, J.P., O.B.E. & Gladys Timmis',
    surnameVariants: ['Timmis'],
    attestedSpan: {
      earliestAttested: '1934 (61 Trent Terrace); 1911 (Bucknall)',
      latestAttested: 'December 1960 (Health Committee); 24 June 1946 (O.B.E.)',
      precision: 'exact-date',
      note: 'Birth confirmed 1881 Hanley (HAN/062/040, mmn STEVENTON); married Gladys Jones 1905 (SRO/46/046); son George Leslie Timmis born 1909 Stoke Rural (SR/002/090) and married Gertrude Mountford 1932 at Bucknall Ebenezer Methodist Church (235/01/007). Served on Stoke-on-Trent Health Committee through Dec 1960 (absent 1961–1964, following Gladys’s 1960 death STO/08C/049) and as Vice-President of the National Smoke Abatement Society (1949).',
    },
    addressAsRecorded: '61 Trent Terrace, Hanley',
    sourceIds: [
      'thepotteries_timmis',
      'stoke_archives_michelin',
      'london_gazette_1946_timmis_obe',
      'wellcome_smokeless_air_1949',
      'wellcome_stoke_health_1960',
      'tna_1911_census_timmis',
      'staffs_bmd',
    ],
    openFollowUps: [
      'Confirm exact date George James Timmis left 61 Trent Terrace and verify his death registration via GRO/BMD.',
    ],
  },
  {
    pre1950sNumber: 'No. 77',
    numericOrder: 77,
    householders: 'Frank, Amy (née Smart) & Private Frank Proctor',
    surnameVariants: ['Proctor', 'Procter'],
    attestedSpan: {
      earliestAttested: '15 August 1918',
      latestAttested: '1918 (WWI memorial); father died Mar 1947 (LGN/12B/093)',
      precision: 'exact-date',
      note: 'Frank Proctor married Amy Smart in 1897 (Stoke civil marriage, SRO/35/011). Family lived at 28 Heathcote Street in the 1911 Census and moved to 77 Trent Terrace by 1918. Surname spelled "Procter" on 1947 Longton death index LGN/12B/093.',
    },
    addressAsRecorded: '77 Trent Terrace, Leek Road, Hanley',
    sourceIds: ['fallen_railwaymen_proctor', 'findmypast_proctor', 'staffs_bmd'],
  },
  {
    pre1950sNumber: 'No. 81',
    numericOrder: 81,
    householders: 'George Henry Dutton',
    surnameVariants: ['Dutton'],
    attestedSpan: {
      earliestAttested: '10 April 1923',
      latestAttested: '10 April 1923',
      precision: 'exact-date',
      note: 'Establishes No. 81 as the highest attested pre-1950s house number and proves retail (grocer) use on Trent Terrace.',
    },
    addressAsRecorded: '81 Trent Terrace, Hanley',
    sourceIds: ['london_gazette_1923_dutton'],
  },
];

export const EXCLUDED_HOMONYMS: ExcludedHomonym[] = [
  {
    name: 'Trent Terrace, Ball Lane',
    location: 'Norton Green, Stoke-on-Trent',
    postcode: 'ST6 8PE',
    reason:
      'Distinct terrace ~2.5 km north-north-east in Norton Green; must be strictly excluded from all Bucknall / Hanley / ST1 6AT census, directory, and newspaper searches.',
  },
];
