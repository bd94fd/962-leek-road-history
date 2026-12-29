import type { SourceRecord } from './overviewSources';

export const NATIONAL_SOURCES = {
  epc_938: {
    id: 'epc_938',
    label: '938 Leek Road CEPC (9020-4945-0303-6430-5060)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '9020-4945-0303-6430-5060',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/9020-4945-0303-6430-5060',
  },
  epc_938a: {
    id: 'epc_938a',
    label: '938a Leek Road EPC (0759-2872-7551-9708-4895)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0759-2872-7551-9708-4895',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0759-2872-7551-9708-4895',
  },
  epc_940: {
    id: 'epc_940',
    label: '940 Leek Road EPC (8202-7620-0259-0212-6922, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8202-7620-0259-0212-6922',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8202-7620-0259-0212-6922',
  },
  epc_942: {
    id: 'epc_942',
    label: '942 Leek Road EPC (0532-8320-1209-0431-1296)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0532-8320-1209-0431-1296',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0532-8320-1209-0431-1296',
  },
  epc_950: {
    id: 'epc_950',
    label: '950 Leek Road EPC (0145-3901-9209-4450-2204)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0145-3901-9209-4450-2204',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0145-3901-9209-4450-2204',
  },
  epc_952: {
    id: 'epc_952',
    label: '952 Leek Road EPC (8070-6426-5360-9463-3296)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8070-6426-5360-9463-3296',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8070-6426-5360-9463-3296',
  },
  epc_954: {
    id: 'epc_954',
    label: '954 Leek Road EPC (0982-0245-9736-5303-5600)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0982-0245-9736-5303-5600',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0982-0245-9736-5303-5600',
  },
  epc_956: {
    id: 'epc_956',
    label: '956 Leek Road EPC (0477-3943-4200-2334-3204)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0477-3943-4200-2334-3204',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0477-3943-4200-2334-3204',
  },
  epc_964: {
    id: 'epc_964',
    label: '964 Leek Road EPC (0255-2852-6020-2620-9531)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0255-2852-6020-2620-9531',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0255-2852-6020-2620-9531',
  },
  epc_966: {
    id: 'epc_966',
    label: '966 Leek Road EPC (3634-4925-4300-0267-7296)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '3634-4925-4300-0267-7296',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/3634-4925-4300-0267-7296',
  },
  epc_968: {
    id: 'epc_968',
    label: '968 Leek Road EPC (9543-2811-7726-9495-3385, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '9543-2811-7726-9495-3385',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/9543-2811-7726-9495-3385',
  },
  epc_970: {
    id: 'epc_970',
    label: '970 Leek Road EPC (0357-2822-7062-9393-9171)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0357-2822-7062-9393-9171',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0357-2822-7062-9393-9171',
  },
  epc_972: {
    id: 'epc_972',
    label: '972 Leek Road EPC (8002-6029-9020-3510-0922, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8002-6029-9020-3510-0922',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8002-6029-9020-3510-0922',
  },
  epc_974: {
    id: 'epc_974',
    label: '974 Leek Road EPC (2435-3220-5509-0679-5206)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '2435-3220-5509-0679-5206',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/2435-3220-5509-0679-5206',
  },
  epc_976: {
    id: 'epc_976',
    label: '976 Leek Road EPC (8098-8516-6129-1397-8983)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8098-8516-6129-1397-8983',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8098-8516-6129-1397-8983',
  },
  epc_978: {
    id: 'epc_978',
    label: '978 Leek Road EPC (0478-2990-7202-1577-2930, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0478-2990-7202-1577-2930',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0478-2990-7202-1577-2930',
  },
  epc_980: {
    id: 'epc_980',
    label: '980 Leek Road EPC (2006-1199-1718-9144-8026)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '2006-1199-1718-9144-8026',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/2006-1199-1718-9144-8026',
  },
  epc_982: {
    id: 'epc_982',
    label: '982 Leek Road EPC (9828-8004-7205-3855-8970, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '9828-8004-7205-3855-8970',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/9828-8004-7205-3855-8970',
  },
  epc_984: {
    id: 'epc_984',
    label: '984 Leek Road EPC (2591-9618-0161-4101-1161)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '2591-9618-0161-4101-1161',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/2591-9618-0161-4101-1161',
  },
  epc_986: {
    id: 'epc_986',
    label: '986 Leek Road EPC (8105-6076-2622-4906-7203)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8105-6076-2622-4906-7203',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8105-6076-2622-4906-7203',
  },
  epc_988: {
    id: 'epc_988',
    label: '988 Leek Road EPC (8601-4975-0129-3927-6533)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '8601-4975-0129-3927-6533',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/8601-4975-0129-3927-6533',
  },
  epc_990: {
    id: 'epc_990',
    label: '990 Leek Road EPC (2135-3842-1197-2816-1511)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '2135-3842-1197-2816-1511',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/2135-3842-1197-2816-1511',
  },
  epc_994: {
    id: 'epc_994',
    label: '994 Leek Road EPC (2478-7067-6214-9172-8980, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '2478-7067-6214-9172-8980',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/2478-7067-6214-9172-8980',
  },
  epc_996: {
    id: 'epc_996',
    label: '996 Leek Road EPC (9698-1019-7287-2404-7924, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '9698-1019-7287-2404-7924',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/9698-1019-7287-2404-7924',
  },
  epc_1000: {
    id: 'epc_1000',
    label: '1000 Leek Road EPC (0138-5037-7245-0587-2954, expired)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '0138-5037-7245-0587-2954',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/0138-5037-7245-0587-2954',
  },
  epc_1004: {
    id: 'epc_1004',
    label: '1004 Leek Road EPC (9537-2724-3200-0227-5206)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '9537-2724-3200-0227-5206',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/9537-2724-3200-0227-5206',
  },
  epc_1018: {
    id: 'epc_1018',
    label: '1018 Leek Road EPC (6735-5622-1509-0962-7222)',
    repository: 'GOV.UK EPC Register',
    sourceTier: 'official',
    archiveRef: '6735-5622-1509-0962-7222',
    url: 'https://find-energy-certificate.service.gov.uk/energy-certificate/6735-5622-1509-0962-7222',
  },
  tna_bt51_12184: {
    id: 'tna_bt51_12184',
    label: 'TNA BT 51/7/12184 (2 Sep 1884 — Elijah Brookes, Machinist, 29 Abbey Road, Hanley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 51/7/12184 (C10158607)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10158607',
  },
  tna_ir23_1798: {
    id: 'tna_ir23_1798',
    label: '1798 Bucknall Land Tax Assessment',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 23/79/16',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11824176',
    accessNote: 'Offline archive at The National Archives, Kew.',
  },
  tna_tithe_1845: {
    id: 'tna_tithe_1845',
    label: '1845–46 Bucknall & Hanley Tithe Awards',
    repository: 'The National Archives & Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 29/32/43; IR 30/32/43; Staffs B/A/15/420 & B/A/15/515',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2294583',
    accessNote:
      'Links to apportionment IR 29/32/43 (C2294583); companion tithe map IR 30/32/43 is TNA Discovery C2306442. Offline originals at TNA Kew and Staffordshire History Centre.',
  },
  tna_1911_census_rg14: {
    id: 'tna_1911_census_rg14',
    label: '1911 Census of England & Wales (RG 14 — Series Index)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 14',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13339',
    accessNote:
      'TNA Discovery series-level reference for 1911 Census (RG 14); individual schedule transcription for 57 Leek Road Trent Terrace (Matthews) awaiting direct RG 14 piece/schedule verification.',
  },
  tna_1911_census_timmis: {
    id: 'tna_1911_census_timmis',
    label: '1911 Census — G. J. Timmis (Bucknall, Series Index)',
    repository: 'The National Archives / FamilySearch',
    sourceTier: 'secondary',
    archiveRef: 'TNA RG 14 (FamilySearch XW76-CBT)',
    url: 'https://www.familysearch.org/ark:/61903/1:1:XW76-CBT',
    accessNote:
      'Original schedule at The National Archives; indexed on FamilySearch (ARK XW76-CBT).',
  },
  tna_d4452_1_1: {
    id: 'tna_d4452_1_1',
    label:
      'Staffordshire RO D4452/2/3/1/1 (July 1917 Cadman Lease, Bucknall Saw Mills — 2a 1r 36p, £53, 7 yrs from 29 Sep 1916, plan by F. Heaton & Sons, Endon)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e56d7617-e60e-472e-b3d4-772adfb63f37',
    accessNote:
      'TNA Discovery catalogue description only (original deed and plan uninspected). Collection provenance: D4452 Knight and Sons, solicitors of Newcastle-under-Lyme > Business Clients > Bucknall Saw Mills Ltd > D4452/2/3/1. Bounds 2a 1r 36p by Bucknall Road, River Trent, NSR, and Abbey Road; catalogue does not name Trent Terrace.',
  },
  tna_d4452_1_3: {
    id: 'tna_d4452_1_3',
    label: 'Staffordshire RO D4452/2/3/1/3 (1924–1938 Schedules of Deeds, Bucknall Saw Mills)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/49157e4e-0d7a-4229-bc71-949119aec5fb',
  },
  tna_d4452_1_9: {
    id: 'tna_d4452_1_9',
    label: 'Staffordshire RO D4452/2/3/1/9 (28 Jul 1938 Abbey Road Deed of Dedication, £21)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/9',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19a61226-8a23-44ce-a625-71ba79115355',
  },
  tna_d4452_1_10: {
    id: 'tna_d4452_1_10',
    label:
      'Staffordshire RO D4452/2/3/1/10 (31 Jan 1963 Abbey Road Conveyance to Gulf Oil (Great Britain) Ltd, £19,050)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/10',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c8b4b5eb-660f-4539-af1a-3de1785c06b1',
    accessNote:
      'TNA Discovery catalogue description only (original deed uninspected): conveyance of land on south-easterly side of Abbey Road to Gulf Oil (Great Britain) Limited for £19,050.',
  },
  tna_d4452_1_11: {
    id: 'tna_d4452_1_11',
    label: 'Staffordshire RO D4452/2/3/1/11 (15 May 1964 Leek Road Conveyance)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/11',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/40f12885-4c94-4483-97d4-9dd05c6a5bd8',
  },
  tna_d4452_1_13: {
    id: 'tna_d4452_1_13',
    label:
      'Staffordshire RO D4452/2/3/1/13 (1 Oct 1965 Leek Road Conveyance to B. D. Bridgwood, £2,400)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/13',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2ccf37c7-118e-4a7e-b0b1-fe8f72d36bff',
  },
  tna_d4452_1_14: {
    id: 'tna_d4452_1_14',
    label:
      'Staffordshire RO D4452/2/3/1/14 (17 Jan 1967 Leek Road Conveyance to Clover Dairies (Staffs) Ltd, £6,969)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/14',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/52528d77-c4dc-4b08-a704-1f093fdaa6e0',
  },
  tna_d4452_1_15: {
    id: 'tna_d4452_1_15',
    label:
      'Staffordshire RO D4452/2/3/1/15 (29 Dec 1967 Conveyance, "Leek Road (formerly Abbey Road)", £2,588)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/15',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4d86ffa9-b175-4839-a23d-c591766a8554',
  },
  tna_d4452_1_16: {
    id: 'tna_d4452_1_16',
    label:
      'Staffordshire RO D4452/2/3/1/16 (10 Jun 1967 Leek Road Conveyance to B. Kelsall, £1,375)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/16',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/6ca85da3-38ac-4f11-b924-5b041f565f1c',
  },
  tna_d4452_1_17: {
    id: 'tna_d4452_1_17',
    label:
      'Staffordshire RO D4452/2/3/1/17 (29 Aug 1969 Leek Road Conveyance to N. C. Tunstall, £1,440)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/17',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4d1139d6-5b52-415b-8c59-c0c37a016872',
  },
  tna_d4452_1_19: {
    id: 'tna_d4452_1_19',
    label:
      'Staffordshire RO D4452/2/3/1/19 (20 Jan 1970 Draft Conveyance to W. T. Tideswell & R. Rose the younger, motor car dealers, £4,000)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/19',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e47d777e-8f7c-49ca-840b-ac4b9f9e5c94',
    accessNote:
      'TNA Discovery catalogue description only (original draft deed uninspected): 20 Jan 1970 draft conveyance to William Thomas Tideswell & Reginald Rose the younger, motor car dealers, £4,000.',
  },
  tna_sd4842_42_72: {
    id: 'tna_sd4842_42_72',
    label:
      'Stoke-on-Trent City Archives SD4842/42/72 (1892 Alcock & Bucknall Colliery Lease Opinion)',
    repository: 'Staffordshire and Stoke-on-Trent Archive Service: Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD4842/42/72',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/41e4a5fc-13fa-4415-80da-d8bd295d41cd',
  },
  london_gazette_1980_liquidation: {
    id: 'london_gazette_1980_liquidation',
    label: 'The London Gazette, Issue 48276 p. 11450 (1980 Liquidation)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 48276, p. 11450',
    url: 'https://www.thegazette.co.uk/London/issue/48276/page/11450',
  },
  london_gazette_1980_liquidator: {
    id: 'london_gazette_1980_liquidator',
    label: 'The London Gazette, Issue 48276 p. 11453 (12 Aug 1980 — Bucknall Saw Mills Liquidator)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 48276, p. 11453',
    url: 'https://www.thegazette.co.uk/London/issue/48276/page/11453',
  },
  london_gazette_1981_sawmills_final: {
    id: 'london_gazette_1981_sawmills_final',
    label:
      'The London Gazette, Supplement 48542 p. 3117 (3 Mar 1981 — Bucknall Saw Mills Final Meeting)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement 48542, p. 3117',
    url: 'https://www.thegazette.co.uk/London/issue/48542/supplement/3117',
  },
  tna_bt31_1963_8315: {
    id: 'tna_bt31_1963_8315',
    label: 'TNA BT 31/1963/8315 (1874 Colliery Company File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'BT 31/1963/8315',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086',
  },
  tna_bt31_2725_14734: {
    id: 'tna_bt31_2725_14734',
    label: 'TNA BT 31/2725/14734 (1880 Colliery Company File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'BT 31/2725/14734',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4810478',
  },
  london_gazette_1879_colliery: {
    id: 'london_gazette_1879_colliery',
    label: 'The London Gazette, Issue 24725 p. 3554 (1879 Colliery)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24725, p. 3554',
    url: 'https://www.thegazette.co.uk/London/issue/24725/page/3554',
  },
  london_gazette_1899_colliery: {
    id: 'london_gazette_1899_colliery',
    label:
      'The London Gazette, Issue 27067 p. 2172 (31 Mar 1899 — Hanley Colliery Co. Ltd / W. A. Cowlishaw)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27067, p. 2172',
    url: 'https://www.thegazette.co.uk/London/issue/27067/page/2172',
    accessNote:
      'Also cross-links executor William Adams Cowlishaw (local Potteries insolvency practitioner; see London Gazette Issue 28187 p. 7583 and C. J. Homer estate declaration D4452/2/3/1/7).',
  },
  london_gazette_1905_colliery: {
    id: 'london_gazette_1905_colliery',
    label: 'The London Gazette, Issue 27826 p. 5554 (1905 Colliery)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27826, p. 5554',
    url: 'https://www.thegazette.co.uk/London/issue/27826/page/5554',
  },
  london_gazette_1890_finney: {
    id: 'london_gazette_1890_finney',
    label: 'The London Gazette, Issue 26088 p. 5028 (1890)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26088, p. 5028',
    url: 'https://www.thegazette.co.uk/London/issue/26088/page/5028',
  },
  london_gazette_1946_timmis_obe: {
    id: 'london_gazette_1946_timmis_obe',
    label: 'The London Gazette, Issue 37617 pp. 3119 & 3124 (18 June 1946)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 37617, pp. 3119 & 3124 (18 June 1946)',
    url: 'https://www.thegazette.co.uk/London/issue/37617/supplement/3124',
  },
  nls_os_maps: {
    id: 'nls_os_maps',
    label:
      'National Library of Scotland OS Maps (SJ 898 477 — Staffs XII.14, XII.SW & National Grid)',
    repository: 'National Library of Scotland',
    sourceTier: 'official',
    archiveRef:
      'SJ 898 477: Staffs XII.14 (25-inch), Staffs XII.SW (6-inch), SJ8947NE, SJ8947, SJ84NE, SJ94NW, SJ84 & Sheet 110',
    url: 'https://maps.nls.uk/geo/explore/#zoom=16&lat=53.02656&lon=-2.15276&layers=168&b=1',
    accessNote: 'Open in browser; automated checks receive HTTP 405.',
  },
  nls_os_6inch_1st: {
    id: 'nls_os_6inch_1st',
    label: 'NLS OS Six-Inch 1st Ed. Staffordshire (1874–1890, Staffs XII.SW)',
    repository: 'National Library of Scotland / The National Archives',
    sourceTier: 'official',
    archiveRef: 'OS 6-inch 1st Ed. Staffs XII.SW (SJ 898 477)',
    url: 'https://maps.nls.uk/os/6inch-england-and-wales/',
    accessNote: 'Open in browser; live tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_os_25inch_staffs: {
    id: 'nls_os_25inch_staffs',
    label: 'NLS OS 25-inch Staffordshire (1898–1900, Staffs XII.14)',
    repository: 'National Library of Scotland / The National Archives',
    sourceTier: 'official',
    archiveRef: 'OS 25-inch Staffs XII.14 (Plot 610, SJ 898 477)',
    url: 'https://maps.nls.uk/os/25inch-england-and-wales/',
    accessNote: 'Open in browser; live tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_os_25k_first_series: {
    id: 'nls_os_25k_first_series',
    label: 'NLS OS 1:25,000 First Series Colour (1937–1961, SJ 84 & SJ 94)',
    repository: 'National Library of Scotland / The National Archives',
    sourceTier: 'official',
    archiveRef: 'OS 1:25,000 Provisional / First Series SJ 84 & SJ 94',
    url: 'https://maps.nls.uk/os/25k-gb-1937-61/',
    accessNote: 'Open in browser; live TMS tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_os_natgrid_10k: {
    id: 'nls_os_natgrid_10k',
    label: 'NLS OS 1:10,560 National Grid (1949–1969, SJ84NE & SJ94NW)',
    repository: 'National Library of Scotland / The National Archives',
    sourceTier: 'official',
    archiveRef: 'OS 1:10,560 National Grid SJ84NE & SJ94NW',
    url: 'https://maps.nls.uk/os/6inch-national-grid/',
    accessNote: 'Open in browser; live tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_os_popular_1919: {
    id: 'nls_os_popular_1919',
    label: 'NLS OS One-Inch Popular Edition, England & Wales (1919–1926, Sheet 52 Stoke-on-Trent)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'official',
    archiveRef: 'OS One-Inch Popular Edition (1919–1926, SJ 898 477)',
    url: 'https://maps.nls.uk/os/one-inch-popular/',
    accessNote: 'Open in browser; live XYZ tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_land_use_1930s: {
    id: 'nls_land_use_1930s',
    label: 'NLS Land Utilisation Survey of Britain (1930s, Sheet 52 Stoke-on-Trent)',
    repository: 'National Library of Scotland / Land Utilisation Survey of Britain',
    sourceTier: 'official',
    archiveRef: 'Land Utilisation Survey of Britain (1930s, SJ 898 477)',
    url: 'https://maps.nls.uk/series/land-utilisation-britain/',
    accessNote: 'Open in browser; live XYZ tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_os_newpopular_1945: {
    id: 'nls_os_newpopular_1945',
    label: 'NLS OS One-Inch New Popular Edition (1945–1947, Sheet 110 Stoke-on-Trent)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'official',
    archiveRef: 'OS One-Inch New Popular Edition Sheet 110 (1945–1947, SJ 898 477)',
    url: 'https://maps.nls.uk/os/one-inch-new-popular/',
    accessNote: 'Open in browser; live XYZ tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  nls_bgs_sheet123: {
    id: 'nls_bgs_sheet123',
    label: 'NLS Historic BGS One-Inch Geological Survey (Sheet 123 Stoke-upon-Trent)',
    repository: 'National Library of Scotland / British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'BGS One-Inch Geological Survey Sheet 123 Stoke-upon-Trent (SJ 898 477)',
    url: 'https://maps.nls.uk/geo/explore/#zoom=14&lat=53.02656&lon=-2.15276&layers=168&b=1',
    accessNote: 'Open in browser; live XYZ tiles served via mapseries-tilesets.s3.amazonaws.com.',
  },
  historic_england_aerials: {
    id: 'historic_england_aerials',
    label: 'Historic England Aerial Photo Explorer (SJ 898 477)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'SJ 898 477',
    url: 'https://historicengland.org.uk/images-books/archive/collections/aerial-photos/',
    accessNote: 'Open in browser; automated checks blocked by Cloudflare.',
  },
  historic_england_hulton_abbey: {
    id: 'historic_england_hulton_abbey',
    label: 'Historic England Scheduled Monument 1021284 (Hulton Abbey, Leek Road)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'Scheduled Monument 1021284 (HAR 48270; Drone Survey 2K/24866)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1021284',
    accessNote:
      'Open in browser; automated checks blocked by Cloudflare. Also Heritage at Risk register entry 48270 and September 2025 drone survey 2K/24866.',
  },
  tna_c1_1402_86_89: {
    id: 'tna_c1_1402_86_89',
    label: 'TNA C 1/1402/86-89 (1556–1558 — Chancery Suit Bucknall v Bucknall, Water-Mill)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 1/1402/86-89 (C7503494)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7503494',
    accessNote:
      'Early Chancery proceedings (1556–1558) over erecting a water-mill in Bucknall that drowned a coalmine; original at Kew.',
  },
  tna_ed21_15920: {
    id: 'tna_ed21_15920',
    label: 'TNA ED 21/15920 (1877–1914 — Bucknall Council School File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/15920 (C5088420)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088420',
    accessNote:
      'Board of Education public elementary school file for Bucknall Council School (1877–1914).',
  },
  tna_ed21_39686: {
    id: 'tna_ed21_39686',
    label: 'TNA ED 21/39686 (1922–1935 — Bucknall Council School File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39686 (C5259004)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259004',
    accessNote:
      'Board of Education public elementary school file for Bucknall Council School (1922–1935).',
  },
  tna_ed21_61010: {
    id: 'tna_ed21_61010',
    label: 'TNA ED 21/61010 (1938–1939 — Bucknall Proposed Senior Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61010 (C5311024)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311024',
    accessNote: 'Board of Education file for Bucknall proposed Senior Council School (1938–1939).',
  },
  // Wave 1 — Enacted UK Local Statutes, Corridor Railways, Caldon Canal & Sutton Trust
  tna_bt41_786_4249: {
    id: 'tna_bt41_786_4249',
    label: 'TNA BT 41/786/4249 (Biddulph Valley / Corridor Railway Company Registration)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 41/786/4249 (C3435802)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3435802',
  },
  tna_bt285_274: {
    id: 'tna_bt285_274',
    label: 'TNA BT 285/274 (Longton, Adderley Green & Bucknall Railway Board of Trade File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 285/274 (C434216)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C434216',
  },
  tna_mt6_76_5: {
    id: 'tna_mt6_76_5',
    label: 'TNA MT 6/76/5 (North Staffordshire / Bucknall Railway Inspection File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/76/5 (C1030214)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1030214',
  },
  tna_mt6_457_16: {
    id: 'tna_mt6_457_16',
    label: 'TNA MT 6/457/16 (Bucknall / Biddulph Valley Railway Ministry of Transport File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/457/16 (C1035687)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1035687',
  },
  tna_mt6_975_1: {
    id: 'tna_mt6_975_1',
    label: 'TNA MT 6/975/1 (North Staffordshire Railway Bucknall Corridor File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/975/1 (C1041436)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041436',
  },
  tna_mt6_2565_10: {
    id: 'tna_mt6_2565_10',
    label: 'TNA MT 6/2565/10 (North Staffordshire Railway Bucknall & Corridor File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/2565/10 (C1052589)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1052589',
  },
  tna_rail532_47: {
    id: 'tna_rail532_47',
    label:
      'TNA RAIL 532/47 (Undated — NSR Photographs: Biddulph Valley Line, Leek Line & Churnet Valley Line; 37 photos incl. Fenton Manor, Ford Green & Smallthorne stations)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/47 (C1843444)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843444',
  },
  tna_rail1057_3039: {
    id: 'tna_rail1057_3039',
    label:
      'TNA RAIL 1057/3039 (1954 Historical Paper by Dr J R Hollick — Turnhurst & Biddulph Valley Line)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 1057/3039 (C2957976)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2957976',
  },
  tna_cou1_231: {
    id: 'tna_cou1_231',
    label: 'TNA COU 1/231 (1963–1964 — Caldon Canal Closure & Preservation File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COU 1/231 (C2088434)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2088434',
  },
  london_gazette_1862_turnpike: {
    id: 'london_gazette_1862_turnpike',
    label: 'The London Gazette, Issue 22684 p. 5751 (1862 — 1813 Turnpike Act 53 Geo. III c. 135)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 22684, p. 5751',
    url: 'https://www.thegazette.co.uk/London/issue/22684/page/5751',
  },
  london_gazette_1864_turnpike: {
    id: 'london_gazette_1864_turnpike',
    label: 'The London Gazette, Issue 22855 p. 2638 (1864 — Hanley & Bucknall Turnpike Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 22855, p. 2638',
    url: 'https://www.thegazette.co.uk/London/issue/22855/page/2638',
  },
  london_gazette_1881_railway_bill: {
    id: 'london_gazette_1881_railway_bill',
    label:
      'The London Gazette, Issue 25042 p. 6225 (29 Nov 1881 — Longton, Adderley Green & Bucknall Railway Bill)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 25042, p. 6225 (29 Nov 1881)',
    url: 'https://www.thegazette.co.uk/London/issue/25042/page/6225',
  },
  london_gazette_1895_wellington_ward: {
    id: 'london_gazette_1895_wellington_ward',
    label:
      'The London Gazette, Issue 26671 p. 5638 (15 Oct 1895 — Hanley Ward No. 5 Wellington Ward)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26671, p. 5638 (15 Oct 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26671/page/5638',
  },
  london_gazette_1900_tramway: {
    id: 'london_gazette_1900_tramway',
    label:
      'The London Gazette, Issue 27251 p. 7916 (1900 — Potteries Tramway Railway No. 4 at Bucknall Bridge)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27251, p. 7916 (1900)',
    url: 'https://www.thegazette.co.uk/London/issue/27251/page/7916',
  },
  london_gazette_1913_all_saints: {
    id: 'london_gazette_1913_all_saints',
    label:
      'The London Gazette, Issue 28710 p. 2714 (15 Apr 1913 — Consolidated Chapelry of All Saints, Hanley & Berry Hill Colliery Pumping Station along Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28710, p. 2714 (15 Apr 1913)',
    url: 'https://www.thegazette.co.uk/London/issue/28710/page/2714',
    accessNote:
      'Statutory boundary Order in Council tracing the Consolidated Chapelry of All Saints, Hanley along Ivy House Bridge, the Caldon Canal, Leek Road, the River Trent, and naming Berry Hill Colliery Pumping Station along Leek Road.',
  },
  london_gazette_1920_ellen_payne: {
    id: 'london_gazette_1920_ellen_payne',
    label:
      'The London Gazette, Supplement 31840 p. 3853 (1920 — Matron Ellen Payne, Bucknall Gas Depot Ambulance Station)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement 31840, p. 3853 (1920)',
    url: 'https://www.thegazette.co.uk/London/issue/31840/supplement/3853',
  },
  london_gazette_1927_lockett: {
    id: 'london_gazette_1927_lockett',
    label:
      'The London Gazette, Issue 33249 p. 1143 (18 Feb 1927 — Thomas Lockett, Blacksmith, 219 Abbey Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 33249, p. 1143 (18 Feb 1927)',
    url: 'https://www.thegazette.co.uk/London/issue/33249/page/1143',
  },
  london_gazette_1974_traffic_order: {
    id: 'london_gazette_1974_traffic_order',
    label:
      'The London Gazette, Issue 46302 p. 6427 (30 May 1974 — Leek Road / Bucknall Road No Waiting Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 46302, p. 6427 (30 May 1974)',
    url: 'https://www.thegazette.co.uk/London/issue/46302/page/6427',
  },
  london_gazette_1991_footpath: {
    id: 'london_gazette_1991_footpath',
    label:
      'The London Gazette, Issue 52673 p. 14872 (1 Oct 1991 — Trentmill Road / River Trent Footpath Diversion)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 52673, p. 14872 (1 Oct 1991)',
    url: 'https://www.thegazette.co.uk/London/issue/52673/page/14872',
  },
  // --- Phase 2B-1: Hospital, Colliery, Rail, River & Statutory AQMA Records ---
  tna_mh48_413: {
    id: 'tna_mh48_413',
    label: 'TNA MH 48/413 (1911–1919 Bucknall Hospital Extension Loans)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 48/413 (C1870670)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1870670',
  },
  tna_dt33_1528: {
    id: 'tna_dt33_1528',
    label: 'TNA DT 33/1528 (1936–1965 Bucknall Hospital Nursing & HMC Records)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA DT 33/1528 (C2322811)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2322811',
  },
  tna_dt35_241: {
    id: 'tna_dt35_241',
    label: 'TNA DT 35/241 (1931–1966 Bucknall Hospital General Nursing Council File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA DT 35/241 (C462735)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C462735',
  },
  hansard_1956_bucknall_hospital: {
    id: 'hansard_1956_bucknall_hospital',
    label: 'House of Commons Hansard (25 Jun 1956 — Bucknall Hospital Chronic Sick Beds)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 June 1956 (712087fc-4a87-43c5-9759-ea3a4a3196cb)',
    url: 'https://hansard.parliament.uk/commons/1956-06-25/debates/712087fc-4a87-43c5-9759-ea3a4a3196cb',
  },
  tna_ho45_3493: {
    id: 'tna_ho45_3493',
    label: 'TNA HO 45/3493 (25 Aug 1851 Ubberley Colliery Explosion, 7 Killed)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/3493 (C5096599)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5096599',
  },
  hansard_1881_lilly_dale: {
    id: 'hansard_1881_lilly_dale',
    label:
      'House of Commons Hansard (13 May 1881, vol. 261, cols. 404–405 — Coal Mines Regulation Act: Lilly Dale Colliery)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 13 May 1881, vol. 261, cols. 404–405 (db94ca3f-338e-45b8-96a0-38025a3c42c3)',
    url: 'https://api.parliament.uk/historic-hansard/commons/1881/may/13/coal-mines-regulation-act-lilly-dale',
    accessNote:
      'Verified primary parliamentary exchange (HC Deb 13 May 1881, vol. 261, cols. 404–405) reporting the interim figure of at least 7 killed, noting Lilly Dale worked without a certificated manager (permitted because ~12 men were normally employed) and that the owner had been fined £30 for negligence. Hansard does not name Enoch Perrins; owner attribution is sourced to DMM/NMRS and the 1884 C.4430 return.',
  },
  tna_bt31_23980_149770: {
    id: 'tna_bt31_23980_149770',
    label: 'TNA BT 31/23980/149770 (1918–1932 Central Colliery Bucknall Ltd)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/23980/149770 (C4964414)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4964414',
  },
  hansard_2021_stoke_leek_rail: {
    id: 'hansard_2021_stoke_leek_rail',
    label:
      'House of Commons Hansard (20 Jul 2021 — Stoke-Leek Line Reopening Debate, Jo Gideon MP)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 20 July 2021 (209A8837-8B5D-4FF0-8059-D55CD506246D)',
    url: 'https://hansard.parliament.uk/commons/2021-07-20/debates/209A8837-8B5D-4FF0-8059-D55CD506246D/Stoke-LeekLineReopening',
  },
  london_gazette_1972_trent_realignment: {
    id: 'london_gazette_1972_trent_realignment',
    label:
      'The London Gazette, Issue 45767 p. 10466 (1 Sep 1972 — River Trent Realignment, Bucknall to Joiner’s Square)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 45767, p. 10466 (1 Sep 1972)',
    url: 'https://www.thegazette.co.uk/London/issue/45767/page/10466',
  },
  tna_bt31_1376_3816: {
    id: 'tna_bt31_1376_3816',
    label: 'TNA BT 31/1376/3816 (1867 Incorporation of Hanley & Bucknall Coal Company Ltd)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/1376/3816 (C4801157)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4801157',
  },
  london_gazette_1874_colliery: {
    id: 'london_gazette_1874_colliery',
    label:
      'The London Gazette, Issue 24145 p. 5129 (27 Oct 1874 — Hanley & Bucknall Coal Co. Winding-Up)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24145, p. 5129 (27 Oct 1874)',
    url: 'https://www.thegazette.co.uk/London/issue/24145/page/5129',
  },
  tna_bt31_3216_18760: {
    id: 'tna_bt31_3216_18760',
    label: 'TNA BT 31/3216/18760 (1883 Successor Company File — Hanley & Bucknall Colliery)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/3216/18760 (C6096607)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6096607',
  },
  tna_bt34_337_18760: {
    id: 'tna_bt34_337_18760',
    label: 'TNA BT 34/337/18760 (1890–1932 Liquidator Accounts — Hanley & Bucknall Colliery)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 34/337/18760 (C7069846)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7069846',
  },
  // --- Phase 2B-1: Statutory Heritage (BGS boreholes & Caldon Conservation Area live in overviewSources.ts) ---
  tna_d4452_1_4: {
    id: 'tna_d4452_1_4',
    label:
      'Staffordshire RO D4452/2/3/1/4 (1924 Requisition Reciting 28 Jun 1875 Conveyance from Thomas Bourdillon & others to C. J. Homer)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/4 (1924, reciting 1875)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a8e9f4f3-fb06-438a-9998-d2ffcfc3a53a',
    accessNote:
      'TNA Discovery catalogue description only (original requisition uninspected); recites 28 Jun 1875 conveyance from Thomas Bourdillon & others to Charles J. Homer.',
  },
  tna_d4452_1_5: {
    id: 'tna_d4452_1_5',
    label: 'Staffordshire RO D4452/2/3/1/5 (1924 Ivy House Estate Abstract of Title, 1875–1923)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/5 (1924, abstract 1875–1923)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4e5c32ae-e7b3-4bc6-9a2f-e3850c63f293',
  },
  tna_d4452_1_6: {
    id: 'tna_d4452_1_6',
    label: 'Staffordshire RO D4452/2/3/1/6 (10 Mar 1924 Contract of Sale — Bucknall Saw Mills)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/6 (10 Mar 1924)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/34db1649-1c5c-485b-91c3-2954c7590974',
  },
  tna_d4452_1_8: {
    id: 'tna_d4452_1_8',
    label:
      'Staffordshire RO D4452/2/3/1/8 (29 Sep 1924 Bucknall Saw Mills Ltd Purchase Conveyance, £3,509 10s)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/8 (29 Sep 1924)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/47b981e0-c2a8-45ed-a0a6-8c4d82c95236',
    accessNote:
      'TNA Discovery catalogue description only (original conveyance uninspected): 29 Sep 1924 purchase for £3,509 10s.',
  },
  tna_d4452_1_12: {
    id: 'tna_d4452_1_12',
    label: 'Staffordshire RO D4452/2/3/1/12 (22 Sep 1965 Conveyance to B. Ryles, £3,000)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/12 (22 Sep 1965)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7978328e-ff32-4cf2-9b94-072426f961c2',
  },
  tna_d4452_1_18: {
    id: 'tna_d4452_1_18',
    label:
      'Staffordshire RO D4452/2/3/1/18 (29 Aug 1969 Conveyance to G. A. Hardy, £825 — "Leek Road formerly Abbey Road")',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/18 (29 Aug 1969)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9eae209f-67d4-4f73-af52-5ec977a198d8',
  },
  london_gazette_1890_price_26090: {
    id: 'london_gazette_1890_price_26090',
    label: 'The London Gazette, Issue 26090 p. 5122 (1890 — Mary Price, Finney Gardens Bankruptcy)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26090, p. 5122 (1890)',
    url: 'https://www.thegazette.co.uk/London/issue/26090/page/5122',
  },
  london_gazette_1891_price_26164: {
    id: 'london_gazette_1891_price_26164',
    label: 'The London Gazette, Issue 26164 p. 2782 (1891 — Mary Price, Finney Gardens Bankruptcy)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26164, p. 2782 (1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26164/page/2782',
  },
  london_gazette_1891_price_26185: {
    id: 'london_gazette_1891_price_26185',
    label: 'The London Gazette, Issue 26185 p. 3928 (1891 — Mary Price, Finney Gardens Bankruptcy)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26185, p. 3928 (1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26185/page/3928',
  },
  london_gazette_1892_price_26277: {
    id: 'london_gazette_1892_price_26277',
    label: 'The London Gazette, Issue 26277 p. 2230 (1892 — Mary Price, Finney Gardens Bankruptcy)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26277, p. 2230 (1892)',
    url: 'https://www.thegazette.co.uk/London/issue/26277/page/2230',
  },
  tna_pl31_398_1: {
    id: 'tna_pl31_398_1',
    label:
      'TNA PL 31/398/1 (1870–1895 Palatinate of Lancaster Chancery — Hanley & Bucknall Colliery)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PL 31/398/1 (C6873259)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6873259',
  },
  tna_pl31_375_3: {
    id: 'tna_pl31_375_3',
    label: 'TNA PL 31/375/3 (Palatinate of Lancaster Chancery — Hanley & Bucknall Colliery)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PL 31/375/3 (C6872871)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6872871',
  },
  london_gazette_1883_colliery_25259: {
    id: 'london_gazette_1883_colliery_25259',
    label:
      'The London Gazette, Issue 25259 p. 4033 (14 Aug 1883 — Chancery Creditors Notice, Colliery)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 25259, p. 4033 (14 Aug 1883)',
    url: 'https://www.thegazette.co.uk/London/issue/25259/page/4033',
  },
  london_gazette_1905_colliery_27779: {
    id: 'london_gazette_1905_colliery_27779',
    label:
      'The London Gazette, Issue 27779 p. 2375 (28 Mar 1905 — Companies Act Striking-Off, Hanley & Bucknall Coal Co.)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27779, p. 2375 (28 Mar 1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27779/page/2375',
  },
  // --- Phase 2B-1: Post-1950s Residents & Civic Careers ---
  london_gazette_1983_billings_964: {
    id: 'london_gazette_1983_billings_964',
    label: 'The London Gazette, Issue 49351 p. 6644 (16 May 1983 — May Billings, 964 Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 49351, p. 6644, Notice 085 (16 May 1983)',
    url: 'https://www.thegazette.co.uk/London/issue/49351/page/6644',
  },
  london_gazette_1969_lawton_978: {
    id: 'london_gazette_1969_lawton_978',
    label:
      'The London Gazette, Issue 44926 p. 8996 (29 Aug 1969 — Mary Jane Lawton, 978 Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44926, p. 8996 (29 Aug 1969)',
    url: 'https://www.thegazette.co.uk/London/issue/44926/page/8996',
  },
  london_gazette_1967_chell_980: {
    id: 'london_gazette_1967_chell_980',
    label:
      'The London Gazette, Issue 44280 p. 3677 (31 Mar 1967 — Arthur Bratt Chell, 980 Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44280, p. 3677 (31 Mar 1967)',
    url: 'https://www.thegazette.co.uk/London/issue/44280/page/3677',
  },
  bfa_epw053357: {
    id: 'bfa_epw053357',
    label: 'Historic England / Britain from Above EPW053357 (1937, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW053357',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053357',
  },
  bfa_epw036110: {
    id: 'bfa_epw036110',
    label: 'Historic England / Britain from Above EPW036110 (1931, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW036110',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036110',
  },
  bfa_epw053358: {
    id: 'bfa_epw053358',
    label: 'Historic England / Britain from Above EPW053358 (1937, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW053358',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053358',
  },
  bfa_epw042671: {
    id: 'bfa_epw042671',
    label: 'Historic England / Britain from Above EPW042671 (1933, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW042671',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042671',
  },
  bfa_epw042669: {
    id: 'bfa_epw042669',
    label: 'Historic England / Britain from Above EPW042669 (1933, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW042669',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042669',
  },
  bfa_epw036108: {
    id: 'bfa_epw036108',
    label: 'Historic England / Britain from Above EPW036108 (1931, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW036108',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036108',
  },
  tna_hlg49_422: {
    id: 'tna_hlg49_422',
    label: 'TNA HLG 49/422 (1927–1930 — Stoke-on-Trent Abbey Hulton Housing Site File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 49/422 (C3239551)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3239551',
  },
  tna_hlg23_1508: {
    id: 'tna_hlg23_1508',
    label: 'TNA HLG 23/1508 (1934 — Ministry of Health Abbey Hulton Housing Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/1508 (C4035319)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4035319',
  },
  tna_hlg23_24585: {
    id: 'tna_hlg23_24585',
    label: 'TNA HLG 23/24585 (1945 — Ministry of Health Stoke-on-Trent Housing File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/24585 (C6049705)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6049705',
  },
  tna_hlg23_25616: {
    id: 'tna_hlg23_25616',
    label: 'TNA HLG 23/25616 (1947 — Ministry of Health Post-War Housing Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/25616 (C6050736)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6050736',
  },
  tna_hlg112_29: {
    id: 'tna_hlg112_29',
    label: 'TNA HLG 112/29 (1957–1958 — Ministry of Housing Abbey Hulton Estate File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 112/29 (C2144152)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2144152',
  },
  hansard_1925_abbey_hulton_housing: {
    id: 'hansard_1925_abbey_hulton_housing',
    label:
      'House of Commons Hansard (29 June 1925, Vol. 185) — Abbey Hulton Housing Scheme (39.376 acres)',
    repository: 'UK Parliament — Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 June 1925, Vol 185',
    url: 'https://hansard.parliament.uk/Commons/1925-06-29/debates/f9368761-fbc0-4717-9550-133ebc4e2694/',
  },
  hansard_1933_sutton_dwellings_stoke: {
    id: 'hansard_1933_sutton_dwellings_stoke',
    label:
      'House of Commons Hansard (7 February 1933, Vol. 274) — Sutton Dwellings Trust Stoke-on-Trent Scheme',
    repository: 'UK Parliament — Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 7 February 1933, Vol 274',
    url: 'https://hansard.parliament.uk/Commons/1933-02-07/debates/15f24f58-22db-4e6d-90c7-fefb057c4661/',
  },
  hansard_1943_abbey_hulton_estate: {
    id: 'hansard_1943_abbey_hulton_estate',
    label:
      'House of Commons Hansard (25 May 1943, Vol. 389) — Abbey Hulton Corporation Housing Estate',
    repository: 'UK Parliament — Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 May 1943, Vol 389',
    url: 'https://hansard.parliament.uk/Commons/1943-05-25/debates/249a6891-29ef-4e99-b039-ed6bc7d5bfd4/',
  },
  tna_bt31_1645_5692: {
    id: 'tna_bt31_1645_5692',
    label: 'TNA BT 31/1645/5692 (1871–1916 — Blakelow Colliery Co. Ltd Board of Trade File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/1645/5692 (C4802797)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4802797',
  },
  tna_bt31_13871_121423: {
    id: 'tna_bt31_13871_121423',
    label: 'TNA BT 31/13871/121423 (1912–1916 — Abbey Hulton Colliery Board of Trade Company File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/13871/121423 (C4888844)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4888844',
  },
  london_gazette_1878_blakelow_petition: {
    id: 'london_gazette_1878_blakelow_petition',
    label:
      'London Gazette Issue 24617, p. 4889 (27 Aug 1878 — Blakelow Colliery Co. Ltd Winding-Up Petition)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24617, p. 4889',
    url: 'https://www.thegazette.co.uk/London/issue/24617/page/4889',
  },
  london_gazette_1878_blakelow_order: {
    id: 'london_gazette_1878_blakelow_order',
    label:
      'London Gazette Issue 24624, p. 5143 (13 Sep 1878 — Blakelow Colliery Co. Ltd Winding-Up Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24624, p. 5143',
    url: 'https://www.thegazette.co.uk/London/issue/24624/page/5143',
  },
  london_gazette_1904_blakelow_strikeoff: {
    id: 'london_gazette_1904_blakelow_strikeoff',
    label:
      'London Gazette Issue 27686, p. 3873 (17 Jun 1904 — Blakelow Colliery Co. Ltd Strike-Off Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27686, p. 3873',
    url: 'https://www.thegazette.co.uk/London/issue/27686/page/3873',
  },
  london_gazette_1904_blakelow_dissolution: {
    id: 'london_gazette_1904_blakelow_dissolution',
    label:
      'London Gazette Issue 27720, p. 6449 (7 Oct 1904 — Blakelow Colliery Co. Ltd Dissolution)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27720, p. 6449',
    url: 'https://www.thegazette.co.uk/London/issue/27720/page/6449',
  },
  london_gazette_1916_colliery_strikeoff: {
    id: 'london_gazette_1916_colliery_strikeoff',
    label:
      'London Gazette Issue 29744, p. 8917 (12 Sep 1916 — Joint Stock Companies Strike-Off Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29744, p. 8917',
    url: 'https://www.thegazette.co.uk/London/issue/29744/page/8917',
  },
  tna_hlg111_2291: {
    id: 'tna_hlg111_2291',
    label: 'TNA HLG 111/2291 (26 Mar 1953 — Stoke-on-Trent Compulsory Purchase Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 111/2291 (C3970498)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3970498',
  },
  tna_hlg111_3131: {
    id: 'tna_hlg111_3131',
    label: 'TNA HLG 111/3131 (4 Dec 1953 — Stoke-on-Trent Compulsory Purchase Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 111/3131 (C3971338)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3971338',
  },
  tna_hlg111_4078: {
    id: 'tna_hlg111_4078',
    label: 'TNA HLG 111/4078 (25 Aug 1954 — Stoke-on-Trent Compulsory Purchase Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 111/4078 (C3972285)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3972285',
  },
  london_gazette_1950_longton_rd_306: {
    id: 'london_gazette_1950_longton_rd_306',
    label: 'London Gazette Issue 39002, p. 4361 (25 Aug 1950 — 306 Longton Road, Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39002, p. 4361',
    url: 'https://www.thegazette.co.uk/London/issue/39002/page/4361',
  },
  london_gazette_1951_longton_rd_310: {
    id: 'london_gazette_1951_longton_rd_310',
    label: 'London Gazette Issue 39412, p. 6633 (18 Dec 1951 — 310 Longton Road, Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39412, p. 6633',
    url: 'https://www.thegazette.co.uk/London/issue/39412/page/6633',
  },
  london_gazette_1955_dividy_rd_409: {
    id: 'london_gazette_1955_dividy_rd_409',
    label:
      'London Gazette Issue 40557, p. 4565 (9 Aug 1955 — 409 Dividy Road, Bucknall, dated 24 Jun 1955)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40557, p. 4565',
    url: 'https://www.thegazette.co.uk/London/issue/40557/page/4565',
  },
  london_gazette_1966_gladwyn_st_25: {
    id: 'london_gazette_1966_gladwyn_st_25',
    label: 'London Gazette Issue 44202, p. 13745 (20 Dec 1966 — 25 Gladwyn Street, Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44202, p. 13745',
    url: 'https://www.thegazette.co.uk/London/issue/44202/page/13745',
  },
  london_gazette_1985_traffic_schedule: {
    id: 'london_gazette_1985_traffic_schedule',
    label:
      'London Gazette Issue 50150, p. 8078 (12 Jun 1985 — Stoke-on-Trent Clean Air Act 1956 Smoke Control Order No. 39)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 50150, p. 8078',
    url: 'https://www.thegazette.co.uk/London/issue/50150/page/8078',
  },
  london_gazette_1986_traffic_schedule: {
    id: 'london_gazette_1986_traffic_schedule',
    label:
      'London Gazette Issue 50459, p. 3686 (14 Mar 1986 — Stoke-on-Trent Clean Air Act 1956 Smoke Control Order No. 39)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 50459, p. 3686',
    url: 'https://www.thegazette.co.uk/London/issue/50459/page/3686',
  },
  tna_bt41_892_5328: {
    id: 'tna_bt41_892_5328',
    label: 'TNA BT 41/892/5328 (1844–c.1860 — Railway Company Registration File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 41/892/5328 (C3436881)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3436881',
  },
  tna_mt6_28_30: {
    id: 'tna_mt6_28_30',
    label: 'TNA MT 6/28/30 (1863 — Board of Trade Railway Inspection File, Biddulph Valley Line)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/28/30 (C1029517)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029517',
  },
  tna_mt6_28_41: {
    id: 'tna_mt6_28_41',
    label: 'TNA MT 6/28/41 (1863 — Board of Trade Railway Inspection File, NSR Biddulph Branch)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/28/41 (C1029528)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029528',
  },
  tna_mt6_31_2: {
    id: 'tna_mt6_31_2',
    label: 'TNA MT 6/31/2 (1864 — Board of Trade Inspection for Biddulph Valley Passenger Opening)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/31/2 (C1029641)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029641',
  },
  tna_mt6_49_1: {
    id: 'tna_mt6_49_1',
    label:
      'TNA MT 6/49/1 (1867 — Board of Trade Railway Department File, NSR Stoke–Leek / Biddulph Corridor)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/49/1 (C1029915)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029915',
  },
  tna_rail1053_62_94: {
    id: 'tna_rail1053_62_94',
    label:
      'TNA RAIL 1053/62/94 (1873 — Board of Trade Fatal Derailment Report on Biddulph Valley Line)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 1053/62/94 (C10277527)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10277527',
  },
  tna_rail532_46: {
    id: 'tna_rail532_46',
    label:
      'TNA RAIL 532/46 (Undated — NSR Photograph Album: Audley Line, Jamage Branch & Biddulph Valley Line; Audley, Talke & Alsager Road stations)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/46 (C1843443)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843443',
  },
  tna_an155_182: {
    id: 'tna_an155_182',
    label:
      'TNA AN 155/182 (1964–1965 — BR London Midland Region Closure File: Botteslow Junction to Adderley Green)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AN 155/182 (C3440275)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3440275',
  },
  tna_an155_334: {
    id: 'tna_an155_334',
    label:
      'TNA AN 155/334 (1967–1968 — BR London Midland Region Closure File: Heath Junction to Brunswick Wharf)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AN 155/334 (C6000304)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6000304',
  },
  tna_ho45_3505: {
    id: 'tna_ho45_3505',
    label:
      'TNA HO 45/3505 (1 Sep 1851 — Mines Inspector Letter to Stirrup & Pye, Adderley Green Colliery)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/3505 (C5096607)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5096607',
  },
  tna_coal80_1268_1: {
    id: 'tna_coal80_1268_1',
    label: 'TNA COAL 80/1268/1 (1910 — NCB Negative of Adderley Green Colliery)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/1268/1 (C11780722)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11780722',
  },
  tna_coal80_11_1: {
    id: 'tna_coal80_11_1',
    label: 'TNA COAL 80/11/1 (1960 — NCB Photograph of Adderley Green Colliery)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/11/1 (C10643015)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10643015',
  },
  tna_coal36_634: {
    id: 'tna_coal36_634',
    label: 'TNA COAL 36/634 (1946–1951 — Mossfield Colliery Ltd Nationalisation File with Plan)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 36/634 (C5000410)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5000410',
  },
  tna_coal34_1497: {
    id: 'tna_coal34_1497',
    label: 'TNA COAL 34/1497 (1950–1951 — Mossfield Colliery Compensation Unit NS/557)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 34/1497 (C16987652)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16987652',
  },
  tna_coal77_4823: {
    id: 'tna_coal77_4823',
    label: 'TNA COAL 77/4823 (1956–1960 — Mossfield Colliery Safety Committee File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 77/4823 (C5848483)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5848483',
  },
  tna_coal77_4824: {
    id: 'tna_coal77_4824',
    label: 'TNA COAL 77/4824 (1961–1963 — Mossfield Colliery Closure File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 77/4824 (C5848484)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5848484',
  },
  tna_coal80_1489_1: {
    id: 'tna_coal80_1489_1',
    label: 'TNA COAL 80/1489/1 (1951 — NCB Negative of Mossfield Colliery)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/1489/1 (C11783204)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11783204',
  },
  tna_coal80_687_1: {
    id: 'tna_coal80_687_1',
    label: 'TNA COAL 80/687/1 (1960 — NCB Photograph of Mossfield Colliery)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/687/1 (C10712676)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10712676',
  },
  tna_j90_556: {
    id: 'tna_j90_556',
    label: 'TNA J 90/556 (1823–1832 — Chancery Exhibit: Clarke v Houlditch Mines at Ubberley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA J 90/556 (C3578819)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3578819',
  },
  london_gazette_1846_colliery_20647: {
    id: 'london_gazette_1846_colliery_20647',
    label:
      'London Gazette Issue 20647, p. 3526 (6 Oct 1846 — Mossfields Colliery Company Partnership Dissolution, Longton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20647, p. 3526',
    url: 'https://www.thegazette.co.uk/London/issue/20647/page/3526',
  },
  london_gazette_1853_biddulph_21496: {
    id: 'london_gazette_1853_biddulph_21496',
    label:
      'London Gazette Issue 21496, p. 3260 (22 Nov 1853 — Biddulph Valley Railway Parliamentary Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21496, p. 3260',
    url: 'https://www.thegazette.co.uk/London/issue/21496/page/3260',
  },
  london_gazette_1869_colliery_23500: {
    id: 'london_gazette_1869_colliery_23500',
    label:
      'London Gazette Issue 23500, p. 3003 (25 May 1869 — Bucknall / Adderley Green Railway & Mining Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23500, p. 3003',
    url: 'https://www.thegazette.co.uk/London/issue/23500/page/3003',
  },
  london_gazette_1903_railway_27619: {
    id: 'london_gazette_1903_railway_27619',
    label:
      'London Gazette Issue 27619, p. 7417 (24 Nov 1903 — North Staffordshire Railway / Biddulph Corridor Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27619, p. 7417',
    url: 'https://www.thegazette.co.uk/London/issue/27619/page/7417',
  },
  london_gazette_1949_colliery_38763: {
    id: 'london_gazette_1949_colliery_38763',
    label:
      'London Gazette Issue 38763, p. 5498 (18 Nov 1949 — Post-Nationalisation Colliery Liquidation Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 38763, p. 5498',
    url: 'https://www.thegazette.co.uk/London/issue/38763/page/5498',
  },
  london_gazette_1953_colliery_39928: {
    id: 'london_gazette_1953_colliery_39928',
    label:
      'London Gazette Supplement 39928, p. 4200 (31 Jul 1953 — Mossfield / Adderley Green Colliery Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39928, p. 4200',
    url: 'https://www.thegazette.co.uk/London/issue/39928/supplement/4200',
  },
  london_gazette_1955_colliery_40662: {
    id: 'london_gazette_1955_colliery_40662',
    label:
      'London Gazette Issue 40662, p. 7239 (23 Dec 1955 — Colliery Winding-Up / Liquidation Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40662, p. 7239',
    url: 'https://www.thegazette.co.uk/London/issue/40662/page/7239',
  },
  london_gazette_1966_railway_44132: {
    id: 'london_gazette_1966_railway_44132',
    label:
      'London Gazette Issue 44132, p. 10720 (4 Oct 1966 — HM Land Registry Freehold Title Application by Yardheath Developments Ltd, Land Adjoining Mossfield Colliery)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44132, p. 10720',
    url: 'https://www.thegazette.co.uk/London/issue/44132/page/10720',
  },
  tna_hlg49_414: {
    id: 'tna_hlg49_414',
    label: 'TNA HLG 49/414 (1922–1940 — Eaton Street & Northwood Park Sites, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 49/414 (C3239543)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3239543',
  },
  tna_ho45_3628: {
    id: 'tna_ho45_3628',
    label: 'TNA HO 45/3628 (24–29 Apr 1851 — Home Office Hanley Incorporation Correspondence)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/3628 (C5096738)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5096738',
  },
  tna_c54_15235_1: {
    id: 'tna_c54_15235_1',
    label: 'TNA C 54/15235/1 (1858 — Enrolled Charitable Trust Deed for School in Northwood)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/15235/1 (C19124473)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19124473',
  },
  tna_c54_16905_20: {
    id: 'tna_c54_16905_20',
    label: 'TNA C 54/16905/20 (1868 — Trust Deed for Addition to Northwood National Schools)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/16905/20 (C19279498)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19279498',
  },
  tna_c54_18043_31: {
    id: 'tna_c54_18043_31',
    label: 'TNA C 54/18043/31 (1877 — Trust Deed to Enlarge Northwood Church of England School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/18043/31 (C19302079)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19302079',
  },
  tna_c54_18010_11: {
    id: 'tna_c54_18010_11',
    label: 'TNA C 54/18010/11 (1877 — Trust Deed for Methodist School in Northwood)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/18010/11 (C19304740)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19304740',
  },
  tna_ed103_66_47: {
    id: 'tna_ed103_66_47',
    label:
      'TNA ED 103/66/47 (1833–1881 — Building Grant Application for Northwood National School, School No. 6061)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 103/66/47 (C10306466)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10306466',
  },
  tna_ed21_16153: {
    id: 'tna_ed21_16153',
    label: 'TNA ED 21/16153 (1881–1917 — Northwood School, formerly National School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16153 (C5088654)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088654',
  },
  tna_ed21_16152: {
    id: 'tna_ed21_16152',
    label: 'TNA ED 21/16152 (1914–1917 — Northwood Proposed Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16152 (C5088653)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088653',
  },
  tna_ed21_39747: {
    id: 'tna_ed21_39747',
    label: 'TNA ED 21/39747 (1919–1933 — Northwood Church of England School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39747 (C5259066)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259066',
  },
  tna_ed21_39749: {
    id: 'tna_ed21_39749',
    label: 'TNA ED 21/39749 (1920–1935 — Northwood Junior Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39749 (C5259068)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259068',
  },
  tna_ed21_39748: {
    id: 'tna_ed21_39748',
    label: 'TNA ED 21/39748 (1931 — Northwood Cromer Road Proposed Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39748 (C5259067)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259067',
  },
  tna_ed21_39750: {
    id: 'tna_ed21_39750',
    label: 'TNA ED 21/39750 (1930–1931 — Northwood Proposed Senior Girls’ Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39750 (C5259069)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259069',
  },
  tna_ed21_61064: {
    id: 'tna_ed21_61064',
    label: 'TNA ED 21/61064 (1939 — Northwood Church of England School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61064 (C5311079)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311079',
  },
  tna_ed21_61065: {
    id: 'tna_ed21_61065',
    label: 'TNA ED 21/61065 (1937–1938 — Northwood Junior Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61065 (C5311080)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311080',
  },
  tna_ed161_13194: {
    id: 'tna_ed161_13194',
    label: 'TNA ED 161/13194 (1900–1971 — Northwood C.E. Primary Voluntary School File)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 161/13194 (C3699202)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3699202',
  },
  tna_ed69_623: {
    id: 'tna_ed69_623',
    label: 'TNA ED 69/623 (1957–1961 — Northwood Nursery School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 69/623 (C1792270)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1792270',
  },
  london_gazette_1848_northwood_20886: {
    id: 'london_gazette_1848_northwood_20886',
    label:
      'London Gazette Issue 20886, p. 3025 (15 Aug 1848 — Freehold in Northwood Citing Joseph Ridgway & School)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20886, p. 3025',
    url: 'https://www.thegazette.co.uk/London/issue/20886/page/3025',
  },
  london_gazette_1857_hanley_charter_22022: {
    id: 'london_gazette_1857_hanley_charter_22022',
    label:
      'London Gazette Issue 22022, p. 2476 (17 Jul 1857 — Royal Assent to 20 & 21 Vict. c. 10 Amending Hanley Charter)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22022, p. 2476',
    url: 'https://www.thegazette.co.uk/London/issue/22022/page/2476',
  },
  london_gazette_1857_hanley_burial_22069: {
    id: 'london_gazette_1857_hanley_burial_22069',
    label:
      'London Gazette Issue 22069, pp. 4278–4279 (4 Dec 1857 — Order in Council for Borough of Hanley Burial Grounds)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22069, pp. 4278–4279',
    url: 'https://www.thegazette.co.uk/London/issue/22069/page/4278',
  },
  london_gazette_1859_hanley_lga_22225: {
    id: 'london_gazette_1859_hanley_lga_22225',
    label:
      'London Gazette Issue 22225, p. 415 (1 Feb 1859 — Borough of Hanley Adoption of Local Government Act 1858)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22225, p. 415',
    url: 'https://www.thegazette.co.uk/London/issue/22225/page/415',
  },
  tna_d4452_1_2: {
    id: 'tna_d4452_1_2',
    label:
      'Staffordshire RO D4452/2/3/1/2 (25 Apr 1917 — Counterpart lease of 2a 1r 36p in Abbey Road, Bucknall, Homer Trustees to James Cadman, £53 rent, 7 yrs from 29 Sep 1916, plan by F. Heaton & Sons, Endon)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/2/3/1/2 (4a79d3de-9404-4d93-81ef-2ae245374b88)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4a79d3de-9404-4d93-81ef-2ae245374b88',
    accessNote:
      'TNA Discovery catalogue description only (original counterpart lease and plan uninspected). Bounds 2a 1r 36p by Bucknall Road, River Trent, NSR, and Abbey Road; catalogue does not name Trent Terrace.',
  },
  tna_c54_16824_2: {
    id: 'tna_c54_16824_2',
    label:
      'TNA C 54/16824/2 (1868 — Chancery Close Roll enrolled charitable trust deed for land at Bucknall for National School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/16824/2 (C19275831)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19275831',
  },
  tna_c54_16760_10: {
    id: 'tna_c54_16760_10',
    label:
      'TNA C 54/16760/10 (1867 — Chancery Close Roll enrolled charitable trust deed for land at Bucknall for Primitive Methodists)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/16760/10 (C19275441)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19275441',
  },
  tna_e179_344_556: {
    id: 'tna_e179_344_556',
    label:
      'TNA E 179/344/556 (14 Oct 1670 — Exchequer Hearth Tax exemption certificate for Stoke-upon-Trent including Bucknall and Eaves, 25 names)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 179/344/556 (C14913750)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913750',
  },
  tna_e179_344_562: {
    id: 'tna_e179_344_562',
    label:
      'TNA E 179/344/562 (5 Jun 1674 — Exchequer Hearth Tax exemption certificate for Bucknall chapelry, 20 names, 21 hearths)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 179/344/562 (C14913756)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913756',
  },
  tna_ed70_3776: {
    id: 'tna_ed70_3776',
    label:
      'TNA ED 70/3776 (1906–1910 — Board of Education Practical Instruction Centres file for Bucknall, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 70/3776 (C3420548)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3420548',
  },
  tna_ed109_9084_3: {
    id: 'tna_ed109_9084_3',
    label:
      'TNA ED 109/9084/3 (1948–1955 — HM Inspectorate report on Bucknall County Secondary School, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/9084/3 (C6650466)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6650466',
  },
  tna_ed162_2589: {
    id: 'tna_ed162_2589',
    label:
      'TNA ED 162/2589 (1945–1970 — Secondary Schools Digest file for Bucknall, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 162/2589 (C281698)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C281698',
  },
  tna_hlg45_1595: {
    id: 'tna_hlg45_1595',
    label:
      'TNA HLG 45/1595 (1956–1957 — Ministry of Housing and Local Government file on new burial ground at Bucknall, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 45/1595 (C4289057)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4289057',
  },
  london_gazette_1925_gould_82_abbey_road: {
    id: 'london_gazette_1925_gould_82_abbey_road',
    label:
      'The London Gazette, Issue 33100, p. 7320 (6 Nov 1925 — Simeon Gould, Retired Cratemaker, 82 Abbey-road, Hanley, d. 9 Sep 1925)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33100, p. 7320 (6 Nov 1925)',
    url: 'https://www.thegazette.co.uk/London/issue/33100/page/7320',
  },
  london_gazette_1895_tramway_15_bucknall: {
    id: 'london_gazette_1895_tramway_15_bucknall',
    label:
      'The London Gazette, Issue 26684, p. 6923 (29 Nov 1895 — Potteries Tramway No. 15 along Bucknall-road, Bucknall New-road, and Ivy House-road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26684, p. 6923 (29 Nov 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26684/page/6923',
  },
  london_gazette_1973_traffic_orders_leek_bucknall: {
    id: 'london_gazette_1973_traffic_orders_leek_bucknall',
    label:
      'The London Gazette, Issue 46161, p. 15324 (28 Dec 1973 — Stoke-on-Trent Draft Traffic Regulation (No. 24 and No. 25) Orders 1973 for Leek Road and Bucknall Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46161, p. 15324 (28 Dec 1973)',
    url: 'https://www.thegazette.co.uk/London/issue/46161/page/15324',
  },
  tna_ed21_16123: {
    id: 'tna_ed21_16123',
    label:
      'TNA ED 21/16123 (1913–1917 — Hanley Birches Head Roman Catholic School, School No. 115/33A)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16123 (C5088623)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088623',
  },
  tna_ed21_39678: {
    id: 'tna_ed21_39678',
    label: 'TNA ED 21/39678 (1922–1935 — Birches Head Roman Catholic School interwar file)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39678 (C5258996)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5258996',
  },
  tna_ed161_13210: {
    id: 'tna_ed161_13210',
    label: 'TNA ED 161/13210 (1916–1974 — Birches Head RC Junior and Infants primary school file)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 161/13210 (C3699218)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3699218',
  },
  tna_ho107_987: {
    id: 'tna_ho107_987',
    label:
      'TNA HO 107/987 (1841 Census — Parish of Bucknall-cum-Bagnall: townships of Bagnall, Bucknall, Eaves, and Ubberley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 107/987 (C3761720)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3761720',
  },
  tna_ho107_2004: {
    id: 'tna_ho107_2004',
    label:
      'TNA HO 107/2004 (1851 Census — Parish of Bucknall-cum-Bagnall, Stoke-upon-Trent RD 371, Hanley sub-district)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 107/2004 (C3762736)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3762736',
  },
  london_gazette_1845_northwood_20499: {
    id: 'london_gazette_1845_northwood_20499',
    label:
      'The London Gazette, Issue 20499, pp. 2536–2537 (20 Aug 1845 — Order in Council constituting Northwood Peel District out of Stoke-upon-Trent)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20499, pp. 2536–2537 (20 Aug 1845)',
    url: 'https://www.thegazette.co.uk/London/issue/20499/page/2536',
  },
  london_gazette_1895_bucknall_26625: {
    id: 'london_gazette_1895_bucknall_26625',
    label:
      'The London Gazette, Issue 26625, p. 2861 (17 May 1895 — Ecclesiastical Commissioners scheme for Bucknall-cum-Bagnall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26625, p. 2861 (17 May 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26625/page/2861',
  },
  london_gazette_1902_bucknall_caverswall_27504: {
    id: 'london_gazette_1902_bucknall_caverswall_27504',
    label:
      'The London Gazette, Issue 27504, pp. 8667–8669 (16 Dec 1902 — Order in Council altering boundaries between Bucknall-cum-Bagnall and Caverswall, Ash Hall plot 474)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27504, pp. 8667–8669 (16 Dec 1902)',
    url: 'https://www.thegazette.co.uk/London/issue/27504/page/8667',
  },
  london_gazette_1932_birches_head_33877: {
    id: 'london_gazette_1932_birches_head_33877',
    label:
      'The London Gazette, Issue 33877, p. 6803 (28 Oct 1932 — Grant for Curate in Charge of St Matthew, Birches Head Conventional District)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33877, p. 6803 (28 Oct 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33877/page/6803',
  },
  london_gazette_1937_birches_head_34448: {
    id: 'london_gazette_1937_birches_head_34448',
    label:
      'The London Gazette, Issue 34448, p. 6729 (29 Oct 1937 — Further grant for Curate in Charge of St Matthew, Birches Head)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34448, p. 6729 (29 Oct 1937)',
    url: 'https://www.thegazette.co.uk/London/issue/34448/page/6729',
  },
  london_gazette_1941_northwood_birches_head_35241: {
    id: 'london_gazette_1941_northwood_birches_head_35241',
    label:
      'The London Gazette, Issue 35241, p. 4601 (8 Aug 1941 — Ecclesiastical Commissioners table linking Northwood vicarage with St Matthew, Birches Head)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 35241, p. 4601 (8 Aug 1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35241/page/4601',
  },
  london_gazette_1952_birches_head_parish_39678: {
    id: 'london_gazette_1952_birches_head_parish_39678',
    label:
      'The London Gazette, Issue 39678, pp. 5589–5590 (24 Oct 1952 — Order in Council constituting the new parish of St Matthew, Birches Head)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39678, pp. 5589–5590 (24 Oct 1952)',
    url: 'https://www.thegazette.co.uk/London/issue/39678/page/5589',
  },
  london_gazette_1954_bucknall_northwood_40176: {
    id: 'london_gazette_1954_bucknall_northwood_40176',
    label:
      'The London Gazette, Issue 40176, p. 2921 (18 May 1954 — Church Commissioners scheme for Bucknall-cum-Bagnall and Northwood Holy Trinity)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40176, p. 2921 (18 May 1954)',
    url: 'https://www.thegazette.co.uk/London/issue/40176/page/2921',
  },
  london_gazette_1955_birches_head_40438: {
    id: 'london_gazette_1955_birches_head_40438',
    label:
      'The London Gazette, Supplement 40438, p. 1790 (25 Mar 1955 — Church Commissioners statutory schedule listing Birches Head, St Matthew)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 40438, p. 1790 (25 Mar 1955)',
    url: 'https://www.thegazette.co.uk/London/issue/40438/supplement/1790',
  },
  london_gazette_1964_bucknall_43370: {
    id: 'london_gazette_1964_bucknall_43370',
    label:
      'The London Gazette, Issue 43370, p. 5650 (30 Jun 1964 — Order in Council under New Parishes Measure 1943 for Bucknall-cum-Bagnall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43370, p. 5650 (30 Jun 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43370/page/5650',
  },
  tna_e322_106: {
    id: 'tna_e322_106',
    label:
      'TNA E 322/106 (18 Sep 1538 — Court of Augmentations surrender deed of Hulton Abbey signed by the abbot and eight monks)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 322/106 (C3880205)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3880205',
  },
  tna_e210_11247: {
    id: 'tna_e210_11247',
    label:
      'TNA E 210/11247 (1340 — Ancient Deed bond from Robert, abbot of Hulton Abbey, to Adam de Peshale for £7 sterling for corn)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 210/11247 (C5523086)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5523086',
  },
  tna_pro23_279: {
    id: 'tna_pro23_279',
    label:
      'TNA PRO 23/279 (1880–1995 — Plaster mould cast of the 1538 red-wax monastic seal of Hulton Abbey)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA PRO 23/279 (0752caaf35994a3b9d25cdf6eec112c5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0752caaf35994a3b9d25cdf6eec112c5',
  },
  tna_hlg49_423: {
    id: 'tna_hlg49_423',
    label:
      'TNA HLG 49/423 (1930–1931 — Ministry of Health housing sites file for Carmountside, Abbey Milton, and Greasley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 49/423 (C3239552)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3239552',
  },
  tna_ho45_18583: {
    id: 'tna_ho45_18583',
    label:
      'TNA HO 45/18583 (1939–1940 — Home Office file on Carmountside Crematorium, Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/18583 (C4756914)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4756914',
  },
  tna_hlg45_1283: {
    id: 'tna_hlg45_1283',
    label:
      'TNA HLG 45/1283 (1938–1951 — Ministry of Health Carmountside burial ground and cremation fee tables)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 45/1283 (C4288741)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4288741',
  },
  tna_ho45_21602: {
    id: 'tna_ho45_21602',
    label:
      'TNA HO 45/21602 (1920–1948 — Home Office file on minister fees and consecration of Burslem and Carmountside Cemeteries)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/21602 (C4757389)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4757389',
  },
  tna_ed21_61015: {
    id: 'tna_ed21_61015',
    label:
      'TNA ED 21/61015 (1936–1944 — Board of Education file for Carmountside Senior Council School, opened 1938 on the abbey site)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61015 (C5311029)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311029',
  },
  tna_ed77_190: {
    id: 'tna_ed77_190',
    label:
      'TNA ED 77/190 (1948 — Ministry of Education file on schools in Carmountside and Abbey Hulton)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 77/190 (C1970189)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1970189',
  },
  london_gazette_1853_abbey_hulton_21495: {
    id: 'london_gazette_1853_abbey_hulton_21495',
    label:
      'The London Gazette, Issue 21495, pp. 3134–3135 (18 Nov 1853 — Potteries, Biddulph, and Congleton Railway notice naming Abbey Hulton otherwise Hulton Abbey & Ivy House Mill, Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21495, pp. 3134–3135 (18 Nov 1853)',
    url: 'https://www.thegazette.co.uk/London/issue/21495/page/3134',
    accessNote:
      'Visually verified statutory notice for the proposed Potteries, Biddulph, and Congleton Railway (distinct from the North Staffordshire Railway Biddulph Valley Branch Line). Its branch-line clause names "Ivy House Mill, in the parish of Bucknall, belonging to Richard Mountford Baddeley, Esquire, and occupied by Messrs. Brock and Dunn", linking Baddeley to both Ivy House Mill (1853) and Ivy House Colliery near Hanley (1856–57; Issue 21959).',
  },
  london_gazette_1957_carmountside_41110: {
    id: 'london_gazette_1957_carmountside_41110',
    label:
      'The London Gazette, Issue 41110, p. 3845 (25 Jun 1957 — Probate notice attesting 1501 Leek Road, Carmountside, Stoke-on-Trent)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 41110, p. 3845 (25 Jun 1957)',
    url: 'https://www.thegazette.co.uk/London/issue/41110/page/3845',
  },
  tna_mt124_646: {
    id: 'tna_mt124_646',
    label: 'TNA MT 124/646 (1961–1964 — Ministry of Transport file on future of Caldon Branch)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 124/646 (C4335934)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4335934',
  },
  tna_mt88_310: {
    id: 'tna_mt88_310',
    label:
      'TNA MT 88/310 (6 Sep 1971 – 31 Mar 1977 — Department of the Environment correspondence and case papers on Caldon Branch restoration)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 88/310 (C11086789)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11086789',
  },
  tna_zlib3_125: {
    id: 'tna_zlib3_125',
    label:
      'TNA ZLIB 3/125 (1974 — British Waterways Board souvenir brochure for Caldon Canal 1779–1974)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ZLIB 3/125 (C1866579)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1866579',
  },
  tna_rail792_4: {
    id: 'tna_rail792_4',
    label:
      'TNA RAIL 792/4 (Mar 1936 — LMS Railway Research Department vibration measurements at British Aluminium Milton Works)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 792/4 (C1794290)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1794290',
  },
  tna_rail532_185: {
    id: 'tna_rail532_185',
    label:
      'TNA RAIL 532/185 (Jul 1919 — North Staffordshire Railway and Bullers Ltd siding agreement at Milton)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/185 (C6091276)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6091276',
  },
  tna_mt6_629_4: {
    id: 'tna_mt6_629_4',
    label:
      'TNA MT 6/629/4 (1893 — Board of Trade North Staffordshire Railway file for Milton Junction to Cheddleton Junction)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/629/4 (C1037961)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1037961',
  },
  tna_rail491_1062_1954: {
    id: 'tna_rail491_1062_1954',
    label:
      'TNA RAIL 491/1062/1954 (7 Jan 1918 — Midland Railway accident register entry for J. Mould at Milton Junction)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 491/1062/1954 (C17468686)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17468686',
  },
  tna_fs6_198_96staff: {
    id: 'tna_fs6_198_96staff',
    label:
      'TNA FS 6/198/96STAFF (1853–1872 — Smallthorn Norton-in-the-Moors and Milton Benefit Building Society)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 6/198/96STAFF (C6630936)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6630936',
  },
  tna_ed21_15898: {
    id: 'tna_ed21_15898',
    label:
      "TNA ED 21/15898 (1876–1914 — Milton Council School, former Norton-in-the-Moors Boys' National School)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/15898 (C5088398)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088398',
  },
  tna_ed21_15899: {
    id: 'tna_ed21_15899',
    label: "TNA ED 21/15899 (1883–1913 — Milton Girls' and Infants' Council School)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/15899 (C5088399)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088399',
  },
  tna_ed21_39737: {
    id: 'tna_ed21_39737',
    label:
      'TNA ED 21/39737 (1923–1934 — Milton Council School, formerly Smallthorne Milton Council School)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39737 (C5259056)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259056',
  },
  tna_os31_2684: {
    id: 'tna_os31_2684',
    label:
      'TNA OS 31/2684 (1898 — Ordnance Survey Boundary Record Map for Milton PH, Norton in the Moors PH, and Smallthorne UD)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA OS 31/2684 (C3606639)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3606639',
  },
  tna_hlg111_1972: {
    id: 'tna_hlg111_1972',
    label:
      'TNA HLG 111/1972 (2 Jan 1953 — Stoke-on-Trent CB Bagnall Road and Heaton St, Milton CPO 1952)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 111/1972 (C3970179)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3970179',
  },
  london_gazette_1801_foxley_canal_15403: {
    id: 'london_gazette_1801_foxley_canal_15403',
    label:
      'The London Gazette, Issue 15403, p. 1077 (1 Sep 1801 — Trent and Mersey Canal branch notice and Foxley to Knipersley railway notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 15403, p. 1077 (1 Sep 1801)',
    url: 'https://www.thegazette.co.uk/London/issue/15403/page/1077',
  },
  london_gazette_1865_milton_chapelry_23014: {
    id: 'london_gazette_1865_milton_chapelry_23014',
    label:
      'The London Gazette, Issue 23014, p. 4463 (15 Sep 1865 — Order in Council creating the Consolidated Chapelry of St Philip and St James, Milton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23014, p. 4463 (15 Sep 1865)',
    url: 'https://www.thegazette.co.uk/London/issue/23014/page/4463',
  },
  london_gazette_1924_milton_benefice_32965: {
    id: 'london_gazette_1924_milton_benefice_32965',
    label:
      'The London Gazette, Issue 32965, p. 6170 (15 Aug 1924 — Ecclesiastical Commissioners benefice grant for Milton St Philip and St James)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32965, p. 6170 (15 Aug 1924)',
    url: 'https://www.thegazette.co.uk/London/issue/32965/page/6170',
  },
  london_gazette_1929_milton_benefice_33547: {
    id: 'london_gazette_1929_milton_benefice_33547',
    label:
      'The London Gazette, Issue 33547, p. 6874 (29 Oct 1929 — Ecclesiastical Commissioners benefice grant for Milton St Philip and St James)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33547, p. 6874 (29 Oct 1929)',
    url: 'https://www.thegazette.co.uk/London/issue/33547/page/6874',
  },
  london_gazette_1994_caldon_ca_53541: {
    id: 'london_gazette_1994_caldon_ca_53541',
    label:
      'The London Gazette, Issue 53541, p. 243 (7 Jan 1994 — Stoke-on-Trent City Council notice of 30 Sep 1993 Caldon Canal Conservation Area designation)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 53541, p. 243 (7 Jan 1994)',
    url: 'https://www.thegazette.co.uk/London/issue/53541/page/243',
  },
  london_gazette_1996_caldon_ca_54471: {
    id: 'london_gazette_1996_caldon_ca_54471',
    label:
      'The London Gazette, Issue 54471, p. 9789 (19 Jul 1996 — Staffordshire Moorlands District Council notice of 22 Jun 1996 Caldon Canal Conservation Area approval)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 54471, p. 9789 (19 Jul 1996)',
    url: 'https://www.thegazette.co.uk/London/issue/54471/page/9789',
  },
  tna_ir30_32_43: {
    id: 'tna_ir30_32_43',
    label: 'TNA IR 30/32/43 (1846 Bucknall, Bagnall & Eaves Tithe Map, 1:4752)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'IR 30/32/43 (C2306442, 1846)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2306442',
    accessNote:
      'Standalone manuscript tithe map (scale 1:4752) accompanying apportionment IR 29/32/43; offline original at TNA Kew.',
  },
  tna_ir18_9285: {
    id: 'tna_ir18_9285',
    label: 'TNA IR 18/9285 (1836–c.1870 Bucknall Township Tithe File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'IR 18/9285 (C3256863)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256863',
    accessNote: 'Offline tithe commutation file for Bucknall township held at TNA Kew.',
  },
  tna_t72_11_32: {
    id: 'tna_t72_11_32',
    label:
      'TNA T 72/11/32 (1831–1832 Stoke-upon-Trent Projected Borough Manuscript Map by T. Hargreaves)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'T 72/11/32 (C9318900, 1831–1832)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9318900',
    accessNote:
      'Manuscript parliamentary boundary map (2 inches to 1 mile) by T. Hargreaves of Burslem with 14-page correspondence; offline original at TNA Kew.',
  },
  tna_ir132_6_25: {
    id: 'tna_ir132_6_25',
    label: 'TNA IR 132/6/25 (c.1910 Finance Act Valuation OS 25-inch Sheet Staffordshire XII.14)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'IR 132/6/25 (C1656991, Staffs XII.14)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1656991',
    accessNote: 'Offline Finance (1909–10) Act OS sheet held at TNA Kew.',
  },
  tna_coal40_1744: {
    id: 'tna_coal40_1744',
    label: 'TNA COAL 40/1744 (c.1947 NCB Mining / Vesting OS Sheet Staffordshire XII.14)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'COAL 40/1744 (C3552007, Staffs XII.14)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3552007',
    accessNote: 'Offline National Coal Board OS sheet held at TNA Kew.',
  },
  tna_os40_25597: {
    id: 'tna_os40_25597',
    label: 'TNA OS 40/25597 (1874–1896 OS Six-Inch Sheet Staffordshire XII.SW, 1890 Edition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 40/25597 (C1769933, Staffs XII.SW 1890 ed.)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1769933',
    accessNote: 'Offline OS Boundary Record Map held at TNA Kew.',
  },
  tna_os40_25598: {
    id: 'tna_os40_25598',
    label: 'TNA OS 40/25598 (1898–1921 OS Six-Inch Sheet Staffordshire XII.SW, 1900 Edition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 40/25598 (C1769934, Staffs XII.SW 1900 ed.)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1769934',
    accessNote: 'Offline OS Boundary Record Map held at TNA Kew.',
  },
  tna_os40_25599: {
    id: 'tna_os40_25599',
    label: 'TNA OS 40/25599 (1922–1950 OS Six-Inch Sheet Staffordshire XII.SW, 1926 Edition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 40/25599 (C1769935, Staffs XII.SW 1926 ed.)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1769935',
    accessNote: 'Offline OS Boundary Record Map held at TNA Kew.',
  },
  tna_os40_25600: {
    id: 'tna_os40_25600',
    label: 'TNA OS 40/25600 (1937–1955 OS Six-Inch Sheet Staffordshire XII.SW, 1951 Edition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 40/25600 (C1769936, Staffs XII.SW 1951 ed.)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1769936',
    accessNote: 'Offline OS Boundary Record Map held at TNA Kew.',
  },
  tna_os67_24821: {
    id: 'tna_os67_24821',
    label: 'TNA OS 67/24821 (1943–1983 OS National Grid 1:1250 / 1:2500 Record Map SJ8947)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 67/24821 (C11383249, SJ8947)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11383249',
    accessNote:
      'Primary National Grid 1-km plan covering 962 Leek Road (SJ 898 477); offline original at TNA Kew.',
  },
  tna_os67_24735: {
    id: 'tna_os67_24735',
    label: 'TNA OS 67/24735 (1943–1983 OS National Grid 1:1250 / 1:2500 Record Map SJ8847)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 67/24735 (C11383112, SJ8847)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11383112',
    accessNote:
      'Adjoining western National Grid 1-km plan covering Hanley / Ivy House / Caldon Canal; offline original at TNA Kew.',
  },
  tna_os67_24822: {
    id: 'tna_os67_24822',
    label: 'TNA OS 67/24822 (1943–1983 OS National Grid 1:1250 / 1:2500 Record Map SJ8948)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 67/24822 (C11383250, SJ8948)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11383250',
    accessNote:
      'Adjoining northern National Grid 1-km plan covering Abbey Hulton and Birches Head; offline original at TNA Kew.',
  },
  tna_os42_7423: {
    id: 'tna_os42_7423',
    label: 'TNA OS 42/7423 (1931–1955 OS National Grid 1:10,560 Sheet SJ 84 NE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7423 (C1397528, SJ 84 NE)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397528',
    accessNote: 'Offline OS National Grid Six-Inch sheet held at TNA Kew.',
  },
  tna_zos1_2926: {
    id: 'tna_zos1_2926',
    label: 'TNA ZOS 1/2926 (1955 OS National Grid 1:10,560 Provisional Sheet SJ 84 NE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'ZOS 1/2926 (C3462985, SJ 84 NE)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3462985',
    accessNote: 'Offline OS Provisional Edition Six-Inch sheet held at TNA Kew.',
  },
  tna_os42_7426: {
    id: 'tna_os42_7426',
    label: 'TNA OS 42/7426 (1974 OS National Grid 1:10,000 Sheet SJ 84 NE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7426 (C1397531, SJ 84 NE)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397531',
    accessNote: 'Offline OS National Grid 1:10,000 sheet held at TNA Kew.',
  },
  tna_os42_7528: {
    id: 'tna_os42_7528',
    label: 'TNA OS 42/7528 (1950–1955 OS National Grid 1:10,560 Sheet SJ 94 NW)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7528 (C1397633, SJ 94 NW)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397633',
    accessNote:
      'Offline OS National Grid Six-Inch sheet covering eastern Bucknall and Abbey Hulton; held at TNA Kew.',
  },
  tna_os42_7529: {
    id: 'tna_os42_7529',
    label: 'TNA OS 42/7529 (1955–1966 OS National Grid 1:10,560 Sheet SJ 94 NW)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7529 (C1397634, SJ 94 NW)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397634',
    accessNote:
      'Offline OS National Grid Six-Inch sheet covering eastern Bucknall and Abbey Hulton; held at TNA Kew.',
  },
  tna_os42_7530: {
    id: 'tna_os42_7530',
    label: 'TNA OS 42/7530 (1965–1970 OS National Grid 1:10,560 Sheet SJ 94 NW)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7530 (C1397635, SJ 94 NW)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397635',
    accessNote:
      'Offline OS National Grid Six-Inch sheet covering eastern Bucknall and Abbey Hulton; held at TNA Kew.',
  },
  bgs_earthwise_pmcm: {
    id: 'bgs_earthwise_pmcm',
    label: 'BGS Earthwise — Pennine Middle Coal Measures Formation (North Staffs Coalfield)',
    repository: 'British Geological Survey (BGS)',
    sourceTier: 'official',
    archiveRef: 'BGS Lexicon PMCM / Sheet 123 (Stoke-on-Trent)',
    url: 'https://earthwise.bgs.ac.uk/index.php/Pennine_Middle_Coal_Measures_Formation',
  },
  // --- Wave 18: Backfilled Gallery Image Sources (74 previously unlinked images) ---
  bfa_epw036109: {
    id: 'bfa_epw036109',
    label: 'Britain from Above — EPW036109 Hanley toward Bucknall Ridge (July 1931, Aerofilms Ltd)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW036109',
    url: 'https://www.britainfromabove.org.uk/image/epw036109?ref=22474',
  },
  bfa_sj898477_coverage: {
    id: 'bfa_sj898477_coverage',
    label: 'Britain from Above — Aerofilms Map Search Coverage around SJ898477',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'BFA SJ898477 coverage',
    url: 'https://www.britainfromabove.org.uk/en/map?country=england&county=staffordshire&x=389800&y=347700&zoom=6',
  },
  tna_wo142_253: {
    id: 'tna_wo142_253',
    label: 'TNA WO 142/253 — Chemical Warfare / H.M. Cylinder Depot Bucknall Lead',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA WO 142/253',
    accessNote:
      'Offline archival lead at Kew cited by Pringle et al. (2026) for WWI H.M. Cylinder Depot operations at Bucknall.',
  },
  tna_mun5_383_1600_14: {
    id: 'tna_mun5_383_1600_14',
    label: 'TNA MUN 5/383/1600/14 — Ministry of Munitions Bucknall Cylinder Depot Lead',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MUN 5/383/1600/14',
    accessNote:
      'Offline Ministry of Munitions historical records file at Kew cited by Pringle et al. (2026) for Bucknall Cylinder Depot.',
  },
  tna_powe7_c11824: {
    id: 'tna_powe7_c11824',
    label:
      'The National Archives POWE 7 (C11824, 1850–1968) — Home Office / Mines Department Annual Reports of Inspectors of Mines',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 7 (Series C11824, 1850–1968)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11824',
    accessNote:
      'National Archives series for Annual Reports of Inspectors of Mines (1850–1968). The exact POWE 7 piece number for 1883 (C.4078) is unconfirmed; Durham RO D/DMA 21/1/12 vs legacy DMM reference D/DMA 265 remain unreconciled, and W. Moore’s surname is also spelled "Moor" in North Staffs casualty lists (original C.4078 p. 34 Acc. 34 remains uninspected).',
  },
  bgs_mra_lillydale_plans: {
    id: 'bgs_mra_lillydale_plans',
    label:
      'BGS / Mining Remediation Authority Mine Plans OGC API — Lillydale Colliery Catalogue Records (2467, 2801, 3193, 7423)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef:
      'BGS/MRA OGC API items 21923059 (2467), 21924424 (2801), 21925264 (3193), 21918218 (7423)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items/21923059?f=json',
    accessNote:
      'Official BGS/MRA OGC API catalogue records for Lillydale Colliery: 21923059 = MRA 2467 (Cockshead seam, abandoned 1890, 1:792 — correcting NSMG Mould’s Pits 2426), 21924424 = 2801 (Banbury, 1892, 1:792), 21925264 = 3193 (Little Row, 1894, 1:792), and 21918218 = 7423 (Brick-kiln, 1922, 1:1,584). All four records have has_public_visible_scans_yn = "N"; original plans are uninspected, and MRA’s 27 Feb 2026 terms exclude scanned plans from the Open Government Licence and prohibit AI/ML input or unauthorised website reproduction.',
  },
  tna_census_research_guide: {
    id: 'tna_census_research_guide',
    label:
      'The National Archives — Census Records Research Guide (1841–1901 Exact-Reference & Street Indexes)',
    repository: 'The National Archives',
    sourceTier: 'official',
    archiveRef: 'TNA Research Guide: Census Records (1841–1901 Street Indexes)',
    url: 'https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/census-records/',
    accessNote:
      'Official TNA census research guide documenting exact-reference lookup (1841–1901) and historic census street indexes (archived online for 1841, 1851, 1861, 1871, and 1891; printed in TNA reading rooms for 1881 and 1901).',
  },
  tna_ho207_1071: {
    id: 'tna_ho207_1071',
    label:
      'TNA HO 207/1071 (1939–1940) — Stoke-on-Trent: Use of Campbell Place Tunnel as Public Air-Raid Shelter',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 207/1071 (C3457196)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3457196',
  },
  tna_ho207_1144: {
    id: 'tna_ho207_1144',
    label:
      'TNA HO 207/1144 (1939–1940) — Stoke-on-Trent: Use of Slippery Pit Tunnel as Public Air-Raid Shelter',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 207/1144 (C3457197)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3457197',
  },
  tna_ho250_15_613a: {
    id: 'tna_ho250_15_613a',
    label:
      'TNA HO 250/15/613A (25 Feb 1941) — ARP Gallantry Case 613A: Thomas Meiklejohn, Deputy Divisional Warden, Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 250/15/613A (C14149518)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14149518',
  },
  tna_ho250_15_613b: {
    id: 'tna_ho250_15_613b',
    label:
      'TNA HO 250/15/613B (25 Feb 1941) — ARP Gallantry Case 613B: John Albert Steele, Head Warden, Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 250/15/613B (C14149519)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14149519',
  },
  tna_ho250_15_613c: {
    id: 'tna_ho250_15_613c',
    label:
      'TNA HO 250/15/613C (25 Feb 1941) — ARP Gallantry Case 613C: Frank Lowe, Rescue Service, Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 250/15/613C (C14149520)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14149520',
  },
  tna_t336_20_32: {
    id: 'tna_t336_20_32',
    label:
      'TNA T 336/20/32 (1941) — Treasury Gallantry Case 786A: Thomas Meiklejohn (Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/20/32 (C18400030)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18400030',
  },
  tna_t336_20_33: {
    id: 'tna_t336_20_33',
    label:
      'TNA T 336/20/33 (1941) — Treasury Gallantry Case 786B: John Albert Steele (Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/20/33 (C18400031)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18400031',
  },
  tna_t336_20_34: {
    id: 'tna_t336_20_34',
    label:
      'TNA T 336/20/34 (1941) — Treasury Gallantry Case 786C: Frank Leslie Lowe (Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/20/34 (C18400032)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18400032',
  },
  tna_t336_18_83: {
    id: 'tna_t336_18_83',
    label:
      'TNA T 336/18/83 (1941) — Treasury Gallantry Case 715A: John Edgar Stanier (Etruria Gas Works, Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/18/83 (C18396565)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18396565',
  },
  tna_t336_18_84: {
    id: 'tna_t336_18_84',
    label:
      'TNA T 336/18/84 (1941) — Treasury Gallantry Case 715B: John Simpson Warrilow (Etruria Gas Works, Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/18/84 (C18396566)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18396566',
  },
  tna_t336_18_85: {
    id: 'tna_t336_18_85',
    label:
      'TNA T 336/18/85 (1941) — Treasury Gallantry Case 715C: Arthur Buckley (Etruria Gas Works, Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/18/85 (C18396567)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18396567',
  },
  tna_t336_18_86: {
    id: 'tna_t336_18_86',
    label:
      'TNA T 336/18/86 (1941) — Treasury Gallantry Case 715D: Percy Kelsall (Etruria Gas Works, Stoke-on-Trent)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'T 336/18/86 (C18396568)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18396568',
  },
  tna_ho187_1671: {
    id: 'tna_ho187_1671',
    label:
      'TNA HO 187/1671 (1947–1949) — Stoke-on-Trent County Borough Fire Brigades Establishment, Management & Reinforcement Schemes',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HO 187/1671 (C3367862)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3367862',
  },
  tna_adm157_3497_6: {
    id: 'tna_adm157_3497_6',
    label:
      'TNA ADM 157/3497/6 (1914–1919) — Royal Marines Labour Corps Attestation: John Challinor (born Northwood, Hanley)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'ADM 157/3497/6 (C16310250)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16310250',
  },
  tna_adm157_3511_37: {
    id: 'tna_adm157_3511_37',
    label:
      'TNA ADM 157/3511/37 (1914–1919) — Royal Marines Labour Corps Attestation: Joseph Bailey (born Northwood, Hanley)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'ADM 157/3511/37 (C16385257)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16385257',
  },
  london_gazette_1941_meiklejohn_35111: {
    id: 'london_gazette_1941_meiklejohn_35111',
    label:
      'The London Gazette, Supplement 35111 p. 1641 (18 March 1941 — Thomas Meiklejohn GM & Civil Defence BEM Awards, Stoke-on-Trent)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement Issue 35111, p. 1641 (18 March 1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35111/supplement/1641',
  },
  london_gazette_1941_stanier_35095: {
    id: 'london_gazette_1941_stanier_35095',
    label:
      'The London Gazette, Supplement 35095 p. 1345 (4 Mar 1941 — John Edgar Stanier GM & Etruria Gas Works Civil Division BEM Awards)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement Issue 35095, p. 1345 (4 Mar 1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35095/supplement/1345',
  },
  // Wave 32 — Workstream 3: Milton & Berry Hill Industrial Primary Records
  london_gazette_1873_hardman_24036: {
    id: 'london_gazette_1873_hardman_24036',
    label:
      'The London Gazette, Issue 24036 p. 5083 (18 Nov 1873 — Josiah Hardman & Co., Tar Distillers, Milton Partnership Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24036, p. 5083 (18 Nov 1873)',
    url: 'https://www.thegazette.co.uk/London/issue/24036/page/5083',
  },
  london_gazette_1878_hardman_24652: {
    id: 'london_gazette_1878_hardman_24652',
    label:
      'The London Gazette, Issue 24652 p. 6939 (3 Dec 1878 — Josiah Hardman, Milton Anthracene Patent Petition)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24652, p. 6939 (3 Dec 1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24652/page/6939',
  },
  london_gazette_1897_hardman_26845: {
    id: 'london_gazette_1897_hardman_26845',
    label:
      'The London Gazette, Issue 26845 p. 2270 (23 Apr 1897 — Josiah Hardman Estate Notice, d. 2 Oct 1896)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26845, p. 2270 (23 Apr 1897)',
    url: 'https://www.thegazette.co.uk/London/issue/26845/page/2270',
  },
  london_gazette_1922_hardman_32738: {
    id: 'london_gazette_1922_hardman_32738',
    label:
      'The London Gazette, Issue 32738 p. 6036 (1922 — Josiah Hardman Ltd & Reduced Capital Reduction Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 32738, p. 6036 (1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32738/page/6036',
  },
  tna_j13_9617_hardman: {
    id: 'tna_j13_9617_hardman',
    label:
      'TNA J 13/9617 (1922) — Chancery Division: Josiah Hardman Ltd & Reduced (Capital Reduction £50,000 to £29,805)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'J 13/9617 (C5052609)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5052609',
  },
  hansard_1946_berry_hill_new_haden: {
    id: 'hansard_1946_berry_hill_new_haden',
    label:
      'House of Commons Hansard (16 Jul 1946, Vol. 425 col. 1032) — 1943 New Haden Colliery Miner Transfers to Berry Hill Colliery',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 July 1946, Vol. 425 col. 1032 (d0710460-778b-42a0-8c51-5cfbb3a74894)',
    url: 'https://hansard.parliament.uk/commons/1946-07-16/debates/d0710460-778b-42a0-8c51-5cfbb3a74894',
  },
  london_gazette_1952_berry_hill_39592: {
    id: 'london_gazette_1952_berry_hill_39592',
    label:
      'The London Gazette, Issue 39592 p. 3710 (8 Jul 1952 — Berry Hill Collieries Ltd Liquidation Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 39592, p. 3710 (8 Jul 1952)',
    url: 'https://www.thegazette.co.uk/London/issue/39592/page/3710',
  },
  london_gazette_1956_berry_hill_40787: {
    id: 'london_gazette_1956_berry_hill_40787',
    label:
      'The London Gazette, Supplement 40787 p. 3119 (25 May 1956 — Berry Hill Colliery Birthday Honours Citation)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement Issue 40787, p. 3119 (25 May 1956)',
    url: 'https://www.thegazette.co.uk/London/issue/40787/supplement/3119',
  },
  london_gazette_1965_berry_hill_43568: {
    id: 'london_gazette_1965_berry_hill_43568',
    label:
      'The London Gazette, Issue 43568 p. 1276 (5 Feb 1965 — NCB Area Surveying Office, Berry Hill Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 43568, p. 1276 (5 Feb 1965)',
    url: 'https://www.thegazette.co.uk/London/issue/43568/page/1276',
  },
  london_gazette_1969_berry_hill_44961: {
    id: 'london_gazette_1969_berry_hill_44961',
    label:
      'The London Gazette, Issue 44961 p. 10754 (24 Oct 1969 — HM Land Registry Notice: Berry Hill Brickworks)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44961, p. 10754 (24 Oct 1969)',
    url: 'https://www.thegazette.co.uk/London/issue/44961/page/10754',
  },
  london_gazette_1970_berry_hill_45024: {
    id: 'london_gazette_1970_berry_hill_45024',
    label:
      'The London Gazette, Issue 45024 p. 886 (22 Jan 1970 — HM Land Registry Notice: Berry Hill Brickworks)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 45024, p. 886 (22 Jan 1970)',
    url: 'https://www.thegazette.co.uk/London/issue/45024/page/886',
  },
  tna_coal34_74_berry_hill: {
    id: 'tna_coal34_74_berry_hill',
    label: 'TNA COAL 34/74 (1949–1952) — Berry Hill Collieries Ltd, West Midlands Division',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 34/74 (C329459)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C329459',
  },
  tna_coal34_1049_berry_hill: {
    id: 'tna_coal34_1049_berry_hill',
    label:
      'TNA COAL 34/1049 (1951) — Berry Hill Collieries Ltd, Stoke-on-Trent (North Staffordshire Annexe)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 34/1049 (C16987008)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16987008',
  },
  tna_coal35_85_berry_hill: {
    id: 'tna_coal35_85_berry_hill',
    label:
      'TNA COAL 35/85 (1946–1948) — Coal Industry Nationalisation Act s. 36(2)(b) Licence Application, Berry Hill',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 35/85 (C14506247)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14506247',
  },
  tna_coal38_944_berry_hill: {
    id: 'tna_coal38_944_berry_hill',
    label:
      'TNA COAL 38/944 (1947–1951) — Berry Hill Collieries Ltd Nationalisation File (Part 1 of 2)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 38/944 (C17597461)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17597461',
  },
  tna_coal77_558_berry_hill: {
    id: 'tna_coal77_558_berry_hill',
    label:
      'TNA COAL 77/558 (1942–1952) — Berry Hill Collieries Pithead Baths Management Committee (West Midlands)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 77/558 (C5844218)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5844218',
  },
  tna_coal77_559_berry_hill: {
    id: 'tna_coal77_559_berry_hill',
    label: 'TNA COAL 77/559 (1959–1962) — Berry Hill Colliery Closure (West Midlands)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 77/559 (C5844219)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5844219',
  },
  tna_coal80_95_berry_hill: {
    id: 'tna_coal80_95_berry_hill',
    label:
      'TNA COAL 80/95 (1962–1963) — Berry Hill Computer Centre, Stoke-on-Trent Photographic File',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/95 (C4720366)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4720366',
  },
  tna_coal80_96_berry_hill: {
    id: 'tna_coal80_96_berry_hill',
    label: 'TNA COAL 80/96 (1951–1956) — Berry Hill Colliery, Stoke-on-Trent Photographic File',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/96 (C4720367)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4720367',
  },
  tna_coal80_1292_berry_hill: {
    id: 'tna_coal80_1292_berry_hill',
    label:
      'TNA COAL 80/1292 (1977) — Berry Hill Archive Centre, Staffordshire Photographic Negatives',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/1292 (C4721562)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4721562',
  },
  tna_coal80_1293_berry_hill: {
    id: 'tna_coal80_1293_berry_hill',
    label: 'TNA COAL 80/1293 (1951) — Berry Hill Colliery, Staffordshire Photographic Negatives',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/1293 (C4721563)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4721563',
  },
  tna_bt31_4891_32518_bullers: {
    id: 'tna_bt31_4891_32518_bullers',
    label: 'TNA BT 31/4891/32518 (1890–1916) — Company No. 32518: Bullers Ltd Incorporation File',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/4891/32518 (C4824819)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4824819',
  },
  tna_bt34_726_32518_bullers: {
    id: 'tna_bt34_726_32518_bullers',
    label: "TNA BT 34/726/32518 (1890–1932) — Bullers Ltd Liquidator's Accounts on Dissolution",
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 34/726/32518 (C7074036)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7074036',
  },
  london_gazette_1900_bullers_27186: {
    id: 'london_gazette_1900_bullers_27186',
    label:
      'The London Gazette, Issue 27186 p. 2639 (24 Apr 1900 — Bullers Ltd Tipton Winding-Up Notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27186, p. 2639 (24 Apr 1900)',
    url: 'https://www.thegazette.co.uk/London/issue/27186/page/2639',
  },
  london_gazette_1969_bullers_44772: {
    id: 'london_gazette_1969_bullers_44772',
    label:
      'The London Gazette, Issue 44772 p. 856 (23 Jan 1969 — Leek New Road Traffic Order Naming Entrance to Bullers Ltd, Milton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44772, p. 856 (23 Jan 1969)',
    url: 'https://www.thegazette.co.uk/London/issue/44772/page/856',
  },
  tna_bt31_5856_41104_british_aluminium: {
    id: 'tna_bt31_5856_41104_british_aluminium',
    label:
      'TNA BT 31/5856/41104 (1894–1916) — Company No. 41104: British Aluminium Company Ltd Incorporation File',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/5856/41104 (C4831288)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4831288',
  },
  tna_j13_3628_british_aluminium: {
    id: 'tna_j13_3628_british_aluminium',
    label: 'TNA J 13/3628 (1904) — Chancery Division: British Aluminium Co Ltd & Reduced',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'J 13/3628 (C5046596)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5046596',
  },
  // Wave 32 — Workstream 4: Bucknall Hospital & Carmountside Primary Records & Photos
  tna_mh12_11499: {
    id: 'tna_mh12_11499',
    label:
      'TNA MH 12/11499 (1893–1896) — Sanitary Papers: Hanley, Stoke and Fenton Joint Hospital Board',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 12/11499 (C3286312)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286312',
  },
  tna_mh12_11508: {
    id: 'tna_mh12_11508',
    label:
      'TNA MH 12/11508 (1897–1900) — Sanitary Papers: Fenton Urban & Hanley, Stoke and Fenton Joint Hospital Board',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 12/11508 (C3286321)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286321',
  },
  tna_mh48_311: {
    id: 'tna_mh48_311',
    label:
      'TNA MH 48/311 (1904–1905) — Hanley, Stoke, Fenton and Longton Joint Hospital Board Disinfecting Station',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 48/311 (C1870568)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1870568',
  },
  tna_mh12_11200_343_carmountside: {
    id: 'tna_mh12_11200_343_carmountside',
    label:
      'TNA MH 12/11200/343 (13 Apr 1861) — Poor Law Letter from Burslem Overseer Attesting Carmountside Farming Locality',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 12/11200/343 (C14697022)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14697022',
  },
  tna_os69_10481_carmountside: {
    id: 'tna_os69_10481_carmountside',
    label:
      'TNA OS 69/10481 (1935–2008) — Ordnance Survey Triangulation Station SJ/95/T54 (Carmountside)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'OS 69/10481 (C13376888)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13376888',
  },
  hansard_1937_carmountside_school: {
    id: 'hansard_1937_carmountside_school',
    label:
      'House of Commons Hansard (9 Dec 1937 — Coal Bill Debate: £6,500 Coal-Subsidence Costs at Carmountside Senior School)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 09 December 1937 (58b7f5b0-e418-4db2-a991-5de3d63a3fb8)',
    url: 'https://hansard.parliament.uk/commons/1937-12-09/debates/58b7f5b0-e418-4db2-a991-5de3d63a3fb8/CoalBill',
  },
  bfa_eaw036100: {
    id: 'bfa_eaw036100',
    label:
      'Historic England / Britain from Above EAW036100 — Trent Sanitary Works & environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036100',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036100',
  },
  bfa_eaw036099: {
    id: 'bfa_eaw036099',
    label:
      'Historic England / Britain from Above EAW036099 — Trent Sanitary Works & Bucknall New Road environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036099',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036099',
  },
  bfa_eaw036096: {
    id: 'bfa_eaw036096',
    label:
      'Historic England / Britain from Above EAW036096 — Trent Sanitary Works & Caldon Canal environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036096',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036096',
  },
  bfa_eaw036104: {
    id: 'bfa_eaw036104',
    label:
      'Historic England / Britain from Above EAW036104 — Hanley Pottery & Bucknall New Road environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036104',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036104',
  },
  bfa_eaw036103: {
    id: 'bfa_eaw036103',
    label:
      'Historic England / Britain from Above EAW036103 — Hanley Pottery & environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036103',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036103',
  },
  bfa_eaw036102: {
    id: 'bfa_eaw036102',
    label:
      'Historic England / Britain from Above EAW036102 — Imperial Pottery & environs, Hanley (18 May 1951, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW036102',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036102',
  },
  bfa_eaw001875: {
    id: 'bfa_eaw001875',
    label:
      'Historic England / Britain from Above EAW001875 — Sneyd Colliery and Brick Works, Burslem, from the south (12 July 1946, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW001875',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001875',
  },
  bfa_eaw001882: {
    id: 'bfa_eaw001882',
    label:
      'Historic England / Britain from Above EAW001882 — Sneyd Colliery, Brick Works and surrounding area, Burslem (12 July 1946, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW001882',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001882',
  },
  bfa_eaw008522: {
    id: 'bfa_eaw008522',
    label:
      'Historic England / Britain from Above EAW008522 — Elder Earthenware Works and Greyhound Racing Track, Cobridge (22 July 1947, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW008522',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008522',
  },
  bfa_eaw013143: {
    id: 'bfa_eaw013143',
    label:
      'Historic England / Britain from Above EAW013143 — Stoke-on-Trent railway station and the Potteries, Hartshill (4 February 1948, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EAW013143',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013143',
  },
  bfa_epw053359: {
    id: 'bfa_epw053359',
    label:
      'Historic England / Britain from Above EPW053359 — Pottery works around Broom Street and residential area, Northwood (30 May 1937, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW053359',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053359',
  },
  bfa_epw053356: {
    id: 'bfa_epw053356',
    label:
      'Historic England / Britain from Above EPW053356 — Fountain Square, Upper Market Square and environs, Hanley (30 May 1937, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW053356',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053356',
  },
  bfa_epw053355: {
    id: 'bfa_epw053355',
    label:
      'Historic England / Britain from Above EPW053355 — Port Vale Football Ground and surroundings, Hanley (30 May 1937, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW053355',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053355',
  },
  bfa_epw042665: {
    id: 'bfa_epw042665',
    label:
      'Historic England / Britain from Above EPW042665 — Westwood and New Mills (Flint and Stone), Hanley (August 1933, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW042665',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042665',
  },
  bfa_epw042670: {
    id: 'bfa_epw042670',
    label:
      'Historic England / Britain from Above EPW042670 — Stoke-on-Trent Corporation Electricity Works and flint mills beside the Caldon Canal, Hanley (August 1933, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW042670',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042670',
  },
  bfa_epw042668: {
    id: 'bfa_epw042668',
    label:
      'Historic England / Britain from Above EPW042668 — Central Mill (Flint and Stone), Hanley (August 1933, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW042668',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042668',
  },
  bfa_epw027585: {
    id: 'bfa_epw027585',
    label:
      'Historic England / Britain from Above EPW027585 — Market Square, Fountain Square and Lloyds Bank, Hanley (18 June 1929, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW027585',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW027585',
  },
  bfa_epw036111: {
    id: 'bfa_epw036111',
    label:
      'Historic England / Britain from Above EPW036111 — Hanley Park and environs from the south-west (July 1931, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW036111',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036111',
  },
  bfa_epw028008: {
    id: 'bfa_epw028008',
    label:
      'Historic England / Britain from Above EPW028008 — Hanley Park, Shelton (July 1929, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW028008',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028008',
  },
  bfa_epw058276: {
    id: 'bfa_epw058276',
    label:
      'Historic England / Britain from Above EPW058276 — Howard Pottery, Caldon Canal and Cauldon Place Manufactory, Shelton (22 July 1938, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW058276',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058276',
  },
  bfa_epw058281: {
    id: 'bfa_epw058281',
    label:
      'Historic England / Britain from Above EPW058281 — Howard Pottery, Caldon Canal and environs, Shelton (22 July 1938, Aerofilms)',
    repository: 'Historic England Archive (Britain from Above / Aerofilms Collection)',
    sourceTier: 'official',
    archiveRef: 'EPW058281',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058281',
  },
  // Wave 38 — Potteries Loop Line, NSR, Caldon Canal, Heritage & Trent Terrace listings
  tna_coal74_1309_hanley_deep: {
    id: 'tna_coal74_1309_hanley_deep',
    label:
      'The National Archives, Kew — COAL 74/1309: Hanley Deep Colliery — National Coal Board records (1970)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 74/1309 (TNA Discovery C5822668)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5822668',
  },
  tna_coal80_1551_hanley_deep: {
    id: 'tna_coal80_1551_hanley_deep',
    label:
      'The National Archives, Kew — COAL 80/1551: Hanley Deep Colliery — NCB photographic / technical record (1951)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/1551 (TNA Discovery C4721820)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4721820',
  },
  tna_coal80_890_11_hanley_deep: {
    id: 'tna_coal80_890_11_hanley_deep',
    label:
      'The National Archives, Kew — COAL 80/890/11: Hanley Deep Pit — NCB file part 11 ([1940])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/890/11 (TNA Discovery C10716164)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10716164',
  },
  tna_coal80_890_12_hanley_deep: {
    id: 'tna_coal80_890_12_hanley_deep',
    label:
      'The National Archives, Kew — COAL 80/890/12: Hanley Deep Pit — NCB file part 12 ([1940])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 80/890/12 (TNA Discovery C10716165)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10716165',
  },
  tna_dl43_30_5_hanley_deep: {
    id: 'tna_dl43_30_5_hanley_deep',
    label:
      'The National Archives, Kew — DL 43/30/5: Duchy of Lancaster — Hanley / Shelton mining & estate survey (1844 Jan 1 - 1855 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'DL 43/30/5 (TNA Discovery C17722005)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17722005',
  },
  tna_dl25_3761_shelton_coal: {
    id: 'tna_dl25_3761_shelton_coal',
    label:
      'The National Archives, Kew — DL 25/3761: Duchy of Lancaster — Shelton coal & land deed (1898 Jan 1 - 1898 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'DL 25/3761 (TNA Discovery C17376761)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17376761',
  },
  tna_coal34_2226_shelton_deep: {
    id: 'tna_coal34_2226_shelton_deep',
    label:
      'The National Archives, Kew — COAL 34/2226: Shelton / Hanley Deep Colliery — NCB operational file (1949 Dec 01 - 1952 Feb 29)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 34/2226 (TNA Discovery C17018139)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17018139',
  },
  tna_powe8_1087_sneyd_1942: {
    id: 'tna_powe8_1087_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1087: Sneyd Colliery explosion (1 Jan 1942) — preliminary accident report & condolence letters (1942 Jan 01-1942 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1087 (TNA Discovery C6036294)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036294',
  },
  tna_powe8_1088_sneyd_1942: {
    id: 'tna_powe8_1088_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1088: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1942 Jan 01-1942 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1088 (TNA Discovery C6036295)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036295',
  },
  tna_powe8_1089_sneyd_1942: {
    id: 'tna_powe8_1089_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1089: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1942 Jan 01-1942 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1089 (TNA Discovery C6036296)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036296',
  },
  tna_powe8_1090_sneyd_1942: {
    id: 'tna_powe8_1090_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1090: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1942 Jan 03-1943 Jan 23)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1090 (TNA Discovery C6036297)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036297',
  },
  tna_powe8_1091_sneyd_1942: {
    id: 'tna_powe8_1091_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1091: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1942 Jan 01-1942 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1091 (TNA Discovery C6036298)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036298',
  },
  tna_powe8_1092_sneyd_1942: {
    id: 'tna_powe8_1092_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1092: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1942 Jun 16-1943 Jan 28)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1092 (TNA Discovery C6036299)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036299',
  },
  tna_powe8_1093_sneyd_1942: {
    id: 'tna_powe8_1093_sneyd_1942',
    label:
      'The National Archives, Kew — POWE 8/1093: Sneyd Colliery explosion (1 Jan 1942) — Mines Department inquiry file (1943 Jan 01-1943 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1093 (TNA Discovery C6036300)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036300',
  },
  tna_ast7_586_sneyd_1942: {
    id: 'tna_ast7_586_sneyd_1942',
    label:
      'The National Archives, Kew — AST 7/586: Sneyd Colliery disaster relief & assistance file (1942) (1942)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'AST 7/586 (TNA Discovery C1834345)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1834345',
  },
  tna_bt31_2902_16126_sneyd: {
    id: 'tna_bt31_2902_16126_sneyd',
    label:
      'The National Archives, Kew — BT 31/2902/16126: Sneyd Colliery & Brickworks Co. Ltd. — Board of Trade company file (1881-[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/2902/16126 (TNA Discovery C4811678)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4811678',
  },
  tna_bt31_13930_122973_botteslow: {
    id: 'tna_bt31_13930_122973_botteslow',
    label:
      'The National Archives, Kew — BT 31/13930/122973: Botteslow Mill Company Ltd. — Board of Trade company file (1912-[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/13930/122973 (TNA Discovery C4889212)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4889212',
  },
  tna_hlg126_1328_corridor_mill: {
    id: 'tna_hlg126_1328_corridor_mill',
    label:
      'The National Archives, Kew — HLG 126/1328: Ministry of Housing & Local Government — corridor mill / land file (1967-1970)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 126/1328 (TNA Discovery C1363100)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1363100',
  },
  london_gazette_34192_hanley_deep_1935: {
    id: 'london_gazette_34192_hanley_deep_1935',
    label:
      'The London Gazette, Issue 34192, p. 5409 (23 August 1935) — Hanley Deep Colliery Edward Medal Citation',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34192, p. 5409 (23 August 1935)',
    url: 'https://www.thegazette.co.uk/London/issue/34192/page/5409',
    accessNote:
      'Official Edward Medal gallantry citation following a roof fall at Hanley Deep Colliery.',
  },
  london_gazette_37412_sneyd_bem_1945: {
    id: 'london_gazette_37412_sneyd_bem_1945',
    label:
      'The London Gazette, Supplement 37412, p. 323 (28 December 1945) — British Empire Medal for Sneyd Collieries Repairer John Edmunds',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 37412, p. 323 (28 December 1945)',
    url: 'https://www.thegazette.co.uk/London/issue/37412/supplement/323',
  },
  london_gazette_29171_botteslow_mill_1915: {
    id: 'london_gazette_29171_botteslow_mill_1915',
    label:
      'The London Gazette, Issue 29171, p. 5020 (25 May 1915) — Botteslow Mill Company Ltd. Dissolution Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29171, p. 5020 (25 May 1915)',
    url: 'https://www.thegazette.co.uk/London/issue/29171/page/5020',
  },
  london_gazette_44710_bucknall_mill_1968: {
    id: 'london_gazette_44710_bucknall_mill_1968',
    label:
      'The London Gazette, Issue 44710, p. 11868 (5 November 1968) — HM Land Registry Notice for Bucknall Mill, Ruxley Road',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44710, p. 11868 (5 November 1968)',
    url: 'https://www.thegazette.co.uk/London/issue/44710/page/11868',
  },
  hansard_1925_03_31_sneyd_rates: {
    id: 'hansard_1925_03_31_sneyd_rates',
    label:
      'UK Parliament Hansard — House of Commons (31 March 1925): Chatterley Whitfield and Sneyd Collieries (Rates)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 March 1925 — Chatterley Whitfield and Sneyd Collieries (Rates)',
    url: 'https://hansard.parliament.uk/Commons/1925-03-31/debates/d73f8e4d-d79b-4390-bd52-febe92cb0555/ChatterlyWhitfieldAndSneydCollieriesRates',
  },
  hansard_1942_01_08_sneyd_explosion: {
    id: 'hansard_1942_01_08_sneyd_explosion',
    label:
      'UK Parliament Hansard — House of Commons (8 January 1942): Mine Accidents, Burslem and Leigh (Sneyd Colliery Explosion)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 8 January 1942 — Mine Accidents, Burslem and Leigh (Sneyd Colliery Explosion)',
    url: 'https://hansard.parliament.uk/Commons/1942-01-08/debates/a4ca9926-3444-40f4-999c-e8281ecbf550/MineAccidentsBurslemAndLeigh',
  },
  hansard_1942_02_17_sneyd_inquiry: {
    id: 'hansard_1942_02_17_sneyd_inquiry',
    label:
      'UK Parliament Hansard — House of Commons (17 February 1942): Colliery Explosions (Inquiry and Reports — Sneyd Colliery)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 17 February 1942 — Colliery Explosions (Inquiry and Reports — Sneyd Colliery)',
    url: 'https://hansard.parliament.uk/Commons/1942-02-17/debates/73295bec-86dd-4234-9ca4-1a86ed1bfd9d/CollieryExplosionsInquiryAndReports',
  },
  hansard_1942_03_17_coal_situation: {
    id: 'hansard_1942_03_17_coal_situation',
    label:
      'UK Parliament Hansard — House of Commons (17 March 1942): Coal Situation (Sneyd Colliery Disaster)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 17 March 1942 — Coal Situation (Sneyd Colliery Disaster)',
    url: 'https://hansard.parliament.uk/Commons/1942-03-17/debates/d96c8d49-ed70-4795-9d1f-3e520b971d73/CoalSituation',
  },
  hansard_1942_10_15_sneyd_accidents: {
    id: 'hansard_1942_10_15_sneyd_accidents',
    label:
      'UK Parliament Hansard — House of Commons (15 October 1942): Coal Mines (Accidents — Sneyd Colliery Inquiry Report)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 October 1942 — Coal Mines (Accidents — Sneyd Colliery Inquiry Report)',
    url: 'https://hansard.parliament.uk/Commons/1942-10-15/debates/40d80202-3917-4be3-9fce-d1b7ffebbc09/CoalMinesAccidents',
  },
  hansard_1948_11_15_shelton_steel: {
    id: 'hansard_1948_11_15_shelton_steel',
    label:
      'UK Parliament Hansard — House of Commons (15 November 1948): Steel Companies (Subsidiaries — Shelton Iron, Steel & Coal Co. Ltd.)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 15 November 1948 — Steel Companies (Subsidiaries — Shelton Iron, Steel & Coal Co. Ltd.)',
    url: 'https://hansard.parliament.uk/Commons/1948-11-15/debates/b93a45d4-3a06-4b06-80ae-f429d35c526e/SteelCompaniesSubsidiaries',
  },
  hansard_2025_07_17_sneyd_memorial: {
    id: 'hansard_2025_07_17_sneyd_memorial',
    label:
      'UK Parliament Hansard — House of Commons (17 July 2025): Business of the House (Sneyd Colliery Disaster Remembrance)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 17 July 2025 — Business of the House (Sneyd Colliery Disaster Remembrance)',
    url: 'https://hansard.parliament.uk/Commons/2025-07-17/debates/99911FD4-617A-407A-BA82-8DF8F1D54E9D/BusinessoftheHouse',
  },
  hansard_1957_03_05_gas_liquor_trent: {
    id: 'hansard_1957_03_05_gas_liquor_trent',
    label:
      'UK Parliament Hansard — House of Commons (5 March 1957): Gas Liquor (Treatment) — Hanley Sewage Works & River Trent Pollution',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 5 March 1957 — Gas Liquor (Treatment) — Hanley Sewage Works & River Trent Pollution',
    url: 'https://hansard.parliament.uk/Commons/1957-03-05/debates/fb0e45be-1343-4bc9-ba23-133b4b774348/GasLiquorTreatment',
  },
  hansard_1957_04_18_stoke_housing: {
    id: 'hansard_1957_04_18_stoke_housing',
    label: 'UK Parliament Hansard — House of Commons (18 April 1957): Housing, Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 April 1957 — Housing, Stoke-on-Trent',
    url: 'https://hansard.parliament.uk/Commons/1957-04-18/debates/acbc4bfc-4289-4b65-8771-bde54debdf92/HousingStokeOnTrent',
  },
  hansard_1958_12_16_stoke_subsidence: {
    id: 'hansard_1958_12_16_stoke_subsidence',
    label:
      'UK Parliament Hansard — House of Commons (16 December 1958): Land Subsidence, Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 December 1958 — Land Subsidence, Stoke-on-Trent',
    url: 'https://hansard.parliament.uk/Commons/1958-12-16/debates/b3afb0b2-eb97-48b4-8d54-2cd225828b24/LandSubsidenceStokeOnTrent',
  },
  hansard_1959_01_21_ubberley_post_office: {
    id: 'hansard_1959_01_21_ubberley_post_office',
    label:
      'UK Parliament Hansard — House of Commons (21 January 1959): Offices, Stoke-on-Trent (Temporary Sub-Post Office at Ubberley)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 21 January 1959 — Offices, Stoke-on-Trent (Temporary Sub-Post Office at Ubberley)',
    url: 'https://hansard.parliament.uk/Commons/1959-01-21/debates/a42c1067-7659-4d0f-903d-30a3f75d5865/OfficesStokeOnTrent',
  },
  hansard_1962_07_19_clean_air_act: {
    id: 'hansard_1962_07_19_clean_air_act',
    label:
      'UK Parliament Hansard — House of Commons (19 July 1962): Clean Air Act (Stoke-on-Trent Smoke Control Orders)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 July 1962 — Clean Air Act (Stoke-on-Trent Smoke Control Orders)',
    url: 'https://hansard.parliament.uk/Commons/1962-07-19/debates/8408740a-f1e4-425e-9a8d-cd09e852349a/CleanAirAct',
  },
  hansard_2020_01_23_north_staffs_transport: {
    id: 'hansard_2020_01_23_north_staffs_transport',
    label:
      'UK Parliament Hansard — House of Commons (23 January 2020): Public Transport: North Staffordshire (Hanley Park & Stoke Corridor)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 23 January 2020 — Public Transport: North Staffordshire (Hanley Park & Stoke Corridor)',
    url: 'https://hansard.parliament.uk/Commons/2020-01-23/debates/52E01B50-00FE-4FDA-9950-AB69B5D45019/PublicTransportNorthStaffordshire',
  },
  hansard_2023_09_13_heritage_conservation: {
    id: 'hansard_2023_09_13_heritage_conservation',
    label:
      'UK Parliament Hansard — House of Commons (13 September 2023): High Street Heritage and Conservation Areas (Hanley Park Restoration)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 13 September 2023 — High Street Heritage and Conservation Areas (Hanley Park Restoration)',
    url: 'https://hansard.parliament.uk/Commons/2023-09-13/debates/FC6C06DE-1A22-47DD-8696-F6A1457F617D/HighStreetHeritageandConservationAreas',
  },
  tna_mh13_84_53_hanley_burial: {
    id: 'tna_mh13_84_53_hanley_burial',
    label:
      'The National Archives, Kew — MH 13/84/53: General Board of Health — Hanley burial & sanitary correspondence (1853 June 15)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/53 (TNA Discovery C16291973)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291973',
  },
  tna_mh13_84_218_hanley_burial: {
    id: 'tna_mh13_84_218_hanley_burial',
    label:
      'The National Archives, Kew — MH 13/84/218: General Board of Health — Hanley burial & churchyard closure (1862 June 5)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/218 (TNA Discovery C16292138)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292138',
  },
  tna_mh13_84_179_hanley_sanitary: {
    id: 'tna_mh13_84_179_hanley_sanitary',
    label:
      'The National Archives, Kew — MH 13/84/179: General Board of Health — Hanley municipal sanitation (1859 Dec 29)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/179 (TNA Discovery C16292099)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292099',
  },
  tna_mh13_84_180_hanley_sanitary: {
    id: 'tna_mh13_84_180_hanley_sanitary',
    label:
      'The National Archives, Kew — MH 13/84/180: General Board of Health — Hanley sewerage & drainage (1860 Feb 11)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/180 (TNA Discovery C16292100)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292100',
  },
  tna_mh13_189_78_hanley_sewage: {
    id: 'tna_mh13_189_78_hanley_sewage',
    label:
      'The National Archives, Kew — MH 13/189/78: Local Government Act Office — Hanley sewerage works (1858 Dec 10)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/189/78 (TNA Discovery C16227895)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16227895',
  },
  tna_mh13_189_92_hanley_sewage: {
    id: 'tna_mh13_189_92_hanley_sewage',
    label:
      'The National Archives, Kew — MH 13/189/92: Local Government Act Office — Hanley municipal works ([1862 Mar])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/189/92 (TNA Discovery C16227909)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16227909',
  },
  tna_hlg6_853_hanley_utilities: {
    id: 'tna_hlg6_853_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/853: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/853) (1911-1914)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/853 (TNA Discovery C3207842)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207842',
  },
  tna_hlg6_854_hanley_utilities: {
    id: 'tna_hlg6_854_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/854: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/854) (1899-1905)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/854 (TNA Discovery C3207843)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207843',
  },
  tna_hlg6_855_hanley_utilities: {
    id: 'tna_hlg6_855_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/855: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/855) (1892-1900)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/855 (TNA Discovery C3207844)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207844',
  },
  tna_hlg6_856_hanley_utilities: {
    id: 'tna_hlg6_856_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/856: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/856) (1901-1909)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/856 (TNA Discovery C3207845)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207845',
  },
  tna_hlg6_857_hanley_utilities: {
    id: 'tna_hlg6_857_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/857: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/857) (1901-1910)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/857 (TNA Discovery C3207846)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207846',
  },
  tna_hlg6_858_hanley_utilities: {
    id: 'tna_hlg6_858_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/858: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/858) (1901-1908)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/858 (TNA Discovery C3207847)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207847',
  },
  tna_hlg6_859_hanley_utilities: {
    id: 'tna_hlg6_859_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/859: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/859) (1901-1909)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/859 (TNA Discovery C3207848)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207848',
  },
  tna_hlg6_860_hanley_utilities: {
    id: 'tna_hlg6_860_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/860: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/860) (1890-1903)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/860 (TNA Discovery C3207849)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207849',
  },
  tna_hlg6_861_hanley_utilities: {
    id: 'tna_hlg6_861_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/861: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/861) (1894-1899)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/861 (TNA Discovery C3207850)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207850',
  },
  tna_hlg6_862_hanley_utilities: {
    id: 'tna_hlg6_862_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 6/862: Ministry of Health — Hanley municipal cemetery / sewerage plan (HLG 6/862) (1879-1915)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/862 (TNA Discovery C3207851)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207851',
  },
  tna_hlg1_742_hanley_cemetery: {
    id: 'tna_hlg1_742_hanley_cemetery',
    label:
      'The National Archives, Kew — HLG 1/742: Local Government Board — Hanley Municipal Cemetery file (1901-1919)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 1/742 (TNA Discovery C2714510)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2714510',
  },
  tna_hlg23_2_hanley_sewage: {
    id: 'tna_hlg23_2_hanley_sewage',
    label:
      'The National Archives, Kew — HLG 23/2: Ministry of Health — Hanley sewerage & local loans (8 Mar 1923)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 23/2 (TNA Discovery C4033813)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4033813',
  },
  tna_hlg23_114_hanley_sewage: {
    id: 'tna_hlg23_114_hanley_sewage',
    label:
      'The National Archives, Kew — HLG 23/114: Ministry of Health — Hanley sewage disposal works (17 July 1924)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 23/114 (TNA Discovery C4033925)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4033925',
  },
  tna_hlg50_751_hanley_sewage: {
    id: 'tna_hlg50_751_hanley_sewage',
    label:
      'The National Archives, Kew — HLG 50/751: Ministry of Health — Hanley sewerage & River Trent effluent (1927-1928)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 50/751 (TNA Discovery C5002860)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5002860',
  },
  tna_hlg127_55_hanley_utilities: {
    id: 'tna_hlg127_55_hanley_utilities',
    label:
      'The National Archives, Kew — HLG 127/55: Ministry of Housing & Local Government — Stoke-on-Trent utilities (1957-1963)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 127/55 (TNA Discovery C3547405)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3547405',
  },
  tna_powe12_135_hanley_electricity: {
    id: 'tna_powe12_135_hanley_electricity',
    label:
      'The National Archives, Kew — POWE 12/135: Board of Trade / Ministry of Power — Hanley Electric Lighting Order (1927)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 12/135 (TNA Discovery C3325487)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325487',
  },
  tna_bt31_4805_31832_hanley_utility: {
    id: 'tna_bt31_4805_31832_hanley_utility',
    label:
      'The National Archives, Kew — BT 31/4805/31832: Hanley utility company file (Board of Trade) (1890-[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/4805/31832 (TNA Discovery C4824284)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4824284',
  },
  tna_bt31_5093_34286_hanley_utility: {
    id: 'tna_bt31_5093_34286_hanley_utility',
    label:
      'The National Archives, Kew — BT 31/5093/34286: Hanley utility company file (Board of Trade) (1891-[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/5093/34286 (TNA Discovery C4826158)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4826158',
  },
  tna_yhl_po_pb_1891_hanley_electric: {
    id: 'tna_yhl_po_pb_1891_hanley_electric',
    label:
      'Parliamentary Archives — YHL/PO/PB/1/1891/54and55V1n53: Hanley Electric Lighting Provisional Order Confirmation Act 1891 (54 & 55 Vict. c. liii) (1891)',
    repository: 'Parliamentary Archives',
    sourceTier: 'primary',
    archiveRef:
      'YHL/PO/PB/1/1891/54and55V1n53 (TNA Discovery a8ec6764-e933-4a5d-a9dc-d7665e5b0c2b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a8ec6764-e933-4a5d-a9dc-d7665e5b0c2b',
  },
  london_gazette_21998_st_marks_burial_1857: {
    id: 'london_gazette_21998_st_marks_burial_1857',
    label:
      "The London Gazette, Issue 21998, p. 1620 (8 May 1857) — St Mark's Shelton burial ground regulations",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21998, p. 1620 (8 May 1857)',
    url: 'https://www.thegazette.co.uk/London/issue/21998/page/1620',
  },
  london_gazette_22126_hanley_burial_board_1858: {
    id: 'london_gazette_22126_hanley_burial_board_1858',
    label:
      'The London Gazette, Supplement 22126, p. 1843 (10 April 1858) — Order in Council vesting Burial Board powers in Hanley Borough Council',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 22126, p. 1843 (10 April 1858)',
    url: 'https://www.thegazette.co.uk/London/issue/22126/page/1843',
  },
  london_gazette_22913_hanley_gas_1864: {
    id: 'london_gazette_22913_hanley_gas_1864',
    label:
      'The London Gazette, Issue 22913, p. 5506 (18 November 1864) — Hanley Gas Consumers Company Bill covering Hanley, Norton-in-the-Moors and Bucknall township',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22913, p. 5506 (18 November 1864)',
    url: 'https://www.thegazette.co.uk/London/issue/22913/page/5506',
  },
  london_gazette_22928_churchyard_closures_1865: {
    id: 'london_gazette_22928_churchyard_closures_1865',
    label:
      'The London Gazette, Issue 22928, p. 127 (10 January 1865) — Order in Council closing overcrowded Hanley and Shelton churchyards from 31 December 1866',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22928, p. 127 (10 January 1865)',
    url: 'https://www.thegazette.co.uk/London/issue/22928/page/127',
  },
  london_gazette_26109_hanley_electric_1890: {
    id: 'london_gazette_26109_hanley_electric_1890',
    label:
      'The London Gazette, Issue 26109, p. 6485 (25 November 1890) — Hanley Electric Lighting Provisional Order naming Cemetery Road',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26109, p. 6485 (25 November 1890)',
    url: 'https://www.thegazette.co.uk/London/issue/26109/page/6485',
  },
  london_gazette_33148_sewage_effluent_1926: {
    id: 'london_gazette_33148_sewage_effluent_1926',
    label:
      'The London Gazette, Issue 33148, p. 2439 (6 April 1926) — Stoke-on-Trent Corporation sewage effluent supply & Leek Road works',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33148, p. 2439 (6 April 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33148/page/2439',
  },
  nhle_1001328_hanley_park: {
    id: 'nhle_1001328_hanley_park',
    label:
      'Historic England NHLE 1001328 — Hanley Park (Grade II* Registered Park and Garden, designed by Thomas H. Mawson, opened 1897)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1001328 (Grade II* Registered Park and Garden)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1001328',
    accessNote:
      'Grade II* Registered Park and Garden protecting Hanley Park including its Pavilion, Boathouse, Bandstand, and Caldon Canal bridges.',
  },
  nhle_1220134_st_mark_shelton: {
    id: 'nhle_1220134_st_mark_shelton',
    label: 'Historic England NHLE 1220134 — Church of St Mark, Shelton (Grade II Listed Building)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1220134 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1220134',
  },
  nhle_1220184_hanley_cemetery_chapels: {
    id: 'nhle_1220184_hanley_cemetery_chapels',
    label: 'Historic England NHLE 1220184 — Hanley Cemetery Chapels (Grade II Listed Building)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1220184 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1220184',
    accessNote: 'Primary NHLE listing cross-referenced by Hanley Municipal Cemetery records.',
  },
  nhle_1195844_hanley_cemetery_south_lodge: {
    id: 'nhle_1195844_hanley_cemetery_south_lodge',
    label:
      'Historic England NHLE 1195844 — Hanley Cemetery Lodge (South) (Grade II Listed Building)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195844 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195844',
  },
  nhle_1290460_hanley_cemetery_north_lodge: {
    id: 'nhle_1290460_hanley_cemetery_north_lodge',
    label:
      'Historic England NHLE 1290460 — Hanley Cemetery Lodge (North) (Grade II Listed Building)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1290460 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1290460',
  },
  tna_wdb86_9_27_mawson_hanley_park: {
    id: 'tna_wdb86_9_27_mawson_hanley_park',
    label:
      'Cumbria Archive Centre, Kendal — WDB 86/9/27: Thomas H. Mawson & Son — Hanley Park design photograph (Not dated)',
    repository: 'Cumbria Archive Centre, Kendal',
    sourceTier: 'primary',
    archiveRef: 'WDB 86/9/27 (TNA Discovery 01d48717-efac-4640-a300-efd96f23a67a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/01d48717-efac-4640-a300-efd96f23a67a',
  },
  tna_hlg6_852_hanley_park: {
    id: 'tna_hlg6_852_hanley_park',
    label:
      'The National Archives, Kew — HLG 6/852: Ministry of Health — Hanley Park municipal plans (1892–1910) (1892-1910)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 6/852 (TNA Discovery C3207841)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3207841',
  },
  tna_ed32_745_hanley_park: {
    id: 'tna_ed32_745_hanley_park',
    label:
      'The National Archives, Kew — ED 32/745: Board of Education — Hanley Park / Shelton school & site file (1922–1927) (1922 - 1927)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 32/745 (TNA Discovery C3766117)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3766117',
  },
  tna_pc10430_hanley_park: {
    id: 'tna_pc10430_hanley_park',
    label:
      'Historic England Archive — PC10430: Historic England Archive — Hanley Park historic view (1900–1910) (01 Jan 1900 - 15 Aug 1910)',
    repository: 'Historic England Archive',
    sourceTier: 'primary',
    archiveRef: 'PC10430 (TNA Discovery 82ed57ae-fa78-452d-b223-4317e94692dd)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/82ed57ae-fa78-452d-b223-4317e94692dd',
  },
  tna_ece11_7_55_8_all_saints_hanley: {
    id: 'tna_ece11_7_55_8_all_saints_hanley',
    label:
      'Lambeth Palace Library — ECE/11/7/55/8: Ecclesiastical Commissioners — All Saints Hanley church file (1913)',
    repository: 'Lambeth Palace Library',
    sourceTier: 'primary',
    archiveRef: 'ECE/11/7/55/8 (TNA Discovery 938f37e7-24be-4180-af1c-5d0a7d0ce9fe)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/938f37e7-24be-4180-af1c-5d0a7d0ce9fe',
  },
  tna_cc_of_cb11884_all_saints_hanley: {
    id: 'tna_cc_of_cb11884_all_saints_hanley',
    label:
      'Lambeth Palace Library — CC/OF/CB/CB11884: Church Commissioners — All Saints Hanley benefice & site (n.d.)',
    repository: 'Lambeth Palace Library',
    sourceTier: 'primary',
    archiveRef: 'CC/OF/CB/CB11884 (TNA Discovery 6246b314-4b06-4b3c-b8de-26bd378fc8b1)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/6246b314-4b06-4b3c-b8de-26bd378fc8b1',
  },
  tna_cc_of_cb12880_all_saints_hanley: {
    id: 'tna_cc_of_cb12880_all_saints_hanley',
    label:
      'Lambeth Palace Library — CC/OF/CB/CB12880: Church Commissioners — All Saints Hanley endowment file (1914)',
    repository: 'Lambeth Palace Library',
    sourceTier: 'primary',
    archiveRef: 'CC/OF/CB/CB12880 (TNA Discovery d36db6fb-18da-4f4e-9325-ea397e95b164)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d36db6fb-18da-4f4e-9325-ea397e95b164',
  },
  london_gazette_22753_joiners_sq_patent_1863: {
    id: 'london_gazette_22753_joiners_sq_patent_1863',
    label:
      'The London Gazette, Issue 22753, p. 3520 (14 July 1863) — Joiners Square ceramic patent notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22753, p. 3520 (14 July 1863)',
    url: 'https://www.thegazette.co.uk/London/issue/22753/page/3520',
  },
  london_gazette_28733_all_saints_1913: {
    id: 'london_gazette_28733_all_saints_1913',
    label:
      'The London Gazette, Issue 28733, p. 4638 (1 July 1913) — All Saints Hanley ecclesiastical appointment',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28733, p. 4638 (1 July 1913)',
    url: 'https://www.thegazette.co.uk/London/issue/28733/page/4638',
  },
  london_gazette_28987_all_saints_1914: {
    id: 'london_gazette_28987_all_saints_1914',
    label:
      'The London Gazette, Issue 28987, p. 10006 (27 November 1914) — All Saints Hanley ecclesiastical endowment',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28987, p. 10006 (27 November 1914)',
    url: 'https://www.thegazette.co.uk/London/issue/28987/page/10006',
  },
  london_gazette_29162_all_saints_1915: {
    id: 'london_gazette_29162_all_saints_1915',
    label:
      'The London Gazette, Issue 29162, p. 4678 (14 May 1915) — All Saints Hanley benefice grant',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29162, p. 4678 (14 May 1915)',
    url: 'https://www.thegazette.co.uk/London/issue/29162/page/4678',
  },
  london_gazette_29578_all_saints_1916: {
    id: 'london_gazette_29578_all_saints_1916',
    label:
      'The London Gazette, Issue 29578, p. 4723 (12 May 1916) — All Saints Hanley ecclesiastical grant',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29578, p. 4723 (12 May 1916)',
    url: 'https://www.thegazette.co.uk/London/issue/29578/page/4723',
  },
  london_gazette_44975_hanley_park_gas_1969: {
    id: 'london_gazette_44975_hanley_park_gas_1969',
    label:
      'The London Gazette, Issue 44975, p. 11681 (28 November 1969) — Hanley Park gas governor station statutory notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44975, p. 11681 (28 November 1969)',
    url: 'https://www.thegazette.co.uk/London/issue/44975/page/11681',
  },
  london_gazette_48195_pastoral_measure_1980: {
    id: 'london_gazette_48195_pastoral_measure_1980',
    label:
      'The London Gazette, Issue 48195, p. 7642 (27 May 1980) — Pastoral Measure 1968 Order altering All Saints Hanley and Bucknall-cum-Bagnall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48195, p. 7642 (27 May 1980)',
    url: 'https://www.thegazette.co.uk/London/issue/48195/page/7642',
  },
  tna_hlg55_58_stoke_air_pollution_1950: {
    id: 'tna_hlg55_58_stoke_air_pollution_1950',
    label:
      'The National Archives, Kew — HLG 55/58: Correspondence with Aneurin Bevan MP on atmospheric pollution in Stoke-on-Trent (1950) (1950)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 55/58 (TNA Discovery C3728331)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3728331',
  },
  tna_hlg23_29056_ubberley_housing_1951: {
    id: 'tna_hlg23_29056_ubberley_housing_1951',
    label:
      'The National Archives, Kew — HLG 23/29056: Ubberley Road Housing Confirmation Order (1951) (1951)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 23/29056 (TNA Discovery C6054176)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6054176',
  },
  tna_nsc62_56_joiners_sq_po_1966: {
    id: 'tna_nsc62_56_joiners_sq_po_1966',
    label:
      'The National Archives, Kew — NSC 62/56: Joiners Square Post Office artwork & National Savings file (1966) (1966 Jan 01 - 1966 Dec 31)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'NSC 62/56 (TNA Discovery C13375313)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13375313',
  },
  tna_hlg111_3318_milton_rd_cpo_1954: {
    id: 'tna_hlg111_3318_milton_rd_cpo_1954',
    label:
      'The National Archives, Kew — HLG 111/3318: Milton Road, Sneyd Green Compulsory Purchase Order (1954) (1954 Feb 23)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 111/3318 (TNA Discovery C3971525)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3971525',
  },
  tna_maf48_807_birches_head_allotments: {
    id: 'tna_maf48_807_birches_head_allotments',
    label:
      'The National Archives, Kew — MAF 48/807: Birches Head allotments Compulsory Purchase Order (1959–1966) (1960-1962)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MAF 48/807 (TNA Discovery C3057711)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3057711',
  },
  tna_maf48_847_birches_head_allotments: {
    id: 'tna_maf48_847_birches_head_allotments',
    label:
      'The National Archives, Kew — MAF 48/847: Birches Head allotments land file (1959–1966) (1963-1966)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MAF 48/847 (TNA Discovery C3057751)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3057751',
  },
  tna_ed69_616_corridor_school: {
    id: 'tna_ed69_616_corridor_school',
    label:
      'The National Archives, Kew — ED 69/616: Ministry of Education — post-war corridor school file (1957 - 1961)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 69/616 (TNA Discovery C1792263)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1792263',
  },
  tna_ed69_627_corridor_school: {
    id: 'tna_ed69_627_corridor_school',
    label:
      'The National Archives, Kew — ED 69/627: Ministry of Education — post-war corridor school file (1957 - 1961)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 69/627 (TNA Discovery C1792274)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1792274',
  },
  tna_ed161_13192_corridor_school: {
    id: 'tna_ed161_13192_corridor_school',
    label:
      'The National Archives, Kew — ED 161/13192: Ministry of Education — Abbey Hulton / Bucknall school file (1900-1976)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 161/13192 (TNA Discovery C3699200)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3699200',
  },
  tna_ed109_9085_4_corridor_school: {
    id: 'tna_ed109_9085_4_corridor_school',
    label:
      'The National Archives, Kew — ED 109/9085/4: Ministry of Education — post-war Stoke-on-Trent school inspection ([1948-1955])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 109/9085/4 (TNA Discovery C6650479)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6650479',
  },
  tna_ed109_9084_5_corridor_school: {
    id: 'tna_ed109_9084_5_corridor_school',
    label:
      'The National Archives, Kew — ED 109/9084/5: Ministry of Education — post-war Stoke-on-Trent school inspection ([1948-1955])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 109/9084/5 (TNA Discovery C6650468)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6650468',
  },
  tna_ed109_9585_2_corridor_school: {
    id: 'tna_ed109_9585_2_corridor_school',
    label:
      'The National Archives, Kew — ED 109/9585/2: Ministry of Education — post-war Stoke-on-Trent school inspection ([1961-1964])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 109/9585/2 (TNA Discovery C6654895)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6654895',
  },
  london_gazette_42812_smoke_control_1962: {
    id: 'london_gazette_42812_smoke_control_1962',
    label:
      'The London Gazette, Issue 42812, pp. 8180–8181 (19 October 1962) — City of Stoke-on-Trent Order No. 11 Smoke Control Order 1962 (Hanley Clearance Areas 51–66 & Bucknall New Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 42812, pp. 8180–8181 (19 October 1962)',
    url: 'https://www.thegazette.co.uk/London/issue/42812/page/8180',
  },
  london_gazette_43910_smoke_control_1966: {
    id: 'london_gazette_43910_smoke_control_1966',
    label:
      'The London Gazette, Issue 43910, pp. 2166–2167 (25 February 1966) — City of Stoke-on-Trent Order No. 7 Smoke Control Order 1966 (589 acres at Birches Head & Milton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43910, pp. 2166–2167 (25 February 1966)',
    url: 'https://www.thegazette.co.uk/London/issue/43910/page/2166',
  },
  london_gazette_43994_ubberley_po_1966: {
    id: 'london_gazette_43994_ubberley_po_1966',
    label:
      'The London Gazette, Issue 43994, p. 6144 (24 May 1966) — Traffic Regulation No. 2 Order 1966 citing Ubberley Road, Dawlish Drive precinct & General Post Office premises',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43994, p. 6144 (24 May 1966)',
    url: 'https://www.thegazette.co.uk/London/issue/43994/page/6144',
  },
  london_gazette_44576_devonshire_sq_1968: {
    id: 'london_gazette_44576_devonshire_sq_1968',
    label:
      'The London Gazette, Issue 44576, p. 4928 (30 April 1968) — Traffic Regulation No. 1 Order 1968 covering Devonshire Square & Leek Road',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44576, p. 4928 (30 April 1968)',
    url: 'https://www.thegazette.co.uk/London/issue/44576/page/4928',
  },
  london_gazette_45763_bucknall_new_rd_1972: {
    id: 'london_gazette_45763_bucknall_new_rd_1972',
    label:
      'The London Gazette, Issue 45763, p. 10322 (29 August 1972) — Traffic Regulation No. 8 Order 1972 covering Bucknall New Road redevelopment frontage',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45763, p. 10322 (29 August 1972)',
    url: 'https://www.thegazette.co.uk/London/issue/45763/page/10322',
  },
  london_gazette_24338_travellers_rest_1876: {
    id: 'london_gazette_24338_travellers_rest_1876',
    label:
      "The London Gazette, Issue 24338, p. 3565 (20 June 1876) — Friendly Society dissolution at Travellers' Rest, Bucknall",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24338, p. 3565 (20 June 1876)',
    url: 'https://www.thegazette.co.uk/London/issue/24338/page/3565',
  },
  london_gazette_24495_trent_tavern_1877: {
    id: 'london_gazette_24495_trent_tavern_1877',
    label:
      'The London Gazette, Issue 24495, p. 4804 (17 August 1877) — Friendly Society dissolution at Trent Tavern Inn, Bucknall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24495, p. 4804 (17 August 1877)',
    url: 'https://www.thegazette.co.uk/London/issue/24495/page/4804',
  },
  london_gazette_28646_travellers_rest_1912: {
    id: 'london_gazette_28646_travellers_rest_1912',
    label:
      "The London Gazette, Issue 28646, p. 6955 (20 September 1912) — Friendly Society dissolution at Travellers' Rest, Bucknall",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28646, p. 6955 (20 September 1912)',
    url: 'https://www.thegazette.co.uk/London/issue/28646/page/6955',
  },
  london_gazette_34344_bridge_inn_1936: {
    id: 'london_gazette_34344_bridge_inn_1936',
    label:
      'The London Gazette, Issue 34344, p. 7689 (27 November 1936) — Trustee Act notice for Thomas Hughes of The Bridge Inn, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34344, p. 7689 (27 November 1936)',
    url: 'https://www.thegazette.co.uk/London/issue/34344/page/7689',
  },
  london_gazette_34702_parkers_brewery_1939: {
    id: 'london_gazette_34702_parkers_brewery_1939',
    label:
      "The London Gazette, Issue 34702, p. 6737 (6 October 1939) — Parker's Burslem Brewery asset transfer notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34702, p. 6737 (6 October 1939)',
    url: 'https://www.thegazette.co.uk/London/issue/34702/page/6737',
  },
  tna_ho129_371_41_bucknall_mnc_1851: {
    id: 'tna_ho129_371_41_bucknall_mnc_1851',
    label:
      'The National Archives, Kew — HO 129/371/41: 1851 Religious Census — Bucknall Chapel (Methodist New Connexion, erected 1821) (1851)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/371/41 (TNA Discovery C17370037)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370037',
  },
  tna_ho129_371_13_bucknall_wesleyan_1851: {
    id: 'tna_ho129_371_13_bucknall_wesleyan_1851',
    label:
      'The National Archives, Kew — HO 129/371/13: 1851 Religious Census — Bucknall Wesleyan Methodist Chapel (1851)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/371/13 (TNA Discovery C17370009)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370009',
  },
  tna_ho129_371_9_northwood_wesleyan_1851: {
    id: 'tna_ho129_371_9_northwood_wesleyan_1851',
    label:
      'The National Archives, Kew — HO 129/371/9: 1851 Religious Census — Northwood Old House Wesleyan Chapel (1851)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/371/9 (TNA Discovery C17370005)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370005',
  },
  tna_ho129_372_8_milton_wesleyan_1851: {
    id: 'tna_ho129_372_8_milton_wesleyan_1851',
    label:
      'The National Archives, Kew — HO 129/372/8: 1851 Religious Census — Milton Wesleyan Methodist Chapel (1851)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/372/8 (TNA Discovery C17370060)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370060',
  },
  tna_c54_10698_1_chapel_trust_deed: {
    id: 'tna_c54_10698_1_chapel_trust_deed',
    label:
      'The National Archives, Kew — C 54/10698/1: Chancery Close Roll — corridor Nonconformist chapel trust deed (1829 Jan 29-1830 Jan 28)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/10698/1 (TNA Discovery C19015237)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19015237',
  },
  tna_c54_16352_5_chapel_trust_deed: {
    id: 'tna_c54_16352_5_chapel_trust_deed',
    label:
      'The National Archives, Kew — C 54/16352/5: Chancery Close Roll — corridor Nonconformist chapel trust deed (1865)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/16352/5 (TNA Discovery C19148783)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19148783',
  },
  tna_c54_17547_39_chapel_trust_deed: {
    id: 'tna_c54_17547_39_chapel_trust_deed',
    label:
      'The National Archives, Kew — C 54/17547/39: Chancery Close Roll — corridor Nonconformist chapel trust deed (1873)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/17547/39 (TNA Discovery C19292743)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19292743',
  },
  tna_c54_17407_36_chapel_trust_deed: {
    id: 'tna_c54_17407_36_chapel_trust_deed',
    label:
      'The National Archives, Kew — C 54/17407/36: Chancery Close Roll — corridor Nonconformist chapel trust deed (1872)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/17407/36 (TNA Discovery C19288351)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19288351',
  },
  tna_c93_55_13_shallcross_charity_1727: {
    id: 'tna_c93_55_13_shallcross_charity_1727',
    label:
      'The National Archives, Kew — C 93/55/13: Chancery Petty Bag Office — William Shallcross Free School Charitable Uses Decree (Bucknall, Eaves, Hilton Abbey & Blakelow, 1727–1728) (1727-1728)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 93/55/13 (TNA Discovery C3627767)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3627767',
  },
  tna_ed49_7044_shallcross_endowment: {
    id: 'tna_ed49_7044_shallcross_endowment',
    label:
      'The National Archives, Kew — ED 49/7044: Board of Education — William Shallcross Free School endowment file (1897–1928) (1897-1928)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 49/7044 (TNA Discovery C3992722)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3992722',
  },
  tna_char2_264_staffs_charities: {
    id: 'tna_char2_264_staffs_charities',
    label:
      'The National Archives, Kew — CHAR 2/264: Charity Commission — Bucknall / Stoke-on-Trent charity file ([1817-1850])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'CHAR 2/264 (TNA Discovery C3381532)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3381532',
  },
  tna_char2_263_staffs_charities: {
    id: 'tna_char2_263_staffs_charities',
    label:
      'The National Archives, Kew — CHAR 2/263: Charity Commission — Bucknall / Stoke-on-Trent charity file ([1817-1850])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'CHAR 2/263 (TNA Discovery C3381531)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3381531',
  },
  tna_ed21_61007_corridor_school: {
    id: 'tna_ed21_61007_corridor_school',
    label:
      'The National Archives, Kew — ED 21/61007: Board of Education — Bucknall (Chapel Street) Temporary Council School, School No. 115/115 (1939–1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/61007 (TNA Discovery C5311021, School No. 115/115)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311021',
    accessNote:
      'Verified TNA Discovery catalogue entry for Bucknall (Chapel Street) Temporary Council School, Stoke-on-Trent LEA (School No. 115/115, 1939–1940); distinct from Hucknall, Nottinghamshire LEA files.',
  },
  london_gazette_43050_chapel_1963: {
    id: 'london_gazette_43050_chapel_1963',
    label:
      'The London Gazette, Issue 43050, p. 5833 (9 July 1963) — Marriage Act 1949 worship registration cancellation (Northwood / Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43050, p. 5833 (9 July 1963)',
    url: 'https://www.thegazette.co.uk/London/issue/43050/page/5833',
  },
  london_gazette_57934_chapel_2006: {
    id: 'london_gazette_57934_chapel_2006',
    label:
      'The London Gazette, Notice L-57934-250 (2006) — Marriage Act 1949 s.41 corridor chapel registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-57934-250 (2006)',
    url: 'https://www.thegazette.co.uk/notice/L-57934-250',
  },
  london_gazette_58175_chapel_2006: {
    id: 'london_gazette_58175_chapel_2006',
    label:
      'The London Gazette, Notice L-58175-292 (2006) — Marriage Act 1949 s.41 corridor chapel notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-58175-292 (2006)',
    url: 'https://www.thegazette.co.uk/notice/L-58175-292',
  },
  london_gazette_60658_chapel_2013: {
    id: 'london_gazette_60658_chapel_2013',
    label:
      'The London Gazette, Notice L-60658-1921733 (October 2013) — Marriage Act 1949 s.41 corridor chapel registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-60658-1921733 (October 2013)',
    url: 'https://www.thegazette.co.uk/notice/L-60658-1921733',
  },
  london_gazette_60664_milton_baptist_2013: {
    id: 'london_gazette_60664_milton_baptist_2013',
    label:
      'The London Gazette, Notice L-60664-1925018 (22 October 2013) — Milton Baptist Church (2–16 Meadow Street) registered in lieu of disused Mill Rise Road chapel',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-60664-1925018 (22 October 2013)',
    url: 'https://www.thegazette.co.uk/notice/L-60664-1925018',
  },
  tna_copy1_404_442_meigh_ash_hall: {
    id: 'tna_copy1_404_442_meigh_ash_hall',
    label:
      'The National Archives, Kew — COPY 1/404/442: Stationers Hall Copyright Office — Ash Hall / Meigh registration (1891 June 22)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COPY 1/404/442 (TNA Discovery C9145137)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9145137',
  },
  tna_copy1_454_81_meigh_ash_hall: {
    id: 'tna_copy1_454_81_meigh_ash_hall',
    label:
      'The National Archives, Kew — COPY 1/454/81: Stationers Hall Copyright Office — Ash Hall / Meigh registration (1902 Jan 16)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COPY 1/454/81 (TNA Discovery C12770472)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C12770472',
  },
  tna_copy1_533_246_meigh_ash_hall: {
    id: 'tna_copy1_533_246_meigh_ash_hall',
    label:
      'The National Archives, Kew — COPY 1/533/246: Stationers Hall Copyright Office — Ash Hall / Meigh registration (1909 May 26)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COPY 1/533/246 (TNA Discovery C14233722)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14233722',
  },
  tna_c1_1159_60_62_eaves_1544: {
    id: 'tna_c1_1159_60_62_eaves_1544',
    label:
      'The National Archives, Kew — C 1/1159/60-62: Early Chancery Proceedings — Eaves / Bucknall estate suit (1544–1551) (1544 April 22 - 1547 Feb 15)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 1/1159/60-62 (TNA Discovery C7495018)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7495018',
  },
  tna_ms3558_180_eaves_farm: {
    id: 'tna_ms3558_180_eaves_farm',
    label:
      'Birmingham: Archives, Heritage and Photography Service — MS 3558/180: Eaves / Bucknall estate manuscript (1711-1787)',
    repository: 'Birmingham: Archives, Heritage and Photography Service',
    sourceTier: 'primary',
    archiveRef: 'MS 3558/180 (TNA Discovery 1515d2cb-08fd-44db-9e9c-ed966c3b324f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1515d2cb-08fd-44db-9e9c-ed966c3b324f',
  },
  tna_ir18_9343_bucknall_tithe_file: {
    id: 'tna_ir18_9343_bucknall_tithe_file',
    label:
      'The National Archives, Kew — IR 18/9343: Tithe Commission — Bucknall / Bagnall parish tithe file ([1836-c 1870])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 18/9343 (TNA Discovery C3256864)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256864',
  },
  tna_c1_1405_97_bucknall_chancery: {
    id: 'tna_c1_1405_97_bucknall_chancery',
    label:
      'The National Archives, Kew — C 1/1405/97: Early Chancery Proceedings — Bucknall / corridor estate suit (1556-1558)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 1/1405/97 (TNA Discovery C7503615)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7503615',
  },
  london_gazette_15536_ash_hall_1802: {
    id: 'london_gazette_15536_ash_hall_1802',
    label:
      'The London Gazette, Issue 15536, p. 1258 (27 November 1802) — Job Meigh / Ash Hall corridor estate notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 15536, p. 1258 (27 November 1802)',
    url: 'https://www.thegazette.co.uk/London/issue/15536/page/1258',
  },
  london_gazette_18899_corridor_1832: {
    id: 'london_gazette_18899_corridor_1832',
    label:
      'The London Gazette, Issue 18899, p. 237 (3 February 1832) — Corridor estate / Ash Hall & Bucknall historical notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 18899, p. 237 (3 February 1832)',
    url: 'https://www.thegazette.co.uk/London/issue/18899/page/237',
  },
  london_gazette_21950_corridor_1856: {
    id: 'london_gazette_21950_corridor_1856',
    label:
      'The London Gazette, Issue 21950, p. 4219 (16 December 1856) — Ash Hall / Bucknall estate historical notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21950, p. 4219 (16 December 1856)',
    url: 'https://www.thegazette.co.uk/London/issue/21950/page/4219',
  },
  london_gazette_25452_corridor_1885: {
    id: 'london_gazette_25452_corridor_1885',
    label:
      'The London Gazette, Issue 25452, p. 1217 (17 March 1885) — Bucknall / Ubberley corridor statutory notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25452, p. 1217 (17 March 1885)',
    url: 'https://www.thegazette.co.uk/London/issue/25452/page/1217',
  },
  london_gazette_33162_ash_hall_1926: {
    id: 'london_gazette_33162_ash_hall_1926',
    label:
      'The London Gazette, Issue 33162, p. 3202 (14 May 1926) — Great Eaves Farm, Bucknall bankruptcy notice (Thomas Handy)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33162, p. 3202 (14 May 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33162/page/3202',
  },
  london_gazette_45841_corridor_1972: {
    id: 'london_gazette_45841_corridor_1972',
    label:
      'The London Gazette, Issue 45841, Supplement p. 14403 (4 December 1972) — Bucknall Eaves Farm probate notice (retired farmer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45841, Supplement p. 14403 (4 December 1972)',
    url: 'https://www.thegazette.co.uk/London/issue/45841/supplement/14403',
  },
  tna_ir102_205_bucknall_tithe_1920: {
    id: 'tna_ir102_205_bucknall_tithe_1920',
    label:
      'The National Archives, Kew — IR 102/205: Altered Tithe Apportionment / Redemption, Bucknall / Eaves (1920)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 102/205 (TNA Discovery C1378970)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1378970',
  },
  tna_ir90_32_43_bucknall_tithe_annuity: {
    id: 'tna_ir90_32_43_bucknall_tithe_annuity',
    label:
      'The National Archives, Kew — IR 90/32/43: Tithe Redemption Commission annuity register, Bucknall, Bagnall and Eaves',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 90/32/43 (TNA Discovery C6863239)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6863239',
  },
  tna_ir94_32_43_bucknall_tithe_redemption: {
    id: 'tna_ir94_32_43_bucknall_tithe_redemption',
    label:
      'The National Archives, Kew — IR 94/32/43: Tithe Redemption Commission files, Bucknall, Bagnall and Eaves',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 94/32/43 (TNA Discovery C7148924)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7148924',
  },
  tna_ir132_6_126_hanley_valuation_nw: {
    id: 'tna_ir132_6_126_hanley_valuation_nw',
    label:
      'The National Archives, Kew — IR 132/6/126: 1910 Valuation Office record map, Staffordshire XII.14 NW (Hanley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 132/6/126 (TNA Discovery C1657092)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1657092',
  },
  tna_ir132_6_127_hanley_valuation_sw: {
    id: 'tna_ir132_6_127_hanley_valuation_sw',
    label:
      'The National Archives, Kew — IR 132/6/127: 1910 Valuation Office record map, Staffordshire XII.14 SW (Hanley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 132/6/127 (TNA Discovery C1657093)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1657093',
  },
  tna_mt6_1035_3_botteslow_junction_1901: {
    id: 'tna_mt6_1035_3_botteslow_junction_1901',
    label:
      'The National Archives, Kew — MT 6/1035/3: Board of Trade Railway Department file, Botteslow Junction (1901)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1035/3 (TNA Discovery C1041983)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041983',
  },
  tna_rail1019_15_41_caldon_petition_1797: {
    id: 'tna_rail1019_15_41_caldon_petition_1797',
    label:
      'The National Archives, Kew — RAIL 1019/15/41: Caldon and Leek Canal and Reservoir Bill — Case of the Manufacturers in the Staffordshire Potteries, Petitioners (10 January 1797)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 1019/15/41 (TNA Discovery C6413636)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6413636',
  },
  tna_ho192_944_stoke_air_raid_1942: {
    id: 'tna_ho192_944_stoke_air_raid_1942',
    label:
      'The National Archives, Kew — HO 192/944: Ministry of Home Security air raid damage report, Stoke-on-Trent (23/24 August 1942)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 192/944 (TNA Discovery C643240)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C643240',
  },
  tna_ho199_155_hanley_stoke_raid_1940: {
    id: 'tna_ho199_155_hanley_stoke_raid_1940',
    label:
      'The National Archives, Kew — HO 199/155: Ministry of Home Security Intelligence Branch air raid report, Hanley / Stoke-on-Trent (25/26 June 1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 199/155 (TNA Discovery C2454106)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2454106',
  },
  tna_ho187_534_nfs_area25_wartime: {
    id: 'tna_ho187_534_nfs_area25_wartime',
    label:
      'The National Archives, Kew — HO 187/534: National Fire Service Area 25 wartime operational layout (Stoke-on-Trent)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 187/534 (TNA Discovery C3367601)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3367601',
  },
  tna_ho207_1146_release_requisitioned_1945_52: {
    id: 'tna_ho207_1146_release_requisitioned_1945_52',
    label:
      'The National Archives, Kew — HO 207/1146: Civil Defence Region 9 — Release of requisitioned premises, Stoke-on-Trent (1945–1952)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 207/1146 (TNA Discovery C3457195)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3457195',
  },
  tna_ed103_105_44_bucknall_national_school: {
    id: 'tna_ed103_105_44_bucknall_national_school',
    label:
      'The National Archives, Kew — ED 103/105/44: Bucknall National School building grant application',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 103/105/44 (TNA Discovery C10308650)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10308650',
  },
  tna_ed21_39685_bucknall_cofe_school_1922_34: {
    id: 'tna_ed21_39685_bucknall_cofe_school_1922_34',
    label:
      'The National Archives, Kew — ED 21/39685: Bucknall Church of England School elementary education file (1922–1934)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/39685 (TNA Discovery C5259003)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259003',
  },
  tna_ed21_15917_abbey_hulton_infants_1899_1912: {
    id: 'tna_ed21_15917_abbey_hulton_infants_1899_1912',
    label:
      'The National Archives, Kew — ED 21/15917: Abbey Hulton Infants Council School elementary education file (1899–1912)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/15917 (TNA Discovery C5088417)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088417',
  },
  tna_ed21_39672_abbey_hulton_council_school_1923_35: {
    id: 'tna_ed21_39672_abbey_hulton_council_school_1923_35',
    label:
      'The National Archives, Kew — ED 21/39672: Abbey Hulton Council School elementary education file (1923–1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/39672 (TNA Discovery C5258990)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5258990',
  },
  tna_coal35_165_botteslow_small_mine_1947: {
    id: 'tna_coal35_165_botteslow_small_mine_1947',
    label:
      'The National Archives, Kew — COAL 35/165: National Coal Board small-mine licence application, Botteslow, Bucknall (1947)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 35/165 (TNA Discovery C14506532)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14506532',
  },
  tna_powe26_892_mossfield_inquiry_1940: {
    id: 'tna_powe26_892_mossfield_inquiry_1940',
    label:
      'The National Archives, Kew — POWE 26/892: Mines Department formal investigation into the Mossfield Colliery explosion (April 1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 26/892 (TNA Discovery C2314097)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2314097',
  },
  tna_os69_10486_ubberley_triangulation: {
    id: 'tna_os69_10486_ubberley_triangulation',
    label:
      'The National Archives, Kew — OS 69/10486: Ordnance Survey Triangulation Station SJ/95/T59 (Ubberley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'OS 69/10486 (TNA Discovery C13376893)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13376893',
  },
  tna_e179_177_2_lay_subsidy_1332: {
    id: 'tna_e179_177_2_lay_subsidy_1332',
    label:
      'The National Archives, Kew — E 179/177/2: 1332 Staffordshire Lay Subsidy Roll, Pirehill Hundred including Fenton Culvert and Bucknall (20 June 1333)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/177/2 (TNA Discovery C4324863)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4324863',
  },
  tna_rail1019_15_36_caldon_bill_1796: {
    id: 'tna_rail1019_15_36_caldon_bill_1796',
    label:
      'The National Archives, Kew — RAIL 1019/15/36: Caldon and Leek Canal and Reservoir Bill — Case for the Bill (29 March 1796)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 1019/15/36 (TNA Discovery C6413631)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6413631',
  },
  tna_ho45_6463_hanley_incorporation_1857: {
    id: 'tna_ho45_6463_hanley_incorporation_1857',
    label:
      'The National Archives, Kew — HO 45/6463: Home Office — Incorporation of Hanley and Shelton (Revocation Recommended, 1857)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 45/6463 (TNA Discovery C4731182)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4731182',
  },
  tna_ho45_6577_hanley_commission_peace_1858_59: {
    id: 'tna_ho45_6577_hanley_commission_peace_1858_59',
    label:
      'The National Archives, Kew — HO 45/6577: Home Office — Separate Commission of the Peace for the Borough of Hanley (1858–1859)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 45/6577 (TNA Discovery C4731340)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4731340',
  },
  tna_mh13_84_294_wedgwood_hanley_byelaws_1869: {
    id: 'tna_mh13_84_294_wedgwood_hanley_byelaws_1869',
    label:
      'The National Archives, Kew — MH 13/84/294–295: Alderman Francis Wedgwood correspondence on Hanley Borough Bye-Laws (29 November – 3 December 1869)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/294–295 (TNA Discovery C16292214)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292214',
  },
  tna_mh113_10_35_ballard_hanley_sanitary_1872: {
    id: 'tna_mh113_10_35_ballard_hanley_sanitary_1872',
    label:
      'The National Archives, Kew — MH 113/10/35 & 38: Dr Edward Ballard Local Government Board Sanitary Reports on Hanley & Shelton Sub-District and Stoke-on-Trent (August–September 1872)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 113/10/35 & 38 (TNA Discovery C18096739)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18096739',
  },
  tna_ho128_14_hanley_county_borough_1889: {
    id: 'tna_ho128_14_hanley_county_borough_1889',
    label:
      'The National Archives, Kew — HO 128/14: Home Office Local Government Boundary File — County Borough of Hanley (1889)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 128/14 (TNA Discovery C6204046)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6204046',
  },
  tna_ho45_9899_b18902_hanley_wards_1895: {
    id: 'tna_ho45_9899_b18902_hanley_wards_1895',
    label:
      'The National Archives, Kew — HO 45/9899/B18902: Home Office — Wards, Hanley, Staffordshire (1895)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 45/9899/B18902 (TNA Discovery C4742907)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4742907',
  },
  tna_ho45_10625_stoke_public_health_byelaws_1910: {
    id: 'tna_ho45_10625_stoke_public_health_byelaws_1910',
    label:
      'The National Archives, Kew — HO 45/10625/198487: Home Office — Stoke-on-Trent County Borough Council Public Health Acts Amendment Act 1907 Bye-Laws (1910)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 45/10625/198487 (TNA Discovery C4751721)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4751721',
  },
  tna_hlg50_2697_trent_pollution_1954_64: {
    id: 'tna_hlg50_2697_trent_pollution_1954_64',
    label:
      'The National Archives, Kew — HLG 50/2697 & HLG 133/39: Ministry of Housing and Local Government — Pollution of River Trent and Tributaries / Trent River Board (1954–1964)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HLG 50/2697 & HLG 133/39 (TNA Discovery C5004806)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5004806',
  },
  london_gazette_26624_hanley_wards_1895: {
    id: 'london_gazette_26624_hanley_wards_1895',
    label:
      'The London Gazette, Issue 26624, p. 2772 (14 May 1895) — Privy Council Order: Hanley County Borough Ward Boundaries',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26624, p. 2772 (14 May 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26624/page/2772',
  },
  london_gazette_33063_stoke_city_status_1925: {
    id: 'london_gazette_33063_stoke_city_status_1925',
    label:
      'The London Gazette, Issue 33063, p. 4449 (3 July 1925) — Royal Letters Patent Conferring City Status on Stoke-on-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33063, p. 4449 (3 July 1925)',
    url: 'https://www.thegazette.co.uk/London/issue/33063/page/4449',
  },
  london_gazette_34315_trent_catchment_1936: {
    id: 'london_gazette_34315_trent_catchment_1936',
    label:
      'The London Gazette, Issue 34315, p. 5412 (18 August 1936) — River Trent Catchment Board Statutory Map Variation (Strongford Bridge to Stoke Aqueduct)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34315, p. 5412 (18 August 1936)',
    url: 'https://www.thegazette.co.uk/London/issue/34315/page/5412',
  },
  london_gazette_40919_trent_river_board_bucknall_1956: {
    id: 'london_gazette_40919_trent_river_board_bucknall_1956',
    label:
      'The London Gazette, Issue 40919, p. 6272 (6 November 1956) — Trent River Board Statutory Map Variation: River Trent Norton-in-the-Moors to Stoke Aqueduct including the Mill Stream at Bucknall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40919, p. 6272 (6 November 1956)',
    url: 'https://www.thegazette.co.uk/London/issue/40919/page/6272',
  },
  tna_bt31_1787_6777_ivy_house_colliery: {
    id: 'tna_bt31_1787_6777_ivy_house_colliery',
    label:
      'The National Archives, Kew — BT 31/1787/6777: Ivy House and Northwood Colliery Company Ltd (Company No. 6777, 1872–[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/1787/6777 (TNA Discovery C4803759)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4803759',
  },
  tna_c16_1018_ivy_house_v_cox_1875: {
    id: 'tna_c16_1018_ivy_house_v_cox_1875',
    label:
      'The National Archives, Kew — C 16/1018/I/J100: Chancery Cause, The Ivy House and Northwood Colliery Company Ltd v Cox (1875)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 16/1018/I/J100 (TNA Discovery C7920197)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7920197',
  },
  tna_bt31_2554_13299_hanley_bucknall_coal: {
    id: 'tna_bt31_2554_13299_hanley_bucknall_coal',
    label:
      'The National Archives, Kew — BT 31/2554/13299: Hanley and Bucknall Coal Company Ltd [catalogued at TNA as "Henley and Bucknall"] (Company No. 13299, 1879–[1916])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/2554/13299 (TNA Discovery C4809271)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4809271',
    accessNote:
      'TNA Discovery catalogue title contains a transcription typo ("Henley and Bucknall" for Hanley and Bucknall Coal Company Ltd), independently corroborated by London Gazette Issue 25092, p. 1547 (4 April 1882).',
  },
  tna_bt34_251_14734_hanley_colliery_liquidator: {
    id: 'tna_bt34_251_14734_hanley_colliery_liquidator',
    label:
      'The National Archives, Kew — BT 34/251/14734: Hanley Colliery Company Ltd (Company No. 14734), Liquidator Accounts ([1890–1932])',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 34/251/14734 (TNA Discovery C7069010)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7069010',
  },
  tna_powe8_1053_mossfield_interim_1940: {
    id: 'tna_powe8_1053_mossfield_interim_1940',
    label:
      'The National Archives, Kew — POWE 8/1053: Mossfield Colliery Explosion (21 March 1940) — Interim report and parliamentary questions',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1053 (TNA Discovery C6036260)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036260',
  },
  tna_powe8_1054_mossfield_proceedings_1940: {
    id: 'tna_powe8_1054_mossfield_proceedings_1940',
    label:
      'The National Archives, Kew — POWE 8/1054: Mossfield Colliery Explosion (21 March 1940) — Notes of proceedings, days 1 and 2',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1054 (TNA Discovery C6036261)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036261',
  },
  tna_powe8_1055_mossfield_fireman_1940: {
    id: 'tna_powe8_1055_mossfield_fireman_1940',
    label:
      'The National Archives, Kew — POWE 8/1055: Mossfield Colliery Explosion (21 March 1940) — Decision to hold formal investigation and night fireman statement',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1055 (TNA Discovery C6036262)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036262',
  },
  tna_powe8_1058_mossfield_exploder_test_1940: {
    id: 'tna_powe8_1058_mossfield_exploder_test_1940',
    label:
      'The National Archives, Kew — POWE 8/1058: Mossfield Colliery Explosion (21 March 1940) — Mines Department Testing Station magneto exploder test report (companion safety-lamp report POWE 8/1059 C6036266)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1058 (TNA Discovery C6036265)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036265',
  },
  tna_powe8_1060_mossfield_chief_inspector_1940: {
    id: 'tna_powe8_1060_mossfield_chief_inspector_1940',
    label:
      'The National Archives, Kew — POWE 8/1060: Mossfield Colliery Explosion (21 March 1940) — Preparation of Report by HM Chief Inspector of Mines',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'POWE 8/1060 (TNA Discovery C6036267)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036267',
  },
  tna_coal74_8190_mossfield_scraper_1954: {
    id: 'tna_coal74_8190_mossfield_scraper_1954',
    label:
      'The National Archives, Kew — COAL 74/8190: NCB Production Bulletin No. 54/132, Longwall Working with a Scraper Bucket at Mossfield Colliery (1954)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 74/8190 (TNA Discovery C5829549)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5829549',
  },
  london_gazette_22680_bucknall_new_colliery_1862: {
    id: 'london_gazette_22680_bucknall_new_colliery_1862',
    label:
      'The London Gazette, Issue 22680, p. 5365 (11 November 1862) — Bucknall New Colliery Co. partnership dissolution (Forrester & Hawkes)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22680, p. 5365 (11 November 1862)',
    url: 'https://www.thegazette.co.uk/London/issue/22680/page/5365',
  },
  london_gazette_23044_bucknall_new_colliery_1865: {
    id: 'london_gazette_23044_bucknall_new_colliery_1865',
    label:
      'The London Gazette, Issue 23044, p. 6356 (28 November 1865) — Bucknall New Colliery Co. partnership dissolution (24 November 1865)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23044, p. 6356 (28 November 1865)',
    url: 'https://www.thegazette.co.uk/London/issue/23044/page/6356',
  },
  london_gazette_23298_bucknall_colliery_1867: {
    id: 'london_gazette_23298_bucknall_colliery_1867',
    label:
      'The London Gazette, Issue 23298, p. 4926 (3 September 1867) — Bucknall Colliery Co. partnership dissolution (Simpson & Tod)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23298, p. 4926 (3 September 1867)',
    url: 'https://www.thegazette.co.uk/London/issue/23298/page/4926',
  },
  london_gazette_23321_brookhouse_botteslow_1867: {
    id: 'london_gazette_23321_brookhouse_botteslow_1867',
    label:
      'The London Gazette, Issue 23321, p. 6015 (12 November 1867) — Brookhouse and Botteslow Collieries partnership dissolution (Pratt & Crewe)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23321, p. 6015 (12 November 1867)',
    url: 'https://www.thegazette.co.uk/London/issue/23321/page/6015',
  },
  london_gazette_23799_botteslow_tramway_bridge_1871: {
    id: 'london_gazette_23799_botteslow_tramway_bridge_1871',
    label:
      'The London Gazette, Issue 23799, p. 5054 (24 November 1871) — Parliamentary Notice: Biddulph branch bridge over Botteslow Colliery tramway',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23799, p. 5054 (24 November 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23799/page/5054',
  },
  london_gazette_24175_hanley_bucknall_coal_1875: {
    id: 'london_gazette_24175_hanley_bucknall_coal_1875',
    label:
      'The London Gazette, Issue 24175, p. 365 (29 January 1875) — Hanley and Bucknall Coal Co. Ltd winding-up meeting',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24175, p. 365 (29 January 1875)',
    url: 'https://www.thegazette.co.uk/London/issue/24175/page/365',
  },
  london_gazette_24587_ivy_house_winding_up_1878: {
    id: 'london_gazette_24587_ivy_house_winding_up_1878',
    label:
      'The London Gazette, Issue 24587, p. 3321 (28 May 1878) — Ivy House and Northwood Colliery Co. Ltd winding-up Order',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24587, p. 3321 (28 May 1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24587/page/3321',
  },
  london_gazette_24833_new_hanley_bucknall_1880: {
    id: 'london_gazette_24833_new_hanley_bucknall_1880',
    label:
      'The London Gazette, Issue 24833, p. 2526 (13 April 1880) — New Hanley and Bucknall Colliery Co. Ltd final general meeting',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24833, p. 2526 (13 April 1880)',
    url: 'https://www.thegazette.co.uk/London/issue/24833/page/2526',
  },
  london_gazette_25092_hanley_bucknall_lancaster_1882: {
    id: 'london_gazette_25092_hanley_bucknall_lancaster_1882',
    label:
      'The London Gazette, Issue 25092, p. 1547 (4 April 1882) — Hanley and Bucknall Coal Co. Ltd Chancery of Lancaster winding-up Order',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25092, p. 1547 (4 April 1882)',
    url: 'https://www.thegazette.co.uk/London/issue/25092/page/1547',
  },
  london_gazette_27720_ivy_house_strike_off_1904: {
    id: 'london_gazette_27720_ivy_house_strike_off_1904',
    label:
      'The London Gazette, Issue 27720, p. 6450 (7 October 1904) — Ivy House and Northwood Colliery Co. Ltd official strike-off dissolution',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27720, p. 6450 (7 October 1904)',
    url: 'https://www.thegazette.co.uk/London/issue/27720/page/6450',
  },
  hansard_1899_05_02_ubberley_eight_hours_petition: {
    id: 'hansard_1899_05_02_ubberley_eight_hours_petition',
    label:
      'UK Parliament Hansard (HC Deb 2 May 1899) — Mines (Eight Hours) Bill: Petition from Ubberley Colliery miners',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2 May 1899 (Ubberley Colliery Petition)',
    url: 'https://hansard.parliament.uk/commons/1899-05-02/debates/eeb71f70-ce5a-4955-a894-992a7e66a034/',
  },
  hansard_1938_02_08_coal_bill_mining_subsidence: {
    id: 'hansard_1938_02_08_coal_bill_mining_subsidence',
    label:
      'UK Parliament Hansard (HC Deb 8 February 1938) — Coal Bill: New Clause on Mining Subsidences (Hanley & Stoke-on-Trent)',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 8 February 1938 (Mining Subsidences)',
    url: 'https://hansard.parliament.uk/commons/1938-02-08/debates/8645db4f-51dc-46db-86dd-daa37466b43f/',
  },
  hansard_1939_02_17_mining_subsidence_hanley_high_school: {
    id: 'hansard_1939_02_17_mining_subsidence_hanley_high_school',
    label:
      'UK Parliament Hansard (HC Deb 17 February 1939) — Mining Subsidence Bill: Hanley High School (£60,000 replacement) & Fenton sewage works damage',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 17 February 1939 (Mining Subsidence Bill)',
    url: 'https://hansard.parliament.uk/commons/1939-02-17/debates/843019a0-923a-460f-89c5-000b49999056/',
  },
  hansard_1940_03_21_mossfield_colliery_explosion: {
    id: 'hansard_1940_03_21_mossfield_colliery_explosion',
    label:
      'UK Parliament Hansard (HC Deb 21 March 1940) — Colliery Explosion, Mossfield, Staffordshire: Secretary for Mines morning statement',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 March 1940 (Mossfield Colliery Explosion)',
    url: 'https://hansard.parliament.uk/commons/1940-03-21/debates/88fbef16-853f-4f7e-aba9-318eb814b185/',
  },
  hansard_1940_04_16_mossfield_inquiry_hanley_town_hall: {
    id: 'hansard_1940_04_16_mossfield_inquiry_hanley_town_hall',
    label:
      'UK Parliament Hansard (HC Deb 16 April 1940) — Mossfield Colliery Accident (Inquiry): F. H. Wynne formal inquiry at Hanley Town Hall',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 April 1940 (Mossfield Colliery Inquiry)',
    url: 'https://hansard.parliament.uk/commons/1940-04-16/debates/634091c5-d19d-4428-9794-b9eca994eae4/',
  },
  london_gazette_20661_waterworks_bill_1846: {
    id: 'london_gazette_20661_waterworks_bill_1846',
    label:
      'The London Gazette, Issue 20661, p. 4023 (11 November 1846) — Staffordshire Potteries Waterworks Bill notice (Wall Grange via Abbey Hulton, The Birches, Northwood & Hanley)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20661, p. 4023 (11 November 1846)',
    url: 'https://www.thegazette.co.uk/London/issue/20661/page/4023',
  },
  london_gazette_22448_waterworks_ext_1860: {
    id: 'london_gazette_22448_waterworks_ext_1860',
    label:
      'The London Gazette, Issue 22448, p. 4257 (16 November 1860) — Staffordshire Potteries Waterworks Extension Bill notice (Ladderedge to Birches Head Reservoir)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22448, p. 4257 (16 November 1860)',
    url: 'https://www.thegazette.co.uk/London/issue/22448/page/4257',
  },
  london_gazette_32882_water_board_bill_1923: {
    id: 'london_gazette_32882_water_board_bill_1923',
    label:
      'The London Gazette, Issue 32882, p. 8098 (23 November 1923) — Staffordshire Potteries Water Board Bill notice (Session 1924)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32882, p. 8098 (23 November 1923)',
    url: 'https://www.thegazette.co.uk/London/issue/32882/page/8098',
  },
  london_gazette_33331_water_board_bill_1927: {
    id: 'london_gazette_33331_water_board_bill_1927',
    label:
      'The London Gazette, Issue 33331, p. 7436 (22 November 1927) — Staffordshire Potteries Water Board Bill notice (Session 1928)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33331, p. 7436 (22 November 1927)',
    url: 'https://www.thegazette.co.uk/London/issue/33331/page/7436',
  },
  hansard_1959_04_14_water_board_cast_iron_pipes: {
    id: 'hansard_1959_04_14_water_board_cast_iron_pipes',
    label:
      'UK Parliament Hansard (HC Deb 14 April 1959) — Staffordshire Potteries Water Board (Cast Iron Pipes)',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 14 April 1959 (Staffordshire Potteries Water Board)',
    url: 'https://hansard.parliament.uk/commons/1959-04-14/debates/3f6ac318-2943-49c8-89b3-7f196e0b07c2/',
  },
  hansard_1960_06_19_water_board_tenders: {
    id: 'hansard_1960_06_19_water_board_tenders',
    label:
      'UK Parliament Hansard (HC Deb 19 June 1960) — Staffordshire Potteries Water Board (Tenders)',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 June 1960 (Staffordshire Potteries Water Board Tenders)',
    url: 'https://hansard.parliament.uk/commons/1960-06-19/debates/a56f183a-e65b-4ae2-b686-c819965adec3/',
  },
  tna_mt6_655_1_north_staffs_tramways_1881_94: {
    id: 'tna_mt6_655_1_north_staffs_tramways_1881_94',
    label:
      'The National Archives, Kew — MT 6/655/1: Board of Trade Railway Department file, North Staffordshire Tramways (R4407, 1881–1894)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/655/1 (TNA Discovery C1038264)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1038264',
  },
  tna_mt6_826_1_potteries_light_railway_1896_98: {
    id: 'tna_mt6_826_1_potteries_light_railway_1896_98',
    label:
      'The National Archives, Kew — MT 6/826/1: Board of Trade Railway Department file, Potteries Light Railway (R4677, 1896–1898)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/826/1 (TNA Discovery C1040080)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1040080',
  },
  tna_mt6_973_11_pet_assignment_1900: {
    id: 'tna_mt6_973_11_pet_assignment_1900',
    label:
      'The National Archives, Kew — MT 6/973/11: Potteries Light Railway assignment to Potteries Electric Traction Co. Ltd (1900)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/973/11 (TNA Discovery C1041427)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041427',
  },
  tna_mt6_2460_5_pet_byelaws_1900_17: {
    id: 'tna_mt6_2460_5_pet_byelaws_1900_17',
    label:
      'The National Archives, Kew — MT 6/2460/5: Potteries Electric Traction Co. Ltd — Byelaws (1900–1917)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/2460/5 (TNA Discovery C1051747)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1051747',
  },
  tna_mt6_1732_6_pet_cars_1908: {
    id: 'tna_mt6_1732_6_pet_cars_1908',
    label:
      'The National Archives, Kew — MT 6/1732/6: Potteries Electric Traction Company — Tramway Cars (1908)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1732/6 (TNA Discovery C1046664)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1046664',
  },
  tna_mt6_1951_2_potteries_light_railway_abandonment: {
    id: 'tna_mt6_1951_2_potteries_light_railway_abandonment',
    label:
      'The National Archives, Kew — MT 6/1951/2: Potteries Light Railway — abandonment (1905–1911)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1951/2 (TNA Discovery C1048038)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1048038',
  },
  tna_lab2_100_ic6054_pet_arbitration_1916_17: {
    id: 'tna_lab2_100_ic6054_pet_arbitration_1916_17',
    label:
      'The National Archives, Kew — LAB 2/100/IC6054/1916: Tramways Arbitration Awards — Potteries Electric Traction Co. v Amalgamated Association of Tramway and Vehicle Workers (1916–1917)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'LAB 2/100/IC6054/1916 (TNA Discovery C7783949)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7783949',
  },
  london_gazette_25997_hanley_electric_lighting_1889: {
    id: 'london_gazette_25997_hanley_electric_lighting_1889',
    label:
      'The London Gazette, Issue 25997, p. 6853 (29 November 1889) — Hanley Electric Lighting Provisional Order (naming Bucknall Old-road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25997, p. 6853 (29 November 1889)',
    url: 'https://www.thegazette.co.uk/London/issue/25997/page/6853',
  },
  london_gazette_27318_potteries_light_railways_no8_1901: {
    id: 'london_gazette_27318_potteries_light_railways_no8_1901',
    label:
      'The London Gazette, Issue 27318, p. 3649 (28 May 1901) — Potteries Light Railways (Extensions) Railway No. 8 (Bucknall-road / Bucknall Bridge along Werrington-road to Townsend, 10 yds east of Eaves-lane)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27318, p. 3649 (28 May 1901)',
    url: 'https://www.thegazette.co.uk/London/issue/27318/page/3649',
  },
  london_gazette_28083_potteries_tramways_order_1907: {
    id: 'london_gazette_28083_potteries_tramways_order_1907',
    label:
      'The London Gazette, Issue 28083, p. 8251 (26 November 1907) — Potteries & North Staffordshire Tramways (Amendment) Order (Session 1908)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28083, p. 8251 (26 November 1907)',
    url: 'https://www.thegazette.co.uk/London/issue/28083/page/8251',
  },
  london_gazette_32770_stoke_corp_bill_1922: {
    id: 'london_gazette_32770_stoke_corp_bill_1922',
    label:
      'The London Gazette, Issue 32770, p. 8347 (24 November 1922) — Stoke-on-Trent Corporation Bill (Session 1923, Hanley electricity generating station by Cauldon Branch)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32770, p. 8347 (24 November 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32770/page/8347',
  },
  bgs_borehole_sj84ne13_northwood_colliery: {
    id: 'bgs_borehole_sj84ne13_northwood_colliery',
    label:
      'BGS Onshore Borehole Index — Northwood Colliery No. 1 Pit Shaft Log (SJ84NE13, 705.92 m, open PDF)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE13 (sobi-scans items/994893; OSGB 389300,347610)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/994893',
  },
  bgs_borehole_sj94nw1_new_ubberley_colliery: {
    id: 'bgs_borehole_sj94nw1_new_ubberley_colliery',
    label:
      'BGS Onshore Borehole Index — New Ubberley Colliery Bucknall Shaft Log (SJ94NW1, 389.15 m, open PDF)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ94NW1 (sobi-scans items/183606; OSGB 390500,346790)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/183606',
  },
  bgs_boreholes_1965_canal_bridge_cromer: {
    id: 'bgs_boreholes_1965_canal_bridge_cromer',
    label:
      'BGS Onshore Borehole Index — 1965 Canal Bridge Cromer Road Series (SJ84NE214–217, 4 open PDFs, 12.19–14.96 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE214–SJ84NE217 (sobi-scans items/995099–995102)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/995099',
  },
  bgs_boreholes_1968_ivy_house_canal_bridge: {
    id: 'bgs_boreholes_1968_ivy_house_canal_bridge',
    label:
      'BGS Onshore Borehole Index — 1968 Ivy House Canal Bridge Series (SJ84NE218–223, 6 open PDFs, 12.34–17.37 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE218–SJ84NE223 (sobi-scans items/995103–995108)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/995103',
  },
  bgs_boreholes_1984_ivy_house_drawbridge: {
    id: 'bgs_boreholes_1984_ivy_house_drawbridge',
    label:
      'BGS Onshore Borehole Index — 1984 Ivy House Drawbridge BH1–BH3 Series (SJ84NE2118–2120, 3 open PDFs, 30.0 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE2118–SJ84NE2120 (sobi-scans items/997003–997005)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/997003',
  },
  bgs_boreholes_1990_trent_service_station: {
    id: 'bgs_boreholes_1990_trent_service_station',
    label:
      'BGS Onshore Borehole Index — 1990 Trent Service Station Bucknall 1 & 2 (SJ84NE2721–2722, 2 open PDFs, 5.7–6.5 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE2721–SJ84NE2722 (sobi-scans items/18181959–18181960)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/18181959',
  },
  bgs_boreholes_ce_school_bucknall: {
    id: 'bgs_boreholes_ce_school_bucknall',
    label:
      'BGS Onshore Borehole Index — C of E School Bucknall 1–7 Series (SJ94NW156–162, 7 open PDFs, 21.33–30.48 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ94NW156–SJ94NW162 (sobi-scans items/183761–183767)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/183761',
  },
  bgs_boreholes_1980_caldon_canal_stoke: {
    id: 'bgs_boreholes_1980_caldon_canal_stoke',
    label:
      'BGS Onshore Borehole Index — 1980 Caldon Canal Stoke P1 & P3–P11A (SJ84NE1610 & 1612–1621, 11 open PDFs, 3.0–30.0 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE1610 & SJ84NE1612–SJ84NE1621 (sobi-scans items/996495 & 996497–996506)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/996495',
  },
  bgs_boreholes_stoke_site_7: {
    id: 'bgs_boreholes_stoke_site_7',
    label:
      'BGS Onshore Borehole Index — Stoke Site 7 BH1–BH7 Series (SJ84NE158–164, 7 open PDFs, 4.57–16.76 m)',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84NE158–SJ84NE164 (sobi-scans items/995043–995049)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/995043',
  },
  bgs_boreholes_2002_stoke_uids: {
    id: 'bgs_boreholes_2002_stoke_uids',
    label:
      "BGS Onshore Borehole Index — 2002 Stoke UID's 10 & WS 17–23 (SJ94NW404–411, 8 open PDFs, 0.6–6.0 m)",
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ94NW404–SJ94NW411 (sobi-scans items/16104545–16104547 & 16104570–16104575)',
    url: 'https://api.bgs.ac.uk/sobi-scans/v1/borehole/scans/items/16104545',
  },
  bgs_memoir_1998_stoke_sheet_123: {
    id: 'bgs_memoir_1998_stoke_sheet_123',
    label:
      'J. G. Rees & A. A. Wilson (1998), Geology of the country around Stoke-on-Trent: Memoir for 1:50 000 Geological Sheet 123',
    repository: 'British Geological Survey / Internet Archive',
    sourceTier: 'official',
    archiveRef: 'BGS Memoir Sheet 123 (1998; IA geologyofcountry0000rees)',
    url: 'https://archive.org/details/geologyofcountry0000rees',
  },
  london_gazette_16015_fourdrinier_1807: {
    id: 'london_gazette_16015_fourdrinier_1807',
    label:
      'The London Gazette — Issue 16015, p. 411 (31 March 1807): Fourdrinier Paper-Making Machine Patent & Commercial Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 16015, p. 411 (31 March 1807)',
    url: 'https://www.thegazette.co.uk/London/issue/16015/page/411',
  },
  tna_b3_1669_fourdrinier_bankruptcy_1810: {
    id: 'tna_b3_1669_fourdrinier_bankruptcy_1810',
    label:
      'The National Archives, Kew — B 3/1669: Court of Bankruptcy Commission File — Henry & Sealy Fourdrinier (1810)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'B 3/1669 (TNA Discovery C477786)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C477786',
  },
  tna_b3_1670_fourdrinier_bankruptcy_1810: {
    id: 'tna_b3_1670_fourdrinier_bankruptcy_1810',
    label:
      'The National Archives, Kew — B 3/1670: Court of Bankruptcy Commission File — Henry & Sealy Fourdrinier (1810, Part 2)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'B 3/1670 (TNA Discovery C477787)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C477787',
  },
  london_gazette_18968_fourdrinier_1832: {
    id: 'london_gazette_18968_fourdrinier_1832',
    label:
      'The London Gazette — Issue 18968, p. 1920 (August 1832): Fourdrinier Paper Mill & Hanley Partnership Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 18968, p. 1920 (1832)',
    url: 'https://www.thegazette.co.uk/London/issue/18968/page/1920',
  },
  hansard_1837_06_15_fourdriniers_patent: {
    id: 'hansard_1837_06_15_fourdriniers_patent',
    label:
      "UK Parliament Historic Hansard — HC Deb 15 June 1837 Vol. 38: Fourdriniers' Patent (Paper-Making Machinery & Hanley Works)",
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 June 1837 Vol. 38 (FourdriniersPatent)',
    url: 'https://hansard.parliament.uk/commons/1837-06-15/debates/1003f4c7-6037-431a-8e3e-e6a15a913776/FourdriniersPatent',
  },
  hansard_1839_04_25_fourdriniers_claim: {
    id: 'hansard_1839_04_25_fourdriniers_claim',
    label:
      "UK Parliament Historic Hansard — HC Deb 25 April 1839 Vol. 47: Fourdriniers' Claim (Parliamentary Compensation Debate)",
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 April 1839 Vol. 47 (FourdriniersClaim)',
    url: 'https://hansard.parliament.uk/commons/1839-04-25/debates/6995332f-bce6-4645-a342-236b5770992a/FourdriniersClaim',
  },
  london_gazette_23292_ivy_house_mill_1867: {
    id: 'london_gazette_23292_ivy_house_mill_1867',
    label:
      'The London Gazette — Issue 23292, p. 4578 (August 1867): Ivy House Paper Mill / Brittains Partnership Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23292, p. 4578 (1867)',
    url: 'https://www.thegazette.co.uk/London/issue/23292/page/4578',
  },
  london_gazette_24757_meakin_1879: {
    id: 'london_gazette_24757_meakin_1879',
    label:
      'The London Gazette — Issue 24757, p. 5279 (29 August 1879): J. & G. Meakin, Eagle Pottery, Hanley Partnership Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24757, p. 5279 (29 August 1879)',
    url: 'https://www.thegazette.co.uk/London/issue/24757/page/5279',
  },
  tna_bt31_4984_33335_meakin_ltd: {
    id: 'tna_bt31_4984_33335_meakin_ltd',
    label:
      'The National Archives, Kew — BT 31/4984/33335: Companies Registration Office File — J. & G. Meakin, Ltd. (catalogued as "L and G Meakin, Ltd.")',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/4984/33335 (TNA Discovery C4825441)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4825441',
    accessNote:
      'Catalogue transcription caveat: TNA Discovery indexes this company file as "L and G Meakin, Ltd." rather than "J. & G. Meakin, Ltd." due to an archival transcription slip on the initial J.',
  },
  tna_lab36_318_meakin_1967_68: {
    id: 'tna_lab36_318_meakin_1967_68',
    label:
      'The National Archives, Kew — LAB 36/318: Ministry of Labour Industrial Relations File — J. & G. Meakin Ltd, Eagle Pottery (1967–1968)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'LAB 36/318 (TNA Discovery C2033974)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2033974',
  },
  tna_d4452_1_7: {
    id: 'tna_d4452_1_7',
    label:
      'Staffordshire Record Office — D4452/2/3/1/7: Statutory Declaration relating to Homer Estate Deeds, Leek Road / Abbey Road, Bucknall (1924, executor William Adams Cowlishaw)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/3/1/7 (TNA Discovery 9fc69d12-3830-4d14-9c2a-180d948eddef)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9fc69d12-3830-4d14-9c2a-180d948eddef',
    accessNote:
      'TNA Discovery catalogue description only (original declaration uninspected). London Gazette Issue 26484 p. 936 (13 Feb 1894) resolves the SRO catalogue variant "William Adam Cowlishaw" as William Adams Cowlishaw, cross-linked to his local Potteries insolvency-practitioner notices (Issues 27067 p. 2172 and 28187 p. 7583).',
  },
  hansard_1948_05_12_river_board_trent: {
    id: 'hansard_1948_05_12_river_board_trent',
    label:
      'UK Parliament Historic Hansard — HC Deb 12 May 1948 Vol. 450: River Boards Bill Third Schedule (River Trent Basin Pollution)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 May 1948 Vol. 450',
    url: 'https://hansard.parliament.uk/commons/1948-05-12/debates/15552a42-772a-4cf7-b04f-2f4a01877a58/ThirdScheduleApplicationOfEnactMentsInRelationToRiverBoardAreas',
  },
  hansard_1957_01_22_hanley_sewage_works: {
    id: 'hansard_1957_01_22_hanley_sewage_works',
    label:
      'UK Parliament Historic Hansard — HC Deb 22 January 1957 Vol. 563: Hanley Sewage Works Capacity & River Trent Discharge',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 January 1957 Vol. 563 (HanleySewageWorks)',
    url: 'https://hansard.parliament.uk/commons/1957-01-22/debates/066e5ff2-f483-4110-87e1-8bd513efa93f/HanleySewageWorks',
  },
  hansard_1957_01_22_gas_liquor_effluent: {
    id: 'hansard_1957_01_22_gas_liquor_effluent',
    label:
      'UK Parliament Historic Hansard — HC Deb 22 January 1957 Vol. 563: Gas Liquor Effluent, Stoke-on-Trent & River Trent Pollution',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 January 1957 Vol. 563 (GasLiquorEffluentStokeOnTrent)',
    url: 'https://hansard.parliament.uk/commons/1957-01-22/debates/a44dc9b4-1d50-44d6-89f9-fd581e200ba3/GasLiquorEffluentStokeOnTrent',
  },
  tna_prob11_217_647_george_fenton_1651: {
    id: 'tna_prob11_217_647_george_fenton_1651',
    label:
      'The National Archives, Kew — PROB 11/217/647: Will of George Fenton, Husbandman of Bucknall, Staffordshire (proved 18 July 1651)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'PROB 11/217/647 (TNA Discovery D784814)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D784814',
  },
  tna_ir26_354_844_daniel_dale_1803: {
    id: 'tna_ir26_354_844_daniel_dale_1803',
    label:
      'The National Archives, Kew — IR 26/354/844: Death Duty Register Abstract — Administration of Daniel Dale, Yeoman of Bucknall (25 October 1803)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 26/354/844 (TNA Discovery D7182723)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7182723',
  },
  tna_ir26_359_280_samuel_dale_1809: {
    id: 'tna_ir26_359_280_samuel_dale_1809',
    label:
      'The National Archives, Kew — IR 26/359/280: Death Duty Register Abstract — Will of Samuel Dale, Gentleman of Bucknall (28 October 1809, proved at Lichfield)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 26/359/280 (TNA Discovery D7184262)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7184262',
  },
  tna_prob11_1951_135_hannah_empson_1841: {
    id: 'tna_prob11_1951_135_hannah_empson_1841',
    label:
      'The National Archives, Kew — PROB 11/1951/135: Will of Hannah Empson, Widow of Bucknall, Staffordshire (proved 8 September 1841)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'PROB 11/1951/135 (TNA Discovery D70122)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D70122',
  },
  tna_c1_344_67_bucknall_chancery_1504: {
    id: 'tna_c1_344_67_bucknall_chancery_1504',
    label:
      'The National Archives, Kew — C 1/344/67: Early Chancery Proceedings — Land in Bucknall, Staffordshire (1504–1515)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 1/344/67 (TNA Discovery C7467107)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7467107',
  },
  tna_c1_822_58_59_bucknall_chancery_1533: {
    id: 'tna_c1_822_58_59_bucknall_chancery_1533',
    label:
      'The National Archives, Kew — C 1/822/58–59: Early Chancery Proceedings — Bucknall Lands & Tenements (1533–1538)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 1/822/58-59 (TNA Discovery C7482540)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7482540',
  },
  tna_e326_7234_hulton_abbey_grant_1538: {
    id: 'tna_e326_7234_hulton_abbey_grant_1538',
    label:
      'The National Archives, Kew — E 326/7234: Ancient Deeds Series B — Pre-Dissolution Hulton Abbey Grant (1538–1539)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 326/7234 (TNA Discovery C4533087)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4533087',
  },
  tna_c6_42_91_bucknall_chancery_1659: {
    id: 'tna_c6_42_91_bucknall_chancery_1659',
    label:
      'The National Archives, Kew — C 6/42/91: Court of Chancery Collins Division — Bucknall Land Suit (1659)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 6/42/91 (TNA Discovery C5199450)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5199450',
  },
  tna_c6_79_126_bucknall_chancery_1670: {
    id: 'tna_c6_79_126_bucknall_chancery_1670',
    label:
      'The National Archives, Kew — C 6/79/126: Court of Chancery Collins Division — Bucknall Estate Dispute (1670)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 6/79/126 (TNA Discovery C5203649)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5203649',
  },
  tna_c11_1749_74_bucknall_chancery_1731: {
    id: 'tna_c11_1749_74_bucknall_chancery_1731',
    label:
      'The National Archives, Kew — C 11/1749/74: Court of Chancery Pleadings — Bucknall Tenement & Land Suit (1731)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 11/1749/74 (TNA Discovery C10508476)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10508476',
  },
  tna_c11_1770_78_bucknall_chancery_1731: {
    id: 'tna_c11_1770_78_bucknall_chancery_1731',
    label:
      'The National Archives, Kew — C 11/1770/78: Court of Chancery Pleadings — Bucknall Companion Suit (1731)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 11/1770/78 (TNA Discovery C10513451)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10513451',
  },
  tna_rg9_1933_census_1861_bucknall: {
    id: 'tna_rg9_1933_census_1861_bucknall',
    label:
      'The National Archives, Kew — RG 9/1933: 1861 Census of England & Wales — Hanley Sub-District, Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RG 9/1933 (TNA Discovery C3099968)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3099968',
  },
  tna_rg10_2861_census_1871_bucknall: {
    id: 'tna_rg10_2861_census_1871_bucknall',
    label:
      'The National Archives, Kew — RG 10/2861: 1871 Census of England & Wales — Hanley Sub-District, Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RG 10/2861 (TNA Discovery C3141901)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3141901',
  },
  tna_rg11_2721_census_1881_bucknall: {
    id: 'tna_rg11_2721_census_1881_bucknall',
    label:
      'The National Archives, Kew — RG 11/2721: 1881 Census of England & Wales — Hanley Sub-District, Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RG 11/2721 (TNA Discovery C3748873)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3748873',
  },
  tna_rg12_2169_census_1891_bucknall: {
    id: 'tna_rg12_2169_census_1891_bucknall',
    label:
      'The National Archives, Kew — RG 12/2169: 1891 Census of England & Wales — Hanley Sub-District, Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RG 12/2169 (TNA Discovery C3743614)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3743614',
  },
  tna_rg13_2603_census_1901_bucknall: {
    id: 'tna_rg13_2603_census_1901_bucknall',
    label:
      'The National Archives, Kew — RG 13/2603: 1901 Census of England & Wales — Hanley Sub-District, Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RG 13/2603 (TNA Discovery C10981257)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10981257',
  },
  tna_adm188_95_89210_charles_dutton: {
    id: 'tna_adm188_95_89210_charles_dutton',
    label:
      'The National Archives, Kew — ADM 188/95/89210: Royal Navy Service Record — Charles Henry Dutton (born Bucknall, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 188/95/89210 (TNA Discovery D6620245)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6620245',
  },
  tna_adm188_287_174684_arthur_oates: {
    id: 'tna_adm188_287_174684_arthur_oates',
    label:
      'The National Archives, Kew — ADM 188/287/174684: Royal Navy Service Record — Arthur Oates (born Bucknall, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 188/287/174684 (TNA Discovery D6688984)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6688984',
  },
  tna_adm188_304_182357_joseph_oates: {
    id: 'tna_adm188_304_182357_joseph_oates',
    label:
      'The National Archives, Kew — ADM 188/304/182357: Royal Navy Service Record — Joseph Oates (born Bucknall, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 188/304/182357 (TNA Discovery D6694176)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6694176',
  },
  tna_adm188_954_43807_george_lymer: {
    id: 'tna_adm188_954_43807_george_lymer',
    label:
      'The National Archives, Kew — ADM 188/954/43807: Royal Navy Service Record — George James Lymer (born Bucknall, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 188/954/43807 (TNA Discovery D7001646)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7001646',
  },
  tna_adm157_2803_53_bertram_padfield: {
    id: 'tna_adm157_2803_53_bertram_padfield',
    label:
      'The National Archives, Kew — ADM 157/2803/53: Royal Marines Attestation — Bertram James Padfield (born Bucknall, Staffordshire, 1920)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 157/2803/53 (TNA Discovery C16632680)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16632680',
  },
  tna_adm362_55_110_samuel_barlow: {
    id: 'tna_adm362_55_110_samuel_barlow',
    label:
      'The National Archives, Kew — ADM 362/55/110: Royal Navy Service Record — Samuel Barlow (born Bucknall, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ADM 362/55/110 (TNA Discovery C14788542)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14788542',
  },
  tna_wo416_60_359_george_caton_pow: {
    id: 'tna_wo416_60_359_george_caton_pow',
    label:
      'The National Archives, Kew — WO 416/60/359: WWII German POW Index Card — Pte George Caton, RASC (Bucknall, Staffordshire; Stalag XVIIIA Wolfsberg)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'WO 416/60/359 (TNA Discovery C16643753)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16643753',
  },
  london_gazette_25967_austin_bucknall_1889: {
    id: 'london_gazette_25967_austin_bucknall_1889',
    label:
      'The London Gazette — Issue 25967, p. 4658 (23 August 1889): William John Austin, Werrington Road, Bucknall Trade Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25967, p. 4658 (23 August 1889)',
    url: 'https://www.thegazette.co.uk/London/issue/25967/page/4658',
  },
  london_gazette_33850_washington_bucknall_1932: {
    id: 'london_gazette_33850_washington_bucknall_1932',
    label:
      'The London Gazette — Issue 33850, Supplement p. 4980 (29 July 1932): George Washington, 79 Werrington Road, Bucknall Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33850, suppl. p. 4980 (29 July 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33850/supplement/4980',
  },
  london_gazette_40063_ubberley_farm_estates_1954: {
    id: 'london_gazette_40063_ubberley_farm_estates_1954',
    label:
      'The London Gazette — Issue 40063, p. 112 (1 January 1954): Ubberley Farm Estates (Bucknall) Ltd Winding-Up Notice',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40063, p. 112 (1 January 1954)',
    url: 'https://www.thegazette.co.uk/London/issue/40063/page/112',
  },
  london_gazette_47181_baileys_garage_leek_rd_1977: {
    id: 'london_gazette_47181_baileys_garage_leek_rd_1977',
    label:
      'The London Gazette — Issue 47181, p. 4058 (24 March 1977): HM Land Registry Notice — Land at Rear of Leek Road, Bucknall (Baileys Garage Ltd)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47181, p. 4058 (24 March 1977)',
    url: 'https://www.thegazette.co.uk/London/issue/47181/page/4058',
  },

  // =========================================================================
  // Wave 52 — Bundle 4: Bucknall Parish, Chapel, School, Finney Gardens & WWI Depot Records (25 net-new; 8 already on main reused)
  // =========================================================================
  tna_ho129_371_11_bucknall_st_mary_1851: {
    id: 'tna_ho129_371_11_bucknall_st_mary_1851',
    label:
      'The National Archives, Kew — HO 129/371/11: 1851 Religious Census Return — Bucknall Parish Church (St Mary the Virgin, Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/371/11 (TNA Discovery C17370007)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370007',
  },
  tna_ho129_371_12_bagnall_chapel_1851: {
    id: 'tna_ho129_371_12_bagnall_chapel_1851',
    label:
      'The National Archives, Kew — HO 129/371/12: 1851 Religious Census Return — Bagnall Chapelry (Bucknall-cum-Bagnall Parish)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 129/371/12 (TNA Discovery C17370008)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370008',
  },
  tna_c54_19531_21_mossfield_methodist_1891: {
    id: 'tna_c54_19531_21_mossfield_methodist_1891',
    label:
      'The National Archives, Kew — C 54/19531/21: Chancery Close Roll — Mossfield Methodist Chapel Trust Deed (1891)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/19531/21 (TNA Discovery C19332580)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19332580',
  },
  london_gazette_42925_bethesda_bucknall_1963: {
    id: 'london_gazette_42925_bethesda_bucknall_1963',
    label:
      'The London Gazette — Issue 42925, p. 1633 (1963): Marriage Act Registration Notice — Bethesda Mission / Bucknall Old Road Chapel',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 42925, p. 1633 (1963)',
    url: 'https://www.thegazette.co.uk/London/issue/42925/page/1633',
  },
  london_gazette_43397_new_elim_bucknall_1964: {
    id: 'london_gazette_43397_new_elim_bucknall_1964',
    label:
      'The London Gazette — Issue 43397, p. 6534 (1964): Marriage Act Registration Notice — New Elim Church, Bucknall Old Road',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43397, p. 6534 (1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43397/page/6534',
  },
  tna_ed21_15919_bucknall_ce_school: {
    id: 'tna_ed21_15919_bucknall_ce_school',
    label:
      'The National Archives, Kew — ED 21/15919: Board of Education School File — Bucknall Church of England School (Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/15919 (TNA Discovery C5088419)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088419',
  },
  tna_ed21_61008_bucknall_ce_school: {
    id: 'tna_ed21_61008_bucknall_ce_school',
    label:
      'The National Archives, Kew — ED 21/61008: Ministry of Education School File — Bucknall C of E Primary School (Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/61008 (TNA Discovery C5311022)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311022',
  },
  tna_ed21_61009_bucknall_chapel_st_school: {
    id: 'tna_ed21_61009_bucknall_chapel_st_school',
    label:
      'The National Archives, Kew — ED 21/61009: Ministry of Education School File — Bucknall Chapel Street Temporary School',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/61009 (TNA Discovery C5311023)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311023',
  },
  tna_ed21_39673_abbey_hulton_junior_school: {
    id: 'tna_ed21_39673_abbey_hulton_junior_school',
    label:
      'The National Archives, Kew — ED 21/39673: Board of Education School File — Abbey Hulton Junior Council School',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/39673 (TNA Discovery C5258991)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5258991',
  },
  tna_ed21_39674_abbey_hulton_senior_school: {
    id: 'tna_ed21_39674_abbey_hulton_senior_school',
    label:
      'The National Archives, Kew — ED 21/39674: Board of Education School File — Abbey Hulton Senior Council School',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/39674 (TNA Discovery C5258992)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5258992',
  },
  tna_ed21_60998_abbey_hulton_council_school: {
    id: 'tna_ed21_60998_abbey_hulton_council_school',
    label:
      'The National Archives, Kew — ED 21/60998: Ministry of Education School File — Abbey Hulton Council School',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ED 21/60998 (TNA Discovery C5311012)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311012',
  },
  london_gazette_27797_light_railway_1905: {
    id: 'london_gazette_27797_light_railway_1905',
    label:
      'The London Gazette — Issue 27797, p. 3697 (23 May 1905): Light Railway Commissioners Application — Bucknall & Adderley Green Branches',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27797, p. 3697 (23 May 1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27797/page/3697',
  },
  london_gazette_45253_caldon_abstraction_1970: {
    id: 'london_gazette_45253_caldon_abstraction_1970',
    label:
      'The London Gazette — Issue 45253, p. 13680 (15 December 1970): Caldon Canal Industrial Water Abstraction Notice at Eastwood Road, Hanley',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45253, p. 13680 (15 December 1970)',
    url: 'https://www.thegazette.co.uk/London/issue/45253/page/13680',
  },
  london_gazette_45325_birches_head_weight_1971: {
    id: 'london_gazette_45325_birches_head_weight_1971',
    label:
      'The London Gazette — Issue 45325, p. 2561 (19 March 1971): Birches Head & Red Hills Canal Bridge Weight Limits and Leek Road Diversion Corridor',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45325, p. 2561 (19 March 1971)',
    url: 'https://www.thegazette.co.uk/London/issue/45325/page/2561',
  },
  london_gazette_52622_birches_head_metric_1991: {
    id: 'london_gazette_52622_birches_head_metric_1991',
    label:
      'The London Gazette — Issue 52622, p. 11919 (5 August 1991): Birches Head Canal Bridge 7.5-Tonne Metric Weight Restriction Order',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 52622, p. 11919 (5 August 1991)',
    url: 'https://www.thegazette.co.uk/London/issue/52622/page/11919',
  },
  hansard_1855_06_27_formation_of_parishes: {
    id: 'hansard_1855_06_27_formation_of_parishes',
    label:
      'UK Parliament Historic Hansard — HC Deb 27 June 1855: Formation, &c. of Parishes Bill (Stoke-upon-Trent & Bucknall Parish Context)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 June 1855 (e89ea4c8-a4aa-4ba4-958e-9ebee6066e0a)',
    url: 'https://hansard.parliament.uk/commons/1855-06-27/debates/e89ea4c8-a4aa-4ba4-958e-9ebee6066e0a/',
  },
  hansard_1902_03_03_mines_eight_hours_bucknall: {
    id: 'hansard_1902_03_03_mines_eight_hours_bucknall',
    label:
      'UK Parliament Historic Hansard — HC Deb 3 March 1902: Mines (Eight Hours) Bill — Bucknall Colliery Petition',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 3 March 1902 (29da6d09-fc74-44ed-947d-f4b9de3dbef4)',
    url: 'https://hansard.parliament.uk/commons/1902-03-03/debates/29da6d09-fc74-44ed-947d-f4b9de3dbef4/',
  },
  hansard_1907_03_27_coal_mines_eight_hours_bucknall: {
    id: 'hansard_1907_03_27_coal_mines_eight_hours_bucknall',
    label:
      'UK Parliament Historic Hansard — HC Deb 27 March 1907: Coal Mines (Eight Hours) Bill — Bucknall Petition',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 March 1907 (fac77aea-a825-41ff-888f-0863646d2ad9)',
    url: 'https://hansard.parliament.uk/commons/1907-03-27/debates/fac77aea-a825-41ff-888f-0863646d2ad9/',
  },
  hansard_1923_07_31_stoke_corporation_clause_107: {
    id: 'hansard_1923_07_31_stoke_corporation_clause_107',
    label:
      'UK Parliament Historic Hansard — HC Deb 31 July 1923: Stoke-on-Trent Corporation Bill Clause 107 (Omnibus Regulation)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 July 1923 (1b1ee4b5-4a73-4814-9441-7d18cfa53b71)',
    url: 'https://hansard.parliament.uk/commons/1923-07-31/debates/1b1ee4b5-4a73-4814-9441-7d18cfa53b71/',
  },
  hansard_1937_03_03_north_staffs_road_transport: {
    id: 'hansard_1937_03_03_north_staffs_road_transport',
    label:
      'UK Parliament Historic Hansard — HC Deb 3 March 1937: North Staffordshire Road Transport Board Bill',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 3 March 1937 (63c5fa96-bf44-416f-8fae-f3c64ca9802a)',
    url: 'https://hansard.parliament.uk/commons/1937-03-03/debates/63c5fa96-bf44-416f-8fae-f3c64ca9802a/',
  },
  hansard_1963_03_27_caldon_canal_closure: {
    id: 'hansard_1963_03_27_caldon_canal_closure',
    label:
      'UK Parliament Historic Hansard — HC Deb 27 March 1963: Caldon Canal, Staffordshire Closure Debate',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 March 1963 (27ec870c-3d0f-455b-bd11-75f75865d7fe)',
    url: 'https://hansard.parliament.uk/commons/1963-03-27/debates/27ec870c-3d0f-455b-bd11-75f75865d7fe/',
  },
  hansard_1968_07_22_transport_bill_caldon_lords: {
    id: 'hansard_1968_07_22_transport_bill_caldon_lords',
    label:
      'UK Parliament Historic Hansard — HL Deb 22 July 1968: Transport Bill Lords Amendments 274 & 275 (Caldon Canal Cruiseway Status)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HL Deb 22 July 1968 (228f0bf0-c3e9-4e15-84c0-ee8e24daf135)',
    url: 'https://hansard.parliament.uk/lords/1968-07-22/debates/228f0bf0-c3e9-4e15-84c0-ee8e24daf135/',
  },
  hansard_2020_10_07_flooding_staffordshire_bucknall: {
    id: 'hansard_2020_10_07_flooding_staffordshire_bucknall',
    label:
      'UK Parliament Hansard — HC Deb 7 October 2020: Flooding: Staffordshire (Bucknall Park & Hulton Abbey Park)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 7 October 2020 (15FC9CA3-C786-4DB2-B1BD-4C6B35D34011)',
    url: 'https://hansard.parliament.uk/commons/2020-10-07/debates/15FC9CA3-C786-4DB2-B1BD-4C6B35D34011/',
  },
  // =========================================================================
  // Wave 53 — Bundle 1: 106 Staffordshire Past Track Corridor Photographs
  // =========================================================================
  bfa_eaw036095: {
    id: 'bfa_eaw036095',
    label:
      'Britain from Above (Aerofilms) — EAW036095: Trent Sanitary Works, Joiners Square / Hanley (18 May 1951, SJ889470)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036095',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036095',
  },
  bfa_eaw036097: {
    id: 'bfa_eaw036097',
    label:
      'Britain from Above (Aerofilms) — EAW036097: Trent Sanitary Works, Joiners Square / Hanley (18 May 1951, SJ889470)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036097',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036097',
  },
  bfa_eaw036098: {
    id: 'bfa_eaw036098',
    label:
      'Britain from Above (Aerofilms) — EAW036098: Trent Sanitary Works, Joiners Square / Hanley (18 May 1951, SJ889470)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036098',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036098',
  },
  bfa_eaw036101: {
    id: 'bfa_eaw036101',
    label:
      'Britain from Above (Aerofilms) — EAW036101: Imperial Pottery, Joiners Square / Hanley (18 May 1951, SJ888469)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036101',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036101',
  },
  bfa_epw028007: {
    id: 'bfa_epw028007',
    label: 'Britain from Above (Aerofilms) — EPW028007: Etruria Road, Hanley (July 1929, SJ880476)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028007',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028007',
  },
  bfa_epw028010: {
    id: 'bfa_epw028010',
    label: 'Britain from Above (Aerofilms) — EPW028010: Hanley town centre (July 1929, SJ882475)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028010',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028010',
  },
  bfa_epw041801: {
    id: 'bfa_epw041801',
    label: 'Britain from Above (Aerofilms) — EPW041801: Hanley Park (June 1933, SJ882460)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041801',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041801',
  },
  bfa_epw042666: {
    id: 'bfa_epw042666',
    label:
      'Britain from Above (Aerofilms) — EPW042666: Westwood and New Mills, Hanley (August 1933, SJ886467)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042666',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042666',
  },
  bfa_epw042667: {
    id: 'bfa_epw042667',
    label:
      'Britain from Above (Aerofilms) — EPW042667: Central Mill, Hanley (August 1933, SJ887464)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042667',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042667',
  },
  bfa_epw042672: {
    id: 'bfa_epw042672',
    label:
      'Britain from Above (Aerofilms) — EPW042672: Harrison and Son Phoenix Chemical Works, Hanley (August 1933, SJ886477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042672',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042672',
  },
  bfa_epw042673: {
    id: 'bfa_epw042673',
    label:
      'Britain from Above (Aerofilms) — EPW042673: Harrison and Son Phoenix Chemical Works, Hanley (August 1933, SJ886477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042673',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042673',
  },
  bfa_epw042674: {
    id: 'bfa_epw042674',
    label:
      'Britain from Above (Aerofilms) — EPW042674: Harrison and Son Phoenix Chemical Works, Hanley (August 1933, SJ886477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042674',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042674',
  },
  bfa_epw042675: {
    id: 'bfa_epw042675',
    label:
      'Britain from Above (Aerofilms) — EPW042675: Harrison and Son Phoenix Chemical Works, Hanley (August 1933, SJ886477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042675',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042675',
  },
  bfa_epw042676: {
    id: 'bfa_epw042676',
    label:
      'Britain from Above (Aerofilms) — EPW042676: Harrison and Son Phoenix Chemical Works, Hanley (August 1933, SJ886477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042676',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042676',
  },
  bfa_epw045335: {
    id: 'bfa_epw045335',
    label:
      'Britain from Above (Aerofilms) — EPW045335: Fairfield, Britannia and Vulcan Potteries, Slippery Lane, Hanley (July 1934, SJ879472)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045335',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045335',
  },
  bfa_epw045337: {
    id: 'bfa_epw045337',
    label:
      'Britain from Above (Aerofilms) — EPW045337: Fairfield, Britannia and Vulcan Potteries, Slippery Lane, Hanley (July 1934, SJ879472)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045337',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045337',
  },
  bfa_epw045339: {
    id: 'bfa_epw045339',
    label:
      'Britain from Above (Aerofilms) — EPW045339: Fairfield, Britannia and Vulcan Potteries, Slippery Lane, Hanley (July 1934, SJ878472)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045339',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045339',
  },
  bfa_epw047683: {
    id: 'bfa_epw047683',
    label:
      'Britain from Above (Aerofilms) — EPW047683: Greyhound Racing Track, Hanley (June 1935, SJ877472)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047683',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047683',
  },
  bfa_epw053353: {
    id: 'bfa_epw053353',
    label: 'Britain from Above (Aerofilms) — EPW053353: Hanley town centre (30 May 1937, SJ883476)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW053353',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053353',
  },
  bfa_epw053354: {
    id: 'bfa_epw053354',
    label: 'Britain from Above (Aerofilms) — EPW053354: Hanley town centre (30 May 1937, SJ883477)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW053354',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053354',
  },
  bfa_epw058277: {
    id: 'bfa_epw058277',
    label:
      'Britain from Above (Aerofilms) — EPW058277: Howard Pottery, Caldon Canal and Cauldon Place, Hanley (22 July 1938, SJ879465)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW058277',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058277',
  },
  bfa_epw058278: {
    id: 'bfa_epw058278',
    label:
      'Britain from Above (Aerofilms) — EPW058278: Howard Pottery, Caldon Canal and Cauldon Place, Hanley (22 July 1938, SJ879465)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW058278',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058278',
  },
  bfa_epw058280: {
    id: 'bfa_epw058280',
    label:
      'Britain from Above (Aerofilms) — EPW058280: Howard Pottery, Caldon Canal and Cauldon Place, Hanley (22 July 1938, SJ879465)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW058280',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058280',
  },
  bfa_epw058282: {
    id: 'bfa_epw058282',
    label:
      'Britain from Above (Aerofilms) — EPW058282: Howard Pottery, Caldon Canal and Cauldon Place, Hanley (22 July 1938, SJ879465)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW058282',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW058282',
  },

  // =========================================================================
  // Wave 53 — Bundle 3: 28 CRT, SMG/NRM & Wellcome National Archive Visuals
  // =========================================================================
  nls_os_natgrid_1250: {
    id: 'nls_os_natgrid_1250',
    label:
      'National Library of Scotland — OS 1:1,250 National Grid (1944–1972) House-Plot Corridor Tiles (SJ 8947)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'primary',
    archiveRef: 'NLS OS 1:1,250 National Grid (1944–1972)',
    url: 'https://maps.nls.uk/os/national-grid/',
  },
  nls_bartholomew_halfinch: {
    id: 'nls_bartholomew_halfinch',
    label:
      'National Library of Scotland — Bartholomew Half-Inch to the Mile Great Britain (1897–1907)',
    repository: 'National Library of Scotland / John Bartholomew & Son',
    sourceTier: 'primary',
    archiveRef: 'NLS Bartholomew Half-Inch (1897–1907)',
    url: 'https://maps.nls.uk/bartholomew/gb/',
  },
  nls_os_1inch_revised_colour: {
    id: 'nls_os_1inch_revised_colour',
    label:
      'National Library of Scotland — OS One-Inch Revised New Series Coloured Hills (1898–1904)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'primary',
    archiveRef: 'NLS OS One-Inch Revised New Series Coloured Hills (1898–1904)',
    url: 'https://maps.nls.uk/os/one-inch-revised-new-series/',
  },
  os_25inch_staffs_xii_14_1924: {
    id: 'os_25inch_staffs_xii_14_1924',
    label:
      'Ordnance Survey 25-inch Staffordshire Sheet XII.14 (Revised 1922, Published 1924 — Trent Terrace & Disused Hanley & Bucknall Colliery; NLS County Index)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'primary',
    archiveRef: 'OS 25-inch Staffs XII.14 (1924 edition — NLS Staffordshire county series)',
    url: 'https://maps.nls.uk/os/25inch-england-and-wales/staffordshire/#xii-14-1924',
    accessNote:
      'Verified NLS Staffordshire 25-inch county series reference for the 1924 1:2,500 revision of Sheet XII.14 showing completed 41-bay Trent Terrace and adjacent colliery marked disused (corrected from mislinked Derbyshire Sheet LIV.9 viewer ID 114590744).',
  },
  os_25inch_staffs_xii_14_1937: {
    id: 'os_25inch_staffs_xii_14_1937',
    label:
      'Ordnance Survey 25-inch Staffordshire Sheet XII.14 (Revised 1937, Published 1938 — Interwar Abbey Hulton & Leek Road Corridor; NLS County Index)',
    repository: 'National Library of Scotland / Ordnance Survey',
    sourceTier: 'primary',
    archiveRef: 'OS 25-inch Staffs XII.14 (1937 revision — county index reference)',
    url: 'https://maps.nls.uk/os/25inch-england-and-wales/staffordshire/',
    accessNote:
      'NLS Staffordshire 25-inch county index entry for the 1937 1:2,500 revision of Sheet XII.14; standalone digitized visual plate for Trent Terrace is not yet published on NLS (offline reference at TNA / British Library).',
  },
  tna_os67_24898_sj9047: {
    id: 'tna_os67_24898_sj9047',
    label:
      'TNA OS 67/24898 (1943–1983 OS National Grid 1:1,250 / 1:2,500 Record Map SJ9047 — Bucknall Village & Ruxley Road)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 67/24898 (C11383431, SJ9047)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11383431',
    accessNote:
      'Adjoining eastern National Grid 1-km record map covering Bucknall village, Ruxley Road, and Eaves Lane; offline original at TNA Kew.',
  },
  tna_os67_24899_sj9048: {
    id: 'tna_os67_24899_sj9048',
    label:
      'TNA OS 67/24899 (1943–1983 OS National Grid 1:1,250 / 1:2,500 Record Map SJ9048 — Abbey Hulton & Hulton Abbey)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 67/24899 (C11383432, SJ9048)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11383432',
    accessNote:
      'Adjoining north-eastern National Grid 1-km record map covering Abbey Hulton, Hulton Abbey, and Carmountside; offline original at TNA Kew.',
  },
  // =========================================================================
  // Wave 63 — Historic Photos, Aerials & Primary Corridor Records
  // =========================================================================
  bfa_epw054097: {
    id: 'bfa_epw054097',
    label:
      'Britain from Above 1937 EPW054097 — The Foley Potteries, Fenton, 1937 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054097',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054097',
  },
  bfa_eaw013139: {
    id: 'bfa_eaw013139',
    label:
      'Britain from Above 1948 EAW013139 — T.T. Industries Ltd Works, Fenton Colliery and environs, Fenton, from the south-east, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013139',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013139',
  },
  bfa_eaw013249: {
    id: 'bfa_eaw013249',
    label:
      'Britain from Above 1948 EAW013249 — T.T. Industries Ltd Works and environs, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013249',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013249',
  },
  bfa_eaw013141: {
    id: 'bfa_eaw013141',
    label:
      'Britain from Above 1948 EAW013141 — T.T. Industries Ltd Works and environs, Fenton, from the south, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013141',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013141',
  },
  bfa_eaw013246: {
    id: 'bfa_eaw013246',
    label:
      'Britain from Above 1948 EAW013246 — T.T. Industries Ltd Works and the Oldfield Brick Works, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013246',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013246',
  },
  bfa_eaw013245: {
    id: 'bfa_eaw013245',
    label:
      'Britain from Above 1948 EAW013245 — T.T. Industries Ltd Works and the Oldfield Brick Works, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013245',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013245',
  },
  bfa_eaw013140: {
    id: 'bfa_eaw013140',
    label:
      'Britain from Above 1948 EAW013140 — T.T. Industries Ltd Works and environs, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013140',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013140',
  },
  bfa_eaw013247: {
    id: 'bfa_eaw013247',
    label:
      'Britain from Above 1948 EAW013247 — T.T. Industries Ltd Works and environs, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013247',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013247',
  },
  bfa_epw054094: {
    id: 'bfa_epw054094',
    label:
      'Britain from Above 1937 EPW054094 — Mount Tabor Chapel and potteries off Market Street, Fenton, 1937 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054094',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054094',
  },
  bfa_eaw013250: {
    id: 'bfa_eaw013250',
    label:
      'Britain from Above 1948 EAW013250 — T.T. Industries Ltd Works, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013250',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013250',
  },
  bfa_eaw013138: {
    id: 'bfa_eaw013138',
    label:
      'Britain from Above 1948 EAW013138 — T.T. Industries Ltd Works and Fenton Colliery, Fenton, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013138',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013138',
  },
  bfa_eaw013248: {
    id: 'bfa_eaw013248',
    label:
      'Britain from Above 1948 EAW013248 — T.T. Industries Ltd Works and environs, Fenton, from the south, 1948 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW013248',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW013248',
  },
  bfa_epw054092: {
    id: 'bfa_epw054092',
    label:
      'Britain from Above 1937 EPW054092 — Albert Square and Church Street, Fenton, 1937 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054092',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054092',
  },
  bfa_epw047682: {
    id: 'bfa_epw047682',
    label:
      'Britain from Above 1935 EPW047682 — The Victoria Football Ground and environs, Stoke-on-Trent, 1935 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047682',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047682',
  },
  bfa_epw028009: {
    id: 'bfa_epw028009',
    label:
      'Britain from Above 1929 EPW028009 — The Shelton Iron and Steel Works and environs, Hanley, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028009',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028009',
  },
  bfa_epw041798: {
    id: 'bfa_epw041798',
    label:
      'Britain from Above 1933 EPW041798 — The city centre, Stoke-on-Trent, from the south-east, 1933 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041798',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041798',
  },
  bfa_epw045338: {
    id: 'bfa_epw045338',
    label:
      'Britain from Above 1934 EPW045338 — The Fairfield Pottery alongside the Britannia Earthenware Pottery and Slippery Lane, Hanley, 1934 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045338',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045338',
  },
  bfa_epw045336: {
    id: 'bfa_epw045336',
    label:
      'Britain from Above 1934 EPW045336 — The Fairfield Pottery alongside the Britannia Earthenware Pottery and the Greyhound Racing Track, Hanley, 1934 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045336',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045336',
  },
  bfa_epw047681: {
    id: 'bfa_epw047681',
    label:
      'Britain from Above 1935 EPW047681 — The railway station and environs, Stoke-on-Trent, 1935 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047681',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047681',
  },
  bfa_epw054098: {
    id: 'bfa_epw054098',
    label:
      'Britain from Above 1937 EPW054098 — Campbell Place and environs, Stoke-on-Trent, 1937 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054098',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054098',
  },
  bfa_epw054095: {
    id: 'bfa_epw054095',
    label:
      'Britain from Above 1937 EPW054095 — High Street and the area around the Old Town Hall, Stoke-on-Trent, 1937 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054095',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054095',
  },
  bfa_epw041803: {
    id: 'bfa_epw041803',
    label:
      'Britain from Above 1933 EPW041803 — The city centre, Stoke-on-Trent, from the south-west, 1933 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041803',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041803',
  },
  bfa_epw020012: {
    id: 'bfa_epw020012',
    label:
      'Britain from Above 1927 EPW020012 — The Campbell Tile Works, Crescent Potteries and environs, Stoke-on-Trent, 1927 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020012',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020012',
  },
  bfa_epw041711: {
    id: 'bfa_epw041711',
    label:
      'Britain from Above 1933 EPW041711 — The Campbell Tile Works alongside the Newcastle Under Lyme Canal, Stoke-on-Trent, 1933 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041711',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041711',
  },
  bfa_epw041799: {
    id: 'bfa_epw041799',
    label:
      'Britain from Above 1933 EPW041799 — The city centre, Stoke-on-Trent, from the south-west, 1933 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041799',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041799',
  },
  bfa_epw023582: {
    id: 'bfa_epw023582',
    label:
      'Britain from Above 1928 EPW023582 — Hanley Cemetery and the Cliffe Vale Pottery Works, Hanley, from the south-east, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023582',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023582',
  },
  bfa_epw023585: {
    id: 'bfa_epw023585',
    label:
      'Britain from Above 1928 EPW023585 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023585',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023585',
  },
  bfa_epw026976: {
    id: 'bfa_epw026976',
    label:
      'Britain from Above 1929 EPW026976 — The Cliffe Vale Potteries, Hanley Cemetery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026976',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026976',
  },
  bfa_epw023580: {
    id: 'bfa_epw023580',
    label:
      'Britain from Above 1928 EPW023580 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023580',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023580',
  },
  bfa_epw026975: {
    id: 'bfa_epw026975',
    label:
      'Britain from Above 1929 EPW026975 — The Cliffe Vale Potteries, Hanley Cemetery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026975',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026975',
  },
  bfa_epw023581: {
    id: 'bfa_epw023581',
    label:
      'Britain from Above 1928 EPW023581 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023581',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023581',
  },
  bfa_epw023578: {
    id: 'bfa_epw023578',
    label:
      'Britain from Above 1928 EPW023578 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023578',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023578',
  },
  bfa_epw023584: {
    id: 'bfa_epw023584',
    label:
      'Britain from Above 1928 EPW023584 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023584',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023584',
  },
  bfa_epw023579: {
    id: 'bfa_epw023579',
    label:
      'Britain from Above 1928 EPW023579 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023579',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023579',
  },
  bfa_epw023577: {
    id: 'bfa_epw023577',
    label:
      'Britain from Above 1928 EPW023577 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023577',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023577',
  },
  bfa_epw027586: {
    id: 'bfa_epw027586',
    label:
      'Britain from Above 1929 EPW027586 — The Cliffe Vale Potteries and the Hanley Cemetery, Stoke-on-Trent, 1929. This image has been produced from a damaged negative. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW027586',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW027586',
  },
  bfa_epw023583: {
    id: 'bfa_epw023583',
    label:
      'Britain from Above 1928 EPW023583 — The Cliffe Vale Pottery Works and environs, Hanley, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023583',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023583',
  },
  bfa_epw020068: {
    id: 'bfa_epw020068',
    label:
      'Britain from Above 1927 EPW020068 — The Potteries, Stoke-On-Trent, from the south-west, 1927 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020068',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020068',
  },
  bfa_eaw020983: {
    id: 'bfa_eaw020983',
    label:
      'Britain from Above 1949 EAW020983 — Part of the Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020983',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020983',
  },
  bfa_eaw020980: {
    id: 'bfa_eaw020980',
    label:
      'Britain from Above 1949 EAW020980 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020980',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020980',
  },
  bfa_eaw020984: {
    id: 'bfa_eaw020984',
    label:
      'Britain from Above 1949 EAW020984 — The Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020984',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020984',
  },
  bfa_eaw020982: {
    id: 'bfa_eaw020982',
    label:
      'Britain from Above 1949 EAW020982 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020982',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020982',
  },
  bfa_eaw020978: {
    id: 'bfa_eaw020978',
    label:
      'Britain from Above 1949 EAW020978 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a damaged negative. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020978',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020978',
  },
  bfa_eaw020981: {
    id: 'bfa_eaw020981',
    label:
      'Britain from Above 1949 EAW020981 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020981',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020981',
  },
  bfa_eaw020986a: {
    id: 'bfa_eaw020986a',
    label:
      "Britain from Above 1949 EAW020986A — Etruria Gas Works, Stoke-on-Trent, 1949. This image was modified by the Aerofilms Ltd Artists' Department and has been produced from a copy-negative. (wider Potteries corridor-edge context west of OS Easting 389000)",
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020986A',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020986A',
  },
  bfa_eaw020986: {
    id: 'bfa_eaw020986',
    label:
      'Britain from Above 1949 EAW020986 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a damaged print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020986',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020986',
  },
  bfa_eaw020987: {
    id: 'bfa_eaw020987',
    label:
      'Britain from Above 1949 EAW020987 — The Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020987',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020987',
  },
  bfa_eaw020979: {
    id: 'bfa_eaw020979',
    label:
      'Britain from Above 1949 EAW020979 — Etruria Gas Works, Stoke-on-Trent, 1949. This image has been produced from a damaged negative. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020979',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020979',
  },
  bfa_eaw020985: {
    id: 'bfa_eaw020985',
    label:
      'Britain from Above 1949 EAW020985 — The Etruria Gas Works and environs, Stoke-on-Trent, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW020985',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW020985',
  },
  bfa_epw029554: {
    id: 'bfa_epw029554',
    label:
      'Britain from Above 1929 EPW029554 — Josiah Wedgwood Etruria Potteries, Etruria, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW029554',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW029554',
  },
  bfa_epw029557: {
    id: 'bfa_epw029557',
    label:
      'Britain from Above 1929 EPW029557 — Josiah Wedgwood Etruria Potteries, Etruria, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW029557',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW029557',
  },
  bfa_epw029553: {
    id: 'bfa_epw029553',
    label:
      'Britain from Above 1929 EPW029553 — Josiah Wedgwood Etruria Potteries, Etruria, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW029553',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW029553',
  },
  bfa_epw029556: {
    id: 'bfa_epw029556',
    label:
      'Britain from Above 1929 EPW029556 — Josiah Wedgwood Etruria Potteries, Etruria, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW029556',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW029556',
  },
  bfa_epw029555: {
    id: 'bfa_epw029555',
    label:
      'Britain from Above 1929 EPW029555 — Josiah Wedgwood Etruria Potteries, Etruria, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW029555',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW029555',
  },
  bfa_epw020019: {
    id: 'bfa_epw020019',
    label:
      'Britain from Above 1927 EPW020019 — The Etruria Steel Works, Etruria, 1927 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020019',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020019',
  },
  bfa_epw026974: {
    id: 'bfa_epw026974',
    label:
      'Britain from Above 1929 EPW026974 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026974',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026974',
  },
  bfa_epw023570: {
    id: 'bfa_epw023570',
    label:
      'Britain from Above 1928 EPW023570 — The Etruria Pottery Works and environs, Etruria, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023570',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023570',
  },
  bfa_epw023568: {
    id: 'bfa_epw023568',
    label:
      'Britain from Above 1928 EPW023568 — The Etruria Pottery Works and environs, Etruria, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023568',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023568',
  },
  bfa_epw023569: {
    id: 'bfa_epw023569',
    label:
      'Britain from Above 1928 EPW023569 — The Etruria Pottery Works and environs, Etruria, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023569',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023569',
  },
  bfa_epw026977: {
    id: 'bfa_epw026977',
    label:
      'Britain from Above 1929 EPW026977 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026977',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026977',
  },
  bfa_epw020018: {
    id: 'bfa_epw020018',
    label:
      'Britain from Above 1927 EPW020018 — The Etruria Steel Works, Etruria, 1927 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020018',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020018',
  },
  bfa_epw026969: {
    id: 'bfa_epw026969',
    label:
      'Britain from Above 1929 EPW026969 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026969',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026969',
  },
  bfa_epw026971: {
    id: 'bfa_epw026971',
    label:
      'Britain from Above 1929 EPW026971 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026971',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026971',
  },
  bfa_epw026970: {
    id: 'bfa_epw026970',
    label:
      'Britain from Above 1929 EPW026970 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026970',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026970',
  },
  bfa_epw026968: {
    id: 'bfa_epw026968',
    label:
      'Britain from Above 1929 EPW026968 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026968',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026968',
  },
  bfa_epw026978: {
    id: 'bfa_epw026978',
    label:
      'Britain from Above 1929 EPW026978 — The Etruria Pottery and environs, Hartshill, 1929 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026978',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026978',
  },
  bfa_epw023571: {
    id: 'bfa_epw023571',
    label:
      'Britain from Above 1928 EPW023571 — The Etruria Pottery Works and environs, Etruria, 1928 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW023571',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW023571',
  },
  bfa_epw020065: {
    id: 'bfa_epw020065',
    label:
      'Britain from Above 1927 EPW020065 — The Etruria Pottery and the Etruscan Street Gasworks, Hartshill, 1927 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020065',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020065',
  },
  bfa_eaw021619: {
    id: 'bfa_eaw021619',
    label:
      'Britain from Above 1949 EAW021619 — Wengers Ltd Ceramic Colour and Chemical Works and environs, Etruria, 1949. This image has been produced from a print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021619',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021619',
  },
  bfa_eaw021623: {
    id: 'bfa_eaw021623',
    label:
      'Britain from Above 1949 EAW021623 — Wengers Ltd Ceramic Colour and Chemical Works and environs, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021623',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021623',
  },
  bfa_eaw021617: {
    id: 'bfa_eaw021617',
    label:
      'Britain from Above 1949 EAW021617 — Wengers Ltd Ceramic Colour and Chemical Works, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021617',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021617',
  },
  bfa_epw038492: {
    id: 'bfa_epw038492',
    label:
      'Britain from Above 1932 EPW038492 — The Wengers Ltd Ceramic Colour and Chemical Works and environs, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038492',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038492',
  },
  bfa_eaw021620: {
    id: 'bfa_eaw021620',
    label:
      'Britain from Above 1949 EAW021620 — Wengers Ltd Ceramic Colour and Chemical Works and environs, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021620',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021620',
  },
  bfa_eaw021624: {
    id: 'bfa_eaw021624',
    label:
      'Britain from Above 1949 EAW021624 — Wengers Ltd Ceramic Colour and Chemical Works and environs, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021624',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021624',
  },
  bfa_epw038491: {
    id: 'bfa_epw038491',
    label:
      'Britain from Above 1932 EPW038491 — The Wengers Ltd Ceramic Colour and Chemical Works and environs, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038491',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038491',
  },
  bfa_eaw021618: {
    id: 'bfa_eaw021618',
    label:
      'Britain from Above 1949 EAW021618 — Wengers Ltd Ceramic Colour and Chemical Works, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021618',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021618',
  },
  bfa_epw038489: {
    id: 'bfa_epw038489',
    label:
      'Britain from Above 1932 EPW038489 — The Wengers Ltd Ceramic Colour and Chemical Works, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038489',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038489',
  },
  bfa_epw038493: {
    id: 'bfa_epw038493',
    label:
      'Britain from Above 1932 EPW038493 — The Wengers Ltd Ceramic Colour and Chemical Works and the Albion Pottery Works, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038493',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038493',
  },
  bfa_eaw021621: {
    id: 'bfa_eaw021621',
    label:
      'Britain from Above 1949 EAW021621 — Wengers Ltd Ceramic Colour and Chemical Works, Etruria, 1949. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021621',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021621',
  },
  bfa_eaw021622: {
    id: 'bfa_eaw021622',
    label:
      'Britain from Above 1949 EAW021622 — Wengers Ltd Ceramic Colour and Chemical Works, Etruria, 1949. This image has been produced from a print. (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW021622',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW021622',
  },
  bfa_epw038488: {
    id: 'bfa_epw038488',
    label:
      'Britain from Above 1932 EPW038488 — The Wengers Ltd Ceramic Colour and Chemical Works and the Etruria Pottery Works, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038488',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038488',
  },
  bfa_epw038485: {
    id: 'bfa_epw038485',
    label:
      'Britain from Above 1932 EPW038485 — Wengers Ltd. Ceramic Colour and Chemical Works, the Basford Tileries and environs, Stoke-on-Trent, 1932 (wider Potteries corridor-edge context west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038485',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038485',
  },
  tna_bt51_107_371877: {
    id: 'tna_bt51_107_371877',
    label:
      'TNA BT 51/107/371877 (22 March 1901 — Registered Design 371877, Johnson Brothers (Hanley) Ltd., Trent Sanitary Works)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'BT 51/107/371877 (C22061343)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C22061343',
  },
  tna_bt51_76_229050: {
    id: 'tna_bt51_76_229050',
    label:
      'TNA BT 51/76/229050 (14 March 1894 — Registered Design 229050, Johnson Brothers (Hanley) Ltd.)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'BT 51/76/229050 (C10191105)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10191105',
  },
  tna_req2_6_139: {
    id: 'tna_req2_6_139',
    label:
      'TNA REQ 2/6/139 (1492–1519 — Court of Requests proceedings involving the Abbot of Hulton Abbey)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'REQ 2/6/139 (C9248828)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9248828',
  },
  tna_sc2_202_63: {
    id: 'tna_sc2_202_63',
    label:
      'TNA SC 2/202/63 (1538–1550 — Manorial Court Rolls for Horton, Endon, Stanley, Rushton & Bagnall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'SC 2/202/63 (C5501075)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5501075',
  },
  tna_os26_9577: {
    id: 'tna_os26_9577',
    label:
      'TNA OS 26/9577 (1851 — Ordnance Survey Boundary Remark Book for Burslem: Abbey Hulton & Rushton Grange)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 26/9577 (C4934220)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4934220',
  },
  tna_mh13_40_86: {
    id: 'tna_mh13_40_86',
    label:
      'TNA MH 13/40/86 (10 May 1850 — General Board of Health correspondence from Edward Walley of Rushton Grange)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'MH 13/40/86 (C14196255)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14196255',
  },
  tna_rg10_2854: {
    id: 'tna_rg10_2854',
    label: 'TNA RG 10/2854 (1871 Census — Burslem Sub-District 3E: Rushton Grange & Abbey Hulton)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'RG 10/2854 (C3141894)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3141894',
  },
  hansard_2007_03_27_stanley_reservoir: {
    id: 'hansard_2007_03_27_stanley_reservoir',
    label:
      'UK Parliament Hansard — HC Deb 27 March 2007: Inland Waterways (West Midlands) — Stanley Reservoir water supply',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 March 2007 (07032830000001)',
    url: 'https://hansard.parliament.uk/Commons/2007-03-27/debates/07032830000001/InlandWaterways(WestMidlands)',
  },
  hansard_2009_11_30_caldon_leek_breach: {
    id: 'hansard_2009_11_30_caldon_leek_breach',
    label:
      'UK Parliament Hansard — HC Deb 30 November 2009: British Waterways — Caldon Canal Leek arm breach',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 30 November 2009 (09120112000002)',
    url: 'https://hansard.parliament.uk/Commons/2009-11-30/debates/09120112000002/BritishWaterways',
  },
  hansard_2010_07_07_caldon_canal_hunt: {
    id: 'hansard_2010_07_07_caldon_canal_hunt',
    label:
      'UK Parliament Hansard — HC Deb 7 July 2010: British Waterways — Tristram Hunt on Caldon Canal',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 7 July 2010 (10070761000002)',
    url: 'https://hansard.parliament.uk/Commons/2010-07-07/debates/10070761000002/BritishWaterways',
  },
  gazette_1964_43535_p67_johnson_bros: {
    id: 'gazette_1964_43535_p67_johnson_bros',
    label:
      'London Gazette Issue 43535 Supplement p. 67 (29 December 1964 — Johnson Brothers (Hanley) Ltd. Royal Warrant)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43535 Supp p. 67',
    url: 'https://www.thegazette.co.uk/London/issue/43535/supplement/67',
  },
  gazette_1966_43953_p4720_johnson_bros: {
    id: 'gazette_1966_43953_p4720_johnson_bros',
    label:
      'London Gazette Issue 43953 Supplement p. 4720 (15 April 1966 — Johnson Brothers (Hanley) Ltd.)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43953 Supp p. 4720',
    url: 'https://www.thegazette.co.uk/London/issue/43953/supplement/4720',
  },
  gazette_2011_caldon_conservation_area: {
    id: 'gazette_2011_caldon_conservation_area',
    label:
      'London Gazette Notice L-59690-1294977 (4 February 2011 — Caldon Canal Conservation Area statutory notice)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-59690-1294977',
    url: 'https://www.thegazette.co.uk/notice/L-59690-1294977',
  },
  tna_d4452_1_29_1_10_leek_road_hanley: {
    id: 'tna_d4452_1_29_1_10_leek_road_hanley',
    label:
      'Staffordshire RO D4452/1/29/1/10 (Papers relating to 6 houses in Leek Road, Hanley, Nos. 112–122, 1900–1907)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/1/29/1/10',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fd2cfa3b-fd7a-4cfc-9b16-fd4b530f56f0',
  },
  gazette_1833_19026_p444_charles_sherratt: {
    id: 'gazette_1833_19026_p444_charles_sherratt',
    label:
      'London Gazette Issue 19026 p. 444 (1 March 1833 — Charles Sherratt, Metal-House near Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19026 p. 444',
    url: 'https://www.thegazette.co.uk/London/issue/19026/page/444',
  },
  gazette_1843_20275_p3510_joseph_beech: {
    id: 'gazette_1843_20275_p3510_joseph_beech',
    label: 'London Gazette Issue 20273 p. 3510 (27 October 1843 — Joseph Beech, Bucknall-road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20273 p. 3510',
    url: 'https://www.thegazette.co.uk/London/issue/20273/page/3510',
  },
  gazette_1847_20804_p4588_james_holdcroft: {
    id: 'gazette_1847_20804_p4588_james_holdcroft',
    label:
      'London Gazette Issue 20804 p. 4588 (10 December 1847 — James Holdcroft of Bucknall, boot and shoe maker & licensed retailer of ale, beer and tobacco)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20804 p. 4588',
    url: 'https://www.thegazette.co.uk/London/issue/20804/page/4588',
  },
  gazette_1863_22776_p4788_charles_billington: {
    id: 'gazette_1863_22776_p4788_charles_billington',
    label:
      'London Gazette Issue 22776 p. 4788 (2 October 1863 — Charles Billington, Railway Inn, Bucknall, beer-house keeper and farmer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22776 p. 4788',
    url: 'https://www.thegazette.co.uk/London/issue/22776/page/4788',
  },
  gazette_1870_23599_p1827_bucknall_foundry: {
    id: 'gazette_1870_23599_p1827_bucknall_foundry',
    label: 'London Gazette Issue 23599 p. 1827 (18 March 1870 — Bucknall Foundry Company)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23599 p. 1827',
    url: 'https://www.thegazette.co.uk/London/issue/23599/page/1827',
  },
  gazette_1871_23805_p5591_benjamin_allen: {
    id: 'gazette_1871_23805_p5591_benjamin_allen',
    label:
      'London Gazette Issue 23805 p. 5591 (12 December 1871 — Benjamin Allen, blacksmith and beerseller at Bucknall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23805 p. 5591',
    url: 'https://www.thegazette.co.uk/London/issue/23805/page/5591',
  },
  gazette_1880_24837_p2703_thomas_austin: {
    id: 'gazette_1880_24837_p2703_thomas_austin',
    label:
      'London Gazette Issue 24837 p. 2703 (23 April 1880 — Thomas Austin, Bucknall New-road, Hanley, blacksmith and wheelwright)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24837 p. 2703',
    url: 'https://www.thegazette.co.uk/London/issue/24837/page/2703',
  },
  gazette_1881_24975_p2656_jacob_heath: {
    id: 'gazette_1881_24975_p2656_jacob_heath',
    label:
      'London Gazette Issue 24975 p. 2656 (20 May 1881 — Jacob Heath, Bucknall New-road, Hanley)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24975 p. 2656',
    url: 'https://www.thegazette.co.uk/London/issue/24975/page/2656',
  },
  gazette_1972_45827_p13460_bucknall_new_rd_tro: {
    id: 'gazette_1972_45827_p13460_bucknall_new_rd_tro',
    label:
      'London Gazette Issue 45827 p. 13460 (14 November 1972 — Bucknall New Road / Ivy House Road / Bucknall Old Road Traffic Regulation Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45827 p. 13460',
    url: 'https://www.thegazette.co.uk/London/issue/45827/page/13460',
  },
  gazette_1975_46634_p9111_bucknall_streets_tro: {
    id: 'gazette_1975_46634_p9111_bucknall_streets_tro',
    label:
      'London Gazette Issue 46634 p. 9111 (17 July 1975 — City of Stoke-on-Trent Traffic Regulation (No. 12) Order 1975: Bucknall village streets)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46634 p. 9111',
    url: 'https://www.thegazette.co.uk/London/issue/46634/page/9111',
  },
  gazette_1979_47795_p3582_bucknall_new_rd_tro: {
    id: 'gazette_1979_47795_p3582_bucknall_new_rd_tro',
    label:
      'London Gazette Issue 47795 p. 3582 (16 March 1979 — Bucknall New Road Traffic Regulation Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47795 p. 3582',
    url: 'https://www.thegazette.co.uk/London/issue/47795/page/3582',
  },
  nhle_1195835_st_bartholomew_norton: {
    id: 'nhle_1195835_st_bartholomew_norton',
    label:
      'Historic England NHLE 1195835 — Grade II Church of St Bartholomew, Norton-in-the-Moors (listed 2 October 1951, SJ 893 514)',
    repository: 'Historic England / Planning Data',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195835 (entity 31652582)',
    url: 'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1195835',
  },
  tna_ho129_372_2_norton_1851: {
    id: 'tna_ho129_372_2_norton_1851',
    label:
      'TNA HO 129/372/2 (30 March 1851 — Religious Census return for St Bartholomew Parish Church, Norton-in-the-Moors)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'HO 129/372/2 (C17370054)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370054',
  },
  tna_ho129_372_3_milton_1851: {
    id: 'tna_ho129_372_3_milton_1851',
    label:
      'TNA HO 129/372/3 (30 March 1851 — Religious Census return for SS Philip & James, Milton, erected/licensed 1848)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'HO 129/372/3 (C17370055)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370055',
  },
  tna_ir29_32_162_norton_tithe_1843: {
    id: 'tna_ir29_32_162_norton_tithe_1843',
    label:
      'TNA IR 29/32/162 (9 March 1843 — Tithe Apportionment for Norton-in-the-Moors, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'IR 29/32/162 (C2294702)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2294702',
  },
  tna_ir30_32_162_norton_tithe_map_1843: {
    id: 'tna_ir30_32_162_norton_tithe_map_1843',
    label:
      'TNA IR 30/32/162 (9 March 1843 — Tithe Map for Norton-in-the-Moors, Staffordshire, 1 inch to 3 chains)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'IR 30/32/162 (C2306561)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2306561',
  },
  tna_ed21_16159_sneyd_green_school: {
    id: 'tna_ed21_16159_sneyd_green_school',
    label: 'TNA ED 21/16159 (1899–1914 — Sneyd Green Council School elementary school file)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'ED 21/16159 (C5088660)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088660',
  },
  tna_c54_10240_6_sneyd_green_methodists: {
    id: 'tna_c54_10240_6_sneyd_green_methodists',
    label:
      'TNA C 54/10240/6 (1824–1825 — Chancery Close Roll enrolled trust deed for Sneyd Green Methodists)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'C 54/10240/6 (C19010124)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19010124',
  },
  tna_c54_16184_3_sneyd_green_primitive_methodist: {
    id: 'tna_c54_16184_3_sneyd_green_primitive_methodist',
    label:
      'TNA C 54/16184/3 (1864 — Chancery Close Roll enrolled trust deed for Sneyd Green Primitive Methodist Chapel & School)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'C 54/16184/3 (C19144135)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19144135',
  },
  gazette_1876_24377_p5776_norton_school_board: {
    id: 'gazette_1876_24377_p5776_norton_school_board',
    label:
      'London Gazette Issue 24377 p. 5776 (31 October 1876 — Norton-in-the-Moors School Board bye-laws)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24377 p. 5776',
    url: 'https://www.thegazette.co.uk/London/issue/24377/page/5776',
  },
  gazette_1921_32280_p2657_milton_patronage: {
    id: 'gazette_1921_32280_p2657_milton_patronage',
    label:
      'London Gazette Issue 32280 p. 2657 (5 April 1921 — Order in Council transferring patronage of St Philip & St James, Milton from Baron Norton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32280 p. 2657',
    url: 'https://www.thegazette.co.uk/London/issue/32280/page/2657',
  },
  tna_ho45_260_staffs_1842_disturbances: {
    id: 'tna_ho45_260_staffs_1842_disturbances',
    label:
      'TNA HO 45/260 (1842 Jan–Dec — Civil disturbances, Chartism, trade union agitation and strikes: Staffordshire, Cheshire, Warwickshire and Birmingham)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/260 (C4726780)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4726780',
  },
  tna_ho45_260a_staffs_1842_chartist_leader: {
    id: 'tna_ho45_260a_staffs_1842_chartist_leader',
    label:
      'TNA HO 45/260a (1842 — Treatment of Chartist Leader after arrest; Civil disturbances, Chartism, strikes: Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/260a (C4727260)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4727260',
  },
  tna_ho45_270a_staffs_1842_strikes: {
    id: 'tna_ho45_270a_staffs_1842_strikes',
    label: 'TNA HO 45/270A (1842 Jan–Oct — Civil disturbances, Chartism, strikes: Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/270A (C4727770)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4727770',
  },
  tna_ho45_431_staffs_1843_disturbances: {
    id: 'tna_ho45_431_staffs_1843_disturbances',
    label: 'TNA HO 45/431 (1843 Apr–Oct — Civil disturbances, Chartism, strikes: Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/431 (C4727776)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4727776',
  },
  tna_ho45_647_staffs_1844_coal_miners: {
    id: 'tna_ho45_647_staffs_1844_coal_miners',
    label:
      'TNA HO 45/647 (1844 Mar–Jul — Truck System & growth of Union activity amongst coal miners and measures to protect non-union labour: Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/647 (C4727790)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4727790',
  },
  tna_ho41_16_disturbance_entry_book_1840_1842: {
    id: 'tna_ho41_16_disturbance_entry_book_1840_1842',
    label: 'TNA HO 41/16 (25 Jul 1840–16 Aug 1842 — Home Office Disturbance Entry Book: Provinces)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 41/16 (C1357527)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1357527',
  },
  tna_ho41_17_disturbance_entry_book_1842_1843: {
    id: 'tna_ho41_17_disturbance_entry_book_1842_1843',
    label: 'TNA HO 41/17 (10 Aug 1842–25 Jul 1843 — Home Office Disturbance Entry Book: Provinces)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 41/17 (C1357528)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1357528',
  },
  tna_assi6_6_hanley_special_commission_1842: {
    id: 'tna_assi6_6_hanley_special_commission_1842',
    label:
      'TNA ASSI 6/6 (1842 — Commissions, indictments, depositions, calendar of special commission to inquire into Chartist riots at Hanley, Staffs)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ASSI 6/6 (C764585)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C764585',
  },
  tna_ts11_596_staffs_riots_1842: {
    id: 'tna_ts11_596_staffs_riots_1842',
    label: 'TNA TS 11/596 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/596 (C4895660)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4895660',
  },
  tna_ts11_597_1955_staffs_riots_1842: {
    id: 'tna_ts11_597_1955_staffs_riots_1842',
    label: 'TNA TS 11/597/1955 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/597/1955 (C7867276)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7867276',
  },
  tna_ts11_597_1956_staffs_riots_1842: {
    id: 'tna_ts11_597_1956_staffs_riots_1842',
    label: 'TNA TS 11/597/1956 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/597/1956 (C7867277)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7867277',
  },
  tna_ts11_598_staffs_riots_1842: {
    id: 'tna_ts11_598_staffs_riots_1842',
    label: 'TNA TS 11/598 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/598 (C4895662)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4895662',
  },
  tna_ts11_599_staffs_riots_1842: {
    id: 'tna_ts11_599_staffs_riots_1842',
    label: 'TNA TS 11/599 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/599 (C4895663)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4895663',
  },
  tna_ts11_600_staffs_riots_1842: {
    id: 'tna_ts11_600_staffs_riots_1842',
    label: 'TNA TS 11/600 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/600 (C4895664)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4895664',
  },
  tna_ts11_601_staffs_riots_1842: {
    id: 'tna_ts11_601_staffs_riots_1842',
    label: 'TNA TS 11/601 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/601 (C4895665)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4895665',
  },
  tna_ts11_602_1961_staffs_riots_1842: {
    id: 'tna_ts11_602_1961_staffs_riots_1842',
    label: 'TNA TS 11/602/1961 (1842 — Re: Staffordshire riots: Staffs special commission 1842)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 11/602/1961 (C7867279)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7867279',
  },
  tna_ho18_89_62_james_slack_1842: {
    id: 'tna_ho18_89_62_james_slack_1842',
    label:
      "TNA HO 18/89/62 (1842 — Criminal petition for James Slack, Stafford Special Assizes Oct 1842, setting fire to Earl Granville's office in Stoke; 10 yrs transportation; petition by Dinah Slack)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/89/62 (C20039447)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C20039447',
  },
  tna_ho18_90_27_william_spilsbury_1842: {
    id: 'tna_ho18_90_27_william_spilsbury_1842',
    label:
      'TNA HO 18/90/27 (1842 — Criminal petition for William Spilsbury, Stafford Special Assizes Oct 1842, Chartist burglary; petition by 39 inhabitants of Hanley and Shelton)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/90/27 (C17953122)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17953122',
  },
  tna_ho18_94_18_jervis_phillips_1842: {
    id: 'tna_ho18_94_18_jervis_phillips_1842',
    label:
      'TNA HO 18/94/18 (1842 — Criminal petition for Jervis Phillips, Stafford Special Assizes Oct 1842, demolishing a house; 15 yrs transportation; petition from Hanley & Shelton inhabitants)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/94/18 (C17953634)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17953634',
  },
  tna_ho18_95_22_daniel_steele_1842: {
    id: 'tna_ho18_95_22_daniel_steele_1842',
    label:
      'TNA HO 18/95/22 (1842 — Criminal petition for Daniel Steele, Stafford Special Assizes Oct 1842, Chartist riot; 6 months; petition by 32 Stoke-upon-Trent inhabitants)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/95/22 (C17957935)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17957935',
  },
  tna_ho18_95_41_joseph_whiston_1842: {
    id: 'tna_ho18_95_41_joseph_whiston_1842',
    label:
      'TNA HO 18/95/41 (1842 — Criminal petition for Joseph Whiston, Stafford Special Sessions Oct 1842, demolishing a house; 21 yrs transportation; petition by ~60 local manufacturers/tradesmen)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/95/41 (C17957954)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17957954',
  },
  tna_ho18_116_13_charles_simpson_1843: {
    id: 'tna_ho18_116_13_charles_simpson_1843',
    label:
      'TNA HO 18/116/13 (1843 — Criminal petition for Charles Simpson, Stafford Special Assizes Oct 1842, housebreaking at Hanley; petition from Leonard J. Abington of Hanley)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/116/13 (C17464794)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17464794',
  },
  tna_ho18_118_18_joseph_capper_1843_1844: {
    id: 'tna_ho18_118_18_joseph_capper_1843_1844',
    label:
      'TNA HO 18/118/18 (1843–1844 — Criminal petition for Joseph Capper [Cappur], Staffordshire Special Sessions Oct 1842, seditious rioting in Potteries; 2 yrs; petitions from Sarah Capper)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/118/18 (C17470371)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17470371',
  },
  tna_ho18_129_34_henry_gibson_1844: {
    id: 'tna_ho18_129_34_henry_gibson_1844',
    label:
      'TNA HO 18/129/34 (May 1844 — Criminal petition for Henry Gibson, Stafford Special Assizes Oct 1842, seditious riot at Lane End Potteries; 2 yrs; Millbank petition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/129/34 (C17966039)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17966039',
  },
  tna_ho18_131_51_george_nixon_1844: {
    id: 'tna_ho18_131_51_george_nixon_1844',
    label:
      'TNA HO 18/131/51 (May 1844 — Criminal petition for George Nixon, Stafford Special Assizes Oct 1842, seditious riot at Lane End Pottery; 2 yrs; Millbank petition)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 18/131/51 (C17966872)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17966872',
  },
  tna_mh12_11196_302_stoke_1842_aug: {
    id: 'tna_mh12_11196_302_stoke_1842_aug',
    label:
      'TNA MH 12/11196/302 (1 Aug 1842 — Whitehall letter on Wolstanton & Burslem Union and parish of Stoke-upon-Trent laid before Sir James Graham, Home Office)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11196/302 (C10384431)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10384431',
  },
  tna_mh12_11196_317_weale_lowndes_1842_sep: {
    id: 'tna_mh12_11196_317_weale_lowndes_1842_sep',
    label:
      "TNA MH 12/11196/317 (19 Sep 1842 — Assistant Poor Law Commissioner Robert Weale enclosing Clerk Joseph Lowndes's 10 Sep 1842 pauperism reports)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11196/317 (C10384446)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10384446',
  },
  gazette_1842_20129_p2211_royal_proclamation: {
    id: 'gazette_1842_20129_p2211_royal_proclamation',
    label:
      "London Gazette Issue 20129, p. 2211 (13 Aug 1842 — Queen Victoria's Royal Proclamation against riotous assemblies entering mines, mills, and manufactories; £50 reward)",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20129, p. 2211',
    url: 'https://www.thegazette.co.uk/London/issue/20129/page/2211',
  },
  hansard_1842_07_01_vol64_c876_potteries_distress: {
    id: 'hansard_1842_07_01_vol64_c876_potteries_distress',
    label:
      'HC Deb 01 July 1842, vol. 64, col. 876 — Distress of the Country: Longton & Potteries distress (Wallace & Disraeli)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 01 July 1842, vol. 64, col. 876',
    url: 'https://api.parliament.uk/historic-hansard/commons/1842/jul/01/distress-of-the-country',
  },
  hansard_1842_07_21_vol65_c433_hanley_collieries: {
    id: 'hansard_1842_07_21_vol65_c433_hanley_collieries',
    label:
      'HC Deb 21 July 1842, vol. 65, col. 433 — Strikers "stopped every colliery within ten miles of Hanley" (T. S. Duncombe)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 July 1842, vol. 65, col. 433',
    url: 'https://api.parliament.uk/historic-hansard/commons/1842/jul/21/distress-re-assembling-of-parliament',
  },
  hansard_1843_02_21_vol66_c1040_tindal_stafford: {
    id: 'hansard_1843_02_21_vol66_c1040_tindal_stafford',
    label:
      "HC Deb 21 February 1843, vol. 66, col. 1040 — Sir Nicholas Tindal's charge at Stafford & violence in Staffordshire",
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 February 1843, vol. 66, col. 1040',
    url: 'https://api.parliament.uk/historic-hansard/commons/1843/feb/21/conduct-of-lord-abinger',
  },
  hansard_1843_02_28_vol67_c73_ashley_potteries: {
    id: 'hansard_1843_02_28_vol67_c73_ashley_potteries',
    label:
      'HC Deb 28 February 1843, vol. 67, col. 73 — Lord Ashley citing Scriven and Joseph Lowndes on Potteries house-burnings',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 28 February 1843, vol. 67, col. 73',
    url: 'https://api.parliament.uk/historic-hansard/commons/1843/feb/28/condition-and-education-of-the-poor',
  },
  hansard_1843_03_28_vol68_c80_stafford_trial: {
    id: 'hansard_1843_03_28_vol68_c80_stafford_trial',
    label:
      'HC Deb 28 March 1843, vol. 68, col. 80 — Outbreak in the North: Attorney-General on sixth day of March 1843 Stafford trial',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 28 March 1843, vol. 68, col. 80',
    url: 'https://api.parliament.uk/historic-hansard/commons/1843/mar/28/outbreak-in-the-north-conduct-of-the',
  },
  hansard_1843_05_01_vol68_c1132_special_commission_costs: {
    id: 'hansard_1843_05_01_vol68_c1132_special_commission_costs',
    label:
      'HC Deb 01 May 1843, vol. 68, col. 1132 — £17,500 Special Commission law charges (Lancashire, Cheshire, Staffordshire)',
    repository: 'UK Parliament Historic Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 01 May 1843, vol. 68, col. 1132',
    url: 'https://api.parliament.uk/historic-hansard/commons/1843/may/01/supply-law-charges',
  },
  tna_ho45_7570_potteries_factory_acts_1864_1866: {
    id: 'tna_ho45_7570_potteries_factory_acts_1864_1866',
    label:
      "TNA HO 45/7570 (1864–1866 — Factory school for potters' children at Longton; Potteries Factory Acts & special rules)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/7570 (C4731653)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4731653',
  },
  tna_ho45_9851_b12393e_potteries_lead_vol1: {
    id: 'tna_ho45_9851_b12393e_potteries_lead_vol1',
    label: 'TNA HO 45/9851/B12393E (1892–1900 — FACTORIES: Potteries. Lead Poisoning, Vol. 1)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9851/B12393E (C4739974)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4739974',
  },
  tna_ho45_9852_b12393e_potteries_lead_vol2: {
    id: 'tna_ho45_9852_b12393e_potteries_lead_vol2',
    label: 'TNA HO 45/9852/B12393E (1892–1900 — FACTORIES: Potteries. Lead Poisoning, Vol. 2)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9852/B12393E (C4739975)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4739975',
  },
  tna_ho45_9853_b12393e_potteries_lead_vol3: {
    id: 'tna_ho45_9853_b12393e_potteries_lead_vol3',
    label: 'TNA HO 45/9853/B12393E (1892–1900 — FACTORIES: Potteries. Lead Poisoning, Vol. 3)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9853/B12393E (C4739976)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4739976',
  },
  tna_ho45_9933_b26610_potteries_lady_inspector: {
    id: 'tna_ho45_9933_b26610_potteries_lady_inspector',
    label: 'TNA HO 45/9933/B26610 (1898 — FACTORIES: Potteries. Appointment of Lady Inspector)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9933/B26610 (C4740078)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4740078',
  },
  tna_ho45_9988_x74420_potteries_lead_inquests: {
    id: 'tna_ho45_9988_x74420_potteries_lead_inquests',
    label: 'TNA HO 45/9988/X74420 (1899 — Inquests on lead poisoning in Potteries)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9988/X74420 (C4739204)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4739204',
  },
  tna_ho45_10420_r69_lead_poisoning_return: {
    id: 'tna_ho45_10420_r69_lead_poisoning_return',
    label: 'TNA HO 45/10420/R69 (1900–1906 — Lead Poisoning on Earthenware and China Works Return)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/10420/R69 (C4746129)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4746129',
  },
  tna_pin12_25_diseases_pottery_workers: {
    id: 'tna_pin12_25_diseases_pottery_workers',
    label: 'TNA PIN 12/25 (1923–1928 — Diseases among pottery workers)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PIN 12/25 (C2021137)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2021137',
  },
  tna_pin12_26_silicosis_committee_pottery: {
    id: 'tna_pin12_26_silicosis_committee_pottery',
    label:
      'TNA PIN 12/26 (1923–1928 — Silicosis committee; reports on compensation for silicosis and on the pottery industry)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PIN 12/26 (C2021138)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2021138',
  },
  tna_pin12_82_silicosis_medical_scheme_pottery: {
    id: 'tna_pin12_82_silicosis_medical_scheme_pottery',
    label:
      'TNA PIN 12/82 (1937–1940 — Silicosis and Asbestosis [Medical Arrangements] Scheme: Pottery industry)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PIN 12/82 (C2021194)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2021194',
  },
  tna_lab2_2152_shw529084_8_silicosis_draft_1930: {
    id: 'tna_lab2_2152_shw529084_8_silicosis_draft_1930',
    label:
      'TNA LAB 2/2152/SHW529084/8 (1930 — Amended draft code of regulations for handling silicosis in the pottery industry)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/2152/SHW529084/8 (C7813984)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7813984',
  },
  tna_lab2_2152_shw529084_28_bpmf_silicosis_1931: {
    id: 'tna_lab2_2152_shw529084_28_bpmf_silicosis_1931',
    label:
      'TNA LAB 2/2152/SHW529084/28 (1931 — Conference proceedings on British Pottery Manufacturing Federation memorandum on silicosis regulations)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/2152/SHW529084/28 (C7813985)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7813985',
  },
  tna_lab2_2152_shw529084_31_silicosis_agreement_1932: {
    id: 'tna_lab2_2152_shw529084_31_silicosis_agreement_1932',
    label:
      'TNA LAB 2/2152/SHW529084/31 (1932 — Conference with employers and operatives reaching agreement on draft pottery silicosis regulations)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/2152/SHW529084/31 (C7813986)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7813986',
  },
  tna_lab62_36_silicosis_pottery_1942_1943: {
    id: 'tna_lab62_36_silicosis_pottery_1942_1943',
    label: 'TNA LAB 62/36 (1942–1943 — Silicosis in the pottery industry: reports and letters)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 62/36 (C4292514)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4292514',
  },
  tna_lab14_270_draft_pottery_welfare_1938_1947: {
    id: 'tna_lab14_270_draft_pottery_welfare_1938_1947',
    label:
      'TNA LAB 14/270 (1938–1947 — Draft Pottery [Health and Welfare] Special Regulations 1946: National Council of the Pottery Industry & Dust Tile Committee)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 14/270 (C2009874)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2009874',
  },
  tna_lab14_1014_pottery_welfare_inquiry_1949: {
    id: 'tna_lab14_1014_pottery_welfare_inquiry_1949',
    label:
      'TNA LAB 14/1014 (1949 — Public Inquiry into the Draft Pottery [Health and Welfare] Special Regulations)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 14/1014 (C2010619)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2010619',
  },
  tna_lab14_577_pottery_jsc_1954_1959: {
    id: 'tna_lab14_577_pottery_jsc_1954_1959',
    label:
      'TNA LAB 14/577 (1954–1959 — Joint Standing Committee for the Pottery Industry: minutes and papers)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 14/577 (C2010182)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2010182',
  },
  tna_lab14_653_pottery_pilot_survey_1956_1958: {
    id: 'tna_lab14_653_pottery_pilot_survey_1956_1958',
    label:
      'TNA LAB 14/653 (1956–1958 — Industrial Health Advisory Committee: pilot survey of the pottery industry)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 14/653 (C2010258)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2010258',
  },
  gazette_1932_33829_p3414_pottery_silicosis_regs: {
    id: 'gazette_1932_33829_p3414_pottery_silicosis_regs',
    label:
      'London Gazette Issue 33829 p. 3414 (27 May 1932 — Notice of Pottery [Silicosis] Regulations, 1932; in force 1 July 1932)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33829 p. 3414',
    url: 'https://www.thegazette.co.uk/London/issue/33829/page/3414',
  },
  gazette_1947_38097_p4807_pottery_health_regs: {
    id: 'gazette_1947_38097_p4807_pottery_health_regs',
    label:
      'London Gazette Issue 38097 p. 4807 (14 Oct 1947 — Notice of Pottery [Health] Special Regulations, 1947)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 38097 p. 4807',
    url: 'https://www.thegazette.co.uk/London/issue/38097/page/4807',
  },
  gazette_1949_38518_p388_draft_pottery_welfare_regs: {
    id: 'gazette_1949_38518_p388_draft_pottery_welfare_regs',
    label:
      'London Gazette Issue 38518 p. 388 (21 Jan 1949 — Notice of Draft Pottery [Health and Welfare] Special Regulations)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 38518 p. 388',
    url: 'https://www.thegazette.co.uk/London/issue/38518/page/388',
  },
  gazette_1950_38822_p417_pottery_welfare_regs: {
    id: 'gazette_1950_38822_p417_pottery_welfare_regs',
    label:
      'London Gazette Issue 38822 p. 417 (24 Jan 1950 — Notice of Pottery [Health and Welfare] Special Regulations, 1950; S.I. 1950 No. 65)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 38822 p. 417',
    url: 'https://www.thegazette.co.uk/London/issue/38822/page/417',
  },
  hansard_1913_05_01_vol52_potteries_lead_poisoning: {
    id: 'hansard_1913_05_01_vol52_potteries_lead_poisoning',
    label:
      'HC Deb 1 May 1913 Vol. 52 — Lead Poisoning (Potteries Regulations statistics; McKenna & Josiah Wedgwood)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1 May 1913 Vol. 52',
    url: 'https://hansard.parliament.uk/Commons/1913-05-01/debates/67c23bd0-b010-4c2c-b619-fdb9d0233ec5/',
  },
  hansard_1948_05_11_vol450_stoke_silicosis: {
    id: 'hansard_1948_05_11_vol450_stoke_silicosis',
    label:
      'HC Deb 11 May 1948 Vol. 450 — Industrial Diseases, Stoke-on-Trent (Dr Barnett Stross; 73 Silicosis Medical Board certifications in 1947, 33 in pottery)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 11 May 1948 Vol. 450',
    url: 'https://hansard.parliament.uk/Commons/1948-05-11/debates/94cdf46d-268e-4a4a-8d35-ec75e0f2400e/',
  },
  hansard_1949_02_01_vol460_north_staffs_pneumoconiosis: {
    id: 'hansard_1949_02_01_vol460_north_staffs_pneumoconiosis',
    label:
      'HC Deb 1 February 1949 Vol. 460 — Industrial Diseases, North Staffordshire (23 pneumoconiosis cases among 28 examined miners)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1 February 1949 Vol. 460',
    url: 'https://hansard.parliament.uk/Commons/1949-02-01/debates/68c21450-eff3-4c38-8560-5badfd70a541/',
  },
  hansard_1950_07_13_vol477_north_staffs_disabled_men: {
    id: 'hansard_1950_07_13_vol477_north_staffs_disabled_men',
    label:
      'HC Deb 13 July 1950 Vol. 477 — Unemployed Disabled Men, North Staffs (A. Edward Davies, MP for Stoke-on-Trent North)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 July 1950 Vol. 477',
    url: 'https://hansard.parliament.uk/Commons/1950-07-13/debates/61c629d3-4c51-40f9-8a24-16c10a9918ca/',
  },
  tna_mh12_stoke_425_subseries: {
    id: 'tna_mh12_stoke_425_subseries',
    label:
      'TNA MH 12 (1834–1900 — Complete Stoke-on-Trent 425 Poor Law Union subseries, 30+ vols.)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12 (Stoke-on-Trent 425, C122913)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C122913',
  },
  tna_mh12_11458_stoke_union_1834_1838: {
    id: 'tna_mh12_11458_stoke_union_1834_1838',
    label:
      'TNA MH 12/11458 (1834–1838 — Founding correspondence vol. for Stoke-on-Trent 425 Poor Law Union)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11458 (C3286271)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286271',
  },
  tna_mh12_11459_stoke_union_1839_1841: {
    id: 'tna_mh12_11459_stoke_union_1839_1841',
    label:
      'TNA MH 12/11459 (1839–1841 — Early operational correspondence vol. for Stoke-on-Trent 425 Poor Law Union)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11459 (C3286272)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286272',
  },
  tna_mh12_11503_hanley_sanitary_1893_1896: {
    id: 'tna_mh12_11503_hanley_sanitary_1893_1896',
    label: 'TNA MH 12/11503 (1893–1896 — Sanitary Papers: Hanley Urban, Stoke-on-Trent 425)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11503 (C3286316)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286316',
  },
  tna_mh12_11504_hanley_sanitary_1897_1900: {
    id: 'tna_mh12_11504_hanley_sanitary_1897_1900',
    label: 'TNA MH 12/11504 (1897–1900 — Sanitary Papers: Hanley Borough, Stoke-on-Trent 425)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11504 (C3286317)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286317',
  },
  tna_mh32_22_farnall_midland_1848_1852: {
    id: 'tna_mh32_22_farnall_midland_1848_1852',
    label:
      'TNA MH 32/22 (1848–1852 — Assistant Poor Law Commissioner H. B. Farnall Midland District correspondence)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 32/22 (C2567958)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2567958',
  },
  tna_mh13_84_64_gbh_stoke_hanley_1853: {
    id: 'tna_mh13_84_64_gbh_stoke_hanley_1853',
    label:
      'TNA MH 13/84/64 (12 Nov 1853 — General Board of Health correspondence to Stoke-upon-Trent, Hanley, and Shelton)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/64 (C16291984)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291984',
  },
  tna_mh13_84_136_gbh_stoke_hanley_1854: {
    id: 'tna_mh13_84_136_gbh_stoke_hanley_1854',
    label:
      'TNA MH 13/84/136 (16 Jun 1854 — General Board of Health correspondence to Stoke-upon-Trent, Hanley, and Shelton)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/136 (C16292056)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292056',
  },
  gazette_1894_26583_p7649_stoke_union_order: {
    id: 'gazette_1894_26583_p7649_stoke_union_order',
    label:
      'London Gazette Issue 26583 p. 7649 (28 Dec 1894 — Local Government Board Order constituting Stoke-upon-Trent Union, incl. Stoke Rural & Hanley)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26583 p. 7649',
    url: 'https://www.thegazette.co.uk/London/issue/26583/page/7649',
  },
  gazette_1909_28252_p3767_workhouse_stocktaker: {
    id: 'gazette_1909_28252_p3767_workhouse_stocktaker',
    label:
      'London Gazette Issue 28252 p. 3767 (18 May 1909 — Local Government Board General Order for Stoke-upon-Trent Union Workhouse Stocktaker)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28252 p. 3767',
    url: 'https://www.thegazette.co.uk/London/issue/28252/page/3767',
  },
  gazette_1912_28671_p9486_workhouse_nurses: {
    id: 'gazette_1912_28671_p9486_workhouse_nurses',
    label:
      'London Gazette Issue 28671 p. 9486 (13 Dec 1912 — Local Government Board Order regulating Stoke-upon-Trent Union Workhouse Nurses)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28671 p. 9486',
    url: 'https://www.thegazette.co.uk/London/issue/28671/page/9486',
  },
  gazette_1845_20435_p206_cobridge_bucknall_boundary: {
    id: 'gazette_1845_20435_p206_cobridge_bucknall_boundary',
    label:
      'London Gazette Issue 20435 p. 206 (24 Jan 1845 — Order in Council assigning Christ Church Cobridge district; Abbey Hulton & Bucknall-cum-Bagnall boundary)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20435 p. 206',
    url: 'https://www.thegazette.co.uk/London/issue/20435/page/206',
  },
  gazette_1865_23014_p4464_cobridge_bucknall_boundary: {
    id: 'gazette_1865_23014_p4464_cobridge_bucknall_boundary',
    label:
      'London Gazette Issue 23014 p. 4464 (15 Sep 1865 — Order in Council adjusting Cobridge & Bucknall-cum-Bagnall ecclesiastical boundary)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23014 p. 4464',
    url: 'https://www.thegazette.co.uk/London/issue/23014/page/4464',
  },
  tna_prob11_1508_20_george_taylor_hanley_1810: {
    id: 'tna_prob11_1508_20_george_taylor_hanley_1810',
    label:
      'TNA PROB 11/1508/20 (1 Feb 1810 — PCC Will of George Taylor, Potter of Hanley, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PROB 11/1508/20 (D202195)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D202195',
  },
  tna_prob11_1622_359_john_mare_hanley_1819: {
    id: 'tna_prob11_1622_359_john_mare_hanley_1819',
    label:
      'TNA PROB 11/1622/359 (23 Nov 1819 — PCC Will of John Mare, Gentleman of Hanley, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PROB 11/1622/359 (D235444)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D235444',
  },
  tna_prob11_1939_320_ralph_leigh_hanley_1841: {
    id: 'tna_prob11_1939_320_ralph_leigh_hanley_1841',
    label:
      'TNA PROB 11/1939/320 (1 Jan 1841 — PCC Will of Ralph Leigh, Attorney at Law of Hanley, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PROB 11/1939/320 (D68649)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D68649',
  },
  tna_prob11_2015_243_thomas_cox_hanley_1845: {
    id: 'tna_prob11_2015_243_thomas_cox_hanley_1845',
    label:
      'TNA PROB 11/2015/243 (23 Apr 1845 — PCC Will of Thomas Cox, Mercer of Hanley, Stoke-upon-Trent)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PROB 11/2015/243 (D92095)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D92095',
  },
  tna_prob11_2092_154_rev_aitkens_hanley_1849: {
    id: 'tna_prob11_2092_154_rev_aitkens_hanley_1849',
    label:
      'TNA PROB 11/2092/154 (15 May 1849 — PCC Will of Rev. Robert Ellis Aitkens, Beneficed Curate of Hanley; CCEd PersonID 8307)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA PROB 11/2092/154 (D130028)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D130028',
  },
  tna_c1_277_30_alleyn_v_abbot_hulton_1504: {
    id: 'tna_c1_277_30_alleyn_v_abbot_hulton_1504',
    label:
      'TNA C 1/277/30 (1504–1515 — Alleyn v Shipton [Abbot of Hulton]: detention of deeds for lands in Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 1/277/30 (C7778535)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7778535',
  },
  tna_c1_374_73_walkelate_v_neke_1504: {
    id: 'tna_c1_374_73_walkelate_v_neke_1504',
    label: 'TNA C 1/374/73 (1504–1515 — Walkelate v Neke: detention of deeds for land in Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 1/374/73 (C7468744)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7468744',
  },
  tna_c1_1058_64_65_rowley_v_cradoke_1538: {
    id: 'tna_c1_1058_64_65_rowley_v_cradoke_1538',
    label: 'TNA C 1/1058/64-65 (1538–1544 — Rowley v Cradoke: messuage and land in Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 1/1058/64-65 (C7491024)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7491024',
  },
  tna_c1_1236_6_7_hanley_v_bolde_1544: {
    id: 'tna_c1_1236_6_7_hanley_v_bolde_1544',
    label:
      'TNA C 1/1236/6-7 (1544–1551 — Hanley v Bolde: debt of Richard Cradocke of Bucknall & wardship of Francis Cradocke)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 1/1236/6-7 (C7497736)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7497736',
  },
  tna_c2_eliz_m9_44_machem_v_cradock_bucknall: {
    id: 'tna_c2_eliz_m9_44_machem_v_cradock_bucknall',
    label:
      'TNA C 2/Eliz/M9/44 (1558–1603 — Machem v Cradock: capital messuage and lands in Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 2/Eliz/M9/44 (C5704310)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5704310',
  },
  tna_c3_185_3_vyse_v_egerton_botteslow: {
    id: 'tna_c3_185_3_vyse_v_egerton_botteslow',
    label: 'TNA C 3/185/3 (1558–1579 — Vyse v Egerton: property in Botteslow, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 3/185/3 (C3788553)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3788553',
  },
  tna_c11_846_152_boulton_v_prichard_1715: {
    id: 'tna_c11_846_152_boulton_v_prichard_1715',
    label: 'TNA C 11/846/152 (1715 — Boulton v Prichard: Hugh Boulton, yeoman of Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 11/846/152 (C10436533)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10436533',
  },
  tna_c11_2260_32_colclough_v_sudell_1740: {
    id: 'tna_c11_2260_32_colclough_v_sudell_1740',
    label: 'TNA C 11/2260/32 (1740 — Colclough v Sudell: Ralph Colclough, yeoman of Bucknall)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 11/2260/32 (C10405528)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10405528',
  },
  tna_c54_14621_6_botteslow_pilkington_charity_1853: {
    id: 'tna_c54_14621_6_botteslow_pilkington_charity_1853',
    label:
      "TNA C 54/14621/6 (1853 — Close Roll charitable trust deed at Botteslow for Pilkington's Charity)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/14621/6 (C19099241)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19099241',
  },
  tna_sc6_henviii_7428_hulton_abbey_1537_1539: {
    id: 'tna_sc6_henviii_7428_hulton_abbey_1537_1539',
    label:
      "TNA SC 6/HENVIII/7428 (1537–1539 — Exchequer Ministers' Accounts of dissolved monastic possessions incl. Hulton Abbey)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA SC 6/HENVIII/7428 (C5979401)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5979401',
  },
  tna_sc6_henviii_3353_hulton_abbey_1538_1540: {
    id: 'tna_sc6_henviii_3353_hulton_abbey_1538_1540',
    label:
      "TNA SC 6/HENVIII/3353 (1538–1540 — Exchequer Ministers' Accounts of dissolved monastic possessions incl. Hulton Abbey, 30–31 Hen VIII)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA SC 6/HENVIII/3353 (C5974441)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5974441',
  },
  tna_dl30_240_1_duchy_court_rolls_1649_1650: {
    id: 'tna_dl30_240_1_duchy_court_rolls_1649_1650',
    label:
      'TNA DL 30/240/1 (1649–1650 — Duchy of Lancaster Court Rolls: Botteslow, Hanley, Shelton, Penkhull & Newcastle-under-Lyme)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA DL 30/240/1 (C6152663)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6152663',
  },
  tna_wo416_353_151_gilbert_talbot_pow: {
    id: 'tna_wo416_353_151_gilbert_talbot_pow',
    label:
      'TNA WO 416/353/151 (1939–1945 — WWII German POW cards for Driver Gilbert Bernard Talbot, born Bucknall, Staffs; Stalag XXIB Schubin)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA WO 416/353/151 (C17827746)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17827746',
  },
  tna_adm363_588_141_samuel_barlow_rn: {
    id: 'tna_adm363_588_141_samuel_barlow_rn',
    label:
      'TNA ADM 363/588/141 (1925–1939 — RN Continuous Service Register for Samuel Barlow, born Bucknall, Stoke-on-Trent)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 363/588/141',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/08bf08adb9194c258c3934779c85176c',
  },
  tna_wo69_1_387_william_buxton_rha_1805: {
    id: 'tna_wo69_1_387_william_buxton_rha_1805',
    label:
      'TNA WO 69/1/387 (1805 — Royal Horse Artillery Description Book for William Buxton, born Bucknall, Newcastle-under-Lyme)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA WO 69/1/387 (C13455895)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13455895',
  },
  tna_adm158_53_5_35_thomas_keeling_rm: {
    id: 'tna_adm158_53_5_35_thomas_keeling_rm',
    label:
      'TNA ADM 158/53/5/35 (1823–1868 — Royal Marines Description Book for Thomas Keeling, born Northwood, Hanley)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 158/53/5/35',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2b58ef1e82c14d55ac5ccab4f6408e1c',
  },
  tna_wo69_150_103_robert_proctor_ra_1847: {
    id: 'tna_wo69_150_103_robert_proctor_ra_1847',
    label:
      'TNA WO 69/150/103 (1847 — Royal Artillery Statements of Service for Robert Proctor, born Hanley, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA WO 69/150/103 (C12754495)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C12754495',
  },
  tna_adm188_98_90830_joseph_trickett_1875: {
    id: 'tna_adm188_98_90830_joseph_trickett_1875',
    label:
      'TNA ADM 188/98/90830 (1875 — RN Service Record for Joseph Trickett, born Northwood, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/98/90830 (D6621845)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6621845',
  },
  tna_adm188_186_135800_james_kay_1885: {
    id: 'tna_adm188_186_135800_james_kay_1885',
    label:
      'TNA ADM 188/186/135800 (1885–1886 — RN Service Record for James Kay, born Northwood, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/186/135800 (D6664488)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6664488',
  },
  tna_adm188_344_198600_john_bayley_1898: {
    id: 'tna_adm188_344_198600_john_bayley_1898',
    label:
      'TNA ADM 188/344/198600 (1898 — RN Service Record for John Richard Bayley, born Northwood, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/344/198600 (D6706994)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6706994',
  },
  tna_adm188_1107_101045_jesse_best_1904: {
    id: 'tna_adm188_1107_101045_jesse_best_1904',
    label:
      'TNA ADM 188/1107/101045 (1904 — RN Service Record for Jesse Robert Best, born Milton, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/1107/101045 (D7086568)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7086568',
  },
  tna_adm188_913_23065_jesse_best_1914: {
    id: 'tna_adm188_913_23065_jesse_best_1914',
    label:
      'TNA ADM 188/913/23065 (1914 — RN Service Record re-entry for Jesse Robert Best, born Milton, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/913/23065 (D6981451)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D6981451',
  },
  tna_adm188_1095_1491_john_newbrooks_1905: {
    id: 'tna_adm188_1095_1491_john_newbrooks_1905',
    label:
      'TNA ADM 188/1095/1491 (1905 — RN Service Record for John Thomas Newbrooks, born Milton, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/1095/1491 (D7093734)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7093734',
  },
  tna_adm188_1063_22583_thomas_hodgkinson_1916: {
    id: 'tna_adm188_1063_22583_thomas_hodgkinson_1916',
    label:
      'TNA ADM 188/1063/22583 (1916 — RN Service Record for Thomas Hodgkinson, born Milton, Staffordshire)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 188/1063/22583 (D7103088)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7103088',
  },
  tna_adm157_3052_11_james_smith_rm_1897: {
    id: 'tna_adm157_3052_11_james_smith_rm_1897',
    label:
      'TNA ADM 157/3052/11 (1897 — Royal Marines Attestation for James Smith, born Leek/Milton, attested Hanley)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ADM 157/3052/11 (C14876545)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14876545',
  },
  gazette_1839_19792_p2316_corridor_railway_notice: {
    id: 'gazette_1839_19792_p2316_corridor_railway_notice',
    label:
      'London Gazette Issue 19792, p. 2316 (20 Nov 1839 — Parliamentary Bill notice for the 1840 Blyth Marsh Turnpike Trust Act, 3 & 4 Vict. c. 116, proposing a new branch turnpike road from Stoke-upon-Trent churchyard to Endon toll gate via Hanley, Bucknall, Abbey Hulton, Bagnall, and Norton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19792, p. 2316',
    url: 'https://www.thegazette.co.uk/London/issue/19792/page/2316',
  },
  gazette_1863_22787_p5315_pirehill_highway_district: {
    id: 'gazette_1863_22787_p5315_pirehill_highway_district',
    label:
      'London Gazette Issue 22787, p. 5315 (10 Nov 1863 — Pirehill Highway District provisional order scheduling Abbey Hulton & Bagnall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22787, p. 5315',
    url: 'https://www.thegazette.co.uk/London/issue/22787/page/5315',
  },
  gazette_1863_22790_p5614_abbey_hulton_canal_rail: {
    id: 'gazette_1863_22790_p5614_abbey_hulton_canal_rail',
    label:
      'London Gazette Issue 22790, pp. 5614 & 5618 (20 Nov 1863 — Parliamentary notices for canal/navigable cut & railway traversing Abbey Hulton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22790, pp. 5614 & 5618',
    url: 'https://www.thegazette.co.uk/London/issue/22790/page/5614',
  },
  gazette_1895_26684_p6922_botteslow_tramways: {
    id: 'gazette_1895_26684_p6922_botteslow_tramways',
    label:
      'London Gazette Issue 26684, p. 6922 (29 Nov 1895 — Potteries Extension Tramways Order passing-place yardages at Botteslow Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26684, p. 6922',
    url: 'https://www.thegazette.co.uk/London/issue/26684/page/6922',
  },
  gazette_1919_31656_p14444_omnibus_route_3: {
    id: 'gazette_1919_31656_p14444_omnibus_route_3',
    label:
      'London Gazette Issue 31656, p. 14444 (25 Nov 1919 — Stoke-on-Trent Corporation Omnibus Route No. 3 via Bucknall Road, Leek Road Junction, Abbey Hulton to Milton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 31656, p. 14444',
    url: 'https://www.thegazette.co.uk/London/issue/31656/page/14444',
  },
  gazette_1921_32360_p4818_st_jude_hanley_boundary: {
    id: 'gazette_1921_32360_p4818_st_jude_hanley_boundary',
    label:
      'London Gazette Issue 32360, p. 4818 (17 Jun 1921 — Order in Council defining St. Jude, Hanley parish boundary at Fenton Road / Botteslow Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32360, p. 4818',
    url: 'https://www.thegazette.co.uk/London/issue/32360/page/4818',
  },
  gazette_1937_34448_p6743_abbey_hulton_curacy: {
    id: 'gazette_1937_34448_p6743_abbey_hulton_curacy',
    label:
      'London Gazette Issue 34448, p. 6743 (29 Oct 1937 — Ecclesiastical Commissioners grant for curacy serving the new Abbey Hulton Estate)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34448, p. 6743',
    url: 'https://www.thegazette.co.uk/London/issue/34448/page/6743',
  },
  hansard_1949_03_22_vol463_remploy_leek_road: {
    id: 'hansard_1949_03_22_vol463_remploy_leek_road',
    label:
      'HC Deb 22 Mar 1949, vol. 463 — Dr. Barnett Stross on disabled workers at the Remploy Factory, Leek Road, Hanley',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 Mar 1949, vol. 463',
    url: 'https://hansard.parliament.uk/commons/1949-03-22/debates/0625c6e1-3ed9-4345-b29b-8b9c6df83a3f/RemployFactoriesStaffordshire',
  },
  hansard_1959_07_22_vol609_stoke_milton_road: {
    id: 'hansard_1959_07_22_vol609_stoke_milton_road',
    label:
      'HC Deb 22 Jul 1959, vol. 609 — Leek Road widening plan since 1938 (£40k + £10k grants) & 432 recorded casualties between Stoke and Milton',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 Jul 1959, vol. 609',
    url: 'https://hansard.parliament.uk/commons/1959-07-22/debates/58be8279-5909-4c53-8b77-43b0191edc9e/Stoke-MiltonRoad',
  },
  hansard_2020_10_20_vol682_local_clean_air_bucknall: {
    id: 'hansard_2020_10_20_vol682_local_clean_air_bucknall',
    label:
      'HC Deb 20 Oct 2020, vol. 682 — Westminster Hall debate on Local Clean Air Targets citing Bucknall/Bentilee and reopening the Stoke-to-Leek railway line',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 20 Oct 2020, vol. 682',
    url: 'https://hansard.parliament.uk/commons/2020-10-20/debates/D0CABBF3-A0DC-415E-A3C7-9A8E937F9A14/LocalCleanAirTargets',
  },
  tna_c134_56_1_verdon_ipm_1316: {
    id: 'tna_c134_56_1_verdon_ipm_1316',
    label:
      'TNA Discovery C 134/56/1 (10 Edw. II, 1316) — Inquisition Post Mortem of Theobald de Verdon alias de Verdun (Staffordshire & other counties: Castle and Manor of Alveton and its members including Buckenhale)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 134/56/1 (Discovery C9719931, 10 Edw. II)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9719931',
  },
  bfa_eaw001880: {
    id: 'bfa_eaw001880',
    label:
      'Britain from Above 12 July 1946 EAW001880 — The Sneyd Colliery and Brick Works and the surrounding area, Burslem, 1946 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW001880',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001880',
  },
  bfa_eaw001881: {
    id: 'bfa_eaw001881',
    label:
      'Britain from Above 12 July 1946 EAW001881 — The Sneyd Colliery and Brick Works and the surrounding area, Burslem, 1946 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW001881',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001881',
  },
  bfa_eaw008516: {
    id: 'bfa_eaw008516',
    label:
      'Britain from Above 22 July 1947 EAW008516 — The Elder Earthenware Works, Cobridge, 1947 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW008516',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008516',
  },
  bfa_eaw008527: {
    id: 'bfa_eaw008527',
    label:
      'Britain from Above 22 July 1947 EAW008527 — The Elder Earthenware Works, Cobridge, 1947 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW008527',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008527',
  },
  bfa_eaw038486: {
    id: 'bfa_eaw038486',
    label:
      'Britain from Above 1 August 1951 EAW038486 — The Albany and Harvey Potteries alongside Sneyd Colliery, Burslem, 1951 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038486',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038486',
  },
  bfa_eaw045901: {
    id: 'bfa_eaw045901',
    label:
      'Britain from Above 14 August 1952 EAW045901 — The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045901',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045901',
  },
  bfa_eaw046079: {
    id: 'bfa_eaw046079',
    label:
      'Britain from Above 25 August 1952 EAW046079 — The Campbell Tile Works and London Road, Stoke-on-Trent, 1952 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW046079',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW046079',
  },
  bfa_epw020066: {
    id: 'bfa_epw020066',
    label:
      'Britain from Above November 1927 EPW020066 — Middleport, Burslem, from the west, 1927 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020066',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020066',
  },
  bfa_epw028092: {
    id: 'bfa_epw028092',
    label:
      'Britain from Above July 1929 EPW028092 — The Etruria Tileries, Newcastle-under-Lyme, 1929 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028092',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028092',
  },
  bfa_epw028095: {
    id: 'bfa_epw028095',
    label:
      'Britain from Above July 1929 EPW028095 — The Etruria Tileries, Newcastle-under-Lyme, 1929 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028095',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028095',
  },
  bfa_epw034084: {
    id: 'bfa_epw034084',
    label:
      'Britain from Above July 1930 EPW034084 — The Sneyd Colliery and Brick Works, Burslem Park and environs, Burslem, 1930 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW034084',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034084',
  },
  bfa_epw034086: {
    id: 'bfa_epw034086',
    label:
      'Britain from Above July 1930 EPW034086 — The Sneyd Colliery and Brick Works, Burslem Park and surroundings, Burslem, from the south-west, 1930 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW034086',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034086',
  },
  bfa_epw034088: {
    id: 'bfa_epw034088',
    label:
      'Britain from Above July 1930 EPW034088 — The Sneyd Colliery and Brick Works, housing by Moorland Road and Burslem Cemetery, Burslem, 1930 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW034088',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034088',
  },
  bfa_epw034090: {
    id: 'bfa_epw034090',
    label:
      'Britain from Above July 1930 EPW034090 — The Sneyd Colliery and Brick Works, Cobridge Park and surroundings, Burslem, 1930 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW034090',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034090',
  },
  bfa_epw034091: {
    id: 'bfa_epw034091',
    label:
      'Britain from Above July 1930 EPW034091 — The Sneyd Colliery and Brick Works and Earthenware Works along Nile Street, Burslem, 1930 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW034091',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034091',
  },
  bfa_epw036081: {
    id: 'bfa_epw036081',
    label:
      'Britain from Above July 1931 EPW036081 — Trent Vale, Stoke-on-Trent, 1931 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW036081',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036081',
  },
  bfa_epw036083: {
    id: 'bfa_epw036083',
    label:
      'Britain from Above July 1931 EPW036083 — Trent Vale, Stoke-on-Trent, 1931 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW036083',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036083',
  },
  bfa_epw036112: {
    id: 'bfa_epw036112',
    label:
      'Britain from Above July 1931 EPW036112 — The Royal Doulton Works and environs, Burslem, 1931 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW036112',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036112',
  },
  bfa_epw038482: {
    id: 'bfa_epw038482',
    label:
      'Britain from Above June 1932 EPW038482 — The Basford Tileries, the Etruria Pottery Works and environs, Stoke-on-Trent, 1932 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038482',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038482',
  },
  bfa_epw038490: {
    id: 'bfa_epw038490',
    label:
      'Britain from Above June 1932 EPW038490 — The Wengers Ltd Ceramic Colour and Chemical Works and the Etruria Pottery Works, Stoke-on-Trent, 1932 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038490',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038490',
  },
  bfa_epw041800: {
    id: 'bfa_epw041800',
    label:
      'Britain from Above June 1933 EPW041800 — Potteries and Tile Works around Booth Street and the London Road, Stoke-on-Trent, 1933 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041800',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041800',
  },
  bfa_epw041802: {
    id: 'bfa_epw041802',
    label:
      'Britain from Above June 1933 EPW041802 — Potteries and Tile Works either side of the London Road, Stoke-on-Trent, 1933 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW041802',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041802',
  },
  bfa_epw045340: {
    id: 'bfa_epw045340',
    label:
      "Britain from Above July 1934 EPW045340 — St John's Church, the T and R Boote Ltd Potteries and Burslem Park, Burslem, 1934 (wider Potteries western corridor west of OS Easting 389000)",
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045340',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045340',
  },
  bfa_epw046752: {
    id: 'bfa_epw046752',
    label:
      'Britain from Above March 1935 EPW046752 — The Campbell Tile Company Tile Works and environs, Stoke-on-Trent, 1935 (wider Potteries western corridor west of OS Easting 389000)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW046752',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW046752',
  },
  bfa_epw053360: {
    id: 'bfa_epw053360',
    label:
      "Britain from Above 30 May 1937 EPW053360 — The Elder Works (Earthenware) and St Peter's Roman Catholic Church, Cobridge, 1937 (wider Potteries western corridor west of OS Easting 389000)",
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW053360',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053360',
  },
  bfa_epw053363: {
    id: 'bfa_epw053363',
    label:
      "Britain from Above 30 May 1937 EPW053363 — The Elder Works (Earthenware), St Peter's Roman Catholic Church and Christ Church, Cobridge, 1937 (wider Potteries western corridor west of OS Easting 389000)",
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW053363',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053363',
  },
  bfa_epw034085: {
    id: 'bfa_epw034085',
    label:
      'EPW034085 ENGLAND (1930). The Sneyd Colliery and Brick Works, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034085',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034085',
  },
  bfa_epw034087: {
    id: 'bfa_epw034087',
    label:
      'EPW034087 ENGLAND (1930). The Sneyd Colliery and Brick Works, the China and Earthenware Manufactory and Burslem Park, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034087',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034087',
  },
  bfa_epw034092: {
    id: 'bfa_epw034092',
    label:
      'EPW034092 ENGLAND (1930). The Sneyd Colliery and Brick Works with Burslem Cemetery in the background, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034092',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034092',
  },
  bfa_epw034094: {
    id: 'bfa_epw034094',
    label:
      'EPW034094 ENGLAND (1930). The Sneyd Colliery and Brick Works, the China and Earthenware Manufactory and surroundings, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034094',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034094',
  },
  bfa_eaw001876: {
    id: 'bfa_eaw001876',
    label:
      'EAW001876 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001876',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001876',
  },
  bfa_eaw001877: {
    id: 'bfa_eaw001877',
    label:
      'EAW001877 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001877',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001877',
  },
  bfa_eaw001878: {
    id: 'bfa_eaw001878',
    label:
      'EAW001878 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001878',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001878',
  },
  bfa_eaw001879: {
    id: 'bfa_eaw001879',
    label:
      'EAW001879 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001879',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001879',
  },
  bfa_eaw001883: {
    id: 'bfa_eaw001883',
    label:
      'EAW001883 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001883',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001883',
  },
  bfa_epw042659: {
    id: 'bfa_epw042659',
    label:
      'EPW042659 ENGLAND (1933). Whieldon Sanitary Potteries Ltd Colonial Pottery, Mount Pleasant, 1933 (1933) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW042659',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042659',
  },
  bfa_epw042660: {
    id: 'bfa_epw042660',
    label:
      'EPW042660 ENGLAND (1933). Whieldon Sanitary Potteries Ltd Colonial Pottery, Mount Pleasant, 1933 (1933) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW042660',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042660',
  },
  bfa_epw026990: {
    id: 'bfa_epw026990',
    label:
      'EPW026990 ENGLAND (1929). The Michelin Tyre Manufactory, Boothen, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026990',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026990',
  },
  bfa_epw026997: {
    id: 'bfa_epw026997',
    label:
      'EPW026997 ENGLAND (1929). The Michelin Tyre Manufactory and environs, Boothen, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026997',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026997',
  },
  bfa_epw041807: {
    id: 'bfa_epw041807',
    label:
      'EPW041807 ENGLAND (1933). The Michelin Tyre Co Manufactury at Boothen, Stoke-on-Trent, 1933 (1933) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW041807',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041807',
  },
  bfa_epw041808: {
    id: 'bfa_epw041808',
    label:
      'EPW041808 ENGLAND (1933). The Michelin Tyre Co Manufactury at Boothen, Stoke-on-Trent, 1933 (1933) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW041808',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW041808',
  },
  bfa_epw028018: {
    id: 'bfa_epw028018',
    label:
      'EPW028018 ENGLAND (1929). Sneyd Street and environs, Tunstall, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028018',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028018',
  },
  bfa_epw034093: {
    id: 'bfa_epw034093',
    label:
      'EPW034093 ENGLAND (1930). The Sneyd Colliery and Brick Works, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034093',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034093',
  },
  bfa_epw034089: {
    id: 'bfa_epw034089',
    label:
      'EPW034089 ENGLAND (1930). The Sneyd Colliery and Brick Works and surroundings, Burslem, 1930 (1930) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW034089',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW034089',
  },
  bfa_epw054087: {
    id: 'bfa_epw054087',
    label:
      'EPW054087 ENGLAND (1937). High Street School and Sneyd Street, Tunstall, 1937 (1937) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW054087',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054087',
  },
  bfa_eaw001884: {
    id: 'bfa_eaw001884',
    label:
      'EAW001884 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001884',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001884',
  },
  bfa_eaw001885: {
    id: 'bfa_eaw001885',
    label:
      'EAW001885 ENGLAND (1946). The Sneyd Colliery and Brick Works, Burslem, 1946 (1946) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW001885',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW001885',
  },
  bfa_epw053361: {
    id: 'bfa_epw053361',
    label:
      "EPW053361 ENGLAND (1937). The Elder Works (Earthenware) and St Peter's Roman Catholic Church, Cobridge, 1937 (1937) — Historic England / Britain from Above (Aerofilms)",
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW053361',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053361',
  },
  bfa_epw053362: {
    id: 'bfa_epw053362',
    label:
      "EPW053362 ENGLAND (1937). The Elder Works (Earthenware) and St Peter's Roman Catholic Church, Cobridge, 1937. This image has been affected by flare. (1937) — Historic England / Britain from Above (Aerofilms)",
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW053362',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053362',
  },
  bfa_epw053364: {
    id: 'bfa_epw053364',
    label:
      "EPW053364 ENGLAND (1937). The Elder Works (Earthenware) and St Peter's Roman Catholic Church, Cobridge, 1937 (1937) — Historic England / Britain from Above (Aerofilms)",
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW053364',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053364',
  },
  bfa_epw053365: {
    id: 'bfa_epw053365',
    label:
      "EPW053365 ENGLAND (1937). The Elder Works (Earthenware) and St Peter's Roman Catholic Church, Cobridge, 1937 (1937) — Historic England / Britain from Above (Aerofilms)",
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW053365',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW053365',
  },
  bfa_eaw008517: {
    id: 'bfa_eaw008517',
    label:
      'EAW008517 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008517',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008517',
  },
  bfa_eaw008518: {
    id: 'bfa_eaw008518',
    label:
      'EAW008518 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008518',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008518',
  },
  bfa_eaw008519: {
    id: 'bfa_eaw008519',
    label:
      'EAW008519 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008519',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008519',
  },
  bfa_eaw008520: {
    id: 'bfa_eaw008520',
    label:
      'EAW008520 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008520',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008520',
  },
  bfa_eaw008521: {
    id: 'bfa_eaw008521',
    label:
      'EAW008521 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008521',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008521',
  },
  bfa_eaw008523: {
    id: 'bfa_eaw008523',
    label:
      'EAW008523 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008523',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008523',
  },
  bfa_eaw008524: {
    id: 'bfa_eaw008524',
    label:
      'EAW008524 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008524',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008524',
  },
  bfa_eaw008525: {
    id: 'bfa_eaw008525',
    label:
      'EAW008525 ENGLAND (1947). The Elder Earthenware Works, Cobridge, 1947 (1947) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EAW008525',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW008525',
  },
  bfa_epw028093: {
    id: 'bfa_epw028093',
    label:
      'EPW028093 ENGLAND (1929). The Etruria Tileries, Newcastle-under-Lyme, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028093',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028093',
  },
  bfa_epw028094: {
    id: 'bfa_epw028094',
    label:
      'EPW028094 ENGLAND (1929). The Etruria Tileries, Newcastle-under-Lyme, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028094',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028094',
  },
  bfa_epw028096: {
    id: 'bfa_epw028096',
    label:
      'EPW028096 ENGLAND (1929). The Etruria Tileries, Newcastle-under-Lyme, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028096',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028096',
  },
  bfa_epw028097: {
    id: 'bfa_epw028097',
    label:
      'EPW028097 ENGLAND (1929). The Etruria Tileries, Newcastle-under-Lyme, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028097',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028097',
  },
  bfa_epw028098: {
    id: 'bfa_epw028098',
    label:
      'EPW028098 ENGLAND (1929). The Etruria Tileries, Newcastle-under-Lyme, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW028098',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028098',
  },
  bfa_epw026965: {
    id: 'bfa_epw026965',
    label:
      'EPW026965 ENGLAND (1929). The Cliffe Vale Potteries and environs, Hartshill, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026965',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026965',
  },
  bfa_epw026966: {
    id: 'bfa_epw026966',
    label:
      'EPW026966 ENGLAND (1929). The Cliffe Vale Potteries and environs, Hartshill, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026966',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026966',
  },
  bfa_epw026967: {
    id: 'bfa_epw026967',
    label:
      'EPW026967 ENGLAND (1929). The Cliffe Vale Potteries and environs, Hartshill, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026967',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026967',
  },
  bfa_epw026972: {
    id: 'bfa_epw026972',
    label:
      'EPW026972 ENGLAND (1929). The Cliffe Vale Potteries and environs, Hartshill, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026972',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026972',
  },
  bfa_epw026973: {
    id: 'bfa_epw026973',
    label:
      'EPW026973 ENGLAND (1929). The Cliffe Vale Potteries and environs, Hartshill, 1929 (1929) — Historic England / Britain from Above (Aerofilms)',
    repository: 'Historic England / Britain from Above',
    sourceTier: 'official',
    archiveRef: 'EPW026973',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026973',
  },
  tna_w86_mt54_70_pet_1896: {
    id: 'tna_w86_mt54_70_pet_1896',
    label: 'TNA Discovery MT 54/70 (1896 Dec) — Potteries Light Railway',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 54/70',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4284151',
  },
  tna_w86_mt58_3_pet_1897: {
    id: 'tna_w86_mt58_3_pet_1897',
    label: 'TNA Discovery MT 58/3 (1896-1897) — Potteries Light Railway, 1897',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 58/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2213893',
  },
  tna_w86_mt54_71_pet_1898: {
    id: 'tna_w86_mt54_71_pet_1898',
    label: 'TNA Discovery MT 54/71 (1897 Nov) — Potteries Light Railway Extension',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 54/71',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4284152',
  },
  tna_w86_mt54_292_pet_1900: {
    id: 'tna_w86_mt54_292_pet_1900',
    label: 'TNA Discovery MT 54/292 (Undated) — Potteries Light Railway (Extensions)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 54/292',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4284373',
  },
  tna_w86_mt6_833_3_pet: {
    id: 'tna_w86_mt6_833_3_pet',
    label: 'TNA Discovery MT 6/833/3 (1898) — Potteries Light Railway. Top File No: R7641',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/833/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1040158',
  },
  tna_w86_mt6_923_3_pet: {
    id: 'tna_w86_mt6_923_3_pet',
    label:
      'TNA Discovery MT 6/923/3 (1899-1900) — Potteries Light Railway: Land acquisition. Top File No: R. 173',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/923/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041016',
  },
  tna_w86_mt6_1044_6_pet: {
    id: 'tna_w86_mt6_1044_6_pet',
    label: 'TNA Discovery MT 6/1044/6 (1898-1901) — Potteries Light Railway. Top File No: R 17782',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1044/6',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1042081',
  },
  tna_w86_mt58_152_pet: {
    id: 'tna_w86_mt58_152_pet',
    label: 'TNA Discovery MT 58/152 (1900-1902) — Potteries Light Railways (Extensions), 1902',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 58/152',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2214042',
  },
  tna_w86_mt6_1421_2_pet: {
    id: 'tna_w86_mt6_1421_2_pet',
    label: 'TNA Discovery MT 6/1421/2 (1902-1905) — Potteries Light Railway. Top File No: R13870',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1421/2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1044699',
  },
  tna_w86_mt6_1958_9_pet: {
    id: 'tna_w86_mt6_1958_9_pet',
    label:
      'TNA Discovery MT 6/1958/9 (1906-1911) — Potteries Light Railway: Bye-laws. Top File No: R2062',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1958/9',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1048096',
  },
  tna_w86_lab2_100_pet_1916: {
    id: 'tna_w86_lab2_100_pet_1916',
    label:
      "TNA Discovery LAB 2/100/IC3389/1916 (1916) — Chief Industrial Commissioner's Department: Tramways: Arbitration Awards. The Potteries Electric Traction Company Limite",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'LAB 2/100/IC3389/1916',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7783946',
  },
  tna_w86_rail418_102_81_pet: {
    id: 'tna_w86_rail418_102_81_pet',
    label:
      'TNA Discovery RAIL 418/102/81 (1929) — Potteries Electric Traction Company - negotiations with. (Section 13.)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 418/102/81',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16445334',
  },
  tna_w86_rail418_102_106_pet: {
    id: 'tna_w86_rail418_102_106_pet',
    label:
      'TNA Discovery RAIL 418/102/106 (1929) — Road Transport – Negotiations with Road Transport operators - Potteries Electric Traction Company Limited. (Section 13.)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 418/102/106',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16445459',
  },
  tna_w86_rail431_20_pet: {
    id: 'tna_w86_rail431_20_pet',
    label:
      'TNA Discovery RAIL 431/20 (1930-1931) — Potteries Electric Traction Co Ltd - co-ordination agreements etc',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 431/20',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1998079',
  },
  tna_w86_yhl_pet_appeal: {
    id: 'tna_w86_yhl_pet_appeal',
    label:
      'TNA Discovery YHL/PO/JO/10/10/978/3457a (30 Oct 1930) — Petition and Appeal of Potteries Electric Traction Co Ltd v Bailey, Revenue Officer for Stoke-on-Trent Assessment Area ()',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/JO/10/10/978/3457a',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/275462bb-c17d-40ec-8de6-1ff9b1b436aa',
  },
  tna_w86_j107_78_809_pet: {
    id: 'tna_w86_j107_78_809_pet',
    label: 'TNA Discovery J 107/78/809 (1931) — Potteries Electric Traction Co Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'J 107/78/809',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6798803',
  },
  tna_w86_j13_12579_809_pet: {
    id: 'tna_w86_j13_12579_809_pet',
    label:
      'TNA Discovery J 13/12579/809 (1931) — Potteries Electric Traction Co Ltd: Order. Case number 809 of 1931',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'J 13/12579/809',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9977562',
  },
  tna_w86_sd1652_pmt_archives: {
    id: 'tna_w86_sd1652_pmt_archives',
    label: 'TNA Discovery SD 1652 (c1897-1977) — records',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD 1652',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14391788',
  },
  tna_w86_rail971_58_pmt: {
    id: 'tna_w86_rail971_58_pmt',
    label:
      'TNA Discovery RAIL 971/58 (1946-1954) — Potteries Motor Traction including all operators in North Staffordshire and London Midland and Scottish Railway Local Se',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 971/58',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1889264',
  },
  tna_w86_mt97_390_pmt: {
    id: 'tna_w86_mt97_390_pmt',
    label:
      'TNA Discovery MT 97/390 (1957-1964) — Appeal by Potteries Motor Traction Co Ltd under Road Traffic Act 1930 s. 81',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 97/390',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1458482',
  },
  tna_w86_yhl_plan1898_n12: {
    id: 'tna_w86_yhl_plan1898_n12',
    label:
      'TNA Discovery YHL/PO/PB/3/plan1898/N12 (1898) — North Staffordshire Tramways (Provisional Order)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1898/N12',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/13f93d08-764b-4c56-851d-328d859f8b7c',
  },
  tna_w86_yhl_plan1908_p6: {
    id: 'tna_w86_yhl_plan1908_p6',
    label:
      'TNA Discovery YHL/PO/PB/3/plan1908/P6 (1908) — Potteries and North Staffordshire Tramways',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1908/P6',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/91fd3bbd-d6d9-459c-9a01-d49343268f6d',
  },
  tna_w86_ir29_32_32_fenton_tithe: {
    id: 'tna_w86_ir29_32_32_fenton_tithe',
    label:
      'TNA Discovery IR 29/32/32 (1849 Nov 29) — Tithe apportionment of Botteslow, Fenton Vivian and Fenton Culvert (townships in the parish of Stoke upon Trent), Staffo',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 29/32/32',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2294572',
  },
  tna_w86_ir30_32_32_fenton_tithe_map: {
    id: 'tna_w86_ir30_32_32_fenton_tithe_map',
    label:
      'TNA Discovery IR 30/32/32 (1850) — Tithe map of Botteslow, Fenton Vivian and Fenton Culvert [Fenton] (township in the parish of Stoke-on-Trent), Staffordsh',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 30/32/32',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2306431',
  },
  tna_w86_ir18_9359_fenton_tithe_file: {
    id: 'tna_w86_ir18_9359_fenton_tithe_file',
    label:
      'TNA Discovery IR 18/9359 ([1836-c 1870]) — Tithe file for Fenton Culvert (township in Stoke-upon-Trent parish), Staffordshire. Tithes commuted with Botteslow',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 18/9359',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256861',
  },
  tna_w86_ir18_9360_fenton_tithe_file: {
    id: 'tna_w86_ir18_9360_fenton_tithe_file',
    label:
      'TNA Discovery IR 18/9360 ([1836-c 1870]) — Tithe file for Fenton Vivian (township in Stoke-upon-Trent parish), Staffordshire. Tithes commuted with Botteslow',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 18/9360',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256865',
  },
  tna_w86_sd4842_12_1_32_botteslow_1653: {
    id: 'tna_w86_sd4842_12_1_32_botteslow_1653',
    label:
      'TNA Discovery SD4842/12/1/32 (Holy Trinity 1653) — Fine: Broade/Hill: property in Fenton and Botteslow.',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/1/32',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ac4e6371-b92e-4130-a2e3-1c2d07063ff2',
  },
  tna_w86_sd4842_12_1_34_botteslow_1764: {
    id: 'tna_w86_sd4842_12_1_34_botteslow_1764',
    label:
      'TNA Discovery SD4842/12/1/34 (8 November 1764) — Recovery by Thomas Broade: property in Fenton Vivian and Botteslow.',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/1/34',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/89368440-9898-4cab-a714-46957def19d3',
  },
  tna_w86_e179_344_418_bagnall_hearth_1670: {
    id: 'tna_w86_e179_344_418_bagnall_hearth_1670',
    label:
      'TNA Discovery E 179/344/418 (1670 Nov 1) — Pirehill hundred: Bagnall (a chapelry in the parish of Stoke on Trent). 16 names. Manuscript.',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/418',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14912771',
  },
  tna_w86_e179_344_732_bagnall_hearth_1671: {
    id: 'tna_w86_e179_344_732_bagnall_hearth_1671',
    label:
      'TNA Discovery E 179/344/732 (undated [1671 x 1674]) — Totmonslow hundred: Bagnall, a chapelry in the parish of Stoke on Trent. 18 names. Manuscript.',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/732',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913926',
  },
  tna_w86_ir18_9247_bagnall_tithe: {
    id: 'tna_w86_ir18_9247_bagnall_tithe',
    label:
      'TNA Discovery IR 18/9247 ([1836-c 1870]) — Tithe file for Bagnall (township in Stoke-upon-Trent parish), Staffordshire. Incorporated with Bucknall; an award and ap',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 18/9247',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256862',
  },
  tna_w86_ece_11_7_143_40_bagnall_map: {
    id: 'tna_w86_ece_11_7_143_40_bagnall_map',
    label:
      'TNA Discovery ECE/11/7/143/40 (2004) — Map of the Parishes of Bagnall St Chad and Bucknall-Cum-Bagnall',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'ECE/11/7/143/40',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/642117fc-c4e6-47e7-9f01-4d210df98037',
  },
  tna_w86_bc_12_4_4_bagnall_faculty: {
    id: 'tna_w86_bc_12_4_4_bagnall_faculty',
    label:
      'TNA Discovery B/C/12/4/4 (21 Nov 1964) — BAGNALL, St Chad, the augmentation of the electric heating system. Includes black & white photographs',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'B/C/12/4/4',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b627ea1a-0f26-475a-a70f-014bd4369177',
  },
  tna_w86_bc_12_6_2_bagnall_faculty: {
    id: 'tna_w86_bc_12_6_2_bagnall_faculty',
    label:
      'TNA Discovery B/C/12/6/2 (17 Oct 1966) — BUCKNALL with BAGNALL, St Chad, the removal of existing font and the installation of a portable font',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'B/C/12/6/2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2809397e-58d2-4a7e-ac9a-79d42511e850',
  },
  tna_w86_bc_12_11_6_bagnall_faculty: {
    id: 'tna_w86_bc_12_11_6_bagnall_faculty',
    label:
      'TNA Discovery B/C/12/11/6 (2 Jul 1971) — BUCKNALL with BAGNALL, St Chad, alterations to the floor around the communion table. Includes plans',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'B/C/12/11/6',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/332862c8-e975-41c7-a10b-349ed1369102',
  },
  tna_w86_d1798_182_bagnall_hall_deeds: {
    id: 'tna_w86_d1798_182_bagnall_hall_deeds',
    label:
      'TNA Discovery D1798/182 (1764-1811) — BAGNALL, HORTON. 1764-1811 Bagnall Hall, number of closes, cottage at Huglestone in Horton, 4 pieces adjoining, 4 pools',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/182',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d505ac42-3d01-4ded-95ed-63198341a86e',
  },
  tna_w86_baa_p259_abbey_hulton_st_benedict: {
    id: 'tna_w86_baa_p259_abbey_hulton_st_benedict',
    label:
      'TNA Discovery P259 (1945 - 1969) — Stoke-on-Trent, Abbey Hulton, Our Lady and St Benedict',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'P259',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/73d0ab5f-866f-465b-a00a-5149a692382f',
  },
  tna_w86_baa_p261_birches_head_st_george: {
    id: 'tna_w86_baa_p261_birches_head_st_george',
    label: 'TNA Discovery P261 (1922 - 1973) — Stoke-on-Trent, Birches Head, SS George and Martin',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'P261',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d0f7bff2-8477-4193-98fb-8222937e0f9b',
  },
  tna_w86_baa_p263_bucknall_st_maria_goretti: {
    id: 'tna_w86_baa_p263_bucknall_st_maria_goretti',
    label: 'TNA Discovery P263 (1955 - 1968) — Stoke-on-Trent, Bucknall, St Maria Goretti',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'P263',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e38723e5-8972-4ecd-871d-eff437bf5939',
  },
  tna_w86_scro_n14498929_sneyd_green_st_andrew: {
    id: 'tna_w86_scro_n14498929_sneyd_green_st_andrew',
    label:
      "TNA Discovery D3643, D4361, D6672 (1840-1984) — Cobridge, Christ Church: records incl registers, PCC minutes, faculties, parish magazines, school managers' minutes, rec",
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3643, D4361, D6672',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14498929',
  },
  tna_w86_sp35_62_90_thomas_benson_1726: {
    id: 'tna_w86_sp35_62_90_thomas_benson_1726',
    label:
      'TNA Discovery SP 35/62/90 (1726 Aug 16) — Part 2, Folios 64-67. From (1) P [Philip] Yorke. A petition and affidavit of Thomas Benson, an engineer from Newcastle u',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'SP 35/62/90',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17234228',
  },
  tna_w86_sp36_25_99_thomas_benson_1731: {
    id: 'tna_w86_sp36_25_99_thomas_benson_1731',
    label:
      'TNA Discovery SP 36/25/99 (1731 Nov. 25) — Folio 99. Petition of Thomas Benson, for his invention of an engine for grinding flint stones. Petitioners affidavit and',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'SP 36/25/99',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7763624',
  },
  tna_w86_yhl_1776_caldon_act: {
    id: 'tna_w86_yhl_1776_caldon_act',
    label: 'TNA Discovery YHL/PO/PU/1/1776/16G3n104 (1776) — Public Act, 16 George III, c. 32',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1776/16G3n104',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/07e83c05-1b98-482e-b7e9-1aaf35e304b7',
  },
  tna_w86_yhl_1783_caldon_act: {
    id: 'tna_w86_yhl_1783_caldon_act',
    label: 'TNA Discovery YHL/PO/PU/1/1783/23G3n55 (1783) — Public Act, 23 George III, c. 33',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1783/23G3n55',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0f6e7f3e-e5e9-4c8b-a35c-0fe9cdaf6479',
  },
  tna_w86_yhl_1802_caldon_act: {
    id: 'tna_w86_yhl_1802_caldon_act',
    label:
      'TNA Discovery YHL/PO/PB/1/1802/42G3n77 (1802) — Local and Personal Act, 42 George III, c. xxv',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1802/42G3n77',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/79749895-e980-4811-b8f2-0fd1cfb095ec',
  },
  tna_w86_yhl_1802_caldon_plan: {
    id: 'tna_w86_yhl_1802_caldon_plan',
    label: 'TNA Discovery YHL/PO/PB/3/plan1802/T1 (1802) — Trent and Mersey Navigation Variation',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1802/T1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7f032b79-a84c-4134-b8a0-f1cd18e9cd2f',
  },
  tna_w86_d1981_1_37_caldon_canal: {
    id: 'tna_w86_d1981_1_37_caldon_canal',
    label:
      'TNA Discovery D1981/1/37 (c.19th cent) — Loading Limestone from Caldon Low onto the Caldon Canal at Froghall',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: William Salt Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1981/1/37',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/77279df5-4b3b-4822-838c-47d810da95d4',
  },
  tna_w86_zspc11_368_19_caldon_rail: {
    id: 'tna_w86_zspc11_368_19_caldon_rail',
    label:
      'TNA Discovery ZSPC 11/368/19 ([1895]-1936 May 21) — Envelope containing monochrome photographic images of Caldon Low Quarries tramway, North Staffordshire Railway and Londo',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'ZSPC 11/368/19',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11983745',
  },
  tna_w86_rail532_28_churnet_valley: {
    id: 'tna_w86_rail532_28_churnet_valley',
    label: 'TNA Discovery RAIL 532/28 ([c.1847]) — Churnet Valley line register of shareholders',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 532/28',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843425',
  },
  tna_w86_yhl_1846_churnet_plan: {
    id: 'tna_w86_yhl_1846_churnet_plan',
    label:
      'TNA Discovery YHL/PO/PB/3/plan1846/N17/1 (1846) — North Staffordshire Railway. Churnet Valley.',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1846/N17/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/25f1cb35-a797-4ce0-9304-b0bcdc735d95',
  },
  tna_w86_yhl_1847_churnet_plan: {
    id: 'tna_w86_yhl_1847_churnet_plan',
    label:
      'TNA Discovery YHL/PO/PB/3/plan1847/N259 (1847) — North Staffordshire Railway. Churnet Valley Line and Trent Valley Railway Junction Railway.',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1847/N259',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8edd29af-4648-4b85-b7ae-b66955d7d0f6',
  },
  hansard_w86_1902_pet_electrical: {
    id: 'hansard_w86_1902_pet_electrical',
    label:
      'UK Parliament Hansard (12 June 1902) — Potteries Electric Traction Company electrical powers debate',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1902-06-12 (bc2a35ac-83a8-4d9c-919d-f0a87e94cc47)',
    url: 'https://hansard.parliament.uk/commons/1902-06-12/debates/bc2a35ac-83a8-4d9c-919d-f0a87e94cc47',
  },
  hansard_w86_1923_pet_tramways: {
    id: 'hansard_w86_1923_pet_tramways',
    label: 'UK Parliament Hansard (16 February 1923) — Potteries tramways and transport debate',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1923-02-16 (2a61fe55-f45b-4d35-9bdc-41af1cf4e254)',
    url: 'https://hansard.parliament.uk/commons/1923-02-16/debates/2a61fe55-f45b-4d35-9bdc-41af1cf4e254',
  },
  hansard_w86_1968_pmt_transport: {
    id: 'hansard_w86_1968_pmt_transport',
    label:
      'UK Parliament Hansard (29 May 1968) — Potteries Motor Traction regional bus operations debate',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1968-05-29 (73dbdfa4-bcd8-4a49-983a-895c2899a580)',
    url: 'https://hansard.parliament.uk/commons/1968-05-29/debates/73dbdfa4-bcd8-4a49-983a-895c2899a580',
  },
  hansard_w86_2007_hazelhurst_aqueduct: {
    id: 'hansard_w86_2007_hazelhurst_aqueduct',
    label:
      'UK Parliament Hansard (25 April 2007) — Hazelhurst Aqueduct maintenance arrears on the Caldon Canal',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2007-04-25 (07042566000001)',
    url: 'https://hansard.parliament.uk/commons/2007-04-25/debates/07042566000001',
  },
  hansard_w86_2007_caldon_restoration: {
    id: 'hansard_w86_2007_caldon_restoration',
    label:
      'UK Parliament Hansard (11 December 2007) — Caldon Canal 1974 restoration and waterways heritage',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2007-12-11 (07121143000001)',
    url: 'https://hansard.parliament.uk/commons/2007-12-11/debates/07121143000001',
  },
  hansard_w86_2008_caldon_canal: {
    id: 'hansard_w86_2008_caldon_canal',
    label:
      'UK Parliament Hansard (28 October 2008) — Caldon Canal navigation and heritage corridor debate',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2008-10-28 (08102848000004)',
    url: 'https://hansard.parliament.uk/commons/2008-10-28/debates/08102848000004',
  },
  hansard_w86_2020_churnet_caldon: {
    id: 'hansard_w86_2020_churnet_caldon',
    label:
      'UK Parliament Hansard (1 December 2020) — Churnet Valley Railway and Cheddleton Flint Mill heritage',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2020-12-01 (20120137000001)',
    url: 'https://hansard.parliament.uk/commons/2020-12-01/debates/20120137000001',
  },
  hansard_w86_2022_caldon_waterways: {
    id: 'hansard_w86_2022_caldon_waterways',
    label:
      'UK Parliament Hansard (15 July 2022) — Caldon Canal and Staffordshire waterways stewardship',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 2022-07-15 (50EA2614-2E57-40D7-9D97-B5D71275261A)',
    url: 'https://hansard.parliament.uk/commons/2022-07-15/debates/50EA2614-2E57-40D7-9D97-B5D71275261A',
  },
  nhle_w86_1037997: {
    id: 'nhle_w86_1037997',
    label: 'Historic England NHLE 1037997 — K6 TELEPHONE KIOSK (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1037997 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037997',
  },
  nhle_w86_1038119: {
    id: 'nhle_w86_1038119',
    label: 'Historic England NHLE 1038119 — BANK FARMHOUSE (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038119 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038119',
  },
  nhle_w86_1038120: {
    id: 'nhle_w86_1038120',
    label: 'Historic England NHLE 1038120 — BAGNALL HALL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038120 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038120',
  },
  nhle_w86_1038121: {
    id: 'nhle_w86_1038121',
    label:
      'Historic England NHLE 1038121 — BARN APPROXIMATELY 25 METRES SOUTH OF BAGNALL HALL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038121 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038121',
  },
  nhle_w86_1038122: {
    id: 'nhle_w86_1038122',
    label:
      'Historic England NHLE 1038122 — Perimeter wall and entrance gate to Bagnall Hall (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038122 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038122',
  },
  nhle_w86_1038123: {
    id: 'nhle_w86_1038123',
    label: 'Historic England NHLE 1038123 — Church of St Chad (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038123 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038123',
  },
  nhle_w86_1038124: {
    id: 'nhle_w86_1038124',
    label:
      'Historic England NHLE 1038124 — CHURCHYARD CROSS APPROXIMATELY 4 METRES SOUTH OF TOWER OF CHURCH OF ST CHAD (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038124 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038124',
  },
  nhle_w86_1038125: {
    id: 'nhle_w86_1038125',
    label:
      'Historic England NHLE 1038125 — CHEST TOMB APPROXIMATELY 2 METRES SOUTH OF NAVE OF CHURCH OF ST CHAD (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038125 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038125',
  },
  nhle_w86_1038126: {
    id: 'nhle_w86_1038126',
    label:
      'Historic England NHLE 1038126 — VILLAGE CROSS APPROXIMATELY 30 METRES NORTH OF BAGNALL HALL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038126 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038126',
  },
  nhle_w86_1188566: {
    id: 'nhle_w86_1188566',
    label:
      'Historic England NHLE 1188566 — WELL HOUSE TO BAGNALL SPRINGS (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188566 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188566',
  },
  nhle_w86_1374600: {
    id: 'nhle_w86_1374600',
    label:
      "Historic England NHLE 1374600 — STAFFORD ARMS PUBLIC HOUSE AND ST CHAD'S HOUSE (Grade II Listed Building)",
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374600 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374600',
  },
  nhle_w86_1038095: {
    id: 'nhle_w86_1038095',
    label: 'Historic England NHLE 1038095 — HAZLEHURST AQUEDUCT (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038095 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038095',
  },
  nhle_w86_1294551: {
    id: 'nhle_w86_1294551',
    label:
      'Historic England NHLE 1294551 — LOCK AT ENTRY TO LEEK BRANCH OF CANAL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1294551 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294551',
  },
  nhle_w86_1038088: {
    id: 'nhle_w86_1038088',
    label: "Historic England NHLE 1038088 — LOCK KEEPER'S COTTAGE (Grade II Listed Building)",
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038088 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038088',
  },
  nhle_w86_1374623: {
    id: 'nhle_w86_1374623',
    label:
      'Historic England NHLE 1374623 — CANAL LOCK SIDE POND AT SJ 947 537 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374623 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374623',
  },
  nhle_w86_1241426: {
    id: 'nhle_w86_1241426',
    label:
      'Historic England NHLE 1241426 — LOCK NO 11 CALDON CANAL AT SJ 9492 5373 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1241426 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1241426',
  },
  nhle_w86_1038097: {
    id: 'nhle_w86_1038097',
    label: 'Historic England NHLE 1038097 — LOCK AT SJ 950 537 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038097 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038097',
  },
  nhle_w86_1037808: {
    id: 'nhle_w86_1037808',
    label:
      'Historic England NHLE 1037808 — CALDON CANAL TUNNEL ENTRANCE SCREEN AT SJ 974 543 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1037808 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037808',
  },
  nhle_w86_1074944: {
    id: 'nhle_w86_1074944',
    label:
      'Historic England NHLE 1074944 — BRIDGE NUMBER 7 AT SJ 966 537, LEEK BRANCH OF CALDON CANAL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1074944 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1074944',
  },
  nhle_w86_1374588: {
    id: 'nhle_w86_1374588',
    label: 'Historic England NHLE 1374588 — Cheddleton Bridge Number 43 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374588 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374588',
  },
  nhle_w86_1038041: {
    id: 'nhle_w86_1038041',
    label: 'Historic England NHLE 1038041 — Froghall Wharf warehouse (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038041 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038041',
  },
  nhle_w86_1189068: {
    id: 'nhle_w86_1189068',
    label:
      'Historic England NHLE 1189068 — Tramway terminus (that part in Ipstones C.P.) and retaining walls approximately 20 metres east of head of Caldon Canal (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1189068 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189068',
  },
  nhle_w86_1294410: {
    id: 'nhle_w86_1294410',
    label: 'Historic England NHLE 1294410 — LIME KILNS (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1294410 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294410',
  },
  nhle_w86_1374636: {
    id: 'nhle_w86_1374636',
    label: 'Historic England NHLE 1374636 — BRIDGE AT FROGHALL WHARF (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374636 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374636',
  },
  nhle_w86_1374662: {
    id: 'nhle_w86_1374662',
    label:
      'Historic England NHLE 1374662 — FROGHALL BRIDGE (COMPRISING CHURNET AND RAILWAY BRIDGES) (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374662 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374662',
  },
  nhle_w86_1188818: {
    id: 'nhle_w86_1188818',
    label: 'Historic England NHLE 1188818 — CHEDDLETON STATION (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188818 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188818',
  },
  nhle_w86_1189083: {
    id: 'nhle_w86_1189083',
    label:
      'Historic England NHLE 1189083 — CHERRYEYE BRIDGE AT SK 014 481 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1189083 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189083',
  },
  nhle_w86_1038042: {
    id: 'nhle_w86_1038042',
    label:
      'Historic England NHLE 1038042 — CONSALL NEW LOCK AT SK 004 484 (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038042 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038042',
  },
  nhle_w86_1038107: {
    id: 'nhle_w86_1038107',
    label:
      'Historic England NHLE 1038107 — NORTH MILL TO CHEDDLETON FLINT MILL (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038107 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038107',
  },
  nhle_w86_1374593: {
    id: 'nhle_w86_1374593',
    label:
      'Historic England NHLE 1374593 — SOUTH MILL TO CHEDDLETON FLINT MILL (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374593 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374593',
  },
  nhle_w86_1188760: {
    id: 'nhle_w86_1188760',
    label:
      'Historic England NHLE 1188760 — Slip drying kiln and sheds to Cheddleton flint mill (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188760 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188760',
  },
  nhle_w86_1188754: {
    id: 'nhle_w86_1188754',
    label:
      'Historic England NHLE 1188754 — Furnaces approximately 30 metres south of Cheddleton Mill (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188754 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188754',
  },
  nhle_w86_1038106: {
    id: 'nhle_w86_1038106',
    label:
      'Historic England NHLE 1038106 — MILL COTTAGE ADJACENT TO CHEDDLETON MILL (SOUTH) (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038106 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038106',
  },
  nhle_w86_1294611: {
    id: 'nhle_w86_1294611',
    label:
      'Historic England NHLE 1294611 — MILL COTTAGE APPROXIMATELY 20 METRES SOUTH EAST OF CHEDDLETON FLINT MILL (Grade II* Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1294611 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1294611',
  },
  nhle_w86_1021002: {
    id: 'nhle_w86_1021002',
    label: 'Historic England NHLE 1021002 — Consall Lime Kilns (Scheduled Monument)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1021002 (Scheduled Monument)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1021002',
  },
  // Wave 88 BGS/MRA Colliery Abandonment Plan Sets (15 sheets) & TNA Discovery Cartography Records
  bgs_w88_mra_2716_hanley_bucknall: {
    id: 'bgs_w88_mra_2716_hanley_bucknall',
    label:
      'BGS / MRA 2716 (1891) — Hanley and Bucknall Colliery Abandonment Plans (7 Sheets: Bowling Alley, Holly Lane, Hardmine, Banbury & Bullhurst Seams)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA 2716 (7 sheets: BGS IDs 21925146–21925147, 21925324–21925328)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=2716',
    accessNote:
      '7-sheet statutory abandonment plan set for Hanley and Bucknall Colliery (abandoned 1891, Staffordshire), opposite 962 Leek Road.',
  },
  bgs_w88_mra_wm789_bucknall: {
    id: 'bgs_w88_mra_wm789_bucknall',
    label:
      'BGS / MRA WM789 (1880) — Bucknall Colliery Abandonment Plans (6 Sheets: Winpenny, Cockshead, Bricklin & Bullhurst Seams)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA WM789 (6 sheets: BGS IDs 21829933–21829938)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=WM789',
    accessNote:
      '6-sheet statutory abandonment plan set for Bucknall Colliery (abandoned 1880, Staffordshire) documenting deep seams under the Bucknall corridor.',
  },
  bgs_w88_mra_13412_bucknall: {
    id: 'bgs_w88_mra_13412_bucknall',
    label:
      'BGS / MRA 13412 (1869) — Bucknall Colliery Abandonment Plans (2 Sheets: Bullhurst / Sudden Seam)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA 13412 (2 sheets: BGS IDs 21936069–21936070)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=13412',
    accessNote:
      '2-sheet early statutory abandonment plan set for Bucknall Colliery (abandoned 1869, Staffordshire).',
  },
  tna_w88_os26_9576_burslem_abbey_hulton: {
    id: 'tna_w88_os26_9576_burslem_abbey_hulton',
    label:
      'TNA Discovery OS 26/9576 (1851) — Staffordshire: Burslem Boundary Remark Book with Strip Maps (Abbey Hulton, Chell & Norton)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'OS 26/9576 (C4934221)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4934221',
  },
  tna_w88_os26_9751_hanley_boundary: {
    id: 'tna_w88_os26_9751_hanley_boundary',
    label:
      'TNA Discovery OS 26/9751 (1864) — Staffordshire: Municipal Borough of Hanley, Stoke-upon-Trent Parish Boundary Remark Book with Strip Maps',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'OS 26/9751 (C4934337)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4934337',
  },
  tna_w88_os26_9600_stoke_boundary: {
    id: 'tna_w88_os26_9600_stoke_boundary',
    label:
      'TNA Discovery OS 26/9600 (1874) — Staffordshire: Stoke-upon-Trent Parish Boundary Remark Book with Strip Maps',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'OS 26/9600 (C4934336)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4934336',
  },
  tna_w88_ir30_32_112_hanley_shelton_tithe: {
    id: 'tna_w88_ir30_32_112_hanley_shelton_tithe',
    label:
      'TNA Discovery IR 30/32/112 (1850) — Tithe Map of Hanley and Shelton Township, Stoke-on-Trent Parish, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'IR 30/32/112 (C2306511)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2306511',
  },
  tna_w88_rail1031_122_trent_mersey_caldon: {
    id: 'tna_w88_rail1031_122_trent_mersey_caldon',
    label:
      'TNA Discovery RAIL 1031/122 (Late 19th c.) — Plan of the Navigation from the River Trent to the River Mersey and Caldon Branch',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 1031/122 (C3426459)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3426459',
  },
  tna_w88_rail532_32_leek_caldon_low: {
    id: 'tna_w88_rail532_32_leek_caldon_low',
    label:
      'TNA Discovery RAIL 532/32 (1900) — Contract Plans: Leek, Caldon Low and Hartington Light Railways',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 532/32 (C1843429)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843429',
  },
  tna_w88_os69_10528_caldon_trig: {
    id: 'tna_w88_os69_10528_caldon_trig',
    label:
      'TNA Discovery OS 69/10528 (1935–2008) — Triangulation Station SJ/95/T102 (Caldon Canal Tertiary Mark)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'OS 69/10528 (C13377209)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13377209',
  },
  // --- Notion Research Archive Sync #30 & #31: Homer / Mossfield SRO Catalogue Records, London Gazette Notices & Modern Statutory Entities ---
  sro_d3272_5_20_2_46_homer_warburton_1862: {
    id: 'sro_d3272_5_20_2_46_homer_warburton_1862',
    label:
      'Staffordshire RO D3272/5/20/2/46 (1862) — Deed of indemnity re mines and minerals at Bucknall (Homer / Messrs. Warburton and others)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/46 (TNA Discovery 2c882ca1-6a2a-4ac0-9c23-8b2bae090d07)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2c882ca1-6a2a-4ac0-9c23-8b2bae090d07',
    accessNote: 'TNA Discovery catalogue description only (original deed uninspected).',
  },
  sro_d1798_684_10_81_chatterley_mossfield_1874: {
    id: 'sro_d1798_684_10_81_chatterley_mossfield_1874',
    label:
      'Staffordshire RO D1798/684/10/81 (1874) — Chatterley Iron Co. Certificate of contract for redemption of land tax with plan of Mossfield estate, Bucknall',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/684/10/81 (TNA Discovery 950b9cf1-0468-4d3a-9e76-eb0a6cf26497)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/950b9cf1-0468-4d3a-9e76-eb0a6cf26497',
    accessNote:
      'TNA Discovery catalogue description only (original certificate and plan uninspected).',
  },
  london_gazette_26484_homer_estate_1894: {
    id: 'london_gazette_26484_homer_estate_1894',
    label:
      'The London Gazette, Issue 26484, p. 936 (13 Feb 1894) — Estate Notice for Charles James Homer, late of Ivy House, Hanley, Mining Engineer (died 4 Nov 1893; executors Mary Ann Rixon & William Adams Cowlishaw)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26484, p. 936 (13 Feb 1894)',
    url: 'https://www.thegazette.co.uk/London/issue/26484/page/936',
    accessNote:
      'Will proved 7 Dec 1893 at Lichfield District Registry by executors Mary Ann Rixon and William Adams Cowlishaw (resolving SRO catalogue variant "William Adam Cowlishaw"); solicitors Paddock and Sons, Pall Mall, Hanley.',
  },
  london_gazette_23753_homer_chatterley_1871: {
    id: 'london_gazette_23753_homer_chatterley_1871',
    label:
      'The London Gazette, Issue 23753, p. 3133 (7 Jul 1871) — Charles James Homer of Chatterley Hall, Tunstall, Staffordshire, Ironmaster (trustee in liquidation of Samuel Hingley, Corbyn’s Hall Ironworks)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23753, p. 3133 (7 Jul 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23753/page/3133',
    accessNote:
      'Styles Homer as Ironmaster of Chatterley Hall, Tunstall acting as liquidation trustee; does not prove colliery ownership or Chatterley Iron Co. directorship.',
  },
  london_gazette_23758_homer_chatterley_1871: {
    id: 'london_gazette_23758_homer_chatterley_1871',
    label:
      'The London Gazette, Issue 23758, p. 3337 (25 Jul 1871) — Charles James Homer of Chatterley Hall, Tunstall, Staffordshire, Ironmaster (liquidation of Samuel Hingley, Corbyn’s Hall Ironworks)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23758, p. 3337 (25 Jul 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23758/page/3337',
  },
  london_gazette_23794_homer_chatterley_1871: {
    id: 'london_gazette_23794_homer_chatterley_1871',
    label:
      'The London Gazette, Issue 23794, p. 4632 (10 Nov 1871) — Charles James Homer of Chatterley Hall, Tunstall, Ironmaster (2s. 1d. dividend in Samuel Hingley liquidation via Homfray & Holberton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23794, p. 4632 (10 Nov 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23794/page/4632',
  },
  london_gazette_26075_j_e_homer_1890: {
    id: 'london_gazette_26075_j_e_homer_1890',
    label:
      'The London Gazette, Issue 26075, p. 4226 (1 Aug 1890) — Joseph Edward Homer commissioned 2nd Lt., 1st Volunteer Battalion, Prince of Wales’s (North Staffordshire Regiment), dated 2 Aug 1890',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26075, p. 4226 (1 Aug 1890; commission dated 2 Aug 1890)',
    url: 'https://www.thegazette.co.uk/London/issue/26075/page/4226',
    accessNote:
      'Namesake appearing in 1924 deed abstract D4452/2/3/1/5; family relationship to C. J. Homer is inferred from the 1924 deed, not proved by this Gazette notice.',
  },
  london_gazette_30477_t_g_homer_1918: {
    id: 'london_gazette_30477_t_g_homer_1918',
    label:
      'The London Gazette, Supplement 30477, p. 862 (11 Jan 1918) — Theodore Graham Homer appointed temp. 2nd Lt. (28 Nov 1917), Berkshire Motor Volunteer Corps',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement 30477, p. 862 (11 Jan 1918)',
    url: 'https://www.thegazette.co.uk/London/issue/30477/supplement/862',
    accessNote:
      'Namesake appearing in 1924 deed abstract D4452/2/3/1/5; family relationship to C. J. Homer is inferred from the 1924 deed, not proved by this Gazette notice.',
  },
  london_gazette_30657_t_g_homer_1918: {
    id: 'london_gazette_30657_t_g_homer_1918',
    label:
      'The London Gazette, Supplement 30657, p. 5153 (26 Apr 1918) — Theodore Graham Homer appointed Adjt. & temp. Lt. (1 Apr 1918), Berkshire Motor Volunteer Corps',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement 30657, p. 5153 (26 Apr 1918)',
    url: 'https://www.thegazette.co.uk/London/issue/30657/supplement/5153',
    accessNote:
      'Namesake appearing in 1924 deed abstract D4452/2/3/1/5; family relationship to C. J. Homer is inferred from the 1924 deed, not proved by this Gazette notice.',
  },
  london_gazette_28187_cowlishaw_stoke_fc_1908: {
    id: 'london_gazette_28187_cowlishaw_stoke_fc_1908',
    label:
      'The London Gazette, Issue 28187, p. 7583 (20 Oct 1908) — William Adams Cowlishaw of Friarswood House, Newcastle, Staffordshire, Chairman of Directors & joint liquidator of Stoke Football Club Co. Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28187, p. 7583 (20 Oct 1908)',
    url: 'https://www.thegazette.co.uk/London/issue/28187/page/7583',
    accessNote:
      'Paired with existing Issue 27067 p. 2172 (31 Mar 1899, Hanley Colliery Co. Ltd) to establish C. J. Homer executor William Adams Cowlishaw’s local Potteries insolvency-practitioner role.',
  },
  planning_962_title_boundary_12045481873: {
    id: 'planning_962_title_boundary_12045481873',
    label:
      'Planning Data UK — Modern Statutory Title Boundary Entity 12045481873 (Title No. 45481873 at 962 Leek Road, start 2010-05-24, entry 2026-12-07)',
    repository: 'Planning Data UK (MHCLG / HMLR)',
    sourceTier: 'official',
    archiveRef: 'planning.data.gov.uk/entity/12045481873 (title-boundary 45481873)',
    url: 'https://www.planning.data.gov.uk/entity/12045481873',
    accessNote:
      'Modern statutory open-data metadata queried at 53.02656, -2.15276 (not a historical archival record).',
  },
  planning_962_flood_risk_zone_65366123: {
    id: 'planning_962_flood_risk_zone_65366123',
    label:
      'Planning Data UK — Modern Statutory Flood Risk Zone Entity 65366123 (Ref 366124/2, Flood Risk Level 2, "Fluvial Models", Environment Agency)',
    repository: 'Planning Data UK (MHCLG / Environment Agency)',
    sourceTier: 'official',
    archiveRef: 'planning.data.gov.uk/entity/65366123 (flood-risk-zone 366124/2)',
    url: 'https://www.planning.data.gov.uk/entity/65366123',
    accessNote:
      'Modern statutory open-data metadata queried at 53.02656, -2.15276 (not a historical archival record).',
  },
  planning_962_ward_805455: {
    id: 'planning_962_ward_805455',
    label:
      'Planning Data UK — Modern Statutory Ward Entity 805455 (E05014559, "Birches Head & Northwood"; no conservation-area entity covers 53.02656, -2.15276)',
    repository: 'Planning Data UK (MHCLG / ONS)',
    sourceTier: 'official',
    archiveRef: 'planning.data.gov.uk/entity/805455 (ward E05014559)',
    url: 'https://www.planning.data.gov.uk/entity/805455',
    accessNote:
      'Modern statutory open-data metadata queried at 53.02656, -2.15276 (not a historical archival record); query also confirms no conservation-area entity covers the point.',
  },
  sro_d5438_3_ford_hayes_1798_1868: {
    id: 'sro_d5438_3_ford_hayes_1798_1868',
    label:
      'Staffordshire County Record Office D5438/3 (1798–1868 — Deeds for a messuage, farmhouse or tenement at Bucknall called Ford Hayes, Ginders/Shaw)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5438/3 (TNA Discovery ae6accc2-7bcf-4941-a325-2ba1e423bee4)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ae6accc2-7bcf-4941-a325-2ba1e423bee4',
  },
  tna_copy1_398_437_bourne_1889: {
    id: 'tna_copy1_398_437_bourne_1889',
    label:
      "TNA COPY 1/398/437 (3 Dec 1889 — Stationers' Hall copyright registration by Fred Oswald Lane, 74 Waterloo Road, Burslem, photograph of First Primitive Methodist Chapel with four founders including Hugh Bourne & William Clowes)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA COPY 1/398/437 (C9140162)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9140162',
  },
  tna_copy1_15_231_pm_ministers_1869: {
    id: 'tna_copy1_15_231_pm_ministers_1869',
    label:
      "TNA COPY 1/15/231 (1869 — Stationers' Hall copyright registration of Primitive Methodist ministers photograph)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA COPY 1/15/231 (C16368168)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16368168',
  },
  tna_j13_18632_allied_insulators_1948: {
    id: 'tna_j13_18632_allied_insulators_1948',
    label:
      'TNA J 13/18632 (1948 — Supreme Court of Judicature, Companies Court: Allied Insulators Ltd)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA J 13/18632 (C5061699)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5061699',
  },
  sca_sd1237_allied_insulators: {
    id: 'sca_sd1237_allied_insulators',
    label:
      'Stoke-on-Trent City Archives SD1237 (c.1860–1989 — Allied Insulators Ltd corporate and manufacturing records)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SCA SD1237 (N13953260)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13953260',
  },
  sro_4531_4_13_taylor_tunnicliffe_allied: {
    id: 'sro_4531_4_13_taylor_tunnicliffe_allied',
    label:
      'Staffordshire County Record Office 4531/4/13 — Taylor Tunnicliffe & Allied Insulators Ltd works plans',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO 4531/4/13 (TNA Discovery 321093c1-a5ff-492a-8ff7-3f2863e11a3a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/321093c1-a5ff-492a-8ff7-3f2863e11a3a',
  },
  london_gazette_1975_allied_insulators_46480: {
    id: 'london_gazette_1975_allied_insulators_46480',
    label:
      'The London Gazette, Issue 46480, p. 1337 (30 Jan 1975 — Nottingham District Land Registry freehold notice (7): Allied Insulators Ltd, part of Albion Works, Longton & part of Milton Works, Leek New Road, Milton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46480, p. 1337 (30 Jan 1975)',
    url: 'https://www.thegazette.co.uk/London/issue/46480/page/1337',
  },
  london_gazette_1999_heath_house_stopping_up: {
    id: 'london_gazette_1999_heath_house_stopping_up',
    label:
      'The London Gazette, Notice L-55625-877 (1 Oct 1999 — Heath House Lane s. 247 highway stopping-up order SOT/35048 for 20 flats, Ref 5074/35/1/109)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-55625-877 (1 Oct 1999)',
    url: 'https://www.thegazette.co.uk/notice/L-55625-877',
  },
  london_gazette_2004_bq_leek_road_storm_overflow: {
    id: 'london_gazette_2004_bq_leek_road_storm_overflow',
    label:
      'The London Gazette, Notice L-57356-179 (16 Jul 2004 — Severn Trent Water storm sewage overflow consent at rear of B&Q, Leek Road, Bucknall, Ref WA/UT/72974, NGR SJ 8953 4715)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-57356-179 (16 Jul 2004)',
    url: 'https://www.thegazette.co.uk/notice/L-57356-179',
  },
  london_gazette_1857_ivy_house_shaw_21956: {
    id: 'london_gazette_1857_ivy_house_shaw_21956',
    label:
      'The London Gazette, Issue 21956, pp. 100 & 102 (1857 — Visually verified notice for Thomas Cotterill Shaw, surveyor / NSR clerk, Ivy House, Hanley)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21956, pp. 100 & 102 (1857)',
    url: 'https://www.thegazette.co.uk/London/issue/21956/page/102',
  },
  london_gazette_1905_ivy_house_mccluskie_27842: {
    id: 'london_gazette_1905_ivy_house_mccluskie_27842',
    label:
      'The London Gazette, Issue 27842, p. 6734 (1905 — Visually verified notice for James McCluskie, tailor and draper, Ivy House, Hanley)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27842, p. 6734 (1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27842/page/6734',
  },
  tna_bt31_1062_1898c_chatterley_iron: {
    id: 'tna_bt31_1062_1898c_chatterley_iron',
    label:
      'TNA BT 31/1062/1898C (1865–1916 — Board of Trade company registration file: Chatterley Iron Company Ltd, No. 1898C)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/1062/1898C (C4799451)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4799451',
  },
  tna_bt34_39_1898c_chatterley_iron: {
    id: 'tna_bt34_39_1898c_chatterley_iron',
    label:
      "TNA BT 34/39/1898c — Board of Trade dissolved company liquidators' accounts: Chatterley Iron Company Ltd (No. 1898C)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 34/39/1898c (C7067438)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7067438',
  },
  tna_c26_108_chatterley_iron: {
    id: 'tna_c26_108_chatterley_iron',
    label: 'TNA C 26/108 — Chancery liquidation proceedings Book II: Chatterley Iron Company Ltd',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 26/108 (C2165578)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2165578',
  },
  tna_c26_109_chatterley_iron: {
    id: 'tna_c26_109_chatterley_iron',
    label: 'TNA C 26/109 — Chancery liquidation proceedings Book I: Chatterley Iron Company Ltd',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 26/109 (C2165579)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2165579',
  },
  tna_coal36_275_chatterley_whitfield: {
    id: 'tna_coal36_275_chatterley_whitfield',
    label: 'TNA COAL 36/275 — National Coal Board records: Chatterley-Whitfield Collieries Ltd',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 36/275 (C5000051)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5000051',
  },
  tna_coal34_180_chatterley_whitfield: {
    id: 'tna_coal34_180_chatterley_whitfield',
    label:
      'TNA COAL 34/180 — National Coal Board West Midlands Division: Chatterley-Whitfield Collieries Ltd',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 34/180 (C329565)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C329565',
  },
  sro_d1798_684_26_6_chatterley_iron: {
    id: 'sro_d1798_684_26_6_chatterley_iron',
    label:
      'Staffordshire County Record Office D1798/684/26/6 — Agreement regarding shares in Chatterley Iron Company Ltd',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D1798/684/26/6 (TNA Discovery 1d5ed171-d16d-4ddd-a651-3971371473c8)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1d5ed171-d16d-4ddd-a651-3971371473c8',
  },
  sro_d1798_684_26_8_chatterley_iron: {
    id: 'sro_d1798_684_26_8_chatterley_iron',
    label:
      'Staffordshire County Record Office D1798/684/26/8 — Chatterley Iron Company Ltd memorandum of deposit of title deeds',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D1798/684/26/8 (TNA Discovery 33ef172d-2b28-4b49-9717-a5044d14e76e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/33ef172d-2b28-4b49-9717-a5044d14e76e',
  },
  sro_d4890_chatterley_whitfield: {
    id: 'sro_d4890_chatterley_whitfield',
    label:
      "Staffordshire County Record Office D4890 — Chatterley-Whitfield Collieries Ltd managing director's memorandum book",
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D4890 (N13819601)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13819601',
  },
  keele_n13642417_chatterley_whitfield: {
    id: 'keele_n13642417_chatterley_whitfield',
    label:
      'Keele University Archives N13642417 — Chatterley-Whitfield Collieries archival collection',
    repository: 'Keele University Special Collections & Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Keele N13642417',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13642417',
  },
  london_gazette_1878_chatterley_iron_24647: {
    id: 'london_gazette_1878_chatterley_iron_24647',
    label:
      'The London Gazette, Issue 24647 (1878 — Visually verified winding-up notice for Chatterley Iron Company Ltd; does not name Charles James Homer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24647 (1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24647',
  },
  london_gazette_1878_chatterley_iron_24661: {
    id: 'london_gazette_1878_chatterley_iron_24661',
    label:
      'The London Gazette, Issue 24661, p. 7341 (24 Dec 1878 — Visually verified liquidation notice for Chatterley Iron Company Ltd; does not name Charles James Homer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24661, p. 7341 (24 Dec 1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24661/page/7341',
  },
  london_gazette_1891_chatterley_iron_26141: {
    id: 'london_gazette_1891_chatterley_iron_26141',
    label:
      'The London Gazette, Issue 26141 (1891 — Visually verified Chatterley Iron Company Ltd liquidation / reconstruction notice; does not name Charles James Homer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26141 (1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26141',
  },
  london_gazette_1891_chatterley_iron_26146: {
    id: 'london_gazette_1891_chatterley_iron_26146',
    label:
      'The London Gazette, Issue 26146 (1891 — Visually verified Chatterley Iron Company Ltd notice; does not name Charles James Homer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26146 (1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26146',
  },
  london_gazette_1972_wedgwood_freehold_45662: {
    id: 'london_gazette_1972_wedgwood_freehold_45662',
    label:
      'The London Gazette, Issue 45662, p. 5240 (2 May 1972 — H.M. Land Registry Gloucester District freehold registration uniting Milton Works, Eagle Pottery, Ivy House Road land, Eastwood Mill, Albion Bridge Mill, Imperial Pottery, Hanley Pottery, Eastwood Pottery, Trent Sanitary Works & Botteslow land under Josiah Wedgwood & Sons Ltd)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45662, p. 5240 (2 May 1972)',
    url: 'https://www.thegazette.co.uk/London/issue/45662/page/5240',
  },
  tna_bt51_75_227346_johnson_bros_1894: {
    id: 'tna_bt51_75_227346_johnson_bros_1894',
    label:
      'TNA BT 51/75/227346 (1894 — Board of Trade Class 4 earthenware registered design No. 227346: Johnson Brothers (Hanley) Ltd)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/75/227346 (C10193797)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10193797',
  },
  tna_bt50_418_371877_johnson_bros_1901: {
    id: 'tna_bt50_418_371877_johnson_bros_1901',
    label:
      'TNA BT 50/418/371877 (1901 — Board of Trade registered design No. 371877: Johnson Brothers (Hanley) Ltd)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/418/371877 (C18354425)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18354425',
  },
  tna_mh12_11297_leek_union_1834_1839: {
    id: 'tna_mh12_11297_leek_union_1834_1839',
    label:
      'TNA MH 12/11297 (1834–1839 — Founding Poor Law Union correspondence volume for Leek 419, anchoring the 27-volume 1834–1900 subseries covering Norton-in-the-Moors and Milton)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11297 (C3286110)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286110',
  },
  tna_mh14_19_leek_workhouse_plans: {
    id: 'tna_mh14_19_leek_workhouse_plans',
    label:
      'TNA MH 14/19 — Poor Law Union workhouse plans including Leek Union Workhouse (Leek 419)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 14/19 (C2566900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2566900',
  },
  tna_mh13_229_150_leek_mortality_1858: {
    id: 'tna_mh13_229_150_leek_mortality_1858',
    label:
      'TNA MH 13/229/150 (1858 — General Board of Health / Poor Law mortality report for Leek Poor Law Union)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/229/150 (C16919573)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16919573',
  },
  tna_mh12_11196_wolstanton_burslem_union: {
    id: 'tna_mh12_11196_wolstanton_burslem_union',
    label:
      'TNA MH 12/11196 — Poor Law Union correspondence for Wolstanton and Burslem Union (Wolstanton 415)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11196 (C3286009)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286009',
  },
  tna_mh12_11196_7_wolstanton_1836: {
    id: 'tna_mh12_11196_7_wolstanton_1836',
    label:
      "TNA MH 12/11196/7 (Oct 1836 — Spencer Rogers letter to Edwin Chadwick with Assistant Poor Law Commissioner Richard Hall's 19 Oct 1836 annotation rejecting Wolstanton's separate workhouse bid)",
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11196/7 (C10384136)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10384136',
  },
  tna_mh12_11196_54_wolstanton_1838: {
    id: 'tna_mh12_11196_54_wolstanton_1838',
    label:
      'TNA MH 12/11196/54 (Jun 1838 — Wolstanton and Burslem Poor Law Union return listing 124 able-bodied paupers)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 12/11196/54 (C10384183)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10384183',
  },
  london_gazette_1889_leek_union_25996: {
    id: 'london_gazette_1889_leek_union_25996',
    label:
      'The London Gazette, Issue 25996, p. 6506 (1889 — PDF-verified Poor Law / Sanitary Order for Leek Union)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25996, p. 6506 (1889)',
    url: 'https://www.thegazette.co.uk/London/issue/25996/page/6506',
  },
  london_gazette_1874_wolstanton_union_24141: {
    id: 'london_gazette_1874_wolstanton_union_24141',
    label:
      'The London Gazette, Issue 24141, p. 4731 (1874 — PDF-verified Poor Law / Sanitary Order for Wolstanton and Burslem Union)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24141, p. 4731 (1874)',
    url: 'https://www.thegazette.co.uk/London/issue/24141/page/4731',
  },
  london_gazette_1879_wolstanton_highway_24733: {
    id: 'london_gazette_1879_wolstanton_highway_24733',
    label:
      'The London Gazette, Issue 24733, p. 3908 (1879 — PDF-verified Staffordshire Quarter Sessions Provisional Order for Wolstanton and Burslem Highway District scheduling Chell and Lordship of Abbey Hulton)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24733, p. 3908 (1879)',
    url: 'https://www.thegazette.co.uk/London/issue/24733/page/3908',
  },
  london_gazette_1884_wolstanton_union_25382: {
    id: 'london_gazette_1884_wolstanton_union_25382',
    label:
      'The London Gazette, Issue 25382, p. 3429 (1884 — PDF-verified Poor Law / Sanitary Order for Wolstanton and Burslem Union)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25382, p. 3429 (1884)',
    url: 'https://www.thegazette.co.uk/London/issue/25382/page/3429',
  },
  tna_c54_19467_5_sacred_heart_1890: {
    id: 'tna_c54_19467_5_sacred_heart_1890',
    label:
      'TNA C 54/19467/5 (1890 — Enrolled Chancery Close Roll trust deed for Sacred Heart Catholic Church, Hanley, bounded by Jasper Street, Regent Street, Gladstone Place, and Eastwood Place)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/19467/5 (C19328990)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19328990',
  },
  tna_ed21_16132_hanley_school: {
    id: 'tna_ed21_16132_hanley_school',
    label:
      'TNA ED 21/16132 — Board of Education public elementary school file (Hanley Wesleyan / Northwood & Sacred Heart corridor)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16132 (C5088633)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088633',
  },
  tna_ed21_39761_hanley_school: {
    id: 'tna_ed21_39761_hanley_school',
    label:
      'TNA ED 21/39761 — Board of Education elementary school file (Hanley corridor mission school)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39761 (C5259080)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259080',
  },
  tna_rg4_2721_hanley_wesleyan_baptisms: {
    id: 'tna_rg4_2721_hanley_wesleyan_baptisms',
    label:
      'TNA RG 4/2721 — Non-parochial register of baptisms for the Hanley Wesleyan Methodist Circuit (serving Northwood and Bucknall corridor)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/2721 (C2492996)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2492996',
  },
  baa_p269_sacred_heart_hanley: {
    id: 'baa_p269_sacred_heart_hanley',
    label:
      'Birmingham Archdiocesan Archives P269 — Stoke-on-Trent, Hanley, Sacred Heart parish collection',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'BAA P269 (TNA Discovery b3b64ee0-5a8c-4b8a-af63-ee2f2b6d0e70)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b3b64ee0-5a8c-4b8a-af63-ee2f2b6d0e70',
  },
  baa_z6_6_2_3_sacred_heart_plan: {
    id: 'baa_z6_6_2_3_sacred_heart_plan',
    label:
      'Birmingham Archdiocesan Archives Z6/6/2/3 — Architectural plan of Roman Catholic Church of the Sacred Heart, Hanley',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'BAA Z6/6/2/3 (TNA Discovery 94cd6496-d5b3-4899-af09-82a012d96703)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/94cd6496-d5b3-4899-af09-82a012d96703',
  },
  baa_z0001_1_4_8_8_sacred_heart_rescript: {
    id: 'baa_z0001_1_4_8_8_sacred_heart_rescript',
    label:
      'Birmingham Archdiocesan Archives Z0001/1/4/8/8 — Petition and Rescript relating to the Sacred Heart Church, Hanley',
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'BAA Z0001/1/4/8/8 (TNA Discovery a0053469-bca3-4f65-b15e-d9b18dde010e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a0053469-bca3-4f65-b15e-d9b18dde010e',
  },
  baa_z0001_2_8_3_266_4_sacred_heart_letter: {
    id: 'baa_z0001_2_8_3_266_4_sacred_heart_letter',
    label:
      "Birmingham Archdiocesan Archives Z0001/2/8/3/266/4 — Correspondence from Fr. M. O'Rourke to Fr. Glancey relating to Sacred Heart, Hanley",
    repository: 'Birmingham Archdiocesan Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'BAA Z0001/2/8/3/266/4 (TNA Discovery ae3ebd70-0316-43cd-a417-e0ba07d58a38)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ae3ebd70-0316-43cd-a417-e0ba07d58a38',
  },
  london_gazette_1891_sacred_heart_26217: {
    id: 'london_gazette_1891_sacred_heart_26217',
    label:
      'The London Gazette, Issue 26217, pp. 5596–5597 (23 Oct 1891 — PDF-verified marriage registration of Church of the Sacred Heart, Jasper Street, Hanley, substituting for Lower Foundry Street Catholic Church School)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26217, pp. 5596–5597 (23 Oct 1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26217/page/5596',
  },
  london_gazette_1932_abbey_hulton_pm_33791: {
    id: 'london_gazette_1932_abbey_hulton_pm_33791',
    label:
      'The London Gazette, Issue 33791, p. 439 (1932 — PDF-verified marriage registration of Abbey Hulton Primitive Methodist Church)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33791, p. 439 (1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33791/page/439',
  },
  london_gazette_1954_carmountside_methodist_40121: {
    id: 'london_gazette_1954_carmountside_methodist_40121',
    label:
      'The London Gazette, Issue 40121, p. 1482 (1954 — PDF-verified marriage registration of Carmountside Methodist School Church, Abbots Road, Abbey Hulton, registered 2 March 1954)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40121, p. 1482 (1954)',
    url: 'https://www.thegazette.co.uk/London/issue/40121/page/1482',
  },
  london_gazette_1967_heath_house_turn_44479: {
    id: 'london_gazette_1967_heath_house_turn_44479',
    label:
      'The London Gazette, Issue 44479, p. 14070 (21 Dec 1967 — Proposed Stoke-on-Trent traffic regulation order prohibiting right-hand turn from Leek Road, Bucknall into Heath House Lane)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44479, p. 14070 (21 Dec 1967)',
    url: 'https://www.thegazette.co.uk/London/issue/44479/page/14070',
  },
  london_gazette_1968_heath_house_turn_44516: {
    id: 'london_gazette_1968_heath_house_turn_44516',
    label:
      'The London Gazette, Issue 44516, p. 1396 (2 Feb 1968 — Made Stoke-on-Trent traffic regulation order prohibiting right-hand turn from Leek Road, Bucknall into Heath House Lane, operational 5 Feb 1968, signed L. K. Robinson)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44516, p. 1396 (2 Feb 1968)',
    url: 'https://www.thegazette.co.uk/London/issue/44516/page/1396',
  },
  london_gazette_1979_carmountside_methodist_47777: {
    id: 'london_gazette_1979_carmountside_methodist_47777',
    label:
      'The London Gazette, Issue 47777, p. 2451 (22 Feb 1979 — Registrar General cancellation dated 14 Feb 1979 of marriage registration for Carmountside Methodist School Church, Abbots Road, Abbey Hulton, originally registered 2 Mar 1954)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47777, p. 2451 (22 Feb 1979)',
    url: 'https://www.thegazette.co.uk/London/issue/47777/page/2451',
  },
  london_gazette_1829_ivy_house_mill_18634: {
    id: 'london_gazette_1829_ivy_house_mill_18634',
    label:
      'The London Gazette, Issue 18634, p. 2263 (1829 — Contextual wider-corridor notice: Baddeley & Fynney, Ivy-House-Mill, Hanley; not linked to 962 Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 18634, p. 2263 (1829)',
    url: 'https://www.thegazette.co.uk/London/issue/18634/page/2263',
  },
  london_gazette_1857_ivy_house_colliery_21959: {
    id: 'london_gazette_1857_ivy_house_colliery_21959',
    label:
      'The London Gazette, Issue 21959, p. 193 (1857 — Contextual wider-corridor notice: Jennings v. Baddeley, Ivy House Colliery, Hanley; not linked to 962 Leek Road)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21959, p. 193 (1857)',
    url: 'https://www.thegazette.co.uk/London/issue/21959/page/193',
  },
  london_gazette_1865_longton_bucknall_railway_23038: {
    id: 'london_gazette_1865_longton_bucknall_railway_23038',
    label:
      'The London Gazette, Issue 23038, pp. 5437–5438 (17 Nov 1865 — Visually verified Parliamentary Bill notice for the Longton, Adderley Green and Bucknall Railway, attesting Bucknall station on the NSR Biddulph branch)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23038, pp. 5437–5438 (17 Nov 1865)',
    url: 'https://www.thegazette.co.uk/London/issue/23038/page/5437',
  },
  bgs_mapsportal_13461069: {
    id: 'bgs_mapsportal_13461069',
    label:
      'BGS OpenGeoscience 1:10,560 Geological Sheet SJ84NE (Drift, 1961 — Bucknall, Hanley & Northwood; BGS Scan 13461069)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13461069 (SJ84NE Drift, 1961)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13461069',
  },
  bgs_mapsportal_13460389: {
    id: 'bgs_mapsportal_13460389',
    label:
      'BGS OpenGeoscience 1:10,560 Geological Sheet SJ84NE (Solid, 1961 — Pennine Middle Coal Measures & Seams; BGS Scan 13460389)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13460389 (SJ84NE Solid, 1961)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13460389',
  },
  bgs_mapsportal_13588608: {
    id: 'bgs_mapsportal_13588608',
    label:
      'BGS OpenGeoscience 1:10,560 Geological Sheet SJ84NE (Solid & Drift, 1961 — Bucknall & Trent Valley; BGS Scan 13588608)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13588608 (SJ84NE Solid & Drift, 1961)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13588608',
  },
  bgs_mapsportal_13727525: {
    id: 'bgs_mapsportal_13727525',
    label:
      'BGS OpenGeoscience 1:10,000 Geological Sheet SJ84NE (Solid & Drift, 1975 — Hanley, Northwood & Bucknall; BGS Scan 13727525)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13727525 (SJ84NE Solid & Drift, 1975)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13727525',
  },
  bgs_mapsportal_13588412: {
    id: 'bgs_mapsportal_13588412',
    label:
      'BGS OpenGeoscience 1:10,000 Geological Sheet SJ94NW (Solid & Drift, 1979 — Bucknall Village, Abbey Hulton & Ubberley; BGS Scan 13588412)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13588412 (SJ94NW Solid & Drift, 1979)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13588412',
  },
  bgs_mapsportal_1003264: {
    id: 'bgs_mapsportal_1003264',
    label:
      'BGS OpenGeoscience 1-inch Geological Sheet 123 (Stoke-upon-Trent, Solid, 1906; BGS Scan 1003264)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 1003264 (Sheet 123 Solid, 1906)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=1003264',
  },
  bgs_mapsportal_1004042: {
    id: 'bgs_mapsportal_1004042',
    label:
      'BGS OpenGeoscience 1-inch Geological Sheet 123 (Stoke-upon-Trent, Drift, 1924; BGS Scan 1004042)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 1004042 (Sheet 123 Drift, 1924)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=1004042',
  },
  bgs_mapsportal_13728510: {
    id: 'bgs_mapsportal_13728510',
    label:
      'BGS OpenGeoscience 1:10,000 Geological Sheet SJ84NE (Solid & Drift, 1991 — Bucknall & Hanley Coalfield Revision; BGS Scan 13728510)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'primary',
    archiveRef: 'BGS Maps Portal 13728510 (SJ84NE Solid & Drift, 1991)',
    url: 'https://largeimages.bgs.ac.uk/iip/mapsportal.html?id=13728510',
  },
  tna_maf19_7_bucknall_tithe_1926: {
    id: 'tna_maf19_7_bucknall_tithe_1926',
    label:
      'TNA MAF 19/7 (5 Nov 1926 — Parish of Bucknall, Staffordshire: Tithe Redemption Map & Certificate)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'MAF 19/7 (C3007405)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3007405',
  },
  tna_os42_7424_sj84ne: {
    id: 'tna_os42_7424_sj84ne',
    label:
      'TNA OS 42/7424 (1931–1966 — Ordnance Survey National Grid Field Revision Sheet SJ 84 NE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7424 (C1397529)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397529',
  },
  tna_os42_7425_sj84ne: {
    id: 'tna_os42_7425_sj84ne',
    label:
      'TNA OS 42/7425 (1955–1970 — Ordnance Survey National Grid Field Revision Sheet SJ 84 NE)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/7425 (C1397530)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1397530',
  },
  tna_os42_18220_sj84ne: {
    id: 'tna_os42_18220_sj84ne',
    label:
      'TNA OS 42/18220 (Jan–May 1979 — Ordnance Survey National Grid Sheet SJ 84 NE Revision File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/18220 (C11157834)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11157834',
  },
  tna_os42_18221_sj84ne: {
    id: 'tna_os42_18221_sj84ne',
    label:
      'TNA OS 42/18221 (1979–1984 — Ordnance Survey National Grid Sheet SJ 84 NE Revision File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/18221 (C11157835)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11157835',
  },
  tna_os42_18222_sj84ne: {
    id: 'tna_os42_18222_sj84ne',
    label:
      'TNA OS 42/18222 (1979–1987 — Ordnance Survey National Grid Sheet SJ 84 NE Revision File)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 42/18222 (C11157836)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11157836',
  },
  tna_os75_3242_sj8947: {
    id: 'tna_os75_3242_sj8947',
    label:
      'TNA OS 75/3242 (2005 — Stoke-on-Trent SJ 8947 Sheet 53, 1:2,500 Manuscript Annotated Map covering 962 Leek Road)',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'OS 75/3242 (C11577235, SJ 8947)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11577235',
  },
  tna_scro_d3191_1_1_caldon_canal: {
    id: 'tna_scro_d3191_1_1_caldon_canal',
    label:
      'Staffordshire Record Office D3191/1/1 (Early 19th century — Plan of Caldon Canal from Etruria to Shelton naming riparian landowners)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D3191/1/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f7dde842-549f-459d-9ce0-91978a4632ea',
  },
  tna_scro_d5226_76_77_fenton_rd_caldon: {
    id: 'tna_scro_d5226_76_77_fenton_rd_caldon',
    label:
      'Staffordshire Record Office D5226/76-77 (Small traced plans of land at Fenton Road, Hanley, adjacent to the Caldon Canal)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5226/76-77',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1740c425-a4e0-4cf0-89b8-6709c6ae6761',
  },
  tna_cals_dcn_m36_staffs_xii_14_1900: {
    id: 'tna_cals_dcn_m36_staffs_xii_14_1900',
    label:
      'Cheshire Archives DCN/M36 (1900 — OS 25-inch 2nd Edition Staffordshire Sheets XII.14 and XVIII.1–2)',
    repository: 'Cheshire Archives and Local Studies (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'CALS DCN/M36 (Staffs XII.14, 1900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/88f279dc-56d9-432b-9be6-9ef8568c3d93',
  },
  bgs_mra_lillydale_colliery: {
    id: 'bgs_mra_lillydale_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Lillydale & Hanley and Bucknall Lillydale Colliery (6 sheets: MRA WM732, 2467, 2801, 3193, 7423; 1881–1922)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA WM732, 2467, 2801, 3193, 7423 (6 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=WM732',
  },
  bgs_mra_ivy_house_colliery: {
    id: 'bgs_mra_ivy_house_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Ivy House Colliery, Hanley (22 sheets: MRA WM792, WM305, 9312; 1875)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA WM792, WM305, 9312 (22 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=WM792',
  },
  bgs_mra_botteslow_colliery: {
    id: 'bgs_mra_botteslow_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Botteslow & Ivy House Colliery (7 sheets: MRA 9298, 130, 1929, 9313; 1871–1886)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA 9298, 130, 1929, 9313 (7 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=9298',
  },
  bgs_mra_townsend_colliery: {
    id: 'bgs_mra_townsend_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Townsend Colliery, Bucknall (12 sheets: MRA WM295, 449; 1876–1883)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA WM295, 449 (12 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=WM295',
  },
  bgs_mra_northwood_colliery: {
    id: 'bgs_mra_northwood_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Northwood / Cromer Road Colliery, Hanley (12 Staffordshire sheets: MRA 9322, 6717, 3807, 7325, 7323, 6569, 6568, 1930; 1886–1917)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA 9322, 6717, 3807, 7325, 7323, 6569, 6568, 1930 (12 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=9322',
  },
  bgs_mra_ubberley_hall_colliery: {
    id: 'bgs_mra_ubberley_hall_colliery',
    label:
      'BGS / MRA Colliery Abandonment Plans — Central (Ubberley Hall) Colliery, Bucknall (7 sheets: MRA 3872; 1898)',
    repository: 'British Geological Survey / Mining Remediation Authority',
    sourceTier: 'official',
    archiveRef: 'MRA 3872 (7 sheets)',
    url: 'https://ogcapi.bgs.ac.uk/collections/mine_plans/items?mra_catalogue_number=3872',
  },
  bgs_sj84ne_sj94nw_environmental_hazard_sheets: {
    id: 'bgs_sj84ne_sj94nw_environmental_hazard_sheets',
    label:
      'BGS OpenGeoscience Environmental Geology & Mining Hazard Maps — Sheets SJ84NE & SJ94NW (23 sheets: shallow mining, undermined ground, superficial thickness, and made ground)',
    repository: 'British Geological Survey (UKRI)',
    sourceTier: 'official',
    archiveRef: 'BGS Environmental Geology Series SJ84NE / SJ94NW (23 sheets)',
    url: 'https://webapps.bgs.ac.uk/data/MapsPortal/#sj84ne-sj94nw-hazards',
  },
  tna_rg4_1871_hanley_tabernacle_1786_1816: {
    id: 'tna_rg4_1871_hanley_tabernacle_1786_1816',
    label:
      'TNA RG 4/1871 (C2492994) — Hanley Tabernacle, Staffordshire (Independent): Non-Parochial Births and Baptisms Register (1786–1816)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/1871 (C2492994)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2492994',
  },
  tna_rg4_2881_hanley_independent_1816_1837: {
    id: 'tna_rg4_2881_hanley_independent_1816_1837',
    label:
      'TNA RG 4/2881 (C2492995) — Hanley, Staffordshire (Independent): Non-Parochial Births and Baptisms Register (1816–1837)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/2881 (C2492995)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2492995',
  },
  tna_rg4_3199_bethesda_shelton_1797_1820: {
    id: 'tna_rg4_3199_bethesda_shelton_1797_1820',
    label:
      'TNA RG 4/3199 (C2493020) — Shelton, Albion Street, Bethesda Chapel, Staffordshire (Methodist New Connexion): Births and Baptisms Register (1797–1820)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/3199 (C2493020)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2493020',
  },
  tna_rg4_2724_bethesda_shelton_1803_1837: {
    id: 'tna_rg4_2724_bethesda_shelton_1803_1837',
    label:
      'TNA RG 4/2724 (C2493021) — Shelton, Albion Street, Bethesda Chapel, Staffordshire (Methodist New Connexion): Births and Baptisms Register (1803–1837)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/2724 (C2493021)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2493021',
  },
  tna_rg4_2723_hope_chapel_shelton_1809_1837: {
    id: 'tna_rg4_2723_hope_chapel_shelton_1809_1837',
    label:
      'TNA RG 4/2723 (C2493019) — Shelton, Stoke-upon-Trent, Hope Chapel (Independent): Births and Baptisms Register (1809–1837)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/2723 (C2493019)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2493019',
  },
  tna_rg4_3091_stoke_wesley_chapel_1813_1837: {
    id: 'tna_rg4_3091_stoke_wesley_chapel_1813_1837',
    label:
      'TNA RG 4/3091 (C2493025) — Stoke-upon-Trent, Wesley Chapel (Wesleyan): Births and Baptisms Register (1813–1837)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 4/3091 (C2493025)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2493025',
  },
  tna_ho129_371_4_hanley_tabernacle_1851: {
    id: 'tna_ho129_371_4_hanley_tabernacle_1851',
    label:
      'TNA HO 129/371/4 (C17370000) — 1851 Religious Census Return: Hanley Tabernacle Independent Chapel (310 morning, 250 evening)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/4 (C17370000)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370000',
  },
  tna_ho129_371_5_hanley_wesleyan_1851: {
    id: 'tna_ho129_371_5_hanley_wesleyan_1851',
    label:
      'TNA HO 129/371/5 (C17370001) — 1851 Religious Census Return: Wesleyan Chapel, Hanley (30 March 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/5 (C17370001)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370001',
  },
  tna_ho129_371_7_hanley_new_street_baptist_1851: {
    id: 'tna_ho129_371_7_hanley_new_street_baptist_1851',
    label:
      'TNA HO 129/371/7 (C17370003) — 1851 Religious Census Return: Baptist Chapel, New Street, Hanley (30 March 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/7 (C17370003)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370003',
  },
  tna_ho129_371_18_bethesda_shelton_1851: {
    id: 'tna_ho129_371_18_bethesda_shelton_1851',
    label:
      'TNA HO 129/371/18 (C17370014) — 1851 Religious Census Return: Bethesda Chapel, Shelton (Methodist New Connexion: 632 morning, 760 evening)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/18 (C17370014)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370014',
  },
  tna_ho129_371_19_eastwood_vale_mnc_1851: {
    id: 'tna_ho129_371_19_eastwood_vale_mnc_1851',
    label:
      'TNA HO 129/371/19 (C17370015) — 1851 Religious Census Return: Eastwood Vale Methodist New Connexion Chapel (erected c. 1827; 126 afternoon, 70 evening)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/19 (C17370015)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370015',
  },
  tna_ho129_371_20_brunswick_presbyterian_shelton_1851: {
    id: 'tna_ho129_371_20_brunswick_presbyterian_shelton_1851',
    label:
      'TNA HO 129/371/20 (C17370016) — 1851 Religious Census Return: Brunswick Presbyterian Church, Shelton (30 March 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/20 (C17370016)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370016',
  },
  tna_ho129_371_21_hope_chapel_shelton_1851: {
    id: 'tna_ho129_371_21_hope_chapel_shelton_1851',
    label:
      'TNA HO 129/371/21 (C17370017) — 1851 Religious Census Return: Hope Chapel, Shelton, Stoke-upon-Trent (30 March 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/21 (C17370017)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370017',
  },
  tna_ho129_371_35_friends_meeting_thomas_st_1851: {
    id: 'tna_ho129_371_35_friends_meeting_thomas_st_1851',
    label:
      'TNA HO 129/371/35 (C17370031) — 1851 Religious Census Return: Society of Friends Meeting House, Thomas Street, Hanley/Shelton (30 March 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/35 (C17370031)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370031',
  },
  tna_c54_9941_11_hanley_methodists_1820: {
    id: 'tna_c54_9941_11_hanley_methodists_1820',
    label:
      'TNA C 54/9941/11 (C19008943) — Chancery Close Roll Enrolled Charitable Trust Deed for Methodists in Hanley, Stoke-on-Trent (1820–1821)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/9941/11 (C19008943)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19008943',
  },
  tna_c54_9953_2_hanley_particular_baptists_1820: {
    id: 'tna_c54_9953_2_hanley_particular_baptists_1820',
    label:
      'TNA C 54/9953/2 (C19008970) — Chancery Close Roll Enrolled Charitable Trust Deed for Particular Baptists in Hanley, Stoke-on-Trent (1820–1821)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/9953/2 (C19008970)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19008970',
  },
  tna_c54_10321_5_shelton_independents_1825: {
    id: 'tna_c54_10321_5_shelton_independents_1825',
    label:
      'TNA C 54/10321/5 (C19010496) — Chancery Close Roll Enrolled Charitable Trust Deed for Independents in Shelton, Stoke-on-Trent (1825–1826)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/10321/5 (C19010496)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19010496',
  },
  tna_c54_13799_2_shelton_mnc_1849: {
    id: 'tna_c54_13799_2_shelton_mnc_1849',
    label:
      'TNA C 54/13799/2 (C19094012) — Chancery Close Roll Enrolled Charitable Trust Deed for Methodists of the New Connexion in Shelton, Stoke-upon-Trent (1849)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/13799/2 (C19094012)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19094012',
  },
  tna_c54_17147_4_hanley_primitive_methodists_1870: {
    id: 'tna_c54_17147_4_hanley_primitive_methodists_1870',
    label:
      'TNA C 54/17147/4 (C19283945) — Chancery Close Roll Enrolled Charitable Trust Deed for Primitive Methodists in Shelton/Hanley (1870)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/17147/4 (C19283945)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19283945',
  },
  tna_c54_17380_35_hanley_congregationalists_1872: {
    id: 'tna_c54_17380_35_hanley_congregationalists_1872',
    label:
      'TNA C 54/17380/35 (C19288130) — Chancery Close Roll Enrolled Charitable Trust Deed for Independent Congregationalists at Hanley, Stoke-on-Trent (1872)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/17380/35 (C19288130)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19288130',
  },
  london_gazette_1837_hanley_tabernacle_19527: {
    id: 'london_gazette_1837_hanley_tabernacle_19527',
    label:
      'The London Gazette, Issue 19527, p. 1987 (1837) — Marriage Act 1836 Registration of Hanley Tabernacle Chapel',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19527, p. 1987 (1837)',
    url: 'https://www.thegazette.co.uk/London/issue/19527/page/1987',
  },
  london_gazette_1837_bethesda_shelton_19542: {
    id: 'london_gazette_1837_bethesda_shelton_19542',
    label:
      'The London Gazette, Issue 19542, p. 2449 (1837) — Marriage Act 1836 Registration of Bethesda Chapel, Shelton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19542, p. 2449 (1837)',
    url: 'https://www.thegazette.co.uk/London/issue/19542/page/2449',
  },
  london_gazette_1932_hanley_clifford_st_baptist_33791: {
    id: 'london_gazette_1932_hanley_clifford_st_baptist_33791',
    label:
      'The London Gazette, Issue 33791, p. 439, Notice 031 (19 January 1932) — Marriage Registration of Baptist Church, Clifford Street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33791, p. 439, Notice 031 (19 Jan 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33791/page/439#notice-031',
  },
  london_gazette_1965_ebenezer_bucknall_43699: {
    id: 'london_gazette_1965_ebenezer_bucknall_43699',
    label:
      'The London Gazette, Issue 43699, p. 6235 (1965) — Marriage Registration Cancellation of Ebenezer Methodist Chapel, Ruxley Road, Bucknall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43699, p. 6235 (1965)',
    url: 'https://www.thegazette.co.uk/London/issue/43699/page/6235',
  },
  london_gazette_1968_townsend_bucknall_44645: {
    id: 'london_gazette_1968_townsend_bucknall_44645',
    label:
      'The London Gazette, Issue 44645, p. 8382 (1968) — Marriage Registration Cancellation of Townsend Methodist Chapel, Ruxley Road, Bucknall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44645, p. 8382 (1968)',
    url: 'https://www.thegazette.co.uk/London/issue/44645/page/8382',
  },
  london_gazette_1971_cauldon_road_hanley_45377: {
    id: 'london_gazette_1971_cauldon_road_hanley_45377',
    label:
      'The London Gazette, Issue 45377, p. 5477 (1971) — Marriage Registration Cancellation of Cauldon Road Methodist Chapel, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45377, p. 5477 (1971)',
    url: 'https://www.thegazette.co.uk/London/issue/45377/page/5477',
  },
  ia_1851_religious_worship_census_blue_book_1853: {
    id: 'ia_1851_religious_worship_census_blue_book_1853',
    label:
      'Horace Mann (1853) — Census of Great Britain, 1851: Religious Worship, England and Wales Report and Tables (Stoke-upon-Trent Borough: 84,027 population, 40,723 sittings)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive 10448742bsb (1853 Parliamentary Blue Book)',
    url: 'https://archive.org/details/10448742bsb',
  },
  ia_jubilee_methodist_new_connexion_1848: {
    id: 'ia_jubilee_methodist_new_connexion_1848',
    label:
      'Methodist New Connexion (1848) — The Jubilee of the Methodist New Connexion (Bethesda Chapel, Shelton 1819 Rebuilding & Potteries Circuit)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive jubileemethodis00conngoog (1848)',
    url: 'https://archive.org/details/jubileemethodis00conngoog',
  },
  ia_petty_history_primitive_methodist_1864: {
    id: 'ia_petty_history_primitive_methodist_1864',
    label:
      'John Petty (1864) — The History of the Primitive Methodist Connexion from its Origin to the Conference of 1860 (Hugh Bourne & North Staffordshire Origins)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive cu31924010556227 (1864)',
    url: 'https://archive.org/details/cu31924010556227',
  },
  ukla_1855_places_of_worship_registration_act: {
    id: 'ukla_1855_places_of_worship_registration_act',
    label:
      'Places of Worship Registration Act 1855 (18 & 19 Vict. c. 81) — Statutory Framework for Certified Nonconformist Chapels',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '18 & 19 Vict. c. 81 (1855)',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/18-19/81',
  },
  ukla_1929_methodist_church_union_act: {
    id: 'ukla_1929_methodist_church_union_act',
    label:
      'Methodist Church Union Act 1929 (19 & 20 Geo. 5 c. lix) — Statutory Union of Wesleyan, Primitive, and United Methodist Churches (1932)',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '19 & 20 Geo. 5 c. lix (1929)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/19-20/59',
  },
  tna_mh48_310_stanfield_tb_hospital_1912_1919: {
    id: 'tna_mh48_310_stanfield_tb_hospital_1912_1919',
    label:
      'TNA MH 48/310 (C1870567) — Stanfield Hospital, Stoke-on-Trent: Accommodation for Tuberculosis Cases (1912–1919)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 48/310 (C1870567)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1870567',
  },
  tna_mh66_906_stoke_health_survey_1931: {
    id: 'tna_mh66_906_stoke_health_survey_1931',
    label:
      'TNA MH 66/906 (C3214019) — Ministry of Health Public Health Survey Report for Stoke-on-Trent County Borough (1931)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 66/906 (C3214019)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3214019',
  },
  tna_mh66_910_stoke_moh_report_1937: {
    id: 'tna_mh66_910_stoke_moh_report_1937',
    label:
      'TNA MH 66/910 (C3214023) — Ministry of Health: Stoke-on-Trent Medical Officer of Health Annual Report File (1937)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 66/910 (C3214023)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3214023',
  },
  tna_mh66_912_stoke_health_resurvey_1937: {
    id: 'tna_mh66_912_stoke_health_resurvey_1937',
    label:
      'TNA MH 66/912 (C3214025) — Ministry of Health Public Health Re-Survey Report for Stoke-on-Trent County Borough (1937)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 66/912 (C3214025)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3214025',
  },
  tna_mh52_730_shelton_dispensary_1934_1936: {
    id: 'tna_mh52_730_shelton_dispensary_1934_1936',
    label:
      'TNA MH 52/730 (C1883675) — Stoke-on-Trent County Borough: New Dispensary at Shelton (1934–1936)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 52/730 (C1883675)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883675',
  },
  tna_mh52_731_stoke_infectious_diseases_1948_1962: {
    id: 'tna_mh52_731_stoke_infectious_diseases_1948_1962',
    label:
      'TNA MH 52/731 (C1883676) — Stoke-on-Trent County Borough: Outbreaks of Infectious Diseases (1948–1962)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 52/731 (C1883676)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883676',
  },
  tna_mh52_733_hanley_charles_st_clinic_1949_1952: {
    id: 'tna_mh52_733_hanley_charles_st_clinic_1949_1952',
    label:
      'TNA MH 52/733 (C1883678) — Stoke-on-Trent: Maternity and Child Welfare Centre, Charles Street, Hanley (1949–1952)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 52/733 (C1883678)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883678',
  },
  tna_dt33_1540_nsri_stoke_1947_1970: {
    id: 'tna_dt33_1540_nsri_stoke_1947_1970',
    label:
      'TNA DT 33/1540 (C2322823) — Stoke-on-Trent: North Staffordshire Royal Infirmary File (1947–1970)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA DT 33/1540 (C2322823)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2322823',
  },
  tna_bt31_982_1447c_hanley_gas_consumers_1864: {
    id: 'tna_bt31_982_1447c_hanley_gas_consumers_1864',
    label:
      'TNA BT 31/982/1447C (C4799048) — Hanley Gas Consumers Company Ltd (Company No. 1447C, incorporated 1864)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/982/1447C (C4799048)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4799048',
  },
  tna_powe26_156_potteries_water_board_1928: {
    id: 'tna_powe26_156_potteries_water_board_1928',
    label:
      'TNA POWE 26/156 (C2313361) — Staffordshire Potteries Water Board Bill 1928: Mines Department Report on Mining Subsidence & Waterworks',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 26/156 (C2313361)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2313361',
  },
  tna_powe12_637_strongford_power_station_1939: {
    id: 'tna_powe12_637_strongford_power_station_1939',
    label:
      'TNA POWE 12/637 (C3325485) — Proposed Strongford/Barlaston Power Station: Public Enquiry, Objections, and Refusal of Consent (1939)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/637 (C3325485)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325485',
  },
  tna_powe12_703_meaford_power_station_1940_1949: {
    id: 'tna_powe12_703_meaford_power_station_1940_1949',
    label:
      'TNA POWE 12/703 (C3325490) — Establishment of Meaford Generating Station, North Staffordshire (1940–1949)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/703 (C3325490)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325490',
  },
  tna_powe14_172_meaford_b_station_1947_1952: {
    id: 'tna_powe14_172_meaford_b_station_1947_1952',
    label:
      'TNA POWE 14/172 (C2718698) — Meaford "B" Generating Station Siting and Construction File (1947–1952)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 14/172 (C2718698)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2718698',
  },
  tna_hlg4_2152_stoke_planning_scheme_506_1925_1938: {
    id: 'tna_hlg4_2152_stoke_planning_scheme_506_1925_1938',
    label:
      'TNA HLG 4/2152 (C3582282) — Stoke-on-Trent County Borough (Authority No. 1680): Planning Scheme File 506 (1925–1938)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 4/2152 (C3582282)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3582282',
  },
  tna_hlg23_5733_hanley_housing_order_6_1935: {
    id: 'tna_hlg23_5733_hanley_housing_order_6_1935',
    label:
      'TNA HLG 23/5733 (C4039544) — Stoke-on-Trent County Borough: Hanley No. 6 Housing Confirmation Order (1935)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/5733 (C4039544)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4039544',
  },
  tna_hlg47_870_hanley_clearance_area_17_1936_1937: {
    id: 'tna_hlg47_870_hanley_clearance_area_17_1936_1937',
    label:
      'TNA HLG 47/870 (C4289988) — Stoke-on-Trent: Hanley Clearance Area No. 17 Slum Clearance File (1936–1937)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 47/870 (C4289988)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4289988',
  },
  tna_hlg23_28853_nelson_place_hanley_cpo_1950: {
    id: 'tna_hlg23_28853_nelson_place_hanley_cpo_1950',
    label:
      'TNA HLG 23/28853 (C6053973) — Stoke-on-Trent City Council: Nelson Place, Hanley Compulsory Purchase Order (1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/28853 (C6053973)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6053973',
  },
  tna_powe52_5_ncb_stoke_mineworker_housing_1962_1963: {
    id: 'tna_powe52_5_ncb_stoke_mineworker_housing_1962_1963',
    label:
      'TNA POWE 52/5 (C1704906) — Housing for Incoming Mineworkers: National Coal Board Agreement with Stoke-on-Trent City Council (1962–1963)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 52/5 (C1704906)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1704906',
  },
  london_gazette_1909_potteries_gaslight_28311: {
    id: 'london_gazette_1909_potteries_gaslight_28311',
    label:
      'The London Gazette, Issue 28311, p. 8707 (23 November 1909) — British Gaslight Company Limited (Staffordshire Potteries) Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28311, p. 8707 (23 Nov 1909)',
    url: 'https://www.thegazette.co.uk/London/issue/28311/page/8707',
  },
  london_gazette_1921_british_gas_potteries_32193: {
    id: 'london_gazette_1921_british_gas_potteries_32193',
    label:
      'The London Gazette, Issue 32193, p. 388 (14 January 1921) — British Gas Light Company Limited (Staffordshire Potteries) Gas Regulation Act 1920 Application',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32193, p. 388 (14 Jan 1921)',
    url: 'https://www.thegazette.co.uk/London/issue/32193/page/388',
  },
  london_gazette_1921_stoke_gas_order_32247: {
    id: 'london_gazette_1921_stoke_gas_order_32247',
    label:
      'The London Gazette, Issue 32247, p. 1829 (4 March 1921) — Stoke-on-Trent Corporation Board of Trade Gas Application Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32247, p. 1829 (4 Mar 1921)',
    url: 'https://www.thegazette.co.uk/London/issue/32247/page/1829',
  },
  london_gazette_1921_stoke_gas_consolidation_32522: {
    id: 'london_gazette_1921_stoke_gas_consolidation_32522',
    label:
      'The London Gazette, Issue 32522, pp. 9165–9166 (18 November 1921) — Stoke-on-Trent (Gas Consolidation) Bill Notice (Etruria/Hanley Purchase & Abbey Hulton Clause 9 Repeal)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32522, pp. 9165–9166 (18 Nov 1921)',
    url: 'https://www.thegazette.co.uk/London/issue/32522/page/9165',
  },
  london_gazette_1939_strongford_power_34614: {
    id: 'london_gazette_1939_strongford_power_34614',
    label:
      'The London Gazette, Supplement 34614, p. 2348 (1939) — North West Midlands Joint Electricity Authority Strongford Power Station Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 34614, p. 2348 (1939)',
    url: 'https://www.thegazette.co.uk/London/issue/34614/supplement/2348',
  },
  london_gazette_1941_meaford_power_35292: {
    id: 'london_gazette_1941_meaford_power_35292',
    label:
      'The London Gazette, Issue 35292, p. 5676 (1941) — North West Midlands Joint Electricity Authority Meaford Generating Station Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 35292, p. 5676 (1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35292/page/5676',
  },
  ukla_1922_stoke_gas_consolidation_act: {
    id: 'ukla_1922_stoke_gas_consolidation_act',
    label:
      'Stoke-on-Trent (Gas Consolidation) Act 1922 (12 & 13 Geo. 5 c. xxii) — Municipal Acquisition of Potteries Gas Undertaking & Abbey Hulton Clause 9 Repeal',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '12 & 13 Geo. 5 c. xxii (1922)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/12-13/22',
  },
  ukla_1928_stoke_corporation_act: {
    id: 'ukla_1928_stoke_corporation_act',
    label:
      'Stoke-on-Trent Corporation Act 1928 (18 & 19 Geo. 5 c. c) — Municipal Utilities, Gas, Electricity, and Public Health Powers',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '18 & 19 Geo. 5 c. c (1928)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/18-19/100',
  },
  ukla_1949_stoke_utilities_local_act: {
    id: 'ukla_1949_stoke_utilities_local_act',
    label:
      'Local Act 1949 (12, 13 & 14 Geo. 6 c. xl) — Post-War North Staffordshire Municipal & Public Works Statutory Powers',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '12, 13 & 14 Geo. 6 c. xl (1949)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/12-13-14/40',
  },
  hansard_1946_02_19_stoke_gas_order: {
    id: 'hansard_1946_02_19_stoke_gas_order',
    label: 'UK Parliament Hansard (HL Deb 19 February 1946) — Stoke-on-Trent Gas Order, 1946',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HL Deb 19 February 1946 (Stoke-on-Trent Gas Order)',
    url: 'https://hansard.parliament.uk/lords/1946-02-19/debates/19003406-d8cf-4626-91d9-2ad63d030082/debate',
  },
  hansard_1948_11_25_stoke_gas_order: {
    id: 'hansard_1948_11_25_stoke_gas_order',
    label: 'UK Parliament Hansard (HL Deb 25 November 1948) — Stoke-on-Trent Gas Order, 1948',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HL Deb 25 November 1948 (Stoke-on-Trent Gas Order)',
    url: 'https://hansard.parliament.uk/lords/1948-11-25/debates/bf7d97bd-dc7c-4aea-afe2-e104a811d5b7/debate',
  },
  hansard_1972_11_27_stoke_urban_renewal_cant: {
    id: 'hansard_1972_11_27_stoke_urban_renewal_cant',
    label:
      'UK Parliament Hansard (HC Deb 27 November 1972) — Land Compensation Bill: R. B. Cant MP on Stoke-on-Trent Central Urban Renewal and Clearance',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 November 1972 (R. B. Cant MP, Land Compensation Bill)',
    url: 'https://hansard.parliament.uk/commons/1972-11-27/debates/604a5646-1cdf-41b3-894e-bdd1f26d9743/debate',
  },
  tna_ho207_1142_staffs_wardens_posts_1944_1950: {
    id: 'tna_ho207_1142_staffs_wardens_posts_1944_1950',
    label:
      'TNA HO 207/1142 (C3457205) — Region No. 9 (Midland), Staffordshire: Disposal of Air Raid Wardens Posts (1944–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 207/1142 (C3457205)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3457205',
  },
  tna_work28_178_campbell_place_tunnel_1952: {
    id: 'tna_work28_178_campbell_place_tunnel_1952',
    label:
      'TNA WORK 28/178 (C11444920) — Underground Civil Defence Accommodation: Former Canal Tunnel, Campbell Place, Stoke-on-Trent (1952)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA WORK 28/178 (C11444920)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11444920',
  },
  tna_work28_179_clough_street_footpath_1952_1953: {
    id: 'tna_work28_179_clough_street_footpath_1952_1953',
    label:
      'TNA WORK 28/179 (C11444921) — Underground Civil Defence Accommodation: Covered Footpath, Clough Street, Stoke-on-Trent (1952–1953)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA WORK 28/179 (C11444921)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11444921',
  },
  tna_ed134_186_stoke_lea_evacuation_1940_1944: {
    id: 'tna_ed134_186_stoke_lea_evacuation_1940_1944',
    label:
      'TNA ED 134/186 (C2979543) — Board of Education Wartime Evacuation File: Stoke-on-Trent Local Education Authority (1940–1944)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 134/186 (C2979543)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2979543',
  },
  tna_ed66_137_stoke_nursery_evacuation_1942: {
    id: 'tna_ed66_137_stoke_nursery_evacuation_1942',
    label:
      'TNA ED 66/137 (C1812538) — Board of Education Wartime Nursery & School Accommodation File: Stoke-on-Trent (1942)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 66/137 (C1812538)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1812538',
  },
  tna_wo199_3365_13th_bn_north_staffs_home_guard_1940_1945: {
    id: 'tna_wo199_3365_13th_bn_north_staffs_home_guard_1940_1945',
    label:
      'TNA WO 199/3365 (C613453) — 13th Battalion North Staffordshire Home Guard War History & Records (1940–1945)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA WO 199/3365 (C613453)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C613453',
  },
  tna_supp5_1212_rof_swynnerton_accident_1944: {
    id: 'tna_supp5_1212_rof_swynnerton_accident_1944',
    label:
      'TNA SUPP 5/1212 (C2628139) — Royal Ordnance Factory Swynnerton: Explosion at the Burning Ground on 20 December 1943 Accident Report (1944)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA SUPP 5/1212 (C2628139)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2628139',
  },
  tna_maf32_606_117_stoke_farm_survey_1941_1943: {
    id: 'tna_maf32_606_117_stoke_farm_survey_1941_1943',
    label:
      'TNA MAF 32/606/117 (C7285409) — National Farm Survey: Parish No. 117, Stoke-on-Trent County Borough (1941–1943)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 32/606/117 (C7285409)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7285409',
  },
  tna_hlg82_21_stoke_area_report_1943: {
    id: 'tna_hlg82_21_stoke_area_report_1943',
    label:
      'TNA HLG 82/21 (C2077153) — Ministry of Town and Country Planning: Stoke-on-Trent Wartime Area Report (1943)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 82/21 (C2077153)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2077153',
  },
  tna_lab2_477_t10590_1919_wolfe_hanley: {
    id: 'tna_lab2_477_t10590_1919_wolfe_hanley',
    label:
      'TNA LAB 2/477/T10590/1919 (C7791535) — Ministry of Labour Training Department: Interrupted Apprenticeships Scheme, B. Wolfe, Hanley (1919–1922)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/477/T10590/1919 (C7791535)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7791535',
  },
  london_gazette_1916_staffs_liquor_control_29552: {
    id: 'london_gazette_1916_staffs_liquor_control_29552',
    label:
      'The London Gazette, Issue 29552, p. 4019 (18 April 1916) — Defence of the Realm (Liquor Control) Order for Staffordshire',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29552, p. 4019 (18 Apr 1916)',
    url: 'https://www.thegazette.co.uk/London/issue/29552/page/4019',
  },
  london_gazette_1941_lockett_arp_35184: {
    id: 'london_gazette_1941_lockett_arp_35184',
    label:
      'The London Gazette, Supplement 35184, p. 3288 (12 June 1941) — Birthday Honours: Capt. Thomas Lockett, Deputy A.R.P. Controller, Stoke-on-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 35184, p. 3288 (12 Jun 1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35184/supplement/3288',
  },
  london_gazette_1942_civil_defence_35460: {
    id: 'london_gazette_1942_civil_defence_35460',
    label:
      'The London Gazette, Issue 35460, p. 773 (17 February 1942) — Wartime Civil Defence & Emergency Service Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 35460, p. 773 (17 Feb 1942)',
    url: 'https://www.thegazette.co.uk/London/issue/35460/page/773',
  },
  london_gazette_1942_singleton_bem_35843: {
    id: 'london_gazette_1942_singleton_bem_35843',
    label:
      'The London Gazette, Supplement 35843, p. 76 (29 December 1942) — New Year Honours: Insp. William Edward Singleton, Stoke-on-Trent Civil Defence',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 35843, p. 76 (29 Dec 1942)',
    url: 'https://www.thegazette.co.uk/London/issue/35843/supplement/76',
  },
  london_gazette_1943_calderbank_transport_36312: {
    id: 'london_gazette_1943_calderbank_transport_36312',
    label:
      'The London Gazette, Supplement 36312, p. 64 (31 December 1943) — New Year Honours: William Arthur Calderbank, Emergency Road Transport Manager',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 36312, p. 64 (31 Dec 1943)',
    url: 'https://www.thegazette.co.uk/London/issue/36312/supplement/64',
  },
  hansard_1918_02_19_wwi_civilian_clerks_tribunal: {
    id: 'hansard_1918_02_19_wwi_civilian_clerks_tribunal',
    label:
      'UK Parliament Hansard (HC Deb 19 February 1918) — Temporary Male Civilian Clerks (War Bonus) & WWI Home Front Administration',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 February 1918',
    url: 'https://hansard.parliament.uk/commons/1918-02-19/debates/84405091-3dc5-40ab-9675-58631da037a6/debate',
  },
  hansard_1918_03_12_ubberley_food_control_hanley: {
    id: 'hansard_1918_03_12_ubberley_food_control_hanley',
    label:
      'UK Parliament Hansard (HC Deb 12 March 1918) — Maximum Prices (Penalties for Excess): Prosecution of Eliza Bancaster of Brassington Farm, Ubberley at Hanley',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 March 1918 (Ubberley Food Control Prosecution)',
    url: 'https://hansard.parliament.uk/commons/1918-03-12/debates/96da8486-567b-4f6f-87f3-fedc58a54573/debate',
  },
  hansard_1918_07_31_fuel_lighting_order_hanley: {
    id: 'hansard_1918_07_31_fuel_lighting_order_hanley',
    label:
      'UK Parliament Hansard (HC Deb 31 July 1918) — WWI Fuel and Lighting Order Debate (Potteries & Hanley Coal Rationing)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 July 1918 (Fuel and Lighting Order)',
    url: 'https://hansard.parliament.uk/commons/1918-07-31/debates/3725b46c-23b9-4492-974f-bb1a594d713c/debate',
  },
  hansard_1939_09_21_stoke_wartime_finance: {
    id: 'hansard_1939_09_21_stoke_wartime_finance',
    label:
      'UK Parliament Hansard (HC Deb 21 September 1939) — Local Authorities (Finance and Rating): Wartime Civil Defence Burden in Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 September 1939 (Local Authorities Finance and Rating)',
    url: 'https://hansard.parliament.uk/commons/1939-09-21/debates/2494a576-233e-4466-ab3a-95f95874cab7/debate',
  },
  hansard_1939_10_31_stoke_petrol_rationing: {
    id: 'hansard_1939_10_31_stoke_petrol_rationing',
    label:
      'UK Parliament Hansard (HC Deb 31 October 1939) — Wartime Petrol Rationing Affecting Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 October 1939 (Petrol Rationing)',
    url: 'https://hansard.parliament.uk/commons/1939-10-31/debates/44526101-fbbc-4e07-a180-0a77aa53c769/debate',
  },
  hansard_1940_03_11_fire_helper_compensation_stoke: {
    id: 'hansard_1940_03_11_fire_helper_compensation_stoke',
    label:
      'UK Parliament Hansard (HC Deb 11 March 1940) — Fire, Tunstall (Helper’s Injury, Compensation): Stoke-on-Trent Wartime Civil Defence Question',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 11 March 1940 (Helper’s Injury Compensation)',
    url: 'https://hansard.parliament.uk/commons/1940-03-11/debates/87f69c77-c4fc-48f0-8fb4-fea8c691d84b/debate',
  },
  hansard_1940_04_11_evacuated_children_stoke: {
    id: 'hansard_1940_04_11_evacuated_children_stoke',
    label:
      'UK Parliament Hansard (HC Deb 11 April 1940) — Evacuated Children: Stoke-on-Trent Wartime Evacuation Arrangements',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 11 April 1940 (Evacuated Children)',
    url: 'https://hansard.parliament.uk/commons/1940-04-11/debates/787f2b91-1c78-435f-80a5-9a6633d54a9a/debate',
  },
  hansard_1941_07_29_morrey_air_raid_injury: {
    id: 'hansard_1941_07_29_morrey_air_raid_injury',
    label:
      'UK Parliament Hansard (HC Deb 29 July 1941) — Personal Injuries (Civilians) Scheme: Air-Raid Injury Claim (B. Morrey, Stoke-on-Trent)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 July 1941 (Personal Injuries Civilians Scheme)',
    url: 'https://hansard.parliament.uk/commons/1941-07-29/debates/dd461eab-1091-4a21-b76d-dd3ae22460d5/debate',
  },
  hansard_1943_02_23_british_restaurants_stoke: {
    id: 'hansard_1943_02_23_british_restaurants_stoke',
    label:
      'UK Parliament Hansard (HC Deb 23 February 1943) — Transference of Labour & British Restaurants in Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 23 February 1943 (Transference of Labour)',
    url: 'https://hansard.parliament.uk/commons/1943-02-23/debates/6c5e67d1-68e2-40ec-b2c7-d725bb367972/debate',
  },
  hansard_1944_03_15_stoke_wartime_housing_defence: {
    id: 'hansard_1944_03_15_stoke_wartime_housing_defence',
    label:
      'UK Parliament Hansard (HC Deb 15 March 1944) — Wartime Housing and Post-War Rebuilding Debate (Stoke-on-Trent)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 March 1944 (Housing)',
    url: 'https://hansard.parliament.uk/commons/1944-03-15/debates/ad0e05bc-bb42-4b7a-a0d1-23df9a5799e5/debate',
  },
  ia_wellcome_b30139326_stoke_moh_1914: {
    id: 'ia_wellcome_b30139326_stoke_moh_1914',
    label:
      'Wellcome UKMHL / Internet Archive (b30139326) — Stoke-on-Trent Medical Officer of Health Annual Report (1914: Outbreak of WWI)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b30139326 (Stoke-on-Trent MOH Report 1914)',
    url: 'https://archive.org/details/b30139326',
  },
  ia_wellcome_b30139351_stoke_moh_1917: {
    id: 'ia_wellcome_b30139351_stoke_moh_1917',
    label:
      'Wellcome UKMHL / Internet Archive (b30139351) — Stoke-on-Trent Medical Officer of Health Annual Report (1917: WWI Home Front)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b30139351 (Stoke-on-Trent MOH Report 1917)',
    url: 'https://archive.org/details/b30139351',
  },
  ia_wellcome_b3029907x_cassel_hospital_1940: {
    id: 'ia_wellcome_b3029907x_cassel_hospital_1940',
    label:
      'Wellcome UKMHL / Internet Archive (b3029907x) — Cassel Hospital Report and Accounts for 1940 (Wartime Evacuation to Ash Hall, Bucknall)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b3029907x (Cassel Hospital 1940 Report)',
    url: 'https://archive.org/details/b3029907x',
  },
  ia_wellcome_b3013951x_stoke_moh_1940: {
    id: 'ia_wellcome_b3013951x_stoke_moh_1940',
    label:
      'Wellcome UKMHL / Internet Archive (b3013951x) — Stoke-on-Trent Medical Officer of Health Annual Report (1940: 2,323 A.R.P. Public Shelter Inspections)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b3013951x (Stoke-on-Trent MOH Report 1940)',
    url: 'https://archive.org/details/b3013951x',
  },
  ia_wellcome_b30139521_stoke_moh_1941: {
    id: 'ia_wellcome_b30139521_stoke_moh_1941',
    label:
      'Wellcome UKMHL / Internet Archive (b30139521) — Stoke-on-Trent Medical Officer of Health Annual Report (1941: 146 A.R.P. Shelter Inspections)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b30139521 (Stoke-on-Trent MOH Report 1941)',
    url: 'https://archive.org/details/b30139521',
  },
  ia_wellcome_b30139533_stoke_moh_1942: {
    id: 'ia_wellcome_b30139533_stoke_moh_1942',
    label:
      'Wellcome UKMHL / Internet Archive (b30139533) — Stoke-on-Trent Medical Officer of Health Annual Report (1942: 20 Shelter & 246 Static Water Inspections)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b30139533 (Stoke-on-Trent MOH Report 1942)',
    url: 'https://archive.org/details/b30139533',
  },
  ia_wellcome_b31684993_haywood_hospital_1940: {
    id: 'ia_wellcome_b31684993_haywood_hospital_1940',
    label:
      'Wellcome UKMHL / Internet Archive (b31684993) — Haywood Hospital Annual Report (1940: Hanley Air Raid Warden’s Service & Wartime Emergency Support)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive b31684993 (Haywood Hospital 1940 Report)',
    url: 'https://archive.org/details/b31684993',
  },
  ia_okw_1941_industriestadt_hanley_bb16: {
    id: 'ia_okw_1941_industriestadt_hanley_bb16',
    label:
      'Internet Archive (David Rumsey / OKW 1941) — German Military-Geographical Target View 122: Industriestadt Hanley (BB 16)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive dr_view-122-industriestadt-hanley-bb-16-7808200 (1941)',
    url: 'https://archive.org/details/dr_view-122-industriestadt-hanley-bb-16-7808200',
  },
  ia_okw_1942_stadtplan_stoke_on_trent: {
    id: 'ia_okw_1942_stadtplan_stoke_on_trent',
    label:
      'Internet Archive (David Rumsey / OKW 1942) — German Military-Geographical Target Map: Stadtplan von Stoke-on-Trent mit Militärgeographische-Eintragungen',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'Internet Archive dr_stadtplan-street-map-von-stoke-on-trent-mit-militargeographische-eintragu-7807205 (1942)',
    url: 'https://archive.org/details/dr_stadtplan-street-map-von-stoke-on-trent-mit-militargeographische-eintragu-7807205',
  },
  tna_t1_13371_hanley_post_office_1883: {
    id: 'tna_t1_13371_hanley_post_office_1883',
    label:
      'TNA T 1/13371 (C5595773) — General Post Office: Hanley Branch Post Office, Staffordshire — Purchase of Site (1883)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA T 1/13371 (C5595773)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5595773',
  },
  tna_work13_181_hanley_post_office_1904: {
    id: 'tna_work13_181_hanley_post_office_1904',
    label:
      'TNA WORK 13/181 (C2134509) — Hanley Post Office Erection Contract with Messrs. Meiklejohn (23 September 1904)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA WORK 13/181 (C2134509)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2134509',
  },
  tna_copy1_502_443_hanley_post_office_opening_1906: {
    id: 'tna_copy1_502_443_hanley_post_office_opening_1906',
    label:
      'TNA COPY 1/502/443 (C9663827) — Copyright Registration: Photograph of Opening the New Post Office, Hanley, Staffs (24 October 1906)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA COPY 1/502/443 (C9663827)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9663827',
  },
  tna_t1_11452_16048_hanley_telephone_exchange_1912: {
    id: 'tna_t1_11452_16048_hanley_telephone_exchange_1912',
    label:
      'TNA T 1/11452/16048 (C7671058) — Post Office: T. H. Schofield, Chief Clerk, Hanley Telephone Exchange (1912)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA T 1/11452/16048 (C7671058)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7671058',
  },
  sro_3399_parcel_27_hanley_telephone_exchange: {
    id: 'sro_3399_parcel_27_hanley_telephone_exchange',
    label:
      'Staffordshire Record Office 3399/Parcel 27 — Hanley Telephone Exchange Deeds and Papers (via TNA Discovery)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO 3399/Parcel 27',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/55f3049b-9d65-41dc-9127-bf7d352e6b9d',
  },
  tna_nsc25_511_joiners_square_savings_1966: {
    id: 'tna_nsc25_511_joiners_square_savings_1966',
    label:
      'TNA NSC 25/511 (C2741149) — National Savings Committee Photographic Campaign: "Wherever You Go: Joiner’s Square, Stoke-on-Trent" (1966)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA NSC 25/511 (C2741149)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2741149',
  },
  tna_ndo20_46_newcastle_savings_bank_1917_1918: {
    id: 'tna_ndo20_46_newcastle_savings_bank_1917_1918',
    label:
      'TNA NDO 20/46 (C11162719) — National Debt Office: Amalgamation of the Newcastle-under-Lyme Savings Bank (Staffordshire) with Salop and Welshpool Savings Bank (1917–1918)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA NDO 20/46 (C11162719)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11162719',
  },
  tna_fs6_196_4staff_hanley_shelton_provident_1841_1850: {
    id: 'tna_fs6_196_4staff_hanley_shelton_provident_1841_1850',
    label:
      'TNA FS 6/196/4STAFF (C6628802) — Hanley and Shelton Provident Building Society Rules and Files (1841–1850)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 6/196/4STAFF (C6628802)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6628802',
  },
  tna_fs6_199_126staff_hanley_169th_starr_bowkett_1850_1872: {
    id: 'tna_fs6_199_126staff_hanley_169th_starr_bowkett_1850_1872',
    label:
      'TNA FS 6/199/126STAFF (C6628804) — Hanley 169th Starr-Bowkett Building Society Rules and Files (1850–1872)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 6/199/126STAFF (C6628804)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6628804',
  },
  tna_fs6_198_65staff_stoke_permanent_bs_1853_1872: {
    id: 'tna_fs6_198_65staff_stoke_permanent_bs_1853_1872',
    label:
      'TNA FS 6/198/65STAFF (C6631322) — Stoke-on-Trent Permanent Building Society Rules and Files (1853–1872)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 6/198/65STAFF (C6631322)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6631322',
  },
  tna_fs13_118_north_staffs_50_benefit_bs_1850_1924: {
    id: 'tna_fs13_118_north_staffs_50_benefit_bs_1850_1924',
    label:
      'TNA FS 13/118 (C3008999) — North Staffordshire Permanent Fifty Pounds Benefit Building Society Rules (1850–1924)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 13/118 (C3008999)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3008999',
  },
  tna_fs14_145_hanley_economic_bs_1913_1950: {
    id: 'tna_fs14_145_hanley_economic_bs_1913_1950',
    label: 'TNA FS 14/145 (C3009318) — Hanley Economic Building Society Annual Returns (1913–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/145 (C3009318)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3009318',
  },
  tna_fs14_626_hanley_economic_bs_1951_1960: {
    id: 'tna_fs14_626_hanley_economic_bs_1951_1960',
    label: 'TNA FS 14/626 (C3009766) — Hanley Economic Building Society Annual Returns (1951–1960)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/626 (C3009766)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3009766',
  },
  tna_fs14_1028_hanley_economic_bs_1961_1970: {
    id: 'tna_fs14_1028_hanley_economic_bs_1961_1970',
    label:
      'TNA FS 14/1028 (C3010168) — Hanley Economic Building Society Annual Returns (1961–1970)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/1028 (C3010168)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3010168',
  },
  tna_fs14_1416_hanley_economic_bs_1971_1980: {
    id: 'tna_fs14_1416_hanley_economic_bs_1971_1980',
    label:
      'TNA FS 14/1416 (C3010556) — Hanley Economic Building Society Annual Returns (1971–1980)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/1416 (C3010556)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3010556',
  },
  tna_fs14_449_north_staffs_perm_economic_bs_1913_1950: {
    id: 'tna_fs14_449_north_staffs_perm_economic_bs_1913_1950',
    label:
      'TNA FS 14/449 (C3009426) — North Staffordshire Permanent Economic Benefit Building Society Annual Returns (1913–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/449 (C3009426)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3009426',
  },
  tna_fs14_726_north_staffs_perm_economic_bs_1951_1955: {
    id: 'tna_fs14_726_north_staffs_perm_economic_bs_1951_1955',
    label:
      'TNA FS 14/726 (C3009866) — North Staffordshire Permanent Economic Benefit Building Society Annual Returns (1951–1955)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/726 (C3009866)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3009866',
  },
  tna_fs14_310_stoke_permanent_bs_1913_1950: {
    id: 'tna_fs14_310_stoke_permanent_bs_1913_1950',
    label:
      'TNA FS 14/310 (C3009535) — Stoke-on-Trent Permanent Building Society Annual Returns (1913–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 14/310 (C3009535)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3009535',
  },
  tna_bt31_32935_230079_hanley_trust_ltd_1928_1948: {
    id: 'tna_bt31_32935_230079_hanley_trust_ltd_1928_1948',
    label:
      'TNA BT 31/32935/230079 (C5016740) — Hanley Trust Limited (Company No. 230079, incorporated 1928, dissolved 1948)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/32935/230079 (C5016740)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5016740',
  },
  london_gazette_1895_second_hanley_starr_bowkett_26686: {
    id: 'london_gazette_1895_second_hanley_starr_bowkett_26686',
    label:
      'The London Gazette, Issue 26686, p. 7071 (6 December 1895) — Second Hanley 455th Starr-Bowkett Building Society Registry Cancellation',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26686, p. 7071 (6 Dec 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26686/page/7071',
  },
  london_gazette_1955_north_staffs_bs_transfer_40618: {
    id: 'london_gazette_1955_north_staffs_bs_transfer_40618',
    label:
      'The London Gazette, Supplement 40618, p. 6096 (28 October 1955) — North Staffordshire Permanent Economic Building Society Transfer to Leek and Moorlands',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 40618, p. 6096 (28 Oct 1955)',
    url: 'https://www.thegazette.co.uk/London/issue/40618/supplement/6096',
  },
  edinburgh_gazette_1959_hanley_economic_trustee_17726: {
    id: 'edinburgh_gazette_1959_hanley_economic_trustee_17726',
    label:
      'The Edinburgh Gazette, Issue 17726, p. 355 (19 June 1959) — Hanley Economic Building Society Trustee-Status Designation',
    repository: 'The Edinburgh Gazette',
    sourceTier: 'official',
    archiveRef: 'Edinburgh Gazette Issue 17726, p. 355 (19 Jun 1959)',
    url: 'https://www.thegazette.co.uk/Edinburgh/issue/17726/page/355',
  },
  london_gazette_1971_tunstall_bs_transfer_45343: {
    id: 'london_gazette_1971_tunstall_bs_transfer_45343',
    label:
      'The London Gazette, Issue 45343, p. 3693 (15 April 1971) — Tunstall Building Society Section 20 Transfer of Engagements Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45343, p. 3693 (15 Apr 1971)',
    url: 'https://www.thegazette.co.uk/London/issue/45343/page/3693',
  },
  london_gazette_1980_stoke_permanent_britannia_48293: {
    id: 'london_gazette_1980_stoke_permanent_britannia_48293',
    label:
      'The London Gazette, Issue 48293, p. 12327 (1 September 1980) — Stoke-on-Trent Permanent Building Society Transfer to Britannia Building Society',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48293, p. 12327 (1 Sep 1980)',
    url: 'https://www.thegazette.co.uk/London/issue/48293/page/12327',
  },
  hansard_1899_07_27_hanley_post_office: {
    id: 'hansard_1899_07_27_hanley_post_office',
    label:
      'UK Parliament Hansard (HC Deb 27 July 1899) — Hanley Post Office Accommodation Question',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 July 1899 (Hanley Post Office)',
    url: 'https://hansard.parliament.uk/commons/1899-07-27/debates/1ac63e5e-2aaf-46e3-8d92-c7b2e518bab6/debate',
  },
  hansard_1905_04_05_hanley_telegraph_staff: {
    id: 'hansard_1905_04_05_hanley_telegraph_staff',
    label:
      'UK Parliament Hansard (HC Deb 5 April 1905) — Hanley Telegraph Staff and Duties at Stoke',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 5 April 1905 (Hanley Telegraph Staff)',
    url: 'https://hansard.parliament.uk/commons/1905-04-05/debates/cc36482b-42f2-4a06-8c26-3d9014c23281/debate',
  },
  hansard_1909_08_30_national_telephone_stoke: {
    id: 'hansard_1909_08_30_national_telephone_stoke',
    label:
      'UK Parliament Hansard (HC Deb 30 August 1909) — National Telephone Company Employees at Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 30 August 1909 (National Telephone Company, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/commons/1909-08-30/debates/6188add7-a8ba-4c9e-84f9-4a4fdc5d62c8/debate',
  },
  hansard_1911_08_01_telephone_staff_stoke_district: {
    id: 'hansard_1911_08_01_telephone_staff_stoke_district',
    label:
      'UK Parliament Hansard (HC Deb 1 August 1911) — Telephone Staff, Stoke-on-Trent District (GPO Transfer)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1 August 1911 (Telephone Staff, Stoke-on-Trent District)',
    url: 'https://hansard.parliament.uk/commons/1911-08-01/debates/b76682d0-79e7-4b4c-8959-fb8b54aae1fb/debate',
  },
  hansard_1914_03_17_post_office_wages_stoke: {
    id: 'hansard_1914_03_17_post_office_wages_stoke',
    label: 'UK Parliament Hansard (HC Deb 17 March 1914) — Post Office Wages (Stoke-on-Trent)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 17 March 1914 (Post Office Wages, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/commons/1914-03-17/debates/953673f0-6a7b-46da-a8ce-5c419b6e2032/debate',
  },
  hansard_1914_03_30_hanley_post_office: {
    id: 'hansard_1914_03_30_hanley_post_office',
    label:
      'UK Parliament Hansard (HC Deb 30 March 1914) — Hanley Post Office Staffing and Facilities',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 30 March 1914 (Hanley Post Office)',
    url: 'https://hansard.parliament.uk/commons/1914-03-30/debates/3dfb50e2-4840-41ad-bda4-1569e9e6470e/debate',
  },
  hansard_1914_05_18_girl_probation_class_hanley: {
    id: 'hansard_1914_05_18_girl_probation_class_hanley',
    label: 'UK Parliament Hansard (HC Deb 18 May 1914) — Girl Probation Class (Hanley Post Office)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 May 1914 (Girl Probation Class, Hanley)',
    url: 'https://hansard.parliament.uk/commons/1914-05-18/debates/a3eeba2b-f438-4e08-aa7a-97977513bab0/debate',
  },
  hansard_1928_03_20_hanley_telephone_operators: {
    id: 'hansard_1928_03_20_hanley_telephone_operators',
    label:
      'UK Parliament Hansard (HC Deb 20 March 1928) — Telephone Operators, Hanley (Automatic Telephone Exchange Conversion)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 20 March 1928 (Telephone Operators, Hanley)',
    url: 'https://hansard.parliament.uk/commons/1928-03-20/debates/1a823b14-63d3-4e39-a559-5e95f1225742/debate',
  },
  hansard_1959_05_12_new_central_post_office_stoke: {
    id: 'hansard_1959_05_12_new_central_post_office_stoke',
    label: 'UK Parliament Hansard (HC Deb 12 May 1959) — New Central Post Office, Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 May 1959 (New Central Post Office, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/commons/1959-05-12/debates/679c31b1-709c-415a-8cab-866c11065dd5/debate',
  },
  ia_gpo_british_postal_guide_1856_may: {
    id: 'ia_gpo_british_postal_guide_1856_may',
    label:
      'General Post Office (1 May 1856) — British Postal Guide (Hanley & Potteries Postal Services)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1856MAY (1856)',
    url: 'https://archive.org/details/BPOG1856MAY',
  },
  ia_gpo_british_postal_guide_1868: {
    id: 'ia_gpo_british_postal_guide_1868',
    label:
      'General Post Office (1 July 1868) — British Postal Guide (Milton & Corridor Post Offices)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1868 (1868)',
    url: 'https://archive.org/details/BPOG1868',
  },
  ia_gpo_british_postal_guide_1875: {
    id: 'ia_gpo_british_postal_guide_1875',
    label:
      'General Post Office (1 January 1875) — British Postal Guide (Northwood & Corridor Sub-Offices)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1875 (1875)',
    url: 'https://archive.org/details/BPOG1875',
  },
  ia_gpo_post_office_guide_1881: {
    id: 'ia_gpo_post_office_guide_1881',
    label:
      'General Post Office (1 October 1881) — Post Office Guide (Bucknall Money Order & Post Office Savings Bank Office)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1881 (1881)',
    url: 'https://archive.org/details/BPOG1881',
  },
  ia_gpo_post_office_guide_1902: {
    id: 'ia_gpo_post_office_guide_1902',
    label:
      'General Post Office (1 January 1902) — Post Office Guide (Bucknall Money Order & Telegraph Office)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1902 (1902)',
    url: 'https://archive.org/details/BPOG1902',
  },
  ia_gpo_post_office_guide_1911: {
    id: 'ia_gpo_post_office_guide_1911',
    label:
      'General Post Office (1 January 1911) — Post Office Guide (Bucknall Road & Hanley Corridor Sub-Offices)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive BPOG1911-1 (1911)',
    url: 'https://archive.org/details/BPOG1911-1',
  },
  tna_ed16_272_stoke_lea_supply_1870_1878: {
    id: 'tna_ed16_272_stoke_lea_supply_1870_1878',
    label:
      'TNA ED 16/272 (C1815875) — Stoke-upon-Trent County Borough Council incl. Burslem, Hanley & Longton: LEA School Supply (1870–1878)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 16/272 (C1815875)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1815875',
  },
  tna_ed16_273_stoke_lea_supply_1879_1908: {
    id: 'tna_ed16_273_stoke_lea_supply_1879_1908',
    label:
      'TNA ED 16/273 (C1815876) — Stoke-upon-Trent County Borough Council: LEA School Supply Files (1879–1908)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 16/273 (C1815876)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1815876',
  },
  tna_ed16_274_stoke_lea_supply_1908_1921: {
    id: 'tna_ed16_274_stoke_lea_supply_1908_1921',
    label:
      'TNA ED 16/274 (C1815877) — Stoke-upon-Trent County Borough Council: Post-Federation LEA School Supply Files (1908–1921)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 16/274 (C1815877)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1815877',
  },
  tna_ed21_510_hanley_higher_grade_1892_1905: {
    id: 'tna_ed21_510_hanley_higher_grade_1892_1905',
    label:
      'TNA ED 21/510 (C5072024) — Hanley Higher Grade School, Staffordshire: Public Elementary School File (1892–1905)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/510 (C5072024)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5072024',
  },
  tna_ed21_16128_hanley_eastwood_vale_1879_1912: {
    id: 'tna_ed21_16128_hanley_eastwood_vale_1879_1912',
    label:
      'TNA ED 21/16128 (C5088629) — Hanley Eastwood Vale Council School, Staffordshire: Elementary School File (1879–1912)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16128 (C5088629)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088629',
  },
  tna_ed21_39699_eastwood_council_1921_1932: {
    id: 'tna_ed21_39699_eastwood_council_1921_1932',
    label:
      'TNA ED 21/39699 (C5259017) — Eastwood Council School (formerly Hanley Eastwood Vale Council School): Elementary School File (1921–1932)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39699 (C5259017)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259017',
  },
  tna_ed21_16124_hanley_broom_street_1878_1911: {
    id: 'tna_ed21_16124_hanley_broom_street_1878_1911',
    label:
      'TNA ED 21/16124 (C5088624) — Hanley Broom Street Council School, Staffordshire: Elementary School File (1878–1911)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16124 (C5088624)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088624',
  },
  tna_ed21_16126_hanley_cauldon_road_1890_1913: {
    id: 'tna_ed21_16126_hanley_cauldon_road_1890_1913',
    label:
      'TNA ED 21/16126 (C5088626) — Hanley Cauldon Road Council School, Staffordshire: Elementary School File (1890–1913)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16126 (C5088626)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088626',
  },
  tna_ed21_16127a_hanley_central_1890_1913: {
    id: 'tna_ed21_16127a_hanley_central_1890_1913',
    label:
      'TNA ED 21/16127a (C5088627) — Hanley Central Council School, Staffordshire: Elementary School File (1890–1913)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16127a (C5088627)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088627',
  },
  tna_ed21_39709_glass_street_council_1921_1935: {
    id: 'tna_ed21_39709_glass_street_council_1921_1935',
    label:
      'TNA ED 21/39709 (C5259027) — Glass Street Council School (formerly Hanley Central Council School): Elementary School File (1921–1935)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39709 (C5259027)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259027',
  },
  tna_ed21_16133_hanley_wellington_1891_1913: {
    id: 'tna_ed21_16133_hanley_wellington_1891_1913',
    label:
      'TNA ED 21/16133 (C5088634) — Hanley Wellington Council School (formerly National School): Elementary School File (1891–1913)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16133 (C5088634)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088634',
  },
  tna_ed21_39787_wellington_road_council_1922_1935: {
    id: 'tna_ed21_39787_wellington_road_council_1922_1935',
    label:
      'TNA ED 21/39787 (C5259106) — Wellington Road Council School (formerly Hanley Wellington Council School): Elementary School File (1922–1935)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39787 (C5259106)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259106',
  },
  tna_ed21_39738_milton_girls_council_1923: {
    id: 'tna_ed21_39738_milton_girls_council_1923',
    label:
      'TNA ED 21/39738 (C5259057) — Milton Girls Council School (formerly Staffordshire Smallthorne Milton Girls Council School, 1923)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39738 (C5259057)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259057',
  },
  tna_ed29_132_hanley_school_of_design_1866_1902: {
    id: 'tna_ed29_132_hanley_school_of_design_1866_1902',
    label:
      'TNA ED 29/132 (C1785164) — Hanley School of Design, Staffordshire: Science and Art Department Endowment & Building File (1866–1902)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 29/132 (C1785164)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1785164',
  },
  tna_ed35_2275_hanley_secondary_school_1902_1921: {
    id: 'tna_ed35_2275_hanley_secondary_school_1902_1921',
    label:
      'TNA ED 35/2275 (C3592984) — Stoke-on-Trent, Hanley Secondary School (S.7445): Board of Education Secondary Institution General File (1902–1921)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 35/2275 (C3592984)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3592984',
  },
  tna_ed41_645_hanley_technical_evening_1921_1926: {
    id: 'tna_ed41_645_hanley_technical_evening_1921_1926',
    label:
      'TNA ED 41/645 (C1814634) — Stoke-on-Trent Hanley Technical Evening School: Further Education Evening Institute File (1921–1926)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 41/645 (C1814634)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1814634',
  },
  tna_ed49_7045_smallthorne_milton_national_1905_1908: {
    id: 'tna_ed49_7045_smallthorne_milton_national_1905_1908',
    label:
      'TNA ED 49/7045 (C3992723) — Smallthorne Milton National School, Staffordshire: Elementary Education Endowment File (1905–1908)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 49/7045 (C3992723)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3992723',
  },
  tna_ed57_21_potteries_pupil_teachers_centre_1899_1902: {
    id: 'tna_ed57_21_potteries_pupil_teachers_centre_1899_1902',
    label:
      'TNA ED 57/21 (C1792444) — Hanley, Staffordshire: Potteries Pupil Teachers Centre Training File (1899–1902)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 57/21 (C1792444)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1792444',
  },
  tna_ed103_94_25_wellington_hanley_national_1833_1881: {
    id: 'tna_ed103_94_25_wellington_hanley_national_1833_1881',
    label:
      'TNA ED 103/94/25 (C10308113) — School Building Application for Wellington (Hanley) National School, Staffordshire (School No. 2209, 1833–1881)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 103/94/25 (C10308113)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10308113',
  },
  tna_ed109_5309_hanley_high_inspection_1905: {
    id: 'tna_ed109_5309_hanley_high_inspection_1905',
    label:
      'TNA ED 109/5309 (C3176821) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School) HM Inspectorate Full Inspection Report (1905)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/5309 (C3176821)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3176821',
  },
  tna_ed109_5313_hanley_high_inspection_1935: {
    id: 'tna_ed109_5313_hanley_high_inspection_1935',
    label:
      'TNA ED 109/5313 (C3176825) — Stoke-on-Trent: Hanley High School HM Inspectorate Full Inspection Report (1935)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/5313 (C3176825)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3176825',
  },
  tna_ed109_9084_10_hanley_high_1948_1955: {
    id: 'tna_ed109_9084_10_hanley_high_1948_1955',
    label:
      'TNA ED 109/9084/10 (C6650473) — Stoke-on-Trent: Hanley High School Post-War HM Inspectorate File (1948–1955, Bucknall Relocation Era)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/9084/10 (C6650473)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6650473',
  },
  tna_c54_15984_6_hanley_school_trust_deed_1862: {
    id: 'tna_c54_15984_6_hanley_school_trust_deed_1862',
    label:
      'TNA C 54/15984/6 (C19141039) — Chancery Close Roll Enrolled Charitable Trust Deed for a School in Hanley, Stoke-on-Trent, Staffordshire (1862)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/15984/6 (C19141039)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19141039',
  },
  london_gazette_1871_hanley_school_board_23769: {
    id: 'london_gazette_1871_hanley_school_board_23769',
    label:
      'The London Gazette, Issue 23769, p. 3713 (22 August 1871) — Order in Council Approving Hanley School Board Compulsory Attendance Bye-Laws',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23769, p. 3713 (22 Aug 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23769/page/3713',
  },
  london_gazette_1872_stoke_school_board_23831: {
    id: 'london_gazette_1872_stoke_school_board_23831',
    label:
      'The London Gazette, Issue 23831, p. 704 (23 February 1872) — Order in Council Approving Stoke-upon-Trent School Board Compulsory Attendance Bye-Laws',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23831, p. 704 (23 Feb 1872)',
    url: 'https://www.thegazette.co.uk/London/issue/23831/page/704',
  },
  london_gazette_1877_hanley_school_board_24497: {
    id: 'london_gazette_1877_hanley_school_board_24497',
    label:
      'The London Gazette, Issue 24497, p. 4947 (24 August 1877) — Order in Council Approving Revised Hanley School Board Attendance Bye-Laws',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24497, p. 4947 (24 Aug 1877)',
    url: 'https://www.thegazette.co.uk/London/issue/24497/page/4947',
  },
  london_gazette_1893_stoke_school_board_26419: {
    id: 'london_gazette_1893_stoke_school_board_26419',
    label:
      'The London Gazette, Issue 26419, p. 3841 (7 July 1893) — Education Department Order for Stoke-upon-Trent United School District Board Election',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26419, p. 3841 (7 Jul 1893)',
    url: 'https://www.thegazette.co.uk/London/issue/26419/page/3841',
  },
  london_gazette_1898_stoke_school_board_26933: {
    id: 'london_gazette_1898_stoke_school_board_26933',
    label:
      'The London Gazette, Issue 26933, p. 514 (28 January 1898) — Education Department Triennial Order for Stoke-upon-Trent United School District',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26933, p. 514 (28 Jan 1898)',
    url: 'https://www.thegazette.co.uk/London/issue/26933/page/514',
  },
  hansard_1937_12_14_stoke_school_subsidence: {
    id: 'hansard_1937_12_14_stoke_school_subsidence',
    label:
      'UK Parliament Hansard (HC Deb 14 December 1937) — Stoke-on-Trent Mining Subsidence & £22,000 Reinforced Concrete School Underpinning Across Six Schools',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 14 December 1937 (Mining Subsidence — Schools)',
    url: 'https://hansard.parliament.uk/commons/1937-12-14/debates/ab7c71c5-d44b-4379-bca6-1c56e466541d',
  },
  hansard_1945_04_24_hanley_high_school_subsidence: {
    id: 'hansard_1945_04_24_hanley_high_school_subsidence',
    label:
      'UK Parliament Hansard (HC Deb 24 April 1945) — Requisitioned Schools (Release): Mining Subsidence Displacing Hanley High School Boys in Stoke-on-Trent',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 24 April 1945 (Requisitioned Schools Release)',
    url: 'https://hansard.parliament.uk/Commons/1945-04-24/debates/ee73094e-e154-45a6-8f86-f2f26c7c8147/RequisitionedSchools(Release)',
  },
  tna_c16_1065_s14a_shelton_bar_iron_1875: {
    id: 'tna_c16_1065_s14a_shelton_bar_iron_1875',
    label:
      'TNA C 16/1065/S14A (C7922553) — Chancery Writ of Summons: The Shelton Bar Iron Company v. James Turner Donald (1875)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA C 16/1065/S14A (C7922553)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7922553',
  },
  tna_bt31_3655_22608_shelton_iron_steel_1886: {
    id: 'tna_bt31_3655_22608_shelton_iron_steel_1886',
    label:
      'TNA BT 31/3655/22608 (C4816991) — Company No. 22608: Shelton Iron and Steel Company Ltd. Dissolved Company Registration File (1886–1916)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/3655/22608 (C4816991)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4816991',
  },
  tna_bt34_421_22608_shelton_iron_steel_liquidator: {
    id: 'tna_bt34_421_22608_shelton_iron_steel_liquidator',
    label:
      'TNA BT 34/421/22608 (C7070777) — Company No. 22608: Shelton Iron and Steel Company Ltd. Liquidator Accounts on Dissolution (1890–1932)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 34/421/22608 (C7070777)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7070777',
  },
  tna_j13_6733_shelton_iron_steel_coal_1913: {
    id: 'tna_j13_6733_shelton_iron_steel_coal_1913',
    label:
      'TNA J 13/6733 (C5049713) — Supreme Court of Judicature Companies Winding-Up / Proceedings File: Shelton Iron, Steel & Coal Co. Ltd. (1913)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA J 13/6733 (C5049713)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5049713',
  },
  tna_coal36_91_shelton_nationalisation_1946_1949: {
    id: 'tna_coal36_91_shelton_nationalisation_1946_1949',
    label:
      'TNA COAL 36/91 (C330461) — National Coal Board Valuation File: Shelton Iron, Steel and Coal Co. Ltd. (Dec 1946–Aug 1949)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 36/91 (C330461)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C330461',
  },
  tna_coal36_92_shelton_nationalisation_1949_1952: {
    id: 'tna_coal36_92_shelton_nationalisation_1949_1952',
    label:
      'TNA COAL 36/92 (C330462) — National Coal Board Valuation File: Shelton Iron, Steel and Coal Co. Ltd. (Oct 1949–June 1952)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 36/92 (C330462)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C330462',
  },
  tna_coal38_679_shelton_valuation_1946_1952: {
    id: 'tna_coal38_679_shelton_valuation_1946_1952',
    label:
      'TNA COAL 38/679 (C562678) — National Coal Board Compensation & Asset Register: Shelton Iron, Coal and Steel Co. Ltd. (c. 1946–1952)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 38/679 (C562678)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C562678',
  },
  tna_ts74_384_shelton_correspondence_1950_1951: {
    id: 'tna_ts74_384_shelton_correspondence_1950_1951',
    label:
      'TNA TS 74/384 (C180959) — Treasury Solicitor Iron and Steel Nationalisation Correspondence: Shelton Iron, Steel and Coal Co. Ltd. (1950–1951)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 74/384 (C180959)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C180959',
  },
  tna_bt31_1027_1697c_north_staffs_brick_tile_1864: {
    id: 'tna_bt31_1027_1697c_north_staffs_brick_tile_1864',
    label:
      'TNA BT 31/1027/1697C (C4799271) — Company No. 1697C: North Staffordshire Brick and Tile Company Ltd. Incorporated 1864 (1864–1916)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/1027/1697C (C4799271)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4799271',
  },
  tna_bt43_67_153823_baddeley_eastwood_vale_1862: {
    id: 'tna_bt43_67_153823_baddeley_eastwood_vale_1862',
    label:
      'TNA BT 43/67/153823 (C13177685) — Registered Earthenware Design No. 153823: James Henry Baddeley, Eastwood Vale, Hanley (16 August 1862)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/67/153823 (C13177685)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13177685',
  },
  tna_bt43_68_193844_dudson_hanley_1865: {
    id: 'tna_bt43_68_193844_dudson_hanley_1865',
    label:
      'TNA BT 43/68/193844 (C13261382) — Registered Earthenware Design No. 193844 ("Argyle" Jug): James Dudson, Hope Street, Hanley (23 December 1865)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/68/193844 (C13261382)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13261382',
  },
  tna_bt43_72_367418_davis_trent_pottery_hanley_1881: {
    id: 'tna_bt43_72_367418_davis_trent_pottery_hanley_1881',
    label:
      'TNA BT 43/72/367418 (C13161901) — Registered Earthenware Design No. 367418: John H. Davis, Trent Pottery, Hanley, Staffordshire (25 July 1881)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/72/367418 (C13161901)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13161901',
  },
  tna_bt45_30_6571_twyford_hanley_1882: {
    id: 'tna_bt45_30_6571_twyford_hanley_1882',
    label:
      'TNA BT 45/30/6571 (C14038460) — Useful Registered Design No. 6571: Thomas W. Twyford, Sanitary Ware Manufacturer, Bath Street, Hanley (17 August 1882)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 45/30/6571 (C14038460)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14038460',
  },
  tna_bt50_45_34175_davis_trent_pottery_hanley_1885: {
    id: 'tna_bt50_45_34175_davis_trent_pottery_hanley_1885',
    label:
      'TNA BT 50/45/34175 (C21112228) — Registered Design No. 34175: John H. Davis, Earthenware Manufacturers, Trent Pottery, Hanley (25 September 1885)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/45/34175 (C21112228)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C21112228',
  },
  tna_bt50_419_372095_woolliscroft_hanley_1901: {
    id: 'tna_bt50_419_372095_woolliscroft_hanley_1901',
    label:
      'TNA BT 50/419/372095 (C18351867) — Registered Design No. 372095: G. Woolliscroft & Son Ltd., Brick & Tile Manufacturers, Melville Street, Hanley (29 March 1901)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/419/372095 (C18351867)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18351867',
  },
  tna_ir62_1019_twyford_hanley_museum_bequest_1921_1924: {
    id: 'tna_ir62_1019_twyford_hanley_museum_bequest_1921_1924',
    label:
      'TNA IR 62/1019 (C6124245) — Board of Inland Revenue Estate Duty Office: Bequest to Hanley Museum by T. W. Twyford (1921–1924)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 62/1019 (C6124245)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6124245',
  },
  london_gazette_1877_north_staffs_brick_tile_24526: {
    id: 'london_gazette_1877_north_staffs_brick_tile_24526',
    label:
      'The London Gazette, Issue 24526, p. 6834 (27 November 1877) — North Staffordshire Brick and Tile Company Limited Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24526, p. 6834 (27 Nov 1877)',
    url: 'https://www.thegazette.co.uk/London/issue/24526/page/6834',
  },
  london_gazette_1891_shelton_iron_steel_26149: {
    id: 'london_gazette_1891_shelton_iron_steel_26149',
    label:
      'The London Gazette, Issue 26149, p. 1888 (3 April 1891) — Shelton Iron and Steel Company Limited Winding-Up & Reconstruction into Shelton Iron, Steel & Coal Co. Ltd.',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26149, p. 1888 (3 Apr 1891)',
    url: 'https://www.thegazette.co.uk/London/issue/26149/page/1888',
  },
  london_gazette_1896_enoch_hampton_eastwood_brick_26705: {
    id: 'london_gazette_1896_enoch_hampton_eastwood_brick_26705',
    label:
      'The London Gazette, Issue 26705, p. 611 (31 January 1896) — Enoch Hampton and Sons, Eastwood Brick and Marl Works, Hanley Partnership Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26705, p. 611 (31 Jan 1896)',
    url: 'https://www.thegazette.co.uk/London/issue/26705/page/611',
  },
  london_gazette_1896_taylor_tunnicliff_eastwood_vale_26758: {
    id: 'london_gazette_1896_taylor_tunnicliff_eastwood_vale_26758',
    label:
      'The London Gazette, Issue 26758, p. 4047 (14 July 1896) — Taylor, Tunnicliff and Co., Eastwood Vale, Hanley Partnership & Corporate Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26758, p. 4047 (14 Jul 1896)',
    url: 'https://www.thegazette.co.uk/London/issue/26758/page/4047',
  },
  london_gazette_1906_shelton_branch_railway_27968: {
    id: 'london_gazette_1906_shelton_branch_railway_27968',
    label:
      'The London Gazette, Issue 27968, p. 7740 (16 November 1906) — Shelton Iron, Steel and Coal Company Limited Branch Railway & Works Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27968, p. 7740 (16 Nov 1906)',
    url: 'https://www.thegazette.co.uk/London/issue/27968/page/7740',
  },
  london_gazette_1913_shelton_iron_steel_coal_28695: {
    id: 'london_gazette_1913_shelton_iron_steel_coal_28695',
    label:
      'The London Gazette, Issue 28695, p. 1593 (28 February 1913) — Shelton Iron, Steel and Coal Company Limited Capital & Debenture Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28695, p. 1593 (28 Feb 1913)',
    url: 'https://www.thegazette.co.uk/London/issue/28695/page/1593',
  },
  london_gazette_1925_johnson_bros_trent_pottery_33016: {
    id: 'london_gazette_1925_johnson_bros_trent_pottery_33016',
    label:
      'The London Gazette, Issue 33016, p. 737 (30 January 1925) — Johnson Brothers (Hanley) Limited, Trent Pottery Corporate Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33016, p. 737 (30 Jan 1925)',
    url: 'https://www.thegazette.co.uk/London/issue/33016/page/737',
  },
  london_gazette_1951_shelton_steel_nationalisation_39156: {
    id: 'london_gazette_1951_shelton_steel_nationalisation_39156',
    label:
      'The London Gazette, Issue 39156, p. 987 (23 February 1951) — Iron and Steel Act 1949 Vesting & Compensation Notice for Shelton Iron, Steel & Coal Co. Ltd.',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39156, p. 987 (23 Feb 1951)',
    url: 'https://www.thegazette.co.uk/London/issue/39156/page/987',
  },
  ia_pottery_gazette_v34_1909_johnson_bros: {
    id: 'ia_pottery_gazette_v34_1909_johnson_bros',
    label:
      'The Pottery Gazette and Glass Trade Review, Vol. 34 (1909) — Johnson Brothers (Hanley) Ltd. & Trent Pottery Trade Profile',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Pottery Gazette Vol. 34 (IA potterygazettegl3419unse — Johnson Bros)',
    url: 'https://archive.org/details/potterygazettegl3419unse?q=%22Johnson+Brothers%22',
  },
  ia_pottery_gazette_v34_1909_twyford: {
    id: 'ia_pottery_gazette_v34_1909_twyford',
    label:
      'The Pottery Gazette and Glass Trade Review, Vol. 34 (1909) — T. W. Twyford Sanitary Ware Works, Hanley Trade Profile',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Pottery Gazette Vol. 34 (IA potterygazettegl3419unse — Twyford)',
    url: 'https://archive.org/details/potterygazettegl3419unse?q=%22Twyford%22',
  },
  ia_pottery_gazette_v36_1911_johnson_bros: {
    id: 'ia_pottery_gazette_v36_1911_johnson_bros',
    label:
      'The Pottery Gazette and Glass Trade Review, Vol. 36 (1911) — Johnson Brothers (Hanley) Ltd. Earthenware & Sanitary Expansion Notes',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Pottery Gazette Vol. 36 (IA potterygazetteg3619unse_0 — Johnson Bros)',
    url: 'https://archive.org/details/potterygazetteg3619unse_0?q=%22Johnson+Brothers%22',
  },
  ia_pottery_gazette_v36_1911_twyford: {
    id: 'ia_pottery_gazette_v36_1911_twyford',
    label:
      'The Pottery Gazette and Glass Trade Review, Vol. 36 (1911) — Twyfords Ltd., Hanley Sanitary Pottery Trade Coverage',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Pottery Gazette Vol. 36 (IA potterygazetteg3619unse_0 — Twyford)',
    url: 'https://archive.org/details/potterygazetteg3619unse_0?q=%22Twyford%22',
  },
  ia_colliery_guardian_v104_1912_shelton_electrification: {
    id: 'ia_colliery_guardian_v104_1912_shelton_electrification',
    label:
      'The Colliery Guardian, Vol. 104 (1912) — Shelton Iron, Steel & Coal Co. Ltd. Colliery & Ironworks Electrification Feature',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Colliery Guardian Vol. 104 (IA collieryguardian1041unse)',
    url: 'https://archive.org/details/collieryguardian1041unse?q=%22Shelton+Iron%22',
  },
  ia_colliery_guardian_v114_1917_shelton_works: {
    id: 'ia_colliery_guardian_v114_1917_shelton_works',
    label:
      'The Colliery Guardian, Vol. 114 (1917) — Wartime Coal, Coke & Steel Production at Shelton Iron, Steel & Coal Co. Ltd.',
    repository: 'Internet Archive (Trade Periodicals)',
    sourceTier: 'primary',
    archiveRef: 'The Colliery Guardian Vol. 114 (IA collieryguardian1141unse)',
    url: 'https://archive.org/details/collieryguardian1141unse?q=%22Shelton+Iron%22',
  },
  ia_ceramic_soc_v18_1918_1919: {
    id: 'ia_ceramic_soc_v18_1918_1919',
    label:
      'Transactions of the Ceramic Society, Vol. 18 (1918–19) — 12 October 1918 Collective Member Proposal for Shelton Iron & Steel Co. & Negative Audit for H. F. Cooper',
    repository: 'Internet Archive (Ceramic Society)',
    sourceTier: 'primary',
    archiveRef: 'Transactions of the Ceramic Society Vol. 18 (IA transactionsofce18stok)',
    url: 'https://archive.org/details/transactionsofce18stok',
  },
  hansard_1949_03_03_pottery_industry_development: {
    id: 'hansard_1949_03_03_pottery_industry_development',
    label:
      'UK Parliament Hansard (HC Deb 3 March 1949, Vol. 462) — Pottery Industry (Development): Post-War Modernisation & Export Policy',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 3 March 1949, Vol. 462 (Pottery Industry Development)',
    url: 'https://hansard.parliament.uk/Commons/1949-03-03/debates/f274eba6-a29c-41d7-893a-0b30e6377939/PotteryIndustry(Development)',
  },
  hansard_1958_05_13_clean_air_pottery_kilns: {
    id: 'hansard_1958_05_13_clean_air_pottery_kilns',
    label:
      'UK Parliament Hansard (HC Deb 13 May 1958, Vol. 588) — Clean Air Act Transfer of Pottery Kilns to the Alkali Inspectorate',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 May 1958, Vol. 588 (Clean Air — Pottery Kilns)',
    url: 'https://hansard.parliament.uk/Commons/1958-05-13/debates/7e303e45-b2de-49f9-b278-7a96d30c613c/CleanAir',
  },
  hansard_1972_04_10_shelton_steel_closure_disquiet: {
    id: 'hansard_1972_04_10_shelton_steel_closure_disquiet',
    label:
      'UK Parliament Hansard (HC Deb 10 April 1972, Vol. 834) — Steel Industry: North Staffordshire Disquiet Over Proposed Closure of Shelton Iron & Steel Works',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 10 April 1972, Vol. 834 (Steel Industry — Shelton)',
    url: 'https://hansard.parliament.uk/Commons/1972-04-10/debates/f4a56607-686f-4c3e-af85-888fb57cf5c7/SteelIndustry',
  },
  hansard_1975_02_04_shelton_beswick_closure_review: {
    id: 'hansard_1975_02_04_shelton_beswick_closure_review',
    label:
      'UK Parliament Hansard (HC Deb 4 February 1975, Vol. 885) — Steel Industry (Closure Review): Beswick Review Table Listing Shelton Iron & Steelmaking',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 4 February 1975, Vol. 885 (Steel Industry Closure Review)',
    url: 'https://hansard.parliament.uk/Commons/1975-02-04/debates/9d62770a-4f32-4466-81c8-6f4185cbfa7f/SteelIndustry(ClosureReview)',
  },
  tna_ho64_7_48_hanley_canal_murder_1837: {
    id: 'tna_ho64_7_48_hanley_canal_murder_1837',
    label:
      'TNA HO 64/7/48 (C9447343) — Letter from R. Stevenson, Hanley, Staffordshire, Concerning Supposed Murder of a Woman Found in a Canal (24 April 1837)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 64/7/48 (C9447343)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9447343',
  },
  tna_ho45_3601_harding_coroner_mines_1851: {
    id: 'tna_ho45_3601_harding_coroner_mines_1851',
    label:
      'TNA HO 45/3601 (C5096731) — Coroners and Inquests (Mines): Letter from William Harding, Coroner at Burslem for No. 1 Hanley District (Jan–June 1851)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/3601 (C5096731)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5096731',
  },
  tna_ts25_1675_stipendiary_justices_1870: {
    id: 'tna_ts25_1675_stipendiary_justices_1870',
    label:
      'TNA TS 25/1675 (C3146506) — Treasury Solicitor Opinion: Staffordshire Potteries Stipendiary Justices Act 1839 Further Case (22 April 1870)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 25/1675 (C3146506)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3146506',
  },
  tna_ho45_9569_76574_hanley_quarter_sessions_1878_1880: {
    id: 'tna_ho45_9569_76574_hanley_quarter_sessions_1878_1880',
    label:
      'TNA HO 45/9569/76574 (C4742420) — Home Office Quarter Sessions File: Hanley, Staffordshire — Separate Court of Quarter Sessions Granted (1878–1880)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/9569/76574 (C4742420)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4742420',
  },
  tna_yhc_cl_jo_10_185_41_hanley_polling_1896: {
    id: 'tna_yhc_cl_jo_10_185_41_hanley_polling_1896',
    label:
      'TNA YHC/CL/JO/10/185/41 — Parliamentary Polling Districts Order for the Borough of Hanley (11 February 1896)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA YHC/CL/JO/10/185/41',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8f9b2bdc-d51a-410a-897c-4cb086ca467b',
  },
  tna_ho45_10590_184418_stoke_borough_police_1909_1919: {
    id: 'tna_ho45_10590_184418_stoke_borough_police_1909_1919',
    label:
      'TNA HO 45/10590/184418 (C4753805) — Home Office Police File: Stoke-on-Trent — Formation of Borough Police Force Post-Federation (1909–1919)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/10590/184418 (C4753805)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4753805',
  },
  tna_yhc_cl_jo_10_245_169_stoke_polling_1913: {
    id: 'tna_yhc_cl_jo_10_245_169_stoke_polling_1913',
    label:
      'TNA YHC/CL/JO/10/245/169 — Polling Districts Order Made by the Council of the Borough of Stoke-on-Trent (13 August 1913)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA YHC/CL/JO/10/245/169',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/64838361-ff86-4878-974d-1a83e80ce77a',
  },
  tna_ho45_24713_stoke_police_strength_1929_1940: {
    id: 'tna_ho45_24713_stoke_police_strength_1929_1940',
    label:
      'TNA HO 45/24713 (C4767770) — Home Office Police File: Stoke-on-Trent Force — Departmental Insistence on Increase of Strength (1929–1940)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/24713 (C4767770)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4767770',
  },
  tna_ho45_19858_stipendiary_justice_bill_1944_1945: {
    id: 'tna_ho45_19858_stipendiary_justice_bill_1944_1945',
    label:
      'TNA HO 45/19858 (C4764690) — Home Office Magistrates File: Staffordshire Potteries Stipendiary Justice Bill 1944 (Magistrates & Clerks Salaries, 1944–1945)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/19858 (C4764690)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4764690',
  },
  tna_af1_258_stoke_boundary_commission_1953_1954: {
    id: 'tna_af1_258_stoke_boundary_commission_1953_1954',
    label:
      'TNA AF 1/258 (C592872) — Parliamentary Boundary Commission for England: Stoke-on-Trent Parliamentary Borough Review (1953–1954)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA AF 1/258 (C592872)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C592872',
  },
  tna_lco2_7730_potteries_stipendiary_magistracy_1959_1965: {
    id: 'tna_lco2_7730_potteries_stipendiary_magistracy_1959_1965',
    label:
      'TNA LCO 2/7730 (C3638910) — Lord Chancellor Office File: Stipendiary Magistracy for the Staffordshire Potteries (1959–1965)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA LCO 2/7730 (C3638910)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3638910',
  },
  london_gazette_1838_staffs_polling_places_19587: {
    id: 'london_gazette_1838_staffs_polling_places_19587',
    label:
      'The London Gazette, Issue 19587, p. 257 (6 February 1838) — Order in Council Appointing Northern Staffordshire Parliamentary Polling Places',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19587, p. 257 (6 Feb 1838)',
    url: 'https://www.thegazette.co.uk/London/issue/19587/page/257',
  },
  london_gazette_1845_hanley_coroner_district_20471: {
    id: 'london_gazette_1845_hanley_coroner_district_20471',
    label:
      'The London Gazette, Issue 20471, p. 1469 (16 May 1845) — Order in Council Dividing Staffordshire into Coroner Districts & Assigning No. 1 Hanley District to William Harding',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20471, p. 1469 (16 May 1845)',
    url: 'https://www.thegazette.co.uk/London/issue/20471/page/1469',
  },
  london_gazette_1847_staffs_polling_places_20796: {
    id: 'london_gazette_1847_staffs_polling_places_20796',
    label:
      'The London Gazette, Issue 20796, p. 4236 (19 November 1847) — Order in Council Updating Staffordshire Parliamentary Polling Places',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20796, p. 4236 (19 Nov 1847)',
    url: 'https://www.thegazette.co.uk/London/issue/20796/page/4236',
  },
  london_gazette_1870_hanley_magistracy_23612: {
    id: 'london_gazette_1870_hanley_magistracy_23612',
    label:
      'The London Gazette, Issue 23612, p. 2397 (3 May 1870) — Official Notice on Hanley Borough Magistracy & Potteries Judicial Appointments',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23612, p. 2397 (3 May 1870)',
    url: 'https://www.thegazette.co.uk/London/issue/23612/page/2397',
  },
  london_gazette_1885_hanley_mp_woodall_25541: {
    id: 'london_gazette_1885_hanley_mp_woodall_25541',
    label:
      'The London Gazette, Issue 25541, p. 6134 (18 December 1885) — Crown Office Return of William Woodall as First Member of Parliament for Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25541, p. 6134 (18 Dec 1885)',
    url: 'https://www.thegazette.co.uk/London/issue/25541/page/6134',
  },
  london_gazette_1897_hanley_chief_constable_26876: {
    id: 'london_gazette_1897_hanley_chief_constable_26876',
    label:
      'The London Gazette, Issue 26876, p. 4126 (23 July 1897) — Official Police & Civic Notice for Hanley Borough Police',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26876, p. 4126 (23 Jul 1897)',
    url: 'https://www.thegazette.co.uk/London/issue/26876/page/4126',
  },
  london_gazette_1910_hanley_mp_edwards_28338: {
    id: 'london_gazette_1910_hanley_mp_edwards_28338',
    label:
      'The London Gazette, Issue 28338, p. 1031 (11 February 1910) — Crown Office Return of Miners Leader Enoch Edwards as Member of Parliament for Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28338, p. 1031 (11 Feb 1910)',
    url: 'https://www.thegazette.co.uk/London/issue/28338/page/1031',
  },
  london_gazette_1951_stoke_chief_constable_39104: {
    id: 'london_gazette_1951_stoke_chief_constable_39104',
    label:
      'The London Gazette, Supplement 39104, p. 32 (1 January 1951) — New Year Honours & Chief Constable Citation for Stoke-on-Trent City Police',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 39104, p. 32 (1 Jan 1951)',
    url: 'https://www.thegazette.co.uk/London/issue/39104/supplement/32',
  },
  ukla_1839_potteries_stipendiary_justice_act: {
    id: 'ukla_1839_potteries_stipendiary_justice_act',
    label:
      'Staffordshire Potteries Stipendiary Justice Act 1839 (2 & 3 Vict. c. 15) — Enacted Statute Establishing the Potteries Stipendiary Magistrate',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '2 & 3 Vict. c. 15 (1839)',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/2-3/15/contents/enacted',
  },
  ukla_1918_representation_of_the_people_act: {
    id: 'ukla_1918_representation_of_the_people_act',
    label:
      'Representation of the People Act 1918 (7 & 8 Geo. 5 c. 64) — Enacted Statute Creating Stoke-on-Trent Three-Division Parliamentary Borough (Hanley, Burslem, Stoke)',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '7 & 8 Geo. 5 c. 64 (1918)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo5/7-8/64/contents/enacted',
  },
  ukla_1945_potteries_stipendiary_justice_act: {
    id: 'ukla_1945_potteries_stipendiary_justice_act',
    label:
      'Staffordshire Potteries Stipendiary Justice Act 1945 (8 & 9 Geo. 6 c. iv) — Local Act Revising Potteries Stipendiary Court Jurisdiction & Salaries',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '8 & 9 Geo. 6 c. iv (1945)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/8-9/4/contents/enacted',
  },
  ukla_1948_representation_of_the_people_act: {
    id: 'ukla_1948_representation_of_the_people_act',
    label:
      'Representation of the People Act 1948 (11 & 12 Geo. 6 c. 65) — Enacted Statute Reorganising Stoke-on-Trent into North, Central & South Constituencies',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '11 & 12 Geo. 6 c. 65 (1948)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo6/11-12/65/contents/enacted',
  },
  hansard_1879_05_09_hanley_criminal_law: {
    id: 'hansard_1879_05_09_hanley_criminal_law',
    label:
      'UK Parliament Hansard (HC Deb 9 May 1879) — Criminal Law: Alleged Cruelty at Hanley Question & Magisterial Proceedings',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 9 May 1879 (Criminal Law — Hanley)',
    url: 'https://hansard.parliament.uk/Commons/1879-05-09/debates/58c60c79-3f3b-4294-8e31-71ff11d55c87/CriminalLaw%E2%80%94AllegedCrueltyAtHanley%E2%80%94Question',
  },
  hansard_1880_03_05_hanley_martin_leonard: {
    id: 'hansard_1880_03_05_hanley_martin_leonard',
    label:
      'UK Parliament Hansard (HC Deb 5 March 1880) — Criminal Law: Case of Martin Leonard Before Hanley Justices',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 5 March 1880 (Case of Martin Leonard — Hanley)',
    url: 'https://hansard.parliament.uk/Commons/1880-03-05/debates/a0baf902-6293-4d8c-b009-bddb6793a192/CriminalLaw%E2%80%94CaseOfMartinLeonard',
  },
  hansard_1887_05_19_hanley_magistracy: {
    id: 'hansard_1887_05_19_hanley_magistracy',
    label:
      'UK Parliament Hansard (HC Deb 19 May 1887) — The Magistracy (England and Wales): Borough of Hanley Bench Appointments',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 May 1887 (Borough of Hanley Magistracy)',
    url: 'https://hansard.parliament.uk/Commons/1887-05-19/debates/57cc3819-abcf-4bf5-83f6-d64bb993c516/TheMagistracy(EnglandAndWales)%E2%80%94BoroughOfHanley',
  },
  hansard_1917_12_10_hanley_prohibited_meeting: {
    id: 'hansard_1917_12_10_hanley_prohibited_meeting',
    label:
      'UK Parliament Hansard (HC Deb 10 December 1917) — Prohibited Meeting, Hanley (Victoria Hall Wartime Policing & DORA Debate)',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 10 December 1917 (Prohibited Meeting, Hanley)',
    url: 'https://hansard.parliament.uk/Commons/1917-12-10/debates/ef3f2e7e-014f-4ee7-9d77-633921380029/ProhibitedMeetingHanley',
  },
  hansard_1959_02_19_civil_defence_policy: {
    id: 'hansard_1959_02_19_civil_defence_policy',
    label:
      'UK Parliament Hansard (HC Deb 19 February 1959) — Civil Defence (Policy): Post-War Policing & Local Authority Civil Defence Duties',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 February 1959 (Civil Defence Policy)',
    url: 'https://hansard.parliament.uk/Commons/1959-02-19/debates/a2db3c26-ecca-487b-b7b0-2cc2f3ec541e/CivilDefence(Policy)',
  },
  ia_representation_of_people_act_1918_mayer: {
    id: 'ia_representation_of_people_act_1918_mayer',
    label:
      'Sylvain Mayer (1918), Representation of the People Act 1918 (p. 157) — Statutory Schedule of Stoke-on-Trent & Hanley Parliamentary Wards',
    repository: 'Internet Archive (Legal & Parliamentary Works)',
    sourceTier: 'official',
    archiveRef: 'Mayer 1918, p. 157 (IA representationof00grearich)',
    url: 'https://archive.org/details/representationof00grearich/page/157/mode/1up',
  },
  ia_collections_history_staffs_1917_1918: {
    id: 'ia_collections_history_staffs_1917_1918',
    label:
      'Staffordshire Record Society — Collections for a History of Staffordshire (1917–18, p. 91): Staffordshire Parliamentary & Civic History',
    repository: 'Internet Archive (Staffordshire Record Society)',
    sourceTier: 'primary',
    archiveRef:
      'Collections for a History of Staffordshire 1917–18, p. 91 (IA collectionsforhi191719183staf)',
    url: 'https://archive.org/details/collectionsforhi191719183staf/page/91/mode/1up',
  },
  ia_collections_history_staffs_vol3_1919: {
    id: 'ia_collections_history_staffs_vol3_1919',
    label:
      'Staffordshire Record Society — Collections for a History of Staffordshire (1919, pp. 138, 259, 263, 298): Staffordshire MPs & Borough Representation',
    repository: 'Internet Archive (Staffordshire Record Society)',
    sourceTier: 'primary',
    archiveRef:
      'Collections for a History of Staffordshire 1919, pp. 138–298 (IA collectionsforhi03staf_7)',
    url: 'https://archive.org/details/collectionsforhi03staf_7/page/138/mode/1up',
  },
  tna_fs9_15_2278_northwood_loan_society_1864_1865: {
    id: 'tna_fs9_15_2278_northwood_loan_society_1864_1865',
    label:
      'TNA FS 9/15/2278 (C6626120) — Registry of Friendly Societies: Northwood and District Loan Society, Hanley Rules (1864–1865)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 9/15/2278 (C6626120)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6626120',
  },
  tna_fs9_6_530_potteries_loan_society_shelton_1852_1854: {
    id: 'tna_fs9_6_530_potteries_loan_society_shelton_1852_1854',
    label:
      'TNA FS 9/6/530 (C6626521) — Registry of Friendly Societies: Staffordshire Potteries Loan Society, 7 Piccadilly, Shelton Rules (1852–1854)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 9/6/530 (C6626521)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6626521',
  },
  tna_fs9_7_683_staffs_economic_loan_hanley_1854_1859: {
    id: 'tna_fs9_7_683_staffs_economic_loan_hanley_1854_1859',
    label:
      'TNA FS 9/7/683 (C6626519) — Registry of Friendly Societies: Staffordshire Economic Loan Society, Hanley Rules (1854–1859)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 9/7/683 (C6626519)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6626519',
  },
  tna_fs8_11_332_potteries_industrial_coop_1850_1863: {
    id: 'tna_fs8_11_332_potteries_industrial_coop_1850_1863',
    label:
      'TNA FS 8/11/332 (C6633552) — Registry of Friendly Societies: Staffordshire Potteries Industrial Provident Co-operative Society Ltd. (1850–1863)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 8/11/332 (C6633552)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6633552',
  },
  tna_fs8_29_1426_staffs_coop_printing_1854_1871: {
    id: 'tna_fs8_29_1426_staffs_coop_printing_1854_1871',
    label:
      'TNA FS 8/29/1426 (C6633551) — Registry of Friendly Societies: Staffordshire Co-operative Newspaper and General Printing Society Ltd. (1854–1871)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 8/29/1426 (C6633551)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6633551',
  },
  tna_fs7_3_110_potteries_flat_pressers_1873: {
    id: 'tna_fs7_3_110_potteries_flat_pressers_1873',
    label:
      'TNA FS 7/3/110 (C6624060) — Registry of Friendly Societies: Staffordshire Potteries Operative Flat Pressers Society Rules (1873)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 7/3/110 (C6624060)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6624060',
  },
  tna_fs7_4_148_potteries_mould_makers_1873_1874: {
    id: 'tna_fs7_4_148_potteries_mould_makers_1873_1874',
    label:
      'TNA FS 7/4/148 (C6624058) — Registry of Friendly Societies: Staffordshire Potteries Mould Makers Trade Association Rules (1873–1874)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 7/4/148 (C6624058)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6624058',
  },
  tna_fs7_6_241_north_staffs_western_miners_1876_1877: {
    id: 'tna_fs7_6_241_north_staffs_western_miners_1876_1877',
    label:
      'TNA FS 7/6/241 (C6624150) — Registry of Friendly Societies: Western Miners Association of North Staffordshire Rules (1876–1877)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 7/6/241 (C6624150)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6624150',
  },
  tna_fs7_26_1253_potteries_cratemakers_1900_1902: {
    id: 'tna_fs7_26_1253_potteries_cratemakers_1900_1902',
    label:
      'TNA FS 7/26/1253 (C7185036) — Registry of Friendly Societies: Staffordshire Potteries Operative Cratemakers Society (1900–1902)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 7/26/1253 (C7185036)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7185036',
  },
  tna_fs12_196_north_staffs_colliery_overmen_1912_1950: {
    id: 'tna_fs12_196_north_staffs_colliery_overmen_1912_1950',
    label:
      'TNA FS 12/196 (C3008598) — Trade Union Annual Returns: National Association of Colliery Overmen, Deputies & Shotfirers (North Staffordshire Area, 1912–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 12/196 (C3008598)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3008598',
  },
  tna_fs12_214_national_society_pottery_workers_1914_1919: {
    id: 'tna_fs12_214_national_society_pottery_workers_1914_1919',
    label:
      'TNA FS 12/214 (C3008642) — Trade Union Annual Returns: National Society of Pottery Workers (1914–1919)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 12/214 (C3008642)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3008642',
  },
  tna_fs12_213_national_society_pottery_workers_1920_1950: {
    id: 'tna_fs12_213_national_society_pottery_workers_1920_1950',
    label:
      'TNA FS 12/213 (C3008641) — Trade Union Annual Returns: National Society of Pottery Workers (1920–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 12/213 (C3008641)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3008641',
  },
  tna_fs15_617_earl_talbot_lodge_staffs_1856_1914: {
    id: 'tna_fs15_617_earl_talbot_lodge_staffs_1856_1914',
    label:
      'TNA FS 15/617 (C3116844) — Friendly Societies Act 1896 s. 8(1): Staffordshire Friendly Society Lodge Registration File (Earl Talbot Lodge No. 1, 1856–1914)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 15/617 (C3116844)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3116844',
  },
  tna_fs16_63_north_staffs_provident_friendly_1927_1950: {
    id: 'tna_fs16_63_north_staffs_provident_friendly_1927_1950',
    label:
      'TNA FS 16/63 (C1966608) — Registry of Friendly Societies: North Staffordshire Provident Friendly Society (Reg. No. 683 Staffs. Coll., 1927–1950)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 16/63 (C1966608)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1966608',
  },
  tna_lab2_139_ic2887_potteries_arbitration_1916: {
    id: 'tna_lab2_139_ic2887_potteries_arbitration_1916',
    label:
      'TNA LAB 2/139/IC2887/1916 (C7785002) — Chief Industrial Commissioner Pottery Arbitration Awards: Staffordshire Potteries Manufacturers Assn v. National Union (1916)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/139/IC2887/1916 (C7785002)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7785002',
  },
  tna_lab2_452_ir277_pottery_jic_whitley_1921: {
    id: 'tna_lab2_452_ir277_pottery_jic_whitley_1921',
    label:
      'TNA LAB 2/452/IR277/1921 (C7791081) — Ministry of Labour Industrial Relations Division: Pottery Industry Joint Industrial Council (Whitley) Minutes & Reports (1921)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/452/IR277/1921 (C7791081)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7791081',
  },
  tna_lab83_1692_pottery_north_staffs_1919_1926: {
    id: 'tna_lab83_1692_pottery_north_staffs_1919_1926',
    label:
      'TNA LAB 83/1692 (C2062254) — Ministry of Labour Collective Agreements & Wage Rates: Pottery — North Staffordshire (1919–1926)',
    repository: 'The National Archives (Discovery)',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 83/1692 (C2062254)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2062254',
  },
  london_gazette_1899_oddfellows_bucknall_road_27055: {
    id: 'london_gazette_1899_oddfellows_bucknall_road_27055',
    label:
      'The London Gazette, Issue 27055, p. 1119 (21 February 1899) — Friendly Societies Act 1896 Cancellation Notice: Oddfellows Juvenile Friendly Society (Reg. No. 2353) at 16 Bucknall-road, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27055, p. 1119 (21 Feb 1899)',
    url: 'https://www.thegazette.co.uk/London/issue/27055/page/1119',
  },
  london_gazette_1901_shelton_hanley_friendly_27297: {
    id: 'london_gazette_1901_shelton_hanley_friendly_27297',
    label:
      'The London Gazette, Supplement 27297, p. 2038 (22 March 1901) — Friendly Societies Act Notice for Shelton, Hanley Lodge Registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 27297, p. 2038 (22 Mar 1901)',
    url: 'https://www.thegazette.co.uk/London/issue/27297/supplement/2038',
  },
  london_gazette_1905_lichfield_st_hanley_society_27788: {
    id: 'london_gazette_1905_lichfield_st_hanley_society_27788',
    label:
      'The London Gazette, Issue 27788, p. 3116 (28 April 1905) — Friendly Societies Act Registration Notice at Lichfield-street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27788, p. 3116 (28 Apr 1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27788/page/3116',
  },
  london_gazette_1912_mollart_st_hanley_society_28599: {
    id: 'london_gazette_1912_mollart_st_hanley_society_28599',
    label:
      'The London Gazette, Issue 28599, p. 2744 (16 April 1912) — Friendly & Mutual Society Statutory Notice at Mollart-street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28599, p. 2744 (16 Apr 1912)',
    url: 'https://www.thegazette.co.uk/London/issue/28599/page/2744',
  },
  london_gazette_1913_lichfield_st_hanley_society_28698: {
    id: 'london_gazette_1913_lichfield_st_hanley_society_28698',
    label:
      'The London Gazette, Issue 28698, p. 1889 (11 March 1913) — Friendly Societies Act Statutory Notice at Lichfield-street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28698, p. 1889 (11 Mar 1913)',
    url: 'https://www.thegazette.co.uk/London/issue/28698/page/1889',
  },
  london_gazette_1922_derwent_st_hanley_society_32645: {
    id: 'london_gazette_1922_derwent_st_hanley_society_32645',
    label:
      'The London Gazette, Issue 32645, p. 2359 (21 March 1922) — Mutual Society & Ex-Servicemen Club Statutory Notice at Derwent-street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32645, p. 2359 (21 Mar 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32645/page/2359',
  },
  london_gazette_1926_mollart_st_hanley_society_33208: {
    id: 'london_gazette_1926_mollart_st_hanley_society_33208',
    label:
      'The London Gazette, Issue 33208, p. 6400 (5 October 1926) — Industrial and Provident Societies Act Notice at Mollart-street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33208, p. 6400 (5 Oct 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33208/page/6400',
  },
  hansard_1843_03_28_outbreak_north_magistrates: {
    id: 'hansard_1843_03_28_outbreak_north_magistrates',
    label:
      'UK Parliament Hansard (HC Deb 28 March 1843) — Outbreak in the North (Conduct of the Magistrates): Inquiry into 1842 Potteries Wages & Colliers Dispute',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 28 March 1843 (Outbreak in the North)',
    url: 'https://hansard.parliament.uk/Commons/1843-03-28/debates/74d55c25-3d4e-4454-b2a6-975104ac3c04/OutbreakInTheNorth%E2%80%94ConductOfTheMagistrates',
  },
  hansard_1912_03_26_coal_mines_minimum_wage_north_staffs: {
    id: 'hansard_1912_03_26_coal_mines_minimum_wage_north_staffs',
    label:
      'UK Parliament Hansard (HC Deb 26 March 1912) — Coal Mines (Minimum Wage) Bill Schedule: North Staffordshire Mining District During 1912 Coal Strike',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 26 March 1912 (Coal Mines Minimum Wage — Districts)',
    url: 'https://hansard.parliament.uk/Commons/1912-03-26/debates/91efed77-84a6-4e18-9522-55f2c3fff5be/Schedule%E2%80%94Districts',
  },
  hansard_1912_03_27_staffs_potteries_water_labour: {
    id: 'hansard_1912_03_27_staffs_potteries_water_labour',
    label:
      'UK Parliament Hansard (HC Deb 27 March 1912) — Staffordshire Potteries Water Bill: North Staffordshire Labour Party Intervention',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 March 1912 (Staffordshire Potteries Water Bill)',
    url: 'https://hansard.parliament.uk/Commons/1912-03-27/debates/85ab6ffb-7ee7-432e-849d-6efe8345feaa/StaffordshirePotteriesWaterBill(ByOrder)',
  },
  hansard_1918_04_23_pottery_first_whitley_council: {
    id: 'hansard_1918_04_23_pottery_first_whitley_council',
    label:
      "UK Parliament Hansard (HC Deb 23 April 1918) — Confirmation by Parliamentary Secretary Mr. Bridgeman that Pottery Formed Britain's First National Joint Industrial (Whitley) Council",
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 23 April 1918 (First National Joint Industrial Council — Pottery)',
    url: 'https://hansard.parliament.uk/commons/1918-04-23/debates/5d691354-e2ab-46f9-97e1-c3100e584b38',
  },
  hansard_1926_07_05_coal_mines_bill_north_staffs: {
    id: 'hansard_1926_07_05_coal_mines_bill_north_staffs',
    label:
      'UK Parliament Hansard (HL Deb 5 July 1926) — Coal Mines Bill: 1926 Lock-Out, North Staffordshire Colliery Losses & 35s.–40s. Day-Wage Earnings',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HL Deb 5 July 1926 (Coal Mines Bill — North Staffordshire)',
    url: 'https://hansard.parliament.uk/Lords/1926-07-05/debates/0d4c9a7e-03eb-41d1-a2fe-70eea67ecc61/CoalMinesBill',
  },
  hansard_1934_02_23_industrial_councils_bill_pottery: {
    id: 'hansard_1934_02_23_industrial_councils_bill_pottery',
    label:
      'UK Parliament Hansard (HC Deb 23 February 1934) — Industrial Councils Bill: Pottery Industry Origins & Experience of the Whitley Council System',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 23 February 1934 (Industrial Councils Bill)',
    url: 'https://hansard.parliament.uk/Commons/1934-02-23/debates/0319031a-a40a-49fd-9688-f6afdc55df0c/IndustrialCouncilsBill',
  },
  ia_board_of_trade_1913_strikes_lockouts_cu31924091712293: {
    id: 'ia_board_of_trade_1913_strikes_lockouts_cu31924091712293',
    label:
      'Board of Trade Dept. of Labour Statistics (1914), Report on Strikes and Lock-Outs in 1913 (pp. 74, 190) — 1900 Potteries Earthenware Strike (20,000 Workers & 640,000 Lost Days)',
    repository: 'Internet Archive (UK Government Reports)',
    sourceTier: 'official',
    archiveRef: 'Board of Trade Strikes Report 1913, pp. 74, 190 (IA cu31924091712293)',
    url: 'https://archive.org/details/cu31924091712293/page/74/mode/1up',
  },
  ia_board_of_trade_1911_trade_union_benefits_b32178013: {
    id: 'ia_board_of_trade_1911_trade_union_benefits_b32178013',
    label:
      'Board of Trade (1911) — Tables Showing Rules and Expenditure of Trade Unions in Respect of Unemployed Benefits (North Staffordshire Pottery & Mining Unions)',
    repository: 'Internet Archive (UK Government Reports)',
    sourceTier: 'official',
    archiveRef: 'Board of Trade Trade Union Benefits 1911 (IA b32178013)',
    url: 'https://archive.org/details/b32178013',
  },
  ia_board_of_trade_trade_unions_report: {
    id: 'ia_board_of_trade_trade_unions_report',
    label:
      'Board of Trade (Labour Department) — Report on Trade Unions: Membership & Lock-Out Benefits for North Staffordshire Pottery & Colliery Unions',
    repository: 'Internet Archive (UK Government Reports)',
    sourceTier: 'official',
    archiveRef: 'Board of Trade Report on Trade Unions (IA tradeunionsboar00tradgoog)',
    url: 'https://archive.org/details/tradeunionsboar00tradgoog',
  },
  ia_royal_commission_labour_1892_group_a: {
    id: 'ia_royal_commission_labour_1892_group_a',
    label:
      'Royal Commission on Labour (1892) — Minutes of Evidence Taken Before Group "A" (Mining, Iron & Engineering: North Staffordshire Coalfield Evidence)',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef: 'Royal Commission on Labour Group A 1892 (IA minutesevidence00labogoog)',
    url: 'https://archive.org/details/minutesevidence00labogoog',
  },
  ia_mines_eight_hours_bill_1893_labour_digest: {
    id: 'ia_mines_eight_hours_bill_1893_labour_digest',
    label:
      'Royal Commission on Labour (1893) — Mines (Eight Hours) Bill Summary & Digest of Evidence (North Staffordshire Colliers Testimony)',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef: 'Mines Eight Hours Bill Digest 1893 (IA mineseighthoursb00greaiala)',
    url: 'https://archive.org/details/mineseighthoursb00greaiala',
  },
  tna_bt31_37489_68090_sneyd_1900_1958: {
    id: 'tna_bt31_37489_68090_sneyd_1900_1958',
    label:
      'The National Archives, Kew — BT 31/37489/68090 (C5029697): Sneyd Collieries Ltd. — Board of Trade dissolved company file (1900–1958; actual 1942 explosion operator, succeeding 1881 predecessor BT 31/2902/16126)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/37489/68090 (TNA Discovery C5029697, 1900–1958)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5029697',
  },
  tna_rail532_43_nsr_signalling_diagrams_1914: {
    id: 'tna_rail532_43_nsr_signalling_diagrams_1914',
    label:
      'The National Archives, Kew — RAIL 532/43 (C1843440): North Staffordshire Railway signalling diagrams (1914)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 532/43 (TNA Discovery C1843440, 1914)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843440',
  },
  tna_e31_2_2_1840_domesday_bucknall: {
    id: 'tna_e31_2_2_1840_domesday_bucknall',
    label:
      'The National Archives, Kew — E 31/2/2/1840 (D7308826): Great Domesday Book, Folio 246v — Bucknall, Staffordshire (1086)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 31/2/2/1840 (TNA Discovery D7308826, Folio 246v)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7308826',
  },
  tna_e31_2_2_2067_domesday_hulton: {
    id: 'tna_e31_2_2_2067_domesday_hulton',
    label:
      'The National Archives, Kew — E 31/2/2/2067 (D7309053): Great Domesday Book, Folio 249r — Abbey Hulton, Staffordshire (1086)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 31/2/2/2067 (TNA Discovery D7309053, Folio 249r)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7309053',
  },
  tna_e31_2_2_2088_domesday_norton: {
    id: 'tna_e31_2_2_2088_domesday_norton',
    label:
      'The National Archives, Kew — E 31/2/2/2088 (D7309074): Great Domesday Book, Folio 249r — Norton-in-the-Moors, Staffordshire (1086)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 31/2/2/2088 (TNA Discovery D7309074, Folio 249r)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/D7309074',
  },
  tna_e326_12466_audley_charter_1226_27: {
    id: 'tna_e326_12466_audley_charter_1226_27',
    label:
      'The National Archives, Kew — E 326/12466 (C4538319): Henry III royal charter (1226–1227) to Henry Audley covering Newall, Audley, and North Staffordshire estates',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 326/12466 (TNA Discovery C4538319, 1226–1227)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4538319',
  },
  tna_c143_216_19_hulton_croxden_1331_32: {
    id: 'tna_c143_216_19_hulton_croxden_1331_32',
    label:
      'The National Archives, Kew — C 143/216/19 (C7573073): Inquisition ad quod damnum (1331–1332) for the Abbot and Convent of Croxden to retain land in Bradnop acquired of the Abbot of Hulton',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 143/216/19 (TNA Discovery C7573073, 1331–1332)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7573073',
  },
  tna_e135_1_6_hulton_abbey_1400: {
    id: 'tna_e135_1_6_hulton_abbey_1400',
    label:
      'The National Archives, Kew — E 135/1/6 (C3408170): Ecclesiastical miscellanea (1400) involving Cistercian abbots and Hulton Abbey',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 135/1/6 (TNA Discovery C3408170, 1400)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3408170',
  },
  tna_c146_3967_hulton_abbey_1438_48: {
    id: 'tna_c146_3967_hulton_abbey_1438_48',
    label:
      'The National Archives, Kew — C 146/3967 (C5888426): Ancient Deed (1438–1448) — Acquittance made by the Abbot of Hulton, co. Stafford, to Sir Edward Wade, chaplain',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 146/3967 (TNA Discovery C5888426, 1438–1448)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5888426',
  },
  tna_stac2_21_230_abbot_hulton_v_egge: {
    id: 'tna_stac2_21_230_abbot_hulton_v_egge',
    label:
      'The National Archives, Kew — STAC 2/21/230 (C3975800): Court of Star Chamber proceedings (1509–1547) — John, Abbot of Hulton v. Egge',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'STAC 2/21/230 (TNA Discovery C3975800, 1509–1547)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3975800',
  },
  tna_e315_398_hulton_abbey_valor: {
    id: 'tna_e315_398_hulton_abbey_valor',
    label:
      'The National Archives, Kew — E 315/398 (C3755915): Court of Augmentations composite volume of Particulars and Valors including Hulton Abbey (1509–1547)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 315/398 (TNA Discovery C3755915, 1509–1547)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3755915',
  },
  tna_e315_293_1_hulton_dissolution_1538_40: {
    id: 'tna_e315_293_1_hulton_dissolution_1538_40',
    label:
      'The National Archives, Kew — E 315/293/1 (C6989040): Accounts of the Particular Receiver of Herefordshire, Shropshire, Staffordshire and Worcestershire including Hulton Abbey Dissolution accounts (1538–1540)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 315/293/1 (TNA Discovery C6989040, 1538–1540)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6989040',
  },
  tna_e315_293_2_hulton_dissolution_1540_41: {
    id: 'tna_e315_293_2_hulton_dissolution_1540_41',
    label:
      'The National Archives, Kew — E 315/293/2 (C6989041): Accounts of the Particular Receiver of Herefordshire, Shropshire, Staffordshire and Worcestershire including Hulton Abbey Dissolution accounts (1540–1541)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 315/293/2 (TNA Discovery C6989041, 1540–1541)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6989041',
  },
  tna_e179_344_441_hulton_hearth_tax_1670: {
    id: 'tna_e179_344_441_hulton_hearth_tax_1670',
    label:
      'The National Archives, Kew — E 179/344/441 (C14912794): Exchequer Hearth Tax exemption certificate (1670) covering Abbey Hulton / Burslem & Wolstanton',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/441 (TNA Discovery C14912794, 1670)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14912794',
  },
  tna_e179_344_516_norton_hearth_tax_1670: {
    id: 'tna_e179_344_516_norton_hearth_tax_1670',
    label:
      'The National Archives, Kew — E 179/344/516 (C14913710): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1670, 66 names)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/516 (TNA Discovery C14913710, 1670)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913710',
  },
  tna_e179_344_517_norton_hearth_tax_1670: {
    id: 'tna_e179_344_517_norton_hearth_tax_1670',
    label:
      'The National Archives, Kew — E 179/344/517 (C14913711): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1670, 66 names)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/517 (TNA Discovery C14913711, 1670)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913711',
  },
  tna_e179_344_518_norton_hearth_tax_1671: {
    id: 'tna_e179_344_518_norton_hearth_tax_1671',
    label:
      'The National Archives, Kew — E 179/344/518 (C14913712): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1671, 64 names)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/518 (TNA Discovery C14913712, 1671)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913712',
  },
  tna_e179_344_519_norton_hearth_tax_1672: {
    id: 'tna_e179_344_519_norton_hearth_tax_1672',
    label:
      'The National Archives, Kew — E 179/344/519 (C14913713): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1672, 54 names, 59 hearths)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/519 (TNA Discovery C14913713, 1672)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913713',
  },
  tna_e179_344_520_norton_hearth_tax_1673: {
    id: 'tna_e179_344_520_norton_hearth_tax_1673',
    label:
      'The National Archives, Kew — E 179/344/520 (C14913714): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1673, 69 names, 71 hearths)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/520 (TNA Discovery C14913714, 1673)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913714',
  },
  tna_e179_344_521_norton_hearth_tax_1674: {
    id: 'tna_e179_344_521_norton_hearth_tax_1674',
    label:
      'The National Archives, Kew — E 179/344/521 (C14913715): Exchequer Hearth Tax exemption certificate for Norton-in-the-Moors (1674, 67 names, 67 hearths)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'E 179/344/521 (TNA Discovery C14913715, 1674)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14913715',
  },
  london_gazette_22683_nsr_burslem_cheddleton_1862: {
    id: 'london_gazette_22683_nsr_burslem_cheddleton_1862',
    label:
      'The London Gazette, Issue 22683, p. 5661 (21 November 1862) — North Staffordshire Railway Parliamentary Bill notice: Railway No. 2 from Burslem to Cheddleton via Abbey Hulton, Bucknall, Norton-in-the-Moors, Bagnall, and Bemersley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22683, p. 5661 (21 November 1862)',
    url: 'https://www.thegazette.co.uk/London/issue/22683/page/5661',
  },
  london_gazette_22753_nsr_royal_assent_1863: {
    id: 'london_gazette_22753_nsr_royal_assent_1863',
    label:
      'The London Gazette, Issue 22753, pp. 3510–3511 (14 July 1863) — Royal Assent by Commission to 26 & 27 Vict. c. clviii (North Staffordshire Railway Burslem-to-Cheddleton Act)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22753, pp. 3510–3511 (14 July 1863, 26 & 27 Vict. c. clviii)',
    url: 'https://www.thegazette.co.uk/London/issue/22753/page/3511',
  },
  london_gazette_24640_ivy_house_colliery_1878: {
    id: 'london_gazette_24640_ivy_house_colliery_1878',
    label:
      'The London Gazette, Issue 24640, pp. 5954–5955 (8 November 1878) — Chancery Division creditors notice for Ivy House and Northwood Colliery Company Limited',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24640, pp. 5954–5955 (8 November 1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24640/page/5954',
  },
  manchester_m136_2_3_1414_haslam_ivy_house_1850: {
    id: 'manchester_m136_2_3_1414_haslam_ivy_house_1850',
    label:
      'Manchester Archives M136/2/3/1414 (5 October 1850, TNA Discovery 8c8ff06d-265d-41d8-a85b-96b629b9192f) — National Public School Association letter from Dr. E. Y. Haslam, Grammar School, Ivy House, near Hanley (four-strand Ivy House disambiguation enforced)',
    repository: 'Manchester Archives+ (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'Manchester Archives M136/2/3/1414 (TNA Discovery 8c8ff06d-265d-41d8-a85b-96b629b9192f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8c8ff06d-265d-41d8-a85b-96b629b9192f',
  },
  tna_bt31_37657_33178_chatterley_whitfield: {
    id: 'tna_bt31_37657_33178_chatterley_whitfield',
    label:
      'The National Archives, Kew — BT 31/37657/33178 (C5030507): Chatterley-Whitfield Collieries Limited — Board of Trade company file (1891–1959)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/37657/33178 (TNA Discovery C5030507, 1891–1959)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5030507',
  },
  tna_bt31_37658_33178_chatterley_whitfield: {
    id: 'tna_bt31_37658_33178_chatterley_whitfield',
    label:
      'The National Archives, Kew — BT 31/37658/33178 (C5030508): Chatterley-Whitfield Collieries Limited — Board of Trade company file part 2 (1891–1959)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/37658/33178 (TNA Discovery C5030508, 1891–1959)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5030508',
  },
  tna_bt31_15802_53098_scotia_sneyd_green_marl: {
    id: 'tna_bt31_15802_53098_scotia_sneyd_green_marl',
    label:
      'The National Archives, Kew — BT 31/15802/53098 (C4898713): Scotia and Sneyd Green Brick and Marl Company Limited — Board of Trade company file (1897-[1932]; incorporated 1897, post-dating Nov 1896 mine closure — no succession assumed)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/15802/53098 (TNA Discovery C4898713, 1897-[1932])',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4898713',
  },
  tna_rail532_1_nsr_proprietors_1846_1902: {
    id: 'tna_rail532_1_nsr_proprietors_1846_1902',
    label:
      'The National Archives, Kew — RAIL 532/1 (C1843398): North Staffordshire Railway Company — Proprietors’ Meetings minutes (1846–1902)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 532/1 (TNA Discovery C1843398, 1846–1902)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843398',
  },
  tna_rail532_2_nsr_proprietors_1903_1923: {
    id: 'tna_rail532_2_nsr_proprietors_1903_1923',
    label:
      'The National Archives, Kew — RAIL 532/2 (C1843399): North Staffordshire Railway Company — Proprietors’ Meetings minutes (1903–1923)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 532/2 (TNA Discovery C1843399, 1903–1923)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843399',
  },
  tna_mt6_31_17_hanley_1864: {
    id: 'tna_mt6_31_17_hanley_1864',
    label:
      'The National Archives, Kew — MT 6/31/17 (C1029656): Board of Trade Railway Department file — North Staffordshire Railway, Hanley branch/corridor (1864)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/31/17 (TNA Discovery C1029656, 1864)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029656',
  },
  tna_mt6_99_10_hanley_1873: {
    id: 'tna_mt6_99_10_hanley_1873',
    label:
      'The National Archives, Kew — MT 6/99/10 (C1030493): Board of Trade Railway Department file — North Staffordshire Railway, Hanley corridor (1873)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/99/10 (TNA Discovery C1030493, 1873)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1030493',
  },
  tna_mt6_945_8_hanley_1900: {
    id: 'tna_mt6_945_8_hanley_1900',
    label:
      'The National Archives, Kew — MT 6/945/8 (C1041163): Board of Trade Railway Department file — North Staffordshire Railway, Hanley corridor (1900)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/945/8 (TNA Discovery C1041163, 1900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041163',
  },
  tna_mt6_975_2_hanley_1900: {
    id: 'tna_mt6_975_2_hanley_1900',
    label:
      'The National Archives, Kew — MT 6/975/2 (C1041437): Board of Trade Railway Department file — North Staffordshire Railway, Hanley corridor (1900)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/975/2 (TNA Discovery C1041437, 1900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041437',
  },
  tna_mt6_975_3_hanley_1900: {
    id: 'tna_mt6_975_3_hanley_1900',
    label:
      'The National Archives, Kew — MT 6/975/3 (C1041438): Board of Trade Railway Department file — North Staffordshire Railway, Hanley corridor (1900)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/975/3 (TNA Discovery C1041438, 1900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041438',
  },
  tna_mt6_1844_7_hanley_1909: {
    id: 'tna_mt6_1844_7_hanley_1909',
    label:
      'The National Archives, Kew — MT 6/1844/7 (C1047281): Board of Trade Railway Department file — North Staffordshire Railway, Hanley corridor (1909)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MT 6/1844/7 (TNA Discovery C1047281, 1909)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1047281',
  },
  tna_rail1053_91_446_hanley_accident_1902: {
    id: 'tna_rail1053_91_446_hanley_accident_1902',
    label:
      'The National Archives, Kew — RAIL 1053/91/446 (C14739243): Board of Trade Railway Accident Return — Hanley, 8 July 1902 (Charles Elks)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 1053/91/446 (TNA Discovery C14739243, 8 July 1902)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14739243',
  },
  tna_rail1053_97_672_hanley_accident_1908: {
    id: 'tna_rail1053_97_672_hanley_accident_1908',
    label:
      'The National Archives, Kew — RAIL 1053/97/672 (C14911381): Board of Trade Railway Accident Return — Hanley, 5 September 1908 (Harold Salter)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'RAIL 1053/97/672 (TNA Discovery C14911381, 5 September 1908)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C14911381',
  },
  tna_bt31_41280_24057_ind_coope: {
    id: 'tna_bt31_41280_24057_ind_coope',
    label:
      'The National Archives, Kew — BT 31/41280/24057 (C5035429): Ind Coope (South Midlands) Limited — Board of Trade company file (Company No. 24057, 1887–1966)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/41280/24057 (TNA Discovery C5035429, 1887–1966)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5035429',
  },
  tna_bt31_41281_24057_ind_coope: {
    id: 'tna_bt31_41281_24057_ind_coope',
    label:
      'The National Archives, Kew — BT 31/41281/24057 (C5035430): Ind Coope (South Midlands) Limited — Board of Trade company file part 2 (Company No. 24057, 1887–1966)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/41281/24057 (TNA Discovery C5035430, 1887–1966)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5035430',
  },
  london_gazette_43896_ind_coope_1966: {
    id: 'london_gazette_43896_ind_coope_1966',
    label:
      'The London Gazette, Issue 43896, pp. 1590 & 1595 (11 February 1966) — Ind Coope (South Midlands) Limited members’ voluntary winding-up notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43896, pp. 1590 & 1595 (11 February 1966)',
    url: 'https://www.thegazette.co.uk/London/issue/43896/page/1595',
  },
  london_gazette_44078_ind_coope_1966: {
    id: 'london_gazette_44078_ind_coope_1966',
    label:
      'The London Gazette, Issue 44078, p. 8870 (9 August 1966) — Ind Coope (South Midlands) Limited final meeting notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44078, p. 8870 (9 August 1966)',
    url: 'https://www.thegazette.co.uk/London/issue/44078/page/8870',
  },
  london_gazette_54183_caldon_canal_article4_1995: {
    id: 'london_gazette_54183_caldon_canal_article4_1995',
    label:
      'The London Gazette, Issue 54183, p. 13871 (13 October 1995) — Stoke-on-Trent City Council Article 4 direction for the Caldon Canal Conservation Area',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 54183, p. 13871 (13 October 1995)',
    url: 'https://www.thegazette.co.uk/London/issue/54183/page/13871',
  },
  london_gazette_4245098_caldon_hanley_park_2022: {
    id: 'london_gazette_4245098_caldon_hanley_park_2022',
    label:
      'The London Gazette, Notice 4245098 (Issue 63913, p. 24715, 22 December 2022) — Stoke-on-Trent City Council Section 69 Conservation Area review re-designating Caldon Canal & Hanley Park Conservation Areas (15 December 2022)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice 4245098 (Issue 63913, p. 24715, 22 December 2022)',
    url: 'https://www.thegazette.co.uk/notice/4245098',
  },
  tna_mh114_4882_hanley_home_guard_1942_1944: {
    id: 'tna_mh114_4882_hanley_home_guard_1942_1944',
    label:
      'The National Archives, Kew — MH 114/4882 (C4003814): National Service Medical Board Examination Records — Hanley Boards 1 and 2: Home Guard registers, volumes 1–2 (October 1942–May 1944)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 114/4882 (TNA Discovery C4003814, Oct 1942–May 1944)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4003814',
  },
  hansard_1916_07_25_stoke_tribunal_halliwell: {
    id: 'hansard_1916_07_25_stoke_tribunal_halliwell',
    label:
      'UK Parliament Hansard (HC Deb 25 July 1916) — Conscientious Objectors: Hanley MP R. L. Outhwaite questioning the Stoke-on-Trent Military Service Tribunal hearing of William Halliwell (12 July 1916)',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 July 1916 (Stoke-on-Trent Local Tribunal — William Halliwell)',
    url: 'https://hansard.parliament.uk/commons/1916-07-25/debates/d843ea6e-bcdf-4762-94af-fd005a021aa9/ConscientiousObjectors',
  },
  hansard_1916_08_02_stoke_tribunal_thompson: {
    id: 'hansard_1916_08_02_stoke_tribunal_thompson',
    label:
      'UK Parliament Hansard (HC Deb 2 August 1916) — Conscientious Objectors: Stoke-on-Trent Local Tribunal (chaired by the Mayor) and North Staffordshire Appeal Tribunal exemption case of Longton solicitor W. H. Thompson',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef:
      'HC Deb 2 August 1916 (Stoke-on-Trent & North Staffordshire Appeal Tribunal — W. H. Thompson)',
    url: 'https://hansard.parliament.uk/commons/1916-08-02/debates/37048d28-b7d0-489e-b339-8f53a125aa6f/ConscientiousObjectoes',
  },
  tna_e134_10chas1_east35_eeves_bucknall_1634: {
    id: 'tna_e134_10chas1_east35_eeves_bucknall_1634',
    label:
      'The National Archives E 134/10Chas1/East35 (23 Apr–19 May 1634) — Exchequer Depositions: Attorney General v Watson concerning the farm called "The Eeves" in Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 134/10Chas1/East35 (C3705992)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3705992',
  },
  tna_e134_11chas1_hil5_brookhouse_eaves_1636: {
    id: 'tna_e134_11chas1_hil5_brookhouse_eaves_1636',
    label:
      'The National Archives E 134/11Chas1/Hil5 (23 Jan–12 Feb 1636) — Exchequer Depositions: Lawton v Wilson concerning Brookhouse and Eaves Farms in Bucknall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA E 134/11Chas1/Hil5 (C3706240)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3706240',
  },
  tna_ir23_79_42_hulton_abbey_land_tax_1798: {
    id: 'tna_ir23_79_42_hulton_abbey_land_tax_1798',
    label:
      'The National Archives IR 23/79/42 (1798) — Land Tax Assessment, folio 113: Hulton Abbey, Pirehill North, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 23/79/42 (C11824202)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11824202',
  },
  tna_ir29_32_57_caverswall_tithe_apportionment_1840: {
    id: 'tna_ir29_32_57_caverswall_tithe_apportionment_1840',
    label:
      'The National Archives IR 29/32/57 (30 October 1840) — Tithe apportionment of Caverswall parish, Staffordshire (bordering Bucknall and Ash Hall)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 29/32/57 (C2294597)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2294597',
  },
  tna_ir30_32_57_caverswall_tithe_map_1841: {
    id: 'tna_ir30_32_57_caverswall_tithe_map_1841',
    label:
      'The National Archives IR 30/32/57 (1841) — Tithe map of Caverswall parish, Staffordshire, showing mills, woods, and adjacent rural holdings',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 30/32/57 (C2306456)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2306456',
  },
  tna_ir18_9504_stoke_upon_trent_tithe_file: {
    id: 'tna_ir18_9504_stoke_upon_trent_tithe_file',
    label:
      'The National Archives IR 18/9504 (1836–c. 1870) — Tithe commutation file for Stoke-upon-Trent parish, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA IR 18/9504 (C3256858)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3256858',
  },
  tna_maf14_28_826_bagnall_glebe_exchange_1859: {
    id: 'tna_maf14_28_826_bagnall_glebe_exchange_1859',
    label:
      'The National Archives MAF 14/28/826 (13 January 1859) — Bagnall, Staffordshire glebe and enclosure land exchange (Rev. C. H. Heath and Devisees of John Tomlinson)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 14/28/826 (C6548258)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6548258',
  },
  tna_maf11_156_6160_stoke_land_exchange_1889: {
    id: 'tna_maf11_156_6160_stoke_land_exchange_1889',
    label:
      'The National Archives MAF 11/156/6160 (19 December 1889) — Order of exchange of lands in Stoke-upon-Trent, Staffordshire (Rev. M. MacHutchin)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 11/156/6160 (C7057214)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7057214',
  },
  tna_maf32_584_102_bagnall_farm_survey_1941: {
    id: 'tna_maf32_584_102_bagnall_farm_survey_1941',
    label:
      'The National Archives MAF 32/584/102 (1941–1943) — National Farm Survey of England and Wales: Parish No. 102, Bagnall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 32/584/102 (C7285249)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7285249',
  },
  tna_maf32_588_21_caverswall_farm_survey_1941: {
    id: 'tna_maf32_588_21_caverswall_farm_survey_1941',
    label:
      'The National Archives MAF 32/588/21 (1941–1943) — National Farm Survey of England and Wales: Parish No. 21, Caverswall, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 32/588/21 (C7285273)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7285273',
  },
  tna_maf32_602_114_norton_farm_survey_1941: {
    id: 'tna_maf32_602_114_norton_farm_survey_1941',
    label:
      'The National Archives MAF 32/602/114 (1941–1943) — National Farm Survey of England and Wales: Parish No. 114, Norton-in-the-Moors, Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 32/602/114 (C7285372)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7285372',
  },
  tna_maf35_1000_fenton_manor_farm_fluorosis_1952: {
    id: 'tna_maf35_1000_fenton_manor_farm_fluorosis_1952',
    label:
      'The National Archives MAF 35/1000 (1952–1964) — Ministry of Agriculture fluorosis experimental work at Fenton Manor Farm, Stoke-on-Trent',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 35/1000 (C4338621)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4338621',
  },
  ia_pitt_1794_general_view_agriculture_staffs: {
    id: 'ia_pitt_1794_general_view_agriculture_staffs',
    label:
      'William Pitt, General View of the Agriculture of the County of Stafford (Board of Agriculture, 1794) — surveying Staffordshire soils, enclosures, and Bucknall rural holdings',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA generalviewofagr00pitt (1794)',
    url: 'https://archive.org/details/generalviewofagr00pitt',
  },
  ia_meigh_1919_ash_hall_correspondence: {
    id: 'ia_meigh_1919_ash_hall_correspondence',
    label:
      'Alfred Meigh (1919) — Ash Hall, Bucknall, Stoke-on-Trent correspondence (digitised primary archival monograph)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA meighalfred1919m00amer (1919)',
    url: 'https://archive.org/details/meighalfred1919m00amer',
  },
  hansard_1925_06_29_abbey_hulton_housing_39_acres: {
    id: 'hansard_1925_06_29_abbey_hulton_housing_39_acres',
    label:
      'UK Parliament Hansard (HC Deb 29 June 1925) — Abbey Hulton Housing Scheme: Stoke-on-Trent Corporation proposal to acquire 39.376 acres of farmland for municipal housing',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 June 1925 (Abbey Hulton Housing Scheme)',
    url: 'https://hansard.parliament.uk/commons/1925-06-29/debates/f9368761-fbc0-4717-9550-133ebc4e2694/AbbeyHulton(HousingScheme)',
  },
  hansard_1937_03_18_allotments_ellis_smith: {
    id: 'hansard_1937_03_18_allotments_ellis_smith',
    label:
      'UK Parliament Hansard (HC Deb 18 March 1937) — Allotments: parliamentary debate on urban allotment tenure citing Stoke-on-Trent MP Ellis Smith',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 March 1937 (Allotments — Ellis Smith)',
    url: 'https://hansard.parliament.uk/Commons/1937-03-18/debates/1a866f3a-729a-4189-953d-bf0848790cfd/debate',
  },
  tna_maf239_101_stoke_smallholdings_1950: {
    id: 'tna_maf239_101_stoke_smallholdings_1950',
    label:
      'The National Archives MAF 239/101 (1950–1952) — Smallholding Committee Review Report for Stoke-on-Trent County Borough',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 239/101 (C1452909)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1452909',
  },
  tna_maf48_849_druberry_lane_allotments_cpo_1964: {
    id: 'tna_maf48_849_druberry_lane_allotments_cpo_1964',
    label:
      'The National Archives MAF 48/849 (1964–1967) — City of Stoke-on-Trent (Druberry Lane, Longton Allotments) Compulsory Purchase Order 1964',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MAF 48/849 (C3057753)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3057753',
  },
  tna_hlg111_3404_wood_farm_meir_cpo_1954: {
    id: 'tna_hlg111_3404_wood_farm_meir_cpo_1954',
    label:
      'The National Archives HLG 111/3404 (16 March 1954) — Stoke-on-Trent County Borough (Wood Farm, Meir) Housing Compulsory Purchase Order 1953',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 111/3404 (C3971611)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3971611',
  },
  london_gazette_28803_hanford_allotments_1914: {
    id: 'london_gazette_28803_hanford_allotments_1914',
    label:
      'The London Gazette, Issue 28803, p. 1393 (20 February 1914) — Statutory notice for Hanford Allotments, Trentham, Staffordshire',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28803, p. 1393 (20 Feb 1914)',
    url: 'https://www.thegazette.co.uk/London/issue/28803/page/1393',
  },
  tna_c6_411_25_finney_v_stevenson_1695: {
    id: 'tna_c6_411_25_finney_v_stevenson_1695',
    label:
      'The National Archives C 6/411/25 (1695–1696) — Chancery pleading: Finney v Stevenson naming William Shalcross gent in a Bucknall inheritance suit under the will of Richard Machin, yeoman of Bucknall',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 6/411/25 (C5281615)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5281615',
  },
  pa_yhl_1807_47g3s2n243_bucknall_bagnall_act: {
    id: 'pa_yhl_1807_47g3s2n243_bucknall_bagnall_act',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1807/47G3s2n243 (1807) — Original Local and Personal Act 47 Geo. III sess. 2 c. cxiv separating five chapelries (Newcastle-under-Lyme, Burslem, Whitmore, Bucknall and Bagnall, and Norton-in-the-Moors) from Stoke-upon-Trent Rectory into five distinct rectories',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1807/47G3s2n243 (TNA Discovery 0ec43258-e8da-4d67-b2ad-4d463b1e4631)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0ec43258-e8da-4d67-b2ad-4d463b1e4631',
  },
  tna_char4_11_stoke_war_charities_1916: {
    id: 'tna_char4_11_stoke_war_charities_1916',
    label:
      'The National Archives CHAR 4/11 (1916–1929) — Charity Commission War Charities Act 1916 register covering Staffordshire and Stoke-on-Trent',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA CHAR 4/11 (C368608)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C368608',
  },
  tna_ed49_7035_shelton_bagnall_foundation_1911: {
    id: 'tna_ed49_7035_shelton_bagnall_foundation_1911',
    label:
      'The National Archives ED 49/7035 (1911–1934) — Board of Education endowment file: Fenton Little or Shelton Bagnall Educational Foundation',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 49/7035 (C3992713)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3992713',
  },
  tna_ed49_7051_woodhouse_endowment_1903: {
    id: 'tna_ed49_7051_woodhouse_endowment_1903',
    label:
      'The National Archives ED 49/7051 (1903) — Board of Education endowment file: John Chappel Woodhouse charity in Stoke-on-Trent',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 49/7051 (C3992729)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3992729',
  },
  tna_ts36_32_2_hanley_arson_1842: {
    id: 'tna_ts36_32_2_hanley_arson_1842',
    label:
      'The National Archives TS 36/32/2 (1842) — Treasury Solicitor prosecution: The Queen v Elijah Simpson for setting fire to William Parker’s house in Hanley during the 1842 Pottery Riots',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 36/32/2 (C6752294)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6752294',
  },
  tna_powe8_966_holditch_rescue_1937: {
    id: 'tna_powe8_966_holditch_rescue_1937',
    label:
      'The National Archives POWE 8/966 (1937) — Mines Department accident and rescue report for the 1937 Holditch Colliery disaster in North Staffordshire',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 8/966 (C6036173)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6036173',
  },
  tna_powe10_155_holditch_courage_1937: {
    id: 'tna_powe10_155_holditch_courage_1937',
    label:
      'The National Archives POWE 10/155 (1937–1938) — Mines Inspectorate file on the Grand Prix International du Courage et du Devouement following North Staffordshire mine rescue operations',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 10/155 (C3324227)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3324227',
  },
  london_gazette_34539_holditch_rescue_1938: {
    id: 'london_gazette_34539_holditch_rescue_1938',
    label:
      'The London Gazette, Issue 34539, p. 5047 (5 August 1938) — Edward Medal and gallantry awards for North Staffordshire colliery rescue teams at Holditch Colliery',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34539, p. 5047 (5 Aug 1938)',
    url: 'https://www.thegazette.co.uk/London/issue/34539/page/5047',
  },
  uk_legislation_fire_services_act_1947: {
    id: 'uk_legislation_fire_services_act_1947',
    label:
      'UK Legislation: Fire Services Act 1947 (10 & 11 Geo. 6 c. 41) — transferring wartime National Fire Service control to county and county borough fire authorities including Stoke-on-Trent',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '10 & 11 Geo. 6 c. 41 (Fire Services Act 1947)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo6/10-11/41/enacted',
  },
  london_gazette_39863_william_smith_obe_1953: {
    id: 'london_gazette_39863_william_smith_obe_1953',
    label:
      'The London Gazette, Supplement 39863, p. 2960 (26 May 1953) — Coronation Honours O.B.E. awarded to Chief Officer William Smith, Stoke-on-Trent Fire Brigade',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 39863, p. 2960 (26 May 1953)',
    url: 'https://www.thegazette.co.uk/London/issue/39863/supplement/2960',
  },
  london_gazette_43529_john_kelly_qfsm_1964: {
    id: 'london_gazette_43529_john_kelly_qfsm_1964',
    label:
      'The London Gazette, Supplement 43529, p. 32 (29 December 1964) — Queen’s Fire Service Medal awarded to Deputy Chief Officer John Kelly, Stoke-on-Trent Fire Brigade',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 43529, p. 32 (29 Dec 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43529/supplement/32',
  },
  tna_coal80_96_10_berry_hill_rescue_station_1956: {
    id: 'tna_coal80_96_10_berry_hill_rescue_station_1956',
    label:
      'The National Archives COAL 80/96/10 (c. 1956) — National Coal Board photograph of Berry Hill Colliery, Stoke-on-Trent, confirming the foreground building became the North Staffordshire Mines Rescue Station',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/96/10 (C10645323)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10645323',
  },
  tna_coal80_96_9_berry_hill_view_1956: {
    id: 'tna_coal80_96_9_berry_hill_view_1956',
    label:
      'The National Archives COAL 80/96/9 (1956) — National Coal Board photograph: general view of Berry Hill Colliery, Stoke-on-Trent',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/96/9 (C10645322)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10645322',
  },
  tna_coal80_96_11_berry_hill_headgear_1956: {
    id: 'tna_coal80_96_11_berry_hill_headgear_1956',
    label:
      'The National Archives COAL 80/96/11 (c. 1956) — National Coal Board photograph: Berry Hill Colliery general view with headgear',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/96/11 (C10645324)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10645324',
  },
  tna_coal80_96_12_berry_hill_1951: {
    id: 'tna_coal80_96_12_berry_hill_1951',
    label:
      'The National Archives COAL 80/96/12 (1951) — National Coal Board photograph: Berry Hill Colliery general view',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/96/12 (C10645325)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10645325',
  },
  tna_coal80_96_8_berry_hill_pithead_baths_1956: {
    id: 'tna_coal80_96_8_berry_hill_pithead_baths_1956',
    label:
      'The National Archives COAL 80/96/8 (c. 1956) — National Coal Board photograph: Berry Hill Colliery site photograph for pithead baths',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COAL 80/96/8 (C10645321)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10645321',
  },
  tna_ho287_1935_staffs_stoke_fire_1968: {
    id: 'tna_ho287_1935_staffs_stoke_fire_1968',
    label:
      'The National Archives HO 287/1935 (1968) — Home Office file: Staffordshire and Stoke-on-Trent emergency services',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 287/1935 (C3066570)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3066570',
  },
  tna_ho287_1940_staffs_stoke_fire_1973: {
    id: 'tna_ho287_1940_staffs_stoke_fire_1973',
    label:
      'The National Archives HO 287/1940 (1973) — Home Office file: Staffordshire and Stoke-on-Trent emergency services',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 287/1940 (C3066578)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3066578',
  },
  london_gazette_54044_lower_bethesda_fire_access_1995: {
    id: 'london_gazette_54044_lower_bethesda_fire_access_1995',
    label:
      'The London Gazette, Issue 54044, p. 7331 (24 May 1995) — Potteries Way and Lower Bethesda Street traffic order restricting junction access to buses, cycles, and emergency fire service vehicles serving Hanley Fire Station',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 54044, p. 7331 (24 May 1995)',
    url: 'https://www.thegazette.co.uk/London/issue/54044/page/7331',
  },
  uk_legislation_si_1996_2917_staffs_fire_combination: {
    id: 'uk_legislation_si_1996_2917_staffs_fire_combination',
    label:
      'UK Legislation: S.I. 1996/2917 (20 November 1996) — The Staffordshire Fire Services (Combination Scheme) Order 1996 establishing the combined Stoke-on-Trent and Staffordshire fire authority from 1 April 1997',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: 'S.I. 1996/2917 (20 Nov 1996)',
    url: 'https://www.legislation.gov.uk/uksi/1996/2917/made',
  },
  tna_bt31_3557_21754_hanley_bowling_club_1885: {
    id: 'tna_bt31_3557_21754_hanley_bowling_club_1885',
    label:
      'The National Archives BT 31/3557/21754 (1885–c. 1916) — Company No. 21754: Hanley Bowling and Recreation Club Company Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/3557/21754 (C4816309)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4816309',
  },
  london_gazette_27671_hanley_bowling_1904: {
    id: 'london_gazette_27671_hanley_bowling_1904',
    label:
      'The London Gazette, Issue 27671, p. 2780 (29 April 1904) — Hanley Bowling and Recreation Club Company Ltd statutory notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27671, p. 2780 (29 Apr 1904)',
    url: 'https://www.thegazette.co.uk/London/issue/27671/page/2780',
  },
  london_gazette_27774_hanley_bowling_2037_1905: {
    id: 'london_gazette_27774_hanley_bowling_2037_1905',
    label:
      'The London Gazette, Issue 27774, p. 2037 (14 March 1905) — Hanley Bowling and Recreation Club Company Ltd winding-up notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27774, p. 2037 (14 Mar 1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27774/page/2037',
  },
  london_gazette_27774_hanley_bowling_2038_1905: {
    id: 'london_gazette_27774_hanley_bowling_2038_1905',
    label:
      'The London Gazette, Issue 27774, p. 2038 (14 March 1905) — Hanley Bowling and Recreation Club Company Ltd final meeting notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27774, p. 2038 (14 Mar 1905)',
    url: 'https://www.thegazette.co.uk/London/issue/27774/page/2038',
  },
  tna_bt31_14825_22615_burslem_portvale_fc_1886: {
    id: 'tna_bt31_14825_22615_burslem_portvale_fc_1886',
    label:
      'The National Archives BT 31/14825/22615 (1886–c. 1932) — Company No. 22615: Burslem Portvale Football and Athletic Company Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/14825/22615 (C4892768)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4892768',
  },
  tna_bt34_2533_22615_burslem_portvale_liq: {
    id: 'tna_bt34_2533_22615_burslem_portvale_liq',
    label:
      'The National Archives BT 34/2533/22615 (1886–1932) — Liquidator’s accounts for Burslem Portvale Football and Athletic Company Ltd (Company No. 22615)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 34/2533/22615 (C7094694)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7094694',
  },
  tna_bt31_7232_51133_port_vale_afc_1897: {
    id: 'tna_bt31_7232_51133_port_vale_afc_1897',
    label:
      'The National Archives BT 31/7232/51133 (1897–c. 1916) — Company No. 51133: Port Vale Association Football Club Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/7232/51133 (C4838747)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4838747',
  },
  tna_bt34_1294_51133_port_vale_afc_liq: {
    id: 'tna_bt34_1294_51133_port_vale_afc_liq',
    label:
      'The National Archives BT 34/1294/51133 (1897–1932) — Liquidator’s accounts for Port Vale Association Football Club Ltd (Company No. 51133)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 34/1294/51133 (C7080222)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7080222',
  },
  tna_copy1_502_36_burslem_port_vale_photo_1906: {
    id: 'tna_copy1_502_36_burslem_port_vale_photo_1906',
    label:
      'The National Archives COPY 1/502/36 (2 October 1906) — Stationers’ Hall copyright registration: group photograph of Burslem Port Vale Football Club',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COPY 1/502/36 (C9663423)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9663423',
  },
  london_gazette_28090_port_vale_cobridge_1907: {
    id: 'london_gazette_28090_port_vale_cobridge_1907',
    label:
      'The London Gazette, Issue 28090, p. 8803 (17 December 1907) — Port Vale Association Football Club Ltd Extraordinary General Meeting notice at Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28090, p. 8803 (17 Dec 1907)',
    url: 'https://www.thegazette.co.uk/London/issue/28090/page/8803',
  },
  tna_bt31_20204_117614_sun_street_brick_marl_1911: {
    id: 'tna_bt31_20204_117614_sun_street_brick_marl_1911',
    label:
      'The National Archives BT 31/20204/117614 (1911–c. 1932) — Company No. 117614: Sun Street (Hanley) Brick and Marl Company Ltd, predecessor on the Sun Street stadium site',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/20204/117614 (C4912235)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4912235',
  },
  tna_bt31_41131_225196_northern_greyhound_fvol: {
    id: 'tna_bt31_41131_225196_northern_greyhound_fvol',
    label:
      'The National Archives BT 31/41131/225196 (1927–1965) — Company No. 225196: Northern Greyhound Racers (Hanley) Ltd (F Vol.), proprietors of Sun Street Greyhound Stadium',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/41131/225196 (C5035280)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5035280',
  },
  tna_bt31_41132_225196_northern_greyhound_avol: {
    id: 'tna_bt31_41132_225196_northern_greyhound_avol',
    label:
      'The National Archives BT 31/41132/225196 (1927–1965) — Company No. 225196: Northern Greyhound Racers (Hanley) Ltd (A Vol.), Sun Street Greyhound Stadium corporate file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/41132/225196 (C5035281)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5035281',
  },
  london_gazette_33749_northern_greyhound_1931: {
    id: 'london_gazette_33749_northern_greyhound_1931',
    label:
      'The London Gazette, Issue 33749, p. 5700 (1 September 1931) — Northern Greyhound Racers (Hanley) Ltd company notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33749, p. 5700 (1 Sep 1931)',
    url: 'https://www.thegazette.co.uk/London/issue/33749/page/5700',
  },
  london_gazette_33780_northern_greyhound_1931: {
    id: 'london_gazette_33780_northern_greyhound_1931',
    label:
      'The London Gazette, Issue 33780, p. 8073 (15 December 1931) — Northern Greyhound Racers (Hanley) Ltd company notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33780, p. 8073 (15 Dec 1931)',
    url: 'https://www.thegazette.co.uk/London/issue/33780/page/8073',
  },
  london_gazette_43327_northern_greyhound_4431_1964: {
    id: 'london_gazette_43327_northern_greyhound_4431_1964',
    label:
      'The London Gazette, Issue 43327, p. 4431 (19 May 1964) — Northern Greyhound Racers (Hanley) Ltd voluntary winding-up notice naming Sports Stadium Proprietors',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43327, p. 4431 (19 May 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43327/page/4431',
  },
  london_gazette_43327_northern_greyhound_4433_1964: {
    id: 'london_gazette_43327_northern_greyhound_4433_1964',
    label:
      'The London Gazette, Issue 43327, p. 4433 (19 May 1964) — Northern Greyhound Racers (Hanley) Ltd appointment of liquidator notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43327, p. 4433 (19 May 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43327/page/4433',
  },
  london_gazette_43610_northern_greyhound_1965: {
    id: 'london_gazette_43610_northern_greyhound_1965',
    label:
      'The London Gazette, Supplement 43610, p. 3129 (26 March 1965) — Northern Greyhound Racers (Hanley) Ltd final winding-up meeting notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 43610, p. 3129 (26 Mar 1965)',
    url: 'https://www.thegazette.co.uk/London/issue/43610/supplement/3129',
  },
  tna_rail532_73_nsr_bowls_medallions_1922: {
    id: 'tna_rail532_73_nsr_bowls_medallions_1922',
    label:
      'The National Archives RAIL 532/73 (1922–1924) — North Staffordshire Railway two bronze medallions for bowls competition and whist league championship',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/73 (C1843470)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843470',
  },
  hansard_1947_07_25_greyhound_racing_stoke: {
    id: 'hansard_1947_07_25_greyhound_racing_stoke',
    label:
      'UK Parliament Hansard (HC Deb 25 July 1947) — Parliamentary debate referencing Stoke-on-Trent greyhound racing restrictions',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 July 1947 (Greyhound Racing — Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/Commons/1947-07-25/debates/51cc692b-c3e1-4476-b48f-8a1e3b5406f6/debate',
  },
  hansard_1950_05_22_port_vale_stadium_move: {
    id: 'hansard_1950_05_22_port_vale_stadium_move',
    label:
      'UK Parliament Hansard (HC Deb 22 May 1950) — Building Industry debate recording Port Vale’s transition out of Hanley’s Old Recreation Ground to Vale Park',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 May 1950 (Port Vale Stadium Transition)',
    url: 'https://hansard.parliament.uk/Commons/1950-05-22/debates/b01c00ad-e554-4179-be2a-c94c2a40df9d/debate',
  },
  hansard_1952_05_06_port_vale_entertainments_duty: {
    id: 'hansard_1952_05_06_port_vale_entertainments_duty',
    label:
      'UK Parliament Hansard (HC Deb 6 May 1952) — Entertainments Duty debate citing Port Vale Football Club',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 6 May 1952 (Port Vale — Entertainments Duty)',
    url: 'https://hansard.parliament.uk/Commons/1952-05-06/debates/066a38a6-844b-4efb-8819-f12cb1003cc8/debate',
  },
  hansard_1954_07_29_stoke_playing_fields: {
    id: 'hansard_1954_07_29_stoke_playing_fields',
    label:
      'UK Parliament Hansard (HC Deb 29 July 1954, Vol. 531) — Playing Fields: Harriet Slater MP questioning Stoke-on-Trent school playing-field shortages',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 July 1954 Vol. 531 (Stoke-on-Trent Playing Fields)',
    url: 'https://hansard.parliament.uk/Commons/1954-07-29/debates/d26031f6-c03f-4938-9194-bf8f52897ecb/debate',
  },
  hansard_1962_05_31_greyhound_betting_offices: {
    id: 'hansard_1962_05_31_greyhound_betting_offices',
    label:
      'UK Parliament Hansard (HC Deb 31 May 1962) — Betting Offices debate noting greyhound racing decline and track closures affecting Stoke-on-Trent',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 May 1962 (Betting Offices & Greyhound Tracks)',
    url: 'https://hansard.parliament.uk/Commons/1962-05-31/debates/028ef5fd-32c3-4cca-9c85-805d787f4cd5/debate',
  },
  hansard_1977_04_06_stoke_urban_leisure_pilot: {
    id: 'hansard_1977_04_06_stoke_urban_leisure_pilot',
    label:
      'UK Parliament Hansard (HC Deb 6 April 1977, Vol. 929) — Sport and Recreation: Minister Denis Howell selecting Stoke-on-Trent as one of four national urban leisure action-research areas',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 6 April 1977 Vol. 929 (Stoke-on-Trent Leisure Pilot)',
    url: 'https://hansard.parliament.uk/Commons/1977-04-06/debates/b8bed838-4c91-4afd-857f-a695eb97da90/debate',
  },
  london_gazette_55487_hanley_park_ca_1999: {
    id: 'london_gazette_55487_hanley_park_ca_1999',
    label:
      'The London Gazette, Notice L-55487-491 (17 May 1999) — Statutory designation of The Hanley Park Conservation Area, Stoke-on-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-55487-491 (17 May 1999)',
    url: 'https://www.thegazette.co.uk/notice/L-55487-491',
  },
  uk_legislation_hanley_market_act_1813: {
    id: 'uk_legislation_hanley_market_act_1813',
    label:
      'UK Legislation: Hanley Market Act 1813 (53 Geo. 3 c. cxv) — Local Act establishing the Hanley Market Trustees and market regulation',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '53 Geo. 3 c. cxv (Hanley Market Act 1813)',
    url: 'https://www.legislation.gov.uk/ukla/Geo3/53/115',
  },
  uk_legislation_hanley_improvement_act_1825: {
    id: 'uk_legislation_hanley_improvement_act_1825',
    label:
      'UK Legislation: Hanley and Shelton Improvement Act 1825 (6 Geo. 4 c. lxxiii) — Local Act for watching, lighting, and improving the townships of Hanley and Shelton',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '6 Geo. 4 c. lxxiii (Hanley and Shelton Improvement Act 1825)',
    url: 'https://www.legislation.gov.uk/ukla/Geo4/6/73',
  },
  uk_legislation_hanley_borough_charter_act_1857: {
    id: 'uk_legislation_hanley_borough_charter_act_1857',
    label:
      'UK Legislation: Hanley Borough Charter Amendment Act 1857 (20 & 21 Vict. c. 10) — confirming the municipal incorporation of the Borough of Hanley',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '20 & 21 Vict. c. 10 (Hanley Borough Charter Act 1857)',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/20-21/10',
  },
  tna_c54_13814_20_hanley_museum_deed_1849: {
    id: 'tna_c54_13814_20_hanley_museum_deed_1849',
    label:
      'The National Archives C 54/13814/20 (1849) — Enrolled Chancery charitable trust deed founding the North Staffordshire Museum and Pottery Mechanics Institute in Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/13814/20 (C19094090)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19094090',
  },
  tna_mh13_84_56_hanley_town_hall_1853: {
    id: 'tna_mh13_84_56_hanley_town_hall_1853',
    label:
      'The National Archives MH 13/84/56 (20 September 1853) — General Board of Health letter from Edwin Allbert, Secretary, Town Hall, Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/56 (C16291976)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291976',
  },
  tna_mh13_84_57_hanley_town_hall_reply_1853: {
    id: 'tna_mh13_84_57_hanley_town_hall_reply_1853',
    label:
      'The National Archives MH 13/84/57 (22 September 1853) — General Board of Health correspondence to Edwin Allbert, Town Hall, Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/57 (C16291977)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291977',
  },
  tna_mh13_84_190_hanley_burgesses_1861: {
    id: 'tna_mh13_84_190_hanley_burgesses_1861',
    label:
      'The National Archives MH 13/84/190 (June 1861) — Resolutions passed at a public meeting of the Burgesses of Hanley transmitted by Henry Pidduck, Hanley Town Council',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/190 (C16292110)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292110',
  },
  tna_mh13_84_192_hanley_market_trustees_1861: {
    id: 'tna_mh13_84_192_hanley_market_trustees_1861',
    label:
      'The National Archives MH 13/84/192 (19 August 1861) — Letter from Frederic Bishop, Clerk to the Trustees of Hanley Market, to the Local Government Act Office',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/192 (C16292112)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292112',
  },
  tna_ylg_a11_1_50_victoria_hall_hanley_1903: {
    id: 'tna_ylg_a11_1_50_victoria_hall_hanley_1903',
    label:
      'The National Archives YLG/A/11/1/50 (20 June 1903) — Staffordshire Sentinel cutting reporting Hanley Victoria Hall meeting of 18 June 1903',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA YLG/A/11/1/50 (9c13d001-7c4d-401c-af0f-a39e8d9e3c6b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9c13d001-7c4d-401c-af0f-a39e8d9e3c6b',
  },
  tna_bt31_32451_170621_grand_theatre_hanley_1920: {
    id: 'tna_bt31_32451_170621_grand_theatre_hanley_1920',
    label:
      'The National Archives BT 31/32451/170621 (1920–1948) — Company No. 170621: Grand Theatre (Hanley) Limited',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/32451/170621 (C5014332)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5014332',
  },
  tna_bt31_81811_theatre_royal_hanley_plc_1984: {
    id: 'tna_bt31_81811_theatre_royal_hanley_plc_1984',
    label:
      'The National Archives BT 31/81811 (1984–1996) — Company No. 01791324: The Theatre Royal, Hanley Public Limited Company',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/81811 (C17864265)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17864265',
  },
  london_gazette_20419_hanley_market_1844: {
    id: 'london_gazette_20419_hanley_market_1844',
    label:
      'The London Gazette, Issue 20419, p. 4992 (1844) — Statutory market notice for Hanley, Staffordshire',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20419, p. 4992 (1844)',
    url: 'https://www.thegazette.co.uk/London/issue/20419/page/4992',
  },
  london_gazette_23058_hanley_civic_1866: {
    id: 'london_gazette_23058_hanley_civic_1866',
    label:
      'The London Gazette, Issue 23058, p. 146 (1866) — Statutory civic notice for the Borough of Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23058, p. 146 (1866)',
    url: 'https://www.thegazette.co.uk/London/issue/23058/page/146',
  },
  london_gazette_27236_elphinstone_theatre_1900: {
    id: 'london_gazette_27236_elphinstone_theatre_1900',
    label:
      'The London Gazette, Issue 27236, p. 6214 (9 October 1900) — Statutory notice corroborating Theatre Royal, Hanley lessee James H. Elphinstone',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27236, p. 6214 (9 Oct 1900)',
    url: 'https://www.thegazette.co.uk/London/issue/27236/page/6214',
  },
  london_gazette_27251_hanley_theatre_1900: {
    id: 'london_gazette_27251_hanley_theatre_1900',
    label:
      'The London Gazette, Issue 27251, p. 7917 (1900) — Statutory notice concerning Hanley theatre and civic proceedings',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27251, p. 7917 (1900)',
    url: 'https://www.thegazette.co.uk/London/issue/27251/page/7917',
  },
  london_gazette_33883_hanley_civic_1932: {
    id: 'london_gazette_33883_hanley_civic_1932',
    label:
      'The London Gazette, Issue 33883, p. 7280 (1932) — Statutory civic and company notice for Hanley, Stoke-on-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33883, p. 7280 (1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33883/page/7280',
  },
  london_gazette_42244_hanley_civic_1961: {
    id: 'london_gazette_42244_hanley_civic_1961',
    label:
      'The London Gazette, Issue 42244, p. 111 (1961) — Statutory notice concerning Hanley civic and commercial premises',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 42244, p. 111 (1961)',
    url: 'https://www.thegazette.co.uk/London/issue/42244/page/111',
  },
  london_gazette_46426_hanley_civic_1974: {
    id: 'london_gazette_46426_hanley_civic_1974',
    label:
      'The London Gazette, Issue 46426, p. 12516 (1974) — Statutory notice concerning Hanley town centre and civic orders',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46426, p. 12516 (1974)',
    url: 'https://www.thegazette.co.uk/London/issue/46426/page/12516',
  },
  london_gazette_53341_albion_street_ca_1993: {
    id: 'london_gazette_53341_albion_street_ca_1993',
    label:
      'The London Gazette, Issue 53341, p. 10138 (14 June 1993) — Stoke-on-Trent City Council Section 69 notice designating the Albion Street Conservation Area including Hanley Town Hall, Victoria Hall, and Bethesda Methodist Church',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 53341, p. 10138 (14 Jun 1993)',
    url: 'https://www.thegazette.co.uk/London/issue/53341/page/10138',
  },
  london_gazette_54009_hanley_civic_1995: {
    id: 'london_gazette_54009_hanley_civic_1995',
    label:
      'The London Gazette, Issue 54009, p. 5712 (1995) — Statutory notice concerning Hanley civic and theatre company orders',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 54009, p. 5712 (1995)',
    url: 'https://www.thegazette.co.uk/London/issue/54009/page/5712',
  },
  hansard_1917_12_12_victoria_hall_hanley: {
    id: 'hansard_1917_12_12_victoria_hall_hanley',
    label:
      'UK Parliament Hansard (HC Deb 12 December 1917, Vol. 100) — Prohibited Meeting, Hanley: parliamentary question on refusal of Victoria Hall, Hanley',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 December 1917 Vol. 100 (Victoria Hall, Hanley)',
    url: 'https://hansard.parliament.uk/Commons/1917-12-12/debates/eb0e6942-b717-43c9-bf78-b3ff09b3e24f/debate',
  },
  hansard_1949_11_21_theatre_royal_hanley_licence: {
    id: 'hansard_1949_11_21_theatre_royal_hanley_licence',
    label:
      'UK Parliament Hansard (HC Deb 21 November 1949, Vol. 470) — Theatre Royal, Hanley: Hugh Fraser MP questioning refusal of a post-fire rebuilding licence for the theatre serving over 500,000 people',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 November 1949 Vol. 470 (Theatre Royal, Hanley)',
    url: 'https://hansard.parliament.uk/Commons/1949-11-21/debates/59859192-4125-4c50-b49d-c2e4f360d5b2/TheatreRoyalHanky',
  },
  hansard_1977_06_27_hanley_museum_works: {
    id: 'hansard_1977_06_27_hanley_museum_works',
    label:
      'UK Parliament Hansard (HC Deb 27 June 1977) — Local Authorities (Restoration of Works Powers) Bill referencing the Hanley Museum scheme',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 June 1977 (Hanley Museum Scheme)',
    url: 'https://hansard.parliament.uk/Commons/1977-06-27/debates/a3d7683e-75d4-4c46-bdb0-62c6b2c7c28a/debate',
  },
  ia_beresford_hope_1863_hanley_town_hall_lecture: {
    id: 'ia_beresford_hope_1863_hanley_town_hall_lecture',
    label:
      'A. J. B. Beresford Hope, The World’s Debt to Art (1863) — published lecture delivered at Hanley Town Hall in aid of the Albert Memorial Fund',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA worldsdebttoartl00bere (1863)',
    url: 'https://archive.org/details/worldsdebttoartl00bere',
  },
  ia_bp_trha_0001_theatre_royal_hanley_1879: {
    id: 'ia_bp_trha_0001_theatre_royal_hanley_1879',
    label:
      'Internet Archive BP_TRHA_0001 (4 August 1879) — Original Theatre Royal, Hanley playbill under lessee Jas. H. Elphinstone, printed by J. Hitchings of Market Street, Hanley',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA BP_TRHA_0001 (4 Aug 1879)',
    url: 'https://archive.org/details/BP_TRHA_0001',
  },
  ia_bp_trha_0005_theatre_royal_hanley_1879: {
    id: 'ia_bp_trha_0005_theatre_royal_hanley_1879',
    label:
      'Internet Archive BP_TRHA_0005 (1879) — Original Theatre Royal, Hanley playbill from the 1879–1880 Hanley performance series',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA BP_TRHA_0005 (1879)',
    url: 'https://archive.org/details/BP_TRHA_0005',
  },
  ia_bp_trha_0011_theatre_royal_hanley_1880: {
    id: 'ia_bp_trha_0011_theatre_royal_hanley_1880',
    label:
      'Internet Archive BP_TRHA_0011 (1880) — Original Theatre Royal, Hanley playbill from the 1879–1880 Hanley performance series',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA BP_TRHA_0011 (1880)',
    url: 'https://archive.org/details/BP_TRHA_0011',
  },
  // Phase 6B — Verified Primary Archival Records (5 Batches: Schools, Sanitary-Ware, Power/Flint, Co-ops/Clubs/Retail, Hanley Cemetery & Victorian Parishes)
  tna_ed35_5916_hanley_high_school_1924_1935: {
    id: 'tna_ed35_5916_hanley_high_school_1924_1935',
    label:
      'TNA ED 35/5916 (C3596668) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School) (S.7445) (1924–1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 35/5916 (C3596668)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3596668',
  },
  tna_ed35_5917_hanley_high_school_1936_1944: {
    id: 'tna_ed35_5917_hanley_high_school_1936_1944',
    label:
      'TNA ED 35/5917 (C3596669) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School) (S.7445) (1936–1944)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 35/5917 (C3596669)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3596669',
  },
  tna_ed109_5310_hanley_high_inspection_1911: {
    id: 'tna_ed109_5310_hanley_high_inspection_1911',
    label:
      'TNA ED 109/5310 (C3176822) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School): Full Inspection (1911)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/5310 (C3176822)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3176822',
  },
  tna_ed109_5311_hanley_high_inspection_1920: {
    id: 'tna_ed109_5311_hanley_high_inspection_1920',
    label:
      'TNA ED 109/5311 (C3176823) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School): Full Inspection (1920)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/5311 (C3176823)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3176823',
  },
  tna_ed109_5312_hanley_high_inspection_1925: {
    id: 'tna_ed109_5312_hanley_high_inspection_1925',
    label:
      'TNA ED 109/5312 (C3176824) — Stoke-on-Trent: Hanley High School (formerly Hanley Secondary School): Full Inspection (1925)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/5312 (C3176824)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3176824',
  },
  tna_ed70_3783_hanley_municipal_secondary_1906_1917: {
    id: 'tna_ed70_3783_hanley_municipal_secondary_1906_1917',
    label:
      'TNA ED 70/3783 (C3420555) — Hanley Municipal Secondary School, Staffordshire (1906–1917)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 70/3783 (C3420555)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3420555',
  },
  tna_ed21_39688_carmountside_junior_1933_1935: {
    id: 'tna_ed21_39688_carmountside_junior_1933_1935',
    label:
      'TNA ED 21/39688 (C5259006) — Carmountside Junior Council School, Stoke-on-Trent (1933–1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39688 (C5259006)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259006',
  },
  tna_ed21_39689_carmountside_senior_1934_1935: {
    id: 'tna_ed21_39689_carmountside_senior_1934_1935',
    label:
      'TNA ED 21/39689 (C5259007) — Carmountside Proposed Senior Council School, Stoke-on-Trent (1934–1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39689 (C5259007)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259007',
  },
  tna_ed21_61014_carmountside_junior_1936_1938: {
    id: 'tna_ed21_61014_carmountside_junior_1936_1938',
    label:
      'TNA ED 21/61014 (C5311028) — Carmountside Junior Council School, Stoke-on-Trent (1936–1938)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61014 (C5311028)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311028',
  },
  tna_ed21_39683_broom_street_council_1920_1932: {
    id: 'tna_ed21_39683_broom_street_council_1920_1932',
    label:
      'TNA ED 21/39683 (C5259001) — Broom Street Council School, Hanley, Stoke-on-Trent (1920–1932)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39683 (C5259001)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259001',
  },
  tna_ed21_61006_broom_street_council_1937: {
    id: 'tna_ed21_61006_broom_street_council_1937',
    label:
      'TNA ED 21/61006 (C5311020) — Broom Street Council School, Hanley, Stoke-on-Trent (1937)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61006 (C5311020)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311020',
  },
  tna_ed69_618_broom_nursery_school_1957_1963: {
    id: 'tna_ed69_618_broom_nursery_school_1957_1963',
    label: 'TNA ED 69/618 (C1792265) — Broom Nursery School, Hanley, Stoke-on-Trent (1957–1963)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 69/618 (C1792265)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1792265',
  },
  tna_ed21_16130_hanley_grove_council_1890_1911: {
    id: 'tna_ed21_16130_hanley_grove_council_1890_1911',
    label:
      'TNA ED 21/16130 (C5088631) — Hanley Grove Council School, Northwood, Stoke-on-Trent (1890–1911)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16130 (C5088631)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088631',
  },
  tna_ed21_39715_grove_council_school_1922_1935: {
    id: 'tna_ed21_39715_grove_council_school_1922_1935',
    label:
      'TNA ED 21/39715 (C5259033) — Grove Council School, Northwood, Stoke-on-Trent (1922–1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39715 (C5259033)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5259033',
  },
  tna_ed21_61038_grove_council_school_1936_1938: {
    id: 'tna_ed21_61038_grove_council_school_1936_1938',
    label:
      'TNA ED 21/61038 (C5311053) — Grove Council School, Northwood, Stoke-on-Trent (1936–1938)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61038 (C5311053)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5311053',
  },
  tna_ed109_9084_9_grove_county_secondary_1948_1955: {
    id: 'tna_ed109_9084_9_grove_county_secondary_1948_1955',
    label:
      'TNA ED 109/9084/9 (C6650472) — Stoke-on-Trent: Grove County Secondary School Inspection (1948–1955)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 109/9084/9 (C6650472)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6650472',
  },
  tna_ed162_2592_grove_secondary_1945_1969: {
    id: 'tna_ed162_2592_grove_secondary_1945_1969',
    label: 'TNA ED 162/2592 (C281701) — Grove County Secondary School, Stoke-on-Trent (1945–1969)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 162/2592 (C281701)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C281701',
  },
  tna_ed162_2593_wellington_secondary_1945_1971: {
    id: 'tna_ed162_2593_wellington_secondary_1945_1971',
    label:
      'TNA ED 162/2593 (C281702) — Wellington County Secondary School, Hanley, Stoke-on-Trent (1945–1971)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 162/2593 (C281702)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C281702',
  },
  tna_ed16_609_stoke_lea_supply_1922_1934: {
    id: 'tna_ed16_609_stoke_lea_supply_1922_1934',
    label:
      'TNA ED 16/609 (C1816213) — Stoke-on-Trent Local Education Authority Supply File (1922–1934)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 16/609 (C1816213)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1816213',
  },
  tna_ed16_816_stoke_lea_supply_1936_1940: {
    id: 'tna_ed16_816_stoke_lea_supply_1936_1940',
    label:
      'TNA ED 16/816 (C1816420) — Stoke-on-Trent Local Education Authority Supply File (1936–1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 16/816 (C1816420)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1816420',
  },
  tna_ed53_469_stoke_secondary_major_1905_1906: {
    id: 'tna_ed53_469_stoke_secondary_major_1905_1906',
    label: 'TNA ED 53/469 (C4246072) — Stoke-on-Trent Secondary Education Major File (1905–1906)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 53/469 (C4246072)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4246072',
  },
  tna_ed53_470_stoke_secondary_major_1910_1921: {
    id: 'tna_ed53_470_stoke_secondary_major_1910_1921',
    label: 'TNA ED 53/470 (C4246073) — Stoke-on-Trent Secondary Education Major File (1910–1921)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 53/470 (C4246073)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4246073',
  },
  tna_ed53_685_stoke_secondary_area_1922_1934: {
    id: 'tna_ed53_685_stoke_secondary_area_1922_1934',
    label: 'TNA ED 53/685 (C4246288) — Stoke-on-Trent Secondary Education Area File (1922–1934)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 53/685 (C4246288)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4246288',
  },
  tna_ed66_342_stoke_nursery_lea_1945_1949: {
    id: 'tna_ed66_342_stoke_nursery_lea_1945_1949',
    label: 'TNA ED 66/342 (C1812743) — Stoke-on-Trent Nursery Education LEA File (1945–1949)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 66/342 (C1812743)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1812743',
  },
  tna_ed66_345_stoke_nursery_lea_1951_1955: {
    id: 'tna_ed66_345_stoke_nursery_lea_1951_1955',
    label: 'TNA ED 66/345 (C1812746) — Stoke-on-Trent Nursery Education LEA File (1951–1955)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 66/345 (C1812746)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1812746',
  },
  tna_ed110_116_stoke_secondary_general_1932_1933: {
    id: 'tna_ed110_116_stoke_secondary_general_1932_1933',
    label: 'TNA ED 110/116 (C1972333) — Stoke-on-Trent Secondary School General File (1932–1933)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 110/116 (C1972333)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1972333',
  },
  tna_ed152_394_stoke_1944_dev_plan_1945: {
    id: 'tna_ed152_394_stoke_1944_dev_plan_1945',
    label: 'TNA ED 152/394 (C2171857) — Stoke-on-Trent Education Act 1944 Development Plan (1945)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 152/394 (C2171857)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2171857',
  },
  tna_ed152_395_stoke_1944_dev_plan_1946_1956: {
    id: 'tna_ed152_395_stoke_1944_dev_plan_1946_1956',
    label:
      'TNA ED 152/395 (C2171858) — Stoke-on-Trent Education Act 1944 Development Plan (1946–1956)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 152/395 (C2171858)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2171858',
  },
  tna_ed152_535_stoke_1944_dev_plan_1965_1966: {
    id: 'tna_ed152_535_stoke_1944_dev_plan_1965_1966',
    label:
      'TNA ED 152/535 (C2171998) — Stoke-on-Trent Education Act 1944 Development Plan Revisions (1965–1966)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 152/535 (C2171998)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2171998',
  },
  sro_d4268_11_1_8_hanley_secondary_webb_1919_1952: {
    id: 'sro_d4268_11_1_8_hanley_secondary_webb_1919_1952',
    label:
      'Staffs RO D4268/11/1-8 — Personal Papers of Alfred John Webb incl. Hanley Secondary School Report (1919–1952)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D4268/11/1-8 (TNA Discovery a5041115-ad8e-44af-b779-f5268488436a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a5041115-ad8e-44af-b779-f5268488436a',
  },
  baa_p261_ss_george_martin_birches_head_1922_1973: {
    id: 'baa_p261_ss_george_martin_birches_head_1922_1973',
    label:
      'Birmingham Archdiocesan Archives P261 (N13712491) — SS George and Martin Roman Catholic Parish, Birches Head, Stoke-upon-Trent (1922–1973)',
    repository: 'Birmingham Archdiocesan Archives',
    sourceTier: 'primary',
    archiveRef: 'BAA P261 (TNA Discovery N13712491)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13712491',
  },
  hansard_1901_03_05_hanley_higher_grade_science_school: {
    id: 'hansard_1901_03_05_hanley_higher_grade_science_school',
    label:
      'UK Parliament Hansard HC Deb 5 March 1901 — Hanley School Board 1892 Standard VII Organised Science School Loan',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 5 March 1901 (6b0b0f2c-7ca8-4bf5-95aa-181f8f17856b)',
    url: 'https://hansard.parliament.uk/Commons/1901-03-05/debates/6b0b0f2c-7ca8-4bf5-95aa-181f8f17856b/CivilServicesAndRevenueDepartmentsEstiments1901%E2%80%932(VoteOnAccount)',
  },
  ia_board_of_education_1904_hanley_secondary_4730: {
    id: 'ia_board_of_education_1904_hanley_secondary_4730',
    label:
      'Board of Education List of Secondary Schools (1904, IA 1904schools) — Staffordshire School No. 4730, Hanley Municipal Secondary School (founded 1894)',
    repository: 'Internet Archive (Board of Education)',
    sourceTier: 'primary',
    archiveRef: 'IA 1904schools (School No. 4730)',
    url: 'https://archive.org/details/1904schools',
  },
  london_gazette_27537_hanley_education_act_1903: {
    id: 'london_gazette_27537_hanley_education_act_1903',
    label:
      'The London Gazette, Issue 27537, p. 1976 (24 March 1903) — Order of Appointment No. 8: Education Act 1902 Appointed Day (1 May 1903) for Hanley County Borough',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27537, p. 1976',
    url: 'https://www.thegazette.co.uk/London/issue/27537/page/1976',
  },
  london_gazette_27537_stoke_education_act_1903: {
    id: 'london_gazette_27537_stoke_education_act_1903',
    label:
      'The London Gazette, Issue 27537, p. 1980 (24 March 1903) — Order of Appointment No. 17: Education Act 1902 Appointed Day (1 May 1903) for Stoke-on-Trent Borough',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27537, p. 1980',
    url: 'https://www.thegazette.co.uk/London/issue/27537/page/1980',
  },
  lancs_ddx1219_1_109_trent_sanitary_works_1918_1925: {
    id: 'lancs_ddx1219_1_109_trent_sanitary_works_1918_1925',
    label:
      'Lancashire Archives DDX 1219/1/109 — Trent Sanitary Works, Hanley: Engineering Drawings of Pneumatic Hammers, Brick Table Moulds & Grinding Mills (1918–1925)',
    repository: 'Lancashire Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lancashire Archives DDX 1219/1/109',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/946f0d4c-1793-4f1e-b593-460aab67e3d7',
  },
  nwa_bwwn22_37_johnson_bros_weston_point_1922_1926: {
    id: 'nwa_bwwn22_37_johnson_bros_weston_point_1922_1926',
    label:
      'National Waterways Archive BWWN22/37 — Weston Point Docks: Johnson Bros (Hanley) Canal Freight Shortages & Charges (1922–1926)',
    repository: 'National Waterways Archive (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'NWA BWWN22/37',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c0274022-6c4f-4f90-8c1f-b267b9ee0a4f',
  },
  sro_d5196_twyfords_sanitary_ware_1830_1990: {
    id: 'sro_d5196_twyfords_sanitary_ware_1830_1990',
    label:
      'Staffs RO D5196 (N13826058) — Twyfords Ltd, Manufacturers of Ceramic and Sanitary Ware, Stoke-on-Trent, Corporate Records (1830–1990)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5196 (TNA Discovery N13826058)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13826058',
  },
  sca_sd1449_twyfords_sanitary_ware_c1900: {
    id: 'sca_sd1449_twyfords_sanitary_ware_c1900',
    label:
      'Stoke-on-Trent City Archives SD 1449 (N13908058) — Twyfords Ltd, Manufacturers of Ceramic and Sanitary Ware, Stoke Records (c. 1900)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1449 (TNA Discovery N13908058)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13908058',
  },
  sca_sd1702_twyfords_slides_c1960_1967: {
    id: 'sca_sd1702_twyfords_slides_c1960_1967',
    label:
      'Stoke-on-Trent City Archives SD 1702 (N15660928) — Twyfords Ltd, Manufacturers of Ceramic and Sanitary Ware, Stoke Works Slides (c. 1960–1967)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1702 (TNA Discovery N15660928)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N15660928',
  },
  tna_bt51_75_225551_johnson_bros_design_1894: {
    id: 'tna_bt51_75_225551_johnson_bros_design_1894',
    label:
      'TNA BT 51/75/225551 (C10196389) — Registered Design No. 225551 (Class 4 Earthenware), Johnson Brothers, Hanley (16 January 1894)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/75/225551 (C10196389)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10196389',
  },
  tna_bt50_424_374367_johnson_bros_design_1901: {
    id: 'tna_bt50_424_374367_johnson_bros_design_1901',
    label:
      'TNA BT 50/424/374367 (C18483894) — Registered Design No. 374367 (Class 4), Johnson Bros (Hanley) Ltd (20 May 1901)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/424/374367 (C18483894)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18483894',
  },
  tna_bt50_430_377074_johnson_bros_design_1901: {
    id: 'tna_bt50_430_377074_johnson_bros_design_1901',
    label:
      'TNA BT 50/430/377074 (C18511693) — Registered Design No. 377074 (Class 4), Johnson Bros (Hanley) Ltd (19 July 1901)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/430/377074 (C18511693)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18511693',
  },
  tna_bt51_75_225140_george_howson_eastwood_1894: {
    id: 'tna_bt51_75_225140_george_howson_eastwood_1894',
    label:
      'TNA BT 51/75/225140 (C10195978) — Registered Design No. 225140 (Class 4 Sanitary Earthenware), George Howson, Eastwood Sanitary Works, Hanley (8 January 1894)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/75/225140 (C10195978)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10195978',
  },
  tna_bt51_75_226219_george_howson_eastwood_1894: {
    id: 'tna_bt51_75_226219_george_howson_eastwood_1894',
    label:
      'TNA BT 51/75/226219 (C10197057) — Registered Design No. 226219 (Class 4 Sanitary Earthenware), George Howson, Eastwood Sanitary Works, Hanley (26 January 1894)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/75/226219 (C10197057)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10197057',
  },
  tna_bt51_78_238682_george_howson_eastwood_1894: {
    id: 'tna_bt51_78_238682_george_howson_eastwood_1894',
    label:
      'TNA BT 51/78/238682 (C10206124) — Registered Design No. 238682 (Class 4 Sanitary Earthenware), George Howson, Eastwood Sanitary Works, Hanley (28 August 1894)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/78/238682 (C10206124)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10206124',
  },
  tna_bt31_32417_166637_cauldon_potteries_1920_1948: {
    id: 'tna_bt31_32417_166637_cauldon_potteries_1920_1948',
    label:
      'TNA BT 31/32417/166637 (C5014157) — Company File No. 166637: Cauldon Potteries Limited, Hanley (1920–1948)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/32417/166637 (C5014157)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5014157',
  },
  tna_j13_12577_857_cauldon_potteries_order_1931: {
    id: 'tna_j13_12577_857_cauldon_potteries_order_1931',
    label:
      'TNA J 13/12577/857 (C9977478) — High Court Companies Winding-Up Order: Cauldon Potteries Ltd, Case 857 of 1931 (1931)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA J 13/12577/857 (C9977478)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9977478',
  },
  tna_mh13_84_37_ridgway_cauldon_place_1853: {
    id: 'tna_mh13_84_37_ridgway_cauldon_place_1853',
    label:
      'TNA MH 13/84/37 (C16291957) — General Board of Health Letter to John Ridgway, Cauldon Place, Staffordshire Potteries (7 January 1853)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/37 (C16291957)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291957',
  },
  tna_bt42_1_273_ridgway_cauldon_place_1840: {
    id: 'tna_bt42_1_273_ridgway_cauldon_place_1840',
    label:
      'TNA BT 42/1/273 (C13379227) — Registered Design No. 273, John Ridgway, Cauldon Place, Hanley (5 March 1840)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 42/1/273 (C13379227)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13379227',
  },
  tna_bt42_4_849_ridgway_cauldon_place_1841: {
    id: 'tna_bt42_4_849_ridgway_cauldon_place_1841',
    label:
      'TNA BT 42/4/849 (C13379733) — Registered Design No. 849, John Ridgway, Cauldon Place, Hanley (27 September 1841)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 42/4/849 (C13379733)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13379733',
  },
  tna_bt42_6_1210_ridgway_cauldon_place_1842: {
    id: 'tna_bt42_6_1210_ridgway_cauldon_place_1842',
    label:
      'TNA BT 42/6/1210 (C13380076) — Registered Design No. 1210, John Ridgway, Cauldon Place, Hanley (27 April 1842)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 42/6/1210 (C13380076)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13380076',
  },
  tna_bt43_64_31673_ridgway_cauldon_place_1845: {
    id: 'tna_bt43_64_31673_ridgway_cauldon_place_1845',
    label:
      'TNA BT 43/64/31673 (C13176410) — Registered Design No. 31673, John Ridgway & Co., Cauldon Place, Hanley (4 December 1845)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/64/31673 (C13176410)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13176410',
  },
  manchester_m136_2_3_2717_ridgway_cauldon_1850: {
    id: 'manchester_m136_2_3_2717_ridgway_cauldon_1850',
    label:
      'Manchester Archives M136/2/3/2717 — Letter from John Ridgway of Cauldon Place, Staffordshire Potteries (4 October 1850)',
    repository: 'Manchester Archives and Local Studies (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Manchester Archives M136/2/3/2717',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0580ce2e-de11-44b8-a048-23f535ed1abd',
  },
  london_gazette_46847_trent_sanitary_water_1976: {
    id: 'london_gazette_46847_trent_sanitary_water_1976',
    label:
      'The London Gazette, Issue 46847, p. 3698 (11 March 1976) — 20M Gallon Caldon Canal Water Abstraction Licence Variation at Johnson Brothers Trent Sanitary Works, Eastwood (SJ 8879 4706)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46847, p. 3698',
    url: 'https://www.thegazette.co.uk/London/issue/46847/page/3698',
  },
  london_gazette_45188_twyfords_cliffe_vale_1970: {
    id: 'london_gazette_45188_twyfords_cliffe_vale_1970',
    label:
      'The London Gazette, Issue 45188, p. 9901 (8 September 1970) — HM Land Registry Freehold Registration: Twyfords Ltd 18-Acre Cliffe Vale & Etruria Potteries Estates',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45188, p. 9901',
    url: 'https://www.thegazette.co.uk/London/issue/45188/page/9901',
  },
  london_gazette_23941_cauldon_place_vienna_1873: {
    id: 'london_gazette_23941_cauldon_place_vienna_1873',
    label:
      'The London Gazette, Issue 23941, p. 342 (24 January 1873) — Vienna Universal Exhibition Exhibitor No. 696: T. C. Brown-Westhead, Moore & Co., Cauldon Place, Hanley (Water-Closets & Basins)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23941, p. 342',
    url: 'https://www.thegazette.co.uk/London/issue/23941/page/342',
  },
  london_gazette_47074_imperial_pottery_hanley_1976: {
    id: 'london_gazette_47074_imperial_pottery_hanley_1976',
    label:
      'The London Gazette, Issue 47074, p. 15757 (23 November 1976) — Imperial Pottery, Hanley Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47074, p. 15757',
    url: 'https://www.thegazette.co.uk/London/issue/47074/page/15757',
  },
  london_gazette_26369_howson_eastwood_sanitary_1893: {
    id: 'london_gazette_26369_howson_eastwood_sanitary_1893',
    label:
      'The London Gazette, Issue 26369, p. 631 (3 February 1893) — George Howson, Eastwood Sanitary Works, Hanley Partnership & Trading Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26369, p. 631',
    url: 'https://www.thegazette.co.uk/London/issue/26369/page/631',
  },
  london_gazette_49606_howson_eastwood_sanitary_1984: {
    id: 'london_gazette_49606_howson_eastwood_sanitary_1984',
    label:
      'The London Gazette, Issue 49606, p. 92 (3 January 1984) — George Howson & Sons / Eastwood Sanitary Works Corporate Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 49606, p. 92',
    url: 'https://www.thegazette.co.uk/London/issue/49606/page/92',
  },
  london_gazette_42938_cauldon_potteries_1963: {
    id: 'london_gazette_42938_cauldon_potteries_1963',
    label:
      'The London Gazette, Supplement 42938, p. 2156 (8 March 1963) — Cauldon Potteries, Hanley Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 42938, p. 2156',
    url: 'https://www.thegazette.co.uk/London/issue/42938/supplement/2156',
  },
  london_gazette_45311_twyfords_cliffe_vale_1971: {
    id: 'london_gazette_45311_twyfords_cliffe_vale_1971',
    label:
      'The London Gazette, Issue 45311, p. 1608 (23 February 1971) — Twyfords Ltd, Cliffe Vale Potteries Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45311, p. 1608',
    url: 'https://www.thegazette.co.uk/London/issue/45311/page/1608',
  },
  london_gazette_47538_twyfords_cliffe_vale_1978: {
    id: 'london_gazette_47538_twyfords_cliffe_vale_1978',
    label:
      'The London Gazette, Issue 47538, p. 6205 (22 May 1978) — Twyfords Ltd, Cliffe Vale, Stoke-on-Trent Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47538, p. 6205',
    url: 'https://www.thegazette.co.uk/London/issue/47538/page/6205',
  },
  london_gazette_48952_twyfords_cliffe_vale_1982: {
    id: 'london_gazette_48952_twyfords_cliffe_vale_1982',
    label:
      'The London Gazette, Issue 48952, p. 5223 (16 April 1982) — Twyfords Ltd, Cliffe Vale, Stoke-on-Trent Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48952, p. 5223',
    url: 'https://www.thegazette.co.uk/London/issue/48952/page/5223',
  },
  hansard_1938_06_15_north_staffs_pottery_output: {
    id: 'hansard_1938_06_15_north_staffs_pottery_output',
    label:
      'UK Parliament Hansard HC Deb 15 June 1938 — Board of Trade Debate on North Staffordshire Pottery Output',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 June 1938 (dc9ee08e-bd60-4270-8b2f-c32ef8158c53)',
    url: 'https://hansard.parliament.uk/commons/1938-06-15/debates/dc9ee08e-bd60-4270-8b2f-c32ef8158c53/BoardOfTrade',
  },
  hansard_1953_03_12_stoke_sanitary_ware_workers: {
    id: 'hansard_1953_03_12_stoke_sanitary_ware_workers',
    label: 'UK Parliament Hansard HC Deb 12 March 1953 — Sanitary Ware Workers, Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 March 1953 (e170b723-6fb0-400a-9fb6-b635d7f46bf0)',
    url: 'https://hansard.parliament.uk/commons/1953-03-12/debates/e170b723-6fb0-400a-9fb6-b635d7f46bf0/SanitaryWareWorkersStoke-On-Trent',
  },
  hansard_1985_06_10_twyfords_belgian_sanitaryware: {
    id: 'hansard_1985_06_10_twyfords_belgian_sanitaryware',
    label:
      'UK Parliament Hansard HC Deb 10 June 1985 — Belgian Sanitaryware Debate (1,100 Twyfords Workers in Stoke-on-Trent & 750 in Alsager)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 10 June 1985 (e90ac915-07e8-49eb-b00e-bbff7de5be99)',
    url: 'https://hansard.parliament.uk/commons/1985-06-10/debates/e90ac915-07e8-49eb-b00e-bbff7de5be99/BelgianSanitaryware',
  },
  ia_twyfords_catalogue_1894_cliffe_vale: {
    id: 'ia_twyfords_catalogue_1894_cliffe_vale',
    label:
      'T. W. Twyford (1894), Catalogue of Sanitary Specialities, Cliffe Vale Potteries, Hanley (IA twyfordscatalogu00twtw)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA twyfordscatalogu00twtw',
    url: 'https://archive.org/details/twyfordscatalogu00twtw',
  },
  ia_twyfords_canadian_export_catalogue_p011857: {
    id: 'ia_twyfords_canadian_export_catalogue_p011857',
    label: 'Twyfords Ltd, Sanitary Fixtures for the Canadian Market Export Catalogue (IA P011857)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA P011857',
    url: 'https://archive.org/details/P011857',
  },
  ia_twyfords_domestic_fixtures_1950_b33423568: {
    id: 'ia_twyfords_domestic_fixtures_1950_b33423568',
    label:
      'Twyfords Ltd (1950), Sanitary Fixtures for Domestic Use: Bathrooms, Kitchens, Cloakrooms (IA b33423568)',
    repository: 'Internet Archive (Wellcome Collection)',
    sourceTier: 'primary',
    archiveRef: 'IA b33423568',
    url: 'https://archive.org/details/b33423568',
  },
  ia_twyfords_ceramant_vitreous_china_1950_b3342357x: {
    id: 'ia_twyfords_ceramant_vitreous_china_1950_b3342357x',
    label:
      'Twyfords Ltd (1950), Ceramant Vitreous China: Improved Body, Superb Finish, New Designs (IA b3342357x)',
    repository: 'Internet Archive (Wellcome Collection)',
    sourceTier: 'primary',
    archiveRef: 'IA b3342357x',
    url: 'https://archive.org/details/b3342357x',
  },
  ia_arlidge_1892_pottery_sanitary_aspects_b24905768: {
    id: 'ia_arlidge_1892_pottery_sanitary_aspects_b24905768',
    label:
      'J. T. Arlidge (1892), The Pottery Manufacture in Its Sanitary Aspects, Hanley / North Staffordshire (IA b24905768)',
    repository: 'Internet Archive (Wellcome Collection)',
    sourceTier: 'primary',
    archiveRef: 'IA b24905768',
    url: 'https://archive.org/details/b24905768',
  },
  tna_lab2_797_nwmjea_industrial_relations_1925_1929: {
    id: 'tna_lab2_797_nwmjea_industrial_relations_1925_1929',
    label:
      'TNA LAB 2/797 (C5988546) — Ministry of Labour Industrial Relations File: North West Midlands Electricity Undertaking (1925–1929)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 2/797 (C5988546)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5988546',
  },
  tna_powe12_411_nwmjea_wayleaves_1935: {
    id: 'tna_powe12_411_nwmjea_wayleaves_1935',
    label:
      'TNA POWE 12/411 (C3324917) — Overhead Lines, Wayleaves & Special Orders: North West Midlands Joint Electricity Authority (1935)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/411 (C3324917)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3324917',
  },
  tna_powe12_638_nwmjea_station_enquiry_1939: {
    id: 'tna_powe12_638_nwmjea_station_enquiry_1939',
    label:
      'TNA POWE 12/638 (C3325486) — North West Midlands JEA Proposed Generating Station: Public Enquiry & Objections (1939)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/638 (C3325486)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325486',
  },
  tna_powe12_649_nwmjea_objections_1939_1940: {
    id: 'tna_powe12_649_nwmjea_objections_1939_1940',
    label:
      'TNA POWE 12/649 (C3325488) — North West Midlands JEA Generating Station: Objections & Withdrawals Part 1 (1939–1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/649 (C3325488)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325488',
  },
  tna_powe12_650_nwmjea_objections_1939_1940: {
    id: 'tna_powe12_650_nwmjea_objections_1939_1940',
    label:
      'TNA POWE 12/650 (C3325489) — North West Midlands JEA Generating Station: Objections & Withdrawals Part 2 (1939–1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/650 (C3325489)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325489',
  },
  tna_powe12_685_nwmjea_objections_1940: {
    id: 'tna_powe12_685_nwmjea_objections_1940',
    label:
      'TNA POWE 12/685 (C3325492) — North West Midlands JEA Generating Station: Objections by Various Bodies (1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/685 (C3325492)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325492',
  },
  tna_powe12_686_nwmjea_cpo_land_1940: {
    id: 'tna_powe12_686_nwmjea_cpo_land_1940',
    label:
      'TNA POWE 12/686 (C3325491) — North West Midlands JEA Generating Station: Compulsory Purchase Order of Land (1940)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/686 (C3325491)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325491',
  },
  tna_powe12_688_nwmjea_objections_1940_1941: {
    id: 'tna_powe12_688_nwmjea_objections_1940_1941',
    label:
      'TNA POWE 12/688 (C3325493) — North West Midlands JEA Generating Station: Further Objections by Various Bodies (1940–1941)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/688 (C3325493)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325493',
  },
  tna_powe12_710_nwmjea_special_order_1941_1943: {
    id: 'tna_powe12_710_nwmjea_special_order_1941_1943',
    label:
      'TNA POWE 12/710 (C3325494) — North West Midlands JEA Special Order Correspondence (1941–1943)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA POWE 12/710 (C3325494)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3325494',
  },
  tna_t163_134_2_nwmjea_borrowing_powers_1939_1945: {
    id: 'tna_t163_134_2_nwmjea_borrowing_powers_1939_1945',
    label:
      'TNA T 163/134/2 (C1703858) — Treasury File: North West Midlands Joint Electricity Authority Increase of Borrowing Powers (1939–1945)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA T 163/134/2 (C1703858)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1703858',
  },
  sro_d5566_42_etruria_vale_mill_hanley_1901_1903: {
    id: 'sro_d5566_42_etruria_vale_mill_hanley_1901_1903',
    label:
      'Staffs RO D5566/42 — Mortgage Deeds: Earthenware Manufactory, Mill & Premises Called Etruria Vale Works, Hanley (1901–1903)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5566/42 (TNA Discovery 908c580e-4c00-45f7-9b71-341236c775bb)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/908c580e-4c00-45f7-9b71-341236c775bb',
  },
  sro_d5457_b_2_9_nwmjea_wayleave_1935: {
    id: 'sro_d5457_b_2_9_nwmjea_wayleave_1935',
    label:
      'Staffs RO D5457/B/2/9 — Wayleave Agreement: Earl of Shrewsbury and North West Midlands Joint Electricity Authority (1935)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5457/B/2/9',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9df1d57c-3175-4849-b049-5bd2dde14c01',
  },
  tna_yhl_po_pb_1938_nwmjea_c13: {
    id: 'tna_yhl_po_pb_1938_nwmjea_c13',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1938/1and2G6cxiii — North West Midlands Joint Electricity Authority Order Confirmation Act, c. xiii (1938)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1938/1and2G6cxiii',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3ccdead8-4a8f-4c14-bad0-04cf228702a2',
  },
  london_gazette_44033_goodwin_westwood_mills_1966: {
    id: 'london_gazette_44033_goodwin_westwood_mills_1966',
    label:
      'The London Gazette, Issue 44033, p. 7296 (24 June 1966) — George Goodwin & Son Limited, Potters Millers, Westwood Mills, Lichfield Street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44033, p. 7296',
    url: 'https://www.thegazette.co.uk/London/issue/44033/page/7296',
  },
  london_gazette_44815_mellor_mineral_mills_1969: {
    id: 'london_gazette_44815_mellor_mineral_mills_1969',
    label:
      'The London Gazette, Supplement 44815, p. 3189 (25 March 1969) — Mellor Mineral Mills Ltd Water Abstraction Licence 3/28/1/27/C/R at Etruria Vale (SJ 873468)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Supplement 44815, p. 3189',
    url: 'https://www.thegazette.co.uk/London/issue/44815/supplement/3189',
  },
  london_gazette_25404_flint_grinding_hanley_1884: {
    id: 'london_gazette_25404_flint_grinding_hanley_1884',
    label:
      'The London Gazette, Issue 25404, p. 4470 (14 October 1884) — Hanley / Etruria Vale Flint-Grinding Mill Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25404, p. 4470',
    url: 'https://www.thegazette.co.uk/London/issue/25404/page/4470',
  },
  london_gazette_34512_nwmjea_1938: {
    id: 'london_gazette_34512_nwmjea_1938',
    label:
      'The London Gazette, Issue 34512, p. 3261 (20 May 1938) — North West Midlands Joint Electricity Authority Provisional Order Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34512, p. 3261',
    url: 'https://www.thegazette.co.uk/London/issue/34512/page/3261',
  },
  london_gazette_26399_hanley_electricity_1893: {
    id: 'london_gazette_26399_hanley_electricity_1893',
    label:
      'The London Gazette, Issue 26399, p. 2695 (9 May 1893) — Hanley Corporation Electric Lighting Order & Generating Works Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26399, p. 2695',
    url: 'https://www.thegazette.co.uk/London/issue/26399/page/2695',
  },
  london_gazette_27025_hanley_electricity_1898: {
    id: 'london_gazette_27025_hanley_electricity_1898',
    label:
      'The London Gazette, Issue 27025, p. 6966 (22 November 1898) — Hanley Corporation Electricity Supply Extension Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27025, p. 6966',
    url: 'https://www.thegazette.co.uk/London/issue/27025/page/6966',
  },
  london_gazette_34609_nwmjea_1939: {
    id: 'london_gazette_34609_nwmjea_1939',
    label:
      'The London Gazette, Issue 34609, p. 1940 (21 March 1939) — North West Midlands Joint Electricity Authority Special Order Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34609, p. 1940',
    url: 'https://www.thegazette.co.uk/London/issue/34609/page/1940',
  },
  london_gazette_32824_stoke_electricity_1923: {
    id: 'london_gazette_32824_stoke_electricity_1923',
    label:
      'The London Gazette, Issue 32824, p. 3541 (18 May 1923) — Stoke-on-Trent Corporation Electricity Supply Order Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32824, p. 3541',
    url: 'https://www.thegazette.co.uk/London/issue/32824/page/3541',
  },
  london_gazette_33922_nwmjea_1933: {
    id: 'london_gazette_33922_nwmjea_1933',
    label:
      'The London Gazette, Issue 33922, p. 1865 (17 March 1933) — North West Midlands Joint Electricity Authority Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33922, p. 1865',
    url: 'https://www.thegazette.co.uk/London/issue/33922/page/1865',
  },
  london_gazette_34415_nwmjea_1937: {
    id: 'london_gazette_34415_nwmjea_1937',
    label:
      'The London Gazette, Issue 34415, p. 4351 (6 July 1937) — North West Midlands Joint Electricity Authority Borrowing & Works Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34415, p. 4351',
    url: 'https://www.thegazette.co.uk/London/issue/34415/page/4351',
  },
  london_gazette_37171_nwmjea_1945: {
    id: 'london_gazette_37171_nwmjea_1945',
    label:
      'The London Gazette, Issue 37171, p. 3568 (10 July 1945) — North West Midlands Joint Electricity Authority Order Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 37171, p. 3568',
    url: 'https://www.thegazette.co.uk/London/issue/37171/page/3568',
  },
  ukla_1938_nwmjea_1and2geo6_c13: {
    id: 'ukla_1938_nwmjea_1and2geo6_c13',
    label:
      'North West Midlands Joint Electricity Authority Order Confirmation Act 1938 (1 & 2 Geo. 6 c. xiii)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '1 & 2 Geo. 6 c. xiii (1938)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/1-2/13',
  },
  ukla_1944_nwmjea_7and8geo6_c9: {
    id: 'ukla_1944_nwmjea_7and8geo6_c9',
    label:
      'North West Midlands Joint Electricity Authority Order Confirmation Act 1944 (7 & 8 Geo. 6 c. ix)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '7 & 8 Geo. 6 c. ix (1944)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/7-8/9',
  },
  ukla_1946_nwmjea_9and10geo6_c19: {
    id: 'ukla_1946_nwmjea_9and10geo6_c19',
    label:
      'North West Midlands Joint Electricity Authority Order Confirmation Act 1946 (9 & 10 Geo. 6 c. xix)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '9 & 10 Geo. 6 c. xix (1946)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/9-10/19',
  },
  hansard_1947_06_25_nwmjea_nationalisation: {
    id: 'hansard_1947_06_25_nwmjea_nationalisation',
    label:
      'UK Parliament Hansard HC Deb 25 June 1947 vol. 439 — Electricity Bill Part I Nationalisation Vesting Schedule (North West Midlands JEA)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 June 1947 vol. 439 (b4de65fd-3a36-45fd-9b42-18437e2edac5)',
    url: 'https://hansard.parliament.uk/commons/1947-06-25/debates/b4de65fd-3a36-45fd-9b42-18437e2edac5/PartI',
  },
  hansard_1946_05_22_nwmjea_royal_assent: {
    id: 'hansard_1946_05_22_nwmjea_royal_assent',
    label:
      'UK Parliament Hansard HC Deb 22 May 1946 — Royal Assent to North West Midlands Joint Electricity Authority Provisional Order Confirmation Act 1946',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 May 1946 (1925dcb0-412d-4537-b617-927fc1de208c)',
    url: 'https://hansard.parliament.uk/commons/1946-05-22/debates/1925dcb0-412d-4537-b617-927fc1de208c/RoyalAssent',
  },
  ia_electrical_review_1894_07_27_hanley_opening: {
    id: 'ia_electrical_review_1894_07_27_hanley_opening',
    label:
      'The Telegraphic Journal and Electrical Review, Vol. 35, No. 870 (27 July 1894) — Formal Opening of Hanley Municipal Electricity Works on 26 July 1894',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA sim_electrical-review_1894-07-27_35_870',
    url: 'https://archive.org/details/sim_electrical-review_1894-07-27_35_870',
  },
  ia_electrical_review_1913_10_10_hanley_central_station: {
    id: 'ia_electrical_review_1913_10_10_hanley_central_station',
    label:
      'The Electrical Review, Vol. 73, No. 1872 (10 October 1913, p. 574) — Stoke-on-Trent Electricity Account Amalgamation Around Hanley Central Generating Station',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA sim_electrical-review_1913-10-10_73_1872',
    url: 'https://archive.org/details/sim_electrical-review_1913-10-10_73_1872',
  },
  ia_municipal_year_book_1897_hanley_electricity: {
    id: 'ia_municipal_year_book_1897_hanley_electricity',
    label:
      'The Municipal Year Book of the United Kingdom (1897) — Hanley Municipal Electricity Works Capital (£46,110) & Lighting Undertaking',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA municipalyearbo1897unse_0',
    url: 'https://archive.org/details/municipalyearbo1897unse_0',
  },
  ia_municipal_year_book_1907_hanley_electricity: {
    id: 'ia_municipal_year_book_1907_hanley_electricity',
    label:
      'The Municipal Year Book of the United Kingdom (1907) — Hanley Municipal Electricity Works (£93,774 Capital & 923 Consumers by 1905)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA municipalyearboo1907unse',
    url: 'https://archive.org/details/municipalyearboo1907unse',
  },
  ia_electrical_review_1904_06_03_hanley_supply: {
    id: 'ia_electrical_review_1904_06_03_hanley_supply',
    label:
      'The Electrical Review, Vol. 54, No. 1384 (3 June 1904) — Hanley Corporation Electricity Supply Returns',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA sim_electrical-review_1904-06-03_54_1384',
    url: 'https://archive.org/details/sim_electrical-review_1904-06-03_54_1384',
  },
  tna_fs8_12_378b_burslem_coop_1852_1863: {
    id: 'tna_fs8_12_378b_burslem_coop_1852_1863',
    label:
      'TNA FS 8/12/378b (C6632380) — Burslem Industrial Co-operative Society Registration File (1852–1863)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 8/12/378b (C6632380)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6632380',
  },
  tna_fs8_8_252_hanley_equitable_pioneers_1859_1863: {
    id: 'tna_fs8_8_252_hanley_equitable_pioneers_1859_1863',
    label:
      'TNA FS 8/8/252 (C6632777) — Hanley Equitable Pioneers Industrial and Provident Society (1859–1863)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 8/8/252 (C6632777)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6632777',
  },
  tna_fs8_43_3271_hanley_industrial_provident_1895: {
    id: 'tna_fs8_43_3271_hanley_industrial_provident_1895',
    label: 'TNA FS 8/43/3271 (C6632778) — Hanley Industrial and Provident Society Ltd (1895)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 8/43/3271 (C6632778)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6632778',
  },
  tna_bt31_9266_68856_hanley_wmc_glass_st_1900_1916: {
    id: 'tna_bt31_9266_68856_hanley_wmc_glass_st_1900_1916',
    label:
      "TNA BT 31/9266/68856 (C4864402) — Company No. 68856: Hanley and District Working-men's Club and Institute Co. Ltd, 1 Glass Street (1900–1916)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/9266/68856 (C4864402)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4864402',
  },
  tna_bt31_33001_234078_mcilroys_stores_hanley_1928_1948: {
    id: 'tna_bt31_33001_234078_mcilroys_stores_hanley_1928_1948',
    label:
      'TNA BT 31/33001/234078 (C5017028) — Company No. 234078: McIlroys Stores (Hanley) Limited (1928–1948)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/33001/234078 (C5017028)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5017028',
  },
  tna_bt31_2224_10517_hanley_conservative_club_1876_1916: {
    id: 'tna_bt31_2224_10517_hanley_conservative_club_1876_1916',
    label:
      'TNA BT 31/2224/10517 (C4806929) — Company No. 10517: Hanley Conservative Club Company Ltd (1876–1916)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/2224/10517 (C4806929)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4806929',
  },
  tna_bt31_31011_19926_hanley_secular_club_1884_1948: {
    id: 'tna_bt31_31011_19926_hanley_secular_club_1884_1948',
    label:
      'TNA BT 31/31011/19926 (C5009964) — Company No. 19926: Hanley Secular and Progressive Club Limited (1884–1948)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/31011/19926 (C5009964)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5009964',
  },
  tna_bt31_18594_100101_hanley_liberal_club_1908_1932: {
    id: 'tna_bt31_18594_100101_hanley_liberal_club_1908_1932',
    label:
      'TNA BT 31/18594/100101 (C4906720) — Company No. 100101: Hanley Liberal Club Company Ltd (1908–1932)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/18594/100101 (C4906720)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4906720',
  },
  tna_bt31_3450_20854_hanley_granville_club_1885_1916: {
    id: 'tna_bt31_3450_20854_hanley_granville_club_1885_1916',
    label:
      'TNA BT 31/3450/20854 (C4815555) — Company No. 20854: Hanley Granville Club Buildings Company Ltd (1885–1916)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/3450/20854 (C4815555)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4815555',
  },
  tna_fs15_408_friendly_societies_staffs_1865_1915: {
    id: 'tna_fs15_408_friendly_societies_staffs_1865_1915',
    label:
      'TNA FS 15/408 (C3117431) — Registry of Friendly Societies Section 8(2) Records, Staffordshire (1865–1915)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA FS 15/408 (C3117431)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3117431',
  },
  tna_n13877091_north_staffs_coop_coal_1874_1876: {
    id: 'tna_n13877091_north_staffs_coop_coal_1874_1876',
    label:
      'TNA Discovery N13877091 (Ref 3/5-9) — West Yorkshire & North Staffordshire Co-operative Coalmining & Building Society (1874–1876)',
    repository: 'The National Archives Discovery (Sheffield City Archives enquiry)',
    sourceTier: 'primary',
    archiveRef: 'TNA Discovery N13877091 (3/5-9)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13877091',
  },
  sro_d3319_a_burslem_coop_minutes_1904_1971: {
    id: 'sro_d3319_a_burslem_coop_minutes_1904_1971',
    label:
      'Staffs RO D3319/A (N13774381) — Burslem & District Industrial Co-operative Society Ltd Minutes & Financial Records (1904–1971)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3319/A (TNA Discovery N13774381)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13774381',
  },
  sro_d3319_g_north_staffs_coop_property_1972_1981: {
    id: 'sro_d3319_g_north_staffs_coop_property_1972_1981',
    label:
      'Staffs RO D3319/G (N13611068) — Combined North Staffordshire Co-operative Societies Property Expenditure Accounts (1972–1981)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3319/G (TNA Discovery N13611068)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13611068',
  },
  sro_d3319_c_longton_coop_minutes_1888_1904: {
    id: 'sro_d3319_c_longton_coop_minutes_1888_1904',
    label:
      'Staffs RO D3319/C (N13758538) — Longton & District Co-operative Society Minutes (1888–1904)',
    repository: 'Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3319/C (TNA Discovery N13758538)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13758538',
  },
  sca_sd1426_north_staffs_coop_1970_1980: {
    id: 'sca_sd1426_north_staffs_coop_1970_1980',
    label:
      'Stoke-on-Trent City Archives SD 1426 (N14008160) — North Staffordshire Co-operative Society Administrative & Financial Records (c. 1970–1980)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1426 (TNA Discovery N14008160)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14008160',
  },
  sca_sd1706_burslem_wmc_1906_1997: {
    id: 'sca_sd1706_burslem_wmc_1906_1997',
    label:
      "Stoke-on-Trent City Archives SD 1706 (N15660932) — Burslem Working Men's Club Records (1906–1997)",
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1706 (TNA Discovery N15660932)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N15660932',
  },
  london_gazette_56345_bucknall_wmc_2001: {
    id: 'london_gazette_56345_bucknall_wmc_2001',
    label:
      "The London Gazette, Notice L-56345-1005 (28 September 2001) — Bucknall Working Men's Club & Institute Ltd (Reg. No. 7401 R, Grove House, Marychurch Road)",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Notice L-56345-1005 (Issue 56345)',
    url: 'https://www.thegazette.co.uk/notice/L-56345-1005',
  },
  london_gazette_43616_abbey_hulton_wmc_1965: {
    id: 'london_gazette_43616_abbey_hulton_wmc_1965',
    label:
      "The London Gazette, Issue 43616, p. 3352 (2 April 1965) — Abbey Hulton Working Men's Club & Institute (Reg. No. 1236W, 16 Blakelow Road)",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43616, p. 3352',
    url: 'https://www.thegazette.co.uk/London/issue/43616/page/3352',
  },
  london_gazette_61387_birches_head_gardeners_club_2015: {
    id: 'london_gazette_61387_birches_head_gardeners_club_2015',
    label:
      'The London Gazette, Issue 61387, Notice 2419817 (20 October 2015) — Birches Head and District Gardeners Club & Institute Ltd (IP07202R, Upper Oak Street)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 61387, Notice 2419817',
    url: 'https://www.thegazette.co.uk/notice/2419817',
  },
  london_gazette_48887_burslem_coop_3751r_1982: {
    id: 'london_gazette_48887_burslem_coop_3751r_1982',
    label:
      'The London Gazette, Issue 48887, p. 1886 (10 February 1982) — Burslem & District Industrial Co-operative Society (Reg. No. 3751 R) Transfer Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48887, p. 1886',
    url: 'https://www.thegazette.co.uk/London/issue/48887/page/1886',
  },
  london_gazette_48971_north_staffs_coop_dairy_1982: {
    id: 'london_gazette_48971_north_staffs_coop_dairy_1982',
    label:
      'The London Gazette, Issue 48971, p. 5982 (4 May 1982) — North Staffs Co-operative Dairy (Leek New Road, Sneyd Green) Merger & Transfer Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48971, p. 5982',
    url: 'https://www.thegazette.co.uk/London/issue/48971/page/5982',
  },
  london_gazette_49477_united_cooperatives_1983: {
    id: 'london_gazette_49477_united_cooperatives_1983',
    label:
      'The London Gazette, Issue 49477, p. 12066 (14 September 1983) — Burslem & North Staffs Co-op Transfer to United Co-operatives Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 49477, p. 12066',
    url: 'https://www.thegazette.co.uk/London/issue/49477/page/12066',
  },
  london_gazette_27525_hanley_industrial_provident_1903: {
    id: 'london_gazette_27525_hanley_industrial_provident_1903',
    label:
      'The London Gazette, Issue 27525, p. 1072 (17 February 1903) — Hanley Industrial and Provident Society Ltd Statutory Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27525, p. 1072',
    url: 'https://www.thegazette.co.uk/London/issue/27525/page/1072',
  },
  london_gazette_27713_hanley_wmc_glass_st_1904: {
    id: 'london_gazette_27713_hanley_wmc_glass_st_1904',
    label:
      "The London Gazette, Issue 27713, p. 5965 (13 September 1904) — Hanley and District Working-men's Club, 1 Glass Street Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27713, p. 5965',
    url: 'https://www.thegazette.co.uk/London/issue/27713/page/5965',
  },
  london_gazette_28349_hanley_wmc_glass_st_1910: {
    id: 'london_gazette_28349_hanley_wmc_glass_st_1910',
    label:
      "The London Gazette, Issue 28349, p. 1975 (18 March 1910) — Hanley and District Working-men's Club, 1 Glass Street Winding-Up Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 28349, p. 1975',
    url: 'https://www.thegazette.co.uk/London/issue/28349/page/1975',
  },
  london_gazette_33610_eastwood_vale_wmc_1930: {
    id: 'london_gazette_33610_eastwood_vale_wmc_1930',
    label:
      "The London Gazette, Issue 33610, p. 3429 (30 May 1930) — Eastwood Vale Working Men's Club, Palmerston Street, Hanley Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33610, p. 3429',
    url: 'https://www.thegazette.co.uk/London/issue/33610/page/3429',
  },
  london_gazette_34239_mcilroys_stores_hanley_1936: {
    id: 'london_gazette_34239_mcilroys_stores_hanley_1936',
    label:
      'The London Gazette, Issue 34239, p. 77 (3 January 1936) — McIlroys Stores (Hanley) Limited Notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34239, p. 77',
    url: 'https://www.thegazette.co.uk/London/issue/34239/page/77',
  },
  london_gazette_33221_eastwood_vale_wmc_1926: {
    id: 'london_gazette_33221_eastwood_vale_wmc_1926',
    label:
      "The London Gazette, Issue 33221, p. 7428 (16 November 1926) — Eastwood Vale Working Men's Club, Hanley Statutory Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33221, p. 7428',
    url: 'https://www.thegazette.co.uk/London/issue/33221/page/7428',
  },
  london_gazette_27539_hanley_wmc_1903: {
    id: 'london_gazette_27539_hanley_wmc_1903',
    label:
      "The London Gazette, Issue 27539, p. 2168 (31 March 1903) — Hanley Working-men's Club Statutory Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27539, p. 2168',
    url: 'https://www.thegazette.co.uk/London/issue/27539/page/2168',
  },
  london_gazette_27752_hanley_wmc_1905: {
    id: 'london_gazette_27752_hanley_wmc_1905',
    label:
      "The London Gazette, Issue 27752, p. 269 (10 January 1905) — Hanley Working-men's Club Statutory Notice",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27752, p. 269',
    url: 'https://www.thegazette.co.uk/London/issue/27752/page/269',
  },
  hansard_1959_06_15_harriet_slater_coop_penny_banks: {
    id: 'hansard_1959_06_15_harriet_slater_coop_penny_banks',
    label:
      'UK Parliament Hansard HC Deb 15 June 1959 — Harriet Slater MP (Stoke-on-Trent North) on Co-operative Society Penny Banks & Finance Act Relief',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 June 1959 (dce1d2dd-db22-412e-80d6-bb833f3a8e4c)',
    url: 'https://hansard.parliament.uk/commons/1959-06-15/debates/dce1d2dd-db22-412e-80d6-bb833f3a8e4c/NewClause%E2%80%94(ExtensionOfReliefUnderS9OfFinanceAct1956)',
  },
  hansard_1960_05_31_ellis_smith_coop_profits_tax: {
    id: 'hansard_1960_05_31_ellis_smith_coop_profits_tax',
    label:
      'UK Parliament Hansard HC Deb 31 May 1960 — Ellis Smith MP (Stoke-on-Trent South) on Co-operative Societies & Profits Tax',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 May 1960 (1981ffba-e370-4509-9983-36b7e379b780)',
    url: 'https://hansard.parliament.uk/commons/1960-05-31/debates/1981ffba-e370-4509-9983-36b7e379b780/Clause61%E2%80%94(IncreaseOfRateOfProfitsTax)',
  },
  hansard_1961_06_19_ellis_smith_wmc_licensing: {
    id: 'hansard_1961_06_19_ellis_smith_wmc_licensing',
    label:
      "UK Parliament Hansard HC Deb 19 June 1961 — Ellis Smith MP (Stoke-on-Trent South) on Working-Men's Club Registration & Licensing",
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 June 1961 (7a40471d-333f-4667-9503-6feb702ff1db)',
    url: 'https://hansard.parliament.uk/commons/1961-06-19/debates/7a40471d-333f-4667-9503-6feb702ff1db/Clause25%E2%80%94(InspectionOfPremisesBeforeFirstRegistration)',
  },
  ia_british_cooperation_today_1934_sir_fred_hayward: {
    id: 'ia_british_cooperation_today_1934_sir_fred_hayward',
    label:
      'British Co-operative Union (1934), British Co-operation To-day — Profiling Burslem Co-op Leader Sir Fred Hayward (IA b1847150)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA b1847150 (1934)',
    url: 'https://archive.org/details/b1847150',
  },
  ia_hall_1912_our_fifty_years_ciu_hanley: {
    id: 'ia_hall_1912_our_fifty_years_ciu_hanley',
    label:
      "B. T. Hall (1912), Our Fifty Years: The Story of the Working Men's Club and Institute Union — Recording Hanley & Staffordshire CIU Activity (IA cu31924002150211)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA cu31924002150211 (1912)',
    url: 'https://archive.org/details/cu31924002150211',
  },
  london_gazette_21916_st_johns_hanley_burials_1856: {
    id: 'london_gazette_21916_st_johns_hanley_burials_1856',
    label:
      "The London Gazette, Issue 21916, p. 2904 (26 August 1856) — Order in Council Restricting Burials at St John's Churchyard, Hanley",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21916, p. 2904',
    url: 'https://www.thegazette.co.uk/London/issue/21916/page/2904',
  },
  london_gazette_21981_st_marks_shelton_burials_1857: {
    id: 'london_gazette_21981_st_marks_shelton_burials_1857',
    label:
      "The London Gazette, Issue 21981, p. 1102 (24 March 1857) — Order in Council Restricting Burials in St Mark's Churchyard, Shelton",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21981, p. 1102',
    url: 'https://www.thegazette.co.uk/London/issue/21981/page/1102',
  },
  tna_mh13_84_181_stamer_shelton_1860: {
    id: 'tna_mh13_84_181_stamer_shelton_1860',
    label:
      'TNA MH 13/84/181 (C16292101) — General Board of Health Petition from Rev. Lovelace T. Stamer & Shelton Residents to Home Secretary on Hanley Cemetery (February 1860)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/181 (C16292101, folios 413–416)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292101',
  },
  tna_ho45_10305_119620_hanley_burials_1904: {
    id: 'tna_ho45_10305_119620_hanley_burials_1904',
    label:
      'TNA HO 45/10305/119620 (C4744164) — Home Office Registered Papers: Burials — Hanley Borough Council Improper Removal (1904)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/10305/119620 (C4744164)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4744164',
  },
  london_gazette_20226_st_marks_shelton_district_1843: {
    id: 'london_gazette_20226_st_marks_shelton_district_1843',
    label:
      "The London Gazette, Issue 20226, p. 1661 (19 May 1843) — Order in Council Assigning Ecclesiastical District to St Mark's Church, Shelton",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20226, p. 1661',
    url: 'https://www.thegazette.co.uk/London/issue/20226/page/1661',
  },
  tna_ho129_371_15_st_marks_shelton_1851: {
    id: 'tna_ho129_371_15_st_marks_shelton_1851',
    label:
      "TNA HO 129/371/15 (C17370011) — 1851 Religious Census Return: St Mark's Church, Shelton (380 Morning, 170 Evening; Rev. Francis Bazett Grant)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/15 (C17370011)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17370011',
  },
  london_gazette_22394_st_marks_shelton_rector_1860: {
    id: 'london_gazette_22394_st_marks_shelton_rector_1860',
    label:
      "The London Gazette, Issue 22394, p. 2205 (12 June 1860) — Ecclesiastical Commissioners Scheme: St Mark's Shelton Rector Compensation",
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22394, p. 2205',
    url: 'https://www.thegazette.co.uk/London/issue/22394/page/2205',
  },
  tna_c54_12007_14_st_marks_shelton_school_deed_1838: {
    id: 'tna_c54_12007_14_st_marks_shelton_school_deed_1838',
    label:
      "TNA C 54/12007/14 (C19022841) — Chancery Enrolled Charitable Trust Deed: Conveyance of Land in Shelton for St Mark's National School (1838)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/12007/14 (C19022841)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19022841',
  },
  tna_ed103_102_1_st_marks_shelton_school_app_1: {
    id: 'tna_ed103_102_1_st_marks_shelton_school_app_1',
    label:
      "TNA ED 103/102/1 (C10308459) — School Building Application: Shelton, St Mark's National School (School No. 2529, p. 1; 1833–1881)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 103/102/1 (C10308459)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10308459',
  },
  tna_ed103_138_66_st_marks_shelton_school_app_2: {
    id: 'tna_ed103_138_66_st_marks_shelton_school_app_2',
    label:
      "TNA ED 103/138/66 (C10310846) — School Building Application: Shelton, St Mark's National School (School No. 2529, p. 379; 1833–1881)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 103/138/66 (C10310846)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10310846',
  },
  tna_ed21_16157_st_marks_shelton_school_1873_1912: {
    id: 'tna_ed21_16157_st_marks_shelton_school_1873_1912',
    label:
      "TNA ED 21/16157 (C5088658) — Board of Education Public Elementary School File: Shelton School (formerly St Mark's National School) (1873–1912)",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/16157 (C5088658)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5088658',
  },
  tna_ho129_371_3_holy_trinity_northwood_1851: {
    id: 'tna_ho129_371_3_holy_trinity_northwood_1851',
    label:
      'TNA HO 129/371/3 (C17369999) — 1851 Religious Census Return: Trinity Church, Hanley (Holy Trinity, Northwood; 136 Morning, 190 Afternoon; Charles Bird Jackson)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/3 (C17369999)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17369999',
  },
  tna_ed103_126_52_milton_national_school_app: {
    id: 'tna_ed103_126_52_milton_national_school_app',
    label:
      'TNA ED 103/126/52 (C10309780) — School Building Application: Milton [Burslem] National School, Staffordshire (p. 921; 1833–1881)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 103/126/52 (C10309780)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10309780',
  },
  london_gazette_23493_milton_parish_grant_1869: {
    id: 'london_gazette_23493_milton_parish_grant_1869',
    label:
      'The London Gazette, Issue 23493, p. 2558 (30 April 1869) — Ecclesiastical Commissioners Grant to Ss Philip & James, Milton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23493, p. 2558',
    url: 'https://www.thegazette.co.uk/London/issue/23493/page/2558',
  },
  london_gazette_24574_milton_parish_grant_1878: {
    id: 'london_gazette_24574_milton_parish_grant_1878',
    label:
      'The London Gazette, Issue 24574, p. 2643 (19 April 1878) — Ecclesiastical Commissioners Benefaction Grant to Ss Philip & James, Milton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24574, p. 2643',
    url: 'https://www.thegazette.co.uk/London/issue/24574/page/2643',
  },
  london_gazette_25349_milton_parish_grant_1884: {
    id: 'london_gazette_25349_milton_parish_grant_1884',
    label:
      'The London Gazette, Issue 25349, p. 1988 (2 May 1884) — Ecclesiastical Commissioners Endowment Grant to Ss Philip & James, Milton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25349, p. 1988',
    url: 'https://www.thegazette.co.uk/London/issue/25349/page/1988',
  },
  london_gazette_26843_milton_parish_grant_1897: {
    id: 'london_gazette_26843_milton_parish_grant_1897',
    label:
      'The London Gazette, Issue 26843, p. 2157 (16 April 1897) — Ecclesiastical Commissioners Grant to Ss Philip & James, Milton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26843, p. 2157',
    url: 'https://www.thegazette.co.uk/London/issue/26843/page/2157',
  },
  tna_rail532_50_nsr_plans_index_1909: {
    id: 'tna_rail532_50_nsr_plans_index_1909',
    label:
      "The National Archives, Kew — RAIL 532/50 (C1843447, 1909 Jan): Index of plans of NS's railways and canals: with opening dates",
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/50 (C1843447, 1909 Jan)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843447',
  },
  tna_rail532_67_nsr_register_clerks_traffic_1847_1922: {
    id: 'tna_rail532_67_nsr_register_clerks_traffic_1847_1922',
    label:
      'The National Archives, Kew — RAIL 532/67 (C1843464, 1847–1922): Register: no 1, clerks, station masters and traffic',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/67 (C1843464, 1847–1922)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843464',
  },
  tna_rail532_26_nsr_directors_reports_1847_1868: {
    id: 'tna_rail532_26_nsr_directors_reports_1847_1868',
    label:
      'The National Archives, Kew — RAIL 532/26 (C1843423, 1847–1868): Reports to directors and returns to Board of Trade',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/26 (C1843423, 1847–1868)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843423',
  },
  he_har_4638_caldon_canal_ca_2026: {
    id: 'he_har_4638_caldon_canal_ca_2026',
    label:
      'Historic England Heritage at Risk Register 2026 — Caldon Canal, Stoke-on-Trent (Conservation Area List Entry 7527, HAR 4638; Very bad / Improving / Priority E)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'Historic England HAR 4638 (Conservation Area List_Entry 7527, 2026)',
    url: 'https://historicengland.org.uk/advice/heritage-at-risk/search-register/list-entry/4638',
  },
  tna_rg13_2598_burslem_milton_1901: {
    id: 'tna_rg13_2598_burslem_milton_1901',
    label:
      'The National Archives, Kew — RG 13/2598 (C10981336, 1901): 1901 Census — Registration Sub-District: Burslem; Civil Parish: Burslem (part), Milton',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 13/2598 (C10981336, 1901)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10981336',
  },
  tna_rg78_1021_burslem_milton_1911: {
    id: 'tna_rg78_1021_burslem_milton_1911',
    label:
      'The National Archives, Kew — RG 78/1021 (C11337845, 1911): 1911 Census Enumerator Summary Books — Registration Sub-District: Burslem (RD 360 RS 3); Civil Parish: Burslem (part), Milton (part)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 78/1021 (C11337845, 1911)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C11337845',
  },
  tna_rg15_12641_milton_1921: {
    id: 'tna_rg15_12641_milton_1921',
    label:
      'The National Archives, Kew — RG 15/12641 (C17521539, 1921): 1921 Census — Registration Sub-District: Burslem; Civil Parish: Milton (part)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 15/12641 (C17521539, 1921)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17521539',
  },
  tna_rg15_12642_milton_1921: {
    id: 'tna_rg15_12642_milton_1921',
    label:
      'The National Archives, Kew — RG 15/12642 (C17521540, 1921): 1921 Census — Registration Sub-District: Burslem; Civil Parish: Milton (part)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RG 15/12642 (C17521540, 1921)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C17521540',
  },
  tna_os31_2685_milton_hanley_burslem_1887_1899: {
    id: 'tna_os31_2685_milton_hanley_burslem_1887_1899',
    label:
      'The National Archives, Kew — OS 31/2685 (C3606573, 1887; 1899): Ordnance Survey Boundary Remark Book — Burslem MB & PH; Hanley CB & PH; Milton PH; Smallthorne UD & PH; Wolstanton PH',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA OS 31/2685 (C3606573, 1887; 1899)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3606573',
  },
  tna_c15_53_m76_meigh_v_leak_1853: {
    id: 'tna_c15_53_m76_meigh_v_leak_1853',
    label:
      'The National Archives, Kew — C 15/53/M76 (C7946028, 1853): Chancery Pleadings — Meigh v Leak (Plaintiff: Job Meigh; Defendant: William Leak; Staffordshire)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 15/53/M76 (C7946028, 1853)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7946028',
  },
  tna_bt43_66_100816_charles_meigh_design_1855: {
    id: 'tna_bt43_66_100816_charles_meigh_design_1855',
    label:
      'The National Archives, Kew — BT 43/66/100816 (C13177073, 24 Jul 1855): Registered Design 100816 — Proprietor: Charles Meigh and Son, Hanley, Staffordshire Potteries (travelling service)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/66/100816 (C13177073, 24 Jul 1855)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C13177073',
  },
  tna_ho198_62_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_62_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/62 (C4285225): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/62 (TNA Discovery C4285225)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285225',
  },
  tna_ho198_63_bomb_census_stoke_1942: {
    id: 'tna_ho198_63_bomb_census_stoke_1942',
    label:
      'The National Archives, Kew — HO 198/63 (C4285226): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (23/24 August 1942 raid context alongside HO 192/944; uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/63 (TNA Discovery C4285226)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285226',
  },
  tna_ho198_96_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_96_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/96 (C4285259): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/96 (TNA Discovery C4285259)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285259',
  },
  tna_ho198_224_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_224_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/224 (C4285387): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/224 (TNA Discovery C4285387)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285387',
  },
  tna_ho198_236_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_236_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/236 (C4285399): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/236 (TNA Discovery C4285399)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285399',
  },
  tna_ho198_243_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_243_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/243 (C4285406): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/243 (TNA Discovery C4285406)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285406',
  },
  tna_ho198_247_bomb_census_stoke_1940_1945: {
    id: 'tna_ho198_247_bomb_census_stoke_1940_1945',
    label:
      'The National Archives, Kew — HO 198/247 (C4285410): Ministry of Home Security Bomb Census, Region 9 (Midland) / Stoke-on-Trent wartime air-raid record (uninspected Kew catalogue lead)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 198/247 (TNA Discovery C4285410)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4285410',
  },
  // Track A: Milton Station, Fenton Manor & Biddulph Valley / Leek Branch / Loop Line Railways (30 TNA, Parliamentary Archives, UK Legislation & Hansard records)
  tna_mt6_28_49_nsr_biddulph_branch_1863: {
    id: 'tna_mt6_28_49_nsr_biddulph_branch_1863',
    label:
      'The National Archives, Kew — MT 6/28/49 (1863, Top File No: 2837): North Staffordshire Railway, Biddulph branch — pre-opening Board of Trade Railway Department inspection file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/28/49 (TNA Discovery C1029536)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029536',
  },
  tna_mt6_28_64_nsr_biddulph_branch_1863: {
    id: 'tna_mt6_28_64_nsr_biddulph_branch_1863',
    label:
      'The National Archives, Kew — MT 6/28/64 (1863, Top File No: 2911): North Staffordshire Railway, Biddulph branch — follow-up Board of Trade Railway Department inspection file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/28/64 (TNA Discovery C1029551)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1029551',
  },
  tna_mt6_108_6_nsr_wall_grange_station_1873: {
    id: 'tna_mt6_108_6_nsr_wall_grange_station_1873',
    label:
      'The National Archives, Kew — MT 6/108/6 (1873, Top File No: R. 6342): North Staffordshire Railway, Wall Grange Station — Board of Trade inspection file on the Milton–Leek branch',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/108/6 (TNA Discovery C1030641)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1030641',
  },
  tna_mt6_109_6_nsr_potteries_loop_line_1873: {
    id: 'tna_mt6_109_6_nsr_potteries_loop_line_1873',
    label:
      'The National Archives, Kew — MT 6/109/6 (1873, Top File No: R. 7072): North Staffordshire Railway, Potteries Loop Line — Board of Trade opening and signalling inspection file through Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/109/6 (TNA Discovery C1030660)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1030660',
  },
  tna_mt6_109_21_nsr_potteries_loop_line_ext_1873: {
    id: 'tna_mt6_109_21_nsr_potteries_loop_line_ext_1873',
    label:
      'The National Archives, Kew — MT 6/109/21 (1873, Top File No: R. 7757): North Staffordshire Railway, Potteries Loop Line — statutory extension-of-time file during completion',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/109/21 (TNA Discovery C1030675)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1030675',
  },
  tna_mt6_500_1_nsr_fenton_manor_1889: {
    id: 'tna_mt6_500_1_nsr_fenton_manor_1889',
    label:
      'The National Archives, Kew — MT 6/500/1 (1889, Top File No: R14398): North Staffordshire Railway, Fenton Manor Station — Board of Trade Railway Department inspection file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/500/1 (TNA Discovery C1036242)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1036242',
  },
  tna_mt6_730_1_nsr_ford_green_station_1895: {
    id: 'tna_mt6_730_1_nsr_ford_green_station_1895',
    label:
      'The National Archives, Kew — MT 6/730/1 (1895–1896, Top File No: R 1321): North Staffordshire Railway, Ford Green (& Smallthorne) Station — Board of Trade inspection file on the Biddulph Valley line',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/730/1 (TNA Discovery C1039070)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1039070',
  },
  tna_mt6_735_13_nsr_hanley_1896: {
    id: 'tna_mt6_735_13_nsr_hanley_1896',
    label:
      'The National Archives, Kew — MT 6/735/13 (1896, Top File No: R 4210): North Staffordshire Railway, Hanley Station and Potteries Loop Line works — Board of Trade inspection file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/735/13 (TNA Discovery C1039131)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1039131',
  },
  tna_mt6_1063_15_nsr_fenton_level_crossing_1897: {
    id: 'tna_mt6_1063_15_nsr_fenton_level_crossing_1897',
    label:
      'The National Archives, Kew — MT 6/1063/15 (1897–1902, Top File No: R 3974): North Staffordshire Railway, Fenton Level Crossing — Board of Trade safety and signalling file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1063/15 (TNA Discovery C1042220)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1042220',
  },
  tna_mt6_1035_4_nsr_cheddleton_junction_1901: {
    id: 'tna_mt6_1035_4_nsr_cheddleton_junction_1901',
    label:
      'The National Archives, Kew — MT 6/1035/4 (1901, Top File No: R 15218): North Staffordshire Railway, Cheddleton Junction — Board of Trade signalling inspection at the Leek Branch / Churnet Valley junction',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1035/4 (TNA Discovery C1041984)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041984',
  },
  tna_mt6_1425_12_nsr_fenton_1905: {
    id: 'tna_mt6_1425_12_nsr_fenton_1905',
    label:
      'The National Archives, Kew — MT 6/1425/12 (1905, Top File No: R14489): North Staffordshire Railway, Fenton — Edwardian Board of Trade Railway Department inspection file',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1425/12 (TNA Discovery C1044738)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1044738',
  },
  tna_mt6_1701_16_nsr_endon_station_1908: {
    id: 'tna_mt6_1701_16_nsr_endon_station_1908',
    label:
      'The National Archives, Kew — MT 6/1701/16 (1908, Top File No: R5656): North Staffordshire Railway, Endon Station — Board of Trade inspection file on the Milton–Leek branch',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1701/16 (TNA Discovery C1046465)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1046465',
  },
  tna_mt6_1958_8_nsr_endon_leek_brook_1910: {
    id: 'tna_mt6_1958_8_nsr_endon_leek_brook_1910',
    label:
      'The National Archives, Kew — MT 6/1958/8 (1910–1911, Top File No: R2055): North Staffordshire Railway, Endon to Leek Brook Junction — Board of Trade inspection of the Leek branch section',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1958/8 (TNA Discovery C1048095)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1048095',
  },
  tna_mt6_2294_7_nsr_leek_brook_east_junction_1914: {
    id: 'tna_mt6_2294_7_nsr_leek_brook_east_junction_1914',
    label:
      'The National Archives, Kew — MT 6/2294/7 (1914, Top File No: R8212): North Staffordshire Railway, Leek Brook East Junction — Board of Trade inspection where the Leek branch met the Churnet Valley line',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/2294/7 (TNA Discovery C1050300)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1050300',
  },
  tna_rail532_31_nsr_contract_plans_1864: {
    id: 'tna_rail532_31_nsr_contract_plans_1864',
    label:
      'The National Archives, Kew — RAIL 532/31 (Feb 1864): North Staffordshire Railway contract plans for the Tunstall and Leek lines, signed by Charles Cheffins',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/31 (TNA Discovery C1843428)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1843428',
  },
  pa_yhl_po_pb_3_plan1865_n17_loop_line: {
    id: 'pa_yhl_po_pb_3_plan1865_n17_loop_line',
    label:
      'Parliamentary Archives (via TNA Discovery) — YHL/PO/PB/3/plan1865/N17 (1865): North Staffordshire Railway — Potteries Loop Line deposited plan, section, book of reference, map, and estimate',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1865/N17',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/33daac4f-82f4-41ed-888c-646a04482701',
  },
  pa_yhl_po_pb_1_1865_loop_line_act: {
    id: 'pa_yhl_po_pb_1_1865_loop_line_act',
    label:
      'Parliamentary Archives (via TNA Discovery) — YHL/PO/PB/1/1865/28and29V1n471 (1865): Original Local Act, 28 & 29 Vict. c. cccxxxix, authorizing the North Staffordshire Railway Potteries Loop Line',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1865/28and29V1n471',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/01934a54-e05a-4ceb-bc68-75827f52ed25',
  },
  tna_rail1053_61_238_cheddleton_accident_1872: {
    id: 'tna_rail1053_61_238_cheddleton_accident_1872',
    label:
      'The National Archives, Kew — RAIL 1053/61/238 (1872): Board of Trade Railway Inspectorate report on the accident at Cheddleton Junction on 14 August 1872 (pp. 286–287)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 1053/61/238 (TNA Discovery C10277422)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10277422',
  },
  tna_rail532_188_pinnox_coal_workings_1873: {
    id: 'tna_rail532_188_pinnox_coal_workings_1873',
    label:
      'The National Archives, Kew — RAIL 532/188 (Dec 1873): Plan showing Chatterley Company underground coal workings beneath the Potteries Loop Line at Pinnox Colliery',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/188 (TNA Discovery C6091279)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6091279',
  },
  tna_rail532_145_fenton_sewers_agreement_1884: {
    id: 'tna_rail532_145_fenton_sewers_agreement_1884',
    label:
      'The National Archives, Kew — RAIL 532/145 (Nov 1884): Agreement between the North Staffordshire Railway Company and Fenton Local Board for building over sewers along the Fenton corridor',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/145 (TNA Discovery C6091236)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6091236',
  },
  tna_rail532_150_railway_tavern_hanley_1887: {
    id: 'tna_rail532_150_railway_tavern_hanley_1887',
    label:
      'The National Archives, Kew — RAIL 532/150 (Oct 1887): Lease from North Staffordshire Railway Company to Northampton Brewery Co Ltd of the Railway Tavern, Mill Street, Hanley, for seven years',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/150 (TNA Discovery C6091241)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6091241',
  },
  tna_an155_369_etruria_hanley_york_street_1969: {
    id: 'tna_an155_369_etruria_hanley_york_street_1969',
    label:
      'The National Archives, Kew — AN 155/369 (1969): British Railways Board post-closure line file for Etruria – Hanley York Street (final freight and line closure record for Hanley)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AN 155/369 (TNA Discovery C6000339)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C6000339',
  },
  tna_an169_686_potteries_loop_line_sale_1970: {
    id: 'tna_an169_686_potteries_loop_line_sale_1970',
    label:
      'The National Archives, Kew — AN 169/686 (1970–1972): British Railways Board property disposal file for the Potteries Loop Line (Tunstall and Newfields Branches), sale to City of Stoke-on-Trent, with plans',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AN 169/686 (TNA Discovery C10880064)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C10880064',
  },
  ukla_1863_c158_nsr_additional_powers: {
    id: 'ukla_1863_c158_nsr_additional_powers',
    label:
      'UK Legislation — 26 & 27 Vict. c. 158 (1863): North Staffordshire Railway (Additional Powers) Act 1863',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '26 & 27 Vict. c. 158 (1863)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/26-27/158',
  },
  ukla_1864_c232_nsr_tunstall_line: {
    id: 'ukla_1864_c232_nsr_tunstall_line',
    label:
      'UK Legislation — 27 & 28 Vict. c. 232 (1864): North Staffordshire Railway (Tunstall Line) Act 1864',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '27 & 28 Vict. c. 232 (1864)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/27-28/232',
  },
  ukla_1864_c308_nsr_new_works: {
    id: 'ukla_1864_c308_nsr_new_works',
    label:
      'UK Legislation — 27 & 28 Vict. c. 308 (1864): North Staffordshire Railway (New Works) Act 1864',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '27 & 28 Vict. c. 308 (1864)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/27-28/308',
  },
  ukla_1864_c309_nsr_branches: {
    id: 'ukla_1864_c309_nsr_branches',
    label:
      'UK Legislation — 27 & 28 Vict. c. 309 (1864): North Staffordshire Railway Branches Act 1864',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '27 & 28 Vict. c. 309 (1864)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/27-28/309',
  },
  hansard_1959_05_13_branch_lines_staffordshire: {
    id: 'hansard_1959_05_13_branch_lines_staffordshire',
    label:
      'UK Parliament Hansard — HC Deb 13 May 1959 (Branch Lines, Staffordshire): Harold Davies MP challenges the Minister of Transport on branch-line closures isolating Leek from Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 May 1959 (Branch Lines, Staffordshire)',
    url: 'https://hansard.parliament.uk/Commons/1959-05-13/debates/00613c46-bdbf-4b4f-abe8-e887c4136831/debate',
  },
  hansard_1964_02_12_leek_stoke_line_closure: {
    id: 'hansard_1964_02_12_leek_stoke_line_closure',
    label:
      'UK Parliament Hansard — HC Deb 12 February 1964 (Leek—Stoke-On-Trent Line (Closure)): Harold Davies MP questions savings and social-cost estimates for the 1956 passenger closure via Milton, Bucknall & Northwood, and Fenton Manor',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 Feb 1964 (Leek—Stoke-On-Trent Line Closure)',
    url: 'https://hansard.parliament.uk/Commons/1964-02-12/debates/277a8731-6115-4b1e-9ea4-ab9972d21f1f/debate',
  },
  hansard_1964_07_01_north_staffs_stations_modernisation: {
    id: 'hansard_1964_07_01_north_staffs_stations_modernisation',
    label:
      'UK Parliament Hansard — HC Deb 1 July 1964 (Stations, North Staffordshire (Modernisation)): Ellis Smith MP questions Ernest Marples on £1.75 million electrification, platform lengthening, and signalling works',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 1 Jul 1964 (Stations, North Staffordshire Modernisation)',
    url: 'https://hansard.parliament.uk/Commons/1964-07-01/debates/c3e96436-caf7-4b60-b9cb-5874518e8136/debate',
  },
  // Track B: Corridor Trams, Potteries Electric Traction & PMT Omnibuses (24 TNA, Parliamentary Archives, UK Legislation & Hansard records)
  tna_bt31_30923_12663_nst_co_ltd_1878: {
    id: 'tna_bt31_30923_12663_nst_co_ltd_1878',
    label:
      'The National Archives, Kew — BT 31/30923/12663 (1878–[1948]): Company No. 12663, North Staffordshire Tramways Company Limited (incorporated 1878; dissolved 1933–1948)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/30923/12663 (TNA Discovery C5009842)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5009842',
  },
  tna_mt6_306_1_nst_stoke_longton_1879: {
    id: 'tna_mt6_306_1_nst_stoke_longton_1879',
    label:
      'The National Archives, Kew — MT 6/306/1 (1879–1882, Top File R 4091): Board of Trade Railway Department inspection and opening file for North Staffordshire Tramways, Stoke to Longton',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/306/1 (TNA Discovery C1033695)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1033695',
  },
  tna_mt6_285_7_nst_byelaws_1881: {
    id: 'tna_mt6_285_7_nst_byelaws_1881',
    label:
      'The National Archives, Kew — MT 6/285/7 (1881, Top File R 8938): Board of Trade Railway Department file for North Staffordshire Tramways Bye-laws',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/285/7 (TNA Discovery C1033488)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1033488',
  },
  tna_mt6_882_9_nst_steam_electric_1886: {
    id: 'tna_mt6_882_9_nst_steam_electric_1886',
    label:
      'The National Archives, Kew — MT 6/882/9 (1886–1899, Top File R 7270): Board of Trade Railway Department correspondence and inspections for the North Staffordshire Tramways steam-to-electric transition',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/882/9 (TNA Discovery C1040656)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1040656',
  },
  tna_mt6_899_4_pet_extension_time_1897: {
    id: 'tna_mt6_899_4_pet_extension_time_1897',
    label:
      'The National Archives, Kew — MT 6/899/4 (1897–1899, Top File R 11241): Board of Trade Railway Department file for Potteries Extension Tramways extension of time',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/899/4 (TNA Discovery C1040819)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1040819',
  },
  tna_mt6_915_6_pet_byelaws_1899: {
    id: 'tna_mt6_915_6_pet_byelaws_1899',
    label:
      'The National Archives, Kew — MT 6/915/6 (1899, Top File R 14296): Board of Trade Railway Department file for Potteries Extension Tramways Byelaws',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/915/6 (TNA Discovery C1040928)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1040928',
  },
  tna_mt6_932_2_pet_electrification_1899: {
    id: 'tna_mt6_932_2_pet_electrification_1899',
    label:
      'The National Archives, Kew — MT 6/932/2 (1899–1900, Top File R 2001): Board of Trade Railway Department inspection and electrification file for Potteries Extension Tramways',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/932/2 (TNA Discovery C1041080)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041080',
  },
  tna_mt6_1009_11_pet_construction_1896: {
    id: 'tna_mt6_1009_11_pet_construction_1896',
    label:
      'The National Archives, Kew — MT 6/1009/11 (1896–1901, Top File 7756): Board of Trade Railway Department construction and opening file for Potteries Extension Tramways',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1009/11 (TNA Discovery C1041738)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1041738',
  },
  tna_mt6_1158_pet_consolidated_working_1897: {
    id: 'tna_mt6_1158_pet_consolidated_working_1897',
    label:
      'The National Archives, Kew — MT 6/1158 (1897–1903, Top File R 5383): Board of Trade Railway Department consolidated working file for Potteries Extension Tramways',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1158 (TNA Discovery C1042901)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1042901',
  },
  tna_mt6_1423_4_pet_tunstall_extension_1905: {
    id: 'tna_mt6_1423_4_pet_tunstall_extension_1905',
    label:
      'The National Archives, Kew — MT 6/1423/4 (1905, Top File R 14078): Board of Trade Railway Department file for Potteries Extension Tramways, Tunstall extension',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1423/4 (TNA Discovery C1044709)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1044709',
  },
  tna_mt6_1455_2_potteries_light_railway_regs_1906: {
    id: 'tna_mt6_1455_2_potteries_light_railway_regs_1906',
    label:
      'The National Archives, Kew — MT 6/1455/2 (1906, Top File R 3283): Board of Trade Railway Department file for Potteries and District Light Railway regulations',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1455/2 (TNA Discovery C1044937)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1044937',
  },
  tna_mt6_1856_potteries_ns_light_railway_1897: {
    id: 'tna_mt6_1856_potteries_ns_light_railway_1897',
    label:
      'The National Archives, Kew — MT 6/1856 (1897–1909, Top File R 13082): Board of Trade Railway Department file for Potteries and North Staffordshire Light Railway',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1856 (TNA Discovery C1047377)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1047377',
  },
  tna_an13_864_stoke_omnibus_group_1950: {
    id: 'tna_an13_864_stoke_omnibus_group_1950',
    label:
      'The National Archives, Kew — AN 13/864 (Feb 1950–Feb 1954): British Transport Commission / British Railways file for Stoke-on-Trent Omnibus Group, including agreement with the Potteries Group',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AN 13/864 (TNA Discovery C5956323)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5956323',
  },
  tna_bd23_111_pmt_ltd_1959: {
    id: 'tna_bd23_111_pmt_ltd_1959',
    label:
      'The National Archives, Kew — BD 23/111 (1959–1960): Ministry of Transport / Welsh Office file for The Potteries Motor Traction Company Limited',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BD 23/111 (TNA Discovery C472587)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C472587',
  },
  pa_yhl_po_pb_3_plan1880_n6_nst_order: {
    id: 'pa_yhl_po_pb_3_plan1880_n6_nst_order',
    label:
      'Parliamentary Archives (via TNA Discovery) — YHL/PO/PB/3/plan1880/N6 (1880): Deposited parliamentary plan for North Staffordshire Tramways (Provisional Order), Session 1880',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1880/N6',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/769216ee-bee4-48aa-b477-4ebb38924471',
  },
  pa_yhl_po_pb_3_plan1896_p10_pet_order: {
    id: 'pa_yhl_po_pb_3_plan1896_p10_pet_order',
    label:
      'Parliamentary Archives (via TNA Discovery) — YHL/PO/PB/3/plan1896/P10 (1896): Deposited parliamentary plan for Potteries Extension Tramways (Provisional Order), Session 1896',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1896/P10',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/aaf33c66-e6ba-4156-9800-8a07ac2b4664',
  },
  ukla_1879_c193_tramways_orders_confirmation: {
    id: 'ukla_1879_c193_tramways_orders_confirmation',
    label:
      'UK Legislation — 42 & 43 Vict. c. cxciii (1879): Tramways Orders Confirmation Act 1879 (Stoke-upon-Trent, Fenton, Longton, and District Tramways Order 1879)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '42 & 43 Vict. c. cxciii (1879)',
    url: 'https://www.legislation.gov.uk/ukla/1879/193',
  },
  ukla_1880_c173_tramways_orders_confirmation: {
    id: 'ukla_1880_c173_tramways_orders_confirmation',
    label:
      'UK Legislation — 43 & 44 Vict. c. clxxiii (1880): Tramways Orders Confirmation (No. 2) Act 1880 (North Staffordshire Tramways Order 1880)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '43 & 44 Vict. c. clxxiii (1880)',
    url: 'https://www.legislation.gov.uk/ukla/1880/173',
  },
  ukla_1881_c105_tramways_orders_confirmation: {
    id: 'ukla_1881_c105_tramways_orders_confirmation',
    label:
      'UK Legislation — 44 & 45 Vict. c. cv (1881): Tramways Orders Confirmation (No. 1) Act 1881 (North Staffordshire Tramways Extensions Order 1881)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '44 & 45 Vict. c. cv (1881)',
    url: 'https://www.legislation.gov.uk/ukla/1881/105',
  },
  ukla_1882_c138_tramways_orders_confirmation: {
    id: 'ukla_1882_c138_tramways_orders_confirmation',
    label:
      'UK Legislation — 45 & 46 Vict. c. cxxxviii (1882): Tramways Orders Confirmation (No. 1) Act 1882 (mechanical traction and time extensions)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '45 & 46 Vict. c. cxxxviii (1882)',
    url: 'https://www.legislation.gov.uk/ukla/1882/138',
  },
  ukla_1896_c166_tramways_orders_confirmation: {
    id: 'ukla_1896_c166_tramways_orders_confirmation',
    label:
      'UK Legislation — 59 & 60 Vict. c. clxvi (1896): Tramways Orders Confirmation (No. 2) Act 1896 (Potteries Extension Tramways Order 1896)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '59 & 60 Vict. c. clxvi (1896)',
    url: 'https://www.legislation.gov.uk/ukla/1896/166',
  },
  hansard_1935_12_11_omnibus_fares_stoke: {
    id: 'hansard_1935_12_11_omnibus_fares_stoke',
    label:
      'UK Parliament Hansard — HC Deb 11 December 1935 (Omnibus Fares, Stoke-on-Trent): Andrew MacLaren MP presses Minister of Transport Leslie Hore-Belisha under Section 81 of the Road Traffic Act 1930',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 11 Dec 1935 (Omnibus Fares, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/Commons/1935-12-11/debates/5f2e7cc0-e7fe-43de-9a57-35468bf7e4bf/debate',
  },
  hansard_1936_02_12_omnibus_fares_stoke: {
    id: 'hansard_1936_02_12_omnibus_fares_stoke',
    label:
      'UK Parliament Hansard — HC Deb 12 February 1936 (Omnibus Fares, Stoke-on-Trent): Ellis Smith MP and Col. Josiah Wedgwood MP challenge refusal of Stoke-on-Trent and Newcastle joint application for reduced bus fares',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 Feb 1936 (Omnibus Fares, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/Commons/1936-02-12/debates/9f251b37-7f86-4bed-aa7b-53f7dc8409da/debate',
  },
  hansard_1936_02_19_omnibus_fares_stoke: {
    id: 'hansard_1936_02_19_omnibus_fares_stoke',
    label:
      'UK Parliament Hansard — HC Deb 19 February 1936 (Omnibus Fares, Stoke-on-Trent): Arthur Hollins MP cites the 1933 fare appeal; Hore-Belisha confirms Sir Henry Wynne declined to inspect company books under s. 20 of the Ministry of Transport Act 1919',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 Feb 1936 (Omnibus Fares, Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/Commons/1936-02-19/debates/1b81f84b-a9b0-406c-9079-a0b8fcfa9bb0/debate',
  },
  hansard_1954_03_03_vol524_leek_road: {
    id: 'hansard_1954_03_03_vol524_leek_road',
    label:
      'UK Parliament Hansard — HC Deb 3 March 1954, vol. 524, c93W (Leek Road, Stoke-on-Trent): Written answer reporting 314 casualties over 20 years from the lime kiln to Milton Cross Roads (10 fatal, 56 serious, 248 slight), with widening delayed 20 years by war and financial stringency (separate from the 22 July 1959 return)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 3 Mar 1954, vol. 524, c93W',
    url: 'https://api.parliament.uk/historic-hansard/written_answers/1954/mar/03/leek-road-stoke-on-trent',
  },
  hansard_1953_07_31_vol518_mining_subsidence: {
    id: 'hansard_1953_07_31_vol518_mining_subsidence',
    label:
      'UK Parliament Hansard — HC Deb 31 July 1953, vol. 518, cc1694–1714 (Mining Subsidence): City-level corridor context recording Ellis Smith’s "Stoke-under-Trent" warning, subsidence effects on the River Trent, sewers, and brooks, £36,000/yr Corporation sewer maintenance, £100/house concrete rafts, Mossfield seams, Eastern Valley sewer £4,000 repair, and Joynson-Hicks’s £1.2m NCB / £600k Government 1950 Act figures',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 Jul 1953, vol. 518, cc1694–1714',
    url: 'https://api.parliament.uk/historic-hansard/commons/1953/jul/31/mining-subsidence',
  },
  // Corridor Catholic Parishes & Anglican Mission Churches (30 net-new verified primary records, 1837–2024)
  lg_1837_19562_p3081_st_peter_cobridge: {
    id: 'lg_1837_19562_p3081_st_peter_cobridge',
    label:
      'The London Gazette — Issue 19562, p. 3081 (24 Nov 1837): St Peter’s Roman Catholic Chapel, Cobridge (Burslem), registered for solemnizing marriages under the Marriage Act 1836',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 19562, p. 3081',
    url: 'https://www.thegazette.co.uk/London/issue/19562/page/3081',
  },
  lg_1845_20435_p205_christ_church_cobridge: {
    id: 'lg_1845_20435_p205_christ_church_cobridge',
    label:
      'The London Gazette — Issue 20435, p. 205 (24 Jan 1845): Order in Council assigning a chapelry district to Christ Church, Cobridge (and St Paul, Burslem), Diocese of Lichfield',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 20435, p. 205',
    url: 'https://www.thegazette.co.uk/London/issue/20435/page/205',
  },
  lg_1861_22556_p4063_christ_church_fenton: {
    id: 'lg_1861_22556_p4063_christ_church_fenton',
    label:
      'The London Gazette — Issue 22556, p. 4063 (15 Oct 1861): Order in Council concerning the Perpetual Curacy of Christ Church, Fenton, Staffordshire',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 22556, p. 4063',
    url: 'https://www.thegazette.co.uk/London/issue/22556/page/4063',
  },
  lg_1861_22576_p5378_st_mary_st_patrick_hanley: {
    id: 'lg_1861_22576_p5378_st_mary_st_patrick_hanley',
    label:
      'The London Gazette — Issue 22576, p. 5378 (13 Dec 1861): Marriage Act registration of St Mary’s & St Patrick’s Catholic Chapel School, Foundry Lane, Hanley (precursor to Sacred Heart)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 22576, p. 5378',
    url: 'https://www.thegazette.co.uk/London/issue/22576/page/5378',
  },
  lg_1874_24116_p3675_christ_church_cobridge_grant: {
    id: 'lg_1874_24116_p3675_christ_church_cobridge_grant',
    label:
      'The London Gazette — Issue 24116, p. 3675 (24 Jul 1874): Ecclesiastical Commissioners endowment grant to the vicarage of Christ Church, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24116, p. 3675',
    url: 'https://www.thegazette.co.uk/London/issue/24116/page/3675',
  },
  ia_1876_catholic_directory_cobridge_hanley: {
    id: 'ia_1876_catholic_directory_cobridge_hanley',
    label:
      'Internet Archive — The Catholic Directory, Ecclesiastical Register, and Almanac for 1876: St Peter’s, Cobridge (founded 1780 or 1781, Rev. P. J. Hendren M.R.) and Our Blessed Lady and St Patrick, Hanley (1860, Rev. William Molloy)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: '1876catholicdire00cathuoft',
    url: 'https://archive.org/details/1876catholicdire00cathuoft',
  },
  lg_1886_25618_p4072_christ_church_fenton_dissever: {
    id: 'lg_1886_25618_p4072_christ_church_fenton_dissever',
    label:
      'The London Gazette — Issue 25618, p. 4072 (20 Aug 1886): Order in Council dissevering territory from the new parish of Christ Church, Fenton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 25618, p. 4072',
    url: 'https://www.thegazette.co.uk/London/issue/25618/page/4072',
  },
  lg_1891_26125_p281_hanley_district_chapelry: {
    id: 'lg_1891_26125_p281_hanley_district_chapelry',
    label:
      'The London Gazette — Issue 26125, p. 281 (16 Jan 1891): Order in Council assigning a district chapelry to a consecrated church at Hanley in the parish of Stoke-upon-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26125, p. 281',
    url: 'https://www.thegazette.co.uk/London/issue/26125/page/281',
  },
  lg_1891_26217_p5597_sacred_heart_substitutes_foundry: {
    id: 'lg_1891_26217_p5597_sacred_heart_substitutes_foundry',
    label:
      'The London Gazette — Issue 26217, p. 5597 (27 Oct 1891): Notice by Superintendent Registrar C. Daniel substituting Sacred Heart, Jasper Street, for disused St Mary’s & St Patrick’s Catholic Church School, Lower Foundry Street',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26217, p. 5597',
    url: 'https://www.thegazette.co.uk/London/issue/26217/page/5597',
  },
  lg_1896_26725_p1974_st_jude_hanley_grant: {
    id: 'lg_1896_26725_p1974_st_jude_hanley_grant',
    label:
      'The London Gazette — Issue 26725, p. 1974 (27 Mar 1896): Ecclesiastical Commissioners grant to the benefice of St Jude, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 26725, p. 1974',
    url: 'https://www.thegazette.co.uk/London/issue/26725/page/1974',
  },
  lg_1906_27914_p3477_st_jude_hanley_benefaction: {
    id: 'lg_1906_27914_p3477_st_jude_hanley_benefaction',
    label:
      'The London Gazette — Issue 27914, p. 3477 (18 May 1906): Ecclesiastical Commissioners £700 matching benefaction grant to the benefice of St Jude, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27914, p. 3477',
    url: 'https://www.thegazette.co.uk/London/issue/27914/page/3477',
  },
  lg_1913_28710_p2713_all_saints_hanley_wellington: {
    id: 'lg_1913_28710_p2713_all_saints_hanley_wellington',
    label:
      'The London Gazette — Issue 28710, p. 2713 (15 Apr 1913): Order in Council relating to All Saints, Hanley, within the new parish of Wellington',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28710, p. 2713',
    url: 'https://www.thegazette.co.uk/London/issue/28710/page/2713',
  },
  lg_1915_29047_p720_christ_church_cobridge_stipend: {
    id: 'lg_1915_29047_p720_christ_church_cobridge_stipend',
    label:
      'The London Gazette — Issue 29047, p. 720 (22 Jan 1915): Ecclesiastical Commissioners permanent stipend grant to the vicarage of Christ Church, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 29047, p. 720',
    url: 'https://www.thegazette.co.uk/London/issue/29047/page/720',
  },
  lg_1920_31911_p5731_bucknall_bagnall_deanery: {
    id: 'lg_1920_31911_p5731_bucknall_bagnall_deanery',
    label:
      'The London Gazette — Issue 31911, p. 5731 (21 May 1920): Order in Council transferring the Parish of Bucknall with Bagnall from the Rural Deanery of Stoke-upon-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 31911, p. 5731',
    url: 'https://www.thegazette.co.uk/London/issue/31911/page/5731',
  },
  lg_1921_32360_p4817_fenton_hanley_boundaries: {
    id: 'lg_1921_32360_p4817_fenton_hanley_boundaries',
    label:
      'The London Gazette — Issue 32360, p. 4817 (17 Jun 1921): Order in Council altering parish boundaries among Christ Church Fenton, St John the Baptist Lane End, and St Jude Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 32360, p. 4817',
    url: 'https://www.thegazette.co.uk/London/issue/32360/page/4817',
  },
  lg_1936_34263_p1601_st_peter_grange_st_cobridge: {
    id: 'lg_1936_34263_p1601_st_peter_grange_st_cobridge',
    label:
      'The London Gazette — Issue 34263, p. 1601 (10 Mar 1936): Notice concerning the old 1817 St Peter’s Chapel, Grange Street, Cobridge, preceding the new Waterloo Road church',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 34263, p. 1601',
    url: 'https://www.thegazette.co.uk/London/issue/34263/page/1601',
  },
  lg_1937_34459_p7535_st_peter_waterloo_rd_cobridge: {
    id: 'lg_1937_34459_p7535_st_peter_waterloo_rd_cobridge',
    label:
      'The London Gazette — Issue 34459, p. 7535 (30 Nov 1937): Marriage Act registration of the new St Peter’s Catholic Church, Waterloo Road, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 34459, p. 7535',
    url: 'https://www.thegazette.co.uk/London/issue/34459/page/7535',
  },
  lg_1941_35196_p3510_hanley_hope_union: {
    id: 'lg_1941_35196_p3510_hanley_hope_union',
    label:
      'The London Gazette — Issue 35196, p. 3510 (20 Jun 1941): Order in Council uniting the Benefice of Hope and the Benefice of Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 35196, p. 3510',
    url: 'https://www.thegazette.co.uk/London/issue/35196/page/3510',
  },
  lg_1950_39038_p5027_holy_trinity_hope_hanley: {
    id: 'lg_1950_39038_p5027_holy_trinity_hope_hanley',
    label:
      'The London Gazette — Issue 39038, p. 5027 (10 Oct 1950): Order in Council authorizing pulling down and sale of the site of Holy Trinity, Hope (parish of Hanley with Hope)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 39038, p. 5027',
    url: 'https://www.thegazette.co.uk/London/issue/39038/page/5027',
  },
  lg_1952_39678_p5590_northwood_cobridge_boundary: {
    id: 'lg_1952_39678_p5590_northwood_cobridge_boundary',
    label:
      'The London Gazette — Issue 39678, p. 5590 (24 Oct 1952): Order in Council altering parish boundaries between Northwood and Christ Church, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 39678, p. 5590',
    url: 'https://www.thegazette.co.uk/London/issue/39678/page/5590',
  },
  lg_1956_40706_p822_st_paul_burslem_cobridge: {
    id: 'lg_1956_40706_p822_st_paul_burslem_cobridge',
    label:
      'The London Gazette — Issue 40706, p. 822 (10 Feb 1956): Order in Council relating to the parishes of St Paul, Burslem, and Christ Church, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 40706, p. 822',
    url: 'https://www.thegazette.co.uk/London/issue/40706/page/822',
  },
  bho_1963_vch_staffs_vol8_rc_pp271_276: {
    id: 'bho_1963_vch_staffs_vol8_rc_pp271_276',
    label:
      'British History Online (VCH Staffordshire Vol. 8, 1963, pp. 271–276) — Roman Catholicism in Stoke-on-Trent: 1657 recusants at Bucknall & Cobridge, St Peter’s Cobridge, Sacred Heart Hanley, SS George & Martin Birches Head, and Our Lady & St Benedict Abbey Hulton',
    repository: 'British History Online (VCH Staffordshire Vol. 8)',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffordshire Vol. 8, pp. 271–276',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp271-276',
  },
  bho_1963_vch_staffs_vol8_burslem_churches_pp121_125: {
    id: 'bho_1963_vch_staffs_vol8_burslem_churches_pp121_125',
    label:
      'British History Online (VCH Staffordshire Vol. 8, 1963, pp. 121–125) — Burslem Churches: Christ Church, Cobridge, its 1845 chapelry district spanning Cobridge, Sneyd Green, and Abbey Hulton, and daughter mission churches',
    repository: 'British History Online (VCH Staffordshire Vol. 8)',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffordshire Vol. 8, pp. 121–125',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp121-125',
  },
  lg_1969_44790_p1706_hanley_hope_variation: {
    id: 'lg_1969_44790_p1706_hanley_hope_variation',
    label:
      'The London Gazette — Issue 44790, p. 1706 (14 Feb 1969): Order in Council varying the union of the benefices of Hanley and Hope',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44790, p. 1706',
    url: 'https://www.thegazette.co.uk/London/issue/44790/page/1706',
  },
  lg_1970_45204_p10764_st_michael_fenton_pastoral: {
    id: 'lg_1970_45204_p10764_st_michael_fenton_pastoral',
    label:
      'The London Gazette — Issue 45204, p. 10764 (2 Oct 1970): Pastoral Measure 1968 scheme for St Michael and All Angels, chapel of ease in Christ Church, Fenton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 45204, p. 10764',
    url: 'https://www.thegazette.co.uk/London/issue/45204/page/10764',
  },
  lg_1972_45662_p5228_st_michael_fenton_redundant: {
    id: 'lg_1972_45662_p5228_st_michael_fenton_redundant',
    label:
      'The London Gazette — Issue 45662, p. 5228 (2 May 1972): Pastoral Measure 1968 redundancy and demolition scheme for St Michael and All Angels chapel of ease, Christ Church, Fenton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 45662, p. 5228',
    url: 'https://www.thegazette.co.uk/London/issue/45662/page/5228',
  },
  lg_1976_47054_s14626_hanley_team_ministry: {
    id: 'lg_1976_47054_s14626_hanley_team_ministry',
    label:
      'The London Gazette — Issue 47054, Supplement p. 14626 (29 Oct 1976): Pastoral Measure 1968 scheme uniting 7 corridor parishes (St Matthew Birches Head, Christ Church Cobridge, Etruria, Hanley with Hope, Northwood, Shelton, Wellington) into the Hanley Team Ministry',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 47054, Supplement p. 14626',
    url: 'https://www.thegazette.co.uk/London/issue/47054/supplement/14626',
  },
  hansard_1978_07_13_stoke_schools_pre1914: {
    id: 'hansard_1978_07_13_stoke_schools_pre1914',
    label:
      'UK Parliament Hansard — HC Deb 13 July 1978 (Written Answers: Schools): DES list of Stoke-on-Trent schools still using pre-1900 buildings (Sacred Heart RC, Birches Head RC) and 1900–1914 buildings (Cobridge RC, Abbey Hulton Middle, Sneyd Green Middle, Milton, Fenton Manor)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 July 1978 (Written Answers: Schools)',
    url: 'https://hansard.parliament.uk/commons/1978-07-13/debates/57d2ac8f-c2d8-4953-b298-37191eefb99c/Schools',
  },
  hansard_1989_12_20_st_peter_cobridge_capital: {
    id: 'hansard_1989_12_20_st_peter_cobridge_capital',
    label:
      'UK Parliament Hansard — HC Deb 20 December 1989 (Written Answers: Capital Expenditure): DES Staffordshire LEA £6,375,000 Annual Capital Guideline & £1,068,000 voluntary-aided governors’ allocation naming St Peter’s Roman Catholic, Cobridge',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 20 December 1989 (Written Answers: Capital Expenditure)',
    url: 'https://hansard.parliament.uk/commons/1989-12-20/debates/840b7591-49c0-4cf7-adca-701996003fed/CapitalExpenditure',
  },
  lg_2024_4651432_our_lady_st_michael_cancel: {
    id: 'lg_2024_4651432_our_lady_st_michael_cancel',
    label:
      'The London Gazette — Notice 4651432 (24 Jun 2024): Marriage Acts cancellation notice for Our Lady of Grace, St Michael, Bucknall Old Road, Hanley (former St Michael’s Anglican Mission Church)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Notice 4651432',
    url: 'https://www.thegazette.co.uk/notice/4651432',
  },
  // Corridor Breweries, Malthouses, Bakeries, Abattoirs & Markets (31 net-new verified primary records, 1825–2020; reuses existing ukla_1923_stoke_corporation_act)
  ukla_1825_burslem_markets_act: {
    id: 'ukla_1825_burslem_markets_act',
    label:
      'UK Legislation — 6 Geo. 4 c. cxxxi (1825): Burslem Markets, Lighting and Police Act 1825 establishing statutory market regulation, lighting, and local policing powers for Burslem',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '6 Geo. 4 c. cxxxi (ukla/Geo4/6/131)',
    url: 'https://www.legislation.gov.uk/ukla/Geo4/6/131',
  },
  wellcome_hanley_moh_1895: {
    id: 'wellcome_hanley_moh_1895',
    label:
      'Wellcome Collection (MOH Reports) — Hanley MOH Report 1895: inspection of Hanley bakehouses under Factory & Workshops Act 1895 s.27 prohibiting new underground bakehouses, 120 Food & Drugs samples (8 adulterated), and 273 Margarine Act visits',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b29409986 / z986cudj',
    url: 'https://wellcomecollection.org/works/z986cudj',
  },
  wellcome_burslem_moh_1899: {
    id: 'wellcome_burslem_moh_1899',
    label:
      'Wellcome Collection (MOH Reports) — Burslem MOH Report 1899: periodic inspection of Burslem slaughter-houses, borough bakehouses (noting poor siting), and cowsheds, milk shops, and dairies',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b28966417 / fayfy6qk',
    url: 'https://wellcomecollection.org/works/fayfy6qk',
  },
  wellcome_burslem_moh_1904: {
    id: 'wellcome_burslem_moh_1904',
    label:
      'Wellcome Collection (MOH Reports) — Burslem MOH Report 1904: sanitary enforcement covering 6 dirty bakehouses, 4 dirty milk-shops, and 4 dirty slaughter-houses',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b28966429 / qfehtr8r',
    url: 'https://wellcomecollection.org/works/qfehtr8r',
  },
  wellcome_burslem_moh_1905: {
    id: 'wellcome_burslem_moh_1905',
    label:
      'Wellcome Collection (MOH Reports) — Burslem MOH Report 1905: 4 dirty bakehouses, 3 dirty slaughter-houses, and contested underground bakehouse certificate refusal appealed to Stipendiary Magistrate',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b28966430 / d8kgfssn',
    url: 'https://wellcomecollection.org/works/d8kgfssn',
  },
  wellcome_hanley_moh_1909: {
    id: 'wellcome_hanley_moh_1909',
    label:
      'Wellcome Collection (MOH Reports) — Hanley MOH Report 1909: final pre-federation food inventory recording Public Abattoirs (5 slaughter-houses), 17 private slaughter-houses, 49 bakehouses (5 with machinery, 0 cellar bakehouses), and 124 Food & Drugs samples',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b2941006x / u7whxrps',
    url: 'https://wellcomecollection.org/works/u7whxrps',
  },
  wellcome_stoke_moh_1914: {
    id: 'wellcome_stoke_moh_1914',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1914: wartime bakehouse inspections, Food & Drugs sampling, dairies and milkshops oversight, slaughterhouse inspections, and meat and fruit seizures',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139326 / cjx3ajjw',
    url: 'https://wellcomecollection.org/works/cjx3ajjw',
  },
  wellcome_stoke_moh_1919: {
    id: 'wellcome_stoke_moh_1919',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1919: post-war warning that Public Abattoirs are inadequate and private slaughter-houses should be abolished, plus gut-scraping premises and bakehouse inspections by Inspector Hulme',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139363 / b3jnyhmm',
    url: 'https://wellcomecollection.org/works/b3jnyhmm',
  },
  wellcome_stoke_moh_1932: {
    id: 'wellcome_stoke_moh_1932',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1932: upgraded machinery at Hanley Public Abattoir, 8 tripe-boiling establishments, Mollart Street Skin Yard in Hanley, and 348 inspected shops and bakehouses',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139430 / drbj39wn',
    url: 'https://wellcomecollection.org/works/drbj39wn',
  },
  wellcome_stoke_moh_1935: {
    id: 'wellcome_stoke_moh_1935',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1935: full 48-slaughterhouse district breakdown recording 2 in Bucknall (1 registered, 1 licensed), 10 in Hanley, and 8 in Burslem, alongside 381 inspected shops and bakehouses',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139466 / fffjtftt',
    url: 'https://wellcomecollection.org/works/fffjtftt',
  },
  wellcome_stoke_moh_1947: {
    id: 'wellcome_stoke_moh_1947',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1947: post-war meat control at the Public Abattoir (92,264 animals plus 945 outside carcases inspected), 179 bakehouse visits, and delayed premises repairs',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139582 / ev7qtcdq',
    url: 'https://wellcomecollection.org/works/ev7qtcdq',
  },
  wellcome_stoke_moh_1957: {
    id: 'wellcome_stoke_moh_1957',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1957: Hanley Public Abattoir, 7 private licensed slaughterhouses, and 1 bacon-pig slaughterhouse examining 51,282 animal units with 178 tons of meat and offal condemned',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139685 / bc37gm97',
    url: 'https://wellcomecollection.org/works/bc37gm97',
  },
  wellcome_stoke_moh_1960: {
    id: 'wellcome_stoke_moh_1960',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1960: Food Hygiene prosecutions (dirty bakehouses; selling washing soda as pure cane sugar) and new meat staining and sterilising regulations',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139715 / b7mfagu4',
    url: 'https://wellcomecollection.org/works/b7mfagu4',
  },
  wellcome_stoke_moh_1966: {
    id: 'wellcome_stoke_moh_1966',
    label:
      'Wellcome Collection (MOH Reports) — Stoke-on-Trent MOH Report 1966: municipal plans to replace the longstanding Hanley Public Abattoir whose site was required for Hanley Civic Centre Development',
    repository: 'Wellcome Collection (MOH Reports)',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139776 / am5xpz6b',
    url: 'https://wellcomecollection.org/works/am5xpz6b',
  },
  gazette_1901_dix_shelton_brewery: {
    id: 'gazette_1901_dix_shelton_brewery',
    label:
      'The London Gazette — Issue 27372, p. 7167 (5 Nov 1901): Dix and Company Limited, Shelton Brewery partnership dissolution of Alexander Stuart, Reginald Mills, and Harry Stuart Dix and transfer to Dix & Co. Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27372, p. 7167',
    url: 'https://www.thegazette.co.uk/London/issue/27372/page/7167',
  },
  gazette_1907_youngs_hanley_brewery_petition: {
    id: 'gazette_1907_youngs_hanley_brewery_petition',
    label:
      'The London Gazette — Issue 28069, p. 6913 (15 Oct 1907): Youngs Hanley Brewery Limited winding-up petition at Hanley County Court (No. 1 of 1907)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28069, p. 6913',
    url: 'https://www.thegazette.co.uk/London/issue/28069/page/6913',
  },
  gazette_1907_youngs_hanley_brewery_hope_street: {
    id: 'gazette_1907_youngs_hanley_brewery_hope_street',
    label:
      'The London Gazette — Supplement 28087, p. 8685 (9 Dec 1907): Young’s Hanley Brewery Limited, Hope Street, Hanley, Board of Trade creditors meeting notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Supplement 28087, p. 8685',
    url: 'https://www.thegazette.co.uk/London/issue/28087/supplement/8685',
  },
  gazette_1910_youngs_hanley_brewery_strikeoff: {
    id: 'gazette_1910_youngs_hanley_brewery_strikeoff',
    label:
      'The London Gazette — Issue 28443, p. 9063 (2 Dec 1910): Youngs Hanley Brewery, Limited, Registrar of Joint Stock Companies strike-off notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28443, p. 9063',
    url: 'https://www.thegazette.co.uk/London/issue/28443/page/9063',
  },
  gazette_1915_youngs_hanley_brewery_dissolved: {
    id: 'gazette_1915_youngs_hanley_brewery_dissolved',
    label:
      'The London Gazette — Issue 29390, p. 12099 (3 Dec 1915): Young’s Hanley Brewery Company Limited final dissolution notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 29390, p. 12099',
    url: 'https://www.thegazette.co.uk/London/issue/29390/page/12099',
  },
  gazette_1930_hanley_stoke_markets_stallholder: {
    id: 'gazette_1930_hanley_stoke_markets_stallholder',
    label:
      'The London Gazette — Issue 33615, p. 3778 (13 Jun 1930): Historical 1930 Hanley & Stoke-upon-Trent County Court notice for Albert Matthias (63 Hammersley Street, Hanley), stallholder in Hanley and Stoke Markets',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 33615, p. 3778',
    url: 'https://www.thegazette.co.uk/London/issue/33615/page/3778',
  },
  gazette_1958_brewery_street_hanley_anchor_pottery: {
    id: 'gazette_1958_brewery_street_hanley_anchor_pottery',
    label:
      'The London Gazette — Issue 41362, p. 2394 (15 Apr 1958): Anchor Pottery, Brewery Street, Hanley voluntary liquidation anchoring the mixed industrial street photographed in October 1963',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 41362, p. 2394',
    url: 'https://www.thegazette.co.uk/London/issue/41362/page/2394',
  },
  gazette_1968_maunders_road_milton_bridge_order: {
    id: 'gazette_1968_maunders_road_milton_bridge_order',
    label:
      'The London Gazette — Issue 44609, p. 6500 (7 Jun 1968): City of Stoke-on-Trent (Maunders Road, Milton) Bridge Weight Restriction Order (No. 3) 1968 on the street of Milton’s June 1964 bakery',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 44609, p. 6500',
    url: 'https://www.thegazette.co.uk/London/issue/44609/page/6500',
  },
  gazette_1970_maunders_road_milton_revocation: {
    id: 'gazette_1970_maunders_road_milton_revocation',
    label:
      'The London Gazette — Issue 45176, p. 9268 (20 Aug 1970): Revocation Order 1970 lifting the 1968 bridge weight restriction on Maunders Road, Milton',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 45176, p. 9268',
    url: 'https://www.thegazette.co.uk/London/issue/45176/page/9268',
  },
  hansard_1939_central_slaughterhouses_stoke: {
    id: 'hansard_1939_central_slaughterhouses_stoke',
    label:
      'UK Parliament Hansard — HC Deb 10 July 1939 (Central Slaughterhouses): Minister of Agriculture names Stoke-on-Trent Corporation and Swansea as reserve finalists out of 12 national proposals under the Livestock Industry Act 1937',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 10 July 1939, Central Slaughterhouses',
    url: 'https://hansard.parliament.uk/Commons/1939-07-10/debates/ada8ac6d-d884-47aa-8d78-ae106b4d0c72/CentralSlaughterhouses',
  },
  hansard_1951_food_handling_cleanliness: {
    id: 'hansard_1951_food_handling_cleanliness',
    label:
      'UK Parliament Hansard — HC Deb 02 February 1951 (Food Handling (Cleanliness)): Dr. Barnett Stross (Stoke-on-Trent Central) debates national food handling hygiene and local sanitary inspection',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 02 February 1951, Food Handling (Cleanliness)',
    url: 'https://hansard.parliament.uk/Commons/1951-02-02/debates/d9af4629-f5d4-479b-84ce-7a12adf6cfaa/FoodHandling(Cleanliness)',
  },
  hansard_1951_food_chemical_additives: {
    id: 'hansard_1951_food_chemical_additives',
    label:
      'UK Parliament Hansard — HC Deb 25 May 1951 (Food (Chemical Additives)): Dr. Barnett Stross raises public health concerns on chemical additives in bread and processed foods',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 May 1951, Food (Chemical Additives)',
    url: 'https://hansard.parliament.uk/Commons/1951-05-25/debates/7f68ac49-f518-4c5a-ae59-df54d65231a1/Food(ChemicalAdditives)',
  },
  hansard_1954_baking_industry_hours_bill: {
    id: 'hansard_1954_baking_industry_hours_bill',
    label:
      'UK Parliament Hansard — HC Deb 25 January 1954 (Baking Industry (Hours Of Work) Bill): Dr. Barnett Stross contrasts industrial plant bakeries with small family and neighbourhood bakers during the night-baking debate',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 25 January 1954, Baking Industry (Hours Of Work) Bill',
    url: 'https://hansard.parliament.uk/Commons/1954-01-25/debates/764ef769-6198-40e4-98f1-53c81cf25dbc/BakingIndustry(HoursOfWork)Bill',
  },
  hansard_1957_slaughterhouses_bill: {
    id: 'hansard_1957_slaughterhouses_bill',
    label:
      'UK Parliament Hansard — HC Deb 14 November 1957 (Slaughterhouses Bill): Dr. Barnett Stross scrutinises meat inspection staffing, municipal abattoir standards, and private slaughterhouses',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 14 November 1957, Slaughterhouses Bill',
    url: 'https://hansard.parliament.uk/Commons/1957-11-14/debates/bcf3c733-cc07-458b-8f63-524889e8510b/SlaughterhousesBill',
  },
  hansard_1958_slaughterhouses_meat_inspection_grant: {
    id: 'hansard_1958_slaughterhouses_meat_inspection_grant',
    label:
      'UK Parliament Hansard — HC Deb 11 November 1958 (Slaughterhouses (Meat Inspection Grant)): Dr. Barnett Stross details Stoke-on-Trent’s meat-inspection burden across its municipal abattoir, Co-operative abattoir, and 5–6 private abattoirs',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 11 November 1958, Slaughterhouses (Meat Inspection Grant)',
    url: 'https://hansard.parliament.uk/Commons/1958-11-11/debates/b122bd10-8265-499d-aade-3e88a3665510/Slaughterhouses(MeatInspectionGrant)',
  },
  hansard_1959_slaughter_of_animals_regulations: {
    id: 'hansard_1959_slaughter_of_animals_regulations',
    label:
      'UK Parliament Hansard — HC Deb 26 February 1959 (Slaughter Of Animals (Regulations)): Dr. Barnett Stross and Mrs. Harriet Slater (Stoke-on-Trent North) press for strict staining, sterilisation, and veterinary supervision of condemned meat',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 26 February 1959, Slaughter Of Animals (Regulations)',
    url: 'https://hansard.parliament.uk/Commons/1959-02-26/debates/c73960f9-f896-4f78-a2c1-ea02b9b886ef/SlaughterOfAnimals(Regulations)',
  },
  hansard_2020_small_breweries_relief_titanic_burslem: {
    id: 'hansard_2020_small_breweries_relief_titanic_burslem',
    label:
      'UK Parliament Hansard — HC Deb 09 November 2020 (Small Breweries Relief): Stoke-on-Trent North MP Jonathan Gullis cites Burslem’s independent Titanic Brewery, connecting modern brewing continuity to 19th-century Burslem and Hanley brewery heritage',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 09 November 2020, Small Breweries Relief',
    url: 'https://hansard.parliament.uk/Commons/2020-11-09/debates/F1EDB851-91FC-4F38-917A-A6E382D4D9CD/SmallBreweriesRelief',
  },
  // --- North Staffordshire Infirmary (Hartshill), Spittals Workhouse & Corridor Public Medicine (36 net-new; NHS-10 reuses wellcome_stoke_moh_1947) ---
  tna_birm_1815_nsi_subscribers_ms3219: {
    id: 'tna_birm_1815_nsi_subscribers_ms3219',
    label:
      'Birmingham Archives (TNA Discovery) — MS 3219/6/1/1/2/19/193b (May 1815): Printed list of subscribers to the North Staffordshire Infirmary preserved in the Boulton & Watt papers (original Etruria founding subscription)',
    repository: 'Birmingham Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'MS 3219/6/1/1/2/19/193b',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ba57220d-7110-4255-a293-1ffed8368b15',
  },
  tna_c54_10321_6_hartshill_infirmary_1825: {
    id: 'tna_c54_10321_6_hartshill_infirmary_1825',
    label:
      'The National Archives, Kew — C 54/10321/6 (1825–1826): Chancery Close Roll charitable trust deed recording lands at Hartshill held for the North Staffordshire Infirmary Charity',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/10321/6 (C19010497)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19010497',
  },
  tna_c54_16183_16_hartshill_infirmary_1864: {
    id: 'tna_c54_16183_16_hartshill_infirmary_1864',
    label:
      'The National Archives, Kew — C 54/16183/16 (1864): Chancery Close Roll conveyance of land at Hartshill in trust for the new North Staffordshire Infirmary (built 1866–1869)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'C 54/16183/16 (C19144133)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C19144133',
  },
  lma_nightingale_1868_harrowby_wardroper: {
    id: 'lma_nightingale_1868_harrowby_wardroper',
    label:
      'The London Archives (Nightingale Fund) — H01/ST/NC/18/009/060 (16 September 1868): Letter from the Earl of Harrowby to Mrs Wardroper, Matron of St Thomas’s Nightingale Training School, seeking trained nursing leadership for the new Hartshill infirmary',
    repository: 'The London Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'H01/ST/NC/18/009/060',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/60486e75-9291-4e20-b0a5-d91954f6fa54',
  },
  lma_nightingale_1868_bishop_wardroper: {
    id: 'lma_nightingale_1868_bishop_wardroper',
    label:
      'The London Archives (Nightingale Fund) — H01/ST/NC/18/009/062 (10 October 1868): Letter from Frederic Bishop (The Mount, Stoke-on-Trent) to Mrs Wardroper regarding nursing recruitment for the new North Staffordshire Infirmary',
    repository: 'The London Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'H01/ST/NC/18/009/062',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3245054a-4e26-4a8a-9f04-78c832bb8009',
  },
  lma_nightingale_1871_nsi_byelaws: {
    id: 'lma_nightingale_1871_nsi_byelaws',
    label:
      'The London Archives (Nightingale Fund) — H01/ST/NC/18/011/053 (1871): Printed Byelaws of the North Staffordshire Infirmary preserved in the Nightingale Fund governance files',
    repository: 'The London Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'H01/ST/NC/18/011/053',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5a693cb3-a976-42eb-85fe-e3959b5c7ee7',
  },
  lma_nightingale_1873_wedgwood_bonham_carter: {
    id: 'lma_nightingale_1873_wedgwood_bonham_carter',
    label:
      'The London Archives (Nightingale Fund) — H01/ST/NC/18/011/056 (8 February 1873): Letter from Godfrey Wedgwood (Etruria) to Henry Bonham-Carter regarding the Staffordshire Nursing Institution and North Staffordshire Infirmary',
    repository: 'The London Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'H01/ST/NC/18/011/056',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/30c109fa-dbe9-4dd1-888e-3d9a70892c1f',
  },
  tna_copy1_392_294_nsi_medical_staff_1888: {
    id: 'tna_copy1_392_294_nsi_medical_staff_1888',
    label:
      'The National Archives, Kew — COPY 1/392/294 (16 June 1888): Stationers’ Hall copyright registration of a group photograph of the honorary medical staff of the North Staffordshire Infirmary',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COPY 1/392/294 (C9083626)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C9083626',
  },
  sro_d5188_a_nsri_committee_minutes: {
    id: 'sro_d5188_a_nsri_committee_minutes',
    label:
      'Staffordshire County Record Office — D5188/A (1742–1917): North Staffordshire Royal Infirmary general committee minutes, deeds, and papers relating to Shelton Infirmary',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5188/A (N13783843)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13783843',
  },
  sro_d3357_nsri_institutional_records: {
    id: 'sro_d3357_nsri_institutional_records',
    label:
      'Staffordshire County Record Office — D3357 (1802–1949): North Staffordshire Royal Infirmary core institutional records including committee minutes, accounts, and miscellaneous papers',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3357 (N13628391)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13628391',
  },
  sca_sd1321_nsri_admin_records: {
    id: 'sca_sd1321_nsri_admin_records',
    label:
      'Stoke-on-Trent City Archives — SD1321 (1802–1948): North Staffordshire Royal Infirmary administrative and historical records',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD1321 (N13890969)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13890969',
  },
  sro_d6140_nsri_hospital_saturday_1935: {
    id: 'sro_d6140_nsri_hospital_saturday_1935',
    label:
      'Staffordshire County Record Office — D6140 (1935–1948): North Staffordshire Royal Infirmary financial records including the Hospital Saturday workers’ subscriptions book',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D6140 (N13860637)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13860637',
  },
  epmc_1899_bmj_arlidge_obituary: {
    id: 'epmc_1899_bmj_arlidge_obituary',
    label:
      'Europe PMC (British Medical Journal, 4 November 1899) — PMC2412561: Obituary of Dr. John Thomas Arlidge, M.D., F.R.C.P. (Senior Physician at NSI 1862–1899 and pioneer of Potteries occupational lung and lead-poisoning research)',
    repository: 'Europe PMC / British Medical Journal',
    sourceTier: 'primary',
    archiveRef: 'BMJ 1899;2(2027):1325–1326 (PMC2412561)',
    url: 'https://europepmc.org/article/PMC/PMC2412561',
  },
  epmc_1913_hospital_nsi_remodelling: {
    id: 'epmc_1913_hospital_nsi_remodelling',
    label:
      'Europe PMC (The Hospital, 13 September 1913) — PMC5242829: "Remodelling of North Staffordshire Infirmary: The Raising and Results of a Successful Appeal"',
    repository: 'Europe PMC / The Hospital',
    sourceTier: 'primary',
    archiveRef: 'The Hospital 1913;54(1420):701–702 (PMC5242829)',
    url: 'https://europepmc.org/article/PMC/PMC5242829',
  },
  epmc_1917_hospital_nsi_workers_subscriptions: {
    id: 'epmc_1917_hospital_nsi_workers_subscriptions',
    label:
      'Europe PMC (The Hospital, 20 October 1917) — PMC5233033: T. Basil Rhodes (Secretary & House Governor), "North Staffordshire Infirmary: The Way to Get Money", detailing the workers’ weekly subscription fundraising model',
    repository: 'Europe PMC / The Hospital',
    sourceTier: 'primary',
    archiveRef: 'The Hospital 1917;63(1637):53–54 (PMC5233033)',
    url: 'https://europepmc.org/article/PMC/PMC5233033',
  },
  epmc_1922_bmj_spanton_obituary: {
    id: 'epmc_1922_bmj_spanton_obituary',
    label:
      'Europe PMC (British Medical Journal, 27 May 1922) — PMC2416176: Obituary of W. D. Spanton, F.R.C.S., Senior Surgeon at the North Staffordshire Infirmary, Hartshill',
    repository: 'Europe PMC / British Medical Journal',
    sourceTier: 'primary',
    archiveRef: 'BMJ 1922;1(3204):859 (PMC2416176)',
    url: 'https://europepmc.org/article/PMC/PMC2416176',
  },
  tna_mh13_84_76_stoke_guardians_1853: {
    id: 'tna_mh13_84_76_stoke_guardians_1853',
    label:
      'The National Archives, Kew — MH 13/84/76 (28 November 1853): Letter from the General Board of Health to T. Griffin, Clerk to the Guardians, Stoke-upon-Trent (Hanley 1849–1871 sanitary correspondence)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/76 (C16291996)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291996',
  },
  tna_mh12_11500_stoke_union_1897: {
    id: 'tna_mh12_11500_stoke_union_1897',
    label:
      'The National Archives, Kew — MH 12/11500 (1897–1900): Local Government Board sanitary papers for Stoke-on-Trent Borough (Stoke-on-Trent Poor Law Union series)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 12/11500 (C3286313)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3286313',
  },
  sro_ad12_stoke_wolstanton_poor_law_union: {
    id: 'sro_ad12_stoke_wolstanton_poor_law_union',
    label:
      'Staffordshire & Stoke-on-Trent Archive Service — AD12 (1836–1983): Stoke and Wolstanton Poor Law Union Guardians’ minutes, admissions and discharge registers, baptisms, deaths, and creed registers',
    repository: 'Staffordshire & Stoke-on-Trent Archive Service (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'AD12 (N13735700)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13735700',
  },
  sca_sd1891_city_general_hospital_london_road: {
    id: 'sca_sd1891_city_general_hospital_london_road',
    label:
      'Stoke-on-Trent City Archives — SD 1891 (1919–1962): Additional records of Stoke and Wolstanton Poor Law Union and City General Hospital, London Road (former Spittals Workhouse)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD 1891 (N17869710)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N17869710',
  },
  sro_d4883_london_road_chaplain_reports: {
    id: 'sro_d4883_london_road_chaplain_reports',
    label:
      'Staffordshire County Record Office — D4883 (1915–1952): Stoke-upon-Trent City General Hospital (London Road Institution) nonconformist chaplain’s report books',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4883 (N13952734)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13952734',
  },
  tna_mh52_727_london_road_mental_wards_1936: {
    id: 'tna_mh52_727_london_road_mental_wards_1936',
    label:
      'The National Archives, Kew — MH 52/727 (1936): Stoke-on-Trent County Borough London Road Institution (former Spittals Workhouse) mental wards and additional accommodation',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 52/727 (C1883672)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883672',
  },
  tna_mh52_728_london_road_maternity_unit_1936: {
    id: 'tna_mh52_728_london_road_maternity_unit_1936',
    label:
      'The National Archives, Kew — MH 52/728 (1936–1942): Stoke-on-Trent County Borough London Road Institution erection of a new maternity unit',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 52/728 (C1883673)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883673',
  },
  lg_1875_24233_nsi_rcs_accreditation: {
    id: 'lg_1875_24233_nsi_rcs_accreditation',
    label:
      'The London Gazette — Issue 24233, p. 3886 (3 August 1875): Royal College of Surgeons official notice listing North Staffordshire Infirmary as an accredited provincial hospital for clinical surgical training',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24233, p. 3886',
    url: 'https://www.thegazette.co.uk/London/issue/24233/page/3886',
  },
  eg_1919_13483_nsi_sister_marian_gilmore: {
    id: 'eg_1919_13483_nsi_sister_marian_gilmore',
    label:
      'The Edinburgh Gazette — Issue 13483, p. 2723 (5 August 1919): First World War nursing honours listing Mrs. Marian Gilmore, Sister at North Staffordshire Infirmary, Stoke-on-Trent',
    repository: 'The Edinburgh Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 13483, p. 2723',
    url: 'https://www.thegazette.co.uk/Edinburgh/issue/13483/page/2723',
  },
  tna_ho144_5282_nsri_royal_prefix_1925: {
    id: 'tna_ho144_5282_nsri_royal_prefix_1925',
    label:
      'The National Archives, Kew — HO 144/5282 (1925): Home Office file recording the grant of the prefix "Royal" to the North Staffordshire Royal Infirmary',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'HO 144/5282 (C4168751)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4168751',
  },
  lg_1925_33057_king_george_v_nsi_stone: {
    id: 'lg_1925_33057_king_george_v_nsi_stone',
    label:
      'The London Gazette — Issue 33057, p. 4020 (16 June 1925): King George V’s official reply on laying the Foundation Stone of the North Staffordshire Infirmary Extensions on 5 June 1925 ("to carry on the work begun by my dear Father in 1866")',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 33057, p. 4020',
    url: 'https://www.thegazette.co.uk/London/issue/33057/page/4020',
  },
  tna_mh66_911_stoke_health_survey_1935: {
    id: 'tna_mh66_911_stoke_health_survey_1935',
    label:
      'The National Archives, Kew — MH 66/911 (1935–1937): Ministry of Health survey of Stoke-on-Trent County Borough examining co-ordination between voluntary and municipal hospitals',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 66/911 (C3214024)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C3214024',
  },
  tna_dt33_1538_city_general_nurse_training: {
    id: 'tna_dt33_1538_city_general_nurse_training',
    label:
      'The National Archives, Kew — DT 33/1538 (1946–1976): North Staffordshire District, City General Hospital Stoke-on-Trent nurse training and NHS hospital administration',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'DT 33/1538 (C2322821)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2322821',
  },
  sca_sd2007_stoke_hmc_nhs_finance_1948: {
    id: 'sca_sd2007_stoke_hmc_nhs_finance_1948',
    label:
      'Stoke-on-Trent City Archives — SD 2007 (1948–1950): Stoke-on-Trent Hospital Management Committee inaugural NHS finance ledger',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD 2007 (N19391733)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N19391733',
  },
  tna_mh52_729_national_assistance_scheme_1949: {
    id: 'tna_mh52_729_national_assistance_scheme_1949',
    label:
      'The National Archives, Kew — MH 52/729 (1949): Stoke-on-Trent County Borough National Assistance Act 1948 residential accommodation scheme replacing Poor Law workhouse relief',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'MH 52/729 (C1883674)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1883674',
  },
  wellcome_stoke_moh_1893: {
    id: 'wellcome_stoke_moh_1893',
    label:
      'Wellcome Collection (Medical Officer of Health Reports) — Annual Report of the Medical Officer of Health for the Borough of Stoke-upon-Trent (1893): Late-Victorian sanitary, infectious-disease, and mortality returns',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome bhnznfkx (b30139181)',
    url: 'https://wellcomecollection.org/works/bhnznfkx',
  },
  hansard_1947_national_assistance_bill_stross: {
    id: 'hansard_1947_national_assistance_bill_stross',
    label:
      'UK Parliament Hansard — HC Deb 24 November 1947 (National Assistance Bill): Second Reading abolishing the Poor Law; Hanley MP Dr. Barnett Stross speaks on pulmonary tuberculosis and post-workhouse welfare',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 24 November 1947, National Assistance Bill',
    url: 'https://hansard.parliament.uk/commons/1947-11-24/debates/804aa779-0235-429b-a6de-af41bab48cc4/NationalAssistanceBill',
  },
  hansard_1956_pneumoconiosis_north_staffs: {
    id: 'hansard_1956_pneumoconiosis_north_staffs',
    label:
      'UK Parliament Hansard — HC Deb 16 March 1956 (Pneumoconiosis, North Staffordshire): Adjournment debate led by Dr. Barnett Stross on pneumoconiosis among North Staffordshire miners and pottery workers treated at local hospitals',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 March 1956, Pneumoconiosis, North Staffordshire',
    url: 'https://hansard.parliament.uk/commons/1956-03-16/debates/b740fa4b-dc3b-4637-86a0-6ec4d4d714de/PneumoconiosisNorthStaffordshire',
  },
  hansard_1957_nsi_wooden_huts_extensions: {
    id: 'hansard_1957_nsi_wooden_huts_extensions',
    label:
      'UK Parliament Hansard — HC Deb 4 March 1957 (North Staffordshire Infirmary): Questions by Ellis Smith (Stoke-on-Trent South) and Health Minister Dennis Vosper on wooden hospital huts, Government inspections, and urgent extensions at NSI',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 4 March 1957, North Staffordshire Infirmary',
    url: 'https://hansard.parliament.uk/commons/1957-03-04/debates/aa0b9ee9-1ca7-4122-8fd8-9331f741732c/NorthStaffordshireInfirmary',
  },
  ia_hmso_1959_pottery_industrial_health_survey: {
    id: 'ia_hmso_1959_pottery_industrial_health_survey',
    label:
      'Internet Archive (HMSO, 1959) — Ministry of Labour & National Service: Industrial health: a survey of the pottery industry in Stoke-on-Trent (op1265987-1001, OGL v3.0)',
    repository: 'Internet Archive / HMSO',
    sourceTier: 'official',
    archiveRef: 'op1265987-1001',
    url: 'https://archive.org/details/op1265987-1001',
  },
  // --- Berry Hill, Fenton Manor, Cobridge & Sneyd Brickworks & Marl Holes (38 net-new primary records) ---
  tna_coal36_96_sneyd_collieries_brickworks: {
    id: 'tna_coal36_96_sneyd_collieries_brickworks',
    label:
      'The National Archives, Kew — COAL 36/96 (1946–1951): National Coal Board Registration of Assets recording Sneyd Collieries Ltd Brickworks nationalisation vesting at Burslem and Sneyd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'COAL 36/96 (C330466)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C330466',
  },
  sro_d4452_4_12_3_sneyd_brickworks_exchange_1965: {
    id: 'sro_d4452_4_12_3_sneyd_brickworks_exchange_1965',
    label:
      'Staffordshire County Record Office — D4452/4/12/3 (18 March 1965): Deed of exchange at Hot Lane and Sneyd Green between Charles Littleton (builder) and Sneyd Brickworks Ltd (Nile Street, Burslem), with plan',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/4/12/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9ef6b318-7a72-46f3-abdc-3f8dd57d6999',
  },
  tna_bt31_9325_cobridge_hall_fireclay_1901: {
    id: 'tna_bt31_9325_cobridge_hall_fireclay_1901',
    label:
      'The National Archives, Kew — BT 31/9325/69305 (1901–1916): Board of Trade dissolved company file for Cobridge Hall Fire Clay and Marl Company Ltd (Company No. 69305)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/9325/69305 (C4864720)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4864720',
  },
  tna_bt34_1741_cobridge_hall_fireclay_liquidator: {
    id: 'tna_bt34_1741_cobridge_hall_fireclay_liquidator',
    label:
      'The National Archives, Kew — BT 34/1741/69305 (1901–1932): Board of Trade liquidator’s accounts for Cobridge Hall Fire Clay and Marl Company Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 34/1741/69305 (C7085234)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7085234',
  },
  cheshire_sp4_4937_7_cobridge_brickworks_lease_1914: {
    id: 'cheshire_sp4_4937_7_cobridge_brickworks_lease_1914',
    label:
      'Cheshire Archives & Local Studies — SP 4/4937/7 (27 March 1914): Lease of 21 acres in Cobridge with mineral and brickworks rights, including a 1:2,500 plan',
    repository: 'Cheshire Archives & Local Studies (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SP 4/4937/7',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/43f78249-27ff-4a3c-9fdf-f6e9aa0ed6c8',
  },
  cheshire_sp4_5098_19_cobridge_mines_barrier_1915: {
    id: 'cheshire_sp4_5098_19_cobridge_mines_barrier_1915',
    label:
      'Cheshire Archives & Local Studies — SP 4/5098/19 (1915–1916): Cobridge Colliery mines barrier agreement with Cobridge Brick and Marl Co Ltd (report, minutes, correspondence, and plan)',
    repository: 'Cheshire Archives & Local Studies (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SP 4/5098/19',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1850e9be-7544-4009-ba8d-a6701c965adb',
  },
  sro_d5102_20_eastwood_mousecroft_brickworks: {
    id: 'sro_d5102_20_eastwood_mousecroft_brickworks',
    label:
      'Staffordshire County Record Office — D5102/20 (to 1938): HSE abandoned non-coal mine plan (OS Staffs 12 SW) for Eastwood & Mousecroft Colliery, Hanley — E. Hampton & Co. brickworks',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5102/20',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/51ea3d88-2434-4c13-97d6-d62fe9fc875e',
  },
  sro_d5102_41_highfield_tileries_etruria_marl_1915: {
    id: 'sro_d5102_41_highfield_tileries_etruria_marl_1915',
    label:
      'Staffordshire County Record Office — D5102/41 (1915): HSE abandoned non-coal mine plan (OS Staffs 11 SE) for Highfield Tileries, Etruria Red Marl workings',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5102/41',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/356079db-66c7-425b-bfb6-93d40ad4f469',
  },
  sro_d5102_69_sun_street_hanley_marl_workings: {
    id: 'sro_d5102_69_sun_street_hanley_marl_workings',
    label:
      'Staffordshire County Record Office — D5102/69: HSE abandoned non-coal mine plan (OS Staffs 12 SW) for Sun Street, Hanley — Weak marl workings',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5102/69',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f53c5168-f932-432e-8e5f-86e3856ccbff',
  },
  sro_d5374_4_22_23_oldfield_brickworks_fenton_1955: {
    id: 'sro_d5374_4_22_23_oldfield_brickworks_fenton_1955',
    label:
      'Staffordshire County Record Office — D5374/4/22–23 (1955): Agreement for sale and conveyance of Oldfield Brickworks and Woodend Farm, Fenton (Paynter’s Estate to D. Duddell Ltd, with plans)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5374/4/22-23',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1f36eb4b-a725-4b2d-ad26-c77d83922ff3',
  },
  tna_bt31_6624_hanley_brick_co_1896: {
    id: 'tna_bt31_6624_hanley_brick_co_1896',
    label:
      'The National Archives, Kew — BT 31/6624/46616 (1896–1916): Board of Trade dissolved company file for Hanley Brick Company Ltd (Company No. 46616)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/6624/46616 (C4835482)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4835482',
  },
  tna_bt31_9419_northwood_brick_marl_1901: {
    id: 'tna_bt31_9419_northwood_brick_marl_1901',
    label:
      'The National Archives, Kew — BT 31/9419/69992 (1901–1916): Board of Trade dissolved company file for Northwood Brick and Marl Company Ltd (Company No. 69992)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/9419/69992 (C4865134)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4865134',
  },
  sca_sd4842_1802_fenton_vivian_marl_lease: {
    id: 'sca_sd4842_1802_fenton_vivian_marl_lease',
    label:
      'Stoke-on-Trent City Archives — SD4842/12/3/18 (7 July 1802): Napoleonic-era lease of clay and marl in Little Stockeley, Fenton Vivian (Broade / Hall)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/3/18',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/83a9944b-7194-4964-9de2-6f1704e36736',
  },
  sro_d3272_3_3_fenton_low_brick_tile_1878: {
    id: 'sro_d3272_3_3_fenton_low_brick_tile_1878',
    label:
      'Staffordshire County Record Office — D3272/3/3 (1878): Co-partnership dissolution agreement for Fenton Low Brick and Tile Co. (Aynsley, Hewitt, and Webberley)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/3/3',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/38357718-8377-49e4-83eb-1406ea050d17',
  },
  sro_d3272_1_17_hanley_church_street_marl_1847: {
    id: 'sro_d3272_1_17_hanley_church_street_marl_1847',
    label:
      'Staffordshire County Record Office — D3272/1/17/4/35 (1847): Three-year agreement to dig clay and marl along the line of an intended new street at the top of Church Street, Hanley, and burn bricks on site',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/17/4/35',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/175d437e-3a21-4054-a2a9-d5833a08c04b',
  },
  sro_dw1752_1844_shelton_hanley_marl_bank: {
    id: 'sro_dw1752_1844_shelton_hanley_marl_bank',
    label:
      'Staffordshire County Record Office — D(W) 1752/B/50/1–2 (1844): Conveyance linking potworks, workshops, warehouses, and yards in Shelton and Hanley to an adjoining marl bank',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D(W) 1752/B/50/1-2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ff4527ae-33c2-43f1-99e1-cab13d2cae63',
  },
  tna_bt31_10240_burslem_brick_marl_1903: {
    id: 'tna_bt31_10240_burslem_brick_marl_1903',
    label:
      'The National Archives, Kew — BT 31/10240/76873 (1903–1916): Board of Trade dissolved company file for Burslem Brick and Marl Company Ltd (Company No. 76873)',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 31/10240/76873 (C4869244)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4869244',
  },
  tna_bt34_1898_burslem_brick_marl_liquidator: {
    id: 'tna_bt34_1898_burslem_brick_marl_liquidator',
    label:
      'The National Archives, Kew — BT 34/1898/76873 (1903–1932): Board of Trade liquidator’s accounts for Burslem Brick and Marl Company Ltd',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 34/1898/76873 (C7087074)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C7087074',
  },
  tna_bt51_107_woolliscroft_brick_design_1901: {
    id: 'tna_bt51_107_woolliscroft_brick_design_1901',
    label:
      'The National Archives, Kew — BT 51/107/372095 (29 March 1901): Board of Trade Class 4 registered design 372095 by G. Woolliscroft & Son Ltd, brick and tile manufacturers, Melville Street, Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'BT 51/107/372095 (C22085255)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C22085255',
  },
  lpl_ece_1930_hanley_rectory_johnson_fireclay: {
    id: 'lpl_ece_1930_hanley_rectory_johnson_fireclay',
    label:
      'Lambeth Palace Library — ECE/6/3/525/CD43184 (17 July 1930): Ecclesiastical Commissioners glebe and land file for Hanley St. John Rectory relating to Johnson Fireclay Co. Ltd',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'ECE/6/3/525/CD43184',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7cf394bd-cc09-4a9c-a202-82d18c446f27',
  },
  lg_1878_24565_fenton_low_brick_dissolution: {
    id: 'lg_1878_24565_fenton_low_brick_dissolution',
    label:
      'The London Gazette — Issue 24565, p. 2150 (22 March 1878): Dissolution of partnership for Fenton Low Brick and Tile Company / Messrs. Hewitt & Co., Stoke-upon-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 24565, p. 2150',
    url: 'https://www.thegazette.co.uk/London/issue/24565/page/2150',
  },
  lg_1902_27476_cobridge_hall_fireclay_egm: {
    id: 'lg_1902_27476_cobridge_hall_fireclay_egm',
    label:
      'The London Gazette — Issue 27476, p. 6108 (23 September 1902): Voluntary winding-up Extraordinary General Meeting notice for Cobridge Hall Fire Clay and Marl Company Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27476, p. 6108',
    url: 'https://www.thegazette.co.uk/London/issue/27476/page/6108',
  },
  lg_1902_27498_cobridge_hall_fireclay_creditors: {
    id: 'lg_1902_27498_cobridge_hall_fireclay_creditors',
    label:
      'The London Gazette — Issue 27498, p. 8203 (25 November 1902): Liquidator’s notice to creditors for Cobridge Hall Fire Clay and Marl Company Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27498, p. 8203',
    url: 'https://www.thegazette.co.uk/London/issue/27498/page/8203',
  },
  lg_1905_27814_burslem_brick_marl_winding_up: {
    id: 'lg_1905_27814_burslem_brick_marl_winding_up',
    label:
      'The London Gazette — Issue 27814, p. 4718 (7 July 1905): Adjourned Extraordinary General Meeting winding-up resolution for Burslem Brick and Marl Company Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27814, p. 4718',
    url: 'https://www.thegazette.co.uk/London/issue/27814/page/4718',
  },
  lg_1906_27899_hanley_brick_co_winding_up: {
    id: 'lg_1906_27899_hanley_brick_co_winding_up',
    label:
      'The London Gazette — Issue 27899, p. 2262 (30 March 1906): Extraordinary winding-up resolution for Hanley Brick Company Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 27899, p. 2262',
    url: 'https://www.thegazette.co.uk/London/issue/27899/page/2262',
  },
  lg_1907_28019_northwood_brick_marl_strikeoff: {
    id: 'lg_1907_28019_northwood_brick_marl_strikeoff',
    label:
      'The London Gazette — Issue 28019, p. 3088 (7 May 1907): Registrar of Joint Stock Companies strike-off notice for Northwood Brick and Marl Co. Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28019, p. 3088',
    url: 'https://www.thegazette.co.uk/London/issue/28019/page/3088',
  },
  lg_1966_43946_sneyd_brickworks_water_licence: {
    id: 'lg_1966_43946_sneyd_brickworks_water_licence',
    label:
      'The London Gazette — Issue 43946, p. 4133 (8 April 1966): Water Resources Act 1963 abstraction licence application by Sneyd Brickworks Ltd, Nile Street, Burslem',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 43946, p. 4133',
    url: 'https://www.thegazette.co.uk/London/issue/43946/page/4133',
  },
  lg_1985_50320_berry_hill_brickworks_winding_up: {
    id: 'lg_1985_50320_berry_hill_brickworks_winding_up',
    label:
      'The London Gazette — Issue 50320, p. 16118 (18 November 1985): Special resolution for voluntary winding-up of Berry Hill Brickworks Ltd (Steetley group)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 50320, p. 16118',
    url: 'https://www.thegazette.co.uk/London/issue/50320/page/16118',
  },
  lg_1986_50585_berry_hill_brickworks_final_meeting: {
    id: 'lg_1986_50585_berry_hill_brickworks_final_meeting',
    label:
      'The London Gazette — Issue 50585, p. 8799 (2 July 1986): Final winding-up meeting notice (s.585) for Berry Hill Brickworks Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 50585, p. 8799',
    url: 'https://www.thegazette.co.uk/London/issue/50585/page/8799',
  },
  hansard_1954_marl_holes_sports_facilities: {
    id: 'hansard_1954_marl_holes_sports_facilities',
    label:
      'UK Parliament Hansard — HC Deb 28 July 1954 (Sports Facilities): Mrs. Harriet Slater (Stoke-on-Trent North) testifies that Stoke has "many marl holes and spoil heaps" leaving almost no playing-field space',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 28 July 1954, Sports Facilities',
    url: 'https://hansard.parliament.uk/commons/1954-07-28/debates/c9b97c6c-4708-4e93-977a-82ea8ee43594/debate',
  },
  hansard_1956_marl_holes_housing_subsidies: {
    id: 'hansard_1956_marl_holes_housing_subsidies',
    label:
      'UK Parliament Hansard — HC Deb 15 February 1956 (Housing Subsidies Bill): Mrs. Harriet Slater documents how marl holes and bad levels forced heavy foundation expenditure on post-war municipal housing sites',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 February 1956, Housing Subsidies Bill',
    url: 'https://hansard.parliament.uk/commons/1956-02-15/debates/df8ac664-c6fb-4e34-96d9-39f2c523ddea/debate',
  },
  hansard_1957_berry_hill_brick_stockpiles: {
    id: 'hansard_1957_berry_hill_brick_stockpiles',
    label:
      'UK Parliament Hansard — HC Deb 18 April 1957 (Housing, Stoke-on-Trent): Dr. Barnett Stross cites Berry Hill Works brick stockpiles rising over five months during the 1956–57 housing slowdown',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 April 1957, Housing, Stoke-on-Trent',
    url: 'https://hansard.parliament.uk/commons/1957-04-18/debates/acbc4bfc-4289-4b65-8771-bde54debdf92/debate',
  },
  hansard_1959_marl_holes_four_times_chamber: {
    id: 'hansard_1959_marl_holes_four_times_chamber',
    label:
      'UK Parliament Hansard — HC Deb 9 December 1959 (Local Employment Bill): Mr. Ellis Smith describes Stoke-on-Trent’s "large marl holes, about four times the size of this Chamber" and mining subsidence collapsing sewerage',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 9 December 1959, Local Employment Bill',
    url: 'https://hansard.parliament.uk/commons/1959-12-09/debates/9398d2ec-9a95-4d60-b092-3a9461111342/debate',
  },
  hansard_1971_stoke_marl_hole_reclamation: {
    id: 'hansard_1971_stoke_marl_hole_reclamation',
    label:
      'UK Parliament Hansard — HC Deb 16 November 1971 (Local Government Bill): Mr. R. B. Cant records Stoke-on-Trent City Council spending roughly £1 million a year reclaiming mining tips and pottery marl holes',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 November 1971, Local Government Bill',
    url: 'https://hansard.parliament.uk/commons/1971-11-16/debates/dabda8d3-dfad-4c1f-8204-505a8c041ae8/debate',
  },
  hansard_1975_etruria_marl_cushion_subsidence: {
    id: 'hansard_1975_etruria_marl_cushion_subsidence',
    label:
      'UK Parliament Hansard — HC Deb 15 July 1975 (Coal Industry Bill): Mr. R. B. Cant explains how "the soft cushion of Etruria marl which, in conjuncture with coal, made the great pottery industry possible" buffered vertical subsidence',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 July 1975, Coal Industry Bill',
    url: 'https://hansard.parliament.uk/commons/1975-07-15/debates/2e2ceafd-1c70-40f0-8a16-23d97521ef92/debate',
  },
  bgs_lexicon_etruria_formation_etm: {
    id: 'bgs_lexicon_etruria_formation_etm',
    label:
      'British Geological Survey Lexicon of Named Rock Units — ETM (Etruria Formation, formerly Etruria Marl): Official stratigraphic definition of Westphalian mudstones with espley sandstones quarried for bricks, tiles, and saggers',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'BGS Lexicon ETM',
    url: 'https://webapps.bgs.ac.uk/lexicon/lexicon.cfm?pub=ETM',
  },
  bgs_borehole_sj94nw17_berry_hill: {
    id: 'bgs_borehole_sj94nw17_berry_hill',
    label:
      'British Geological Survey Onshore Borehole Index — SJ94NW17 (ID 183622): Berry Hill U/BH Colliery borehole log (E 390356, N 345791) documenting subsurface strata at Berry Hill',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ94NW17 (ID 183622)',
    url: 'https://ogcapi.bgs.ac.uk/collections/onshoreboreholeindex/items/183622?f=json',
  },
  bgs_borehole_sj84se76_fenton_manor: {
    id: 'bgs_borehole_sj84se76_fenton_manor',
    label:
      'British Geological Survey Onshore Borehole Index — SJ84SE76 (ID 885084): Fenton Manor BH1 borehole log (E 388730, N 344930) directly along the Fenton Manor marlpit corridor',
    repository: 'British Geological Survey',
    sourceTier: 'official',
    archiveRef: 'SJ84SE76 (ID 885084)',
    url: 'https://ogcapi.bgs.ac.uk/collections/onshoreboreholeindex/items/885084?f=json',
  },
  // Corridor Sewage Works, Cromer Road Refuse Destructor & Hanley Public Baths (35 primary records, 1853–2024)
  tna_mh13_84_45_hanley_shelton_sewerage_1853: {
    id: 'tna_mh13_84_45_hanley_shelton_sewerage_1853',
    label:
      'TNA MH 13/84/45 (March 1853) — Liddle Elliot report to John Ridgway and the United Sanitary Committee on Hanley and Shelton highways and sewerage',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/45 (C16291965)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16291965',
  },
  tna_mh13_84_208_hanley_drainage_flooding_1862: {
    id: 'tna_mh13_84_208_hanley_drainage_flooding_1862',
    label:
      'TNA MH 13/84/208 (27 March 1862) — Henry Peters (Shakespeare Inn) complaint on Hanley town drainage and coal-pit back-water flooding',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/208 (C16292128)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292128',
  },
  tna_mh13_84_239_hanley_sanitary_byelaws_1867: {
    id: 'tna_mh13_84_239_hanley_sanitary_byelaws_1867',
    label:
      'TNA MH 13/84/239 (20 April 1867) — Hanley Town Clerk Edward Challinor submitting Local Board Bye Laws under the Sanitary Act 1866',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/239 (C16292159)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292159',
  },
  tna_mh13_84_249_hanley_nuisances_removal_1868: {
    id: 'tna_mh13_84_249_hanley_nuisances_removal_1868',
    label:
      'TNA MH 13/84/249 (10 July 1868) — Duke of Sutherland enclosing Hanley inhabitants’ reply to the Nuisances Removal Committee (Clause 49 smoke consumption)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/249 (C16292169)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292169',
  },
  tna_mh13_84_257_hanley_rawlinson_report_1868: {
    id: 'tna_mh13_84_257_hanley_rawlinson_report_1868',
    label:
      'TNA MH 13/84/257 (2 October 1868) — Hanley Town Clerk acknowledging Robert Rawlinson’s Local Government Board sanitary inquiry report',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 13/84/257 (C16292177)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C16292177',
  },
  tna_mh113_41_53_copeman_hanley_sanitary_1905: {
    id: 'tna_mh113_41_53_copeman_hanley_sanitary_1905',
    label:
      'TNA MH 113/41/53 (10 May 1905) — Dr S. Monckton Copeman LGB Medical Inspector report on sanitary circumstances and administration at Hanley County Borough',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MH 113/41/53 (C18153142)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C18153142',
  },
  tna_hlg1_741_stoke_sewerage_public_buildings_1901_1919: {
    id: 'tna_hlg1_741_stoke_sewerage_public_buildings_1901_1919',
    label:
      'TNA HLG 1/741 (1901–1919) — Stoke-on-Trent County Borough registered files: sewerage and sewage disposal schemes and public building loans',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HLG 1/741 (C2714509)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C2714509',
  },
  tna_yhl_po_pb_3_plan1923_s3_stoke_sewage_lands_1923: {
    id: 'tna_yhl_po_pb_3_plan1923_s3_stoke_sewage_lands_1923',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1923/S3 (1923) — Stoke-on-Trent Corporation compulsory acquisition of lands for sewage purposes (Plan and Book of Reference)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1923/S3',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/319c2d95-83ae-4c97-a49d-49d996a29946/',
  },
  tna_hlg50_752_strongford_sewage_works_1927_1928: {
    id: 'tna_hlg50_752_strongford_sewage_works_1927_1928',
    label:
      'TNA HLG 50/752 (1927–1928) — Ministry of Health file on Strongford sewage disposal works (Trent Valley trunk scheme)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'HLG 50/752 (C5002861)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C5002861',
  },
  tna_maf326_197_fowlea_brook_sewage_dept_1929: {
    id: 'tna_maf326_197_fowlea_brook_sewage_dept_1929',
    label:
      'TNA MAF 326/197 (June 1929) — Fowlea Brook: observations by the City of Stoke-on-Trent Sewage Department',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'MAF 326/197 (C1695372)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C1695372',
  },
  wellcome_wab97a7e_hanley_moh_1896_destructor_call: {
    id: 'wellcome_wab97a7e_hanley_moh_1896_destructor_call',
    label:
      'Wellcome Collection — Hanley County Borough MOH Annual Report (1896): Dr John Clare condemns Tinkersclough refuse tips and urges a municipal refuse destructor',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome wab97a7e (b29409998)',
    url: 'https://wellcomecollection.org/works/wab97a7e',
  },
  wellcome_x589vprq_hanley_moh_1897_leeds_destructor: {
    id: 'wellcome_x589vprq_hanley_moh_1897_leeds_destructor',
    label:
      'Wellcome Collection — Hanley County Borough MOH Annual Report (1897): Sanitary Committee inspects Leeds refuse destructor ahead of Hanley Refuse Destructor construction',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome x589vprq (b29410009)',
    url: 'https://wellcomecollection.org/works/x589vprq',
  },
  wellcome_sszwupbt_hanley_moh_1907_sewage_enteric: {
    id: 'wellcome_sszwupbt_hanley_moh_1907_sewage_enteric',
    label:
      'Wellcome Collection — Hanley County Borough MOH Annual Report (1907): Sewage-contaminated mussel beds enteric fever outbreak (19 removals to Bucknall Hospital, 8 deaths)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome sszwupbt (b29410046)',
    url: 'https://wellcomecollection.org/works/sszwupbt',
  },
  wellcome_zrpa3he5_hanley_moh_1908_destructor_works: {
    id: 'wellcome_zrpa3he5_hanley_moh_1908_destructor_works',
    label:
      'Wellcome Collection — Hanley County Borough MOH Annual Report (1908): Hanley Refuse Destructor Works actively burning condemned biological waste',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome zrpa3he5 (b29410058)',
    url: 'https://wellcomecollection.org/works/zrpa3he5',
  },
  wellcome_uypvqw4y_staffs_moh_1902_hanley_experimental_filters: {
    id: 'wellcome_uypvqw4y_staffs_moh_1902_hanley_experimental_filters',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1902, Dr George Reid): Large-scale experimental biological sewage filter works built at Hanley',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome uypvqw4y (b30131777)',
    url: 'https://wellcomecollection.org/works/uypvqw4y',
  },
  wellcome_mse9d7kq_staffs_moh_1903_hanley_trials: {
    id: 'wellcome_mse9d7kq_staffs_moh_1903_hanley_trials',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1903, Dr George Reid): Continuous operation of Hanley experimental sewage plant under Borough-County agreement',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome mse9d7kq (b30131789)',
    url: 'https://wellcomecollection.org/works/mse9d7kq',
  },
  wellcome_dcj8kn6m_staffs_moh_1904_willcox_raikes_fowlea: {
    id: 'wellcome_dcj8kn6m_staffs_moh_1904_willcox_raikes_fowlea',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1904, Dr George Reid): Willcox & Raikes plans, LGB loan sanction, and Fowlea Brook / River Trent water-quality tables',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome dcj8kn6m (b30131790)',
    url: 'https://wellcomecollection.org/works/dcj8kn6m',
  },
  wellcome_juyeh9hp_staffs_moh_1905_hanley_2_5_acres: {
    id: 'wellcome_juyeh9hp_staffs_moh_1905_hanley_2_5_acres',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1905, Dr George Reid): First 2.5 acres of percolating filters operating at Hanley Sewage Works and Royal Commission evidence',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome juyeh9hp (b30131807)',
    url: 'https://wellcomecollection.org/works/juyeh9hp',
  },
  wellcome_x4gfny6z_staffs_moh_1906_hanley_dry_weather: {
    id: 'wellcome_x4gfny6z_staffs_moh_1906_hanley_dry_weather',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1906, Dr George Reid): Hanley main sewage works matching experimental purification on dry-weather flow',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome x4gfny6z (b30131819)',
    url: 'https://wellcomecollection.org/works/x4gfny6z',
  },
  wellcome_shkkjv72_staffs_moh_1908_hanley_regional_model: {
    id: 'wellcome_shkkjv72_staffs_moh_1908_hanley_regional_model',
    label:
      'Wellcome Collection — Staffordshire County MOH Annual Report (1908, Dr George Reid): Hanley Sewage Works established as regional engineering model for Potteries towns',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome shkkjv72 (b30131820)',
    url: 'https://wellcomecollection.org/works/shkkjv72',
  },
  hansard_1947_07_16_fowlea_brook_phenol_pollution: {
    id: 'hansard_1947_07_16_fowlea_brook_phenol_pollution',
    label:
      'UK Parliament Hansard — HC Deb 16 July 1947 (River Pollution): Harold Davies (Leek) describes Fowlea Brook running deep red-brown from phenol and tar acids',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 July 1947, River Pollution',
    url: 'https://hansard.parliament.uk/commons/1947-07-16/debates/83514e25-b97b-43ec-b6ba-9ac594d4e4f4/RiverPollution',
  },
  hansard_1951_05_31_stoke_modern_sewerage_works: {
    id: 'hansard_1951_05_31_stoke_modern_sewerage_works',
    label:
      'UK Parliament Hansard — HC Deb 31 May 1951: Dr Barnett Stross reports Stoke-on-Trent opening a new section of modern sewerage works serving over 200,000 people',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 May 1951, Rivers (Prevention of Pollution) Bill',
    url: 'https://hansard.parliament.uk/commons/1951-05-31/debates/b85b437a-1669-4323-bb6f-d93781b4594a/Clause2-(ProhibitionOnUseOfStreamForDisposalOfPollutingMatterRefuseEtc)',
  },
  hansard_1957_01_31_subsidence_baths_sewage_works: {
    id: 'hansard_1957_01_31_subsidence_baths_sewage_works',
    label:
      'UK Parliament Hansard — HC Deb 31 January 1957 (Coal-Mining Subsidence Bill): Ellis Smith warns coal-mining subsidence closed public baths and collapsed sewage works in Stoke-on-Trent',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 31 January 1957, Coal-Mining (Subsidence) Bill',
    url: 'https://hansard.parliament.uk/commons/1957-01-31/debates/5b0eb2a9-20f9-439f-93e3-331b688a23d6/CoalMining(Subsidence)Bill',
  },
  hansard_1958_05_19_trent_pollution_gas_liquor: {
    id: 'hansard_1958_05_19_trent_pollution_gas_liquor',
    label:
      'UK Parliament Hansard — HC Deb 19 May 1958 (Rivers Prevention of Pollution): Harriet Slater presses on River Trent pollution and Gas Council gas-liquor treatment',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 19 May 1958, Rivers (Prevention of Pollution)',
    url: 'https://hansard.parliament.uk/commons/1958-05-19/debates/7464beeb-ef3f-4102-8879-177f5c4ca895/Rivers(PreventionOfPollution)',
  },
  hansard_1970_10_29_trent_pollution_1_5m_sewage_works: {
    id: 'hansard_1970_10_29_trent_pollution_1_5m_sewage_works',
    label:
      'UK Parliament Hansard — HC Deb 29 October 1970 (River Trent Pollution): Eldon Griffiths outlines £1.5m Stoke-on-Trent sewage disposal works and BSC effluent treatment',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 October 1970, River Trent (Pollution)',
    url: 'https://hansard.parliament.uk/commons/1970-10-29/debates/18a97d71-5eca-42a6-b04a-016a3d09315e/RiverTrent(Pollution)',
  },
  hansard_2021_06_22_fowlea_brook_culverts_rewilding: {
    id: 'hansard_2021_06_22_fowlea_brook_culverts_rewilding',
    label:
      'UK Parliament Hansard — HC Deb 22 June 2021: Jo Gideon on Fowlea Brook culverts through Etruria valley and blue-green corridor rewilding',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 June 2021, Planning System Reforms',
    url: 'https://hansard.parliament.uk/commons/2021-06-22/debates/5764BFEE-48BE-43C6-8087-3200299F58A1/PlanningSystemReformsWildBeltDesignation',
  },
  hansard_2024_12_16_trent_fowlea_sewage_discharges: {
    id: 'hansard_2024_12_16_trent_fowlea_sewage_discharges',
    label:
      'UK Parliament Hansard — HC Deb 16 December 2024 (Water Special Measures Bill): Gareth Snell and Dr Allison Gardner on River Trent and Fowlea Brook sewage discharges (337 dumps / 1,570 hours in Stoke South)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 December 2024, Water (Special Measures) Bill',
    url: 'https://hansard.parliament.uk/commons/2024-12-16/debates/997D199E-23EE-43B4-89B5-6F1ECF1F07CB/Water(SpecialMeasures)Bill(Lords)',
  },
  london_gazette_23327_trent_purification_1867: {
    id: 'london_gazette_23327_trent_purification_1867',
    label:
      'The London Gazette, Issue 23327, p. 6392 (26 November 1867) — Parliamentary Notice: Trent Purification (Upper River Trent and tributaries)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23327, p. 6392 (26 Nov 1867)',
    url: 'https://www.thegazette.co.uk/London/issue/23327/page/6392',
  },
  london_gazette_23681_potteries_joint_sewage_committee_1870: {
    id: 'london_gazette_23681_potteries_joint_sewage_committee_1870',
    label:
      'The London Gazette, Issue 23681, p. 5167 (22 November 1870) — Parliamentary Notice: Joint Committee of Potteries Local Boards (Hanley, Burslem, Stoke, Fenton, Longton, Smallthorne) for Trent sewage purification',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23681, p. 5167 (22 Nov 1870)',
    url: 'https://www.thegazette.co.uk/London/issue/23681/page/5167',
  },
  london_gazette_23799_fowlea_brook_burslem_1871: {
    id: 'london_gazette_23799_fowlea_brook_burslem_1871',
    label:
      'The London Gazette, Issue 23799, p. 5088 (24 November 1871) — Parliamentary Notice: Burslem parish outfall works and bank alterations along Fowlea Brook',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 23799, p. 5088 (24 Nov 1871)',
    url: 'https://www.thegazette.co.uk/London/issue/23799/page/5088',
  },
  london_gazette_52294_cliffe_vale_fowlea_storm_sewage_1990: {
    id: 'london_gazette_52294_cliffe_vale_fowlea_storm_sewage_1990',
    label:
      'The London Gazette, Issue 52294, p. 15726 (8 October 1990) — National Rivers Authority notice: Severn Trent Water consent application for Cliffe Vale storm sewage overflow to Fowlea Brook (SJ 8689 4622)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 52294, p. 15726 (8 Oct 1990)',
    url: 'https://www.thegazette.co.uk/London/issue/52294/page/15726',
  },
  london_gazette_52426_ivy_house_hanley_green_overflow_1991: {
    id: 'london_gazette_52426_ivy_house_hanley_green_overflow_1991',
    label:
      'The London Gazette, Issue 52426, p. 985 (21 January 1991) — National Rivers Authority Water Act 1989 notice: permanent consent for Ivy House Road, Hanley Green storm overflow to River Trent (SJ 8940 4701)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 52426, p. 985 (21 Jan 1991)',
    url: 'https://www.thegazette.co.uk/London/issue/52426/page/985',
  },
  ia_b21358229_martin_sewage_problem_hanley_1905: {
    id: 'ia_b21358229_martin_sewage_problem_hanley_1905',
    label:
      'Internet Archive — Arthur J. Martin, The Sewage Problem (1905): 22 Hanley references documenting Dr George Reid’s 18-month trials with Willcox & Raikes (64% and 62% septic-tank purification)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA b21358229 (1905)',
    url: 'https://archive.org/details/b21358229',
  },
  ia_b21358266_kershaw_royal_commission_guide_hanley_1915: {
    id: 'ia_b21358266_kershaw_royal_commission_guide_hanley_1915',
    label:
      'Internet Archive — G. Bertram Kershaw, Guide to the Reports of the Royal Commission on Sewage Disposal (1915, p. 87): Willcox & Raikes mechanical distributors for quarter- and half-acre Hanley bacteria beds',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA b21358266 (1915, p. 87)',
    url: 'https://archive.org/details/b21358266',
  },
  uk_legislation_stoke_corporation_act_1970: {
    id: 'uk_legislation_stoke_corporation_act_1970',
    label:
      'UK Legislation — Stoke-on-Trent Corporation Act 1970 (1970 c. xxix): Municipal infrastructure and corporate powers',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '1970 c. xxix (ukla/1970/29)',
    url: 'https://www.legislation.gov.uk/ukla/1970/29',
  },
  // Corridor Cinemas, Dance Halls & Sunday Cinema Battles (35 primary records, 1910–1985)
  tna_bt31_13069_staffs_cinematograph_1910: {
    id: 'tna_bt31_13069_staffs_cinematograph_1910',
    label:
      'TNA BT 31/13069/107309 (1910–1916) — Board of Trade dissolved company file: Staffordshire Cinematograph Company Limited (Company No. 107309)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/13069/107309 (C4884115)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4884115/',
  },
  tna_bt34_2304_staffs_cinematograph_liquidator_1910: {
    id: 'tna_bt34_2304_staffs_cinematograph_liquidator_1910',
    label:
      'TNA BT 34/2304/107309 (1910–1932) — Staffordshire Cinematograph Company Limited: Liquidator’s Accounts',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 34/2304/107309 (C7092354)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C7092354/',
  },
  sro_d570_60_2_staffs_cinematograph_hanley_plan: {
    id: 'sro_d570_60_2_staffs_cinematograph_hanley_plan',
    label:
      'Staffordshire Record Office D570/60/2 (c. 1910–1912) — The Staffordshire Cinematograph Co. Ltd: Front elevation of proposed theatre at Hanley and district map',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D570/60/2',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/a2d83d19-fc39-473e-8932-2abc21b2c680/',
  },
  twa_dt_trm_1_107_grand_theatre_hanley_plans_1918: {
    id: 'twa_dt_trm_1_107_grand_theatre_hanley_plans_1918',
    label:
      'Tyne & Wear Archives DT.TRM/1/107-129 (1918–1920) — Grand Theatre, Hanley: Alterations, architectural plans, sections, and elevations',
    repository: 'Tyne & Wear Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'DT.TRM/1/107-129',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/f567dbac-8a8b-4d63-87f9-aea0d5df3db9/',
  },
  tna_bt31_26220_empire_picture_house_hanley_1920: {
    id: 'tna_bt31_26220_empire_picture_house_hanley_1920',
    label:
      'TNA BT 31/26220/170618 (1920–1932) — Board of Trade dissolved company file: Empire Picture House (Hanley) Limited (Company No. 170618)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/26220/170618 (C4974926)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4974926/',
  },
  tna_bt34_4617_empire_picture_house_liquidator_1920: {
    id: 'tna_bt34_4617_empire_picture_house_liquidator_1920',
    label:
      'TNA BT 34/4617/170618 (1920–1932) — Empire Picture House (Hanley) Limited: Liquidator’s Accounts',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 34/4617/170618 (C7113127)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C7113127/',
  },
  tna_bt31_26224_savoy_picture_house_hanley_1920: {
    id: 'tna_bt31_26224_savoy_picture_house_hanley_1920',
    label:
      'TNA BT 31/26224/170670 (1920–1932) — Board of Trade dissolved company file: Savoy Picture House (Hanley) Limited (Company No. 170670)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/26224/170670 (C4974950)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4974950/',
  },
  tna_bt34_4618_savoy_picture_house_liquidator_1920: {
    id: 'tna_bt34_4618_savoy_picture_house_liquidator_1920',
    label:
      'TNA BT 34/4618/170670 (1920–1932) — Savoy Picture House (Hanley) Limited: Liquidator’s Accounts',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 34/4618/170670 (C7113135)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C7113135/',
  },
  tna_j13_9812_savoy_picture_house_winding_up_1922: {
    id: 'tna_j13_9812_savoy_picture_house_winding_up_1922',
    label:
      'TNA J 13/9812 (1922) — Savoy Picture House (Hanley) Limited: Supreme Court Companies Winding-Up Proceedings',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'J 13/9812 (C5052804)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5052804/',
  },
  tna_bt31_32451_majestic_cinema_stoke_1920: {
    id: 'tna_bt31_32451_majestic_cinema_stoke_1920',
    label:
      'TNA BT 31/32451/170646 (1920–1948) — Board of Trade dissolved company file: Majestic Cinema (Stoke on Trent) Limited (Company No. 170646)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'BT 31/32451/170646 (C5014334)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5014334/',
  },
  gmcro_308_1_grand_theatre_hanley_quintet: {
    id: 'gmcro_308_1_grand_theatre_hanley_quintet',
    label:
      'Greater Manchester County Record Office 308/1 (early 20th c.) — String quintet formed by members of the band at the Grand Theatre of Varieties, Hanley, for local dances',
    repository: 'Greater Manchester County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '308/1',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/07b43f5c-2d1a-4cff-b5f2-45dd3218d045/',
  },
  pa_yhc_cl_jo_10_536_118_sunday_cinemas_stoke_1943: {
    id: 'pa_yhc_cl_jo_10_536_118_sunday_cinemas_stoke_1943',
    label:
      'Parliamentary Archives YHC/CL/JO/10/536/118 (26 January 1943) — Sunday Cinemas Stoke-on-Trent (House of Commons Laid Paper)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHC/CL/JO/10/536/118',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/c81eb736-fd2f-4ade-861e-e665a2761aee/',
  },
  pa_yhl_po_jo_10_10_1260_179_sunday_entertainments_stoke_1943: {
    id: 'pa_yhl_po_jo_10_10_1260_179_sunday_entertainments_stoke_1943',
    label:
      'Parliamentary Archives YHL/PO/JO/10/10/1260/179 (26 January 1943) — Sunday Entertainments Act: Order extending Section 1 to the City of Stoke-on-Trent',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/JO/10/10/1260/179',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/0cd8a41c-ead0-4b0c-9e0d-e51bd9a07a10/',
  },
  pa_yhc_cl_jo_10_568_902_sunday_cinemas_stoke_1947: {
    id: 'pa_yhc_cl_jo_10_568_902_sunday_cinemas_stoke_1947',
    label:
      'Parliamentary Archives YHC/CL/JO/10/568/902 (25 July 1947) — Sunday Cinemas Laid Paper: Stoke-on-Trent permanent post-war order',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHC/CL/JO/10/568/902',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/ee6760f0-68c5-41fb-9e72-8330cccec069/',
  },
  sca_n15660922_north_staffs_cinema_memories_1984: {
    id: 'sca_n15660922_north_staffs_cinema_memories_1984',
    label:
      'Stoke-on-Trent City Archives N15660922 (1984–1985) — Contributed memories of cinemas in North Staffordshire, following a local newspaper appeal',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'N15660922',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/N15660922/',
  },
  lg_1911_28516_staffs_cinematograph_winding_up: {
    id: 'lg_1911_28516_staffs_cinematograph_winding_up',
    label:
      'The London Gazette, Issue 28516, p. 5580 (25 July 1911) — Staffordshire Cinematograph Company Limited: Winding-up resolution',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28516, p. 5580 (25 Jul 1911)',
    url: 'https://www.thegazette.co.uk/London/issue/28516/page/5580',
  },
  lg_1912_28643_staffs_cinematograph_final_meeting: {
    id: 'lg_1912_28643_staffs_cinematograph_final_meeting',
    label:
      'The London Gazette, Issue 28643, p. 6744 (10 September 1912) — Staffordshire Cinematograph Company Limited: Final winding-up meeting (Liquidator J. C. Bladen)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 28643, p. 6744 (10 Sep 1912)',
    url: 'https://www.thegazette.co.uk/London/issue/28643/page/6744',
  },
  lg_1922_32565_staffs_cinematograph_1912_resolution: {
    id: 'lg_1922_32565_staffs_cinematograph_1912_resolution',
    label:
      'The London Gazette, Issue 32565, p. 81 (3 January 1922) — Staffordshire Cinematograph (1912) Company Limited: Special resolution',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 32565, p. 81 (3 Jan 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32565/page/81',
  },
  lg_1922_32658_savoy_picture_house_petition: {
    id: 'lg_1922_32658_savoy_picture_house_petition',
    label:
      'The London Gazette, Issue 32658, p. 2652 (31 March 1922) — Savoy Picture House (Hanley) Limited: Winding-up petition notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 32658, p. 2652 (31 Mar 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32658/page/2652',
  },
  lg_1927_33275_empire_picture_house_liquidation: {
    id: 'lg_1927_33275_empire_picture_house_liquidation',
    label:
      'The London Gazette, Issue 33275, p. 3226 (17 May 1927) — Empire Picture House (Hanley) Limited: Voluntary liquidation resolution',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 33275, p. 3226 (17 May 1927)',
    url: 'https://www.thegazette.co.uk/London/issue/33275/page/3226',
  },
  lg_1932_33883_grand_theatre_hanley_creditors: {
    id: 'lg_1932_33883_grand_theatre_hanley_creditors',
    label:
      'The London Gazette, Issue 33883, p. 7282 (15 November 1932) — The Grand Theatre (Hanley) Limited: Notice to creditors (Geo. W. Spencer)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 33883, p. 7282 (15 Nov 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33883/page/7282',
  },
  lg_1935_34188_majestic_cinema_stoke_resolution: {
    id: 'lg_1935_34188_majestic_cinema_stoke_resolution',
    label:
      'The London Gazette, Issue 34188, p. 5146 (9 August 1935) — Majestic Cinema (Stoke-on-Trent) Limited: Special resolution',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 34188, p. 5146 (9 Aug 1935)',
    url: 'https://www.thegazette.co.uk/London/issue/34188/page/5146',
  },
  lg_1938_34571_danilo_stoke_land_registry: {
    id: 'lg_1938_34571_danilo_stoke_land_registry',
    label:
      'The London Gazette, Issue 34571, p. 7281 (18 November 1938) — Danilo (Stoke-on-Trent) Limited: Land Registry notice (Hill Street, King Street, Cross Street, Stoke-on-Trent)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 34571, p. 7281 (18 Nov 1938)',
    url: 'https://www.thegazette.co.uk/London/issue/34571/page/7281',
  },
  lg_1943_36060_odeon_hanley_liquidation: {
    id: 'lg_1943_36060_odeon_hanley_liquidation',
    label:
      'The London Gazette, Issue 36060, p. 2790 (18 June 1943) — Odeon (Hanley) Limited: Voluntary liquidation notice within the Odeon cinema group',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 36060, p. 2790 (18 Jun 1943)',
    url: 'https://www.thegazette.co.uk/London/issue/36060/page/2790',
  },
  lg_1948_38262_danilo_stoke_ritz_tunstall_winding_up: {
    id: 'lg_1948_38262_danilo_stoke_ritz_tunstall_winding_up',
    label:
      'The London Gazette, Issue 38262, p. 2426 (16 April 1948) — Danilo (Stoke-on-Trent) Limited and Ritz Cinema (Tunstall) Limited: Winding-up notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 38262, p. 2426 (16 Apr 1948)',
    url: 'https://www.thegazette.co.uk/London/issue/38262/page/2426',
  },
  lg_1963_42912_smallthorne_picture_palace_strikeoff: {
    id: 'lg_1963_42912_smallthorne_picture_palace_strikeoff',
    label:
      'The London Gazette, Issue 42912, p. 1104 (5 February 1963) — The Smallthorne Picture Palace Limited: Companies Act strike-off notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 42912, p. 1104 (5 Feb 1963)',
    url: 'https://www.thegazette.co.uk/London/issue/42912/page/1104',
  },
  lg_1976_46847_potteries_theatres_winding_up: {
    id: 'lg_1976_46847_potteries_theatres_winding_up',
    label:
      'The London Gazette, Issue 46847, p. 3743 (11 March 1976) — The Potteries Theatres Limited: Extraordinary general meeting and winding-up notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 46847, p. 3743 (11 Mar 1976)',
    url: 'https://www.thegazette.co.uk/London/issue/46847/page/3743',
  },
  lg_1977_47330_fenton_picture_palace_dissolved: {
    id: 'lg_1977_47330_fenton_picture_palace_dissolved',
    label:
      'The London Gazette, Issue 47330, p. 12031 (22 September 1977) — Fenton Picture Palace Limited: Dissolved under Companies Act 1948 s. 353(5)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'Issue 47330, p. 12031 (22 Sep 1977)',
    url: 'https://www.thegazette.co.uk/London/issue/47330/page/12031',
  },
  hansard_1943_01_28_sunday_cinema_opening_stoke: {
    id: 'hansard_1943_01_28_sunday_cinema_opening_stoke',
    label:
      'UK Parliament Hansard — HC Deb 28 January 1943 (Sunday Cinema Opening, Stoke-on-Trent): Andrew MacLaren (Burslem) opposes Home Secretary’s Order while Osbert Peake cites the 48–43 City Council vote of 24 September 1942',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 28 January 1943, Sunday Cinema Opening (Stoke-on-Trent)',
    url: 'https://hansard.parliament.uk/commons/1943-01-28/debates/f2fe4c83-6716-4876-a5ce-210e8a9ff07f/SundayCinemaOpening(Stoke-On-Trent)',
  },
  hansard_1947_07_29_sunday_cinematograph_stoke: {
    id: 'hansard_1947_07_29_sunday_cinematograph_stoke',
    label:
      'UK Parliament Hansard — HC Deb 29 July 1947 (Sunday Cinematograph Entertainments): Approval of post-war Stoke-on-Trent permanent Sunday cinema opening Order',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 July 1947, Sunday Cinematograph Entertainments',
    url: 'https://hansard.parliament.uk/commons/1947-07-29/debates/8a798e24-e9f0-4d8c-a177-de1c6f1b2e48/SundayCinematographEntertainments',
  },
  hansard_1951_06_04_theatres_cinemas_smoking_stross: {
    id: 'hansard_1951_06_04_theatres_cinemas_smoking_stross',
    label:
      'UK Parliament Hansard — HC Deb 4 June 1951 (Theatres and Cinemas, Smoking): Dr Barnett Stross (Stoke-on-Trent Central) raises auditorium ventilation and smoking rules',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 4 June 1951, Theatres and Cinemas (Smoking)',
    url: 'https://hansard.parliament.uk/commons/1951-06-04/debates/cf286f71-3645-40bb-94df-78c625ebecc5/TheatresAndCinemas(Smoking)',
  },
  hansard_1952_10_27_cinematograph_bill_clause5_stross: {
    id: 'hansard_1952_10_27_cinematograph_bill_clause5_stross',
    label:
      'UK Parliament Hansard — HC Deb 27 October 1952 (Cinematograph Bill Clause 5): Dr Barnett Stross moves amendment protecting non-commercial film societies',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 October 1952, Cinematograph Bill Clause 5',
    url: 'https://hansard.parliament.uk/commons/1952-10-27/debates/90883b87-4765-470a-be0e-eaa4e5bcc9b1/Clause5(ExemptionsForNoncommercialExhibitions)',
  },
  hansard_1956_06_26_entertainments_duty_stross: {
    id: 'hansard_1956_06_26_entertainments_duty_stross',
    label:
      'UK Parliament Hansard — HC Deb 26 June 1956 (Finance Bill, Entertainments Duty): Dr Barnett Stross speaks on live theatre and cinema entertainments duty',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 26 June 1956, Finance Bill (Entertainments Duty)',
    url: 'https://hansard.parliament.uk/commons/1956-06-26/debates/cb69841b-bbee-4f37-b064-ac7dbee7af2f/NewClause(ExemptionOfCertainPerformancesFromEntertainmentsDuty)',
  },
  ukpga_1932_sunday_entertainments_act: {
    id: 'ukpga_1932_sunday_entertainments_act',
    label:
      'UK Legislation — Sunday Entertainments Act 1932 (22 & 23 Geo. 5 c. 51): Statutory framework governing local Sunday cinema opening orders',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '22 & 23 Geo. 5 c. 51',
    url: 'https://www.legislation.gov.uk/ukpga/Geo5/22-23/51/contents',
  },
  ukpga_1952_cinematograph_act: {
    id: 'ukpga_1952_cinematograph_act',
    label:
      'UK Legislation — Cinematograph Act 1952 (15 & 16 Geo. 6 & 1 Eliz. 2 c. 68): Post-war cinema licensing, safety, and non-commercial film society provisions',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '15 & 16 Geo. 6 & 1 Eliz. 2 c. 68',
    url: 'https://www.legislation.gov.uk/ukpga/Geo6and1Eliz2/15-16/68/contents',
  },
  gazette_1840_19864_p1393_blyth_marsh_turnpike: {
    id: 'gazette_1840_19864_p1393_blyth_marsh_turnpike',
    label:
      'London Gazette Issue 19864, p. 1393 (12 Jun 1840 — House of Lords Standing Orders notice amending the Blyth Marsh Turnpike Trust branch from Stoke-upon-Trent churchyard to Endon-Tollgate; plans deposited Nov/Dec 1839)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 19864, p. 1393',
    url: 'https://www.thegazette.co.uk/London/issue/19864/page/1393',
  },
  gazette_1874_24122_p4020_blyth_marsh_continuance: {
    id: 'gazette_1874_24122_p4020_blyth_marsh_continuance',
    label:
      'London Gazette Issue 24122, p. 4020 (14 Aug 1874 — Local Government Board notice under Annual Turnpike Acts Continuance Act 1874, 37 & 38 Vict. c. 95, referring the Blyth Marsh Turnpike Trust to a House of Commons Select Committee)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24122, p. 4020',
    url: 'https://www.thegazette.co.uk/London/issue/24122/page/4020',
  },
  nhle_caldon_1195818: {
    id: 'nhle_caldon_1195818',
    label:
      "Historic England NHLE 1195818 — ETRUSCAN BONE MILL (Jesse Shirley's Bone & Flint Mill, Etruria Junction, Grade II* Listed Building)",
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195818 (Grade II* Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195818',
  },
  nhle_caldon_1003720: {
    id: 'nhle_caldon_1003720',
    label: 'Historic England SM 1003720 — Etruscan Bone Mill, Etruria (Scheduled Monument)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'SM 1003720 (Scheduled Monument)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1003720',
  },
  nhle_caldon_1242003: {
    id: 'nhle_caldon_1242003',
    label:
      'Historic England NHLE 1242003 — TRENT AND MERSEY CANAL MILEPOST AT LOCK NUMBER 37 (SJ 8743 4610, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1242003 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1242003',
  },
  nhle_caldon_1268635: {
    id: 'nhle_caldon_1268635',
    label:
      'Historic England NHLE 1268635 — EAST TUNNEL ENTRANCE ON LEEK ARM OF CALDON CANAL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1268635 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268635',
  },
  nhle_caldon_1268636: {
    id: 'nhle_caldon_1268636',
    label:
      'Historic England NHLE 1268636 — WEST TUNNEL ENTRANCE ON LEEK ARM OF CALDON CANAL (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1268636 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268636',
  },
  nhle_caldon_1268637: {
    id: 'nhle_caldon_1268637',
    label:
      'Historic England NHLE 1268637 — BARNFIELDS CANAL AQUEDUCT (NGR SJ 979 551, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1268637 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268637',
  },
  nhle_caldon_1268638: {
    id: 'nhle_caldon_1268638',
    label:
      'Historic England NHLE 1268638 — BRIDGE OVER CANAL (Wall Grange Farm, NGR SJ 980 549, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1268638 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268638',
  },
  nhle_caldon_1037807: {
    id: 'nhle_caldon_1037807',
    label:
      'Historic England NHLE 1037807 — CALDON CANAL (LEEK BRANCH) CANAL BRIDGE (SJ 962 537, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1037807 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037807',
  },
  nhle_caldon_1037809: {
    id: 'nhle_caldon_1037809',
    label:
      'Historic England NHLE 1037809 — CALDON CANAL (LEEK BRANCH) CANAL BRIDGE (SJ 956 536, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1037809 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037809',
  },
  nhle_caldon_1191276: {
    id: 'nhle_caldon_1191276',
    label:
      'Historic England NHLE 1191276 — CALDON CANAL (LEEK BRANCH) BRIDGE (SJ 959 536, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1191276 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1191276',
  },
  nhle_caldon_1038043: {
    id: 'nhle_caldon_1038043',
    label:
      'Historic England NHLE 1038043 — BRIDGE AT CONSALL FORGE (SJ 999 491, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038043 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038043',
  },
  nhle_caldon_1038082: {
    id: 'nhle_caldon_1038082',
    label: 'Historic England NHLE 1038082 — CONSALL FORGE (SJ 998 492, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038082 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038082',
  },
  nhle_caldon_1260518: {
    id: 'nhle_caldon_1260518',
    label:
      'Historic England NHLE 1260518 — MILESTONE SE OF BRIDGE NO 53 CALDON CANAL (SK 0155 4802, Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1260518 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1260518',
  },
  nhle_caldon_1189143: {
    id: 'nhle_caldon_1189143',
    label:
      'Historic England NHLE 1189143 — MILEPOST AGAINST SOUTH WEST PIER OF FROGHALL BRIDGE (Grade II Listed Building)',
    repository: 'Historic England (National Heritage List for England)',
    sourceTier: 'official',
    archiveRef: 'NHLE 1189143 (Grade II Listed Building)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1189143',
  },
  hansard_1962_04_03_vol657_burslem_arm_closure: {
    id: 'hansard_1962_04_03_vol657_burslem_arm_closure',
    label:
      'House of Commons Hansard (3 Apr 1962, Vol. 657 — British Transport Commission Bill: 660-yard Burslem Arm closure)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 3 April 1962, Vol. 657 (British Transport Commission Bill)',
    url: 'https://hansard.parliament.uk/commons/1962-04-03/debates/422235dd-5099-4a39-abf3-77e5b94ad484/',
  },
  hansard_1966_11_18_vol736_caldon_canal_waterways: {
    id: 'hansard_1966_11_18_vol736_caldon_canal_waterways',
    label:
      'House of Commons Hansard (18 Nov 1966, Vol. 736 — British Waterways: John Smith MP on Caldon Canal preservation)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 November 1966, Vol. 736 (British Waterways)',
    url: 'https://hansard.parliament.uk/commons/1966-11-18/debates/28dbcf4e-0ba4-4f82-b719-1e8602736755/',
  },
  hansard_2006_12_06_vol454_caldon_canal_waterways: {
    id: 'hansard_2006_12_06_vol454_caldon_canal_waterways',
    label:
      'House of Commons Hansard (6 Dec 2006, Vol. 454 — British Waterways: Charlotte Atkins MP on Caldon Canal)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 6 December 2006, Vol. 454 (British Waterways)',
    url: 'https://hansard.parliament.uk/commons/2006-12-06/debates/06120650000003/',
  },
  hansard_2010_06_24_vol512_caldon_canal_waterways: {
    id: 'hansard_2010_06_24_vol512_caldon_canal_waterways',
    label:
      'House of Commons Hansard (24 Jun 2010, Vol. 512 — British Waterways: Tristram Hunt MP on Caldon Canal and Hanley regatta)',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 24 June 2010, Vol. 512 (British Waterways)',
    url: 'https://hansard.parliament.uk/commons/2010-06-24/debates/10062478000034/',
  },
  ukpga_1968_73_schedule_12_part_2_waterways: {
    id: 'ukpga_1968_73_schedule_12_part_2_waterways',
    label:
      'UK Legislation — Transport Act 1968 (c. 73), Schedule 12, Part II: Lists Trent & Mersey Canal as cruising waterway while omitting Caldon Canal (remainder waterway under s. 104(1)(c))',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '1968 c. 73, Schedule 12, Part II',
    url: 'https://www.legislation.gov.uk/ukpga/1968/73/schedule/12/enacted',
  },
  // ── Wave 3 Part 1: Hanley Library, Museum & School of Art (26 national/official records) ──
  tna_ed37_259_hanley_school_of_art_1887: {
    id: 'tna_ed37_259_hanley_school_of_art_1887',
    label:
      'TNA ED 37/259 (C3548821, 1887) — Benjamin Boothroyd charity trust fund investment for Hanley School of Art (T.14335)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 37/259 (C3548821)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C3548821/',
  },
  tna_ed37_717_hanley_school_of_art_1908: {
    id: 'tna_ed37_717_hanley_school_of_art_1908',
    label:
      'TNA ED 37/717 (C3549278, 1908) — Stoke-on-Trent, Hanley, School of Art endowment file (T14240)',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 37/717 (C3549278)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C3549278/',
  },
  tna_ed29_137_stoke_school_of_art_1866_1901: {
    id: 'tna_ed29_137_stoke_school_of_art_1866_1901',
    label: 'TNA ED 29/137 (C1785169, 1866–1901) — Stoke-on-Trent School of Art administrative file',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 29/137 (C1785169)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1785169/',
  },
  tna_ed114_832_hanley_art_schools_1919: {
    id: 'tna_ed114_832_hanley_art_schools_1919',
    label:
      'TNA ED 114/832 (C2669576, 1919) — HM Inspectorate general papers for art schools at Burslem, Hanley, and London Road',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 114/832 (C2669576)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2669576/',
  },
  tna_ed114_833_six_towns_art_schools_1925: {
    id: 'tna_ed114_833_six_towns_art_schools_1925',
    label:
      'TNA ED 114/833 (C2669577, 1925) — HM Inspectorate general papers for Six Towns art schools and branch schools',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 114/833 (C2669577)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2669577/',
  },
  tna_ed167_457_stoke_college_of_art_1945_1955: {
    id: 'tna_ed167_457_stoke_college_of_art_1945_1955',
    label:
      'TNA ED 167/457 (C282926, 1945–1955) — Ministry of Education file on Stoke-on-Trent College of Art postwar consolidation',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 167/457 (C282926)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C282926/',
  },
  tna_ed167_458_stoke_college_of_art_1956_1965: {
    id: 'tna_ed167_458_stoke_college_of_art_1956_1965',
    label:
      'TNA ED 167/458 (C282927, 1956–1965) — Ministry of Education continuation file for Stoke-on-Trent College of Art',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 167/458 (C282927)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C282927/',
  },
  tna_ed167_459_stoke_college_of_art_premises_1936_1955: {
    id: 'tna_ed167_459_stoke_college_of_art_premises_1936_1955',
    label:
      'TNA ED 167/459 (C282928, 1936–1955) — Ministry of Education premises file for Stoke-on-Trent College of Art',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 167/459 (C282928)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C282928/',
  },
  tna_ed90_215_nstc_1919_1933: {
    id: 'tna_ed90_215_nstc_1919_1933',
    label:
      'TNA ED 90/215 (C2025391, 1919–1933) — Board of Education file for North Staffordshire Technical College',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 90/215 (C2025391)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2025391/',
  },
  tna_ed90_217_nstc_premises_1924_1933: {
    id: 'tna_ed90_217_nstc_premises_1924_1933',
    label:
      'TNA ED 90/217 (C2025393, 1924–1933) — North Staffordshire Technical College premises file',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 90/217 (C2025393)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2025393/',
  },
  tna_ed90_492_nstc_wartime_1936_1943: {
    id: 'tna_ed90_492_nstc_wartime_1936_1943',
    label:
      'TNA ED 90/492 (C2025668, 1936–1943) — North Staffordshire Technical College wartime file',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 90/492 (C2025668)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2025668/',
  },
  tna_ed114_1283_5_nstc_hmi_1952_1955: {
    id: 'tna_ed114_1283_5_nstc_hmi_1952_1955',
    label:
      'TNA ED 114/1283/5 (C6350365, 1952–1955) — HM Inspectorate report on North Staffordshire Technical College',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 114/1283/5 (C6350365)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C6350365/',
  },
  tna_pro85_92_stoke_central_library_pod_1988: {
    id: 'tna_pro85_92_stoke_central_library_pod_1988',
    label:
      'TNA PRO 85/92 (C17059520, 1988) — Place of Deposit appointment under s. 4(1) Public Records Act 1958 for Central Library, Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA PRO 85/92 (C17059520)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C17059520/',
  },
  tna_pro85_2045_stoke_central_library_pod_1997: {
    id: 'tna_pro85_2045_stoke_central_library_pod_1997',
    label:
      'TNA PRO 85/2045 (C18817229, 1997) — Place of Deposit renewal for Stoke-on-Trent Central Library in 1997',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA PRO 85/2045 (C18817229)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C18817229/',
  },
  lg_1866_23149_hanley_art_awards: {
    id: 'lg_1866_23149_hanley_art_awards',
    label:
      'The London Gazette, Issue 23149, pp. 4485–4486 (10 Aug 1866) — National Competition awards for Hanley School of Art students John Bebbington and W. Wright',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23149, pp. 4485–4486 (10 Aug 1866)',
    url: 'https://www.thegazette.co.uk/London/issue/23149/page/4485',
  },
  lg_1932_33856_stoke_city_museum_approved: {
    id: 'lg_1932_33856_stoke_city_museum_approved',
    label:
      'The London Gazette, Issue 33856, pp. 5362–5364 (19 Aug 1932) — Approved museums list including Stoke-on-Trent City Museum and Art Gallery',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33856, pp. 5362–5364 (19 Aug 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33856/page/5363',
  },
  lg_1973_45876_hanley_central_library_broad_st: {
    id: 'lg_1973_45876_hanley_central_library_broad_st',
    label:
      'The London Gazette, Issue 45876, Supplement p. 506 (11 Jan 1973) — Broad Street redevelopment exhibition at Central Library, Bethesda Street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45876, Supp. p. 506 (11 Jan 1973)',
    url: 'https://www.thegazette.co.uk/London/issue/45876/supplement/506',
  },
  lg_1974_46243_hanley_central_library_structure_plan: {
    id: 'lg_1974_46243_hanley_central_library_structure_plan',
    label:
      'The London Gazette, Issue 46243, pp. 3686–3687 (21 Mar 1974) — Structure Plan inspection notice at Hanley Central Library, Bethesda Street',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46243, pp. 3686–3687 (21 Mar 1974)',
    url: 'https://www.thegazette.co.uk/London/issue/46243/page/3686',
  },
  lg_1978_47520_hanley_central_library_deposit: {
    id: 'lg_1978_47520_hanley_central_library_deposit',
    label:
      'The London Gazette, Issue 47520, p. 4809 (25 Apr 1978) — Statutory deposit notice naming Hanley Central Library, Bethesda Street',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47520, p. 4809 (25 Apr 1978)',
    url: 'https://www.thegazette.co.uk/London/issue/47520/page/4809',
  },
  hansard_1887_08_23_woodall_hanley_art_museum: {
    id: 'hansard_1887_08_23_woodall_hanley_art_museum',
    label:
      'House of Commons Hansard (23 Aug 1887, Vol. 319) — William Woodall MP for Hanley debates art-school and museum circulation grants',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 23 August 1887, Vol. 319 (Class IV — Education, Science, and Art)',
    url: 'https://hansard.parliament.uk/commons/1887-08-23/debates/81ccb2f3-37f1-4fd0-86ca-c32811592ba7/classiv%E2%80%94education-science-and-art',
  },
  hansard_1938_07_27_hollins_nstc_silicosis: {
    id: 'hansard_1938_07_27_hollins_nstc_silicosis',
    label:
      'House of Commons Hansard (27 Jul 1938) — Arthur Hollins MP cites pottery silicosis research at North Staffordshire Technical College',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 27 July 1938 (Home Office Administration)',
    url: 'https://hansard.parliament.uk/commons/1938-07-27/debates/e0bd0068-2320-4b81-89ba-fb5d7da5fceb/homeofficeadministration',
  },
  hansard_1956_06_21_eccles_nstc_technical: {
    id: 'hansard_1956_06_21_eccles_nstc_technical',
    label:
      'House of Commons Hansard (21 Jun 1956) — Minister Sir David Eccles names North Staffordshire Technical College for specialist courses',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 21 June 1956 (Technical Education)',
    url: 'https://hansard.parliament.uk/commons/1956-06-21/debates/decefcc1-a92d-490e-a6d6-94867e6294dd/technicaleducation',
  },
  hansard_1974_12_13_neave_stoke_museum_grant: {
    id: 'hansard_1974_12_13_neave_stoke_museum_grant',
    label:
      'House of Commons Hansard (13 Dec 1974, Vol. 883) — Airey Neave MP cites Stoke-on-Trent Museum purchase-grant squeeze',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 December 1974, Vol. 883 (The Arts)',
    url: 'https://hansard.parliament.uk/commons/1974-12-13/debates/ec1087d7-a0c3-40fd-a158-80edf736d4ff/thearts',
  },
  hansard_2023_01_18_gullis_potteries_museum_cdf: {
    id: 'hansard_2023_01_18_gullis_potteries_museum_cdf',
    label:
      'House of Commons Hansard (18 Jan 2023) — Jonathan Gullis MP raises the £5m Cultural Development Fund bid for The Potteries Museum',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 18 January 2023 (Arts Council England Funding)',
    url: 'https://hansard.parliament.uk/commons/2023-01-18/debates/0E9F7D57-0DC9-41A0-B8B5-02F452079B55/artscouncilenglandfunding',
  },
  ukpga_1964_75_public_libraries_museums_act: {
    id: 'ukpga_1964_75_public_libraries_museums_act',
    label:
      'UK Legislation — Public Libraries and Museums Act 1964 (c. 75, 31 Jul 1964): Statutory duty to provide a comprehensive and efficient public library service',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '1964 c. 75 (Public Libraries and Museums Act 1964)',
    url: 'https://www.legislation.gov.uk/ukpga/1964/75/introduction',
  },
  uksi_1992_2097_stoke_college_fe_corporation: {
    id: 'uksi_1992_2097_stoke_college_fe_corporation',
    label:
      'UK Legislation — Education (Further Education Corporations) Order 1992 (SI 1992/2097): Incorporates Stoke-on-Trent College as a further education corporation',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: 'SI 1992/2097',
    url: 'https://www.legislation.gov.uk/uksi/1992/2097/made',
  },
  // ── Wave 3 Part 2: Interwar Abbey Hulton Housing Estates & Sutton Dwellings (23 national/official records) ──
  tna_char12_6_23_william_richard_sutton_will_1900: {
    id: 'tna_char12_6_23_william_richard_sutton_will_1900',
    label:
      'TNA CHAR 12/6/23 (C21005257, 12 Jun 1900) — Probate of Will and Two Codicils of William Richard Sutton founding Sutton Dwellings Trust',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA CHAR 12/6/23 (C21005257)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C21005257/',
  },
  tna_ts18_639_sutton_v_ag_schemes_1903_1926: {
    id: 'tna_ts18_639_sutton_v_ag_schemes_1903_1926',
    label:
      'TNA TS 18/639 (C5896442, 1903–1926) — Charles T. Sutton v Attorney General estate schemes shaping provincial model estates',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 18/639 (C5896442)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5896442/',
  },
  tna_ts18_1190_sutton_v_ag_bequest_1901_1927: {
    id: 'tna_ts18_1190_sutton_v_ag_bequest_1901_1927',
    label:
      'TNA TS 18/1190 (C5896993, 1901–1927) — Sutton v Attorney General Treasury Solicitor administration of Sutton bequest',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA TS 18/1190 (C5896993)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5896993/',
  },
  tna_hlg49_1497_sutton_model_dwellings_1913_1926: {
    id: 'tna_hlg49_1497_sutton_model_dwellings_1913_1926',
    label:
      'TNA HLG 49/1497 (C3240628, 1913–1926) — Ministry of Health file on Sutton Model Dwellings estates',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 49/1497 (C3240628)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C3240628/',
  },
  tna_hlg43_93_stoke_housing_schemes_1919_1929: {
    id: 'tna_hlg43_93_stoke_housing_schemes_1919_1929',
    label:
      'TNA HLG 43/93 (C2068709, 1919–1929) — Ministry of Health local authority housing schemes Salisbury to Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 43/93 (C2068709)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C2068709/',
  },
  tna_hlg44_507_stoke_housing_plan_1928_1929: {
    id: 'tna_hlg44_507_stoke_housing_plan_1928_1929',
    label:
      'TNA HLG 44/507 (C4287349, 1928–1929) — Ministry of Health housing scheme plan for interwar Stoke-on-Trent',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 44/507 (C4287349)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4287349/',
  },
  tna_hlg23_2101_tinkersclough_hanley_no1_1934: {
    id: 'tna_hlg23_2101_tinkersclough_hanley_no1_1934',
    label:
      'TNA HLG 23/2101 (C4035912, 1934) — Tinkersclough Hanley No. 1 Housing Confirmation Order feeding eastern estates',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/2101 (C4035912)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4035912/',
  },
  tna_hlg23_2102_tinkersclough_hanley_no2_1934: {
    id: 'tna_hlg23_2102_tinkersclough_hanley_no2_1934',
    label:
      'TNA HLG 23/2102 (C4035913, 1934) — Tinkersclough Hanley No. 2 Housing Confirmation Order under 1930 Housing Act',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/2102 (C4035913)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4035913/',
  },
  tna_hlg23_7495_hanley_no8_clearance_1936: {
    id: 'tna_hlg23_7495_hanley_no8_clearance_1936',
    label:
      'TNA HLG 23/7495 (C4041306, 1936) — Stoke-on-Trent County Borough Hanley No. 8 Housing Confirmation Order',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/7495 (C4041306)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4041306/',
  },
  tna_hlg23_11973_hanley_no16_clearance_1937: {
    id: 'tna_hlg23_11973_hanley_no16_clearance_1937',
    label:
      'TNA HLG 23/11973 (C4045783, 1937) — Stoke-on-Trent County Borough Hanley No. 16 Housing Confirmation Order',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/11973 (C4045783)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4045783/',
  },
  tna_hlg23_19664_hanley_no40_clearance_1939: {
    id: 'tna_hlg23_19664_hanley_no40_clearance_1939',
    label:
      'TNA HLG 23/19664 (C6044784, 1939) — Stoke-on-Trent County Borough Hanley No. 40 Housing Confirmation Order',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 23/19664 (C6044784)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C6044784/',
  },
  tna_ed21_39716_hamilton_rd_school_1922_1931: {
    id: 'tna_ed21_39716_hamilton_rd_school_1922_1931',
    label:
      'TNA ED 21/39716 (C5259034, 1922–1931) — Hamilton Road Temporary Council School Birches Head Board of Education file',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/39716 (C5259034)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5259034/',
  },
  tna_ed21_61039_hamilton_rd_school_1936: {
    id: 'tna_ed21_61039_hamilton_rd_school_1936',
    label:
      'TNA ED 21/61039 (C5311054, 1936) — Hamilton Road Temporary Council School Birches Head 1936 school expansion file',
    repository: 'The National Archives (Kew)',
    sourceTier: 'primary',
    archiveRef: 'TNA ED 21/61039 (C5311054)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5311054/',
  },
  hansard_1928_12_12_stoke_council_houses_shacks: {
    id: 'hansard_1928_12_12_stoke_council_houses_shacks',
    label:
      'House of Commons Hansard (12 Dec 1928, Vol. 223) — 10s./week Stoke council houses and clearing 250 people from wooden shacks',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 12 December 1928, Vol. 223 (Housing)',
    url: 'https://hansard.parliament.uk/commons/1928-12-12/debates/92b60a8c-282f-412c-b7df-9842dc8d5279/Housing',
  },
  hansard_1933_06_07_stoke_first_five_year_clearance: {
    id: 'hansard_1933_06_07_stoke_first_five_year_clearance',
    label:
      'House of Commons Hansard (7 Jun 1933, Vol. 280) — Stoke-on-Trent hailed as first city in England to submit five-year slum clearance plan',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 7 June 1933, Vol. 280 (Ministry of Health)',
    url: 'https://hansard.parliament.uk/commons/1933-06-07/debates/acccba9e-f37a-4086-935a-7ee56954c40e/MinistryOfHealth',
  },
  hansard_1934_04_09_stoke_rental_shortfall: {
    id: 'hansard_1934_04_09_stoke_rental_shortfall',
    label:
      'House of Commons Hansard (9 Apr 1934, Vol. 288) — Stoke City Council resolution on private enterprise rental shortfall',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 9 April 1934, Vol. 288 (Housing)',
    url: 'https://hansard.parliament.uk/commons/1934-04-09/debates/2c73f2f3-6909-4dea-8144-255a4c72a2ad/Housing',
  },
  hansard_1938_02_15_ellis_smith_hanley_overcrowding: {
    id: 'hansard_1938_02_15_ellis_smith_hanley_overcrowding',
    label:
      'House of Commons Hansard (15 Feb 1938, Vol. 331) — Ellis Smith MP quotes 1937 Hanley report of 32 people in a two-bedroom house',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 15 February 1938, Vol. 331 (Housing (Financial Provisions) Bill)',
    url: 'https://hansard.parliament.uk/commons/1938-02-15/debates/a7534ca4-1f24-4d00-83bd-c3de02c2dd02/Housing(FinancialProvisions)Bill',
  },
  lg_1922_32717_copeland_farm_abbey_hulton: {
    id: 'lg_1922_32717_copeland_farm_abbey_hulton',
    label:
      'The London Gazette, Issue 32717, p. 4353 (6 Jun 1922) — Copeland Farm, Abbey Hulton Foot-and-Mouth order showing pre-estate farmland',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32717, p. 4353 (6 Jun 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32717/page/4353',
  },
  lg_1936_34329_abbey_pharmacy_abbey_hulton: {
    id: 'lg_1936_34329_abbey_pharmacy_abbey_hulton',
    label:
      'The London Gazette, Issue 34329, p. 6392 (6 Oct 1936) — The Abbey Pharmacy, Abbey Hulton partnership notice showing new estate retail',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34329, p. 6392 (6 Oct 1936)',
    url: 'https://www.thegazette.co.uk/London/issue/34329/page/6392',
  },
  lg_1937_34434_james_rowley_postman_abbey_hulton: {
    id: 'lg_1937_34434_james_rowley_postman_abbey_hulton',
    label:
      'The London Gazette, Issue 34434, p. 5699 (10 Sep 1937) — Appointment of James Rowley as Postman for Abbey Hulton showing GPO buildout',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34434, p. 5699 (10 Sep 1937)',
    url: 'https://www.thegazette.co.uk/London/issue/34434/page/5699',
  },
  ukpga_1924_wheatley_housing_act: {
    id: 'ukpga_1924_wheatley_housing_act',
    label:
      'UK Legislation — Housing (Financial Provisions) Act 1924 (14 & 15 Geo 5 c. 35, Wheatley Act) funding 3,238 Stoke-on-Trent houses',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '14 & 15 Geo 5 c. 35 (Housing (Financial Provisions) Act 1924)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo5/14-15/35/contents',
  },
  ukpga_1930_greenwood_housing_act: {
    id: 'ukpga_1930_greenwood_housing_act',
    label:
      'UK Legislation — Housing Act 1930 (20 & 21 Geo 5 c. 39, Greenwood Act) funding five-year clearance plan and 3,212 Stoke-on-Trent houses',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '20 & 21 Geo 5 c. 39 (Housing Act 1930)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo5/20-21/39/contents',
  },
  ukpga_1936_housing_act_consolidation: {
    id: 'ukpga_1936_housing_act_consolidation',
    label:
      'UK Legislation — Housing Act 1936 (26 Geo 5 & 1 Edw 8 c. 51) consolidating interwar clearance and overcrowding rules',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '26 Geo 5 & 1 Edw 8 c. 51 (Housing Act 1936)',
    url: 'https://www.legislation.gov.uk/ukpga/Geo5and1Edw8/26/51/contents',
  },
  // Wave 4 Part 1 — Caldon Canal Colour, Glaze & Chemical Works (28 national records)
  tna_bt31_43723_harrison_son_hanley_fvol: {
    id: 'tna_bt31_43723_harrison_son_hanley_fvol',
    label:
      'The National Archives, Kew — BT 31/43723 (1900–1972): Harrison and Son (Hanley) Limited, Company No. 65688, F Volume',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/43723 (C11192779)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C11192779/',
  },
  tna_bt31_43724_harrison_son_hanley_avol: {
    id: 'tna_bt31_43724_harrison_son_hanley_avol',
    label:
      'The National Archives, Kew — BT 31/43724 (1900–1972): Harrison and Son (Hanley) Limited, Company No. 65688, A Volume',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/43724 (C11192780)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C11192780/',
  },
  tna_bt31_41298_44182_wengers_etruria_fvol: {
    id: 'tna_bt31_41298_44182_wengers_etruria_fvol',
    label:
      'The National Archives, Kew — BT 31/41298/44182 (1895–1966): Wengers (Etruria) Limited, Company No. 44182, F Volume',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/41298/44182 (C5035447)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5035447/',
  },
  tna_bt31_41299_44182_wengers_etruria_avol1: {
    id: 'tna_bt31_41299_44182_wengers_etruria_avol1',
    label:
      'The National Archives, Kew — BT 31/41299/44182 (1895–1966): Wengers (Etruria) Limited, Company No. 44182, A Volume 1',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 31/41299/44182 (C5035448)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C5035448/',
  },
  tna_bt51_75_226046_albert_wenger_design_1894: {
    id: 'tna_bt51_75_226046_albert_wenger_design_1894',
    label:
      'The National Archives, Kew — BT 51/75/226046 (24 Jan 1894): Registered Class 4 design 226046 by Albert Francis Wenger, Parker Street, Hanley',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 51/75/226046 (C10196884)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C10196884/',
  },
  tna_rail532_181_wengers_etruria_sidings_1899_1957: {
    id: 'tna_rail532_181_wengers_etruria_sidings_1899_1957',
    label:
      'The National Archives, Kew — RAIL 532/181 (1899–1957): North Staffordshire Railway and LMS private sidings agreement with Wengers Ltd at Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA RAIL 532/181 (C6091272)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C6091272/',
  },
  tna_lab10_711_wengers_nspw_wages_1947: {
    id: 'tna_lab10_711_wengers_nspw_wages_1947',
    label:
      'The National Archives, Kew — LAB 10/711 (1947): Wengers Ltd and National Society of Pottery Workers wages dispute at National Arbitration Tribunal',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA LAB 10/711 (C1789636)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1789636/',
  },
  tna_lt13_2616_podmore_river_dove_1958: {
    id: 'tna_lt13_2616_podmore_river_dove_1958',
    label:
      'The National Archives, Kew — LT 13/2616 (1958): Lands Tribunal case, W. Podmore and Sons Ltd v River Dove Water Board',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA LT 13/2616 (C1425171)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1425171/',
  },
  tna_bt70_62_s1279_38_blythe_colour_1938: {
    id: 'tna_bt70_62_s1279_38_blythe_colour_1938',
    label:
      'The National Archives, Kew — BT 70/62/S1279/38 (1938): Blythe Colour Works Ltd vitreous enamels trade accounts classification revision',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 70/62/S1279/38 (C6229836)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C6229836/',
  },
  tna_bt28_482_blythe_colour_storage_1942_1943: {
    id: 'tna_bt28_482_blythe_colour_storage_1942_1943',
    label:
      'The National Archives, Kew — BT 28/482 (1942–1943): Ministry of Production wartime storage space review of Blythe Colour Works',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 28/482 (C3447241)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C3447241/',
  },
  tna_dsir26_897_thorpe_lead_poisoning_1901_1909: {
    id: 'tna_dsir26_897_thorpe_lead_poisoning_1901_1909',
    label:
      'The National Archives, Kew — DSIR 26/897 (1901–1909): Dr. T. E. Thorpe Home Office pottery lead poisoning inquiry laboratory papers',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA DSIR 26/897 (C4893512)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4893512/',
  },
  tna_dsir26_67_fritted_lead_glaze_1901_1923: {
    id: 'tna_dsir26_67_fritted_lead_glaze_1901_1923',
    label:
      'The National Archives, Kew — DSIR 26/67 (1901–1923): Government Chemist fritted lead glaze solubility testing papers for pottery manufacture',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA DSIR 26/67 (C1198642)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1198642/',
  },
  tna_hlg55_224_alkali_works_potteries_1958_1959: {
    id: 'tna_hlg55_224_alkali_works_potteries_1958_1959',
    label:
      'The National Archives, Kew — HLG 55/224 (1958–1959): Ministry of Housing and Local Government Alkali Works Act 1958 questions on potteries',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HLG 55/224 (C3728497)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C3728497/',
  },
  lg_1878_24568_emery_cobridge_dissolution: {
    id: 'lg_1878_24568_emery_cobridge_dissolution',
    label:
      'The London Gazette, Issue 24568, p. 2339 (2 Apr 1878) — Partnership dissolution of Joseph P. Emery and Robert Emery, colour makers, Cobridge',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24568, p. 2339 (2 Apr 1878)',
    url: 'https://www.thegazette.co.uk/London/issue/24568/page/2339',
  },
  lg_1918_30714_keeling_walker_nonferrous: {
    id: 'lg_1918_30714_keeling_walker_nonferrous',
    label:
      'The London Gazette, Issue 30714, p. 6367 (31 May 1918) — Non-Ferrous Metal Industry Act licence granted to Keeling & Walker Ltd, Stoke-on-Trent',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 30714, p. 6367 (31 May 1918)',
    url: 'https://www.thegazette.co.uk/London/issue/30714/page/6367',
  },
  lg_1927_33295_podmore_potters_millers: {
    id: 'lg_1927_33295_podmore_potters_millers',
    label:
      'The London Gazette, Issue 33295, supp. 4674 (19 Jul 1927) — Partnership dissolution of William and Arthur James Podmore, potters millers',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33295, supp. 4674 (19 Jul 1927)',
    url: 'https://www.thegazette.co.uk/London/issue/33295/supplement/4674',
  },
  lg_1964_43421_p7365_wengers_egm_winding_up: {
    id: 'lg_1964_43421_p7365_wengers_egm_winding_up',
    label:
      'The London Gazette, Issue 43421, p. 7365 (28 Aug 1964) — Extraordinary General Meeting voluntary winding-up resolution for Wengers (Etruria) Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43421, p. 7365 (28 Aug 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43421/page/7365',
  },
  lg_1964_43421_p7367_wengers_liquidator: {
    id: 'lg_1964_43421_p7367_wengers_liquidator',
    label:
      'The London Gazette, Issue 43421, p. 7367 (28 Aug 1964) — Appointment of liquidator for Wengers (Etruria) Ltd, Colour Manufacturers',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43421, p. 7367 (28 Aug 1964)',
    url: 'https://www.thegazette.co.uk/London/issue/43421/page/7367',
  },
  lg_1965_43607_phoenix_chemical_creditors: {
    id: 'lg_1965_43607_phoenix_chemical_creditors',
    label:
      'The London Gazette, Issue 43607, p. 2985 (23 Mar 1965) — Creditors meeting notice at Phoenix Chemical Works, Garth Street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 43607, p. 2985 (23 Mar 1965)',
    url: 'https://www.thegazette.co.uk/London/issue/43607/page/2985',
  },
  lg_1967_44406_phoenix_chemical_egm: {
    id: 'lg_1967_44406_phoenix_chemical_egm',
    label:
      'The London Gazette, Issue 44406, p. 9922 (12 Sep 1967) — Extraordinary General Meeting held at Phoenix Chemical Works, Garth Street, Hanley',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 44406, p. 9922 (12 Sep 1967)',
    url: 'https://www.thegazette.co.uk/London/issue/44406/page/9922',
  },
  lg_1971_45500_harrison_son_winding_up: {
    id: 'lg_1971_45500_harrison_son_winding_up',
    label:
      'The London Gazette, Issue 45500, p. 11409 (21 Oct 1971) — Voluntary winding-up resolution for Harrison & Son (Hanley) Ltd',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45500, p. 11409 (21 Oct 1971)',
    url: 'https://www.thegazette.co.uk/London/issue/45500/page/11409',
  },
  hansard_1899_07_07_dilke_thorpe_oliver_glaze: {
    id: 'hansard_1899_07_07_dilke_thorpe_oliver_glaze',
    label:
      'UK Parliament Hansard — HC Deb 7 Jul 1899, Vol. 74: Sir Charles Dilke on Thorpe and Oliver fritted lead glaze report',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 7 Jul 1899, Vol. 74',
    url: 'https://hansard.parliament.uk/commons/1899-07-07/debates/1159a820-4d14-49be-9788-26ff298f6f1c/',
  },
  hansard_1900_07_13_dilke_prendergast_fritted_lead: {
    id: 'hansard_1900_07_13_dilke_prendergast_fritted_lead',
    label:
      'UK Parliament Hansard — HC Deb 13 Jul 1900, Vol. 85: Sir Charles Dilke on Dr. Prendergast and fritted lead glaze solubility',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 13 Jul 1900, Vol. 85',
    url: 'https://hansard.parliament.uk/commons/1900-07-13/debates/8d379516-1c1f-4459-ae04-db9c68159ffe/',
  },
  hansard_1912_07_17_hills_buxton_low_solubility: {
    id: 'hansard_1912_07_17_hills_buxton_low_solubility',
    label:
      'UK Parliament Hansard — HC Deb 17 Jul 1912, Vol. 41: Mr. Hills and Mr. Noel Buxton on low-solubility glaze committee',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 17 Jul 1912, Vol. 41',
    url: 'https://hansard.parliament.uk/commons/1912-07-17/debates/5b58d257-480e-4e09-ba59-fe7f26afed35/',
  },
  hansard_1958_05_14_stross_alkali_works_order: {
    id: 'hansard_1958_05_14_stross_alkali_works_order',
    label:
      'UK Parliament Hansard — HC Deb 14 May 1958, Vol. 588: Dr. Barnett Stross on Alkali, &c. Works Order 1958 and Potteries kilns',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 14 May 1958, Vol. 588',
    url: 'https://hansard.parliament.uk/commons/1958-05-14/debates/0c839943-32d6-48f0-a93b-ddbbcd49803b/',
  },
  hansard_1963_04_29_stross_alkali_act_centenary: {
    id: 'hansard_1963_04_29_stross_alkali_act_centenary',
    label:
      'UK Parliament Hansard — HC Deb 29 Apr 1963, Vol. 676: Dr. Barnett Stross on 1863 Alkali Act centenary and 1963 Order',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 29 Apr 1963, Vol. 676',
    url: 'https://hansard.parliament.uk/commons/1963-04-29/debates/269667b1-06b0-4fb2-a637-7c402272d236/',
  },
  ukpga_1906_edw7_6_14_alkali_works_act: {
    id: 'ukpga_1906_edw7_6_14_alkali_works_act',
    label:
      'UK Legislation — Alkali, &c. Works Regulation Act 1906 (6 Edw. 7 c. 14) statutory text governing industrial emissions',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '6 Edw. 7 c. 14 (Alkali, &c. Works Regulation Act 1906)',
    url: 'https://www.legislation.gov.uk/ukpga/Edw7/6/14/contents',
  },
  uksi_1958_497_alkali_works_order: {
    id: 'uksi_1958_497_alkali_works_order',
    label:
      'UK Legislation — The Alkali, &c. Works Order 1958 (S.I. 1958/497) bringing pottery kilns under Alkali Inspectorate control',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: 'S.I. 1958/497 (The Alkali, &c. Works Order 1958)',
    url: 'https://www.legislation.gov.uk/uksi/1958/497/contents/made',
  },
  // Wave 4 Part 2 — Etruria Hall, Wedgwood & 1930 Historical Pageant (31 national records)
  tna_bt43_64_39746_wedgwood_plate_1846: {
    id: 'tna_bt43_64_39746_wedgwood_plate_1846',
    label:
      'The National Archives, Kew — BT 43/64/39746 (31 Dec 1846): Registered Class 4 earthenware plate design 39746 for Josiah Wedgwood and Sons, Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/64/39746 (C13176474)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C13176474/',
  },
  tna_bt43_70_304133_wedgwood_dinner_1876: {
    id: 'tna_bt43_70_304133_wedgwood_dinner_1876',
    label:
      'The National Archives, Kew — BT 43/70/304133 (7 Oct 1876): Registered dinner ware RYC shape 304133 for Josiah Wedgwood and Sons, Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 43/70/304133 (C13179213)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C13179213/',
  },
  tna_bt50_50_37428_wedgwood_salad_bowl_1885: {
    id: 'tna_bt50_50_37428_wedgwood_salad_bowl_1885',
    label:
      'The National Archives, Kew — BT 50/50/37428 (7 Nov 1885): Registered salad bowl design 37428 for J. Wedgwood and Sons, Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA BT 50/50/37428 (C21946570)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C21946570/',
  },
  tna_copy1_467_143_etruria_works_postcards_1903: {
    id: 'tna_copy1_467_143_etruria_works_postcards_1903',
    label:
      'The National Archives, Kew — COPY 1/467/143 (2 Nov 1903): Three postcard photographs of Etruria Works by Thomas Warham, copyright Reynolds Amor',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA COPY 1/467/143 (C14123498)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C14123498/',
  },
  tna_mh13_84_83_lamaster_etruria_hall_1853: {
    id: 'tna_mh13_84_83_lamaster_etruria_hall_1853',
    label:
      'The National Archives, Kew — MH 13/84/83 (9 Dec 1853): Letter from John Lamaster at Etruria Hall to Earl Granville on Hanley and Shelton Local Board of Health',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MH 13/84/83 (C16292003)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C16292003/',
  },
  tna_c54_10506_2_etruria_methodists_1827_1828: {
    id: 'tna_c54_10506_2_etruria_methodists_1827_1828',
    label:
      'The National Archives, Kew — C 54/10506/2 (1827–1828): Chancery Close Roll charitable trust deed for Methodists in Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/10506/2 (C19011226)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C19011226/',
  },
  tna_c54_15116_19_etruria_wesleyan_school_1857: {
    id: 'tna_c54_15116_19_etruria_wesleyan_school_1857',
    label:
      'The National Archives, Kew — C 54/15116/19 (1857): Chancery Close Roll trust deed for Wesleyan Methodist school or chapel land in Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA C 54/15116/19 (C19123685)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C19123685/',
  },
  tna_ho129_371_23_etruria_wesleyan_census_1851: {
    id: 'tna_ho129_371_23_etruria_wesleyan_census_1851',
    label:
      'The National Archives, Kew — HO 129/371/23 (30 Mar 1851): Ecclesiastical Census return for Wesleyan Chapel, Etruria (built 1802), informants Jesse Shirley and Charles Copeland',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/23 (C17370019)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C17370019/',
  },
  tna_ho129_371_17_st_matthews_etruria_census_1851: {
    id: 'tna_ho129_371_17_st_matthews_etruria_census_1851',
    label:
      'The National Archives, Kew — HO 129/371/17 (30 Mar 1851): Ecclesiastical Census return for St Matthew’s Church, Etruria (built 1849), informant Henry Wynter',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 129/371/17 (C17370013)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C17370013/',
  },
  tna_mt6_109_7_nsr_etruria_junction_1873: {
    id: 'tna_mt6_109_7_nsr_etruria_junction_1873',
    label:
      'The National Archives, Kew — MT 6/109/7 (1873): Board of Trade Railway Inspectorate file for North Staffordshire Railway, Etruria Junction',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/109/7 (C1030661)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1030661/',
  },
  tna_mt6_1622_3_nsr_etruria_junction_1907: {
    id: 'tna_mt6_1622_3_nsr_etruria_junction_1907',
    label:
      'The National Archives, Kew — MT 6/1622/3 (1907): Board of Trade Railway Inspectorate file for North Staffordshire Railway, Etruria Junction',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA MT 6/1622/3 (C1045975)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C1045975/',
  },
  tna_ho45_19094_baronets_wedgwood_etruria_1942: {
    id: 'tna_ho45_19094_baronets_wedgwood_etruria_1942',
    label:
      'The National Archives, Kew — HO 45/19094 (1942): Home Office honours file for Baronets Wedgwood of Etruria',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA HO 45/19094 (C4755710)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C4755710/',
  },
  tna_at42_75_ngf_derelict_land_1980_1986: {
    id: 'tna_at42_75_ngf_derelict_land_1980_1986',
    label:
      'The National Archives, Kew — AT 42/75 (1980–1986): Department of the Environment Derelict Land file DL 802/109 on Stoke-on-Trent National Garden Festival reclamation funding',
    repository: 'The National Archives, Kew',
    sourceTier: 'primary',
    archiveRef: 'TNA AT 42/75 (C11505334)',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/C11505334/',
  },
  lg_1786_12740_josiah_wedgwood_executor: {
    id: 'lg_1786_12740_josiah_wedgwood_executor',
    label:
      'The London Gazette, Issue 12740, p. 149 (4 Apr 1786) — Estate notice naming Josiah Wedgwood of Etruria, Esq. as executor for Thomas Wedgwood of Burslem',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 12740, p. 149 (4 Apr 1786)',
    url: 'https://www.thegazette.co.uk/London/issue/12740/page/149',
  },
  lg_1842_20092_wedgwood_sons_retire_josiah2: {
    id: 'lg_1842_20092_wedgwood_sons_retire_josiah2',
    label:
      'The London Gazette, Issue 20092, p. 1086 (19 Apr 1842) — Partnership dissolution of Josiah Wedgwood and Sons at Etruria, retiring Josiah Wedgwood II',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20092, p. 1086 (19 Apr 1842)',
    url: 'https://www.thegazette.co.uk/London/issue/20092/page/1086',
  },
  lg_1870_23683_wedgwood_sons_retire_francis: {
    id: 'lg_1870_23683_wedgwood_sons_retire_francis',
    label:
      'The London Gazette, Issue 23683, p. 5590 (29 Nov 1870) — Partnership dissolution of Josiah Wedgwood and Sons at Etruria, retiring Francis Wedgwood',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23683, p. 5590 (29 Nov 1870)',
    url: 'https://www.thegazette.co.uk/London/issue/23683/page/5590',
  },
  lg_1889_25982_wedgwood_retire_godfrey_cecil: {
    id: 'lg_1889_25982_wedgwood_retire_godfrey_cecil',
    label:
      'The London Gazette, Issue 25982, p. 5385 (11 Oct 1889) — Partnership dissolution at Etruria retiring Godfrey Wedgwood in favour of his son Cecil Wedgwood',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25982, p. 5385 (11 Oct 1889)',
    url: 'https://www.thegazette.co.uk/London/issue/25982/page/5385',
  },
  lg_1895_26610_shelton_iron_etruria_hall: {
    id: 'lg_1895_26610_shelton_iron_etruria_hall',
    label:
      'The London Gazette, Issue 26610, p. 1889 (26 Mar 1895) — High Court petition by Shelton Iron, Steel and Coal Company Limited, registered at Etruria Hall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26610, p. 1889 (26 Mar 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26610/page/1889',
  },
  lg_1953_39993_holditch_mines_etruria_hall: {
    id: 'lg_1953_39993_holditch_mines_etruria_hall',
    label:
      'The London Gazette, Issue 39993, p. 5656 (23 Oct 1953) — Voluntary liquidation of Holditch Mines Limited, registered office at Etruria Hall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 39993, p. 5656 (23 Oct 1953)',
    url: 'https://www.thegazette.co.uk/London/issue/39993/page/5656',
  },
  lg_1972_45856_etruria_road_side_roads_order: {
    id: 'lg_1972_45856_etruria_road_side_roads_order',
    label:
      'The London Gazette, Issue 45856, p. 15178 (21 Dec 1972) — City of Stoke-on-Trent Etruria Road (Classified Roads) (Side Roads) Order 1972',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45856, p. 15178 (21 Dec 1972)',
    url: 'https://www.thegazette.co.uk/London/issue/45856/page/15178',
  },
  lg_1980_48278_etruria_road_a53_improvement: {
    id: 'lg_1980_48278_etruria_road_a53_improvement',
    label:
      'The London Gazette, Issue 48278, p. 11547 (14 Aug 1980) — Etruria Road (A53) Improvement Scheme naming Josiah Wedgwood Street, Etruria Vale Road, and Forge Lane',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 48278, p. 11547 (14 Aug 1980)',
    url: 'https://www.thegazette.co.uk/London/issue/48278/page/11547',
  },
  lg_1985_50331_etruria_ngf_parking_zones: {
    id: 'lg_1985_50331_etruria_ngf_parking_zones',
    label:
      'The London Gazette, Issue 50331, p. 16700 (28 Nov 1985) — Traffic and residents parking zones for Josiah Wedgwood Street and Etruscan Street ahead of NGF 1986',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 50331, p. 16700 (28 Nov 1985)',
    url: 'https://www.thegazette.co.uk/London/issue/50331/page/16700',
  },
  lg_1988_51266_ngf86_etruria_hall_liquidation: {
    id: 'lg_1988_51266_ngf86_etruria_hall_liquidation',
    label:
      'The London Gazette, Issue 51266, p. 2868 (9 Mar 1988) — Voluntary liquidation of NGF 86 (Stoke-on-Trent, Staffordshire) Limited at Etruria Hall, ST1 5BQ',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 51266, p. 2868 (9 Mar 1988)',
    url: 'https://www.thegazette.co.uk/London/issue/51266/page/2868',
  },
  lg_1990_52195_festival_park_path_diversion: {
    id: 'lg_1990_52195_festival_park_path_diversion',
    label:
      'The London Gazette, Issue 52195, p. 11112 (27 Jun 1990) — City of Stoke-on-Trent (Festival Park) Public Path Diversion Order 1990 near Cobridge Road, Etruria',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 52195, p. 11112 (27 Jun 1990)',
    url: 'https://www.thegazette.co.uk/London/issue/52195/page/11112',
  },
  hansard_1936_11_16_lloyd_wedgwood_bicentenary_1930: {
    id: 'hansard_1936_11_16_lloyd_wedgwood_bicentenary_1930',
    label:
      'UK Parliament Hansard — HC Deb 16 Nov 1936, Vol. 317: Geoffrey Lloyd confirms Home Office mounted a special Stoke-on-Trent exhibition for the 1930 Wedgwood Bicentenary',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 16 Nov 1936, Vol. 317',
    url: 'https://hansard.parliament.uk/Commons/1936-11-16/debates/212b153f-eff4-4a8c-945a-99b9989256c4/IndustrialMuseum',
  },
  hansard_1986_04_22_lang_ngf_community_jobs: {
    id: 'hansard_1986_04_22_lang_ngf_community_jobs',
    label:
      'UK Parliament Hansard — HC Deb 22 Apr 1986, Vol. 96: Ian Lang reports Community Programme created two-thirds of the 1,500+ National Garden Festival jobs',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HC Deb 22 Apr 1986, Vol. 96',
    url: 'https://hansard.parliament.uk/Commons/1986-04-22/debates/e962edeb-96ed-4f1b-908c-ad9e1217b49e/LabourStatistics',
  },
  hansard_1986_06_05_skelmersdale_stoke_garden_festival: {
    id: 'hansard_1986_06_05_skelmersdale_stoke_garden_festival',
    label:
      'UK Parliament Hansard — HL Deb 5 Jun 1986, Vol. 475: Lord Skelmersdale details 500 construction workers, 4 million visitor target, and permanent open space at Stoke Garden Festival',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HL Deb 5 Jun 1986, Vol. 475',
    url: 'https://hansard.parliament.uk/Lords/1986-06-05/debates/0f6edfe8-d4fa-4a2b-bad5-bb2cc1fa00ca/StokeGardenFestival',
  },
  hansard_1991_05_22_shrewsbury_blatch_festival_park: {
    id: 'hansard_1991_05_22_shrewsbury_blatch_festival_park',
    label:
      'UK Parliament Hansard — HL Deb 22 May 1991, Vol. 529: Earl of Shrewsbury and Baroness Blatch cite the 1986 festival site transformation into Festival Park',
    repository: 'UK Parliament Hansard',
    sourceTier: 'official',
    archiveRef: 'HL Deb 22 May 1991, Vol. 529',
    url: 'https://hansard.parliament.uk/Lords/1991-05-22/debates/3742b3fa-429e-4dc4-b43c-2d08b948aed5/InnerCitiesNeglect',
  },
  nhle_etruria_1195817_etruria_hall: {
    id: 'nhle_etruria_1195817_etruria_hall',
    label:
      'Historic England / Planning Data UK — NHLE 1195817 (19 Apr 1972): Etruria Hall, Grade II Listed Building (53.02614, -2.195227)',
    repository: 'Planning Data UK / Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195817 (Grade II, 19 Apr 1972)',
    url: 'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1195817',
  },
  nhle_etruria_1291071_the_round_house: {
    id: 'nhle_etruria_1291071_the_round_house',
    label:
      'Historic England / Planning Data UK — NHLE 1291071 (19 Apr 1972): The Round House, Etruria, Grade II* Listed Building (53.022893, -2.196613)',
    repository: 'Planning Data UK / Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1291071 (Grade II*, 19 Apr 1972)',
    url: 'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1291071',
  },
  nhle_etruria_1297934_wesleyan_chapel: {
    id: 'nhle_etruria_1297934_wesleyan_chapel',
    label:
      'Historic England / Planning Data UK — NHLE 1297934 (13 May 1986): Wesleyan Methodist Chapel, Etruria, Grade II Listed Building (53.020948, -2.198587)',
    repository: 'Planning Data UK / Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1297934 (Grade II, 13 May 1986)',
    url: 'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1297934',
  },
  london_gazette_1918_berry_hill_warrington_30741: {
    id: 'london_gazette_1918_berry_hill_warrington_30741',
    label:
      'The London Gazette, Issue 30741, p. 6961 (11 Jun 1918 — Debenture-holders receivership notice: Re Henry Warrington & Son Limited, Berryhill Collieries and Brickworks, Stoke-on-Trent)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 30741, p. 6961 (11 Jun 1918)',
    url: 'https://www.thegazette.co.uk/London/issue/30741/page/6961',
    accessNote:
      'Visually verified WWI debenture-holders receivership claims notice for Henry Warrington & Son Limited, of the Berryhill Collieries and Brickworks, Stoke-on-Trent (Receiver C. E. Bullock, Albion-street, Hanley; solicitors Paddock & Sons, 3 Pall Mall, Hanley; claims deadline 1 July 1918). Fills the corporate gap between 1841 (W. T. Copeland) and 1952 (voluntary winding-up).',
  },
  london_gazette_1963_berry_hill_ncb_42909: {
    id: 'london_gazette_1963_berry_hill_ncb_42909',
    label:
      'The London Gazette, Issue 42909, p. 1015 (1 Feb 1963 — NCB West Midlands Division Victoria Colliery support-withdrawal plan deposited at Area Surveying Office, Berryhill Colliery)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 42909, p. 1015 (1 Feb 1963)',
    url: 'https://www.thegazette.co.uk/London/issue/42909/page/1015',
    accessNote:
      'Visually verified National Coal Board West Midlands Division notice depositing the Victoria Colliery support-withdrawal plan for inspection at the Area Surveying Office, Berryhill Colliery, Stoke-on-Trent, confirming active NCB technical office use immediately after 1961–62 colliery closure.',
  },
  london_gazette_1976_berry_hill_ncb_46830: {
    id: 'london_gazette_1976_berry_hill_ncb_46830',
    label:
      'The London Gazette, Issue 46830, p. 2710 (20 Feb 1976 — NCB Western Area support-withdrawal plans, notices 816–818, deposited at Staffordshire House, Victoria Road, Berry Hill)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46830, p. 2710 (20 Feb 1976)',
    url: 'https://www.thegazette.co.uk/London/issue/46830/page/2710',
    accessNote:
      'Visually verified National Coal Board Western Area notice (notices 816–818) depositing support-withdrawal plans at Staffordshire House, Victoria Road, Berry Hill, Stoke-on-Trent, extending the official NCB Berry Hill headquarters continuity timeline to February 1976.',
  },
  london_gazette_1857_fenton_vivian_manor_21958: {
    id: 'london_gazette_1857_fenton_vivian_manor_21958',
    label:
      'The London Gazette, Issue 21958, p. 147 (13 Jan 1857 — Royal licence reciting the will of Philip Barnes Broade, late of the Manor House, Fenton Vivian, Esquire, deceased)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 21958, p. 147 (13 Jan 1857)',
    url: 'https://www.thegazette.co.uk/London/issue/21958/page/147',
    accessNote:
      'Visually verified Royal licence dated 7 January 1857 reciting the will of Philip Barnes Broade, late of the Manor House, Fenton Vivian, in the county of Stafford, Esquire, deceased, confirming a gentleman’s seat of that name by 1857. Guardrail: do not equate this 1857 Fenton Vivian Manor House with the unverified Berryhill Fields medieval hall excavation.',
  },
  cccbr_dove_11221_norton_st_bartholomew_bells: {
    id: 'cccbr_dove_11221_norton_st_bartholomew_bells',
    label:
      'CCCBR Dove’s Guide for Church Bell Ringers — Tower 11221: St Bartholomew’s Church, Norton-in-the-Moors (8 bells by John Taylor & Co, 1930 & 1949; 1948 cast-iron frame)',
    repository: 'Central Council of Church Bell Ringers (Dove’s Guide)',
    sourceTier: 'primary',
    archiveRef: 'CCCBR Dove’s Guide Tower ID 11221 (CHR 7035 / NHLE 1195835)',
    url: 'https://dove.cccbr.org.uk/tower/11221',
    accessNote:
      'Independently verified technical bell-ring record for St Bartholomew’s Church, Norton-in-the-Moors (NHLE 1195835 Grade II, OS Grid SJ893514, postcode ST6 8BY, Diocese of Lichfield, Church Heritage Record 7035): full-circle ring of 8 bells cast by John Taylor & Co (Loughborough) — bells 3–8 dated 1930 (ring of 6 installed) and trebles 1–2 dated 1949 (augmenting to 8), tenor 12–2–2 cwt (1,402 lb / 636 kg) in F♯ (753.0 Hz, 40.50 in diameter), hung in a 1948 cast-iron frame by John Taylor & Co. Independently corroborates the 1930/1949 Taylor bell history while correcting two inaccuracies in the parish visitor guide (625 kg / 12 cwt and "1949 steel frame").',
  },
  crl_mining_yearbook_1906_p814_sneyd_collieries: {
    id: 'crl_mining_yearbook_1906_p814_sneyd_collieries',
    label:
      'The Mining Year-Book (London: Financial Times, 1906), p. 814 — Sneyd Collieries, Ltd. (registered 5 Dec 1900; 565-acre Burslem colliery & brickworks; Nile Street offices; Banbury & Cockshead shafts; 1904–1905 accounts)',
    repository: 'Center for Research Libraries (John Crerar Library copy)',
    sourceTier: 'primary',
    archiveRef:
      'The Mining Year-Book (1906), p. 814; OCLC 10419802; CRL Record 884904 (MARCXML: https://digitalcollections.crl.edu/record/884904?of=xm)',
    url: 'https://digitalcollections.crl.edu/record/884904/files/0950.pdf',
    accessNote:
      'Raster-verified printed company entry for Sneyd Collieries, Ltd. (telegraphic address "SNEYD, BURSLEM.", registered 5 December 1900; Secretary & Offices J. Mayer, Nile Street, Burslem; Managing Director W. Tellwright; Directors S. W. Dean, J. W. Edge, J. Heath, T. Robinson, J. Mayer; Solicitors Challinors & Shaw; Auditors Bourner, Bullock & Co.). Nominal capital £250,000 (£225,000 issued fully paid) plus £89,900 balance of £100,000 5% debentures; 565 acres (12 freehold, 553 leasehold) of collieries and ironstone seams plus brickworks at Burslem (£250,000 purchase consideration); two new shafts sunk to Banbury and Cockshead seams with winding engines in erection; 30 June 1905 vs 1904 accounts (Property & Plant £292,396 vs £287,898; Net Profit £14,905 vs £19,084; Dividends £12,000 vs £13,875; Reserves £35,000). Cross-references TNA BT 31/37489/68090 (not yet inspected); keeps Burslem distinct from Sneyd Green and 962 Leek Road.',
  },
  planning_nhle_1377588_the_brookhouse: {
    id: 'planning_nhle_1377588_the_brookhouse',
    label:
      'Historic England / planning.data.gov.uk — NHLE 1377588: THE BROOKHOUSE, Smithy Lane, Knighton, Loggerheads (Grade II, listed 14 May 1985; NGR SJ 72831 40379; relocated from Bucknall with 1636 datestone & 13th-century Hulton Abbey cellar stonework)',
    repository: 'Historic England / planning.data.gov.uk',
    sourceTier: 'official',
    archiveRef:
      'NHLE 1377588 (Grade II, listed 14 May 1985; NGR SJ 72831 40379; Wikidata Q26658040)',
    url: 'https://www.planning.data.gov.uk/entity.json?dataset=listed-building&reference=1377588',
    accessNote:
      'Authoritative statutory designation, listing date (14 May 1985), Grade II status, and coordinates (POINT -2.405902 52.960096, Smithy Lane, Knighton, Loggerheads parish / Mucklestone ward, Newcastle-under-Lyme, NGR SJ 72831 40379) verified via planning.data.gov.uk. Because Historic England’s own web page is Turnstile-blocked, listing-text wording is corroborated via British Listed Buildings transcription (101377588 / Wikidata Q26658040) alongside Staffordshire Past Track 21120, 21372, and 13145 (1974 pre-removal photo by I. P. Bailey). Settles the relocation site as Knighton near Mucklestone (Loggerheads), resolving Past Track 21120’s conflicting "Knighton near Adbaston" wording, and confirms re-erection in a disused railway cutting was still underway in 1984 with its axis reversed (east became west), its gabled sandstone porch carrying the 1636 datestone, and its cellar incorporating mason-marked 13th-century stonework from Hulton Abbey. Zero link to 962 Leek Road or Trent Terrace.',
  },
  ia_duignan_1902_staffs_place_names_bucknall: {
    id: 'ia_duignan_1902_staffs_place_names_bucknall',
    label:
      'W. H. Duignan, Notes on Staffordshire Place Names (London: Henry Frowde, 1902), pp. 27–28 — Bucknall etymology (Buca prefix; conflicting Buchenhole / Bukenhale / Bokenhowe / Buckenhale terminals)',
    repository: 'Internet Archive',
    sourceTier: 'secondary',
    archiveRef:
      'Duignan (1902), Notes on Staffordshire Place Names, pp. 27–28 (IA notesonstafford00duiggoog)',
    url: 'https://archive.org/details/notesonstafford00duiggoog',
    accessNote:
      'Raster-verified printed etymology discussion (pp. 27–28): Duignan agrees the prefix is the Old English personal name Buca, but flags conflicting historical terminals (Domesday printed as Buchenhole [Phillimore Buchenole]; 13th-century Bukenhale, Bokenhowe; 14th-century Buckenhale) so whether Bucknall meant Buca’s hollow, hall, or meadow-land remains uncertain. Secondary scholarly caveat only; keeps rec-anglo-saxon-bucknall-etymology quarantined and establishes zero link to 962 Leek Road.',
  },
  london_gazette_46248_bucknall_hospital_1974: {
    id: 'london_gazette_46248_bucknall_hospital_1974',
    label:
      'The London Gazette — Issue 46248, p. 3989 (26 March 1974): Trustee Act 1925 s.27 Notice (Mary Parry, Bucknall Hospital, formerly Newcastle-under-Lyme)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 46248, p. 3989 (26 March 1974)',
    url: 'https://www.thegazette.co.uk/London/issue/46248/page/3989',
    accessNote:
      'Verified Trustee Act 1925 s.27 estate notice for Mary Parry, last address "Bucknall Hospital, Bucknall Road, Stoke-on-Trent, formerly Flat 25, Dayson Place, Newcastle-under-Lyme, Spinster", died 14 January 1974 (Sproston, Slaney & Swann, Newcastle-under-Lyme). Documents Bucknall Hospital inpatient care and wider North Staffordshire catchment; zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_52560_bucknall_hospital_1991: {
    id: 'london_gazette_52560_bucknall_hospital_1991',
    label:
      'The London Gazette — Issue 52560, p. 9258 (14 June 1991): Trustee Act 1925 s.27 Notice (Alice Thomason, Bucknall Hospital, formerly Cheadle)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 52560, p. 9258 (14 June 1991)',
    url: 'https://www.thegazette.co.uk/London/issue/52560/page/9258',
    accessNote:
      'Verified Trustee Act 1925 s.27 estate notice for Alice Thomason, last address "Bucknall Hospital, Bucknall, Stoke-on-Trent, Staffordshire (formerly of 9, Shelsley Road, Cheadle, Stoke-on-Trent, Staffordshire), Widow", died 4 June 1991 (Eric Whitehead & Co, Cheadle). Documents Bucknall Hospital inpatient care and Cheadle catchment; zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_59383_bucknall_hospital_2010: {
    id: 'london_gazette_59383_bucknall_hospital_2010',
    label:
      'The London Gazette — Notice L-59383-1086794, Issue 59383, p. 5921 (6 April 2010): Trustee Act 1925 s.27 Notice (Frances Ivy Ball, Bucknall Hospital ST2 8LD)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 59383, p. 5921, Notice L-59383-1086794 (6 April 2010)',
    url: 'https://www.thegazette.co.uk/London/issue/59383/page/5921',
    accessNote:
      'Verified Trustee Act 1925 s.27 estate notice for Frances Ivy Ball, died 7 October 2009, last address "Bucknall Hospital, Eaves Lane, Bucknall, Stoke on Trent ST2 8LD", claims by 11 June 2010 (executors Tinsdills Solicitors, 10 Derby Street, Leek; no former Cheadle address appears in this notice). Zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_59976_bucknall_hospital_2011: {
    id: 'london_gazette_59976_bucknall_hospital_2011',
    label:
      'The London Gazette — Notice L-59976-1482470, Issue 59976, p. 22613 (24 November 2011): Trustee Act 1925 s.27 Notice (Basil Trafford Lear, Bucknall Hospital)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 59976, p. 22613, Notice L-59976-1482470 (24 November 2011)',
    url: 'https://www.thegazette.co.uk/London/issue/59976/page/22613',
    accessNote:
      'Verified Trustee Act 1925 s.27 estate notice for Basil Trafford Lear, died 7 November 2011, last address "Bucknall Hospital, Bucknall, Stoke-on-Trent, Staffordshire", claims by 3 February 2012 (executors Knight & Sons Solicitors, Newcastle-under-Lyme). Documents late-life inpatient continuity right up to November 2011 prior to 2012 closure; zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_45347_birches_head_red_hills_weight_1971: {
    id: 'london_gazette_45347_birches_head_red_hills_weight_1971',
    label:
      'The London Gazette — Issue 45347, p. 3914 (20 April 1971): Made Canal-Bridge Axle-Weight Orders Operative 1 May 1971 (Birches Head 5-Ton & Red Hills 4-Ton, Leek Road Diversion)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 45347, p. 3914 (20 April 1971)',
    url: 'https://www.thegazette.co.uk/London/issue/45347/page/3914',
    accessNote:
      'Confirms the made Orders operative 1 May 1971 imposing a 5-ton axle-weight limit on Birches Head Road canal bridge and a 4-ton axle-weight limit on Red Hills Road canal bridge, diverting heavy traffic onto Leek Road via Bucknall New Road, Keelings Road, Millrise Road, Maunders Road, and Foxley Lane. Zero link to 962 Leek Road or Trent Terrace.',
  },
  ia_architects_journal_1935_04_04_bucknall: {
    id: 'ia_architects_journal_1935_04_04_bucknall',
    label:
      "The Architects' Journal, Vol. 81 (4 April 1935, pp. 539–540) — Six Houses off Leek Road, Bucknall (Mr. R. Moore)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: "The Architects' Journal, Vol. 81 (4 April 1935), pp. 539–540",
    url: 'https://archive.org/details/sim_architects-journal_january-3-june-27-1935_81/page/539/mode/1up',
    accessNote:
      'Verified Internet Archive OCR record documenting interwar private infill approval for 6 houses off Leek Road, Bucknall for Mr. R. Moore. Corridor-level interwar building context only; zero link to 962 Leek Road or Trent Terrace.',
  },
  ia_architects_journal_1935_04_18_leek_road: {
    id: 'ia_architects_journal_1935_04_18_leek_road',
    label:
      "The Architects' Journal, Vol. 81 (18 April 1935, p. 612) — Ball & Robinson Estate (Leek Road & Austin Street, Hanley) and 20 Houses off Milton Road, Sneyd Green",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: "The Architects' Journal, Vol. 81 (18 April 1935), p. 612",
    url: 'https://archive.org/details/sim_architects-journal_january-3-june-27-1935_81/page/612/mode/1up',
    accessNote:
      'Verified Internet Archive OCR record documenting interwar plans for Messrs. Ball and Robinson estate in Leek Road and Austin Street, Hanley, plus 20 houses off Milton Road, Sneyd Green for Mr. B. S. Phillips. Corridor-level interwar building context only; zero link to 962 Leek Road or Trent Terrace.',
  },
  ia_architects_journal_1935_06_13_bucknall_carmountside: {
    id: 'ia_architects_journal_1935_06_13_bucknall_carmountside',
    label:
      "The Architects' Journal, Vol. 81 (13 June 1935, pp. 931–933) — Greasley Road, Leek Road Private Housebuilding & Carmountside Cemetery Crematorium Plans (£61,145)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: "The Architects' Journal, Vol. 81 (13 June 1935), pp. 931–933",
    url: 'https://archive.org/details/sim_architects-journal_january-3-june-27-1935_81/page/931/mode/1up',
    accessNote:
      'Verified Internet Archive OCR record logging 3 houses plus 1 shop on Greasley Road, Bucknall for Mr. W. Withington, 9 houses on Leek Road for Mr. R. J. Cooper, 19 houses on Leek Road (Burslem list) for Mr. A. Gurney, and Carmountside Cemetery crematorium plans (£61,145). Corridor-level interwar context only; zero link to 962 Leek Road or Trent Terrace.',
  },
  ia_chemist_and_druggist_1988_05_07_staples: {
    id: 'ia_chemist_and_druggist_1988_05_07_staples',
    label:
      'Chemist & Druggist (7 May 1988, p. 877) — Retail-Pharmacy Listing for G. Staples, Leek Road, Bucknall',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Chemist & Druggist (7 May 1988), p. 877 (IA b19974760M5860)',
    url: 'https://archive.org/details/b19974760M5860/page/877/mode/1up',
    accessNote:
      'Verified Internet Archive OCR record logging a retail-pharmacy listing for G. Staples, Leek Road, Bucknall (no street number printed). Corridor-level retail context only; zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_24235_bucknall_church_colliery_1875: {
    id: 'london_gazette_24235_bucknall_church_colliery_1875',
    label:
      'The London Gazette — Issue 24235, p. 4056 (10 August 1875): Bucknall Church Colliery (Henry Whitehead) Liquidation by Arrangement',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24235, p. 4056 (10 August 1875)',
    url: 'https://www.thegazette.co.uk/London/issue/24235/page/4056',
    accessNote:
      "Visually verified primary notice documenting liquidation by arrangement proceedings in the County Court of Staffordshire at Hanley, Burslem, and Tunstall for Henry Whitehead of Bucknall Church Colliery (also 20 Winton-terrace, Stoke-upon-Trent); first general meeting of creditors at the Saracen's Head Inn, Hanley, on 18 August 1875 (dated 3 August 1875; attorney Henry Hand, Church-side, Macclesfield). Strictly zero link to 962 Leek Road or Trent Terrace.",
  },
  london_gazette_24250_bucknall_church_colliery_1875: {
    id: 'london_gazette_24250_bucknall_church_colliery_1875',
    label:
      'The London Gazette — Issue 24250, p. 4717 (1 October 1875): Bucknall Church Colliery (Henry Whitehead) Adjudged Bankrupt (27 September 1875)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24250, p. 4717 (1 October 1875)',
    url: 'https://www.thegazette.co.uk/London/issue/24250/page/4717',
    accessNote:
      'Visually verified primary notice documenting bankruptcy petition proceedings; Henry Whitehead of Bucknall Church Colliery (also 20 Winton-terrace, Stoke-upon-Trent) adjudged bankrupt on 27 September 1875 (Arthur Challinor, Deputy-Registrar); first general meeting at County Court Office, Cheapside, Hanley, on 18 October 1875. Strictly zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_24299_bucknall_church_colliery_1876: {
    id: 'london_gazette_24299_bucknall_church_colliery_1876',
    label:
      'The London Gazette — Issue 24299, p. 947 (25 February 1876): Bucknall Church Colliery (Henry Whitehead) Dividend Intended',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24299, p. 947 (25 February 1876)',
    url: 'https://www.thegazette.co.uk/London/issue/24299/page/947',
    accessNote:
      'Visually verified primary notice documenting dividend intended in the bankruptcy of Henry Whitehead of Bucknall Church Colliery (also 20 Winton-terrace, Stoke-upon-Trent); creditors to prove debts by 11 March 1876 (dated 17 February 1876; Samuel Hayes, Trustee). Strictly zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_24349_bucknall_church_colliery_1876: {
    id: 'london_gazette_24349_bucknall_church_colliery_1876',
    label:
      'The London Gazette — Issue 24349, p. 4298 (28 July 1876): Bucknall Church Colliery (Henry Whitehead) Dividend of 2s. 11d. in the Pound',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24349, p. 4298 (28 July 1876)',
    url: 'https://www.thegazette.co.uk/London/issue/24349/page/4298',
    accessNote:
      'Visually verified primary notice declaring a dividend of 2s. 11d. in the pound in the bankruptcy of Henry Whitehead of Bucknall Church Colliery (also 20 Winton-terrace, Stoke-upon-Trent), payable by Samuel Hayes, Trustee, at 24 Cheapside, Hanley, from 7 August 1876 (dated 25 July 1876; Paddock and Sons, Solicitors to the Trustee). Strictly zero link to 962 Leek Road or Trent Terrace.',
  },
  hm_inspectors_1884_mineral_statistics_p136_bucknall_collieries: {
    id: 'hm_inspectors_1884_mineral_statistics_p136_bucknall_collieries',
    label:
      'Mining and Mineral Statistics of the United Kingdom for 1884 (H.M. Inspectors of Mines), p. 136 — Hanley List: Hanley and Bucknall, Bucknall (Elijah Lingard, Standing), and Bucknall Church (Whitehead & Co., Standing)',
    repository: 'H.M. Inspectors of Mines (Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef: 'Mining and Mineral Statistics of the United Kingdom for 1884, p. 136 (PDF p. 136)',
    url: 'https://lyrs.org.uk/wp-content/uploads/Document_1884_Mineral_Statistics.pdf',
    accessNote:
      'Verified primary official Parliamentary colliery return (printed p. 136 / PDF p. 136, North Staffordshire District, Hanley postal-address list) recording three distinct colliery entries separately: Hanley and Bucknall (New Hanley and Bucknall Co., Limited; manager J. MacGowan; Coal), Bucknall (Elijah Lingard; Standing), and Bucknall Church (Whitehead & Co.; Standing). Does not establish physical pit coordinates, legal continuity from Henry Whitehead’s 1875–1876 bankruptcy, or any reason beyond the printed Standing status; strictly zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_29060_botteslow_mill_1915: {
    id: 'london_gazette_29060_botteslow_mill_1915',
    label:
      'The London Gazette — Issue 29060, p. 1227 (5 February 1915): Botteslow Mill Company Limited — s.242(3) Companies (Consolidation) Act 1908 Strike-Off Warning',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29060, p. 1227 (5 February 1915)',
    url: 'https://www.thegazette.co.uk/London/issue/29060/page/1227',
    accessNote:
      'Visually verified primary PDF scan recording the 3-month strike-off warning under s.242(3) of the Companies (Consolidation) Act 1908 for Botteslow Mill Company Limited; pairs with the already-ingested dissolution notice in Issue 29171 p. 5020 (25 May 1915). Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_32329_hobson_botteslow_mills_1921: {
    id: 'london_gazette_32329_hobson_botteslow_mills_1921',
    label:
      'The London Gazette — Issue 32329, p. 4055 (20 May 1921): Thomas Hobson (Hobson & Company), Botteslow Mills, Leek-road, Hanley — Insolvency Order No. 1,206',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32329, p. 4055 (20 May 1921)',
    url: 'https://www.thegazette.co.uk/London/issue/32329/page/4055',
    accessNote:
      'Visually verified primary PDF scan recording Insolvency Order No. 1,206 (17 May 1921, petition 12 April 1921) for Thomas Hobson, trading as Hobson & Company, timber and general merchant at Botteslow Mills, Leek-road, Hanley. Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_33056_hobson_botteslow_mills_1925: {
    id: 'london_gazette_33056_hobson_botteslow_mills_1925',
    label:
      'The London Gazette — Issue 33056, p. 4010 (12 June 1925): Thomas Hobson (Botteslow Mills, Hanley) — Release of Trustee Parkin Stanley Booth (11 October 1924)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33056, p. 4010 (12 June 1925)',
    url: 'https://www.thegazette.co.uk/London/issue/33056/page/4010',
    accessNote:
      'Visually verified primary PDF scan recording the release on 11 October 1924 of trustee Parkin Stanley Booth (Liverpool) in the Botteslow Mills bankruptcy of Thomas Hobson. Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_33720_milton_garage_lindop_alexander_1931: {
    id: 'london_gazette_33720_milton_garage_lindop_alexander_1931',
    label:
      'The London Gazette — Issue 33720, p. 3511 (29 May 1931): Partnership Dissolution — Herbert Lindop & Samuel Alexander ("The Milton Garage", Leek-road, Milton / "Lindop and Alexander", Leek-road, Hanley)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33720, p. 3511 (29 May 1931)',
    url: 'https://www.thegazette.co.uk/London/issue/33720/page/3511',
    accessNote:
      'Visually verified primary PDF scan recording the partnership dissolution (from 9 May 1931) of Herbert Lindop and Samuel Alexander, Motor Garage Proprietors and Engineers, formerly trading as "The Milton Garage", Leek-road, Milton, and latterly as "Lindop and Alexander", Leek-road, Hanley. Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_33657_earp_309_leek_road_1930: {
    id: 'london_gazette_33657_earp_309_leek_road_1930',
    label:
      'The London Gazette — Issue 33657, p. 6874 (31 October 1930): Frederick Charles Earp, 309 Leek-road, Hanley, Sausage Casing Merchant (died 10 August 1930)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33657, p. 6874 (31 October 1930)',
    url: 'https://www.thegazette.co.uk/London/issue/33657/page/6874',
    accessNote:
      'Visually verified primary PDF scan recording Frederick Charles Earp of 309 Leek-road, Hanley, Sausage Casing Merchant, who died on 10 August 1930 (will proved 14 October 1930 by Barclays Bank Ltd). Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_32934_lloyd_168_leek_road_1924: {
    id: 'london_gazette_32934_lloyd_168_leek_road_1924',
    label:
      'The London Gazette — Issue 32934, p. 3814 (9 May 1924): Charles Lloyd, 168 Leek-road & 5A Lichfield-street, Hanley, Boot & Shoe Dealer — Insolvency Order (6 May 1924)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32934, p. 3814 (9 May 1924)',
    url: 'https://www.thegazette.co.uk/London/issue/32934/page/3814',
    accessNote:
      'Visually verified primary PDF scan recording Insolvency Order (6 May 1924) for Charles Lloyd, Boot and Shoe Dealer of 168 Leek-road and 5A Lichfield-street, Hanley. Strictly corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_33230_moss_167_leek_road_smallthorne_1926: {
    id: 'london_gazette_33230_moss_167_leek_road_smallthorne_1926',
    label:
      'The London Gazette — Issue 33230, p. 8314 (17 December 1926): Joseph Moss, 167 Leek-road, Smallthorne, Plumber and Painter — Insolvency Order (14 December 1926)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33230, p. 8314 (17 December 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33230/page/8314',
    accessNote:
      'Visually verified primary PDF scan recording Insolvency Order (14 December 1926) for Joseph Moss, Plumber and Painter of 167 Leek-road, Smallthorne. Strictly wider corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
  london_gazette_33863_hulme_61_leek_road_smallthorne_1932: {
    id: 'london_gazette_33863_hulme_61_leek_road_smallthorne_1932',
    label:
      'The London Gazette — Issue 33863, p. 5870 (13 September 1932): Jack Hulme, 38 Church Street & 61 Leek Road, Smallthorne (Smallthorne Wireless & Gramophone Depot / Imperial Window Cleaning Co.) — Insolvency Order (7 September 1932)',
    repository: 'The London Gazette (Official Public Record)',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33863, p. 5870 (13 September 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33863/page/5870',
    accessNote:
      'Visually verified primary PDF scan recording Insolvency Order (7 September 1932) for Jack Hulme of 38 Church Street and 61 Leek Road, Smallthorne (trading as Smallthorne Wireless and Gramophone Depot and Imperial Window Cleaning Company). Strictly wider corridor context with zero link to 962 Leek Road or Trent Terrace.',
  },
} as const satisfies Record<string, SourceRecord>;
