import type { SourceRecord } from './overviewSources';

export const CORE_SOURCES = {
  companies_house: {
    id: 'companies_house',
    label: 'Companies House Register (incl. Title SF419010)',
    repository: 'Companies House',
    sourceTier: 'official',
    archiveRef: 'Charges 1607 4040 0001 / 1514 1196 0001 / SF419010',
    url: 'https://find-and-update.company-information.service.gov.uk/search?q=Leek+Road+Bucknall',
    accessNote:
      'Search portal covering multiple terrace company charges (1607 4040 0001, 1514 1196 0001) and Title SF419010.',
  },
  open_domesday_bucknall: {
    id: 'open_domesday_bucknall',
    label: 'Domesday Book — Bucknall (Phillimore 1,34)',
    repository: 'Open Domesday / The National Archives',
    sourceTier: 'secondary',
    archiveRef: 'Phillimore 1,34',
    url: 'https://opendomesday.org/place/SJ9047/bucknall/',
  },
  lay_subsidy_1327: {
    id: 'lay_subsidy_1327',
    label: '1327 Staffordshire Lay Subsidy Roll',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA E 179/177/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4324862',
    accessNote:
      'Original at Kew; transcribed in Collections for a History of Staffordshire (Vol. 7).',
  },
  hearth_tax_1666: {
    id: 'hearth_tax_1666',
    label: '1666 Staffordshire Hearth Tax Return',
    repository: 'The National Archives',
    sourceTier: 'primary',
    archiveRef: 'TNA E 179/256/31',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4331853',
    accessNote:
      'Original at Kew; transcribed in Collections for a History of Staffordshire (1921).',
  },
  vch_staffs_vol8: {
    id: 'vch_staffs_vol8',
    label: 'VCH Staffordshire Vol. 8',
    repository: 'British History Online',
    sourceTier: 'secondary',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8',
  },
  vch_staffs_vol8_turnpike: {
    id: 'vch_staffs_vol8_turnpike',
    label:
      'VCH Staffordshire Vol. 8 pp. 142–154 (Turnpike Act 3 & 4 Vict. c. 116, Northwood Park 1907 & William Ridgway’s Hamlet)',
    repository: 'British History Online / Statute 3 & 4 Vict. c. 116',
    sourceTier: 'secondary',
    archiveRef: '3 & 4 Vict. c. 116 (VCH Staffs Vol. 8 pp. 142–154)',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp142-154',
    accessNote:
      'VCH Staffs Vol. 8 pp. 142–154 contain zero occurrences of "Trent Terrace" or "Abbey Road" and apply strictly to the wider Hanley–Bucknall corridor, never as direct evidence for the 41-bay terrace.',
  },
  vch_staffs_vol3_hulton_abbey: {
    id: 'vch_staffs_vol3_hulton_abbey',
    label: 'VCH Staffordshire Vol. 3 pp. 235–237 (Houses of Cistercian Monks: The Abbey of Hulton)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 3 pp. 235–237',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol3/pp235-237',
  },
  vch_staffs_vol8_hulton: {
    id: 'vch_staffs_vol8_hulton',
    label: 'VCH Staffordshire Vol. 8 pp. 247–252 (Hulton — Abbey Bridge, Colliery & Lawn Cemetery)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 247–252',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp247-252',
  },
  vch_staffs_vol8_county_borough: {
    id: 'vch_staffs_vol8_county_borough',
    label:
      'VCH Staffordshire Vol. 8 pp. 259–271 (County Borough since 1910 — Housing Estates & Libraries)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 259–271',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp259-271',
  },
  vch_staffs_vol8_schools: {
    id: 'vch_staffs_vol8_schools',
    label:
      'VCH Staffordshire Vol. 8 pp. 307–328 (Stoke-on-Trent Schools — Trent Infants, Bucknall & Northwood Schools)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 307–328',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp307-328',
  },
  vision_of_britain_bucknall: {
    id: 'vision_of_britain_bucknall',
    label: 'A Vision of Britain through Time — Bucknall (Historical Gazetteer & Census Profile)',
    repository: 'GB Historical GIS / University of Portsmouth',
    sourceTier: 'secondary',
    archiveRef: 'place/20693',
    url: 'https://www.visionofbritain.org.uk/place/20693',
  },
  staffs_ro_d4452: {
    id: 'staffs_ro_d4452',
    label: 'Staffordshire RO Abbey Rd / Leek Rd Deeds (1875–1970)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'D4452/2/3/1/15; D4452/2/3/1/1–19 (incl. /1/1, /1/2, /1/3, /1/4, /1/5, /1/6, /1/8, /1/9, /1/10, /1/11, /1/12, /1/13, /1/14, /1/16, /1/17, /1/18, /1/19)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b12c9d23-3a8e-40f7-92de-e58cf893727e',
    accessNote:
      'Offline deeds at Staffordshire History Centre, Stafford (TNA Discovery catalogue descriptions only; no original deeds or plans inspected). Collection provenance: D4452 Knight and Sons, solicitors of Newcastle-under-Lyme > Business Clients > Bucknall Saw Mills Ltd > D4452/2/3/1 ("Purchased from Charles James Homer of Chatterley Hall, died 4 Nov 1893"). Deeds D4452/2/3/1/10 (31 Jan 1963, Gulf Oil £19,050) and D4452/2/3/1/11 (15 May 1964) record the 1963–1964 conveyancing recital transition from Abbey Road to Leek Road following the early-1950s (by Nov 1953) municipal street renumbering; series runs through D4452/2/3/1/19 (20 Jan 1970, Tideswell & Rose £4,000). Whether Trent Terrace / 962 Leek Road stood on Homer land remains unproven.',
  },
  hmso_munitions_vol11: {
    id: 'hmso_munitions_vol11',
    label: 'HMSO History of the Ministry of Munitions Vol. 11 (1917 Gas Depot)',
    repository: 'HMSO / Internet Archive',
    sourceTier: 'official',
    archiveRef: 'History of the Ministry of Munitions, Vol. 11',
    url: 'https://archive.org/details/history-ministry-munitions-vol.-11',
  },
  hoc_return_1869_colliery: {
    id: 'hoc_return_1869_colliery',
    label: 'House of Commons Return 1869 (Hanley & Bucknall Colliery)',
    repository: 'Parliamentary Papers / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'House of Commons Return (1869)',
    url: 'https://archive.org/details/guncottoncreturn0010grea',
  },
  mining_journal_1885_colliery: {
    id: 'mining_journal_1885_colliery',
    label: 'The Mining Journal (20 Jun 1885, Vol. 55 No. 2600)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Mining Journal, Vol. 55 No. 2600 (20 Jun 1885)',
    url: 'https://archive.org/details/sim_mining-journal_1885-06-20_55_2600',
  },
  wheelton_hind_1894: {
    id: 'wheelton_hind_1894',
    label: 'Wheelton Hind, Monograph on Carbonicola (1894)',
    repository: 'Palaeontographical Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wheelton Hind (1894)',
    url: 'https://archive.org/details/monographoncarbo00hind',
  },
  musical_times_1877_finney: {
    id: 'musical_times_1877_finney',
    label: 'The Musical Times (1 Aug 1877, Finney Gardens Brass Band Contest)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Musical Times, Vol. 18 No. 414 (1 Aug 1877)',
    url: 'https://archive.org/details/sim_musical-times_1877-08-01_18_414',
  },
  the_builder_1899_finney: {
    id: 'the_builder_1899_finney',
    label: 'The Builder (29 Jul 1899, Vol. 77 No. 2947, Finney Gardens)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Builder, Vol. 77 No. 2947 (29 Jul 1899)',
    url: 'https://archive.org/details/sim_building-uk_1899-07-29_77_2947',
  },
  stoke_annual_report_1935: {
    id: 'stoke_annual_report_1935',
    label: 'Stoke-on-Trent Annual Report 1935 (Finney Gardens Tipping)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent Annual Report (1935), b30139466',
    url: 'https://archive.org/details/b30139466',
  },
  stoke_archives_michelin: {
    id: 'stoke_archives_michelin',
    label: 'Michelin Athletic Club Index (June 1938)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD 1680/3/1',
    url: 'https://www.staffsnameindexes.org.uk/default.aspx?Index=Q&LastName=Timmis&Part=0&YearFrom=1938&YearTo=1938',
    accessNote: 'Held at Stoke-on-Trent City Archives; indexed on Staffordshire Name Indexes.',
  },
  staffs_history_centre: {
    id: 'staffs_history_centre',
    label: 'Staffordshire History Centre Electoral Registers Catalogue',
    repository: 'Staffordshire History Centre',
    sourceTier: 'official',
    archiveRef: 'GB169_AL02',
    url: 'https://www.staffordshirehistory.org.uk/collections/getrecord/GB169_AL02',
  },
  cwgc_leese: {
    id: 'cwgc_leese',
    label: 'CWGC Casualty 782781 (Pte F. J. Leese)',
    repository: 'Commonwealth War Graves Commission',
    sourceTier: 'official',
    archiveRef: 'CWGC 782781',
    url: 'https://www.cwgc.org/find-records/find-war-dead/casualty-details/782781/francis-james-leese/',
  },
  fallen_railwaymen_proctor: {
    id: 'fallen_railwaymen_proctor',
    label: 'Fallen Railwaymen 47800 (Pte F. Proctor)',
    repository: 'Fallen Railwaymen Project',
    sourceTier: 'secondary',
    archiveRef: 'Item 47800 / Service No. 41423',
    url: 'https://fallenrailwaymen.omeka.net/items/show/47800',
  },
  findmypast_proctor: {
    id: 'findmypast_proctor',
    label: 'Findmypast WWI Memorials (Pte F. Proctor, 41423)',
    repository: 'Findmypast',
    sourceTier: 'secondary',
    archiveRef: 'Service No. 41423',
    url: 'https://www.findmypast.co.uk/discover/world-war-i/memorials/stoke-on-trent-staffordshire-13561/frank-proctor-41423',
    accessNote:
      "Findmypast's memorial profile flags its linked historical-record matches as AI-generated and awaiting original census verification.",
  },
  iwm_memorial_13561_nsr_arch: {
    id: 'iwm_memorial_13561_nsr_arch',
    label: 'IWM War Memorials Register 13561 (NSR Company Arch, Stoke-on-Trent Station)',
    repository: 'Imperial War Museums',
    sourceTier: 'primary',
    archiveRef: 'IWM WMR 13561 ("F Proctor", Dorsetshire Regiment)',
    url: 'https://memorials.iwm.org.uk/memorial/13561',
    accessNote:
      'North Staffordshire Railway Company Memorial Arch at Stoke-on-Trent station, unveiled 15 August 1922; literal bronze plaque inscription records "F Proctor" (Dorsetshire Regiment).',
  },
  smg_1919_st_pauls_railwaymen: {
    id: 'smg_1919_st_pauls_railwaymen',
    label:
      "Science Museum Group 1998-9566 / 2009-7188 (14 May 1919 St Paul's Fallen Railwaymen Service)",
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1998-9566 (co445435) & 2009-7188 (co8185602)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co445435/st-pauls-cathedral-divine-service',
    accessNote:
      "Wednesday 14 May 1919 St Paul's Cathedral Order of Service booklet for fallen railwaymen (companion copy SMG 2009-7188 at https://collection.sciencemuseumgroup.org.uk/objects/co8185602/st-pauls-cathedral-divine-service-in-memory-of-those-railwaymen-who-laid-down-their-lives-for-their-country-in-the-great-war-1914-1918-wednesday-may-14th-1919). Retain Wednesday 14 May 1919 as the calendrically coherent SMG catalogue date (14 May 1919 was a Wednesday; 12 May 1919 was a Monday), while noting that an apparent cover-image reading of 'May 12th' requires a high-resolution visual check before quoting verbatim. Nominal roll is not yet digitised in public IIIF; accessible via NRM Inreach.",
  },
  staffs_bmd: {
    id: 'staffs_bmd',
    label: 'Staffordshire BMD Civil Registration Index',
    repository: 'Staffordshire BMD',
    sourceTier: 'official',
    archiveRef:
      'HAN/062/040; HAN/096/063; HAN/135/071; SRO/35/011; SRO/46/046; SRO/48/092; SR/002/090; SR/004/047; 235/01/007; LGN/12B/093; STO/08C/049',
    url: 'https://www.staffordshirebmd.org.uk/birthssearch.php',
    accessNote:
      'Interactive search portal for verified civil registration references across Timmis, Leese, Proctor, and Matthews households; site intermittently returns HTTP 503.',
  },
  ia_john_bull_1914: {
    id: 'ia_john_bull_1914',
    label: 'John Bull, #440 Vol. 17 (7 Nov 1914)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 17, #440 (7 Nov 1914), p. 11 (leaf n30)',
    url: 'https://archive.org/details/john-bull/1910-1919/1914/John%20Bull%20%230440v017%20%281914-11-07%29%20%28BNA%29/page/n30/mode/1up?q=%22Trent+Terrace%22',
  },
  ia_builder_1920_cylinder_depot: {
    id: 'ia_builder_1920_cylinder_depot',
    label:
      'The Builder, Vol. 118, Issue 4014 (9 Jan 1920, printed p. 71 / leaf n32 — Abbey Road Cylinder Depot)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'The Builder, Vol. 118, Issue 4014 (9 Jan 1920), printed p. 71 (Internet Archive leaf n32), under Auction Sales, Tenders, &c.',
    url: 'https://archive.org/details/sim_building-uk_1920-01-09_118_4014/page/n32/mode/1up',
    accessNote:
      'Visually verified on Internet Archive (printed p. 71, leaf n32, under Auction Sales, Tenders, &c.): "NO DATE. — Hanley. — Sale by Private Tender by Order of the Disposal Board, Ministry of Munitions surplus chlorine gas cylinders, also welded steel gas tanks laying at Cylinder Depot, Abbey-road, Hanley, Staffs."',
  },
  ia_builder_1930_trent_terrace: {
    id: 'ia_builder_1930_trent_terrace',
    label: 'The Builder, Vol. 139 #4586 (26 Dec 1930, p. 1100 — Trent Terrace Repairs)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Builder, Vol. 139, Issue 4586 (26 Dec 1930), p. 1100',
    url: 'https://archive.org/details/sim_building-uk_1930-12-26_139_4586/page/1100/mode/1up',
  },
  ia_builder_1931_trent_terrace: {
    id: 'ia_builder_1931_trent_terrace',
    label: 'The Builder, Vol. 140 #4587 (2 Jan 1931, p. 30 — Trent Terrace Repairs)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Builder, Vol. 140, Issue 4587 (2 Jan 1931), p. 30',
    url: 'https://archive.org/details/sim_building-uk_1931-01-02_140_4587/page/30/mode/1up',
  },
  ia_electrical_review_1935: {
    id: 'ia_electrical_review_1935',
    label: 'The Electrical Review (8 Mar 1935, p. 35 — 86 Houses, Leek Road, Bucknall)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Electrical Review, Vol. 116 No. 2989 (8 Mar 1935), p. 35',
    url: 'https://archive.org/details/sim_electrical-review_1935-03-08_116_2989/page/35/mode/1up',
  },
  ia_electrical_review_1939: {
    id: 'ia_electrical_review_1939',
    label: 'The Electrical Review (3 Mar 1939, p. 27 — Abbey Road Mains Diversion)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'The Electrical Review, Vol. 124 No. 3197 (3 Mar 1939), p. 27',
    url: 'https://archive.org/details/sim_electrical-review_1939-03-03_124_3197/page/27/mode/1up',
  },
  wellcome_smokeless_air_1949: {
    id: 'wellcome_smokeless_air_1949',
    label: 'Smokeless Air (1949, p. 535 — Alderman G. J. Timmis, NSAS Vice-President)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Smokeless Air (1949), p. 535, b20277994',
    url: 'https://archive.org/details/b20277994/page/535/mode/1up',
  },
  ia_jbis_1953_1039_leek_road: {
    id: 'ia_jbis_1953_1039_leek_road',
    label: 'Journal of the British Interplanetary Society, Vol. 12 No. 6 (Nov 1953, p. 68)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'JBIS, Vol. 12 No. 6 (Nov 1953), p. 68 (Member #2157, 1039 Leek Road)',
    url: 'https://archive.org/details/sim_journal-of-the-british-interplanetary-society_1953-11_12_6/page/68/mode/1up',
  },
  wellcome_stoke_health_1960: {
    id: 'wellcome_stoke_health_1960',
    label: 'Stoke-on-Trent Annual Health Report 1960 (p. 10 — Alderman G. J. Timmis)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent Annual Health Report (1960), p. 10, b30139715',
    url: 'https://archive.org/details/b30139715/page/10/mode/1up',
  },
  ia_ceramic_soc_v21: {
    id: 'ia_ceramic_soc_v21',
    label: 'Transactions of the Ceramic Society Vol. 21 (1921–22)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 21 (1921–22)',
    url: 'https://archive.org/details/transactionsofce21stok/page/n17',
  },
  ia_ceramic_soc_v22: {
    id: 'ia_ceramic_soc_v22',
    label: 'Transactions of the Ceramic Society Vol. 22 (1922–23)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 22 (Session 1922–23), p. lxxvi (leaf n81)',
    url: 'https://archive.org/details/transactionsofce22stok/page/n81/mode/1up',
  },
  ia_ceramic_soc_v23: {
    id: 'ia_ceramic_soc_v23',
    label: 'Transactions of the Ceramic Society Vol. 23 (1923–24)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 23 (Session 1923–24), p. xii (leaf n17)',
    url: 'https://archive.org/details/transactionsofce23stok/page/n17/mode/1up',
  },
  ia_ceramic_soc_v24: {
    id: 'ia_ceramic_soc_v24',
    label: 'Transactions of the Ceramic Society Vol. 24 (1925)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Vol. 24 (Session 1924–25), p. xii (leaf n17)',
    url: 'https://archive.org/details/transactionsofce24stok/page/n17/mode/1up?q=%22Trent+Terrace%22',
  },
  thepotteries_hanley_bucknall: {
    id: 'thepotteries_hanley_bucknall',
    label: 'Hanley & Bucknall Local History (Finney Gardens)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    url: 'https://www.thepotteries.org/photo_wk/153.htm',
  },
  thepotteries_timmis: {
    id: 'thepotteries_timmis',
    label: "Who's Who in Staffordshire (1934) — G. J. Timmis",
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    url: 'https://www.thepotteries.org/people/timmis_geo.htm',
  },
  thepotteries_goodwin: {
    id: 'thepotteries_goodwin',
    label: 'R. Goodwin & Sons / Leek Road Aerial',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    url: 'https://www.thepotteries.org/photo_wk/067.htm',
  },
  cheshire_east_biddulph: {
    id: 'cheshire_east_biddulph',
    label: 'Biddulph Valley Way — Countryside Visitor Guide',
    repository: 'Cheshire East Council',
    sourceTier: 'official',
    url: 'https://www.cheshireeast.gov.uk/leisure-culture-and-tourism/ranger-service/countryside-sites/biddulph-valley-way',
  },
  property_956_listing: {
    id: 'property_956_listing',
    label: '956 Leek Road Auction Listing & Floorplan',
    repository: 'Rightmove / Under The Hammer',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove 96156552',
    url: 'https://www.rightmove.co.uk/properties/96156552',
  },
  property_964_listing: {
    id: 'property_964_listing',
    label: '964 Leek Road Listing & Facade',
    repository: 'OnTheMarket',
    sourceTier: 'secondary',
    archiveRef: 'OnTheMarket 12615548',
    url: 'https://www.onthemarket.com/details/12615548/',
  },
  property_1018_listing: {
    id: 'property_1018_listing',
    label: '1018 Leek Road Listing & Floorplan (72 m²)',
    repository: 'Debra Timmis Estate Agents',
    sourceTier: 'secondary',
    url: 'https://www.debratimmis.co.uk/properties-for-sale/property/34896866-leek-road-stoke-on-trent',
  },
  // Wave 1 — Bucknall Water-Mills & Flint Mill primary archival records
  sro_d1798_aston_18_14: {
    id: 'sro_d1798_aston_18_14',
    label:
      'Staffordshire RO D1798/H.M.ASTON/18/14 (1608 — Bucknall Water Mill Licence to Alienate)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/H.M.ASTON/18/14',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7076edf2-9326-4a30-b8b6-eb290f81426f',
    accessNote:
      '1608 licence to alienate a messuage, water mill, and lands across Wolseley, Abbey Hulton, Sneyd Green, Bucknall, and Milton.',
  },
  sro_d3272_1_9_12: {
    id: 'sro_d3272_1_9_12',
    label: 'Staffordshire RO D3272/1/9/12/1-40 (1846 — Bucknall Flint-Grinding Watermill Deeds)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/9/12/1-40',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e5648852-6867-46a5-adc7-048bfd215a14',
    accessNote:
      '1846 Ridgway/Kinnersley deed bundle citing the Bucknall watermill used for grinding flint, dam, and Wheatley close.',
  },
  sro_d3272_1_15_2_3_5: {
    id: 'sro_d3272_1_15_2_3_5',
    label: 'Staffordshire RO D3272/1/15/2/3-5 (1854–1862 — Bucknall Mill Flint-Mill Leases)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/15/2/3-5',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a84081d8-36ce-4236-aea9-fd3e122da341',
    accessNote:
      '1854–1862 Bucknall Mill flint-mill leases and assignments among Ridgway, Taylor & Pearl, Rigby & Co, and Meakin (with Pool Bank, Mill Pool, and labourer cottages).',
  },
  sca_sd1395_edwards: {
    id: 'sca_sd1395_edwards',
    label:
      'Stoke-on-Trent City Archives SD 1395 (Geoffrey Edwards & Son, Flint Grinders, Bucknall)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'Stoke City Archives SD 1395 (N13919067)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13919067',
    accessNote:
      '19th–20th century business records of Geoffrey Edwards and Son, flint grinders, Bucknall; held at Stoke-on-Trent City Archives.',
  },
  // Wave 1 — Bucknall School, Blakelow Farm & Land Tax primary archival records
  sro_d3272_1_21_2: {
    id: 'sro_d3272_1_21_2',
    label: 'Staffordshire RO D3272/1/21/2/1-15 (1715–1891 — Blakelow Farm Title Deeds)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/21/2/1-15',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e5642840-65e6-4ab2-88ea-64159bed2118',
    accessNote:
      '1715–1891 title deeds for Blakelow Farm, Bucknall (the estate charged with William Shallcross’s 1719 Bucknall School endowment).',
  },
  sro_qrpl_5_22: {
    id: 'sro_qrpl_5_22',
    label: 'Staffordshire RO Q/RPL/5/22 (1781–1831 — Bucknall Land Tax Assessments)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO Q/RPL/5/22',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/180743b6-e1c0-4df5-9a41-538e57972c01',
    accessNote:
      'Quarter Sessions Land Tax assessments for Bucknall (1781–1831), complementing TNA IR 23/79/16 (1798).',
  },
  ukla_1840_turnpike: {
    id: 'ukla_1840_turnpike',
    label: 'Newcastle-under-Lyme Roads Act 1840 (3 & 4 Vict. c. 116)',
    repository: 'legislation.gov.uk (UK Local Acts)',
    sourceTier: 'official',
    archiveRef: '3 & 4 Vict. c. 116 (1840)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/3-4/116/contents/enacted',
  },
  ukla_1894_railway_transfer: {
    id: 'ukla_1894_railway_transfer',
    label:
      'Longton, Adderley Green and Bucknall Railway (Transfer) Act 1894 (57 & 58 Vict. c. xciii)',
    repository: 'legislation.gov.uk (UK Local Acts)',
    sourceTier: 'official',
    archiveRef: '57 & 58 Vict. c. xciii (1894)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/57-58/93/contents/enacted',
  },
  yhl_po_pb_1866_l8: {
    id: 'yhl_po_pb_1866_l8',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1866/L8 (1866 Longton, Adderley Green & Bucknall Railway Plan)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1866/L8',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/47a24d20-fa51-4478-8478-78673a339151',
  },
  yhl_po_pb_1894_n145: {
    id: 'yhl_po_pb_1894_n145',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1894/57and58V1n145 (1894 Railway Transfer Original Act)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1894/57and58V1n145',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ec724ac0-7b39-4910-a8e3-562ecdc79dc7',
  },
  sro_d3191_1_2: {
    id: 'sro_d3191_1_2',
    label: 'Staffordshire RO D3191/1/2 (Early 19th-Century Caldon Canal Plan)',
    repository: 'Staffordshire Record Office (Staffordshire History Centre)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3191/1/2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f7f3eae5-80f8-4e30-a1ce-ad1bbddf6f1a',
  },
  tla_acc2983_219: {
    id: 'tla_acc2983_219',
    label:
      'The London Archives ACC/2983/219 (1934–1964 — Sutton Dwellings Trust Abbey Hulton Indexed Tenants Register)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/219',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/93f7bbe2-3981-45df-8571-9940a2c3667a',
  },
  tla_acc2983_255: {
    id: 'tla_acc2983_255',
    label:
      'The London Archives ACC/2983/255/1-46 (1938–1981 — Sutton Dwellings Trust Provincial Estate Photographs)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/255/1-46',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/26fb6f04-f982-4c19-874e-945c09fdade4',
  },
  mace_1964_potteries_loop_line: {
    id: 'mace_1964_potteries_loop_line',
    label: 'MACE Archive — Look Around: Potteries Loop Line (23 Sep 1964)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'ATV Midlands, 23 September 1964',
    url: 'https://www.macearchive.org/films/look-around-23091964-potteries',
  },
  yhl_po_pu_1771_11g3n135: {
    id: 'yhl_po_pu_1771_11g3n135',
    label: 'Turnpike Act 1771 — Shelton, Bucknall & Leek Road (11 Geo. III c. 87)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1771/11G3n135 (11 Geo. III c. 87)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3764bf00-d50e-4ccf-9dc6-3c1fd9d92fb4',
  },
  yhl_po_pu_1792_32g3n229: {
    id: 'yhl_po_pu_1792_32g3n229',
    label: 'Turnpike Renewal Act 1792 — Shelton, Bucknall & Leek Road (32 Geo. III c. 160)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1792/32G3n229 (32 Geo. III c. 160)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e7bea518-748c-4aa6-b75f-fe4d2d32997f',
  },
  sro_d3272_1_21_1_68_78: {
    id: 'sro_d3272_1_21_1_68_78',
    label: 'Staffordshire RO D3272/1/21/1/68-78 (1800–1819 Hanley & Bucknall Turnpike Deeds)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/21/1/68-78 (1800–1819)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8cfb6f66-2ce3-47ff-8b0c-7b40e6eebdf5',
    accessNote: 'Offline deeds at Staffordshire History Centre, Stafford.',
  },
  sro_qrut_3_31_1_51: {
    id: 'sro_qrut_3_31_1_51',
    label: 'Hanley & Bucknall Turnpike Trust Annual Accounts (1822–1875, 51 vols.)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Q/RUt/3/31/1-51 (1822–1875)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4f249137-df5c-4af5-b196-c438dea3a954',
    accessNote:
      'Offline Quarter Sessions turnpike account volumes held at Staffordshire County Record Office / Staffordshire History Centre, Stafford.',
  },
  ia_whites_1834_staffs: {
    id: 'ia_whites_1834_staffs',
    label:
      "White's History, Gazetteer & Directory of Staffordshire (1834, pp. 564 & 579 — Ivy House Mill & Bucknall-and-Bagnall)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'White (1834), pp. 564 & 579 (bub_gb_mw9Mgl6AHr8C)',
    url: 'https://archive.org/details/bub_gb_mw9Mgl6AHr8C/page/n564/mode/1up',
    accessNote:
      'Digitised volume on Internet Archive covering Ivy House Mill (p. 564, leaf n564) and Bucknall & Bagnall (p. 579, leaf n583 — see ia_whites_1834_staffs_bucknall_p579).',
  },
  ia_whites_1851_staffs: {
    id: 'ia_whites_1851_staffs',
    label:
      "White's History, Gazetteer & Directory of Staffordshire (1851, p. 551 — Bucknall-and-Bagnall)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'White (1851), p. 551 (historygazettee00whitgoog)',
    url: 'https://archive.org/details/historygazettee00whitgoog',
  },
  edinburgh_gazette_1920_ellen_payne: {
    id: 'edinburgh_gazette_1920_ellen_payne',
    label: 'The Edinburgh Gazette, Issue 13582 p. 989 (1920 — Matron Ellen Payne Honours Notice)',
    repository: 'The Edinburgh Gazette',
    sourceTier: 'official',
    archiveRef: 'Edinburgh Gazette Issue 13582, p. 989 (1920)',
    url: 'https://www.thegazette.co.uk/Edinburgh/issue/13582/page/989',
  },
  ia_engineering_1948_bridge: {
    id: 'ia_engineering_1948_bridge',
    label:
      'Engineering, Vol. 166 p. 58 in OCR (16 July 1948 — A.52 Bucknall Road Railway Bridge Strengthening Contracts Notice, Fletcher & Co. Ltd)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Engineering Vol. 166 (16 July 1948), p. 58 in OCR (CONTRACTS notice)',
    url: 'https://archive.org/details/sim_engineering_july-2-december-31-1948_166/page/59/mode/1up',
  },
  ia_marketing_survey_1948: {
    id: 'ia_marketing_survey_1948',
    label: 'Marketing Survey of the United Kingdom (1948 — Bucknall Saw Mills Private Sidings)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Marketing Survey of the United Kingdom (1948)',
    url: 'https://archive.org/details/marketingsurveyo0000unse',
  },
  ia_handbook_stations_1956: {
    id: 'ia_handbook_stations_1956',
    label:
      'Official Hand-Book of Stations (1956 — Bucknall & Northwood / Bucknall Saw Mills Sidings)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'British Transport Commission, Official Hand-Book of Stations (1956)',
    url: 'https://archive.org/details/officialhandbook0000brit',
  },
  wellcome_cassel_ash_hall: {
    id: 'wellcome_cassel_ash_hall',
    label:
      'Wellcome Collection — Cassel Hospital Annual Medical Reports at Ash Hall, Bucknall (1941–1945)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome IDs sa6wzjjn, tbmmrb6c, p9uqmacr, dnjvbe35, kfptadws (1941–1945)',
    url: 'https://wellcomecollection.org/works/sa6wzjjn',
  },
  wellcome_p9uqmacr_cassel_1943: {
    id: 'wellcome_p9uqmacr_cassel_1943',
    label:
      'Wellcome Collection — Cassel Hospital for Functional Nervous Disorders at Ash Hall, Bucknall (1943 Annual Medical Report)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome p9uqmacr / b30299172 (1943)',
    url: 'https://wellcomecollection.org/works/p9uqmacr',
  },
  wellcome_kfptadws_cassel_1945: {
    id: 'wellcome_kfptadws_cassel_1945',
    label:
      'Wellcome Collection — Cassel Hospital for Functional Nervous Disorders at Ash Hall, Bucknall (1945 Annual Medical Report)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome kfptadws / b30299214 (1945)',
    url: 'https://wellcomecollection.org/works/kfptadws',
  },
  sro_d3272_5_20_2_52: {
    id: 'sro_d3272_5_20_2_52',
    label: 'Staffordshire RO D3272/5/20/2/52 (1867 Coal Lease by Stoke-to-Leek Turnpike)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/52 (1867)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ede343c8-c951-449e-a560-ce0f188d9fb3',
    accessNote: 'Offline coal lease held at Staffordshire History Centre, Stafford.',
  },
  sro_d997_maps_23: {
    id: 'sro_d997_maps_23',
    label: "Staffordshire RO D997/Maps/23 (C. F. Cheffins' Bucknall Railway & Colliery Plan)",
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D997/Maps/23',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/74081ec7-bf67-4456-8c1b-f34cb44dcbad',
    accessNote: 'Offline cartographic plan held at Staffordshire History Centre, Stafford.',
  },
  sca_sd4842_35_1: {
    id: 'sca_sd4842_35_1',
    label:
      'Stoke-on-Trent City Archives SD4842/35/1 (1898 C. J. Homer / Mossfield 38-Year Mine Lease)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD4842/35/1 (30 September 1898)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b6920026-7495-451c-bda0-433a1f77cf77',
    accessNote: 'Offline mining lease held at Stoke-on-Trent City Archives, Hanley.',
  },
  he_listed_1119707: {
    id: 'he_listed_1119707',
    label:
      "Historic England Grade II Listed Building 1119707 — Hanley St Luke's Church of England Aided Primary School Infant Building",
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1119707 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1119707',
  },
  he_listed_1245925: {
    id: 'he_listed_1245925',
    label: 'Historic England Grade II Listed Building 1245925 — Church of All Saints',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1245925 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1245925',
  },
  he_listed_1204508: {
    id: 'he_listed_1204508',
    label:
      'Historic England Grade II Listed Building 1204508 — Ash Hall, Werrington (listed 3 January 1967, NGR SJ 92882 47315, circa 1841 for local potter Job Meigh)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1204508 (Grade II, Werrington, Staffordshire Moorlands)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1204508',
    accessNote:
      'Official National Heritage List for England Grade II listing (listed 3 January 1967; NGR SJ 92882 47315; civil parish of Werrington, Staffordshire Moorlands), dating Ash Hall to circa 1841 for local potter Job Meigh (Staffordshire Past Track 13137 gives 1837).',
  },
  he_listed_1038007: {
    id: 'he_listed_1038007',
    label:
      'Historic England Grade II Listed Building 1038007 — Lodge to Ash Hall, Werrington (listed 8 August 1986, NGR SJ 92985 47162, circa 1841)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038007 (Grade II, Werrington, Staffordshire Moorlands)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038007',
    accessNote:
      'Official National Heritage List for England Grade II listing (listed 8 August 1986; NGR SJ 92985 47162; civil parish of Werrington, Staffordshire Moorlands), dating the Lodge to Ash Hall to circa 1841.',
  },
  he_listed_1290918: {
    id: 'he_listed_1290918',
    label:
      'Historic England Grade II Listed Building 1290918 — Pot Bank in Occupation of Allied Insulators Limited',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1290918 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1290918',
  },
  he_listed_1291067: {
    id: 'he_listed_1291067',
    label:
      "Historic England Grade II Listed Building 1291067 — Pair of Bottle Ovens at Johnson's Pottery",
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1291067 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1291067',
  },
  he_listed_1297963: {
    id: 'he_listed_1297963',
    label: 'Historic England Grade II Listed Building 1297963 — Church of the Holy Trinity',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1297963 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297963',
  },
  // --- Phase 2B-1: 1797 Deed, Six Estate Deeds, 1925 Tipping, Mary Price & Chancery Colliery ---
  sro_d3272_1_21_1_126: {
    id: 'sro_d3272_1_21_1_126',
    label:
      'Staffordshire RO D3272/1/21/1/126 (1797 Bucknall Estate, Abbey Mill Estate & "Trent Hay" Meadow)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/21/1/126 (1797)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19c26bb3-46d4-4a7d-8fc0-05f9f32f18d5',
  },
  stoke_annual_report_1925: {
    id: 'stoke_annual_report_1925',
    label:
      'Stoke-on-Trent Annual Report of the Medical Officer of Health (1925, p. 38 — 408 Loads at Finney Gardens)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent Annual Report (1925), p. 38 (b30139417)',
    url: 'https://archive.org/details/b30139417/page/38/mode/1up',
  },
  wellcome_longton_hospital_1938: {
    id: 'wellcome_longton_hospital_1938',
    label:
      'Longton Hospital Annual Report 1938 (27 Jan 1939 — Alderman G. J. Timmis, Deputy Lord Mayor)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Longton Hospital Report 1938 (Wellcome b31695358)',
    url: 'https://archive.org/details/b31695358',
  },
  // --- Phase 2B-2: Verified Bucknall Corridor Imagery, 1930s Aerials & Adjoining OS Maps ---
  potteries_milton_st_philip_james: {
    id: 'potteries_milton_st_philip_james',
    label:
      'ThePotteries.org Milton Church Postcard — 1900–1920 postcard of St Philip & St James Church on Leek Road, Milton',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Milton Church Postcard',
    url: 'https://www.thepotteries.org/church/milton/phillip_james.htm',
  },
  potteries_northwood_park_terrace_1910: {
    id: 'potteries_northwood_park_terrace_1910',
    label:
      'ThePotteries.org Northwood Park Terrace (1910) — c.1910 postcard of Park Terrace, Baskerville Road overlooking Northwood Park',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Northwood Park Terrace (1910)',
    url: 'https://www.thepotteries.org/parks/northwood/index.htm',
  },
  potteries_northwood_junior_school_1957: {
    id: 'potteries_northwood_junior_school_1957',
    label:
      'ThePotteries.org Northwood Junior School (c.1957) — c.1957 photograph of Northwood Church of England Junior School, Hanley',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Northwood Junior School (c.1957)',
    url: 'https://www.thepotteries.org/districts/002.htm',
  },
  potteries_adderley_green_colliery_1925: {
    id: 'potteries_adderley_green_colliery_1925',
    label:
      'ThePotteries.org Photo Set 5 (Adderley Green Colliery 1925) — 1925 photograph of Adderley Green Colliery headgear and pit yard',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo Set 5 (Adderley Green Colliery 1925)',
    url: 'https://www.thepotteries.org/photos_set/5.htm',
  },
  potteries_birches_head_crossing_1953: {
    id: 'potteries_birches_head_crossing_1953',
    label:
      'ThePotteries.org Photo of the Week 076 — c.1953 Ewart Morris photograph of the Biddulph Valley railway crossing and cottage on Birches Head Road',
    repository: 'ThePotteries.org Photo of the Week 076 (Ewart Morris)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 076',
    url: 'https://www.thepotteries.org/photo_wk/076.htm',
  },
  tla_acc2983: {
    id: 'tla_acc2983',
    label: 'The London Archives ACC/2983 (1894–2000 — William Richard Sutton Trust Archive)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0034f909-fe8f-4486-972a-1fa58fcf79ed',
  },
  tla_acc2983_298: {
    id: 'tla_acc2983_298',
    label:
      'The London Archives ACC/2983/298 (c.1950–c.1960 — Sutton Dwellings Trust Abbey Hulton Estate Records)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/298',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c0068912-f2e9-43d0-8f6b-a535e7271a26',
  },
  tla_acc2983_221: {
    id: 'tla_acc2983_221',
    label:
      'The London Archives ACC/2983/221 (1913–1935 — Sutton Dwellings Trust Estate Development Records)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/221',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/48bfe532-c8ca-4b07-93ec-4e3828544858',
  },
  sro_d3272_1_21_2_67: {
    id: 'sro_d3272_1_21_2_67',
    label: 'Staffs RO D3272/1/21/2/67 (1867 — Blakelow & Abbey Hulton Colliery Mineral Deed)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/21/2/67',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3e7866af-3fea-4522-9dfa-8e8c8c6c73a0',
  },
  sro_d3272_5_20_2_53: {
    id: 'sro_d3272_5_20_2_53',
    label: 'Staffs RO D3272/5/20/2/53 (1882 — Greasley Side / Blakelow Colliery Lease)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/5/20/2/53',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/326c6e67-1281-44ab-b026-ceb896b223db',
  },
  sro_d3272_5_20_2_54: {
    id: 'sro_d3272_5_20_2_54',
    label: 'Staffs RO D3272/5/20/2/54 (1889–1890 — Greasley Side & Abbey Hulton Mineral Lease)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/5/20/2/54',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/936157ee-d1f6-418f-be3e-21df8180a67c',
  },
  yhl_po_pb_1854_p10: {
    id: 'yhl_po_pb_1854_p10',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1854/P10 (1854 — Biddulph Valley Railway Deposited Plan)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1854/P10',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7074137f-ffb9-4e56-8371-d992ebf59c0d',
  },
  yhl_po_pb_1854_c12: {
    id: 'yhl_po_pb_1854_c12',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1854/C12 (1854 — Biddulph Valley Railway Companion Plan)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1854/C12',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4c769f88-1b2f-4aa1-9e5f-17d60412d1c8',
  },
  yhc_cl_pb_1854_22_43: {
    id: 'yhc_cl_pb_1854_22_43',
    label:
      'Parliamentary Archives YHC/CL/PB/2/22/43 (1854 — Commons Committee Evidence on NSR Branches Bill)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHC/CL/PB/2/22/43',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ee88ea70-57b7-4298-8c02-de7f4b329f1c',
  },
  sro_d4452_1_19_2_1: {
    id: 'sro_d4452_1_19_2_1',
    label: 'Staffs RO D4452/1/19/2/1 (1772–1913 — Adderley Green Colliery & Estate Deeds)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/19/2/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/748f03e5-e524-4a66-9037-3b3bef109c40',
  },
  sro_d4452_1_19_1_7: {
    id: 'sro_d4452_1_19_1_7',
    label: 'Staffs RO D4452/1/19/1/7 (20 Feb 1851 — Adderley Green Colliery Mortgage Release)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/19/1/7',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1e624a10-09ca-40bf-b8ef-17b2586930bb',
  },
  sro_d4452_1_19_1_10: {
    id: 'sro_d4452_1_19_1_10',
    label: 'Staffs RO D4452/1/19/1/10 (19 Jan 1880 — Adderley Green Cottage Lease Surrender)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/19/1/10',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/01871af9-d48a-4f0f-bcba-ce42c8abe657',
  },
  sca_sd4842_11_1_149: {
    id: 'sca_sd4842_11_1_149',
    label:
      'Stoke-on-Trent City Archives SD4842/11/1/149 (1883, 1895–1896 — Adderley Green Colliery Mortgage & Correspondence)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent City Archives SD4842/11/1/149',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ac904dde-2840-4f5b-ab31-9fa99998af28',
  },
  sro_d1798_684_26_4: {
    id: 'sro_d1798_684_26_4',
    label: 'Staffs RO D1798/684/26/4 (1859 — Ubberley Colliery Rigby/Ridgway Covenant)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/684/26/4',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0d3e9333-6e32-40ef-9083-dd9b9f9a359c',
  },
  cheshire_ddx426_21: {
    id: 'cheshire_ddx426_21',
    label: 'Cheshire Archives DDX426/21 (1862 — Ubberley Colliery Draft Articles of Copartnership)',
    repository: 'Cheshire Archives and Local Studies (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Cheshire Archives DDX426/21',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/39c1bb71-3481-4136-ab5c-56b1f0fced0a',
  },
  sro_d1798_684_26_7: {
    id: 'sro_d1798_684_26_7',
    label: 'Staffs RO D1798/684/26/7 (1866–1867 — Ubberley Colliery Lease Assignments)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/684/26/7',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/91ba4ebe-dd53-4f30-8f3a-739601bd0b3c',
  },
  sro_d1798_684_26_5: {
    id: 'sro_d1798_684_26_5',
    label: 'Staffs RO D1798/684/26/5 (1872 — Ubberley Colliery Copeland/Chatterley Iron Co. Lease)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/684/26/5',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8f09a51a-644a-4aa6-9b7b-d6635783580e',
  },
  sro_d4452_10_1_1: {
    id: 'sro_d4452_10_1_1',
    label:
      'Staffs RO D4452/10/1/1 (29 Nov 1922 — Oak Tree Footrill Colliery Partnership Agreement)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/10/1/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/661875d5-00df-416c-8d92-65545978ef94',
  },
  ukla_1854_nsr_branches: {
    id: 'ukla_1854_nsr_branches',
    label: 'North Staffordshire Railway Branches Act 1854 (17 & 18 Vict. c. cxciv)',
    repository: 'UK Parliament — legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '17 & 18 Vict. c. cxciv',
    url: 'https://www.legislation.gov.uk/ukla/Vict/17-18/194/contents/enacted',
  },
  ukla_1866_longton_adderley_green_bucknall: {
    id: 'ukla_1866_longton_adderley_green_bucknall',
    label: 'Longton, Adderley Green and Bucknall Railway Act 1866 (29 & 30 Vict. c. clxxiv)',
    repository: 'UK Parliament — legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '29 & 30 Vict. c. clxxiv',
    url: 'https://www.legislation.gov.uk/ukla/Vict/29-30/174/contents/enacted',
  },
  ukla_1872_longton_adderley_green_bucknall: {
    id: 'ukla_1872_longton_adderley_green_bucknall',
    label: 'Longton, Adderley Green and Bucknall Railway Act 1872 (35 & 36 Vict. c. xlviii)',
    repository: 'UK Parliament — legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '35 & 36 Vict. c. xlviii',
    url: 'https://www.legislation.gov.uk/ukla/Vict/35-36/48/contents/enacted',
  },
  ia_geological_survey_1905_north_staffs: {
    id: 'ia_geological_survey_1905_north_staffs',
    label:
      'Geological Survey Memoir (1905) — Gibson, Barrow, Wedd & Ward, The Geology of the North Staffordshire Coalfields (HMSO)',
    repository: 'Internet Archive / HMSO Geological Survey',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive cu31924057829776',
    url: 'https://archive.org/details/cu31924057829776',
  },
  sro_d3272_1_17_4_47: {
    id: 'sro_d3272_1_17_4_47',
    label: 'Staffs RO D3272/1/17/4/47 (1909 — Baskerville Road, Northwood Conveyance)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/17/4/47',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f85267c1-0962-47d4-a816-cfb86aa5bd65',
  },
  sro_d4452_1_1_1: {
    id: 'sro_d4452_1_1_1',
    label: 'Staffs RO D4452/1/1/1 (1903–1953 — Eaton Street & Baskerville Road House Mortgages)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/1/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c7a6a680-fd79-414a-bd88-1dd17fc1eebe',
  },
  yhl_po_pu_1857_20and21v1n42: {
    id: 'yhl_po_pu_1857_20and21v1n42',
    label:
      'Parliamentary Archives YHL/PO/PU/1/1857/20and21V1n42 (1857 — Public General Act 20 & 21 Vict. c. 10 Amending Hanley Charter)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1857/20and21V1n42 (20 & 21 Vict. c. 10)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c422544f-2d81-466f-806e-c57197a6f590',
  },
  sro_d812_4_68_80: {
    id: 'sro_d812_4_68_80',
    label:
      'Staffs RO D812/4/68-80 (1857–1865 — Northwood National School Architectural Plans by Ward & Son)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D812/4/68-80',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e021a305-8877-4b99-961b-0716094cc1b7',
  },
  sro_d3272_1_8_1_1_2: {
    id: 'sro_d3272_1_8_1_1_2',
    label: 'Staffs RO D3272/1/8/1/1-2 (1784–1793 — Keelings Lane Messuage Built on Manor Waste)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/8/1/1-2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4a60471f-53de-4189-91f5-12da0eb579c2',
  },
  sro_d3272_1_15_1_1_2: {
    id: 'sro_d3272_1_15_1_1_2',
    label: 'Staffs RO D3272/1/15/1/1-2 (1815–1830 — Keelings Lane Assignments to William Ridgway)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/15/1/1-2',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3e2b7b01-9120-4f87-9a2d-5f961dae81f8',
  },
  sca_sd4842_42_15: {
    id: 'sca_sd4842_42_15',
    label: 'Stoke-on-Trent City Archives SD4842/42/15 (1819 — Keelings Lane Feoffment)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent City Archives SD4842/42/15',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/505320f1-112e-4c17-8300-0fec8d1b1f9c',
  },
  sro_d3272_1_15_2_1: {
    id: 'sro_d3272_1_15_2_1',
    label:
      'Staffs RO D3272/1/15/2/1 (1846 — William Ridgway of Northwood & John Ridgway Bucknall Mineral Partnership Dissolution)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/15/2/1',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d15ab515-5a02-408d-9e9b-dd75084ab498',
  },
  sro_d3272_1_9_12_41: {
    id: 'sro_d3272_1_9_12_41',
    label:
      'Staffs RO D3272/1/9/12/41 (1849 — William Ridgway Bankruptcy Schedule & Plan for Northwood and Bucknall)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/9/12/41',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ca3a4a28-6d77-4a29-9202-da8d120f90ac',
  },
  sca_sd4842_42_22: {
    id: 'sca_sd4842_42_22',
    label:
      'Stoke-on-Trent City Archives SD4842/42/22 (24 Sep 1854 — Conveyance of Land at Northwood, Hanley)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Stoke-on-Trent City Archives SD4842/42/22',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/cd86c3b2-22ea-426d-a04a-0243e9541b97',
  },
  vch_staffs_vol8_hanley_charter: {
    id: 'vch_staffs_vol8_hanley_charter',
    label:
      "VCH Staffordshire Vol. 8 pp. 157–173 (Hanley 1857 Charter, Local Government & Public Services — late-1870s sewage-disposal works in Leek Road on Trent Hay farm, farmhouse converted into two workmen's dwellings, and 1907 extensions)",
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 (1963) pp. 157–173',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp157-173',
    accessNote:
      'Keep the late-1870s Trent Hay farm sewage-works site distinct from the 1797 Abbey Mill Estate "Trent Hay" meadow parcel unless proven identical.',
  },
  sro_bv6_b28: {
    id: 'sro_bv6_b28',
    label:
      'Staffordshire RO B/V/6/B28 (1828 — Lichfield Diocesan Visitation Glebe Terrier for Bucknall, Staffordshire)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/V/6/B28 (c1f83cc7-4cfc-4d9b-9032-ac7d88d4603d)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c1f83cc7-4cfc-4d9b-9032-ac7d88d4603d',
  },
  sro_d3272_1_21_1_127_132: {
    id: 'sro_d3272_1_21_1_127_132',
    label:
      'Staffordshire RO D3272/1/21/1/127-132 (1815–1832 — Title deeds and mortgages for Townsend Meadow, Bucknall, Stoke-on-Trent)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3272/1/21/1/127-132 (dca1514a-35eb-44f7-8061-c285fd9f087c)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/dca1514a-35eb-44f7-8061-c285fd9f087c',
  },
  sro_d6671_birches_head_st_matthew: {
    id: 'sro_d6671_birches_head_st_matthew',
    label: "Staffordshire RO D6671 (1901–1980 — Birches Head St Matthew's parish records)",
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D6671 (N14498928)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14498928',
  },
  lpl_ece_11_7_88_5: {
    id: 'lpl_ece_11_7_88_5',
    label: 'Lambeth Palace Library ECE/11/7/88/5 (1954 — St Matthew, Birches Head district map)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lambeth Palace Library ECE/11/7/88/5 (847ba689-f789-4036-96c4-ecf374e845b5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/847ba689-f789-4036-96c4-ecf374e845b5',
  },
  lpl_cc_arch_4_20_6: {
    id: 'lpl_cc_arch_4_20_6',
    label:
      'Lambeth Palace Library CC/ARCH/4/20/6 (1955–1958 — St Matthew, Birches Head architectural plans by Hennings, Homer and Lynch, builder Tom Foster & Sons Ltd, completed 1959)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lambeth Palace Library CC/ARCH/4/20/6 (0ef71120-706a-4c23-a6a2-06fea4c87747)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0ef71120-706a-4c23-a6a2-06fea4c87747',
  },
  sro_bc12_8_5: {
    id: 'sro_bc12_8_5',
    label:
      'Staffordshire RO B/C/12/8/5 (12 Sep 1968 — St Matthew, Birches Head altar rail faculty)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/C/12/8/5 (b9d77716-d97a-4720-bb3e-395f7b18a872)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b9d77716-d97a-4720-bb3e-395f7b18a872',
  },
  sro_d4452_1_29_1_1: {
    id: 'sro_d4452_1_29_1_1',
    label:
      'Staffordshire RO D4452/1/29/1/1 (1820–1906 — Hamilton Road, Birches Head copyhold land deeds)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/29/1/1 (bdbaaeb3-f409-42a1-bf76-1ddfe8f3cbb6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/bdbaaeb3-f409-42a1-bf76-1ddfe8f3cbb6',
  },
  sro_d4452_1_29_1_2: {
    id: 'sro_d4452_1_29_1_2',
    label:
      'Staffordshire RO D4452/1/29/1/2 (17 Oct 1910 — No. 38 Hamilton Road fire insurance certificate, S. J. Simpson with Norwich Union)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/1/29/1/2 (f87ef825-12ac-4eea-bd6b-9cc6d441f5a2)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f87ef825-12ac-4eea-bd6b-9cc6d441f5a2',
  },
  sro_d4452_4_12_5: {
    id: 'sro_d4452_4_12_5',
    label:
      'Staffordshire RO D4452/4/12/5 (1929–1961 — Birches Head Lane deeds and 1930 Col. Ralph Sneyd conveyance)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/4/12/5 (5f4a2b03-1785-448e-9d29-7173a4fd1f71)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5f4a2b03-1785-448e-9d29-7173a4fd1f71',
  },
  sro_d3690_northwood_holy_trinity: {
    id: 'sro_d3690_northwood_holy_trinity',
    label:
      'Staffordshire RO D3690, D6673, D6925 (1927–1945 — Northwood, Holy Trinity, Hanley parish records)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3690, D6673, D6925 (N13851789)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13851789',
  },
  sro_d3381_bucknall_st_mary: {
    id: 'sro_d3381_bucknall_st_mary',
    label:
      'Staffordshire RO D3381, D6642 (1758–1998 — Bucknall St Mary parish registers, accounts, and vestry minutes)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3381, D6642 (N14465990)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14465990',
  },
  lpl_ece_11_7_118_43: {
    id: 'lpl_ece_11_7_118_43',
    label:
      'Lambeth Palace Library ECE/11/7/118/43 (1980 — Map of alteration of areas for Bucknall-cum-Bagnall and neighbouring parishes)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lambeth Palace Library ECE/11/7/118/43 (b37aefff-e4c0-4050-a130-0683ec2c9c41)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b37aefff-e4c0-4050-a130-0683ec2c9c41',
  },
  sro_bc12_13_13_bagnall_st_chad: {
    id: 'sro_bc12_13_13_bagnall_st_chad',
    label:
      'Staffordshire RO B/C/12/13/13 (10 Dec 1973 — St Chad, Bagnall churchyard improvements faculty within the Bucknall with Bagnall united benefice)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/C/12/13/13 (c68aec39-a8f9-4c86-8dd3-21673aaa65c3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c68aec39-a8f9-4c86-8dd3-21673aaa65c3',
  },
  vch_staffs_vol8_hanley_churches: {
    id: 'vch_staffs_vol8_hanley_churches',
    label:
      "VCH Staffordshire Vol. 8 pp. 154–157 (Hanley: Churches — 1845 Northwood parish creation, 1848–1849 Holy Trinity, and All Saints, Leek Road from c. 1870 Joiner's Square Mission Room / 1881–82 East Vale or Eastwood Vale Mission / 1890 Mission Chapel to Gerald Horsley's 1911–1913 Gothic rebuilding)",
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 154–157',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp154-157',
  },
  vch_staffs_vol8_stoke_churches: {
    id: 'vch_staffs_vol8_stoke_churches',
    label:
      'VCH Staffordshire Vol. 8 pp. 188–194 (Stoke-upon-Trent: Churches — 1807 statutory division of Stoke-upon-Trent parish)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 188–194',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp188-194',
  },
  he_listed_1281183: {
    id: 'he_listed_1281183',
    label:
      'Historic England NHLE 1281183 — Eaves Farmhouse, Eaves Lane, Bucknall (Grade II, listed 8 Aug 1986)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1281183',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1281183',
  },
  he_listed_1037998: {
    id: 'he_listed_1037998',
    label:
      'Historic England NHLE 1037998 — Brookhouse Lane Farmhouse, Bucknall (Grade II, listed 8 Aug 1986)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1037998',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1037998',
  },
  he_scheduled_1009965: {
    id: 'he_scheduled_1009965',
    label:
      'Historic England NHLE 1009965 — Simfields Moated Site, Bucknall eastern edge (Scheduled Monument, scheduled 29 Oct 1968)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1009965',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1009965',
  },
  he_listed_1297938: {
    id: 'he_listed_1297938',
    label:
      "Historic England NHLE 1297938 — Falcon Pot Works (Weatherby's), Northwood edge, Hanley (Grade II, listed 25 May 1989)",
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1297938',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1297938',
  },
  he_listed_1392575: {
    id: 'he_listed_1392575',
    label:
      'Historic England NHLE 1392575 — The Golden Cup, Northwood edge, Hanley (Grade II, listed 28 Apr 2008)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1392575',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1392575',
  },
  sro_d1798_aston_6_2: {
    id: 'sro_d1798_aston_6_2',
    label:
      'Staffordshire RO D1798/H.M.ASTON/6/2 (1537 — Letters Patent licencing Hulton Abbey to continue without dissolution)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/H.M.ASTON/6/2 (1cc73bd2-f0c2-47cb-8d5f-d2f9d1dc4e7f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1cc73bd2-f0c2-47cb-8d5f-d2f9d1dc4e7f',
  },
  sro_d1798_aston_6_3: {
    id: 'sro_d1798_aston_6_3',
    label:
      'Staffordshire RO D1798/H.M.ASTON/6/3 (1543 — Letters Patent granting former Hulton Abbey properties to Sir Edward Aston)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/H.M.ASTON/6/3 (42b9ae50-dba2-46fd-83f7-77f7efbf4573)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/42b9ae50-dba2-46fd-83f7-77f7efbf4573',
  },
  sro_d1798_aston_6_1: {
    id: 'sro_d1798_aston_6_1',
    label:
      'Staffordshire RO D1798/H.M.ASTON/6/1 (1384/5 — Inspeximus by Richard II of Edward III Letters Patent (1349) granting the advowson of Audley)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/H.M.ASTON/6/1 (a57e5258-db73-4851-b3b9-85abd314aea9)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a57e5258-db73-4851-b3b9-85abd314aea9',
  },
  sro_d4452_4_12_1: {
    id: 'sro_d4452_4_12_1',
    label:
      'Staffordshire RO D4452/4/12/1 (11 Mar 1672/1673 — Feoffment of messuage and land at Abbey Hulton including Houldin Farm, Thomas Booth to Thomas Booth)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D4452/4/12/1 (fe23e101-90f0-4b9d-8baf-e5c89f4f485d)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fe23e101-90f0-4b9d-8baf-e5c89f4f485d',
  },
  sro_qrpl_5_47: {
    id: 'sro_qrpl_5_47',
    label:
      'Staffordshire RO Q/RPL/5/47 (1781–1831 — Staffordshire Quarter Sessions Land Tax Assessments, Pirehill North, Hulton Abbey)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO Q/RPL/5/47 (ea623db3-0d64-4a81-944e-1274a1da0255)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ea623db3-0d64-4a81-944e-1274a1da0255',
  },
  he_archive_al0264_079_02: {
    id: 'he_archive_al0264_079_02',
    label:
      'Historic England Archive AL0264/079/02 (1924–1936 — Colour ground plan of Hulton Abbey, 5.75 x 7.25 ins)',
    repository: 'Historic England Archive (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Historic England Archive AL0264/079/02 (9760d41c-d90b-4ccb-a58c-0de03e70236f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9760d41c-d90b-4ccb-a58c-0de03e70236f',
  },
  lpl_cc_arch_4_20_1: {
    id: 'lpl_cc_arch_4_20_1',
    label:
      'Lambeth Palace Library CC/ARCH/4/20/1 (1953–c.1956 — Church Commissioners plans for St John, Abbey Hulton, by R. Scrivener and Sons)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lambeth Palace Library CC/ARCH/4/20/1 (b6c73859-3f5c-4098-b130-93a7d253b109)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b6c73859-3f5c-4098-b130-93a7d253b109',
  },
  he_listed_1195823: {
    id: 'he_listed_1195823',
    label:
      'Historic England NHLE 1195823 — Abbey Farmhouse, Birches Head Road, Abbey Hulton (Grade II, listed 19 Apr 1972)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195823',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195823',
  },
  academic_klemperer_boothroyd_2004: {
    id: 'academic_klemperer_boothroyd_2004',
    label:
      'Klemperer, W. D. & Boothroyd, N. (2004 / 2017) — Excavations at Hulton Abbey, Staffordshire 1987–1994, Society for Medieval Archaeology Monograph 21',
    repository: 'Society for Medieval Archaeology / Routledge (DOI)',
    sourceTier: 'secondary',
    archiveRef: 'SMA Monograph 21 (ISBN 9781904350309 / DOI 10.4324/9781351196475)',
    url: 'https://doi.org/10.4324/9781351196475',
  },
  academic_lewis_2008_antiquity: {
    id: 'academic_lewis_2008_antiquity',
    label:
      "Lewis, Mary E. (2008) — A traitor's death? The identity of a drawn, hanged and quartered man from Hulton Abbey, Staffordshire, Antiquity Vol. 82 Issue 315 pp. 113–124",
    repository: 'Antiquity / Cambridge University Press (DOI)',
    sourceTier: 'secondary',
    archiveRef: 'Antiquity 82(315):113–124 (DOI 10.1017/S0003598X00096484)',
    url: 'https://doi.org/10.1017/S0003598X00096484',
  },
  academic_wise_1985_hulton_abbey: {
    id: 'academic_wise_1985_hulton_abbey',
    label:
      'Wise, Philip J. (1985) — Hulton Abbey: A Century of Excavations, Stoke-on-Trent City Museum and Art Gallery',
    repository: 'Open Library',
    sourceTier: 'secondary',
    archiveRef: 'OpenLibrary OL14669559M',
    url: 'https://openlibrary.org/books/OL14669559M',
  },
  sro_d3191_1_3: {
    id: 'sro_d3191_1_3',
    label:
      "Staffordshire RO D3191/1/3 (early 19th century — Caldon Canal plan from Keeling's Bridge to Red Hill Bridge)",
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3191/1/3 (bf5bad3c-a1b6-4dd4-87d0-e575bbaba68e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/bf5bad3c-a1b6-4dd4-87d0-e575bbaba68e',
  },
  sro_d3191_1_4: {
    id: 'sro_d3191_1_4',
    label:
      'Staffordshire RO D3191/1/4 (early 19th century — Caldon Canal plan showing Milton township, Milton Mill, lime kilns, coal wharf, branch canal, Foxley Brook, and River Trent)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D3191/1/4 (d057bf44-8c0b-4c2c-a202-42d106f613ef)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d057bf44-8c0b-4c2c-a202-42d106f613ef',
  },
  yhl_po_pb_3_plan1797_t1: {
    id: 'yhl_po_pb_3_plan1797_t1',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1797/T1 (1797 — Caldon Branch to Leek plan and estimate signed by William Cross)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1797/T1 (f24861e0-b38b-419a-9f82-00a7b2b365db)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f24861e0-b38b-419a-9f82-00a7b2b365db',
  },
  sca_sd2018_british_aluminium: {
    id: 'sca_sd2018_british_aluminium',
    label:
      'Stoke-on-Trent City Archives SD 2018 (1897–1913 — British Aluminium Company Milton wages, cash, and purchase books)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Stoke City Archives SD 2018 (N19391745)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N19391745',
  },
  sro_4531_2_1_4_bullers: {
    id: 'sro_4531_2_1_4_bullers',
    label:
      'Staffordshire RO 4531/2/1-4 (1951 — Hillier Parker ground plan of Bullers Works at Milton)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO 4531/2/1-4 (669c9aef-91c9-4a9e-8861-6fa53cd1d713)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/669c9aef-91c9-4a9e-8861-6fa53cd1d713',
  },
  sro_d1798_167: {
    id: 'sro_d1798_167',
    label:
      'Staffordshire RO D1798/167 (1724–1752 — Sparrow Papers for Norton-in-the-Moors and Milton including Milton Mill)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/167 (e69732f6-e32d-4b2e-b7b4-d4505ce5668a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e69732f6-e32d-4b2e-b7b4-d4505ce5668a',
  },
  sro_d1798_174: {
    id: 'sro_d1798_174',
    label:
      "Staffordshire RO D1798/174 (1737–1806 — Sparrow Papers plan of Hugh Ford's Estate at Milton and 1806 Manor of Norton maps)",
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO D1798/174 (997f294f-3ad8-41bc-8dca-9827d628dced)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/997f294f-3ad8-41bc-8dca-9827d628dced',
  },
  lpl_ece_11_7_102_32: {
    id: 'lpl_ece_11_7_102_32',
    label:
      'Lambeth Palace Library ECE/11/7/102/32 (1966 — Ecclesiastical Commissioners boundary map for St Philip and St James, Milton)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Lambeth Palace Library ECE/11/7/102/32 (ec1e3094-8366-41ff-9245-e5ae2bbbbdbd)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ec1e3094-8366-41ff-9245-e5ae2bbbbdbd',
  },
  ukla_1921_stoke_extension_act: {
    id: 'ukla_1921_stoke_extension_act',
    label:
      'Stoke-on-Trent Extension Act 1921 (11 & 12 Geo. 5 c. ciii — incorporating Milton and Bucknall into Stoke-on-Trent in 1922)',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '11 & 12 Geo. 5 c. ciii',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/11-12/103',
  },
  ukpga_1968_transport_act_s104: {
    id: 'ukpga_1968_transport_act_s104',
    label:
      'Transport Act 1968 (1968 c. 73, Section 104 & Schedule 12 — establishing Remainder Waterway status for the Caldon Canal)',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '1968 c. 73 s. 104 / Sch. 12',
    url: 'https://www.legislation.gov.uk/ukpga/1968/73/section/104/enacted',
  },
  he_listed_1374601: {
    id: 'he_listed_1374601',
    label:
      'Historic England NHLE 1374601 — Lock at SJ 919 518 (Stockton Brook Top Lock, Caldon Canal, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374601',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374601',
  },
  he_listed_1188517: {
    id: 'he_listed_1188517',
    label:
      'Historic England NHLE 1188517 — Lock Keepers Cottage at SJ 919 518 (Stockton Brook Top Lock, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188517',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188517',
  },
  he_listed_1038128: {
    id: 'he_listed_1038128',
    label:
      'Historic England NHLE 1038128 — Caldon Canal / Stanley Road Bridge at SJ 919 518 (Stockton Brook, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038128',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038128',
  },
  he_listed_1038127: {
    id: 'he_listed_1038127',
    label:
      'Historic England NHLE 1038127 — Stables at SJ 919 518 (Stockton Brook Top Lock, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038127',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038127',
  },
  he_listed_1038091: {
    id: 'he_listed_1038091',
    label:
      'Historic England NHLE 1038091 — Bridge at SJ 925 527 (Caldon Canal, Endon / Stockton Brook, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1038091',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1038091',
  },
  he_listed_1188955: {
    id: 'he_listed_1188955',
    label: 'Historic England NHLE 1188955 — Milepost at SJ 923 528 (Caldon Canal, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188955',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188955',
  },
  he_listed_1188897: {
    id: 'he_listed_1188897',
    label:
      'Historic England NHLE 1188897 — Bridge Number 29 at SJ 932 530 (Caldon Canal, Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1188897',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1188897',
  },
  he_listed_1374602: {
    id: 'he_listed_1374602',
    label:
      'Historic England NHLE 1374602 — Jack Hayes Farmhouse, Milton / Bagnall border (Grade II)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1374602',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1374602',
  },
  planning_caldon_conservation_469: {
    id: 'planning_caldon_conservation_469',
    label:
      'Staffordshire Moorlands Caldon Canal Conservation Area Ref 469 (GOV.UK Planning Data Entity 44006018)',
    repository: 'Staffordshire Moorlands District Council / planning.data.gov.uk',
    sourceTier: 'official',
    archiveRef: 'Conservation Area Ref 469 (Entity 44006018)',
    url: 'https://www.planning.data.gov.uk/entity/44006018',
  },
  thepotteries_ivy_house_mill: {
    id: 'thepotteries_ivy_house_mill',
    label: 'thepotteries.org — Ivy House Paper Mill (Fourdrinier & Brittains Ltd, est. 1827)',
    repository: 'thepotteries.org / Staffordshire Past Track',
    sourceTier: 'secondary',
    archiveRef: 'Past Track 50028 / 38453',
    url: 'https://www.thepotteries.org/photo_wk/213.htm',
  },
  thepotteries_eagle_pottery: {
    id: 'thepotteries_eagle_pottery',
    label: 'thepotteries.org — J. & G. Meakin Eagle Pottery, Ivy House (1859–2004)',
    repository: 'thepotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'Eagle Pottery, Ivy House / Hanley',
    url: 'https://www.thepotteries.org/works/hanley/eagle_pottery.htm',
  },
  // Wave 15 — Curated pre-1900 corridor maps, core primary plans, and 1924–1974 TNA OS sheet records
  sro_d3098_14_46: {
    id: 'sro_d3098_14_46',
    label:
      'Staffordshire RO D3098/14/46 (18th-century Coalamore Farm Survey, Bucknall, by W. A. Keates)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3098/14/46 (2d1c8401-e695-416c-a061-bc4b6662ae94)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2d1c8401-e695-416c-a061-bc4b6662ae94',
    accessNote:
      'Offline 18th-century estate survey (1 inch = 2 chains) held at Staffordshire History Centre, Stafford.',
  },
  thepotteries_abbey_hulton_early: {
    id: 'thepotteries_abbey_hulton_early',
    label: 'thepotteries.org — Abbey Hulton Manor, Dissolution & 1666 Hearth Tax',
    repository: 'thepotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'District 004 (Abbey Hulton)',
    url: 'https://www.thepotteries.org/districts/004.htm',
  },
  bho_vch_botteslow: {
    id: 'bho_vch_botteslow',
    label: 'Victoria County History — Botteslow Township (1564–1851)',
    repository: 'British History Online (VCH Staffordshire Vol. 8, pp. 246–247)',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8, pp. 246–247 (1963)',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp246-247',
  },
  thepotteries_romans_stoke: {
    id: 'thepotteries_romans_stoke',
    label: 'thepotteries.org — The Romans in Stoke-on-Trent (1st–4th Centuries AD)',
    repository: 'thepotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'Rykeneld Street & Trent Vale Roman Kiln',
    url: 'https://thepotteries.org/index_pages/romans.htm',
  },
  thepotteries_prehistoric_trent: {
    id: 'thepotteries_prehistoric_trent',
    label: 'thepotteries.org — Prehistoric, Bronze Age & Celtic Origins of Stoke-on-Trent',
    repository: 'thepotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'Local History 1 (Prehistoric & Celtic)',
    url: 'https://www.thepotteries.org/local_history/1.htm',
  },
  thepotteries_abbey_hulton_os_extracts: {
    id: 'thepotteries_abbey_hulton_os_extracts',
    label: 'thepotteries.org — Abbey Hulton & Leek Road OS 25-inch Extracts (1880, 1900 & 1940)',
    repository: 'Ordnance Survey / thepotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'OS 25-inch Staffs XII.14 (1880, 1900 & 1940 extracts)',
    url: 'https://www.thepotteries.org/streets/abbey_hulton.htm',
  },
  osm_corridor_overview_sj898477: {
    id: 'osm_corridor_overview_sj898477',
    label:
      'OpenStreetMap Corridor Overview — Holdcroft, River Trent Bridge & Bucknall Park (SJ 898 477)',
    repository: 'OpenStreetMap Contributors',
    sourceTier: 'secondary',
    archiveRef: 'OSM SJ 898 477 corridor',
    url: 'https://www.openstreetmap.org/#map=16/53.0265/-2.1528',
  },
  sabre_maps_os_sheets: {
    id: 'sabre_maps_os_sheets',
    label: 'SABRE Maps — OS 1:25,000 SJ84 (Mar 1951) & OS One-Inch Sheet 110 (1960)',
    repository: 'Ordnance Survey / SABRE Maps',
    sourceTier: 'secondary',
    archiveRef: 'OS 1:25,000 SJ84 Rev B (Mar 1951) & OS One-Inch Sheet 110 (1960)',
    url: 'https://www.sabre-roads.org.uk/maps/',
  },
  bjmh_pringle_2026_cylinder_depot: {
    id: 'bjmh_pringle_2026_cylinder_depot',
    label:
      'Pringle et al. (Nov 2026), H.M. Cylinder Depot, Bucknall — British Journal for Military History 12(3):153–171',
    repository: 'British Journal for Military History (Goldsmiths)',
    sourceTier: 'secondary',
    archiveRef: 'BJMH 12(3):153–171 · DOI 10.25602/GOLD.bjmh.v12i3.1999',
    url: 'https://www.bjmh.org.uk/index.php/bjmh/article/download/1999/2101/2527',
    accessNote:
      'Peer-reviewed Nov 2026 study documenting the 1916 Bucknall Saw Mills contract, July 1917 nationalisation, 650,000+ cylinders processed, all-female processing workforce, and TNA WO 142/253 & MUN 5/383/1600/14 leads. Note footnote 49 misspells Shufflebotham as Shufflebottom; 1918 accident table sum (2,273 vs stated 2,255) and Sowry 69-of-70 outcomes treated cautiously.',
  },
  rsm_shufflebotham_1920_gas_wards: {
    id: 'rsm_shufflebotham_1920_gas_wards',
    label:
      'Dr Frank Shufflebotham (1920), Medical Aspects of Chemical Warfare — Proc. R. Soc. Med. 13:84 (Oct 1918 North Staffs Infirmary Oxygen Wards)',
    repository: 'Proceedings of the Royal Society of Medicine (SAGE Journals)',
    sourceTier: 'primary',
    archiveRef: 'Proc. R. Soc. Med. 13:84 (1920) · DOI 10.1177/003591572001302229',
    url: 'https://journals.sagepub.com/doi/pdf/10.1177/003591572001302229',
    accessNote:
      'Primary 1920 medical paper by Dr Frank Shufflebotham (misspelled Shufflebottom in BJMH footnote 49) confirming the October 1918 North Staffordshire Infirmary oxygen wards.',
  },
  mineral_statistics_1856_bucknall: {
    id: 'mineral_statistics_1856_bucknall',
    label:
      'Mineral Statistics of the United Kingdom (1856), pp. 168–169 — Harp & Wain (Brownfield) & Robert Forrister (Bucknall)',
    repository: 'Geological Survey / HMSO Mineral Statistics',
    sourceTier: 'official',
    archiveRef: 'Mineral Statistics 1856, pp. 168–169',
    accessNote:
      'Official 1856 colliery return listing Harp & Wain at Brownfield and Robert Forrister at Bucknall.',
  },
  mining_mineral_statistics_1884_c4430: {
    id: 'mining_mineral_statistics_1884_c4430',
    label:
      'Mining and Mineral Statistics of the United Kingdom (1884, C.4430), pp. 136–137 — Bucknall & Lilly Dale Collieries',
    repository: 'HMSO Parliamentary Papers',
    sourceTier: 'official',
    archiveRef: 'C.4430 (1884), pp. 136–137',
    accessNote:
      'Official 1884 return listing Townsend (Holdcroft & Co.), Lilly Dale (E. Perrins), Ubberley Hall (Harp & Co.), Brownsfield (Booth & Sons), and Standing’s Bucknall (Elijah Lingard Standing).',
  },
  nmrs_1881_lillydale: {
    id: 'nmrs_1881_lillydale',
    label:
      'Northern Mine Research Society — Lillydale Colliery Inrush and Explosion, Hanley (3 May 1881, 9 Named Fatalities)',
    repository: 'Northern Mine Research Society (NMRS)',
    sourceTier: 'secondary',
    archiveRef: 'NMRS Staffordshire Accidents (3 May 1881)',
    url: 'https://nmrs.org.uk/mines-map/accidents-disasters/staffordshire/lillydale-colliery-inrush-and-explosion-hanley-1881/',
    accessNote:
      'Specialist casualty list recording 9 named fatalities on 3 May 1881 (including Samuel Biddulph as "horseman") alongside Durham Mining Museum u1881-03 (which lists Samuel Biddulph as "hooker on"); contrast with the 1883 published abstract of Inspector Thomas Wynne’s 1881 report (NEIMME Transactions vol. XXXII, appendix pp. 6 & 16), which prints 8 deaths.',
  },
  dmm_1881_lillydale_u1881_03: {
    id: 'dmm_1881_lillydale_u1881_03',
    label:
      'Durham Mining Museum — Lillydale Colliery Disaster Roll (3 May 1881, citing C.3241 p. 140 Accident No. 10)',
    repository: 'Durham Mining Museum',
    sourceTier: 'secondary',
    archiveRef: 'DMM u1881-03 (citing C.3241 p. 140, Accident No. 10)',
    url: 'https://www.dmm.org.uk/uknames/u1881-03.htm',
    accessNote:
      'Specialist casualty roll listing 9 named fatalities at Lillydale Colliery on 3 May 1881 (recording Samuel Biddulph’s occupation as "hooker on", vs NMRS "horseman") and citing C.3241 p. 140, Accident No. 10 (legacy ref D/DMA 263; original p. 140 uninspected).',
  },
  neimme_1883_vol32_wynne: {
    id: 'neimme_1883_vol32_wynne',
    label:
      'NEIMME Transactions Vol. XXXII (1883), Appendix pp. 6 & 16 — Abstract of Inspector Thomas Wynne’s 1881 Report (Lillydale)',
    repository: 'North of England Institute of Mining and Mechanical Engineers (The Common Room)',
    sourceTier: 'official',
    archiveRef: 'NEIMME Transactions vol. XXXII (1883), appendix pp. 6 & 16',
    accessNote:
      'Published 1883 abstract of HM Inspector Thomas Wynne’s 1881 North Staffordshire report printing 8 deaths for the 3 May 1881 Lillydale Colliery inrush/explosion and noting that manager Enoch Perrins was acquitted at trial (reconciliation with NMRS/DMM 9-fatality lists awaits direct inspection of original C.3241 p. 140 at Durham RO D/DMA 21/1/10).',
  },
  dmm_1883_lillydale_u44602: {
    id: 'dmm_1883_lillydale_u44602',
    label:
      'Durham Mining Museum — W. Moore / "Moor" (Aged 15), Lillydale Colliery Fatal Accident (31 December 1883, C.4078 p. 34)',
    repository: 'Durham Mining Museum',
    sourceTier: 'secondary',
    archiveRef: 'DMM u44602 / Mines Inspector Report C.4078 p. 34, Accident No. 34',
    url: 'https://www.dmm.org.uk/indivdu4/u44602.htm',
    accessNote:
      'Indexes the second fatal accident at Lillydale Colliery on 31 December 1883 (W. Moore, aged 15, fell off cage into sump; C.4078 p. 34, Accident No. 34). Surname is also spelled "Moor" in North Staffs casualty lists; original C.4078 p. 34 Acc. 34 remains uninspected and legacy DMM reference D/DMA 265 vs Durham RO D/DMA 21/1/12 remains unreconciled.',
  },
  mines_inspector_1881_c3241: {
    id: 'mines_inspector_1881_c3241',
    label:
      'HM Inspectors of Mines Report for 1881 (C.3241, p. 140, Accident No. 10) — Lillydale Colliery Disaster (3 May 1881)',
    repository: 'HMSO / Durham Record Office',
    sourceTier: 'official',
    archiveRef: 'C.3241 p. 140, Accident No. 10 (Durham RO D/DMA 21/1/10; legacy ref D/DMA 263)',
    accessNote:
      'Durham Record Office catalogue record (D/DMA 21/1/10, legacy ref D/DMA 263) is verified, while original C.3241 p. 140 remains uninspected. Specialist casualty lists (NMRS & DMM u1881-03, citing C.3241 p. 140 Acc. 10) list 9 named fatalities whereas the 1883 published abstract of Inspector Thomas Wynne’s 1881 report (NEIMME Transactions vol. XXXII, appendix pp. 6 & 16) prints 8 deaths and notes manager Enoch Perrins was acquitted at trial.',
  },
  mines_inspector_1883_c4078: {
    id: 'mines_inspector_1883_c4078',
    label:
      'HM Inspectors of Mines Report for 1883 (C.4078, p. 34, Accident No. 34) — W. Moore / "Moor", Lillydale Colliery',
    repository: 'HMSO / Durham Record Office',
    sourceTier: 'official',
    archiveRef: 'C.4078 p. 34, Accident No. 34 (Durham RO D/DMA 21/1/12; legacy DMM ref D/DMA 265)',
    accessNote:
      'Official Mines Inspector annual report for 1883; original C.4078 p. 34 Acc. 34 remains uninspected. W. Moore’s surname also appears as "Moor" in North Staffs casualty lists, Durham RO D/DMA 21/1/12 vs legacy DMM D/DMA 265 remain unreconciled, and the exact TNA POWE 7 piece number for 1883 is unconfirmed.',
  },
  keele_sneyd_s2138_lillydale: {
    id: 'keele_sneyd_s2138_lillydale',
    label:
      'Keele University Special Collections — Sneyd Papers Lilly Dale Bullhurst Accounts (1876–1879, GB 172 S/2138)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef: 'GB 172 S/2138 (1876–1879)',
    accessNote:
      'Primary Sneyd estate accounts for Lilly Dale Bullhurst workings (1876–1879) with estate-office mine-plan links.',
  },
  nsmg_lillydale_abandoned_plans: {
    id: 'nsmg_lillydale_abandoned_plans',
    label:
      'North Staffordshire Mining Group (Moulds Pits) — Lillydale Colliery Abandoned-Mine Plans (2426 [official BGS/MRA 2467], 2801, 3193, 7423)',
    repository: 'North Staffordshire Mining Group (Apedale)',
    sourceTier: 'secondary',
    archiveRef: 'NSMG Abandoned-Mine Plans 2426 (BGS/MRA 2467), 2801, 3193, 7423',
    url: 'https://nsmg.apedale.co.uk/Mouldspits/lpits.htm',
    accessNote:
      'Lists abandoned-mine plan references for Lillydale: 2426 (Cockshead, 19 May 1890 — corrected to official BGS/MRA catalogue number 2467 via OGC API item 21923059; MineArchive also notes an unresolved 1881 discrepancy), 2801 (Banbury, July 1892), 3193 (Little Row, March 1894), and 7423 (Brick Kiln, 16 Jan 1922).',
  },
  bucknall_st_mary_mis: {
    id: 'bucknall_st_mary_mis',
    label:
      'St Mary’s Churchyard, Bucknall — Memorial Inscription Transcriptions (B55 & B68, Biddulph Family)',
    repository: 'Wishful Thinking (Staffordshire Parish Transcriptions)',
    sourceTier: 'secondary',
    archiveRef: 'St Mary’s Bucknall MIs B55 (Joseph & Elizabeth Biddulph) & B68 (Samuel Biddulph)',
    url: 'https://places.wishful-thinking.org.uk/STS/Bucknall/MIs.html',
    accessNote:
      'Secondary memorial-inscription transcription citing B55 (Elizabeth, wife of Joseph Biddulph, 22 Abbey Terrace, Bucknall, d. 16 Oct 1890 aged 46; Joseph d. 15 Oct 1893 aged 53 at 15 Vine St, Hanley) and B68 (Samuel, son of William & Mary Biddulph, d. 3 May 1881 aged 17). Gravestone photographs and modern Leek Road house-number equivalence remain unverified.',
  },
  nottingham_re_dp_775_1092: {
    id: 'nottingham_re_dp_775_1092',
    label:
      'University of Nottingham Manuscripts — 1953 Gas-Main Plan (RE/DP/775 item 1092, Leek Road / Bucknall Corridor)',
    repository: 'University of Nottingham Manuscripts and Special Collections',
    sourceTier: 'primary',
    archiveRef: 'RE/DP/775 item 1092 (1953)',
    accessNote:
      'Offline 1953 gas-main plan (RE/DP/775 item 1092) pairing with RE/DP/936 item 418 (1940) to bracket Leek Road numbering.',
  },
  kellys_directory_1932_staffs: {
    id: 'kellys_directory_1932_staffs',
    label:
      'Kelly’s Directory of Staffordshire (1932) & Midland Ancestors Reference Library (K 4 33)',
    repository: 'Kelly’s Directories / Midland Ancestors',
    sourceTier: 'primary',
    archiveRef: '1932 Kelly’s Directory of Staffordshire · Midland Ancestors K 4 33',
    accessNote:
      'Offline printed directory route (Midland Ancestors K 4 33) for checking 1930s Leek Road / Trent Terrace street entries.',
  },
  keele_sneyd_deeds_a_k: {
    id: 'keele_sneyd_deeds_a_k',
    label:
      'Keele University Special Collections — Sneyd Family Papers Deeds A–K Handlist (GB 172 S, Abbey Hulton & Bucknall Deeds 1373–1856)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef: 'GB 172 S (Deeds A–K Handlist: items 41–43, 168, 177–181, 187–189, S504)',
    url: 'https://www.keele.ac.uk/media/keeleuniversity/academicservices/library/specialcollections/Sneyd%20Deeds%20A%20to%20K%20ocr.pdf',
    accessNote:
      "Primary archival handlist (GB 172 S, permanent item numbers; catalogue-level leads only, originals uninspected — do not infer Sneyd ownership of plot 610 or 962 Leek Road) indexing Abbey Hulton & Bucknall deeds (1373–1856): item 168 (26 May 1373, Randolf the smith of Bucknall), item S504 (1630, p. 88, three deeds — marriage settlement of Ralph Sneyd & Jane Downe covering [Abbey] Hulton, Bucknall, Milton, Sneyd Green, and 'Bentily' Farm; parties: Chetwynd, Delves, Downes, Mylward, Sneyd, Trafford), item 41 (1655, p. 9, coal-mine in the manor of Abbey Hulton — William Sneyd esq. & Jane Sneyd, widow, of Bradwell to Thomas Addams, yeoman, of Birches Head), items 42–43 (1660, Abbey Mill & crofts / Hulton messuage), undated/unnumbered Thomas Mellor (miller of Hulton, two messuages/tenements, p. 6 — item number and date not recoverable from OCR layout, do not infer), items 177–181 (1681–1707 Bucknall & Eaves Shallcrosse variants; 1698 Thomas Brunt husbandman), 1758 Samuel Dale farm, 1795–1814 Paddock Mill flint-grinding water-mill & sale bill, and items 187–189 (1835–1856 Forrester coalmining & beer shop deeds).",
  },
  keele_sneyd_estate_manorial: {
    id: 'keele_sneyd_estate_manorial',
    label:
      'Keele University Special Collections — Sneyd Family Papers Estate & Manorial Handlist (GB 172 S, NRA List 381, Abbey Hulton & Bucknall 1630s–1922)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef:
      'GB 172 S (NRA List 381 / May 1975 handlist: 1469, 1517, 1526, 1604, 1605, 1607, 1613, 1629, 1634, 1657–1658, 1699, 1700, 1815, 1819, 1838, 1859, 2000, 2023, 2040, 2045, 2049, 2054, 2080, 2086A, 2095, 2100, 2106, 2122, 2205, 2211, 2224, 2238–2239, 2242, 2249, 2251, 2259, 2272, 2279–2280, 2299, 2302, 2363, 2365, 2384, 2409–2413)',
    url: 'https://www.keele.ac.uk/media/k-web/k-central-services/libraries/specialcollections/pdfs/GB172S%20sneyd%20papers%20estate%20and%20manorial.pdf',
    accessNote:
      'Primary catalogue handlist (catalogue-level leads only, originals uninspected — do not infer Sneyd ownership of plot 610 or 962 Leek Road, and keep Sneyd Green Colliery strictly distinct from Sneyd Colliery, Burslem) indexing Abbey Hulton & Bucknall records: S1604 ([17th cent.], p. 221, tenant list for Abbey Hulton, Chatterley & Willaston), S1605 ([1719–1755], p. 221, copy valuation of Sneyd estate with lease abstracts/schedules/memoranda), S1607 (1727, p. 221, timber survey in Bradwell Wood, Chatterley & Abbey Hulton), S1613 (1744/45, p. 221, particular of Ralph Sneyd [d. 1733] property in Bucknall, Keele, Knutton, Norton Farm, Red Street & Wolstanton with widow Anna’s dower agreement), S1657–S1658 (1795 timber valuations in "Worthington’s Ground" for "Sneyd Green Engine" and at "Carman Side" [Carmountside] for coal engines), S1699 (1800, printed p. 226 / PDF p. 19: "Memorandum and list, proprietors and sums of money advanced by them, Abbey Hulton colliery"), S1700 (1805, printed p. 226 / PDF p. 19: "Memorandum, on an agreement relating to coal-mining in Sneyd Green, in the manor of Abbey Hulton" — Sneyd Green colliery kept strictly distinct from Sneyd Colliery, Burslem), S1838 ([?1630s], p. 235, imperfect survey of [Abbey] Hulton, Bucknall, Burslem & Keele), S1859 (1680 rental), S1629 (c.1760s Trent & Mersey Canal memo), S1634 (1772–1775 farm surveys), S2000/S2023 (1797–1805 weekly coal tonnage returns), S2080 (1847–1848, p. 43, rental of Keele, Wolstanton and Abbey Hulton estates explicitly listing Bucknall and Abbey Hulton among covered townships, plus receipts/payments), S2086A (1849, p. 43, rental of Keele, Wolstanton, Abbey Hulton, etc.), S2122 (1869–1873, p. 253, rental with property descriptions, areas & tenants for Abbey Hulton & Bucknall), S2205 ([1794 or later], pp. 257–258, book of reference to missing maps of Abbey Hulton [Abbey, Abbey Mill, Birches Head, Carmountside, Sneyd Green, Wood Head] & Bucknall/Chesterton), S2211 ([1810 or later], p. 258, plan of fields at Birches Head), S2224 (1849, p. 259, surveyor Ralph Hales, imperfect book of reference to missing Abbey Hulton map — cross-referenced to GB 172 Bedson Map 3), S2238 ([1859 or later]/1869, p. 260, imperfect Keele estate map & two books of reference cross-referenced to S2242 [1869] & S2249 [1871]), S2239 (1861, signed 1867, p. 260, map of Ralph Sneyd’s property at Bucknall), S2251 (1873, p. 260, book of reference to missing plan of estates in the manor of Abbey Hulton, Burslem), S2259 (1877, p. 261, plan of land at Bucknall), S2279 (1878, pp. 260–262, plan of Carmountside Farm, Abbey Hulton), S2280 (1878, pp. 260–262, plan of Abbey Farm and the North Staffordshire Railway near Foxley Bridge), S2363 ([? 20th cent.], p. 60 / printed p. 267, plan of Bucknall, area adjoining the corn mill near Abbey Hulton — later plan; does not establish medieval/early-modern mill dates or link to 962 Leek Road), S1517 (1889–1905 Shelton Iron & Steel), S1526/S1815/S1819 (1902–1922 Foxley mines), S2409–S2413 (2409: 1729–1840 Abbey Hulton court papers incl. Sneyd Green inhabitant lists; 2410: 1733–1765, 26 court rolls; 2411–2413: 1734–1741 & 1770–1781 estreats), plus 13 additional May 1975 handlist catalogue-only leads (originals uninspected, zero 962 Leek Road / Trent Terrace claim, Sneyd Green Colliery kept distinct from Sneyd Colliery Burslem): S1469, S2040, S2045, S2049, S2054, S2095, S2100, S2106, S2272, S2299, S2302, S2365, and S2384. 1795 map qualification: no 1795 Bucknall or Abbey Hulton estate map is identified in this online handlist (the 1794–1795 entries are timber valuations S1657–S1658 and reference book S2205 to missing maps), so any reputed 1795 map must not be treated as verified. Remote-access status (18 Dec 2026, not re-contacted): Keele University Special Collections confirmed that no transcripts, digital copies, or published versions exist for the requested Sneyd items (in-person consultation only; closed until January; catalogue descriptions only).',
  },
  keele_sneyd_collection_overview: {
    id: 'keele_sneyd_collection_overview',
    label: 'Keele University Special Collections — Sneyd Family Papers Collection Guide (GB 172 S)',
    repository: 'Keele University Special Collections',
    sourceTier: 'official',
    archiveRef: 'GB 172 S Collection Overview',
    url: 'https://www.keele.ac.uk/library/specialcollections/sneydfamily/',
    accessNote:
      'Official repository collection guide for the Sneyd Family Papers (GB 172 S) covering Keele, Abbey Hulton, Bucknall, and North Staffordshire estates; notes that the archive holds few estate maps and has no general access restrictions.',
  },
  keele_gb172_bedson_handlist: {
    id: 'keele_gb172_bedson_handlist',
    label:
      'Keele University Special Collections — Sneyd Bedson Estate Papers & Maps Handlist (GB 172 Bedson: SEM 19, Maps 2/3/8, Folder 66)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef:
      'GB 172 Bedson (SEM 19 [1875–1878], Map 2 [1848], Map 3 [1849], Map 8 [1898+], Folder 66 [1930s])',
    url: 'https://www.keele.ac.uk/media/k-web/k-central-services/libraries/specialcollections/pdfs/GB%20172%20Bedson.pdf',
    accessNote:
      'Official Keele Special Collections handlist (catalogue-level leads only, originals uninspected — do not cite as proving Sneyd ownership of plot 610 or 962 Leek Road): SEM 19 (1875–1878, "Burselm and Stoke XII 14" in OS first 1:2500 county series with Keele Estate markings via W E Bedson, predating the site’s 1898–1900 NLS 25-inch XII.14 layer), Map 2 (1848, Estate in the township of Abbey Hulton, Burslem, imperfect), Map 3 (184[9], Estates in the lordship of Abbey Hulton, Burslem, imperfect/damaged — explicitly cross-referencing GB 172 S S2224), Map 8 (1898 or later, Abbey Hulton estate marked on OS 6", printed), and Folder 66 (1930s, Bucknall tithe correspondence, maps, etc.).',
  },
  keele_sneyd_household_legal_s3328: {
    id: 'keele_sneyd_household_legal_s3328',
    label:
      'Keele University Special Collections — Sneyd Family Papers Household, Personal, Public & Legal Handlist (GB 172 S, Item S3328)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef:
      'GB 172 S Item S3328 ([1749–]1830, Household/Personal/Public/Legal Handlist p. 331)',
    url: 'https://www.keele.ac.uk/media/keeleuniversity/academicservices/library/specialcollections/Sneyd%20Papers%20Household%20etc%20ocr.pdf',
    accessNote:
      'Catalogue-level lead only (original uninspected — do not infer Sneyd ownership of plot 610 or 962 Leek Road): Item S3328 ([1749–]1830, undated, p. 331) records Counsel’s opinion relating to settlements made on property in Bucknall, Chesterton, Abbey Hulton and elsewhere, with 1749/1786 settlement extracts and 1749–1796 deed schedules.',
  },
  freecen_1861_rg9_1933: {
    id: 'freecen_1861_rg9_1933',
    label: 'FreeCEN Staffordshire 1861 Census Piece List — Bucknall & Hanley (TNA RG9/1933)',
    repository: 'FreeCEN / The National Archives',
    sourceTier: 'official',
    archiveRef: 'TNA RG9/1933 (1861 Census, Hanley Sub-District, 5,132 FreeCEN records)',
    url: 'https://www.freecen.org.uk/freecen2_contents/display_pieces_by_status?census_year=1861&county_description=Staffordshire&locale=en&order=name&place_description=all',
    accessNote:
      'Piece-level finding aid (not inspected household transcripts): 1861 piece RG9/1933 covers Hanley registration sub-district, Civil parish Stoke upon Trent (Bagnall, Bucknall, Bucknall Eaves, Hanley) with 5,132 records indexed online on FreeCEN. Pre-terrace context only (Trent Terrace built c.1900–1910); keep separate from modern No. 962 Leek Road.',
  },
  freecen_1871_1901_bucknall_pieces: {
    id: 'freecen_1871_1901_bucknall_pieces',
    label:
      'FreeCEN Staffordshire 1871–1901 Census Piece Lists — Bucknall & Hanley (RG10/2861, RG11/2721, RG12/2169, RG13/2603)',
    repository: 'FreeCEN / The National Archives',
    sourceTier: 'official',
    archiveRef:
      'TNA RG10/2861 (1871), RG11/2721 (1881), RG12/2169 (1891, 7,969 FreeCEN records), RG13/2603 (1901)',
    url: 'https://www.freecen.org.uk/freecen2_contents/display_pieces_by_status?census_year=1891&county_description=Staffordshire&locale=en&order=name&place_description=all',
    accessNote:
      'Piece-level finding aids (not inspected household transcripts) for Hanley registration sub-district: 1871 RG10/2861 (Bagnall, Bucknall, Bucknall Eaves; 0 FreeCEN records; linked to Past Track 21120 / RG10/2861/F9), 1881 RG11/2721 (Bucknall, Hanley, Stoke upon Trent; 0 FreeCEN records), 1891 RG12/2169 (Bagnall, Bucknall, Hanley; 7,969 records online on FreeCEN), and 1901 RG13/2603 (Bagnall, Bucknall, Stoke Rural; 0 FreeCEN records). 1861–1891 returns provide pre-terrace Bucknall context; 1901 and 1911 are primary targets for first Trent Terrace residents. Keep enumerator sequences separate from modern No. 962 Leek Road until a primary numbering bridge is verified.',
  },
  horovitz_2003_place_names_staffs: {
    id: 'horovitz_2003_place_names_staffs',
    label: 'David Horovitz (2003), The Place-Names of Staffordshire — Hob Hill (SJ 9148, 1836 OS)',
    repository: 'Published Place-Name Scholarship',
    sourceTier: 'secondary',
    archiveRef: 'Horovitz (2003), Place-Names of Staffordshire: Hob Hill (SJ 9148, 1836 OS)',
    accessNote:
      'Secondary place-name reference locating obsolete Abbey Hulton Hob Hill (SJ 9148, 1836 OS), contextualising "hob Hills" in Richard Mellor’s 28 October 1715 Abbey Hulton will (Lichfield B/C/11, Past Track 60/12906). Provenance guardrails: (1) never merge this obsolete Abbey Hulton Hob Hill (SJ 9148) with Bert Bentley’s October 1964 photograph of Little Eaves Lane near Hob Hill cottages, Bucknall (Past Track 38856); (2) Ordnance Survey Old Series one-inch Sheet 72 (Potteries/Stoke-on-Trent) bears an engraved plate date of 1 June 1836 but survives in later revised impressions (e.g., 1849+ showing the North Staffordshire Railway and Churnet Valley lines) — keep plate dates and impression states separate until an early state is directly inspected via NLS/Charles Close Society.',
  },
  stoke_local_plan_heritage_topic_paper: {
    id: 'stoke_local_plan_heritage_topic_paper',
    label:
      'Stoke-on-Trent Local Plan Heritage Topic Paper & Impact Assessment (Prehistoric & Roman Archaeological Baseline)',
    repository: 'Stoke-on-Trent City Council',
    sourceTier: 'official',
    archiveRef: 'Stoke-on-Trent Local Plan Heritage Topic Paper (Download ID 3417)',
    url: 'https://www.stoke.gov.uk/download/downloads/id/3417/stoke-on-trent_local_plan_heritage_topic_paper_and_impact_assessment.pdf',
    accessNote:
      'Official municipal heritage baseline documenting prehistoric and Roman archaeology in Stoke-on-Trent and the separate city Historic Environment Record (HER) vs Staffordshire County HER boundaries.',
  },
  stoke_city_her_service: {
    id: 'stoke_city_her_service',
    label:
      'Stoke-on-Trent City Council — Historic Environment Record (HER) Information Request Service',
    repository: 'Stoke-on-Trent City Council',
    sourceTier: 'official',
    archiveRef: 'Stoke-on-Trent City Council HER (Planning & Building Service 225)',
    url: 'https://www.stoke.gov.uk/info/20005/planning_and_building/225/request_information_from_the_historic_environment_record',
    accessNote:
      'Official Historic Environment Record (HER) request service for Stoke-on-Trent. Jurisdiction guardrail: Staffordshire County Council HER confirmed on 18 December 2026 that 962 Leek Road and Bucknall fall under Stoke-on-Trent City Council HER rather than Staffordshire HER (non-commercial enquiry submitted 18 December 2026; awaiting response).',
  },
  tomkinson_1994_hulton_abbey_charter: {
    id: 'tomkinson_1994_hulton_abbey_charter',
    label:
      'John L. Tomkinson (1994), The Foundation Charter of Hulton Abbey — Staffordshire Studies (ADS Record 3099471)',
    repository: 'Archaeology Data Service (ADS)',
    sourceTier: 'secondary',
    archiveRef: 'ADS Journal Record 3099471 (Tomkinson 1994)',
    url: 'https://archaeologydataservice.ac.uk/library/browse/details.xhtml?recordId=3099471&recordType=Journal',
    accessNote:
      'Challenges the 1223 Hulton Abbey foundation charter transcript as a likely later forgery (corroborated by The Place-Names of Staffordshire vol. II), separating the 1219 monastic arrival from the disputed 1223 text.',
  },
  bl_cotton_ch_xi_38_1232: {
    id: 'bl_cotton_ch_xi_38_1232',
    label:
      'British Library Cotton Charter XI/38 (1232) — Separate Mixon & Bradnop Grant to Hulton Abbey',
    repository: 'British Library',
    sourceTier: 'primary',
    archiveRef: 'BL Cotton Ch XI/38 (1232)',
    accessNote:
      'Original 1232 charter at the British Library documenting the separate Mixon/Bradnop grant to Hulton Abbey (distinct from Bucknall de Verdon landholding records of 1204/1272 and the unlocated 1256 royal confirmation).',
  },
  dnb_hugh_bourne_1885: {
    id: 'dnb_hugh_bourne_1885',
    label:
      'Dictionary of National Biography (1885–1900) — Hugh Bourne (1772–1852), Co-Founder of Primitive Methodism',
    repository: 'Dictionary of National Biography (Wikisource)',
    sourceTier: 'secondary',
    archiveRef: 'DNB (1885–1900), Vol. 6: Bourne, Hugh',
    url: 'https://en.wikisource.org/wiki/Dictionary_of_National_Biography%2C_1885-1900/Bourne%2C_Hugh',
    accessNote:
      'Verified biographical entry confirming Hugh Bourne (1772–1852), co-founder of Primitive Methodism, was born at Ford Hayes and baptised at Bucknall.',
  },
  staffs_name_index_tithe_1845_ridgway_1305_1321: {
    id: 'staffs_name_index_tithe_1845_ridgway_1305_1321',
    label:
      'Staffordshire Name Indexes — 1845 Bucknall & Bagnall Tithe Plots 1305–1321 (Ridgway / Harrison Goodwin & Co Leasehold Group, B/A/15/420)',
    repository: 'Staffordshire Name Indexes / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/A/15/420 · Plots 1305–1321 (incl. Plots 1310 & 1318)',
    accessNote:
      'Verified Staffordshire Name Indexes extract from the 1845 Bucknall & Bagnall tithe apportionment (B/A/15/420) for the Ridgway / Harrison Goodwin & Co leasehold group (Plots 1305–1321), including Plot 1310 ("Mill Pool, Garden etc") and Plot 1318 ("Engine, Yard, Road, Cottages, Buildings etc"). Provenance caveats: do not assume the indexed John & William Ridgway are specific master potters without deed or probate corroboration; do not describe Plot 1318 as steam-powered, a paper mill, or a flint mill; modern map positions, engine power type, and any link to the 1846–1862 Ridgway flint-mill deeds (D3272/1/9/12/1-40, D3272/1/15/2/3-5) remain unconfirmed until original map and deed plans are inspected.',
  },
  staffs_name_index_tithe_1845_ridgway_1248: {
    id: 'staffs_name_index_tithe_1845_ridgway_1248',
    label:
      'Staffordshire Name Indexes — 1845 Bucknall & Bagnall Tithe Plot 1248 (William Ridgway: Mill, Mill Pool & Plantation, B/A/15/420)',
    repository: 'Staffordshire Name Indexes / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/A/15/420 · Plot 1248',
    accessNote:
      'Verified Staffordshire Name Indexes extract from the 1845 Bucknall & Bagnall tithe apportionment (B/A/15/420) recording William Ridgway at Plot 1248 ("Mill, Mill Pool & Plantation"). Provenance caveats: do not assume identity as a specific master potter without deed/probate corroboration, and keep this mill pool distinct from Pool House Farm, John Smith’s 1820 waterworks, and the Ivy House Paper Mill reservoir pending original tithe map and deed-plan inspection.',
  },
  staffs_name_index_tithe_1845_ridgway_1238_1239: {
    id: 'staffs_name_index_tithe_1845_ridgway_1238_1239',
    label:
      'Staffordshire Name Indexes — 1845 Bucknall & Bagnall Tithe Plots 1238–1239 (John Ridgway: Mill Holme, B/A/15/420)',
    repository: 'Staffordshire Name Indexes / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/A/15/420 · Plots 1238–1239',
    accessNote:
      'Verified Staffordshire Name Indexes extract from the 1845 Bucknall & Bagnall tithe apportionment (B/A/15/420) recording John Ridgway at Plots 1238–1239 ("Mill Holme"). Do not assume identity as a specific master potter or confirm modern map positions without original tithe map and deed/probate corroboration.',
  },
  staffs_name_index_tithe_1845_stanley_reservoir_153: {
    id: 'staffs_name_index_tithe_1845_stanley_reservoir_153',
    label:
      'Staffordshire Name Indexes — 1845 Bucknall & Bagnall Tithe Plots 153 & 153a (Trent & Mersey Canal Company: Stanley Reservoir, B/A/15/420)',
    repository: 'Staffordshire Name Indexes / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Staffs RO B/A/15/420 · Plots 153 & 153a',
    accessNote:
      'Verified Staffordshire Name Indexes extract from the 1845 Bucknall & Bagnall tithe apportionment (B/A/15/420) recording the Trent & Mersey Canal Company at Plots 153 & 153a (Stanley Reservoir). Provenance guardrail: keep Stanley Reservoir and other pool/well tithe parcels strictly distinct from Pool House Farm, John Smith’s 1820 waterworks, and the Ivy House Paper Mill reservoir.',
  },
  common_room_colliery_guardian: {
    id: 'common_room_colliery_guardian',
    label:
      'The Common Room (NEIMME) — Colliery Guardian & HM Inspectors of Mines Reports Holdings (1850–1923)',
    repository: 'The Common Room of the Great North (NEIMME Library, Newcastle)',
    sourceTier: 'primary',
    archiveRef: 'NEIMME Library Holdings (1850–1923)',
    url: 'https://thecommonroom.org.uk/the-colliery-guardian/',
    accessNote:
      'Verified library access lead for The Colliery Guardian and HM Inspectors of Mines annual reports (1850–1923), enabling direct offline inspection of original C.3241 (1881) and C.4078 (1883) schedules.',
  },
  staffs_uni_mining_archive: {
    id: 'staffs_uni_mining_archive',
    label:
      'Staffordshire University Special Collections — North Staffordshire Mining Archive (1866–1982)',
    repository: 'Staffordshire University Special Collections',
    sourceTier: 'primary',
    archiveRef: 'Staffordshire University Mining Archive (1866–1982)',
    accessNote:
      'Offline regional mining archive (1866–1982) holding North Staffordshire coalfield reports, colliery records, and technical volumes complementary to Durham RO D/DMA 21/1/10 and Keele Sneyd papers.',
  },
  thepotteries_renaming_tables: {
    id: 'thepotteries_renaming_tables',
    label:
      'ThePotteries.org Street-Renaming Tables (renaming.htm, re_new_l.htm, re_dist_01.htm) & March 1955 City Booklet Lead',
    repository: 'ThePotteries.org / City of Stoke-on-Trent',
    sourceTier: 'secondary',
    archiveRef:
      'renaming.htm, re_new_l.htm, re_dist_01.htm (citing March 1955 City of Stoke-on-Trent booklet)',
    url: 'https://www.thepotteries.org/streets/renaming.htm',
    accessNote:
      'Documents the explicit "R" (houses renumbered) marker on both Abbey Terrace and Trent Terrace in re_new_l.htm / re_dist_01.htm and identifies the March 1955 City of Stoke-on-Trent booklet ("Complete list of streets renamed and list of new streets laid out since January 1950") as a primary documentary target alongside electoral registers SD 1085 / SD 1222.',
  },
  stoke_caldon_canal_caa_2012: {
    id: 'stoke_caldon_canal_caa_2012',
    label:
      'Stoke-on-Trent City Council, The Caldon Canal Conservation Area Review (March 2012, Sections 12–13: Northwood, Birches Head & Sneyd Green, pp. 48–58)',
    repository: 'Stoke-on-Trent City Council',
    sourceTier: 'official',
    archiveRef: 'Caldon Canal Conservation Area Review (March 2012), Sections 12–13, pp. 48–58',
    url: 'https://www.stoke.gov.uk/download/downloads/id/437/caldon_canal_conservation_area_appraisal.pdf',
    accessNote:
      'Official council heritage appraisal synthesising corridor housing, farm sales (citing Greenslade 1963), Foxley Bridge chemical works, and British Aluminium rolling mill (PRN 30831); the publicly accessible 76-page March 2012 council PDF ends after the Norton section and omits Appendix B ("Historic Maps"). Wider corridor context only, not primary company records or 962 Leek Road title deeds.',
  },
  // Wave 32 — Workstream 1: Sync #10 (Ward 1843 Ivy House / John Smith Water-Works)
  ward_1843_ivy_house_waterworks: {
    id: 'ward_1843_ivy_house_waterworks',
    label:
      "John Ward, The Borough of Stoke-upon-Trent (1843), pp. 376–378 — Ivy House Paper Mill & John Smith's Water-Works",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Ward (1843), pp. 376–378',
    url: 'https://archive.org/stream/boroughstokeupo01wardgoog/boroughstokeupo01wardgoog_djvu.txt',
    accessNote:
      'OCR transcript inspected pending original page-image check; distinguishes Messrs. Fourdrinier’s steam-powered Ivy House Paper Mill (est. 1827, pottery copper-plate tissue and wrapping paper) from John Smith’s separate adjoining Water-Works (est. 1820, 48-hp steam engine, 36-yard well, 138 ft forcing pump to a filtration reservoir beside the windmill on the hill overlooking Hanley).',
  },
  // Wave 32 — Workstream 2: Corridor War Memorials & Wartime Files
  wmo_110138_bucknall_war_memorial: {
    id: 'wmo_110138_bucknall_war_memorial',
    label:
      'War Memorials Online 110138 / IWM WMR 13666 — Bucknall War Memorial (A52 Werrington Road)',
    repository: 'War Memorials Online / Imperial War Museums',
    sourceTier: 'official',
    archiveRef: 'WMO 110138 / IWM WMR 13666 (SJ906474; unlisted NHLE)',
    url: 'https://www.warmemorialsonline.org.uk/memorial/110138/',
    accessNote:
      'Verified Staffordshire Bucknall WWI obelisk at Marychurch Road / A52 Werrington Road junction (unlisted on NHLE; distinct from Lincolnshire Bucknall memorials WMO 156898 and WMO 266061).',
  },
  wmo_255614_carmountside_cwgc_screen_wall: {
    id: 'wmo_255614_carmountside_cwgc_screen_wall',
    label:
      'War Memorials Online 255614 / IWM WMR 38416 — CWGC Stoke-on-Trent Crematorium Screen Wall, Carmountside',
    repository: 'War Memorials Online / Imperial War Museums',
    sourceTier: 'official',
    archiveRef: 'WMO 255614 / IWM WMR 38416 (Carmountside, Leek Road, Milton; unlisted NHLE)',
    url: 'https://www.warmemorialsonline.org.uk/memorial/255614/',
  },
  wmo_279947_birches_head_st_matthew_wwi: {
    id: 'wmo_279947_birches_head_st_matthew_wwi',
    label:
      "War Memorials Online 279947 / IWM WMR 83860 — Men of Birches Head WWI Window, St Matthew's Church",
    repository: 'War Memorials Online / Imperial War Museums',
    sourceTier: 'official',
    archiveRef: 'WMO 279947 / IWM WMR 83860 (unlisted NHLE)',
    url: 'https://www.warmemorialsonline.org.uk/memorial/279947/',
  },
  wmo_283884_northwood_holy_trinity_wwi: {
    id: 'wmo_283884_northwood_holy_trinity_wwi',
    label:
      'War Memorials Online 283884 / IWM WMR 83839 — Holy Trinity Church, Northwood WWI Memorial Tablet',
    repository: 'War Memorials Online / Imperial War Museums',
    sourceTier: 'official',
    archiveRef: 'WMO 283884 / IWM WMR 83839 (within Grade II Holy Trinity Church, NHLE 1297963)',
    url: 'https://www.warmemorialsonline.org.uk/memorial/283884/',
  },
  wmo_283885_northwood_holy_trinity_wwii: {
    id: 'wmo_283885_northwood_holy_trinity_wwii',
    label:
      'War Memorials Online 283885 / IWM WMR 83841 — Holy Trinity Church, Northwood WWII Memorial Tablet',
    repository: 'War Memorials Online / Imperial War Museums',
    sourceTier: 'official',
    archiveRef: 'WMO 283885 / IWM WMR 83841 (within Grade II Holy Trinity Church, NHLE 1297963)',
    url: 'https://www.warmemorialsonline.org.uk/memorial/283885/',
  },
  sro_dw1733_c_3_96_berry_hill: {
    id: 'sro_dw1733_c_3_96_berry_hill',
    label:
      'Staffs RO D(W)1733/C/3/96 (1803) — Letter from Rowley to Sneyd re Berry Hill Colliery, Stoke-on-Trent',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D(W)1733/C/3/96 (1803)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b9294c9c-c927-43de-8c1d-c17a9f6e8dca',
  },
  lancs_ddx1219_1_57_bullers: {
    id: 'lancs_ddx1219_1_57_bullers',
    label:
      'Lancashire Archives DDX 1219/1/57 (1909) — Bullers Ltd, Hanley Elevator & Conveyor Plan (via TNA Discovery)',
    repository: 'Lancashire Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'DDX 1219/1/57 (1909)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d2067895-637d-42e9-b1c1-561a1119d68b',
  },
  sro_4531_2_5_bullers: {
    id: 'sro_4531_2_5_bullers',
    label:
      'Staffs RO 4531/2/5 (1951) — Plan of Part of Bullers Works, Milton (Kilns, Saggers, Jolliers & Stoves)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '4531/2/5 (1951)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/15bb4b89-a9e4-4fc7-979f-9d4093630ad0',
  },
  sro_4531_2_9_bullers: {
    id: 'sro_4531_2_9_bullers',
    label:
      'Staffs RO 4531/2/9 (1966) — Layout Plan of Bullers Works, Milton (Details of Buildings)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '4531/2/9 (1966)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d90766ff-8ae6-4276-9d01-cfe0a66cf422',
  },
  sro_4531_2_11_bullers: {
    id: 'sro_4531_2_11_bullers',
    label:
      'Staffs RO 4531/2/11 (1960) — OS 1:1250 Plan Sheet SJ 8950E Showing Site of Bullers Works at Milton',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '4531/2/11 (1960)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a7784d5f-aa0c-434b-ad82-87f58cf77231',
  },
  yhl_po_pb_1_1880_43and44v1n70: {
    id: 'yhl_po_pb_1_1880_43and44v1n70',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1880/43and44V1n70 — Local Act 43 & 44 Vict. c. lviii (1880 Hanley, Stoke & Fenton Joint Hospital District)',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1880/43and44V1n70 (43 & 44 Vict. c. lviii)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/84ccc526-525b-465c-950d-16a921f74f7a',
  },
  vch_staffs_vol8_stoke_local_gov: {
    id: 'vch_staffs_vol8_stoke_local_gov',
    label:
      'Victoria County History of Staffordshire Vol. 8, pp. 194–205 — Stoke-upon-Trent Local Government & Bucknall Hospital (1883 Penkhull / 1886 Bucknall Opening)',
    repository: 'British History Online / Victoria County History',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffordshire Vol. 8, pp. 194–205',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp194-205',
  },
  yhl_po_pb_1_1896_59and60v1n19: {
    id: 'yhl_po_pb_1_1896_59and60v1n19',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1896/59and60V1n19 — Local Act 59 & 60 Vict. c. xxx (1896 Joint Hospital Board Order)',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1896/59and60V1n19 (59 & 60 Vict. c. xxx)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4b3287aa-b72a-4fad-bf3c-7de187f27586',
  },
  yhl_po_pb_1_1898_61and62v1n277: {
    id: 'yhl_po_pb_1_1898_61and62v1n277',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1898/61and62V1n277 — Local Act 61 & 62 Vict. c. ccxii (1898 Joint Hospital Board Order)',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1898/61and62V1n277 (61 & 62 Vict. c. ccxii)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19ef2a72-f6b3-4166-8e18-f1c2cc3bf59f',
  },
  yhl_po_pb_1_1902_2e7n102: {
    id: 'yhl_po_pb_1_1902_2e7n102',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1902/2E7n102 — Local Act 2 Edw. VII c. lxxxvi (1902 Joint Hospital Board Order)',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1902/2E7n102 (2 Edw. VII c. lxxxvi)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/536fe97d-7fc3-4e76-8963-cb0323437d02',
  },
  yhl_po_pb_1_1904_4e7clxiv: {
    id: 'yhl_po_pb_1_1904_4e7clxiv',
    label:
      'Parliamentary Archives YHL/PO/PB/1/1904/4E7clxiv — Local Government Board Provisional Orders Confirmation (No. 3) Act 1904 (Joint Hospital Board)',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1904/4E7clxiv (4 Edw. VII c. clxiv)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/02695850-dd42-4467-98dd-451dafc3d869',
  },
  yhl_po_pb_3_plan1921_s1: {
    id: 'yhl_po_pb_3_plan1921_s1',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1921/S1 (1921) — Stoke-on-Trent and Stoke Rural Joint Hospital Board Provisional Order Deposited Plan',
    repository: 'The National Archives (Parliamentary Archives)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1921/S1 (1921)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c449b007-e9d1-480f-a2cd-2519eb3f1b10',
  },
  sro_3399_parcel_5_bucknall_hospital: {
    id: 'sro_3399_parcel_5_bucknall_hospital',
    label: 'Staffs RO 3399/Parcel 5 (1921) — Infectious Diseases Hospital, Bucknall',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '3399/Parcel 5 (1921)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fd1cc899-cc44-40cf-83e6-a2bb577cde9b',
  },
  uksi_1993_2635_nsch_trust: {
    id: 'uksi_1993_2635_nsch_trust',
    label:
      'UK Statutory Instrument SI 1993/2635 — North Staffordshire Combined Healthcare NHS Trust (Establishment) Order 1993 (Bucknall Hospital, Eaves Lane, ST2 8LD)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1993/2635',
    url: 'https://www.legislation.gov.uk/uksi/1993/2635/made',
  },
  uksi_1998_2972_nsch_trust: {
    id: 'uksi_1998_2972_nsch_trust',
    label:
      'UK Statutory Instrument SI 1998/2972 — North Staffordshire Combined Healthcare NHS Trust Amendment Order 1998 (Bucknall Hospital, ST2 8LD)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1998/2972',
    url: 'https://www.legislation.gov.uk/uksi/1998/2972/made',
  },
  sro_bc12_13_57_carmountside: {
    id: 'sro_bc12_13_57_carmountside',
    label:
      'Staffs RO B/C/12/13/57 (30 Mar 1973) — Lichfield Consistory Court Faculty for Consecrated Ground at Carmountside Cemetery',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'B/C/12/13/57 (30 Mar 1973)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5e158d99-da01-452b-a3db-5473d2034049',
  },
  parks_gardens_carmountside_cemetery: {
    id: 'parks_gardens_carmountside_cemetery',
    label:
      'Parks & Gardens UK — Carmountside Cemetery & Crematorium (29.7-Hectare Municipal Site Inventory)',
    repository: 'Parks & Gardens UK',
    sourceTier: 'official',
    archiveRef: 'Parks & Gardens UK: carmountside-cemetery',
    url: 'https://www.parksandgardens.org/places/carmountside-cemetery',
  },
  potteries_abbey_lane_bentley_1963: {
    id: 'potteries_abbey_lane_bentley_1963',
    label:
      'ThePotteries.org Abbey Lane — 1963–1964 Bert Bentley photographs of Abbey Hulton schools and Our Lady & St Benedict Church',
    repository: 'ThePotteries.org / Stoke Sentinel Archive (Bert Bentley)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Abbey Lane (1963–1964)',
    url: 'https://www.thepotteries.org/streets/abbey_hulton/Abbey_lane.htm',
  },
  potteries_milton_district_005: {
    id: 'potteries_milton_district_005',
    label:
      'ThePotteries.org District 005 (Milton) — 1890 OS maps, 1907–1909 industrial adverts, and May 1958 Jackson Bros Milton foundry',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org District 005 (Milton)',
    url: 'https://www.thepotteries.org/districts/005.htm',
  },
  potteries_pete_late60s_bucknall_new_rd_2: {
    id: 'potteries_pete_late60s_bucknall_new_rd_2',
    label:
      'ThePotteries.org Pete_late60s/2 — Late-1960s Peter Longshaw photograph of clearance at the top of Bucknall New Road',
    repository: 'ThePotteries.org (Peter Longshaw late-1960s collection)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Pete_late60s/2',
    url: 'https://www.thepotteries.org/photos/Pete_late60s/2.htm',
  },
  potteries_pete_late60s_bucknall_new_rd_3: {
    id: 'potteries_pete_late60s_bucknall_new_rd_3',
    label:
      'ThePotteries.org Pete_late60s/3 — Late-1960s Peter Longshaw photographs of tower flats construction on Bucknall New Road',
    repository: 'ThePotteries.org (Peter Longshaw late-1960s collection)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Pete_late60s/3',
    url: 'https://www.thepotteries.org/photos/Pete_late60s/3.htm',
  },
  potteries_pete_late60s_bucknall_new_rd_4: {
    id: 'potteries_pete_late60s_bucknall_new_rd_4',
    label:
      'ThePotteries.org Pete_late60s/4 — Late-1960s Peter Longshaw photograph of building the Bucknall New Road footbridge',
    repository: 'ThePotteries.org (Peter Longshaw late-1960s collection)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Pete_late60s/4',
    url: 'https://www.thepotteries.org/photos/Pete_late60s/4.htm',
  },
  potteries_bucknall_st_mary_church_2001: {
    id: 'potteries_bucknall_st_mary_church_2001',
    label:
      'ThePotteries.org Bucknall Marychurch — July 2001 Steven Birks photographs of St Mary the Virgin Parish Church, Bucknall',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Bucknall Marychurch',
    url: 'https://www.thepotteries.org/church/bucknall/marychurch.htm',
  },
  potteries_bucknall_methodist_chapel_st: {
    id: 'potteries_bucknall_methodist_chapel_st',
    label:
      'ThePotteries.org Bucknall Chapel Street Methodist Church — Sean Simms / Steven Birks archival photograph',
    repository: 'ThePotteries.org Local Heritage Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Bucknall Chapel Street Methodist Church',
    url: 'https://www.thepotteries.org/church/bucknall/chapel_st.htm',
  },
  // Wave 37 — Canal & River Trust Collections (19 verified Caldon Canal records)
  nrm_1976_9284: {
    id: 'nrm_1976_9284',
    label:
      '1951 Cuthbert Hamilton Ellis oil painting: Travel in 1885 — North Staffordshire Railway up Manchester Express near Stoke (NRM 1976-9284)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1976-9284 (co226838)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co226838',
  },
  nrm_1976_9296: {
    id: 'nrm_1976_9296',
    label:
      '1951 Cuthbert Hamilton Ellis oil painting: Travel in 1915 — North Staffordshire Railway No. 8 entering Stone Junction (NRM 1976-9296)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1976-9296 (co226850)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co226850',
  },
  nrm_1978_7004: {
    id: 'nrm_1978_7004',
    label:
      '1917 North Staffordshire Railway electric battery locomotive built for T. Bolton & Sons (NRM 1978-7004)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1978-7004 (co205761)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co205761',
  },
  nrm_1988_7129: {
    id: 'nrm_1988_7129',
    label:
      '1897 ceramic tiled mural depicting the Bridge Inn at Hanley and a North Staffordshire Railway Loop Line train (NRM 1988-7129)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1988-7129 (co208446)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co208446',
  },
  nrm_1990_7043: {
    id: 'nrm_1990_7043',
    label:
      '19 July 1873 Midland & North Staffordshire Railways letterpress excursion poster to Alton Towers and Dovedale (NRM 1990-7043)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1990-7043 (co228190)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co228190',
  },
  nrm_1986_8856: {
    id: 'nrm_1986_8856',
    label:
      'North Staffordshire Railway double-royal poster advertising Rudyard Lake boating, fishing, and golfing (NRM 1986-8856)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1986-8856 (co229521)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co229521',
  },
  property_962_listing: {
    id: 'property_962_listing',
    label: '962 Leek Road Rightmove Sold House Prices Listing & Photographs (2006–2007)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove f2606513-8bfc-4969-8680-78d03fc477f0',
    url: 'https://www.rightmove.co.uk/house-prices/details/f2606513-8bfc-4969-8680-78d03fc477f0',
  },
  property_950_listing: {
    id: 'property_950_listing',
    label: '950 Leek Road Rightmove Sold House Prices Listing & Photographs (May 2021)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove 7ac9fcab-d280-4537-bf9a-ab2359ebf9aa',
    url: 'https://www.rightmove.co.uk/house-prices/details/7ac9fcab-d280-4537-bf9a-ab2359ebf9aa',
  },
  property_952_listing: {
    id: 'property_952_listing',
    label: '952 Leek Road Rightmove Sold House Prices Listing & Photographs (October 2020)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove 778e98a1-c35a-407d-8f10-069d04ec9d8c',
    url: 'https://www.rightmove.co.uk/house-prices/details/778e98a1-c35a-407d-8f10-069d04ec9d8c',
  },
  property_966_listing: {
    id: 'property_966_listing',
    label: '966 Leek Road Rightmove Sold House Prices Listing & Photographs (March 2026)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove b407d4e6-e042-428a-9a4c-3ba441fd4bd3',
    url: 'https://www.rightmove.co.uk/house-prices/details/b407d4e6-e042-428a-9a4c-3ba441fd4bd3',
  },
  property_968_listing: {
    id: 'property_968_listing',
    label: '968 Leek Road Rightmove Sold House Prices Listing & Photographs (June 2021)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove fa887d57-faef-40c8-ba31-3738aeb39ef6',
    url: 'https://www.rightmove.co.uk/house-prices/details/fa887d57-faef-40c8-ba31-3738aeb39ef6',
  },
  property_970_listing: {
    id: 'property_970_listing',
    label: '970 Leek Road Rightmove Sold House Prices Listing & Photographs (June 2026)',
    repository: 'Rightmove Sold House Prices (ST1 6AT)',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove 203e175c-992f-4f57-9082-39c76f82efac',
    url: 'https://www.rightmove.co.uk/house-prices/details/203e175c-992f-4f57-9082-39c76f82efac',
  },
  keele_sneyd_purchase_sp_1: {
    id: 'keele_sneyd_purchase_sp_1',
    label:
      'Keele University Special Collections — Sneyd Purchase List (GB 172 SP, Item 1: 22 May 1649 Hulton Coal-Seam Deed)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef: "GB 172 SP Item 1 (22 May 1649, 'Hulton' [? recte Abbey Hulton] coal seams)",
    url: 'https://www.keele.ac.uk/media/k-web/k-central-services/libraries/specialcollections/pdfs/Sneyd%20Purchase%20SP.pdf',
    accessNote:
      "Catalogue-level lead only (original deed uninspected — do not infer Sneyd ownership of plot 610 or 962 Leek Road): GB 172 SP item 1 (22 May 1649) indexes a deed relating to \"roaches or seams or coal\" in the lordship of 'Hulton' [? recte Abbey Hulton] between Ralph Sneyd esq. of Keele and Christopher Chatterley of Shelton; retain the catalogue's [? recte Abbey Hulton] uncertainty caveat until the original is inspected.",
  },
  charles_close_os_old_series_72: {
    id: 'charles_close_os_old_series_72',
    label:
      'Charles Close Society — Ordnance Survey Old Series One-Inch Sheet 72 (Engraved Plate Date 1 June 1836 vs. Revised Impressions 1849+)',
    repository: 'Charles Close Society',
    sourceTier: 'secondary',
    archiveRef: 'OS Old Series 1-inch Sheet 72 (Plate Date 1 June 1836; Revised Impressions 1849+)',
    url: 'https://www.charlesclosesociety.org/oldseries',
    accessNote:
      'Cartographic provenance guardrail: Old Series one-inch Sheet 72 (Potteries/Stoke-on-Trent) carries an engraved plate date of 1 June 1836, but surviving copies include later revised impressions (e.g., 1849+ showing the North Staffordshire Railway and Churnet Valley lines); plate dates and impression states must be kept separate until an early state is directly inspected.',
  },
  sro_d4913_b_1_39_hanley_deep: {
    id: 'sro_d4913_b_1_39_hanley_deep',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D4913/B/1/39: Shelton Iron, Steel & Coal Co. / Hanley Deep Pit record (1893)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D4913/B/1/39 (TNA Discovery f2d54294-e128-457d-80a4-8251c04dc424)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f2d54294-e128-457d-80a4-8251c04dc424',
  },
  sro_d4713_sneyd_colliery: {
    id: 'sro_d4713_sneyd_colliery',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D4713: Sneyd Collieries Ltd. — Staffordshire Record Office collection (1877-1955)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D4713 (TNA Discovery N13653441)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13653441',
  },
  sro_d1798_554_2_2_botteslow_mill: {
    id: 'sro_d1798_554_2_2_botteslow_mill',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D1798/554/2/2: Botteslow Flint Mill deed (Staffordshire Record Office) (1869)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D1798/554/2/2 (TNA Discovery b759f508-9d8d-46ce-bfd6-deed8caebbf6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b759f508-9d8d-46ce-bfd6-deed8caebbf6',
  },
  lma_ms11936_376_583308_mill: {
    id: 'lma_ms11936_376_583308_mill',
    label:
      'The London Archives: City of London — MS 11936/376/583308: Sun Fire Office policy — Potteries / corridor mill insurance (5 May 1791)',
    repository: 'The London Archives: City of London',
    sourceTier: 'primary',
    archiveRef: 'MS 11936/376/583308 (TNA Discovery f1b951f8-4a95-4894-8cf3-d92a0c267b52)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f1b951f8-4a95-4894-8cf3-d92a0c267b52',
  },
  sro_d3191_1_5_corridor_mill: {
    id: 'sro_d3191_1_5_corridor_mill',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D3191/1/5: Corridor mill & estate record (Staffordshire Record Office) (No Date [early 19th Century])',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3191/1/5 (TNA Discovery a01a982f-3694-456c-89ac-51420dd971d1)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a01a982f-3694-456c-89ac-51420dd971d1',
  },
  sro_d1317_1_2_5_1_corridor_mill: {
    id: 'sro_d1317_1_2_5_1_corridor_mill',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D1317/1/2/5/1: Corridor water-mill / estate record (Staffordshire Record Office) (1898)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D1317/1/2/5/1 (TNA Discovery 24d332f7-3640-46ce-b08b-f8f9cc856946)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/24d332f7-3640-46ce-b08b-f8f9cc856946',
  },
  nmrs_sneyd_1942_cmd6412: {
    id: 'nmrs_sneyd_1942_cmd6412',
    label:
      'Northern Mine Research Society — Sneyd Colliery Explosion Digest (1 January 1942, Cmd. 6412, 57 Fatalities)',
    repository: 'Northern Mine Research Society',
    sourceTier: 'secondary',
    archiveRef: 'Cmd. 6412 (1943) / NMRS Staffordshire Collieries Disaster Digest',
    url: 'https://www.nmrs.org.uk/mines-map/accidents-disasters/staffordshire/',
    accessNote:
      'Technical digest of Sir Henry Walker / Mines Department Command Paper Cmd. 6412 confirming 57 fatalities in the 1 January 1942 Sneyd Colliery explosion.',
  },
  sca_sd4842_35_2_hanley_sewage_1906: {
    id: 'sca_sd4842_35_2_hanley_sewage_1906',
    label:
      'Stoke-on-Trent City Archives — SD4842/35/2: Hanley Sewage Disposal Works land conveyance on Leek Road (1906) (1906)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD4842/35/2 (TNA Discovery 1e145368-e8c4-478c-a0b2-c0d4bb4aadae)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1e145368-e8c4-478c-a0b2-c0d4bb4aadae',
  },
  sca_sd2005_hanley_gas_consumers: {
    id: 'sca_sd2005_hanley_gas_consumers',
    label:
      'Stoke-on-Trent City Archives — SD 2005: Hanley Consumers Gas Company records (1858-1865)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD 2005 (TNA Discovery N19391742)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N19391742',
  },
  ukla_1926_c100_stoke_corp_act: {
    id: 'ukla_1926_c100_stoke_corp_act',
    label:
      'Stoke-on-Trent Corporation Act 1926 (16 & 17 Geo. 5 c. c) — Municipal Sewerage & Utility Powers',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '16 & 17 Geo. 5 c. c (Stoke-on-Trent Corporation Act 1926)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/16-17/100/contents/enacted',
  },
  ukla_1927_c18_stoke_gas_act: {
    id: 'ukla_1927_c18_stoke_gas_act',
    label:
      'Stoke-on-Trent Corporation (Gas) Act 1927 (17 & 18 Geo. 5 c. xviii) — Municipal Gas Undertaking',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '17 & 18 Geo. 5 c. xviii (Stoke-on-Trent Corporation (Gas) Act 1927)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/17-18/18/contents/enacted',
  },
  planning_hanley_park_conservation_22: {
    id: 'planning_hanley_park_conservation_22',
    label:
      'Stoke-on-Trent City Council / planning.data.gov.uk — Hanley Park Conservation Area (Ref 22, Entity 44014438)',
    repository: 'Stoke-on-Trent City Council / planning.data.gov.uk',
    sourceTier: 'official',
    archiveRef: 'Stoke Conservation Area Ref 22 (Entity 44014438)',
    url: 'https://www.planning.data.gov.uk/entity/44014438',
  },
  sro_d3272_5_11_38_honey_field_1867: {
    id: 'sro_d3272_5_11_38_honey_field_1867',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — D3272/5/11/38: Honey Field conveyance near Joiners Square / Hanley (1867) (1867)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/11/38 (TNA Discovery 3d1b21a3-12e3-40cd-a79d-f273b4ccecf3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3d1b21a3-12e3-40cd-a79d-f273b4ccecf3',
  },
  sro_4531_3_1_bullers_joiners_sq: {
    id: 'sro_4531_3_1_bullers_joiners_sq',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — 4531/3/1: Bullers Ltd. Joiners Square Works plan 4531/3/1 (1951–1959) (1951)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: '4531/3/1 (TNA Discovery f215f286-b0d7-4aed-bfee-427bc67d3ea1)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f215f286-b0d7-4aed-bfee-427bc67d3ea1',
  },
  sro_4531_3_2_bullers_joiners_sq: {
    id: 'sro_4531_3_2_bullers_joiners_sq',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — 4531/3/2: Bullers Ltd. Joiners Square Works plan 4531/3/2 (1951–1959) (1951)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: '4531/3/2 (TNA Discovery 02146cf4-b1fc-4813-979b-6df1f39736a8)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/02146cf4-b1fc-4813-979b-6df1f39736a8',
  },
  sro_4531_3_3_bullers_joiners_sq: {
    id: 'sro_4531_3_3_bullers_joiners_sq',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — 4531/3/3-4: Bullers Ltd. Joiners Square Works plan 4531/3/3 (1951–1959) (1951)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: '4531/3/3-4 (TNA Discovery 4349f089-f658-4e45-b9c6-27f864b3d0f1)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4349f089-f658-4e45-b9c6-27f864b3d0f1',
  },
  sro_4531_3_5_bullers_joiners_sq: {
    id: 'sro_4531_3_5_bullers_joiners_sq',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — 4531/3/5: Bullers Ltd. Joiners Square Works plan 4531/3/5 (1951–1959) (1959)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: '4531/3/5 (TNA Discovery 030ea21a-5d6e-4d30-b76e-e3d329f65519)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/030ea21a-5d6e-4d30-b76e-e3d329f65519',
  },
  sro_4531_3_6_bullers_joiners_sq: {
    id: 'sro_4531_3_6_bullers_joiners_sq',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — 4531/3/6: Bullers Ltd. Joiners Square Works plan 4531/3/6 (1951–1959) (No Date)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: '4531/3/6 (TNA Discovery 4599e0b8-84eb-411c-9a70-c166038f7a2e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4599e0b8-84eb-411c-9a70-c166038f7a2e',
  },
  sro_bc12_13_33_all_saints_hanley: {
    id: 'sro_bc12_13_33_all_saints_hanley',
    label:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office — B/C/12/13/33: Lichfield Diocesan Archive — All Saints Hanley parish record (14 Mar 1973)',
    repository:
      'Staffordshire and Stoke-on-Trent Archive Service: Staffordshire County Record Office',
    sourceTier: 'primary',
    archiveRef: 'B/C/12/13/33 (TNA Discovery 7e028614-c181-4719-835b-ad76ceaf1a1b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7e028614-c181-4719-835b-ad76ceaf1a1b',
  },
  vch_staffs_vol8_pp276_307: {
    id: 'vch_staffs_vol8_pp276_307',
    label:
      'Victoria County History of Staffordshire, Vol. 8, pp. 276–307 — Protestant Nonconformity & Civic Corridor Chapels (1806–1958)',
    repository: 'British History Online / Institute of Historical Research',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffordshire Vol. 8 (1963), pp. 276–307',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp276-307',
  },
  sro_d3979_bentilee_postwar: {
    id: 'sro_d3979_bentilee_postwar',
    label:
      'Staffordshire Record Office — D3979: Staffordshire Record Office — Bentilee / Ubberley post-war records (1752-1965)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3979 (TNA Discovery b07d67df-388d-4bbb-b422-7d90228b5454)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b07d67df-388d-4bbb-b422-7d90228b5454',
  },
  sro_d6641_postwar_civic: {
    id: 'sro_d6641_postwar_civic',
    label:
      'Staffordshire Record Office — D6641: Staffordshire Record Office — post-war corridor civic collection (1950-1996)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D6641 (TNA Discovery N14465989)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14465989',
  },
  sca_cj102_stoke_postwar: {
    id: 'sca_cj102_stoke_postwar',
    label:
      'Stoke-on-Trent City Archives — CJ102: Stoke-on-Trent City Archives — post-war civic renewal collection (1956-2012)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'CJ102 (TNA Discovery N16616317)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N16616317',
  },
  sro_qsr146_pirehill_alehouses_1618: {
    id: 'sro_qsr146_pirehill_alehouses_1618',
    label:
      'Staffordshire Record Office — Q/SR/146: Quarter Sessions Rolls — Pirehill North alehouse recognisances (1618) (1618)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Q/SR/146 (TNA Discovery 1e5970e1-b783-4470-8218-47adfeefe951)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1e5970e1-b783-4470-8218-47adfeefe951',
  },
  sro_d3272_5_20_2_bowling_green_inn: {
    id: 'sro_d3272_5_20_2_bowling_green_inn',
    label:
      'Staffordshire Record Office — D3272/5/20/2/2-35: Bucknall Bowling Green Inn deeds (1788–1856) (1788-1836; 1836-1856)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/2-35 (TNA Discovery ab129685-48f1-4e4c-b8c1-58b62c01dde2)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ab129685-48f1-4e4c-b8c1-58b62c01dde2',
  },
  sro_d3612_8_2_1_hanley_licensing: {
    id: 'sro_d3612_8_2_1_hanley_licensing',
    label:
      'Staffordshire Record Office — D3612/8/2/1: Hanley Licensing District register (1859 - 1882)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3612/8/2/1 (TNA Discovery 0c204f93-d701-48c0-ad98-013795af4c46)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0c204f93-d701-48c0-ad98-013795af4c46',
  },
  sro_d3612_8_2_6_hanley_licensing: {
    id: 'sro_d3612_8_2_6_hanley_licensing',
    label:
      'Staffordshire Record Office — D3612/8/2/6: Hanley Licensing District register (1872 - 1882)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3612/8/2/6 (TNA Discovery a1a73b9e-da98-48ec-b62a-3f3c33ee0e8b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a1a73b9e-da98-48ec-b62a-3f3c33ee0e8b',
  },
  sro_d5272_1_3_2_pirehill_licensing: {
    id: 'sro_d5272_1_3_2_pirehill_licensing',
    label:
      'Staffordshire Record Office — D5272/1/3/2: Pirehill North Magistrates licensing register (1873-1876)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D5272/1/3/2 (TNA Discovery bf1f0092-99bc-4d5c-950d-6bbb2b1f1e84)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/bf1f0092-99bc-4d5c-950d-6bbb2b1f1e84',
  },
  sro_d3211_95_plough_inn_1878: {
    id: 'sro_d3211_95_plough_inn_1878',
    label:
      'Staffordshire Record Office — D3211/95: Far Green Plough Inn & Upper Botteslow Mill sale particulars (1878) (1878)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3211/95 (TNA Discovery 3ee477ae-748a-48ca-9fb9-c13ee30ad37e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3ee477ae-748a-48ca-9fb9-c13ee30ad37e',
  },
  sca_sd1273_parkers_burslem_brewery: {
    id: 'sca_sd1273_parkers_burslem_brewery',
    label: "Stoke-on-Trent City Archives — SD1273: Parker's Burslem Brewery records (c1880-1959)",
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD1273 (TNA Discovery N13924702)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13924702',
  },
  sro_d3612_8_6_1_stoke_compensation: {
    id: 'sro_d3612_8_6_1_stoke_compensation',
    label:
      'Staffordshire Record Office — D3612/8/6/1: Stoke-on-Trent Licensing Compensation Authority minutes (1904 - 1946)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3612/8/6/1 (TNA Discovery b9ae7c21-19d4-4a24-a06f-8ed0e8235b49)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b9ae7c21-19d4-4a24-a06f-8ed0e8235b49',
  },
  sro_d5272_1_3_15_pirehill_licensing: {
    id: 'sro_d5272_1_3_15_pirehill_licensing',
    label:
      'Staffordshire Record Office — D5272/1/3/15: Pirehill North Magistrates licensing register (c.1905)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D5272/1/3/15 (TNA Discovery e0bef1c3-4405-4a0f-bce1-633b38dadcde)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e0bef1c3-4405-4a0f-bce1-633b38dadcde',
  },
  sro_d5272_1_3_16_pirehill_licensing: {
    id: 'sro_d5272_1_3_16_pirehill_licensing',
    label:
      'Staffordshire Record Office — D5272/1/3/16: Pirehill North Magistrates licensing register (c.1905)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D5272/1/3/16 (TNA Discovery f4638ac9-f868-4ccc-9a38-4b7201628204)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f4638ac9-f868-4ccc-9a38-4b7201628204',
  },
  sro_d3272_9_104_105_corridor_charity: {
    id: 'sro_d3272_9_104_105_corridor_charity',
    label:
      'Staffordshire Record Office — D3272/9/104-105: Corridor charity & estate deed (Staffordshire Record Office) (1727)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3272/9/104-105 (TNA Discovery d494c124-148c-423a-83a9-ef2ac1676e53)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d494c124-148c-423a-83a9-ef2ac1676e53',
  },
  sro_qsbm_bdle24_1813_chapel_cert: {
    id: 'sro_qsbm_bdle24_1813_chapel_cert',
    label:
      'Staffordshire Record Office — Q/SBm/Bdle 24 1813 Mich: Staffordshire Quarter Sessions — 1813 Nonconformist meeting-house certificate (1813)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Q/SBm/Bdle 24 1813 Mich (TNA Discovery f11dbd8c-8519-4534-aeed-8dac861a9506)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f11dbd8c-8519-4534-aeed-8dac861a9506',
  },
  sro_qsbm_bdle24_1821_chapel_cert: {
    id: 'sro_qsbm_bdle24_1821_chapel_cert',
    label:
      'Staffordshire Record Office — Q/SBm/Bdle 24 1821 Mich: Staffordshire Quarter Sessions — 1821 Nonconformist meeting-house certificate (1821)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Q/SBm/Bdle 24 1821 Mich (TNA Discovery 19f2a7ad-837d-452d-b1cc-3ff79b703975)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19f2a7ad-837d-452d-b1cc-3ff79b703975',
  },
  sca_sd2012_corridor_chapels: {
    id: 'sca_sd2012_corridor_chapels',
    label:
      'Stoke-on-Trent City Archives — SD 2012: Stoke-on-Trent City Archives — corridor Nonconformist chapel records (1881-2020)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SD 2012 (TNA Discovery N19391743)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N19391743',
  },
  sro_qrsl_26_northwood_loan_society: {
    id: 'sro_qrsl_26_northwood_loan_society',
    label:
      'Staffordshire Record Office — Q/RSl/26: Staffordshire Quarter Sessions — Northwood Loan Society rules (1864)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Q/RSl/26 (TNA Discovery 43c33596-cb4f-4aae-b0e6-d468528a9af2)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/43c33596-cb4f-4aae-b0e6-d468528a9af2',
  },
  vch_staffs_vol8_pp329_332: {
    id: 'vch_staffs_vol8_pp329_332',
    label:
      'Victoria County History of Staffordshire, Vol. 8, pp. 329–332 — Charities for Bucknall, Eaves & Northwood',
    repository: 'British History Online / Institute of Historical Research',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffordshire Vol. 8 (1963), pp. 329–332',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp329-332',
  },
  wellcome_uhtgrsuz_cassel_1940: {
    id: 'wellcome_uhtgrsuz_cassel_1940',
    label:
      'Wellcome Collection (uhtgrsuz) — The Cassel Hospital for Functional Nervous Disorders: Report and Accounts for 1940 (Evacuation from Swaylands to Ash Hall, Bucknall)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work uhtgrsuz (1940 Annual Report)',
    url: 'https://wellcomecollection.org/works/uhtgrsuz',
  },
  wellcome_wxkv7hsb_cassel_1946_1948: {
    id: 'wellcome_wxkv7hsb_cassel_1946_1948',
    label:
      'Wellcome Collection (wxkv7hsb) — The Cassel Hospital: 1946 Annual Report & August 1948 Letter (Nov 1947 Ash Hall Lease Expiry & Dec 1947 Relocation to Ham Common under C. H. Rogerson & T. F. Main)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work wxkv7hsb (1946 Report & Aug 1948 Letter)',
    url: 'https://wellcomecollection.org/works/wxkv7hsb',
  },
  peta_cassel_hospital_archive: {
    id: 'peta_cassel_hospital_archive',
    label:
      'Planned Environment Therapy Archive — CASSEL: The Cassel Hospital Archive (1919–2005) (1919–2005)',
    repository: 'Planned Environment Therapy Archive',
    sourceTier: 'primary',
    archiveRef: 'CASSEL (TNA Discovery 4e331da7-8703-4619-8cf1-876188229d80)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4e331da7-8703-4619-8cf1-876188229d80',
  },
  keele_1929_ash_hall_golf_menu: {
    id: 'keele_1929_ash_hall_golf_menu',
    label:
      'Keele University Special Collections — Keele e (Ash Hall Golf Hotel Menu, 1929): Ash Hall Golf Hotel Menu (1929) (1929)',
    repository: 'Keele University Special Collections',
    sourceTier: 'primary',
    archiveRef:
      'Keele e (Ash Hall Golf Hotel Menu, 1929) (TNA Discovery d7dade53-5bba-4ea9-ab01-23d09aa18f4c)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d7dade53-5bba-4ea9-ab01-23d09aa18f4c',
  },
  sro_dmw_6_46_eaves_farm: {
    id: 'sro_dmw_6_46_eaves_farm',
    label:
      'Cheshire Archives and Local Studies — DMW/6/46: Eaves / Bucknall manorial deed (Staffordshire Record Office) (1634-1652)',
    repository: 'Cheshire Archives and Local Studies',
    sourceTier: 'primary',
    archiveRef: 'DMW/6/46 (TNA Discovery a40613f6-51ca-4551-8d43-a8a495f10da6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a40613f6-51ca-4551-8d43-a8a495f10da6',
  },
  sro_dmw_6_91_eaves_farm: {
    id: 'sro_dmw_6_91_eaves_farm',
    label:
      'Cheshire Archives and Local Studies — DMW/6/91: Eaves / Bucknall manorial deed (Staffordshire Record Office) (nd [c1700])',
    repository: 'Cheshire Archives and Local Studies',
    sourceTier: 'primary',
    archiveRef: 'DMW/6/91 (TNA Discovery 605cc9eb-8fb3-4027-85db-1657df9c319b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/605cc9eb-8fb3-4027-85db-1657df9c319b',
  },
  sro_d3272_5_20_2_1_bucknall_deed: {
    id: 'sro_d3272_5_20_2_1_bucknall_deed',
    label:
      'Staffordshire Record Office — D3272/5/20/2/1: Bucknall estate deed (Staffordshire Record Office) (1690)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/1 (TNA Discovery b9a83051-9b41-4912-a847-40f28d14558a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b9a83051-9b41-4912-a847-40f28d14558a',
  },
  sro_d1798_685_387_ubberley_1719: {
    id: 'sro_d1798_685_387_ubberley_1719',
    label:
      'Staffordshire Record Office — D1798/685/387: Marriage settlement of Samuel Allen & Elizabeth Wood for capital messuage called Ubberley, Bucknall (9 April 1719) (1719)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'D1798/685/387 (TNA Discovery da676cec-0f00-405f-b43a-a8f29b29aae8)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/da676cec-0f00-405f-b43a-a8f29b29aae8',
  },
  sro_b47_s21_foxley_estate: {
    id: 'sro_b47_s21_foxley_estate',
    label:
      'Herefordshire Archive and Records Centre — B47/S21: Foxley / corridor farmstead archive record (1654-1849)',
    repository: 'Herefordshire Archive and Records Centre',
    sourceTier: 'primary',
    archiveRef: 'B47/S21 (TNA Discovery 5017fa13-7229-4e43-ba8f-ad607609fae7)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5017fa13-7229-4e43-ba8f-ad607609fae7',
  },
  pmc_2159921_cassel_ash_hall: {
    id: 'pmc_2159921_cassel_ash_hall',
    label:
      'PubMed Central (PMC2159921) — Insecticides against Bed-bugs in Shelters (British Medical Journal, 1942 Feb 7, 1(4231):195)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC2159921 (British Medical Journal, 1942 Feb 7, 1(4231):195)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2159921/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_2164213_cassel_ash_hall: {
    id: 'pmc_2164213_cassel_ash_hall',
    label:
      'PubMed Central (PMC2164213) — Medical News (British Medical Journal, 1942 Sep 12, 2(4262):326-7)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC2164213 (British Medical Journal, 1942 Sep 12, 2(4262):326-7)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2164213/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_5092681_cassel_ash_hall: {
    id: 'pmc_5092681_cassel_ash_hall',
    label: 'PubMed Central (PMC5092681) — News and Notes (Mental Health, 1943, 4(2):31-5)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC5092681 (Mental Health, 1943, 4(2):31-5)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5092681/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_2284850_cassel_ash_hall: {
    id: 'pmc_2284850_cassel_ash_hall',
    label:
      'PubMed Central (PMC2284850) — Medical News (British Medical Journal, 1943 Aug 28, 2(4312):286)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC2284850 (British Medical Journal, 1943 Aug 28, 2(4312):286)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2284850/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_5092785_cassel_ash_hall: {
    id: 'pmc_5092785_cassel_ash_hall',
    label:
      'PubMed Central (PMC5092785) — Psychiatry in the National Health Service of the Future (Mental health (London), 1945 Jul, 5(3):45-49)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC5092785 (Mental health (London), 1945 Jul, 5(3):45-49)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5092785/',
    accessNote:
      'Author(s): Rogerson CH. Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_2057922_cassel_ash_hall: {
    id: 'pmc_2057922_cassel_ash_hall',
    label:
      'PubMed Central (PMC2057922) — Physical Therapy in Mental Disorder (British Medical Journal, 1946 Jan 19, 1(4437):104)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC2057922 (British Medical Journal, 1946 Jan 19, 1(4437):104)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2057922/',
    accessNote:
      'Author(s): Rogerson CH. Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_2058584_cassel_ash_hall: {
    id: 'pmc_2058584_cassel_ash_hall',
    label:
      'PubMed Central (PMC2058584) — ANNOTATIONS (British medical journal, 1946 Mar 23, 1(4446):439-40)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC2058584 (British medical journal, 1946 Mar 23, 1(4446):439-40)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2058584/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  pmc_5092971_cassel_ash_hall: {
    id: 'pmc_5092971_cassel_ash_hall',
    label: 'PubMed Central (PMC5092971) — News and Notes (Mental Health, 1946 Winter, 6(3):77-80)',
    repository: 'PubMed Central (NCBI)',
    sourceTier: 'primary',
    archiveRef: 'PMC5092971 (Mental Health, 1946 Winter, 6(3):77-80)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5092971/',
    accessNote: 'Wartime medical publication indexed to the Cassel Hospital at Ash Hall, Bucknall.',
  },
  sro_d3191_2_3_caldon_canal_junction_plan: {
    id: 'sro_d3191_2_3_caldon_canal_junction_plan',
    label:
      'Staffordshire Record Office — D3191/2/3: Early 19th-century Grand Trunk / Caldon Canal junction plan',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3191/2/3 (TNA Discovery 05988d04-f208-4dd6-8dfa-93160d4ffa1e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/05988d04-f208-4dd6-8dfa-93160d4ffa1e',
  },
  sro_qrpl_5_18_botteslow_land_tax_1781_1831: {
    id: 'sro_qrpl_5_18_botteslow_land_tax_1781_1831',
    label: 'Staffordshire Record Office — Q/RPL/5/18: Botteslow Land Tax Assessments (1781–1831)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Q/RPL/5/18 (TNA Discovery 9bae99be-0c5f-49f5-a143-5d07c1f34a33)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9bae99be-0c5f-49f5-a143-5d07c1f34a33',
  },
  sro_d3447_4_10_ivy_house_mill_plant_1927_36: {
    id: 'sro_d3447_4_10_ivy_house_mill_plant_1927_36',
    label:
      'Staffordshire Record Office — D3447/4/10: Ivy House Mill plant register summaries (1927–1936)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/10 (TNA Discovery 6357c39b-09c5-42e0-a30e-542b3cf977dd)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/6357c39b-09c5-42e0-a30e-542b3cf977dd',
  },
  sro_d3447_6_7_ivy_house_mill_plans_1956: {
    id: 'sro_d3447_6_7_ivy_house_mill_plans_1956',
    label: 'Staffordshire Record Office — D3447/6/7: Ivy House Mill small plans (1956)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/6/7 (TNA Discovery 13b75b92-599e-461e-8dfb-1952b025792e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/13b75b92-599e-461e-8dfb-1952b025792e',
  },
  bnf_cary_1806_staffordshire_map: {
    id: 'bnf_cary_1806_staffordshire_map',
    label:
      'Bibliothèque nationale de France (Gallica) — John Cary, A New Map of Staffordshire (1806, BnF btv1b84431896)',
    repository: 'Bibliothèque nationale de France (Gallica)',
    sourceTier: 'primary',
    archiveRef: 'BnF Gallica btv1b84431896 (John Cary, 1806)',
    url: 'https://gallica.bnf.fr/ark:/12148/btv1b84431896',
  },
  he_scheduled_1011060_lawn_farm_moated_site: {
    id: 'he_scheduled_1011060_lawn_farm_moated_site',
    label:
      'Historic England NHLE 1011060 — Lawn Farm Moated Site (Scheduled Monument, Berry Hill / Fenton corridor)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1011060 (Entity 13909885)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1011060',
  },
  wellcome_hanley_moh_1897_b29410009: {
    id: 'wellcome_hanley_moh_1897_b29410009',
    label:
      'Wellcome Collection / Internet Archive — Hanley County Borough MOH Annual Report (1897, pp. 7–8): LGB smallpox ban at Bucknall Hospital & 159/216 scarlet fever removals',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b29410009 (1897 Hanley MOH Report, pp. 7–8)',
    url: 'https://archive.org/details/b29410009/page/7/mode/1up',
  },
  wellcome_stoke_rural_moh_1900_b30139892: {
    id: 'wellcome_stoke_rural_moh_1900_b30139892',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent Rural District MOH Annual Report (1900, p. 1): one-month closure of Bucknall Church Schools for infectious disease',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139892 (1900 Stoke-on-Trent Rural District MOH Report, p. 1)',
    url: 'https://archive.org/details/b30139892/page/1/mode/1up',
  },
  wellcome_stoke_rural_moh_1902_b30139909: {
    id: 'wellcome_stoke_rural_moh_1902_b30139909',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent Rural District MOH Annual Report (1902, pp. 1–2): 4,938 acres, 4,808 census population, 52 non-resident deaths at Bucknall Hospital & High Street enteric fever',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139909 (1902 Stoke-on-Trent Rural District MOH Report, pp. 1–2)',
    url: 'https://archive.org/details/b30139909/page/1/mode/1up',
  },
  wellcome_hanley_moh_1909_b2941006x: {
    id: 'wellcome_hanley_moh_1909_b2941006x',
    label:
      'Wellcome Collection / Internet Archive — Hanley County Borough MOH Annual Report (1909, pp. 18, 30, 38): Abbey Road street disease schedule, 56 enteric fever removals & 161 beds/cots at Bucknall Hospital',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b2941006x (1909 Hanley MOH Report, pp. 18, 30, 38)',
    url: 'https://archive.org/details/b2941006x/page/30/mode/1up',
  },
  wellcome_stoke_rural_moh_1910_b30139958: {
    id: 'wellcome_stoke_rural_moh_1910_b30139958',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent Rural District MOH Annual Report (1910, pp. 1–2): 755 houses & 10 Factory Act workshops in Bucknall Ward, night-soil contract & June 1910 school closures',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139958 (1910 Stoke-on-Trent Rural District MOH Report, pp. 1–2)',
    url: 'https://archive.org/details/b30139958/page/1/mode/1up',
  },
  wellcome_stoke_moh_1913_b30139314: {
    id: 'wellcome_stoke_moh_1913_b30139314',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent MOH Annual Report (1913, pp. 46–47, 52): Bucknall Isolation Hospital pavilions, 776 patients, LGB 2,000 cu. ft. rule requiring 102 extra beds & Bucknall knacker’s yard',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139314 (1913 Stoke-on-Trent MOH Report, pp. 46–47, 52)',
    url: 'https://archive.org/details/b30139314/page/46/mode/1up',
  },
  wellcome_stoke_moh_1926_b30139429: {
    id: 'wellcome_stoke_moh_1926_b30139429',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent MOH Annual Report (1926, pp. 30–31, 33, 61): 616 refuse loads at Bucknall Sandholes tip, cesspit emptying intervals, Bucknall Infant Welfare Centre & scarlet fever rate (2.26/1,000)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139429 (1926 Stoke-on-Trent MOH Report, pp. 30–31, 33, 61)',
    url: 'https://archive.org/details/b30139429/page/30/mode/1up',
  },
  wellcome_stoke_moh_1939_b30139508: {
    id: 'wellcome_stoke_moh_1939_b30139508',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent MOH Annual Report (1939, p. 21): 1,280 wartime admissions to the City Infectious Diseases Hospital, Bucknall',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139508 (1939 Stoke-on-Trent MOH Report, p. 21)',
    url: 'https://archive.org/details/b30139508/page/21/mode/1up',
  },
  wellcome_stoke_moh_1963_b30139740: {
    id: 'wellcome_stoke_moh_1963_b30139740',
    label:
      'Wellcome Collection / Internet Archive — Stoke-on-Trent MOH Annual Report (1963, p. 48): 32-bed adult Chest Ward for pneumoconiosis complications at Bucknall Hospital',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139740 (1963 Stoke-on-Trent MOH Report, p. 48)',
    url: 'https://archive.org/details/b30139740/page/48/mode/1up',
  },
  wsas_vol7_p198_lay_subsidy_1327: {
    id: 'wsas_vol7_p198_lay_subsidy_1327',
    label:
      'William Salt Archaeological Society Vol. 7 (1886), pp. 198, 208 — 1327 Staffordshire Lay Subsidy Roll: Buckenale (18 taxpayer rows: 14 full names, 1 partial Henry, 3 illegible; Summa cj.s. viij.d. = 101s. 8d.) & Fenton Vivian (Alano de Hanleye, Johe de Botteslowe)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 7 (1886), pp. 198, 208 (IA collectionsforhi07staf_0, leaf n226)',
    url: 'https://archive.org/details/collectionsforhi07staf_0/page/n226/mode/1up',
  },
  wsas_vol7_p103_edw1_assize_bukenhale: {
    id: 'wsas_vol7_p103_edw1_assize_bukenhale',
    label:
      'William Salt Archaeological Society Vol. 7 (1886), pp. 103, 108 (m. 14 dorsum) — 26 November 1302 (31 Edw. I) Stafford Assizes: Robert de Buckenhale, chief bailiff of Tatemanneslowe (Totmonslow Hundred) and seneschal of Theobald de Verdun',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'WSAS Vol. 7 (1886), pp. 103 (assizes heading), 108 (m. 14 dorsum) (IA collectionsforhi07staf_0, leaf n116)',
    url: 'https://archive.org/details/collectionsforhi07staf_0/page/n116/mode/1up',
    accessNote:
      'In Collections for a History of Staffordshire Vol. 7 (1886), p. 103 is the 26 November 1302 (31 Edw. I) Stafford assizes heading, while the specific passage naming Robert de Buckenhale as chief bailiff of Tatemanneslowe (Totmonslow Hundred) and seneschal of Theobald de Verdun—where recognitors challenged the assize and the sheriff was ordered to summon another assize by another bailiff—is on p. 108 (m. 14 dorsum). Identity guardrail: keep the 1302 Totmonslow Robert separate from the 1293 Bucknall Robert (XMS489/7a clerk / 25 February 1293 Final Concord) unless proven; Totmonslow Hundred was distinct from Pirehill Hundred, which contained Bucknall.',
  },
  wsas_vol10_p94_lay_subsidy_1332: {
    id: 'wsas_vol10_p94_lay_subsidy_1332',
    label:
      'William Salt Archaeological Society Vol. 10 (1889), p. 94 — 1332 Staffordshire Lay Subsidy Roll: Fenton Culvart et Bucken-hale (16 named taxpayers incl. Alano Hondesone, Bertramo de Bagenhald, Henr de Asshe, Willo de Leeke, Henr Ubbeley, Rico Germeyn, Henr de Baddeley)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 10 (1889), p. 94 (IA collectionsforhi10staf, leaf n114)',
    url: 'https://archive.org/details/collectionsforhi10staf/page/n114/mode/1up',
  },
  wsas_vol4_p234_hen3_feet_of_fines_bukenhale: {
    id: 'wsas_vol4_p234_hen3_feet_of_fines_bukenhale',
    label:
      'William Salt Archaeological Society Vol. 4 (1883), pp. 66, 234–235 — Henry III Feet of Fines & Plea Rolls (1216–1272): Adam son of William de Bukenhale (half a virgate in Bukenhale for 1 mark silver) & Abbot of Hulton v. Walter de Hopton',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 4 (1883), pp. 66, 234–235 (IA collectionsforhi04staf)',
    url: 'https://archive.org/details/collectionsforhi04staf/page/234/mode/1up',
  },
  wsas_1911_p48_final_concord_1293_buckenhale: {
    id: 'wsas_1911_p48_final_concord_1293_buckenhale',
    label:
      'William Salt Archaeological Society / Staffordshire Record Society (Third Series, 1911), pp. 48–49 — Calendar of Final Concords (25 February 1293, 21 Edw. I, printed calendar of PRO transcripts): Cecil (Cecily) daughter of David de Newenham v. Robert de Buckenhale — 1 messuage, 50 acres land & 18 acres wood in Buckenhale (life grant back to Robert at 1 rose yearly rent; remainders to Thomas son of Cecily and Henry brother of Thomas; reversion to Cecily; does not style Robert "clerk" or call Cecily his wife)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'Collections for a History of Staffordshire, Third Series (1911), pp. 48–49 (1911 printed calendar of PRO transcripts; no unverified CP 25/1 piece/item number assigned; IA collectionsfor1911stafuoft)',
    url: 'https://archive.org/details/collectionsfor1911stafuoft/page/48/mode/2up',
    accessNote:
      'AALT narrows Edward I Staffordshire feet of fines to the range CP 25/1/209/7–9 (aalt.law.uh.edu/AALT7/CP25(1)/CP25_1_209_7-9/), kept as a range only until the specific 25 February 1293 item/image is matched.',
  },
  wsas_vol11_p26_de_banco_1330_bokenhale: {
    id: 'wsas_vol11_p26_de_banco_1330_bokenhale',
    label:
      'William Salt Archaeological Society Vol. 11 (1890), pp. 26–27 — De Banco Plea Roll m. 276d (4–5 Edw. III, 1330–1331): Hugh son of Cicely, daughter of David de Newenham, recovers seisin of the same estate (1 messuage, 50 acres land & 18 acres wood in Bokenhale) settled in the 25 February 1293 Final Concord',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'WSAS Vol. 11 (1890), pp. 26–27, De Banco m. 276d (IA collectionsforhi11staf, pp. 26–27)',
    url: 'https://archive.org/details/collectionsforhi11staf/page/26/mode/2up',
  },
  wsas_vol11_p133_verdun_concord_1331: {
    id: 'wsas_vol11_p133_verdun_concord_1331',
    label:
      'William Salt Archaeological Society Vol. 11 (1890), pp. 133–134 — Final Concord (14 April 1331, 5 Edw. III): Verdun family estates in Buckenhale & Bydolf (100a wood, 100a marsh, £13 rent, 1/3 of 300a marsh)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 11 (1890), pp. 133–134 (IA collectionsforhi11staf, leaf n141)',
    url: 'https://archive.org/details/collectionsforhi11staf/page/n141/mode/1up',
  },
  wsas_vol11_p139_burgherssh_concord_1334: {
    id: 'wsas_vol11_p139_burgherssh_concord_1334',
    label:
      'William Salt Archaeological Society Vol. 11 (1890), p. 139 — Final Concord (1334, 8 Edw. III): Bartholomew & Elizabeth de Burgherssh settlement in Buckenhale & Fenton (16 messuages, 300a land, 16a meadow, £11 6s 4.5d rent)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 11 (1890), p. 139 (IA collectionsforhi11staf, leaf n147)',
    url: 'https://archive.org/details/collectionsforhi11staf/page/n147/mode/1up',
  },
  wsas_vol11_p211_delves_concord_1401: {
    id: 'wsas_vol11_p211_delves_concord_1401',
    label:
      'William Salt Archaeological Society Vol. 11 (1890), p. 211 — Final Concord (1401, 2 Hen. IV): John Delves the Elder acquisition of 4 messuages & 104 acres in Bokenhale for 100 marks',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 11 (1890), p. 211 (IA collectionsforhi11staf, leaf n219)',
    url: 'https://archive.org/details/collectionsforhi11staf/page/n219/mode/1up',
  },
  wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow: {
    id: 'wsas_1921_hearth_tax_1666_bucknall_hulton_botteslow',
    label:
      'William Salt Archaeological Society 1921 (Ser. 3 Vol. 45), pp. 163, 166–168 — 1666 Staffordshire Hearth Tax: Bucknall (41 chargeable / 114 hearths, 29 exempt, Constable Rich. Walkelate), Hulton Constablewicke (24 chargeable / 48 hearths, 6 exempt, Minister John Stevenson) & Botteslowe (8 entries led by Mr. William Bagnall, 6 hearths)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'WSAS 1921 (Ser. 3 Vol. 45), pp. 163, 166–168 (IA collectionsforhi345staf, leaf n376)',
    url: 'https://archive.org/details/collectionsforhi345staf/page/n376/mode/1up',
  },
  priestley_1831_caldon_canal_froghall: {
    id: 'priestley_1831_caldon_canal_froghall',
    label:
      'Joseph Priestley (1831), Historical Account of the Navigable Rivers, Canals, and Railways of Great Britain, pp. 643–645 — Caldon Branch and Froghall Railway',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Priestley (1831), pp. 643–645 (IA historicalaccou01priegoog, leaf n667)',
    url: 'https://archive.org/details/historicalaccou01priegoog/page/n667/mode/1up',
  },
  bradshaw_1833_caldon_canal_levels: {
    id: 'bradshaw_1833_caldon_canal_levels',
    label:
      'George Bradshaw (1833), Lengths and Levels to Bradshaw’s Maps of the Canals, Navigable Rivers, and Railways — Caldon Canal and Leek Branch',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Bradshaw (1833), Caldon Canal Levels (IA lengthsandlevel00bradgoog)',
    url: 'https://archive.org/details/lengthsandlevel00bradgoog',
  },
  hc_paper_1832_parliamentary_boundaries_stoke: {
    id: 'hc_paper_1832_parliamentary_boundaries_stoke',
    label:
      'House of Commons Paper (1832) — Parliamentary Boundary Commission: Stoke-upon-Trent / Potteries New Borough Class 1',
    repository: 'UK Parliament / Internet Archive',
    sourceTier: 'official',
    archiveRef: 'HC Paper 1832 (Boundaries Instructions, IA pp1310872-2001)',
    url: 'https://archive.org/details/pp1310872-2001',
  },
  reform_boundaries_1832_stoke_schedule: {
    id: 'reform_boundaries_1832_stoke_schedule',
    label:
      'Complete Election Guide (1832) — Reform & Boundaries Acts 1832 Schedule: Parliamentary Borough of Stoke-upon-Trent excluding rural Bucknall & Eaves',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Reform & Boundaries Acts 1832 Schedule (IA completeelection00pricrich, leaf n333)',
    url: 'https://archive.org/details/completeelection00pricrich/page/n333/mode/1up',
  },
  ukla_1825_hanley_shelton_improvement: {
    id: 'ukla_1825_hanley_shelton_improvement',
    label: 'UK Local Act 6 Geo. 4 c. lxxiii (1825) — Hanley and Shelton Improvement Act 1825',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '6 Geo. 4 c. lxxiii (1825)',
    url: 'https://www.legislation.gov.uk/ukla/Geo4/6/73/contents/enacted',
  },
  ukpga_1885_redistribution_of_seats_hanley: {
    id: 'ukpga_1885_redistribution_of_seats_hanley',
    label:
      'UK Public General Act 48 & 49 Vict. c. 23 (1885) — Redistribution of Seats Act 1885 (Hanley Parliamentary Borough)',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '48 & 49 Vict. c. 23 (1885)',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/48-49/23/contents/enacted',
  },
  fraser_1918_representation_people_ninth_schedule: {
    id: 'fraser_1918_representation_people_ninth_schedule',
    label:
      'Hugh Fraser (1918), Representation of the People Act 1918, pp. 457–458 — Ninth Schedule: Stoke-on-Trent Parliamentary Borough (rural Bucknall outside until 1922)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Fraser (1918), pp. 457–458 (IA representationof00frasrich, leaf n495)',
    url: 'https://archive.org/details/representationof00frasrich/page/n495/mode/1up',
  },
  ukla_1923_stoke_corporation_act: {
    id: 'ukla_1923_stoke_corporation_act',
    label: 'UK Local Act 13 & 14 Geo. 5 c. cvii (1923) — Stoke-on-Trent Corporation Act 1923',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '13 & 14 Geo. 5 c. cvii (1923)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/13-14/107/contents/enacted',
  },
  ukla_1951_trent_river_board_act: {
    id: 'ukla_1951_trent_river_board_act',
    label: 'UK Local Act 14 & 15 Geo. 6 c. xlii (1951) — Trent River Board Act 1951',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '14 & 15 Geo. 6 c. xlii (1951)',
    url: 'https://www.legislation.gov.uk/ukla/Geo6/14-15/42/contents/enacted',
  },
  lancs_ddx1219_1_33_hanley_colliery_brickworks_1890: {
    id: 'lancs_ddx1219_1_33_hanley_colliery_brickworks_1890',
    label:
      'Lancashire Archives — DDX 1219/1/33: Hanley Colliery, Stoke-on-Trent — brickworks alteration and machinery (April–May 1890)',
    repository: 'Lancashire Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'DDX 1219/1/33 (TNA Discovery 44e7ff8b-e46e-4d87-aeef-652cd4cb80c3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/44e7ff8b-e46e-4d87-aeef-652cd4cb80c3',
  },
  sro_d3272_5_20_2_51_bucknall_coal_lease_1870: {
    id: 'sro_d3272_5_20_2_51_bucknall_coal_lease_1870',
    label:
      'Staffordshire Record Office — D3272/5/20/2/51: Assignment of lease of Barbury [Banbury], Cockshead, Little Coal and Five Foot Coal mines at Bucknall (1870)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/51 (TNA Discovery 7c76307f-b4a6-4be4-a0fd-942895a4b71d)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7c76307f-b4a6-4be4-a0fd-942895a4b71d',
  },
  yhl_po_jo_10_10_1236_1068_mossfield_cmd_1940: {
    id: 'yhl_po_jo_10_10_1236_1068_mossfield_cmd_1940',
    label:
      'Parliamentary Archives — YHL/PO/JO/10/10/1236/1068: Mines Department Command Paper Report on Explosions at Mossfield Colliery (8 October 1940)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/JO/10/10/1236/1068 (TNA Discovery 15b0cc21-b699-4d52-9c07-4e92d7275d54)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/15b0cc21-b699-4d52-9c07-4e92d7275d54',
  },
  ia_hunt_mineral_statistics_1868: {
    id: 'ia_hunt_mineral_statistics_1868',
    label:
      'Robert Hunt (1868), Mineral Statistics of the United Kingdom, leaf n191 — North Staffordshire collieries (Bucknall, Bucknall New, Eaves, Ivy House, Brook House, Ubberley, Moss Fields)',
    repository: 'HM Mining Record Office / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA mineralstatisti00britgoog, leaf n191 (1868)',
    url: 'https://archive.org/details/mineralstatisti00britgoog/page/n191/mode/1up',
  },
  ia_hunt_mineral_statistics_1874: {
    id: 'ia_hunt_mineral_statistics_1874',
    label:
      'Robert Hunt (1874), Mineral Statistics of the United Kingdom — North Staffordshire collieries (Bucknall, Bucknall Church, Eaves, Hanley & Bucknall, Ivy House & North Wood, Ubberley Hall)',
    repository: 'HM Mining Record Office / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA mineralstatisti06huntgoog (1874)',
    url: 'https://archive.org/details/mineralstatisti06huntgoog',
  },
  ia_home_office_abandoned_mines_1889: {
    id: 'ia_home_office_abandoned_mines_1889',
    label:
      'Home Office (1889), List of the Plans of Abandoned Mines Deposited in the Home Office — Holly Greave & Ubberley Hall, Ubberley Hall Nos. 4 & 5 Pits, Ivy House & Moss Fields',
    repository: 'Home Office / Internet Archive',
    sourceTier: 'official',
    archiveRef: 'IA listplansabando00offigoog (1889)',
    url: 'https://archive.org/details/listplansabando00offigoog',
  },
  ukla_1847_staffs_potteries_waterworks: {
    id: 'ukla_1847_staffs_potteries_waterworks',
    label:
      'UK Local Act 10 & 11 Vict. c. cciv (1847) — Staffordshire Potteries Waterworks Act 1847',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '10 & 11 Vict. c. cciv (1847)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/10-11/204/contents/enacted',
  },
  ukla_1849_staffs_potteries_waterworks_ext: {
    id: 'ukla_1849_staffs_potteries_waterworks_ext',
    label:
      'UK Local Act 12 & 13 Vict. c. xxxvi (1849) — Staffordshire Potteries Waterworks Extension Act 1849',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '12 & 13 Vict. c. xxxvi (1849)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/12-13/36/contents/enacted',
  },
  ukla_1853_staffs_potteries_waterworks_consol: {
    id: 'ukla_1853_staffs_potteries_waterworks_consol',
    label:
      'UK Local Act 16 & 17 Vict. c. cxcviii (1853) — Staffordshire Potteries Waterworks Consolidation and Extension Act 1853',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '16 & 17 Vict. c. cxcviii (1853)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/16-17/198/contents/enacted',
  },
  ukla_1888_staffs_potteries_waterworks: {
    id: 'ukla_1888_staffs_potteries_waterworks',
    label:
      'UK Local Act 51 & 52 Vict. c. clvii (1888) — Staffordshire Potteries Waterworks Act 1888',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '51 & 52 Vict. c. clvii (1888)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/51-52/157/contents/enacted',
  },
  ukla_1912_staffs_potteries_waterworks: {
    id: 'ukla_1912_staffs_potteries_waterworks',
    label: 'UK Local Act 2 & 3 Geo. 5 c. lxxv (1912) — Staffordshire Potteries Waterworks Act 1912',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '2 & 3 Geo. 5 c. lxxv (1912)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/2-3/75/contents/enacted',
  },
  ukla_1922_staffs_potteries_waterworks: {
    id: 'ukla_1922_staffs_potteries_waterworks',
    label:
      'UK Local Act 12 & 13 Geo. 5 c. lxviii (1922) — Staffordshire Potteries Waterworks Act 1922',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '12 & 13 Geo. 5 c. lxviii (1922)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/12-13/68/contents/enacted',
  },
  ukla_1924_staffs_potteries_water_board: {
    id: 'ukla_1924_staffs_potteries_water_board',
    label:
      'UK Local Act 14 & 15 Geo. 5 c. lxviii (1924) — Staffordshire Potteries Water Board Act 1924',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '14 & 15 Geo. 5 c. lxviii (1924)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/14-15/68/contents/enacted',
  },
  ukla_1928_staffs_potteries_water_board: {
    id: 'ukla_1928_staffs_potteries_water_board',
    label:
      'UK Local Act 18 & 19 Geo. 5 c. lxxv (1928) — Staffordshire Potteries Water Board Act 1928',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '18 & 19 Geo. 5 c. lxxv (1928)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/18-19/75/contents/enacted',
  },
  yhl_po_pb_3_plan1847_s297_waterworks: {
    id: 'yhl_po_pb_3_plan1847_s297_waterworks',
    label:
      'Parliamentary Archives — YHL/PO/PB/3/plan1847/S297: Staffordshire Potteries Waterworks Plans, Sections & Book of Reference (Simpson & Elliot, 1847)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1847/S297 (TNA Discovery 3aa325cf-d951-4b83-90c9-2aac3561f51b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3aa325cf-d951-4b83-90c9-2aac3561f51b',
  },
  sca_sd1256_emt6_848_waterworks_subscription_1848: {
    id: 'sca_sd1256_emt6_848_waterworks_subscription_1848',
    label:
      'Stoke-on-Trent City Archives — SD1256/EMT6/848: Staffordshire Potteries Waterworks certificate of full subscription (5 July 1848)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD1256/EMT6/848 (TNA Discovery 470eb591-66f6-4165-9e3a-78a035afe8f8)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/470eb591-66f6-4165-9e3a-78a035afe8f8',
  },
  sro_d5569_1_2_wall_grange_springs_1850: {
    id: 'sro_d5569_1_2_wall_grange_springs_1850',
    label:
      'Staffordshire Record Office — D5569/1/2: Copy conveyance with plan of Wall Grange Estate springs from Duke of Sutherland to Staffordshire Potteries Waterworks (10 July 1850)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5569/1/2 (TNA Discovery f50a4da2-5598-4343-967d-6563874c0733)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f50a4da2-5598-4343-967d-6563874c0733',
  },
  sca_sd1256_fm8_852_waterworks_contract_1852: {
    id: 'sca_sd1256_fm8_852_waterworks_contract_1852',
    label:
      'Stoke-on-Trent City Archives — SD1256/FM8/852: Staffordshire Potteries Waterworks Subscription Contract (£26,500) by Ridgway & Twemlow (7 December 1852)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD1256/FM8/852 (TNA Discovery aaa19c42-c051-4346-a95c-0d4e78407c4b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/aaa19c42-c051-4346-a95c-0d4e78407c4b',
  },
  sro_d5569_1_3_wall_grange_boreholes_1890: {
    id: 'sro_d5569_1_3_wall_grange_boreholes_1890',
    label:
      'Staffordshire Record Office — D5569/1/3: Copy grant with plan for boreholes on Wall Grange estate (3 October 1890)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5569/1/3 (TNA Discovery bb45a5e0-23d2-41e2-aa19-9d61058d6bbb)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/bb45a5e0-23d2-41e2-aa19-9d61058d6bbb',
  },
  yhl_po_pb_1_1902_2e7n258_north_staffs_tramways: {
    id: 'yhl_po_pb_1_1902_2e7n258_north_staffs_tramways',
    label:
      'Parliamentary Archives — YHL/PO/PB/1/1902/2E7n258: North Staffordshire Tramways Act 1902 (2 Edw. VII c. ccxxix)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/1/1902/2E7n258 (TNA Discovery 14b37343-93b6-4286-8ba8-6b07edfe7c24)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/14b37343-93b6-4286-8ba8-6b07edfe7c24',
  },
  ukla_1923_potteries_tramways_light_railways: {
    id: 'ukla_1923_potteries_tramways_light_railways',
    label:
      'UK Local Act 13 & 14 Geo. 5 c. lxx (1923) — Potteries and North Staffordshire Tramways and Light Railways Act 1923',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '13 & 14 Geo. 5 c. lxx (1923)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/13-14/70/contents/enacted',
  },
  ukla_1813_shelton_blakeley_bucknall_turnpike: {
    id: 'ukla_1813_shelton_blakeley_bucknall_turnpike',
    label:
      'UK Local Act 53 Geo. 3 c. cxxxv (1813) — Road from Shelton to Blakeley Lane Head and from Bucknall to Weston Coyney Act 1813',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '53 Geo. 3 c. cxxxv (1813)',
    url: 'https://www.legislation.gov.uk/ukla/Geo3/53/135/contents/enacted',
  },
  ukla_1857_newcastle_leek_roads_act: {
    id: 'ukla_1857_newcastle_leek_roads_act',
    label: 'UK Local Act 20 & 21 Vict. c. lv (1857) — Newcastle-under-Lyme and Leek Roads Act 1857',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '20 & 21 Vict. c. lv (1857)',
    url: 'https://www.legislation.gov.uk/ukla/Vict/20-21/55/contents/enacted',
  },
  yhl_po_pb_3_plan1840_n3_leek_road_turnpike: {
    id: 'yhl_po_pb_3_plan1840_n3_leek_road_turnpike',
    label:
      'Parliamentary Archives — YHL/PO/PB/3/plan1840/N3: Newcastle-under-Lyme and Leek Road Deposited Plan, Section & Book of Reference (L. C. Hales & Son, 1840)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1840/N3 (TNA Discovery b552b7ea-5f00-470a-a8a0-aca7b0c2154e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b552b7ea-5f00-470a-a8a0-aca7b0c2154e',
  },
  sro_d1798_191_turnpike_tolls_1769_1827: {
    id: 'sro_d1798_191_turnpike_tolls_1769_1827',
    label:
      'Staffordshire Record Office — D1798/191: Turnpike Roads Tolls (20 mortgage deeds and 1 receipt, 1769–1827)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/191 (TNA Discovery 2da235a2-df45-488c-8f53-ea3111b43aea)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2da235a2-df45-488c-8f53-ea3111b43aea',
  },
  keele_sneyd_s1838_hulton_manor_survey_1640: {
    id: 'keele_sneyd_s1838_hulton_manor_survey_1640',
    label:
      'Keele University Special Collections — Sneyd S1838: Hulton Manor survey with Tunstall and Willaston (1640)',
    repository: 'Keele University Special Collections (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Sneyd S1838 (TNA Discovery N14723332)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14723332',
    accessNote:
      'Catalogue lead for Hulton Manor / Abbey Hulton corridor holdings; does not establish Sneyd ownership of plot 610 / 962 Leek Road.',
  },
  keele_sneyd_s2690_hulton_court_notice_1826: {
    id: 'keele_sneyd_s2690_hulton_court_notice_1826',
    label:
      'Keele University Special Collections — Sneyd S 2690: Hulton Manor printed notice of court with Tunstall (1826)',
    repository: 'Keele University Special Collections (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Sneyd S 2690 (TNA Discovery N14725698)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14725698',
  },
  keele_sneyd_s2690_hulton_draft_notices_1829_40: {
    id: 'keele_sneyd_s2690_hulton_draft_notices_1829_40',
    label:
      'Keele University Special Collections — Sneyd S 2690: Hulton Manor draft notices of court with Tunstall and Keele (1829–1840)',
    repository: 'Keele University Special Collections (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Sneyd S 2690 (TNA Discovery N14725736)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14725736',
  },
  sro_d1798_hm_aston_6_4_abbey_hulton_1543: {
    id: 'sro_d1798_hm_aston_6_4_abbey_hulton_1543',
    label:
      'Staffordshire Record Office — D1798/H.M.ASTON/6/4: Abbey Hulton post-Dissolution meadow exchange with field names, Sir Edward Aston & Hugh Ford (1543/4)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/H.M.ASTON/6/4 (TNA Discovery d983e62b-5dc1-4e25-a956-a371b3663d18)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d983e62b-5dc1-4e25-a956-a371b3663d18',
  },
  sro_d1798_hm_aston_6_5_hulton_manor_1611: {
    id: 'sro_d1798_hm_aston_6_5_hulton_manor_1611',
    label:
      'Staffordshire Record Office — D1798/H.M.ASTON/6/5: Covenant to levy fine of Hulton Manor & schedule of leases, Sir Walter Aston to William Sneyd of Keele (1611)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/H.M.ASTON/6/5 (TNA Discovery 19dc0711-007d-4261-9742-8e4760aa90ed)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19dc0711-007d-4261-9742-8e4760aa90ed',
  },
  sro_d1798_hm37_52_abbey_hulton_leases_1639_1763: {
    id: 'sro_d1798_hm37_52_abbey_hulton_leases_1639_1763',
    label:
      'Staffordshire Record Office — D1798/HM37/52: Leases of lands at Abbey Hulton (1639–1763; 1648–1715 Sneyd to Brett to Checkley to Shoobotham)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/HM37/52 (TNA Discovery d4065b95-cb06-4b30-8a8a-d0262c663fce)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d4065b95-cb06-4b30-8a8a-d0262c663fce',
  },
  sro_d997_maps_1_1_sneyd_abbey_hulton_1795: {
    id: 'sro_d997_maps_1_1_sneyd_abbey_hulton_1795',
    label:
      'Staffordshire Record Office — D997/Maps/1/1: Manuscript map of estates of Walter Sneyd, Abbey Hulton Manor (1795, showing River Trent and named/numbered fields; no key)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D997/Maps/1/1 (TNA Discovery d0851b56-cfd2-4253-a438-063b76ad283c)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d0851b56-cfd2-4253-a438-063b76ad283c',
    accessNote:
      'Staffordshire Record Office manuscript map of Walter Sneyd’s Abbey Hulton Manor estates (no key); distinct from Keele Special Collections handlists and does not establish Sneyd ownership of plot 610 / 962 Leek Road.',
  },
  sro_d3272_1_15_2_8_bucknall_coal_lease_1848: {
    id: 'sro_d3272_1_15_2_8_bucknall_coal_lease_1848',
    label:
      'Staffordshire Record Office — D3272/1/15/2/8: 20-year lease of Bucknall closes (Far Longton, Paddock, Brook Meadow) and coal mines, Sneyd to John Ridgway (1848)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/15/2/8 (TNA Discovery 983fc9d4-1c21-4315-967b-a088a7c37ffc)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/983fc9d4-1c21-4315-967b-a088a7c37ffc',
  },
  sro_d5226_61_abbey_hulton_plan_c1900: {
    id: 'sro_d5226_61_abbey_hulton_plan_c1900',
    label:
      'Staffordshire Record Office — D5226/61: Plan of small area of land at Abbey Hulton (c.1900)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5226/61 (TNA Discovery 4267cf00-1dc1-431e-97f3-024f4d62e323)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4267cf00-1dc1-431e-97f3-024f4d62e323',
  },
  sro_mdr_1_72_00_bucknall_estreats_1378_79: {
    id: 'sro_mdr_1_72_00_bucknall_estreats_1378_79',
    label: 'Staffordshire Record Office (MDR) — 1/72/00: Bucknall Manor estreats (1378–1379)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/72/00 (TNA Discovery N14720996)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14720996',
  },
  sro_mdr_1_34_35_00_bucknall_court_rolls_1401_02: {
    id: 'sro_mdr_1_34_35_00_bucknall_court_rolls_1401_02',
    label:
      'Staffordshire Record Office (MDR) — 1/34-35/00: Bucknall Manor court rolls (2 rolls, 1401–1402)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/34-35/00 (TNA Discovery N14721122)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14721122',
  },
  sro_mdr_1_40_56_00_bucknall_court_rolls_1506_45: {
    id: 'sro_mdr_1_40_56_00_bucknall_court_rolls_1506_45',
    label:
      'Staffordshire Record Office (MDR) — 1/40-56/00: Bucknall Manor court rolls (17 rolls, 1506–1545)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/40-56/00 (TNA Discovery N14721792)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14721792',
  },
  sro_mdr_1_1_00_bucknall_rental_1540: {
    id: 'sro_mdr_1_1_00_bucknall_rental_1540',
    label:
      'Staffordshire Record Office (MDR) — 1/1/00: Bucknall Manor rental with other manors (1540)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/1/00 (TNA Discovery N14722043)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14722043',
  },
  sro_mdr_1_3_00_bucknall_rental_1548: {
    id: 'sro_mdr_1_3_00_bucknall_rental_1548',
    label: 'Staffordshire Record Office (MDR) — 1/3/00: Bucknall Manor rental (1548)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/3/00 (TNA Discovery N14722177)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14722177',
  },
  sro_mdr_1_78_80_00_bucknall_suit_rolls_1587_91: {
    id: 'sro_mdr_1_78_80_00_bucknall_suit_rolls_1587_91',
    label:
      'Staffordshire Record Office (MDR) — 1/78-80/00: Bucknall Manor suit rolls (3 rolls, 1587–1591)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: '1/78-80/00 (TNA Discovery N14722662)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14722662',
  },
  sro_mdr_dw1792_16_bucknall_court_roll_1628: {
    id: 'sro_mdr_dw1792_16_bucknall_court_roll_1628',
    label: 'Staffordshire Record Office (MDR) — D(W)1792/16: Bucknall Manor court roll (1628)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: 'D(W)1792/16 (TNA Discovery N14723173)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14723173',
  },
  sro_mdr_dw1743_add15a_bucknall_estreats_1805: {
    id: 'sro_mdr_dw1743_add15a_bucknall_estreats_1805',
    label: 'Staffordshire Record Office (MDR) — D(W)1743/ADD/15A: Bucknall Manor estreats (1805)',
    repository: 'Staffordshire Record Office (via TNA Discovery MDR)',
    sourceTier: 'primary',
    archiveRef: 'D(W)1743/ADD/15A (TNA Discovery N14725454)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14725454',
  },
  sro_d3272_5_11_1_bucknall_mill_charter_c1290: {
    id: 'sro_d3272_5_11_1_bucknall_mill_charter_c1290',
    label:
      'Staffordshire Record Office — D3272/5/11/1: Medieval charter (c.1290–1320) of Hanley land from highway towards Bucknall Mill to Abbot of Hulton land and River Trent',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/11/1 (TNA Discovery 6e0a5397-ef41-48be-9ac0-b4ade7583bb2)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/6e0a5397-ef41-48be-9ac0-b4ade7583bb2',
  },
  sro_d3272_5_20_2_45_bucknall_mill_wayleave_1862: {
    id: 'sro_d3272_5_20_2_45_bucknall_mill_wayleave_1862',
    label:
      'Staffordshire Record Office — D3272/5/20/2/45: Deed of arrangement and plan for road and wayleave rights over mines near Bucknall Mill, Warburton & Meakin (1862)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/20/2/45 (TNA Discovery 1ded084e-be2f-4f0a-aa17-4a69aa2e4f6a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1ded084e-be2f-4f0a-aa17-4a69aa2e4f6a',
  },
  sro_d5569_1_5_sutherland_lagbr_conveyance_1894: {
    id: 'sro_d5569_1_5_sutherland_lagbr_conveyance_1894',
    label:
      'Staffordshire Record Office — D5569/1/5: Draft conveyance with plan, Duke of Sutherland to Longton, Adderley Green and Bucknall Railway Co. (10 August 1894)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D5569/1/5 (TNA Discovery 27780384-1659-4d26-a2c4-45124bd87c44)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/27780384-1659-4d26-a2c4-45124bd87c44',
  },
  sro_d1229_1_3_15i_botteslow_gift_1564: {
    id: 'sro_d1229_1_3_15i_botteslow_gift_1564',
    label:
      'Staffordshire Record Office — D1229/1/3/15(i): Gift of lands in Botteslow & Fenton Vivian, Thomas Essex to Richard Powlson (1 April 1564)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/15(i) (TNA Discovery a7ee80b7-8b7f-49d4-9538-c91f3940225e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a7ee80b7-8b7f-49d4-9538-c91f3940225e',
  },
  sro_d1229_1_3_15ii_botteslow_netherwood_1564: {
    id: 'sro_d1229_1_3_15ii_botteslow_netherwood_1564',
    label:
      'Staffordshire Record Office — D1229/1/3/15(ii): Gift of Netherwood & Collemore soil in Botteslow & Fenton Vivian, Essex to Powlson (6 July 1564)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/15(ii) (TNA Discovery ee582886-6911-41e3-b7d1-0615e2cb38e3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ee582886-6911-41e3-b7d1-0615e2cb38e3',
  },
  sro_d1229_1_3_16i_botteslow_messuage_1564: {
    id: 'sro_d1229_1_3_16i_botteslow_messuage_1564',
    label:
      'Staffordshire Record Office — D1229/1/3/16(i): Gift of messuage & tenement in Botteslow, Essex to Powlson (28 March 1564)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/16(i) (TNA Discovery fb9b81ee-d53b-43e9-bd6a-bde2c5d2689b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fb9b81ee-d53b-43e9-bd6a-bde2c5d2689b',
  },
  sro_d1229_1_3_16ii_botteslow_whilton_1564: {
    id: 'sro_d1229_1_3_16ii_botteslow_whilton_1564',
    label:
      'Staffordshire Record Office — D1229/1/3/16(ii): Bargain & sale of messuage & tenement in Botteslow, Essex to Robert Whilton (28 March 1564)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/16(ii) (TNA Discovery f5b33c7f-32e6-4cfc-8dd3-f0477b5da733)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f5b33c7f-32e6-4cfc-8dd3-f0477b5da733',
  },
  sro_d4452_2_2_4_1_botteslow_rents_1614_1919: {
    id: 'sro_d4452_2_2_4_1_botteslow_rents_1614_1919',
    label:
      'Staffordshire Record Office — D4452/2/2/4/1: Botteslow chief rents & heriot (1614), Botteslow & Bucknall ground rents (1884) & Berry Hill Farm chief rent (1614–1919)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/2/2/4/1 (TNA Discovery 969bef21-57ad-44b4-adfe-2e92c47cf173)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/969bef21-57ad-44b4-adfe-2e92c47cf173',
  },
  sro_d4452_1_34_8_2_botteslow_concord_1632: {
    id: 'sro_d4452_1_34_8_2_botteslow_concord_1632',
    label:
      'Staffordshire Record Office — D4452/1/34/8/2: Final concord of two messuages & land in Fenton Vivian & Botteslow, Lovatt/Fenton v Broad (28 May 1632)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/1/34/8/2 (TNA Discovery 53b95cdc-c664-47ae-b447-dac279266cf3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/53b95cdc-c664-47ae-b447-dac279266cf3',
  },
  sro_d1229_1_3_16iv_whilton_will_1653: {
    id: 'sro_d1229_1_3_16iv_whilton_will_1653',
    label:
      'Staffordshire Record Office — D1229/1/3/16(iv): Will of Thomas Whilton of Botteslow (26 March 1653)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/16(iv) (TNA Discovery 825b06f6-9cbc-4278-875d-0533ca1dcba3)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/825b06f6-9cbc-4278-875d-0533ca1dcba3',
  },
  sro_d1798_685_385_machin_botteslow_1678_1751: {
    id: 'sro_d1798_685_385_machin_botteslow_1678_1751',
    label:
      'Staffordshire Record Office — D1798/685/385: Bundle of deeds regarding Machin property in Botteslow & Fenton (1678–1751)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/685/385 (TNA Discovery 05d40cd1-5454-486d-ab8e-9fb7fe5b597f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/05d40cd1-5454-486d-ab8e-9fb7fe5b597f',
  },
  sro_d4452_1_34_8_4_botteslow_lease_1698: {
    id: 'sro_d4452_1_34_8_4_botteslow_lease_1698',
    label:
      'Staffordshire Record Office — D4452/1/34/8/4: Lease of messuage & tenements in Fenton Vivian & Botteslow, Broad to Machin & Taylor (10 March 1698)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/1/34/8/4 (TNA Discovery 8bf378b1-5ad6-45bf-84b0-eaca08868fbf)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8bf378b1-5ad6-45bf-84b0-eaca08868fbf',
  },
  sro_d1229_1_3_9_botteslow_manor_fine_1787: {
    id: 'sro_d1229_1_3_9_botteslow_manor_fine_1787',
    label:
      'Staffordshire Record Office — D1229/1/3/9: Fine of Manor of Botteslow & messuages including potwork, Clowes & Smith Child (1787)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/9 (TNA Discovery 514ab843-54d1-4e01-9d60-1a67763cf508)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/514ab843-54d1-4e01-9d60-1a67763cf508',
  },
  sro_d1229_1_3_11_botteslow_recovery_1807: {
    id: 'sro_d1229_1_3_11_botteslow_recovery_1807',
    label:
      'Staffordshire Record Office — D1229/1/3/11: Fine and recovery of Manor of Botteslow, Smith & Clowes (1807)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1229/1/3/11 (TNA Discovery e05e3548-37bb-475d-9664-cc4472d4369f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e05e3548-37bb-475d-9664-cc4472d4369f',
  },
  sca_sd4842_12_1_37_botteslow_pottery_1808: {
    id: 'sca_sd4842_12_1_37_botteslow_pottery_1808',
    label:
      'Stoke-on-Trent City Archives — SD4842/12/1/37: Recovery by Thomas Broade including one pottery in Little Fenton, Fenton Vivian & Botteslow (Hilary Term 1808)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/1/37 (TNA Discovery 2c630506-a04c-46fa-a145-32489e5637d7)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2c630506-a04c-46fa-a145-32489e5637d7',
  },
  sca_sd4842_12_2_18_botteslow_game_1833: {
    id: 'sca_sd4842_12_2_18_botteslow_game_1833',
    label:
      'Stoke-on-Trent City Archives — SD4842/12/2/18: Agreement regarding game, fish & wild fowl on Botteslow estate, Josiah Hand & P. B. Broade (1833)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/2/18 (TNA Discovery 9d9bb9f5-c4d8-496d-914f-6c03cf98ae84)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9d9bb9f5-c4d8-496d-914f-6c03cf98ae84',
  },
  sca_sd4842_12_1_22_botteslow_manor_fifth_1839: {
    id: 'sca_sd4842_12_1_22_botteslow_manor_fifth_1839',
    label:
      'Stoke-on-Trent City Archives — SD4842/12/1/22: Conveyance of one-fifth part of Manor of Little Fenton & Botteslow, Kelsall to P. B. Broade (11 December 1839)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/12/1/22 (TNA Discovery 13901fa7-2f54-4954-83fe-7c4ef1717b73)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/13901fa7-2f54-4954-83fe-7c4ef1717b73',
  },
  sro_d1798_684_26_2_brookhouse_botteslow_minerals: {
    id: 'sro_d1798_684_26_2_brookhouse_botteslow_minerals',
    label:
      'Staffordshire Record Office — D1798/684/26/2: Bundle regarding lease of minerals at Brookhouse Farm, Botteslow Colliery (1851–1893)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/684/26/2 (TNA Discovery c4ddb028-1e23-4e1f-8d03-de1656c4440f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c4ddb028-1e23-4e1f-8d03-de1656c4440f',
  },
  // =========================================================================
  // Wave 52 — Bundle 1: BGS Boreholes (50 Open-PDF Logs), 1998 Memoir & 7 Gazetteers (18 net-new)
  // =========================================================================
  ia_pitt_1817_topographical_staffs_bucknall: {
    id: 'ia_pitt_1817_topographical_staffs_bucknall',
    label:
      'William Pitt (1817), A Topographical History of Staffordshire, pp. 373–374 — Bucknall 1811 Census (344 pop., 76 houses), 1718 Frescoes & 1805 Act',
    repository: 'Internet Archive (Digitized Printed History)',
    sourceTier: 'primary',
    archiveRef: 'Pitt (1817) pp. 373–374 (IA topographicalhis00pittrich, leaf n400)',
    url: 'https://archive.org/details/topographicalhis00pittrich/page/n400/mode/1up',
  },
  ia_erdeswick_harwood_1820_survey_staffs_bucknall: {
    id: 'ia_erdeswick_harwood_1820_survey_staffs_bucknall',
    label:
      'Sampson Erdeswick & Thomas Harwood (1820), A Survey of Staffordshire, leaf 74 — Sir John Verdon, Lord of Ansley, Biddulph & Bucknall',
    repository: 'Internet Archive (Digitized County Survey)',
    sourceTier: 'primary',
    archiveRef: 'Erdeswick & Harwood (1820) leaf 74 (IA bub_gb_KrUHAAAAQAAJ)',
    url: 'https://archive.org/details/bub_gb_KrUHAAAAQAAJ/page/n73/mode/1up',
  },
  ia_shaw_1829_history_staffs_potteries_bucknall: {
    id: 'ia_shaw_1829_history_staffs_potteries_bucknall',
    label:
      'Simeon Shaw (1829 / 1900 reprint), History of the Staffordshire Potteries, pp. 29 & 76 — Bucknall & Potteries Topography',
    repository: 'Internet Archive (Digitized Contemporary History)',
    sourceTier: 'primary',
    archiveRef: 'Shaw (1829/1900) pp. 29 & 76 (IA cu31924014935229)',
    url: 'https://archive.org/details/cu31924014935229/page/76/mode/1up',
  },
  wellcome_gorton_1833_topographical_dict_bucknall: {
    id: 'wellcome_gorton_1833_topographical_dict_bucknall',
    label:
      'John Gorton (1833), A Topographical Dictionary of Great Britain and Ireland, Vol. 1 p. 327 — Bucknall, co. Stafford & Rev. Edward Powys',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Gorton (1833) Vol. 1 p. 327 (Wellcome b29326151_0001, leaf n350)',
    url: 'https://archive.org/details/b29326151_0001/page/n350/mode/1up',
  },
  ia_parliamentary_gazetteer_1851_bucknall: {
    id: 'ia_parliamentary_gazetteer_1851_bucknall',
    label:
      'The Parliamentary Gazetteer of England and Wales, Vol. 1 (1851), p. 348 — Bucknall Population (344 in 1811, 574 in 1831), 150 Houses & Two Daily Schools',
    repository: 'Internet Archive (Digitized Gazetteer)',
    sourceTier: 'primary',
    archiveRef: 'Parliamentary Gazetteer Vol. 1 (1851) p. 348 (IA parliamentaryga03unkngoog)',
    url: 'https://archive.org/details/parliamentaryga03unkngoog/page/n392/mode/1up',
  },
  ia_wilson_1870_imperial_gazetteer_bucknall: {
    id: 'ia_wilson_1870_imperial_gazetteer_bucknall',
    label:
      'John Marius Wilson (1870), The Imperial Gazetteer of England and Wales, Vols. 1–2 — Eaves (pop. 248, 50 houses) & Bagnall (pop. 424, 75 houses) in Bucknall Parish',
    repository: 'Internet Archive (Digitized Gazetteer)',
    sourceTier: 'primary',
    archiveRef: 'Wilson (1870) Vol. 1 leaf 112 & Vol. 2 p. 241 (IA imperialgazettee02wils)',
    url: 'https://archive.org/details/imperialgazettee02wils/page/240/mode/1up',
  },
  ia_bartholomew_1904_survey_gazetteer_bucknall: {
    id: 'ia_bartholomew_1904_survey_gazetteer_bucknall',
    label:
      'J. G. Bartholomew (1904), The Survey Gazetteer of the British Isles, p. 124 — Bucknall & Northwood NSR Station, Post & Telegraph Office, Bucknall-cum-Bagnall',
    repository: 'Internet Archive (Digitized Gazetteer)',
    sourceTier: 'primary',
    archiveRef: 'Bartholomew (1904) p. 124 (IA surveygazetteero00bartuoft)',
    url: 'https://archive.org/details/surveygazetteero00bartuoft/page/124/mode/1up',
  },

  // =========================================================================
  // Wave 52 — Bundle 2: Ivy House Paper Mill, Eagle Pottery, Hallfield Marl & River Trent (37 net-new; 2 already on main reused)
  // =========================================================================
  sro_d4452_1_10_2_1_ivy_house_mill: {
    id: 'sro_d4452_1_10_2_1_ivy_house_mill',
    label:
      'Staffordshire Record Office — D4452/1/10/2/1: Ivy House Paper Mill & Hanley Estate Title Deeds',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4452/1/10/2/1 (TNA Discovery cc45eb9a-dddc-41d0-a850-cf4e760bab10)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/cc45eb9a-dddc-41d0-a850-cf4e760bab10',
  },
  sheffield_wwm_misc_203_fourdrinier: {
    id: 'sheffield_wwm_misc_203_fourdrinier',
    label:
      'Sheffield City Archives — WWM/Misc/203: Wentworth Woodhouse Muniments — Fourdrinier Paper-Making Correspondence',
    repository: 'Sheffield City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'WWM/Misc/203 (TNA Discovery f5bf7e8a-76e3-4bb4-b49c-6cdfc6005308)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f5bf7e8a-76e3-4bb4-b49c-6cdfc6005308',
  },
  sro_d3272_1_17_4_36_37_ivy_house_mill_leases: {
    id: 'sro_d3272_1_17_4_36_37_ivy_house_mill_leases',
    label:
      'Staffordshire Record Office — D3272/1/17/4/36–37: Counterpart Leases (Smith / Fourdrinier) of Ivy House Paper Mill, Steam Engine House, Boiler House & 1852 Machinery Schedule (1852–1853)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/17/4/36-37 (TNA Discovery 39a5fa1f-1d60-4815-a378-7ce38f4ba30f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/39a5fa1f-1d60-4815-a378-7ce38f4ba30f',
  },
  sro_d6325_brittains_ivy_house: {
    id: 'sro_d6325_brittains_ivy_house',
    label:
      'Staffordshire Record Office — Acc. No. D6325: Brittains Ltd, Ivy House Paper Mills Archive',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Acc. No. D6325 (TNA Discovery N13779185)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13779185',
  },
  ia_pottery_gazette_v31_p127_brittains_1906: {
    id: 'ia_pottery_gazette_v31_p127_brittains_1906',
    label:
      'The Pottery Gazette & Glass Trade Review, Vol. 31 (1906), p. 127 — Brittains Ltd, Ivy House Paper Mills Pottery Tissue Trade Notice',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 31 (1906) p. 127 (IA potterygazettegl3119unse)',
    url: 'https://archive.org/details/potterygazettegl3119unse/page/127/mode/1up',
  },
  sro_d3447_4_20_brittains_plant: {
    id: 'sro_d3447_4_20_brittains_plant',
    label:
      'Staffordshire Record Office — D3447/4/20: Brittains Ltd, Ivy House Paper Mills — Plant & Machinery Register',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/20 (TNA Discovery b9266732-ef57-47d0-9eb9-fc40c1fbbe15)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b9266732-ef57-47d0-9eb9-fc40c1fbbe15',
  },
  sro_d3447_4_11_brittains_valuation: {
    id: 'sro_d3447_4_11_brittains_valuation',
    label:
      'Staffordshire Record Office — D3447/4/11: Brittains Ltd, Ivy House Paper Mills — Mill Valuation & Inventory',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/11 (TNA Discovery ed552936-08bd-484b-8775-63962c0fed29)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ed552936-08bd-484b-8775-63962c0fed29',
  },
  sro_d3447_4_21_brittains_plant: {
    id: 'sro_d3447_4_21_brittains_plant',
    label:
      'Staffordshire Record Office — D3447/4/21: Brittains Ltd, Ivy House Paper Mills — Plant Register & Buildings Schedule',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/21 (TNA Discovery 811d3c1c-6bb5-47d0-9ba1-c1917b6e71ae)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/811d3c1c-6bb5-47d0-9ba1-c1917b6e71ae',
  },
  sro_d3447_4_12_brittains_valuation: {
    id: 'sro_d3447_4_12_brittains_valuation',
    label:
      'Staffordshire Record Office — D3447/4/12: Brittains Ltd, Ivy House Paper Mills — Machinery Valuation Volume',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/12 (TNA Discovery 24ca6e63-e020-4801-b1ce-8f6d43376eac)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/24ca6e63-e020-4801-b1ce-8f6d43376eac',
  },
  sro_d3447_31_brittains_records: {
    id: 'sro_d3447_31_brittains_records',
    label:
      'Staffordshire Record Office — D3447/31: Brittains Ltd, Ivy House Paper Mills — Corporate & Mill Records',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/31 (TNA Discovery 1e2a608f-25c6-4d90-aaa1-de24b7141305)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1e2a608f-25c6-4d90-aaa1-de24b7141305',
  },
  sro_d3447_4_43_44_brittains_registers: {
    id: 'sro_d3447_4_43_44_brittains_registers',
    label:
      'Staffordshire Record Office — D3447/4/43–44: Brittains Ltd, Ivy House Paper Mills — Plant & Asset Registers',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3447/4/43-44 (TNA Discovery f3ae6ea9-1f43-4e83-812f-7c29fcac162c)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f3ae6ea9-1f43-4e83-812f-7c29fcac162c',
  },
  ia_pottery_gazette_v31_p960_meakin_1906: {
    id: 'ia_pottery_gazette_v31_p960_meakin_1906',
    label:
      'The Pottery Gazette, Vol. 31 (1906), p. 960 — J. & G. Meakin Ltd, Eagle Pottery, Hanley Trade & Design Notice',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 31 (1906) p. 960 (IA potterygazettegl3119unse)',
    url: 'https://archive.org/details/potterygazettegl3119unse/page/960/mode/1up',
  },
  ia_pottery_gazette_v32_p978_meakin_1907: {
    id: 'ia_pottery_gazette_v32_p978_meakin_1907',
    label:
      'The Pottery Gazette, Vol. 32 (1907), p. 978 — J. & G. Meakin Ltd, Eagle Pottery, Hanley Trade & Design Notice',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 32 (1907) p. 978 (IA potterygazettegl3219unse)',
    url: 'https://archive.org/details/potterygazettegl3219unse/page/978/mode/1up',
  },
  ia_pottery_gazette_v33_p75_meakin_1908: {
    id: 'ia_pottery_gazette_v33_p75_meakin_1908',
    label:
      'The Pottery Gazette, Vol. 33 (1908), p. 75 — J. & G. Meakin Ltd, Eagle Pottery Export Profile',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 33 (1908) p. 75 (IA potterygazettegl3319unse)',
    url: 'https://archive.org/details/potterygazettegl3319unse/page/75/mode/1up',
  },
  ia_pottery_gazette_v33_p1201_meakin_fire_1908: {
    id: 'ia_pottery_gazette_v33_p1201_meakin_fire_1908',
    label:
      'The Pottery Gazette, Vol. 33 (1908), p. 1201 — Report of 12 September 1908 Packing-House Fire at J. & G. Meakin Eagle Pottery, Hanley',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 33 (1908) p. 1201 (IA potterygazettegl3319unse)',
    url: 'https://archive.org/details/potterygazettegl3319unse/page/1201/mode/1up',
  },
  wellcome_cd5219_1910_meakin_lead_glazes: {
    id: 'wellcome_cd5219_1910_meakin_lead_glazes',
    label:
      'UK Parliamentary Paper Cd. 5219 (1910), p. 40 — Departmental Committee on Lead & Dust in Earthenware Manufacture: Sworn Evidence of G. E. Meakin (J. & G. Meakin Ltd, Hanley)',
    repository: 'Wellcome Collection / UK Parliamentary Papers (Internet Archive)',
    sourceTier: 'official',
    archiveRef: 'Cd. 5219 (1910) p. 40 (Wellcome / IA b21353049)',
    url: 'https://archive.org/details/b21353049/page/40/mode/1up',
  },
  ia_pottery_gazette_v37_p1342_meakin_1912: {
    id: 'ia_pottery_gazette_v37_p1342_meakin_1912',
    label:
      'The Pottery Gazette, Vol. 37 (1912), p. 1342 — J. & G. Meakin Ltd, Eagle Pottery, Hanley Registered Designs & Trade Notice',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 37 (1912) p. 1342 (IA potterygazettegl3719unse)',
    url: 'https://archive.org/details/potterygazettegl3719unse/page/1342/mode/1up',
  },
  ia_pottery_gazette_v38_p211_meakin_1913: {
    id: 'ia_pottery_gazette_v38_p211_meakin_1913',
    label:
      'The Pottery Gazette, Vol. 38 (1913), p. 211 — J. & G. Meakin Ltd, Eagle Pottery, Hanley Trademarks & Trade Notice',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 38 (1913) p. 211 (IA potterygazettegl3819unse)',
    url: 'https://archive.org/details/potterygazettegl3819unse/page/211/mode/1up',
  },
  ia_ceramic_society_v20_p25_meakin: {
    id: 'ia_ceramic_society_v20_p25_meakin',
    label:
      'Transactions of the Ceramic Society, Vol. 20 (1920–1921), p. 25 — J. & G. Meakin Ltd, Eagle Pottery Technical Proceedings',
    repository: 'Internet Archive (Digitized Technical Journal)',
    sourceTier: 'primary',
    archiveRef: 'Transactions of the Ceramic Society Vol. 20 p. 25 (IA transactionsofce20stok)',
    url: 'https://archive.org/details/transactionsofce20stok/page/n25/mode/1up',
  },
  sro_d3272_1_17_4_39_hallfield_marl_lease_1865: {
    id: 'sro_d3272_1_17_4_39_hallfield_marl_lease_1865',
    label:
      'Staffordshire Record Office — D3272/1/17/4/39: 15-Year Counterpart Lease (Smith / Lockett) with Plan for Marl & Clay Strata at Hallfield adjoining the Old Hanley–Bucknall Road (1865)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/1/17/4/39 (TNA Discovery 891d3ab0-bdf2-4049-a50a-167d2184ffe6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/891d3ab0-bdf2-4049-a50a-167d2184ffe6',
  },
  ia_pottery_gazette_v31_p846_bucknall_flint_mill_1906: {
    id: 'ia_pottery_gazette_v31_p846_bucknall_flint_mill_1906',
    label:
      'The Pottery Gazette, Vol. 31 (1906), p. 846 — George Edwards, Bucknall Flint Mill Creditor & Trade Entry',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 31 (1906) p. 846 (IA potterygazettegl3119unse)',
    url: 'https://archive.org/details/potterygazettegl3119unse/page/846/mode/1up',
  },
  sro_4974_b_4_39_caldon_dane_feeder: {
    id: 'sro_4974_b_4_39_caldon_dane_feeder',
    label:
      'Staffordshire Record Office — 4974/B/4/39: Caldon Canal Dane Feeder Water Supply & Engineering File (1883–1887)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '4974/B/4/39 (TNA Discovery 38b3dd34-3c1e-41a7-9ebb-038ffb7584fc)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/38b3dd34-3c1e-41a7-9ebb-038ffb7584fc',
  },
  wyas_c299_caldon_canal_1960_64: {
    id: 'wyas_c299_caldon_canal_1960_64',
    label:
      'West Yorkshire Archive Service — C299: Caldon Canal Preservation & Waterways Archive (1960–1964)',
    repository: 'West Yorkshire Archive Service (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'C299 (TNA Discovery N13717649)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13717649',
  },

  // =========================================================================
  // Wave 52 — Bundle 3: Early Bucknall Wills, Deeds, Censuses (1861–1901), Military Files & Gazette Notices (33 net-new; 2 already on main reused)
  // =========================================================================
  sro_d1798_164_manor_of_bucknall_deeds: {
    id: 'sro_d1798_164_manor_of_bucknall_deeds',
    label:
      'Staffordshire Record Office — D1798/164: Manor of Bucknall Deeds & Court Roll Abstracts (1590–1805)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/164 (TNA Discovery 5041b724-4121-44c7-9920-b19d03a5a609)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5041b724-4121-44c7-9920-b19d03a5a609',
  },
  sro_d1798_hm_aston_6_6_bucknall_1611: {
    id: 'sro_d1798_hm_aston_6_6_bucknall_1611',
    label:
      'Staffordshire Record Office — D1798/H.M.ASTON/6/6: Bucknall Estate & Manorial Conveyance (1611)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D1798/H.M.ASTON/6/6 (TNA Discovery 317c777a-4d79-496d-b4b3-e7161f421b44)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/317c777a-4d79-496d-b4b3-e7161f421b44',
  },
  sro_d4731_6_1_7_bucknall_deeds_1661: {
    id: 'sro_d4731_6_1_7_bucknall_deeds_1661',
    label:
      'Staffordshire Record Office — D4731/6/1–7: Bucknall & Eaves Property Deeds Bundle (1661–1780)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D4731/6/1-7 (TNA Discovery 7e90902e-3b2d-4961-92e4-8be35d5c97ef)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7e90902e-3b2d-4961-92e4-8be35d5c97ef',
  },
  sca_sd1256_emt7_807b_ivy_house_court_1807: {
    id: 'sca_sd1256_emt7_807b_ivy_house_court_1807',
    label:
      'Stoke-on-Trent City Archives — SD1256/EMT7/807B: Ivy House Court & Hanley-Bucknall Boundary Deed (1807)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD1256/EMT7/807B (TNA Discovery 8608cd8c-2617-44c6-9eb1-bb6a29a803af)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8608cd8c-2617-44c6-9eb1-bb6a29a803af',
  },
  bho_lewis_1848_bucknall_staffs: {
    id: 'bho_lewis_1848_bucknall_staffs',
    label:
      'Samuel Lewis (1848), A Topographical Dictionary of England, pp. 424–428 — Bucknall, Staffordshire (British History Online)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'Lewis (1848) pp. 424–428 (BHO topographical-dict/england/pp424-428)',
    url: 'https://www.british-history.ac.uk/topographical-dict/england/pp424-428',
  },
  ia_chetwynd_1679_pirehill_wsas_1909: {
    id: 'ia_chetwynd_1679_pirehill_wsas_1909',
    label:
      'Walter Chetwynd (1679), A Short Account of Staffordshire (Pirehill Hundred), William Salt Archaeological Society NS Vol. XII (1909), p. 30 — Bucknall & Hulton Manorial Descent',
    repository: 'Internet Archive (William Salt Archaeological Society)',
    sourceTier: 'primary',
    archiveRef: 'WSAS NS Vol. XII (1909) p. 30 (IA newcollectionsfo12stafuoft)',
    url: 'https://archive.org/details/newcollectionsfo12stafuoft/page/30/mode/1up',
  },
  sro_dw3222_157_1_12_bucknall_separation_1807: {
    id: 'sro_dw3222_157_1_12_bucknall_separation_1807',
    label:
      'Staffordshire Record Office — DW3222/157/1–12: Stoke-upon-Trent Rectory & Bucknall-cum-Bagnall Parish Separation Papers (1807)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'DW3222/157/1-12 (TNA Discovery b5fbd4c9-8a5a-45ba-8826-55206aef15bf)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b5fbd4c9-8a5a-45ba-8826-55206aef15bf',
  },
  sro_d6640_st_john_abbey_hulton_registers: {
    id: 'sro_d6640_st_john_abbey_hulton_registers',
    label:
      'Staffordshire Record Office — D6640: St John the Baptist, Abbey Hulton Parish Registers & Records',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D6640 (TNA Discovery N14465988)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14465988',
  },
  ia_sprs_bucknall_cum_bagnall_registers_1762_1812: {
    id: 'ia_sprs_bucknall_cum_bagnall_registers_1762_1812',
    label:
      'Staffordshire Parish Register Society — Bucknall-cum-Bagnall Parish Register (1762–1812)',
    repository: 'Internet Archive (Staffordshire Parish Register Society)',
    sourceTier: 'primary',
    archiveRef: 'SPRS Bucknall-cum-Bagnall (1762–1812; IA bucknallcumbagna00buck)',
    url: 'https://archive.org/details/bucknallcumbagna00buck',
  },
  ia_sprs_stoke_upon_trent_registers_1629_1754: {
    id: 'ia_sprs_stoke_upon_trent_registers_1629_1754',
    label:
      'Staffordshire Parish Register Society — Stoke-upon-Trent Parish Register Vol. 1 (1629–1754, covering pre-separation Bucknall)',
    repository: 'Internet Archive (Staffordshire Parish Register Society)',
    sourceTier: 'primary',
    archiveRef: 'SPRS Stoke-upon-Trent Vol. 1 (1629–1754; IA stokeupontrentpa01hutc)',
    url: 'https://archive.org/details/stokeupontrentpa01hutc',
  },
  ia_griffith_1860_free_schools_staffs_bucknall: {
    id: 'ia_griffith_1860_free_schools_staffs_bucknall',
    label:
      'George Griffith (1860), The Free Schools and Endowments of Staffordshire — William Shallcross (1719) & Pare (1732) Bucknall School Endowments',
    repository: 'Internet Archive (Charity Commissioners Compendium)',
    sourceTier: 'primary',
    archiveRef: 'Griffith (1860) leaf n521 (IA freeschoolsande00grifgoog)',
    url: 'https://archive.org/details/freeschoolsande00grifgoog/page/n521/mode/1up',
  },
  sro_d812_1_122_127_bucknall_school_plans: {
    id: 'sro_d812_1_122_127_bucknall_school_plans',
    label:
      'Staffordshire Record Office — D812/1/122–127: Charles Palmer Architectural Plans for Bucknall National School (1866–1871)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D812/1/122-127 (TNA Discovery 3efa7d3c-3cb3-4cb5-89e9-b96af3883998)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/3efa7d3c-3cb3-4cb5-89e9-b96af3883998',
  },
  ia_ny_clipper_1882_finney_handicap_1879: {
    id: 'ia_ny_clipper_1882_finney_handicap_1879',
    label:
      "The New York Clipper, Vol. 30 No. 4 (15 April 1882) — Report of Price's 120-Yard Cash-Prize Handicap at Finney Gardens (3 May 1879)",
    repository: 'Internet Archive (Digitized Victorian Periodical)',
    sourceTier: 'primary',
    archiveRef:
      'New York Clipper 15 April 1882 (IA per_new-york-clipper_new-york-clipper_1882-04-15_30_4)',
    url: 'https://archive.org/details/per_new-york-clipper_new-york-clipper_1882-04-15_30_4/page/n1/mode/2up',
  },
  ia_british_lithographer_1891_finney_gala: {
    id: 'ia_british_lithographer_1891_finney_gala',
    label:
      'The British Lithographer, Vol. 1 (1891–1892), p. 332 — Messrs. Allbut & Daniel Annual Sports Gala (~1,000 Visitors, Hanley Excelsior Prize Band) at Finney Gardens',
    repository: 'Internet Archive (Digitized Victorian Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'The British Lithographer Vol. 1 (1891–92) p. 332 (IA britishlithograp01unse)',
    url: 'https://archive.org/details/britishlithograp01unse/page/332/mode/2up',
  },
  ia_gardeners_chronicle_1893_v13_finney: {
    id: 'ia_gardeners_chronicle_1893_v13_finney',
    label:
      "The Gardeners' Chronicle, Vol. XIII (1893), p. 636 — A. Barker's Commercial Nursery & Pleasure Grounds at Finney Gardens, Bucknall",
    repository: 'Internet Archive (Digitized Victorian Periodical)',
    sourceTier: 'primary',
    archiveRef: "Gardeners' Chronicle Vol. XIII (1893) p. 636 (IA gardenerschronic313lond)",
    url: 'https://archive.org/details/gardenerschronic313lond/page/636/mode/2up',
  },
  ia_gardeners_chronicle_1893_v14_finney: {
    id: 'ia_gardeners_chronicle_1893_v14_finney',
    label:
      "The Gardeners' Chronicle, Vol. XIV (1893), p. 272 — A. Barker's Finney Gardens Nursery & Florist Notice",
    repository: 'Internet Archive (Digitized Victorian Periodical)',
    sourceTier: 'primary',
    archiveRef: "Gardeners' Chronicle Vol. XIV (1893) p. 272 (IA gardenerschronic314lond)",
    url: 'https://archive.org/details/gardenerschronic314lond/page/272/mode/2up',
  },
  ia_ny_clipper_1899_finney_hurst_bacon: {
    id: 'ia_ny_clipper_1899_finney_hurst_bacon',
    label:
      'The New York Clipper, Vol. 47 No. 20 (15 July 1899) — Len Hurst vs F. E. Bacon 10-Mile Championship Race before 1,500 Spectators at Finney Gardens (26 June 1899)',
    repository: 'Internet Archive (Digitized Victorian Periodical)',
    sourceTier: 'primary',
    archiveRef:
      'New York Clipper 15 July 1899 (IA per_new-york-clipper_new-york-clipper_1899-07-15_47_20)',
    url: 'https://archive.org/details/per_new-york-clipper_new-york-clipper_1899-07-15_47_20/page/n9/mode/2up',
  },
  ia_the_builder_1919_v117_cylinder_depot: {
    id: 'ia_the_builder_1919_v117_cylinder_depot',
    label:
      'The Builder, Vol. 117 (1919), p. 1065 — Government Surplus Gas Cylinders Inspection Notice, Cylinder Depot, Abbey Road, Hanley, Staffs',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'The Builder Vol. 117 (1919) p. 1065 (IA the-builder-london-117)',
    url: 'https://archive.org/details/the-builder-london-117/page/1065/mode/2up',
  },
  ia_electrical_journal_1919_v83_cylinder_depot: {
    id: 'ia_electrical_journal_1919_v83_cylinder_depot',
    label:
      'The Electrical Journal, Vol. 83 (1919), p. 782 — Government Surplus Disposal Notice, Cylinder Depot, Abbey Road, Hanley, Staffs',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'The Electrical Journal Vol. 83 (1919) p. 782 (IA electricaljourna83lond)',
    url: 'https://archive.org/details/electricaljourna83lond/page/782/mode/2up',
  },
  ia_the_engineer_1920_v129_cylinder_depot: {
    id: 'ia_the_engineer_1920_v129_cylinder_depot',
    label:
      'The Engineer, Vol. 129 (January–June 1920), p. 2 — Government Surplus Gas Cylinders Notice, Cylinder Depot, Abbey Road, Hanley, Staffs',
    repository: 'Internet Archive (Digitized Trade Journal)',
    sourceTier: 'primary',
    archiveRef: 'The Engineer Vol. 129 (Jan–Jun 1920) p. 2 (IA sim_engineer_january-june-1920_129)',
    url: 'https://archive.org/details/sim_engineer_january-june-1920_129/page/2/mode/2up',
  },

  // =========================================================================
  // Wave 52 — Bundle 5: Alderman G. J. Timmis & Lady Mayoress Gladys Timmis (7 net-new)
  // =========================================================================
  wellcome_stoke_health_1961_b30139727: {
    id: 'wellcome_stoke_health_1961_b30139727',
    label:
      'City of Stoke-on-Trent Annual Report on the Health of the City for 1961 (p. 8) — Health Committee Membership Confirming Alderman G. J. Timmis Exit',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139727, p. 8 (December 1961)',
    url: 'https://archive.org/details/b30139727/page/8/mode/1up',
  },
  wellcome_nsri_1938_pottery_queen_timmis: {
    id: 'wellcome_nsri_1938_pottery_queen_timmis',
    label:
      'North Staffordshire Royal Infirmary Annual Report 1938 (p. 18, leaf n27) — Lady Mayoress Mrs. G. J. Timmis at June 1938 Pottery Queen Selection',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b31699352, p. 18 (leaf n27)',
    url: 'https://archive.org/details/b31699352/page/n27/mode/1up',
  },
  wellcome_nsri_1938_mayoral_ball_timmis: {
    id: 'wellcome_nsri_1938_mayoral_ball_timmis',
    label:
      'North Staffordshire Royal Infirmary Annual Report 1938 (leaf 118 / n117) — Lord Mayor Alderman G. J. Timmis Mayoral Ball Donation',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b31699352, leaf 118 (leaf n117)',
    url: 'https://archive.org/details/b31699352/page/n117/mode/1up',
  },
  wellcome_nsas_yearbooks_1947_1957_timmis: {
    id: 'wellcome_nsas_yearbooks_1947_1957_timmis',
    label:
      'National Smoke Abatement Society Handbooks & Yearbooks (1947–1957) — Alderman G. J. Timmis Vice-President (1947–57), West Midlands Chairman (1952), Penkhull AGM (1952–53) & 1954 Pioneer Tribute',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b20278524 (leaf n257; 13 verified entries 1947–1957)',
    url: 'https://archive.org/details/b20278524/page/n257/mode/1up',
  },
  wellcome_nsas_harrogate_1949_timmis: {
    id: 'wellcome_nsas_harrogate_1949_timmis',
    label:
      'National Smoke Abatement Society Harrogate Conference Delegate List (1949, leaf 332) — Ald. G. J. Timmis, O.B.E., J.P. (Stoke-on-Trent Delegate)',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b20277647, leaf 332 (leaf n331)',
    url: 'https://archive.org/details/b20277647/page/n331/mode/1up',
  },
  wellcome_nsas_annual_reports_1947_1948_timmis: {
    id: 'wellcome_nsas_annual_reports_1947_1948_timmis',
    label:
      'National Smoke Abatement Society Annual Reports (1947–1948, leaves 472 & 500) — Alderman G. J. Timmis Listed as Vice-President',
    repository: 'Wellcome Collection / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b20277362, leaves 472 & 500 (leaf n471)',
    url: 'https://archive.org/details/b20277362/page/n471/mode/1up',
  },
  ia_incorporated_accountants_1938_05_timmis: {
    id: 'ia_incorporated_accountants_1938_05_timmis',
    label:
      "The Incorporated Accountants' Journal (May 1938, Vol. 49 No. 8, leaf 30) — Lord Mayor Alderman G. J. Timmis Apology for Absence due to Indisposition",
    repository: 'Internet Archive (Digitized Professional Journal)',
    sourceTier: 'primary',
    archiveRef:
      'Incorporated Accountants Journal May 1938 leaf 30 (IA sim_accountancy_1938-05_49_8)',
    url: 'https://archive.org/details/sim_accountancy_1938-05_49_8/page/n29/mode/1up',
  },

  // =========================================================================
  // Wave 52 — Bundle 6: Statutory Transport, Canal, Colliery & Parliamentary Hansard Records (13 net-new; 2 already on main reused)
  // =========================================================================
  ukla_1921_north_staffordshire_railway_act: {
    id: 'ukla_1921_north_staffordshire_railway_act',
    label:
      'North Staffordshire Railway Act 1921 (11 & 12 Geo. 5 c. cxvii) — Biddulph Valley & Bucknall Branch Powers',
    repository: 'legislation.gov.uk (UK Local Acts)',
    sourceTier: 'official',
    archiveRef: '11 & 12 Geo. 5 c. cxvii (ukla/Geo5/11-12/117)',
    url: 'https://www.legislation.gov.uk/ukla/Geo5/11-12/117/contents/enacted',
  },
  smg_co228592: {
    id: 'smg_co228592',
    label: 'Science Museum Group / NRM — 1993-8117 (co228592): staffordshire potteries',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1993-8117 (co228592)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co228592',
  },
  smg_co230490: {
    id: 'smg_co230490',
    label: 'Science Museum Group / NRM — 1986-9095 (co230490): North Stafford Hotel Stoke-on-Trent',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1986-9095 (co230490)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co230490',
  },
  smg_co445954: {
    id: 'smg_co445954',
    label:
      'Science Museum Group / NRM — 1998-10076 (co445954): City of Stoke on Trent - Golden Jubilee Celebrations',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1998-10076 (co445954)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co445954',
  },
  smg_co8184723: {
    id: 'smg_co8184723',
    label:
      'Science Museum Group / NRM — 1995-7850/2 (co8184723): Stained Glass sheet - North Staffordshire Railway',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1995-7850/2 (co8184723)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8184723',
  },
  smg_co8184724: {
    id: 'smg_co8184724',
    label:
      'Science Museum Group / NRM — 1995-7850/3 (co8184724): Stained Glass  sheet- North Staffordshire Railway',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1995-7850/3 (co8184724)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8184724',
  },
  smg_co8828940: {
    id: 'smg_co8828940',
    label:
      'Science Museum Group / NRM — 1983-5236/56031 (co8828940): A photographic print of Industry, Metal - Iron & Steel, Works - At Shelton, Stoke-on-Trent',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1983-5236/56031 (co8828940)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8828940',
  },
  smg_co8828942: {
    id: 'smg_co8828942',
    label:
      'Science Museum Group / NRM — 1983-5236/56033 (co8828942): A photographic print of Industry, Metal - Iron & Steel, Works - At Shelton, Stoke-on-Trent',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: '1983-5236/56033 (co8828942)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8828942',
  },
  wellcome_tbmmrb6c: {
    id: 'wellcome_tbmmrb6c',
    label:
      'Wellcome Collection — Cassel Hospital for Functional Nervous Disorders at Ash Hall, Bucknall (1942 Annual Medical and General Report)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome tbmmrb6c (b13040935)',
    url: 'https://wellcomecollection.org/works/tbmmrb6c',
  },
  wellcome_dnjvbe35: {
    id: 'wellcome_dnjvbe35',
    label:
      'Wellcome Collection — Cassel Hospital for Functional Nervous Disorders at Ash Hall, Bucknall (1944 Annual Medical and General Report: C. H. Rogerson, Medical Director & Physician; Berta Andratschke, Assistant Physician)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome dnjvbe35 / b30299196 (1944)',
    url: 'https://wellcomecollection.org/works/dnjvbe35',
    accessNote:
      'Wartime postal address recorded in report: "Ash Hall, Bucknall, Stoke-on-Trent" (telephone: Ash Bank 215; site in Werrington parish overlooking Bucknall). Includes an institutional historical medical review titled "The Results of Electric Shock Therapy" by C. H. Rogerson (Medical Director and Physician) and Berta Andratschke (Assistant Physician), cited strictly as a 1944 archival account rather than modern medical guidance.',
  },
  wellcome_su8bnvaz: {
    id: 'wellcome_su8bnvaz',
    label:
      'Wellcome Collection — su8bnvaz (18050i): North Staffordshire New Infirmary, Hartshill, Stoke-upon-Trent. Wood engraving by W.E. Hodgkin, 1866, after B. Sly after',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome su8bnvaz (18050i)',
    url: 'https://wellcomecollection.org/works/su8bnvaz',
  },
  wellcome_qddrct9t: {
    id: 'wellcome_qddrct9t',
    label:
      'Wellcome Collection — qddrct9t (36380i): Crowds of people gathered at an entertainment at Basford, Staffordshire, including music and a balloon. Coloured wood en',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome qddrct9t (36380i)',
    url: 'https://wellcomecollection.org/works/qddrct9t',
  },
  wellcome_h3cuknsg: {
    id: 'wellcome_h3cuknsg',
    label:
      'Wellcome Collection — h3cuknsg (WT/D/1/20/1/29/6): M0003525: Newspaper cutting of the landscape of potteries amongst factories',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome h3cuknsg (WT/D/1/20/1/29/6)',
    url: 'https://wellcomecollection.org/works/h3cuknsg',
  },

  // =========================================================================
  // Wave 53 — Bundle 4: Rightmove ST1 6AT Trent Terrace & Flickr Archival Finds
  // =========================================================================
  property_940_listing: {
    id: 'property_940_listing',
    label:
      'Rightmove Sold House Prices — 940 Leek Road, Bucknall, ST1 6AT (southern end of Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (940 Leek Road, a3283c2c)',
    url: 'https://www.rightmove.co.uk/house-prices/details/a3283c2c-1d65-4bda-9c1e-d09d14f2457d',
  },
  property_972_listing: {
    id: 'property_972_listing',
    label:
      'Rightmove Sold House Prices — 972 Leek Road, Bucknall, ST1 6AT (southern terrace bay north of 962 Leek Road)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (972 Leek Road, 3a112396)',
    url: 'https://www.rightmove.co.uk/house-prices/details/3a112396-4c5c-4d7f-b271-9d57ffb48c1b',
  },
  property_974_listing: {
    id: 'property_974_listing',
    label:
      'Rightmove Sold House Prices — 974 Leek Road, Bucknall, ST1 6AT (southern terrace bay near central passage)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (974 Leek Road, 28611697)',
    url: 'https://www.rightmove.co.uk/house-prices/details/28611697-983a-4a8d-aa0d-dd84b79ebe69',
  },
  property_976_listing: {
    id: 'property_976_listing',
    label:
      'Rightmove Sold House Prices — 976 Leek Road, Bucknall, ST1 6AT (southern terrace bay approaching central passage)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (976 Leek Road, 11018eab)',
    url: 'https://www.rightmove.co.uk/house-prices/details/11018eab-1abc-42cc-b473-375bf7530375',
  },
  property_978_listing: {
    id: 'property_978_listing',
    label:
      'Rightmove Sold House Prices — 978 Leek Road, Bucknall, ST1 6AT (southern central-passage flank of Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (978 Leek Road, 907559bf)',
    url: 'https://www.rightmove.co.uk/house-prices/details/907559bf-a9de-4ccc-9417-6c825f4f5db9',
  },
  property_980_listing: {
    id: 'property_980_listing',
    label:
      'Rightmove Sold House Prices — 980 Leek Road, Bucknall, ST1 6AT (northern central-passage flank of Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (980 Leek Road, 0a2f71f3)',
    url: 'https://www.rightmove.co.uk/house-prices/details/0a2f71f3-9636-4ecd-a7a2-088b799ab216',
  },
  property_982_listing: {
    id: 'property_982_listing',
    label:
      'Rightmove Sold House Prices — 982 Leek Road, Bucknall, ST1 6AT (northern terrace bay north of central passage)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (982 Leek Road, 7f0fc766)',
    url: 'https://www.rightmove.co.uk/house-prices/details/7f0fc766-653a-464b-81ae-5d239df619c3',
  },
  property_984_listing: {
    id: 'property_984_listing',
    label:
      'Rightmove Sold House Prices — 984 Leek Road, Bucknall, ST1 6AT (northern terrace bay on Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (984 Leek Road, e08032e3)',
    url: 'https://www.rightmove.co.uk/house-prices/details/e08032e3-25d2-47d6-b647-29648c042a1c',
  },
  property_990_listing: {
    id: 'property_990_listing',
    label:
      'Rightmove Sold House Prices — 990 Leek Road, Bucknall, ST1 6AT (northern terrace bay on Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (990 Leek Road, 959fa370)',
    url: 'https://www.rightmove.co.uk/house-prices/details/959fa370-aee9-4137-9285-743bdcf7438d',
  },
  property_994_listing: {
    id: 'property_994_listing',
    label:
      'Rightmove Sold House Prices — 994 Leek Road, Bucknall, ST1 6AT (northern terrace bay on Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (994 Leek Road, bd1a8538)',
    url: 'https://www.rightmove.co.uk/house-prices/details/bd1a8538-b6ab-4cb4-85a2-0fa6356aae64',
  },
  flickr_14921527866: {
    id: 'flickr_14921527866',
    label: 'Flickr Archival Photo — Etruria Vale, Caldon Canal (1963) (robert_laynton, 1963)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 14921527866',
    url: 'https://www.flickr.com/photos/robert_laynton/14921527866/',
  },
  flickr_14955203532: {
    id: 'flickr_14955203532',
    label:
      'Flickr Archival Photo — Hanley, Caldon Canal near Eastwood Road (1995) (robert_laynton, 1995)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 14955203532',
    url: 'https://www.flickr.com/photos/robert_laynton/14955203532/',
  },
  flickr_14952753151: {
    id: 'flickr_14952753151',
    label: 'Flickr Archival Photo — Hanley Park monochrome view (c.1975) (robert_laynton, c.1975)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 14952753151',
    url: 'https://www.flickr.com/photos/robert_laynton/14952753151/',
  },
  flickr_14769306667: {
    id: 'flickr_14769306667',
    label: 'Flickr Archival Photo — Hanley Park conservatory (1979) (robert_laynton, 1979)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 14769306667',
    url: 'https://www.flickr.com/photos/robert_laynton/14769306667/',
  },
  flickr_29333544505: {
    id: 'flickr_29333544505',
    label:
      'Flickr Archival Photo — Thomas Mawson original design plan of Hanley Park (Futurilla, c.1897)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 29333544505',
    url: 'https://www.flickr.com/photos/futurilla/29333544505/',
  },
  flickr_8149094138: {
    id: 'flickr_8149094138',
    label:
      'Flickr Archival Photo — Historical map of Hanley Park, Stoke-on-Trent (Futurilla, c.1900)',
    repository: 'Flickr / Openverse',
    sourceTier: 'primary',
    archiveRef: 'Flickr 8149094138',
    url: 'https://www.flickr.com/photos/futurilla/8149094138/',
  },
  flickr_14192000016: {
    id: 'flickr_14192000016',
    label: 'Flickr Archival Photo — Bucknall New Road, Hanley streetscape (Gene Hunt, 2014)',
    repository: 'Flickr / Openverse',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 14192000016',
    url: 'https://www.flickr.com/photos/raver_mikey/14192000016/',
  },
  flickr_14047240787: {
    id: 'flickr_14047240787',
    label: 'Flickr Archival Photo — Bucknall New Road, Hanley corridor view (Gene Hunt, 2014)',
    repository: 'Flickr / Openverse',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 14047240787',
    url: 'https://www.flickr.com/photos/raver_mikey/14047240787/',
  },
  flickr_14226004675: {
    id: 'flickr_14226004675',
    label: 'Flickr Archival Photo — Bucknall New Road, Hanley terraced frontage (Gene Hunt, 2014)',
    repository: 'Flickr / Openverse',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 14226004675',
    url: 'https://www.flickr.com/photos/raver_mikey/14226004675/',
  },
  flickr_8102961276: {
    id: 'flickr_8102961276',
    label: 'Flickr Archival Photo — Stoke-on-Trent, Bucknall corridor view (Keltek Trust, 2012)',
    repository: 'Flickr / Openverse',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 8102961276',
    url: 'https://www.flickr.com/photos/keltektrust/8102961276/',
  },

  // =========================================================================
  // Wave 53 — Bundle 4: ThePotteries.org Corridor Heritage Pages
  // =========================================================================
  thepotteries_parks_hanley_index: {
    id: 'thepotteries_parks_hanley_index',
    label: 'ThePotteries.org — Hanley Park overview and historic gateway (parks/hanley/index.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (index)',
    url: 'https://www.thepotteries.org/parks/hanley/index.htm',
  },
  thepotteries_parks_hanley_1: {
    id: 'thepotteries_parks_hanley_1',
    label: 'ThePotteries.org — Hanley Park entrance and main avenue (parks/hanley/1.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (1)',
    url: 'https://www.thepotteries.org/parks/hanley/1.htm',
  },
  thepotteries_parks_hanley_2: {
    id: 'thepotteries_parks_hanley_2',
    label: 'ThePotteries.org — Hanley Park lake and boathouse (parks/hanley/2.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (2)',
    url: 'https://www.thepotteries.org/parks/hanley/2.htm',
  },
  thepotteries_parks_hanley_3: {
    id: 'thepotteries_parks_hanley_3',
    label: 'ThePotteries.org — Hanley Park pavilion and terrace (parks/hanley/3.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (3)',
    url: 'https://www.thepotteries.org/parks/hanley/3.htm',
  },
  thepotteries_parks_hanley_4: {
    id: 'thepotteries_parks_hanley_4',
    label: 'ThePotteries.org — Hanley Park conservatory and gardens (parks/hanley/4.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (4)',
    url: 'https://www.thepotteries.org/parks/hanley/4.htm',
  },
  thepotteries_parks_hanley_5: {
    id: 'thepotteries_parks_hanley_5',
    label: 'ThePotteries.org — Hanley Park bandstand and lawns (parks/hanley/5.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (5)',
    url: 'https://www.thepotteries.org/parks/hanley/5.htm',
  },
  thepotteries_parks_hanley_6: {
    id: 'thepotteries_parks_hanley_6',
    label: 'ThePotteries.org — Hanley Park Caldon Canal footbridge (parks/hanley/6.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (6)',
    url: 'https://www.thepotteries.org/parks/hanley/6.htm',
  },
  thepotteries_parks_hanley_7: {
    id: 'thepotteries_parks_hanley_7',
    label: 'ThePotteries.org — Hanley Park bowling greens and lodges (parks/hanley/7.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (7)',
    url: 'https://www.thepotteries.org/parks/hanley/7.htm',
  },
  thepotteries_parks_hanley_8: {
    id: 'thepotteries_parks_hanley_8',
    label:
      'ThePotteries.org — Hanley Park Edwardian postcard views (series 8) (parks/hanley/8.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (8)',
    url: 'https://www.thepotteries.org/parks/hanley/8.htm',
  },
  thepotteries_parks_hanley_9: {
    id: 'thepotteries_parks_hanley_9',
    label:
      'ThePotteries.org — Hanley Park Edwardian postcard views (series 9) (parks/hanley/9.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (9)',
    url: 'https://www.thepotteries.org/parks/hanley/9.htm',
  },
  thepotteries_parks_hanley_10: {
    id: 'thepotteries_parks_hanley_10',
    label:
      'ThePotteries.org — Hanley Park Edwardian postcard views (series 10) (parks/hanley/10.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (10)',
    url: 'https://www.thepotteries.org/parks/hanley/10.htm',
  },
  thepotteries_parks_hanley_11: {
    id: 'thepotteries_parks_hanley_11',
    label:
      'ThePotteries.org — Hanley Park Edwardian postcard views (series 11) (parks/hanley/11.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (11)',
    url: 'https://www.thepotteries.org/parks/hanley/11.htm',
  },
  thepotteries_parks_hanley_12: {
    id: 'thepotteries_parks_hanley_12',
    label:
      'ThePotteries.org — Hanley Park Edwardian postcard views (series 12) (parks/hanley/12.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Hanley Park (12)',
    url: 'https://www.thepotteries.org/parks/hanley/12.htm',
  },
  thepotteries_photo_wk_186: {
    id: 'thepotteries_photo_wk_186',
    label: 'ThePotteries.org — Westwood Mills and Caldon Canal, Hanley (photo_wk/186.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 186',
    url: 'https://www.thepotteries.org/photo_wk/186.htm',
  },
  thepotteries_photo_wk_183: {
    id: 'thepotteries_photo_wk_183',
    label:
      'ThePotteries.org — Etruria Staircase Locks and Caldon Canal junction (photo_wk/183.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 183',
    url: 'https://www.thepotteries.org/photo_wk/183.htm',
  },
  thepotteries_photo_wk_195: {
    id: 'thepotteries_photo_wk_195',
    label: 'ThePotteries.org — Ash Hall, Bucknall / Werrington (photo_wk/195.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 195',
    url: 'https://www.thepotteries.org/photo_wk/195.htm',
  },
  thepotteries_photos_set_13: {
    id: 'thepotteries_photos_set_13',
    label: 'ThePotteries.org — Potteries Loop Line — Hanley Railway Station (photos_set/13.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo Set 13',
    url: 'https://www.thepotteries.org/photos_set/13.htm',
  },
  thepotteries_districts_001: {
    id: 'thepotteries_districts_001',
    label:
      'ThePotteries.org — Botteslow district, Hanley and Leek Road corridor (districts/001.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org District 001',
    url: 'https://www.thepotteries.org/districts/001.htm',
  },
  thepotteries_maps_1899_ash: {
    id: 'thepotteries_maps_1899_ash',
    label:
      'ThePotteries.org — 1899 Ordnance Survey map of Ash Hall and Bucknall corridor (maps/1899_ash.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org 1899 Ash OS Map',
    url: 'https://www.thepotteries.org/maps/1899_ash.htm',
  },
  thepotteries_maps_1937_ash: {
    id: 'thepotteries_maps_1937_ash',
    label:
      'ThePotteries.org — 1937 Ordnance Survey map of Ash Hall and Bucknall corridor (maps/1937_ash.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org 1937 Ash OS Map',
    url: 'https://www.thepotteries.org/maps/1937_ash.htm',
  },
  thepotteries_parks_northwood_1: {
    id: 'thepotteries_parks_northwood_1',
    label: 'ThePotteries.org — Northwood Park, Hanley historic views (parks/northwood/1.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Northwood Park (1)',
    url: 'https://www.thepotteries.org/parks/northwood/1.htm',
  },
  thepotteries_photo_wk_006: {
    id: 'thepotteries_photo_wk_006',
    label: 'ThePotteries.org — Caldon Canal and Hanley industrial corridor (photo_wk/006.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 006',
    url: 'https://www.thepotteries.org/photo_wk/006.htm',
  },
  thepotteries_photo_wk_042: {
    id: 'thepotteries_photo_wk_042',
    label: 'ThePotteries.org — Potteries Loop Line and Hanley railway heritage (photo_wk/042.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 042',
    url: 'https://www.thepotteries.org/photo_wk/042.htm',
  },
  thepotteries_photo_wk_088: {
    id: 'thepotteries_photo_wk_088',
    label: 'ThePotteries.org — Joiners Square and Leek Road corridor (photo_wk/088.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 088',
    url: 'https://www.thepotteries.org/photo_wk/088.htm',
  },
  thepotteries_photo_wk_112: {
    id: 'thepotteries_photo_wk_112',
    label: 'ThePotteries.org — Milton and Caldon Canal corridor (photo_wk/112.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 112',
    url: 'https://www.thepotteries.org/photo_wk/112.htm',
  },
  thepotteries_photo_wk_145: {
    id: 'thepotteries_photo_wk_145',
    label: 'ThePotteries.org — Bucknall and Abbey Hulton corridor view (photo_wk/145.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 145',
    url: 'https://www.thepotteries.org/photo_wk/145.htm',
  },
  thepotteries_photo_wk_168: {
    id: 'thepotteries_photo_wk_168',
    label: 'ThePotteries.org — Hanley Park and Cauldon Place canal corridor (photo_wk/168.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 168',
    url: 'https://www.thepotteries.org/photo_wk/168.htm',
  },
  thepotteries_photo_wk_199: {
    id: 'thepotteries_photo_wk_199',
    label: 'ThePotteries.org — Northwood and Birches Head corridor view (photo_wk/199.htm)',
    repository: 'ThePotteries.org (Steven Birks Local History Archive)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org Photo of the Week 199',
    url: 'https://www.thepotteries.org/photo_wk/199.htm',
  },

  // =========================================================================
  // Wave 53 — Bundle 5: Wikimedia Commons & Geograph Pre-2000 & Tier-B Landmarks
  // =========================================================================
  property_956_rightmove_sold: {
    id: 'property_956_rightmove_sold',
    label:
      'Rightmove Sold House Prices — 956 Leek Road, Bucknall, ST1 6AT (southern terrace bay near 962 Leek Road)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (956 Leek Road, 6860451d)',
    url: 'https://www.rightmove.co.uk/house-prices/details/6860451d-f615-4e09-9bb2-3a567d448d18',
  },
  property_1018_rightmove_sold: {
    id: 'property_1018_rightmove_sold',
    label:
      'Rightmove Sold House Prices — 1018 Leek Road, Bucknall, ST1 6AT (northernmost bay of 41-bay Trent Terrace)',
    repository: 'Rightmove Sold House Prices Archive',
    sourceTier: 'secondary',
    archiveRef: 'Rightmove ST1 6AT (1018 Leek Road, 1da3191a)',
    url: 'https://www.rightmove.co.uk/house-prices/details/1da3191a-4764-459c-8436-0c112146df3b',
  },
  leicester_kellys_1904_staffs_p813: {
    id: 'leicester_kellys_1904_staffs_p813',
    label:
      'Kelly’s Directory of Staffordshire (1904), p. 813 (PUB 813) — Bowling Green Inn, High Street, Bucknall (University of Leicester Special Collections)',
    repository: 'University of Leicester Special Collections (Historical Directories)',
    sourceTier: 'primary',
    archiveRef: 'p16445coll4/id/128038 · Printed p. 813 (PUB 813; digital scan p. 835)',
    url: 'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/128038',
    accessNote:
      'Visually verified verbatim entry in Kelly’s Directory of Staffordshire (1904), printed p. 813 (PUB 813; digital scan p. 835): "Bowling Green inn, T. Painter, High st. Bucknall, Stoke". Provenance guardrail: while this Edwardian Kelly’s entry places a Bowling Green Inn on High Street, Bucknall, continuity of premises or licensees with the 1851 Bowling-green kept by John Johnson (White’s 1851 Directory, pasttrack_21375_whites_1851) and the 1788–1856 SRO deeds (D3272/5/20/2/2-35) remains to be confirmed via intervening directories, licensing registers, and historic OS maps.',
  },
  leicester_kellys_1912_staffs_p877: {
    id: 'leicester_kellys_1912_staffs_p877',
    label:
      'Kelly’s Directory of Staffordshire (1912), p. 877 (PUB 877) — Bowling Green Inn, High Street, Bucknall (University of Leicester Special Collections)',
    repository: 'University of Leicester Special Collections (Historical Directories)',
    sourceTier: 'primary',
    archiveRef:
      'p16445coll4/id/81596 · Printed p. 877 (PUB 877; digital scan p. 882; lacks title page & preface)',
    url: 'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/81596',
    accessNote:
      'Visually verified verbatim entry in Kelly’s Directory of Staffordshire (1912), printed p. 877 (PUB 877; digital scan p. 882; lacks title page and preface): "Bowling Green inn, Jn. Baskeyfield, High st. Bucknall, Stoke". Provenance guardrail: while this Edwardian Kelly’s entry places a Bowling Green Inn on High Street, Bucknall, continuity of premises or licensees with the 1851 Bowling-green kept by John Johnson (White’s 1851 Directory, pasttrack_21375_whites_1851) and the 1788–1856 SRO deeds (D3272/5/20/2/2-35) remains to be confirmed via intervening directories, licensing registers, and historic OS maps.',
  },
  leicester_kellys_1896_staffs_p774: {
    id: 'leicester_kellys_1896_staffs_p774',
    label:
      'Kelly’s Directory of Staffordshire (1896, 13th edition), p. 774 (PUB 774) — Red Lion, High Street, Bucknall (University of Leicester Special Collections)',
    repository: 'University of Leicester Special Collections (Historical Directories)',
    sourceTier: 'primary',
    archiveRef: 'p16445coll4/id/370781 · Printed p. 774 (PUB 774; digital scan p. 795)',
    url: 'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/370781',
    accessNote:
      'Visually verified verbatim entry under PUBLIC HOUSES—continued. in Kelly’s Directory of Staffordshire (1896, 13th edition), printed p. 774 (PUB 774; digital scan p. 795): "Red Lion, Alfred Evans, High street, Bucknall, Stoke". Provenance guardrail: premises continuity with the 1851 Red Lion (William Austin, White’s 1851 Directory, pasttrack_21375_whites_1851) and the later 266 Ruxley Road building remains unproved pending intervening directories, licensing registers, and historic OS maps.',
  },
  leicester_post_office_1850_staffs_p320: {
    id: 'leicester_post_office_1850_staffs_p320',
    label:
      'Post Office Directory of Birmingham, with Staffordshire and Worcestershire (1850, W. Kelly & Co.), p. 320 — Bucknall Inns, Beer Retailers & Trades (University of Leicester Special Collections)',
    repository: 'University of Leicester Special Collections (Historical Directories)',
    sourceTier: 'primary',
    archiveRef: 'p16445coll4/id/369608 · Printed p. 320',
    url: 'https://leicester.contentdm.oclc.org/digital/collection/p16445coll4/id/369608',
    accessNote:
      '1850 Post Office Directory (W. Kelly & Co.), predating White’s 1851 Directory by one year. Verified Bucknall entries on printed p. 320: "Johnson John, \'Bowling Green,\' Bucknall", "Forrister Thomas, \'Dog & Partridge,\' Bucknall", "Edwards William, beer retailer, Bucknall", "Holdcraft James, beer retailer, Bucknall", "Ridge William, beer retailer, Bucknall", "Leese Abraham, wheelwright, Bucknall", and "Moreton John, blacksmith, Bucknall" (plus nearby "Latham George, farmer, Botslow" and "Martin John, farmer, Eaves").',
  },
  // Wave 58 — 5 Wikimedia Commons Geograph views (Then & Now)
  esri_world_imagery_corridor: {
    id: 'esri_world_imagery_corridor',
    label:
      'Esri World Imagery — Orthographic Stitched Satellite Corridor Plate (SJ 898 477, EPSG:3857)',
    repository: 'Esri / Maxar / Earthstar Geographics',
    sourceTier: 'official',
    archiveRef: 'Esri World Imagery z16 5x4 corridor mosaic',
    url: 'https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9',
  },
  ea_lidar_dtm_1m_hillshade: {
    id: 'ea_lidar_dtm_1m_hillshade',
    label:
      'Environment Agency — LIDAR Composite Digital Terrain Model (DTM) 1m Hillshade WMS (OGL v3.0)',
    repository: 'Environment Agency (DEFRA Data Services Platform)',
    sourceTier: 'official',
    archiveRef: 'EA Lidar_Composite_Hillshade_DTM_1m (WMS 1.3.0, OGL v3.0)',
    url: 'https://environment.data.gov.uk/spatialdata/lidar-composite-digital-terrain-model-dtm-1m/wms',
  },
  // Wave 58 — Remaining TNA/SRO plans & standalone OS 25-inch / National Grid records
  yhl_po_pb_3_plan1846_s73: {
    id: 'yhl_po_pb_3_plan1846_s73',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1846/S73 (1846 — South Union or Manchester Potteries and London Railway Deposited Plan & Book of Reference)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1846/S73 (7cb23d2e-3fad-489e-aeea-69dbc9489737)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7cb23d2e-3fad-489e-aeea-69dbc9489737',
    accessNote:
      'Offline deposited plans, sections (/1) and book of reference (/2) for the 1846 South Union or Manchester, Potteries and London Railway scheme.',
  },
  yhl_po_pb_3_plan1852to1853_s14: {
    id: 'yhl_po_pb_3_plan1852to1853_s14',
    label:
      'Parliamentary Archives YHL/PO/PB/3/plan1852to1853/S14 (1852–1853 — Staffordshire Potteries Water Works Deposited Plan)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PB/3/plan1852to1853/S14 (6b089ece-dbfa-42fd-9292-0b33f156a4d2)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/6b089ece-dbfa-42fd-9292-0b33f156a4d2',
    accessNote:
      'Offline 1852–1853 Parliamentary Archives deposited plan for the Staffordshire Potteries Water Works serving the Hanley–Bucknall corridor.',
  },
  sca_sd4842_42_37: {
    id: 'sca_sd4842_42_37',
    label:
      'Stoke-on-Trent City Archives SD4842/42/37 (24 June 1862 — Conveyance of Plot of Land at Bucknall with Inset Plan, Tomlinson to Adams)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/42/37 (211770e7-5f5e-4404-a089-4aea023bf479)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/211770e7-5f5e-4404-a089-4aea023bf479',
    accessNote:
      'Offline 24 June 1862 conveyance (devisees of John Tomlinson to Thomas Adams) of a plot of land at Bucknall with inset plan held at Stoke-on-Trent City Archives.',
  },
  mace_1937_carnival_queens_1937: {
    id: 'mace_1937_carnival_queens_1937',
    label:
      'Carnival of the Queens 1937 (1937, Hanley Park) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: carnival-queens-1937',
    url: 'https://www.macearchive.org/films/carnival-queens-1937',
  },
  mace_1960_six_towns: {
    id: 'mace_1960_six_towns',
    label:
      'The Six Towns (1960, Stoke-on-Trent / Hanley Park / Fenton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: six-towns',
    url: 'https://www.macearchive.org/films/six-towns',
  },
  mace_1972_theres_diamonds_under_dirt: {
    id: 'mace_1972_theres_diamonds_under_dirt',
    label:
      "There's Diamonds Under Dirt (1972, Hanley Park / Stoke-on-Trent) — archival film still from MACE Archive",
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: theres-diamonds-under-dirt',
    url: 'https://www.macearchive.org/films/theres-diamonds-under-dirt',
  },
  mace_1929_twyfords_limited: {
    id: 'mace_1929_twyfords_limited',
    label: 'Twyfords Limited (1929, Etruria) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: twyfords-limited',
    url: 'https://www.macearchive.org/films/twyfords-limited',
  },
  mace_1926_city_stoke_trent_activities_corporation: {
    id: 'mace_1926_city_stoke_trent_activities_corporation',
    label:
      'City of Stoke on Trent: The Activities of the Corporation (1926, Stoke-on-Trent / Etruria) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: city-stoke-trent-activities-corporation',
    url: 'https://www.macearchive.org/films/city-stoke-trent-activities-corporation',
  },
  mace_1985_potteries_part_one: {
    id: 'mace_1985_potteries_part_one',
    label:
      'The Potteries [Part One] (1985, Stoke-on-Trent / Fenton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: potteries-part-one',
    url: 'https://www.macearchive.org/films/potteries-part-one',
  },
  mace_1978_left_right_and_centre_22051978_steel_industry: {
    id: 'mace_1978_left_right_and_centre_22051978_steel_industry',
    label:
      'Left Right and Centre: 22.05.1978: Steel Industry (1978, Shelton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: left-right-and-centre-22051978-steel-industry',
    url: 'https://www.macearchive.org/films/left-right-and-centre-22051978-steel-industry',
  },
  mace_1985_potteries_trims: {
    id: 'mace_1985_potteries_trims',
    label:
      'The Potteries Trims (1985, Stoke-on-Trent / Shelton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: potteries-trims',
    url: 'https://www.macearchive.org/films/potteries-trims',
  },
  bfi_1913_royal_tour_through_the_potteries_1913: {
    id: 'bfi_1913_royal_tour_through_the_potteries_1913',
    label:
      'Royal Tour Through the Potteries (1913) — archival pre-1960 Potteries film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-royal-tour-through-the-potteries-1913-online',
    url: 'https://player.bfi.org.uk/free/film/watch-royal-tour-through-the-potteries-1913-online',
  },
  bfi_1947_the_hands_of_the_potter_1947: {
    id: 'bfi_1947_the_hands_of_the_potter_1947',
    label: 'The Hands of the Potter (1947) — archival pre-1960 Potteries film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-the-hands-of-the-potter-1947-online',
    url: 'https://player.bfi.org.uk/free/film/watch-the-hands-of-the-potter-1947-online',
  },
  bfi_1947_five_towns_1947: {
    id: 'bfi_1947_five_towns_1947',
    label: 'Five Towns (1947) — archival pre-1960 Potteries film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-five-towns-1947-online',
    url: 'https://player.bfi.org.uk/free/film/watch-five-towns-1947-online',
  },
  smg_co8184722: {
    id: 'smg_co8184722',
    label:
      'Collection — Science Museum Group / National Railway Museum (SMG 1995-7850/1 (co8184722))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1995-7850/1 (co8184722)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8184722',
  },
  smg_co469893: {
    id: 'smg_co469893',
    label:
      'Collection — Science Museum Group / National Railway Museum (SMG 1998-11327 (co469893))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1998-11327 (co469893)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co469893',
  },
  smg_co217690: {
    id: 'smg_co217690',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1986-7925 (co217690))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1986-7925 (co217690)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co217690',
  },
  smg_co217732: {
    id: 'smg_co217732',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1987-8051 (co217732))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1987-8051 (co217732)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co217732',
  },
  smg_co209569: {
    id: 'smg_co209569',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1994-8776 (co209569))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1994-8776 (co209569)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co209569',
  },
  smg_co209568: {
    id: 'smg_co209568',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1994-8775 (co209568))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1994-8775 (co209568)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co209568',
  },
  smg_co8597047: {
    id: 'smg_co8597047',
    label:
      'Collection — Science Museum Group / National Railway Museum (SMG Y1966.24.1.12 (co8597047))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG Y1966.24.1.12 (co8597047)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8597047',
  },
  smg_co439359: {
    id: 'smg_co439359',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1998-7756 (co439359))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1998-7756 (co439359)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co439359',
  },
  smg_co211529: {
    id: 'smg_co211529',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1975-8036 (co211529))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1975-8036 (co211529)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co211529',
  },
  smg_co211736: {
    id: 'smg_co211736',
    label: 'Collection — Science Museum Group / National Railway Museum (SMG 1977-5516 (co211736))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1977-5516 (co211736)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co211736',
  },
  smg_co409303: {
    id: 'smg_co409303',
    label:
      'Collection — Science Museum Group / National Railway Museum (SMG 1996-204 Pt25 (co409303))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1996-204 Pt25 (co409303)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co409303',
  },
  smg_co8064464: {
    id: 'smg_co8064464',
    label:
      'Collection — Science Museum Group / National Railway Museum (SMG 2005-7571 (co8064464))',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 2005-7571 (co8064464)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8064464',
  },
  rail_online_p706633385: {
    id: 'rail_online_p706633385',
    label: 'NSR 114 at Stoke (1916) — Rail-Online Photographic Archive (p706633385)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p706633385',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p706633385-4.jpg',
  },
  rail_online_p865839988: {
    id: 'rail_online_p865839988',
    label: 'NSR 45 (view 1) at Stoke (c.1923) — Rail-Online Photographic Archive (p865839988)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p865839988',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p865839988-4.jpg',
  },
  rail_online_p544600281: {
    id: 'rail_online_p544600281',
    label: 'Locomotive 1953 at Stoke (c.1930s) — Rail-Online Photographic Archive (p544600281)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p544600281',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p544600281-4.jpg',
  },
  rail_online_p717083720: {
    id: 'rail_online_p717083720',
    label:
      'Locomotive 108 at Stoke shed (May 1936) — Rail-Online Photographic Archive (p717083720)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p717083720',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p717083720-4.jpg',
  },
  rail_online_p1445437064: {
    id: 'rail_online_p1445437064',
    label: 'LMS 6254 at Stoke (1946) — Rail-Online Photographic Archive (p1445437064)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1445437064',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1445437064-4.jpg',
  },
  rail_online_p1820540154: {
    id: 'rail_online_p1820540154',
    label: 'BR 47599 at Stoke (c.1948) — Rail-Online Photographic Archive (p1820540154)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1820540154',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1820540154-4.jpg',
  },
  rail_online_p2130280001: {
    id: 'rail_online_p2130280001',
    label:
      'BR 44874 at Stoke Roundhouse (27 March 1949) — Rail-Online Photographic Archive (p2130280001)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2130280001',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p2130280001-4.jpg',
  },
  rail_online_p199219995: {
    id: 'rail_online_p199219995',
    label:
      'BR 44751 (view 1) at Stoke (27 March 1949) — Rail-Online Photographic Archive (p199219995)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p199219995',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p199219995-4.jpg',
  },
  rail_online_p3899406255: {
    id: 'rail_online_p3899406255',
    label:
      'BR 44751 (view 2) at Stoke (27 March 1949) — Rail-Online Photographic Archive (p3899406255)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p3899406255',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p3899406255-4.jpg',
  },
  rail_online_p947212632: {
    id: 'rail_online_p947212632',
    label: 'BR 58389 at Stoke (1949) — Rail-Online Photographic Archive (p947212632)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p947212632',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p947212632-4.jpg',
  },
  rail_online_p1075563374: {
    id: 'rail_online_p1075563374',
    label: 'BR 42593 at Stoke 5D shed (c.1950s) — Rail-Online Photographic Archive (p1075563374)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1075563374',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1075563374-4.jpg',
  },
  rail_online_p892886692: {
    id: 'rail_online_p892886692',
    label: 'BR 42665 at Stoke Roundhouse (c.1950s) — Rail-Online Photographic Archive (p892886692)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p892886692',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p892886692-4.jpg',
  },
  rail_online_p1759226314: {
    id: 'rail_online_p1759226314',
    label: 'BR 90322 at Stoke (c.1950s) — Rail-Online Photographic Archive (p1759226314)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1759226314',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1759226314-4.jpg',
  },
  rail_online_p187207388: {
    id: 'rail_online_p187207388',
    label: 'BR 75010 at Stoke (3 September 1955) — Rail-Online Photographic Archive (p187207388)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p187207388',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p187207388-4.jpg',
  },
  rail_online_p1732105364: {
    id: 'rail_online_p1732105364',
    label: 'BR 42939 at Stoke (31 May 1958) — Rail-Online Photographic Archive (p1732105364)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1732105364',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1732105364-4.jpg',
  },
  rail_online_p2350653808: {
    id: 'rail_online_p2350653808',
    label: 'BR 42323 at Stoke (15 March 1959) — Rail-Online Photographic Archive (p2350653808)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2350653808',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p2350653808-4.jpg',
  },
  rail_online_p180629928: {
    id: 'rail_online_p180629928',
    label: 'BR 44271 at Stoke (1959) — Rail-Online Photographic Archive (p180629928)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p180629928',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p180629928-4.jpg',
  },
  rail_online_p762596048: {
    id: 'rail_online_p762596048',
    label:
      'BR Class 24 D5081 at Stoke Station (May 1960) — Rail-Online Photographic Archive (p762596048)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p762596048',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p762596048-4.jpg',
  },
  rail_online_p1698369849: {
    id: 'rail_online_p1698369849',
    label: 'BR 42854 at Stoke (1961) — Rail-Online Photographic Archive (p1698369849)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1698369849',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1698369849-4.jpg',
  },
  rail_online_p1107860834: {
    id: 'rail_online_p1107860834',
    label: 'BR 42965 at Stoke (1962) — Rail-Online Photographic Archive (p1107860834)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1107860834',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1107860834-4.jpg',
  },
  rail_online_p121154880: {
    id: 'rail_online_p121154880',
    label: 'BR 44307 at Stoke (7 April 1963) — Rail-Online Photographic Archive (p121154880)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p121154880',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p121154880-4.jpg',
  },
  rail_online_p810772369: {
    id: 'rail_online_p810772369',
    label: 'BR 45350 at Stoke (7 April 1963) — Rail-Online Photographic Archive (p810772369)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p810772369',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p810772369-4.jpg',
  },
  rail_online_p993276398: {
    id: 'rail_online_p993276398',
    label: 'BR 46508 at Stoke (7 April 1963) — Rail-Online Photographic Archive (p993276398)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p993276398',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p993276398-4.jpg',
  },
  rail_online_p968612222: {
    id: 'rail_online_p968612222',
    label: 'BR 45352 at Stoke (7 April 1963) — Rail-Online Photographic Archive (p968612222)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p968612222',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p968612222-4.jpg',
  },
  rail_online_p886578177: {
    id: 'rail_online_p886578177',
    label: 'BR 48423 at Stoke (7 April 1963) — Rail-Online Photographic Archive (p886578177)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p886578177',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p886578177-4.jpg',
  },
  rail_online_p2957216762: {
    id: 'rail_online_p2957216762',
    label:
      'BR Class 40 D255 at Stoke (21 April 1963) — Rail-Online Photographic Archive (p2957216762)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2957216762',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p2957216762-4.jpg',
  },
  rail_online_p3932895523: {
    id: 'rail_online_p3932895523',
    label: 'BR 45276 & 45350 at Stoke (c.1964) — Rail-Online Photographic Archive (p3932895523)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p3932895523',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p3932895523-4.jpg',
  },
  rail_online_p1016043807: {
    id: 'rail_online_p1016043807',
    label: 'BR 75035 at Stoke (26 September 1965) — Rail-Online Photographic Archive (p1016043807)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1016043807',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1016043807-4.jpg',
  },
  rail_online_p1412007696: {
    id: 'rail_online_p1412007696',
    label: 'BR 48220 at Stoke (1 August 1966) — Rail-Online Photographic Archive (p1412007696)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1412007696',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1412007696-4.jpg',
  },
  rail_online_p1817126352: {
    id: 'rail_online_p1817126352',
    label: 'BR 41204 at Stoke (29 October 1966) — Rail-Online Photographic Archive (p1817126352)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1817126352',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1817126352-4.jpg',
  },
  rail_online_p1232235010: {
    id: 'rail_online_p1232235010',
    label: 'BR 45302 at Stoke (28 March 1967) — Rail-Online Photographic Archive (p1232235010)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1232235010',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1232235010-4.jpg',
  },
  rail_online_p1232231386: {
    id: 'rail_online_p1232231386',
    label: 'BR 44682 at Stoke (28 March 1967) — Rail-Online Photographic Archive (p1232231386)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1232231386',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1232231386-4.jpg',
  },
  rail_online_p497871937: {
    id: 'rail_online_p497871937',
    label: 'BR 75046 at Cockshute (29 June 1967) — Rail-Online Photographic Archive (p497871937)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p497871937',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p497871937-4.jpg',
  },
  rail_online_p672367827: {
    id: 'rail_online_p672367827',
    label: 'BR 43112 at Stoke (1967) — Rail-Online Photographic Archive (p672367827)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p672367827',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p672367827-4.jpg',
  },
  rail_online_p1160539665: {
    id: 'rail_online_p1160539665',
    label: 'BR 75047 at Stoke (1967) — Rail-Online Photographic Archive (p1160539665)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1160539665',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1160539665-4.jpg',
  },
  rail_online_p716249663: {
    id: 'rail_online_p716249663',
    label: 'BR 48131 at Stoke (1967) — Rail-Online Photographic Archive (p716249663)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p716249663',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p716249663-4.jpg',
  },
  rail_online_p1011527482: {
    id: 'rail_online_p1011527482',
    label: 'BR 43001 at Stoke (1967) — Rail-Online Photographic Archive (p1011527482)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1011527482',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1011527482-4.jpg',
  },
  rail_online_p2027022052: {
    id: 'rail_online_p2027022052',
    label:
      'GWR Castle 5050 at Cockshute (23 September 1973) — Rail-Online Photographic Archive (p2027022052)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2027022052',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p2027022052-4.jpg',
  },
  potteries_church_hanley_northwood_view: {
    id: 'potteries_church_hanley_northwood_view',
    label:
      'northwood view — ThePotteries.org local history archive (church/hanley/holy_trinity.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org church/hanley/northwood_view.jpg',
    url: 'https://www.thepotteries.org/church/hanley/holy_trinity.htm',
  },
  potteries_walks_abbey_hulton_abbey_remains1: {
    id: 'potteries_walks_abbey_hulton_abbey_remains1',
    label:
      'walks abbey hulton abbey remains1 — ThePotteries.org local history archive (city_limits/010.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/abbey_hulton/abbey_remains1.jpg',
    url: 'https://www.thepotteries.org/city_limits/010.htm',
  },
  potteries_city_limits_pics_012_noth_hotel: {
    id: 'potteries_city_limits_pics_012_noth_hotel',
    label: '012 noth hotel — ThePotteries.org local history archive (city_limits/012.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org city_limits/pics/012_noth_hotel.jpg',
    url: 'https://www.thepotteries.org/city_limits/012.htm',
  },
  potteries_maps_yates_abbey: {
    id: 'potteries_maps_yates_abbey',
    label: 'maps yates abbey — ThePotteries.org local history archive (maps/)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org maps/yates/abbey.jpg',
    url: 'https://www.thepotteries.org/maps/index.htm',
  },
  potteries_maps_yates_werrington: {
    id: 'potteries_maps_yates_werrington',
    label:
      'William Yates 1775 map extract (Werrington & eastern Bucknall corridor) — ThePotteries.org local history archive',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org maps/yates/werrington.jpg',
    url: 'https://www.thepotteries.org/maps/index.htm#yates-werrington',
  },
  potteries_photo_wk_2010_sids_bott_sid: {
    id: 'potteries_photo_wk_2010_sids_bott_sid',
    label: '2010 sids bott sid — ThePotteries.org local history archive (photo_wk/136.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/2010/sids/bott_sid.jpg',
    url: 'https://www.thepotteries.org/photo_wk/136.htm',
  },
  potteries_districts_abbey_hulton_map_1940_abbey_road: {
    id: 'potteries_districts_abbey_hulton_map_1940_abbey_road',
    label:
      'districts abbey hulton Map 1940 Abbey Road — ThePotteries.org local history archive (streets/abbey_hulton/Abbey_Road.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org districts/abbey_hulton/Map_1940_Abbey_Road.jpg',
    url: 'https://www.thepotteries.org/streets/abbey_hulton/Abbey_Road.htm',
  },
  potteries_districts_abbey_hulton_map_ng_1967_2: {
    id: 'potteries_districts_abbey_hulton_map_ng_1967_2',
    label:
      '1967 Ordnance Survey National Grid map extract (Abbey Road, Abbey Hulton) — ThePotteries.org local history archive',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org districts/abbey_hulton/Map_NG_1967_2.jpg',
    url: 'https://www.thepotteries.org/streets/abbey_hulton/Abbey_Road.htm#ng-1967',
  },
  potteries_streets_abbey_hulton_leek_rd_coop_oct02: {
    id: 'potteries_streets_abbey_hulton_leek_rd_coop_oct02',
    label:
      'coop oct02 — ThePotteries.org local history archive (streets/abbey_hulton/leek_rd/index.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org streets/abbey_hulton/leek_rd/coop_oct02.jpg',
    url: 'https://www.thepotteries.org/streets/abbey_hulton/leek_rd/index.htm',
  },
  potteries_streets_hanley_cardwell_st_houses: {
    id: 'potteries_streets_hanley_cardwell_st_houses',
    label: 'houses — ThePotteries.org local history archive (streets/hanley/cardwell_st/index.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org streets/hanley/cardwell_st/houses.jpg',
    url: 'https://www.thepotteries.org/streets/hanley/cardwell_st/index.htm',
  },
  potteries_inns_hanley_cat_inn2: {
    id: 'potteries_inns_hanley_cat_inn2',
    label:
      'inns hanley cat inn2 — ThePotteries.org local history archive (streets/hanley/keelings_rd/2.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org inns/hanley/cat_inn2.jpg',
    url: 'https://www.thepotteries.org/streets/hanley/keelings_rd/2.htm',
  },
  potteries_church_hanley_trinity_meth: {
    id: 'potteries_church_hanley_trinity_meth',
    label:
      'church hanley trinity meth — ThePotteries.org local history archive (streets/hanley/keelings_rd/3.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org church/hanley/trinity_meth.jpg',
    url: 'https://www.thepotteries.org/streets/hanley/keelings_rd/3.htm',
  },
  potteries_schools_hanley_grove: {
    id: 'potteries_schools_hanley_grove',
    label:
      'schools hanley grove — ThePotteries.org local history archive (streets/hanley/keelings_rd/index.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org schools/hanley/grove.jpg',
    url: 'https://www.thepotteries.org/streets/hanley/keelings_rd/index.htm',
  },
  potteries_photos_northwood_vincent_st_parade: {
    id: 'potteries_photos_northwood_vincent_st_parade',
    label:
      'photos northwood vincent st parade — ThePotteries.org local history archive (streets/hanley/vincent_st/index.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photos/northwood/vincent_st_parade.jpg',
    url: 'https://www.thepotteries.org/streets/hanley/vincent_st/index.htm',
  },
  potteries_listed_st_peters_ruins_arches: {
    id: 'potteries_listed_st_peters_ruins_arches',
    label:
      'listed st peters ruins arches — ThePotteries.org local history archive (walks/11_abbey_rushton.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org listed/st_peters/ruins_arches.jpg',
    url: 'https://www.thepotteries.org/walks/11_abbey_rushton.htm',
  },
  potteries_walks_abbey_hulton_1577_map: {
    id: 'potteries_walks_abbey_hulton_1577_map',
    label:
      'Christopher Saxton 1577 Staffordshire map extract (Abbey Hulton & Bucknall) — ThePotteries.org local history archive',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/abbey_hulton/1577_map.jpg',
    url: 'https://www.thepotteries.org/walks/11_abbey_rushton.htm#saxton-1577',
  },
  potteries_walks_ash_hall_ash_hall_front: {
    id: 'potteries_walks_ash_hall_ash_hall_front',
    label: 'ash hall front — ThePotteries.org local history archive (walks/5_bridle_path.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/ash_hall_front.jpg',
    url: 'https://www.thepotteries.org/walks/5_bridle_path.htm',
  },
  potteries_walks_ash_hall_lodge: {
    id: 'potteries_walks_ash_hall_lodge',
    label: 'lodge — ThePotteries.org local history archive (walks/ash_hall/1.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/lodge.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/1.htm',
  },
  potteries_walks_ash_hall_salters_hse: {
    id: 'potteries_walks_ash_hall_salters_hse',
    label: 'salters hse — ThePotteries.org local history archive (walks/ash_hall/10.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/salters_hse.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/10.htm',
  },
  potteries_walks_ash_hall_ash_bank_hotel: {
    id: 'potteries_walks_ash_hall_ash_bank_hotel',
    label: 'ash bank hotel — ThePotteries.org local history archive (walks/ash_hall/2.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/ash_bank_hotel.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/2.htm',
  },
  potteries_walks_ash_hall_bridle_house: {
    id: 'potteries_walks_ash_hall_bridle_house',
    label: 'bridle house — ThePotteries.org local history archive (walks/ash_hall/4.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/bridle_house.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/4.htm',
  },
  potteries_walks_ash_hall_bridle_path: {
    id: 'potteries_walks_ash_hall_bridle_path',
    label: 'bridle path — ThePotteries.org local history archive (walks/ash_hall/5.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/bridle_path.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/5.htm',
  },
  potteries_walks_ash_hall_bridge: {
    id: 'potteries_walks_ash_hall_bridge',
    label: 'bridge — ThePotteries.org local history archive (walks/ash_hall/6.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/bridge.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/6.htm',
  },
  potteries_walks_ash_hall_little_ash_farm: {
    id: 'potteries_walks_ash_hall_little_ash_farm',
    label: 'little ash farm — ThePotteries.org local history archive (walks/ash_hall/7.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/little_ash_farm.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/7.htm',
  },
  potteries_walks_ash_hall_big_ash_farm: {
    id: 'potteries_walks_ash_hall_big_ash_farm',
    label: 'big ash farm — ThePotteries.org local history archive (walks/ash_hall/8.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/big_ash_farm.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/8.htm',
  },
  potteries_walks_ash_hall_metal_farm1: {
    id: 'potteries_walks_ash_hall_metal_farm1',
    label: 'metal farm1 — ThePotteries.org local history archive (walks/ash_hall/9.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org walks/ash_hall/metal_farm1.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/9.htm',
  },
  potteries_church_bucknall_side: {
    id: 'potteries_church_bucknall_side',
    label: 'church bucknall side — ThePotteries.org local history archive (walks/ash_hall/c.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org church/bucknall/side.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/c.htm',
  },
  potteries_parks_northwood_hall_fields: {
    id: 'potteries_parks_northwood_hall_fields',
    label:
      'parks northwood hall fields — ThePotteries.org local history archive (walks/lost_roads/27_northwood_park.htm)',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org parks/northwood/hall_fields.jpg',
    url: 'https://www.thepotteries.org/walks/lost_roads/27_northwood_park.htm',
  },
  flickr_8235991210: {
    id: 'flickr_8235991210',
    label:
      'Potteries Loop Line track lifting (1977) — archival photograph by Renown (Flickr 8235991210)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 8235991210',
    url: 'https://www.flickr.com/photos/22455491@N02/8235991210/',
  },
  flickr_2987898748: {
    id: 'flickr_2987898748',
    label:
      'Smoky departure (PMT bus) (July 1978) — archival photograph by Renown (Flickr 2987898748)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2987898748',
    url: 'https://www.flickr.com/photos/22455491@N02/2987898748/',
  },
  flickr_5352361398: {
    id: 'flickr_5352361398',
    label:
      'Hanley Caldon Canal (2009) — archival photograph by Ken_Davis_Archive (Flickr 5352361398)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5352361398',
    url: 'https://www.flickr.com/photos/ken_davis_archive/5352361398/',
  },
  flickr_34277940934: {
    id: 'flickr_34277940934',
    label:
      'Disused rails over Leek Road, Milton (2017) — archival photograph by Simon C-S (Flickr 34277940934)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 34277940934',
    url: 'https://www.flickr.com/photos/149450236@N06/34277940934/',
  },
  flickr_52574491223: {
    id: 'flickr_52574491223',
    label: 'Hanley Station site (2022) — archival photograph by dgh2222 (Flickr 52574491223)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 52574491223',
    url: 'https://www.flickr.com/photos/124087962@N08/52574491223/',
  },
  flickr_5867696824: {
    id: 'flickr_5867696824',
    label:
      'Abbey Hulton Crossing (view 1) (2011) — archival photograph by 60836 (Flickr 5867696824)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5867696824',
    url: 'https://www.flickr.com/photos/51912667@N05/5867696824/',
  },
  flickr_5867697466: {
    id: 'flickr_5867697466',
    label:
      'Abbey Hulton Crossing (view 2) (2011) — archival photograph by 60836 (Flickr 5867697466)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5867697466',
    url: 'https://www.flickr.com/photos/51912667@N05/5867697466/',
  },
  flickr_29940333935: {
    id: 'flickr_29940333935',
    label:
      'Bucknall Hospital (view 1) (2016) — archival photograph by Raven Photography by Jenna Goodwin (Flickr 29940333935)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 29940333935',
    url: 'https://www.flickr.com/photos/ravenphotography2012/29940333935/',
  },
  flickr_29857441901: {
    id: 'flickr_29857441901',
    label:
      'Bucknall Hospital (view 2) (2016) — archival photograph by Raven Photography by Jenna Goodwin (Flickr 29857441901)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 29857441901',
    url: 'https://www.flickr.com/photos/ravenphotography2012/29857441901/',
  },
  flickr_2318879798: {
    id: 'flickr_2318879798',
    label: 'Hulton Abbey ruins (view 1) (2008) — archival photograph by efsb (Flickr 2318879798)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2318879798',
    url: 'https://www.flickr.com/photos/efsb/2318879798/',
  },
  flickr_2318070141: {
    id: 'flickr_2318070141',
    label: 'Hulton Abbey ruins (view 2) (2008) — archival photograph by efsb (Flickr 2318070141)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2318070141',
    url: 'https://www.flickr.com/photos/efsb/2318070141/',
  },
  flickr_34226948790: {
    id: 'flickr_34226948790',
    label:
      'Hulton Abbey floor and grave at PMAG (2017) — archival photograph by christian gittings (Flickr 34226948790)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 34226948790',
    url: 'https://www.flickr.com/photos/cgittings/34226948790/',
  },
  flickr_53727156562: {
    id: 'flickr_53727156562',
    label:
      'Birches Head Bridge 15, Caldon Canal (2024) — archival photograph by Dave Simmonds (Flickr 53727156562)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 53727156562',
    url: 'https://www.flickr.com/photos/davidsimmonds/53727156562/',
  },
  flickr_5369969946: {
    id: 'flickr_5369969946',
    label:
      'Bucknall New Road concrete steps (2011) — archival photograph by Martyn Wright (Flickr 5369969946)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5369969946',
    url: 'https://www.flickr.com/photos/martyn404/5369969946/',
  },
  flickr_15609101395: {
    id: 'flickr_15609101395',
    label:
      'Narrowboat Charlton passing through Milton (2014) — archival photograph by NB Brian (Flickr 15609101395)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 15609101395',
    url: 'https://www.flickr.com/photos/canalman/15609101395/',
  },
  flickr_29673170337: {
    id: 'flickr_29673170337',
    label: 'The Foxley, Milton (2018) — archival photograph by Kev Gregory (Flickr 29673170337)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 29673170337',
    url: 'https://www.flickr.com/photos/kev_gregory_general/29673170337/',
  },
  flickr_31723912040: {
    id: 'flickr_31723912040',
    label:
      'The Foxley Inn, Milton (2017) — archival photograph by Have Cam Will Travel (Flickr 31723912040)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 31723912040',
    url: 'https://www.flickr.com/photos/tamla14/31723912040/',
  },
  flickr_40336416705: {
    id: 'flickr_40336416705',
    label:
      'Milton Princess on Caldon Canal (April 1982) — archival photograph by Starcrossjim (Flickr 40336416705)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 40336416705',
    url: 'https://www.flickr.com/photos/77045446@N08/40336416705/',
  },
  flickr_38107148962: {
    id: 'flickr_38107148962',
    label: 'Hanley Park (2016) — archival photograph by rickmassey1 (Flickr 38107148962)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 38107148962',
    url: 'https://www.flickr.com/photos/146295563@N08/38107148962/',
  },
  flickr_8061494003: {
    id: 'flickr_8061494003',
    label: 'Hanley Park (2012) — archival photograph by nOrman sOLe (Flickr 8061494003)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 8061494003',
    url: 'https://www.flickr.com/photos/stokephotographer/8061494003/',
  },
  flickr_38959255974: {
    id: 'flickr_38959255974',
    label: 'Hanley Cemetery (2010) — archival photograph by 28th61st (Flickr 38959255974)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 38959255974',
    url: 'https://www.flickr.com/photos/34476320@N02/38959255974/',
  },
  bfi_1925_stoke_on_trent_city_status_ceremony: {
    id: 'bfi_1925_stoke_on_trent_city_status_ceremony',
    label:
      'BFI Player — Stoke-on-Trent City Status Ceremony (1925) (documentary film record; no still frame available)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-stoke-on-trent-city-status-ceremony-1925-online',
    url: 'https://player.bfi.org.uk/free/film/watch-stoke-on-trent-city-status-ceremony-1925-online',
    accessNote:
      'Documentary source-only entry; BFI Player page serves only fallback bfi.png icon with no film still.',
  },
  bfi_1901_congregation_at_hanley_old_church: {
    id: 'bfi_1901_congregation_at_hanley_old_church',
    label:
      'BFI Player — Congregation at Hanley Old Church (c.1901) (documentary film record; no still frame available)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-congregation-at-hanley-old-church-c1901-1901-online',
    url: 'https://player.bfi.org.uk/free/film/watch-congregation-at-hanley-old-church-c1901-1901-online',
    accessNote:
      'Documentary source-only entry; BFI Player page serves only fallback bfi.png icon with no film still.',
  },
  nwa_2022_1_btc_bw_repairs: {
    id: 'nwa_2022_1_btc_bw_repairs',
    label:
      'National Waterways Archive NWA 2022/1 (1956–1972 — British Transport Commission / British Waterways repairs notebook)',
    repository: 'National Waterways Archive (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'NWA 2022/1 (N18159687)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N18159687',
  },
  sro_d3191_1_6_caldon_plan6: {
    id: 'sro_d3191_1_6_caldon_plan6',
    label: 'Staffordshire Record Office D3191/1/6 (Early 19th-century Caldon Canal Plan No. 6)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3191/1/6 (5f66b4fc-cad4-4be5-a9ed-9bb5b065ce3e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5f66b4fc-cad4-4be5-a9ed-9bb5b065ce3e',
  },
  pa_yhl_1797_37g3n69: {
    id: 'pa_yhl_1797_37g3n69',
    label:
      'Parliamentary Archives YHL/PO/PU/1/1797/37G3n69 (1797 Act 37 Geo III c. 36 — Trent & Mersey / Caldon Canal)',
    repository: 'Parliamentary Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'YHL/PO/PU/1/1797/37G3n69 (ad23c9c6-e752-4c4f-a322-0e37933c3e7e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ad23c9c6-e752-4c4f-a322-0e37933c3e7e',
  },
  sro_4974_b_4_41_river_dane: {
    id: 'sro_4974_b_4_41_river_dane',
    label:
      'Staffordshire Record Office 4974/B/4/41 (1888 — River Dane & Stanley Reservoir water supply)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: '4974/B/4/41 (842d1aa0-71b1-436e-b5c0-4390d8a500fa)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/842d1aa0-71b1-436e-b5c0-4390d8a500fa',
  },
  sro_dw1721_1_1_141_142d: {
    id: 'sro_dw1721_1_1_141_142d',
    label:
      'Staffordshire Record Office D(W)1721/1/1/141-142d (c.1250–1300 — Audley deeds relating to Hulton Abbey)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D(W)1721/1/1/141-142d (19c234bb-b6fb-4ecd-bf1e-d7e47faedc07)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/19c234bb-b6fb-4ecd-bf1e-d7e47faedc07',
  },
  sro_d3272_5_5_15_grange_estate: {
    id: 'sro_d3272_5_5_15_grange_estate',
    label: 'Staffordshire Record Office D3272/5/5/15 (1860 — Grange Estate, Rushton Grange)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3272/5/5/15 (4aa86a5f-845f-47ca-a749-d0e3d4aa620a)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4aa86a5f-845f-47ca-a749-d0e3d4aa620a',
  },
  uksi_1994_551_downfields_bridge: {
    id: 'uksi_1994_551_downfields_bridge',
    label:
      'UK Legislation SI 1994/551 — City of Stoke-on-Trent (Downfields Canal Bridge, Milton) Scheme 1993 Confirmation Instrument 1994',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1994/551',
    url: 'https://www.legislation.gov.uk/uksi/1994/551/made',
  },
  uksi_1996_74_lichfield_street_bridge: {
    id: 'uksi_1996_74_lichfield_street_bridge',
    label:
      'UK Legislation SI 1996/74 — City of Stoke-on-Trent (Lichfield Street Canal Bridge, Hanley) Scheme 1995 Confirmation Instrument 1996',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1996/74',
    url: 'https://www.legislation.gov.uk/uksi/1996/74/made',
  },
  uksi_1997_2621_birches_head_footbridge: {
    id: 'uksi_1997_2621_birches_head_footbridge',
    label:
      'UK Legislation SI 1997/2621 — City of Stoke-on-Trent (Birches Head Road Canal Footbridge) Scheme 1997 Confirmation Instrument 1997',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1997/2621',
    url: 'https://www.legislation.gov.uk/uksi/1997/2621/made',
  },
  sro_d3272_5_20_2_47_bucknall_1863: {
    id: 'sro_d3272_5_20_2_47_bucknall_1863',
    label:
      'Staffordshire Record Office D3272/5/20/2/47 (1863 — Mortgage with plan of two messuages on the Hanley to Cheadle road at Bucknall)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272/5/20/2/47 (1efd230f-c462-4bb9-a78a-661983cb7eac)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1efd230f-c462-4bb9-a78a-661983cb7eac',
  },
  sro_d5272_1_3_5_licensing_1882_1885: {
    id: 'sro_d5272_1_3_5_licensing_1882_1885',
    label:
      'Staffordshire Record Office D5272/1/3/5 (1882–1885 — Pirehill North Petty Sessional Division Register of Licences)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5272/1/3/5 (10c5a4d2-4f51-46f8-8561-5124a28d0cc5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/10c5a4d2-4f51-46f8-8561-5124a28d0cc5',
  },
  sro_d5272_1_3_6_licensing_1885_1889: {
    id: 'sro_d5272_1_3_6_licensing_1885_1889',
    label:
      'Staffordshire Record Office D5272/1/3/6 (1885–1889 — Pirehill North Petty Sessional Division Register of Licences)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5272/1/3/6 (c05ac016-ea9f-4499-b814-3f2c65fba934)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c05ac016-ea9f-4499-b814-3f2c65fba934',
  },
  sro_d5272_1_3_7_licensing_1896_1901: {
    id: 'sro_d5272_1_3_7_licensing_1896_1901',
    label:
      'Staffordshire Record Office D5272/1/3/7 (1896–1901 — Pirehill North Petty Sessional Division Register of Licences)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5272/1/3/7 (fc1a5062-6f71-4c0c-8abd-3e77fd416ee5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fc1a5062-6f71-4c0c-8abd-3e77fd416ee5',
  },
  sro_d5272_1_3_9_licensing_1903_1907: {
    id: 'sro_d5272_1_3_9_licensing_1903_1907',
    label:
      'Staffordshire Record Office D5272/1/3/9 (1903–1907 — Pirehill North Petty Sessional Division Register of Licences)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5272/1/3/9 (92ef9baf-265d-4728-bad0-29fc0abd95f5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/92ef9baf-265d-4728-bad0-29fc0abd95f5',
  },
  sro_d5272_1_3_12_licensing_1939_1958: {
    id: 'sro_d5272_1_3_12_licensing_1939_1958',
    label:
      'Staffordshire Record Office D5272/1/3/12 (1939–1958 — Pirehill North Petty Sessional Division Register of Licences)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5272/1/3/12 (5c5df8ae-bf62-4d3b-8d27-70d817028160)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5c5df8ae-bf62-4d3b-8d27-70d817028160',
  },
  sro_q_sr_73_pirehill_victuallers_1599: {
    id: 'sro_q_sr_73_pirehill_victuallers_1599',
    label:
      'Staffordshire Record Office Q/SR/73 (1599–1600 — Staffordshire Quarter Sessions: Pirehill victuallers recognizances)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO Q/SR/73 (544af7c9-bf03-482c-b174-0316513df7d5)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/544af7c9-bf03-482c-b174-0316513df7d5',
  },
  birm_ms917_1631_96_bucknall_new_rd: {
    id: 'birm_ms917_1631_96_bucknall_new_rd',
    label:
      'Birmingham Archives MS 917/1631 (12 September 1878 — Lease / property deed for 96 Bucknall New Road, Hanley)',
    repository: 'Birmingham Archives & Collections (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'MS 917/1631 (dbd02902-afff-449d-b7e4-10b62dd45382)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/dbd02902-afff-449d-b7e4-10b62dd45382',
  },
  sro_milton_parish_d3383_d6210_d6874: {
    id: 'sro_milton_parish_d3383_d6210_d6874',
    label:
      'Staffordshire Record Office D3383, D6210, D6874 (1865–2005 — St Philip & St James, Milton parish records)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3383, D6210, D6874 (N13611370)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13611370',
  },
  sro_norton_parish_d3525_d6710: {
    id: 'sro_norton_parish_d3525_d6710',
    label:
      'Staffordshire Record Office D3525, D5080, D5355, D6126, D6710 (1576–1993 — St Bartholomew, Norton-in-the-Moors parish records)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D3525, D5080, D5355, D6126, D6710 (N14498932)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14498932',
  },
  sro_sneyd_green_parish_d6686: {
    id: 'sro_sneyd_green_parish_d6686',
    label: 'Staffordshire Record Office D6686 (1845–2000 — Sneyd Green parish records)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'D6686 (N13744571)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13744571',
  },
  lpl_ece_11_7_85_28_sneyd_green: {
    id: 'lpl_ece_11_7_85_28_sneyd_green',
    label:
      'Lambeth Palace Library ECE/11/7/85/28 (1952 — St Andrew, Sneyd Green ecclesiastical district boundary map)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'ECE/11/7/85/28 (da8d8b1d-2a3f-42cc-b399-927a14877f72)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/da8d8b1d-2a3f-42cc-b399-927a14877f72',
  },
  lpl_icbs_13383_milton_plans_1963: {
    id: 'lpl_icbs_13383_milton_plans_1963',
    label:
      'Lambeth Palace Library ICBS 13383 ff.44–56 (1963 — Architectural plans for St Philip & St James, Milton by Forshaw, Greaves & Partners)',
    repository: 'Lambeth Palace Library (LUNA)',
    sourceTier: 'primary',
    archiveRef: 'ICBS 13383 ff.44-56',
    url: 'https://images.lambethpalacelibrary.org.uk/luna/servlet/detail/LPLIBLPL~34~34~167093~122580',
  },
  ia_state_trials_ns_vol4_1892_cooper_tindal: {
    id: 'ia_state_trials_ns_vol4_1892_cooper_tindal',
    label:
      "Reports of State Trials, New Series, Vol. IV (1892), cols. 1249–1318 & App. E cols. 1411–1422 — The Queen v. Cooper, Ellis, Capper & Richards & Chief Justice Tindal's Stafford charge",
    repository: 'Internet Archive (HM Stationery Office)',
    sourceTier: 'official',
    archiveRef:
      'State Trials, New Series, Vol. IV (1892), cols. 1249-1318 & App. E cols. 1411-1422',
    url: 'https://archive.org/details/reportsofstatetr00grea',
  },
  ia_life_of_thomas_cooper_1872_crown_bank: {
    id: 'ia_life_of_thomas_cooper_1872_crown_bank',
    label:
      "The Life of Thomas Cooper: Written by Himself (1872), Ch. XVIII–XIX, pp. 186–202 — Eyewitness account of quiet Saturday 13 Aug, 14–15 Aug 1842 Crown Bank Hanley meetings, burning of Lord Granville's agent's house, and midnight flight via Upper Hanley toward Chell & Burslem detention",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Life of Thomas Cooper (1872), Ch. XVIII–XIX, pp. 186-202',
    url: 'https://archive.org/details/lifethomascoope02coopgoog',
  },
  sca_sd4842_1_61_pottery_silicosis_registers: {
    id: 'sca_sd4842_1_61_pottery_silicosis_registers',
    label:
      'Stoke-on-Trent City Archives SD4842/1/61 (1930s–1940s — Bundle of pottery workers registers: Silicosis and Asbestosis Medical Arrangements Scheme)',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SD4842/1/61',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/571f75c4-bad1-4bea-aade-29bd7d98c94e',
  },
  wellcome_qf2g94xt_1843_childrens_employment: {
    id: 'wellcome_qf2g94xt_1843_childrens_employment',
    label:
      'Wellcome qf2g94xt / b29330609 (1843 — Physical & moral condition of children in mines & manufactures; 1842 Commission, Scriven p. 10, 150 Staffordshire Potteries children)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome qf2g94xt (b29330609)',
    url: 'https://wellcomecollection.org/works/qf2g94xt',
  },
  wellcome_ue2au54w_1863_childrens_employment: {
    id: 'wellcome_ue2au54w_1863_childrens_employment',
    label:
      "Wellcome ue2au54w / b21365350 (1863–1864 — Children's Employment Commission [1862] First Report: Hanley Mayor Benjamin Boothroyd p. xi & Elijah Jones pp. xxv–xxvii)",
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome ue2au54w (IA b21365350)',
    url: 'https://wellcomecollection.org/works/ue2au54w',
  },
  wellcome_x8jwujfw_1864_arlidge_stoke_mortality: {
    id: 'wellcome_x8jwujfw_1864_arlidge_stoke_mortality',
    label:
      'Wellcome x8jwujfw / b22267402 (1864 — J. T. Arlidge, On the mortality of the parish of Stoke-upon-Trent: Hanley pop. 16,848; 481 deaths; 1,353 male potters aged 20+, p. 14)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome x8jwujfw (IA b22267402)',
    url: 'https://wellcomecollection.org/works/x8jwujfw',
  },
  wellcome_yb4b65uj_1892_arlidge_occupations: {
    id: 'wellcome_yb4b65uj_1892_arlidge_occupations',
    label:
      "Wellcome yb4b65uj / b20420171 (1892 — J. T. Arlidge, The hygiene, diseases and mortality of occupations: dippers & glost-placers p. 310; potters' asthma p. 338)",
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome yb4b65uj (IA b20420171)',
    url: 'https://wellcomecollection.org/works/yb4b65uj',
  },
  wellcome_px3u7h7w_1893_potteries_inquiry_c7240: {
    id: 'wellcome_px3u7h7w_1893_potteries_inquiry_c7240',
    label:
      'Wellcome px3u7h7w / C.7240 (1893 — Potteries Committee of Inquiry: 42% bronchitis mortality in Stoke & Hanley; Thomas Edwards on 150–200°F oven-drawing heat)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome px3u7h7w (IA b30556740; C.7240)',
    url: 'https://wellcomecollection.org/works/px3u7h7w',
  },
  wellcome_tfgdgda4_1899_burton_lead_pottery: {
    id: 'wellcome_tfgdgda4_1899_burton_lead_pottery',
    label:
      'Wellcome tfgdgda4 / b28128205 (1899 — William Burton, The use of lead compounds in pottery: Hanley potbanks dry-glaze PbO% assays & Dr Folker p. 55)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome tfgdgda4 (IA b28128205)',
    url: 'https://wellcomecollection.org/works/tfgdgda4',
  },
  ukpga_1864_c48_factory_acts_extension: {
    id: 'ukpga_1864_c48_factory_acts_extension',
    label: 'Factory Acts Extension Act 1864 (27 & 28 Vict. c. 48)',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: '27 & 28 Vict. c. 48',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/27-28/48/contents/enacted',
  },
  uksi_1950_65_pottery_health_welfare_regs: {
    id: 'uksi_1950_65_pottery_health_welfare_regs',
    label: 'The Pottery (Health and Welfare) Special Regulations 1950 (S.I. 1950/65)',
    repository: 'UK Legislation (legislation.gov.uk)',
    sourceTier: 'official',
    archiveRef: 'S.I. 1950/65',
    url: 'https://www.legislation.gov.uk/uksi/1950/65/regulation/1/made',
  },
  cced_loc_3031_bucknall_chapel_1540_1716: {
    id: 'cced_loc_3031_bucknall_chapel_1540_1716',
    label:
      'CCEd Location ID 3031 (1540–1716 — Bucknall chapel Lichfield episcopal registers: 11 entries incl. Thomas Wood 1584, Thomas Shawe 1597–1639, Samuel Lea 1712)',
    repository: 'Clergy of the Church of England Database (CCEd)',
    sourceTier: 'primary',
    archiveRef: 'CCEd Location ID 3031',
    url: 'https://theclergydatabase.org.uk/jsp/locations/DisplayLocation.jsp?locKey=3031',
  },
  cced_loc_2874_bucknall_parish_1716_1835: {
    id: 'cced_loc_2874_bucknall_parish_1716_1835',
    label:
      'CCEd Location ID 2874 (1716–1835 — Bucknall parish Lichfield registers: 22 entries incl. William Adey 1733, Hugh Boulton 1755–1777, Edward Powys 1818–1830 Rector)',
    repository: 'Clergy of the Church of England Database (CCEd)',
    sourceTier: 'primary',
    archiveRef: 'CCEd Location ID 2874',
    url: 'https://theclergydatabase.org.uk/jsp/locations/DisplayLocation.jsp?locKey=2874',
  },
  cced_loc_2937_hanley_st_john_1740_1835: {
    id: 'cced_loc_2937_hanley_st_john_1740_1835',
    label:
      'CCEd Location ID 2937 (1740–1835 — Hanley St John Lichfield registers: 11 entries incl. John Middleton 1740–1802, R. E. Aitkens 1830 Perpetual Curate)',
    repository: 'Clergy of the Church of England Database (CCEd)',
    sourceTier: 'primary',
    archiveRef: 'CCEd Location ID 2937',
    url: 'https://theclergydatabase.org.uk/jsp/locations/DisplayLocation.jsp?locKey=2937',
  },
  cced_loc_12008_bucknall_chapelry_school_1639: {
    id: 'cced_loc_12008_bucknall_chapelry_school_1639',
    label:
      'CCEd Location ID 12008 (1540–1716 — Bucknall chapelry school Lichfield subscription: John Bett, Schoolmaster, 1639)',
    repository: 'Clergy of the Church of England Database (CCEd)',
    sourceTier: 'primary',
    archiveRef: 'CCEd Location ID 12008',
    url: 'https://theclergydatabase.org.uk/jsp/locations/DisplayLocation.jsp?locKey=12008',
  },
  cced_loc_3114_bucknall_school_1767: {
    id: 'cced_loc_3114_bucknall_school_1767',
    label:
      'CCEd Location ID 3114 (1540–1835 — Bucknall School Lichfield subscription: Hugh Bolton, Master & Schoolmaster, 1767)',
    repository: 'Clergy of the Church of England Database (CCEd)',
    sourceTier: 'primary',
    archiveRef: 'CCEd Location ID 3114',
    url: 'https://theclergydatabase.org.uk/jsp/locations/DisplayLocation.jsp?locKey=3114',
  },
  lpl_cc_arch_4_20_11_bucknall_church_hall_1956: {
    id: 'lpl_cc_arch_4_20_11_bucknall_church_hall_1956',
    label:
      'Lambeth Palace Library CC/ARCH/4/20/11 (1953–1956 — Church Commissioners plans for Bucknall Church Hall, completed 1956; Rev. E. K. Victor Pearce & R. Scrivener & Sons)',
    repository: 'Lambeth Palace Library (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'CC/ARCH/4/20/11',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/90bd5485-4505-49a1-87ec-2c9b526310cf',
  },
  ia_pottery_gazette_vol35_1910_p312_ashworth: {
    id: 'ia_pottery_gazette_vol35_1910_p312_ashworth',
    label:
      'Pottery Gazette Vol. 35, p. 312 (1910 — Obituary of Mr. Ashworth, Sunny Bank House, Shelton; funeral at Bucknall 23 May)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Pottery Gazette Vol. 35, p. 312 (1910)',
    url: 'https://archive.org/details/potterygazettegl3519unse/page/312/mode/1up',
  },
  ia_ceramic_society_vol17_1918_p21_preston: {
    id: 'ia_ceramic_society_vol17_1918_p21_preston',
    label:
      'Transactions of the Ceramic Society Vol. 17, p. 21 (1917–1918 — Membership directory: D. Preston, 35 High Street, Bucknall, Stoke-on-Trent)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Transactions of the Ceramic Society Vol. 17, p. 21 (1917–1918)',
    url: 'https://archive.org/details/transactionsofce17stok/page/21/mode/1up',
  },
  ia_vch_stafford_vol1_1908_p64_p338: {
    id: 'ia_vch_stafford_vol1_1908_p64_p338',
    label:
      'Victoria History of the County of Stafford Vol. 1, pp. 64 & 338 (1908 — Glacial Trent valley between Bucknall & Stockton Brook; 1801 Stoke/Bucknall-cum-Bagnall population 16,414)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'VCH Stafford Vol. 1 (1908), pp. 64 & 338',
    url: 'https://archive.org/details/victoriastafford00pageuoft/page/338/mode/1up',
  },
  ia_wsas_vol3_1882_p323_subsidy_1583: {
    id: 'ia_wsas_vol3_1882_p323_subsidy_1583',
    label:
      'William Salt Arch. Soc. Vol. III (1882), p. 323 — 1583 Staffordshire Subsidy Roll: Bedull, Bucknall (Franciscus Byddolph) & Ubberley',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. III (1882), p. 323 (1583 roll)',
    url: 'https://archive.org/details/collectionsforhi03staf/page/323/mode/1up',
  },
  ia_wsas_vol15_1894_p365_p391_final_concords: {
    id: 'ia_wsas_vol15_1894_p365_p391_final_concords',
    label:
      'William Salt Arch. Soc. Vol. XV (1894), pp. 365 & 391 — Elizabethan Final Concords (Feet of Fines) for land in Hanley and Bucknall',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. XV (1894), pp. 365 & 391',
    url: 'https://archive.org/details/collectionsforhi15staf/page/365/mode/1up',
  },
  ia_wsas_1913_p367_bucknall_ipm_1355: {
    id: 'ia_wsas_1913_p367_bucknall_ipm_1355',
    label:
      'William Salt Arch. Soc. (1913), printed p. 162 (IA scan p. 367) — Inquisition Post Mortem of Bartholomew de Burghersh the elder, taken at Bucknall on 28 Oct 1355 before John de Swynnerton',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'WSAS (1913), printed p. 162 / IA scan p. 367 (28 Oct 1355 IPM, Bartholomew de Burghersh)',
    url: 'https://archive.org/details/collectionsforhi03staf_4/page/367/mode/1up',
  },
  ia_wsas_1916_p111_badecanwell_bucknall: {
    id: 'ia_wsas_1916_p111_badecanwell_bucknall',
    label:
      'William Salt Arch. Soc. (1916), p. 111 — Anglo-Saxon charter commentary evaluating Badecanwell as Bucknall-cum-Bagnall',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS (1916), p. 111',
    url: 'https://archive.org/details/collectionsfor1916stafuoft/page/111/mode/1up',
  },
  ia_wsas_1917_p154_stephen_de_ireton: {
    id: 'ia_wsas_1917_p154_stephen_de_ireton',
    label:
      'William Salt Arch. Soc. (1917), p. 154 — Medieval pedigree: Stephen de Ireton of part of Biddulph and Bucknall',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS (1917), p. 154',
    url: 'https://archive.org/details/collectionsforhi03staf_6/page/154/mode/1up',
  },
  ia_cipm_vol7_no83_verdon_1327_1332: {
    id: 'ia_cipm_vol7_no83_verdon_1327_1332',
    label:
      'Calendar of Inquisitions Post Mortem, Vol. 7 (Edward III), no. 83 (TNA C 135/7) — 1327–1332 Alveton estate extents & partition for Theobald de Verdon (1 Edw. III Oct 1327 Buckenhale water-mill, rents & Stuthe custom; 27 May 2 Edw. III 1328 Bokenhale £10 16¾d. rent of assize & water-mill; Mar 6 Edw. III 1332 partition schedule)',
    repository: 'HMSO / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'CIPM Vol. 7 (Edward III), no. 83 (TNA C 135/7, IA calendarofinquis07lond)',
    url: 'https://archive.org/details/calendarofinquis07lond',
  },
  bho_wsas_vol7_1327_buckenale: {
    id: 'bho_wsas_vol7_1327_buckenale',
    label:
      'British History Online — Wrottesley (ed.), Staffordshire Historical Collections Vol. 7, Pt. 1 (1886), pp. 197–215 (printed transcript of 1327 Lay Subsidy: Buckenale, 18 taxpayer rows [14 full names, 1 partial Henrico, 3 illegible]; Summa cj.s. viij.d. = 101s. 8d.)',
    repository: 'British History Online / William Salt Archaeological Society',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 7, Pt. 1 (1886), pp. 197–215 (BHO double-rekeyed printed transcript)',
    url: 'https://www.british-history.ac.uk/staffs-hist-collection/vol7/pt1/pp197-215',
  },
  bho_wsas_vol10_1332_fenton_buckenhale: {
    id: 'bho_wsas_vol10_1332_fenton_buckenhale',
    label:
      "British History Online — Wrottesley (ed.), Staffordshire Historical Collections Vol. 10, Pt. 1 (1889), pp. 87–102 (printed transcript of 1332–33 Lay Subsidy: combined heading Fenton' Culvart et Buckenhale, 16 named taxpayers)",
    repository: 'British History Online / William Salt Archaeological Society',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 10, Pt. 1 (1889), pp. 87–102 (BHO double-rekeyed printed transcript)',
    url: 'https://www.british-history.ac.uk/staffs-hist-collection/vol10/pt1/pp87-102',
  },
  flickr_50157675748: {
    id: 'flickr_50157675748',
    label:
      'Hanley Sewage Works — c.1970s (works opened c.1905) — Leek Road / Hanley (SJ8946) photograph by Gordon Edgar (Flickr 50157675748)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 50157675748',
    url: 'https://www.flickr.com/photos/12a_kingmoor_klickr/50157675748/',
  },
  flickr_29126218976: {
    id: 'flickr_29126218976',
    label:
      'North Staffordshire Railway Milton Junction Signal Box (1975) — Milton (SJ9050) photograph by David Hancox (Flickr 29126218976)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 29126218976',
    url: 'https://www.flickr.com/photos/124087962@N08/29126218976/',
  },
  flickr_37670809095: {
    id: 'flickr_37670809095',
    label:
      'Milton Junction (23 March 1976) — Milton (SJ9050) photograph by David Blower (Flickr 37670809095)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 37670809095',
    url: 'https://www.flickr.com/photos/90214143@N04/37670809095/',
  },
  flickr_38527073342: {
    id: 'flickr_38527073342',
    label:
      'Milton Junction (23 March 1976) — Milton (SJ9050) photograph by David Blower (Flickr 38527073342)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 38527073342',
    url: 'https://www.flickr.com/photos/90214143@N04/38527073342/',
  },
  flickr_7217997550: {
    id: 'flickr_7217997550',
    label:
      'Roadliner meets railway bridge. (c.1960s) — Abbey Hulton / Limekiln Bank (SJ9048) photograph by Martyn Hearson (Flickr 7217997550)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 7217997550',
    url: 'https://www.flickr.com/photos/22455491@N02/7217997550/',
  },
  flickr_27613421059: {
    id: 'flickr_27613421059',
    label:
      'Pottery by narrow boat (c.1980s) — Hanley–Milton Caldon Canal (SJ8947) photograph by John Stein (Flickr 27613421059)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 27613421059',
    url: 'https://www.flickr.com/photos/65480188@N07/27613421059/',
  },
  flickr_40336415595: {
    id: 'flickr_40336415595',
    label:
      'Commercial Traffic on Caldon Canal (c.1980s) — Caldon Canal Milton Maid (SJ9050) photograph by Starcrossjim (Flickr 40336415595)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 40336415595',
    url: 'https://www.flickr.com/photos/77045446@N08/40336415595/',
  },
  flickr_14952632061: {
    id: 'flickr_14952632061',
    label:
      'BW - HANLEY - NORTHWOOD PARK 1995 1 03 (1995) — Northwood Park (SJ8948) photograph by Robert Laynton (Flickr 14952632061)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'primary',
    archiveRef: 'Flickr 14952632061',
    url: 'https://www.flickr.com/photos/robert_laynton/14952632061/',
  },
  flickr_2297060800: {
    id: 'flickr_2297060800',
    label:
      'Past and Future? in the Potteries (2007) — Hanley / Botteslow Street (SJ8947) photograph by Dave Joynson (Flickr 2297060800)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2297060800',
    url: 'https://www.flickr.com/photos/mountainman2007/2297060800/',
  },
  flickr_1496456940: {
    id: 'flickr_1496456940',
    label:
      "St Marys Church (Bucknall) ST2 (February 2007) — Bucknall St Mary's Church (SJ9047) photograph by ST Photos (Flickr 1496456940)",
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 1496456940',
    url: 'https://www.flickr.com/photos/st-photos/1496456940/',
  },
  flickr_1496456952: {
    id: 'flickr_1496456952',
    label:
      "St Marys Church (Bucknall) ST2 (February 2007) — Bucknall St Mary's Church (SJ9047) photograph by ST Photos (Flickr 1496456952)",
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 1496456952',
    url: 'https://www.flickr.com/photos/st-photos/1496456952/',
  },
  flickr_11338069463: {
    id: 'flickr_11338069463',
    label:
      'A constant whilst all around seems to change. (2013) — Ivy House / Botteslow Street (SJ8947) photograph by Gary Sheldon (Flickr 11338069463)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 11338069463',
    url: 'https://www.flickr.com/photos/64109888@N02/11338069463/',
  },
  flickr_6443592735: {
    id: 'flickr_6443592735',
    label:
      'A more positive look at housing in Hanley. (2011) — Ivy House Caldon Canal & Lift Bridge (SJ8947) photograph by Gary Sheldon (Flickr 6443592735)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 6443592735',
    url: 'https://www.flickr.com/photos/64109888@N02/6443592735/',
  },
  flickr_53413828477: {
    id: 'flickr_53413828477',
    label:
      'Half way to being a citadel. — 2023 (building 1903) — Northwood / Hanley border (SJ8947) photograph by Gary Sheldon (Flickr 53413828477)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 53413828477',
    url: 'https://www.flickr.com/photos/64109888@N02/53413828477/',
  },
  flickr_39205757732: {
    id: 'flickr_39205757732',
    label:
      'Carmountside WW2 Fallen Memorial (Cremations) (2017) — Carmountside WW2 Memorial (SJ9049) photograph by The fallen and other military (Flickr 39205757732)',
    repository: 'Flickr / Openverse Archival Collection',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 39205757732',
    url: 'https://www.flickr.com/photos/34476320@N02/39205757732/',
  },
  potteries_ash_hall_new_houses: {
    id: 'potteries_ash_hall_new_houses',
    label:
      '1930s Housing on the Ash Hall Estate, Ash Bank / Bucknall (c.2000s, Ash Hall / Ash Bank (SJ9247)) — ThePotteries.org',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org ash_hall/new_houses.jpg',
    url: 'https://www.thepotteries.org/walks/ash_hall/11.htm',
  },
  potteries_loop_line_shelton_1924: {
    id: 'potteries_loop_line_shelton_1924',
    label:
      'Shelton Bar Iron & Steel Works at Night (Potteries Loop Line Walk) (c.1924, Potteries Loop Line / Hanley–Shelton (SJ8747)) — ThePotteries.org',
    repository: 'ThePotteries.org Local Archive (Steven Birks)',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org loop_line/shelton_1924.jpg',
    url: 'https://www.thepotteries.org/walks/lost_roads/28_loop.htm',
  },
  rail_online_p1670081546: {
    id: 'rail_online_p1670081546',
    label:
      '75010 1955-09-06 Stoke on Trent station (6 September 1955, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p1670081546)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1670081546',
    url: 'https://www.rail-online.co.uk/p265322570/e638B6C0A',
  },
  rail_online_p182571781: {
    id: 'rail_online_p182571781',
    label:
      '75xxx 44680 92xxx 48131 1967 Stoke shed (1967, Stoke Shed (MPD)) — Rail-Online Photographic Archive (p182571781)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p182571781',
    url: 'https://www.rail-online.co.uk/p600875790/eAE1D305',
  },
  rail_online_p3623475975: {
    id: 'rail_online_p3623475975',
    label:
      '75062 1966-10-01 Stoke (1 October 1966, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p3623475975)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p3623475975',
    url: 'https://www.rail-online.co.uk/p600875790/eD7F9DB07',
  },
  rail_online_p2810789140: {
    id: 'rail_online_p2810789140',
    label:
      '75071 1967-06-18 Stoke (18 June 1967, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p2810789140)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2810789140',
    url: 'https://www.rail-online.co.uk/p600875790/eA7893D14',
  },
  rail_online_p2810789151: {
    id: 'rail_online_p2810789151',
    label:
      '75071 1967-06-18 Stoke (18 June 1967, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p2810789151)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2810789151',
    url: 'https://www.rail-online.co.uk/p600875790/eA7893D1F',
  },
  rail_online_p3569264527: {
    id: 'rail_online_p3569264527',
    label:
      '76099 1965-05-04 Stoke (4 May 1965, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p3569264527)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p3569264527',
    url: 'https://www.rail-online.co.uk/p557772082/eD4BEA78F',
  },
  rail_online_p605777699: {
    id: 'rail_online_p605777699',
    label:
      '78017 1966-09-25 Stoke (25 September 1966, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p605777699)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p605777699',
    url: 'https://www.rail-online.co.uk/p645313931/e241B6F23',
  },
  rail_online_p657641096: {
    id: 'rail_online_p657641096',
    label:
      '45060 1964-10-07 Stoke (7 October 1964, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p657641096)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p657641096',
    url: 'https://www.rail-online.co.uk/p129376112/e2732CE88',
  },
  rail_online_p805277352: {
    id: 'rail_online_p805277352',
    label:
      '45307 1960s Stoke Shed (c.1960s, Stoke Shed (MPD)) — Rail-Online Photographic Archive (p805277352)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p805277352',
    url: 'https://www.rail-online.co.uk/p129376112/e2FFF8EA8',
  },
  rail_online_p1372228262: {
    id: 'rail_online_p1372228262',
    label:
      '45375 1966-09-25 Stoke (25 September 1966, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p1372228262)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1372228262',
    url: 'https://www.rail-online.co.uk/p129376112/e51CA8AA6',
  },
  rail_online_p2553388352: {
    id: 'rail_online_p2553388352',
    label:
      '48286 1950s Stoke (c.1950s, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p2553388352)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2553388352',
    url: 'https://www.rail-online.co.uk/p77103013/e98319D40',
  },
  rail_online_p3432857111: {
    id: 'rail_online_p3432857111',
    label:
      '48452 1965-05-04 Stoke (4 May 1965, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p3432857111)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p3432857111',
    url: 'https://www.rail-online.co.uk/p77103013/eCC9D3E17',
  },
  rail_online_p1069907984: {
    id: 'rail_online_p1069907984',
    label:
      '42443 1960s Stoke (c.1960s, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p1069907984)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1069907984',
    url: 'https://www.rail-online.co.uk/p816524277/e3FC58010',
  },
  rail_online_p2876671307: {
    id: 'rail_online_p2876671307',
    label:
      '42603 1963-04-07 Stoke (7 April 1963, Stoke-on-Trent Station) — Rail-Online Photographic Archive (p2876671307)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p2876671307',
    url: 'https://www.rail-online.co.uk/p816524277/eAB76854B',
  },
  rail_online_p543245061: {
    id: 'rail_online_p543245061',
    label:
      '42668 1962-01-27 Leek (27 January 1962, Leek (NSR Churnet Valley)) — Rail-Online Photographic Archive (p543245061)',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p543245061',
    url: 'https://www.rail-online.co.uk/p816524277/e20614305',
  },
  smg_co8011451: {
    id: 'smg_co8011451',
    label:
      'The Potteries from Basford (19th century railway scene print, R178) (c.1850s, Basford / The Potteries) — Science Museum Group / NRM (1978-352/2)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1978-352/2 (co8011451)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8011451',
  },
  smg_co206792: {
    id: 'smg_co206792',
    label:
      'Locomotive Worksplate, Henry Hughes & Co, Loughborough (NSR type) (c.1870s, North Staffordshire Railway) — Science Museum Group / NRM (1976-8102)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1976-8102 (co206792)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co206792',
  },
  smg_co430815: {
    id: 'smg_co430815',
    label:
      'Model private-owner railway wagon: Madeley Collieries Ltd, Stoke-on-Trent, No. 56 (1906, Madeley / Stoke-on-Trent) — Science Museum Group / NRM (1997-8381)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1997-8381 (co430815)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co430815',
  },
  smg_co8412314: {
    id: 'smg_co8412314',
    label:
      "Commemorative plate: Sixty Years of Lancashire and North Staffordshire Miners' Convalescent Home (1988, North Staffordshire Coalfield) — Science Museum Group / NRM (Y2002.19.390.2)",
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG Y2002.19.390.2 (co8412314)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8412314',
  },
  smg_co217174: {
    id: 'smg_co217174',
    label:
      'LMS Hotels ceramic side dish made by Cauldon Potteries Ltd, Hanley (1923–1947, Hanley / Cauldon Potteries) — Science Museum Group / NRM (1984-8841)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1984-8841 (co217174)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co217174',
  },
  smg_co8664940: {
    id: 'smg_co8664940',
    label:
      'LMS Hotels ceramic breakfast cup made by Cauldon Potteries Ltd, Stoke-on-Trent (1923–1947, Stoke-on-Trent (Cauldon Potteries)) — Science Museum Group / NRM (1992-7825/1)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1992-7825/1 (co8664940)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8664940',
  },
  smg_co216578: {
    id: 'smg_co216578',
    label:
      'GWR Refreshment Department ceramic plate made by Wedgwood & Co Ltd, Etruria (1900–1947, Etruria, Stoke-on-Trent) — Science Museum Group / NRM (1994-7677)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1994-7677 (co216578)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co216578',
  },
  smg_co225222: {
    id: 'smg_co225222',
    label:
      'Carlton China crested ceramic Locomotion No 1 ornament by W & R, Stoke-on-Trent (1900–1930, Stoke-on-Trent) — Science Museum Group / NRM (1994-7388)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1994-7388 (co225222)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co225222',
  },
  smg_co8058313: {
    id: 'smg_co8058313',
    label:
      'Unused ceramic kiln temperature indicator cone (Seger cone 5, 1060°C) by Wengers Ltd (1925–1931, Etruria / Stoke-on-Trent) — Science Museum Group / NRM (1931-613/2)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1931-613/2 (co8058313)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8058313',
  },
  smg_co2751: {
    id: 'smg_co2751',
    label:
      'Three fired Seger kiln temperature indicator cones in socket stand by Wengers Ltd (1925–1931, Etruria / Stoke-on-Trent) — Science Museum Group / NRM (1931-612)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1931-612 (co2751)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co2751',
  },
  smg_co425965: {
    id: 'smg_co425965',
    label:
      'Unused giant fire clay kiln temperature indicator cone (1220°C) by Wengers Ltd (1925–1931, Etruria / Stoke-on-Trent) — Science Museum Group / NRM (1931-614 Pt1)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1931-614 Pt1 (co425965)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co425965',
  },
  va_o1061765: {
    id: 'va_o1061765',
    label:
      'Evening in Burslem (Photograph) by Bill Brandt (c.1930s, Burslem, Stoke-on-Trent) — Victoria and Albert Museum (O1061765)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1061765',
    url: 'https://collections.vam.ac.uk/item/O1061765/',
  },
  va_o596454: {
    id: 'va_o596454',
    label:
      'Wedgwood Works, Etruria (Watercolour) by Louisa Puller (1943, Etruria, Stoke-on-Trent) — Victoria and Albert Museum (O596454)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O596454',
    url: 'https://collections.vam.ac.uk/item/O596454/',
  },
  va_o596446: {
    id: 'va_o596446',
    label:
      'General view of Hanley and Burslem, from near Wolstanton (Watercolour) by Louisa Puller (1943, Hanley and Burslem, Stoke-on-Trent) — Victoria and Albert Museum (O596446)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O596446',
    url: 'https://collections.vam.ac.uk/item/O596446/',
  },
  va_o17245: {
    id: 'va_o17245',
    label:
      'Bethesda Methodist Chapel and Churchyard, Hanley, Staffordshire (Watercolour) by Louisa Puller (1943, Hanley, Stoke-on-Trent) — Victoria and Albert Museum (O17245)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O17245',
    url: 'https://collections.vam.ac.uk/item/O17245/',
  },
  va_o17240: {
    id: 'va_o17240',
    label:
      'The Potteries, Stoke-on-Trent, Staffordshire (Watercolour) by Alan Ian Ronald (1937, The Potteries, Stoke-on-Trent) — Victoria and Albert Museum (O17240)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O17240',
    url: 'https://collections.vam.ac.uk/item/O17240/',
  },
  va_o1271166: {
    id: 'va_o1271166',
    label:
      'Stoke-on-Trent but Shell on the Road (Print) by Edward Bawden (c.1935, Stoke-on-Trent) — Victoria and Albert Museum (O1271166)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1271166',
    url: 'https://collections.vam.ac.uk/item/O1271166/',
  },
  wellcome_hcb634vq: {
    id: 'wellcome_hcb634vq',
    label:
      'Hanley, Stoke & Fenton Joint Infectious Diseases Hospital, Staffordshire: floor plan. Photoprint, 1902. — primary Wellcome Collection catalogue plate (hcb634vq / V0047600)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome hcb634vq (V0047600)',
    url: 'https://wellcomecollection.org/works/hcb634vq',
  },
  bfi_1945_worker_and_war_front_no_18: {
    id: 'bfi_1945_worker_and_war_front_no_18',
    label:
      'Worker and War Front No. 18 (1945, Stoke-on-Trent) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-worker-and-war-front-no-18-1945-online',
    url: 'https://player.bfi.org.uk/free/film/watch-worker-and-war-front-no-18-1945-online',
  },
  bfi_1960_mining_review_13th_year_no_12: {
    id: 'bfi_1960_mining_review_13th_year_no_12',
    label:
      'Mining Review 13th Year No.12 (1960, Stoke-on-Trent) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-mining-review-13th-year-no12-1960-online',
    url: 'https://player.bfi.org.uk/free/film/watch-mining-review-13th-year-no12-1960-online',
  },
  bfi_1961_back_to_back: {
    id: 'bfi_1961_back_to_back',
    label: 'Back to Back (1961, Leek / Hanley) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-back-to-back-1961-online',
    url: 'https://player.bfi.org.uk/free/film/watch-back-to-back-1961-online',
  },
  bfi_1962_mining_review_15th_year_no_8: {
    id: 'bfi_1962_mining_review_15th_year_no_8',
    label:
      'Mining Review 15th Year No. 8 (1962, Stoke-on-Trent) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-mining-review-15th-year-no-8-1962-online',
    url: 'https://player.bfi.org.uk/free/film/watch-mining-review-15th-year-no-8-1962-online',
  },
  bfi_1964_midland_montage_30_07_1964_wakes: {
    id: 'bfi_1964_midland_montage_30_07_1964_wakes',
    label:
      'Midland Montage: 30.07.1964: Wakes Fortnight (1964, Stoke-on-Trent) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-midland-montage-30071964-wakes-fortnight-1964-online',
    url: 'https://player.bfi.org.uk/free/film/watch-midland-montage-30071964-wakes-fortnight-1964-online',
  },
  bfi_1969_bob_boote: {
    id: 'bfi_1969_bob_boote',
    label: 'Bob Boote (1969, Stoke-on-Trent) — archival moving-image film still (BFI Player)',
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-bob-boote-1969-online',
    url: 'https://player.bfi.org.uk/free/film/watch-bob-boote-1969-online',
  },
  bfi_1982_mauing_the_saggar: {
    id: 'bfi_1982_mauing_the_saggar',
    label: "Mau'ing the Saggar (1982, Longton) — archival moving-image film still (BFI Player)",
    repository: 'British Film Institute (BFI Player)',
    sourceTier: 'primary',
    archiveRef: 'BFI Player: watch-mauing-the-saggar-1982-online',
    url: 'https://player.bfi.org.uk/free/film/watch-mauing-the-saggar-1982-online',
  },
  mace_1925_king_george_v_and_queen_mary_vis: {
    id: 'mace_1925_king_george_v_and_queen_mary_vis',
    label:
      'King George V and Queen Mary visit Stoke-on-Trent 5th June 1925 (5 June 1925, Stoke-on-Trent / Hartshill) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: king-george-v-and-queen-mary-visit-stoke-trent-5th-june-1925',
    url: 'https://www.macearchive.org/films/king-george-v-and-queen-mary-visit-stoke-trent-5th-june-1925',
  },
  mace_1945_chamberlain_motorcycle_racing_an: {
    id: 'mace_1945_chamberlain_motorcycle_racing_an',
    label:
      'Chamberlain: Motorcycle Racing and VE Day (1945, Fenton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: chamberlain-motorcycle-racing-and-ve-day',
    url: 'https://www.macearchive.org/films/chamberlain-motorcycle-racing-and-ve-day',
  },
  mace_1950_clay_and_skill: {
    id: 'mace_1950_clay_and_skill',
    label: 'Clay and Skill (c.1950s, Stoke-on-Trent) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: clay-and-skill',
    url: 'https://www.macearchive.org/films/clay-and-skill',
  },
  mace_1950_santa_claus_arriving_train_stoke: {
    id: 'mace_1950_santa_claus_arriving_train_stoke',
    label:
      'Santa Claus Arriving by Train at Stoke Station (c.1950s, Stoke Station / Hanley) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: santa-claus-arriving-train-stoke-station',
    url: 'https://www.macearchive.org/films/santa-claus-arriving-train-stoke-station',
  },
  mace_1957_midlands_news_00041957_stations: {
    id: 'mace_1957_midlands_news_00041957_stations',
    label:
      'Midlands News: 00.04.1957: Stations of the Cross, St Judes (April 1957, Shelton) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-00041957-stations-cross-st-judes',
    url: 'https://www.macearchive.org/films/midlands-news-00041957-stations-cross-st-judes',
  },
  mace_1959_midlands_news_19101959_first_aid: {
    id: 'mace_1959_midlands_news_19101959_first_aid',
    label:
      'Midlands News: 19.10.1959: First aid competition at Town Hall, Stoke-on-Trent (19 October 1959, Stoke-on-Trent Town Hall) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-19101959-first-aid-competition-town-hall-stoke-trent',
    url: 'https://www.macearchive.org/films/midlands-news-19101959-first-aid-competition-town-hall-stoke-trent',
  },
  mace_1965_atv_today_26021965_consall_villa: {
    id: 'mace_1965_atv_today_26021965_consall_villa',
    label:
      'ATV Today: 26.02.1965: Consall Village (26 February 1965, Consall Forge / Caldon Canal) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-26021965-consall-village',
    url: 'https://www.macearchive.org/films/atv-today-26021965-consall-village',
  },
  mace_1970_atv_today_04021970_stoke_trent_e: {
    id: 'mace_1970_atv_today_04021970_stoke_trent_e',
    label:
      'ATV Today: 04.02.1970: Stoke-on-Trent Earth Tremors (4 February 1970, Fenton / Stoke-on-Trent) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-04021970-stoke-trent-earth-tremors',
    url: 'https://www.macearchive.org/films/atv-today-04021970-stoke-trent-earth-tremors',
  },
  mace_1972_atv_today_28061972_veteran_spitf: {
    id: 'mace_1972_atv_today_28061972_veteran_spitf',
    label:
      'ATV Today: 28.06.1972: Veteran Spitfire presented to Stoke-on-Trent (28 June 1972, Stoke-on-Trent / Hanley) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-28061972-veteran-spitfire-presented-stoke-trent',
    url: 'https://www.macearchive.org/films/atv-today-28061972-veteran-spitfire-presented-stoke-trent',
  },
  mace_1975_atv_today_23071975_another_earth: {
    id: 'mace_1975_atv_today_23071975_another_earth',
    label:
      'ATV Today: 23.07.1975: Another Earth Tremor in Stoke-on-Trent (23 July 1975, Trent Vale / Stoke-on-Trent) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-23071975-another-earth-tremor-stoke-trent',
    url: 'https://www.macearchive.org/films/atv-today-23071975-another-earth-tremor-stoke-trent',
  },
  mace_1975_atv_today_16091975_shelton_steel: {
    id: 'mace_1975_atv_today_16091975_shelton_steel',
    label:
      'ATV Today: 16.09.1975: Shelton Steelworks Vote Against Dispute (16 September 1975, Shelton / Etruria Steelworks) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-16091975-shelton-steelworks-vote-against-dispute',
    url: 'https://www.macearchive.org/films/atv-today-16091975-shelton-steelworks-vote-against-dispute',
  },
  mace_1978_atv_today_23101978_arthur_berry: {
    id: 'mace_1978_atv_today_23101978_arthur_berry',
    label:
      'ATV Today: 23.10.1978: Arthur Berry from Hanley (23 October 1978, Hanley) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-23101978-arthur-berry-hanley',
    url: 'https://www.macearchive.org/films/atv-today-23101978-arthur-berry-hanley',
  },
  mace_1981_atv_today_24081981_unemployment: {
    id: 'mace_1981_atv_today_24081981_unemployment',
    label:
      'ATV Today: 24.08.1981: Unemployment Survey (24 August 1981, Stoke-on-Trent / Sneyd) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-24081981-unemployment-survey',
    url: 'https://www.macearchive.org/films/atv-today-24081981-unemployment-survey',
  },
  mace_1983_central_news_30031983_stanley_ma: {
    id: 'mace_1983_central_news_30031983_stanley_ma',
    label:
      'Central News: 30.03.1983: Stanley Matthews (30 March 1983, Hanley) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: central-news-30031983-stanley-matthews',
    url: 'https://www.macearchive.org/films/central-news-30031983-stanley-matthews',
  },
  flickr_35887536884: {
    id: 'flickr_35887536884',
    label:
      'Rally in Bucknall Park whole photo (1956, hnccphvv6) — Flickr archival photograph (Flickr 35887536884)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 35887536884',
    url: 'https://www.flickr.com/photos/154059432@N04/35887536884/',
  },
  flickr_35913183623: {
    id: 'flickr_35913183623',
    label:
      'Rally in the Bucknall Park 1956 (1956, hnccphvv6) — Flickr archival photograph (Flickr 35913183623)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 35913183623',
    url: 'https://www.flickr.com/photos/154059432@N04/35913183623/',
  },
  flickr_35912081763: {
    id: 'flickr_35912081763',
    label: 'Dividy (1963–1964, hnccphvv6) — Flickr archival photograph (Flickr 35912081763)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 35912081763',
    url: 'https://www.flickr.com/photos/154059432@N04/35912081763/',
  },
  flickr_46124188345: {
    id: 'flickr_46124188345',
    label:
      "Potteries 908 908UVT (1970, Mutly's Transport Fots) — Flickr archival photograph (Flickr 46124188345)",
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 46124188345',
    url: 'https://www.flickr.com/photos/116535434@N04/46124188345/',
  },
  flickr_9668474262: {
    id: 'flickr_9668474262',
    label:
      'From the Valleys to the Potteries (1 June 1976, Lost-Albion) — Flickr archival photograph (Flickr 9668474262)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 9668474262',
    url: 'https://www.flickr.com/photos/28083135@N06/9668474262/',
  },
  flickr_8310524512: {
    id: 'flickr_8310524512',
    label:
      'A bus in the landscape. (1979, Renown) — Flickr archival photograph (Flickr 8310524512)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 8310524512',
    url: 'https://www.flickr.com/photos/22455491@N02/8310524512/',
  },
  flickr_5985050918: {
    id: 'flickr_5985050918',
    label:
      'staffs - stoniers goldenhill-comfy-lux har215c aec on hire hanley 80 JL (1980, johnmightycat1) — Flickr archival photograph (Flickr 5985050918)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 5985050918',
    url: 'https://www.flickr.com/photos/johnmightycat/5985050918/',
  },
  flickr_8230966580: {
    id: 'flickr_8230966580',
    label: 'Crew change ... again. (1980, Renown) — Flickr archival photograph (Flickr 8230966580)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 8230966580',
    url: 'https://www.flickr.com/photos/22455491@N02/8230966580/',
  },
  flickr_8331951524: {
    id: 'flickr_8331951524',
    label:
      'staffs - stoniers goldenhill ael173b still in bournemouth colours hanley mid 80 JL (c.1980, johnmightycat1) — Flickr archival photograph (Flickr 8331951524)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 8331951524',
    url: 'https://www.flickr.com/photos/johnmightycat/8331951524/',
  },
  flickr_8331951550: {
    id: 'flickr_8331951550',
    label:
      'staffs - stoniers goldenhill etj125f still in lut livery at hanley 6-80 JL (1 June 1980, johnmightycat1) — Flickr archival photograph (Flickr 8331951550)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 8331951550',
    url: 'https://www.flickr.com/photos/johnmightycat/8331951550/',
  },
  flickr_5984352083: {
    id: 'flickr_5984352083',
    label:
      'staffs - stoniers goldenhill mtx500e hanley 82 JL (1982, johnmightycat1) — Flickr archival photograph (Flickr 5984352083)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 5984352083',
    url: 'https://www.flickr.com/photos/johnmightycat/5984352083/',
  },
  flickr_7421473346: {
    id: 'flickr_7421473346',
    label:
      'Depressingly dull day in Dividy Road (1985, Renown) — Flickr archival photograph (Flickr 7421473346)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 7421473346',
    url: 'https://www.flickr.com/photos/22455491@N02/7421473346/',
  },
  flickr_7882862286: {
    id: 'flickr_7882862286',
    label: 'Dawlish Drive Daimler. (1985, Renown) — Flickr archival photograph (Flickr 7882862286)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 7882862286',
    url: 'https://www.flickr.com/photos/22455491@N02/7882862286/',
  },
  flickr_25881978834: {
    id: 'flickr_25881978834',
    label: 'A personal favourite. (1986, Renown) — Flickr archival photograph (Flickr 25881978834)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 25881978834',
    url: 'https://www.flickr.com/photos/22455491@N02/25881978834/',
  },
  flickr_5985050912: {
    id: 'flickr_5985050912',
    label:
      'staffs - stoniers goldenhill wet176l hanley 86 JL (1986, johnmightycat1) — Flickr archival photograph (Flickr 5985050912)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 5985050912',
    url: 'https://www.flickr.com/photos/johnmightycat/5985050912/',
  },
  flickr_6826073061: {
    id: 'flickr_6826073061',
    label:
      'staffs - stoniers goldenhill nck110j hanley c85 JL (c.1985, johnmightycat1) — Flickr archival photograph (Flickr 6826073061)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 6826073061',
    url: 'https://www.flickr.com/photos/johnmightycat/6826073061/',
  },
  flickr_40340023341: {
    id: 'flickr_40340023341',
    label:
      'End of the Line (27 April 1975, David Blower) — Flickr archival photograph (Flickr 40340023341)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 40340023341',
    url: 'https://www.flickr.com/photos/90214143@N04/40340023341/',
  },
  flickr_16254018078: {
    id: 'flickr_16254018078',
    label:
      'Ford Green (23 March 1976, David Blower) — Flickr archival photograph (Flickr 16254018078)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 16254018078',
    url: 'https://www.flickr.com/photos/90214143@N04/16254018078/',
  },
  flickr_32721842531: {
    id: 'flickr_32721842531',
    label:
      'Narrow Carrying...the End (1993, Water and Rails) — Flickr archival photograph (Flickr 32721842531)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 32721842531',
    url: 'https://www.flickr.com/photos/64433281@N07/32721842531/',
  },
  flickr_32722514371: {
    id: 'flickr_32722514371',
    label: 'Backloading (1993, Water and Rails) — Flickr archival photograph (Flickr 32722514371)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 32722514371',
    url: 'https://www.flickr.com/photos/64433281@N07/32722514371/',
  },
  flickr_5984616669: {
    id: 'flickr_5984616669',
    label:
      'staffs - trent x mersey x caldon canal junction etruria 10-93 JL (1 October 1993, johnmightycat1) — Flickr archival photograph (Flickr 5984616669)',
    repository: 'Flickr',
    sourceTier: 'primary',
    archiveRef: 'Flickr 5984616669',
    url: 'https://www.flickr.com/photos/johnmightycat/5984616669/',
  },
  flickr_16095139381: {
    id: 'flickr_16095139381',
    label:
      'Bucknall Hospital (2 November 2014, robmcrorie) — Flickr archival photograph (Flickr 16095139381)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 16095139381',
    url: 'https://www.flickr.com/photos/robmcrorie/16095139381/',
  },
  flickr_12778506075: {
    id: 'flickr_12778506075',
    label:
      'In urgent need of repair! (25 February 2014, stokeyouth1) — Flickr archival photograph (Flickr 12778506075)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 12778506075',
    url: 'https://www.flickr.com/photos/64109888@N02/12778506075/',
  },
  flickr_26612270361: {
    id: 'flickr_26612270361',
    label:
      'filcher - Bertie Filcher - BUCKNALL (ST. MARY) CHURCHYARD (28 April 2016, BJohncock) — Flickr archival photograph (Flickr 26612270361)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 26612270361',
    url: 'https://www.flickr.com/photos/64747639@N05/26612270361/',
  },
  flickr_26445263250: {
    id: 'flickr_26445263250',
    label:
      'waine - Albert Waine - BUCKNALL (ST. MARY) CHURCHYARD (29 April 2016, BJohncock) — Flickr archival photograph (Flickr 26445263250)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 26445263250',
    url: 'https://www.flickr.com/photos/64747639@N05/26445263250/',
  },
  flickr_26624550112: {
    id: 'flickr_26624550112',
    label:
      'Bratt - Norman Ernest Bratt - BUCKNALL (ST. MARY) CHURCHYARD (29 April 2016, BJohncock) — Flickr archival photograph (Flickr 26624550112)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 26624550112',
    url: 'https://www.flickr.com/photos/64747639@N05/26624550112/',
  },
  flickr_52157579969: {
    id: 'flickr_52157579969',
    label:
      'Grey Day Modernism - Harrison & Son Lichfield Street Hanley Stoke-on-Trent photo courtesy Stoke Sentinel pic Bert Bentley (19 June 2022, nigeldale) — Flickr archival photograph (Flickr 52157579969)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 52157579969',
    url: 'https://www.flickr.com/photos/190833885@N06/52157579969/',
  },
  flickr_52503479864: {
    id: 'flickr_52503479864',
    label:
      'Lord Nelson Pottery Works, Hanley (16 November 2022, Nigel Shuttleworth) — Flickr archival photograph (Flickr 52503479864)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 52503479864',
    url: 'https://www.flickr.com/photos/nigelphoto2011/52503479864/',
  },
  thepotteries_w81_pot_002: {
    id: 'thepotteries_w81_pot_002',
    label:
      'Hanley railway station on the Potteries Loop Line (1933) — ThePotteries.org Local Archive (POT-002)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/177.htm (1933_station)',
    url: 'https://www.thepotteries.org/photo_wk/177.htm',
  },
  thepotteries_w81_pot_003: {
    id: 'thepotteries_w81_pot_003',
    label:
      'the Grand Hotel appears in the top left corner of both photos (c.2011) — ThePotteries.org Local Archive (POT-003)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/177.htm (grand_bing)',
    url: 'https://www.thepotteries.org/photo_wk/177.htm#grand_bing',
  },
  thepotteries_w81_pot_004: {
    id: 'thepotteries_w81_pot_004',
    label:
      'Hanley station "in a deep cutting and on a very sharp curve" (1933) — ThePotteries.org Local Archive (POT-004)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/177.htm (1933_station_close)',
    url: 'https://www.thepotteries.org/photo_wk/177.htm#1933_station_close',
  },
  thepotteries_w81_pot_005: {
    id: 'thepotteries_w81_pot_005',
    label:
      'Hanley Station area on the Loop Line - 1898 (1898) — ThePotteries.org Local Archive (POT-005)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/177.htm (hanley_1898)',
    url: 'https://www.thepotteries.org/photo_wk/177.htm#hanley_1898',
  },
  thepotteries_w81_pot_006: {
    id: 'thepotteries_w81_pot_006',
    label:
      '1947 - the main City Museum and Art Gallery in Pall Mall, Hanley (1947) — ThePotteries.org Local Archive (POT-006)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/178.htm (old)',
    url: 'https://www.thepotteries.org/photo_wk/178.htm',
  },
  thepotteries_w81_pot_007: {
    id: 'thepotteries_w81_pot_007',
    label:
      'The Stoke-upon-Trent Museum is in the Public Library building (c.2011) — ThePotteries.org Local Archive (POT-007)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/178.htm (library)',
    url: 'https://www.thepotteries.org/photo_wk/178.htm#library',
  },
  thepotteries_w81_pot_009: {
    id: 'thepotteries_w81_pot_009',
    label:
      '1956 - the new City Museum and Art Gallery in Broad Street, Hanley (1956) — ThePotteries.org Local Archive (POT-009)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/178.htm (new)',
    url: 'https://www.thepotteries.org/photo_wk/178.htm#new',
  },
  thepotteries_w81_pot_010: {
    id: 'thepotteries_w81_pot_010',
    label: 'more Art Deco in Stoke-on-Trent (1957) — ThePotteries.org Local Archive (POT-010)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/176.htm (1957_store)',
    url: 'https://www.thepotteries.org/photo_wk/176.htm',
  },
  thepotteries_w81_pot_011: {
    id: 'thepotteries_w81_pot_011',
    label:
      'raised sculpted sign for the Bird in Hand (c.2011) — ThePotteries.org Local Archive (POT-011)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/176.htm (bird_hand_mural)',
    url: 'https://www.thepotteries.org/photo_wk/176.htm#bird_hand_mural',
  },
  thepotteries_w81_pot_012: {
    id: 'thepotteries_w81_pot_012',
    label:
      'art deco style Bird in Hand pub in Trent Vale, Stoke-on-Trent (c.2011) — ThePotteries.org Local Archive (POT-012)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/176.htm (bird_hand_view)',
    url: 'https://www.thepotteries.org/photo_wk/176.htm#bird_hand_view',
  },
  thepotteries_w81_pot_013: {
    id: 'thepotteries_w81_pot_013',
    label:
      'original doors with geometric design and curved handrails (c.2011) — ThePotteries.org Local Archive (POT-013)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/176.htm (bird_hand_door)',
    url: 'https://www.thepotteries.org/photo_wk/176.htm#bird_hand_door',
  },
  thepotteries_w81_pot_014: {
    id: 'thepotteries_w81_pot_014',
    label: 'Art Deco in Stoke-on-Trent (c.2011) — ThePotteries.org Local Archive (POT-014)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/175.htm (crem_front)',
    url: 'https://www.thepotteries.org/photo_wk/175.htm',
  },
  thepotteries_w81_pot_015: {
    id: 'thepotteries_w81_pot_015',
    label:
      'three of the four Gospel writers - one on each corner of the crematorium building (c.2011) — ThePotteries.org Local Archive (POT-015)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/175.htm (carmount_1)',
    url: 'https://www.thepotteries.org/photo_wk/175.htm#carmount_1',
  },
  thepotteries_w81_pot_016: {
    id: 'thepotteries_w81_pot_016',
    label:
      'carved from sandstone in the Art Deco style (c.2011) — ThePotteries.org Local Archive (POT-016)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/175.htm (carmount_2)',
    url: 'https://www.thepotteries.org/photo_wk/175.htm#carmount_2',
  },
  thepotteries_w81_pot_017: {
    id: 'thepotteries_w81_pot_017',
    label: 'Art Deco in Stoke-on-Trent (c.2011) — ThePotteries.org Local Archive (POT-017)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/175.htm (carmount_3)',
    url: 'https://www.thepotteries.org/photo_wk/175.htm#carmount_3',
  },
  thepotteries_w81_pot_018: {
    id: 'thepotteries_w81_pot_018',
    label: 'date stone 1902 (c.2011) — ThePotteries.org Local Archive (POT-018)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/179.htm (date)',
    url: 'https://www.thepotteries.org/photo_wk/179.htm',
  },
  thepotteries_w81_pot_019: {
    id: 'thepotteries_w81_pot_019',
    label:
      'entrance with the date stone and crests (c.2011) — ThePotteries.org Local Archive (POT-019)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/179.htm (entrance)',
    url: 'https://www.thepotteries.org/photo_wk/179.htm#entrance',
  },
  thepotteries_w81_pot_020: {
    id: 'thepotteries_w81_pot_020',
    label:
      'the Prince of Wales feathers - the badge of the Prince of Wales - three feathers emerging from a coronet (c.2011) — ThePotteries.org Local Archive (POT-020)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/179.htm (left)',
    url: 'https://www.thepotteries.org/photo_wk/179.htm#left',
  },
  thepotteries_w81_pot_021: {
    id: 'thepotteries_w81_pot_021',
    label:
      'Telephone Buildings, Corner Marsh Street & Trinity Street, Hanley (c.2009) — ThePotteries.org Local Archive (POT-021)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/066.htm (view)',
    url: 'https://www.thepotteries.org/photo_wk/066.htm',
  },
  thepotteries_w81_pot_022: {
    id: 'thepotteries_w81_pot_022',
    label:
      'Telephone Buildings, Corner Marsh Street & Trinity Street, Hanley (c.2009) — ThePotteries.org Local Archive (POT-022)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/066.htm (front)',
    url: 'https://www.thepotteries.org/photo_wk/066.htm#front',
  },
  thepotteries_w81_pot_023: {
    id: 'thepotteries_w81_pot_023',
    label:
      'Telephone Buildings, Corner Marsh Street & Trinity Street, Hanley (c.2009) — ThePotteries.org Local Archive (POT-023)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/066.htm (detail)',
    url: 'https://www.thepotteries.org/photo_wk/066.htm#detail',
  },
  thepotteries_w81_pot_024: {
    id: 'thepotteries_w81_pot_024',
    label:
      'Telephone Buildings, Corner Marsh Street & Trinity Street, Hanley (c.2009) — ThePotteries.org Local Archive (POT-024)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'ThePotteries.org photo_wk/066.htm (telephone_buildings)',
    url: 'https://www.thepotteries.org/photo_wk/066.htm#telephone_buildings',
  },
  va_o1376344: {
    id: 'va_o1376344',
    label:
      'Photograph by Victoria and Albert Museum (c.1900) — Victoria and Albert Museum (O1376344)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1376344',
    url: 'https://collections.vam.ac.uk/item/O1376344/',
  },
  va_o596464: {
    id: 'va_o596464',
    label:
      'Limestone Quarries at Cauldron Low by Cheek (1943) — Victoria and Albert Museum (O596464)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O596464',
    url: 'https://collections.vam.ac.uk/item/O596464/',
  },
  va_o1161586: {
    id: 'va_o1161586',
    label: 'Poster by Unknown artist (c.1900) — Victoria and Albert Museum (O1161586)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1161586',
    url: 'https://collections.vam.ac.uk/item/O1161586/',
  },
  va_o1376147: {
    id: 'va_o1376147',
    label:
      'Photograph by Victoria and Albert Museum (c.1900) — Victoria and Albert Museum (O1376147)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1376147',
    url: 'https://collections.vam.ac.uk/item/O1376147/',
  },
  va_o1767373: {
    id: 'va_o1767373',
    label:
      "Seal of the Corporation of Stoke upon Trent' by Nabney, Robert (1901) — Victoria and Albert Museum (O1767373)",
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1767373',
    url: 'https://collections.vam.ac.uk/item/O1767373/',
  },
  va_o77500: {
    id: 'va_o77500',
    label: 'Plate by Close & Co. (1850–1864) — Victoria and Albert Museum (O77500)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O77500',
    url: 'https://collections.vam.ac.uk/item/O77500/',
  },
  va_o1732238: {
    id: 'va_o1732238',
    label: 'South Façade, Barlaston by Maurice Wade (1970) — Victoria and Albert Museum (O1732238)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1732238',
    url: 'https://collections.vam.ac.uk/item/O1732238/',
  },
  va_o1732236: {
    id: 'va_o1732236',
    label: 'Canal at Longport III by Maurice Wade (1970) — Victoria and Albert Museum (O1732236)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1732236',
    url: 'https://collections.vam.ac.uk/item/O1732236/',
  },
  va_o1732237: {
    id: 'va_o1732237',
    label:
      'Scotia Brook and Works Buildings, Trubshawe by Maurice Wade (1970) — Victoria and Albert Museum (O1732237)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O1732237',
    url: 'https://collections.vam.ac.uk/item/O1732237/',
  },
  va_o281349: {
    id: 'va_o281349',
    label: 'Tile by Minton (1840–1868) — Victoria and Albert Museum (O281349)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O281349',
    url: 'https://collections.vam.ac.uk/item/O281349/',
  },
  va_o281348: {
    id: 'va_o281348',
    label: 'Tile by Minton (1840–1868) — Victoria and Albert Museum (O281348)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O281348',
    url: 'https://collections.vam.ac.uk/item/O281348/',
  },
  va_o149416: {
    id: 'va_o149416',
    label: 'Plate by Neale & Co. (of Hanley) (1778–1787) — Victoria and Albert Museum (O149416)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O149416',
    url: 'https://collections.vam.ac.uk/item/O149416/',
  },
  va_o229011: {
    id: 'va_o229011',
    label: 'Plate by Neale & Co. (of Hanley) (1778–1787) — Victoria and Albert Museum (O229011)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O229011',
    url: 'https://collections.vam.ac.uk/item/O229011/',
  },
  va_o281512: {
    id: 'va_o281512',
    label: 'Tile by Sherwin & Cotton (c.1900) — Victoria and Albert Museum (O281512)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O281512',
    url: 'https://collections.vam.ac.uk/item/O281512/',
  },
  va_o281511: {
    id: 'va_o281511',
    label: 'Tile by Sherwin & Cotton (c.1900) — Victoria and Albert Museum (O281511)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O281511',
    url: 'https://collections.vam.ac.uk/item/O281511/',
  },
  va_o281510: {
    id: 'va_o281510',
    label: 'Tile by Sherwin & Cotton (c.1900) — Victoria and Albert Museum (O281510)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O281510',
    url: 'https://collections.vam.ac.uk/item/O281510/',
  },
  va_o280386: {
    id: 'va_o280386',
    label: 'Tile by Sherwin & Cotton (c.1900) — Victoria and Albert Museum (O280386)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O280386',
    url: 'https://collections.vam.ac.uk/item/O280386/',
  },
  va_o112063: {
    id: 'va_o112063',
    label: 'Plate by Barlow, Charles (1882–1885) — Victoria and Albert Museum (O112063)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O112063',
    url: 'https://collections.vam.ac.uk/item/O112063/',
  },
  va_o149314: {
    id: 'va_o149314',
    label: 'Plate by John Ridgway & Co. (1830–1841) — Victoria and Albert Museum (O149314)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O149314',
    url: 'https://collections.vam.ac.uk/item/O149314/',
  },
  smg_aa110002836: {
    id: 'smg_aa110002836',
    label:
      'Stoke Works Drawings (1890–1923) — Science Museum Group / National Railway Museum (aa110002836)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM/SMG aa110002836',
    url: 'https://collection.sciencemuseumgroup.org.uk/documents/aa110002836',
  },
  smg_aa110067564: {
    id: 'smg_aa110067564',
    label:
      'Printed booklets of Special Rules and Regulations to be observed at specific collieries in England and Wales, made pursuant to the Coal Mines Regulations Act, 1872 (1890–1923) — Science Museum Group / National Railway Museum (aa110067564)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM/SMG aa110067564',
    url: 'https://collection.sciencemuseumgroup.org.uk/documents/aa110067564',
  },
  rail_online_p604165383: {
    id: 'rail_online_p604165383',
    label:
      'North Staffordshire Railway locomotive archival photograph (p604165383) (c.1920s) — Rail-Online Photographic Archive',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p604165383',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p604165383-4.jpg',
  },
  rail_online_p593757979: {
    id: 'rail_online_p593757979',
    label:
      'North Staffordshire Railway locomotive archival photograph (p593757979) (c.1920s) — Rail-Online Photographic Archive',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p593757979',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p593757979-4.jpg',
  },
  rail_online_p1107920436: {
    id: 'rail_online_p1107920436',
    label:
      'North Staffordshire Railway locomotive archival photograph (p1107920436) (c.1920s) — Rail-Online Photographic Archive',
    repository: 'Rail-Online Photographic Archive',
    sourceTier: 'primary',
    archiveRef: 'Rail-Online p1107920436',
    url: 'https://www.rail-online.co.uk/img/s/v-10/p1107920436-4.jpg',
  },
  loc_00651782: {
    id: 'loc_00651782',
    label:
      "Brown, Westhead, Moore, & Co's exhibit (1876) — Library of Congress Prints & Photographs Division (00651782)",
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 00651782',
    url: 'https://www.loc.gov/item/00651782/',
  },
  loc_2026687394: {
    id: 'loc_2026687394',
    label:
      '[Trademark registration by Josiah Wedgwood & Sons Ltd. for Wedgwood brand Porcelain, Stoneware, and Earthenware, Including Jasper] (1907) — Library of Congress Prints & Photographs Division (2026687394)',
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 2026687394',
    url: 'https://www.loc.gov/item/2026687394/',
  },
  loc_2022673636: {
    id: 'loc_2022673636',
    label:
      '[Trademark registration by Ridgways for Ridgways brand Earthenware] (1884) — Library of Congress Prints & Photographs Division (2022673636)',
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 2022673636',
    url: 'https://www.loc.gov/item/2022673636/',
  },
  loc_2022672650: {
    id: 'loc_2022672650',
    label:
      '[Trademark registration by Mintons for Mintons brand Pottery of Every Description] (1883) — Library of Congress Prints & Photographs Division (2022672650)',
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 2022672650',
    url: 'https://www.loc.gov/item/2022672650/',
  },
  loc_2022675494: {
    id: 'loc_2022675494',
    label:
      '[Trademark registration by G. Jones & Sons for G. J. & Sons brand Dinner, Tea, and Table China and Earthenware] (1886) — Library of Congress Prints & Photographs Division (2022675494)',
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 2022675494',
    url: 'https://www.loc.gov/item/2022675494/',
  },
  loc_2024649308: {
    id: 'loc_2024649308',
    label:
      '[Trademark registration by William Varcoe & Sons for LGV brand Certain Named Paper Stock] (1902) — Library of Congress Prints & Photographs Division (2024649308)',
    repository: 'Library of Congress',
    sourceTier: 'primary',
    archiveRef: 'LoC 2024649308',
    url: 'https://www.loc.gov/item/2024649308/',
  },
  tate_t07040: {
    id: 'tate_t07040',
    label: 'Potteries Scene by Julian Trevelyan (c.1938) — Tate Collection (T07040)',
    repository: 'Tate',
    sourceTier: 'primary',
    archiveRef: 'Tate T07040',
    url: 'https://www.tate.org.uk/art/artworks/trevelyan-potteries-scene-t07040',
  },
  tate_p11246: {
    id: 'tate_p11246',
    label: 'Six Towns / Potteries etching by Julian Trevelyan (1976) — Tate Collection (P11246)',
    repository: 'Tate',
    sourceTier: 'primary',
    archiveRef: 'Tate P11246',
    url: 'https://www.tate.org.uk/art/artworks/trevelyan-six-towns-p11246',
  },
  wellcome_rxkff3kw: {
    id: 'wellcome_rxkff3kw',
    label:
      'Proposed Derbyshire, Staffordshire and Worcestershire railway, from Uttoxeter to Walsall: enlarged plan. Lithograph, 1846. (1846) — Wellcome Collection (Wellcome rxkff3kw (V0041158))',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome rxkff3kw (V0041158)',
    url: 'https://wellcomecollection.org/works/rxkff3kw',
  },
  wellcome_ynmvxb3e: {
    id: 'wellcome_ynmvxb3e',
    label:
      'Proposed Derbyshire, Staffordshire and Worcester Railway: title page. Lithograph, 1846. (1846) — Wellcome Collection (Wellcome ynmvxb3e (V0041157))',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome ynmvxb3e (V0041157)',
    url: 'https://wellcomecollection.org/works/ynmvxb3e',
  },
  nrm_cat_co8057585: {
    id: 'nrm_cat_co8057585',
    label:
      'North Staffordshire Railway archival photograph (NRM 2004-7694) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 2004-7694 (co8057585)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8057585',
  },
  nrm_cat_co8057592: {
    id: 'nrm_cat_co8057592',
    label:
      'North Staffordshire Railway archival photograph (NRM 2004-7696) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 2004-7696 (co8057592)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8057592',
  },
  nrm_cat_co8057593: {
    id: 'nrm_cat_co8057593',
    label:
      'North Staffordshire Railway archival photograph (NRM 2004-7697) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 2004-7697 (co8057593)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8057593',
  },
  nrm_cat_co8057595: {
    id: 'nrm_cat_co8057595',
    label:
      'North Staffordshire Railway archival photograph (NRM 2004-7699) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 2004-7699 (co8057595)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8057595',
  },
  nrm_cat_co8057596: {
    id: 'nrm_cat_co8057596',
    label:
      'North Staffordshire Railway archival photograph (NRM 2004-7700) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 2004-7700 (co8057596)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8057596',
  },
  nrm_cat_co522940: {
    id: 'nrm_cat_co522940',
    label:
      'North Staffordshire Railway archival drawing (NRM 1999-8136) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1999-8136 (co522940)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co522940',
  },
  nrm_cat_co522967: {
    id: 'nrm_cat_co522967',
    label:
      'North Staffordshire Railway archival drawing (NRM 1999-8137) — catalogued-only NRM primary reference',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'NRM 1999-8137 (co522967)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co522967',
  },
  mace_1958_midlands_news_07051958_wedgwood_pottery: {
    id: 'mace_1958_midlands_news_07051958_wedgwood_pottery',
    label:
      'Midlands News: 07.05.1958: Wedgwood Pottery (1958) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-07051958-wedgwood-pottery',
    url: 'https://www.macearchive.org/films/midlands-news-07051958-wedgwood-pottery',
  },
  mace_1984_here_and_now_programme_128: {
    id: 'mace_1984_here_and_now_programme_128',
    label: 'Here and Now [Programme 128] (1984) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: here-and-now-programme-128',
    url: 'https://www.macearchive.org/films/here-and-now-programme-128',
  },
  mace_1972_atv_today_16051972_stoke_trent_bus_tour: {
    id: 'mace_1972_atv_today_16051972_stoke_trent_bus_tour',
    label:
      'ATV Today: 16.05.1972: Stoke on Trent Bus Tour (1972) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-16051972-stoke-trent-bus-tour',
    url: 'https://www.macearchive.org/films/atv-today-16051972-stoke-trent-bus-tour',
  },
  mace_1980_atv_today_23061980_railway_line_reopened: {
    id: 'mace_1980_atv_today_23061980_railway_line_reopened',
    label:
      'ATV Today: 23.06.1980: Railway Line Reopened (1980) — archival film still from MACE Archive',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-23061980-railway-line-reopened',
    url: 'https://www.macearchive.org/films/atv-today-23061980-railway-line-reopened',
  },
  lg_w86_24273_6337_botteslow_arms_1875: {
    id: 'lg_w86_24273_6337_botteslow_arms_1875',
    label:
      'The London Gazette, Issue 24273, p. 6337 (7 December 1875) — James Dabbs, Botteslow Arms Inn, Leek-road, Hanley, Beerseller',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24273, p. 6337 (7 December 1875)',
    url: 'https://www.thegazette.co.uk/London/issue/24273/page/6337',
  },
  lg_w86_26927_84_pet_1898: {
    id: 'lg_w86_26927_84_pet_1898',
    label:
      'The London Gazette, Issue 26927, p. 84 (7 January 1898) — Potteries Light Railways Order 1897 statutory notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26927, p. 84 (7 January 1898)',
    url: 'https://www.thegazette.co.uk/London/issue/26927/page/84',
  },
  lg_w86_27023_6706_pet_1898: {
    id: 'lg_w86_27023_6706_pet_1898',
    label:
      'The London Gazette, Issue 27023, p. 6706 (15 November 1898) — Potteries Electric Traction Company tramway & light railway notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27023, p. 6706 (15 November 1898)',
    url: 'https://www.thegazette.co.uk/London/issue/27023/page/6706',
  },
  lg_w86_27340_5142_pet_1901: {
    id: 'lg_w86_27340_5142_pet_1901',
    label:
      'The London Gazette, Issue 27340, p. 5142 (2 August 1901) — Potteries Electric Traction Company light railway extension notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27340, p. 5142 (2 August 1901)',
    url: 'https://www.thegazette.co.uk/London/issue/27340/page/5142',
  },
  lg_w86_27367_6851_pet_1901: {
    id: 'lg_w86_27367_6851_pet_1901',
    label:
      'The London Gazette, Issue 27367, p. 6851 (22 October 1901) — Potteries Light Railways (Extensions) notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27367, p. 6851 (22 October 1901)',
    url: 'https://www.thegazette.co.uk/London/issue/27367/page/6851',
  },
  lg_w86_27408_1049_pet_1902: {
    id: 'lg_w86_27408_1049_pet_1902',
    label:
      'The London Gazette, Issue 27408, p. 1049 (18 February 1902) — Potteries Light Railways (Extensions) Order 1902',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27408, p. 1049 (18 February 1902)',
    url: 'https://www.thegazette.co.uk/London/issue/27408/page/1049',
  },
  lg_w86_27985_259_pet_1907: {
    id: 'lg_w86_27985_259_pet_1907',
    label:
      'The London Gazette, Issue 27985, p. 259 (11 January 1907) — Potteries Electric Traction Company tramway order notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27985, p. 259 (11 January 1907)',
    url: 'https://www.thegazette.co.uk/London/issue/27985/page/259',
  },
  lg_w86_29651_6670_pet_1916: {
    id: 'lg_w86_29651_6670_pet_1916',
    label:
      'The London Gazette, Issue 29651, p. 6670 (4 July 1916) — Potteries Electric Traction Company wartime statutory notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 29651, p. 6670 (4 July 1916)',
    url: 'https://www.thegazette.co.uk/London/issue/29651/page/6670',
  },
  lg_w86_31656_14443_pet_1919: {
    id: 'lg_w86_31656_14443_pet_1919',
    label:
      'The London Gazette, Issue 31656, p. 14443 (25 November 1919) — Potteries Electric Traction Company post-war fares & powers notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 31656, p. 14443 (25 November 1919)',
    url: 'https://www.thegazette.co.uk/London/issue/31656/page/14443',
  },
  lg_w86_33166_3475_pet_1926: {
    id: 'lg_w86_33166_3475_pet_1926',
    label:
      'The London Gazette, Issue 33166, p. 3475 (28 May 1926) — Minister of Transport Potteries tramway abandonment order',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33166, p. 3475 (28 May 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33166/page/3475',
  },
  lg_w86_33445_8089_pet_1928: {
    id: 'lg_w86_33445_8089_pet_1928',
    label:
      'The London Gazette, Issue 33445, p. 8089 (7 December 1928) — Minister of Transport Potteries tramway abandonment & bus transition order',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33445, p. 8089 (7 December 1928)',
    url: 'https://www.thegazette.co.uk/London/issue/33445/page/8089',
  },
  lg_w86_33788_225_pet_1932: {
    id: 'lg_w86_33788_225_pet_1932',
    label:
      'The London Gazette, Issue 33788, p. 225 (8 January 1932) — Potteries Electric Traction Company Chancery reorganization notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33788, p. 225 (8 January 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33788/page/225',
  },
  lg_w86_33884_7375_pmt_1932: {
    id: 'lg_w86_33884_7375_pmt_1932',
    label:
      'The London Gazette, Issue 33884, p. 7375 (18 November 1932) — Potteries Motor Traction Company corporate succession notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33884, p. 7375 (18 November 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33884/page/7375',
  },
  lg_w86_47039_13788_pmt_1976: {
    id: 'lg_w86_47039_13788_pmt_1976',
    label:
      'The London Gazette, Issue 47039, p. 13788 (12 October 1976) — Potteries Motor Traction Company statutory transport notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 47039, p. 13788 (12 October 1976)',
    url: 'https://www.thegazette.co.uk/London/issue/47039/page/13788',
  },
  lg_w86_26575_7044_bucknall_bagnall_1894: {
    id: 'lg_w86_26575_7044_bucknall_bagnall_1894',
    label:
      'The London Gazette, Issue 26575, p. 7044 (30 November 1894) — Rural Deanery schedule including Bucknall-cum-Bagnall',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26575, p. 7044 (30 November 1894)',
    url: 'https://www.thegazette.co.uk/London/issue/26575/page/7044',
  },
  lg_w86_32916_2073_st_george_1924: {
    id: 'lg_w86_32916_2073_st_george_1924',
    label:
      'The London Gazette, Issue 32916, p. 2073 (7 March 1924) — St George Catholic Church, Birches Head marriage registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32916, p. 2073 (7 March 1924)',
    url: 'https://www.thegazette.co.uk/London/issue/32916/page/2073',
  },
  lg_w86_33432_6801_st_george_1928: {
    id: 'lg_w86_33432_6801_st_george_1928',
    label:
      'The London Gazette, Issue 33432, p. 6801 (23 October 1928) — St George replacement church, Birches Head marriage registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33432, p. 6801 (23 October 1928)',
    url: 'https://www.thegazette.co.uk/London/issue/33432/page/6801',
  },
  lg_w86_34565_6713_abbey_hulton_1938: {
    id: 'lg_w86_34565_6713_abbey_hulton_1938',
    label:
      'The London Gazette, Issue 34565, p. 6713 (28 October 1938) — Ecclesiastical Commissioners grant for Bucknall with Bagnall serving Abbey Hulton Estate',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34565, p. 6713 (28 October 1938)',
    url: 'https://www.thegazette.co.uk/London/issue/34565/page/6713',
  },
  lg_w86_34721_7288_st_andrew_1939: {
    id: 'lg_w86_34721_7288_st_andrew_1939',
    label:
      'The London Gazette, Issue 34721, p. 7288 (31 October 1939) — Ecclesiastical Commissioners grant for St Andrew, Sneyd Green',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34721, p. 7288 (31 October 1939)',
    url: 'https://www.thegazette.co.uk/London/issue/34721/page/7288',
  },
  lg_w86_35373_7007_st_benedict_1941: {
    id: 'lg_w86_35373_7007_st_benedict_1941',
    label:
      'The London Gazette, Issue 35373, p. 7007 (9 December 1941) — Our Lady and St Benedict, Abbey Hulton marriage registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 35373, p. 7007 (9 December 1941)',
    url: 'https://www.thegazette.co.uk/London/issue/35373/page/7007',
  },
  lg_w86_40740_1815_st_andrew_1956: {
    id: 'lg_w86_40740_1815_st_andrew_1956',
    label:
      'The London Gazette, Issue 40740, p. 1815 (27 March 1956) — Church Commissioners grant for St Andrew, Sneyd Green',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 40740, p. 1815 (27 March 1956)',
    url: 'https://www.thegazette.co.uk/London/issue/40740/page/1815',
  },
  lg_w86_42358_3785_st_maria_goretti_1961: {
    id: 'lg_w86_42358_3785_st_maria_goretti_1961',
    label:
      'The London Gazette, Issue 42358, Supplement p. 3785 (19 May 1961) — St Maria Goretti Roman Catholic Church, Bentilee marriage registration',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 42358, Supplement p. 3785 (19 May 1961)',
    url: 'https://www.thegazette.co.uk/London/issue/42358/supplement/3785',
  },
  lg_w86_15408_1153_caldon_1801: {
    id: 'lg_w86_15408_1153_caldon_1801',
    label:
      'The London Gazette, Issue 15408, p. 1153 (19 September 1801) — Caldon Canal line variation parliamentary notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 15408, p. 1153 (19 September 1801)',
    url: 'https://www.thegazette.co.uk/London/issue/15408/page/1153',
  },
  lg_w86_16522_1810_endon_branch_1811: {
    id: 'lg_w86_16522_1810_endon_branch_1811',
    label:
      'The London Gazette, Issue 16522, p. 1810 (14 September 1811) — Caldon Canal Endon branch cut parliamentary notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 16522, p. 1810 (14 September 1811)',
    url: 'https://www.thegazette.co.uk/London/issue/16522/page/1810',
  },
  lg_w86_20671_4933_churnet_1846: {
    id: 'lg_w86_20671_4933_churnet_1846',
    label:
      'The London Gazette, Issue 20671, p. 4933 (21 November 1846) — Churnet Valley Railway parliamentary notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 20671, p. 4933 (21 November 1846)',
    url: 'https://www.thegazette.co.uk/London/issue/20671/page/4933',
  },
  lg_w86_22568_4822_churnet_1861: {
    id: 'lg_w86_22568_4822_churnet_1861',
    label:
      'The London Gazette, Issue 22568, p. 4822 (22 November 1861) — North Staffordshire Railway Churnet Valley line notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22568, p. 4822 (22 November 1861)',
    url: 'https://www.thegazette.co.uk/London/issue/22568/page/4822',
  },
  lg_w86_24906_6302_froghall_1880: {
    id: 'lg_w86_24906_6302_froghall_1880',
    label:
      'The London Gazette, Issue 24906, p. 6302 (26 November 1880) — Froghall limestone railway and Caldon corridor notice',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24906, p. 6302 (26 November 1880)',
    url: 'https://www.thegazette.co.uk/London/issue/24906/page/6302',
  },
  lg_w86_56237_21_cheddleton_mbe_2001: {
    id: 'lg_w86_56237_21_cheddleton_mbe_2001',
    label:
      'The London Gazette, Issue 56237, Supplement p. 21 (16 June 2001) — Queen Birthday Honours MBE for services to Cheddleton Flint Mill Museum',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 56237, Supplement p. 21 (16 June 2001)',
    url: 'https://www.thegazette.co.uk/London/issue/56237/supplement/21',
  },
  ukla_w86_1797_caldon_leek_branch: {
    id: 'ukla_w86_1797_caldon_leek_branch',
    label:
      'UK Legislation — Trent and Mersey Canal (Caldon Leek Branch and Rudyard Reservoir) Act 1797 (37 Geo. 3 c. 36)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: '37 Geo. 3 c. 36 (1797)',
    url: 'https://www.legislation.gov.uk/apgb/Geo3/37/36',
  },
  ukla_w86_1996_churnet_valley_order: {
    id: 'ukla_w86_1996_churnet_valley_order',
    label: 'UK Legislation — The Churnet Valley Light Railway Order 1996 (SI 1996/1267)',
    repository: 'legislation.gov.uk',
    sourceTier: 'official',
    archiveRef: 'SI 1996/1267',
    url: 'https://www.legislation.gov.uk/uksi/1996/1267',
  },
  vch_w86_staffs_vol8_fenton: {
    id: 'vch_w86_staffs_vol8_fenton',
    label:
      'Victoria County History of Staffordshire, Vol. 8, pp. 205–224 — Fenton (Fenton Vivian, Fenton Culvert & Botteslow)',
    repository: 'British History Online (Victoria County History)',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8, pp. 205–224',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp205-224',
  },
  he_listed_1195801: {
    id: 'he_listed_1195801',
    label:
      'Historic England Grade II Listed Building 1195801 — Ford Hayes Farmhouse, Hayes Lane, Bucknall / Ubberley (listed 27 November 1989; birthplace of Hugh Bourne)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1195801 (Grade II; SJ9247146169; Planning Data entity 31652548)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1195801',
  },
  ia_petty_1860_primitive_methodist: {
    id: 'ia_petty_1860_primitive_methodist',
    label:
      'John Petty, The History of the Primitive Methodist Connexion (1860) — Hugh Bourne birthplace at Fordhays (noting 7 April 1772 date variant vs. 3 April 1772 in DNB/NHLE), Bemersley move, and 1808 expulsion',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive historyprimitiv01pettgoog (Petty 1860)',
    url: 'https://archive.org/details/historyprimitiv01pettgoog',
  },
  vch_staffs_vol8_stoke_buildings_manors: {
    id: 'vch_staffs_vol8_stoke_buildings_manors',
    label:
      'Victoria County History of Staffordshire, Vol. 8, pp. 173–188 — Stoke-upon-Trent: Buildings, manors and estates (1759/1763/1765 turnpikes, 1840 Stoke-to-Endon road Act 3 & 4 Vic. c. 116 built by 1842, 1868 railway bridge, ancient River Trent bridges, and 1849 Fenton & Botteslow tithe commutation £183 0s. 1d.)',
    repository: 'British History Online (Victoria County History)',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8, pp. 173–188 (1963)',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp173-188',
  },
  hansard_1983_07_25_caldon_canal: {
    id: 'hansard_1983_07_25_caldon_canal',
    label:
      'UK Parliament Hansard HL Deb 25 July 1983 — Caldon Canal commercial carrying decline and British Waterways Board maintenance',
    repository: 'UK Parliament (Hansard)',
    sourceTier: 'official',
    archiveRef: 'HL Deb 25 July 1983 (5694e7f3-e2d7-4945-b793-4a3e7edf5eb8)',
    url: 'https://hansard.parliament.uk/Lords/1983-07-25/debates/5694e7f3-e2d7-4945-b793-4a3e7edf5eb8/BritishWaterwaysBoard',
  },
  ia_lewis_1831_vol1_bagnall: {
    id: 'ia_lewis_1831_vol1_bagnall',
    label:
      'Samuel Lewis, A Topographical Dictionary of England (1831), Vol. 1, p. 81 — Bagnall (3½ miles N.E. from Hanley; 1807 statutory separation from Stoke-upon-Trent; £200 private benefaction & £400 royal bounty)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Samuel Lewis (1831) Vol. 1, p. 81 (b28406679_0001)',
    url: 'https://archive.org/details/b28406679_0001',
  },
  ia_lewis_1831_vol1_bermersley: {
    id: 'ia_lewis_1831_vol1_bermersley',
    label:
      'Samuel Lewis, A Topographical Dictionary of England (1831), Vol. 1, p. 148 — Bermersley (6½ miles N.N.E. from Newcastle-under-Lyme; 190 inhabitants in Norton-on-the-Moors parish)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Samuel Lewis (1831) Vol. 1, p. 148 (b28406679_0001)',
    url: 'https://archive.org/details/b28406679_0001/page/148/mode/1up',
  },
  ia_lewis_1831_vol3_norton_on_the_moors: {
    id: 'ia_lewis_1831_vol3_norton_on_the_moors',
    label:
      'Samuel Lewis, A Topographical Dictionary of England (1831), Vol. 3, p. 420 — Norton-on-the-Moors (2½ miles N. by E. from Hanley; 1,983 inhabitants; Caldon Canal; Hugh Ford 1730 bequest; note: Lewis misprints church dedication as St James—actual dedication is St Bartholomew)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Samuel Lewis (1831) Vol. 3, p. 420 (b28406679_0003)',
    url: 'https://archive.org/details/b28406679_0003',
  },
  ia_lewis_1831_bucknall: {
    id: 'ia_lewis_1831_bucknall',
    label:
      'Samuel Lewis, A Topographical Dictionary of England (1831), p. 298 — Bucknall (joint parish with Bagnall, 1½ mile E. from Hanley; 1807 separation from Stoke-upon-Trent; St Mary church; William Shallcross 1719 £5 rent-charge)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Samuel Lewis (1831) p. 298 (atopographicald02lewigoog)',
    url: 'https://archive.org/details/atopographicald02lewigoog',
  },
  he_listed_1268665: {
    id: 'he_listed_1268665',
    label:
      'Historic England Grade II Listed Building 1268665 — Moorlands Hospital (former Leek Poor Law Union Workhouse), Ashbourne Road, Leek (53.102605, -2.009975)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1268665 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1268665',
  },
  he_listed_1399864: {
    id: 'he_listed_1399864',
    label:
      'Historic England Grade II Listed Building 1399864 — Church of the Sacred Heart and Boundary Walls, Jasper Street, Hanley (1889–91 by H. V. Krolow & R. Scrivener & Sons; 53.021341, -2.173673)',
    repository: 'Historic England',
    sourceTier: 'official',
    archiveRef: 'NHLE 1399864 (Grade II)',
    url: 'https://historicengland.org.uk/listing/the-list/list-entry/1399864',
  },
  wellcome_y2fw37n3_hanley_moh_1893: {
    id: 'wellcome_y2fw37n3_hanley_moh_1893',
    label:
      'Wellcome Collection (y2fw37n3) — Hanley County Borough Medical Officer of Health Annual Report (1893: 122 scarlet fever removals to Bucknall Isolation Hospital)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work y2fw37n3 (Hanley MOH Report 1893)',
    url: 'https://wellcomecollection.org/works/y2fw37n3',
  },
  wellcome_unzmf9fq_hanley_moh_1894: {
    id: 'wellcome_unzmf9fq_hanley_moh_1894',
    label:
      'Wellcome Collection (unzmf9fq) — Hanley County Borough Medical Officer of Health Annual Report (1894: 121 Bucknall Hospital removals; 1.6% hospital vs 7.3% home scarlet fever mortality)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work unzmf9fq (Hanley MOH Report 1894)',
    url: 'https://wellcomecollection.org/works/unzmf9fq',
  },
  wellcome_mjcnvnuj_hanley_moh_1898: {
    id: 'wellcome_mjcnvnuj_hanley_moh_1898',
    label:
      'Wellcome Collection (mjcnvnuj) — Hanley County Borough Medical Officer of Health Annual Report (1898: 279 scarlet fever removals to Bucknall Isolation Hospital)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work mjcnvnuj (Hanley MOH Report 1898)',
    url: 'https://wellcomecollection.org/works/mjcnvnuj',
  },
  wellcome_nhusfgvk_hanley_moh_1904: {
    id: 'wellcome_nhusfgvk_hanley_moh_1904',
    label:
      'Wellcome Collection (nhusfgvk) — Hanley County Borough Medical Officer of Health Annual Report (1904: Joint Hospital Board typhoid bed plans & Bucknall New Road sanitary returns)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work nhusfgvk (Hanley MOH Report 1904)',
    url: 'https://wellcomecollection.org/works/nhusfgvk',
  },
  wellcome_ad4kapfc_hanley_sewage_1904: {
    id: 'wellcome_ad4kapfc_hanley_sewage_1904',
    label:
      'Wellcome Collection (ad4kapfc) — Sewage Disposal at Hanley: Report by County Medical Officer of Health on Experimental Disposal Plant (1904)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome Collection Work ad4kapfc (Hanley Sewage Report 1904)',
    url: 'https://wellcomecollection.org/works/ad4kapfc',
  },
  sca_sd1532_eastwood_vale_infants_punishment_book: {
    id: 'sca_sd1532_eastwood_vale_infants_punishment_book',
    label:
      'Stoke-on-Trent City Archives SD 1532 (N13593336) — Eastwood Vale Infants School, Hanley: Punishment Book (1888–1911)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1532 (TNA Discovery N13593336)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13593336',
  },
  ia_cce_1868_69_report_106851: {
    id: 'ia_cce_1868_69_report_106851',
    label:
      'Report of the Committee of Council on Education with Appendix (1868–69) — Parliamentary School Grant Returns for Bucknall & Hanley',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef:
      'Committee of Council on Education Report 1868–69 (IA india.history.resource.106851)',
    url: 'https://archive.org/details/india.history.resource.106851',
  },
  ia_cce_1869_70_report_112436: {
    id: 'ia_cce_1869_70_report_112436',
    label:
      'Report of the Committee of Council on Education with Appendix (1869–70) — Bucknall National School Baseline Attendance Return (45 Pupils)',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef:
      'Committee of Council on Education Report 1869–70 (IA india.history.resource.112436)',
    url: 'https://archive.org/details/india.history.resource.112436',
  },
  ia_cce_1891_92_report_grea: {
    id: 'ia_cce_1891_92_report_grea',
    label:
      'Report of the Committee of Council on Education (England and Wales), 1891–92 (pp. 765–769) — Bucknall School Growth to 428 Places & 302 Average Attendance',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef:
      'Committee of Council on Education Report 1891–92 pp. 765–769 (IA reportofcommitte1891grea)',
    url: 'https://archive.org/details/reportofcommitte1891grea/page/765/mode/1up',
  },
  ia_board_of_ed_schools_parliamentary_grants: {
    id: 'ia_board_of_ed_schools_parliamentary_grants',
    label:
      'Board of Education — Schools in Receipt of Parliamentary Grants & Grants Paid to School Boards (Hanley, Stoke-upon-Trent & Bucknall Returns)',
    repository: 'Internet Archive (UK Parliamentary Papers)',
    sourceTier: 'official',
    archiveRef: 'Board of Education Parliamentary Grants Return (IA schoolsinreceip00unkngoog)',
    url: 'https://archive.org/details/schoolsinreceip00unkngoog',
  },
  sro_q_rua_7_stipendiary_justice_accounts_1863: {
    id: 'sro_q_rua_7_stipendiary_justice_accounts_1863',
    label:
      'Staffordshire Record Office Q/RUa/7 — Staffordshire Potteries Stipendiary Justice Act: Abstracts of Accounts (1863)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO Q/RUa/7 (TNA Discovery a94ddf7a-d22a-47c5-a2db-a011531ccde6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a94ddf7a-d22a-47c5-a2db-a011531ccde6',
  },
  sro_d3612_8_2_2_hanley_licensing_minutes_1882_1898: {
    id: 'sro_d3612_8_2_2_hanley_licensing_minutes_1882_1898',
    label:
      'Staffordshire Record Office D3612/8/2/2 — Hanley Borough Licensing Justices Minute Book (1882–1898)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3612/8/2/2 (TNA Discovery 8eb1d90c-3c6a-4903-ada1-abf3e2c1f583)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/8eb1d90c-3c6a-4903-ada1-abf3e2c1f583',
  },
  sro_d4347_b_3_46_lucy_wedgwood_police_court_diary_1920_1924: {
    id: 'sro_d4347_b_3_46_lucy_wedgwood_police_court_diary_1920_1924',
    label:
      'Staffordshire Record Office D4347/B/3/46 — "Police Court Diary" of Lucy Wedgwood, Sworn as a JP at Hanley on 27 September 1920 (1920–1924)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D4347/B/3/46 (TNA Discovery 16aaabf4-31b7-4e45-b8b0-8e1db55dd54f)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/16aaabf4-31b7-4e45-b8b0-8e1db55dd54f',
  },
  sca_c_pc_14_stoke_borough_police_1885_1968: {
    id: 'sca_c_pc_14_stoke_borough_police_1885_1968',
    label:
      'Stoke-on-Trent City Archives C/PC/14 (N14671746) — Hanley & Stoke-on-Trent Borough Police Additional Records (1885–1968)',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA C/PC/14 (TNA Discovery N14671746)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N14671746',
  },
  sro_d876_add_sneyd_1896_1949: {
    id: 'sro_d876_add_sneyd_1896_1949',
    label:
      'Staffordshire Record Office D 876 Add (N13581713) — Sneyd Collieries Ltd. business and colliery records (1896–1949)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D 876 Add (TNA Discovery N13581713, 1896–1949)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13581713',
  },
  wsas_vol11_p175_delves_burgherssh_concord_1365: {
    id: 'wsas_vol11_p175_delves_burgherssh_concord_1365',
    label:
      'William Salt Archaeological Society Vol. 11 (1890), p. 175 No. 2 — Final Concord (1 July & 13 October 1365, 39 Edw. III): John de Delves, Kt. & Bartholomew de Burgherssh, Kt., manor of Buckenale (Bucknall) with 30 named tenants including William de Blakelowe & Katherine de Buckenhale (200 marks)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 11 (1890), p. 175 No. 2 (IA collectionsforhi11staf, leaf n183)',
    url: 'https://archive.org/details/collectionsforhi11staf/page/n183/mode/1up',
  },
  wsas_vol6_pt1_p277_quo_warranto_1292_93: {
    id: 'wsas_vol6_pt1_p277_quo_warranto_1292_93',
    label:
      'William Salt Archaeological Society Vol. 6 Pt. 1 (1885), p. 277 — Stafford Assize Roll Quo Warranto (21 Edw. I, 1292–93): competing free warren claims in Bokenhale/Bockenhale/Bukenhale (Bucknall) by Theobald de Verdun/Verdon (under Henry III charter to John de Verdon) and Robert de Staundon (under Edward I charter)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 6 Pt. 1 (1885), p. 277 (IA collectionsforhi61staf, leaf n295)',
    url: 'https://archive.org/details/collectionsforhi61staf/page/n295/mode/1up',
  },
  nmrs_coal_mining_accidents_bucknall_ubberley_1900_1904: {
    id: 'nmrs_coal_mining_accidents_bucknall_ubberley_1900_1904',
    label:
      'Northern Mine Research Society — UK Coal Mining Accidents and Deaths 1900–1991 (Location = Bucknall): 3 Ubberley Colliery rows (1900–1904: Peter Leadbetter, Arthur Prince, Edward Phelps; unmarked convention not asserted as deaths without inspector reports)',
    repository: 'Northern Mine Research Society (NMRS)',
    sourceTier: 'secondary',
    archiveRef:
      'NMRS Coal Mining Accidents 1900–1991 (Location=Bucknall: records 46617, 63191, 61013)',
    url: 'https://www.nmrs.org.uk/coal-mining-accidents-deaths/?search_field=location&operator=%3D&value=Bucknall&submit_button=Search',
  },
  nmrs_coal_mining_accidents_northwood_hanley_1900_1911: {
    id: 'nmrs_coal_mining_accidents_northwood_hanley_1900_1911',
    label:
      'Northern Mine Research Society — UK Coal Mining Accidents and Deaths 1900–1991 (Mine/Quarry Name = Northwood): 10 Northwood Colliery, Hanley rows (1900–1911: Arthur Dyde, Edward Clewes, I.W. Shipley, Thomas Bagnall, Edward Alcock, Thomas Perry, Eli Malbon, John Jones, Thomas Jackson, Edward Trevor Williams)',
    repository: 'Northern Mine Research Society (NMRS)',
    sourceTier: 'secondary',
    archiveRef: 'NMRS Coal Mining Accidents 1900–1991 (Mine=Northwood: 10 Hanley rows, 1900–1911)',
    url: 'https://www.nmrs.org.uk/coal-mining-accidents-deaths/?search_field=mine_quarry_name&operator=%3D&value=Northwood&submit_button=Search',
  },
  open_domesday_norton_sj8951: {
    id: 'open_domesday_norton_sj8951',
    label:
      'Open Domesday — Norton-in-the-Moors (SJ8951, Phillimore 11,19; Pirehill Hundred, Staffordshire, 1086)',
    repository: 'Open Domesday',
    sourceTier: 'secondary',
    archiveRef: 'Open Domesday SJ8951 (Phillimore 11,19, Norton-in-the-Moors)',
    url: 'https://opendomesday.org/place/SJ8951/norton-in-the-moors/',
  },
  wsas_vol3_pt1_p170_de_verdun_fine_1204: {
    id: 'wsas_vol3_pt1_p170_de_verdun_fine_1204',
    label:
      'William Salt Archaeological Society Vol. 3 Pt. 1 (1882), pp. 170–171 — Worcester Final Concord (20 August 1204, 6 John): dower fine granting 40s. rent from Henry de Verdon for his tenement in Buckenhale (Bucknall, co. Stafford)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS Vol. 3 Pt. 1 (1882), pp. 170–171 (IA collectionsforhi03staf)',
    url: 'https://archive.org/details/collectionsforhi03staf/page/170/mode/1up',
  },
  academic_hagger_1998_de_verdun_thesis: {
    id: 'academic_hagger_1998_de_verdun_thesis',
    label:
      'Mark S. Hagger (1998), The De Verdun Family in England, Ireland and Wales, 1066–1316 (PhD Thesis, University of St Andrews, handle/10023/2731; Table 5.4 flagged conjectural)',
    repository: 'University of St Andrews Research Repository',
    sourceTier: 'secondary',
    archiveRef: 'St Andrews PhD Thesis (1998), handle/10023/2731',
    url: 'https://research-repository.st-andrews.ac.uk/handle/10023/2731',
  },
  sro_d593_b_1_20_sutherland_deeds_n13838792: {
    id: 'sro_d593_b_1_20_sutherland_deeds_n13838792',
    label:
      'Staffordshire Record Office D593/B/1/20 (TNA Discovery N13838792) — Sutherland / Trentham medieval title deeds series parent confirmation',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D593/B/1/20 (TNA Discovery N13838792)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13838792',
  },
  epns_staffs_hylton_1255: {
    id: 'epns_staffs_hylton_1255',
    label:
      'English Place-Name Society (EPNS) Staffordshire — Hylton (1255, citing SRO D593/B/1/20/1/4)',
    repository: 'English Place-Name Society (EPNS Staffordshire)',
    sourceTier: 'secondary',
    archiveRef: 'EPNS Staffordshire: Hylton (1255, SRO D593/B/1/20/1/4)',
    url: 'https://staffordshireplacenames.esdm.co.uk/placenames/place-name/074b20c9-6828-43d8-a950-982ae58e2f05',
  },
  epns_staffs_fenton_1255: {
    id: 'epns_staffs_fenton_1255',
    label:
      'English Place-Name Society (EPNS) Staffordshire — Fenton (1255, citing SRO D593/B/1/20/1/5)',
    repository: 'English Place-Name Society (EPNS Staffordshire)',
    sourceTier: 'secondary',
    archiveRef: 'EPNS Staffordshire: Fenton (1255, SRO D593/B/1/20/1/5)',
    url: 'https://staffordshireplacenames.esdm.co.uk/placenames/place-name/96fc359b-4c71-4355-a104-c169ee0f294a',
  },
  epns_staffs_normanecothe_13c: {
    id: 'epns_staffs_normanecothe_13c',
    label:
      'English Place-Name Society (EPNS) Staffordshire — Normanecothe mill (13th century, citing SRO D593/B/1/20; distinct from Bucknall Mill D3272/5/11/1)',
    repository: 'English Place-Name Society (EPNS Staffordshire)',
    sourceTier: 'secondary',
    archiveRef: 'EPNS Staffordshire: Normanecothe (13th c., SRO D593/B/1/20)',
    url: 'https://staffordshireplacenames.esdm.co.uk/placenames/place-name/fe8234ba-bd20-46eb-8343-fae70a2105df',
  },
  wsas_1921_bradnop_deed_64_1306: {
    id: 'wsas_1921_bradnop_deed_64_1306',
    label:
      'William Salt Archaeological Society 1921 (Ser. 3 Vol. 45), Staffordshire Deeds No. 64 (1306) — Hulton Abbey Bradnop deed',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'WSAS 1921 (Ser. 3 Vol. 45), Staffordshire Deeds No. 64 (1306, IA collectionsforhi345staf)',
    url: 'https://archive.org/details/collectionsforhi345staf/page/n25/mode/1up',
  },
  sro_d3272_5_13_6_hulton_abbey_bradnop_1343: {
    id: 'sro_d3272_5_13_6_hulton_abbey_bradnop_1343',
    label:
      'Staffordshire Record Office D3272/5/13/6 (1343) — Deed concerning all land held by the Abbot of Hulton in Olvehawe in Bradnop',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272/5/13/6 (TNA Discovery 726e9bc8-4ad9-43bb-a801-0c256f0ea35f, 1343)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/726e9bc8-4ad9-43bb-a801-0c256f0ea35f',
  },
  wsas_1921_hearth_tax_1666_norton_moors: {
    id: 'wsas_1921_hearth_tax_1666_norton_moors',
    label:
      'William Salt Archaeological Society 1921 (Ser. 3 Vol. 45), pp. 169–170 — 1666 Staffordshire Hearth Tax: Norton-in-the-Moors constablewick (58 chargeable, 94 hearths, 26 exempt)',
    repository: 'William Salt Archaeological Society / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'WSAS 1921 (Ser. 3 Vol. 45), pp. 169–170 (IA collectionsforhi345staf)',
    url: 'https://archive.org/details/collectionsforhi345staf/page/169/mode/1up',
  },
  ia_hunt_mineral_statistics_1879: {
    id: 'ia_hunt_mineral_statistics_1879',
    label:
      'Robert Hunt (1880), Mineral Statistics of the United Kingdom for the Year 1879 (pp. 211–212) — Ubberley Hall (John Harp & Son), Hanley and Bucknall (New Hanley and Bucknall Co.), Bucknall and Townsend (Elijah Lingard), and North Wood (Ivy House & Northwood Colliery Co. Ltd, marked "* Not working")',
    repository: 'Internet Archive (HM Mining Record Office)',
    sourceTier: 'official',
    archiveRef:
      'Hunt, Mineral Statistics for 1879 (1880), pp. 211–212 (IA mineralstatisti07huntgoog)',
    url: 'https://archive.org/details/mineralstatisti07huntgoog/page/211/mode/1up',
  },
  academic_cooke_2021_midland_history_potteries_sport: {
    id: 'academic_cooke_2021_midland_history_potteries_sport',
    label:
      'Martyn Dean Cooke (2021), "The Development of Sport in the Potteries during the Nineteenth Century: An Initial Survey", Midland History, Vol. 46, Issue 2, pp. 178–191',
    repository: 'Midland History (Taylor & Francis)',
    sourceTier: 'secondary',
    archiveRef:
      'Midland History Vol. 46 Issue 2 (2021), pp. 178–191, DOI 10.1080/0047729X.2021.1921427',
    url: 'https://doi.org/10.1080/0047729X.2021.1921427',
  },
  sro_d421_2_6_staffs_wvs_mar_1940: {
    id: 'sro_d421_2_6_staffs_wvs_mar_1940',
    label:
      'Staffordshire Record Office D421/2/6 (March 1940) — Women’s Voluntary Services (WVS) for Civil Defence: Centre Leader’s Conference papers (county-level)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D421/2/6 (TNA Discovery a643e541-60b6-4371-9430-9a9b0132bf9b)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a643e541-60b6-4371-9430-9a9b0132bf9b',
  },
  sro_d421_2_7_staffs_wvs_nov_1940: {
    id: 'sro_d421_2_7_staffs_wvs_nov_1940',
    label:
      'Staffordshire Record Office D421/2/7 (November 1940) — Women’s Voluntary Services (WVS) for Civil Defence: evacuation and refuges papers (county-level)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D421/2/7 (TNA Discovery 61251ed7-956b-4cd0-98f7-d9bda31370ac)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/61251ed7-956b-4cd0-98f7-d9bda31370ac',
  },
  sro_d421_2_9_staffs_wvs_1940: {
    id: 'sro_d421_2_9_staffs_wvs_1940',
    label:
      'Staffordshire Record Office D421/2/9 (1940) — Women’s Voluntary Services (WVS) for Civil Defence: Region 9 evacuees and ARP canteens papers (county-level)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D421/2/9 (TNA Discovery 5fff7d97-b573-4457-8d50-b52893207676)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/5fff7d97-b573-4457-8d50-b52893207676',
  },
  sro_d421_2_12_staffs_wvs_jul_1941: {
    id: 'sro_d421_2_12_staffs_wvs_jul_1941',
    label:
      'Staffordshire Record Office D421/2/12 (July 1941) — Women’s Voluntary Services (WVS) for Civil Defence: monthly report including rest centres (county-level)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D421/2/12 (TNA Discovery 59154f11-2d53-4e2a-8927-2e9be59f92e6)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/59154f11-2d53-4e2a-8927-2e9be59f92e6',
  },
  sro_d1002_staffs_wla_1939_1943: {
    id: 'sro_d1002_staffs_wla_1939_1943',
    label:
      'Staffordshire Record Office D1002 (1939–1943) — Staffordshire Women’s Land Army (WLA) records (1940 member lists D1002/2/5, 1st Inter County Conference D1002/1/5, enrolment/billeting D1002/3, 1942 uniform rationing D1002/4/4)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D1002 (TNA Discovery d1f6db5f-0149-4382-bed4-46ca356f8bb8)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/d1f6db5f-0149-4382-bed4-46ca356f8bb8',
  },
  dro_d231m_e5086_lees_bucknall_eaves_1710: {
    id: 'dro_d231m_e5086_lees_bucknall_eaves_1710',
    label:
      'Derbyshire Record Office D231M/E5086 (c. 1710) — Lees of Bucknall: case paper (Jeremy Adey formerly of Stoke v Matthew Burton) concerning estate in Bucknall Eaves',
    repository: 'Derbyshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'DRO D231M/E5086 (TNA Discovery a3ff2369-fbd6-43ef-9ad9-8280e1c3a998)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a3ff2369-fbd6-43ef-9ad9-8280e1c3a998',
  },
  sro_d3272_5_10_2_5_bucknall_hanley_farms_1783: {
    id: 'sro_d3272_5_10_2_5_bucknall_hanley_farms_1783',
    label:
      'Staffordshire Record Office D3272/5/10/2-5 (1783–1788) — Deeds for messuages and farms in Hanley, Bucknall, and Chapel Chorlton',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272/5/10/2-5 (TNA Discovery 7d898336-48b8-4e41-b72f-f99ad8bb875e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7d898336-48b8-4e41-b72f-f99ad8bb875e',
  },
  sro_d3272_5_20_2_50_bucknall_near_yeld_1859: {
    id: 'sro_d3272_5_20_2_50_bucknall_near_yeld_1859',
    label:
      'Staffordshire Record Office D3272/5/20/2/50 (1859) — Messuage divided into two dwelling houses in Bucknall with lands called Near Yeld Meadow',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272/5/20/2/50 (TNA Discovery 71baec15-7580-4d75-8f7c-86ce2e3b2086)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/71baec15-7580-4d75-8f7c-86ce2e3b2086',
  },
  sca_sd1256_fpp7_834_bucknall_mill_auction_1834: {
    id: 'sca_sd1256_fpp7_834_bucknall_mill_auction_1834',
    label:
      'Stoke-on-Trent City Archives SD1256/FPP7/834 (12 November 1834) — Frederick Wright Tomlinson, solicitor: auction sale poster for water, flint, and colour mill and lands',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD1256/FPP7/834 (TNA Discovery ac8cf468-be9c-48d0-aa3f-dbf6435212cf)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/ac8cf468-be9c-48d0-aa3f-dbf6435212cf',
  },
  sca_sd1256_fl2_829_brownfields_bentilee_1829: {
    id: 'sca_sd1256_fl2_829_brownfields_bentilee_1829',
    label:
      'Stoke-on-Trent City Archives SD1256/FL2/829 (1829) — Adams & Tomlinson v Buckland: action for ejectment from messuage at Brownfields and Bentilee',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD1256/FL2/829 (TNA Discovery 17e0251c-0e31-44de-9e01-58cee9519a23)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/17e0251c-0e31-44de-9e01-58cee9519a23',
  },
  sro_d5226_43_holly_greave_farm_bentilee_1873: {
    id: 'sro_d5226_43_holly_greave_farm_bentilee_1873',
    label:
      'Staffordshire Record Office D5226/43 (29 May 1873) — Sale particulars with plan for Holly Greave Farm, Bentilee',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5226/43 (TNA Discovery 865db54b-2e70-4da0-b313-8a619d98f270)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/865db54b-2e70-4da0-b313-8a619d98f270',
  },
  sro_d5569_1_81_normacot_allotments_1920: {
    id: 'sro_d5569_1_81_normacot_allotments_1920',
    label:
      'Staffordshire Record Office D5569/1/81 (31 December 1920) — Draft conveyance of allotment gardens in Normacot, Longton, Stoke-on-Trent Borough',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5569/1/81 (TNA Discovery 985c1dad-c9bf-4345-8680-b7eff06bc44e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/985c1dad-c9bf-4345-8680-b7eff06bc44e',
  },
  sro_d4452_4_12_21_water_st_allotments_1940: {
    id: 'sro_d4452_4_12_21_water_st_allotments_1940',
    label:
      'Staffordshire Record Office D4452/4/12/21 (10 December 1940) — Wartime Dig-for-Victory lease of land at Water Street, Stoke-on-Trent, for allotments by Thomas Shortland of Grove Farm, Fenton',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D4452/4/12/21 (TNA Discovery 169bd8c4-b5b6-4c8f-9671-ba0d5d0e698e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/169bd8c4-b5b6-4c8f-9671-ba0d5d0e698e',
  },
  sro_q_sb_eph_1808_simpson_hanley_fire: {
    id: 'sro_q_sb_eph_1808_simpson_hanley_fire',
    label:
      'Staffordshire Record Office Q/SB/Eph. 1808 (1808) — Estimate of fire damage at the Hanley earthenware factory of Miss Margaret Simpson, occupied by John Yates',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO Q/SB/Eph. 1808 (TNA Discovery fa109178-5211-4ef5-bb80-0f09e910efd0)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/fa109178-5211-4ef5-bb80-0f09e910efd0',
  },
  sro_dw1733_c_3_102_berry_hill_valuation_1806: {
    id: 'sro_dw1733_c_3_102_berry_hill_valuation_1806',
    label:
      'Staffordshire Record Office D(W)1733/C/3/102 (22 May 1806) — Wright’s valuation of coal mines at Berry Hill, Stoke-on-Trent',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D(W)1733/C/3/102 (TNA Discovery 444e7085-c29c-44c5-bcdd-37df6f5c111e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/444e7085-c29c-44c5-bcdd-37df6f5c111e',
  },
  sro_d4245_5_1_meakin_cricket_scrapbook_1907: {
    id: 'sro_d4245_5_1_meakin_cricket_scrapbook_1907',
    label:
      'Staffordshire Record Office D4245/5/1 (1907–1955) — Bernard Meakin’s cricketing scrapbook containing cuttings and photographs (c. 1907–1949)',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D4245/5/1 (TNA Discovery c44c4e4c-93f4-4171-b522-acd6db37182c)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c44c4e4c-93f4-4171-b522-acd6db37182c',
  },
  sro_d4998_c_5_meakin_cricket_scorebook: {
    id: 'sro_d4998_c_5_meakin_cricket_scorebook',
    label:
      'Staffordshire Record Office D4998/C/5 — Cricket score book of J. F. Meakin’s private matches in North Staffordshire',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D4998/C/5 (TNA Discovery 23764b97-2512-48f2-84f8-c2c93e5a7342)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/23764b97-2512-48f2-84f8-c2c93e5a7342',
  },
  sca_sd1326_theatre_royal_hanley_1950_2000: {
    id: 'sca_sd1326_theatre_royal_hanley_1950_2000',
    label:
      'Stoke-on-Trent City Archives SD 1326 (1950–2000) — Theatre Royal, Hanley, archival records',
    repository: 'Stoke-on-Trent City Archives',
    sourceTier: 'primary',
    archiveRef: 'SCA SD 1326 (TNA Discovery N13652297)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/N13652297',
  },
  sro_d5226_121_victoria_hall_hanley_1893: {
    id: 'sro_d5226_121_victoria_hall_hanley_1893',
    label:
      'Staffordshire Record Office D5226/121 (19 June 1893) — Programme for Unionist Demonstration at Victoria Hall, Hanley',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D5226/121 (TNA Discovery a0f33bfa-7f95-404e-9f7b-5c16bea70c72)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/a0f33bfa-7f95-404e-9f7b-5c16bea70c72',
  },
  sro_d1798_hm48_4_1_2_lower_market_hanley_1821: {
    id: 'sro_d1798_hm48_4_1_2_lower_market_hanley_1821',
    label:
      'Staffordshire Record Office D1798/HM48/4/1/2 (1821–1828) — Deeds to Lower Market Place, Hanley',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D1798/HM48/4/1/2 (TNA Discovery 2769689b-d095-4340-9219-ac9ef5397dce)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/2769689b-d095-4340-9219-ac9ef5397dce',
  },
  sro_d1502_21_22_market_street_hanley_1900: {
    id: 'sro_d1502_21_22_market_street_hanley_1900',
    label:
      'Staffordshire Record Office D1502/21/22 (1900) — Plans of proposed additions to premises at Market Street, Hanley',
    repository: 'Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'SRO D1502/21/22 (TNA Discovery 125654d8-9b70-4168-93b5-2a2089c5aa3e)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/125654d8-9b70-4168-93b5-2a2089c5aa3e',
  },
  ward_1843_bucknall_st_marys_rebuilding: {
    id: 'ward_1843_bucknall_st_marys_rebuilding',
    label:
      'John Ward, The Borough of Stoke-upon-Trent (1843), pp. 295 & 527–528 — Bucknall St Mary’s earlier wooden church, Hulton Abbey stone tradition, 1718 stone rebuilding inscription ("Ligna lapis fiunt, Samuel Lea, curate.—W. Adams, warden.—1718."), and p. 528 1719 will of William Shallcross (£5/year rent-charge out of Blakelow farm for twelve poor children)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'Ward (1843), pp. 295, 527–528 (IA boroughstokeupo01wardgoog, leaves n343, n587–n588)',
    url: 'https://archive.org/details/boroughstokeupo01wardgoog/page/295/mode/2up',
  },
  loc_2020708333: {
    id: 'loc_2020708333',
    label:
      'Library of Congress 2020708333: Trademark registration by Doulton & Co. for Doulton Burslem brand Earthenware and China (1887)',
    repository: 'Library of Congress Prints & Photographs Division',
    sourceTier: 'primary',
    archiveRef: 'LoC 2020708333',
    url: 'https://www.loc.gov/item/2020708333/',
  },
  smg_co23419: {
    id: 'smg_co23419',
    label:
      'Science Museum Group co23419: Mass of cast iron resembling speigeleisen, unintentionally produced (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1889-164/3249 (co23419)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co23419',
  },
  smg_co1684: {
    id: 'smg_co1684',
    label: 'Science Museum Group co1684: Wedgwood pyrometer, 1786 (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1927-1812 (co1684)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co1684',
  },
  smg_co66595: {
    id: 'smg_co66595',
    label:
      'Science Museum Group co66595: Lithograph: Printed by C. Hullmandel after T. Brookes. A West View of the House and Manufacturies of Enoch Wood & Sons (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1980-1915 (co66595)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co66595',
  },
  va_o596453: {
    id: 'va_o596453',
    label: 'Victoria and Albert Museum O596453: Blue Bell Bank, Sutherland Road, Longton (1943)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O596453',
    url: 'https://collections.vam.ac.uk/item/O596453/',
  },
  va_o596444: {
    id: 'va_o596444',
    label: 'Victoria and Albert Museum O596444: The Potteries, Tunstall (1937)',
    repository: 'Victoria and Albert Museum',
    sourceTier: 'primary',
    archiveRef: 'V&A O596444',
    url: 'https://collections.vam.ac.uk/item/O596444/',
  },
  smg_co23866: {
    id: 'smg_co23866',
    label:
      'Science Museum Group co23866: Samples of Wedgewood pyrometer, made by the original inventor, Josiah Wedgwood (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1889-164/3692 (co23866)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co23866',
  },
  smg_co498511: {
    id: 'smg_co498511',
    label: 'Science Museum Group co498511: H B Oliver Collection (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1999-7443 (co498511)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co498511',
  },
  europeana_2024904_www_topfoto_co_uk_europe_3: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_3',
    label: 'Europeana (TopFoto): Craft of the Potter - Stoke-on-trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482066_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482066_jpg',
  },
  europeana_2024904_www_topfoto_co_uk_europe: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe',
    label: 'Europeana (TopFoto): Craft of the potter - Stoke-on-Trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482062_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482062_jpg',
  },
  europeana_2024904_www_topfoto_co_uk_europe_2: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_2',
    label: 'Europeana (TopFoto): Craft of the Potter - Stoke-on-trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482065_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482065_jpg',
  },
  europeana_154_s_jvm_photo_jvmkcab00392: {
    id: 'europeana_154_s_jvm_photo_jvmkcab00392',
    label:
      'Europeana (Swedish Railway Museum): Ånglok North Staffordshire Railway, NSR K 55. (Undated)',
    repository: 'Europeana / Swedish Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'Europeana 154/S_JVM_photo_JvmKCAB00392',
    url: 'https://www.europeana.eu/item/154/S_JVM_photo_JvmKCAB00392',
  },
  europeana_2024904_www_topfoto_co_uk_europe_6: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_6',
    label: 'Europeana (TopFoto): Craft of the potter - Stoke-on-Trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482060_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482060_jpg',
  },
  europeana_2024904_www_topfoto_co_uk_europe_5: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_5',
    label: 'Europeana (TopFoto): Craft of the potter - Stoke-on-Trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482059_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482059_jpg',
  },
  europeana_2024904_www_topfoto_co_uk_europe_4: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_4',
    label: 'Europeana (TopFoto): Craft of the potter - Stoke-on-Trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482058_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482058_jpg',
  },
  europeana_2024904_www_topfoto_co_uk_europe_7: {
    id: 'europeana_2024904_www_topfoto_co_uk_europe_7',
    label: 'Europeana (TopFoto): Craft of the potter - Stoke-on-Trent (1949)',
    repository: 'Europeana / TopFoto',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2024904/www_topfoto_co_uk_Europeana_WEAVE_1482061_jpg',
    url: 'https://www.europeana.eu/item/2024904/www_topfoto_co_uk_Europeana_WEAVE_1482061_jpg',
  },
  europeana_2059516_data_foodanddrink_o38197: {
    id: 'europeana_2059516_data_foodanddrink_o38197',
    label:
      'Europeana (Europeana Partner Archive): Bin label, CYPRUS. Earthenware, Stoke-on-Trent, Wedgwood, 1800-1850 (1800–1850)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O381972',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O381972',
  },
  europeana_2059516_data_foodanddrink_o38196: {
    id: 'europeana_2059516_data_foodanddrink_o38196',
    label:
      'Europeana (Europeana Partner Archive): Bin label, MOSELLE. Earthenware, Stoke-on-Trent, Wedgwood, 1800-1850 (1800–1850)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O381968',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O381968',
  },
  europeana_2059516_data_foodanddrink_o33471: {
    id: 'europeana_2059516_data_foodanddrink_o33471',
    label:
      'Europeana (Europeana Partner Archive): Coffee cup of porcelain painted in black, Minton & Co., Stoke-on-Trent, ca. 1800 (1800)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O334712',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O334712',
  },
  europeana_2059516_data_foodanddrink_o77994: {
    id: 'europeana_2059516_data_foodanddrink_o77994',
    label:
      "Europeana (Europeana Partner Archive): Game dish and cover ''Majolica ware'' made by Minton, Stoke-on-Trent, Staffordshire, 1866. (1866)",
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O77994',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O77994',
  },
  europeana_2059516_data_foodanddrink_o33471_2: {
    id: 'europeana_2059516_data_foodanddrink_o33471_2',
    label:
      'Europeana (Europeana Partner Archive): Coffee cup of porcelain painted in colours, Minton & Co., Stoke-on-Trent, ca. 1815 (1815)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O334711',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O334711',
  },
  europeana_2059516_data_foodanddrink_o33457: {
    id: 'europeana_2059516_data_foodanddrink_o33457',
    label:
      'Europeana (Europeana Partner Archive): Coffee cup of bone china painted in colours, Copeland & Co., Stoke-on-Trent, ca. 1850 (1850)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O334571',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O334571',
  },
  europeana_2059516_data_foodanddrink_o34257: {
    id: 'europeana_2059516_data_foodanddrink_o34257',
    label:
      "Europeana (Europeana Partner Archive): Dish of 'new stone' earthenware, imari pattern, Spode Ceramic Works, Stoke-on-Trent, ca. 1820 (1820)",
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O342574',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O342574',
  },
  europeana_188_item_2m5louiy4sebqi5xfd2tmfp: {
    id: 'europeana_188_item_2m5louiy4sebqi5xfd2tmfp',
    label:
      'Europeana (Europeana Partner Archive): Stoke-on-Trent, Entwurf für eine Pottery School: Aufriß der Vorderfront, Variante (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 188/item_2M5LOUIY4SEBQI5XFD2TMFPKJUACKN6W',
    url: 'https://www.europeana.eu/item/188/item_2M5LOUIY4SEBQI5XFD2TMFPKJUACKN6W',
  },
  europeana_2059516_data_foodanddrink_o33467: {
    id: 'europeana_2059516_data_foodanddrink_o33467',
    label:
      'Europeana (Europeana Partner Archive): Coffee cup of porcelain painted in grisaille and gold, Minton & Co., Stoke-on-Trent, late 18th century (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O334672',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O334672',
  },
  europeana_2059516_data_foodanddrink_o28166: {
    id: 'europeana_2059516_data_foodanddrink_o28166',
    label:
      'Europeana (Europeana Partner Archive): Plate, bone china with gilded and silver decoration, manufactured by Minton & Co., Stoke-on-Trent, Staffordshire, 1885 (1885)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O281669',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O281669',
  },
  europeana_2059516_data_foodanddrink_o33466: {
    id: 'europeana_2059516_data_foodanddrink_o33466',
    label:
      'Europeana (Europeana Partner Archive): Cup and saucer, porcelain with gilt decoration of butterflies, Minton & Co., Stoke-on-Trent, England, 1875. (1875)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O334661',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O334661',
  },
  europeana_2059516_data_foodanddrink_o27985: {
    id: 'europeana_2059516_data_foodanddrink_o27985',
    label:
      'Europeana (Europeana Partner Archive): Plate, bone china painted in enamels and gilded, Spode Ceramic Works, Stoke-on-Trent, England, ca. 1820 (1820)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O279853',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O279853',
  },
  europeana_2059516_data_foodanddrink_o27967: {
    id: 'europeana_2059516_data_foodanddrink_o27967',
    label:
      'Europeana (Europeana Partner Archive): Plate, bone china painted in enamels and gilded, Spode Ceramic Works, Stoke-on-Trent, England, ca. 1820 (1820)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059516/data_foodanddrink_O279675',
    url: 'https://www.europeana.eu/item/2059516/data_foodanddrink_O279675',
  },
  europeana_440_item_xahgm5aon4upzmx6t5li75l: {
    id: 'europeana_440_item_xahgm5aon4upzmx6t5li75l',
    label:
      'Europeana (Europeana Partner Archive): Stoke-upon-Trent, Entwurf für eine Pottery School (Töpferschule): Querschnitt (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 440/item_XAHGM5AON4UPZMX6T5LI75LXTZYBAWQ4',
    url: 'https://www.europeana.eu/item/440/item_XAHGM5AON4UPZMX6T5LI75LXTZYBAWQ4',
  },
  europeana_2059209_7359_11020988623_d9ff050: {
    id: 'europeana_2059209_7359_11020988623_d9ff050',
    label:
      'Europeana (Europeana Partner Archive): map from "The Borough of Stoke-upon-Trent ... comprising its history, statistics, civil polity, and traffic, with biographical and genealogical notices of eminent individuals; ... also, the Manorial History of Newcastle-under-Lyme, and incidental notices of other neighbouring places and objects ... By J. W. [and S. Shaw]". (1843)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059209/7359_11020988623_d9ff05042b_o_jpg',
    url: 'https://www.europeana.eu/item/2059209/7359_11020988623_d9ff05042b_o_jpg',
  },
  europeana_437_item_kiaqsm6go3x2m56ojgo7k6o: {
    id: 'europeana_437_item_kiaqsm6go3x2m56ojgo7k6o',
    label:
      'Europeana (Europeana Partner Archive): Stoke-upon-Trent: Entwurf für die Pottery School (Töpferschule): Grundriß Erdgeschoß (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 437/item_KIAQSM6GO3X2M56OJGO7K6OSCGH7EDDO',
    url: 'https://www.europeana.eu/item/437/item_KIAQSM6GO3X2M56OJGO7K6OSCGH7EDDO',
  },
  europeana_440_item_ptwr64fthosvdtczfx22uwu: {
    id: 'europeana_440_item_ptwr64fthosvdtczfx22uwu',
    label:
      'Europeana (Europeana Partner Archive): Stoke-upon-Trent: Entwurf für die Pottery School (Töpferschule): Grundriß 1. Stock (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 440/item_PTWR64FTHOSVDTCZFX22UWUNV7GSLEX2',
    url: 'https://www.europeana.eu/item/440/item_PTWR64FTHOSVDTCZFX22UWUNV7GSLEX2',
  },
  europeana_440_item_reopsbk74nuzg3my7wn4omn: {
    id: 'europeana_440_item_reopsbk74nuzg3my7wn4omn',
    label:
      'Europeana (Europeana Partner Archive): Stoke-upon-Trent: Entwurf für die Pottery School (Töpferschule): Grundriß mit Situationsplan (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 440/item_REOPSBK74NUZG3MY7WN4OMNSMSGLUETT',
    url: 'https://www.europeana.eu/item/440/item_REOPSBK74NUZG3MY7WN4OMNSMSGLUETT',
  },
  europeana_463_item_ld42byoa44r3vkepieav4hx: {
    id: 'europeana_463_item_ld42byoa44r3vkepieav4hx',
    label:
      'Europeana (Europeana Partner Archive): Stoke-upon-Trent, Entwurf für eine Pottery School (Töpferschule): Aufriß der Hauptfront (Undated)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 463/item_LD42BYOA44R3VKEPIEAV4HX7T2LIYAO3',
    url: 'https://www.europeana.eu/item/463/item_LD42BYOA44R3VKEPIEAV4HX7T2LIYAO3',
  },
  europeana_2059209_7301_11021059924_ff7d597: {
    id: 'europeana_2059209_7301_11021059924_ff7d597',
    label:
      'Europeana (Europeana Partner Archive): Elijah Fenton birthplace from "The Borough of Stoke-upon-Trent ... comprising its history, statistics, civil polity, and traffic, with biographical and genealogical notices of eminent individuals; ... also, the Manorial History of Newcastle-under-Lyme, and incidental notices of other neighbouring places and objects ... By J. W. [and S. Shaw]". (1843)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059209/7301_11021059924_ff7d5977c1_o_jpg',
    url: 'https://www.europeana.eu/item/2059209/7301_11021059924_ff7d5977c1_o_jpg',
  },
  europeana_2059209_3723_11020830056_381199c: {
    id: 'europeana_2059209_3723_11020830056_381199c',
    label:
      'Europeana (Europeana Partner Archive): map from "The Borough of Stoke-upon-Trent ... comprising its history, statistics, civil polity, and traffic, with biographical and genealogical notices of eminent individuals; ... also, the Manorial History of Newcastle-under-Lyme, and incidental notices of other neighbouring places and objects ... By J. W. [and S. Shaw]". (1843)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059209/3723_11020830056_381199ca25_o_jpg',
    url: 'https://www.europeana.eu/item/2059209/3723_11020830056_381199ca25_o_jpg',
  },
  europeana_2059209_7443_11206946596_5d534c4: {
    id: 'europeana_2059209_7443_11206946596_5d534c4',
    label:
      'Europeana (Europeana Partner Archive): cover from "The Official Illustrated Holiday Guide to the North Staffordshire Railway. [With illustrations.]". (1890)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059209/7443_11206946596_5d534c4ca2_o_jpg',
    url: 'https://www.europeana.eu/item/2059209/7443_11206946596_5d534c4ca2_o_jpg',
  },
  europeana_2059209_2829_11021300996_b176956: {
    id: 'europeana_2059209_2829_11021300996_b176956',
    label:
      'Europeana (Europeana Partner Archive): Clayton Hall from "The Borough of Stoke-upon-Trent ... comprising its history, statistics, civil polity, and traffic, with biographical and genealogical notices of eminent individuals; ... also, the Manorial History of Newcastle-under-Lyme, and incidental notices of other neighbouring places and objects ... By J. W. [and S. Shaw]". (1843)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 2059209/2829_11021300996_b176956557_o_jpg',
    url: 'https://www.europeana.eu/item/2059209/2829_11021300996_b176956557_o_jpg',
  },
  europeana_945_europeanheritageawardsxarchi: {
    id: 'europeana_945_europeanheritageawardsxarchi',
    label: 'Europeana (Europeana Partner Archive): Middleport Pottery, Burslem (2009–2014)',
    repository: 'Europeana / Europeana Partner Archive',
    sourceTier: 'primary',
    archiveRef: 'Europeana 945/EUROPEANHERITAGEAWARDSXARCHIVEXEUX104',
    url: 'https://www.europeana.eu/item/945/EUROPEANHERITAGEAWARDSXARCHIVEXEUX104',
  },
  smg_co414553: {
    id: 'smg_co414553',
    label:
      'Science Museum Group co414553: North Staffordshire Railway. On the Manifold Valley Light Railway, Derbyshire, near Beeston Tor (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1996-7599 (co414553)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co414553',
    accessNote:
      'Catalogued museum record (no online digital image available at Science Museum Group).',
  },
  smg_co8028835: {
    id: 'smg_co8028835',
    label: 'Science Museum Group co8028835: National Garden Festival Stoke-on-Trent (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 2003-8014 (co8028835)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8028835',
    accessNote:
      'Catalogued museum record (no online digital image available at Science Museum Group).',
  },
  smg_co8192760: {
    id: 'smg_co8192760',
    label:
      "Science Museum Group co8192760: 'Longton Sand Quarry, Walter & Cecil Underhill, Stoke on Trent, 1986' (Undated)",
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 2010-5012/25 (co8192760)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8192760',
    accessNote:
      'Catalogued museum record (no online digital image available at Science Museum Group).',
  },
  smg_co8828941: {
    id: 'smg_co8828941',
    label:
      'Science Museum Group co8828941: A photographic print of Industry, Metal - Iron & Steel, Works - At Shelton, Stoke-on-Trent (Undated)',
    repository: 'Science Museum Group / National Railway Museum',
    sourceTier: 'primary',
    archiveRef: 'SMG 1983-5236/56032 (co8828941)',
    url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8828941',
    accessNote:
      'Catalogued museum record (no online digital image available at Science Museum Group).',
  },
  ia_whites_1834_staffs_bucknall_p579: {
    id: 'ia_whites_1834_staffs_bucknall_p579',
    label:
      "White's History, Gazetteer, and Directory of Staffordshire (1834), p. 579 — Bucknall & Bagnall (John Brownsword beerhouse & blacksmith; Red Lion, Bowling Green, Dog & Partridge inns; George & Jane Bentley school; Bucknall trades & Botteslow bone miller)",
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'White (1834), p. 579 (IA bub_gb_mw9Mgl6AHr8C, leaf n583)',
    url: 'https://archive.org/details/bub_gb_mw9Mgl6AHr8C/page/n583/mode/1up',
  },
  sro_d5102_65_sneyd_burslem_peacock_marl_1896: {
    id: 'sro_d5102_65_sneyd_burslem_peacock_marl_1896',
    label:
      'Staffordshire Record Office D5102/65 (1896) — Abandoned non-coal mine plan: Sneyd, Burslem — Peacock Marl. [12 SW]',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5102/65 (TNA Discovery 9100b81c-e905-4c85-be2d-16dbadd70b21, 1896)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/9100b81c-e905-4c85-be2d-16dbadd70b21',
  },
  sro_d5102_66_sneyd_green_peacock_marl: {
    id: 'sro_d5102_66_sneyd_green_peacock_marl',
    label:
      'Staffordshire Record Office D5102/66 (No date) — Abandoned non-coal mine plan: Sneyd Green — Peacock Marl workings [12 SW]',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5102/66 (TNA Discovery 14539b84-5c48-4cc8-a6ad-706bab88a8c0, No date)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/14539b84-5c48-4cc8-a6ad-706bab88a8c0',
  },
  sro_d5102_10_bycars_burslem_cobridge_brick_1913: {
    id: 'sro_d5102_10_bycars_burslem_cobridge_brick_1913',
    label:
      'Staffordshire Record Office D5102/10 (1913) — Abandoned non-coal mine plan: Bycars, Burslem: Cobridge Brick and Sanitary Pipe Co. — Middle Peacock, Little Row and Top Peacock Marls [12 NW]',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D5102/10 (TNA Discovery 0e22e98e-5862-4880-b461-bda4c5e23ba3, 1913)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0e22e98e-5862-4880-b461-bda4c5e23ba3',
  },
  sa_3614_2_105_stoke_rectory_act_1807: {
    id: 'sa_3614_2_105_stoke_rectory_act_1807',
    label:
      'Shropshire Archives 3614/2/105 (13 Aug 1807) — Rev Corser’s copy of the 1807 Stoke-upon-Trent five-rectory separation Act (47 Geo. III sess. 2 c. cxiv)',
    repository: 'Shropshire Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SA 3614/2/105 (TNA Discovery 23f0fa5c-1fad-4545-bb0e-2c6a3fe3a3f1, 13 Aug 1807)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/23f0fa5c-1fad-4545-bb0e-2c6a3fe3a3f1',
  },
  sro_ex_dc_b_a_24_stoke_rectory_acts_1730_1900: {
    id: 'sro_ex_dc_b_a_24_stoke_rectory_acts_1730_1900',
    label:
      'Staffordshire Record Office Ex D & C B/A/24 (1730–1900) — Volume containing two copies of the 1807 Stoke-upon-Trent five-rectory separation Act, the 1827 tithe-sale / two-new-churches Act, and the 1889 52 & 53 Vict. c. cciii advowson Act',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SRO Ex D & C B/A/24 (TNA Discovery c5e6a5ef-8f5a-469d-ae03-b78b223a17a0, 1730–1900)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/c5e6a5ef-8f5a-469d-ae03-b78b223a17a0',
  },
  ba_ms917_114_milton_burial_ground_faculty_1885: {
    id: 'ba_ms917_114_milton_burial_ground_faculty_1885',
    label:
      'Birmingham Archives MS 917/114 (7 April 1885) — Faculty of the Bishop of Lichfield granting Baron Norton permission to enclose an additional burial ground at Milton, Staffordshire (with plan)',
    repository: 'Birmingham: Archives, Heritage and Photography Service (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'BA MS 917/114 (TNA Discovery 4d114ae6-ea74-4ddd-806b-193f58502c24, 7 Apr 1885)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/4d114ae6-ea74-4ddd-806b-193f58502c24',
  },
  sro_bc12_4_45_milton_church_extension_1964: {
    id: 'sro_bc12_4_45_milton_church_extension_1964',
    label:
      'Staffordshire County Record Office B/C/12/4/45 (9 January 1964) — Faculty for extension of SS Philip and James, Milton (with plan)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SCRO B/C/12/4/45 (TNA Discovery dbf94bfe-0f8e-4ae5-98a6-1458ca7f3a5c, 9 Jan 1964)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/dbf94bfe-0f8e-4ae5-98a6-1458ca7f3a5c',
  },
  sro_bc12_8_39_milton_baptistry_1968: {
    id: 'sro_bc12_8_39_milton_baptistry_1968',
    label:
      'Staffordshire County Record Office B/C/12/8/39 (19 August 1968) — Faculty for converting the north-west corner of SS Philip and James, Milton into a baptistry (with plans)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCRO B/C/12/8/39 (TNA Discovery e70a9af0-ee13-4f02-9f7f-1de1b33fc5e4, 19 Aug 1968)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/e70a9af0-ee13-4f02-9f7f-1de1b33fc5e4',
  },
  sro_bc12_3_15_bucknall_choir_stalls_1963: {
    id: 'sro_bc12_3_15_bucknall_choir_stalls_1963',
    label:
      'Staffordshire County Record Office B/C/12/3/15 (4 February 1963) — Faculty for St Mary Bucknall choir-stalls extension and bronze memorial plate to Fred Withington (with plan)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SCRO B/C/12/3/15 (TNA Discovery 1d929cbb-0535-4297-9e51-dfdd5bd6ef88, 4 Feb 1963)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1d929cbb-0535-4297-9e51-dfdd5bd6ef88',
  },
  sro_bc12_3_16_bucknall_choir_vestry_1963: {
    id: 'sro_bc12_3_16_bucknall_choir_vestry_1963',
    label:
      'Staffordshire County Record Office B/C/12/3/16 (27 February 1963) — Faculty for St Mary Bucknall choir vestry and memorial plaque to George Bough Mills and Fanny Mills (with plan)',
    repository: 'Staffordshire County Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCRO B/C/12/3/16 (TNA Discovery 0a58d709-dafd-4894-a30b-d2fcb56f32f8, 27 Feb 1963)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0a58d709-dafd-4894-a30b-d2fcb56f32f8',
  },
  sca_sd1256_emt8_789b_jervis_to_job_meigh_1789: {
    id: 'sca_sd1256_emt8_789b_jervis_to_job_meigh_1789',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT8/789B (11 May 1789) — Conveyance: Richard Jervis to Job Meigh',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT8/789B (TNA Discovery f2031f5a-6e2e-445c-a1b9-cba86c91b479, 11 May 1789)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f2031f5a-6e2e-445c-a1b9-cba86c91b479',
  },
  sca_sd1256_emt11_802_meigh_hicks_1802: {
    id: 'sca_sd1256_emt11_802_meigh_hicks_1802',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT11/802 (11 November 1802) — Conveyance: Peter Walthall, Thomas Swinnerton & Thomas Keeling to Job Meigh & Richard Hicks',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT11/802 (TNA Discovery b7538b43-b3c9-4491-8786-93c6dfb34f8b, 11 Nov 1802)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/b7538b43-b3c9-4491-8786-93c6dfb34f8b',
  },
  sca_sd1256_emt11_803b_meigh_hicks_1803: {
    id: 'sca_sd1256_emt11_803b_meigh_hicks_1803',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT11/803B (24 June 1803) — Release: John Smith to Job Meigh & Richard Hicks',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT11/803B (TNA Discovery 1a046da8-e25c-4180-baf6-db1c5aba506a, 24 Jun 1803)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1a046da8-e25c-4180-baf6-db1c5aba506a',
  },
  sca_sd1256_emt11_815a_well_st_meigh_hicks_1815: {
    id: 'sca_sd1256_emt11_815a_well_st_meigh_hicks_1815',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT11/815A (1 February 1815) — Release and Lease: Trustees of Well Street Building Society to Job Meigh & Richard Hicks',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT11/815A (TNA Discovery 7460bffc-000e-46f3-bb59-c39663001b5f, 1 Feb 1815)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/7460bffc-000e-46f3-bb59-c39663001b5f',
  },
  sca_sd1256_emt11_815b_well_st_meigh_hicks_1815: {
    id: 'sca_sd1256_emt11_815b_well_st_meigh_hicks_1815',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT11/815B (26 May 1815) — Lease and Release: Trustees of Well Street Building Society to Job Meigh & Richard Hicks',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT11/815B (TNA Discovery f65bb6d8-7a8c-4ef6-8bb9-7e4b51a7cd6d, 26 May 1815)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f65bb6d8-7a8c-4ef6-8bb9-7e4b51a7cd6d',
  },
  sca_sd1256_emt14_823a_job_charles_meigh_1823: {
    id: 'sca_sd1256_emt14_823a_job_charles_meigh_1823',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT14/823A (1 October 1823) — Deed: Job Meigh Jnr. & Elizabeth his wife, Charles Meigh & Elizabeth his wife & others',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT14/823A (TNA Discovery 05c2ba8f-5fba-40bf-ab2e-57b8a860102b, 1 Oct 1823)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/05c2ba8f-5fba-40bf-ab2e-57b8a860102b',
  },
  sca_sd1256_emt11_836_job_meigh_ii_to_charles_1836: {
    id: 'sca_sd1256_emt11_836_job_meigh_ii_to_charles_1836',
    label:
      'Stoke-on-Trent City Archives SD1256/EMT11/836 (25 February 1836) — Conveyance: Job Meigh II to Charles Meigh',
    repository: 'Stoke-on-Trent City Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef:
      'SCA SD1256/EMT11/836 (TNA Discovery 715c612f-b134-4667-9075-28678a8853ae, 25 Feb 1836)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/715c612f-b134-4667-9075-28678a8853ae',
  },
  keele_ugsd_65_meigh_abstracts_of_title_1750_1834: {
    id: 'keele_ugsd_65_meigh_abstracts_of_title_1750_1834',
    label:
      'Keele University Library Special Collections UGSD 65 (1750–1834) — Abstracts of title (6) and sale particulars (1) of property in Hanley, Newcastle-under-Lyme and Shelton (Alice Daniel, Job Meigh, Thomas Smith & others)',
    repository: 'Keele University Library Special Collections and Archives (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'Keele UGSD 65 (TNA Discovery 0987a0a1-6105-4a24-9330-b79d62a6ab08, 1750–1834)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/0987a0a1-6105-4a24-9330-b79d62a6ab08',
  },
  ukpga_1862_25_26_vict_c72_turnpike_continuance: {
    id: 'ukpga_1862_25_26_vict_c72_turnpike_continuance',
    label:
      'Annual Turnpike Acts Continuance Act 1862 (25 & 26 Vict. c. 72, p. 723) — Confirms 1771, 1792 & 1813 Hanley & Bucknall turnpike statutory sequence',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '25 & 26 Vict. c. 72 (1862), p. 723',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/25-26/72/enacted',
  },
  ukpga_1877_40_41_vict_c64_turnpike_continuance: {
    id: 'ukpga_1877_40_41_vict_c64_turnpike_continuance',
    label:
      'Annual Turnpike Acts Continuance Act 1877 (40 & 41 Vict. c. 64, Fourth Schedule entry 45, p. 328) — Continues 53 Geo. III c. cxxxv (1813 Hanley & Bucknall Turnpike Act) until 1 May 1878, and no longer',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '40 & 41 Vict. c. 64 (1877), Fourth Schedule entry 45, p. 328',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/40-41/64/pdfs/ukpga_18770064_en.pdf',
  },
  ukpga_1878_41_42_vict_c62_turnpike_continuance: {
    id: 'ukpga_1878_41_42_vict_c62_turnpike_continuance',
    label:
      'Annual Turnpike Acts Continuance Act 1878 (41 & 42 Vict. c. 62, s. 8) — Omits Hanley & Bucknall Turnpike Trust following its 1 May 1878 statutory expiry',
    repository: 'legislation.gov.uk (The National Archives)',
    sourceTier: 'official',
    archiveRef: '41 & 42 Vict. c. 62 (1878), s. 8',
    url: 'https://www.legislation.gov.uk/ukpga/Vict/41-42/62/enacted',
  },
  ia_hc_journal_1792_vol47_turnpike: {
    id: 'ia_hc_journal_1792_vol47_turnpike',
    label:
      'Journals of the House of Commons, Vol. 47 (1792), pp. 427, 793, 798, 807, 1025, 1029–1030, 1088 & 1090 — 24 Feb 1792 First District petition through 15 June 1792 Royal Assent for 32 Geo. III c. 160',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'HC Journal Vol. 47 (1792), pp. 427, 793, 798, 807, 1025, 1029–1030, 1088, 1090',
    url: 'https://archive.org/details/sim_great-britain-house-of-commons-journal_january-31-november-15-1792_47',
  },
  sro_d3272_ridgway_bankruptcy_1846_1849: {
    id: 'sro_d3272_ridgway_bankruptcy_1846_1849',
    label:
      'Staffordshire Record Office D3272 — Bankruptcy of William Ridgway of Hanley (1846–1849, TNA Discovery catalogue lead)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272 (TNA Discovery f9d88959-ec04-4171-b5b7-5eb135649c6f, 1846–1849)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/f9d88959-ec04-4171-b5b7-5eb135649c6f',
  },
  sro_d3272_ridgway_title_deeds: {
    id: 'sro_d3272_ridgway_title_deeds',
    label:
      'Staffordshire Record Office D3272 — Title deeds of William Ridgway (TNA Discovery catalogue lead)',
    repository: 'Staffordshire Record Office (via TNA Discovery)',
    sourceTier: 'primary',
    archiveRef: 'SRO D3272 (TNA Discovery 1eda4865-496e-442b-8f19-444c7f034272)',
    url: 'https://discovery.nationalarchives.gov.uk/details/r/1eda4865-496e-442b-8f19-444c7f034272',
  },
  bbc_stoke_carmountside_cemetery_2023: {
    id: 'bbc_stoke_carmountside_cemetery_2023',
    label:
      'BBC News Stoke & Staffordshire (16 October 2023) — Cabinet recommendation for £850,000 Carmountside Cemetery expansion adding 1,489 burial plots on Leek Road',
    repository: 'BBC News',
    sourceTier: 'secondary',
    archiveRef: 'BBC News uk-england-stoke-staffordshire-67122005 (16 Oct 2023)',
    url: 'https://www.bbc.co.uk/news/uk-england-stoke-staffordshire-67122005',
  },
  bbc_bucknall_city_farm_2011: {
    id: 'bbc_bucknall_city_farm_2011',
    label:
      'BBC News Stoke & Staffordshire (30 October 2011) — Bucknall City Farm March 2011 closure, £35.6m council savings, equipment donation to Sherrats Wood Farm (Leigh) & incorporation into Bucknall Park',
    repository: 'BBC News',
    sourceTier: 'secondary',
    archiveRef: 'BBC News uk-england-stoke-staffordshire-15511950 (30 Oct 2011)',
    url: 'https://www.bbc.co.uk/news/uk-england-stoke-staffordshire-15511950',
  },
  stoke_cabinet_carmountside_cemetery_decision_2023: {
    id: 'stoke_cabinet_carmountside_cemetery_decision_2023',
    label:
      'Stoke-on-Trent City Council Cabinet Decision (10 October 2023, Notice of Decision Ref 2122, MId=12821, Agenda Item 64, published 11 October 2023) — Executive Key Decision approving £850,000 Carmountside Cemetery expansion on Leek Road',
    repository: 'Stoke-on-Trent City Council (ModernGov)',
    sourceTier: 'official',
    archiveRef:
      'Stoke-on-Trent City Council ModernGov AIId=95619 (MId=12821, Notice Ref 2122, 10 Oct 2023)',
    url: 'https://www.moderngov.stoke.gov.uk/ieDecisionDetails.aspx?AIId=95619',
  },
  stoke_dph_carmountside_cemetery_report_2023: {
    id: 'stoke_dph_carmountside_cemetery_report_2023',
    label:
      'Stoke-on-Trent City Council Corporate Director of Public Health Report (Stephen Gunther, 10 October 2023, 5 pp.) — Carmountside Cemetery (opened 1947) £850,000 capital scheme adding 1,489 new un-consecrated graves (~16 years at 94/year), CDS design, EA drainage approval, £47,000/yr financing cost & £5.5m 30–50 yr return',
    repository: 'Stoke-on-Trent City Council (ModernGov)',
    sourceTier: 'official',
    archiveRef:
      'Stoke-on-Trent City Council ModernGov Report PDF ID=153738 (Stephen Gunther, 10 Oct 2023)',
    url: 'https://www.moderngov.stoke.gov.uk/mgConvert2PDF.aspx?ID=153738',
  },
  stoke_budget_council_minutes_2011_02_24: {
    id: 'stoke_budget_council_minutes_2011_02_24',
    label:
      'Stoke-on-Trent City Council Budget Council Minutes (24 February 2011, CId=110 & MId=3520, Item 200 "Budget and Council Tax Setting 2011/12") — Official minutes corroborating the £35.6m 2011/12 savings programme',
    repository: 'Stoke-on-Trent City Council (ModernGov)',
    sourceTier: 'official',
    archiveRef:
      'Stoke-on-Trent City Council ModernGov mgAi.aspx?ID=27339 (CId=110, MId=3520, Item 200, 24 Feb 2011)',
    url: 'https://www.moderngov.stoke.gov.uk/mgAi.aspx?ID=27339',
  },
  vch_staffs_vol8_burslem: {
    id: 'vch_staffs_vol8_burslem',
    label:
      'VCH Staffordshire Vol. 8 pp. 105–121 (Burslem — High Lane 1770 turnpike, William Adams 1769 purchase & Cobridge Hall c.1780)',
    repository: 'British History Online',
    sourceTier: 'secondary',
    archiveRef: 'VCH Staffs Vol. 8 pp. 105–121',
    url: 'https://www.british-history.ac.uk/vch/staffs/vol8/pp105-121',
  },
  ward_1843_norton_st_bartholomew: {
    id: 'ward_1843_norton_st_bartholomew',
    label:
      'John Ward, The Borough of Stoke-upon-Trent (1843), pp. 533–534 — Norton-in-the-Moors Domesday entry, 1738 parish church rebuild, 1807 Rectory Act separation & 1831 £457 rectory tithe return under Rev. G. B. Wildig',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Ward (1843), pp. 533–534 (IA boroughstokeupo01wardgoog)',
    url: 'https://archive.org/details/boroughstokeupo01wardgoog/page/533/mode/2up',
  },
  blb_nhle_1195835_st_bartholomew_norton: {
    id: 'blb_nhle_1195835_st_bartholomew_norton',
    label:
      'British Listed Buildings (NHLE 1195835 mirror) — Church of St Bartholomew, Norton-in-the-Moors (1738 rebuild by Richard Trubshaw; 1914 chancel/south chapel & 1916 north chapel by J. H. Beckett)',
    repository: 'British Listed Buildings (Historic England NHLE mirror)',
    sourceTier: 'secondary',
    archiveRef: 'NHLE 1195835 / BLB 101195835',
    url: 'https://britishlistedbuildings.co.uk/101195835-church-of-st-bartholomew-baddeley-milton-and-norton-ward',
  },
  bbc_hanley_park_lottery_grant_2015: {
    id: 'bbc_hanley_park_lottery_grant_2015',
    label:
      'BBC News (29 June 2015) — Confirmed £4,579,300 Heritage Lottery & Big Lottery Fund grant for Hanley Park restoration (18-month works scheduled spring 2016)',
    repository: 'BBC News',
    sourceTier: 'secondary',
    archiveRef: 'BBC News uk-england-33290437 (29 Jun 2015)',
    url: 'https://www.bbc.co.uk/news/uk-england-33290437',
  },
  bbc_carmountside_crematorium_2025: {
    id: 'bbc_carmountside_crematorium_2025',
    label:
      'BBC News West Midlands (28 November 2025) — Official opening of Paw Print Remembrance Garden at Carmountside Crematorium on 27 November 2025',
    repository: 'BBC News',
    sourceTier: 'secondary',
    archiveRef: 'BBC News cz68lzyzx80o (28 Nov 2025)',
    url: 'https://www.bbc.co.uk/news/articles/cz68lzyzx80o',
  },
  bbc_abbey_hulton_united_fa_cup_2025: {
    id: 'bbc_abbey_hulton_united_fa_cup_2025',
    label:
      'BBC News West Midlands (29 August 2025) — Abbey Hulton United FC historic FA Cup first qualifying round run (founded 1947; Birches Head Road stadium)',
    repository: 'BBC News',
    sourceTier: 'secondary',
    archiveRef: 'BBC News ceqy8wvyrzdo (29 Aug 2025)',
    url: 'https://www.bbc.co.uk/news/articles/ceqy8wvyrzdo',
  },
  // Track A: London Gazette & Internet Archive NSR branch-line primary records (6 records)
  london_gazette_22913_potteries_loop_line_1864: {
    id: 'london_gazette_22913_potteries_loop_line_1864',
    label:
      'The London Gazette (18 November 1864, Issue 22913, p. 5556) — Parliamentary Notice for the North Staffordshire Railway (Potteries Loop Line) linking the Pottery towns',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 22913, p. 5556 (18 Nov 1864)',
    url: 'https://www.thegazette.co.uk/London/issue/22913/page/5556',
  },
  london_gazette_23360_nsr_tunstall_loop_1868: {
    id: 'london_gazette_23360_nsr_tunstall_loop_1868',
    label:
      'The London Gazette (10 March 1868, Issue 23360, p. 1599) — Statutory notice referencing works authorised by the North Staffordshire Railway (Tunstall Line) Act 1864 and Potteries Loop Line Act 1865',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23360, p. 1599 (10 Mar 1868)',
    url: 'https://www.thegazette.co.uk/London/issue/23360/page/1599',
  },
  london_gazette_23403_potteries_loop_alignment_1868: {
    id: 'london_gazette_23403_potteries_loop_alignment_1868',
    label:
      'The London Gazette (24 July 1868, Issue 23403, p. 4128) — Statutory notice under the Potteries Loop Line Act 1865 specifying the alignment from Wolstanton to the south side of Waterloo Road, Burslem',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23403, p. 4128 (24 Jul 1868)',
    url: 'https://www.thegazette.co.uk/London/issue/23403/page/4128',
  },
  london_gazette_23497_nsr_branches_loop_1869: {
    id: 'london_gazette_23497_nsr_branches_loop_1869',
    label:
      'The London Gazette (14 May 1869, Issue 23497, p. 2823) — Statutory notice citing the North Staffordshire Railway (New Works) Act 1864, Branches Act 1864, and Potteries Loop Line Act 1865',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 23497, p. 2823 (14 May 1869)',
    url: 'https://www.thegazette.co.uk/London/issue/23497/page/2823',
  },
  ia_nsr_official_illustrated_guide_1908: {
    id: 'ia_nsr_official_illustrated_guide_1908',
    label:
      'Internet Archive — The Official Illustrated Guide to the District Adjacent to the North Staffordshire Railway (Wood, Mitchell & Co., Hanley, 1908)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA officialillustr00railgoog (1908)',
    url: 'https://archive.org/details/officialillustr00railgoog',
  },
  ia_bot_railway_returns_1874: {
    id: 'ia_bot_railway_returns_1874',
    label:
      'Internet Archive — Board of Trade Railway Returns: Capital, Traffic, Receipts, and Working Expenditure of the Railway Companies of Great Britain (London, 1874)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA railwayreturnsr00tradgoog (1874)',
    url: 'https://archive.org/details/railwayreturnsr00tradgoog',
  },
  // Track B: London Gazette & Internet Archive Tramways / PET / PMT primary records (13 records)
  london_gazette_24787_nst_order_1879: {
    id: 'london_gazette_24787_nst_order_1879',
    label:
      'The London Gazette (28 November 1879, Issue 24787, p. 7073) — Board of Trade Session 1880 notice under the Tramways Act 1870 for North Staffordshire Tramways (Hanley, Burslem, Tunstall)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24787, p. 7073 (28 Nov 1879)',
    url: 'https://www.thegazette.co.uk/London/issue/24787/page/7073',
  },
  london_gazette_24908_nst_extensions_1880: {
    id: 'london_gazette_24908_nst_extensions_1880',
    label:
      'The London Gazette (30 November 1880, Issue 24908, p. 6431) — Board of Trade Session 1881 notice for North Staffordshire Tramways Extensions',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 24908, p. 6431 (30 Nov 1880)',
    url: 'https://www.thegazette.co.uk/London/issue/24908/page/6431',
  },
  london_gazette_25417_nst_steam_power_1884: {
    id: 'london_gazette_25417_nst_steam_power_1884',
    label:
      'The London Gazette (25 November 1884, Issue 25417, p. 5346) — Notice amending 1880/1881 North Staffordshire Tramways Orders for steam or mechanical power and partial abandonment of unbuilt sections',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 25417, p. 5346 (25 Nov 1884)',
    url: 'https://www.thegazette.co.uk/London/issue/25417/page/5346',
  },
  london_gazette_26684_pet_order_1895: {
    id: 'london_gazette_26684_pet_order_1895',
    label:
      'The London Gazette (29 November 1895, Issue 26684, p. 6918) — Board of Trade Session 1896 opening notice for Potteries Extension Tramways (Provisional Order)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 26684, p. 6918 (29 Nov 1895)',
    url: 'https://www.thegazette.co.uk/London/issue/26684/page/6918',
  },
  london_gazette_27379_nst_electric_bill_1901: {
    id: 'london_gazette_27379_nst_electric_bill_1901',
    label:
      'The London Gazette (22 November 1901, Issue 27379, p. 7970) — Parliamentary Notice (Session 1902) for North Staffordshire Tramways Bill (electrical power)',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27379, p. 7970 (22 Nov 1901)',
    url: 'https://www.thegazette.co.uk/London/issue/27379/page/7970',
  },
  london_gazette_27985_pet_byelaws_1907: {
    id: 'london_gazette_27985_pet_byelaws_1907',
    label:
      'The London Gazette (11 January 1907, Issue 27985, p. 260) — Potteries Electric Traction Company Limited statutory byelaws and passenger liability rules',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 27985, p. 260 (11 Jan 1907)',
    url: 'https://www.thegazette.co.uk/London/issue/27985/page/260',
  },
  london_gazette_32770_pet_nst_abandonment_bill_1922: {
    id: 'london_gazette_32770_pet_nst_abandonment_bill_1922',
    label:
      'The London Gazette (24 November 1922, Issue 32770, p. 8340) — Parliamentary Notice (Session 1923) by Potteries Electric Traction and North Staffordshire Tramways for omnibus and tramway abandonment powers',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 32770, p. 8340 (24 Nov 1922)',
    url: 'https://www.thegazette.co.uk/London/issue/32770/page/8340',
  },
  london_gazette_33166_pet_abandonment_order_1926: {
    id: 'london_gazette_33166_pet_abandonment_order_1926',
    label:
      'The London Gazette (28 May 1926, Issue 33166, p. 3476) — Ministry of Transport Order: Potteries Electric Traction (Tramways and Light Railways Abandonment) Order 1926 under s. 4(3) of the 1923 Act',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33166, p. 3476 (28 May 1926)',
    url: 'https://www.thegazette.co.uk/London/issue/33166/page/3476',
  },
  london_gazette_33445_pet_nst_abandonment_order_1928: {
    id: 'london_gazette_33445_pet_nst_abandonment_order_1928',
    label:
      'The London Gazette (7 December 1928, Issue 33445, p. 8090) — Ministry of Transport Order: PET & North Staffordshire Tramways (Tramways and Light Railways Abandonment) Order 1928',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33445, p. 8090 (7 Dec 1928)',
    url: 'https://www.thegazette.co.uk/London/issue/33445/page/8090',
  },
  london_gazette_33806_nst_winding_up_1932: {
    id: 'london_gazette_33806_nst_winding_up_1932',
    label:
      'The London Gazette (8 March 1932, Issue 33806, p. 1625) — North Staffordshire Tramways Company Limited special and ordinary resolutions passed 4 March 1932 for winding up following complete replacement by motor omnibuses',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 33806, p. 1625 (8 Mar 1932)',
    url: 'https://www.thegazette.co.uk/London/issue/33806/page/1625',
  },
  london_gazette_34205_nst_books_to_pmt_1935: {
    id: 'london_gazette_34205_nst_books_to_pmt_1935',
    label:
      'The London Gazette (8 October 1935, Issue 34205, p. 6328) — Statutory liquidation notice handing over North Staffordshire Tramways company books and accounts to Potteries Motor Traction Company Limited',
    repository: 'The London Gazette',
    sourceTier: 'official',
    archiveRef: 'London Gazette Issue 34205, p. 6328 (8 Oct 1935)',
    url: 'https://www.thegazette.co.uk/London/issue/34205/page/6328',
  },
  ia_mot_tramways_return_1927_28: {
    id: 'ia_mot_tramways_return_1927_28',
    label:
      'Internet Archive — Ministry of Transport Return: Tramways and Light Railways (Street and Road) and Trackless Trolley Undertakings (1927–28, pub. 1928), Line 203 "Potteries" (£245,000 shares / £600,000 loans authorized, £735,000 paid-up capital)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA railways00609135 (MoT Return 1927–28)',
    url: 'https://archive.org/details/railways00609135',
  },
  ia_mot_tramways_return_1928_29: {
    id: 'ia_mot_tramways_return_1928_29',
    label:
      'Internet Archive — Ministry of Transport Return: Tramways and Light Railways (1928–29, pub. 1930), official abandonment schedule recording 11 July 1928 as exact discontinuance date for North Staffordshire Tramways Co. Ltd. and Potteries Electric Traction Co. Ltd.',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA railways00609133 (MoT Return 1928–29)',
    url: 'https://archive.org/details/railways00609133',
  },
  commons_emj_1901_03_09_sneyd_electrical_plant: {
    id: 'commons_emj_1901_03_09_sneyd_electrical_plant',
    label:
      'The Engineering and Mining Journal, Vol. 71, No. 10 (9 March 1901), pp. 301–302 — "The Electrical Plant at the Sneyd Collieries, England" (Dr. J. A. Fleming, British Westinghouse 50-kW 440 V 3-phase alternator, Callender armored cables, Uskside haulage, 1,900-ft shaft, 62 gpm ram pump against 780-ft head; Burslem corridor context, zero 962 Leek Road claim)',
    repository: 'Wikimedia Commons / Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Engineering & Mining Journal Vol. 71 No. 10 (9 Mar 1901), pp. 301–302',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/af/The_Engineering_and_Mining_Journal_1901-03-09-_Vol_71_Iss_10_%28IA_sim_engineering-and-mining-journal_1901-03-09_71_10%29.pdf#page=5',
  },
  academic_ainsworth_2018_abbey_hulton_shelters: {
    id: 'academic_ainsworth_2018_abbey_hulton_shelters',
    label:
      'Ainsworth, J., Pringle, J. K., Doyle, P., Stringfellow, M., Roberts, D., Stimpson, I. G., Wisniewski, K. D. & Goodwin, J. (2018) — "Geophysical investigations of WWII air-raid shelters in the UK", Journal of Conflict Archaeology, 13(3), pp. 167–197 (Site 1: Abbey Hulton, three 9 m × 2.3 m Stanton half-sunken pre-cast concrete shelters for Carmountside School beside Hulton Abbey NHLE 1021284; open-access EarthArXiv DOI 10.31223/osf.io/udk46)',
    repository: 'Journal of Conflict Archaeology / EarthArXiv',
    sourceTier: 'primary',
    archiveRef:
      'J. Conflict Archaeol. 13(3) (2018), pp. 167–197 (DOI 10.1080/15740773.2018.1583472)',
    url: 'https://doi.org/10.1080/15740773.2018.1583472',
  },
  ia_life_of_thomas_cooper_1873_hodder: {
    id: 'ia_life_of_thomas_cooper_1873_hodder',
    label:
      'The Life of Thomas Cooper: Written by Himself (Hodder & Stoughton, 1873) — Primary eyewitness account confirming Hanley "perfectly quiet" on Saturday 13 Aug 1842, 8,000–10,000 Crown Bank meeting on Monday 15 Aug (John Richards resolution), midnight departure from George and Dragon to Burslem where magistrate Mr. Parker discharged Cooper while Parker’s Hanley house burned, and Cooper’s subsequent arrest in Leicester (committed to Stafford Gaol 18 Aug 1842)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Life of Thomas Cooper (Hodder & Stoughton, 1873)',
    url: 'https://archive.org/details/lifethomascoope00coopgoog',
  },
  // ── Wave 3 Part 1: Hanley Library, Museum & School of Art (9 Internet Archive volumes) ──
  ia_1849_select_committee_schools_of_design_hanley: {
    id: 'ia_1849_select_committee_schools_of_design_hanley',
    label:
      'Internet Archive — Report from the Select Committee on the School of Design (1849), citing the 1847 opening of Hanley School of Design',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA 97-n-2 (Select Committee on Schools of Design, 1849)',
    url: 'https://archive.org/details/97-n-2',
  },
  ia_1859_sixth_report_science_art_hanley_pall_mall: {
    id: 'ia_1859_sixth_report_science_art_hanley_pall_mall',
    label:
      'Internet Archive — Sixth Report of the Science and Art Department (1859): Hanley School of Art Pall Mall returns (665 drawing students in 1858, Francis Wedgwood, Edwin Powell, Charles Hodder)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA sixth-report-of-the-science-and-art-department-of-the_1859 (1859)',
    url: 'https://archive.org/details/sixth-report-of-the-science-and-art-department-of-the_1859',
  },
  ia_1868_hanley_school_of_art_building_grant: {
    id: 'ia_1868_hanley_school_of_art_building_grant',
    label:
      'Internet Archive — Science and Art Department Report (1868): £450 perpetual building grant to Hanley School of Art and prize for student J. Eyre',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA india.history.resource.73463 (1868)',
    url: 'https://archive.org/details/india.history.resource.73463',
  },
  ia_1870_hanley_school_of_art_james_carter: {
    id: 'ia_1870_hanley_school_of_art_james_carter',
    label:
      'Internet Archive — Science and Art Department Report (1870): Hanley School of Art return under James Carter (158 students, 49 prizes, £10 bonus)',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA india.history.resource.73457 (1870)',
    url: 'https://archive.org/details/india.history.resource.73457',
  },
  ia_1890_greenwood_public_libraries_3rd_ed_hanley: {
    id: 'ia_1890_greenwood_public_libraries_3rd_ed_hanley',
    label:
      'Internet Archive — Thomas Greenwood, Public Libraries (3rd ed., 1890), pp. 184–185: 1864 rejection, 1883 petition, and Earl Granville April 1887 opening of Hanley Free Library',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA publiclibrariesh00greeiala (Greenwood, 3rd ed., 1890, pp. 184–185)',
    url: 'https://archive.org/details/publiclibrariesh00greeiala',
  },
  ia_1891_greenwood_public_libraries_4th_ed_hanley: {
    id: 'ia_1891_greenwood_public_libraries_4th_ed_hanley',
    label:
      'Internet Archive — Thomas Greenwood, Public Libraries (4th ed., 1891), pp. 473 & 479: Gilchrist lectures averaging 605 attendees and Huntbach £220 gift to Hanley Free Library',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA publiclibraries01greegoog (Greenwood, 4th ed., 1891, pp. 473 & 479)',
    url: 'https://archive.org/details/publiclibraries01greegoog',
  },
  ia_1901_museums_journal_vol1_hanley_museum: {
    id: 'ia_1901_museums_journal_vol1_hanley_museum',
    label:
      'Internet Archive — The Museums Journal, Vol. 1 (1901), pp. 80–81: 6 Nov 1890 Hanley Museum opening, National Gallery Turner loans, and Flinders Petrie Egyptian pottery',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA museumsjournalv01assogoog (Museums Journal Vol. 1, 1901, pp. 80–81)',
    url: 'https://archive.org/details/museumsjournalv01assogoog',
  },
  ia_1911_directory_of_museums_hanley_caddie: {
    id: 'ia_1911_directory_of_museums_hanley_caddie',
    label:
      'Internet Archive — Directory of Museums in Great Britain and Ireland (1911), pp. 103 & 216: half-penny rate, 528 sq yds floor area, and Chief Curator A. J. Caddie',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA in.ernet.dli.2015.533634 (Directory of Museums, 1911, pp. 103 & 216)',
    url: 'https://archive.org/details/in.ernet.dli.2015.533634',
  },
  ia_mccolvin_year_book_hanley_libraries: {
    id: 'ia_mccolvin_year_book_hanley_libraries',
    label:
      'Internet Archive — Libraries, Museums and Art Galleries Year Book (McColvin, mid-20th c.): Pall Mall Museum, Daltry Memorial Library, Technical College Library, and Central Library',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'IA in.ernet.dli.2015.462791 (McColvin Year Book)',
    url: 'https://archive.org/details/in.ernet.dli.2015.462791',
  },
  // ── Wave 3 Part 2: Interwar Abbey Hulton Estates & Sutton Dwellings (5 TLA + 7 Wellcome MOH) ──
  tla_acc2983_010_sutton_octavia_hill_1906: {
    id: 'tla_acc2983_010_sutton_octavia_hill_1906',
    label:
      'The London Archives ACC/2983/010/1-8 (1906) — Sutton Dwellings Trust correspondence including letters from Octavia Hill',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/010/1-8',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/eafef059-3f5d-4f45-ad55-0500c9ebd638/',
  },
  tla_acc2983_031_sutton_minutes_1927_1931: {
    id: 'tla_acc2983_031_sutton_minutes_1927_1931',
    label:
      'The London Archives ACC/2983/031 (1927–1931) — Sutton Dwellings Trust Trustees signed minutes on provincial expansion',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/031',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/d9fb437d-c88e-4a5c-99f4-315b65e23845/',
  },
  tla_acc2983_032_sutton_minutes_1931_1934: {
    id: 'tla_acc2983_032_sutton_minutes_1931_1934',
    label:
      'The London Archives ACC/2983/032 (1931–1934) — Sutton Dwellings Trust Trustees signed minutes covering Abbey Hulton 1933 opening (distinct from 1929 Trent Vale estate)',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/032',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/2b2ae3dd-a6ba-4dce-8133-a56c31c5dee5/',
  },
  tla_acc2983_033_sutton_minutes_1934_1938: {
    id: 'tla_acc2983_033_sutton_minutes_1934_1938',
    label:
      'The London Archives ACC/2983/033/1,2 (1934–1938) — Sutton Dwellings Trust Trustees signed minutes covering 403-house Abbey Hulton buildout',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/033/1,2',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/c062fc42-7afa-4a3f-a328-531476ad35ad/',
  },
  tla_acc2983_034_sutton_minutes_1939_1942: {
    id: 'tla_acc2983_034_sutton_minutes_1939_1942',
    label:
      'The London Archives ACC/2983/034 (1939–1942) — Sutton Dwellings Trust Trustees signed minutes covering wartime Abbey Hulton management',
    repository: 'The London Archives',
    sourceTier: 'primary',
    archiveRef: 'TLA ACC/2983/034',
    url: 'https://beta.nationalarchives.gov.uk/catalogue/id/5e62d9cf-be3d-4aa3-9d92-0c4de5602a69/',
  },
  wellcome_b30139399_stoke_moh_1923: {
    id: 'wellcome_b30139399_stoke_moh_1923',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1923): 224 new working-class houses for 276,100 population',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139399 (jkacype2)',
    url: 'https://wellcomecollection.org/works/jkacype2',
  },
  wellcome_b30139405_stoke_moh_1924: {
    id: 'wellcome_b30139405_stoke_moh_1924',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1924): pre-estate Abbey Hulton refuse tipping (104 loads) and Sandholes',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139405 (wprtc3gf)',
    url: 'https://wellcomecollection.org/works/wprtc3gf',
  },
  wellcome_b30139442_stoke_moh_1933: {
    id: 'wellcome_b30139442_stoke_moh_1933',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1933): 1,421 new working-class houses (676 LA, 745 other bodies)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139442 (z7jeeqrz)',
    url: 'https://wellcomecollection.org/works/z7jeeqrz',
  },
  wellcome_b30139454_stoke_moh_1934: {
    id: 'wellcome_b30139454_stoke_moh_1934',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1934): 1,665 new houses and mandatory Zyklon B fumigation from 12 Nov 1934',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139454 (yxb4c43n)',
    url: 'https://wellcomecollection.org/works/yxb4c43n',
  },
  wellcome_b30139478_stoke_moh_1936: {
    id: 'wellcome_b30139478_stoke_moh_1936',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1936): 2,162 new houses and new Abbey Hulton Ante-natal Clinic (136 mothers)',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139478 (kmd3epxj)',
    url: 'https://wellcomecollection.org/works/kmd3epxj',
  },
  wellcome_b3013948x_stoke_moh_1937: {
    id: 'wellcome_b3013948x_stoke_moh_1937',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1937): 2,618 new houses and 4,013 clearance houses fully represented',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b3013948x (t5xjkhzy)',
    url: 'https://wellcomecollection.org/works/t5xjkhzy',
  },
  wellcome_b30139491_stoke_moh_1938: {
    id: 'wellcome_b30139491_stoke_moh_1938',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1938): cumulative 1925–1938 total of 7,583 Corporation houses',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139491 (j2zz7ad4)',
    url: 'https://wellcomecollection.org/works/j2zz7ad4',
  },
  // Wave 4 Part 1 — Caldon Canal Colour, Glaze & Chemical Works (5 core records)
  ia_1914_specimens_of_wengers_collection_etruria: {
    id: 'ia_1914_specimens_of_wengers_collection_etruria',
    label:
      'Internet Archive — Specimens of Wengers Collection of Pottery at Etruria (1914) illustrated colour and glaze museum catalogue',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive specimensofwenge00weng (1914)',
    url: 'https://archive.org/details/specimensofwenge00weng',
  },
  wellcome_b22428707_thomason_fritted_lead_1910: {
    id: 'wellcome_b22428707_thomason_fritted_lead_1910',
    label:
      'Wellcome Collection — W. Thomason (1910): fritted lead glazes, white lead, and plumbism in pottery manufacture',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b22428707 (pxr72txu)',
    url: 'https://wellcomecollection.org/works/pxr72txu',
  },
  ia_1919_ceramic_society_vol19_wengers_ramsden: {
    id: 'ia_1919_ceramic_society_vol19_wengers_ramsden',
    label:
      'Internet Archive — Transactions of the Ceramic Society, Vol. 19 (1919–1920): visit to Wengers Ltd at Etruria and paper by C. E. Ramsden',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive transactionsofce19stok (1919–1920)',
    url: 'https://archive.org/details/transactionsofce19stok',
  },
  wellcome_b30139697_stoke_moh_1958_alkali: {
    id: 'wellcome_b30139697_stoke_moh_1958_alkali',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1958): H.M. Alkali Inspectorate and pottery smoke control',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139697 (nej8ruer)',
    url: 'https://wellcomecollection.org/works/nej8ruer',
  },
  wellcome_b30139703_stoke_moh_1959_kiln_reg: {
    id: 'wellcome_b30139703_stoke_moh_1959_kiln_reg',
    label:
      'Wellcome Collection — Stoke-on-Trent Medical Officer of Health Report (1959): pottery kiln registration under the 1958 Alkali Order',
    repository: 'Wellcome Collection',
    sourceTier: 'primary',
    archiveRef: 'Wellcome b30139703 (xfaexucj)',
    url: 'https://wellcomecollection.org/works/xfaexucj',
  },
  // Wave 4 Part 2 — Etruria Hall, Wedgwood & 1930 Historical Pageant (3 core records)
  ia_1779_wedgwood_bentley_intaglios_catalogue: {
    id: 'ia_1779_wedgwood_bentley_intaglios_catalogue',
    label:
      'Internet Archive — Wedgwood and Bentley (1779): A Catalogue of Intaglios sold in Soho, London, and at Etruria, Staffordshire',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef:
      'Internet Archive bim_eighteenth-century_a-catalogue-of-intaglios_wedgwood-and-bentley_1779',
    url: 'https://archive.org/details/bim_eighteenth-century_a-catalogue-of-intaglios_wedgwood-and-bentley_1779',
  },
  ia_1920_barnard_hodgkiss_artes_etruriae: {
    id: 'ia_1920_barnard_hodgkiss_artes_etruriae',
    label:
      'Internet Archive — Harry Barnard & James Hodgkiss (1920): Artes Etruriae Renascuntur, documenting the Old Works at Etruria',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive artes_etruriae (1920)',
    url: 'https://archive.org/details/artes_etruriae',
  },
  ia_1924_wedgwood_sons_etruria_trade_catalogue: {
    id: 'ia_1924_wedgwood_sons_etruria_trade_catalogue',
    label:
      'Internet Archive — Josiah Wedgwood and Sons Limited (1924): trade catalogue issued from Etruria, Stoke-on-Trent',
    repository: 'Internet Archive',
    sourceTier: 'primary',
    archiveRef: 'Internet Archive frick-31072003726165 (1924)',
    url: 'https://archive.org/details/frick-31072003726165',
  },
  warrillow_1960_stoke_sociological_p42: {
    id: 'warrillow_1960_stoke_sociological_p42',
    label:
      'E. J. D. Warrillow (1960), A Sociological History of the City of Stoke-on-Trent (Etruscan Publications, Hanley), p. 42 — 1923 Corporation unemployment relief works raising Abbey Road adjoining Locketts Smithy and £5,000 foundation works on Werrington Road, Bucknall',
    repository: 'Internet Archive',
    sourceTier: 'secondary',
    archiveRef:
      'Warrillow (1960) p. 42 (Internet Archive leaf n60; note p. 35 internally contradictory 1850 Leek Road date is treated as secondary-source caution only and does not supersede primary 1840 turnpike acts)',
    url: 'https://archive.org/details/sociological-history-of-stoke/page/n60/mode/1up',
  },
  ia_wellcome_b31684981_haywood_hospital_1938_goodwin: {
    id: 'ia_wellcome_b31684981_haywood_hospital_1938_goodwin',
    label:
      'Wellcome UKMHL / Internet Archive (b31684981) — Burslem, Haywood and Tunstall War Memorial Hospital Annual Report 1938 (printed p. 36 / leaf n43 — Miss Goodwin, 80 Abbey Road, Hanley)',
    repository: 'Internet Archive (Wellcome UKMHL)',
    sourceTier: 'primary',
    archiveRef:
      'Internet Archive b31684981 — Burslem, Haywood and Tunstall War Memorial Hospital Annual Report 1938, printed p. 36 (Internet Archive leaf n43), under Personal Annual Subscriptions',
    url: 'https://archive.org/details/b31684981/page/n43/mode/1up',
    accessNote:
      'Visually verified on printed p. 36 (Internet Archive leaf n43) under Personal Annual Subscriptions: "Goodwin, Miss, 80 Abbey Road, Hanley .. .. £2 2s 0d" (listed between W. Emmett of Wolstanton and Mr. H. Gaskell of Burslem). Wider Abbey Road corridor record only: Abbey Road and Trent Terrace used separate numbering schemes; makes zero claim of any link to 962 Leek Road, Trent Terrace bay 13, or 938–1018 Leek Road.',
  },
} as const satisfies Record<string, SourceRecord>;
