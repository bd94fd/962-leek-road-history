import imageManifest from './imageManifest.json';

export interface TimelineEvent {
  year: string;
  era: 'Medieval' | 'Victorian' | 'Edwardian & WWI' | 'Interwar & WWII' | 'Post-War' | 'Modern';
  title: string;
  detail: string;
  source: string;
}

export interface ResidentRecord {
  oldNo: string;
  name: string;
  dates: string;
  tradeOrRole: string;
  biography: string;
  source: string;
  highlight?: string;
}

export interface TerraceSale {
  houseNo: string;
  area: string;
  epc: string;
  earliest: string;
  latest: string;
  notes: string;
  isTarget?: boolean;
}

export interface VideoLink {
  title: string;
  channel: string;
  url: string;
  description: string;
}

export interface ChecklistItem {
  id: string;
  priority: 'Priority 1' | 'Priority 2' | 'Priority 3';
  title: string;
  reference: string;
  detail: string;
}

export interface GalleryItem {
  file: string;
  caption: string;
  category: 'Architecture & 962' | '1960s Past Track' | 'Maps & Aerials' | 'Archive Records' | 'Geology & Mining';
}

export const KEY_FACTS = [
  { label: 'Modern Address', value: '962 Leek Road, ST1 6AT' },
  { label: 'Historic Name', value: 'Trent Terrace (renamed early 1950s)' },
  { label: 'Pre-1950s Number', value: 'Unproven (awaiting IR 58 / 1950s schedule)' },
  { label: 'Terrace Position', value: '12th house from 940 · 9th S of passage' },
  { label: 'OS 25-inch Sheet', value: 'Staffordshire XII.14 (SJ 898 477)' },
  { label: 'EPC & Floor Area', value: 'Band D (64) · 76 m² (likely + cellar)' },
];

export const AUDIT_CORRECTIONS = [
  {
    premise: '900s even numbering was active in the 1930s (1939 Register under 962 Leek Road)',
    verdict: 'Disproven',
    reality:
      'Stoke-on-Trent street-renaming tables prove Trent Terrace, Abbey Terrace, Abbey Road and Winton Terrace were absorbed into Leek Road and renumbered (R) in the early 1950s. Six 1911–1934 residents carried low mixed odd/even numbers up to at least 77.',
  },
  {
    premise: 'OS 25-inch Staffordshire Sheet XVIII.2',
    verdict: 'Corrected',
    reality:
      'The terrace sits on Staffordshire Sheet XII.14 (specifically XII.14 SE for Bucknall — TNA Valuation Plan IR 132/6/128).',
  },
  {
    premise: 'Terrace starts at 940 as an end-terrace',
    verdict: 'Corrected',
    reality:
      'EPC census across 28 certificates proves 938 (florist, 107 m²) + 938a (flat, 64 m²) abut 940, making 940 mid-terrace. The row is 21 bays (938–978), a central passage, then 20 houses (980–1018).',
  },
];

export const TIMELINE: TimelineEvent[] = [
  {
    year: '1066 / 1086',
    era: 'Medieval',
    title: 'Domesday Book — Bucknall ("Buchenole")',
    detail:
      'Held in 1066 by Ketil of Bucknall and by 1086 directly by King William (Pirehill Hundred, 0.3 geld units, land for 3 ploughs).',
    source: 'Domesday Book (Phillimore 1,34); Our Bucknall',
  },
  {
    year: '1223–1538',
    era: 'Medieval',
    title: 'Hulton Abbey Cistercian Coal & Fishponds',
    detail:
      'Cistercian monks of Hulton Abbey worked surface coal outcrops around Bucknall and maintained fishponds along the River Trent.',
    source: 'VCH Staffordshire Vol. 8; ThePotteries.org',
  },
  {
    year: '1327–1666',
    era: 'Medieval',
    title: 'Early Village Tax Rolls',
    detail:
      '1327 Lay Subsidy lists 18 taxpayers in "Buckenale". 1666 Hearth Tax records 41 chargeable households (largest: John Beech, 5 hearths) plus 29 non-chargeable.',
    source: 'Our Bucknall / Staffordshire Past Track 21120',
  },
  {
    year: '1719 / 1868',
    era: 'Victorian',
    title: 'Bucknall School & Pickled Onion Wakes',
    detail:
      'Endowed 1719 by William Shallcross for 12 poor children; rebuilt 1868 by Henry Ward (architect of Stoke Town Hall). Local wakes were famed as the "Pickled Onion Wakes".',
    source: 'VCH Staffs Vol. 8; Past Track 21120',
  },
  {
    year: '1845–1846',
    era: 'Victorian',
    title: 'Tithe Apportionment — Finney Fields, Leese & Timmis',
    detail:
      'Hanley & Shelton tithe lists "Sandy Finney" and "Big Finney" (plots 227–251) owned by Richard Mountford Baddeley, with John Leese occupying plots 250–251. In Bucknall, John Timmis occupies 24 plots. Both surnames reappear on Trent Terrace 70 years later.',
    source: 'TNA IR 29/32/43 & IR 30/32/43; Staffs Tithe Index B/A/15/515',
  },
  {
    year: '1859 / 1864',
    era: 'Victorian',
    title: 'Biddulph Valley Railway & Bucknall & Northwood Station',
    detail:
      'North Staffordshire Railway opened the mineral line behind the future terrace in 1859 and passenger services on 1 June 1864, bringing day-trippers to Finney Gardens.',
    source: 'ThePotteries.org; Wikipedia / Past Track 35675',
  },
  {
    year: '1864–1875',
    era: 'Victorian',
    title: 'Finney Gardens Pleasure Grounds',
    detail:
      'Theophilus Cartlidge developed his 16-acre nursery into a celebrated gala venue with rose shows, brass bands, horse races, trapeze acts, balloon ascents and cricket matches.',
    source: 'ThePotteries.org photo_wk/153.htm',
  },
  {
    year: '1875–1890',
    era: 'Victorian',
    title: 'Hanley & Bucknall Colliery & Goodwin’s Foundry (1883)',
    detail:
      'Hanley & Bucknall Colliery operated immediately behind the site (Fellbrook). R. Goodwin & Sons opened Ivy House Foundry in 1883; its very first casting (20 Apr 1883) supplied 15 cage guides and 3 gig pulleys to Hanley Colliery Co.',
    source: '1880 OS XII.14; Mindat; ThePotteries.org',
  },
  {
    year: 'c.1900–1910',
    era: 'Edwardian & WWI',
    title: 'Trent Terrace Built in a Single Phase',
    detail:
      '41 uniform terraced bays built between Leek Road and the Biddulph Valley line in Flemish bond with blue-brick plinths, chequer string courses, dentil eaves and keystone lintels. Mean floor area ~77 m² plus cellars.',
    source: 'EPC Census (28 certs) & Facade Inspection',
  },
  {
    year: '1910–1915',
    era: 'Edwardian & WWI',
    title: 'Lloyd George "Domesday" Valuation Survey',
    detail:
      'Every hereditament on Trent Terrace recorded with owner, occupier, rent and plot number in TNA field books IR 58/79861–80011 and record plan IR 132/6/128 (Staffs XII.14 SE).',
    source: 'The National Archives Discovery',
  },
  {
    year: '1914–1918',
    era: 'Edwardian & WWI',
    title: 'First World War — Two Confirmed Fallen from Trent Terrace',
    detail:
      'Sam Brereton (No. 41) named in John Bull (Nov 1914). Pte Francis James Leese (No. 24) killed in action 21 Mar 1918 (Arras Memorial). Pte Frank Proctor (No. 77, NSR apprentice fitter) died 15 Aug 1918 aged 18.',
    source: 'Internet Archive; CWGC 782781; Fallen Railwaymen 47800',
  },
  {
    year: 'June 1938',
    era: 'Interwar & WWII',
    title: 'Resident G. J. Timmis Serves as Lord Mayor of Stoke-on-Trent',
    detail:
      'Alderman George James Timmis, J.P. (61 Trent Terrace) attends the Michelin Athletic Club Sports Day as Lord Mayor of Stoke-on-Trent.',
    source: 'Stoke City Archives Michelin Index SD 1680/3/1',
  },
  {
    year: '23 Aug 1942',
    era: 'Interwar & WWII',
    title: 'German Bomb Falls Behind Heath House Lane',
    detail:
      'A Luftwaffe bomb (likely aimed at British Aluminium, Milton) landed in a field rear of Heath House Lane at the north end of the terrace. Houses were damaged, with a fragment found by an outside toilet, but there were no casualties.',
    source: 'Stoke Sentinel (14 Aug 2022); Past Track 21244',
  },
  {
    year: 'Early 1950s',
    era: 'Post-War',
    title: 'Renumbering into Leek Road (938–1018)',
    detail:
      'Stoke-on-Trent’s city-wide street renaming programme absorbed Trent Terrace, Abbey Terrace and Abbey Road into Leek Road and renumbered all houses.',
    source: 'ThePotteries.org re_dist_01.htm & re_new_l.htm',
  },
  {
    year: '1956–1964',
    era: 'Post-War',
    title: 'Bucknall Park Opens, Station Closes & Bert Bentley Survey',
    detail:
      'Bucknall Park opened 1956 (17 acres). Regular Leek passenger trains ended 7 May 1956; Bucknall & Northwood Station closed completely 4 June 1962 (limestone freight ran until 1988). Bert Bentley photographed Trent Terrace front and rear in 1963–64.',
    source: 'Past Track 38889, 38886, 35675, 38374; Ben Brooksbank (1962)',
  },
  {
    year: '1998–2026',
    era: 'Modern',
    title: '31-Year Land Registry Record & Recent Terrace Activity',
    detail:
      '962 Leek Road sold 4 times: Oct 1998 (£13,500), May 1999 (£32,950), Feb 2006 (£80,000), Jan 2007 (£65,000). Neighbouring 2026 sales hit £83,000–£110,000; 956 scheduled for auction 19 Jan 2027.',
    source: 'HM Land Registry Price Paid (115 ST1 6AT sales); Companies House',
  },
];

export const RESIDENTS: ResidentRecord[] = [
  {
    oldNo: 'No. 24',
    name: 'Private Francis James Leese & Louisa Emma Leese',
    dates: '1911–1934+',
    tradeOrRole: '2nd/5th Bn North Staffordshire Regiment (WWI Fallen)',
    biography:
      'Son of Thomas and Frances Leese; husband of Louisa Emma Leese of 24 Trent Terrace, Abbey Road, Hanley. Killed in action on 21 March 1918 (opening day of Operation Michael), aged 33. Commemorated on the Arras Memorial, Bay 7–8. Louisa remained head of household at No. 24 after the war.',
    source: 'CWGC 782781; Staffs BMD',
    highlight: 'WWI Fallen (21 Mar 1918)',
  },
  {
    oldNo: 'No. 38',
    name: 'H. F. Cooper',
    dates: '1921–1925',
    tradeOrRole: 'Member of the Ceramic Society (from 1921–22)',
    biography:
      'Listed at 38 Trent Terrace, Hanley in Transactions of the Ceramic Society Vol. 24 (1925, p. xii). Possibly the H. F. Cooper of Shelton Iron & Steel who sat on the North Staffs Fuel Society council (unconfirmed).',
    source: 'Transactions of the Ceramic Society v24 (Internet Archive)',
  },
  {
    oldNo: 'No. 41',
    name: 'Sam Brereton',
    dates: '7 Nov 1914',
    tradeOrRole: 'Resident at 41 Trent Terrace, Abbey Road, Hanley',
    biography:
      'Published in John Bull (#440, Vol. 17, 7 Nov 1914) with full early address "41 Trent Terrace, Abbey Rd., Hanley" — confirming Trent Terrace sat along Abbey Road prior to the 1950s Leek Road consolidation.',
    source: 'John Bull 7 Nov 1914 (Internet Archive)',
  },
  {
    oldNo: 'No. 57',
    name: 'John Frederick & Annie Maude Mary Matthews',
    dates: '1911–1919',
    tradeOrRole: '1911 Census Household (with son Charles)',
    biography:
      'Recorded in the 1911 Census at "57 Leek Road Trent Terrace, Bucknall". Annie born c.1865 in Caverswall. John Frederick Matthews died in 1919 aged 55 in Hanley (HAN/096/063).',
    source: '1911 Census (Geni); Staffordshire BMD',
  },
  {
    oldNo: 'No. 61',
    name: 'Alderman George James Timmis, J.P. & Gladys Timmis',
    dates: '1911–1938+',
    tradeOrRole: 'District Secretary, J.P., Lord Mayor of Stoke-on-Trent (1938)',
    biography:
      'Born 1881 in Hanley (son of Samuel Timmis & Matilda Steventon), educated at Bucknall & Hanley, married Gladys Jones (1905; d. 1960 aged 74). Stoke RDC (1918–21), Stoke City Council (from 1921), Chairman of Juvenile Employment (1924), Water Board, JP, and Lord Mayor of Stoke-on-Trent in June 1938.',
    source: "Who's Who in Staffordshire (1934); Michelin Index SD 1680/3/1; 1911 Census XW76-CBT",
    highlight: 'Lord Mayor of Stoke (1938)',
  },
  {
    oldNo: 'No. 77',
    name: 'Frank, Amy & Private Frank Proctor',
    dates: 'c.1912–1947',
    tradeOrRole: "Potter's Decorator (father) · NSR Apprentice Fitter (son, WWI Fallen)",
    biography:
      'Moved from 28 Heathcote Street after 1911. Their son Frank (b. 1900, sisters Dorothy & Gladys) worked as an Apprentice Fitter on the North Staffordshire Railway, enlisted in the 4th Reserve Bn Dorsetshire Regt (41423), and died 15 Aug 1918 aged 18 (Londonderry City Cemetery). Father Frank died Mar 1947 aged 74.',
    source: 'Fallen Railwaymen 47800; Findmypast WWI; Staffs BMD LGN/12B/093',
    highlight: 'WWI Fallen (15 Aug 1918)',
  },
];

export const SOLD_PRICES_962 = [
  { date: '26 Oct 1998', price: '£13,500', note: 'Earliest HM Land Registry digital sale' },
  { date: '14 May 1999', price: '£32,950', note: '+144% in 7 months (refurbishment flip)' },
  { date: '23 Feb 2006', price: '£80,000', note: 'Pre-2008 credit peak' },
  { date: '15 Jan 2007', price: '£65,000', note: 'Last recorded sale (held 19+ years)' },
];

export const TERRACE_SALES: TerraceSale[] = [
  { houseNo: '938', area: '107 m²', epc: 'CEPC D', earliest: 'Jun 2000 (£29,000)', latest: 'Jun 2000 (£29,000)', notes: 'Corner florist shop abutting 940' },
  { houseNo: '940', area: '71 m²', epc: 'D', earliest: 'Oct 2005 (£69,500)', latest: 'Nov 2018 (£71,000)', notes: 'Mid-terrace (abuts 938/938a)' },
  { houseNo: '952', area: '78 m²', epc: 'D', earliest: 'Dec 1998 (£14,000)', latest: 'Oct 2020 (£79,000)', notes: '4 sales logged' },
  { houseNo: '956', area: '79 m² + cellar', epc: 'D (59)', earliest: 'Jun 2013 (£61,000)', latest: 'Jun 2013 (£61,000)', notes: 'Auction 19 Jan 2027 (guide £29k); 18.9 m² cellar + original brick outbuilding' },
  { houseNo: '962', area: '76 m²', epc: 'D (64)', earliest: 'Oct 1998 (£13,500)', latest: 'Jan 2007 (£65,000)', notes: 'Target property — 12th house from 940 (4 sales)', isTarget: true },
  { houseNo: '964', area: '78 m²', epc: 'C (73)', earliest: 'Jun 2000 (£19,000)', latest: 'Mar 2023 (£69,000)', notes: 'Bond Wolfe auction Dec 2022; 2.73 m ceilings; Council Tax Band A' },
  { houseNo: '966', area: '78 m²', epc: 'C', earliest: 'Sep 2002 (£33,500)', latest: '10 Mar 2026 (£85,500)', notes: 'Recent 2026 comparable' },
  { houseNo: '970', area: '75 m²', epc: 'D', earliest: 'Feb 2003 (£17,500)', latest: '19 Jun 2026 (£110,000)', notes: 'Highest 2026 sale on the terrace' },
  { houseNo: '974', area: '83 m²', epc: 'C', earliest: 'Dec 2003 (£54,000)', latest: '17 Feb 2026 (£83,000)', notes: "Noni's Properties Ltd charge 1607 4040 0001" },
  { houseNo: '978', area: '77 m²', epc: 'F (31)', earliest: 'Feb 2014 (£45,000)', latest: 'Sep 2022 (£112,000)', notes: 'All-time terrace high; south block end-terrace' },
  { houseNo: '980', area: '77 m²', epc: 'D', earliest: 'Aug 2002 (£28,000)', latest: 'Sep 2003 (£39,950)', notes: 'North block end-terrace; Blissful Legacy Ltd charge (Jul 2026)' },
  { houseNo: '988', area: '76 m²', epc: 'C', earliest: 'Nov 1999 (£15,000)', latest: 'Nov 2024 (£103,000)', notes: '7 sales; HMLR Title SF419010' },
  { houseNo: '1018', area: '81 m²', epc: 'D (67)', earliest: 'Dec 2009 (£64,000)', latest: 'Dec 2009 (£64,000)', notes: 'North end-terrace; Sold STC 2026 (Debra Timmis)' },
];

export const VIDEOS: VideoLink[] = [
  {
    title: 'Biddulph Valley Coal Train (terminating at Bucknall Station remains)',
    channel: '@5DVIDEO',
    url: 'https://www.youtube.com/watch?v=k0Hcpi4JNOg',
    description: 'Archive rail footage running along the Biddulph Valley branch directly behind 962 Leek Road.',
  },
  {
    title: 'Finney Gardens Miniature Railway — Bucknall Park',
    channel: 'YouTube Archive',
    url: 'https://www.youtube.com/watch?v=D9lKTqq31xY',
    description: 'Early footage of the now-closed 7¼-inch gauge steam railway in Bucknall Park adjacent to Finney Gardens.',
  },
  {
    title: 'Disused & Tracked Down | The Biddulph Valley Way',
    channel: '@GLovesTrains',
    url: 'https://www.youtube.com/watch?v=x901bsel244',
    description: 'Full trackbed walk tracing the southern continuation through Bucknall & Northwood towards Fenton Manor and Stoke.',
  },
];

export const CHECKLIST: ChecklistItem[] = [
  {
    id: 'ir58',
    priority: 'Priority 1',
    title: 'Order TNA 1910 Valuation Survey (Field Book + Plot Map)',
    reference: 'TNA IR 58/79861–80011 + IR 132/6/128 (Staffs XII.14 SE)',
    detail:
      'Strongest single route to 962’s original Trent Terrace number: match assessment numbers on IR 132/6/128 (12th house from river end) directly to owner, occupier and house number in the IR 58 field book.',
  },
  {
    id: 'archives',
    priority: 'Priority 1',
    title: 'Send Enquiry to Stoke-on-Trent City Archives',
    reference: 'stoke.archives@stoke.gov.uk · SD 1085 / SD 1222 / SD 1680/3/1',
    detail:
      'Request the early-1950s street-renumbering schedule (Trent Terrace → 938–1018 Leek Road) and 1950 vs 1955 electoral registers to lock surnames across the renaming.',
  },
  {
    id: 'hmlr',
    priority: 'Priority 1',
    title: 'Download £7 HM Land Registry Title Register & Title Plan',
    reference: 'gov.uk/search-property-information-land-registry (Neighbour 988 = SF419010)',
    detail:
      'Check the Property and Charges Registers of 962 Leek Road, ST1 6AT for the original 1900–1910 conveyance deed, builder/estate covenants, and any cited Trent Terrace plot number.',
  },
  {
    id: 'staffs-ro',
    priority: 'Priority 2',
    title: 'Check Staffordshire Record Office Abbey Road / Leek Road Deeds',
    reference: 'Staffs RO D4452/2/3/1/15 (1967), /18 (1969), /2 (1917)',
    detail:
      'Verify whether the 1967 "Leek Road (formerly Abbey Road), Bucknall" conveyance covers part of the 938–1018 run.',
  },
  {
    id: 'census',
    priority: 'Priority 2',
    title: 'Walk the 1911 & 1921 Censuses + 1939 Register on Findmypast / Ancestry',
    reference: 'Trent Terrace, Bucknall / Hanley (exclude Norton Green ST6 8PE)',
    detail:
      'Locate anchor households No. 24 (Leese), No. 38 (Cooper), No. 41 (Brereton), No. 57 (Matthews), No. 61 (Timmis) and No. 77 (Proctor) in enumerator order, then count to the 12th plot from the River Trent bridge.',
  },
  {
    id: 'mining',
    priority: 'Priority 3',
    title: 'Order CON29M Coal Mining Search (if buying / remortgaging)',
    reference: 'Coal Authority 2026 Layers — Pennine Middle Coal Measures',
    detail:
      'No mine entry is recorded at 962, but dense shafts lie east and west and the terrace sits between bands of probable shallow workings.',
  },
];

function classifyImage(file: string): GalleryItem['category'] {
  if (
    file.startsWith('facade_') ||
    file.startsWith('floorplan_') ||
    file.startsWith('rear_') ||
    file.startsWith('outbuilding_') ||
    file.startsWith('os_plan_') ||
    file.startsWith('epc_')
  ) {
    return 'Architecture & 962';
  }
  if (file.startsWith('pasttrack_') || file.startsWith('commons_') || file.includes('goodwin_foundry')) {
    return '1960s Past Track';
  }
  if (
    file.startsWith('potteries_') ||
    file.startsWith('sabre_') ||
    file.startsWith('bfa_') ||
    file.startsWith('osm_')
  ) {
    return 'Maps & Aerials';
  }
  if (file.startsWith('bgs_') || file.startsWith('coal_')) {
    return 'Geology & Mining';
  }
  return 'Archive Records';
}

export const GALLERY_ITEMS: GalleryItem[] = (imageManifest as { file: string; caption: string }[]).map(
  (item) => ({
    ...item,
    category: classifyImage(item.file),
  })
);
