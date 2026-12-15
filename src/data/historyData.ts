import imageManifest from './imageManifest.json';
import type { SourceId } from './sources';

export interface KeyFact {
  label: string;
  value: string;
  sourceIds: SourceId[];
}

export interface AuditCorrection {
  premise: string;
  verdict: string;
  reality: string;
  sourceIds: SourceId[];
}

export interface TimelineEvent {
  year: string;
  era: 'Medieval' | 'Victorian' | 'Edwardian & WWI' | 'Interwar & WWII' | 'Post-War' | 'Modern';
  title: string;
  detail: string;
  sourceIds: SourceId[];
}

export interface ResidentRecord {
  oldNo: string;
  numericOrder: number;
  name: string;
  dates: string;
  tradeOrRole: string;
  biography: string;
  sourceIds: SourceId[];
  highlight?: string;
}

export interface SoldPriceRecord {
  date: string;
  price: string;
  note: string;
  sourceIds: SourceId[];
}

export interface TerraceSale {
  houseNo: string;
  area: string;
  epc: string;
  earliest: string;
  latest: string;
  notes: string;
  isTarget?: boolean;
  sourceIds: SourceId[];
}

export interface VideoLink {
  title: string;
  channel: string;
  url: string;
  description: string;
  sourceIds: SourceId[];
}

export interface ChecklistItem {
  id: string;
  priority: 'Priority 1' | 'Priority 2' | 'Priority 3';
  title: string;
  reference: string;
  detail: string;
  sourceIds: SourceId[];
}

export type GalleryCategory =
  | 'Architecture & 962'
  | 'Historic Photographs'
  | 'Maps & Aerials'
  | 'Archive Records'
  | 'Geology & Mining';

export interface GalleryItem {
  file: string;
  caption: string;
  category: GalleryCategory;
  source: string;
  date: string;
  license: string;
  archiveRef?: string;
  creator?: string;
  licenseUrl?: string;
  sourceUrl?: string;
}

export const KEY_FACTS: KeyFact[] = [
  {
    label: 'Modern Address',
    value: '962 Leek Road, ST1 6AT',
    sourceIds: ['epc_962', 'hmlr_price_paid'],
  },
  {
    label: 'Historic Name',
    value: 'Trent Terrace (renamed early 1950s)',
    sourceIds: ['thepotteries_renaming', 'stoke_archives_renumbering'],
  },
  {
    label: 'Pre-1950s Number',
    value: 'Unproven (awaiting IR 58 / 1950s schedule / HMLR Title)',
    sourceIds: ['tna_ir58_valuation', 'stoke_archives_renumbering', 'hmlr_search_service'],
  },
  {
    label: 'Terrace Position',
    value: '13th bay from River Trent bridge · 12th north of 940 · 9th S of passage',
    sourceIds: ['epc_census_st1_6at', 'osm_terrace'],
  },
  {
    label: 'OS 25-inch Sheet',
    value: 'Staffordshire XII.14 (SJ 898 477)',
    sourceIds: ['tna_ir132_plan', 'alan_godfrey_12_14'],
  },
  {
    label: 'EPC & Floor Area',
    value: 'Band D (64) · 76 m² (EPC 0857-2826-7964-9103-2761; interior uninspected)',
    sourceIds: ['epc_962'],
  },
];

export const AUDIT_CORRECTIONS: AuditCorrection[] = [
  {
    premise: '900s even numbering was active in the 1930s (1939 Register under 962 Leek Road)',
    verdict: 'Disproven',
    reality:
      'Stoke-on-Trent street-renaming tables prove Trent Terrace, Abbey Terrace, Abbey Road and Winton Terrace were absorbed into Leek Road and renumbered (R) in the early 1950s. Seven confirmed 1911–1946 residents carried low mixed odd/even numbers spanning Nos. 24–81.',
    sourceIds: ['thepotteries_renaming', 'london_gazette_1923_dutton', 'stoke_archives_renumbering'],
  },
  {
    premise: 'OS 25-inch Staffordshire Sheet XVIII.2',
    verdict: 'Corrected',
    reality:
      'The terrace sits on Staffordshire Sheet XII.14 (specifically XII.14 SE for Bucknall — TNA Valuation Plan IR 132/6/128), not XVIII.2.',
    sourceIds: ['tna_ir132_plan', 'alan_godfrey_12_14'],
  },
  {
    premise: 'Terrace starts at 940 as an end-terrace (making 962 the 12th bay from the river)',
    verdict: 'Corrected',
    reality:
      'EPC census across 28 certificates proves 938 (florist, 107 m²) + 938a (flat, 64 m²) occupy bay 1 abutting 940, making 940 mid-terrace. The row is 41 physical bays: 21 southern bays (938/938a–978), a central passage, then 20 northern houses (980–1018). No. 962 is the 13th bay from the River Trent bridge (12th house north of 940, 9th bay south of the passage).',
    sourceIds: ['epc_census_st1_6at', 'osm_terrace'],
  },
];

export const TIMELINE: TimelineEvent[] = [
  {
    year: '1066 / 1086',
    era: 'Medieval',
    title: 'Domesday Book — Bucknall ("Buchenole")',
    detail:
      'Held in 1066 by Ketil of Bucknall and by 1086 directly by King William (Pirehill Hundred, 0.33 geld units, 3 ploughlands).',
    sourceIds: ['open_domesday_bucknall'],
  },
  {
    year: '1223–1538',
    era: 'Medieval',
    title: 'Hulton Abbey Cistercian Coal & Fishponds',
    detail:
      'Cistercian monks of Hulton Abbey worked surface coal outcrops around Bucknall and maintained fishponds along the River Trent.',
    sourceIds: ['vch_staffs_vol8', 'thepotteries_hanley_bucknall'],
  },
  {
    year: '1327–1666',
    era: 'Medieval',
    title: 'Early Village Tax Rolls',
    detail:
      '1327 Lay Subsidy lists 18 taxpayers in "Buckenale". 1666 Hearth Tax records 41 chargeable households (largest: John Beech, 5 hearths) plus 29 non-chargeable.',
    sourceIds: ['lay_subsidy_1327', 'hearth_tax_1666', 'pasttrack_21120'],
  },
  {
    year: '1719 / 1868',
    era: 'Victorian',
    title: 'Bucknall School Endowment & Rebuilding',
    detail:
      'Endowed in 1719 under William Shallcross’s will for 12 poor children; rebuilt in 1868 by Henry Ward (architect of Stoke Town Hall).',
    sourceIds: ['vch_staffs_vol8', 'pasttrack_21120'],
  },
  {
    year: '1798',
    era: 'Victorian',
    title: 'Bucknall Land Tax Assessment',
    detail:
      'Bucknall parish landholdings recorded in the 1798 Land Tax Redemption Office quotas and assessments (TNA IR 23/79/16).',
    sourceIds: ['tna_ir23_1798'],
  },
  {
    year: '1845–1846',
    era: 'Victorian',
    title: 'Tithe Apportionment — Finney Fields & Bucknall Plots',
    detail:
      'Tithe apportionment (29 May 1845) and map (1846) for Bucknall, Bagnall & Eaves (B/A/15/420) and Hanley & Shelton (B/A/15/515). Lists "Sandy Finney" and "Big Finney" (plots 227–251) owned by Richard Mountford Baddeley, with John Leese occupying plots 250–251, and John Timmis occupying 24 plots in Bucknall.',
    sourceIds: ['tna_tithe_1845'],
  },
  {
    year: '1859 / 1860 / 1864',
    era: 'Victorian',
    title: 'Biddulph Valley Railway & Bucknall & Northwood Station',
    detail:
      'North Staffordshire Railway’s Biddulph Valley mineral line behind the future terrace had a partial ceremonial opening on 3 August 1859, opened fully to mineral traffic in 1860, and opened to passenger services on 1 June 1864.',
    sourceIds: ['cheshire_east_biddulph', 'thepotteries_hanley_bucknall', 'pasttrack_35675'],
  },
  {
    year: '1864–1890',
    era: 'Victorian',
    title: 'Finney Gardens Pleasure Grounds & 1890 Gazette Notice',
    detail:
      'Theophilus Cartlidge developed his 16-acre nursery into Finney Gardens with rose shows, brass bands, athletic grounds and cricket matches. Formal statutory notice referencing Finney Gardens appears in The London Gazette (Issue 26088, p. 5028, 16 September 1890).',
    sourceIds: ['thepotteries_hanley_bucknall', 'london_gazette_1890_finney'],
  },
  {
    year: '1875–1890',
    era: 'Victorian',
    title: 'Hanley & Bucknall Colliery & Goodwin’s Foundry (1883)',
    detail:
      'Hanley & Bucknall Colliery operated immediately behind the site (Fellbrook). R. Goodwin & Sons opened Ivy House Foundry in 1883; its first casting (20 April 1883) supplied 15 cage guides and 3 gig pulleys to Hanley Colliery Co.',
    sourceIds: ['mindat_hanley_colliery', 'thepotteries_goodwin'],
  },
  {
    year: 'c.1900–1910',
    era: 'Edwardian & WWI',
    title: 'Trent Terrace Construction (41 Bays)',
    detail:
      '41 terraced bays built between Leek Road and the Biddulph Valley line in Flemish bond with Staffordshire blue-brick plinths, chequer string courses, dentil eaves and keystone-and-bracket hood lintels. Measured EPC floor areas average ~77 m² across 28 certificated houses.',
    sourceIds: ['epc_census_st1_6at', 'property_964_listing'],
  },
  {
    year: '1910–1915',
    era: 'Edwardian & WWI',
    title: 'Lloyd George "Domesday" Valuation Survey',
    detail:
      'Every hereditament on Trent Terrace recorded with owner, occupier, rent and plot number in TNA field books IR 58/79861–80011 and record plan IR 132/6/128 (Staffordshire XII.14 SE, Bucknall).',
    sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
  },
  {
    year: '1914–1918',
    era: 'Edwardian & WWI',
    title: 'First World War — Two Confirmed Fallen from Trent Terrace',
    detail:
      'Sam Brereton (No. 41) named in John Bull (7 Nov 1914). Pte Francis James Leese (No. 24) killed in action 21 Mar 1918 (Arras Memorial). Pte Frank Proctor (No. 77, NSR apprentice fitter) died 15 Aug 1918 aged 18 (Londonderry City Cemetery).',
    sourceIds: ['ia_john_bull_1914', 'cwgc_leese', 'fallen_railwaymen_proctor'],
  },
  {
    year: '1917–1969',
    era: 'Interwar & WWII',
    title: 'Staffordshire Record Office Abbey Road / Leek Road Deeds',
    detail:
      'Deed series D4452/2/3/2 (1917 lease) and D4452/2/3/1/1–18 covering Abbey Road / Leek Road, Bucknall, including the 28 July 1938 dedication deed (D4452/2/3/1/9) and 1967/1969 conveyances (/1/15 & /1/18) describing "Leek Road (formerly Abbey Road), Bucknall".',
    sourceIds: ['staffs_ro_d4452'],
  },
  {
    year: '1923',
    era: 'Interwar & WWII',
    title: 'George Henry Dutton, Grocer at 81 Trent Terrace',
    detail:
      'The London Gazette (10 April 1923, Issue 32813, p. 2696) records George Henry Dutton, grocer, at 81 Trent Terrace — establishing No. 81 as the highest attested pre-1950s house number and confirming retail use on the terrace.',
    sourceIds: ['london_gazette_1923_dutton'],
  },
  {
    year: '1937–1938',
    era: 'Interwar & WWII',
    title: 'Resident G. J. Timmis Serves as Lord Mayor of Stoke-on-Trent',
    detail:
      'Alderman George James Timmis, J.P. (61 Trent Terrace) served as Lord Mayor of Stoke-on-Trent for 1937–38, attending the Michelin Athletic Club Sports Day in June 1938.',
    sourceIds: ['stoke_archives_michelin', 'thepotteries_timmis'],
  },
  {
    year: '23 Aug 1942',
    era: 'Interwar & WWII',
    title: 'WWII Bomb Damage Behind Heath House Lane',
    detail:
      'A German bomb fell in a field to the rear of Heath House Lane immediately north of Trent Terrace, damaging nearby houses with no recorded casualties (Staffordshire Past Track 21244).',
    sourceIds: ['pasttrack_21244'],
  },
  {
    year: '24 Jun 1946',
    era: 'Post-War',
    title: 'Alderman George James Timmis Appointed O.B.E.',
    detail:
      'Alderman George James Timmis, J.P. (61 Trent Terrace; Lord Mayor 1937–38; trade union District Secretary) appointed Officer of the Order of the British Empire (O.B.E.) in the Birthday Honours.',
    sourceIds: ['london_gazette_1946_timmis_obe'],
  },
  {
    year: 'Early 1950s',
    era: 'Post-War',
    title: 'Renumbering into Leek Road (938–1018)',
    detail:
      'Stoke-on-Trent’s city-wide street renaming programme absorbed Trent Terrace, Abbey Terrace and Abbey Road into Leek Road and renumbered all houses.',
    sourceIds: ['thepotteries_renaming', 'stoke_archives_renumbering'],
  },
  {
    year: '1956–1964',
    era: 'Post-War',
    title: 'Bucknall Park Opens, Station Closes & Bert Bentley Survey',
    detail:
      'Bucknall Park opened 1956 (17 acres). Regular Leek passenger trains ended 7 May 1956; Bucknall & Northwood Station closed completely 4 June 1962 (limestone freight ran until 1988). Bert Bentley photographed Trent Terrace front and rear in 1963–64.',
    sourceIds: ['pasttrack_38889_38886', 'pasttrack_35675', 'pasttrack_38374', 'commons_brooksbank_1962'],
  },
  {
    year: '1998–2026',
    era: 'Modern',
    title: '31-Year Land Registry Record & Recent Terrace Activity',
    detail:
      '962 Leek Road sold 4 times: 26 Oct 1998 (£13,500), 14 May 1999 (£32,950), 23 Feb 2006 (£80,000), 15 Jan 2007 (£65,000). Neighbouring 2026 sales reached £83,000–£110,000; 956 scheduled for auction 19 Jan 2027.',
    sourceIds: ['hmlr_price_paid', 'companies_house', 'property_956_listing'],
  },
];

export const RESIDENTS: ResidentRecord[] = [
  {
    oldNo: 'No. 24',
    numericOrder: 24,
    name: 'Private Francis James Leese & Louisa Emma Leese',
    dates: 'Attested 1918 (CWGC)',
    tradeOrRole: '2nd/5th Bn North Staffordshire Regiment (WWI Fallen)',
    biography:
      'Son of Thomas and Frances Leese; husband of Louisa Emma Leese of 24 Trent Terrace, Abbey Road, Hanley. Killed in action on 21 March 1918 (opening day of Operation Michael), aged 33. Commemorated on the Arras Memorial, Bay 7–8. CWGC records Louisa Emma Leese as resident at No. 24 after the war.',
    sourceIds: ['cwgc_leese', 'staffs_bmd'],
    highlight: 'WWI Fallen (21 Mar 1918)',
  },
  {
    oldNo: 'No. 38',
    numericOrder: 38,
    name: 'H. F. Cooper',
    dates: '1921–1925 (Vols. 21–24)',
    tradeOrRole: 'Member of the Ceramic Society (from 1921–22)',
    biography:
      'Listed continuously at 38 Trent Terrace, Hanley across Transactions of the Ceramic Society Vols. 21–24 (1921–1925, including Vol. 21 and Vol. 24 p. xii).',
    sourceIds: ['ia_ceramic_soc_v21', 'ia_ceramic_soc_v24'],
  },
  {
    oldNo: 'No. 41',
    numericOrder: 41,
    name: 'Sam Brereton',
    dates: '7 Nov 1914',
    tradeOrRole: 'Resident at 41 Trent Terrace, Abbey Road, Hanley',
    biography:
      'Published in John Bull (#440, Vol. 17, 7 Nov 1914) with full early address "41 Trent Terrace, Abbey Rd., Hanley" — confirming Trent Terrace sat along Abbey Road prior to the 1950s Leek Road consolidation.',
    sourceIds: ['ia_john_bull_1914'],
  },
  {
    oldNo: 'No. 57',
    numericOrder: 57,
    name: 'John Frederick & Annie Maude Mary Matthews',
    dates: '1911–1919',
    tradeOrRole: '1911 Census Household (with son Charles)',
    biography:
      'Recorded in a 1911 Census (TNA RG 14) transcription at "57 Leek Road Trent Terrace, Bucknall" (awaiting direct RG 14 piece check). Annie born c.1865 in Caverswall. John Frederick Matthews died in 1919 aged 55 in Hanley (Staffordshire BMD HAN/096/063).',
    sourceIds: ['tna_1911_census_rg14', 'staffs_bmd'],
  },
  {
    oldNo: 'No. 61',
    numericOrder: 61,
    name: 'Alderman George James Timmis, J.P., O.B.E. & Gladys Timmis',
    dates: '1911 (Bucknall) · 1934–1946 (attested)',
    tradeOrRole: 'Trade Union District Secretary, J.P., O.B.E. · Lord Mayor of Stoke-on-Trent (1937–38)',
    biography:
      'Born 1881 in Hanley (son of Samuel Timmis & Matilda Steventon), educated at Bucknall & Hanley, married Gladys Jones (1905; d. 1960 aged 74, STO/08C/049). Listed in Bucknall (Stoke Rural) in 1911 and at 61 Trent Terrace in 1934. Stoke RDC (1918–21), Stoke City Council (from 1921), Chairman of Juvenile Employment (1924), Water Board, J.P., Lord Mayor of Stoke-on-Trent (1937–38), and appointed O.B.E. on 24 June 1946.',
    sourceIds: [
      'thepotteries_timmis',
      'stoke_archives_michelin',
      'london_gazette_1946_timmis_obe',
      'tna_1911_census_timmis',
      'staffs_bmd',
    ],
    highlight: 'Lord Mayor (1937–38) · O.B.E. (1946)',
  },
  {
    oldNo: 'No. 77',
    numericOrder: 77,
    name: 'Frank, Amy & Private Frank Proctor (Procter)',
    dates: 'Attested 1918 (WWI) · father d. 1947',
    tradeOrRole: "Potter's Decorator (father) · NSR Apprentice Fitter (son, WWI Fallen)",
    biography:
      'Lived at 28 Heathcote Street in the 1911 Census and moved to 77 Trent Terrace by 1918. Son Frank (b. 1900, sisters Dorothy & Gladys) worked as an Apprentice Fitter on the North Staffordshire Railway, enlisted in the 4th Reserve Bn Dorsetshire Regt (41423), and died 15 Aug 1918 aged 18 (Londonderry City Cemetery). Father Frank died Mar 1947 aged 74 (registered as "Procter", LGN/12B/093).',
    sourceIds: ['fallen_railwaymen_proctor', 'findmypast_proctor', 'staffs_bmd'],
    highlight: 'WWI Fallen (15 Aug 1918)',
  },
  {
    oldNo: 'No. 81',
    numericOrder: 81,
    name: 'George Henry Dutton',
    dates: '10 Apr 1923',
    tradeOrRole: 'Grocer, 81 Trent Terrace, Hanley',
    biography:
      'Recorded in The London Gazette (Issue 32813, p. 2696, 10 April 1923) as a grocer at 81 Trent Terrace. Establishes No. 81 as the highest attested pre-1950s house number and proves retail use on Trent Terrace.',
    sourceIds: ['london_gazette_1923_dutton'],
    highlight: 'Highest Pre-1950s No. (81) · Retail',
  },
];

export const SOLD_PRICES_962: SoldPriceRecord[] = [
  {
    date: '26 Oct 1998',
    price: '£13,500',
    note: 'Earliest HM Land Registry digital sale (Freehold)',
    sourceIds: ['hmlr_price_paid'],
  },
  {
    date: '14 May 1999',
    price: '£32,950',
    note: 'Resold 7 months later (+144.1% change; Freehold)',
    sourceIds: ['hmlr_price_paid'],
  },
  {
    date: '23 Feb 2006',
    price: '£80,000',
    note: 'Highest recorded sale price for 962 (Freehold)',
    sourceIds: ['hmlr_price_paid'],
  },
  {
    date: '15 Jan 2007',
    price: '£65,000',
    note: 'Last recorded sale (held 19+ years; Freehold)',
    sourceIds: ['hmlr_price_paid'],
  },
];

export const TERRACE_SALES: TerraceSale[] = [
  {
    houseNo: '938',
    area: '107 m²',
    epc: 'CEPC D',
    earliest: 'Jun 2000 (£29,000)',
    latest: 'Jun 2000 (£29,000)',
    notes: 'Bay 1 corner florist shop (with 938a flat, 64 m² E) abutting 940',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '940',
    area: '71 m²',
    epc: 'D',
    earliest: 'Oct 2005 (£69,500)',
    latest: 'Nov 2018 (£71,000)',
    notes: 'Mid-terrace (bay 2, abuts 938/938a)',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '950',
    area: '78 m²',
    epc: 'D',
    earliest: 'Feb 2001 (£29,500)',
    latest: 'May 2021 (£78,500)',
    notes: 'Synced from ST1 6AT HMLR dataset',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '952',
    area: '78 m²',
    epc: 'D',
    earliest: 'Dec 1998 (£14,000)',
    latest: 'Oct 2020 (£79,000)',
    notes: '4 sales logged',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '954',
    area: '80 m²',
    epc: 'C',
    earliest: 'Mar 2001 (£10,000)',
    latest: 'Oct 2017 (£68,000)',
    notes: 'Peaked at £85,000 in Apr 2007',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '956',
    area: '79 m² EPC (76.0 m² floorplan + 18.9 m² gross cellar)',
    epc: 'D (59)',
    earliest: 'Jun 2013 (£61,000)',
    latest: 'Jun 2013 (£61,000)',
    notes: 'Auction 19 Jan 2027 (guide £29k); main cellar room 4.50 × 3.46 m (15.57 m²) + original brick outbuilding',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at', 'property_956_listing'],
  },
  {
    houseNo: '958',
    area: 'No EPC',
    epc: '—',
    earliest: 'Oct 1999 (£10,500)',
    latest: 'May 2002 (£20,000)',
    notes: '3 sales in 1999–2002',
    sourceIds: ['hmlr_price_paid'],
  },
  {
    houseNo: '962',
    area: '76 m²',
    epc: 'D (64)',
    earliest: '26 Oct 1998 (£13,500)',
    latest: '15 Jan 2007 (£65,000)',
    notes: 'Target property — 13th bay from River Trent bridge (12th north of 940; 4 sales; EPC 0857-2826-7964-9103-2761)',
    isTarget: true,
    sourceIds: ['hmlr_price_paid', 'epc_962'],
  },
  {
    houseNo: '964',
    area: '78 m²',
    epc: 'C (73)',
    earliest: 'Jun 2000 (£19,000)',
    latest: 'Mar 2023 (£69,000)',
    notes: 'EPC 0255-2852-6020-2620-9531; Bond Wolfe auction Dec 2022; 2.73 m ceilings; Council Tax Band A',
    sourceIds: ['hmlr_price_paid', 'epc_964', 'property_964_listing'],
  },
  {
    houseNo: '966',
    area: '78 m²',
    epc: 'C',
    earliest: 'Sep 2002 (£33,500)',
    latest: '10 Mar 2026 (£85,500)',
    notes: 'Recent 2026 comparable',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '968',
    area: '78 m²',
    epc: 'C',
    earliest: 'Jun 2021 (£78,000)',
    latest: 'Jun 2021 (£78,000)',
    notes: 'Single logged sale',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '970',
    area: '75 m²',
    epc: 'D',
    earliest: 'Feb 2003 (£17,500)',
    latest: '19 Jun 2026 (£110,000)',
    notes: 'Highest 2026 sale on the terrace',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '972',
    area: '77 m²',
    epc: 'C',
    earliest: 'Aug 2002 (£33,950)',
    latest: 'Aug 2016 (£72,000)',
    notes: 'Synced from ST1 6AT HMLR dataset',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '974',
    area: '83 m²',
    epc: 'C',
    earliest: 'Dec 2003 (£54,000)',
    latest: '17 Feb 2026 (£83,000)',
    notes: "Noni's Properties Ltd charge 1607 4040 0001",
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at', 'companies_house'],
  },
  {
    houseNo: '976',
    area: '75 m²',
    epc: 'E',
    earliest: 'May 2002 (£27,500)',
    latest: 'Dec 2019 (£68,000)',
    notes: '4 sales logged',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '978',
    area: '77 m²',
    epc: 'F (31)',
    earliest: 'Feb 2014 (£45,000)',
    latest: 'Sep 2022 (£112,000)',
    notes: 'All-time terrace high; south block end-terrace',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '980',
    area: '77 m²',
    epc: 'D',
    earliest: 'Aug 2002 (£28,000)',
    latest: 'Sep 2003 (£39,950)',
    notes: 'North block end-terrace; Blissful Legacy Ltd charge 1514 1196 0001 (Jul 2026)',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at', 'companies_house'],
  },
  {
    houseNo: '982',
    area: '70 m²',
    epc: 'D',
    earliest: 'Nov 1998 (£32,631)',
    latest: 'Nov 2015 (£65,000)',
    notes: 'Peaked at £82,000 in Dec 2006',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '984',
    area: '78 m²',
    epc: 'D',
    earliest: 'Aug 2002 (£31,500)',
    latest: 'Jul 2022 (£98,000)',
    notes: 'Synced from ST1 6AT HMLR dataset',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '986',
    area: '76 m²',
    epc: 'D',
    earliest: 'Feb 2022 (£66,000)',
    latest: 'Feb 2022 (£66,000)',
    notes: 'Single logged sale',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at'],
  },
  {
    houseNo: '988',
    area: '76 m²',
    epc: 'C',
    earliest: 'Nov 1999 (£15,000)',
    latest: 'Nov 2024 (£103,000)',
    notes: '7 sales; HMLR Title SF419010',
    sourceIds: ['hmlr_price_paid', 'epc_census_st1_6at', 'companies_house'],
  },
  {
    houseNo: '994',
    area: '73–81 m² range',
    epc: '—',
    earliest: 'Apr 1995 (£33,000)',
    latest: 'Aug 2020 (£71,000)',
    notes: 'Earliest logged sale in the northern block (1995)',
    sourceIds: ['hmlr_price_paid'],
  },
  {
    houseNo: '1018',
    area: '81 m² EPC (72 m² floorplan)',
    epc: 'D (67)',
    earliest: 'Dec 2009 (£64,000)',
    latest: 'Dec 2009 (£64,000)',
    notes: 'North end-terrace; EPC 6735-5622-1509-0962-7222 (22 Dec 2025, 81 m²; expired 2013 EPC was 75 m²); no cellar; Sold STC 2026 (Debra Timmis)',
    sourceIds: ['hmlr_price_paid', 'epc_1018', 'property_1018_listing'],
  },
];

export const VIDEOS: VideoLink[] = [
  {
    title: 'Carnival of the Queens (1937)',
    channel: 'MACE / BFI Replay',
    url: 'https://www.macearchive.org/films/carnival-queens-1937',
    description: '4m 18s colour/silent archival newsreel (MACE work52470) featuring Abbey Hulton Queens processions.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'The Six Towns (1960)',
    channel: 'MACE / ATV / BFI Player',
    url: 'https://www.macearchive.org/films/six-towns',
    description: '24m 20s B&W federation-anniversary documentary survey of Stoke-on-Trent.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Look Around: 23.09.1964: The Potteries (1964)',
    channel: 'MACE / ATV / BFI Player',
    url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
    description: '25m 42s B&W documentary filmed weeks before Bert Bentley photographed Trent Terrace in October 1964.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'The Caldon Canal — A Cut Above the Rest (1972)',
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/caldon-canal-cut-above-rest',
    description: '17m colour documentary along the parallel Caldon Canal corridor through Hanley, Milton and Cheddleton.',
    sourceIds: ['mace_archive'],
  },
  {
    title: "There's Diamonds Under the Dirt (1972)",
    channel: 'MACE Archive',
    url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
    description: 'Archival Stoke-on-Trent documentary film held by the Media Archive for Central England.',
    sourceIds: ['mace_archive'],
  },
  {
    title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
    channel: '@5DVIDEO (YouTube)',
    url: 'https://www.youtube.com/watch?v=k0Hcpi4JNOg',
    description: 'Archive rail footage running along the Biddulph Valley branch directly behind 962 Leek Road.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Finney Gardens Miniature Railway — Bucknall Park',
    channel: 'YouTube Archive',
    url: 'https://www.youtube.com/watch?v=D9lKTqq31xY',
    description: 'Early footage of the now-closed 7¼-inch gauge steam railway in Bucknall Park adjacent to Finney Gardens.',
    sourceIds: ['youtube_local_films'],
  },
  {
    title: 'Disused & Tracked Down | The Biddulph Valley Way',
    channel: '@GLovesTrains (YouTube)',
    url: 'https://www.youtube.com/watch?v=x901bsel244',
    description: 'Full trackbed walk tracing the southern continuation through Bucknall & Northwood towards Fenton Manor and Stoke.',
    sourceIds: ['youtube_local_films'],
  },
];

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
    reference: 'Staffs RO D4452/2/3/2 (1917); D4452/2/3/1/9 (1938), /15 (1967), /18 (1969)',
    detail:
      'Verify whether the 1917–1969 "Leek Road (formerly Abbey Road), Bucknall" deeds and 28 July 1938 dedication deed cover part of the 938–1018 run.',
    sourceIds: ['staffs_ro_d4452'],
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

export const GALLERY_ITEMS: GalleryItem[] = imageManifest as GalleryItem[];
