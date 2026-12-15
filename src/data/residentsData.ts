import type { ResidentRecord } from './types';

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
      'Listed continuously at 38 Trent Terrace, Hanley across Transactions of the Ceramic Society Vols. 21–24 (1921–1925, including Vol. 21, Vol. 22, Vol. 23, and Vol. 24 p. xii).',
    sourceIds: ['ia_ceramic_soc_v21', 'ia_ceramic_soc_v22', 'ia_ceramic_soc_v23', 'ia_ceramic_soc_v24'],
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
