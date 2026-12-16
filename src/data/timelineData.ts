import type { TimelineEvent } from './types';

export const TIMELINE: TimelineEvent[] = [
  {
    id: '1066-domesday-bucknall',
    year: '1066 / 1086',
    era: 'Medieval',
    title: 'Domesday Book — Bucknall ("Buchenole")',
    detail:
      'Held in 1066 by Ketil of Bucknall and by 1086 directly by King William (Pirehill Hundred, 0.33 geld units, 3 ploughlands).',
    sourceIds: ['open_domesday_bucknall'],
  },
  {
    id: '1223-hulton-abbey',
    year: '1223–1538',
    era: 'Medieval',
    title: 'Hulton Abbey Cistercian Coal & Fishponds',
    detail:
      'Founded in 1223 by Henry de Audley with Bucknall lands (royal confirmation 1256 citing a mill and fishery); Cistercian monks of Hulton Abbey (Scheduled Monument 1021284) worked surface coal outcrops around Bucknall and maintained fishponds along the River Trent. Later Hulton manor court frankpledge (1611) covered Bucknall, and "Abbey Bridge" carried the Hanley road over the Trent by 1733.',
    sourceIds: [
      'historic_england_hulton_abbey',
      'vch_staffs_vol3_hulton_abbey',
      'vch_staffs_vol8_hulton',
      'vch_staffs_vol8',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: '1327-early-village-tax-rolls',
    year: '1327–1666',
    era: 'Medieval',
    title: 'Early Village Tax Rolls',
    detail:
      '1327 Lay Subsidy lists 18 taxpayers in "Buckenale". 1666 Hearth Tax records 41 chargeable households (largest: John Beech, 5 hearths) plus 29 non-chargeable.',
    sourceIds: ['lay_subsidy_1327', 'hearth_tax_1666', 'pasttrack_21120'],
  },
  {
    id: '1556-bucknall-water-mills',
    year: '1556–1964',
    era: 'Medieval',
    title: 'Bucknall Water-Mills & George Edwards’ Flint Mill',
    detail:
      'Water-milling in Bucknall is documented from Tudor Chancery proceedings (TNA C 1/1402/86-89, 1556–1558, Bucknall v Bucknall over a water-mill drowning a coalmine) and a 1608 licence to alienate a water mill and lands across Abbey Hulton, Bucknall, and Milton (Staffs RO D1798/H.M.ASTON/18/14). By 1846 Ridgway/Kinnersley deeds (D3272/1/9/12/1-40) record the Bucknall watermill used for grinding flint, its dam, and Wheatley close, followed by 1854–1862 Bucknall Mill flint-mill leases among Ridgway, Taylor & Pearl, Rigby & Co, and Meakin detailing Pool Bank, Mill Pool, and labourer cottages (D3272/1/15/2/3-5). Later 19th–20th century business records of Geoffrey Edwards & Son, flint grinders (Stoke-on-Trent City Archives SD 1395), link directly to George Edwards’ Flint Mill on the River Trent mill race near Finney Gardens, photographed c.1964 before road realignment.',
    sourceIds: [
      'tna_c1_1402_86_89',
      'sro_d1798_aston_18_14',
      'sro_d3272_1_9_12',
      'sro_d3272_1_15_2_3_5',
      'sca_sd1395_edwards',
    ],
  },
  {
    id: '1570-trent-hay-farm',
    year: '1570–1907',
    era: 'Medieval',
    title: 'Trent Hay Farm & Valley Agricultural Landscape',
    detail:
      'Victoria County History (Staffordshire Vol. 8) traces Trent Hay Farm in the Bucknall River Trent valley from 1570 through 1907, corroborated by the 1797 Abbey Mill Estate and Trent Hay deed (Staffs RO D3272/1/21/1/126), anchoring the pre-urban agricultural landscape immediately adjacent to the future Leek Road and Trent Terrace corridor.',
    sourceIds: ['sro_d3272_1_21_1_126', 'vch_staffs_vol8', 'vch_staffs_vol8_hulton'],
  },
  {
    id: '1719-bucknall-school',
    year: '1719 / 1868',
    era: 'Georgian',
    title: 'Bucknall School Endowment & Rebuilding',
    detail:
      'Endowed in 1719 under William Shallcross’s will for 12 poor children (charged on Blakelow Farm, whose 1715–1891 title deeds survive in Staffs RO D3272/1/21/2/1-15) and rebuilt in 1868 by Henry Ward (architect of Stoke Town Hall). Primary Board of Education files (TNA ED 21/15920, ED 21/39686, and ED 21/61010) trace Bucknall Parish and Council School from 1870 to 1939 alongside St Mary the Virgin parish church and the 1870–72 Imperial Gazetteer.',
    sourceIds: [
      'sro_d3272_1_21_2',
      'tna_ed21_15920',
      'tna_ed21_39686',
      'tna_ed21_61010',
      'vch_staffs_vol8_schools',
      'vision_of_britain_bucknall',
      'vch_staffs_vol8',
      'pasttrack_21120',
    ],
  },
  {
    id: '1771-turnpike-acts',
    year: '1771 / 1792',
    era: 'Georgian',
    title: 'Early Hanley–Bucknall–Leek Turnpike Acts (11 Geo. 3 & 32 Geo. 3)',
    detail:
      'Parliamentary Archives Acts of 1771 (11 Geo. 3 c. 87, YHL/PO/PU/1/1771/11G3n135) and 1792 (32 Geo. 3 c. 157, YHL/PO/PU/1/1792/32G3n229) established and renewed turnpike powers over the Newcastle-under-Lyme, Hanley, Bucknall, and Leek road corridor seven decades before the 1840 Act.',
    sourceIds: ['yhl_po_pu_1771_11g3n135', 'yhl_po_pu_1792_32g3n229', 'vch_staffs_vol8_turnpike'],
  },
  {
    id: '1777-caldon-canal-corridor',
    year: '1777–1964',
    era: 'Georgian',
    title: 'Caldon Canal Corridor — Early Plan & 1963–64 Closure File',
    detail:
      'Running parallel to Leek Road immediately west of Trent Terrace through Northwood and Birches Head, the Caldon Canal branch of the Trent & Mersey Canal is documented in an early 19th-century canal plan (Staffs RO D3191/1/2) and in The National Archives 1963–1964 closure and preservation file (TNA COU 1/231). Historic infrastructure including Cromer Road Bridge, an old towpath milemarker, and the Birches Head winding hole survives within 450 m of 962 Leek Road.',
    sourceIds: ['sro_d3191_1_2', 'tna_cou1_231', 'vch_staffs_vol8'],
  },
  {
    id: '1797-abbey-mill-trent-hay-deed',
    year: '1797–1819',
    era: 'Georgian',
    title: 'Abbey Mill Estate, Trent Hay & Bucknall Turnpike Deeds',
    detail:
      'Staffordshire Record Office deed D3272/1/21/1/126 (1797) documents title to the Abbey Mill Estate and Trent Hay in Bucknall, complemented by 1800–1819 Bucknall turnpike corridor deeds (D3272/1/21/1/68-78) tracing pre-Victorian landownership along the valley.',
    sourceIds: ['sro_d3272_1_21_1_126', 'sro_d3272_1_21_1_68_78'],
  },
  {
    id: '1798-bucknall-land-tax',
    year: '1798',
    era: 'Georgian',
    title: 'Bucknall Land Tax Assessment',
    detail:
      'Bucknall parish landholdings recorded in the 1798 Land Tax Redemption Office quotas and assessments (TNA IR 23/79/16) and the continuous 1781–1831 Staffordshire Quarter Sessions Land Tax series (Staffs RO Q/RPL/5/22).',
    sourceIds: ['tna_ir23_1798', 'sro_qrpl_5_22'],
  },
  {
    id: '1813-turnpike-trust-bridge-directories',
    year: '1813–1875',
    era: 'Georgian',
    title: 'Turnpike Trust Accounts, 1830 Bucknall Bridge & White’s Directories',
    detail:
      'Following the 1813 Hanley and Bucknall Turnpike Act (53 Geo. III c. 135), annual accounts of the Newcastle-under-Lyme & Leek Turnpike Trust survive for 1823–1875 (Staffs RO Q/RUt/3/31/1-51), flanked by 1862 and 1864 London Gazette trust notices. Bucknall Bridge over the River Trent was rebuilt in 1830 (VCH Vol. 8), and William White’s 1834 and 1851 Staffordshire Directories record Bucknall’s village trades, mills, and turnpike connections.',
    sourceIds: [
      'sro_qrut_3_31_1_51',
      'london_gazette_1862_turnpike',
      'london_gazette_1864_turnpike',
      'vch_staffs_vol8_turnpike',
      'ia_whites_1834_staffs',
      'ia_whites_1851_staffs',
    ],
  },
  {
    id: '1840-leek-road-turnpike-act',
    year: '1840–1842',
    era: 'Victorian',
    title: 'Leek Road Turnpike Act (3 & 4 Vict. c. 116)',
    detail:
      'Enacted Parliamentary Turnpike Act — Newcastle-under-Lyme Roads Act 1840 (3 & 4 Vict. c. 116) — authorised the improved Hanley–Bucknall–Leek turnpike corridor along what later became Abbey Road and Leek Road, establishing the highway frontage along which Trent Terrace was subsequently built.',
    sourceIds: ['ukla_1840_turnpike', 'vch_staffs_vol8_turnpike'],
  },
  {
    id: '1845-tithe-apportionment-finney',
    year: '1845–1846',
    era: 'Victorian',
    title: 'Tithe Apportionment — Finney Fields & Bucknall Plots',
    detail:
      'Tithe apportionment (29 May 1845) and map (1846) for Bucknall, Bagnall & Eaves (B/A/15/420) and Hanley & Shelton (B/A/15/515). Lists "Sandy Finney" and "Big Finney" (plots 227–251) owned by Richard Mountford Baddeley, with John Leese occupying plots 250–251, and John Timmis occupying 24 plots in Bucknall.',
    sourceIds: ['tna_tithe_1845'],
  },
  {
    id: '1851-ubberley-lilly-dale-colliery-explosions',
    year: '1851 / 1881',
    era: 'Victorian',
    title: 'Ubberley & Lilly Dale Colliery Explosions & Mineral Leases',
    detail:
      'Home Office records document the 1851 Ubberley Colliery explosion (TNA HO 45/3493), followed three decades later by the 1881 Lilly Dale Colliery explosion questioned in Parliament (Hansard, 1881). Local mineral leases and plans — including the 1867 Bucknall colliery lease (Staffs RO D3272/5/20/2/52), Cheffins’ colliery plan (D997/Maps/23), and the 1898 Abbey Hulton/Bucknall mining lease (Stoke-on-Trent City Archives SD4842/35/1) — map the underlying Coal Measures.',
    sourceIds: [
      'tna_ho45_3493',
      'hansard_1881_lilly_dale',
      'sro_d3272_5_20_2_52',
      'sro_d997_maps_23',
      'sca_sd4842_35_1',
    ],
  },
  {
    id: '1859-biddulph-valley-railway',
    year: '1859 / 1860 / 1864',
    era: 'Victorian',
    title: 'Biddulph Valley Railway & Bucknall & Northwood Station',
    detail:
      'North Staffordshire Railway’s Biddulph Valley mineral line behind the future terrace had a partial ceremonial opening on 3 August 1859, opened fully to mineral traffic in 1860, and opened to passenger services on 1 June 1864. Statutory transfer and operational history are anchored by the enacted Longton, Adderley Green and Bucknall Railway (Transfer) Act 1894 (57 & 58 Vict. c. xciii), Parliamentary Archives plans and Acts (YHL/PO/PB/3/plan1866/L8; YHL/PO/PB/1/1894/57and58V1n145), and TNA BT, MT 6, and RAIL series files.',
    sourceIds: [
      'ukla_1894_railway_transfer',
      'tna_bt41_786_4249',
      'yhl_po_pb_1866_l8',
      'tna_bt285_274',
      'tna_mt6_76_5',
      'tna_mt6_457_16',
      'yhl_po_pb_1894_n145',
      'tna_mt6_975_1',
      'tna_mt6_2565_10',
      'tna_rail532_47',
      'tna_rail1057_3039',
      'thepotteries_hanley_bucknall',
      'pasttrack_35675',
    ],
  },
  {
    id: '1864-finney-gardens',
    year: '1864–1935',
    era: 'Victorian',
    title: 'Finney Gardens Pleasure Grounds, Events & 1925–1935 Tipping',
    detail:
      'Theophilus Cartlidge developed his 16-acre nursery into Finney Gardens with rose shows, athletic grounds, and cricket matches, hosting a major brass band contest reported in The Musical Times (1 Aug 1877). London Gazette notices (1890–1892, Issues 26088, 26090, 26164, 26185, 26277) document Mary Price’s Finney Gardens insolvency proceedings alongside The Builder (29 Jul 1899). Municipal Health Reports record 408 loads of refuse tipped at Finney Gardens in 1925 (Wellcome b30139417) and 3,668 tons of controlled tipping in 1935.',
    sourceIds: [
      'musical_times_1877_finney',
      'london_gazette_1890_finney',
      'london_gazette_1890_price_26090',
      'london_gazette_1891_price_26164',
      'london_gazette_1891_price_26185',
      'london_gazette_1892_price_26277',
      'the_builder_1899_finney',
      'stoke_annual_report_1925',
      'stoke_annual_report_1935',
      'thepotteries_hanley_bucknall',
    ],
  },
  {
    id: '1869-hanley-bucknall-colliery-goodwin',
    year: '1867–1932',
    era: 'Victorian',
    title: 'Hanley & Bucknall Colliery (1867–1932) & Goodwin’s Foundry (1883)',
    detail:
      'Primary parliamentary, corporate, Chancery, statutory, trade, and geological records trace Hanley & Bucknall Colliery (Fellbrook) and Central Colliery from the 1867 company registration (TNA BT 31/1376/3816) and 1869 House of Commons Return through further BT 31/BT 34 corporate files (1874, 1880, 1883, and Central Colliery 1918–1932), Chancery proceedings (TNA PL 31/398/1; PL 31/375/3), London Gazette notices (1874, 1879, 1883, 1899, 1905), The Mining Journal (1885), an 1892 Alcock lease opinion (SD4842/42/72), and Wheelton Hind’s 1894 Coal Measures monograph. Nearby, R. Goodwin & Sons opened Ivy House Foundry in 1883; its first casting (20 Apr 1883) supplied 15 cage guides and 3 gig pulleys to Hanley Colliery Co.',
    sourceIds: [
      'tna_bt31_1376_3816',
      'hoc_return_1869_colliery',
      'tna_bt31_1963_8315',
      'london_gazette_1874_colliery',
      'london_gazette_1879_colliery',
      'tna_bt31_2725_14734',
      'tna_bt31_3216_18760',
      'tna_bt34_337_18760',
      'london_gazette_1883_colliery_25259',
      'mining_journal_1885_colliery',
      'tna_pl31_398_1',
      'tna_pl31_375_3',
      'tna_sd4842_42_72',
      'wheelton_hind_1894',
      'london_gazette_1899_colliery',
      'london_gazette_1905_colliery',
      'london_gazette_1905_colliery_27779',
      'tna_bt31_23980_149770',
      'thepotteries_goodwin',
    ],
  },
  {
    id: '1881-bucknall-railway-bill',
    year: '1881',
    era: 'Victorian',
    title: 'Longton, Adderley Green & Bucknall Railway Parliamentary Bill',
    detail:
      'London Gazette statutory notice (November 1881) advertising the Longton, Adderley Green & Bucknall Railway Bill for further powers and arrangements along the Bucknall mineral corridor.',
    sourceIds: ['london_gazette_1881_railway_bill'],
  },
  {
    id: '1884-elijah-brookes-29-abbey-road',
    year: '2 Sep 1884',
    era: 'Victorian',
    title: 'Earliest Verified Abbey Road Tradesman — Elijah Brookes (29 Abbey Road)',
    detail:
      'Elijah Brookes, Machinist, of 29 Abbey Road, Hanley registered Design No. 12184 (Class 1 metal goods: toasting forks) on 2 September 1884 (TNA BT 51/7/12184 / C10158607) — the earliest verified National Archives primary tradesman/resident record along the Abbey Road corridor.',
    sourceIds: ['tna_bt51_12184'],
  },
  {
    id: '1895-wellington-ward-hanley',
    year: '1895',
    era: 'Victorian',
    title: 'Creation of Wellington Ward, County Borough of Hanley',
    detail:
      'An 1895 Order in Council gazetted in The London Gazette divided Hanley into municipal wards, placing the Abbey Road / Northwood corridor within Wellington Ward.',
    sourceIds: ['london_gazette_1895_wellington_ward'],
  },
  {
    id: '1900-potteries-tramway-railway-no4',
    year: '1900',
    era: 'Victorian',
    title: 'Potteries Light Railways (Extensions) Order — Railway No. 4',
    detail:
      'The London Gazette (1900) published statutory notice of Railway No. 4 under the Potteries Light Railways (Extensions) Order, proposing electric tramway infrastructure along the Hanley–Abbey Road–Bucknall approach.',
    sourceIds: ['london_gazette_1900_tramway'],
  },
  {
    id: '1900-trent-terrace-construction',
    year: 'c.1900–1910',
    era: 'Edwardian & WWI',
    title: 'Trent Terrace Construction (41 Bays)',
    detail:
      '41 terraced bays built between Leek Road and the Biddulph Valley line in Flemish bond with Staffordshire blue-brick plinths, chequer string courses, dentil eaves and keystone-and-bracket hood lintels. Measured EPC floor areas average ~77 m² across 28 certificates across 27 bays (26 houses, flat 938a, and shop 938).',
    sourceIds: ['epc_census_st1_6at', 'property_964_listing'],
  },
  {
    id: '1910-lloyd-george-valuation',
    year: '1910–1915',
    era: 'Edwardian & WWI',
    title: 'Lloyd George "Domesday" Valuation Survey',
    detail:
      'Every hereditament on Trent Terrace recorded with owner, occupier, rent and plot number in TNA field books IR 58/79861–80011 and record plan IR 132/6/128 (Staffordshire XII.14 SE, Bucknall).',
    sourceIds: ['tna_ir58_valuation', 'tna_ir132_plan'],
  },
  {
    id: '1911-bucknall-hospital-corridor',
    year: '1911–1966',
    era: 'Edwardian & WWI',
    title: 'Bucknall Infectious Diseases Hospital (TNA & Hansard)',
    detail:
      'Bucknall Hospital on Eaves Lane served the Potteries as the municipal isolation and infectious diseases hospital. National Archives files (TNA MH 48/413, DT 33/1528, DT 35/241) and a 1956 House of Commons Hansard reply trace its administration, nurse training, and post-war NHS transition.',
    sourceIds: ['tna_mh48_413', 'tna_dt33_1528', 'tna_dt35_241', 'hansard_1956_bucknall_hospital'],
  },
  {
    id: '1913-all-saints-chapelry',
    year: '1913',
    era: 'Edwardian & WWI',
    title: 'All Saints, Hanley Consolidated Chapelry Assigned',
    detail:
      'An Order in Council published in The London Gazette (1913) assigned the consolidated chapelry of All Saints, Hanley, reorganising the ecclesiastical boundaries immediately south-west of the Trent Terrace corridor.',
    sourceIds: ['london_gazette_1913_all_saints'],
  },
  {
    id: '1913-hanley-attestation-wwi-fallen',
    year: '1913–1918',
    era: 'Edwardian & WWI',
    title: 'Earliest Hanley Attestation & Two Confirmed WWI Fallen',
    detail:
      'W. Callear (16, Trent-terr., Hanley) appears in John Bull on 19 Jul 1913 — the earliest exact-date Hanley postal attestation, lowering the attested floor to No. 16 — followed by Sam Brereton (No. 41, 7 Nov 1914). Pte Francis James Leese (No. 24) was killed in action 21 Mar 1918 (Arras Memorial) and Pte Frank Proctor (No. 77, NSR apprentice fitter) died 15 Aug 1918 aged 18 (Londonderry City Cemetery).',
    sourceIds: [
      'ia_john_bull_1913',
      'ia_john_bull_1914',
      'cwgc_leese',
      'fallen_railwaymen_proctor',
    ],
  },
  {
    id: '1917-wwi-gas-cylinder-depot',
    year: '1917–1920',
    era: 'Edwardian & WWI',
    title: 'WWI National Poison Gas Cylinder Depot & Matron Ellen Payne M.B.E.',
    detail:
      'During the First World War, the Ministry of Munitions operated a National Poison Gas Cylinder Depot at Bucknall Saw Mills on the Abbey Road / Leek Road corridor (July 1917 Cadman lease, Staffs RO D4452/2/3/1/1). HMSO History of the Ministry of Munitions (Vol. 11) records 459 gas-escape incidents at Bucknall, The Builder (9 Jan 1920, p. 32) advertises Government surplus cylinders at "Cylinder Depot, Abbey-road, Hanley, Staffs.", and the 1920 Honours lists (London & Edinburgh Gazettes) record the M.B.E. awarded to Matron Ellen Payne of the Ambulance Station at the Bucknall Cylinder Filling Depot.',
    sourceIds: [
      'hmso_munitions_vol11',
      'tna_d4452_1_1',
      'ia_builder_1920_cylinder_depot',
      'london_gazette_1920_ellen_payne',
      'edinburgh_gazette_1920_ellen_payne',
    ],
  },
  {
    id: '1917-abbey-road-deeds-liquidation',
    year: '1917–1981',
    era: 'Interwar & WWII',
    title: 'Staffordshire Record Office Abbey Road / Leek Road Deeds & Liquidation',
    detail:
      'Deed series D4452/2/3/1/1–19 covering Bucknall Saw Mills and Abbey Road / Leek Road, Bucknall: the July 1917 Cadman lease (/1/1) and 1917 lease (/1/2), 1924–1938 deed schedules (/1/3, Homer/Cadman/Cowlishaw/Bucknall Saw Mills Ltd), interim 1920s–1960s estate conveyances and leases (/1/4, /1/5, /1/6, /1/8, /1/12, /1/18), 28 July 1938 Abbey Road dedication deed to Stoke-on-Trent Corporation (£21, /1/9), 31 January 1963 Abbey Road conveyance (/1/10) and 15 May 1964 Leek Road conveyance (/1/11) recording the adjacent parcel’s conveyancing wording shift after the early-1950s (by Nov 1953) street renaming, 1965–1969 conveyances to Bridgwood, Clover Dairies, Kelsall, Hardy (/1/15 reciting "Leek Road (formerly Abbey Road)"), and Tunstall (/1/13–17, /1/19), and the 1980–1981 company liquidation (London Gazette Issues 48276 & 48542).',
    sourceIds: [
      'staffs_ro_d4452',
      'tna_d4452_1_1',
      'tna_d4452_1_3',
      'tna_d4452_1_4',
      'tna_d4452_1_5',
      'tna_d4452_1_6',
      'tna_d4452_1_8',
      'tna_d4452_1_9',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'tna_d4452_1_12',
      'tna_d4452_1_13',
      'tna_d4452_1_14',
      'tna_d4452_1_16',
      'tna_d4452_1_15',
      'tna_d4452_1_17',
      'tna_d4452_1_18',
      'tna_d4452_1_19',
      'london_gazette_1980_liquidation',
      'london_gazette_1980_liquidator',
      'london_gazette_1981_sawmills_final',
    ],
  },
  {
    id: '1922-bucknall-incorporation-lockett',
    year: '1922–1927',
    era: 'Interwar & WWII',
    title: 'Bucknall Incorporated into Stoke-on-Trent & Local Trade (1927)',
    detail:
      'Bucknall parish was incorporated into the County Borough of Stoke-on-Trent in 1922 (VCH Vol. 8), uniting the administrative governance of both ends of Trent Terrace. Five years later, The London Gazette (1927) records Bucknall blacksmith Thomas Lockett in bankruptcy proceedings, documenting local craft trades along the village corridor.',
    sourceIds: ['vch_staffs_vol8_county_borough', 'london_gazette_1927_lockett'],
  },
  {
    id: '1923-george-henry-dutton-81',
    year: '1922–1923',
    era: 'Interwar & WWII',
    title: 'George Henry Dutton at 81 Trent Terrace (Deed of Assignment)',
    detail:
      'The London Gazette (10 April 1923, Issue 32813, p. 2696) records a Deed of Assignment dated 30 November 1922 for George Henry Dutton, "Potter’s Manager, formerly carrying on business as a Grocer at 215 Leek Road, Abbey Hulton", residing at 81 Trent Terrace — establishing No. 81 as the highest attested pre-1950s house number on the terrace.',
    sourceIds: ['london_gazette_1923_dutton'],
  },
  {
    id: '1930-council-repairs-tender',
    year: '1930–1931',
    era: 'Interwar & WWII',
    title: 'Stoke-on-Trent Town Council Repairs Tender for Trent Terrace, Bucknall',
    detail:
      'Stoke-on-Trent Town Council invited tenders (closing 14 January 1931) issued by Town Clerk E. B. Sharpley for municipal repairs to houses at "Trent-terr., Bucknall" (The Builder, 26 Dec 1930 p. 1100 & 2 Jan 1931 p. 30) — the first primary-source record of municipal repair works at Trent Terrace, confirming "Trent Terrace, Bucknall" remained in official civic use in 1931.',
    sourceIds: ['ia_builder_1930_trent_terrace', 'ia_builder_1931_trent_terrace'],
  },
  {
    id: '1933-sutton-dwellings-abbey-hulton',
    year: '1934–1981',
    era: 'Interwar & WWII',
    title: 'Sutton Dwellings Trust Estate at Abbey Hulton',
    detail:
      'The William Richard Sutton Dwellings Trust established a major model charitable housing estate at Abbey Hulton immediately north-east of Trent Terrace. Estate administration is preserved at The London Archives in the indexed tenants register (ACC/2983/219, 1934–1964) and provincial estate photographs (ACC/2983/255/1-46, 1938–1981).',
    sourceIds: ['tla_acc2983_219', 'tla_acc2983_255', 'vch_staffs_vol8_county_borough'],
  },
  {
    id: '1935-interwar-housing-mains',
    year: '1935–1939',
    era: 'Interwar & WWII',
    title: 'Interwar Leek Road Housing & Abbey Road Electricity Mains Diversion',
    detail:
      'The Electrical Review records 86 houses approved on Leek Road, Bucknall for J. Withington (8 Mar 1935, p. 35) and a £2,300 diversion of electricity mains in Abbey Road, Hanley (3 Mar 1939, p. 27), alongside interwar municipal estates along the corridor (Leek Road, Hanley: 172 houses; Newhouse Farm, Bucknall: 508; Townsend, Bucknall: 262), Trent (formerly Leek Road) Council Infants’ School (opened 1913), branch libraries at Abbey Hulton (1938) and Bucknall (1955), and Lawn Cemetery on Leek Road (1940).',
    sourceIds: [
      'ia_electrical_review_1935',
      'ia_electrical_review_1939',
      'vch_staffs_vol8_county_borough',
      'vch_staffs_vol8_schools',
      'vch_staffs_vol8_hulton',
    ],
  },
  {
    id: '1937-lord-mayor-timmis',
    year: '1937–1939',
    era: 'Interwar & WWII',
    title: 'Resident G. J. Timmis Serves as Lord Mayor & Deputy Lord Mayor',
    detail:
      'Alderman George James Timmis, J.P. (61 Trent Terrace) served as Lord Mayor of Stoke-on-Trent for 1937–38, attending the Michelin Athletic Club Sports Day in June 1938; the 28 July 1938 Abbey Road land dedication deed (D4452/2/3/1/9) was executed during his mayoral term. The 1938 Longton Hospital Annual Report (Wellcome b31695358, 27 January 1939) further attests him serving as Deputy Lord Mayor.',
    sourceIds: [
      'stoke_archives_michelin',
      'thepotteries_timmis',
      'tna_d4452_1_9',
      'wellcome_longton_hospital_1938',
    ],
  },
  {
    id: '1941-cassel-hospital-ash-hall',
    year: '1941–1945',
    era: 'Interwar & WWII',
    title: 'Cassel Hospital Evacuated to Ash Hall, Bucknall',
    detail:
      'Wellcome Collection records document the wartime evacuation of the Cassel Hospital for Functional Nervous Disorders from Swaylands, Kent to Ash Hall, Bucknall (1941–1945), bringing pioneering psychotherapy and medical staff to the parish during WWII.',
    sourceIds: ['wellcome_cassel_ash_hall'],
  },
  {
    id: '1942-wwii-bomb-damage',
    year: '23 Aug 1942',
    era: 'Interwar & WWII',
    title: 'WWII Bomb Damage Behind Heath House Lane',
    detail:
      'A German bomb fell in a field to the rear of Heath House Lane immediately north of Trent Terrace, damaging nearby houses with no recorded casualties (Staffordshire Past Track 21244).',
    sourceIds: ['pasttrack_21244'],
  },
  {
    id: '1946-timmis-obe',
    year: '18 Jun 1946',
    era: 'Post-War',
    title: 'Alderman George James Timmis Appointed O.B.E.',
    detail:
      'Alderman George James Timmis, J.P. (61 Trent Terrace; Lord Mayor 1937–38; trade union District Secretary) was appointed Officer of the Order of the British Empire (O.B.E.) in the Birthday Honours, gazetted on 18 June 1946 (London Gazette Supplement 37617, p. 3125; formally gazetted 24 June 1946).',
    sourceIds: ['london_gazette_1946_timmis_obe'],
  },
  {
    id: '1948-a52-bridge-sawmills-sidings',
    year: '1948–1956',
    era: 'Post-War',
    title: 'A.52 Bucknall Bridge Strengthening & Saw Mills Private Sidings',
    detail:
      'Engineering (Vol. 166, p. 59, 1948; reporting Fletcher’s structural paper) documents post-war strengthening works on the A.52 Bucknall bridge, the 1948 Marketing Survey of the United Kingdom profiles the Stoke-on-Trent commercial district, and the 1956 British Railways Official Handbook of Stations confirms private rail sidings serving Bucknall Saw Mills on the Biddulph Valley line.',
    sourceIds: [
      'ia_engineering_1948_bridge',
      'ia_marketing_survey_1948',
      'ia_handbook_stations_1956',
    ],
  },
  {
    id: '1953-renumbering-leek-road',
    year: '1953–1983',
    era: 'Post-War',
    title: 'Renumbering into Leek Road (938–1018) & Post-1950s Residents',
    detail:
      'Stoke-on-Trent’s phased post-war street renaming programme absorbed Trent Terrace, Abbey Terrace and Abbey Road into Leek Road and renumbered all houses. Journal of the British Interplanetary Society (Nov 1953, p. 68) already lists member #2157 George Ronald Bourne at "1039, Leek Road, Bucknall, Stoke-on-Trent, Staffs.", establishing a dated November 1953 terminus ante quem for the 1000s Leek Road numbering immediately north of Trent Terrace, while Staffordshire Record Office deeds D4452/2/3/1/10 (31 Jan 1963) and D4452/2/3/1/11 (15 May 1964) record the adjacent parcel’s conveyancing wording shift. Verified London Gazette probate notices subsequently attest Arthur Bratt Chell at 980 Leek Road (Bay 22, 1967), Mary Jane Lawton at 978 Leek Road (Bay 21, 1969), and May Billings at 964 Leek Road (Bay 14, immediately next door to 962, 1983).',
    sourceIds: [
      'thepotteries_renaming',
      'stoke_archives_renumbering',
      'ia_jbis_1953_1039_leek_road',
      'tna_d4452_1_10',
      'tna_d4452_1_11',
      'london_gazette_1967_chell_980',
      'london_gazette_1969_lawton_978',
      'london_gazette_1983_billings_964',
    ],
  },
  {
    id: '1956-bucknall-park-bentley-survey',
    year: '1956–1964',
    era: 'Post-War',
    title: 'Bucknall Park Opens, Station Closes & Bert Bentley Survey',
    detail:
      'Bucknall Park opened 1956 (17 acres). Regular Leek passenger trains ended 7 May 1956; Bucknall & Northwood Station closed completely 4 June 1962 (goods/mineral traffic continued on the line after passenger closure). Bert Bentley photographed Trent Terrace front and rear in 1963–64.',
    sourceIds: [
      'pasttrack_38889_38886',
      'pasttrack_35675',
      'pasttrack_38374',
      'commons_brooksbank_1962',
    ],
  },
  {
    id: '1972-river-trent-realignment-traffic-order',
    year: '1972–1974',
    era: 'Post-War',
    title: 'River Trent Realignment (1972), EA Station 4040 & Traffic Order (1974)',
    detail:
      'The London Gazette (1972) records statutory works realigning the River Trent channel at Bucknall — now monitored by Environment Agency gauging station 4040 (Bucknall) within Flood Alert Area 033WAF309 — followed in 1974 by a Leek Road traffic regulation order governing the A5009 corridor.',
    sourceIds: [
      'london_gazette_1972_trent_realignment',
      'ea_station_4040',
      'ea_flood_alert_033waf309',
      'london_gazette_1974_traffic_order',
    ],
  },
  {
    id: '1991-river-trent-footpath-diversion',
    year: '1991',
    era: 'Modern',
    title: 'River Trent Valley Footpath Diversion Order',
    detail:
      'The London Gazette (1991) published the statutory public footpath diversion order along the River Trent valley corridor at Bucknall.',
    sourceIds: ['london_gazette_1991_footpath'],
  },
  {
    id: '1998-land-registry-terrace-activity',
    year: '1995–2026',
    era: 'Modern',
    title: '31-Year Land Registry Record & Recent Terrace Activity',
    detail:
      '962 Leek Road sold 4 times: 26 Oct 1998 (£13,500), 14 May 1999 (£32,950), 23 Feb 2006 (£80,000), 15 Jan 2007 (£65,000). Neighbouring 2026 sales reached £83,000–£110,000; 956 scheduled for auction 19 Jan 2027.',
    sourceIds: ['hmlr_price_paid', 'companies_house', 'property_956_listing'],
  },
  {
    id: '2011-aqma-stoke-leek-rail-debate',
    year: '2011–2021',
    era: 'Modern',
    title: 'Stoke-on-Trent AQMA (2011) & Stoke-to-Leek Rail Reopening Debate (2021)',
    detail:
      'Stoke-on-Trent City Council designated the city-wide Air Quality Management Area (Planning Data entity 35060) covering the A5009 Leek Road corridor in 2011. In 2021, a Westminster Hall Parliamentary debate (Hansard) examined proposals to reopen the Stoke-to-Leek railway corridor running directly behind Trent Terrace.',
    sourceIds: ['planning_stoke_aqma_35060', 'hansard_2021_stoke_leek_rail'],
  },
];
