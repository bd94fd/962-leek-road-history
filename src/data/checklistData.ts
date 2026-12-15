import type { ChecklistItem } from './types';

export const CHECKLIST: ChecklistItem[] = [
  {
    id: 'ir58',
    priority: 'Priority 1',
    title: 'Order TNA 1910 Valuation Survey (Field Book + Plot Map)',
    reference: 'TNA IR 58/79861–80011 + IR 132/6/128 (Staffs XII.14 SE)',
    detail:
      'Strongest single route to 962’s original Trent Terrace number: match assessment numbers on IR 132/6/128 (13th bay from the River Trent bridge; 12th house north of 940) directly to owner, occupier and house number in the IR 58 field book.',
    sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
  },
  {
    id: 'archives',
    priority: 'Priority 1',
    title: 'Send Enquiry to Stoke-on-Trent City Archives',
    reference: 'stoke.archives@stoke.gov.uk · SD 1085 / SD 1222 / SD 1680/3/1',
    detail:
      'Request the early-1950s street-renumbering schedule (Trent Terrace → 938–1018 Leek Road), 1950 vs 1955 electoral registers, and c.1900–1920 building plans / rate books to lock surnames across the renaming.',
    sourceIds: ['stoke_archives_renumbering', 'staffs_history_centre'],
  },
  {
    id: 'hmlr',
    priority: 'Priority 1',
    title: 'Download £7 HM Land Registry Title Register & Title Plan',
    reference: 'gov.uk/search-property-information-land-registry (Neighbour 988 = SF419010)',
    detail:
      'Check the Property and Charges Registers of 962 Leek Road, ST1 6AT for the original 1900–1910 conveyance deed, builder/estate covenants, and any cited Trent Terrace plot number.',
    sourceIds: ['hmlr_search_service', 'companies_house'],
  },
  {
    id: 'nls-maps',
    priority: 'Priority 2',
    title: 'Inspect OS 25-inch Staffordshire XII.14 (1900, 1924, 1940) on NLS',
    reference: 'maps.nls.uk · Staffordshire Sheet XII.14 (or Alan Godfrey 12.14)',
    detail:
      'Count the 41 physical bays along the east side from River Trent Bridge (bay 1 = 938/938a) to Heath House Lane (bay 41 = 1018), confirming bay 13 (962) and the dividing passage between 978 and 980.',
    sourceIds: ['nls_os_maps', 'alan_godfrey_12_14'],
  },
  {
    id: 'staffs-ro',
    priority: 'Priority 2',
    title: 'Check Staffordshire Record Office Abbey Road / Leek Road Deeds',
    reference: 'Staffs RO D4452/2/3/1/1–19 (1917–1970, incl. /1/1 1917, /1/2 1917, /1/9 1938, /1/10 1963, /1/11 1964, /1/15 1967, /1/18 1969, /1/19 1970)',
    detail:
      'Verify whether the 1917–1970 "Leek Road (formerly Abbey Road), Bucknall" deeds (D4452/2/3/1/1–19, including the July 1917 Cadman lease, 1938 dedication deed, 1963–1964 Abbey Road / Leek Road conveyances, and 1970 deed) and 1980–1981 liquidation records cover part of the 938–1018 run.',
    sourceIds: [
      'staffs_ro_d4452',
      'tna_d4452_1_1',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'tna_d4452_1_19',
      'london_gazette_1980_liquidation',
    ],
  },
  {
    id: 'census',
    priority: 'Priority 2',
    title: 'Walk the 1911 & 1921 Censuses + 1939 Register on Findmypast / Ancestry',
    reference: 'Trent Terrace, Bucknall / Hanley (exclude Norton Green ST6 8PE)',
    detail:
      'Locate anchor households No. 24 (Leese), No. 38 (Cooper), No. 41 (Brereton), No. 57 (Matthews — verify RG 14 piece), No. 61 (Timmis), No. 77 (Proctor/Procter) and No. 81 (Dutton) in enumerator order, then count to the 13th bay from the River Trent bridge (12th house north of 940).',
    sourceIds: ['tna_1911_census_rg14', 'london_gazette_1923_dutton'],
  },
  {
    id: 'tithe-aerials',
    priority: 'Priority 3',
    title: 'Check Historic England Aerial Photo Explorer & TNA Tithe Originals',
    reference: 'Historic England SJ 898 477 · TNA IR 29/32/43 & IR 30/32/43',
    detail:
      'Search Historic England for 1940s RAF and 1960s OS vertical aerials over SJ 898 477, and inspect TNA tithe originals for pre-development Finney field boundaries.',
    sourceIds: ['historic_england_aerials', 'tna_tithe_1845'],
  },
  {
    id: 'mining',
    priority: 'Priority 3',
    title: 'Order CON29M Coal Mining Search & Verify 962 Interior',
    reference: 'Mining Remediation Authority 2026 Layers · EA Flood 033FWF3TRENT03',
    detail:
      'No mine entry is recorded at 962, but dense shafts lie east and west and the terrace sits between bands of probable shallow workings. Also confirm physically whether 962 has a cellar (956 has one; 1018 does not).',
    sourceIds: ['coal_authority_2026', 'ea_flood_warning'],
  },
];
