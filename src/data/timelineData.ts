import type { TimelineEvent } from './types';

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
      '41 terraced bays built between Leek Road and the Biddulph Valley line in Flemish bond with Staffordshire blue-brick plinths, chequer string courses, dentil eaves and keystone-and-bracket hood lintels. Measured EPC floor areas average ~77 m² across 28 certificated properties (26 houses, 1 top-floor flat at 938a, and 1 commercial shop at 938).',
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
      'Deed series D4452/2/3/1/2 (1917 lease) and D4452/2/3/1/1–19 covering Abbey Road / Leek Road, Bucknall, including the 28 July 1938 dedication deed (D4452/2/3/1/9), deeds D4452/2/3/1/10 (31 Jan 1963) and D4452/2/3/1/11 (15 May 1964) bracketing the Abbey Road to Leek Road renaming window, and 1967/1969 conveyances (/1/15 & /1/18) describing "Leek Road (formerly Abbey Road), Bucknall".',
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
