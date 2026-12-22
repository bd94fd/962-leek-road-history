import type { SourceRecord } from './overviewSources';

export const MEDIA_SOURCES = {
  pasttrack_21120: {
    id: 'pasttrack_21120',
    label: 'Staffordshire Past Track 21120 (Bucknall — Exhibition & 1871 Census RG10/2861/F9)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21120 · Donor ref 60/21370 · TNA RG10/2861/F9 (2 Apr 1871)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21120',
    accessNote:
      'Bucknall local-history exhibition and 1871 census scan (donor ref 60/21370, RG10/2861/F9; companion Word transcript 563.doc). Column 1 (69–76) records census schedule numbers, not house numbers, enumerating six pre-terrace Bucknall households (Barlow, Forrester, Barker, Harrison, Paxton, and John Gratton, potter glost placer) with no address link to Trent Terrace (built c.1900–1910) or 962 Leek Road.',
  },
  pasttrack_21244: {
    id: 'pasttrack_21244',
    label: 'Staffordshire Past Track 21244 (1942 Bomb Damage)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21244',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21244',
  },
  pasttrack_35675: {
    id: 'pasttrack_35675',
    label: 'Staffordshire Past Track 35675 (Bucknall Station & Sawmill Crane, Sept 1963)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35675 (SD1480/195-18, September 1963, Bert Bentley)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35675',
    accessNote:
      'Bert Bentley survey photograph (donor ref SD1480/195-18, Sept 1963); catalogue explicitly identifies the travelling-crane legs and gantry visible behind the station house as belonging to the sawmill immediately behind Bucknall Station.',
  },
  pasttrack_38374: {
    id: 'pasttrack_38374',
    label: 'Staffordshire Past Track 38374 (Bucknall Station South, SD1480/195-19)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38374 (SD1480/195-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38374',
  },
  pasttrack_38889_38886: {
    id: 'pasttrack_38889_38886',
    label: 'Bert Bentley Survey (Past Track 38889 & 38886)',
    repository: 'Stoke-on-Trent City Archives / Past Track',
    sourceTier: 'primary',
    archiveRef: 'SD1480/191-21 & SD1480/191-10',
    url: 'https://potteries.staffspasttrack.org.uk/Details.aspx?&ResourceID=38889&PageIndex=35&SearchType=3',
  },
  pasttrack_38886: {
    id: 'pasttrack_38886',
    label: 'Bert Bentley Survey — Rear of Trent Terrace (Past Track 38886)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38886 (SD1480/191-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38886&PageIndex=6&SearchType=2&ThemeID=308',
  },
  commons_brooksbank_1962: {
    id: 'commons_brooksbank_1962',
    label: 'Bucknall & Northwood Station (3 Aug 1962, Ben Brooksbank)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1933424',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_%26_Northwood_Station_1933424_71025ab9.jpg',
  },
  commons_goodwin_foundry_2007: {
    id: 'commons_goodwin_foundry_2007',
    label: 'Goodwin Steel Castings — Transferring Molten Metal at Ivy House Foundry (3 Jan 2007)',
    repository: 'Wikimedia Commons (Goodwin Steel Castings)',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Transferring molten metal (Goodwin)',
    url: 'https://commons.wikimedia.org/wiki/File:Transferring_molten_metal_from_the_furnace_to_the_ladle.jpg',
  },
  commons_ivy_house_lift_bridge_2015: {
    id: 'commons_ivy_house_lift_bridge_2015',
    label: 'Ivy House Lift Bridge, Caldon Canal — Geograph 6868887 (2 Aug 2015, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868887',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Lift_Bridge_near_Hanley,_Stoke-on-Trent_-_geograph.org.uk_-_6868887.jpg',
  },
  commons_new_finney_gardens_2010: {
    id: 'commons_new_finney_gardens_2010',
    label: 'The New Finney Gardens, Bucknall — Geograph 1878497 (4 Apr 2010)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1878497',
    url: 'https://commons.wikimedia.org/wiki/File:The_New_Finney_Gardens,_Bucknall_-_geograph.org.uk_-_1878497.jpg',
  },
  commons_bucknall_park_pond_2024: {
    id: 'commons_bucknall_park_pond_2024',
    label: 'Aerial View of Bucknall Park Pond (3 Sep 2024, Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Aerial view of Bucknall Park Pond (2024)',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Bucknall_Park_Pond.jpg',
  },
  commons_caldon_milemarker_2003: {
    id: 'commons_caldon_milemarker_2003',
    label:
      'Old Milemarker by the Caldon Canal, Northwood — Geograph 6077232 (2003, Milestone Society)',
    repository: 'Wikimedia Commons / Geograph (Milestone Society)',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6077232',
    url: 'https://commons.wikimedia.org/wiki/File:Old_milemarker_by_the_Caldon_Canal,_Northwood_-_geograph.org.uk_-_6077232.jpg',
  },
  commons_birches_head_winding_hole_2019: {
    id: 'commons_birches_head_winding_hole_2019',
    label:
      'Winding Hole near Birches Head, Caldon Canal — Geograph 6370349 (12 Sep 2019, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6370349',
    url: 'https://commons.wikimedia.org/wiki/File:Winding_hole_near_Birches_Head,_Stoke-on-Trent_-_geograph.org.uk_-_6370349.jpg',
  },
  // --- Phase 2B-1: Turnpike, Statutory Ward, Tramway, Bridge & Depot Records ---
  commons_os_six_inch_012_se: {
    id: 'commons_os_six_inch_012_se',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 012-SE (Armshead, Cellarhead, Washerwall & Werrington) (1883–1894, Ordnance Survey)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 012-SE',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_012-SE,_Ordnance_Survey,_1883-1894.jpg',
  },
  commons_os_six_inch_018_nw: {
    id: 'commons_os_six_inch_018_nw',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 018-NW (Boothen, Fenton, Mount Pleasant & Oak Hill) (1883–1894, Ordnance Survey)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 018-NW',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_018-NW,_Ordnance_Survey,_1883-1894.jpg',
  },
  commons_os_six_inch_018_ne: {
    id: 'commons_os_six_inch_018_ne',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 018-NE (Adderley Green, Bucknall mineral railway & Ubberley) (1883–1894, Ordnance Survey)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 018-NE',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_018-NE,_Ordnance_Survey,_1883-1894.jpg',
  },
  commons_wellcome_v0047600: {
    id: 'commons_wellcome_v0047600',
    label:
      '1902 Architectural block plan of Hanley, Stoke & Fenton Joint Infectious Diseases Hospital, Bucknall by architect Elijah Jones (Wellcome V0047600)',
    repository: 'Wellcome Collection / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Wellcome V0047600',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley,_Stoke_%26_Fenton_Joint_Infectious_Diseases_Hospital,_S_Wellcome_V0047600.jpg',
  },
  commons_geograph_6342028: {
    id: 'commons_geograph_6342028',
    label:
      'Caldon Canal east of Northwood looking towards Bucknall corridor (Geograph 6342028) (15 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6342028',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_east_of_Northwood_in_Stoke-on-Trent_-_geograph.org.uk_-_6342028.jpg',
  },
  commons_geograph_7769322: {
    id: 'commons_geograph_7769322',
    label:
      'Caldon Canal channel and towpath near Cromer Road, Northwood (Geograph 7769322) (6 May 2024, Andrew Abbott)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7769322',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_-_geograph.org.uk_-_7769322.jpg',
  },
  commons_geograph_2483503: {
    id: 'commons_geograph_2483503',
    label:
      'Caldon Canal at Northwood approaching Cromer Road Bridge, Stoke-on-Trent (Geograph 2483503) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483503',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_2483503.jpg',
  },
  commons_geograph_5078882: {
    id: 'commons_geograph_5078882',
    label:
      'J & G Meakin Cricket Club ground near Ivy House and Leek Road, Hanley (Geograph 5078882) (9 August 2015, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5078882',
    url: 'https://commons.wikimedia.org/wiki/File:J%5EG_Meakin_Cricket_Club_-_geograph.org.uk_-_5078882.jpg',
  },
  commons_geograph_345112: {
    id: 'commons_geograph_345112',
    label:
      'Caldon Canal at Ivy House beside Goodwin Foundry and Leek Road corridor (Geograph 345112) (28 May 2004, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 345112',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Ivy_House_-_geograph.org.uk_-_345112.jpg',
  },
  commons_geograph_4535434: {
    id: 'commons_geograph_4535434',
    label:
      'Bucknall China works premises in Bucknall village near Leek Road (Geograph 4535434) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4535434',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_China_-_geograph.org.uk_-_4535434.jpg',
  },
  commons_geograph_4074871: {
    id: 'commons_geograph_4074871',
    label:
      'Bascule lift bridge over the Caldon Canal on Ivy House Road, Hanley (Geograph 4074871) (16 July 2014, Steve Fareham)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4074871',
    url: 'https://commons.wikimedia.org/wiki/File:Bascule_bridge_over_Caldon_canal_on_My_House_Road_-_geograph.org.uk_-_4074871.jpg',
  },
  commons_geograph_6868842: {
    id: 'commons_geograph_6868842',
    label:
      'Caldon Canal cast-iron mile marker near Ivy House and Hanley (Geograph 6868842) (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868842',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_mile_marker_near_Hanley,_Stoke-on-Trent_-_geograph.org.uk_-_6868842.jpg',
  },
  commons_geograph_6370228: {
    id: 'commons_geograph_6370228',
    label:
      'Botany Bay Bridge over the Caldon Canal near Northwood and Birches Head (Geograph 6370228) (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6370228',
    url: 'https://commons.wikimedia.org/wiki/File:Botany_Bay_Bridge_near_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_6370228.jpg',
  },
  commons_geograph_600713: {
    id: 'commons_geograph_600713',
    label:
      'Ivy House Lift Bridge raising for canal boat passage on the Caldon Canal (Geograph 600713) (13 October 2007, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 600713',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Bridge_Lifting,_Caldon_Canal,_Hanley,_Staffordshire_-_geograph.org.uk_-_600713.jpg',
  },
  commons_geograph_6868726: {
    id: 'commons_geograph_6868726',
    label:
      'Panorama east across the Trent Valley and Bucknall from the Caldon Canal (Geograph 6868726) (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868726',
    url: 'https://commons.wikimedia.org/wiki/File:Across_the_Trent_Valley_from_the_Caldon_Canal_-_geograph.org.uk_-_6868726.jpg',
  },
  commons_geograph_7770331: {
    id: 'commons_geograph_7770331',
    label:
      'Bridge 14 carrying footpath and lane over the Caldon Canal near Birches Head (Geograph 7770331) (4 May 2024, Andrew Abbott)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7770331',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_14_on_the_Caldon_Canal_-_geograph.org.uk_-_7770331.jpg',
  },
  commons_geograph_600707: {
    id: 'commons_geograph_600707',
    label:
      'Ivy House Lift Bridge on the Caldon Canal, Hanley, October 2007 (Geograph 600707) (13 October 2007, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 600707',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Lift_Bridge,_Caldon_Canal,_Hanley,_Staffordshire_-_geograph.org.uk_-_600707.jpg',
  },
  commons_geograph_5748194: {
    id: 'commons_geograph_5748194',
    label:
      'Ivy House Lift Bridge No. 11 on the Caldon Canal, April 2018 (Geograph 5748194) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748194',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Lift_Bridge_no._11,_Caldon_Canal_-_geograph.org.uk_-_5748194.jpg',
  },
  commons_geograph_2482205: {
    id: 'commons_geograph_2482205',
    label:
      'Ivy House Lift Bridge east of Hanley on the Caldon Canal, May 2011 (Geograph 2482205) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2482205',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Lift_Bridge_east_of_Hanley,_Stoke-on-Trent_-_geograph.org.uk_-_2482205.jpg',
  },
  commons_geograph_4578284: {
    id: 'commons_geograph_4578284',
    label:
      'The Caldon Canal winding north-east past Northwood towards Bucknall (Geograph 4578284) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578284',
    url: 'https://commons.wikimedia.org/wiki/File:The_Caldon_Canal_-_geograph.org.uk_-_4578284.jpg',
  },
  commons_geograph_6868760: {
    id: 'commons_geograph_6868760',
    label:
      'Across the Trent Valley toward Abbey Hulton and Bucknall from the Caldon Canal (Geograph 6868760) (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868760',
    url: 'https://commons.wikimedia.org/wiki/File:Across_the_Trent_Valley_from_the_Caldon_Canal_-_geograph.org.uk_-_6868760.jpg',
  },
  commons_geograph_2484135: {
    id: 'commons_geograph_2484135',
    label:
      'Disused Biddulph Valley railway trackbed north of Bucknall, May 2011 (Geograph 2484135) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484135',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484135.jpg',
  },
  commons_geograph_6341108: {
    id: 'commons_geograph_6341108',
    label:
      'Historic brick railway bridge on the former Biddulph Valley line north of Bucknall (Geograph 6341108) (15 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6341108',
    url: 'https://commons.wikimedia.org/wiki/File:Railway_Bridge_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_6341108.jpg',
  },
  commons_geograph_4068620: {
    id: 'commons_geograph_4068620',
    label:
      'The New Finney Gardens public house on Bucknall Road, Bucknall, July 2014 (Geograph 4068620) (12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068620',
    url: 'https://commons.wikimedia.org/wiki/File:The_New_Finney_Gardens_pub_-_geograph.org.uk_-_4068620.jpg',
  },
  pasttrack_38983: {
    id: 'pasttrack_38983',
    label:
      'Staffordshire Past Track 38983 — Cromer Road Destructor Works, Hanley (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38983 (SD1480/187-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38983',
  },
  pasttrack_38986: {
    id: 'pasttrack_38986',
    label:
      'Staffordshire Past Track 38986 — Calcining kilns at Bucknall Flint Mill, Rixley Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38986 (SD1480/194-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38986',
  },
  pasttrack_38987: {
    id: 'pasttrack_38987',
    label:
      'Staffordshire Past Track 38987 — Bucknall Flint Mill, Ruxley Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38987 (SD1480/194-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38987',
  },
  pasttrack_38933: {
    id: 'pasttrack_38933',
    label: 'Staffordshire Past Track 38933 — Ruxley Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38933 (SD1480/194-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38933',
    accessNote:
      'Bert Bentley photograph (SD1480/194-04, October 1964, looking west along Ruxley Road). Verified Staffordshire Past Track catalogue note on ResourceID 38933: "Ruxley Road was originally known as High Street until the 1950s renaming." Provenance caveat: this is a secondary archive catalogue caption rather than the formal council street-renaming order, which remains to be located.',
  },
  pasttrack_38989: {
    id: 'pasttrack_38989',
    label: 'Staffordshire Past Track 38989 — Malthouse Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38989 (SD1480/195-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38989',
  },
  pasttrack_38990: {
    id: 'pasttrack_38990',
    label:
      'Staffordshire Past Track 38990 — Werrington Road from Guy Street, Townsend, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38990 (SD1480/196-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38990',
  },
  pasttrack_39145: {
    id: 'pasttrack_39145',
    label:
      'Staffordshire Past Track 39145 — Bucknall Parish Church Hall, Werrington Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39145 (SD1480/196-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39145',
  },
  pasttrack_38832: {
    id: 'pasttrack_38832',
    label:
      'Staffordshire Past Track 38832 — Bucknall Hospital, Cliveden Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38832 (SD1480/187-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38832',
  },
  pasttrack_38851: {
    id: 'pasttrack_38851',
    label:
      'Staffordshire Past Track 38851 — Deaville Road in the Townsend area of Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38851 (SD1480/187-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38851',
  },
  pasttrack_38855: {
    id: 'pasttrack_38855',
    label:
      'Staffordshire Past Track 38855 — Turkeys at Great Eaves Farm, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38855 (SD1480/189-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38855',
  },
  pasttrack_38856: {
    id: 'pasttrack_38856',
    label:
      'Staffordshire Past Track 38856 — Little Eaves Lane, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38856 (SD1480/189-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38856',
    accessNote:
      'Hob Hill distinction guardrail: Bert Bentley’s October 1964 view of Little Eaves Lane near Hob Hill cottages in Bucknall is distinct from David Horovitz’s obsolete Abbey Hulton Hob Hill (SJ 9148, 1836 OS) and Richard Mellor’s 1715 Abbey Hulton will ("hob Hills"); keep the two localities separate.',
  },
  pasttrack_38857: {
    id: 'pasttrack_38857',
    label:
      'Staffordshire Past Track 38857 — Adderley Green to Bucknall railway line, near Brokhouse Green. (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38857 (SD1480/190-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38857',
  },
  pasttrack_38826: {
    id: 'pasttrack_38826',
    label:
      'Staffordshire Past Track 38826 — Brookhouse Green, Hanley (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38826 (SD1480/186-16)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38826',
  },
  pasttrack_38980: {
    id: 'pasttrack_38980',
    label:
      'Staffordshire Past Track 38980 — Hanley High School and the Causley Brook, Hanley (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38980 (SD1480/192-01)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38980',
  },
  pasttrack_33077: {
    id: 'pasttrack_33077',
    label:
      'Staffordshire Past Track 33077 — Whitehouse Road, Abbey Hulton, Stoke-on-Trent (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33077 (SD1480/029-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33077',
  },
  pasttrack_33014: {
    id: 'pasttrack_33014',
    label:
      'Staffordshire Past Track 33014 — Hamilton Infants School, Birches Head, Hanley (June 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33014 (SD1480/024-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33014',
  },
  pasttrack_38831: {
    id: 'pasttrack_38831',
    label:
      'Staffordshire Past Track 38831 — Townsend Chapel, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38831 (SD1480/187-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38831',
  },
  pasttrack_38833: {
    id: 'pasttrack_38833',
    label:
      'Staffordshire Past Track 38833 — Bucknall Hospital, Eaves Lane, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38833 (SD1480/189-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38833',
  },
  pasttrack_38836: {
    id: 'pasttrack_38836',
    label:
      'Staffordshire Past Track 38836 — Hanley High School, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38836 (SD1480/187-15)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38836',
  },
  pasttrack_38890: {
    id: 'pasttrack_38890',
    label:
      'Staffordshire Past Track 38890 — Bucknall County Secondary and Infants School (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38890 (SD1480/191-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38890',
  },
  pasttrack_38891: {
    id: 'pasttrack_38891',
    label:
      'Staffordshire Past Track 38891 — Newhouse Road and Newhouse Court, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38891 (SD1480/193-06)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38891',
  },
  pasttrack_38892: {
    id: 'pasttrack_38892',
    label: 'Staffordshire Past Track 38892 — Newhouse Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38892 (SD1480/193-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38892',
  },
  pasttrack_38929: {
    id: 'pasttrack_38929',
    label:
      "Staffordshire Past Track 38929 — Bucknall Workingmen's Club, Marychurch Road, Bucknall (October 1964, Bert Bentley)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38929 (SD1480/192-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38929',
  },
  pasttrack_38930: {
    id: 'pasttrack_38930',
    label:
      'Staffordshire Past Track 38930 — Stoke on Trent Nursing Headquarters, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38930 (SD1480/193-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38930',
  },
  pasttrack_38934: {
    id: 'pasttrack_38934',
    label:
      'Staffordshire Past Track 38934 — Ruxley Road Methodist Chapel, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38934 (SD1480/194-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38934',
  },
  pasttrack_33079: {
    id: 'pasttrack_33079',
    label:
      'Staffordshire Past Track 33079 — Sutton Dwellings Trust, Abbey Hulton, Stoke-on-Trent (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33079 (SD1480/027-24)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33079',
  },
  pasttrack_33082: {
    id: 'pasttrack_33082',
    label:
      'Staffordshire Past Track 33082 — New Post Office, Leek Road, Stoke-on-Trent (May 1963, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33082 (SD1480/010-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33082',
  },
  pasttrack_38578: {
    id: 'pasttrack_38578',
    label:
      "Staffordshire Past Track 38578 — Goodwin's Engineering works and Foundry, Ivy House Road, Hanley (September 1963, Bert Bentley)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38578 (SD1480/174-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38578',
  },
  pasttrack_38852: {
    id: 'pasttrack_38852',
    label:
      'Staffordshire Past Track 38852 — Pool House Farm, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38852 (SD1480/188-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38852',
  },
  pasttrack_38825: {
    id: 'pasttrack_38825',
    label:
      'Staffordshire Past Track 38825 — View east from Abbey Lane, Abbey Hulton (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38825 (SD1480/186-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38825',
  },
  pasttrack_38829: {
    id: 'pasttrack_38829',
    label:
      'Staffordshire Past Track 38829 — Bucknall Road bridge over the River Trent, Hanley (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38829 (SD1480/187-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38829',
  },
  pasttrack_38984: {
    id: 'pasttrack_38984',
    label:
      "Staffordshire Past Track 38984 — George Edwards' Flint Mill, Ruxley Road, Bucknall (October 1964, Bert Bentley)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38984 (SD1480/194-17)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38984',
  },
  pasttrack_38932: {
    id: 'pasttrack_38932',
    label: 'Staffordshire Past Track 38932 — Ruxley Road, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38932 (SD1480/194-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38932',
    accessNote:
      'Verified Bert Bentley archive catalogue details (SD1480/194-03, October 1964): view looking east along Ruxley Road from the Bucknall Road junction, showing George Edwards’ Bucknall Flint Mill halfway down on the left next to a River Trent mill stream, and the Ind Coope Mason’s Arms further down on the right.',
  },
  pasttrack_38885: {
    id: 'pasttrack_38885',
    label: 'Staffordshire Past Track 38885 — Guy Street, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38885 (SD1480/191-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38885',
  },
  pasttrack_38888: {
    id: 'pasttrack_38888',
    label:
      'Staffordshire Past Track 38888 — The site of the old Victoria Colliery, Bucknall (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38888 (SD1480/191-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38888',
  },
  pasttrack_38883: {
    id: 'pasttrack_38883',
    label:
      'Staffordshire Past Track 38883 — Old colliery trackway over Fenton Road, Bucknall (September 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38883 (SD1480/190-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38883',
  },
  pasttrack_39144: {
    id: 'pasttrack_39144',
    label:
      'Staffordshire Past Track 39144 — Spoil tips and tramways near Fenton Road, Bucknall (1962 - 1964 (c.), Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39144 (SD1480/193-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39144',
  },
  pasttrack_38853: {
    id: 'pasttrack_38853',
    label:
      'Staffordshire Past Track 38853 — Old Abbey Hulton and Bucknall stone signpost, Bucknall (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38853 (SD1480/188-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38853',
  },
  pasttrack_48496: {
    id: 'pasttrack_48496',
    label:
      'Past Track 48496 (Roy Lewis-916) — c.1910–1916 postcard of Werrington Windmill franked to Milton (48496)',
    repository: 'Roy Lewis Postcard Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 48496 (Roy Lewis-916)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=48496',
  },
  pasttrack_48753: {
    id: 'pasttrack_48753',
    label:
      'Past Track 48753 (Roy Lewis-919) — c.1940–1944 postcard of Windmill Hotel, Werrington written from Bucknall (48753)',
    repository: 'Roy Lewis Postcard Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 48753 (Roy Lewis-919)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=48753',
  },
  pasttrack_11571: {
    id: 'pasttrack_11571',
    label:
      'Past Track 11571 (40/11571) — 1900–1920 William Blake view of Brook House, Bucknall (11571)',
    repository: 'Staffordshire Past Track (William Blake Collection)',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11571 (40/11571)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11571',
  },
  pasttrack_11573: {
    id: 'pasttrack_11573',
    label:
      'Past Track 11573 (40/11573) — 1900–1920 William Blake oblique view of Brook House, Bucknall (11573)',
    repository: 'Staffordshire Past Track (William Blake Collection)',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11573 (40/11573)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11573',
  },
  pasttrack_11671: {
    id: 'pasttrack_11671',
    label:
      'Past Track 11671 (40/11671) — 1900–1940 William Blake architectural study of Brook House, Bucknall (11671)',
    repository: 'Staffordshire Past Track (William Blake Collection)',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11671 (40/11671)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11671',
  },
  pasttrack_12310: {
    id: 'pasttrack_12310',
    label:
      'Past Track 12310 (40/12310) — 1930–1940 William Blake photograph of Brook House, Bucknall (12310)',
    repository: 'Staffordshire Past Track (William Blake Collection)',
    sourceTier: 'primary',
    archiveRef: 'Past Track 12310 (40/12310)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=12310',
  },
  pasttrack_49558: {
    id: 'pasttrack_49558',
    label:
      'Past Track 49558 (D1.18311838-11) — 1955–1956 photograph of St Mary’s Parish Church, Bucknall (49558)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49558 (D1.18311838-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49558',
  },
  pasttrack_49561: {
    id: 'pasttrack_49561',
    label:
      'Past Track 49561 (D1.18311838-14) — 1955–1956 portrait of Rev. E. K. Victor Pearce, Rector of St Mary’s, Bucknall (49561)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49561 (D1.18311838-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49561',
  },
  pasttrack_21428: {
    id: 'pasttrack_21428',
    label:
      'Past Track 21428 (MH03) — 1950–1959 photograph of Bucknall midwife Nurse Rhoda Hordern tending mother and newborn (21428)',
    repository: 'Martyn Hordern Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21428 (MH03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21428',
  },
  pasttrack_33292: {
    id: 'pasttrack_33292',
    label:
      'Past Track 33292 (D4998/B/4/1) — 1937 group photograph of senior staff outside J & G Meakin Ltd, Eagle Pottery, Hanley (33292)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33292 (D4998/B/4/1)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33292',
  },
  pasttrack_513: {
    id: 'pasttrack_513',
    label:
      'Past Track 513 (5/513) — 1940–1960 view of the Caldon Canal running past a potbank near Lichfield Street, Hanley (513)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 513 (5/513)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=513',
  },
  pasttrack_16266: {
    id: 'pasttrack_16266',
    label:
      'Past Track 16266 (88/16266) — 1900–1901 group portrait of pottery mouldmakers, possibly Johnson Brothers, Joiners Square (16266)',
    repository: 'Prince Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16266 (88/16266)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16266',
  },
  pasttrack_26617: {
    id: 'pasttrack_26617',
    label:
      'Past Track 26617 (P2008.001.108-10) — 1950–1960 photograph of Grove Junior School off Keelings Road, Northwood, Hanley (26617)',
    repository: 'Stoke-on-Trent Education Department / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 26617 (P2008.001.108-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=26617',
  },
  pasttrack_6637: {
    id: 'pasttrack_6637',
    label:
      'Past Track 6637 (5/6637) — 1946 portrait of Northwood Church of England School reserve football team, Hanley (6637)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6637 (5/6637)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6637',
  },
  pasttrack_21968: {
    id: 'pasttrack_21968',
    label:
      'Past Track 21968 (171/21968) — 1950–1959 view of Millfield Junction where the Adderley Green & Bucknall branch diverged (21968)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21968 (171/21968)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21968',
  },
  pasttrack_7072: {
    id: 'pasttrack_7072',
    label:
      'Past Track 7072 (5/7072) — 1900 view of Burslem Co-operative Society shop and Post Office on Birches Head Road (7072)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7072 (5/7072)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7072',
  },
  pasttrack_30530: {
    id: 'pasttrack_30530',
    label:
      'Past Track 30530 (P2016.003.0148) — 1900–1910 view of Josiah Hardman’s railway wagons on the bridge over the Caldon Canal, Milton (30530)',
    repository: 'Basil S. Jeuda Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 30530 (P2016.003.0148)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=30530',
  },
  pasttrack_31632: {
    id: 'pasttrack_31632',
    label:
      'Past Track 31632 (P2016.003.0103) — 1900–1910 view of a Hardman open-cab pannier tank locomotive on the Leek Line at Milton (31632)',
    repository: 'Basil S. Jeuda Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 31632 (P2016.003.0103)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=31632',
  },
  pasttrack_48513: {
    id: 'pasttrack_48513',
    label:
      'Past Track 48513 (P2023.006.0004) — 1915–1920 military funeral procession at Milton Crossroads looking north along Leek Road (48513)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 48513 (P2023.006.0004)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=48513',
  },
  pasttrack_30539: {
    id: 'pasttrack_30539',
    label:
      'Past Track 30539 (P2016.003.0139) — 1930–1940 view of the Caldon Canal and Johnson Brothers pottery narrowboats at Milton (30539)',
    repository: 'Basil S. Jeuda Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 30539 (P2016.003.0139)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=30539',
  },
  pasttrack_10682: {
    id: 'pasttrack_10682',
    label:
      'Past Track 10682 (5/10682) — 1960 view of the medieval cruck-built house on Easters Road, Milton before demolition (10682)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 10682 (5/10682)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=10682',
  },
  pasttrack_33178: {
    id: 'pasttrack_33178',
    label:
      'Past Track 33178 (SD1480/033-19) — June 1964 Bert Bentley view of the entrance and ticket office at Milton Railway Station (33178)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33178 (SD1480/033-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33178',
  },
  pasttrack_33141: {
    id: 'pasttrack_33141',
    label:
      'Past Track 33141 (SD1480/033-24) — June 1964 Bert Bentley view north from Milton Station platform towards Leek New Road bridge (33141)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33141 (SD1480/033-24)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33141',
  },
  pasttrack_33171: {
    id: 'pasttrack_33171',
    label:
      'Past Track 33171 (SD1480/031-21) — June 1964 Bert Bentley view north along the Caldon Canal from Leek Road bridge, Milton (33171)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33171 (SD1480/031-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33171',
  },
  pasttrack_33196: {
    id: 'pasttrack_33196',
    label:
      'Past Track 33196 (SD1480/035-09) — June 1964 Bert Bentley view of British Aluminium rolling mills on Redhills Road, Milton (33196)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33196 (SD1480/035-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33196',
  },
  pasttrack_33157: {
    id: 'pasttrack_33157',
    label:
      'Past Track 33157 (SD1480/033-07) — June 1964 Bert Bentley view of Millrise Congregational Chapel from Leek Road corner, Milton (33157)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33157 (SD1480/033-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33157',
  },
  pasttrack_33181: {
    id: 'pasttrack_33181',
    label:
      'Past Track 33181 (SD1480/034-11) — June 1964 Bert Bentley view east along Millrise Road past Milton Bowling Club (33181)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33181 (SD1480/034-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33181',
  },
  pasttrack_33177: {
    id: 'pasttrack_33177',
    label:
      'Past Track 33177 (SD1480/033-16) — June 1964 Bert Bentley view of Leigh Memorial Methodist Chapel, Leek Road, Milton (33177)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33177 (SD1480/033-16)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33177',
  },
  pasttrack_32848: {
    id: 'pasttrack_32848',
    label:
      'Past Track 32848 (SD1480/003-10) — 1920 Bert Bentley archive view of the Caldon Canal near Carmountside, Hanley (32848)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32848 (SD1480/003-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32848',
  },
  pasttrack_33113: {
    id: 'pasttrack_33113',
    label:
      'Past Track 33113 (SD1480/028-06) — October 1964 Bert Bentley view of Hulton Abbey Cistercian ruins at Carmountside, Abbey Hulton (33113)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33113 (SD1480/028-06)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33113',
  },
  pasttrack_31637: {
    id: 'pasttrack_31637',
    label:
      'Past Track 31637 (P2016.003.0181) — 23 February 1965 view of Abbey Level Crossing and Caldon Canal bridge, Abbey Hulton (31637)',
    repository: 'Basil S. Jeuda Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 31637 (P2016.003.0181)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=31637',
  },
  pasttrack_33152: {
    id: 'pasttrack_33152',
    label:
      'Past Track 33152 (SD1480/028-08) — October 1964 Bert Bentley view of Carmountside Junior High School on Leek Road, Abbey Hulton (33152)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33152 (SD1480/028-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33152',
  },
  pasttrack_33154: {
    id: 'pasttrack_33154',
    label:
      'Past Track 33154 (SD1480/028-21) — October 1964 Bert Bentley view south along Leek Road from Birches Head Road, Abbey Hulton (33154)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33154 (SD1480/028-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33154',
  },
  pasttrack_33092: {
    id: 'pasttrack_33092',
    label:
      'Past Track 33092 (SD1480/026-06) — June 1964 Bert Bentley view of the NSR railway bridge over the Caldon Canal, Abbey Hulton (33092)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33092 (SD1480/026-06)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33092',
  },
  pasttrack_48508: {
    id: 'pasttrack_48508',
    label:
      'Past Track 48508 (P2023.006.0001) — 1910–1912 group portrait of Loyal Order of Ancient Shepherds, John Milton Lodge No. 1932 (48508)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 48508 (P2023.006.0001)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=48508',
  },
  pasttrack_33174: {
    id: 'pasttrack_33174',
    label:
      'Past Track 33174 (SD1480/032-19) — June 1964 Bert Bentley view of the Stoke–Leek railway line and Buller’s factory near Milton (33174)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33174 (SD1480/032-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33174',
  },
  pasttrack_33155: {
    id: 'pasttrack_33155',
    label:
      'Past Track 33155 (SD1480/031-05) — June 1964 Bert Bentley view of the Biddulph Valley mineral railway at Milton Road (33155)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33155 (SD1480/031-05)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33155',
  },
  pasttrack_33197: {
    id: 'pasttrack_33197',
    label:
      'Past Track 33197 (SD1480/034-17) — June 1964 Bert Bentley view of the Biddulph Valley Branch alongside Norton Colliery (33197)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33197 (SD1480/034-17)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33197',
  },
  commons_geograph_3318467: {
    id: 'commons_geograph_3318467',
    label:
      'Geograph 3318467 — 1985 view of two unladen Johnson Brothers narrowboats on the Caldon Canal at Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3318467',
    url: 'https://commons.wikimedia.org/wiki/File:Two_unladen_Johnson_boats_at_Milton_-_geograph.org.uk_-_3318467.jpg',
  },
  commons_geograph_4518074: {
    id: 'commons_geograph_4518074',
    label:
      'Geograph 4518074 — 10 June 2015 view of the Church of St Philip and St James on Leek Road, Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4518074',
    url: 'https://commons.wikimedia.org/wiki/File:Church_of_St_Philip_and_St_James,_Milton_-_geograph.org.uk_-_4518074.jpg',
  },
  commons_geograph_6378905: {
    id: 'commons_geograph_6378905',
    label:
      'Geograph 6378905 — 12 September 2019 view of the historic cast-iron Caldon Canal milemarker near Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6378905',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_milemarker_near_Milton_in_Stoke-on-Trent_-_geograph.org.uk_-_6378905.jpg',
  },
  commons_geograph_4393327: {
    id: 'commons_geograph_4393327',
    label:
      'Geograph 4393327 — 19 March 2015 view of carved medieval sandstone masonry blocks at Hulton Abbey remains',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4393327',
    url: 'https://commons.wikimedia.org/wiki/File:Random_blocks_of_stone_from_Hulton_Abbey_remains_-_geograph.org.uk_-_4393327.jpg',
  },
  commons_geograph_4393311: {
    id: 'commons_geograph_4393311',
    label:
      'Geograph 4393311 — 19 March 2015 view across the excavated stone foundations of Hulton Abbey',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4393311',
    url: 'https://commons.wikimedia.org/wiki/File:Ruined_foundations_of_Hulton_Abbey_-_geograph.org.uk_-_4393311.jpg',
  },
  commons_milton_station_2018: {
    id: 'commons_milton_station_2018',
    label:
      'Wikimedia Commons: Former station building at Milton in 2018 — 26 June 2018 view of the surviving former North Staffordshire Railway station building at Milton',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons: Former station building at Milton in 2018',
    url: 'https://commons.wikimedia.org/wiki/File:Former_station_building_at_Milton_in_2018.jpg',
  },
  commons_geograph_6067313: {
    id: 'commons_geograph_6067313',
    label:
      'Geograph 6067313 — 20 February 2019 view of the disused Stoke–Leek railway station site at Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6067313',
    url: 'https://commons.wikimedia.org/wiki/File:Milton_-_Geograph-6067313-by-Brian-Deegan.jpg',
  },
  commons_geograph_2488125: {
    id: 'commons_geograph_2488125',
    label:
      'Geograph 2488125 — 27 May 2011 view of the Caldon Canal running alongside the disused railway at Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2488125',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_and_disused_railway_at_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2488125.jpg',
  },
  commons_geograph_6411441: {
    id: 'commons_geograph_6411441',
    label:
      'Geograph 6411441 — 3 January 2020 view of the Biddulph Valley Way footpath and cycleway along the former railway at Milton',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6411441',
    url: 'https://commons.wikimedia.org/wiki/File:Biddulph_Valley_Disused_Railway_(Now_Cycle_path_-_Footpath),_Milton_-_geograph.org.uk_-_6411441.jpg',
  },
  // Wave 11 — Bundle 1: Abbey Hulton housing, local collieries & 1950s street renamings
  commons_geograph_4068649: {
    id: 'commons_geograph_4068649',
    label:
      'Geograph 4068649 — 12 July 2014 view of Dividy Road (A5272, formerly Longton Road), Bucknall',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068649',
    url: 'https://commons.wikimedia.org/wiki/File:Dividy_Road_(A5272)_-_geograph.org.uk_-_4068649.jpg',
  },
  commons_geograph_3568463: {
    id: 'commons_geograph_3568463',
    label: 'Geograph 3568463 — 24 July 2013 view of Gladwyn Street, Bucknall',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3568463',
    url: 'https://commons.wikimedia.org/wiki/File:Gladwyn_Street,_Bucknall_-_geograph.org.uk_-_3568463.jpg',
  },
  // Wave 11 — Bundle 2: Biddulph Valley Railway & Adderley Green / Mossfield / Ubberley collieries
  commons_geograph_4068718: {
    id: 'commons_geograph_4068718',
    label: 'Geograph 4068718 — 12 July 2014 view of Anchor Road (B5039), Adderley Green',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068718',
    url: 'https://commons.wikimedia.org/wiki/File:Anchor_Road,_Adderley_Green_(B5039)_-_geograph.org.uk_-_4068718.jpg',
  },
  commons_geograph_1797404: {
    id: 'commons_geograph_1797404',
    label:
      'Geograph 1797404 — 20 April 1962 Ben Brooksbank photograph of Biddulph Station remains on the Biddulph Valley Line',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1797404',
    url: 'https://commons.wikimedia.org/wiki/File:Biddulph_Station_(remains)_-_geograph.org.uk_-_1797404.jpg',
  },
  commons_geograph_6483738: {
    id: 'commons_geograph_6483738',
    label: 'Geograph 6483738 — 20 May 2020 view along the former Biddulph Valley Railway line',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6483738',
    url: 'https://commons.wikimedia.org/wiki/File:Biddulph_Valley_Railway_line_-_geograph.org.uk_-_6483738.jpg',
  },
  commons_geograph_1810541: {
    id: 'commons_geograph_1810541',
    label:
      'Geograph 1810541 — 20 April 1962 Ben Brooksbank photograph of Black Bull Station remains on the Biddulph Valley Line',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1810541',
    url: 'https://commons.wikimedia.org/wiki/File:Black_Bull_Station_(remains)_-_geograph.org.uk_-_1810541.jpg',
  },
  commons_geograph_331953: {
    id: 'commons_geograph_331953',
    label:
      'Geograph 331953 — January 2006 view of the memorial colliery pithead wheels at Berryhill Fields',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 331953',
    url: 'https://commons.wikimedia.org/wiki/File:Colliery_pithead_Wheels_at_Berryhill_Fields_-_geograph.org.uk_-_331953.jpg',
  },
  commons_geograph_4769094: {
    id: 'commons_geograph_4769094',
    label:
      'Geograph 4769094 — 20 December 2015 view of the colliery pithead wheels at Berryhill Fields, Fenton Park',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4769094',
    url: 'https://commons.wikimedia.org/wiki/File:Colliery_pithead_wheels_at_Berryhill_Fields,_Fenton_Park_(geograph_4769094).jpg',
  },
  commons_geograph_2484131: {
    id: 'commons_geograph_2484131',
    label:
      'Geograph 2484131 — 27 May 2011 view of the disused Biddulph Valley railway trackbed north of Bucknall',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484131',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484131.jpg',
  },
  commons_geograph_2484146: {
    id: 'commons_geograph_2484146',
    label:
      'Geograph 2484146 — 27 May 2011 view along the disused railway cutting north of Bucknall',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484146',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484146.jpg',
  },
  commons_geograph_4769080: {
    id: 'commons_geograph_4769080',
    label:
      'Geograph 4769080 — 20 December 2015 view of the Fenton Park Miners’ Poem memorial off Dividy Road',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4769080',
    url: 'https://commons.wikimedia.org/wiki/File:Fenton_Park_Miners%27_Poem_(off_Dividy_Road)_-_geograph.org.uk_-_4769080.jpg',
  },
  commons_geograph_2484242: {
    id: 'commons_geograph_2484242',
    label:
      'Geograph 2484242 — 27 May 2011 view of the overgrown Biddulph Valley railway line north of Bucknall',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484242',
    url: 'https://commons.wikimedia.org/wiki/File:Overgrown_railway_line_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484242.jpg',
  },
  commons_geograph_4068716: {
    id: 'commons_geograph_4068716',
    label:
      'Geograph 4068716 — 12 July 2014 view of the greenway path off Anchor Road, Adderley Green',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068716',
    url: 'https://commons.wikimedia.org/wiki/File:Path_off_Anchor_Road,_Adderley_Green_-_geograph.org.uk_-_4068716.jpg',
  },
  // Wave 11 — Bundle 3: Northwood Park, Hanley 1857 Charter, Northwood schools & William Ridgway
  commons_geograph_5404973: {
    id: 'commons_geograph_5404973',
    label:
      'Geograph 5404973 — 25 May 2017 view of Bucknall Old Road bordering Northwood Park, Hanley',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5404973',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Old_Road,_Hanley_-_geograph.org.uk_-_5404973.jpg',
  },
  commons_geograph_5405134: {
    id: 'commons_geograph_5405134',
    label:
      'Geograph 5405134 — 25 May 2017 view of Dyke Street on the Northwood Park perimeter, Hanley',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5405134',
    url: 'https://commons.wikimedia.org/wiki/File:Dyke_Street,_Hanley_-_geograph.org.uk_-_5405134.jpg',
  },
  commons_geograph_5579831: {
    id: 'commons_geograph_5579831',
    label:
      'Geograph 5579831 — 31 July 2015 view of housing in Monsal Grove adjacent to Northwood Park',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5579831',
    url: 'https://commons.wikimedia.org/wiki/File:Housing_in_Monsal_Grove,_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_5579831.jpg',
  },
  commons_geograph_4279971: {
    id: 'commons_geograph_4279971',
    label:
      'Geograph 4279971 — 4 December 2014 view of housing on Eaton Street beside Northwood Park',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4279971',
    url: 'https://commons.wikimedia.org/wiki/File:New_housing,_Eaton_Street_-_geograph.org.uk_-_4279971.jpg',
  },
  commons_geograph_3579086: {
    id: 'commons_geograph_3579086',
    label:
      'Geograph 3579086 — 1 August 2013 view of Oak Street near Northwood School, Birches Head / Northwood',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3579086',
    url: 'https://commons.wikimedia.org/wiki/File:Oak_Street,_Birches_Head_-_geograph.org.uk_-_3579086.jpg',
  },
  commons_geograph_3856112: {
    id: 'commons_geograph_3856112',
    label: 'Geograph 3856112 — 21 February 2014 view of Turner Street adjacent to Northwood School',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3856112',
    url: 'https://commons.wikimedia.org/wiki/File:Turner_Street,_Birches_Head_-_geograph.org.uk_-_3856112.jpg',
  },
  // --- Wave 14: Cohesive Corridor Historical-Archive Rollout ---
  commons_geograph_5618065: {
    id: 'commons_geograph_5618065',
    label:
      'Geograph 5618065 — 25 November 2017 view of the Church of St Mary the Virgin, Bucknall (Geograph 5618065)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5618065',
    url: 'https://commons.wikimedia.org/wiki/File:The_Church_Of_St._Mary_The_Virgin,_Bucknall_(2017)_-_geograph.org.uk_-_5618065.jpg',
  },
  commons_geograph_5705042: {
    id: 'commons_geograph_5705042',
    label:
      "Geograph 5705042 — 26 September 2012 view of St Mary's Church, Bucknall (Geograph 5705042)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5705042',
    url: 'https://commons.wikimedia.org/wiki/File:St_Mary%27s_Church,_Bucknall_-_geograph.org.uk_-_5705042.jpg',
  },
  commons_geograph_5441392: {
    id: 'commons_geograph_5441392',
    label:
      'Geograph 5441392 — 19 June 2017 view of The Red Lion public house in Bucknall village (Geograph 5441392)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5441392',
    url: 'https://commons.wikimedia.org/wiki/File:The_Red_Lion,_Bucknall_-_geograph.org.uk_-_5441392.jpg',
  },
  commons_geograph_4068633: {
    id: 'commons_geograph_4068633',
    label:
      'Geograph 4068633 — 12 July 2014 view of The Trent Tavern near Bucknall and the River Trent corridor (Geograph 4068633)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068633',
    url: 'https://commons.wikimedia.org/wiki/File:The_Trent_Tavern_-_geograph.org.uk_-_4068633.jpg',
  },
  commons_geograph_3856888: {
    id: 'commons_geograph_3856888',
    label:
      'Geograph 3856888 — 21 February 2014 view of The Birches Head public house on Birches Head Road (Geograph 3856888)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3856888',
    url: 'https://commons.wikimedia.org/wiki/File:The_Birches_Head_-_geograph.org.uk_-_3856888.jpg',
  },
  commons_geograph_3857134: {
    id: 'commons_geograph_3857134',
    label:
      'Geograph 3857134 — 21 February 2014 view of The Fox and Duck public house in Birches Head (Geograph 3857134)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3857134',
    url: 'https://commons.wikimedia.org/wiki/File:The_Fox_and_Duck,_Birches_Head_-_geograph.org.uk_-_3857134.jpg',
  },
  commons_geograph_3579074: {
    id: 'commons_geograph_3579074',
    label:
      'Geograph 3579074 — 1 August 2013 view of Turner Street in Birches Head (Geograph 3579074)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3579074',
    url: 'https://commons.wikimedia.org/wiki/File:Turner_Street,_Birches_Head_-_geograph.org.uk_-_3579074.jpg',
  },
  commons_geograph_3579116: {
    id: 'commons_geograph_3579116',
    label:
      'Geograph 3579116 — 1 August 2013 view of Oak Street and Rose Street junction in Birches Head (Geograph 3579116)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3579116',
    url: 'https://commons.wikimedia.org/wiki/File:Oak_Street_and_Rose_Street,_Birches_Head_-_geograph.org.uk_-_3579116.jpg',
  },
  commons_geograph_6868687: {
    id: 'commons_geograph_6868687',
    label:
      'Geograph 6868687 — 2 August 2015 view of the Caldon Canal near Birches Head, Stoke-on-Trent (Geograph 6868687)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868687',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Birches_Head,_Stoke-on-Trent_-_geograph.org.uk_-_6868687.jpg',
  },
  commons_geograph_6526355: {
    id: 'commons_geograph_6526355',
    label:
      'Geograph 6526355 — 28 June 2020 view of Botany Bay Bridge No. 14 on the Caldon Canal at Birches Head (Geograph 6526355)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6526355',
    url: 'https://commons.wikimedia.org/wiki/File:Bottany_Bay_Bridge_No.14,_Caldon_Canal,_Birches_Head_-_geograph.org.uk_-_6526355.jpg',
  },
  commons_aerial_northwood_park_2024: {
    id: 'commons_aerial_northwood_park_2024',
    label:
      'Wikimedia Commons (Aerial view of Northwoods Park Stoke-on-Trent) — 9 September 2024 aerial view of Northwood Park, Hanley, Stoke-on-Trent',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons (Aerial view of Northwoods Park Stoke-on-Trent)',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Northwoods_Park_Stoke-on-Trent.jpg',
  },
  commons_aerial_northwood_sport_2025: {
    id: 'commons_aerial_northwood_sport_2025',
    label:
      'Wikimedia Commons (Aerial view of Northwood Community Sport) — 14 April 2025 aerial view of Northwood Community Sport and surrounding Hanley corridor',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons (Aerial view of Northwood Community Sport)',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Northwood_Community_Sport.jpg',
  },
  commons_geograph_3857145: {
    id: 'commons_geograph_3857145',
    label:
      'Geograph 3857145 — 21 February 2014 view of Northwood Parish Hall, Hanley (Geograph 3857145)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3857145',
    url: 'https://commons.wikimedia.org/wiki/File:Northwood_Parish_Hall_-_geograph.org.uk_-_3857145.jpg',
  },
  commons_geograph_3857151: {
    id: 'commons_geograph_3857151',
    label:
      'Geograph 3857151 — 21 February 2014 side elevation of Northwood Parish Hall, Hanley (Geograph 3857151)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3857151',
    url: 'https://commons.wikimedia.org/wiki/File:Northwood_Parish_Hall_-_geograph.org.uk_-_3857151.jpg',
  },
  commons_geograph_4435734: {
    id: 'commons_geograph_4435734',
    label:
      'Geograph 4435734 — 1 August 2010 view of The Golden Cup Inn (Grade II NHLE 1392575), Hanley (Geograph 4435734)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4435734',
    url: 'https://commons.wikimedia.org/wiki/File:The_Golden_Cup_Inn,_Hanley_-_geograph.org.uk_-_4435734.jpg',
  },
  commons_geograph_1992584: {
    id: 'commons_geograph_1992584',
    label:
      "Geograph 1992584 — 1 August 2010 view of Falcon Works / Weatherby's pottery (Grade II NHLE 1297938), Hanley (Geograph 1992584)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1992584',
    url: 'https://commons.wikimedia.org/wiki/File:Falcon_Works,_Hanley_-_geograph.org.uk_-_1992584.jpg',
  },
  commons_geograph_6040360: {
    id: 'commons_geograph_6040360',
    label:
      'Geograph 6040360 — 31 January 2019 view of Carmountside Crematorium, Stoke-on-Trent (Geograph 6040360)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6040360',
    url: 'https://commons.wikimedia.org/wiki/File:Carmountside_Crematorium_-_geograph.org.uk_-_6040360.jpg',
  },
  commons_geograph_6040357: {
    id: 'commons_geograph_6040357',
    label:
      'Geograph 6040357 — 31 January 2019 view of Carmountside Cemetery grounds, Stoke-on-Trent (Geograph 6040357)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6040357',
    url: 'https://commons.wikimedia.org/wiki/File:Carmountside_Cemetery_-_geograph.org.uk_-_6040357.jpg',
  },
  commons_geograph_197894: {
    id: 'commons_geograph_197894',
    label:
      'Geograph 197894 — 7 July 2006 view of Carmountside Cemetery, Stoke-on-Trent (Geograph 197894)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 197894',
    url: 'https://commons.wikimedia.org/wiki/File:Carmountside_Cemetery_-_geograph.org.uk_-_197894.jpg',
  },
  commons_geograph_534233: {
    id: 'commons_geograph_534233',
    label:
      "Geograph 534233 — 24 August 2007 view of St John's Parish Church, Abbey Hulton (Geograph 534233)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 534233',
    url: 'https://commons.wikimedia.org/wiki/File:Abbey_Hulton,_St._John_-_geograph.org.uk_-_534233.jpg',
  },
  commons_geograph_197901: {
    id: 'commons_geograph_197901',
    label:
      'Geograph 197901 — 7 July 2006 view of St Benedict Roman Catholic Church, Abbey Hulton (Geograph 197901)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 197901',
    url: 'https://commons.wikimedia.org/wiki/File:St_Benedict,_RC_Church,_Abbey_Hulton_-_geograph.org.uk_-_197901.jpg',
  },
  commons_geograph_5442435: {
    id: 'commons_geograph_5442435',
    label:
      'Geograph 5442435 — 19 June 2017 view of Hulton Abbey Park, Abbey Hulton (Geograph 5442435)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5442435',
    url: 'https://commons.wikimedia.org/wiki/File:Hulton_Abbey_Park_-_geograph.org.uk_-_5442435.jpg',
  },
  commons_geograph_6341104: {
    id: 'commons_geograph_6341104',
    label:
      'Geograph 6341104 — 15 September 2019 view of the Caldon Canal near Abbey Hulton, Stoke-on-Trent (Geograph 6341104)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6341104',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Abbey_Hulton,_Stoke-on-Trent_-_geograph.org.uk_-_6341104.jpg',
  },
  commons_geograph_339384: {
    id: 'commons_geograph_339384',
    label:
      'Geograph 339384 — 15 February 2007 view of housing along Eaves Lane, Abbey Hulton (Geograph 339384)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339384',
    url: 'https://commons.wikimedia.org/wiki/File:Housing_at_Eaves_Lane,_Abbey_Hulton_-_geograph.org.uk_-_339384.jpg',
  },
  commons_geograph_1415775: {
    id: 'commons_geograph_1415775',
    label:
      'Geograph 1415775 — 25 July 2009 view of The Foxley hotel and public house near Milton (Geograph 1415775)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1415775',
    url: 'https://commons.wikimedia.org/wiki/File:The_Foxley_-_geograph.org.uk_-_1415775.jpg',
  },
  commons_geograph_2485897: {
    id: 'commons_geograph_2485897',
    label:
      'Geograph 2485897 — 27 May 2011 view of Bridge No. 15 on the Caldon Canal south of Milton (Geograph 2485897)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2485897',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_No_15_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2485897.jpg',
  },
  commons_geograph_123515: {
    id: 'commons_geograph_123515',
    label:
      'Geograph 123515 — 17 February 2006 view of historic cast-iron mile post on the Caldon Canal near Milton (Geograph 123515)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 123515',
    url: 'https://commons.wikimedia.org/wiki/File:Mile_Post,_Caldon_Canal_-_geograph.org.uk_-_123515.jpg',
  },
  commons_geograph_2485638: {
    id: 'commons_geograph_2485638',
    label:
      'Geograph 2485638 — 27 May 2011 view along the Caldon Canal south of Milton (Geograph 2485638)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2485638',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2485638.jpg',
  },
  commons_geograph_591182: {
    id: 'commons_geograph_591182',
    label:
      'Geograph 591182 — 16 October 2007 view of the Caldon Canal between Abbey Hulton and Milton (Geograph 591182)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 591182',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Abbey_Hulton,_Staffordshire_-_geograph.org.uk_-_591182.jpg',
  },
  commons_geograph_2485892: {
    id: 'commons_geograph_2485892',
    label:
      'Geograph 2485892 — 27 May 2011 view of the Caldon Canal reach south of Milton (Geograph 2485892)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2485892',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2485892.jpg',
  },
  commons_geograph_2486095: {
    id: 'commons_geograph_2486095',
    label:
      'Geograph 2486095 — 27 May 2011 view of the Caldon Canal north of Bridge No. 15 towards Milton (Geograph 2486095)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2486095',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2486095.jpg',
  },
  commons_geograph_6868648: {
    id: 'commons_geograph_6868648',
    label:
      'Geograph 6868648 — 2 August 2015 view of the Caldon Canal south of Milton, Stoke-on-Trent (Geograph 6868648)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868648',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_6868648.jpg',
  },
  commons_geograph_6868635: {
    id: 'commons_geograph_6868635',
    label:
      'Geograph 6868635 — 2 August 2015 view of the pipe bridge crossing the Caldon Canal near Milton (Geograph 6868635)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868635',
    url: 'https://commons.wikimedia.org/wiki/File:Pipe_bridge_across_the_Caldon_Canal_near_Milton_-_geograph.org.uk_-_6868635.jpg',
  },
  commons_geograph_6868628: {
    id: 'commons_geograph_6868628',
    label:
      'Geograph 6868628 — 2 August 2015 second view of the pipe bridge across the Caldon Canal near Milton (Geograph 6868628)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868628',
    url: 'https://commons.wikimedia.org/wiki/File:Pipe_bridge_across_the_Caldon_Canal_near_Milton_-_geograph.org.uk_-_6868628.jpg',
  },
  commons_geograph_6868601: {
    id: 'commons_geograph_6868601',
    label:
      'Geograph 6868601 — 2 August 2015 view of the Caldon Canal channel approaching Milton (Geograph 6868601)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868601',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_6868601.jpg',
  },
  commons_geograph_1479151: {
    id: 'commons_geograph_1479151',
    label:
      'Geograph 1479151 — 1 September 2009 view of Stockton Brook Top Lock (Grade II NHLE 1374601) on the Caldon Canal (Geograph 1479151)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1479151',
    url: 'https://commons.wikimedia.org/wiki/File:Stockton_Brook_Top_Lock,_Staffordshire_-_geograph.org.uk_-_1479151.jpg',
  },
  commons_geograph_591149: {
    id: 'commons_geograph_591149',
    label:
      'Geograph 591149 — 16 October 2007 view of the Caldon Canal below Stockton Brook, Staffordshire (Geograph 591149)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 591149',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_below_Stockton_Brook,_Staffordshire_-_geograph.org.uk_-_591149.jpg',
  },
  commons_geograph_591148: {
    id: 'commons_geograph_591148',
    label:
      'Geograph 591148 — 16 October 2007 view along the Caldon Canal below Stockton Brook (Geograph 591148)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 591148',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_below_Stockton_Brook,_Staffordshire_-_geograph.org.uk_-_591148.jpg',
  },
  commons_geograph_6105681: {
    id: 'commons_geograph_6105681',
    label:
      'Geograph 6105681 — 30 March 2019 view of Lock 8 on the Caldon Canal at Stockton Brook (Geograph 6105681)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6105681',
    url: 'https://commons.wikimedia.org/wiki/File:Lock_%5E8_on_the_Caldon_Canal_-_geograph.org.uk_-_6105681.jpg',
  },
  commons_geograph_597758: {
    id: 'commons_geograph_597758',
    label:
      'Geograph 597758 — 15 October 2007 view of the Caldon Canal near Stockton Brook, Staffordshire (Geograph 597758)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 597758',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_near_Stockton_Brook,_Staffordshire_-_geograph.org.uk_-_597758.jpg',
  },
  commons_geograph_7487676: {
    id: 'commons_geograph_7487676',
    label:
      'Geograph 7487676 — 15 May 2023 view of the Caldon Canal at Stockton Brook (Geograph 7487676)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7487676',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Stockton_Brook_-_geograph.org.uk_-_7487676.jpg',
  },
  commons_geograph_3716907: {
    id: 'commons_geograph_3716907',
    label:
      'Geograph 3716907 — 9 February 2013 winter view of the Caldon Canal at Stockton Brook (Geograph 3716907)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3716907',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Stockton_Brook_-_geograph.org.uk_-_3716907.jpg',
  },
  commons_geograph_590891: {
    id: 'commons_geograph_590891',
    label:
      'Geograph 590891 — 16 October 2007 view of the Caldon Canal channel below Stockton Brook (Geograph 590891)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 590891',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_below_Stockton_Brook,_Staffordshire_-_geograph.org.uk_-_590891.jpg',
  },
  commons_geograph_6105684: {
    id: 'commons_geograph_6105684',
    label:
      'Geograph 6105684 — 30 March 2019 view of The Caldon Canal at Stockton Brook (Geograph 6105684)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6105684',
    url: 'https://commons.wikimedia.org/wiki/File:The_Caldon_Canal_at_Stockton_Brook_-_geograph.org.uk_-_6105684.jpg',
  },
  commons_os_six_inch_012_nw: {
    id: 'commons_os_six_inch_012_nw',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 012-NW (Milton, Sneyd Green, Ford Green & upper Biddulph Valley line)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 012-NW',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_012-NW,_Ordnance_Survey,_1883-1894.jpg',
  },
  commons_os_six_inch_012_ne: {
    id: 'commons_os_six_inch_012_ne',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 012-NE (Bagnall, Endon, Stanley & eastern Moorlands fringe)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 012-NE',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_012-NE,_Ordnance_Survey,_1883-1894.jpg',
  },
  commons_osd_347_cheadle: {
    id: 'commons_osd_347_cheadle',
    label:
      '1837 Ordnance Survey Drawing — Cheadle (OSD 347, eastern Bucknall, Bagnall & Caldon Canal corridor by Henry Stevens)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library OSD 347 (1837, Henry Stevens)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Cheadle_(OSD_347).jpg',
  },
  commons_grand_canal_1771: {
    id: 'commons_grand_canal_1771',
    label:
      "July 1771 engraved Plan of the Grand Canal from the Trent to the Mersey (The Gentleman's Magazine, Wedgwood Museum)",
    repository: "The Gentleman's Magazine / Wedgwood Museum / Wikimedia Commons",
    sourceTier: 'primary',
    archiveRef: "The Gentleman's Magazine, July 1771 (Wedgwood Museum)",
    url: 'https://commons.wikimedia.org/wiki/File:A_Plan_of_the_Grand_Canal_from_the_Trent_to_the_Mersey,_The_Gentleman%27s_Magazine,_July_1771,_engraving_-_Wedgwood_Museum_-_Barlaston,_Stoke-on-Trent,_England_-_DSC09556.jpg',
  },
  commons_smith_1828_map: {
    id: 'commons_smith_1828_map',
    label:
      '1828 William Smith Geological & Inland Navigation Map exhibiting coal districts and mineral tonnage (BnF btv1b53098725g)',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BnF btv1b53098725g (William Smith & John Cary, 1828)',
    url: 'https://commons.wikimedia.org/wiki/File:A_new_geological_map_of_England_and_Wales_with_the_inland_navigations_;_exhibiting_the_Districts_of_Coal_and_other_Sites_of_Mineral_Tonnage_-_by_W._Smith,_Engineer,_1828_-_btv1b53098725g.jpg',
  },
  commons_nsr_1920_map: {
    id: 'commons_nsr_1920_map',
    label:
      '1920 North Staffordshire Railway system map showing the Biddulph Valley line through Bucknall & Northwood',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'North Staffordshire Railway system map (1920)',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_North_Staffordshire_Railway_1920.jpg',
  },
  pasttrack_bucknall_etymology: {
    id: 'pasttrack_bucknall_etymology',
    label: 'Staffordshire Past Track — Bucknall Anglo-Saxon Etymology (Resource 21120)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'ResourceID 21120 (Bucknall)',
    url: 'https://www.search.staffspasttrack.org.uk/details.aspx?ResourceID=21120',
  },
  pasttrack_38931: {
    id: 'pasttrack_38931',
    label:
      'October 1964 Bert Bentley view west from Bucknall Park toward Trent Terrace rear (38931) (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38931 (SD1480/193-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38931',
  },
  pasttrack_38893: {
    id: 'pasttrack_38893',
    label:
      'October 1964 Bert Bentley Bucknall Park bowling greens showing Trent Terrace rear roofline (38893) (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38893 (SD1480/193-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38893',
  },
  pasttrack_38858: {
    id: 'pasttrack_38858',
    label:
      'Past Track 38858: Finney Gardens police athletic ground, October 1964 (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38858',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38858',
  },
  pasttrack_38988: {
    id: 'pasttrack_38988',
    label:
      "George Edwards' Flint Mill on the River Trent mill race near Finney Gardens, c.1964 (Past Track 38988) (c.1964, Bert Bentley)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38988',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38988',
  },
  pasttrack_38824: {
    id: 'pasttrack_38824',
    label:
      'Abbey Lane looking north from Heath House Lane — old Hanley & Bucknall Colliery ground on right, October 1964 (Past Track 38824) (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38824',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38824',
  },
  pasttrack_39146: {
    id: 'pasttrack_39146',
    label:
      'Western end of Werrington Road with Finney Gardens behind hoardings on left, c.1964 (Past Track 39146) (c.1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39146',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39146',
  },
  pasttrack_33078: {
    id: 'pasttrack_33078',
    label:
      'River Trent meandering south towards Bucknall from the Leek Road railway bridge, June 1964 (Past Track 33078) (June 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33078 (SD1480/029-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33078',
  },
  commons_1836_osd_346_stoke: {
    id: 'commons_1836_osd_346_stoke',
    label:
      '1836 Ordnance Survey Drawing — City of Stoke-on-Trent (OSD 346, pre-railway Bucknall & Hanley corridor) (1836, Henry Stevens (Draughtsman))',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library OSD 346',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_City_Of_Stoke_On_Trent_(OSD_346).jpg',
  },
  commons_1883_1894_os_six_inch_staffs_012_sw: {
    id: 'commons_1883_1894_os_six_inch_staffs_012_sw',
    label:
      '1883–1894 Ordnance Survey Six-Inch Sheet Staffordshire 012-SW (Hanley, Bucknall & Biddulph Valley line) (1883–1894, Ordnance Survey)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS Six-Inch Staffordshire 012-SW',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_Staffordshire_OS_Map_name_012-SW,_Ordnance_Survey,_1883-1894.tiff',
  },
  commons_1947_os_one_inch_sheet_110: {
    id: 'commons_1947_os_one_inch_sheet_110',
    label:
      '1947 Ordnance Survey One-Inch Sheet 110 (Stoke-on-Trent) showing Leek Road corridor prior to 1950s renumbering (1947, Director General of the Ordnance Survey, UK)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS One-Inch Sheet 110 (1947)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_One-Inch_Sheet_110_Stoke_on_Trent,_Published_1947.jpg',
  },
  commons_1979_stoniers_bus_ivy_house_bridge_7449824: {
    id: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824',
    label:
      'July 1979 Stoniers bus breasting the rise at Ivy House Bridge on the Leek Road corridor (Geograph 7449824) (July 1979, Alan Murray-Rust)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7449824',
    url: 'https://commons.wikimedia.org/wiki/File:Breasting_the_rise_%E2%80%93_1979_-_geograph.org.uk_-_7449824.jpg',
  },
  commons_2009_disused_railway_bridge_river_trent_1500192: {
    id: 'commons_2009_disused_railway_bridge_river_trent_1500192',
    label:
      'Disused Biddulph Valley railway bridge over the River Trent near Bucknall Park (Geograph 1500192) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1500192',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_bridge_over_the_River_Trent_-_geograph.org.uk_-_1500192.jpg',
  },
  commons_2011_goodwin_filling_the_ladle: {
    id: 'commons_2011_goodwin_filling_the_ladle',
    label:
      'Filling the ladle at Goodwin Steel Castings (Ivy House Foundry, Hanley — established 1883) (26 January 2011, Goodwin Steel Castings)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Filling the ladle.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Filling_the_ladle.jpg',
  },
  commons_2020_bucknall_northwood_station_6486867: {
    id: 'commons_2020_bucknall_northwood_station_6486867',
    label:
      'Bucknall & Northwood Station (disused) trackbed behind Trent Terrace, May 2020 (Geograph 6486867) (20 May 2020, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6486867',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_%26_Northwood_Station_(Disused)_(geograph_6486867).jpg',
  },
  commons_1775_yates_north_staffordshire: {
    id: 'commons_1775_yates_north_staffordshire',
    label:
      '1775 William Yates Map of North Staffordshire showing the pre-turnpike Bucknall, Hanley and River Trent corridor (1775, W Yates)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Yates 1775 Map of North Staffordshire',
    url: 'https://commons.wikimedia.org/wiki/File:Yates1775MapOfNorthStaffordshire.jpg',
  },
  commons_1818_1819_greenwood_walker_staffordshire: {
    id: 'commons_1818_1819_greenwood_walker_staffordshire',
    label:
      '1818–1819 Greenwood & Walker Map of the County of Stafford surveying the Potteries, Bucknall and Trent Valley corridor (1818–1819, Charles & John Greenwood and J. & C. Walker)',
    repository: 'Internet Archive / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Greenwood & Walker Staffordshire Map (1818–19)',
    url: 'https://commons.wikimedia.org/wiki/File:Map_of_the_county_of_Stafford,_from_an_actual_survey_made_in_the_years_1818_%26_1819_..._Corrected_to_the_present_period_and_(IA_dr_map-of-the-county-of-stafford-from-an-actual-survey-made-in-the-years-1818-13302034).jpg',
  },
  commons_1913_wedgwood_staffordshire_pottery_map: {
    id: 'commons_1913_wedgwood_staffordshire_pottery_map',
    label:
      '1913 Josiah C. Wedgwood historical map from Staffordshire Pottery and its History illustrating the Six Towns and Bucknall hinterland (1913, Wedgwood, Josiah C. (Josiah Clement), 1872-1943)',
    repository: 'Internet Archive / Flickr Commons / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Wedgwood (1913) Staffordshire Pottery Map',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordshire_pottery_and_its_history_(1913)_(14586934407).jpg',
  },
  commons_1962_os_one_inch_sheet_110: {
    id: 'commons_1962_os_one_inch_sheet_110',
    label:
      '1962 Ordnance Survey One-Inch Sheet 110 (Stoke-on-Trent) showing Leek Road, Bucknall Park and the Biddulph Valley line in its final passenger year (1962, Director General of the Ordnance Survey, UK)',
    repository: 'Ordnance Survey / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'OS One-Inch Sheet 110 (1962)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_One-Inch_Sheet_110_Stoke-on-Trent,_Published_1962.jpg',
  },
  commons_2009_river_trent_bucknall_park_1501636: {
    id: 'commons_2009_river_trent_bucknall_park_1501636',
    label:
      'River Trent flowing through Bucknall Park immediately east of Trent Terrace (Geograph 1501636) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1501636',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_in_Bucknall_Park_-_geograph.org.uk_-_1501636.jpg',
  },
  commons_2009_river_trent_waterside_park_1500142: {
    id: 'commons_2009_river_trent_waterside_park_1500142',
    label:
      'River Trent leaving Waterside Park along the Bucknall valley corridor (Geograph 1500142) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1500142',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_leaving_the_Waterside_Park_-_geograph.org.uk_-_1500142.jpg',
  },
  commons_2018_river_trent_northwood_abbey_hulton_5748224: {
    id: 'commons_2018_river_trent_northwood_abbey_hulton_5748224',
    label:
      'The River Trent valley corridor between Northwood and Abbey Hulton, Stoke-on-Trent (Geograph 5748224) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748224',
    url: 'https://commons.wikimedia.org/wiki/File:The_River_Trent_between_Northwood_and_Abbey_Hulton,_Stoke-On-Trent_-_geograph.org.uk_-_5748224.jpg',
  },
  commons_2015_werrington_road_a52_4578288: {
    id: 'commons_2015_werrington_road_a52_4578288',
    label:
      'Werrington Road (A52) at Bucknall near the historic Finney Gardens and Ruxley Road corridor (Geograph 4578288) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578288',
    url: 'https://commons.wikimedia.org/wiki/File:Werrington_Road_(A52)_-_geograph.org.uk_-_4578288.jpg',
  },
  commons_2014_a5009_junction_a52_4074863: {
    id: 'commons_2014_a5009_junction_a52_4074863',
    label:
      'A5009 Leek Road junction with the A52 at Bucknall, Stoke-on-Trent (Geograph 4074863) (16 July 2014, Steve Fareham)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4074863',
    url: 'https://commons.wikimedia.org/wiki/File:A5009_junction_with_A52_Stoke_on_Trent_-_geograph.org.uk_-_4074863.jpg',
  },
  commons_2014_course_disused_railway_4068618: {
    id: 'commons_2014_course_disused_railway_4068618',
    label:
      'Course of the disused Biddulph Valley railway behind the Leek Road corridor (Geograph 4068618) (12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068618',
    url: 'https://commons.wikimedia.org/wiki/File:Course_of_disused_railway_-_geograph.org.uk_-_4068618.jpg',
  },
  commons_2019_disused_railway_bridge_canal_6080362: {
    id: 'commons_2019_disused_railway_bridge_canal_6080362',
    label:
      'Disused Biddulph Valley railway bridge crossing the Caldon Canal near Hanley and Bucknall (Geograph 6080362) (26 February 2019, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6080362',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_Bridge_crossing_the_Canal_-_geograph.org.uk_-_6080362.jpg',
  },
  commons_2018_bucknall_northwood_station_site: {
    id: 'commons_2018_bucknall_northwood_station_site',
    label:
      'Overgrown site of Bucknall and Northwood railway station in 2018, immediately south of Trent Terrace (26 June 2018, JoshuaIsTheFalco)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Bucknall & Northwood station site (2018)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_and_Northwood_station_site_(overgrown)_in_2018_.jpg',
  },
  commons_2011_goodwin_castings_heat_treatment: {
    id: 'commons_2011_goodwin_castings_heat_treatment',
    label:
      'Heavy steel castings fresh from the heat treatment furnace at Goodwin Steel Castings, Ivy House Foundry, Hanley (5 March 2011, Goodwin Steel Castings)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Castings from heat treatment furnace (Goodwin)',
    url: 'https://commons.wikimedia.org/wiki/File:Castings_fresh_from_the_heat_treatment_furnace.jpg',
  },
  commons_2009_river_trent_leaving_bucknall_park_1501676: {
    id: 'commons_2009_river_trent_leaving_bucknall_park_1501676',
    label:
      'River Trent leaving Bucknall Park towards the River Trent Bridge at the south end of Trent Terrace (Geograph 1501676) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1501676',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_leaving_Bucknall_Park_-_geograph.org.uk_-_1501676.jpg',
  },
  commons_2009_river_trent_downstream_finney_gardens_1501736: {
    id: 'commons_2009_river_trent_downstream_finney_gardens_1501736',
    label:
      'River Trent downstream of Finney Gardens along the Bucknall valley floor (Geograph 1501736) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1501736',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_downstream_of_Finney_Gardens_-_geograph.org.uk_-_1501736.jpg',
  },
  commons_2017_across_trent_valley_5579837: {
    id: 'commons_2017_across_trent_valley_5579837',
    label:
      'View across the Trent Valley near Stoke-on-Trent overlooking the Bucknall and Abbey Hulton ridge (Geograph 5579837) (31 July 2015, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5579837',
    url: 'https://commons.wikimedia.org/wiki/File:Across_the_Trent_Valley_near_Stoke-on-Trent_-_geograph.org.uk_-_5579837.jpg',
  },
  commons_2011_course_disused_railway_bucknall_2483684: {
    id: 'commons_2011_course_disused_railway_bucknall_2483684',
    label:
      'Course of the disused Biddulph Valley railway near Bucknall, Stoke-on-Trent (Geograph 2483684) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483684',
    url: 'https://commons.wikimedia.org/wiki/File:Course_of_disused_railway_near_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2483684.jpg',
  },
  pasttrack_38887: {
    id: 'pasttrack_38887',
    label:
      'October 1964 Bert Bentley view looking north along Holdcroft Road from the corner of Cliveden Road, Bucknall (Past Track 38887, SD1480/191-17)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38887 (SD1480/191-17)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38887',
  },
  commons_2014_leek_road_a5009_abbey_hulton_4074856: {
    id: 'commons_2014_leek_road_a5009_abbey_hulton_4074856',
    label:
      'Leek Road (A5009) at Abbey Hulton looking along the modern corridor immediately north of Trent Terrace (Geograph 4074856) (16 July 2014, Steve Fareham)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4074856',
    url: 'https://commons.wikimedia.org/wiki/File:Leek_Road_A5009_Abbey_Hulton_-_geograph.org.uk_-_4074856.jpg',
  },
  pasttrack_33007: {
    id: 'pasttrack_33007',
    label:
      'October 1964 Bert Bentley view along the River Trent between Leek Road and the dismantled Biddulph Valley railway line in Abbey Hulton (Past Track 33007) (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33007 (SD1480/024-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33007',
  },
  pasttrack_33008: {
    id: 'pasttrack_33008',
    label:
      'June 1964 Bert Bentley view south along the Trent Valley floor near Abbey Hulton from the Caldon Canal and Biddulph Valley railway embankment (Past Track 33008) (June 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33008 (SD1480/024-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33008',
  },
  pasttrack_33013: {
    id: 'pasttrack_33013',
    label:
      'October 1964 Bert Bentley view south-east over the River Trent between Leek Road and the Caldon Canal north of Abbey Hulton showing new bungalows along Fishpond Way (Past Track 33013) (October 1964, Bert Bentley)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33013 (SD1480/025-17)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33013',
  },
  commons_2017_hulton_abbey_5487625: {
    id: 'commons_2017_hulton_abbey_5487625',
    label:
      'Hulton Abbey Cistercian monastery ruins adjacent to Leek Road, Abbey Hulton — Scheduled Monument 1021284 (Geograph 5487625) (19 July 2017, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5487625',
    url: 'https://commons.wikimedia.org/wiki/File:Hulton_Abbey,_Abbey_Hulton_-_geograph.org.uk_-_5487625.jpg',
  },
  commons_2015_hulton_abbey_ruins_4393300: {
    id: 'commons_2015_hulton_abbey_ruins_4393300',
    label:
      'Ruins of Hulton Abbey (monks arrived 1219; disputed 1223 Henry de Audley foundation charter transcript) along the Leek Road corridor in Abbey Hulton (Geograph 4393300) (19 March 2015, Chris Beaver)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4393300',
    url: 'https://commons.wikimedia.org/wiki/File:Ruins_of_Hulton_Abbey_-_geograph.org.uk_-_4393300.jpg',
  },
  commons_2014_bridge_abbey_hulton_3855954: {
    id: 'commons_2014_bridge_abbey_hulton_3855954',
    label:
      'Bridge near Abbey Hulton on the northern River Trent and Leek Road valley corridor (Geograph 3855954) (21 February 2014, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3855954',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_near_Abbey_Hulton_-_geograph.org.uk_-_3855954.jpg',
  },
  commons_2014_leek_road_garage_4068583: {
    id: 'commons_2014_leek_road_garage_4068583',
    label:
      'Garage on Leek Road at the southern industrial approach to the Bucknall and Trent Terrace corridor (Geograph 4068583) (12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068583',
    url: 'https://commons.wikimedia.org/wiki/File:Garage_on_Leek_Road_-_geograph.org.uk_-_4068583.jpg',
  },
  commons_2020_st_mary_church_bucknall_6493201: {
    id: 'commons_2020_st_mary_church_bucknall_6493201',
    label:
      'St Mary the Virgin Parish Church, Bucknall (founded 1718, rebuilt 1856 by Ward & Son of Hanley; Geograph 6493201) (25 May 2020, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6493201',
    url: 'https://commons.wikimedia.org/wiki/File:St._Mary_The_Virgin_Church,_Bucknall_-_geograph.org.uk_-_6493201.jpg',
  },
  commons_2019_caldon_canal_east_northwood_6342032: {
    id: 'commons_2019_caldon_canal_east_northwood_6342032',
    label:
      'Caldon Canal east of Northwood in Stoke-on-Trent running parallel to the Leek Road corridor (Geograph 6342032) (15 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6342032',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_east_of_Northwood_in_Stoke-on-Trent_-_geograph.org.uk_-_6342032.jpg',
  },
  commons_2011_caldon_canal_near_northwood_2483474: {
    id: 'commons_2011_caldon_canal_near_northwood_2483474',
    label:
      'Caldon Canal near Northwood, Stoke-on-Trent, immediately west of 962 Leek Road (Geograph 2483474) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483474',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_2483474.jpg',
  },
  commons_2011_cromer_road_bridge_northwood_2483507: {
    id: 'commons_2011_cromer_road_bridge_northwood_2483507',
    label:
      'Cromer Road Bridge spanning the Caldon Canal at Northwood, Stoke-on-Trent (Geograph 2483507) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483507',
    url: 'https://commons.wikimedia.org/wiki/File:Cromer_Road_Bridge_at_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_2483507.jpg',
  },
  commons_1983_cobridge_station_site_3311600: {
    id: 'commons_1983_cobridge_station_site_3311600',
    label:
      'Site of Cobridge station on the Potteries Loop Line, August 1983 (Ben Brooksbank, Geograph 3311600) (28 August 1983, Ben Brooksbank)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3311600',
    url: 'https://commons.wikimedia.org/wiki/File:Cobridge_site_of_station_geograph-3311600-by-Ben-Brooksbank.jpg',
  },
  commons_2025_hanley_railway_station_site: {
    id: 'commons_2025_hanley_railway_station_site',
    label:
      'Site of Hanley Railway Station on the former Potteries Loop Line, June 2025 (RailwayGuy25) (10 June 2025, RailwayGuy25)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: The site of Hanley Railway Station (2025)',
    url: 'https://commons.wikimedia.org/wiki/File:The_site_of_Hanley_Railway_Station_2025.jpg',
  },
  commons_2015_abbey_hulton_low_bridge_4630742: {
    id: 'commons_2015_abbey_hulton_low_bridge_4630742',
    label:
      "Abbey Hulton's Low Bridge on the Leek Road railway corridor near the former Bucknall Saw Mills site, August 2015 (Geograph 4630742) (25 August 2015, Stu JP)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4630742',
    url: 'https://commons.wikimedia.org/wiki/File:Abbey_Hulton%27s_Low_Bridge_-_geograph.org.uk_-_4630742.jpg',
  },
  commons_2018_mill_farm_railway_bridge_14a_5748234: {
    id: 'commons_2018_mill_farm_railway_bridge_14a_5748234',
    label:
      'Mill Farm Railway Bridge No. 14A on the former Biddulph Valley railway corridor north of Bucknall, April 2018 (Geograph 5748234) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748234',
    url: 'https://commons.wikimedia.org/wiki/File:Mill_Farm_Railway_Bridge_no._14A_-_geograph.org.uk_-_5748234.jpg',
  },
  commons_1993_ivy_house_lift_bridge_604014: {
    id: 'commons_1993_ivy_house_lift_bridge_604014',
    label:
      'Ivy House Lift Bridge over the Caldon Canal at Hanley, May 1993 (David Stowell, Geograph 604014) (May 1993, David Stowell)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 604014',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Lift_Bridge_-_geograph.org.uk_-_604014.jpg',
  },
  commons_2006_berry_hill_stoke_120585: {
    id: 'commons_2006_berry_hill_stoke_120585',
    label:
      'Reclaimed former colliery ground at Berry Hill overlooking Bucknall and Stoke-on-Trent, February 2006 (Geograph 120585) (9 February 2006, Phil Eptlett)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 120585',
    url: 'https://commons.wikimedia.org/wiki/File:Berry_Hill,_Stoke_on_Trent_-_geograph.org.uk_-_120585.jpg',
  },
  commons_2017_st_mary_church_bucknall_5441341: {
    id: 'commons_2017_st_mary_church_bucknall_5441341',
    label:
      'St Mary the Virgin Parish Church in Bucknall village, June 2017 (David Weston, Geograph 5441341) (19 June 2017, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5441341',
    url: 'https://commons.wikimedia.org/wiki/File:St_Mary%27s_Church,_Bucknall_-_geograph.org.uk_-_5441341.jpg',
  },
  commons_2003_caldon_canal_replica_milemarker_6076505: {
    id: 'commons_2003_caldon_canal_replica_milemarker_6076505',
    label:
      'Replica cast-iron milemarker beside the Caldon Canal west of Ivy House Lift Bridge, 2003 (Milestone Society, Geograph 6076505) (2003, Milestone Society)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6076505',
    url: 'https://commons.wikimedia.org/wiki/File:Replica_milemarker_by_the_Caldon_Canal,_west_of_Ivy_House_lift_bridge_-_geograph.org.uk_-_6076505.jpg',
  },
  commons_2015_new_finney_gardens_4535439: {
    id: 'commons_2015_new_finney_gardens_4535439',
    label:
      'The New Finney Gardens public house beside the historic Finney Gardens corner in Bucknall, June 2015 (Geograph 4535439) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4535439',
    url: 'https://commons.wikimedia.org/wiki/File:The_New_Finney_Gardens_-_geograph.org.uk_-_4535439.jpg',
  },
  commons_2012_bucknall_hospital_4255253: {
    id: 'commons_2012_bucknall_hospital_4255253',
    label:
      'Bucknall Hospital entrance and Victorian brick buildings on Eaves Lane, September 2012 (Geograph 4255253) (14 September 2012, Jonathan Hutchins)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4255253',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital_-_geograph.org.uk_-_4255253.jpg',
  },
  commons_2012_bucknall_hospital_abbey_view_4255303: {
    id: 'commons_2012_bucknall_hospital_abbey_view_4255303',
    label:
      'Entrance to the Abbey View Rehabilitation Unit at Bucknall Hospital, September 2012 (Geograph 4255303) (14 September 2012, Jonathan Hutchins)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4255303',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital,_entrance_to_the_Abbey_View_Rehabilitation_Unit_-_geograph.org.uk_-_4255303.jpg',
  },
  commons_2013_bucknall_hospital_waiting_hall_3569677: {
    id: 'commons_2013_bucknall_hospital_waiting_hall_3569677',
    label:
      'Waiting Hall pavilion at Bucknall Hospital on Eaves Lane, July 2013 (Geograph 3569677) (24 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3569677',
    url: 'https://commons.wikimedia.org/wiki/File:Waiting_Hall_of_Bucknall_Hospital_-_geograph.org.uk_-_3569677.jpg',
  },
  commons_2017_ruxley_road_bucknall_5442403: {
    id: 'commons_2017_ruxley_road_bucknall_5442403',
    label:
      'Ruxley Road in Bucknall looking along the modern residential streetscape, June 2017 (Geograph 5442403) (19 June 2017, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5442403',
    url: 'https://commons.wikimedia.org/wiki/File:Ruxley_Road,_Bucknall_-_geograph.org.uk_-_5442403.jpg',
  },
  commons_2012_ruxley_road_west_bucknall_5705046: {
    id: 'commons_2012_ruxley_road_west_bucknall_5705046',
    label:
      'Looking west down Ruxley Road toward Bucknall village and the River Trent valley, September 2012 (Geograph 5705046) (26 September 2012, Eirian Evans)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5705046',
    url: 'https://commons.wikimedia.org/wiki/File:Looking_west_down_Ruxley_Road,_Bucknall_-_geograph.org.uk_-_5705046.jpg',
  },
  commons_2013_werrington_road_bucknall_3569684: {
    id: 'commons_2013_werrington_road_bucknall_3569684',
    label:
      'Werrington Road (A52) climbing through Bucknall village, July 2013 (Geograph 3569684) (24 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3569684',
    url: 'https://commons.wikimedia.org/wiki/File:Werrington_Road,_Bucknall_-_geograph.org.uk_-_3569684.jpg',
  },
  commons_2022_ash_road_terrace_werrington_road_7515022: {
    id: 'commons_2022_ash_road_terrace_werrington_road_7515022',
    label:
      'Ash Road Terrace fronting Werrington Road in Bucknall, July 2022 (Geograph 7515022) (31 July 2022, Eirian Evans)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7515022',
    url: 'https://commons.wikimedia.org/wiki/File:Ash_Road_Terrace_on_Werrington_Road_-_geograph.org.uk_-_7515022.jpg',
  },
  commons_2009_bucknall_methodist_church_2449033: {
    id: 'commons_2009_bucknall_methodist_church_2449033',
    label:
      'Bucknall Methodist Church on Werrington Road, November 2009 (Geograph 2449033) (15 November 2009, Carl Farnell)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2449033',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Methodist_Church_-_geograph.org.uk_-_2449033.jpg',
  },
  commons_2017_newhouse_court_abbey_hulton_5442630: {
    id: 'commons_2017_newhouse_court_abbey_hulton_5442630',
    label:
      'Newhouse Court off Newhouse Road in Bucknall and Abbey Hulton, June 2017 (Geograph 5442630) (19 June 2017, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5442630',
    url: 'https://commons.wikimedia.org/wiki/File:Newhouse_Court,_Abbey_Hulton_-_geograph.org.uk_-_5442630.jpg',
  },
  commons_2013_greasley_road_abbey_hulton_3568375: {
    id: 'commons_2013_greasley_road_abbey_hulton_3568375',
    label:
      'Greasley Road in Abbey Hulton beside the Bucknall hillside corridor, July 2013 (Geograph 3568375) (24 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3568375',
    url: 'https://commons.wikimedia.org/wiki/File:Greasley_Road,_Abbey_Hulton_-_geograph.org.uk_-_3568375.jpg',
  },
  commons_2013_eaves_lane_abbey_hulton_3568354: {
    id: 'commons_2013_eaves_lane_abbey_hulton_3568354',
    label:
      'Eaves Lane in Bucknall and Abbey Hulton near Bucknall Hospital, July 2013 (Geograph 3568354) (24 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3568354',
    url: 'https://commons.wikimedia.org/wiki/File:Eaves_Lane,_Abbey_Hulton_-_geograph.org.uk_-_3568354.jpg',
  },
  commons_2020_disused_railway_bridge_eaton_park_6487779: {
    id: 'commons_2020_disused_railway_bridge_eaton_park_6487779',
    label:
      'Disused mineral railway bridge near Eaton Park and Bucknall, May 2020 (Geograph 6487779) (20 May 2020, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6487779',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_Railway_Line_Bridge_,_Eaton_park_-_geograph.org.uk_-_6487779.jpg',
  },
  commons_2014_leek_road_a52_4068614: {
    id: 'commons_2014_leek_road_a52_4068614',
    label:
      'Leek Road (A52) approach through Bucknall toward the city corridor, July 2014 (Geograph 4068614) (12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068614',
    url: 'https://commons.wikimedia.org/wiki/File:Leek_Road_(A52)_-_geograph.org.uk_-_4068614.jpg',
  },
  pasttrack_16477_1831_coal_masters: {
    id: 'pasttrack_16477_1831_coal_masters',
    label:
      '3 May 1831 North Staffordshire Coal-Masters Notice (William & John Forrister, Bucknall)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16477 (3 May 1831)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16477',
    accessNote:
      'Visually inspected printed 3 May 1831 coal-masters notice listing both William Forrister and John Forrister among Bucknall / North Staffordshire operators.',
  },
  pasttrack_21120_census_1871_transcript: {
    id: 'pasttrack_21120_census_1871_transcript',
    label:
      'Staffordshire Past Track 21120 — 1871 Bucknall Census Return Transcript (RG10/2861/F9, Page 14, Schedules 69–76)',
    repository: 'Staffordshire Past Track / The National Archives',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21120 / 60/21370 · TNA RG10/2861/F9 (Page 14, Schedules 69–76)',
    url: 'https://cdn.staffordshire.gov.uk/pasttrack/files/60/62/563.doc',
    accessNote:
      'Verified Word transcript (563.doc) accompanying the scanned 2 April 1871 census return in Past Track 21120 (donor ref 60/21370, RG10/2861/F9) for Page 14 of Bucknall (Stoke on Trent, St. Mary’s Bucknall). Column 1 (69–76) records census schedule numbers, not house numbers, enumerating six pre-terrace households (Barlow, Forrester, Barker, Harrison, Paxton, and John Gratton, potter glost placer) with no address link to Trent Terrace or 962 Leek Road.',
  },
  pasttrack_12855_abbey_hulton_tithe: {
    id: 'pasttrack_12855_abbey_hulton_tithe',
    label:
      'Staffordshire Past Track 60/12905 (ResourceID 12855) — Abbey Hulton Tithe Map & Apportionment (Abbey Pool & Abbey Farm Only)',
    repository: 'Staffordshire Past Track / Lichfield Record Office',
    sourceTier: 'primary',
    archiveRef: 'Past Track 60/12905 (ResourceID 12855) · Lichfield B/A/15 (Abbey Hulton)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=12855',
    accessNote:
      'Distinct from the 1845 Bucknall & Bagnall tithe (B/A/15/420): the Abbey Hulton Tithe Map & Apportionment covers Abbey Pool and Abbey Farm only, with surrounding areas tithe-free. Note: the linked RTF apportionment transcript currently returns HTTP 404.',
  },
  pasttrack_12906_richard_mellor_will_1715: {
    id: 'pasttrack_12906_richard_mellor_will_1715',
    label:
      'Staffordshire Past Track 60/12906 — Will & Inventory of Richard Mellor of Abbey Hulton (28 October 1715)',
    repository: 'Staffordshire Past Track / Lichfield Record Office',
    sourceTier: 'primary',
    archiveRef: 'Past Track 60/12906 · Lichfield B/C/11 1715 Mellor, Richard',
    accessNote:
      'Verified online will transcription on Staffordshire Past Track for Richard Mellor of Abbey Hulton (28 October 1715): requests burial at Burslem, mentions lands at "hob Hills", and names son Thomas, father Thomas Mellor, wife Sarah, and father-in-law John Burgess.',
  },
  pasttrack_21373_brunt_will_1716: {
    id: 'pasttrack_21373_brunt_will_1716',
    label:
      'Staffordshire Past Track 21373 — Will & Inventory of Thomas Brunt, Blacksmith of Bucknall (7 November 1716)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21373 (7 November 1716)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21373',
    accessNote:
      'Digitized 7 November 1716 will and inventory of Bucknall blacksmith Thomas Brunt naming five children (William, Thomas, Mary Rowley, Ellen Whitehurst, James) and detailing livestock, blacksmith tools, and Michaelmas rent.',
  },
  pasttrack_21355_tithe_1845: {
    id: 'pasttrack_21355_tithe_1845',
    label:
      'Staffordshire Past Track 21355 — Digitized 1845 Bucknall & Bagnall Tithe Map Exhibition (B/A/15/420)',
    repository: 'Staffordshire Past Track / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21355 · Staffs RO B/A/15/420 (1845)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21355',
    accessNote:
      'Digitized 1845 Bucknall & Bagnall tithe map exhibition (B/A/15/420) paired with Staffordshire Name Indexes plot-level entries (including Plot 823: John James / Joseph Wilshaw, 16 perches). Inspection note: Past Track 21120’s listed 25 KB apportionment attachment did not return a readable plain transcript on inspection; remote digital copying is available via Staffordshire Archives (£9.50 per 15 min research/copying fee; £10 for a Past Track map image).',
  },
  pasttrack_42601_tithe_map_1845: {
    id: 'pasttrack_42601_tithe_map_1845',
    label:
      'Staffordshire Past Track 42601 — Stoke upon Trent, Staffordshire: Bucknall and Bagnall township tithe map (1845; SRO B/A/15/62 [235/42601], linked Tithe Awards Index B/A/15/420, 42 × 66 in)',
    repository: 'Staffordshire Past Track / Staffordshire Record Office',
    sourceTier: 'primary',
    archiveRef:
      'Past Track 42601 (235/42601) · Staffs RO B/A/15/62 · Linked Tithe Awards Index B/A/15/420 (1845, 42 × 66 inches)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?PageIndex=13&ResourceID=42601&SearchType=2&ThemeID=774',
    accessNote:
      'Full 1845 Bucknall and Bagnall township tithe map ("Stoke upon Trent, Staffordshire: Bucknall and Bagnall township tithe map", 42 × 66 inches, donor ref. B/A/15/62 [235/42601], linked Tithe Awards Index B/A/15/420), digitised by Staffordshire Record Office / Friends of Staffordshire & Stoke-on-Trent Archives (FoSSA) Tithe Map Digitisation Project. Rights guardrail: do not download, embed, or republish the Past Track map image, apportionment transcript (560.doc), or Staffordshire Name Indexes wholesale. Map is not yet georeferenced, so no indexed parcel (including Plots 1164–1197) is mapped to 962 Leek Road or Trent Terrace, and Finney Gardens / "Sandy Finney" / "Big Finney" township-boundary attribution between Bucknall & Bagnall (B/A/15/420) and Hanley & Shelton remains pending plot-level award comparison. Unresolved date discrepancy noted: the 2020 bridleway applicant statement in the Staffordshire County Council 17 Jan 2025 CROW Panel pack cites 1850 rather than 1845.',
  },
  pasttrack_21375_whites_1851: {
    id: 'pasttrack_21375_whites_1851',
    label:
      'Staffordshire Past Track 21375 — White’s 1851 Directory of Staffordshire, pp. 236–237 (Bucknall, Bagnall, Eaves & Ubberley)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21375 (21375-0.jpg) · White’s 1851 Directory pp. 236–237',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21375',
    accessNote:
      "Visually verified Bucknall-cum-Bagnall spread (21375-0.jpg, pp. 236–237) confirming 1841 population counts (Bucknall 638, Bagnall 374, Eaves 382, Ubberley 214; total 1,608) and p. 237 directory entries preserving the asterisk convention (* = Bagnall; others = Bucknall unless stated): Inns & Taverns — Bowling-green (John Johnson), Dog and Partridge (Thos. Forrister), *King's Arms (Wm. Adams — Bagnall), Red Lion (Wm. Austin); Beerhouses — Sar. Brownsword, Wm. Edwards, Wm. Hind, James Holdcroft, John Jackson, George Willshaw; Blacksmiths — Geo. Brownsword, John Moreton; Key Trades, Collieries & Officials — Thos. Brownsword (ironfounder, &c.), Chappell Geo. & Co. (flint grinders), Hugh Booth Perry (flint grinder), Robt. & Jno. Forrister (coal masters, Holly Greave; h. Bleakhill), Harp & Waine (coal masters, Brownfields), Knight John King & Son (Ubberley Hall Colliery; h. Golden Hill), John Ridgway (Ubberley Colliery; h. Cauldon Place), Townsend & Plant (colliery owners), John Staley (mine agent, Ubberley), Jph. Hawley (clerk, Wheatley Cottage), Joseph Pierce (railway clerk), Geo. Bentley (National schoolmaster), Sarah Green (schoolmistress), Rev. Wm. M. Townsend B.A. (curate), Samuel Allen (church clerk), Jeremiah Beardmore (maltster), Ralph Brookes (joiner & wheelwright), Abraham Lees (wheelwright), Abner Wedgwood (gent., Eaves). Provenance guardrail: directory entries do not prove family or business succession between John Brownsword (1835/1845), George Brownsword (1851 blacksmith), Thomas Brownsword (1845 cottage / 1851 ironfounder), or Sarah Brownsword (1851 beerhouse), nor exact street addresses for the 1851 inns.",
  },
  commons_2015_baling_hay_off_eaves_lane_4574213: {
    id: 'commons_2015_baling_hay_off_eaves_lane_4574213',
    label:
      'Baling Hay (off Eaves Lane) near Eaves Farmhouse, Bucknall (Geograph 4574213) (18 July 2015, Stu JP)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4574213',
    url: 'https://commons.wikimedia.org/wiki/File:Baling_Hay_(off_Eaves_Lane)_-_geograph.org.uk_-_4574213.jpg',
  },
  commons_2014_brookhouse_lane_bucknall_4189097: {
    id: 'commons_2014_brookhouse_lane_bucknall_4189097',
    label:
      'Brookhouse Lane approaching Brookhouse Lane Farmhouse, Bucknall (Geograph 4189097) (20 September 2014, Richard Dorrell)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4189097',
    url: 'https://commons.wikimedia.org/wiki/File:Brookhouse_Lane_-_geograph.org.uk_-_4189097.jpg',
  },
  commons_2009_river_trent_downstream_abbey_farm_1500085: {
    id: 'commons_2009_river_trent_downstream_abbey_farm_1500085',
    label:
      'River Trent downstream of Abbey Farm, Abbey Hulton (Geograph 1500085) (20 September 2009, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1500085',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_downstream_of_Abbey_Farm_-_geograph.org.uk_-_1500085.jpg',
  },
  commons_2018_abbey_farm_first_pipe_bridge_5748270: {
    id: 'commons_2018_abbey_farm_first_pipe_bridge_5748270',
    label:
      'Abbey Farm First Pipe Bridge, Caldon Canal, Abbey Hulton (Geograph 5748270) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748270',
    url: 'https://commons.wikimedia.org/wiki/File:Abbey_Farm_First_Pipe_Bridge,_Caldon_Canal_-_geograph.org.uk_-_5748270.jpg',
  },
  commons_2007_greenfields_farm_jack_hayes_lane_339381: {
    id: 'commons_2007_greenfields_farm_jack_hayes_lane_339381',
    label:
      'Greenfields Farm, Kerry Hill on Jack Hayes Lane near Jack Hayes Farmhouse (Geograph 339381) (15 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339381',
    url: 'https://commons.wikimedia.org/wiki/File:Greenfields_Farm,_Kerry_Hill_-_geograph.org.uk_-_339381.jpg',
  },
  commons_2007_stone_cottage_jack_hays_lane_339376: {
    id: 'commons_2007_stone_cottage_jack_hays_lane_339376',
    label:
      'Stone Cottage, Lightoaks on Jack Hayes Lane near Jack Hayes Farmhouse (Geograph 339376) (15 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339376',
    url: 'https://commons.wikimedia.org/wiki/File:Stone_Cottage,_Lightoaks_-_geograph.org.uk_-_339376.jpg',
  },
  commons_2015_track_to_simfields_bucknall_4578296: {
    id: 'commons_2015_track_to_simfields_bucknall_4578296',
    label:
      'Track to Simfields beside Simfields Moated Site Scheduled Monument (Geograph 4578296) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578296',
    url: 'https://commons.wikimedia.org/wiki/File:Track_to_Simfields_-_geograph.org.uk_-_4578296.jpg',
  },
  commons_2015_farmland_near_simfields_bucknall_4533105: {
    id: 'commons_2015_farmland_near_simfields_bucknall_4533105',
    label:
      'Farmland near Simfields Moated Site Scheduled Monument (Geograph 4533105) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4533105',
    url: 'https://commons.wikimedia.org/wiki/File:Farmland_near_Simfields_-_geograph.org.uk_-_4533105.jpg',
  },
  crt_caldon_canal_history: {
    id: 'crt_caldon_canal_history',
    label: 'Canal & River Trust — Official Caldon Canal History (Opened 1779)',
    repository: 'Canal & River Trust',
    sourceTier: 'official',
    archiveRef: 'Canal & River Trust Caldon Canal Guide',
    url: 'https://canalrivertrust.org.uk/canals-and-rivers/caldon-canal',
    accessNote:
      'Navigation authority history confirming the Caldon Canal branch of the Trent & Mersey Canal opened in 1779 to carry limestone from Cauldon Low to the Potteries.',
  },
  commons_2024_aerial_hanley_park: {
    id: 'commons_2024_aerial_hanley_park',
    label: 'Aerial view of Hanley Park, Staffordshire (3 September 2024, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons — Aerial view of Hanley Park Saffordshire.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Hanley_Park_Saffordshire.jpg',
  },
  commons_geograph_7487625: {
    id: 'commons_geograph_7487625',
    label: 'Caldon Canal, Hanley Park (Geograph 7487625) (14 May 2023, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7487625',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Hanley_Park_-_geograph.org.uk_-_7487625.jpg',
  },
  commons_geograph_7770328: {
    id: 'commons_geograph_7770328',
    label: 'Bridge 18 on the Caldon Canal, Milton (Geograph 7770328) (4 May 2024, Andrew Abbott)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7770328',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_18_on_the_Caldon_Canal_-_geograph.org.uk_-_7770328.jpg',
  },
  commons_geograph_7637895: {
    id: 'commons_geograph_7637895',
    label: 'Caldon Canal, Milton (Geograph 7637895) (23 October 2023, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7637895',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Milton_-_geograph.org.uk_-_7637895.jpg',
  },
  commons_geograph_2486980: {
    id: 'commons_geograph_2486980',
    label: 'Milton Bridge near Stoke-on-Trent (Geograph 2486980) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2486980',
    url: 'https://commons.wikimedia.org/wiki/File:Milton_Bridge_near_Stoke-on-Trent_-_geograph.org.uk_-_2486980.jpg',
  },
  commons_geograph_5748328: {
    id: 'commons_geograph_5748328',
    label: 'Millrise Road, Milton (Geograph 5748328) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748328',
    url: 'https://commons.wikimedia.org/wiki/File:Millrise_Road,_Milton_-_geograph.org.uk_-_5748328.jpg',
  },
  commons_geograph_4518093: {
    id: 'commons_geograph_4518093',
    label: 'Millrise Road, Milton (Geograph 4518093) (10 June 2015, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4518093',
    url: 'https://commons.wikimedia.org/wiki/File:Millrise_Road,_Milton_-_geograph.org.uk_-_4518093.jpg',
  },
  commons_geograph_5110790: {
    id: 'commons_geograph_5110790',
    label:
      "Bottle Kilns at Wedgwood's Bullers Works, Hanley (Geograph 5110790) (13 July 2008, Brian Deegan)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5110790',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_Kilns_at_Wedgwood%27s_Bullers_Works,_Hanley_-_geograph.org.uk_-_5110790.jpg',
  },
  commons_geograph_3022072: {
    id: 'commons_geograph_3022072',
    label: 'Kilns by the Caldon Canal, Hanley (Geograph 3022072) (27 June 2012, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3022072',
    url: 'https://commons.wikimedia.org/wiki/File:Kilns_by_the_Caldon_Canal_-_geograph.org.uk_-_3022072.jpg',
  },
  commons_geograph_5576721: {
    id: 'commons_geograph_5576721',
    label:
      'Caldon Canal near Joiners Square, Stoke-on-Trent (Geograph 5576721) (31 July 2015, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5576721',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Joiners_Square,_Stoke-on-Trent_-_geograph.org.uk_-_5576721.jpg',
  },
  commons_geograph_2455197: {
    id: 'commons_geograph_2455197',
    label: 'Bucknall New Road, Hanley (Geograph 2455197) (11 June 2011, Carl Farnell)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2455197',
    url: 'https://commons.wikimedia.org/wiki/File:Regeneration%5E_Bucknall_New_Road,_Hanley_-_geograph.org.uk_-_2455197.jpg',
  },
  commons_geograph_339274: {
    id: 'commons_geograph_339274',
    label:
      'Spice Exchange Restaurant, Milton Cross Roads (Geograph 339274) (15 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339274',
    url: 'https://commons.wikimedia.org/wiki/File:Spice_Exchange_Restaurant,_Milton_Cross_Roads_-_geograph.org.uk_-_339274.jpg',
  },
  commons_geograph_5564170: {
    id: 'commons_geograph_5564170',
    label:
      'Bridge 15, Caldon Canal, Birches Head (Geograph 5564170) (3 October 2017, Chris Andrews)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5564170',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_15,_Caldon_Canal_-_geograph.org.uk_-_5564170.jpg',
  },
  commons_geograph_6372217: {
    id: 'commons_geograph_6372217',
    label:
      'Birches Head Road Bridge north-east of Stoke-on-Trent (Geograph 6372217) (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372217',
    url: 'https://commons.wikimedia.org/wiki/File:Birches_Head_Road_Bridge_north-east_of_Stoke-on-Trent_-_geograph.org.uk_-_6372217.jpg',
  },
  commons_geograph_3022052: {
    id: 'commons_geograph_3022052',
    label:
      'Bridge 14A, Caldon Canal, Abbey Hulton (Geograph 3022052) (27 June 2012, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3022052',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_14A,_Caldon_Canal_-_geograph.org.uk_-_3022052.jpg',
  },
  commons_2006_bucknall_war_memorial_120594: {
    id: 'commons_2006_bucknall_war_memorial_120594',
    label:
      'Wikimedia Commons / Geograph 120594 — Bucknall War Memorial (Phil Eptlett, 25 Jan 2006, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 120594 (SJ906474, 25 January 2006)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_War_Memorial_-_geograph.org.uk_-_120594.jpg',
  },
  commons_2007_bucknall_hospital_339394: {
    id: 'commons_2007_bucknall_hospital_339394',
    label:
      'Wikimedia Commons / Geograph 339394 — Bucknall Hospital, Eaves Lane (Steven Birks, 15 Feb 2007, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339394 (15 February 2007)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital_-_geograph.org.uk_-_339394.jpg',
  },
  commons_2012_bucknall_hospital_4255269: {
    id: 'commons_2012_bucknall_hospital_4255269',
    label:
      'Wikimedia Commons / Geograph 4255269 — Bucknall Hospital, Eaves Lane (Jonathan Hutchins, 14 Sep 2012, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4255269 (14 September 2012)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital_-_geograph.org.uk_-_4255269.jpg',
  },
  commons_2012_bucknall_hospital_4255275: {
    id: 'commons_2012_bucknall_hospital_4255275',
    label:
      'Wikimedia Commons / Geograph 4255275 — Bucknall Hospital, Eaves Lane (Jonathan Hutchins, 14 Sep 2012, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4255275 (14 September 2012)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital_-_geograph.org.uk_-_4255275.jpg',
  },
  commons_2012_bucknall_hospital_4255312: {
    id: 'commons_2012_bucknall_hospital_4255312',
    label:
      'Wikimedia Commons / Geograph 4255312 — Bucknall Hospital, Eaves Lane (Jonathan Hutchins, 14 Sep 2012, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4255312 (14 September 2012)',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Hospital_-_geograph.org.uk_-_4255312.jpg',
  },
  commons_2015_bucknall_hospital_wall_4397935: {
    id: 'commons_2015_bucknall_hospital_wall_4397935',
    label:
      'Wikimedia Commons / Geograph 4397935 — Damaged Wall, Bucknall Hospital (Stu JP, 24 Mar 2015, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4397935 (24 March 2015)',
    url: 'https://commons.wikimedia.org/wiki/File:Damaged_Wall,_Bucknall_Hospital_-_geograph.org.uk_-_4397935.jpg',
  },
  pasttrack_13145: {
    id: 'pasttrack_13145',
    label:
      'Staffordshire Past Track 13145 — 1974 I.P. Bailey photograph of The Brook House, Bucknall (built c.1636)',
    repository: 'Staffordshire County Archaeology Department / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 13145 (C/P/65/7/1/3/31/1 / 43/13145)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=13145',
  },
  pasttrack_15362: {
    id: 'pasttrack_15362',
    label:
      'Staffordshire Past Track 15362 — 1974 Phil Hewitt photograph of two pottery calcining ovens, Werrington Road, Bucknall',
    repository: 'Gladstone Pottery Museum Photographic Collection / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 15362 (88/15362)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=15362',
  },
  pasttrack_6654: {
    id: 'pasttrack_6654',
    label:
      'Staffordshire Past Track 6654 — 1972 photograph of a 19th-century shop in Northwood, Stoke-on-Trent',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6654 (5/6654)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6654',
  },
  pasttrack_35085: {
    id: 'pasttrack_35085',
    label:
      'Staffordshire Past Track 35085 — 1985 Keith Harris photograph of public sculpture at 21 Bucknall New Road, Hanley',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35085 (210/35085)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35085',
  },
  pasttrack_17662: {
    id: 'pasttrack_17662',
    label:
      'Staffordshire Past Track 17662 — 1979 photograph of the Milton Queen pottery narrowboat on the Caldon Canal at Johnsons Pottery, Hanley',
    repository: 'Stoke-on-Trent Museums / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17662 (149/17662)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17662',
  },
  pasttrack_17668: {
    id: 'pasttrack_17668',
    label:
      'Staffordshire Past Track 17668 — 1974 photograph of Lichfield Street and the Bridge Inn beside Caldon Canal bridge, Hanley',
    repository: 'Stoke-on-Trent Museums / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17668 (149/17668)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17668',
  },
  pasttrack_17667: {
    id: 'pasttrack_17667',
    label:
      'Staffordshire Past Track 17667 — 1974 photograph of Lichfield Street looking towards Joiners Square and Victoria Road, Hanley',
    repository: 'Stoke-on-Trent Museums / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17667 (149/17667)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17667',
  },
  pasttrack_17687: {
    id: 'pasttrack_17687',
    label:
      'Staffordshire Past Track 17687 — 1972 photograph of Windsor Street from the top of Botteslow Street, Hanley',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17687 (149/17687)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17687',
  },
  pasttrack_6657: {
    id: 'pasttrack_6657',
    label:
      'Staffordshire Past Track 6657 — 1974–1975 W. Elliott photograph of Hanley Power Station, Ridgway Road (built 1894)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6657 (5/6657)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6657',
  },
  pasttrack_46013: {
    id: 'pasttrack_46013',
    label:
      'Staffordshire Past Track 46013 — c.1970s photograph of The Lake, Hanley Park near Caldon Canal Bridges 5a and 6',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 46013 (P2021.020.0009 / 37/46013)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=46013',
  },
  pasttrack_33643: {
    id: 'pasttrack_33643',
    label:
      'Staffordshire Past Track 33643 — 1984 photograph of Top Staircase Lock, Caldon Canal, Cliffe Vale',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33643 (210/33643)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33643',
  },
  pasttrack_33627: {
    id: 'pasttrack_33627',
    label:
      'Staffordshire Past Track 33627 — 1992 photograph of the Royal Mail Delivery and Sorting Office, Leek Road, Stoke-on-Trent',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33627 (210/33627)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33627',
  },
  pasttrack_435: {
    id: 'pasttrack_435',
    label:
      'Staffordshire Past Track 435 — 1982 Historic Buildings Survey photograph of The Roebuck Hotel, 16 Leek Road, Stoke (built c.1848–1857)',
    repository: 'Stoke-on-Trent Historic Buildings Survey / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 435 (4/435)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=435',
  },
  commons_1982_bottle_kilns_dresden_mills_6437845: {
    id: 'commons_1982_bottle_kilns_dresden_mills_6437845',
    label:
      'Wikimedia Commons / Geograph 6437845 — Bottle kilns at the former Dresden Mills, Hanley (Colin Park, 13 Sep 1982, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6437845',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_kilns_at_the_former_Dresden_Mills,_Hanley_-_geograph.org.uk_-_6437845.jpg',
  },
  commons_1985_loading_johnsons_pottery_3318415: {
    id: 'commons_1985_loading_johnsons_pottery_3318415',
    label:
      'Wikimedia Commons / Geograph 3318415 — Loading Johnson’s pottery, Imperial Works (Christine Johnstone, 1985, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3318415',
    url: 'https://commons.wikimedia.org/wiki/File:Loading_Johnson%27s_pottery,_Imperial_Works_-_geograph.org.uk_-_3318415.jpg',
  },
  commons_1993_caldon_canal_hanley_3858: {
    id: 'commons_1993_caldon_canal_hanley_3858',
    label:
      'Wikimedia Commons / Geograph 3858 — Caldon Canal at Hanley (David Stowell, May 1993, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3858',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Hanley_-_geograph.org.uk_-_3858.jpg',
  },
  commons_1978_etruria_bottom_lock_4464810: {
    id: 'commons_1978_etruria_bottom_lock_4464810',
    label:
      'Wikimedia Commons / Geograph 4464810 — Etruria Bottom Lock, Caldon Canal (Guy Butler-Madden, Apr 1978, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4464810',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria_Bottom_Lock,_Caldon_Canal_1978_-_geograph.org.uk_-_4464810.jpg',
  },
  commons_1978_bottom_chamber_etruria_locks_6996438: {
    id: 'commons_1978_bottom_chamber_etruria_locks_6996438',
    label:
      'Wikimedia Commons / Geograph 6996438 — Bottom chamber, Etruria locks, Caldon Canal (Robin Webster, 27 May 1978, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6996438',
    url: 'https://commons.wikimedia.org/wiki/File:Bottom_chamber,_Etruria_locks,_Caldon_Canal,_1978_-_geograph.org.uk_-_6996438.jpg',
  },
  commons_1978_locks_1_and_2_caldon_canal_2464313: {
    id: 'commons_1978_locks_1_and_2_caldon_canal_2464313',
    label:
      'Wikimedia Commons / Geograph 2464313 — Locks 1 and 2, Caldon Canal (Robin Webster, 27 May 1978, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2464313',
    url: 'https://commons.wikimedia.org/wiki/File:Locks_1_and_2,_Caldon_Canal,_1978_-_geograph.org.uk_-_2464313.jpg',
  },
  commons_1981_bedford_street_staircase_603944: {
    id: 'commons_1981_bedford_street_staircase_603944',
    label:
      'Wikimedia Commons / Geograph 603944 — Bedford Street Staircase, Caldon Canal (David Stowell, Sep 1981, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 603944',
    url: 'https://commons.wikimedia.org/wiki/File:Bedford_Street_Staircase,_Caldon_Canal_-_geograph.org.uk_-_603944.jpg',
  },
  commons_1986_shirleys_etruscan_mill_637717: {
    id: 'commons_1986_shirleys_etruscan_mill_637717',
    label:
      'Wikimedia Commons / Geograph 637717 — Shirley’s Etruscan bone and stone mill, Etruria (Chris Allen, 6 Jul 1986, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 637717',
    url: 'https://commons.wikimedia.org/wiki/File:Shirley%27s_Etruscan_bone_and_stone_mill,_Etruria_-_geograph.org.uk_-_637717.jpg',
  },
  commons_1993_etruria_caldon_canal: {
    id: 'commons_1993_etruria_caldon_canal',
    label:
      'Wikimedia Commons — Etruria canal junction along the Caldon Canal (David Stowell, May 1993, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Commons:Etruria.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria.jpg',
  },
  commons_1999_bridgewater_pottery_works_344857: {
    id: 'commons_1999_bridgewater_pottery_works_344857',
    label:
      'Wikimedia Commons / Geograph 344857 — Bridgewater Pottery Works, Eastwood, Hanley (Steven Birks, 14 Sep 1999, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344857',
    url: 'https://commons.wikimedia.org/wiki/File:Bridgewater_Pottery_Works,_Eastwood,_Hanley_-_geograph.org.uk_-_344857.jpg',
  },
  commons_1999_canal_lock_etruria_344859: {
    id: 'commons_1999_canal_lock_etruria_344859',
    label:
      'Wikimedia Commons / Geograph 344859 — Canal Lock at Etruria (Steven Birks, 14 Sep 1999, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344859',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_Lock_at_Etruria_-_geograph.org.uk_-_344859.jpg',
  },
  commons_1970_hanley_bus_station_7052508: {
    id: 'commons_1970_hanley_bus_station_7052508',
    label:
      'Wikimedia Commons / Geograph 7052508 — Bus leaving Hanley Bus Station (Alan Murray-Rust, 31 Aug 1970, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7052508',
    url: 'https://commons.wikimedia.org/wiki/File:Bus_leaving_Hanley_Bus_Station_%E2%80%93_1970_-_geograph.org.uk_-_7052508.jpg',
  },
  commons_1999_reclaimed_coal_spoil_heap_344864: {
    id: 'commons_1999_reclaimed_coal_spoil_heap_344864',
    label:
      'Wikimedia Commons / Geograph 344864 — Reclaimed Coal Spoil Heap, Hanley (Steven Birks, 16 Sep 1999, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344864',
    url: 'https://commons.wikimedia.org/wiki/File:Reclaimed_Coal_Spoil_Heap,_Hanley_-_geograph.org.uk_-_344864.jpg',
  },
  crt_bw192_3_2_1_5_2: {
    id: 'crt_bw192_3_2_1_5_2',
    label: 'Canal & River Trust BW192/3/2/1/5/2 — Ivy House Bridge on the Caldon Canal (c.1900)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/2',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.2',
  },
  crt_bw192_3_2_1_30_124: {
    id: 'crt_bw192_3_2_1_30_124',
    label:
      'Canal & River Trust BW192/3/2/1/30/124 — Ivy House lift bridge semi-lifted, Caldon Branch (19 September 1954)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/124',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.124',
  },
  crt_bw192_3_2_1_5_24: {
    id: 'crt_bw192_3_2_1_5_24',
    label:
      "Canal & River Trust BW192/3/2/1/5/24 — River Trent from Caldon Canal at Bucknall (catalogued as 'Buckland', 19 September 1954)",
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/24',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.24',
  },
  crt_bw192_3_2_1_5_25: {
    id: 'crt_bw192_3_2_1_5_25',
    label:
      "Canal & River Trust BW192/3/2/1/5/25 — Meandering River Trent from Caldon Canal at Bucknall (catalogued as 'Buckland', 19 September 1954)",
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/25',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.25',
  },
  crt_bw192_3_2_1_5_20: {
    id: 'crt_bw192_3_2_1_5_20',
    label:
      'Canal & River Trust BW192/3/2/1/5/20 — Cast-iron Caldon Canal milestone (Etruria 3 Miles / Uttoxeter 17 Miles, 19 September 1954)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/20',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.20',
  },
  crt_bw192_3_2_1_5_9: {
    id: 'crt_bw192_3_2_1_5_9',
    label:
      'Canal & River Trust BW192/3/2/1/5/9 — British Aluminium Bridge on the Caldon Canal (19 September 1954)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/9',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.9',
  },
  crt_bw192_3_2_1_5_15: {
    id: 'crt_bw192_3_2_1_5_15',
    label:
      'Canal & River Trust BW192/3/2/1/5/15 — Railway swing bridge on the Caldon Canal (19 September 1954)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/15',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.15',
  },
  crt_bw192_3_2_1_5_16: {
    id: 'crt_bw192_3_2_1_5_16',
    label:
      "Canal & River Trust BW192/3/2/1/5/16 — Inspection boat 'Vide' on the Caldon Canal (19 September 1954)",
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/16',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.16',
  },
  crt_bw200_1_18_10: {
    id: 'crt_bw200_1_18_10',
    label:
      'Canal & River Trust BW200/1/18/10 — The Caldon Canal at Foxley Bridge and Milton Bridge No. 18 (Whitsun 1962, 4 plates)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/10',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.10',
  },
  crt_bw200_1_18_16: {
    id: 'crt_bw200_1_18_16',
    label:
      'Canal & River Trust BW200/1/18/16 — Canalside Milton Pottery Factory on the Caldon Canal (June 1971)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/16',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.16',
  },
  crt_bw200_1_18_18: {
    id: 'crt_bw200_1_18_18',
    label:
      'Canal & River Trust BW200/1/18/18 — Foxley wooden lift bridge on the Caldon Canal (June 1971, 2 plates)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/18',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.18',
  },
  crt_bw192_3_2_1_5_1: {
    id: 'crt_bw192_3_2_1_5_1',
    label:
      'Canal & River Trust BW192/3/2/1/5/1 — Lock gate lowered at Engine Lock launching Caldon Canal restoration (c.1973)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.1',
  },
  crt_bw200_1_18_12: {
    id: 'crt_bw200_1_18_12',
    label: 'Canal & River Trust BW200/1/18/12 — The Caldon Canal at Etruria Junction (1969)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/12',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.12',
  },
  crt_bw200_1_52_1_43: {
    id: 'crt_bw200_1_52_1_43',
    label: 'Canal & River Trust BW200/1/52/1/43 — Staircase locks on the Caldon Canal (1969)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/52/1/43',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.52.1.43',
  },
  crt_r2768: {
    id: 'crt_r2768',
    label:
      'Canal & River Trust R2768 — Caldon Canal main line at Milton (Michael Ware Collection, c.1950s)',
    repository: 'Canal & River Trust Collections (Michael Ware Collection)',
    sourceTier: 'primary',
    archiveRef: 'R2768',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE279',
  },
  crt_mor_2_19: {
    id: 'crt_mor_2_19',
    label:
      'Canal & River Trust CRT/MOR/2/19 — Restored Caldon Canal passing under abandoned railway bridge (c.1998)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'CRT/MOR/2/19',
    url: 'https://collections.canalrivertrust.org.uk/crt.mor.2.19',
  },
  crt_d4099_3: {
    id: 'crt_d4099_3',
    label:
      'Canal & River Trust D4099.3 — North Staffordshire Railway reconstruction of Caldon Place Canal Bridge girder drawing (September 1905)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'D4099.3',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE1414',
  },
  crt_d4099_2: {
    id: 'crt_d4099_2',
    label:
      'Canal & River Trust D4099.2 — County Borough of Hanley section drawing of Cauldon Bridge Raising (29 September 1905)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'D4099.2',
    url: 'https://collections.canalrivertrust.org.uk/d4099.2',
  },
  crt_bw109_1_2_6: {
    id: 'crt_bw109_1_2_6',
    label:
      'Canal & River Trust BW109/1/2/6 — North Staffordshire Railway Plans of the Trent and Mersey Canal and Caldon Branch (1890–1947)',
    repository: 'Canal & River Trust Collections (British Waterways Archive)',
    sourceTier: 'primary',
    archiveRef: 'BW109/1/2/6',
    url: 'https://collections.canalrivertrust.org.uk/bw109.1.2.6',
  },
  // Wave 37 — Historic England / Britain from Above (Aerofilms) 21 verified post-war & interwar aerials
  pasttrack_38993: {
    id: 'pasttrack_38993',
    label:
      'September 1964 Bert Bentley view of the Adderley Green to Bucknall mineral railway at Bentilee (Past Track 38993)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38993 (SD1480/198-05)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38993',
  },
  pasttrack_39174: {
    id: 'pasttrack_39174',
    label:
      'September 1964 Bert Bentley view of the mineral railway and Hall Hill Drive bridge, Adderley Green (Past Track 39174)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39174 (SD1480/199-12)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39174',
  },
  pasttrack_38752: {
    id: 'pasttrack_38752',
    label:
      'April 1963 Bert Bentley photograph of Fenton Manor Station on the North Staffordshire Railway Biddulph Valley line and Leek branch (Past Track 38752)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38752 (SD1480/216-02)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38752',
  },
  pasttrack_38312: {
    id: 'pasttrack_38312',
    label:
      'May 1963 Bert Bentley view of Hanley Railway Station on the Potteries Loop Line (Past Track 38312)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38312 (SD1480/183-01)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38312',
  },
  pasttrack_38311: {
    id: 'pasttrack_38311',
    label:
      'May 1963 Bert Bentley view of Hanley Station platforms and canopy on the Potteries Loop Line (Past Track 38311)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38311 (SD1480/183-02)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38311',
  },
  pasttrack_38395: {
    id: 'pasttrack_38395',
    label: 'May 1963 Bert Bentley view of Hanley Station buildings and approach (Past Track 38395)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38395 (SD1480/182-24)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38395',
  },
  pasttrack_35583: {
    id: 'pasttrack_35583',
    label:
      'May 1963 Bert Bentley view of Hanley Station tracks and retaining walls (Past Track 35583)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35583 (SD1480/182-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35583',
  },
  pasttrack_35931: {
    id: 'pasttrack_35931',
    label:
      'May 1963 Bert Bentley view of the Potteries Loop Line between Hanley and Etruria (Past Track 35931)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35931 (SD1480/135-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35931',
  },
  pasttrack_35924: {
    id: 'pasttrack_35924',
    label:
      'March 1964 Bert Bentley view of the Potteries Loop Line junction at Etruria (Past Track 35924)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35924 (SD1480/134-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35924',
  },
  pasttrack_35728: {
    id: 'pasttrack_35728',
    label:
      'October 1963 Bert Bentley view of Cobridge Tunnel portal on the Potteries Loop Line (Past Track 35728)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35728 (SD1480/124-06)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35728',
  },
  pasttrack_35789: {
    id: 'pasttrack_35789',
    label:
      'November 1963 Bert Bentley view of the Potteries Loop Line at Cobridge (Past Track 35789)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35789 (SD1480/127-12)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35789',
  },
  pasttrack_35746: {
    id: 'pasttrack_35746',
    label:
      "November 1963 Bert Bentley view of Cobridge Station and Moorcroft's Pottery (Past Track 35746)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35746 (SD1480/126-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35746',
  },
  pasttrack_16138: {
    id: 'pasttrack_16138',
    label:
      '1932 archival photograph of a steam coal train passing Cobridge Station on the Potteries Loop Line (Past Track 16138)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16138 (109/16138)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16138',
  },
  pasttrack_35403: {
    id: 'pasttrack_35403',
    label:
      'November 1963 Bert Bentley view of Burslem Railway Station on the Potteries Loop Line (Past Track 35403)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35403 (SD1480/104-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35403',
  },
  pasttrack_37951: {
    id: 'pasttrack_37951',
    label:
      'November 1963 Bert Bentley view of the Potteries Loop Line bridge over Hot Lane, Burslem (Past Track 37951)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 37951 (SD1480/101-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=37951',
  },
  pasttrack_35036: {
    id: 'pasttrack_35036',
    label:
      'March 1964 Bert Bentley view of Newfields Junction on the Potteries Loop Line, Tunstall (Past Track 35036)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35036 (SD1480/081-02)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35036',
  },
  pasttrack_16050: {
    id: 'pasttrack_16050',
    label:
      '1912 archival photograph of a North Staffordshire Railway Knotty steam rail motor (Past Track 16050)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16050 (109/16050)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16050',
  },
  pasttrack_38315: {
    id: 'pasttrack_38315',
    label:
      'October 1963 Bert Bentley view of the timber manual canal lift bridge at Ivy House Road, Hanley (Past Track 38315)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38315 (SD1480/168-16)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38315',
  },
  pasttrack_21981: {
    id: 'pasttrack_21981',
    label:
      '1960–1970 archival view of the Caldon Canal bridge at Ivy House Road, Hanley (Past Track 21981)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21981 (171/21981)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21981',
  },
  pasttrack_35801: {
    id: 'pasttrack_35801',
    label:
      'September 1963 Bert Bentley view of the Caldon Canal passing through Hanley Park (Past Track 35801)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35801 (SD1480/129-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35801',
  },
  pasttrack_38353: {
    id: 'pasttrack_38353',
    label:
      'October 1963 Bert Bentley view of the Caldon Canal and footbridge in Hanley Park (Past Track 38353)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38353 (SD1480/168-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38353',
  },
  pasttrack_38342: {
    id: 'pasttrack_38342',
    label:
      "October 1963 Bert Bentley view of Bedford Street Lock and Mellor's Millers on the Caldon Canal, Hanley (Past Track 38342)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38342 (SD1480/168-17)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38342',
  },
  pasttrack_38343: {
    id: 'pasttrack_38343',
    label:
      'September 1963 Bert Bentley view of the Caldon Canal from Bedford Street bridge, Hanley (Past Track 38343)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38343 (SD1480/168-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38343',
  },
  pasttrack_38377: {
    id: 'pasttrack_38377',
    label:
      'August 1963 Bert Bentley view of the Caldon Canal near Botteslow Street bridge, Hanley (Past Track 38377)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38377 (SD1480/169-01)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38377',
  },
  pasttrack_17685: {
    id: 'pasttrack_17685',
    label:
      '1970–1972 archival view of the Caldon Canal and Shelton Bar steelworks skyline (Past Track 17685)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17685 (149/17685)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17685',
  },
  pasttrack_17686: {
    id: 'pasttrack_17686',
    label:
      '1970–1972 archival view of the Caldon Canal basin and locks at Etruria (Past Track 17686)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17686 (149/17686)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17686',
  },
  pasttrack_31652: {
    id: 'pasttrack_31652',
    label:
      '1915–1925 archival photograph of working narrow boat Nora on the Caldon Canal (Past Track 31652)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 31652 (P2016.003.0167)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=31652',
  },
  commons_1970s_hanley_railway_station: {
    id: 'commons_1970s_hanley_railway_station',
    label:
      'Mid-1970s photograph of the disused Hanley Railway Station buildings a decade after Potteries Loop Line closure',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Hanley Railway Station mid 1970s',
    url: 'https://commons.wikimedia.org/wiki/File:(Hanley_Railway_Station_mid_1970%27s).jpg',
  },
  commons_1962_burslem_railway_station_1952820: {
    id: 'commons_1962_burslem_railway_station_1952820',
    label:
      '3 August 1962 view south-east across Burslem Railway Station towards Hanley and Etruria on the Potteries Loop Line (Geograph 1952820)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1952820',
    url: 'https://commons.wikimedia.org/wiki/File:Burslem_railway_station_1952820_dbe40abb.jpg',
  },
  commons_1906_nsr_express_locomotive_no_19: {
    id: 'commons_1906_nsr_express_locomotive_no_19',
    label:
      '1906 postcard photograph of North Staffordshire Railway Express Passenger Locomotive No. 19',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: Express Passenger Locomotive No. 19, North Staffordshire Ry (1906)',
    url: 'https://commons.wikimedia.org/wiki/File:Express_Passenger_Locomotive_No._19,_North_Staffordshire_Ry.jpg',
  },
  commons_1874_1892_nsr_locomotive_no_39: {
    id: 'commons_1874_1892_nsr_locomotive_no_39',
    label:
      '1874–1892 photograph of North Staffordshire Railway locomotive No. 39 designed by T. W. Dodds',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: NSR Locomotive No. 39 (Richard Bleasdale, 1874–1892)',
    url: 'https://commons.wikimedia.org/wiki/File:NSR39.jpg',
  },
  commons_c1910_nsr_g_class_4_4_0: {
    id: 'commons_c1910_nsr_g_class_4_4_0',
    label:
      'c.1910 antique postcard of North Staffordshire Railway G Class 4-4-0 locomotive No. 86 built at Stoke Works',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: NSR G Class 4-4-0 No. 86 (c.1910)',
    url: 'https://commons.wikimedia.org/wiki/File:NSR_G_class_4-4-0.jpg',
  },
  commons_c1910_nsr_k_class_55: {
    id: 'commons_c1910_nsr_k_class_55',
    label:
      'Early twentieth-century archival photograph of North Staffordshire Railway K Class steam locomotive No. 55',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: North Staffordshire Railway K Class No. 55',
    url: 'https://commons.wikimedia.org/wiki/File:%C3%85nglok_North_Staffordshire_Railway,_NSR_K_55.jpg',
  },
  commons_1982_caldon_canal_fenton_road_6437842: {
    id: 'commons_1982_caldon_canal_fenton_road_6437842',
    label:
      '13 September 1982 view along the Caldon Canal east of the Fenton Road crossing (Geograph 6437842)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6437842',
    url: 'https://commons.wikimedia.org/wiki/File:On_the_Caldon_Canal_east_of_the_Fenton_Road_crossing_-_geograph.org.uk_-_6437842.jpg',
  },
  commons_1993_planet_lock_caldon_canal_603962: {
    id: 'commons_1993_planet_lock_caldon_canal_603962',
    label:
      'May 1993 view of Planet Lock on the Caldon Canal above Bedford Street Staircase Locks (Geograph 603962)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 603962',
    url: 'https://commons.wikimedia.org/wiki/File:Planet_Lock_-_geograph.org.uk_-_603962.jpg',
  },
  commons_1993_potteries_boats_caldon_canal_604019: {
    id: 'commons_1993_potteries_boats_caldon_canal_604019',
    label:
      'May 1993 view of traditional Potteries working narrowboats moored on the Caldon Canal (Geograph 604019)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 604019',
    url: 'https://commons.wikimedia.org/wiki/File:Potteries_boats,_Caldon_Canal_-_geograph.org.uk_-_604019.jpg',
  },
  commons_2019_railway_bridge_north_bucknall_6341155: {
    id: 'commons_2019_railway_bridge_north_bucknall_6341155',
    label:
      '15 September 2019 view of the disused Biddulph Valley railway bridge north of Bucknall (Geograph 6341155)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6341155',
    url: 'https://commons.wikimedia.org/wiki/File:Railway_Bridge_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_6341155.jpg',
  },
  commons_2011_bridge_14a_north_bucknall_2483660: {
    id: 'commons_2011_bridge_14a_north_bucknall_2483660',
    label: '27 May 2011 view of Caldon Canal Bridge No. 14A north of Bucknall (Geograph 2483660)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483660',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_No_14A_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2483660.jpg',
  },
  commons_2019_botany_bay_bridge_northwood_6370234: {
    id: 'commons_2019_botany_bay_bridge_northwood_6370234',
    label:
      '12 September 2019 view of Botany Bay Bridge over the Caldon Canal near Northwood (Geograph 6370234)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6370234',
    url: 'https://commons.wikimedia.org/wiki/File:Botany_Bay_Bridge_near_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_6370234.jpg',
  },
  commons_2009_narrowboat_planet_lock_shelton_6110622: {
    id: 'commons_2009_narrowboat_planet_lock_shelton_6110622',
    label:
      '4 September 2009 view of a narrowboat leaving Planet Lock on the Caldon Canal near Shelton (Geograph 6110622)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110622',
    url: 'https://commons.wikimedia.org/wiki/File:Narrowboat_leaving_Planet_Lock_near_Shelton,_Stoke-on-Trent_-_geograph.org.uk_-_6110622.jpg',
  },
  commons_2010_caldon_canal_hanley_park_1682606: {
    id: 'commons_2010_caldon_canal_hanley_park_1682606',
    label:
      '26 January 2010 view of the Caldon Canal curving through Hanley Park from Bridge 5A (Geograph 1682606)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1682606',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Hanley_Park-geograph-1682606-by-Stephen-McKay.jpg',
  },
  commons_2007_ash_hall_bucknall_335671: {
    id: 'commons_2007_ash_hall_bucknall_335671',
    label:
      '11 February 2007 view of Ash Hall, Bucknall—wartime home of the Cassel Hospital (Geograph 335671)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 335671',
    url: 'https://commons.wikimedia.org/wiki/File:Ash_Hall_-_geograph.org.uk_-_335671.jpg',
  },
  commons_2017_st_mary_church_bucknall_1: {
    id: 'commons_2017_st_mary_church_bucknall_1',
    label:
      '19 June 2017 north-east view of St Mary the Virgin parish church, Bucknall (Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: "Commons: St Mary's Church, Bucknall 1",
    url: 'https://commons.wikimedia.org/wiki/File:St_Mary%27s_Church,_Bucknall_1.jpg',
  },
  commons_2016_all_saints_joiners_square_30719115083: {
    id: 'commons_2016_all_saints_joiners_square_30719115083',
    label:
      '7 December 2016 exterior view of Grade II listed All Saints Church, Joiners Square, Hanley (National Churches Trust)',
    repository: 'Wikimedia Commons / The National Churches Trust',
    sourceTier: 'secondary',
    archiveRef: 'Flickr / National Churches Trust 30719115083',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordshire,_HANLEY,_All_Saints_Joiners_Square_(30719115083).jpg',
  },
  commons_2007_travellers_rest_milton_341300: {
    id: 'commons_2007_travellers_rest_milton_341300',
    label:
      'Wikimedia Commons / Geograph 341300 — Travellers Rest, Milton (15 February 2007, Steven Birks, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 341300',
    url: 'https://commons.wikimedia.org/wiki/File:Travellers_Rest,_Milton_-_geograph.org.uk_-_341300.jpg',
  },
  commons_2011_regeneration_bucknall_new_road_hanley_2455199: {
    id: 'commons_2011_regeneration_bucknall_new_road_hanley_2455199',
    label:
      'Wikimedia Commons / Geograph 2455199 — Regeneration^ Bucknall New Road, Hanley (11 June 2011, Carl Farnell, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2455199',
    url: 'https://commons.wikimedia.org/wiki/File:Regeneration%5E_Bucknall_New_Road,_Hanley_-_geograph.org.uk_-_2455199.jpg',
  },
  commons_2011_trent_and_mersey_canal_by_hanley_cemetery__2472210: {
    id: 'commons_2011_trent_and_mersey_canal_by_hanley_cemetery__2472210',
    label:
      'Wikimedia Commons / Geograph 2472210 — Trent and Mersey Canal by Hanley Cemetery, Stoke-on-Trent (30 May 2011, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2472210',
    url: 'https://commons.wikimedia.org/wiki/File:Trent_and_Mersey_Canal_by_Hanley_Cemetery,_Stoke-on-Trent_-_geograph.org.uk_-_2472210.jpg',
  },
  commons_2011_hanley_cemetery_and_chapels_2629398: {
    id: 'commons_2011_hanley_cemetery_and_chapels_2629398',
    label:
      'Wikimedia Commons / Geograph 2629398 — Hanley Cemetery and Chapels (1 October 2011, Ian Calderwood, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2629398',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Cemetery_and_Chapels_-_geograph.org.uk_-_2629398.jpg',
  },
  commons_2014_the_village_tavern_4068564: {
    id: 'commons_2014_the_village_tavern_4068564',
    label:
      'Wikimedia Commons / Geograph 4068564 — The Village Tavern (12 July 2014, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068564',
    url: 'https://commons.wikimedia.org/wiki/File:The_Village_Tavern_-_geograph.org.uk_-_4068564.jpg',
  },
  commons_2014_houses_off_dividy_road_4068692: {
    id: 'commons_2014_houses_off_dividy_road_4068692',
    label:
      'Wikimedia Commons / Geograph 4068692 — Houses off Dividy Road (12 July 2014, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068692',
    url: 'https://commons.wikimedia.org/wiki/File:Houses_off_Dividy_Road_-_geograph.org.uk_-_4068692.jpg',
  },
  commons_2015_the_travellers_rest_4535448: {
    id: 'commons_2015_the_travellers_rest_4535448',
    label:
      'Wikimedia Commons / Geograph 4535448 — The Travellers Rest (20 June 2015, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4535448',
    url: 'https://commons.wikimedia.org/wiki/File:The_Travellers_Rest_-_geograph.org.uk_-_4535448.jpg',
  },
  commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639: {
    id: 'commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639',
    label:
      'Wikimedia Commons / Geograph 4561639 — The Queen of Hearts, Lillydale Road, Bucknall (9 July 2015, Stu JP, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4561639',
    url: 'https://commons.wikimedia.org/wiki/File:The_Queen_of_Hearts,_Lillydale_Road,_Bucknall_-_geograph.org.uk_-_4561639.jpg',
  },
  commons_2015_gas_works_bridge_no_116_4574930: {
    id: 'commons_2015_gas_works_bridge_no_116_4574930',
    label:
      'Wikimedia Commons / Geograph 4574930 — Gas Works Bridge No 116 (11 July 2015, Mat Fascione, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4574930',
    url: 'https://commons.wikimedia.org/wiki/File:Gas_Works_Bridge_No_116_-_geograph.org.uk_-_4574930.jpg',
  },
  commons_2015_hanley_cemetery_from_the_trent_mersey_cana_4596237: {
    id: 'commons_2015_hanley_cemetery_from_the_trent_mersey_cana_4596237',
    label:
      'Wikimedia Commons / Geograph 4596237 — Hanley Cemetery from the Trent & Mersey Canal (26 July 2015, David Martin, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4596237',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Cemetery_from_the_Trent_%26_Mersey_Canal_-_geograph.org.uk_-_4596237.jpg',
  },
  commons_2016_etruria_gas_installation_on_a53_5143886: {
    id: 'commons_2016_etruria_gas_installation_on_a53_5143886',
    label:
      'Wikimedia Commons / Geograph 5143886 — Etruria, gas installation on A53 (24 September 2016, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5143886',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria,_gas_installation_on_A53_-_geograph.org.uk_-_5143886.jpg',
  },
  commons_2016_sneyd_green_from_sneyd_hill_park_5207752: {
    id: 'commons_2016_sneyd_green_from_sneyd_hill_park_5207752',
    label:
      'Wikimedia Commons / Geograph 5207752 — Sneyd Green from Sneyd Hill Park (19 November 2016, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5207752',
    url: 'https://commons.wikimedia.org/wiki/File:Sneyd_Green_from_Sneyd_Hill_Park_-_geograph.org.uk_-_5207752.jpg',
  },
  commons_2017_holden_viaduct_5570159: {
    id: 'commons_2017_holden_viaduct_5570159',
    label:
      'Wikimedia Commons / Geograph 5570159 — Holden Viaduct (1 September 2017, David Smith, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5570159',
    url: 'https://commons.wikimedia.org/wiki/File:Holden_Viaduct_-_geograph.org.uk_-_5570159.jpg',
  },
  commons_2018_allotments_by_the_caldon_canal_5748202: {
    id: 'commons_2018_allotments_by_the_caldon_canal_5748202',
    label:
      'Wikimedia Commons / Geograph 5748202 — Allotments by the Caldon Canal (18 April 2018, Tim Heaton, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748202',
    url: 'https://commons.wikimedia.org/wiki/File:Allotments_by_the_Caldon_Canal_-_geograph.org.uk_-_5748202.jpg',
  },
  commons_2018_central_forest_park_5881539: {
    id: 'commons_2018_central_forest_park_5881539',
    label:
      'Wikimedia Commons / Geograph 5881539 — Central Forest Park (19 July 2018, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5881539',
    url: 'https://commons.wikimedia.org/wiki/File:Central_Forest_Park_-_geograph.org.uk_-_5881539.jpg',
  },
  commons_1974_stoke_on_trent_gas_works_etruria_steam_eng_6250216: {
    id: 'commons_1974_stoke_on_trent_gas_works_etruria_steam_eng_6250216',
    label:
      'Wikimedia Commons / Geograph 6250216 — Stoke-on-Trent Gas Works, Etruria - steam engines (25 April 1974, Chris Hodrien, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6250216',
    url: 'https://commons.wikimedia.org/wiki/File:Stoke-on-Trent_Gas_Works,_Etruria_-_steam_engines_-_geograph.org.uk_-_6250216.jpg',
  },
  commons_2018_lake_in_central_forest_park_hanley_6727670: {
    id: 'commons_2018_lake_in_central_forest_park_hanley_6727670',
    label:
      'Wikimedia Commons / Geograph 6727670 — Lake in Central Forest Park, Hanley (22 August 2018, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6727670',
    url: 'https://commons.wikimedia.org/wiki/File:Lake_in_Central_Forest_Park,_Hanley_-_geograph.org.uk_-_6727670.jpg',
  },
  commons_2014_canal_by_hanley_cemetery_stoke_on_trent_6937297: {
    id: 'commons_2014_canal_by_hanley_cemetery_stoke_on_trent_6937297',
    label:
      'Wikimedia Commons / Geograph 6937297 — Canal by Hanley Cemetery, Stoke-on-Trent (10 September 2014, Roger D Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6937297',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_by_Hanley_Cemetery,_Stoke-on-Trent_-_geograph.org.uk_-_6937297.jpg',
  },
  commons_2011_canal_by_hanley_cemetery_in_stoke_on_trent_7149758: {
    id: 'commons_2011_canal_by_hanley_cemetery_in_stoke_on_trent_7149758',
    label:
      'Wikimedia Commons / Geograph 7149758 — Canal by Hanley Cemetery in Stoke-on-Trent (2 September 2011, Roger D Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7149758',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_by_Hanley_Cemetery_in_Stoke-on-Trent_-_geograph.org.uk_-_7149758.jpg',
  },
  commons_2024_pithead_wheel_at_central_forest_park_7928041: {
    id: 'commons_2024_pithead_wheel_at_central_forest_park_7928041',
    label:
      'Wikimedia Commons / Geograph 7928041 — Pithead wheel at Central Forest Park (29 March 2024, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7928041',
    url: 'https://commons.wikimedia.org/wiki/File:Pithead_wheel_at_Central_Forest_Park_-_geograph.org.uk_-_7928041.jpg',
  },
  commons_2007_bucknall_pentecostal_church_339402: {
    id: 'commons_2007_bucknall_pentecostal_church_339402',
    label:
      'Wikimedia Commons / Geograph 339402 — Bucknall Pentecostal Church (15 February 2007, Steven Birks, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339402',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Pentecostal_Church_-_geograph.org.uk_-_339402.jpg',
  },
  commons_2007_red_bank_farm_milton_339296: {
    id: 'commons_2007_red_bank_farm_milton_339296',
    label:
      'Wikimedia Commons / Geograph 339296 — Red Bank Farm, Milton (15 February 2007, Steven Birks, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339296',
    url: 'https://commons.wikimedia.org/wiki/File:Red_Bank_Farm,_Milton_-_geograph.org.uk_-_339296.jpg',
  },
  commons_2009_bucknall_methodist_church_2449041: {
    id: 'commons_2009_bucknall_methodist_church_2449041',
    label:
      'Wikimedia Commons / Geograph 2449041 — Bucknall Methodist Church (15 November 2009, Carl Farnell, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2449041',
    url: 'https://commons.wikimedia.org/wiki/File:Bucknall_Methodist_Church_-_geograph.org.uk_-_2449041.jpg',
  },
  commons_2011_the_foxley_at_milton_stoke_on_trent_2486300: {
    id: 'commons_2011_the_foxley_at_milton_stoke_on_trent_2486300',
    label:
      'Wikimedia Commons / Geograph 2486300 — The Foxley at Milton, Stoke-on-Trent (27 May 2011, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2486300',
    url: 'https://commons.wikimedia.org/wiki/File:The_Foxley_at_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2486300.jpg',
  },
  commons_2015_ash_bank_road_a52_4578302: {
    id: 'commons_2015_ash_bank_road_a52_4578302',
    label:
      'Wikimedia Commons / Geograph 4578302 — Ash Bank Road (A52) (20 June 2015, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578302',
    url: 'https://commons.wikimedia.org/wiki/File:Ash_Bank_Road_(A52)_-_geograph.org.uk_-_4578302.jpg',
  },
  commons_2015_the_ashbank_4578303: {
    id: 'commons_2015_the_ashbank_4578303',
    label:
      'Wikimedia Commons / Geograph 4578303 — The Ashbank (20 June 2015, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578303',
    url: 'https://commons.wikimedia.org/wiki/File:The_Ashbank_-_geograph.org.uk_-_4578303.jpg',
  },
  commons_2009_the_foxley_near_milton_in_stoke_on_trent_6108652: {
    id: 'commons_2009_the_foxley_near_milton_in_stoke_on_trent_6108652',
    label:
      'Wikimedia Commons / Geograph 6108652 — The Foxley near Milton in Stoke-on-Trent (4 September 2009, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108652',
    url: 'https://commons.wikimedia.org/wiki/File:The_Foxley_near_Milton_in_Stoke-on-Trent_-_geograph.org.uk_-_6108652.jpg',
  },
  commons_2020_the_remains_of_bridge_17_caldon_canal_6635747: {
    id: 'commons_2020_the_remains_of_bridge_17_caldon_canal_6635747',
    label:
      'Wikimedia Commons / Geograph 6635747 — The remains of Bridge 17, Caldon Canal (19 September 2020, Christine Johnstone, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6635747',
    url: 'https://commons.wikimedia.org/wiki/File:The_remains_of_Bridge_17,_Caldon_Canal_-_geograph.org.uk_-_6635747.jpg',
  },
  commons_2007_baptist_church_milton_339283: {
    id: 'commons_2007_baptist_church_milton_339283',
    label:
      'Wikimedia Commons / Geograph 339283 — Baptist Church, Milton (15 February 2007, Steven Birks, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339283',
    url: 'https://commons.wikimedia.org/wiki/File:Baptist_Church,_Milton_-_geograph.org.uk_-_339283.jpg',
  },
  commons_2007_bagnall_road_milton_342027: {
    id: 'commons_2007_bagnall_road_milton_342027',
    label:
      'Wikimedia Commons / Geograph 342027 — Bagnall Road, Milton (15 February 2007, Steven Birks, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 342027',
    url: 'https://commons.wikimedia.org/wiki/File:Bagnall_Road,_Milton_-_geograph.org.uk_-_342027.jpg',
  },
  commons_2015_the_village_tavern_joiner_s_square_4520552: {
    id: 'commons_2015_the_village_tavern_joiner_s_square_4520552',
    label:
      "Wikimedia Commons / Geograph 4520552 — The Village Tavern, Joiner's Square (10 June 2015, David Weston, CC BY-SA 2.0)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4520552',
    url: 'https://commons.wikimedia.org/wiki/File:The_Village_Tavern,_Joiner%27s_Square_-_geograph.org.uk_-_4520552.jpg',
  },
  commons_2016_burslem_sneyd_hill_5209142: {
    id: 'commons_2016_burslem_sneyd_hill_5209142',
    label:
      'Wikimedia Commons / Geograph 5209142 — Burslem, Sneyd Hill (19 November 2016, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5209142',
    url: 'https://commons.wikimedia.org/wiki/File:Burslem,_Sneyd_Hill_-_geograph.org.uk_-_5209142.jpg',
  },
  commons_2012_hanley_cemetery_5706226: {
    id: 'commons_2012_hanley_cemetery_5706226',
    label:
      'Wikimedia Commons / Geograph 5706226 — Hanley Cemetery (26 September 2012, Eirian Evans, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5706226',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Cemetery_-_geograph.org.uk_-_5706226.jpg',
  },
  commons_2019_the_hollybush_bentilee_6212255: {
    id: 'commons_2019_the_hollybush_bentilee_6212255',
    label:
      'Wikimedia Commons / Geograph 6212255 — The Hollybush, Bentilee (4 July 2019, David Weston, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6212255',
    url: 'https://commons.wikimedia.org/wiki/File:The_Hollybush,_Bentilee_-_geograph.org.uk_-_6212255.jpg',
  },
  commons_2020_the_caldon_canal_between_bridges_15_and_14_6644895: {
    id: 'commons_2020_the_caldon_canal_between_bridges_15_and_14_6644895',
    label:
      'Wikimedia Commons / Geograph 6644895 — The Caldon Canal, between bridges 15 and 14 (22 September 2020, Christine Johnstone, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6644895',
    url: 'https://commons.wikimedia.org/wiki/File:The_Caldon_Canal,_between_bridges_15_and_14_-_geograph.org.uk_-_6644895.jpg',
  },
  commons_2021_hanley_park_bandstand_and_pavilion_6758938: {
    id: 'commons_2021_hanley_park_bandstand_and_pavilion_6758938',
    label:
      'Wikimedia Commons / Geograph 6758938 — Hanley Park Bandstand and Pavilion (14 February 2021, Brian Deegan, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6758938',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park_Bandstand_and_Pavilion_-_geograph.org.uk_-_6758938.jpg',
  },
  commons_2014_trent_and_mersey_canal_by_hanley_cemetery_6937291: {
    id: 'commons_2014_trent_and_mersey_canal_by_hanley_cemetery_6937291',
    label:
      'Wikimedia Commons / Geograph 6937291 — Trent and Mersey Canal by Hanley Cemetery (10 September 2014, Roger D Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6937291',
    url: 'https://commons.wikimedia.org/wiki/File:Trent_and_Mersey_Canal_by_Hanley_Cemetery_-_geograph.org.uk_-_6937291.jpg',
  },
  commons_2024_arches_at_entrance_to_central_forest_park_7928064: {
    id: 'commons_2024_arches_at_entrance_to_central_forest_park_7928064',
    label:
      'Wikimedia Commons / Geograph 7928064 — Arches at entrance to Central Forest Park (29 March 2024, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7928064',
    url: 'https://commons.wikimedia.org/wiki/File:Arches_at_entrance_to_Central_Forest_Park_-_geograph.org.uk_-_7928064.jpg',
  },
  commons_2011_caldon_canal_north_of_bucknall_stoke_on_tr_2484121: {
    id: 'commons_2011_caldon_canal_north_of_bucknall_stoke_on_tr_2484121',
    label:
      'Wikimedia Commons / Geograph 2484121 — Caldon Canal north of Bucknall, Stoke-on-Trent (27 May 2011, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484121',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484121.jpg',
  },
  commons_2016_cross_on_the_summit_of_sneyd_hill_park_5199966: {
    id: 'commons_2016_cross_on_the_summit_of_sneyd_hill_park_5199966',
    label:
      'Wikimedia Commons / Geograph 5199966 — Cross on the summit of Sneyd Hill Park (19 November 2016, Jonathan Hutchins, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5199966',
    url: 'https://commons.wikimedia.org/wiki/File:Cross_on_the_summit_of_Sneyd_Hill_Park_-_geograph.org.uk_-_5199966.jpg',
  },
  commons_2012_hanley_cemetery_5706307: {
    id: 'commons_2012_hanley_cemetery_5706307',
    label:
      'Wikimedia Commons / Geograph 5706307 — Hanley Cemetery (26 September 2012, Eirian Evans, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5706307',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Cemetery_-_geograph.org.uk_-_5706307.jpg',
  },
  commons_2019_bentilee_community_centre_6212250: {
    id: 'commons_2019_bentilee_community_centre_6212250',
    label:
      'Wikimedia Commons / Geograph 6212250 — Bentilee Community Centre (4 July 2019, David Weston, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6212250',
    url: 'https://commons.wikimedia.org/wiki/File:Bentilee_Community_Centre_-_geograph.org.uk_-_6212250.jpg',
  },
  commons_2020_hanley_cemetery_chapels_6371060: {
    id: 'commons_2020_hanley_cemetery_chapels_6371060',
    label:
      'Wikimedia Commons / Geograph 6371060 — Hanley Cemetery Chapels (19 January 2020, Brian Deegan, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6371060',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Cemetery_Chapels_-_geograph.org.uk_-_6371060.jpg',
  },
  commons_2009_upper_park_bridge_1415672: {
    id: 'commons_2009_upper_park_bridge_1415672',
    label:
      'Wikimedia Commons / Geograph 1415672 — Upper Park Bridge (25 July 2009, Ian Calderwood, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1415672',
    url: 'https://commons.wikimedia.org/wiki/File:Upper_Park_Bridge_-_geograph.org.uk_-_1415672.jpg',
  },
  commons_2012_joiners_square_3234064: {
    id: 'commons_2012_joiners_square_3234064',
    label:
      'Wikimedia Commons / Geograph 3234064 — Joiners Square (22 November 2012, Moston-Harratt, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3234064',
    url: 'https://commons.wikimedia.org/wiki/File:Joiners_Square_-_geograph.org.uk_-_3234064.jpg',
  },
  commons_2014_leek_road_a52_4068561: {
    id: 'commons_2014_leek_road_a52_4068561',
    label:
      'Wikimedia Commons / Geograph 4068561 — Leek Road (A52) (12 July 2014, JThomas, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068561',
    url: 'https://commons.wikimedia.org/wiki/File:Leek_Road_(A52)_-_geograph.org.uk_-_4068561.jpg',
  },
  commons_2017_bridge_5b_caldon_canal_hanley_park_5588387: {
    id: 'commons_2017_bridge_5b_caldon_canal_hanley_park_5588387',
    label:
      'Wikimedia Commons / Geograph 5588387 — Bridge 5B, Caldon Canal, Hanley Park (16 October 2017, Tim Heaton, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5588387',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_5B,_Caldon_Canal,_Hanley_Park_-_geograph.org.uk_-_5588387.jpg',
  },
  commons_2009_caldon_canal_near_joiner_s_square_in_stoke_6088528: {
    id: 'commons_2009_caldon_canal_near_joiner_s_square_in_stoke_6088528',
    label:
      "Wikimedia Commons / Geograph 6088528 — Caldon Canal near Joiner's Square in Stoke-on-Trent (1 September 2009, Roger Kidd, CC BY-SA 2.0)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6088528',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Joiner%27s_Square_in_Stoke-on-Trent_-_geograph.org.uk_-_6088528.jpg',
  },
  commons_2009_caldon_canal_near_hanley_park_stoke_on_tre_6110390: {
    id: 'commons_2009_caldon_canal_near_hanley_park_stoke_on_tre_6110390',
    label:
      'Wikimedia Commons / Geograph 6110390 — Caldon Canal near Hanley Park, Stoke-on-Trent (4 September 2009, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110390',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Hanley_Park,_Stoke-on-Trent_-_geograph.org.uk_-_6110390.jpg',
  },
  commons_2009_caldon_canal_in_hanley_park_stoke_on_trent_6110393: {
    id: 'commons_2009_caldon_canal_in_hanley_park_stoke_on_trent_6110393',
    label:
      'Wikimedia Commons / Geograph 6110393 — Caldon Canal in Hanley Park, Stoke-on-Trent (4 September 2009, Roger Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110393',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_in_Hanley_Park,_Stoke-on-Trent_-_geograph.org.uk_-_6110393.jpg',
  },
  commons_2019_caldon_canal_east_of_hanley_park_stoke_on__6367478: {
    id: 'commons_2019_caldon_canal_east_of_hanley_park_stoke_on__6367478',
    label:
      'Wikimedia Commons / Geograph 6367478 — Caldon Canal east of Hanley Park, Stoke-on-Trent (12 September 2019, Roger D Kidd, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6367478',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_east_of_Hanley_Park,_Stoke-on-Trent_-_geograph.org.uk_-_6367478.jpg',
  },
  commons_2019_caldon_canal_near_joiner_s_square_stoke_on_6367562: {
    id: 'commons_2019_caldon_canal_near_joiner_s_square_stoke_on_6367562',
    label:
      "Wikimedia Commons / Geograph 6367562 — Caldon Canal near Joiner's Square, Stoke-on-Trent (12 September 2019, Roger D Kidd, CC BY-SA 2.0)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6367562',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Joiner%27s_Square,_Stoke-on-Trent_-_geograph.org.uk_-_6367562.jpg',
  },
  commons_2024_buildings_on_caldon_quay_7769308: {
    id: 'commons_2024_buildings_on_caldon_quay_7769308',
    label:
      'Wikimedia Commons / Geograph 7769308 — Buildings on Caldon Quay (6 May 2024, Andrew Abbott, CC BY-SA 2.0)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7769308',
    url: 'https://commons.wikimedia.org/wiki/File:Buildings_on_Caldon_Quay_-_geograph.org.uk_-_7769308.jpg',
  },
  pasttrack_33110: {
    id: 'pasttrack_33110',
    label:
      'Staffordshire Past Track — Our Lady & St Benedict Roman Catholic Church and Presbytery, Abbey Hulton, Stoke-on-Trent (October 1963, ResourceID 33110)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33110',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33110',
  },
  pasttrack_33009: {
    id: 'pasttrack_33009',
    label:
      'Staffordshire Past Track — Birches Head Road, Caldon Canal, Abbey Hulton, Stoke on Trent (June 1964, ResourceID 33009)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33009',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33009',
  },
  pasttrack_33073: {
    id: 'pasttrack_33073',
    label:
      'Staffordshire Past Track — Woodhead Road, Carmountside, near Bagnall, Stoke-on-Trent (June 1964, ResourceID 33073)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33073',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33073',
  },
  pasttrack_33158: {
    id: 'pasttrack_33158',
    label: 'Staffordshire Past Track — Barratt Gardens, Abbey Hulton (June 1964, ResourceID 33158)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33158',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33158',
  },
  pasttrack_33076: {
    id: 'pasttrack_33076',
    label:
      'Staffordshire Past Track — Whitehouse Road, Abbey Hulton, Stoke-on-Trent (October 1964, ResourceID 33076)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33076',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33076',
  },
  pasttrack_33111: {
    id: 'pasttrack_33111',
    label:
      'Staffordshire Past Track — Greasley Road, Abbey Hulton (October 1964, ResourceID 33111)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33111',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33111',
  },
  pasttrack_33146: {
    id: 'pasttrack_33146',
    label:
      'Staffordshire Past Track — Trotting cart at Mill Farm, Abbey Hulton (October 1964, ResourceID 33146)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33146',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33146',
  },
  pasttrack_33147: {
    id: 'pasttrack_33147',
    label:
      'Staffordshire Past Track — Carmountside Junior High School, Beard Grove, Abbey Hulton (October 1964, ResourceID 33147)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33147',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33147',
  },
  pasttrack_33148: {
    id: 'pasttrack_33148',
    label:
      'Staffordshire Past Track — Birches Head Road, Abbey Hulton (October 1964, ResourceID 33148)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33148',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33148',
  },
  pasttrack_33149: {
    id: 'pasttrack_33149',
    label:
      'Staffordshire Past Track — Greasley Road, Abbey Hulton (October 1964, ResourceID 33149)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33149',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33149',
  },
  pasttrack_33150: {
    id: 'pasttrack_33150',
    label:
      'Staffordshire Past Track — Carmountside Junior High School, Abbey Hulton (October 1964, ResourceID 33150)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33150',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33150',
  },
  pasttrack_33153: {
    id: 'pasttrack_33153',
    label:
      'Staffordshire Past Track — Carmountside Junior High School, Abbey Hulton (October 1964, ResourceID 33153)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33153',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33153',
  },
  pasttrack_21440: {
    id: 'pasttrack_21440',
    label:
      'Staffordshire Past Track — Charabanc outside Wellington Road Garage, Hanley (1920, ResourceID 21440)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21440',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21440',
  },
  pasttrack_21441: {
    id: 'pasttrack_21441',
    label: 'Staffordshire Past Track — Wellington Road Garage , Hanley (1920, ResourceID 21441)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21441',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21441',
  },
  pasttrack_13137: {
    id: 'pasttrack_13137',
    label: 'Staffordshire Past Track — Ash Hall, Werrington (1960–1970, ResourceID 13137)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 13137',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=13137',
  },
  pasttrack_21372: {
    id: 'pasttrack_21372',
    label: 'Staffordshire Past Track — The Brook House, Bucknall (1960–1970, ResourceID 21372)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21372',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21372',
  },
  pasttrack_38615: {
    id: 'pasttrack_38615',
    label:
      'Staffordshire Past Track — Wood, Mitchell & Co. Printers, Lindop Street, Hanley (September 1960, ResourceID 38615)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38615',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38615',
  },
  pasttrack_38314: {
    id: 'pasttrack_38314',
    label:
      "Staffordshire Past Track — St Michael's Anglican Mission Church, Bucknall Old Road, Hanley (September 1963, ResourceID 38314)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38314',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38314',
  },
  pasttrack_38351: {
    id: 'pasttrack_38351',
    label:
      'Staffordshire Past Track — Old Weighbridge, Bucknall New Road, Hanley (September 1963, ResourceID 38351)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38351',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38351',
  },
  pasttrack_38376: {
    id: 'pasttrack_38376',
    label:
      'Staffordshire Past Track — Old weighbridge, Bucknall New Road, Hanley (September 1963, ResourceID 38376)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38376',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38376',
  },
  pasttrack_38581: {
    id: 'pasttrack_38581',
    label: 'Staffordshire Past Track — Keelings Road, Bucknall (September 1963, ResourceID 38581)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38581',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38581',
  },
  pasttrack_38585: {
    id: 'pasttrack_38585',
    label: 'Staffordshire Past Track — Keelings Road, Bucknall (September 1963, ResourceID 38585)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38585',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38585',
  },
  pasttrack_38733: {
    id: 'pasttrack_38733',
    label:
      'Staffordshire Past Track — Wellington Secondary School, Hanley (October 1963, ResourceID 38733)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38733',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38733',
  },
  pasttrack_38854: {
    id: 'pasttrack_38854',
    label:
      'Staffordshire Past Track — Townsend Infants’ School, Bucknall (October 1964, ResourceID 38854)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38854',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38854',
  },
  pasttrack_39147: {
    id: 'pasttrack_39147',
    label:
      'Staffordshire Past Track — Birchgate in Townsend, Bucknall (October 1964, ResourceID 39147)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39147',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39147',
  },
  pasttrack_39148: {
    id: 'pasttrack_39148',
    label:
      'Staffordshire Past Track — The Werrington Hotel, Bucknall (October 1964, ResourceID 39148)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39148',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39148',
  },
  pasttrack_39149: {
    id: 'pasttrack_39149',
    label:
      'Staffordshire Past Track — Prefabricated houses on Westfield Road, Bucknall (October 1964, ResourceID 39149)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39149',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39149',
  },
  pasttrack_6571: {
    id: 'pasttrack_6571',
    label:
      'Staffordshire Past Track — Caldon Canal, near Lichfield Street, Stoke-on-Trent (1940–1960, ResourceID 6571)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6571',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6571',
  },
  pasttrack_6582: {
    id: 'pasttrack_6582',
    label:
      'Staffordshire Past Track — Etruria Industrial Museum, Lower Bedford Street, Etruria (1960–1970, ResourceID 6582)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6582',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6582',
  },
  pasttrack_7077: {
    id: 'pasttrack_7077',
    label:
      'Staffordshire Past Track — Caldon Canal, Etruria, Stoke-on-Trent (1961, ResourceID 7077)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7077',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7077',
  },
  pasttrack_32689: {
    id: 'pasttrack_32689',
    label:
      "Staffordshire Past Track — Eastwood Road bridge and Johnson's Pottery, Caldon Canal, Hanley (August 1963, ResourceID 32689)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32689',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32689',
  },
  pasttrack_32696: {
    id: 'pasttrack_32696',
    label:
      'Staffordshire Past Track — Eastwood Pottery, Lichfield Street, Hanley (August 1963, ResourceID 32696)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32696',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32696',
  },
  pasttrack_32697: {
    id: 'pasttrack_32697',
    label:
      "Staffordshire Past Track — Howson's Sanitary ware, Lichfield Street, Hanley (August 1963, ResourceID 32697)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32697',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32697',
  },
  pasttrack_32698: {
    id: 'pasttrack_32698',
    label:
      "Staffordshire Past Track — Goodwin's Potters Millers on the Caldon Canal, Hanley (August 1963, ResourceID 32698)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32698',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32698',
  },
  pasttrack_38296: {
    id: 'pasttrack_38296',
    label:
      'Staffordshire Past Track — Nelson Pottery and the Caldon Canal, Hanley (August 1963, ResourceID 38296)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38296',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38296',
  },
  pasttrack_38344: {
    id: 'pasttrack_38344',
    label:
      "Staffordshire Past Track — Johnson's Imperial Pottery and the Caldon Canal, Hanley (August 1963, ResourceID 38344)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38344',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38344',
  },
  pasttrack_38349: {
    id: 'pasttrack_38349',
    label:
      'Staffordshire Past Track — Hargreaves Mills on Botteslow Street, Hanley (August 1963, ResourceID 38349)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38349',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38349',
  },
  pasttrack_38438: {
    id: 'pasttrack_38438',
    label:
      "Staffordshire Past Track — Johnson Brothers' Hanley Pottery, Eastwood Road, Hanley (August 1963, ResourceID 38438)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38438',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38438',
  },
  pasttrack_38454: {
    id: 'pasttrack_38454',
    label:
      "Staffordshire Past Track — Brittain's paper works, Commercial Road, Hanley (August 1963, ResourceID 38454)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38454',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38454',
  },
  pasttrack_35800: {
    id: 'pasttrack_35800',
    label:
      'Staffordshire Past Track — Panorama from Bedford Street, Shelton, Stoke-on-Trent (September 1963, ResourceID 35800)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35800',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35800',
  },
  pasttrack_35845: {
    id: 'pasttrack_35845',
    label:
      'Staffordshire Past Track — Etruria Vale Mills on the Caldon Canal, Stoke-on-Trent (September 1963, ResourceID 35845)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35845',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35845',
  },
  pasttrack_38354: {
    id: 'pasttrack_38354',
    label:
      'Staffordshire Past Track — Caldon Canal near Pyenest Street, Stoke-on-Trent (September 1963, ResourceID 38354)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38354',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38354',
  },
  pasttrack_38352: {
    id: 'pasttrack_38352',
    label:
      'Staffordshire Past Track — Stoke-on-Trent Corporation Electricty Works on the Caldon Canal, Hanley (October 1963, ResourceID 38352)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38352',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38352',
  },
  pasttrack_38597: {
    id: 'pasttrack_38597',
    label:
      'Staffordshire Past Track — 29 Lichfield Street, Hanley (February 1964, ResourceID 38597)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38597',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38597',
  },
  pasttrack_33640: {
    id: 'pasttrack_33640',
    label:
      'Staffordshire Past Track — Bedford Street, Cliffe Vale, Stoke-on-Trent (1980–1985, ResourceID 33640)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33640',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33640',
  },
  pasttrack_33632: {
    id: 'pasttrack_33632',
    label:
      'Staffordshire Past Track — Butchers shop, near Lichfield Street, Hanley (1985, ResourceID 33632)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33632',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33632',
  },
  pasttrack_6887: {
    id: 'pasttrack_6887',
    label: 'Staffordshire Past Track — Park Avenue, Hanley (1928, ResourceID 6887)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6887',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6887',
  },
  pasttrack_6888: {
    id: 'pasttrack_6888',
    label: 'Staffordshire Past Track — Boughey Road, Stoke-on-Trent (1928, ResourceID 6888)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6888',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6888',
  },
  pasttrack_6568: {
    id: 'pasttrack_6568',
    label:
      'Staffordshire Past Track — Broom Street Nursery School, Hanley (1930–1940, ResourceID 6568)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6568',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6568',
  },
  pasttrack_22176: {
    id: 'pasttrack_22176',
    label:
      'Staffordshire Past Track — Stoke-on-Trent Historical Pageant & Wedgwood Bicentenary Celebrations, Hanley Park (May 1930, ResourceID 22176)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 22176',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=22176',
  },
  pasttrack_22181: {
    id: 'pasttrack_22181',
    label:
      'Staffordshire Past Track — Stoke-on-Trent Historical Pageant & Wedgwood Bicentenary Celebrations, Hanley Park (May 1930, ResourceID 22181)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 22181',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=22181',
  },
  pasttrack_22184: {
    id: 'pasttrack_22184',
    label:
      'Staffordshire Past Track — Stoke-on-Trent Historical Pageant & Wedgwood Bicentenary Celebrations, Hanley Park (May 1930, ResourceID 22184)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 22184',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=22184',
  },
  pasttrack_6567: {
    id: 'pasttrack_6567',
    label:
      'Staffordshire Past Track — Children at Broom Street Nursery School, Hanley (1940–1950, ResourceID 6567)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6567',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6567',
  },
  pasttrack_21270: {
    id: 'pasttrack_21270',
    label: 'Staffordshire Past Track — Sea Cadets, Hanley Park (1949, ResourceID 21270)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21270',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21270',
  },
  pasttrack_6876: {
    id: 'pasttrack_6876',
    label: 'Staffordshire Past Track — Broom Street School, Hanley (1950, ResourceID 6876)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6876',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6876',
  },
  pasttrack_38443: {
    id: 'pasttrack_38443',
    label:
      'Staffordshire Past Track — Looking over Hanley Park towards Mossfield and Berry Hill, Stoke-on-Trent (August 1963, ResourceID 38443)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38443',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38443',
  },
  pasttrack_32682: {
    id: 'pasttrack_32682',
    label: 'Staffordshire Past Track — Broom Street, Hanley (October 1963, ResourceID 32682)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32682',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32682',
  },
  pasttrack_32695: {
    id: 'pasttrack_32695',
    label:
      'Staffordshire Past Track — Grove Secondary School, Northwood, Hanley (October 1963, ResourceID 32695)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32695',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32695',
  },
  pasttrack_33109: {
    id: 'pasttrack_33109',
    label:
      'Staffordshire Past Track — Birches Head RC School, Boulton Street, Hanley (October 1963, ResourceID 33109)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33109',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33109',
  },
  pasttrack_38375: {
    id: 'pasttrack_38375',
    label:
      'Staffordshire Past Track — Deep Pit from Broom Street, Hanley (October 1963, ResourceID 38375)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38375',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38375',
  },
  pasttrack_38440: {
    id: 'pasttrack_38440',
    label:
      'Staffordshire Past Track — Providence Methodist Church, Far Green, Hanley (October 1963, ResourceID 38440)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38440',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38440',
  },
  pasttrack_38604: {
    id: 'pasttrack_38604',
    label:
      'Staffordshire Past Track — Northwood C of E Junior and Infants school, Hanley (October 1963, ResourceID 38604)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38604',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38604',
  },
  pasttrack_38685: {
    id: 'pasttrack_38685',
    label:
      'Staffordshire Past Track — Mount Street, Northwood, Hanley (October 1963, ResourceID 38685)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38685',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38685',
  },
  pasttrack_38766: {
    id: 'pasttrack_38766',
    label: 'Staffordshire Past Track — Broom Street, Hanley (October 1963, ResourceID 38766)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38766',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38766',
  },
  pasttrack_33169: {
    id: 'pasttrack_33169',
    label:
      'Staffordshire Past Track — Level crossing on the Birches Head Road, Stoke-on-Trent (June 1964, ResourceID 33169)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33169',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33169',
  },
  pasttrack_33170: {
    id: 'pasttrack_33170',
    label:
      'Staffordshire Past Track — Birches Head Road, Stoke-on-Trent (June 1964, ResourceID 33170)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33170',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33170',
  },
  pasttrack_38285: {
    id: 'pasttrack_38285',
    label:
      'Staffordshire Past Track — Barthomley Road, Birches Head, Stoke-on-Trent (June 1964, ResourceID 38285)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38285',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38285',
  },
  pasttrack_38327: {
    id: 'pasttrack_38327',
    label:
      'Staffordshire Past Track — Archbishop McIntyre School, Birches Head, Stoke-on-Trent (June 1964, ResourceID 38327)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38327',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38327',
  },
  pasttrack_38328: {
    id: 'pasttrack_38328',
    label:
      'Staffordshire Past Track — Archbishop McIntyre School, Birches Head, Stoke-on-Trent (June 1964, ResourceID 38328)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38328',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38328',
  },
  pasttrack_17639: {
    id: 'pasttrack_17639',
    label: 'Staffordshire Past Track — Hanley Park (1969, ResourceID 17639)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17639',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17639',
  },
  pasttrack_17644: {
    id: 'pasttrack_17644',
    label: 'Staffordshire Past Track — Hanley Park (1969–1970, ResourceID 17644)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17644',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17644',
  },
  pasttrack_38500: {
    id: 'pasttrack_38500',
    label:
      "Staffordshire Past Track — J & G Meakin's Eagle Pottery, Hanley (August 1963, ResourceID 38500)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38500',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38500',
  },
  pasttrack_38767: {
    id: 'pasttrack_38767',
    label: 'Staffordshire Past Track — Trent Walk Pottery, Hanley (August 1963, ResourceID 38767)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38767',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38767',
  },
  pasttrack_38594: {
    id: 'pasttrack_38594',
    label: 'Staffordshire Past Track — Leek Road, Hanley (September 1963, ResourceID 38594)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38594',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38594',
  },
  pasttrack_32997: {
    id: 'pasttrack_32997',
    label:
      'Staffordshire Past Track — National Coal Board Office, Leek Road, Stoke-on-Trent (November 1963, ResourceID 32997)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32997',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32997',
  },
  pasttrack_33151: {
    id: 'pasttrack_33151',
    label:
      'Staffordshire Past Track — Starland Bingo Hall, Leek Road, Abbey Hulton (October 1964, ResourceID 33151)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33151',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33151',
  },
  pasttrack_330: {
    id: 'pasttrack_330',
    label: "Staffordshire Past Track — Traveller's Rest, Leek Road, Milton (1982, ResourceID 330)",
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 330',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=330',
  },
  pasttrack_436: {
    id: 'pasttrack_436',
    label: 'Staffordshire Past Track — Bowden Hotel, 26 Leek Road, Stoke (1982, ResourceID 436)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 436',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=436',
  },
  pasttrack_33156: {
    id: 'pasttrack_33156',
    label:
      'Staffordshire Past Track — Adams Street, Milton, Stoke-on-Trent (June 1964, ResourceID 33156)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33156',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33156',
  },
  pasttrack_33159: {
    id: 'pasttrack_33159',
    label:
      'Staffordshire Past Track — Bagnall Road, Milton, Stoke-on-Trent (June 1964, ResourceID 33159)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33159',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33159',
  },
  pasttrack_33175: {
    id: 'pasttrack_33175',
    label:
      'Staffordshire Past Track — Leek New Road, Milton, Stoke-on-Trent (June 1964, ResourceID 33175)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33175',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33175',
  },
  pasttrack_33176: {
    id: 'pasttrack_33176',
    label:
      "Staffordshire Past Track — Shraff Tip at Buller's electrical porcelain works, Milton, Stoke-on-Trent (June 1964, ResourceID 33176)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33176',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33176',
  },
  pasttrack_33179: {
    id: 'pasttrack_33179',
    label:
      'Staffordshire Past Track — Bakery, Maunders Road, Milton, Stoke-on-Trent (June 1964, ResourceID 33179)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33179',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33179',
  },
  pasttrack_33180: {
    id: 'pasttrack_33180',
    label:
      'Staffordshire Past Track — Milton Recreation and Bowling Club, Stoke-on-Trent (June 1964, ResourceID 33180)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33180',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33180',
  },
  pasttrack_33182: {
    id: 'pasttrack_33182',
    label:
      "Staffordshire Past Track — The view east over Buller's Electrical Porcelain works, Norton Lane, Stoke-on-Trent (June 1964, ResourceID 33182)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33182',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33182',
  },
  pasttrack_33212: {
    id: 'pasttrack_33212',
    label:
      'Staffordshire Past Track — Milton, Norton and beyond from Forresters Bank (Baddeley Edge) (August 1965, ResourceID 33212)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33212',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33212',
  },
  pasttrack_324: {
    id: 'pasttrack_324',
    label:
      "Staffordshire Past Track — Miner's Arms, 125 Millrise Road, Milton (1982, ResourceID 324)",
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 324',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=324',
  },
  pasttrack_11626: {
    id: 'pasttrack_11626',
    label: 'Staffordshire Past Track — Etruria Railway Station (1950–1960, ResourceID 11626)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11626',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11626',
  },
  pasttrack_39415: {
    id: 'pasttrack_39415',
    label:
      'Staffordshire Past Track — Fenton Manor House Farm, Fenton (December 1962, ResourceID 39415)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39415',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39415',
  },
  pasttrack_39859: {
    id: 'pasttrack_39859',
    label:
      'Staffordshire Past Track — Looking south from Fenton Manor Station, Fenton (April 1963, ResourceID 39859)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39859',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39859',
  },
  pasttrack_38992: {
    id: 'pasttrack_38992',
    label: 'Staffordshire Past Track — Fenton Manor marlpit, Fenton (May 1963, ResourceID 38992)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38992',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38992',
  },
  pasttrack_16087: {
    id: 'pasttrack_16087',
    label: 'Staffordshire Past Track — Goods train at Etruria (24 August 1963, ResourceID 16087)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16087',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16087',
  },
  pasttrack_35730: {
    id: 'pasttrack_35730',
    label:
      'Staffordshire Past Track — Fireclay pit off Waterloo Road, Cobridge (October 1963, ResourceID 35730)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35730',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35730',
  },
  pasttrack_35790: {
    id: 'pasttrack_35790',
    label:
      'Staffordshire Past Track — The route of the Deep Pit mineral railway, Cobridge (October 1963, ResourceID 35790)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35790',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35790',
  },
  pasttrack_35791: {
    id: 'pasttrack_35791',
    label:
      'Staffordshire Past Track — Waterloo Road Station, Cobridge (October 1963, ResourceID 35791)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35791',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35791',
  },
  pasttrack_35794: {
    id: 'pasttrack_35794',
    label:
      "Staffordshire Past Track — Simpson's Elder Works, Waterloo Road, Cobridge (November 1963, ResourceID 35794)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35794',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35794',
  },
  pasttrack_35797: {
    id: 'pasttrack_35797',
    label:
      'Staffordshire Past Track — Cobridge Hall, Waterloo Road, Cobridge (November 1963, ResourceID 35797)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35797',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35797',
  },
  pasttrack_35798: {
    id: 'pasttrack_35798',
    label:
      'Staffordshire Past Track — Ridgway Potteries Ltd, Waterloo Road, Cobridge (November 1963, ResourceID 35798)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35798',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35798',
  },
  pasttrack_35909: {
    id: 'pasttrack_35909',
    label:
      'Staffordshire Past Track — Etruria Station, Stoke-on-Trent (March 1964, ResourceID 35909)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35909',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35909',
  },
  pasttrack_35932: {
    id: 'pasttrack_35932',
    label:
      'Staffordshire Past Track — Etruria Station, Stoke-on-Trent (March 1964, ResourceID 35932)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35932',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35932',
  },
  pasttrack_35933: {
    id: 'pasttrack_35933',
    label:
      'Staffordshire Past Track — Etruria junction, Stoke-on-Trent (March 1964, ResourceID 35933)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35933',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35933',
  },
  pasttrack_35936: {
    id: 'pasttrack_35936',
    label:
      'Staffordshire Past Track — Etruria Station, Stoke-on-Trent (March 1964, ResourceID 35936)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35936',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35936',
  },
  pasttrack_39232: {
    id: 'pasttrack_39232',
    label: 'Staffordshire Past Track — Fenton Manor Farm Estate (March 1965, ResourceID 39232)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39232',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39232',
  },
  pasttrack_39234: {
    id: 'pasttrack_39234',
    label: 'Staffordshire Past Track — The gates to Fenton Manor (March 1965, ResourceID 39234)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39234',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39234',
  },
  pasttrack_39414: {
    id: 'pasttrack_39414',
    label:
      'Staffordshire Past Track — Fenton Manor Farm from Victoria Road, fenton (March 1965, ResourceID 39414)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39414',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39414',
  },
  pasttrack_49900: {
    id: 'pasttrack_49900',
    label:
      'Staffordshire Past Track — Etruria railway station, Stoke-on-Trent (1 January 2004, ResourceID 49900)',
    repository: 'Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49900',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49900',
  },

  // =========================================================================
  // Wave 53 — Bundle 2: 24 Britain from Above Aerofilms Aerials
  // =========================================================================
  crt_d4099_1: {
    id: 'crt_d4099_1',
    label:
      'Canal & River Trust Collections — D4099.1: Engineering cross-section drawing of Cauldon Bridge on the Caldon Branch of the Trent and Mersey Canal',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D4099.1',
    url: 'https://collections.canalrivertrust.org.uk/d4099.1',
  },
  crt_d0901_02: {
    id: 'crt_d0901_02',
    label:
      'Canal & River Trust Collections — D0901.02: 1949 mining subsidence engineering plan along the Caldon Canal corridor in Stoke-on-Trent',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.02',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE965',
  },
  crt_d0901_18: {
    id: 'crt_d0901_18',
    label:
      'Canal & River Trust Collections — D0901.18: 1941 wartime coal-mining subsidence survey plan for the Caldon Canal corridor',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.18',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE981',
  },
  crt_bw109_1_2_5: {
    id: 'crt_bw109_1_2_5',
    label:
      'Canal & River Trust Collections — BW109/1/2/5: Henry Fowler survey of the Caldon Branch of the Trent and Mersey Canal (19th century to 1932, sheets 1 and 8; CRT BW109/1/2/5)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW109/1/2/5',
    url: 'https://collections.canalrivertrust.org.uk/bw109.1.2.5',
  },
  crt_bw192_3_2_1_5_10: {
    id: 'crt_bw192_3_2_1_5_10',
    label:
      'Canal & River Trust Collections — BW192/3/2/1/5/10: 19 September 1954 British Waterways inspection photograph along the Caldon Canal corridor',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/10',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.10',
  },
  crt_bw192_3_2_1_5_17: {
    id: 'crt_bw192_3_2_1_5_17',
    label:
      'Canal & River Trust Collections — BW192/3/2/1/5/17: 19 September 1954 British Waterways inspection view of the Caldon Canal banks and bridges',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/17',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.17',
  },
  crt_bw192_3_2_1_5_18: {
    id: 'crt_bw192_3_2_1_5_18',
    label:
      'Canal & River Trust Collections — BW192/3/2/1/5/18: 19 September 1954 British Waterways inspection photograph along the Caldon Canal in Hanley and Bucknall',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/18',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.18',
  },
  crt_bw192_3_2_1_5_26: {
    id: 'crt_bw192_3_2_1_5_26',
    label:
      'Canal & River Trust Collections — BW192/3/2/1/5/26: 18 May 1982 photograph of a horse-drawn trip boat operating on the restored Caldon Canal',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/5/26',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.5.26',
  },
  crt_bw192_3_2_1_30_50: {
    id: 'crt_bw192_3_2_1_30_50',
    label:
      'Canal & River Trust Collections — BW192/3/2/1/30/50: 1950s photograph of lock gates and stonework at the Caldon Canal junction in Etruria (wider corridor context, CRT BW192/3/2/1/30/50)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/50',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.50',
  },
  crt_bw200_1_99_25: {
    id: 'crt_bw200_1_99_25',
    label:
      'Canal & River Trust Collections — BW200/1/99/25: Whitsun 1955 photograph of the Caldon Canal in Hanley showing industrial canal-side buildings',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/99/25',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.99.25',
  },
  crt_bw200_1_99_29: {
    id: 'crt_bw200_1_99_29',
    label:
      'Canal & River Trust Collections — BW200/1/99/29: Mid-1950s view of Etruria locks on the Trent and Mersey and Caldon Canal junction (wider corridor context, CRT BW200/1/99/29)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/99/29',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.99.29',
  },
  crt_bw200_1_99_90: {
    id: 'crt_bw200_1_99_90',
    label:
      'Canal & River Trust Collections — BW200/1/99/90: 1969 photograph of the Etruria and Caldon Canal junction prior to full restoration (wider corridor context, plate 1; CRT BW200/1/99/90)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/99/90',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.99.90',
  },
  crt_bw197_2_11_44: {
    id: 'crt_bw197_2_11_44',
    label:
      'Canal & River Trust Collections — BW197/2/11/44: 1970s photograph of Etruria Top Lock on the Trent and Mersey and Caldon Canal corridor (wider corridor context, CRT BW197/2/11/44)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/44',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.44',
  },
  crt_bw197_2_11_55: {
    id: 'crt_bw197_2_11_55',
    label:
      'Canal & River Trust Collections — BW197/2/11/55: 1970s photograph of a lift bridge and cast-iron milepost along the Caldon Canal in Stoke-on-Trent',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/55',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.55',
  },
  crt_20022_0651: {
    id: 'crt_20022_0651',
    label:
      'Canal & River Trust Collections — 20022.0651: c.1910 archival view of the Trent and Mersey and Caldon Canal corridor in Hanley (wider Potteries context, CRT 20022.0651)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '20022.0651',
    url: 'https://collections.canalrivertrust.org.uk/20022.0651',
  },
  crt_r2039: {
    id: 'crt_r2039',
    label:
      'Canal & River Trust Collections — R2039: Historic view of Hanley potteries and bottle ovens lining the canal corridor (wider Potteries context, CRT R2039 / EXTRASIMAGE1008)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R2039',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE1008',
  },
  commons_nsr_locomotive_no_12_at_cheadle: {
    id: 'commons_nsr_locomotive_no_12_at_cheadle',
    label:
      'Wikimedia Commons — North Staffordshire Railway locomotive No. 12 at Cheadle (1908; wider NSR heritage context)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:NSR locomotive no. 12 at Cheadle.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:NSR_locomotive_no._12_at_Cheadle.jpg',
  },
  commons_nsr_bel1: {
    id: 'commons_nsr_bel1',
    label:
      'Wikimedia Commons — North Staffordshire Railway battery-electric locomotive BEL1 (1918; wider NSR heritage context)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:NSR BEL1.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:NSR_BEL1.jpg',
  },
  commons_summit_lock_etruria_alias_stoke_top_lock_1: {
    id: 'commons_summit_lock_etruria_alias_stoke_top_lock_1',
    label:
      'Geograph / Wikimedia Commons — 1961 photograph of Summit Lock (Stoke Top Lock) at Etruria near the Caldon Canal junction (Geograph 1608980)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1608980',
    url: 'https://commons.wikimedia.org/wiki/File:Summit_Lock%2C_Etruria%2C_alias_Stoke_Top_Lock%2C_1961_-_geograph.org.uk_-_1608980.jpg',
  },
  commons_stoke_on_trent_station_geograph_2158139: {
    id: 'commons_stoke_on_trent_station_geograph_2158139',
    label:
      'Geograph / Wikimedia Commons — 1965 Ben Brooksbank photograph of Stoke-on-Trent railway station on the North Staffordshire Railway main line (Geograph 2158139)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2158139',
    url: 'https://commons.wikimedia.org/wiki/File:Stoke-on-Trent_Station_geograph-2158139.jpg',
  },
  commons_tower_block_uk_photo_m4_33: {
    id: 'commons_tower_block_uk_photo_m4_33',
    label:
      'Wikimedia Commons — 1984 Tower Block UK architectural survey photograph of Stoke-on-Trent post-war housing (m4-33)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:Tower Block UK photo m4-33.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Tower_Block_UK_photo_m4-33.jpg',
  },
  commons_tower_block_uk_photo_m4_39: {
    id: 'commons_tower_block_uk_photo_m4_39',
    label:
      'Wikimedia Commons — 1984 Tower Block UK architectural survey photograph of Stoke-on-Trent post-war housing (m4-39)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:Tower Block UK photo m4-39.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Tower_Block_UK_photo_m4-39.jpg',
  },
  commons_nsr_battery_loco: {
    id: 'commons_nsr_battery_loco',
    label:
      'Wikimedia Commons — 1986 photograph of the preserved North Staffordshire Railway battery-electric locomotive No. 1 (wider NSR heritage context)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:NSR battery loco.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:NSR_battery_loco.jpg',
  },
  commons_etruria_joining_the_caldon_canal_geograph_: {
    id: 'commons_etruria_joining_the_caldon_canal_geograph_',
    label:
      'Geograph / Wikimedia Commons — 1993 photograph of a narrowboat joining the Caldon Canal at Etruria junction (Geograph 603971)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 603971',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria_-_joining_the_Caldon_Canal_-_geograph.org.uk_-_603971.jpg',
  },
  commons_hanley_fire_station_geograph_344875: {
    id: 'commons_hanley_fire_station_geograph_344875',
    label:
      'Geograph / Wikimedia Commons — 1999 photograph of Hanley Fire Station on Lower Bethesda Street near the Hanley corridor (Geograph 344875)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344875',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Fire_Station_-_geograph.org.uk_-_344875.jpg',
  },
  commons_the_smithfield_public_house_hanley_geograp: {
    id: 'commons_the_smithfield_public_house_hanley_geograp',
    label:
      'Geograph / Wikimedia Commons — 1999 photograph of The Smithfield public house in Hanley before demolition (Geograph 344869)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344869',
    url: 'https://commons.wikimedia.org/wiki/File:The_Smithfield_public_house%2C_Hanley_-_geograph.org.uk_-_344869.jpg',
  },
  commons_nsr_m_class_no_11: {
    id: 'commons_nsr_m_class_no_11',
    label:
      'Wikimedia Commons — North Staffordshire Railway M Class tank locomotive No. 11 (wider NSR heritage context)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'File:NSR M Class No. 11.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:NSR_M_Class_No._11.jpg',
  },
  commons_ivy_house_road_lift_bridge_hanley_geograph: {
    id: 'commons_ivy_house_road_lift_bridge_hanley_geograph',
    label:
      'Geograph / Wikimedia Commons — Ivy House Road lift bridge (Bridge No. 11) crossing the Caldon Canal in Hanley near Bucknall (Geograph 344576)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 344576',
    url: 'https://commons.wikimedia.org/wiki/File:Ivy_House_Road_lift_bridge%2C_Hanley_-_geograph.org.uk_-_344576.jpg',
  },
  commons_old_milemarker_by_the_caldon_canal_milton_: {
    id: 'commons_old_milemarker_by_the_caldon_canal_milton_',
    label:
      'Geograph / Wikimedia Commons — Historic cast-iron milemarker beside the Caldon Canal at Milton along the Leek Road corridor (Geograph 6077259)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6077259',
    url: 'https://commons.wikimedia.org/wiki/File:Old_milemarker_by_the_Caldon_Canal%2C_Milton_-_geograph.org.uk_-_6077259.jpg',
  },
  commons_replica_milemarker_by_the_caldon_canal_sto: {
    id: 'commons_replica_milemarker_by_the_caldon_canal_sto',
    label:
      'Geograph / Wikimedia Commons — Replica cast-iron milemarker on the Caldon Canal towpath in Stoke-on-Trent (Geograph 6077197)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6077197',
    url: 'https://commons.wikimedia.org/wiki/File:Replica_milemarker_by_the_Caldon_Canal%2C_Stoke-on-Trent_-_geograph.org.uk_-_6077197.jpg',
  },
  commons_old_milemarker_by_the_caldon_canal_etruria: {
    id: 'commons_old_milemarker_by_the_caldon_canal_etruria',
    label:
      'Geograph / Wikimedia Commons — Historic cast-iron milemarker at Etruria Junction marking the start of the Caldon Canal (Geograph 6095581)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6095581',
    url: 'https://commons.wikimedia.org/wiki/File:Old_milemarker_by_the_Caldon_Canal%2C_Etruria_Junction_-_geograph.org.uk_-_6095581.jpg',
  },
  commons_canal_footbridge_in_etruria_geograph_31583: {
    id: 'commons_canal_footbridge_in_etruria_geograph_31583',
    label:
      'Geograph / Wikimedia Commons — Cast-iron canal footbridge spanning the Caldon and Trent and Mersey Canal junction at Etruria (Geograph 315835)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 315835',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_Footbridge_in_Etruria_-_geograph.org.uk_-_315835.jpg',
  },
  commons_etruria_staircase_lock_geograph_315836: {
    id: 'commons_etruria_staircase_lock_geograph_315836',
    label:
      'Geograph / Wikimedia Commons — Etruria Staircase Lock on the Caldon Canal at Etruria (wider corridor context, Geograph 315836)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 315836',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria_Staircase_Lock_-_geograph.org.uk_-_315836.jpg',
  },
  commons_caldon_canal_at_ivy_house_geograph_343834: {
    id: 'commons_caldon_canal_at_ivy_house_geograph_343834',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal passing Ivy House in Hanley along the approach toward Bucknall (Geograph 343834)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 343834',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Ivy_House_-_geograph.org.uk_-_343834.jpg',
  },
  commons_caldon_canal_at_birches_head_geograph_1713: {
    id: 'commons_caldon_canal_at_birches_head_geograph_1713',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal and Birches Head Bridge 14 along the Bucknall and Hanley corridor (Geograph 171370)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 171370',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Birches_Head_-_geograph.org.uk_-_171370.jpg',
  },
  commons_st_mary_s_church_bucknall_geograph_111815: {
    id: 'commons_st_mary_s_church_bucknall_geograph_111815',
    label:
      "Geograph / Wikimedia Commons — St Mary's Parish Church in Bucknall, the historic Anglican parish church serving Trent Terrace (Geograph 111815)",
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 111815',
    url: 'https://commons.wikimedia.org/wiki/File:St_Mary%27s_church%2C_Bucknall_-_geograph.org.uk_-_111815.jpg',
  },
  commons_st_phillip_and_st_james_church_milton_geog: {
    id: 'commons_st_phillip_and_st_james_church_milton_geog',
    label:
      'Geograph / Wikimedia Commons — St Philip and St James Parish Church, Milton, north of Abbey Hulton along the corridor (Geograph 339267)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339267',
    url: 'https://commons.wikimedia.org/wiki/File:St_Phillip_and_St._James_Church%2C_Milton_-_geograph.org.uk_-_339267.jpg',
  },
  commons_health_centre_milton_geograph_341017: {
    id: 'commons_health_centre_milton_geograph_341017',
    label:
      'Geograph / Wikimedia Commons — Historic 1904 Edwardian brick building housing Milton Health Centre on the Leek Road corridor (Geograph 341017)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 341017',
    url: 'https://commons.wikimedia.org/wiki/File:Health_Centre%2C_Milton_-_geograph.org.uk_-_341017.jpg',
  },
  commons_preserved_bottle_kilns_hanley_staffordshir: {
    id: 'commons_preserved_bottle_kilns_hanley_staffordshir',
    label:
      'Geograph / Wikimedia Commons — Preserved pottery bottle kilns in Hanley along the western corridor approach (Geograph 598198)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 598198',
    url: 'https://commons.wikimedia.org/wiki/File:Preserved_Bottle_Kilns%2C_Hanley%2C_Staffordshire_-_geograph.org.uk_-_598198.jpg',
  },
  commons_botteslow_road_bridge_near_hanley_stoke_on: {
    id: 'commons_botteslow_road_bridge_near_hanley_stoke_on',
    label:
      'Geograph / Wikimedia Commons — Botteslow Road Bridge crossing the Caldon Canal between Hanley and Bucknall (Geograph 6108898)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108898',
    url: 'https://commons.wikimedia.org/wiki/File:Botteslow_Road_Bridge_near_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_6108898.jpg',
  },
  commons_canal_at_planet_lock_near_shelton_stoke_on: {
    id: 'commons_canal_at_planet_lock_near_shelton_stoke_on',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal at Planet Lock near Shelton and Hanley Park (Geograph 6110626)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110626',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_at_Planet_Lock_near_Shelton%2C_Stoke-on-Trent_-_geograph.org.uk_-_6110626.jpg',
  },
  commons_river_trent_downstream_of_leek_road_geogra: {
    id: 'commons_river_trent_downstream_of_leek_road_geogra',
    label:
      'Geograph / Wikimedia Commons — River Trent channel immediately downstream of Leek Road bridge beside Trent Terrace, Bucknall (Geograph 1497990)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1497990',
    url: 'https://commons.wikimedia.org/wiki/File:River_Trent_downstream_of_Leek_Road_-_geograph.org.uk_-_1497990.jpg',
  },
  commons_former_potteries_loop_line_bridge_geograph: {
    id: 'commons_former_potteries_loop_line_bridge_geograph',
    label:
      'Geograph / Wikimedia Commons — Former Potteries Loop Line railway bridge preserved along the greenway corridor (Geograph 6877545)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6877545',
    url: 'https://commons.wikimedia.org/wiki/File:Former_Potteries_Loop_Line_Bridge_-_geograph.org.uk_-_6877545.jpg',
  },
  commons_dsc08449_hanley_railway_station: {
    id: 'commons_dsc08449_hanley_railway_station',
    label:
      'Wikimedia Commons — Site of the former Hanley Railway Station on the Potteries Loop Line in Hanley',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'File:DSC08449 (Hanley Railway Station).jpg',
    url: 'https://commons.wikimedia.org/wiki/File:DSC08449_(Hanley_Railway_Station).jpg',
  },
  commons_railway_signal_potteries_loop_line_dismant: {
    id: 'commons_railway_signal_potteries_loop_line_dismant',
    label:
      'Geograph / Wikimedia Commons — Surviving railway signal heritage feature along the dismantled Potteries Loop Line (Geograph 6876733)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6876733',
    url: 'https://commons.wikimedia.org/wiki/File:Railway_Signal%2C_Potteries_Loop_Line_(Dismantled)_-_geograph.org.uk_-_6876733.jpg',
  },
  commons_hanley_park_boathouse_geograph_5183328: {
    id: 'commons_hanley_park_boathouse_geograph_5183328',
    label:
      'Geograph / Wikimedia Commons — Grade II* Registered Hanley Park boathouse beside the boating lake (Geograph 5183328)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5183328',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park%2C_boathouse_-_geograph.org.uk_-_5183328.jpg',
  },
  commons_hanley_park_pavilion_geograph_5183531: {
    id: 'commons_hanley_park_pavilion_geograph_5183531',
    label:
      'Geograph / Wikimedia Commons — Victorian pavilion in Grade II* Registered Hanley Park (Geograph 5183531)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5183531',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park%2C_pavilion_-_geograph.org.uk_-_5183531.jpg',
  },
  commons_hanley_park_caldon_canal_and_footbridge_ge: {
    id: 'commons_hanley_park_caldon_canal_and_footbridge_ge',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal and ornamental footbridge running through Hanley Park (Geograph 5183357)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5183357',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park%2C_Caldon_Canal_and_footbridge_-_geograph.org.uk_-_5183357.jpg',
  },
  commons_new_footbridge_across_the_caldon_canal_nea: {
    id: 'commons_new_footbridge_across_the_caldon_canal_nea',
    label:
      'Geograph / Wikimedia Commons — Pedestrian footbridge crossing the Caldon Canal near Hanley along the corridor (Geograph 6110295)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110295',
    url: 'https://commons.wikimedia.org/wiki/File:New_footbridge_across_the_Caldon_canal_near_Hanley_-_geograph.org.uk_-_6110295.jpg',
  },
  commons_hanley_park_bridge_over_caldon_canal_geogr: {
    id: 'commons_hanley_park_bridge_over_caldon_canal_geogr',
    label:
      'Geograph / Wikimedia Commons — Historic road and pedestrian bridge carrying Hanley Park across the Caldon Canal (Geograph 5182575)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5182575',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park%2C_bridge_over_Caldon_Canal_-_geograph.org.uk_-_5182575.jpg',
  },
  commons_bridge_over_the_canal_to_the_etruria_indus: {
    id: 'commons_bridge_over_the_canal_to_the_etruria_indus',
    label:
      'Geograph / Wikimedia Commons — Canal footbridge leading to the Etruria Industrial Museum at the Caldon Canal junction (Geograph 1576290)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1576290',
    url: 'https://commons.wikimedia.org/wiki/File:Bridge_over_the_canal_to_the_Etruria_Industrial_Museum_-_geograph.org.uk_-_1576290.jpg',
  },
  commons_brindleystatue: {
    id: 'commons_brindleystatue',
    label:
      'Wikimedia Commons — Statue of canal engineer James Brindley at Etruria beside the Caldon and Trent and Mersey Canal junction',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'File:BrindleyStatue.JPG',
    url: 'https://commons.wikimedia.org/wiki/File:BrindleyStatue.JPG',
  },
  commons_caldon_canal_bridge_no_4_geograph_7788193: {
    id: 'commons_caldon_canal_bridge_no_4_geograph_7788193',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal Bridge No. 4 in Stoke-on-Trent along the western canal corridor (Geograph 7788193)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7788193',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_-_Bridge_No._4_-_geograph.org.uk_-_7788193.jpg',
  },
  commons_caldon_canal_by_stoke_on_trent_college_geo: {
    id: 'commons_caldon_canal_by_stoke_on_trent_college_geo',
    label:
      'Geograph / Wikimedia Commons — Caldon Canal passing Stoke-on-Trent College near Cauldon Place and Hanley Park (Geograph 6385623)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6385623',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_by_Stoke-on-Trent_College_-_geograph.org.uk_-_6385623.jpg',
  },
  commons_caldon_canal_near_joiner_s_square_in_stoke: {
    id: 'commons_caldon_canal_near_joiner_s_square_in_stoke',
    label:
      "Geograph / Wikimedia Commons — Caldon Canal passing Joiner's Square on the approach toward Ivy House and Bucknall (Geograph 6110381)",
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6110381',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Joiner%27s_Square_in_Stoke-on-Trent_-_geograph.org.uk_-_6110381.jpg',
  },
  commons_birches_head_pub: {
    id: 'commons_birches_head_pub',
    label:
      'Wikimedia Commons — The Birches Head public house on the ridge overlooking the Caldon Canal and Bucknall corridor',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'File:Birches Head pub.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Birches_Head_pub.jpg',
  },
  commons_severn_trent_reservoir_at_birches_head_sne: {
    id: 'commons_severn_trent_reservoir_at_birches_head_sne',
    label:
      'Geograph / Wikimedia Commons — Severn Trent water reservoir on the Birches Head ridge above the Bucknall corridor (Geograph 358730)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 358730',
    url: 'https://commons.wikimedia.org/wiki/File:Severn_Trent_Reservoir_at_Birches_Head-Sneyd_Green_-_geograph.org.uk_-_358730.jpg',
  },
  commons_lake_in_central_forest_park_hanley_geograp: {
    id: 'commons_lake_in_central_forest_park_hanley_geograp',
    label:
      'Geograph / Wikimedia Commons — Reclaimed colliery-tip lake in Central Forest Park (former Hanley Deep Pit site) near Birches Head (Geograph 6727643)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6727643',
    url: 'https://commons.wikimedia.org/wiki/File:Lake_in_Central_Forest_Park%2C_Hanley_-_geograph.org.uk_-_6727643.jpg',
  },
  commons_dean_street_bucknall_geograph_3569231: {
    id: 'commons_dean_street_bucknall_geograph_3569231',
    label:
      'Geograph / Wikimedia Commons — Victorian terraced streetscape on Dean Street in Bucknall near Werrington Road (Geograph 3569231)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3569231',
    url: 'https://commons.wikimedia.org/wiki/File:Dean_Street%2C_Bucknall_-_geograph.org.uk_-_3569231.jpg',
  },
  commons_social_club_abbey_hulton_geograph_3568452: {
    id: 'commons_social_club_abbey_hulton_geograph_3568452',
    label:
      'Geograph / Wikimedia Commons — Abbey Hulton Social Club along the Leek Road and Abbey Hulton corridor (Geograph 3568452)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3568452',
    url: 'https://commons.wikimedia.org/wiki/File:Social_club%2C_Abbey_Hulton_-_geograph.org.uk_-_3568452.jpg',
  },
  commons_terraced_housing_on_werrington_road_geogra: {
    id: 'commons_terraced_housing_on_werrington_road_geogra',
    label:
      'Geograph / Wikimedia Commons — Victorian red-brick terraced housing on Werrington Road in Bucknall close to Trent Terrace (Geograph 4533098)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4533098',
    url: 'https://commons.wikimedia.org/wiki/File:Terraced_housing_on_Werrington_Road_-_geograph.org.uk_-_4533098.jpg',
  },
  commons_trent_country_club_near_abbey_hulton_geogr: {
    id: 'commons_trent_country_club_near_abbey_hulton_geogr',
    label:
      'Geograph / Wikimedia Commons — Trent Country Club near Abbey Hulton and the upper River Trent valley (Geograph 3856071)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3856071',
    url: 'https://commons.wikimedia.org/wiki/File:Trent_Country_Club%2C_near_Abbey_Hulton_-_geograph.org.uk_-_3856071.jpg',
  },
  commons_trig_point_at_townsend_near_stoke_on_trent: {
    id: 'commons_trig_point_at_townsend_near_stoke_on_trent',
    label:
      'Geograph / Wikimedia Commons — Ordnance Survey triangulation pillar at Townsend overlooking Bucknall and the Trent valley (Geograph 6326959)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6326959',
    url: 'https://commons.wikimedia.org/wiki/File:Trig_Point_at_Townsend_near_Stoke-on-Trent_-_geograph.org.uk_-_6326959.jpg',
  },
  commons_werrington_road_a52_geograph_4578293: {
    id: 'commons_werrington_road_a52_geograph_4578293',
    label:
      'Geograph / Wikimedia Commons — Werrington Road (A52) running east from Bucknall junction near 962 Leek Road (Geograph 4578293)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578293',
    url: 'https://commons.wikimedia.org/wiki/File:Werrington_Road_(A52)_-_geograph.org.uk_-_4578293.jpg',
  },
  commons_2019_abbey_level_crossing_disused_6080367: {
    id: 'commons_2019_abbey_level_crossing_disused_6080367',
    label:
      'Geograph 6080367 — Disused Abbey Level Crossing on former Biddulph Valley Railway, Abbey Hulton (26 Feb 2019, Brian Deegan)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6080367 (SJ 900 490)',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_Railway_Crossing_-_geograph.org.uk_-_6080367.jpg',
  },
  commons_2024_eastwood_pottery_hanley_7769316: {
    id: 'commons_2024_eastwood_pottery_hanley_7769316',
    label:
      'Geograph 7769316 — Eastwood Pottery (Emma Bridgewater Works), Lichfield Street, Hanley (6 May 2024, Andrew Abbott)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7769316 (SJ 887 469)',
    url: 'https://commons.wikimedia.org/wiki/File:Eastwood_Pottery_-_geograph.org.uk_-_7769316.jpg',
  },
  commons_2019_lichfield_street_bridge_joiners_square_6367629: {
    id: 'commons_2019_lichfield_street_bridge_joiners_square_6367629',
    label:
      'Geograph 6367629 — Lichfield Street Bridge over the Caldon Canal near Joiners Square (12 Sep 2019, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6367629 (SJ 885 467)',
    url: 'https://commons.wikimedia.org/wiki/File:Lichfield_Street_Bridge_near_Joiner%27s_Square,_Stoke-on-Trent_-_geograph.org.uk_-_6367629.jpg',
  },
  commons_2019_factory_bridge_milton_caldon_canal_6372240: {
    id: 'commons_2019_factory_bridge_milton_caldon_canal_6372240',
    label:
      'Geograph 6372240 — Factory Bridge on the Caldon Canal near Milton, Stoke-on-Trent (12 Sep 2019, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372240 (SJ 899 497)',
    url: 'https://commons.wikimedia.org/wiki/File:Factory_Bridge_near_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_6372240.jpg',
  },
  commons_2023_caldon_canal_northwood_7491267: {
    id: 'commons_2023_caldon_canal_northwood_7491267',
    label:
      'Geograph 7491267 — Caldon Canal towpath at Northwood near Bucknall (18 May 2023, Stephen McKay)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7491267 (SJ 895 479)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Northwood_-_geograph.org.uk_-_7491267.jpg',
  },
  // Wave 58 — 8 Pre-1850 Staffordshire County Maps (Public Domain)
  commons_1577_saxton_staffordshire_map: {
    id: 'commons_1577_saxton_staffordshire_map',
    label: 'Christopher Saxton — Staffordia (1577 Elizabethan County Map of Staffordshire)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Christopher Saxton, Staffordia (1577)',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordia_Atlas.jpg',
  },
  commons_1610_speed_staffordshire_map: {
    id: 'commons_1610_speed_staffordshire_map',
    label: 'John Speed — Staffordshire (1610–1616, Theatre of the Empire of Great Britaine)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'John Speed, Staffordshire (1610–1616)',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordshire_-_John_Speed_map_1610.jpg',
  },
  commons_1667_blaeu_staffordshire_map: {
    id: 'commons_1667_blaeu_staffordshire_map',
    label:
      'Joan Blaeu — Staffordiensis Comitatus (1667, Atlas Maior Vol. 5 Map 33, BL 114.h*.5.(33))',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Joan Blaeu, Atlas Maior Vol. 5 Map 33 (1667)',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordiensis_Comitatvs_-_Atlas_Maior,_vol_5,_map_33_-_Joan_Blaeu,_1667_-_BL_114.h(star).5.(33).jpg',
  },
  commons_1695_morden_staffordshire_map: {
    id: 'commons_1695_morden_staffordshire_map',
    label: 'Robert Morden — Staffordshire (1695, Camden’s Britannia)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Robert Morden, Staffordshire (1695)',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordshire-Morden-1695.jpg',
  },
  commons_1760_bowen_staffordshire_map: {
    id: 'commons_1760_bowen_staffordshire_map',
    label:
      'Emanuel Bowen — An Improved Map of the County of Stafford (c.1760, Large English Atlas, BnF btv1b53022952w)',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BnF btv1b53022952w (c.1760)',
    url: 'https://commons.wikimedia.org/wiki/File:An_improved_Map_of_the_county_of_Stafford,_divided_into_its_hundreds..._-_by_Eman_Bowen..._-_btv1b53022952w_(1_of_2).jpg',
  },
  commons_1805_cary_staffordshire_map: {
    id: 'commons_1805_cary_staffordshire_map',
    label: 'John Cary — A Map of Staffordshire from the Best Authorities (1805, HMC01.4717)',
    repository: 'Yale Center for British Art / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'John Cary, Staffordshire (HMC01.4717, 26 Mar 1805)',
    url: 'https://commons.wikimedia.org/wiki/File:A_map_of_Staffordshire_-_from_the_best_authorities_1805_(HMC01.4717).jpg',
  },
  commons_1806_cary_staffordshire_map_bnf: {
    id: 'commons_1806_cary_staffordshire_map_bnf',
    label: 'John Cary — A New Map of Staffordshire Divided into Hundreds (1806, BnF btv1b84431896)',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BnF btv1b84431896 (1806)',
    url: 'https://commons.wikimedia.org/wiki/File:A_new_Map_of_Staffordshire_divided_into_hundreds..._-_by_John_Cary,_1806_-_btv1b84431896.jpg',
  },
  commons_1842_pigot_staffordshire_map: {
    id: 'commons_1842_pigot_staffordshire_map',
    label:
      'Pigot & Co. — Map of Staffordshire (1842, Pocket Topography and Gazetteer of England, p. 2.380)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Pigot & Co. (1842) p. 2.380',
    url: 'https://commons.wikimedia.org/wiki/File:Pigot_and_Co_(1842)_p2.380_-_Map_of_Staffordshire.jpg',
  },
  // Wave 58 — Historic Map NLS overlays, Esri orthographic aerial & EA 1m LiDAR WMS
  pasttrack_28417: {
    id: 'pasttrack_28417',
    label: '1954 — Beverley Drive, Willfield, Bentilee (Past Track 28417)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28417',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28417',
  },
  pasttrack_17638: {
    id: 'pasttrack_17638',
    label: '1968 — Dawlish Drive, Bentilee (Past Track 17638)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17638',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17638',
  },
  pasttrack_39177: {
    id: 'pasttrack_39177',
    label: 'September 1964 — The Thurston Inn, Bentilee, Stoke-on-Trent (Past Track 39177)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39177 (SD1480/200-02)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39177',
  },
  pasttrack_36059: {
    id: 'pasttrack_36059',
    label: "1951–1952 — St. Stephen's Church, Bentilee, Stoke-on-Trent (Past Track 36059)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 36059',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=36059',
  },
  pasttrack_17637: {
    id: 'pasttrack_17637',
    label: "1969 — Richard's Tiles (Past Track 17637)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17637',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17637',
  },
  pasttrack_28415: {
    id: 'pasttrack_28415',
    label: '1954 — Beverley Drive, Bentilee, Stoke-on-Trent (Past Track 28415)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28415',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28415',
  },
  pasttrack_11787: {
    id: 'pasttrack_11787',
    label: '1937 — Marl Hole and Coal Mine, Berry Hill, Stoke-on-Trent (Past Track 11787)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11787',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11787',
  },
  pasttrack_548: {
    id: 'pasttrack_548',
    label: 'March 1926 — Visit by pottery students to Berryhill brickworks (Past Track 548)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 548',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=548',
  },
  pasttrack_38316: {
    id: 'pasttrack_38316',
    label: 'May 1963 — Berry Hill Mines Rescue Station, Hanley (Past Track 38316)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38316 (SD1480/197-15)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38316',
  },
  pasttrack_39159: {
    id: 'pasttrack_39159',
    label: "May 1963 — Slater's Fireclay Pit, Berry Hill, Stoke-on-Trent (Past Track 39159)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39159 (SD1480/197-24)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39159',
  },
  pasttrack_39160: {
    id: 'pasttrack_39160',
    label: "May 1963 — Slater's Brickworks and Sanitary Ware, Stoke-on-Trent (Past Track 39160)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39160 (SD1480/198-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39160',
  },
  pasttrack_39143: {
    id: 'pasttrack_39143',
    label: 'September 1964 — Berryhill Secondary School, Stoke-on-Trent (Past Track 39143)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39143 (SD1480/198-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39143',
  },
  pasttrack_39175: {
    id: 'pasttrack_39175',
    label: 'September 1964 — Lawn Farm, Berry Hill, Stoke-on-Trent (Past Track 39175)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39175 (SD1480/199-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39175',
  },
  pasttrack_10477: {
    id: 'pasttrack_10477',
    label: '1900–1910 — Marl Hole and Coal Tip, Berry Hill, Stoke-on-Trent (Past Track 10477)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 10477',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=10477',
  },
  pasttrack_11242: {
    id: 'pasttrack_11242',
    label: '1900–1910 — Coal Tip and Marl Hole, Berry Hill, Stoke-on-Trent (Past Track 11242)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11242',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11242',
  },
  pasttrack_7089: {
    id: 'pasttrack_7089',
    label: '1950–1960 — Berry Hill Colliery, Fenton (Past Track 7089)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7089',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7089',
  },
  pasttrack_39178: {
    id: 'pasttrack_39178',
    label: 'September 1964 — Tiverton Road, Berry Hill estate, Stoke-on-Trent (Past Track 39178)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39178 (SD1480/200-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39178',
  },
  pasttrack_39176: {
    id: 'pasttrack_39176',
    label: 'September 1964 — Lawn Farm, Berry Hill, Stoke-on-Trent (Past Track 39176)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39176 (SD1480/199-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39176',
  },
  pasttrack_38294: {
    id: 'pasttrack_38294',
    label: "August 1963 — Elijah Cotton's Nelson Pottery, Hanley (Past Track 38294)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38294 (SD1480/166-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38294',
  },
  pasttrack_42602: {
    id: 'pasttrack_42602',
    label:
      '1849 — Stoke upon Trent, Staffordshire: Botteslow, Fenton Vivian and Fenton Culvert township tithe map (Past Track 42602)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 42602',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=42602',
  },
  pasttrack_35709: {
    id: 'pasttrack_35709',
    label: 'August 1963 — The rear of houses on Picton Street, Hanley (Past Track 35709)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35709 (SD1480/181-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35709',
  },
  pasttrack_28419: {
    id: 'pasttrack_28419',
    label: '1954 — Twigg Street, Brookhouse Green, Stoke-on-Trent (Past Track 28419)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28419',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28419',
  },
  pasttrack_9530: {
    id: 'pasttrack_9530',
    label: '1838 — Bucknall Church: sepia drawing (Past Track 9530)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 9530',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=9530',
  },
  pasttrack_42601: {
    id: 'pasttrack_42601',
    label:
      '1845 — Stoke upon Trent, Staffordshire: Bucknall and Bagnall township tithe map (Past Track 42601)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 42601',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=42601',
  },
  pasttrack_7497: {
    id: 'pasttrack_7497',
    label: '1848 — Bucknall Church: sepia drawing (Past Track 7497)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7497',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7497',
  },
  pasttrack_7498: {
    id: 'pasttrack_7498',
    label: '1848 — Font in Bucknall Church: sepia drawing (Past Track 7498)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7498',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7498',
  },
  pasttrack_30214: {
    id: 'pasttrack_30214',
    label: "1860 — St. Mary's Church, Bucknall (Past Track 30214)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 30214',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=30214',
  },
  pasttrack_49878: {
    id: 'pasttrack_49878',
    label: '1850–1860 — Hugh Bourne (Past Track 49878)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49878',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49878',
  },
  pasttrack_35908: {
    id: 'pasttrack_35908',
    label:
      "June 1963 — Jesse Shirley's Bone and Flint Mill, Etruria, Stoke-on-Trent (Past Track 35908)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35908 (SD1480/133-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35908',
  },
  pasttrack_35941: {
    id: 'pasttrack_35941',
    label:
      'June 1963 — Junction of the Caldon and Trent & Mersey Canals at Etruria, Stoke-on-Trent (Past Track 35941)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35941 (SD1480/136-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35941',
  },
  pasttrack_35944: {
    id: 'pasttrack_35944',
    label: 'June 1963 — Trent & Mersey Summit Lock, Etruria. (Past Track 35944)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35944 (SD1480/136-12)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35944',
  },
  pasttrack_32665: {
    id: 'pasttrack_32665',
    label:
      'Summit Lock bridge on Trent & Mersey Canal, Etruria — original c.1930–1931 photograph copied by Bert Bentley in February 1964 (Past Track 32665)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32665 (SD1480/133-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32665',
  },
  pasttrack_35864: {
    id: 'pasttrack_35864',
    label:
      "September 1963 — Mellor's Minerals mill, Etruria Vale, Stoke-on-Trent (Past Track 35864)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35864 (SD1480/130-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35864',
  },
  pasttrack_38505: {
    id: 'pasttrack_38505',
    label: 'September 1963 — Howard Pottery, Norfolk Street, Hanley (Past Track 38505)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38505 (SD1480/179-15)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38505',
  },
  pasttrack_4689: {
    id: 'pasttrack_4689',
    label:
      "May 1984 — Miner's strike demonstration, Central Forest Park, Stoke-on-Trent (Past Track 4689)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 4689',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=4689',
  },
  pasttrack_35063: {
    id: 'pasttrack_35063',
    label: '1978 — Central Forest Park, Hanley, Stoke-on-Trent (Past Track 35063)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35063',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35063',
  },
  pasttrack_4700: {
    id: 'pasttrack_4700',
    label: '1984 — Protest Rally at Central Forest Park, Stoke-on-Trent (Past Track 4700)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 4700',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=4700',
  },
  pasttrack_43854: {
    id: 'pasttrack_43854',
    label: '1930 — Grinding and cementing, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43854)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43854',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43854',
  },
  pasttrack_43855: {
    id: 'pasttrack_43855',
    label: '1930 — Selection, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43855)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43855',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43855',
  },
  pasttrack_43856: {
    id: 'pasttrack_43856',
    label: '1930 — Placing, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43856)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43856',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43856',
  },
  pasttrack_43857: {
    id: 'pasttrack_43857',
    label: '1930 — Placing, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43857)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43857',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43857',
  },
  pasttrack_43858: {
    id: 'pasttrack_43858',
    label: '1930 — Taylor, Tunnicliff and Co Ltd, Hanley (Past Track 43858)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43858',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43858',
  },
  pasttrack_43859: {
    id: 'pasttrack_43859',
    label: '1930 — Glaze spraying, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43859)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43859',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43859',
  },
  pasttrack_43861: {
    id: 'pasttrack_43861',
    label: '1930 — Trimming shop, Taylor Tunnicliff and Co Ltd, Hanley (Past Track 43861)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 43861',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=43861',
  },
  pasttrack_33646: {
    id: 'pasttrack_33646',
    label: '2000 — Johnson Brothers factory, Hanley (Past Track 33646)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33646',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33646',
  },
  pasttrack_35838: {
    id: 'pasttrack_35838',
    label:
      "August 1963 — Howson's Eastwood Sanitary Works, Clifford Street, Hanley (Past Track 35838)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35838 (SD1480/129-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35838',
  },
  pasttrack_35839: {
    id: 'pasttrack_35839',
    label: "August 1963 — Howson's Sanitary Ware works, Clifford Street, Hanley (Past Track 35839)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35839 (SD1480/129-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35839',
  },
  pasttrack_35842: {
    id: 'pasttrack_35842',
    label: 'August 1963 — Ephraim Street, Hanley (Past Track 35842)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35842 (SD1480/130-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35842',
  },
  pasttrack_38329: {
    id: 'pasttrack_38329',
    label: "August 1963 — Johnson's Potteries, Hanley (Past Track 38329)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38329 (SD1480/166-16)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38329',
  },
  pasttrack_38332: {
    id: 'pasttrack_38332',
    label: "August 1963 — Howson's Pottery on the Caldon Canal, Hanley (Past Track 38332)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38332 (SD1480/176-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38332',
  },
  pasttrack_38439: {
    id: 'pasttrack_38439',
    label: "August 1963 — Johnson Brothers' Trent sanitary ware works, Hanley (Past Track 38439)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38439 (SD1480/172-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38439',
  },
  pasttrack_32770: {
    id: 'pasttrack_32770',
    label: "October 1963 — Howson's bottle ovens, Eastwood Works, Hanley (Past Track 32770)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32770 (SD1480/181-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32770',
  },
  pasttrack_38456: {
    id: 'pasttrack_38456',
    label: "October 1963 — H & R Johnson's Eastwood Tile Works, Hanley (Past Track 38456)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38456 (SD1480/172-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38456',
  },
  pasttrack_555: {
    id: 'pasttrack_555',
    label: '1930–1950 — Eastwood Works, Hanley, Stoke-on-Trent (Past Track 555)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 555',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=555',
  },
  pasttrack_11347: {
    id: 'pasttrack_11347',
    label: '1950–1970 — Eastwood Works, Stoke-on-Trent. (Past Track 11347)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 11347',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=11347',
  },
  pasttrack_38669: {
    id: 'pasttrack_38669',
    label: '1964–1965 — Eastwood from Paxton Street, Hanley (Past Track 38669)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38669 (SD1480/176-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38669',
  },
  pasttrack_17665: {
    id: 'pasttrack_17665',
    label: '1967 — Harley Street, Hanley (Past Track 17665)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17665',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17665',
  },
  pasttrack_17676: {
    id: 'pasttrack_17676',
    label:
      'Ogden Street, Hanley looking toward Lichfield Street, dated 1971 from original filename Ogden St 1971 (Past Track 17676)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17676',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17676',
  },
  pasttrack_38506: {
    id: 'pasttrack_38506',
    label: '1965–1968 — Ogden Road, Hanley (Past Track 38506)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38506 (SD1480/179-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38506',
  },
  pasttrack_38755: {
    id: 'pasttrack_38755',
    label: 'March 1965 — J Hewitt Sons works, Fenton. (Past Track 38755)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38755 (SD1480/217-05)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38755',
  },
  pasttrack_39742: {
    id: 'pasttrack_39742',
    label: 'April 1963 — The Royal Cinema, Manor Street, Fenton (Past Track 39742)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39742 (SD1480/213-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39742',
  },
  pasttrack_39858: {
    id: 'pasttrack_39858',
    label: 'April 1963 — Fenton Station (Past Track 39858)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39858 (SD1480/216-01)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39858',
  },
  pasttrack_39221: {
    id: 'pasttrack_39221',
    label: 'March 1965 — City Road and Christchurch Street junction, Fenton (Past Track 39221)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39221 (SD1480/205-12)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39221',
  },
  pasttrack_39226: {
    id: 'pasttrack_39226',
    label: 'March 1965 — City Road, Fenton (Past Track 39226)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39226 (SD1480/205-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39226',
  },
  pasttrack_39230: {
    id: 'pasttrack_39230',
    label: 'March 1965 — City Road from Manor Street, Fenton (Past Track 39230)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39230 (SD1480/205-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39230',
  },
  pasttrack_39233: {
    id: 'pasttrack_39233',
    label: 'March 1965 — City Road, Fenton (Past Track 39233)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39233 (SD1480/205-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39233',
  },
  pasttrack_26616: {
    id: 'pasttrack_26616',
    label: '1986 — Fenton Sixth Form College, Stoke-on-Trent (Past Track 26616)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 26616',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=26616',
  },
  pasttrack_38754: {
    id: 'pasttrack_38754',
    label:
      "December 1962 — St Margaret's Mission Church, Victoria Road, Fenton Low (Past Track 38754)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38754 (SD1480/216-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38754',
  },
  pasttrack_39412: {
    id: 'pasttrack_39412',
    label: "December 1962 — Rubian's Art Pottery, Fenpark Road, Fenton (Past Track 39412)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39412 (SD1480/208-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39412',
  },
  pasttrack_39410: {
    id: 'pasttrack_39410',
    label: 'September 1964 — Fenton Methodist Chapel, Fenpark Road, Fenton (Past Track 39410)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39410 (SD1480/208-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39410',
  },
  pasttrack_39411: {
    id: 'pasttrack_39411',
    label: 'September 1964 — Fenpark Road looking towards Pole Dole, Fenton (Past Track 39411)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39411 (SD1480/208-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39411',
  },
  pasttrack_39475: {
    id: 'pasttrack_39475',
    label: 'September 1964 — Furnace Farm, Fenton Park, Fenton (Past Track 39475)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39475 (SD1480/208-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39475',
  },
  pasttrack_39477: {
    id: 'pasttrack_39477',
    label: 'September 1964 — Park Farm, Fenton Park (Past Track 39477)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39477 (SD1480/209-01)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39477',
  },
  pasttrack_39478: {
    id: 'pasttrack_39478',
    label: 'September 1964 — Park Farm, Fenton Park (Past Track 39478)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39478 (SD1480/209-02)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39478',
  },
  pasttrack_39479: {
    id: 'pasttrack_39479',
    label: 'September 1964 — Fenton Park Road, Fenton (Past Track 39479)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39479 (SD1480/209-05)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39479',
  },
  pasttrack_39482: {
    id: 'pasttrack_39482',
    label: 'September 1964 — Fenton Park, Fenton (Past Track 39482)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39482 (SD1480/209-12)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39482',
  },
  pasttrack_39189: {
    id: 'pasttrack_39189',
    label: '1963–1964 — Fenton Park and Cemetery (Past Track 39189)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39189 (SD1480/204-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39189',
  },
  pasttrack_39476: {
    id: 'pasttrack_39476',
    label: '1964–1966 — Furnace Farm, Fenton Park, Fenton (Past Track 39476)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39476 (SD1480/209-03)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39476',
  },
  pasttrack_39480: {
    id: 'pasttrack_39480',
    label: '1967–1969 — Greenhill Farm, Fenton Park, Fenton (Past Track 39480)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39480 (SD1480/209-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39480',
  },
  pasttrack_39486: {
    id: 'pasttrack_39486',
    label: '1967–1969 — Old colliery tramway route, Fenton Park (Past Track 39486)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39486 (SD1480/209-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39486',
  },
  pasttrack_39488: {
    id: 'pasttrack_39488',
    label: '1968–1969 — Fenton Collieries tramway (Past Track 39488)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39488 (SD1480/209-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39488',
  },
  pasttrack_38748: {
    id: 'pasttrack_38748',
    label: 'September 1964 — Looking out from from Fenton Park (Past Track 38748)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38748 (SD1480/214-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38748',
  },
  pasttrack_39207: {
    id: 'pasttrack_39207',
    label: 'September 1964 — Bassilow House, Fenton (Past Track 39207)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39207 (SD1480/204-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39207',
  },
  pasttrack_39416: {
    id: 'pasttrack_39416',
    label: 'September 1964 — Berry Hill from Fenton Park (Past Track 39416)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39416 (SD1480/208-23)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39416',
  },
  pasttrack_39485: {
    id: 'pasttrack_39485',
    label:
      'September 1964 — Reclaimation and landscaping in the Fenton Park area, Stoke-on-Trent (Past Track 39485)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39485 (SD1480/209-11)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39485',
  },
  pasttrack_39487: {
    id: 'pasttrack_39487',
    label: 'September 1964 — Lawn Colliery, Fenton (Past Track 39487)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39487 (SD1480/209-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39487',
  },
  pasttrack_39484: {
    id: 'pasttrack_39484',
    label: 'September 1964 — Mossfield Colliery dirt tip, Fenton (Past Track 39484)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39484 (SD1480/209-06)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39484',
  },
  pasttrack_39483: {
    id: 'pasttrack_39483',
    label: 'September 1964 — Looking north from Greenhill Farm, Fenton (Past Track 39483)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39483 (SD1480/209-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39483',
  },
  pasttrack_39481: {
    id: 'pasttrack_39481',
    label: 'December 1967 — The view north from Greenhill Farm, Fenton (Past Track 39481)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39481 (SD1480/209-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39481',
  },
  pasttrack_35805: {
    id: 'pasttrack_35805',
    label:
      'August 1963 — Coalbrook Potteries and Washington Potteries, College Road, Shelton (Past Track 35805)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35805 (SD1480/129-19)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35805',
  },
  pasttrack_35806: {
    id: 'pasttrack_35806',
    label: 'August 1963 — Washington Pottery, College Road, Shelton (Past Track 35806)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35806 (SD1480/129-20)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35806',
  },
  pasttrack_35804: {
    id: 'pasttrack_35804',
    label: "September 1963 — Caudwell's Bakery, College Road, Shelton (Past Track 35804)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35804 (SD1480/129-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35804',
  },
  pasttrack_35807: {
    id: 'pasttrack_35807',
    label:
      'September 1963 — Stoke on Trent College, College Road, Stoke-on-Trent (Past Track 35807)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35807 (SD1480/129-22)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35807',
  },
  pasttrack_39712: {
    id: 'pasttrack_39712',
    label: '1945 — Sun Street Greyhound Stadium, Hanley (Past Track 39712)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 39712',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=39712',
  },
  pasttrack_50024: {
    id: 'pasttrack_50024',
    label: 'January 2024 — Hanley Greyhound Stadium entrance, Hanley (Past Track 50024)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 50024',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=50024',
  },
  pasttrack_35846: {
    id: 'pasttrack_35846',
    label: 'September 1963 — Sun Street Greyhound Stadium, Hanley (Past Track 35846)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35846 (SD1480/132-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35846',
  },
  pasttrack_38725: {
    id: 'pasttrack_38725',
    label: 'September 1963 — Hanley Greyhound Stadium entrance, Hanley (Past Track 38725)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38725 (SD1480/181-24)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38725',
  },
  pasttrack_38453: {
    id: 'pasttrack_38453',
    label: 'August 1963 — Paper mills and pottery, Commercial Road, Hanley (Past Track 38453)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38453 (SD1480/171-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38453',
  },
  pasttrack_38502: {
    id: 'pasttrack_38502',
    label: "August 1963 — J & G Meakin's Eagle Pottery, Hanley (Past Track 38502)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38502 (SD1480/178-04)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38502',
  },
  pasttrack_38601: {
    id: 'pasttrack_38601',
    label: 'May 1963 — Harrison & Sons mill, Lichfield Street, Hanley (Past Track 38601)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38601 (SD1480/176-08)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38601',
  },
  pasttrack_28160: {
    id: 'pasttrack_28160',
    label: "1857 — St. Philip and St. James' Church, Milton (Past Track 28160)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28160',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28160',
  },
  pasttrack_33172: {
    id: 'pasttrack_33172',
    label: 'June 1964 — Leek New Road at Daisy Bank Bridge, Stoke-on-Trent (Past Track 33172)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33172 (SD1480/032-18)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33172',
  },
  pasttrack_30237: {
    id: 'pasttrack_30237',
    label: '1860 — Holy Trinity Church, Northwood (Past Track 30237)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 30237',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=30237',
  },
  pasttrack_38281: {
    id: 'pasttrack_38281',
    label: 'October 1963 — Avoca Street, Hanley (Past Track 38281)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38281 (SD1480/164-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38281',
  },
  pasttrack_38291: {
    id: 'pasttrack_38291',
    label: 'October 1962 — The demolition of Hanley High School. (Past Track 38291)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38291 (SD1480/165-21)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38291',
  },
  pasttrack_17663: {
    id: 'pasttrack_17663',
    label: '1968 — Hanley Deep Pit (Past Track 17663)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 17663',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=17663',
  },
  pasttrack_32784: {
    id: 'pasttrack_32784',
    label: 'October 1963 — Deep Pit Colliery, Hanley (Past Track 32784)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32784 (SD1480/184-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32784',
  },
  pasttrack_38306: {
    id: 'pasttrack_38306',
    label: 'October 1963 — Hanley Deep Pit Colliery (Past Track 38306)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38306 (SD1480/184-09)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38306',
  },
  pasttrack_7090: {
    id: 'pasttrack_7090',
    label:
      'Hanley Deep Pit (Shelton Iron, Steel & Coal Co. Ltd.), pre-1962 active colliery view before closure (Past Track 7090)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7090',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7090',
  },
  pasttrack_32786: {
    id: 'pasttrack_32786',
    label: "October 1963 — J H Weatherby's Falcon Pottery, Hanley (Past Track 32786)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32786 (SD1480/184-14)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32786',
  },
  pasttrack_38307: {
    id: 'pasttrack_38307',
    label: 'October 1963 — H & E Smith, Britannia Works, Hanley (Past Track 38307)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38307 (SD1480/184-05)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38307',
  },
  pasttrack_38308: {
    id: 'pasttrack_38308',
    label: 'October 1963 — Old Town Road and Deep Pit Colliery, Hanley (Past Track 38308)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38308 (SD1480/184-07)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38308',
  },
  pasttrack_32785: {
    id: 'pasttrack_32785',
    label: 'October 1963 — Weatherby & Sons, Town Road, Hanley (Past Track 32785)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32785 (SD1480/184-13)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32785',
  },
  pasttrack_38765: {
    id: 'pasttrack_38765',
    label: 'October 1963 — Deep Pit Colliery from Town Road, Hanley (Past Track 38765)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38765 (SD1480/184-10)',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38765',
  },
  pasttrack_16028: {
    id: 'pasttrack_16028',
    label: '1975–1976 — J.K. Weatherby & Sons Ltd. (Past Track 16028)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16028',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16028',
  },
  pasttrack_48786: {
    id: 'pasttrack_48786',
    label: 'September 1963 — North Staffordshire Lines timetable (Past Track 48786)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 48786',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=48786',
  },
  pasttrack_12087: {
    id: 'pasttrack_12087',
    label:
      'Ubberley Hall, Stoke-on-Trent — photograph by William Blake (c.1900–1940) of an 1861 pencil sketch (Past Track 12087)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 12087',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=12087',
  },
  pasttrack_28416: {
    id: 'pasttrack_28416',
    label: '1954 — Ubberley Road, Bentilee, Stoke-on-Trent (Past Track 28416)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28416',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28416',
  },
  pasttrack_28418: {
    id: 'pasttrack_28418',
    label: '1954 — Ubberley Road, Bentilee, Stoke-on-Trent (Past Track 28418)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 28418',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=28418',
  },
  crt_d0901_16: {
    id: 'crt_d0901_16',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1942) — Canal & River Trust archive plan D0901.16 (MAPSPLANSONE979)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.16 (MAPSPLANSONE979)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE979',
  },
  crt_d0901_14: {
    id: 'crt_d0901_14',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1943) — Canal & River Trust archive plan D0901.14 (MAPSPLANSONE977)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.14 (MAPSPLANSONE977)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE977',
  },
  crt_d0901_12: {
    id: 'crt_d0901_12',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1944) — Canal & River Trust archive plan D0901.12 (MAPSPLANSONE975)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.12 (MAPSPLANSONE975)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE975',
  },
  crt_d0901_10: {
    id: 'crt_d0901_10',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1945) — Canal & River Trust archive plan D0901.10 (MAPSPLANSONE973)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.10 (MAPSPLANSONE973)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE973',
  },
  crt_d0901_08: {
    id: 'crt_d0901_08',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1946) — Canal & River Trust archive plan D0901.08 (MAPSPLANSONE971)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.08 (MAPSPLANSONE971)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE971',
  },
  crt_d0901_06: {
    id: 'crt_d0901_06',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1947) — Canal & River Trust archive plan D0901.06 (MAPSPLANSONE969)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.06 (MAPSPLANSONE969)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE969',
  },
  crt_d0901_04: {
    id: 'crt_d0901_04',
    label:
      'Caldon Canal Plan No. 2 mining subsidence survey (1948) — Canal & River Trust archive plan D0901.04 (MAPSPLANSONE967)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.04 (MAPSPLANSONE967)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE967',
  },
  crt_d0901_17: {
    id: 'crt_d0901_17',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1941) — Canal & River Trust archive plan D0901.17 (MAPSPLANSONE980)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.17 (MAPSPLANSONE980)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE980',
  },
  crt_d0901_15: {
    id: 'crt_d0901_15',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1942) — Canal & River Trust archive plan D0901.15 (MAPSPLANSONE978)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.15 (MAPSPLANSONE978)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE978',
  },
  crt_d0901_13: {
    id: 'crt_d0901_13',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1943) — Canal & River Trust archive plan D0901.13 (MAPSPLANSONE976)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.13 (MAPSPLANSONE976)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE976',
  },
  crt_d0901_11: {
    id: 'crt_d0901_11',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1944) — Canal & River Trust archive plan D0901.11 (MAPSPLANSONE974)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.11 (MAPSPLANSONE974)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE974',
  },
  crt_d0901_09: {
    id: 'crt_d0901_09',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1945) — Canal & River Trust archive plan D0901.09 (MAPSPLANSONE972)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.09 (MAPSPLANSONE972)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE972',
  },
  crt_d0901_07: {
    id: 'crt_d0901_07',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1946) — Canal & River Trust archive plan D0901.07 (MAPSPLANSONE970)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.07 (MAPSPLANSONE970)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE970',
  },
  crt_d0901_05: {
    id: 'crt_d0901_05',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1947) — Canal & River Trust archive plan D0901.05 (MAPSPLANSONE968)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.05 (MAPSPLANSONE968)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE968',
  },
  crt_d0901_03: {
    id: 'crt_d0901_03',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1948) — Canal & River Trust archive plan D0901.03 (MAPSPLANSONE966)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.03 (MAPSPLANSONE966)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE966',
  },
  crt_d0901_01: {
    id: 'crt_d0901_01',
    label:
      'Main Canal Grange & Etruria Plan No. 1 mining subsidence survey (1949) — Canal & River Trust archive plan D0901.01 (MAPSPLANSONE964)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0901.01 (MAPSPLANSONE964)',
    url: 'https://collections.canalrivertrust.org.uk/MAPSPLANSONE964',
  },
  crt_bw167_17_2_22: {
    id: 'crt_bw167_17_2_22',
    label: 'Caldon Canal Engineering Survey Report (c.1963) (BW167/17/2/22)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW167/17/2/22',
    url: 'https://collections.canalrivertrust.org.uk/bw167.17.2.22',
  },
  crt_bw200_1_99_28: {
    id: 'crt_bw200_1_99_28',
    label: 'Narrowboats Dorset & Empress at Etruria bottle kilns (BW200/1/99/28)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/99/28',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.99.28',
  },
  crt_bw200_1_99_27: {
    id: 'crt_bw200_1_99_27',
    label:
      'Whitsun 1956 narrowboat unloading clay at Etruria staircase locks 1 & 2 (BW200/1/99/27)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/99/27',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.99.27',
  },
  crt_bw197_2_11_13: {
    id: 'crt_bw197_2_11_13',
    label: 'Herbert Dunkley slides: Etruria summit lock canopy (August 1959) (BW197/2/11/13)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/13',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.13',
  },
  crt_bw197_2_21_37: {
    id: 'crt_bw197_2_21_37',
    label: 'Herbert Dunkley slides: Etruria & Middleport (1980) (BW197/2/21/37)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/21/37',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.21.37',
  },
  crt_bw192_3_2_1_30_64: {
    id: 'crt_bw192_3_2_1_30_64',
    label: 'Canal diversion & concrete bridge at Liverpool Road, Stoke (1976) (BW192/3/2/1/30/64)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/64',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.64',
  },
  crt_bw192_3_2_1_30_60: {
    id: 'crt_bw192_3_2_1_30_60',
    label: 'Lock 38 & Bridge 115, Stoke-on-Trent (c.1900) (BW192/3/2/1/30/60)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/60',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.60',
  },
  commons_1970_hhhs_literature_club: {
    id: 'commons_1970_hhhs_literature_club',
    label:
      'Hanley High School Literature Club group photograph, 1970 (Bucknall / Chell corridor school history)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons: File HHHS School Literature Club 1970',
    url: 'https://commons.wikimedia.org/wiki/File:File_HHHS_School_Literature_Club_1970.jpg',
  },
  commons_1970_hhhs_staff: {
    id: 'commons_1970_hhhs_staff',
    label:
      'Hanley High School teaching staff group photograph, 1970 (Bucknall / Hanley corridor school history)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons: File HHHS Staff 1970.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:File_HHHS_Staff_1970.jpg',
  },
  commons_1979_stoniers_bus_bentilee_7449819: {
    id: 'commons_1979_stoniers_bus_bentilee_7449819',
    label:
      'Stoniers bus operating on the Bentilee estate immediately south-east of Bucknall, July 1979 (Geograph 7449819)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7449819',
    url: 'https://commons.wikimedia.org/wiki/File:Stoniers_bus_in_Bentilee_estate_%E2%80%93_1979_-_geograph.org.uk_-_7449819.jpg',
  },
  commons_2015_stanley_pool_tunnel_1840_4383673: {
    id: 'commons_2015_stanley_pool_tunnel_1840_4383673',
    label:
      'Stanley Pool 1840 masonry feeder tunnel supplying water to the Caldon Canal, 4 March 2015 (Geograph 4383673)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4383673',
    url: 'https://commons.wikimedia.org/wiki/File:Stanley_Pool_(Tunnel_1840)_-_geograph.org.uk_-_4383673.jpg',
  },
  commons_2020_stanley_dam_overflow_6414498: {
    id: 'commons_2020_stanley_dam_overflow_6414498',
    label:
      'Overflow weir and Stanley Dam in spate at Stanley Reservoir, Caldon Canal feeder system, 14 March 2020 (Geograph 6414498)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6414498',
    url: 'https://commons.wikimedia.org/wiki/File:Overflow_and_Stanley_Dam_(overflowing)_-_geograph.org.uk_-_6414498.jpg',
  },
  commons_2020_stanley_pool_6414494: {
    id: 'commons_2020_stanley_pool_6414494',
    label:
      'Stanley Pool (Stanley Reservoir), Staffordshire Moorlands feeder reservoir for the Caldon Canal, 14 March 2020 (Geograph 6414494)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6414494',
    url: 'https://commons.wikimedia.org/wiki/File:Stanley_Pool_-_geograph.org.uk_-_6414494.jpg',
  },
  commons_2017_red_lion_bucknall_5441386: {
    id: 'commons_2017_red_lion_bucknall_5441386',
    label: 'The Red Lion public house in Bucknall village, 19 June 2017 (Geograph 5441386)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5441386',
    url: 'https://commons.wikimedia.org/wiki/File:The_Red_Lion,_Bucknall_-_geograph.org.uk_-_5441386.jpg',
  },
  commons_2017_ruxley_road_bucknall_attictapestry: {
    id: 'commons_2017_ruxley_road_bucknall_attictapestry',
    label:
      'Ruxley Road, Bucknall village streetscape, 19 June 2017 (Wikimedia Commons / AtticTapestry)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons: Ruxley Road, Bucknall.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Ruxley_Road,_Bucknall.jpg',
  },
  commons_2022_st_bartholomew_norton_7375703: {
    id: 'commons_2022_st_bartholomew_norton_7375703',
    label:
      'Grade II Church of St Bartholomew, Norton-in-the-Moors (NHLE 1195835), 23 April 2022 (Geograph 7375703)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7375703',
    url: 'https://commons.wikimedia.org/wiki/File:Norton_in_the_Moors,_St_Bartholomew_(geograph_7375703).jpg',
  },
  commons_2006_st_bartholomew_norton_488691: {
    id: 'commons_2006_st_bartholomew_norton_488691',
    label:
      'St Bartholomew’s Parish Church, Norton-in-the-Moors (NHLE 1195835), 1 July 2006 (Geograph 488691)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 488691',
    url: 'https://commons.wikimedia.org/wiki/File:St_Bartholomew%27s_Church_-_geograph.org.uk_-_488691.jpg',
  },
  commons_2010_leek_new_road_sneyd_green_2034183: {
    id: 'commons_2010_leek_new_road_sneyd_green_2034183',
    label:
      'Leek New Road (A53) through Sneyd Green on the northern corridor, 25 August 2010 (Geograph 2034183)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2034183',
    url: 'https://commons.wikimedia.org/wiki/File:Leek_New_Road,_Sneyd_Green_-_geograph.org.uk_-_2034183.jpg',
  },
  commons_2013_hanley_road_sneyd_green_3579411: {
    id: 'commons_2013_hanley_road_sneyd_green_3579411',
    label:
      'Hanley Road, Sneyd Green on the northern corridor approach, 1 August 2013 (Geograph 3579411)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3579411',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Road,_Sneyd_Green_-_geograph.org.uk_-_3579411.jpg',
  },
  commons_2013_sneyd_arms_sneyd_green_3579375: {
    id: 'commons_2013_sneyd_arms_sneyd_green_3579375',
    label: 'The Sneyd Arms public house in Sneyd Green, 1 August 2013 (Geograph 3579375)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3579375',
    url: 'https://commons.wikimedia.org/wiki/File:The_Sneyd_Arms_-_geograph.org.uk_-_3579375.jpg',
  },
  pasttrack_21370: {
    id: 'pasttrack_21370',
    label:
      '2 April 1871 — Extract from the Census Return for Bucknall 1871 (Bucknall, Past Track 21370)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21370',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21370',
  },
  pasttrack_12888: {
    id: 'pasttrack_12888',
    label:
      '2 April 1871 — Extract from the Census Return for Abbey Hulton 1871 (Abbey Hulton, Past Track 12888)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 12888',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=12888',
  },
  pasttrack_21473: {
    id: 'pasttrack_21473',
    label:
      '2 April 1871 — Extract from the census return for Milton, 1871 (Milton, Past Track 21473)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21473',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21473',
  },
  pasttrack_16823: {
    id: 'pasttrack_16823',
    label:
      '2 March 1790 — Who should pay for repairs to the Leek Road? A document from the Enoch Wood Scrapbook (Leek Road Corridor, Past Track 16823)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 16823',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=16823',
  },
  pasttrack_15943: {
    id: 'pasttrack_15943',
    label:
      '1 July 1796 — An Address to the Public in Answer to the Case of the Trent and Mersey Canal Company - Pamphlet from the Enoch Wood scrapbook (Caldon Canal, Past Track 15943)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 15943',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=15943',
  },
  pasttrack_10809: {
    id: 'pasttrack_10809',
    label: '1910–1920 — Charles Lynam (Hulton Abbey, Past Track 10809)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 10809',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=10809',
  },
  pasttrack_6632: {
    id: 'pasttrack_6632',
    label: '1929–1930 — George Barber, Mayor of Stoke-on-Trent (Milton, Past Track 6632)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 6632',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=6632',
  },
  pasttrack_21969: {
    id: 'pasttrack_21969',
    label: '1950–1959 — Millfield Junction, Longton (Bucknall / Mineral Branch, Past Track 21969)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21969',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21969',
  },
  pasttrack_21970: {
    id: 'pasttrack_21970',
    label: '1950–1959 — Millfield Junction, Longton (Bucknall / Mineral Branch, Past Track 21970)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21970',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21970',
  },
  pasttrack_38658: {
    id: 'pasttrack_38658',
    label:
      'Parkhall Colliery — captured February 1963 by Bert Bentley (distinguishing the 1963 survey date from the 1860–1962 colliery working dates) (Past Track 38658)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38658',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38658',
  },
  pasttrack_33075: {
    id: 'pasttrack_33075',
    label:
      'June 1965 — View from Carmount Head, near Bagnall, Stoke-on-Trent (Carmountside, Past Track 33075)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33075',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33075',
  },
  pasttrack_33218: {
    id: 'pasttrack_33218',
    label:
      'August 1965 — Greenway Hall and farm buildings, Stoke-on-Trent (Abbey Hulton / Hulton Abbey, Past Track 33218)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33218',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33218',
  },
  pasttrack_33387: {
    id: 'pasttrack_33387',
    label:
      'June 1964 — Brocklehurst Way, Sneyd Green, Stoke-on-Trent (Milton / Sneyd Green, Past Track 33387)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33387',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33387',
  },
  pasttrack_33388: {
    id: 'pasttrack_33388',
    label:
      'June 1964 — Two spoil tips from Sneyd Green, Stoke-on-Trent (Milton / Sneyd Green, Past Track 33388)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33388',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33388',
  },
  pasttrack_33442: {
    id: 'pasttrack_33442',
    label:
      'Holden Lane High School, Sneyd Green, Stoke-on-Trent — captured June 1964 by Bert Bentley (distinguishing the 1964 survey date from the 1963 school opening date) (Past Track 33442)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33442',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33442',
  },
  pasttrack_33584: {
    id: 'pasttrack_33584',
    label: 'August 1965 — Recycling shraff, Stoke-on-Trent (Milton, Past Track 33584)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33584',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33584',
  },
  pasttrack_38507: {
    id: 'pasttrack_38507',
    label:
      'Old Fire Station, Hanley — captured October 1963 by Bert Bentley (distinguishing the 1963 survey date from the 1921 fire station and 1880s Webberleys building dates) (Past Track 38507)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38507',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38507',
  },
  pasttrack_35799: {
    id: 'pasttrack_35799',
    label:
      'Bedford Pottery Works, Shelton — captured c. 1967–1969 by Bert Bentley (distinguishing the 1960s survey date from the 1866 pottery works and 1843 chapel construction dates) (Past Track 35799)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35799',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35799',
  },
  pasttrack_35802: {
    id: 'pasttrack_35802',
    label:
      "W.Podmore & Sons, Potters' Millers, Shelton — captured September 1963 by Bert Bentley (distinguishing the 1963 survey date from the 1919 mill and 1950s facade construction dates) (Past Track 35802)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35802',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35802',
  },
  pasttrack_35783: {
    id: 'pasttrack_35783',
    label:
      "October 1963 — Howlett's Fireclay pit, Cobridge (Northwood / Hanley Deep Pit, Past Track 35783)",
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35783',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35783',
  },
  pasttrack_49087: {
    id: 'pasttrack_49087',
    label:
      '1965–1968 — Shelton Bar and Hanley, Stoke-on-Trent (Northwood / Hanley Deep Pit, Past Track 49087)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49087',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49087',
  },
  pasttrack_49090: {
    id: 'pasttrack_49090',
    label:
      '1965–1968 — Shelton Bar and Hanley, Stoke-on-Trent (Northwood / Hanley Deep Pit, Past Track 49090)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49090',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49090',
  },
  pasttrack_49095: {
    id: 'pasttrack_49095',
    label:
      '1965–1968 — Shelton Bar and Hanley, Stoke-on-Trent (Northwood / Hanley Deep Pit, Past Track 49095)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 49095',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=49095',
  },
  geograph_3690: {
    id: 'geograph_3690',
    label: 'SJ9046 : Berry Hill (13 July 2004, Berry Hill (SJ9046)) — Geograph 3690',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3690',
    url: 'https://www.geograph.org.uk/photo/3690',
  },
  geograph_327425: {
    id: 'geograph_327425',
    label: 'SJ9046 : Breaking the Mould (17 January 2006, Berry Hill (SJ9046)) — Geograph 327425',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 327425',
    url: 'https://www.geograph.org.uk/photo/327425',
  },
  geograph_591183: {
    id: 'geograph_591183',
    label:
      'SJ9048 : Caldon Canal, Abbey Hulton, Staffordshire (16 October 2007, Abbey Hulton Caldon Canal (SJ9048)) — Geograph 591183',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 591183',
    url: 'https://www.geograph.org.uk/photo/591183',
  },
  geograph_598136: {
    id: 'geograph_598136',
    label:
      'SJ8947 : Caldon Canal, Hanley, Staffordshire (16 October 2007, Hanley / Ivy House Caldon Canal (SJ8947)) — Geograph 598136',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 598136',
    url: 'https://www.geograph.org.uk/photo/598136',
  },
  geograph_598133: {
    id: 'geograph_598133',
    label:
      'SJ8947 : Industrial Buildings, Caldon Canal, Hanley, Staffordshire (16 October 2007, Hanley / Ivy House (SJ8947)) — Geograph 598133',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 598133',
    url: 'https://www.geograph.org.uk/photo/598133',
  },
  geograph_341304: {
    id: 'geograph_341304',
    label:
      'SJ9050 : Cottages, Milton (15 February 2007, Milton Cottages (SJ9050)) — Geograph 341304',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 341304',
    url: 'https://www.geograph.org.uk/photo/341304',
  },
  geograph_341307: {
    id: 'geograph_341307',
    label:
      'SJ9050 : Frontage of Baptist Church, Milton (15 February 2007, Milton Baptist Church (SJ9050)) — Geograph 341307',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 341307',
    url: 'https://www.geograph.org.uk/photo/341307',
  },
  geograph_339288: {
    id: 'geograph_339288',
    label:
      'SJ9050 : Millrise Road, Milton (15 February 2007, Milton Millrise Road (SJ9050)) — Geograph 339288',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339288',
    url: 'https://www.geograph.org.uk/photo/339288',
  },
  geograph_361767: {
    id: 'geograph_361767',
    label:
      'SJ9149 : Woodhead Farm (8 March 2007, Abbey Hulton Woodhead Farm (SJ9149)) — Geograph 361767',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 361767',
    url: 'https://www.geograph.org.uk/photo/361767',
  },
  geograph_6088572: {
    id: 'geograph_6088572',
    label:
      'SJ8947 : Ivy House Lift Bridge near Hanley, Stoke-on-Trent (1 September 2009, Ivy House Lift Bridge (SJ8947)) — Geograph 6088572',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6088572',
    url: 'https://www.geograph.org.uk/photo/6088572',
  },
  geograph_6088563: {
    id: 'geograph_6088563',
    label:
      'SJ8947 : Ivy House Lift Bridge near Hanley, Stoke-on-Trent (1 September 2009, Ivy House Lift Bridge (SJ8947)) — Geograph 6088563',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6088563',
    url: 'https://www.geograph.org.uk/photo/6088563',
  },
  geograph_1421605: {
    id: 'geograph_1421605',
    label:
      'SJ9048 : Railway Bridge over the Caldon Canal (25 July 2009, Bucknall / Abbey Hulton (SJ9048)) — Geograph 1421605',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1421605',
    url: 'https://www.geograph.org.uk/photo/1421605',
  },
  geograph_1479086: {
    id: 'geograph_1479086',
    label:
      'SJ8948 : The Caldon Canal at Northwood, Stoke-on-Trent (1 September 2009, Northwood Caldon Canal (SJ8948)) — Geograph 1479086',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1479086',
    url: 'https://www.geograph.org.uk/photo/1479086',
  },
  geograph_1479094: {
    id: 'geograph_1479094',
    label:
      'SJ8948 : The Caldon Canal near Northwood, Stoke-on-Trent (1 September 2009, Northwood Caldon Canal (SJ8948)) — Geograph 1479094',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1479094',
    url: 'https://www.geograph.org.uk/photo/1479094',
  },
  geograph_1486782: {
    id: 'geograph_1486782',
    label:
      'SJ9050 : The Millrace (12 September 2009, Milton The Millrace (SJ9050)) — Geograph 1486782',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1486782',
    url: 'https://www.geograph.org.uk/photo/1486782',
  },
  geograph_1498007: {
    id: 'geograph_1498007',
    label:
      'SJ9050 : Weir on the River Trent (20 September 2009, Milton Weir on River Trent (SJ9050)) — Geograph 1498007',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1498007',
    url: 'https://www.geograph.org.uk/photo/1498007',
  },
  geograph_1500024: {
    id: 'geograph_1500024',
    label:
      'SJ9050 : River Trent downstream of Milton (20 September 2009, Milton River Trent downstream (SJ9050)) — Geograph 1500024',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1500024',
    url: 'https://www.geograph.org.uk/photo/1500024',
  },
  geograph_6108655: {
    id: 'geograph_6108655',
    label:
      'SJ9050 : The Foxley near Milton in Stoke-on-Trent (4 September 2009, Milton The Foxley (SJ9050)) — Geograph 6108655',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108655',
    url: 'https://www.geograph.org.uk/photo/6108655',
  },
  geograph_6108641: {
    id: 'geograph_6108641',
    label:
      'SJ9050 : Caldon Canal near Milton, Stoke-on-Trent (4 September 2009, Milton Caldon Canal (SJ9050)) — Geograph 6108641',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108641',
    url: 'https://www.geograph.org.uk/photo/6108641',
  },
  geograph_2483646: {
    id: 'geograph_2483646',
    label:
      'SJ9048 : Caldon Canal north of Bucknall, Stoke-on-Trent (27 May 2011, Bucknall Caldon Canal (SJ9048)) — Geograph 2483646',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2483646',
    url: 'https://www.geograph.org.uk/photo/2483646',
  },
  geograph_2488493: {
    id: 'geograph_2488493',
    label:
      'SJ9050 : Disused railway near Milton, Stoke-on-Trent (27 May 2011, Milton Disused Railway (SJ9050)) — Geograph 2488493',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2488493',
    url: 'https://www.geograph.org.uk/photo/2488493',
  },
  geograph_2488515: {
    id: 'geograph_2488515',
    label:
      'SJ9050 : Disused railway and canal near Milton, Stoke-on-Trent (27 May 2011, Milton Disused Railway & Canal (SJ9050)) — Geograph 2488515',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2488515',
    url: 'https://www.geograph.org.uk/photo/2488515',
  },
  geograph_2487965: {
    id: 'geograph_2487965',
    label:
      'SJ9050 : Downfield Bridge at Milton, Stoke-on-Trent (27 May 2011, Milton Downfield Bridge (SJ9050)) — Geograph 2487965',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2487965',
    url: 'https://www.geograph.org.uk/photo/2487965',
  },
  geograph_2487288: {
    id: 'geograph_2487288',
    label:
      'SJ9050 : Milton Bridge near Stoke-on-Trent (27 May 2011, Milton Bridge (SJ9050)) — Geograph 2487288',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2487288',
    url: 'https://www.geograph.org.uk/photo/2487288',
  },
  geograph_2485899: {
    id: 'geograph_2485899',
    label:
      'SJ9049 : Bridge No 15 south of Milton, Stoke-on-Trent (27 May 2011, Abbey Hulton / Milton Bridge No 15 (SJ9049)) — Geograph 2485899',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2485899',
    url: 'https://www.geograph.org.uk/photo/2485899',
  },
  geograph_2629454: {
    id: 'geograph_2629454',
    label: 'SJ8947 : Ivy House Mill (1 October 2011, Ivy House Mill (SJ8947)) — Geograph 2629454',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2629454',
    url: 'https://www.geograph.org.uk/photo/2629454',
  },
  geograph_2482221: {
    id: 'geograph_2482221',
    label:
      'SJ8947 : Old factory buildings near Hanley, Stoke-on-Trent (27 May 2011, Hanley / Ivy House (SJ8947)) — Geograph 2482221',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2482221',
    url: 'https://www.geograph.org.uk/photo/2482221',
  },
  commons_2000_old_milepost_a5009: {
    id: 'commons_2000_old_milepost_a5009',
    label:
      'Old Milepost by the A5009, Leek Road, Stoke on Trent Parish (geograph 6044141) (1 January 2000, Abbey Hulton / Leek Road (SJ9048))',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6044141',
    url: 'https://commons.wikimedia.org/wiki/File:Old_Milepost_by_the_A5009,_Leek_Road,_Stoke_on_Trent_Parish_(geograph_6044141).jpg',
  },
  commons_2004_demolishing_johnson_brothers_potte: {
    id: 'commons_2004_demolishing_johnson_brothers_potte',
    label:
      'Demolishing Johnson Brothers Pottery - geograph.org.uk - 330942 (June 2004, Hanley / Northwood Eastwood (SJ8947))',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 330942',
    url: 'https://commons.wikimedia.org/wiki/File:Demolishing_Johnson_Brothers_Pottery_-_geograph.org.uk_-_330942.jpg',
  },
  commons_2017_st_marys_church_bucknall_2: {
    id: 'commons_2017_st_marys_church_bucknall_2',
    label: "St Mary's Church, Bucknall 2 (19 June 2017, Bucknall St Mary's Church (SJ9047))",
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: "Commons St Mary's Church, Bucknall 2.jpg",
    url: 'https://commons.wikimedia.org/wiki/File:St_Mary%27s_Church,_Bucknall_2.jpg',
  },
  commons_2006_milton_baptist_church: {
    id: 'commons_2006_milton_baptist_church',
    label: 'Milton baptist church (20 May 2006, Milton Baptist Church (SJ9050))',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Milton baptist church.JPG',
    url: 'https://commons.wikimedia.org/wiki/File:Milton_baptist_church.JPG',
  },
  commons_2017_millrise_road_milton: {
    id: 'commons_2017_millrise_road_milton',
    label: 'Millrise Road, Milton (25 May 2017, Milton Millrise Road (SJ9050))',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Millrise Road, Milton.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Millrise_Road,_Milton.jpg',
  },
  commons_2018_lawn_farm_moated_site: {
    id: 'commons_2018_lawn_farm_moated_site',
    label:
      'Lawn Farm Moated Site, Berryhill Fields (geograph 5770179) (25 April 2018, Berry Hill Lawn Farm Moated Site (SJ9046))',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5770179',
    url: 'https://commons.wikimedia.org/wiki/File:Lawn_Farm_Moated_Site,_Berryhill_Fields_(geograph_5770179).jpg',
  },
  crt_20022_0745: {
    id: 'crt_20022_0745',
    label: 'Horse Drawn Narrow Boat (c.1960, Caldon Canal / Stoke-on-Trent) (20022.0745)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '20022.0745',
    url: 'https://collections.canalrivertrust.org.uk/20022.0745',
  },
  crt_992_0752: {
    id: 'crt_992_0752',
    label:
      'Caldon Canal Uttoxeter Branch unpowered narrow boat at Cheddleton (c.1911, Hazlehurst / Cheddleton) (992.0752)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '992.0752',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE15042',
  },
  crt_992_0753: {
    id: 'crt_992_0753',
    label:
      'Caldon Canal Uttoxeter Branch Paper Mill at Cheddleton (Undated, Hazlehurst / Cheddleton) (992.0753)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '992.0753',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE15041',
  },
  crt_992_0754: {
    id: 'crt_992_0754',
    label:
      'Caldon Canal Uttoxeter Branch unpowered narrow boat at Churnet Valley Consall (Undated, Caldon Canal / Stoke-on-Trent) (992.0754)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '992.0754',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE15040',
  },
  crt_d5528: {
    id: 'crt_d5528',
    label: 'Caldon Canal main line/ being loaded at Froghall Wharf (1905, Froghall) (D5528)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D5528',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE9940',
  },
  crt_d5529: {
    id: 'crt_d5529',
    label: 'Caldon Canal main line/ Froghall Wharf (1905, Froghall) (D5529)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D5529',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE9939',
  },
  crt_r0390: {
    id: 'crt_r0390',
    label: 'Caldon Canal/ Froghall/ limestone transhipped (Undated, Froghall) (R0390)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0390',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2657',
  },
  crt_r0391: {
    id: 'crt_r0391',
    label: 'Caldon Canal/ launch (Undated, Caldon Canal / Stoke-on-Trent) (R0391)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0391',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2656',
  },
  crt_r0392: {
    id: 'crt_r0392',
    label: 'Caldon Canal/ Froghall (Undated, Froghall) (R0392)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0392',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2655',
  },
  crt_r0393: {
    id: 'crt_r0393',
    label: 'Caldon Canal/ Froghall (Undated, Froghall) (R0393)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0393',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2654',
  },
  crt_r0394: {
    id: 'crt_r0394',
    label:
      "Caldon Canal/ horse drawn narrow boat 'Perseverance' at Chaddleton (Undated, Caldon Canal / Stoke-on-Trent) (R0394)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0394',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2653',
  },
  crt_r0395: {
    id: 'crt_r0395',
    label:
      'Caldon Canal/ Consall bridge horse drawn narrow boat flood lock gates visible (Undated, Caldon Canal / Stoke-on-Trent) (R0395)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0395',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2652',
  },
  crt_r0400: {
    id: 'crt_r0400',
    label: 'Caldon Canal/ lock at Chaddleton (Undated, Caldon Canal / Stoke-on-Trent) (R0400)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0400',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2647',
  },
  crt_r0401: {
    id: 'crt_r0401',
    label:
      'Caldon Canal/ old canal bridge in Oakamoor/ after canal & tramway closed (1950, Caldon Canal / Stoke-on-Trent) (R0401)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0401',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2646',
  },
  crt_r0404: {
    id: 'crt_r0404',
    label: 'Caldon Canal/ Froghall wharf unpowered narrow boat (1910, Froghall) (R0404)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0404',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2643',
  },
  crt_r0405: {
    id: 'crt_r0405',
    label: 'Caldon Canal/ Froghall (1910, Froghall) (R0405)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0405',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2642',
  },
  crt_r0406: {
    id: 'crt_r0406',
    label:
      'Caldon Canal/ icebreaker & inspection launch at Cheddleton (Undated, Hazlehurst / Cheddleton) (R0406)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0406',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2641',
  },
  crt_r0407: {
    id: 'crt_r0407',
    label: "Caldon Canal/ Froghall/ limestone loaded onto boat.nu.'Ellen' (1910, Froghall) (R0407)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0407',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2640',
  },
  crt_r0408: {
    id: 'crt_r0408',
    label: 'Caldon Canal/ between Froghall & Consall Ford (Undated, Froghall) (R0408)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0408',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2639',
  },
  crt_r0409: {
    id: 'crt_r0409',
    label:
      'Caldon Canal/ Mile Post on River Churnet/ Etruria 20 miles.Uttoxeter 10 miles (1958, Etruria Junction / Caldon Canal) (R0409)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0409',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2638',
  },
  crt_r0410: {
    id: 'crt_r0410',
    label:
      'Caldon Canal/ steam engine at Churnet Valley Consall (Undated, Caldon Canal / Stoke-on-Trent) (R0410)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R0410',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE2637',
  },
  crt_r2633: {
    id: 'crt_r2633',
    label: "Caldon Canal/ Froghall/ limestone loaded/ boat.nu.'Dorothy' (1910, Froghall) (R2633)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R2633',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE414',
  },
  crt_bw200_1_18_17: {
    id: 'crt_bw200_1_18_17',
    label: 'The Caldon Canal bridges near Froghall (June 1971, Froghall) (BW200/1/18/17)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/17',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.17',
  },
  crt_bw200_1_18_15: {
    id: 'crt_bw200_1_18_15',
    label:
      'The Caldon Canal near Flint Mill (June 1971, Caldon Canal / Stoke-on-Trent) (BW200/1/18/15)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/15',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.15',
  },
  crt_bw200_1_18_14: {
    id: 'crt_bw200_1_18_14',
    label: 'Caldon Canal mileposts (1969, Etruria Junction / Caldon Canal) (BW200/1/18/14)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/14',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.14',
  },
  crt_bw200_1_18_13: {
    id: 'crt_bw200_1_18_13',
    label: 'The Caldon Canal near Cheddleton (1969, Hazlehurst / Cheddleton) (BW200/1/18/13)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/13',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.13',
  },
  crt_bw200_1_18_1: {
    id: 'crt_bw200_1_18_1',
    label: 'The Caldon Canal near Froghall (1958, Froghall) (BW200/1/18/1)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/1',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.1',
  },
  crt_bw197_2_11_25: {
    id: 'crt_bw197_2_11_25',
    label: '"T&M Caldon 11/68" (November 1968, Froghall) (BW197/2/11/25)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/25',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.25',
  },
  crt_bw200_1_18_7: {
    id: 'crt_bw200_1_18_7',
    label: 'The Caldon Canal Leek Branch at Leek (1962, Leek Branch) (BW200/1/18/7)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/7',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.7',
  },
  crt_bw200_1_18_6: {
    id: 'crt_bw200_1_18_6',
    label:
      'The Caldon Canal near Hazelhurst [Hazlehurst] Junction (1962, Hazlehurst / Cheddleton) (BW200/1/18/6)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/6',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.6',
  },
  crt_bw200_1_18_5: {
    id: 'crt_bw200_1_18_5',
    label:
      'The Caldon Canal near Hazelhurst [Hazlehurst] (1958, Hazlehurst / Cheddleton) (BW200/1/18/5)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/5',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.5',
  },
  crt_bw200_1_18_3: {
    id: 'crt_bw200_1_18_3',
    label: 'The Caldon Canal Leek Branch (1958, Leek Branch) (BW200/1/18/3)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/3',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.3',
  },
  crt_bw200_1_18_19: {
    id: 'crt_bw200_1_18_19',
    label: 'A river bridge near Cheddleton (June 1970, Hazlehurst / Cheddleton) (BW200/1/18/19)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/19',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.19',
  },
  crt_bw200_1_18_2: {
    id: 'crt_bw200_1_18_2',
    label: 'The Caldon Canal near Cheddleton (1958, Hazlehurst / Cheddleton) (BW200/1/18/2)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/2',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.2',
  },
  crt_bw192_3_1_23_1_1: {
    id: 'crt_bw192_3_1_23_1_1',
    label:
      'Narrowboat loaded with limestone on the Caldon Canal near Cheddleton (c.1900, Hazlehurst / Cheddleton) (BW192/3/1/23/1/1)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.1',
  },
  crt_bw197_2_21_32: {
    id: 'crt_bw197_2_21_32',
    label: '"T&M aqueduct feeder" (1978, Hazlehurst / Cheddleton) (BW197/2/21/32)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/21/32',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.21.32',
  },
  crt_20022_0663: {
    id: 'crt_20022_0663',
    label: 'Trent & Mersey / Boothen / Stoke on Trent (c.1910, Stoke Locks / Boothen) (20022.0663)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: '20022.0663',
    url: 'https://collections.canalrivertrust.org.uk/20022.0663',
  },
  crt_d0835_3: {
    id: 'crt_d0835_3',
    label: 'Crate Shed Burslem Sections (7 July 1869, Burslem / Trent & Mersey) (D0835/3)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0835/3',
    url: 'https://collections.canalrivertrust.org.uk/d0835.3',
  },
  crt_d0835_2: {
    id: 'crt_d0835_2',
    label: 'Crate Shed Burslem North Elevation (7 July 1869, Burslem / Trent & Mersey) (D0835/2)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0835/2',
    url: 'https://collections.canalrivertrust.org.uk/d0835.2',
  },
  crt_d0835_1: {
    id: 'crt_d0835_1',
    label: 'Crate Shed Burslem Ground Floor (7 July 1869, Burslem / Trent & Mersey) (D0835/1)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0835/1',
    url: 'https://collections.canalrivertrust.org.uk/d0835.1',
  },
  crt_d0573: {
    id: 'crt_d0573',
    label:
      "Trent & Mersey Canal unpowered narrow boat 'Keppel' carrier BW at Stoke on Trent (Undated, Stoke Locks) (D0573)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'D0573',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE13884',
  },
  crt_r2038: {
    id: 'crt_r2038',
    label:
      'Trent & Mersey Canal (T&M)/ Boothen/ Stoke-on-Trent/ school (Undated, Boothen / Stoke-on-Trent) (R2038)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R2038',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE1009',
  },
  crt_r2076: {
    id: 'crt_r2076',
    label:
      'Trent & Mersey Canal (T&M)/ Stoke-on-Trent/ derelict buildings (Undated, Stoke-on-Trent) (R2076)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'R2076',
    url: 'https://collections.canalrivertrust.org.uk/EXTRASIMAGE971',
  },
  crt_bw197_2_21_24: {
    id: 'crt_bw197_2_21_24',
    label:
      '"T&M S on T 8/66" (motorboat Prince passing Shelton steelworks) (August 1966, Stoke / Shelton) (BW197/2/21/24)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/21/24',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.21.24',
  },
  crt_bw197_2_11_36: {
    id: 'crt_bw197_2_11_36',
    label: '"T&M New Hope" (1959, Stoke-on-Trent) (BW197/2/11/36)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/36',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.36',
  },
  crt_bw192_3_2_1_30_95: {
    id: 'crt_bw192_3_2_1_30_95',
    label:
      'Loading narrowboats on the Trent and Mersey Canal (14 June 1954, Trent & Mersey Canal) (BW192/3/2/1/30/95)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/95',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.95',
  },
  crt_bw197_2_11_19: {
    id: 'crt_bw197_2_11_19',
    label: '"Stoke Rally T&M 8/60" (August 1960, Stoke-on-Trent) (BW197/2/11/19)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/19',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.19',
  },
  crt_bw197_2_11_16: {
    id: 'crt_bw197_2_11_16',
    label:
      '"T&M 8/59" (motorboat Effingham passing Stoke wharf) (August 1959, Stoke-on-Trent) (BW197/2/11/16)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW197/2/11/16',
    url: 'https://collections.canalrivertrust.org.uk/bw197.2.11.16',
  },
  crt_bw192_3_2_1_30_66: {
    id: 'crt_bw192_3_2_1_30_66',
    label:
      'Repairs in Harecastle Tunnel on the Trent and Mersey Canal (c.1970s, Harecastle Tunnel) (BW192/3/2/1/30/66)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/66',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.66',
  },
  crt_bw192_3_2_1_30_65: {
    id: 'crt_bw192_3_2_1_30_65',
    label:
      'Diversion and realignment of the Trent and Mersey Canal at Stoke on Trent (c.1970s, Stoke Locks) (BW192/3/2/1/30/65)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/65',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.65',
  },
  crt_bw192_3_2_1_30_56: {
    id: 'crt_bw192_3_2_1_30_56',
    label:
      'New lock filling with water at Stoke on Trent on the Trent and Mersey Canal (26 June 1973, Stoke Locks) (BW192/3/2/1/30/56)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/56',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.56',
  },
  crt_bw192_3_2_1_30_55: {
    id: 'crt_bw192_3_2_1_30_55',
    label:
      'Foam under City Road Bridge in Stoke on Trent on the Trent and Mersey Canal (17 December 1975, Stoke Locks) (BW192/3/2/1/30/55)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/55',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.55',
  },
  crt_bw192_3_2_1_30_54: {
    id: 'crt_bw192_3_2_1_30_54',
    label:
      'Bottom lock at Stoke on Trent on the Trent and Mersey Canal (30 July 1971, Stoke Locks) (BW192/3/2/1/30/54)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/54',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.54',
  },
  crt_bw192_3_2_1_30_53: {
    id: 'crt_bw192_3_2_1_30_53',
    label:
      'Construction of a diversion at Stoke on Trent on the Trent and Mersey Canal (21 August 1976, Stoke Locks) (BW192/3/2/1/30/53)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/53',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.53',
  },
  crt_bw192_3_2_1_30_52: {
    id: 'crt_bw192_3_2_1_30_52',
    label:
      'Construction of a diversion at Stoke on Trent on the Trent and Mersey Canal (21 August 1976, Stoke Locks) (BW192/3/2/1/30/52)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/52',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.52',
  },
  crt_bw192_3_2_1_30_51: {
    id: 'crt_bw192_3_2_1_30_51',
    label:
      'Stoke on Trent old bottom lock on the Trent and Mersey Canal (10 September 1973, Stoke Locks) (BW192/3/2/1/30/51)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/51',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.51',
  },
  crt_bw192_3_2_1_30_49: {
    id: 'crt_bw192_3_2_1_30_49',
    label:
      'Diversion at Stoke on Trent on the Trent and Mersey Canal (15 September 1976, Stoke Locks) (BW192/3/2/1/30/49)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/49',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.49',
  },
  crt_bw192_3_2_1_30_48: {
    id: 'crt_bw192_3_2_1_30_48',
    label:
      'Pleasure boats moored at Stoke on Trent on the Trent and Mersey Canal (30 July 1971, Stoke Locks) (BW192/3/2/1/30/48)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/48',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.48',
  },
  crt_bw192_3_2_1_30_44: {
    id: 'crt_bw192_3_2_1_30_44',
    label:
      'Harecastle tunnel portal, fan-house and plaque on the Trent and Mersey Canal (1966, Harecastle Tunnel) (BW192/3/2/1/30/44)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/44',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.44',
  },
  crt_bw192_3_2_1_30_11: {
    id: 'crt_bw192_3_2_1_30_11',
    label:
      'Trent and Mersey Canal committee members at Stoke on Trent (c.1910, Stoke Locks) (BW192/3/2/1/30/11)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/11',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.11',
  },
  crt_bw192_3_1_23_7_1: {
    id: 'crt_bw192_3_1_23_7_1',
    label: '"The Canal and London Road, Stoke-on-Trent" (c.1900, Stoke Locks) (BW192/3/1/23/7/1)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/7/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.7.1',
  },
  crt_bw192_3_1_23_5_12: {
    id: 'crt_bw192_3_1_23_5_12',
    label: '"Stoke on Trent Aug 10th 1911" (10 August 1911, Stoke Locks) (BW192/3/1/23/5/12)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/12',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.12',
  },
  crt_bw192_3_1_23_5_2: {
    id: 'crt_bw192_3_1_23_5_2',
    label: '"It\'s a Pretty Thing - Stoke-on-Trent!" (c.1900, Stoke Locks) (BW192/3/1/23/5/2)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/2',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.2',
  },
  crt_bw152_12_5: {
    id: 'crt_bw152_12_5',
    label:
      'Map of Stoke on Trent with warehouses and stables of LNWR and Shropshire Union Railways and Canal marked (c.1890, Stoke Locks) (BW152/12/5)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW152/12/5',
    url: 'https://collections.canalrivertrust.org.uk/bw152.12.5',
  },
  crt_bw122_1: {
    id: 'crt_bw122_1',
    label:
      '"Certificate of Registration of Canal Boat" (Silver Jubilee No 968) (1 July 1948, Stoke Locks) (BW122/1)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW122/1',
    url: 'https://collections.canalrivertrust.org.uk/bw122.1',
  },
  commons_2023_aerial_photograph_of_stoke_on_tren: {
    id: 'commons_2023_aerial_photograph_of_stoke_on_tren',
    label:
      'Aerial photograph of Stoke on Trent (9 May 2023, Hanley / Fenton / Stoke-on-Trent) — modern aerial photograph',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial photograph of Stoke on Trent.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_photograph_of_Stoke_on_Trent.jpg',
  },
  commons_2024_aerial_view_of_fenton_park: {
    id: 'commons_2024_aerial_view_of_fenton_park',
    label:
      'Aerial view of Fenton Park Stoke-on-Trent (5 September 2024, Fenton Park) — modern aerial photograph',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial view of Fenton Park Stoke-on-Trent.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Fenton_Park_Stoke-on-Trent.jpg',
  },
  commons_2024_aerial_view_of_hanley_bus_station: {
    id: 'commons_2024_aerial_view_of_hanley_bus_station',
    label:
      'Aerial view of Hanley bust station Stoke-on-Trent (12 September 2024, Hanley) — modern aerial photograph',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial view of Hanley bust station Stoke-on-Trent.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Hanley_bust_station_Stoke-on-Trent.jpg',
  },
  commons_2024_aerial_view_of_potteries_museum: {
    id: 'commons_2024_aerial_view_of_potteries_museum',
    label:
      'Aerial view of Potteries Museum and Art Gallery Stoke-on-Trent (27 September 2024, Hanley) — modern aerial photograph',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial view of Potteries Museum and Art Gallery Stoke-on-Trent.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Potteries_Museum_and_Art_Gallery_Stoke-on-Trent.jpg',
  },
  commons_2025_aerial_view_of_stoke_on_trent_rail: {
    id: 'commons_2025_aerial_view_of_stoke_on_trent_rail',
    label:
      'Aerial view of Stoke-on-Trent Railway Station (14 April 2025, Stoke-on-Trent Station) — modern aerial photograph',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial view of Stoke-on-Trent Railway Station.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Stoke-on-Trent_Railway_Station.jpg',
  },
  commons_w81_commons_1874_physic_brummy1: {
    id: 'commons_w81_commons_1874_physic_brummy1',
    label: 'Physic-Brummy1 (1874) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Commons Physic-Brummy1.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Physic-Brummy1.jpg',
  },
  commons_w81_commons_undated_hanley_high_school: {
    id: 'commons_w81_commons_undated_hanley_high_school',
    label: 'Hanley High School (1894–1902) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Commons Hanley High School.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_High_School.jpg',
  },
  commons_w81_commons_1999_ford_green_smallthorne_station_: {
    id: 'commons_w81_commons_1999_ford_green_smallthorne_station_',
    label:
      'Ford Green & Smallthorne station site geograph-3523726-by-Ben-Brooksbank (6 September 1999) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef:
      'Commons Ford Green & Smallthorne station site geograph-3523726-by-Ben-Brooksbank.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Ford_Green_%26_Smallthorne_station_site_geograph-3523726-by-Ben-Brooksbank.jpg',
  },
  commons_w81_commons_2002_stoke_on_trent_terrace_housing: {
    id: 'commons_w81_commons_2002_stoke_on_trent_terrace_housing',
    label: 'Stoke-on-trent terrace housing (29 January 2002) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Stoke-on-trent terrace housing.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Stoke-on-trent_terrace_housing.jpg',
  },
  commons_w81_commons_2005_hanley_hanley_park: {
    id: 'commons_w81_commons_2005_hanley_hanley_park',
    label: 'Hanley. Hanley Park (29 July 2005) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Hanley. Hanley Park.JPG',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley._Hanley_Park.JPG',
  },
  commons_w81_commons_2012_bethesda_methodist_church_hanle: {
    id: 'commons_w81_commons_2012_bethesda_methodist_church_hanle',
    label: 'Bethesda Methodist Church, Hanley (18 June 2012) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Bethesda Methodist Church, Hanley.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Bethesda_Methodist_Church%2C_Hanley.jpg',
  },
  commons_w81_commons_2014_caldon_canal_passes_through_han: {
    id: 'commons_w81_commons_2014_caldon_canal_passes_through_han',
    label:
      'Caldon Canal passes through Hanley Park, Stoke-on-Trent (22 March 2014) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Caldon Canal passes through Hanley Park, Stoke-on-Trent.JPG',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_passes_through_Hanley_Park%2C_Stoke-on-Trent.JPG',
  },
  commons_w81_commons_2017_st_philip_and_st_james_church_a: {
    id: 'commons_w81_commons_2017_st_philip_and_st_james_church_a',
    label: 'St Philip and St James Church at Milton crossroads (25 May 2017) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons St Philip and St James Church at Milton crossroads.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:St_Philip_and_St_James_Church_at_Milton_crossroads.jpg',
  },
  commons_w81_commons_2017_st_philip_and_st_james_milton: {
    id: 'commons_w81_commons_2017_st_philip_and_st_james_milton',
    label: 'St Philip and St James, Milton (25 May 2017) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons St Philip and St James, Milton.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:St_Philip_and_St_James%2C_Milton.jpg',
  },
  commons_w81_commons_2018_albion_hotel_lichfield_street_s: {
    id: 'commons_w81_commons_2018_albion_hotel_lichfield_street_s',
    label:
      'ALBION HOTEL - Lichfield Street, Stoke-on-Trent - Flickr - secret coach park (13 January 2018) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef:
      'Commons ALBION HOTEL - Lichfield Street, Stoke-on-Trent - Flickr - secret coach park.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:ALBION_HOTEL_-_Lichfield_Street%2C_Stoke-on-Trent_-_Flickr_-_secret_coach_park.jpg',
  },
  commons_w81_commons_2018_all_saints_church_stoke_on_tren: {
    id: 'commons_w81_commons_2018_all_saints_church_stoke_on_tren',
    label: "All Saints' church, Stoke on Trent (50697828263) (8 August 2018) — Wikimedia Commons",
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: "Commons All Saints' church, Stoke on Trent (50697828263).jpg",
    url: "https://commons.wikimedia.org/wiki/File:All_Saints'_church%2C_Stoke_on_Trent_(50697828263).jpg",
  },
  commons_w81_commons_2018_all_saints_church_stoke_o_2: {
    id: 'commons_w81_commons_2018_all_saints_church_stoke_o_2',
    label: "All Saints' church, Stoke on Trent (50698572796) (8 August 2018) — Wikimedia Commons",
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: "Commons All Saints' church, Stoke on Trent (50698572796).jpg",
    url: "https://commons.wikimedia.org/wiki/File:All_Saints'_church%2C_Stoke_on_Trent_(50698572796).jpg",
  },
  commons_w81_commons_2019_73_square: {
    id: 'commons_w81_commons_2019_73_square',
    label: '73 square (6 September 2019) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons 73 square.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:73_square.jpg',
  },
  commons_w81_commons_2019_st_george_and_st_martin_birches: {
    id: 'commons_w81_commons_2019_st_george_and_st_martin_birches',
    label:
      'St George and St Martin, Birches Head, Stoke-on-Trent (57) (6 September 2019) — Wikimedia Commons',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons St George and St Martin, Birches Head, Stoke-on-Trent (57).jpg',
    url: 'https://commons.wikimedia.org/wiki/File:St_George_and_St_Martin%2C_Birches_Head%2C_Stoke-on-Trent_(57).jpg',
  },
  geograph_5748207: {
    id: 'geograph_5748207',
    label:
      'Botany Bat Bridge no. 14, Caldon Canal (18 April 2018, Tim Heaton) — Geograph Britain and Ireland (Geograph 5748207)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748207',
    url: 'https://www.geograph.org.uk/photo/5748207',
  },
  geograph_5748298: {
    id: 'geograph_5748298',
    label:
      'Redhills Bridge no. 16, Caldon Canal (18 April 2018, Tim Heaton) — Geograph Britain and Ireland (Geograph 5748298)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5748298',
    url: 'https://www.geograph.org.uk/photo/5748298',
  },
  pasttrack_35852: {
    id: 'pasttrack_35852',
    label: 'James Brindley (1760–1770) — Staffordshire Past Track (35852)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35852',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35852',
  },
  pasttrack_7036: {
    id: 'pasttrack_7036',
    label:
      'Sneyd Colliery, Stoke-on-Trent (c.1920s Sneyd Colliery archival view) (c.1920s) — Staffordshire Past Track (7036)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 7036',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=7036',
  },
  pasttrack_21234: {
    id: 'pasttrack_21234',
    label:
      'Sneyd Colliery Land Sale Yard (c.1920s Sneyd Colliery archival view) (c.1920s) — Staffordshire Past Track (21234)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 21234',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=21234',
  },
  pasttrack_52626: {
    id: 'pasttrack_52626',
    label:
      'Charabanc outing to the British Empire Exhibition, London (1924 Mossfield Colliery workers archival view) (1924) — Staffordshire Past Track (52626)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 52626',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=52626',
  },
  pasttrack_10922: {
    id: 'pasttrack_10922',
    label:
      'Shelton Cemetery Chapel, Cemetery Road, Shelton, Stoke-on-Trent (MSC survey photograph c.1982; building dates from 1860) (c.1982) — Staffordshire Past Track (10922)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 10922',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=10922',
  },
  pasttrack_370: {
    id: 'pasttrack_370',
    label:
      'Sneyd Green First School, Sneyd Street, Burslem (late-20th-century survey photograph c.1980s; building dates from 1899–1924) (c.1980s) — Staffordshire Past Track (370)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 370',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=370',
  },
  pasttrack_371: {
    id: 'pasttrack_371',
    label:
      'Sneyd Green First School, Sneyd Street, Burslem (late-20th-century survey photograph c.1980s; building dates from 1899–1924) (c.1980s) — Staffordshire Past Track (371)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 371',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=371',
  },
  pasttrack_372: {
    id: 'pasttrack_372',
    label:
      'St. Andrews, Sneyd Street, Sneyd Green, Burslem (late-20th-century survey photograph c.1980s; building dates from 1899–1924) (c.1980s) — Staffordshire Past Track (372)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 372',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=372',
  },
  pasttrack_35947: {
    id: 'pasttrack_35947',
    label: 'Etruria Hall (c.1964) — Staffordshire Past Track (35947)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 35947',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=35947',
  },
  pasttrack_33686: {
    id: 'pasttrack_33686',
    label:
      'Black Bull station and Victoria Colliery aerial ropeway, Brindley Ford, Stoke-on-Trent (c.1964) — Staffordshire Past Track (33686)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33686',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33686',
  },
  pasttrack_32968: {
    id: 'pasttrack_32968',
    label: 'Etruria Gas Works, Stoke-on-Trent (c.1964) — Staffordshire Past Track (32968)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32968',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32968',
  },
  pasttrack_32863: {
    id: 'pasttrack_32863',
    label:
      'Park Congregational Chapel, Cauldon Road, Shelton. Stoke-on-Trent (c.1964) — Staffordshire Past Track (32863)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 32863',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=32863',
  },
  pasttrack_38667: {
    id: 'pasttrack_38667',
    label: 'Mossfield Colliery, Stoke-on-Trent (c.1964) — Staffordshire Past Track (38667)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38667',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38667',
  },
  pasttrack_38286: {
    id: 'pasttrack_38286',
    label:
      'Bethesda New Connexion Chapel, Albion Street, Hanley (c.1964) — Staffordshire Past Track (38286)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 38286',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=38286',
  },
  pasttrack_33326: {
    id: 'pasttrack_33326',
    label: 'Stanley Pool (c.1964) — Staffordshire Past Track (33326)',
    repository: 'Stoke-on-Trent City Archives / Staffordshire Past Track',
    sourceTier: 'primary',
    archiveRef: 'Past Track 33326',
    url: 'https://www.search.staffspasttrack.org.uk/Details.aspx?&ResourceID=33326',
  },
  crt_bw192_3_2_1_30_86: {
    id: 'crt_bw192_3_2_1_30_86',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/86) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/86)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/86',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.86',
  },
  crt_bw192_3_2_1_30_87: {
    id: 'crt_bw192_3_2_1_30_87',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/87) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/87)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/87',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.87',
  },
  crt_bw192_3_2_1_30_88: {
    id: 'crt_bw192_3_2_1_30_88',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/88) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/88)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/88',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.88',
  },
  crt_bw192_3_2_1_30_90: {
    id: 'crt_bw192_3_2_1_30_90',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/90) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/90)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/90',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.90',
  },
  crt_bw192_3_2_1_30_70: {
    id: 'crt_bw192_3_2_1_30_70',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/70) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/70)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/70',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.70',
  },
  crt_bw192_3_2_1_30_71: {
    id: 'crt_bw192_3_2_1_30_71',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/71) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/71)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/71',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.71',
  },
  crt_bw192_3_2_1_30_72: {
    id: 'crt_bw192_3_2_1_30_72',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/72) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/72)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/72',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.72',
  },
  crt_bw192_3_2_1_30_73: {
    id: 'crt_bw192_3_2_1_30_73',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/73) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/73)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/73',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.73',
  },
  crt_bw192_3_2_1_30_74: {
    id: 'crt_bw192_3_2_1_30_74',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/74) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/74)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/74',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.74',
  },
  crt_bw192_3_2_1_30_75: {
    id: 'crt_bw192_3_2_1_30_75',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/75) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/75)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/75',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.75',
  },
  crt_bw192_3_2_1_30_76: {
    id: 'crt_bw192_3_2_1_30_76',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/76) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/76)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/76',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.76',
  },
  crt_bw192_3_2_1_30_77: {
    id: 'crt_bw192_3_2_1_30_77',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/77) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/77)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/77',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.77',
  },
  crt_bw192_3_2_1_30_78: {
    id: 'crt_bw192_3_2_1_30_78',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/78) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/78)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/78',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.78',
  },
  crt_bw192_3_2_1_30_79: {
    id: 'crt_bw192_3_2_1_30_79',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/79) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/79)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/79',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.79',
  },
  crt_bw192_3_2_1_30_80: {
    id: 'crt_bw192_3_2_1_30_80',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/80) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/80)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/80',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.80',
  },
  crt_bw192_3_2_1_30_81: {
    id: 'crt_bw192_3_2_1_30_81',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/81) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/81)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/81',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.81',
  },
  crt_bw192_3_2_1_30_82: {
    id: 'crt_bw192_3_2_1_30_82',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/82) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/82)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/82',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.82',
  },
  crt_bw192_3_2_1_30_83: {
    id: 'crt_bw192_3_2_1_30_83',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/83) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/83)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/83',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.83',
  },
  crt_bw192_3_2_1_30_84: {
    id: 'crt_bw192_3_2_1_30_84',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/84) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/84)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/84',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.84',
  },
  crt_bw192_3_2_1_30_85: {
    id: 'crt_bw192_3_2_1_30_85',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/85) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/85)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/85',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.85',
  },
  crt_bw192_3_2_1_30_89: {
    id: 'crt_bw192_3_2_1_30_89',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/89) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/89)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/89',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.89',
  },
  crt_bw192_3_2_1_30_91: {
    id: 'crt_bw192_3_2_1_30_91',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/91) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/91)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/91',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.91',
  },
  crt_bw192_3_2_1_30_92: {
    id: 'crt_bw192_3_2_1_30_92',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/92) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/92)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/92',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.92',
  },
  crt_bw192_3_2_1_30_93: {
    id: 'crt_bw192_3_2_1_30_93',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/93) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/93)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/93',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.93',
  },
  crt_bw192_3_2_1_30_94: {
    id: 'crt_bw192_3_2_1_30_94',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/94) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/94)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/94',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.94',
  },
  crt_bw192_3_2_1_30_96: {
    id: 'crt_bw192_3_2_1_30_96',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/96) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/96)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/96',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.96',
  },
  crt_bw192_3_2_1_30_97: {
    id: 'crt_bw192_3_2_1_30_97',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/97) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/97)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/97',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.97',
  },
  crt_bw192_3_2_1_30_99: {
    id: 'crt_bw192_3_2_1_30_99',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/99) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/99)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/99',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.99',
  },
  crt_bw192_3_2_1_30_100: {
    id: 'crt_bw192_3_2_1_30_100',
    label:
      'Caldon Canal archival photograph (BW192/3/2/1/30/100) (c.1930s) — Canal & River Trust Collections (BW192/3/2/1/30/100)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/100',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.100',
  },
  commons_drone_commons_2024_arial_view_of_central_forest_: {
    id: 'commons_drone_commons_2024_arial_view_of_central_forest_',
    label:
      'Arial view of Central Forest Park (1 August 2024) — modern drone aerial photograph (Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Arial view of Central Forest Park.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Arial_view_of_Central_Forest_Park.jpg',
  },
  commons_drone_commons_2026_aerial_view_of_emma_bridgewat: {
    id: 'commons_drone_commons_2026_aerial_view_of_emma_bridgewat',
    label:
      'Aerial view of Emma Bridgewater (20 September 2026) — modern drone aerial photograph (Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Aerial view of Emma Bridgewater.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Emma_Bridgewater.jpg',
  },
  commons_drone_commons_2024_arial_view_of_holden_lane_poo: {
    id: 'commons_drone_commons_2024_arial_view_of_holden_lane_poo',
    label:
      'Arial view of Holden Lane Pools Nature Reserve (6 August 2024) — modern drone aerial photograph (Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Arial view of Holden Lane Pools Nature Reserve.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Arial_view_of_Holden_Lane_Pools_Nature_Reserve.jpg',
  },
  commons_drone_commons_2024_arial_view_of_longton_park_st: {
    id: 'commons_drone_commons_2024_arial_view_of_longton_park_st',
    label:
      'Arial view of Longton Park Stoke-On-Trent (31 July 2024) — modern drone aerial photograph (Wikimedia Commons)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons Arial view of Longton Park Stoke-On-Trent.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Arial_view_of_Longton_Park_Stoke-On-Trent.jpg',
  },
  commons_2016_cobridge_former_railway_bridge_5141292: {
    id: 'commons_2016_cobridge_former_railway_bridge_5141292',
    label:
      'Geograph 5141292 — Cobridge, former Potteries Loop Line railway bridge beside the A53 (24 September 2016, Jonathan Hutchins)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5141292 (SJ 876 490)',
    url: 'https://commons.wikimedia.org/wiki/File:Cobridge,_former_railway_bridge_beside_the_A53_-_geograph.org.uk_-_5141292.jpg',
  },
  commons_2018_moorcroft_pottery_cobridge_5867574: {
    id: 'commons_2018_moorcroft_pottery_cobridge_5867574',
    label:
      'Geograph 5867574 — Moorcroft Pottery beside the former Cobridge Station site (1 August 2018, Philip Halling)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5867574 (SJ 876 490)',
    url: 'https://commons.wikimedia.org/wiki/File:Moorcroft_Pottery_-_geograph.org.uk_-_5867574.jpg',
  },
  commons_2018_moorcroft_pottery_cobridge_5867573: {
    id: 'commons_2018_moorcroft_pottery_cobridge_5867573',
    label:
      'Geograph 5867573 — Moorcroft Pottery bottle oven and Sandbach Road elevation, Cobridge (1 August 2018, Philip Halling)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5867573 (SJ 876 490)',
    url: 'https://commons.wikimedia.org/wiki/File:Moorcroft_Pottery_-_geograph.org.uk_-_5867573.jpg',
  },
  commons_2019_caldon_canal_south_of_milton_6372231: {
    id: 'commons_2019_caldon_canal_south_of_milton_6372231',
    label:
      'Geograph 6372231 — Canal pipe bridge south of Milton, Caldon Canal, Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372231 (SJ 901 495)',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_pipe_bridge_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_6372231.jpg',
  },
  commons_2021_ncn_route_5_potteries_loop_line_burslem_6877577: {
    id: 'commons_2021_ncn_route_5_potteries_loop_line_burslem_6877577',
    label:
      'Geograph 6877577 — National Cycle Network Route 5 signpost on the former Potteries Loop Line at Burslem (20 June 2021, Brian Deegan)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6877577 (SJ 871 499)',
    url: 'https://commons.wikimedia.org/wiki/File:National_Cycle_Network_Route_5_Sign_Post,_Potteries_Loop_Line_-_geograph.org.uk_-_6877577.jpg',
  },
  commons_2024_moorland_pottery_burslem_7836760: {
    id: 'commons_2024_moorland_pottery_burslem_7836760',
    label:
      'Geograph 7836760 — Moorland Pottery beside the former Burslem Railway Station (5 July 2024, JThomas)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7836760 (SJ 871 499)',
    url: 'https://commons.wikimedia.org/wiki/File:Moorland_Pottery,_Burslem_-_geograph.org.uk_-_7836760.jpg',
  },
  commons_2017_victoria_road_fenton_low_5546606: {
    id: 'commons_2017_victoria_road_fenton_low_5546606',
    label:
      'Geograph 5546606 — Victoria Road in Fenton Low beside the former Fenton Manor Station (18 September 2017, Steve Daniels)',
    repository: 'Geograph Britain and Ireland / Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5546606 (SJ 890 452)',
    url: 'https://commons.wikimedia.org/wiki/File:Victoria_Road_in_Fenton_Low_-_geograph.org.uk_-_5546606.jpg',
  },
  // Wave 86 verified primary leads (PET/PMT, Botteslow/Fenton, Bagnall & Churches, Upper Caldon & Cheddleton Flint Mill)
  commons_w86_pet_tramway_route_diagram: {
    id: 'commons_w86_pet_tramway_route_diagram',
    label:
      'Wikimedia Commons / Geograph — Potteries Electric Traction Company (PET) tramway network route diagram showing Hanley, Bucknall, and Leek Road links (12 February 2012, Andrewrabbott)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Wikimedia Commons: Potteries Electric Traction Company.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Potteries_Electric_Traction_Company.jpg',
  },
  commons_w86_geograph_1092992: {
    id: 'commons_w86_geograph_1092992',
    label:
      'Wikimedia Commons / Geograph — Botteslow Street, Hanley on the eastern industrial corridor (Geograph 1092992) (24 November 2008, Lynne Shaw)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1092992 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Botteslow_Street,_Hanley_-_geograph.org.uk_-_1092992.jpg',
  },
  commons_w86_geograph_6108894: {
    id: 'commons_w86_geograph_6108894',
    label:
      'Wikimedia Commons / Geograph — Caldon Canal at Botteslow Street Bridge near Hanley, Stoke-on-Trent (Geograph 6108894) (4 September 2009, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108894 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_at_Botteslow_Street_Bridge_near_Hanley,_Stoke-on-Trent_-_geograph.org.uk_-_6108894.jpg',
  },
  commons_w86_geograph_3234047: {
    id: 'commons_w86_geograph_3234047',
    label:
      'Wikimedia Commons / Geograph — Joiners Square crossroads on the former Potteries Electric Traction Leek Road tramway corridor (Geograph 3234047) (22 November 2012, Moston-Harratt)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3234047 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Joiners_Square_-_geograph.org.uk_-_3234047.jpg',
  },
  commons_w86_geograph_4068563: {
    id: 'commons_w86_geograph_4068563',
    label:
      'Wikimedia Commons / Geograph — Victorian terraced houses along Leek Road near Joiners Square and Botteslow (Geograph 4068563) (12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068563 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Houses_on_Leek_Road_-_geograph.org.uk_-_4068563.jpg',
  },
  commons_w86_geograph_3194105: {
    id: 'commons_w86_geograph_3194105',
    label:
      'Wikimedia Commons / Geograph — Fenton Court House and Town Hall frontage adjoining the historic Fenton–Botteslow parish boundary (Geograph 3194105) (3 October 2012, Dave Bevis)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3194105 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Fenton_-_Court_House_-_geograph.org.uk_-_3194105.jpg',
  },
  commons_w86_geograph_333055: {
    id: 'commons_w86_geograph_333055',
    label:
      'Wikimedia Commons / Geograph — Carved Fenton coat of arms at Fenton Town Hall (Geograph 333055) (February 2006, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 333055 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Fenton_coat_of_arms_at_Fenton_Town_Hall_-_geograph.org.uk_-_333055.jpg',
  },
  commons_w86_geograph_6736792: {
    id: 'commons_w86_geograph_6736792',
    label:
      'Wikimedia Commons / Geograph — View across the Potteries and Botteslow valley from Berry Hill Fields (Geograph 6736792) (11 May 2019, Jonathan Hutchins)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6736792 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:The_Potteries_from_Berry_Hill_Fields_-_geograph.org.uk_-_6736792.jpg',
  },
  commons_w86_geograph_7949254: {
    id: 'commons_w86_geograph_7949254',
    label:
      'Wikimedia Commons / Geograph — Church of St Chad, Bagnall (Grade II, NHLE 1038123) in the historic parish of Bucknall-cum-Bagnall (Geograph 7949254) (29 December 2024, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7949254 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St_Chad%27s_Church,_Bagnall_-_geograph.org.uk_-_7949254.jpg',
  },
  commons_w86_geograph_2557482: {
    id: 'commons_w86_geograph_2557482',
    label:
      'Wikimedia Commons / Geograph — St Chad Parish Church, Bagnall showing its stone tower and churchyard (Geograph 2557482) (14 August 2011, William Starkey)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2557482 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St_Chad%27s_Parish_Church,_Bagnall_-_geograph.org.uk_-_2557482.jpg',
  },
  commons_w86_geograph_1046413: {
    id: 'commons_w86_geograph_1046413',
    label:
      'Wikimedia Commons / Geograph — Bagnall Parish Church (St Chad) approached across the village green (Geograph 1046413) (20 May 2008, Colin Park)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1046413 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bagnall_Parish_Church_-_geograph.org.uk_-_1046413.jpg',
  },
  commons_w86_geograph_339373: {
    id: 'commons_w86_geograph_339373',
    label:
      'Wikimedia Commons / Geograph — St Chad House, Bagnall (Grade II, NHLE 1374600) beside the village green (Geograph 339373) (15 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339373 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St._Chad%27s_House,_Bagnall_-_geograph.org.uk_-_339373.jpg',
  },
  commons_w86_geograph_339316: {
    id: 'commons_w86_geograph_339316',
    label:
      'Wikimedia Commons / Geograph — The Stafford Arms public house, Bagnall (Grade II, NHLE 1374600) opposite St Chad Church (Geograph 339316) (15 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 339316 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:The_Stafford_Arms_Public_House,_Bagnall_-_geograph.org.uk_-_339316.jpg',
  },
  commons_w86_geograph_6501550: {
    id: 'commons_w86_geograph_6501550',
    label:
      'Wikimedia Commons / Geograph — Medieval Wayside Village Cross, Bagnall (Grade II, NHLE 1038126) on the village green (Geograph 6501550) (8 January 2020, C Mayer)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6501550 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Old_Wayside_Cross_(geograph_6501550).jpg',
  },
  commons_w86_geograph_3562832: {
    id: 'commons_w86_geograph_3562832',
    label:
      'Wikimedia Commons / Geograph — St Maria Goretti Roman Catholic Church, Bentilee (registered for marriages 1961, Geograph 3562832) (18 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3562832 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St_Maria_Goretti_Roman_Catholic_Church,_Bentilee_-_geograph.org.uk_-_3562832.jpg',
  },
  commons_w86_geograph_358924: {
    id: 'commons_w86_geograph_358924',
    label:
      'Wikimedia Commons / Geograph — St Andrew Parish Church, Sneyd Green serving the northern Leek Road corridor (Geograph 358924) (9 March 2007, Mike Eardley)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 358924 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St._Andrew%27s_Parish_Church,_Sneyd_Green_-_geograph.org.uk_-_358924.jpg',
  },
  commons_w86_geograph_335682: {
    id: 'commons_w86_geograph_335682',
    label:
      'Wikimedia Commons / Geograph — St Stephen Parish Church, Bentilee serving the post-war eastern estate (Geograph 335682) (11 February 2007, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 335682 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:St._Stephens_Church,_Bentilee_-_geograph.org.uk_-_335682.jpg',
  },
  commons_w86_geograph_7935040: {
    id: 'commons_w86_geograph_7935040',
    label:
      'Wikimedia Commons / Geograph — Hazelhurst Aqueduct carrying the Leek Branch over the Caldon Canal at Denford (Grade II, NHLE 1038095, Geograph 7935040) (22 June 2024, Colin Park)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7935040 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Hazelhurst_Aqueduct,_Caldon_Canal,_Denford,_-_geograph.org.uk_-_7935040.jpg',
  },
  geograph_w86_6414693: {
    id: 'geograph_w86_6414693',
    label:
      'Geograph Britain and Ireland — Hazlehurst Aqueduct on the Caldon Canal showing the brick arch carrying the Leek Branch overhead (Geograph 6414693) (2020, Brian Deegan)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6414693 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6414693',
  },
  commons_w86_geograph_3927358: {
    id: 'commons_w86_geograph_3927358',
    label:
      'Wikimedia Commons / Geograph — Hazelhurst Aqueduct carrying the Caldon Canal Leek Branch above the main line (Geograph 3927358) (12 April 2014, David Martin)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3927358 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Hazlehurst_Aqueduct,_Caldon_Canal_-_geograph.org.uk_-_3927358.jpg',
  },
  geograph_w86_590299: {
    id: 'geograph_w86_590299',
    label:
      'Geograph Britain and Ireland — Hazelhurst Junction where the Leek Branch parts from the main Caldon Canal (Geograph 590299) (2007, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 590299 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/590299',
  },
  commons_w86_geograph_5279254: {
    id: 'commons_w86_geograph_5279254',
    label:
      'Wikimedia Commons / Geograph — Canal signpost at Hazelhurst Junction marking the Caldon Canal and Leek Branch (Geograph 5279254) (6 February 2017, Colin Park)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5279254 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_signpost_at_Hazelhurst_at_junction_of_Leek_Canal_%5E_Caldon_Canal_-_geograph.org.uk_-_5279254.jpg',
  },
  commons_w86_geograph_7935035: {
    id: 'commons_w86_geograph_7935035',
    label:
      'Wikimedia Commons / Geograph — Hazelhurst Locks descending from the summit into the Churnet Valley on the Caldon Canal (Geograph 7935035) (22 June 2024, Colin Park)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7935035 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Hazelhurst_Locks,_Caldon_Canal_-_geograph.org.uk_-_7935035.jpg',
  },
  commons_w86_geograph_2836146: {
    id: 'commons_w86_geograph_2836146',
    label:
      'Wikimedia Commons / Geograph — Cheddleton Flint Mill (Grade II*, NHLE 1038107) beside the Caldon Canal and River Churnet (Geograph 2836146) (3 March 2012, Ashley Dace)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2836146 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Cheddleton_Flint_Mill_(geograph_2836146).jpg',
  },
  commons_w86_geograph_2836070: {
    id: 'commons_w86_geograph_2836070',
    label:
      'Wikimedia Commons / Geograph — North Mill wet flint-grinding pan at Cheddleton Flint Mill, built on Thomas Benson 1726/1731 wet-grinding patents (Geograph 2836070) (3 March 2012, Ashley Dace)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2836070 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Cheddleton_Flint_Mill_-_North_Mill_Flint_Pan_(geograph_2836070).jpg',
  },
  commons_w86_geograph_589625: {
    id: 'commons_w86_geograph_589625',
    label:
      'Wikimedia Commons / Geograph — Cheddleton Flint Mill seen from the Caldon Canal towpath (Geograph 589625) (15 October 2007, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 589625 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Flint_Mill_by_the_Caldon_Canal,_Cheddleton,_Staffordshire_-_geograph.org.uk_-_589625.jpg',
  },
  commons_w86_geograph_1731559: {
    id: 'commons_w86_geograph_1731559',
    label:
      'Wikimedia Commons / Geograph — Froghall Basin terminus of the Caldon Canal beside the historic limestone wharves (Geograph 1731559) (12 February 2010, Alan Murray-Rust)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1731559 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Froghall_Basin_-_geograph.org.uk_-_1731559.jpg',
  },
  commons_w86_geograph_2449527: {
    id: 'commons_w86_geograph_2449527',
    label:
      'Wikimedia Commons / Geograph — Lock entering Froghall Basin at the eastern terminus of the Caldon Canal (Geograph 2449527) (28 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2449527 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Lock_into_Froghall_Basin,_Staffordshire_-_geograph.org.uk_-_2449527.jpg',
  },
  commons_w86_geograph_6426552: {
    id: 'commons_w86_geograph_6426552',
    label:
      'Wikimedia Commons / Geograph — Leek Tunnel East Portal on the Caldon Canal Leek Branch authorized by 37 Geo. 3 c. 36 (Geograph 6426552) (21 March 2020, Brian Deegan)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6426552 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Leek_Tunnel_East_Portal_,_Caldon_Canal_Leek_Branch_-_geograph.org.uk_-_6426552.jpg',
  },
  // Wave 86 verified primary leads (PET/PMT, Botteslow/Fenton, Bagnall & Churches, Upper Caldon & Cheddleton Flint Mill)
  // Wave 88 verified Geograph views, county/BL OSD maps & unique local map extract citations
  commons_w88_geograph_331447: {
    id: 'commons_w88_geograph_331447',
    label:
      'Wikimedia Commons / Geograph — Former Nelson Pottery works on the Caldon Canal at Hanley (Geograph 331447, July 2005, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 331447 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Previous_Nelson_Pottery_-_geograph.org.uk_-_331447.jpg',
  },
  commons_w88_geograph_343831: {
    id: 'commons_w88_geograph_343831',
    label:
      'Wikimedia Commons / Geograph — Johnson Brothers Sanitary Ware Factory at Eastwood Works, Hanley (Geograph 343831, December 2005, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 343831 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Johnson_Brothers_Sanitary_Ware_Factory_-_geograph.org.uk_-_343831.jpg',
  },
  commons_w88_geograph_343832: {
    id: 'commons_w88_geograph_343832',
    label:
      'Wikimedia Commons / Geograph — Surviving bottle kilns at the former Johnson Brothers Hanley Pottery works (Geograph 343832, July 2005, Steven Birks)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 343832 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_Kilns_at_old_Johnson_Brother_Works_-_geograph.org.uk_-_343832.jpg',
  },
  commons_w88_geograph_3562856: {
    id: 'commons_w88_geograph_3562856',
    label:
      'Wikimedia Commons / Geograph — Beverley Drive, Bentilee post-war municipal estate east of Bucknall (Geograph 3562856, 18 July 2013, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3562856 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Beverley_Drive,_Bentilee_-_geograph.org.uk_-_3562856.jpg',
  },
  commons_w88_geograph_5614250: {
    id: 'commons_w88_geograph_5614250',
    label:
      'Wikimedia Commons / Geograph — Bethesda Methodist Chapel frontage on Albion Street, Hanley (Geograph 5614250, 28 November 2017, John M)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5614250 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bethesda_Chapel_-_Albion_Street_-_geograph.org.uk_-_5614250.jpg',
  },
  commons_w88_geograph_6372222: {
    id: 'commons_w88_geograph_6372222',
    label:
      'Wikimedia Commons / Geograph — Birches Head Road Bridge (Bridge 15) crossing the Caldon Canal (Geograph 6372222, 12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372222 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Birches_Head_Road_Bridge_north-east_of_Stoke-on-Trent_-_geograph.org.uk_-_6372222.jpg',
  },
  commons_w88_geograph_5546632: {
    id: 'commons_w88_geograph_5546632',
    label:
      'Wikimedia Commons / Geograph — Lichfield Street corridor approaching Joiners Square in Hanley (Geograph 5546632, 18 September 2017, Steve Daniels)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5546632 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Lichfield_Street_in_Hanley_-_geograph.org.uk_-_5546632.jpg',
  },
  commons_w88_geograph_4518112: {
    id: 'commons_w88_geograph_4518112',
    label:
      'Wikimedia Commons / Geograph — Shops along Millrise Road at Milton crossroads on the Leek Road corridor (Geograph 4518112, 10 June 2015, David Weston)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4518112 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Shops_on_Millrise_Road,_Milton_-_geograph.org.uk_-_4518112.jpg',
  },
  commons_w88_geograph_6368682: {
    id: 'commons_w88_geograph_6368682',
    label:
      'Wikimedia Commons / Geograph — Eastwood Road Bridge spanning the Caldon Canal south-east of Hanley (Geograph 6368682, 12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6368682 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Eastwood_Road_Bridge_south-east_of_Hanley,_Stoke-on-Trent_-_geograph.org.uk_-_6368682.jpg',
  },
  commons_w88_geograph_4068653: {
    id: 'commons_w88_geograph_4068653',
    label:
      'Wikimedia Commons / Geograph — Dividy Road (A5272) linking Bucknall and Bentilee east of Trent Terrace (Geograph 4068653, 12 July 2014, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068653 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Dividy_Road_(A5272)_-_geograph.org.uk_-_4068653.jpg',
  },
  commons_w88_geograph_3030347: {
    id: 'commons_w88_geograph_3030347',
    label:
      'Wikimedia Commons / Geograph — Caldon Canal reach passing Northwood and Ivy House near Bucknall (Geograph 3030347, 27 June 2012, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3030347 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Northwood_-_geograph.org.uk_-_3030347.jpg',
  },
  commons_w88_map_hollar_blome_1671: {
    id: 'commons_w88_map_hollar_blome_1671',
    label:
      'Wikimedia Commons / British Museum — A Mapp of Staffordshire with its Hundreds (Wenceslaus Hollar & Richard Blome, 1671)',
    repository: 'British Museum / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BM 1864,1114.39 (Hollar / Blome 1671)',
    url: 'https://commons.wikimedia.org/wiki/File:A_Mapp_of_Staffordshire_with_its_Hundreds_(BM_1864,1114.39).jpg',
  },
  commons_w88_map_plot_1686: {
    id: 'commons_w88_map_plot_1686',
    label:
      'Wikimedia Commons — Full County Map of Staffordshire from Robert Plot’s Natural History of Staffordshire (1682–1686)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Robert Plot Natural History of Staffordshire (1682–1686)',
    url: 'https://commons.wikimedia.org/wiki/File:PlotStaffs.jpg',
  },
  commons_w88_map_moll_1724: {
    id: 'commons_w88_map_moll_1724',
    label: 'Wikimedia Commons / BnF Gallica — Stafford Shire by Herman Moll Geographer (1724)',
    repository: 'BnF Gallica / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BnF btv1b53056263d (Herman Moll 1724)',
    url: 'https://commons.wikimedia.org/wiki/File:Stafford_Shire_-_By_H._Moll_Geographer_-_btv1b53056263d.jpg',
  },
  commons_w88_map_badeslade_toms_1742: {
    id: 'commons_w88_map_badeslade_toms_1742',
    label:
      'Wikimedia Commons / BnF Gallica — A Map of Stafford Shire by Thomas Badeslade & William Henry Toms (1742)',
    repository: 'BnF Gallica / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'BnF btv1b53056856m (Badeslade & Toms 1742)',
    url: 'https://commons.wikimedia.org/wiki/File:A_Map_of_Stafford_Shire_-_North_West_from_London_-_T._Badeslade_delin._;_W._H._Toms_sculpt._-_btv1b53056856m.jpg',
  },
  commons_w88_map_hinton_1749: {
    id: 'commons_w88_map_hinton_1749',
    label:
      'Wikimedia Commons — County of Stafford divided into hundreds (John Hinton, Universal Magazine, 1749)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'Universal Magazine (John Hinton 1749)',
    url: 'https://commons.wikimedia.org/wiki/File:County_of_Stafford_divided_into_hundreds_-_1749.jpg',
  },
  commons_w88_map_aikin_1800: {
    id: 'commons_w88_map_aikin_1800',
    label: 'Wikimedia Commons — Staffordshire from John Aikin’s England Delineated (1800, p. 165)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'John Aikin England Delineated (1800, p. 165)',
    url: 'https://commons.wikimedia.org/wiki/File:Aikin(1800)_p165_-_Staffordshire.jpg',
  },
  commons_w88_map_gray_1824: {
    id: 'commons_w88_map_gray_1824',
    label:
      'Wikimedia Commons — Staffordshire county road map from George Carrington Gray’s New Book of Roads (1824)',
    repository: 'Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'George Carrington Gray New Book of Roads (1824)',
    url: 'https://commons.wikimedia.org/wiki/File:Gray1824.staffs.jpg',
  },
  commons_w88_map_osd_329_betley: {
    id: 'commons_w88_map_osd_329_betley',
    label:
      'British Library / Wikimedia Commons — 1836 Ordnance Survey Drawing OSD 329 (Betley, North Staffordshire)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library OSD 329 (Betley, 1836)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Betley_(OSD_329).jpg',
  },
  commons_w88_map_osd_333_sandon: {
    id: 'commons_w88_map_osd_333_sandon',
    label:
      'British Library / Wikimedia Commons — 1836 Ordnance Survey Drawing OSD 333 (Sandon, Trent Valley)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library OSD 333 (Sandon, 1836)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Sandon_(OSD_333).jpg',
  },
  commons_w88_map_osd_351_macclesfield: {
    id: 'commons_w88_map_osd_351_macclesfield',
    label:
      'British Library / Wikimedia Commons — 1837 Ordnance Survey Drawing OSD 351 (Macclesfield / North Coalfield)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library OSD 351 (Macclesfield, 1837)',
    url: 'https://commons.wikimedia.org/wiki/File:Ordnance_Survey_Drawings_-_Macclesfield_(OSD_351).jpg',
  },
  commons_w88_map_dugdale_1843: {
    id: 'commons_w88_map_dugdale_1843',
    label:
      'British Library / Wikimedia Commons — Staffordshire County Map from Thomas Dugdale’s England and Wales Delineated (c.1843)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library Flickr 11032366643 (Dugdale c.1843)',
    url: "https://commons.wikimedia.org/wiki/File:82_of_'England_and_Wales_Delineated,_etc'_(11032366643).jpg",
  },
  commons_w88_map_national_gazetteer_1868: {
    id: 'commons_w88_map_national_gazetteer_1868',
    label:
      'British Library / Wikimedia Commons — Staffordshire County Map from The National Gazetteer of Great Britain and Ireland (1868)',
    repository: 'British Library / Wikimedia Commons',
    sourceTier: 'primary',
    archiveRef: 'British Library Flickr 11085869205 (National Gazetteer 1868)',
    url: "https://commons.wikimedia.org/wiki/File:572_of_'The_National_Gazetteer_of_Great_Britain_and_Ireland._(Edited_by_N._E._S._A._H.)'_(11085869205).jpg",
  },
  potteries_maps_ivy_house_1890: {
    id: 'potteries_maps_ivy_house_1890',
    label: 'ThePotteries.org — c.1890 OS 6-inch Staffs XII.SW Extract (Ivy House & Bucknall)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'OS 6-inch Staffs XII.SW (c.1890) — ThePotteries.org',
    url: 'https://www.thepotteries.org/maps/ivy_house.htm',
  },
  potteries_maps_ivy_house_1848: {
    id: 'potteries_maps_ivy_house_1848',
    label: 'ThePotteries.org — 1848 Ivy House, Hanley & Bucknall Corridor Map Extract',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: '1848 Ivy House & Bucknall Plan — ThePotteries.org',
    url: 'https://www.thepotteries.org/maps/ivy_house.htm#1848',
  },
  potteries_districts_abbey_hulton_map_ng_1967: {
    id: 'potteries_districts_abbey_hulton_map_ng_1967',
    label: 'ThePotteries.org — 1967 OS 1:10,560 National Grid Extract (Abbey Hulton & Bucknall)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'OS 1:10,560 National Grid SJ94NW / SJ84NE (1967)',
    url: 'https://www.thepotteries.org/districts/abbey_hulton.htm',
  },
  potteries_walks_abbey_hulton_saxton_1577: {
    id: 'potteries_walks_abbey_hulton_saxton_1577',
    label: 'ThePotteries.org — 1577 Christopher Saxton Map Extract (Abbey Hulton & Bucknall)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'Saxton 1577 Staffordshire Extract — ThePotteries.org',
    url: 'https://www.thepotteries.org/walks/abbey_hulton/index.htm',
  },
  potteries_walks_abbey_hulton_plot_1686: {
    id: 'potteries_walks_abbey_hulton_plot_1686',
    label:
      'ThePotteries.org — 1682–1686 Robert Plot Natural History of Staffordshire Map Extract (Abbey Hulton & Bucknall)',
    repository: 'ThePotteries.org',
    sourceTier: 'secondary',
    archiveRef: 'Plot 1682–1686 Staffordshire Extract — ThePotteries.org',
    url: 'https://www.thepotteries.org/walks/11_abbey_rushton.htm#plot-1686',
  },
  commons_geograph_5747512: {
    id: 'commons_geograph_5747512',
    label:
      'Bottle Kiln in former Allied Insulators facility off Hampton Street, Hanley (Geograph 5747512) (18 April 2018, Tim Heaton)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5747512',
    url: 'https://commons.wikimedia.org/wiki/File:%22Bottle_Kiln%22_in_former_Allied_Insulators_facility_off_Hampton_Street_-_geograph.org.uk_-_5747512.jpg',
  },
  commons_geograph_4435765: {
    id: 'commons_geograph_4435765',
    label: "Former Buller's Works, Hanley (Geograph 4435765) (1 August 2010, Chris Allen)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4435765',
    url: 'https://commons.wikimedia.org/wiki/File:Former_Buller%27s_Works,_Hanley_-_geograph.org.uk_-_4435765.jpg',
  },
  commons_geograph_1992601: {
    id: 'commons_geograph_1992601',
    label:
      "Former Buller's Works, Lichfield Road, Hanley (Geograph 1992601) (1 August 2010, Chris Allen)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1992601',
    url: 'https://commons.wikimedia.org/wiki/File:Former_Buller%27s_Works,_Lichfield_Road_-_geograph.org.uk_-_1992601.jpg',
  },
  commons_geograph_2487952: {
    id: 'commons_geograph_2487952',
    label: 'Caldon Canal at Milton, Stoke-on-Trent (Geograph 2487952) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2487952',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_2487952.jpg',
  },
  commons_geograph_5564177: {
    id: 'commons_geograph_5564177',
    label: 'The Caldon Canal South of Milton (Geograph 5564177) (3 October 2017, Chris Andrews)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5564177',
    url: 'https://commons.wikimedia.org/wiki/File:The_Caldon_Canal_South_of_Milton_-_geograph.org.uk_-_5564177.jpg',
  },
  commons_geograph_7637948: {
    id: 'commons_geograph_7637948',
    label: 'Caldon Canal, Milton (Geograph 7637948) (23 October 2023, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7637948',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal,_Milton_-_geograph.org.uk_-_7637948.jpg',
  },
  commons_geograph_3350593: {
    id: 'commons_geograph_3350593',
    label: 'Chatterley Whitfield Colliery (Geograph 3350593) (9 February 2013, Chris Allen)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3350593',
    url: 'https://commons.wikimedia.org/wiki/File:Chatterley_Whitfield_Colliery_-_geograph.org.uk_-_3350593.jpg',
  },
  commons_geograph_5446173: {
    id: 'commons_geograph_5446173',
    label: 'Chatterley Whitfield Colliery (Geograph 5446173) (5 February 2017, Chris Allen)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5446173',
    url: 'https://commons.wikimedia.org/wiki/File:Chatterley_Whitfield_Colliery_-_geograph.org.uk_-_5446173.jpg',
  },
  commons_geograph_1842141: {
    id: 'commons_geograph_1842141',
    label:
      'Staffordshire Moorlands Hospital, former Leek Union Workhouse (Geograph 1842141) (5 May 2010, Jonathan Kington)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1842141',
    url: 'https://commons.wikimedia.org/wiki/File:Staffordshire_Moorlands_Hospital_-_geograph.org.uk_-_1842141.jpg',
  },
  commons_geograph_5326111: {
    id: 'commons_geograph_5326111',
    label:
      'Turnhurst Road, Chell — former Wolstanton & Burslem Union Workhouse corridor (Geograph 5326111) (24 March 2017, Stephen McKay)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5326111',
    url: 'https://commons.wikimedia.org/wiki/File:Turnhurst_Road,_Chell_-_geograph.org.uk_-_5326111.jpg',
  },
  commons_geograph_3006990: {
    id: 'commons_geograph_3006990',
    label: 'Hanley - Church of Sacred Heart (Geograph 3006990) (18 June 2012, Dave Bevis)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3006990',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_-_Church_of_Sacred_Heart_-_geograph.org.uk_-_3006990.jpg',
  },
  commons_geograph_5706472: {
    id: 'commons_geograph_5706472',
    label:
      'Sacred Heart Catholic Church, Jasper Street, Hanley (Geograph 5706472) (26 September 2012, Eirian Evans)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5706472',
    url: 'https://commons.wikimedia.org/wiki/File:Sacred_Heart_Catholic_Church,_Jasper_Street_-_geograph.org.uk_-_5706472.jpg',
  },
  commons_geograph_7515043: {
    id: 'commons_geograph_7515043',
    label: 'Sacred Heart Catholic Church, Hanley (Geograph 7515043) (31 July 2022, Eirian Evans)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7515043',
    url: 'https://commons.wikimedia.org/wiki/File:Sacred_Heart_Catholic_Church,_Hanley_-_geograph.org.uk_-_7515043.jpg',
  },
  commons_geograph_6868599: {
    id: 'commons_geograph_6868599',
    label:
      'Redhills Bridge south of Milton, Stoke-on-Trent (Geograph 6868599) (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868599',
    url: 'https://commons.wikimedia.org/wiki/File:Redhills_Bridge_south_of_Milton,_Stoke-on-Trent_-_geograph.org.uk_-_6868599.jpg',
  },
  commons_geograph_2484137: {
    id: 'commons_geograph_2484137',
    label:
      'Disused railway north of Bucknall, Stoke-on-Trent (Geograph 2484137) (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2484137',
    url: 'https://commons.wikimedia.org/wiki/File:Disused_railway_north_of_Bucknall,_Stoke-on-Trent_-_geograph.org.uk_-_2484137.jpg',
  },
  commons_geograph_6868772: {
    id: 'commons_geograph_6868772',
    label:
      'Botany Bay Bridge near Northwood, Stoke-on-Trent (Geograph 6868772) (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868772',
    url: 'https://commons.wikimedia.org/wiki/File:Botany_Bay_Bridge_near_Northwood,_Stoke-on-Trent_-_geograph.org.uk_-_6868772.jpg',
  },
  commons_geograph_5182764: {
    id: 'commons_geograph_5182764',
    label: 'Hanley Park, lake (Geograph 5182764) (5 November 2016, Jonathan Hutchins)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5182764',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park,_lake_-_geograph.org.uk_-_5182764.jpg',
  },
  commons_geograph_5564155: {
    id: 'commons_geograph_5564155',
    label:
      'The Former Wedgwood Bullers Works, Hanley (Geograph 5564155) (3 October 2017, Chris Andrews)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5564155',
    url: 'https://commons.wikimedia.org/wiki/File:The_Former_Wedgwood_Bullers_Works,_Hanley_-_geograph.org.uk_-_5564155.jpg',
  },
  commons_geograph_4520527: {
    id: 'commons_geograph_4520527',
    label: "Leek Road at Joiner's Square (Geograph 4520527) (10 June 2015, David Weston)",
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4520527',
    url: "https://commons.wikimedia.org/wiki/File:Leek_Road_at_Joiner's_Square_-_geograph.org.uk_-_4520527.jpg",
  },
  commons_geograph_4578290: {
    id: 'commons_geograph_4578290',
    label: 'Corner shop on Werrington Road (A52) (Geograph 4578290) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4578290',
    url: 'https://commons.wikimedia.org/wiki/File:Corner_shop_on_Werrington_Road_(A52)_-_geograph.org.uk_-_4578290.jpg',
  },
  commons_geograph_6371204: {
    id: 'commons_geograph_6371204',
    label:
      'Canal near Abbey Hulton, Stoke-on-Trent (Geograph 6371204) (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6371204',
    url: 'https://commons.wikimedia.org/wiki/File:Canal_near_Abbey_Hulton,_Stoke-on-Trent_-_geograph.org.uk_-_6371204.jpg',
  },
  commons_geograph_5607390: {
    id: 'commons_geograph_5607390',
    label:
      'Red Lion, Bucknall (2017) (Geograph 5607390) (6 November 2017, Samuel Bateman; unlisted building per Planning Data API at 53.02282, -2.14203)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5607390',
    url: 'https://commons.wikimedia.org/wiki/File:Red_Lion,_Bucknall_(2017)_-_geograph.org.uk_-_5607390.jpg',
  },
  commons_geograph_5618068: {
    id: 'commons_geograph_5618068',
    label:
      'Red Lion, Bucknall (2017) (Geograph 5618068) (1 December 2017, Samuel Bateman; unlisted building per Planning Data API at 53.02291, -2.14203)',
    repository: 'Wikimedia Commons / Geograph',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5618068',
    url: 'https://commons.wikimedia.org/wiki/File:Red_Lion,_Bucknall_(2017)_-_geograph.org.uk_-_5618068.jpg',
  },
  crt_bw192_3_1_23_1_3: {
    id: 'crt_bw192_3_1_23_1_3',
    label:
      'Canal & River Trust BW192/3/1/23/1/3: Black and white photograph showing a Davis Brothers horse boat at Consall turnover bridge in the Chu (1918)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/3',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.3',
  },
  crt_bw192_3_1_23_1_8: {
    id: 'crt_bw192_3_1_23_1_8',
    label:
      'Canal & River Trust BW192/3/1/23/1/8: Black and white photograph showing a steam passenger train travelling on the railway track by the si (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/8',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.8',
  },
  crt_bw192_3_1_2_13_17: {
    id: 'crt_bw192_3_1_2_13_17',
    label:
      'Canal & River Trust BW192/3/1/2/13/17: Black and white photograph taken by Cyril Arapoff showing a stretch of canal on the Burslem Arm of t (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/17',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.17',
  },
  crt_bw192_3_1_23_5_15: {
    id: 'crt_bw192_3_1_23_5_15',
    label:
      'Canal & River Trust BW192/3/1/23/5/15: Black and white photograph showing the completed railway viaduct [same viaduct as in BW192/3/1/23/5/ (1917)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/15',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.15',
  },
  crt_bw192_3_1_2_13_22: {
    id: 'crt_bw192_3_1_2_13_22',
    label:
      'Canal & River Trust BW192/3/1/2/13/22: Black and white photograph taken by Cyril Arapoff showing bottle-kilns and warehouses of the Trent N (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/22',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.22',
  },
  crt_bw110_1_16: {
    id: 'crt_bw110_1_16',
    label:
      'Canal & River Trust BW110/1/16: List of signatures of owners and occupiers certifying they have seen plan of proposed canal from Cal (26 September 1796)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW110/1/16',
    url: 'https://collections.canalrivertrust.org.uk/bw110.1.16',
  },
  crt_bw192_3_1_2_13_21: {
    id: 'crt_bw192_3_1_2_13_21',
    label:
      'Canal & River Trust BW192/3/1/2/13/21: Black and white photograph taken by Cyril Arapoff showing bottle-kilns and warehouses of the Trent N (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/21',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.21',
  },
  crt_bw192_3_2_1_30_3: {
    id: 'crt_bw192_3_2_1_30_3',
    label:
      'Canal & River Trust BW192/3/2/1/30/3: Black and white photograph showing the bottom of the Anderton Lift on the Trent and Mersey Canal, th (c.1908)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/3',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.3',
  },
  crt_bw192_3_2_1_30_2: {
    id: 'crt_bw192_3_2_1_30_2',
    label:
      'Canal & River Trust BW192/3/2/1/30/2: Black and white photograph taken from beside the canal at one end of the parallel locks. (1951)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/2',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.2',
  },
  crt_bw192_3_2_1_30_4: {
    id: 'crt_bw192_3_2_1_30_4',
    label:
      'Canal & River Trust BW192/3/2/1/30/4: Black and white photograph showing the building of a new aqueduct at Croxton in Middlewich on the Tr (Undated)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/4',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.4',
  },
  crt_bw200_1_18_4: {
    id: 'crt_bw200_1_18_4',
    label:
      'Canal & River Trust BW200/1/18/4: Views of a wooden lift bridge [possibly bridge 30] and of swans on the canal (1958)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW200/1/18/4',
    url: 'https://collections.canalrivertrust.org.uk/bw200.1.18.4',
  },
  crt_bw192_3_2_1_30_1: {
    id: 'crt_bw192_3_2_1_30_1',
    label:
      'Canal & River Trust BW192/3/2/1/30/1: Black and white photograph looking across the canal towards the brick arch roving bridge. (1950)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.1',
  },
  crt_bw192_3_1_2_13_20: {
    id: 'crt_bw192_3_1_2_13_20',
    label:
      'Canal & River Trust BW192/3/1/2/13/20: Black and white photograph taken by Cyril Arapoff at the Burslem Arm of the Trent and Mersey Canal. (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/20',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.20',
  },
  crt_bw192_3_2_1_30_12: {
    id: 'crt_bw192_3_2_1_30_12',
    label:
      'Canal & River Trust BW192/3/2/1/30/12: Black and white photograph taken from beside the canal, the stern and cabin of the boat are in the f (c.1950)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/12',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.12',
  },
  crt_bw192_3_2_1_30_10: {
    id: 'crt_bw192_3_2_1_30_10',
    label:
      'Canal & River Trust BW192/3/2/1/30/10: Black and white photograph taken from above the canal, shows the stern of the Fellows, Morton & Clay (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/10',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.10',
  },
  crt_bw192_3_2_1_30_6: {
    id: 'crt_bw192_3_2_1_30_6',
    label:
      'Canal & River Trust BW192/3/2/1/30/6: Black and white photograph taken from beside the Trent and Mersey Canal, there are 2 engineers depar (Undated)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/6',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.6',
  },
  crt_bw192_3_2_1_30_5: {
    id: 'crt_bw192_3_2_1_30_5',
    label:
      'Canal & River Trust BW192/3/2/1/30/5: Black and white photograph showing the site of a burst at Marbury on the Trent and Mersey Canal, the (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/5',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.5',
  },
  crt_bw192_3_2_1_30_7: {
    id: 'crt_bw192_3_2_1_30_7',
    label:
      'Canal & River Trust BW192/3/2/1/30/7: Black and white photograph showing a group of men stood posing for the photograph, some of the men a (Undated)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/7',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.7',
  },
  crt_bw192_3_2_1_30_8: {
    id: 'crt_bw192_3_2_1_30_8',
    label:
      'Canal & River Trust BW192/3/2/1/30/8: Black and white photograph taken from beside the canal at one end of the lock, shows the Fellows, Mo (1958)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/8',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.8',
  },
  crt_bw192_3_2_1_30_9: {
    id: 'crt_bw192_3_2_1_30_9',
    label:
      'Canal & River Trust BW192/3/2/1/30/9: Black and white photograph taken from above the canal, shows the stern of the Fellows, Morton & Clay (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/9',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.9',
  },
  crt_bw192_3_2_1_30_13: {
    id: 'crt_bw192_3_2_1_30_13',
    label:
      'Canal & River Trust BW192/3/2/1/30/13: Black and white photograph showing the lift and aqueduct in the middle distance, there are boats and (1960)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/13',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.13',
  },
  crt_bw192_3_2_1_30_15: {
    id: 'crt_bw192_3_2_1_30_15',
    label:
      'Canal & River Trust BW192/3/2/1/30/15: Black and white photograph looking down on the tug which is travelling along the caisson. (1960)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/15',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.15',
  },
  crt_bw192_3_2_1_30_17: {
    id: 'crt_bw192_3_2_1_30_17',
    label:
      'Canal & River Trust BW192/3/2/1/30/17: Black and white photograph taken at the bottom of the lift soon after the change over to electric po (c.1910)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/17',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.17',
  },
  crt_bw192_3_2_1_30_14: {
    id: 'crt_bw192_3_2_1_30_14',
    label:
      'Canal & River Trust BW192/3/2/1/30/14: Black and white photograph, there are a pair of narrowboats at the entrance to the lift including th (1960)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/14',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.14',
  },
  crt_bw192_3_2_1_30_16: {
    id: 'crt_bw192_3_2_1_30_16',
    label:
      'Canal & River Trust BW192/3/2/1/30/16: Black and white photograph showing huge gear wheels at the top of the Anderton Lift, there are 3 wor (c.1910)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/16',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.16',
  },
  crt_bw192_3_2_1_30_21: {
    id: 'crt_bw192_3_2_1_30_21',
    label:
      'Canal & River Trust BW192/3/2/1/30/21: Black and white photograph showing a damaged North Stafforshire Railway boat in the subsidence at Ma (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/21',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.21',
  },
  crt_bw192_3_2_1_30_19: {
    id: 'crt_bw192_3_2_1_30_19',
    label:
      'Canal & River Trust BW192/3/2/1/30/19: Black and white photograph showing workmen and a North Stafforshire Railway boat damaged on the cana (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/19',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.19',
  },
  crt_bw192_3_2_1_30_23: {
    id: 'crt_bw192_3_2_1_30_23',
    label:
      'Canal & River Trust BW192/3/2/1/30/23: Black and white photograph showing damaged North Stafforshire Railway boats in the subsidence at Mar (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/23',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.23',
  },
  crt_bw192_3_2_1_30_18: {
    id: 'crt_bw192_3_2_1_30_18',
    label:
      'Canal & River Trust BW192/3/2/1/30/18: Black and white photograph showing the British Waterways Board maintenance butty entering the lock w (1950–1960)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/18',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.18',
  },
  crt_bw192_3_2_1_30_24: {
    id: 'crt_bw192_3_2_1_30_24',
    label:
      'Canal & River Trust BW192/3/2/1/30/24: Black and white photograph showing damaged North Stafforshire Railway boats in the subsidence at Mar (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/24',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.24',
  },
  crt_bw192_3_2_1_30_20: {
    id: 'crt_bw192_3_2_1_30_20',
    label:
      'Canal & River Trust BW192/3/2/1/30/20: Black and white photograph showing workmen and a North Staffordshire Railway maintenance boat on the (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/20',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.20',
  },
  crt_bw192_3_2_1_30_29: {
    id: 'crt_bw192_3_2_1_30_29',
    label:
      'Canal & River Trust BW192/3/2/1/30/29: Black and white photograph showing a pair of narrowboats travelling along the Trent and Mersey Canal (c.1960)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/29',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.29',
  },
  crt_bw192_3_2_1_30_26: {
    id: 'crt_bw192_3_2_1_30_26',
    label:
      'Canal & River Trust BW192/3/2/1/30/26: Black and white photograph of the Anderton Lift before alterations took place, there are men visible (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/26',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.26',
  },
  crt_bw192_3_2_1_30_28: {
    id: 'crt_bw192_3_2_1_30_28',
    label:
      'Canal & River Trust BW192/3/2/1/30/28: Black and white photograph taken from below the lift beside the River Weaver, shows the hydraulic li (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/28',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.28',
  },
  crt_bw192_3_2_1_30_27: {
    id: 'crt_bw192_3_2_1_30_27',
    label:
      'Canal & River Trust BW192/3/2/1/30/27: Black and white photograph of the Anderton Lift where alterations to the electric drive have taken p (1908)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/27',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.27',
  },
  crt_bw192_3_2_1_30_25: {
    id: 'crt_bw192_3_2_1_30_25',
    label:
      'Canal & River Trust BW192/3/2/1/30/25: Black and white photograph showing barges on the River Weaver below the Anderton Lift before alterat (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/25',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.25',
  },
  crt_bw192_3_2_1_30_22: {
    id: 'crt_bw192_3_2_1_30_22',
    label:
      'Canal & River Trust BW192/3/2/1/30/22: Black and white photograph showing damaged North Stafforshire Railway boats in the subsidence at Mar (21 July 1907)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/22',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.22',
  },
  crt_bw192_3_1_23_1_2: {
    id: 'crt_bw192_3_1_23_1_2',
    label:
      'Canal & River Trust BW192/3/1/23/1/2: Black and white photograph taken from above the canal showing the boat being towed in the Churnet Va (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/2',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.2',
  },
  crt_bw192_3_2_1_30_32: {
    id: 'crt_bw192_3_2_1_30_32',
    label:
      'Canal & River Trust BW192/3/2/1/30/32: Black and white photograph taken from the towpath, shows the steam tug having just exited the tunnel (1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/32',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.32',
  },
  crt_bw192_3_2_1_30_34: {
    id: 'crt_bw192_3_2_1_30_34',
    label:
      'Canal & River Trust BW192/3/2/1/30/34: Black and white photograph showing the entrance to the tunnel at Dutton on the Trent and Mersey Cana (c.1910s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/34',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.34',
  },
  crt_bw192_3_1_23_1_4: {
    id: 'crt_bw192_3_1_23_1_4',
    label:
      'Canal & River Trust BW192/3/1/23/1/4: Black and white photograph showing people bathing from a boat and a landing stage in the Rudyard Res (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/4',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.4',
  },
  crt_bw192_3_2_1_30_33: {
    id: 'crt_bw192_3_2_1_30_33',
    label:
      'Canal & River Trust BW192/3/2/1/30/33: Black and white photograph showing the entrance to the tunnel at Dutton on the Trent and Mersey Cana (1905)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/33',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.33',
  },
  crt_bw192_3_2_1_30_30: {
    id: 'crt_bw192_3_2_1_30_30',
    label:
      'Canal & River Trust BW192/3/2/1/30/30: Black and white photograph showing a pair of Grand Union Canal Carrying Company narrowboats reversin (Undated)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/30',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.30',
  },
  crt_bw192_3_1_23_1_7: {
    id: 'crt_bw192_3_1_23_1_7',
    label:
      'Canal & River Trust BW192/3/1/23/1/7: Black and white photograph taken from the side of the reservoir, the rowing boat is in the foregroun (c.1920s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/7',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.7',
  },
  crt_bw192_3_2_1_30_35: {
    id: 'crt_bw192_3_2_1_30_35',
    label:
      'Canal & River Trust BW192/3/2/1/30/35: Black and white photograph showing the sailing flat "Thompson" in a basin at the bottom of the lift, (c.1890)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/2/1/30/35',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.2.1.30.35',
  },
  crt_bw192_3_1_23_1_5: {
    id: 'crt_bw192_3_1_23_1_5',
    label:
      'Canal & River Trust BW192/3/1/23/1/5: Black and white photograph taken in winter showing crowds of people walking on Rudyard Reservoir whi (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/5',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.5',
  },
  crt_bw192_3_1_23_1_9: {
    id: 'crt_bw192_3_1_23_1_9',
    label:
      'Canal & River Trust BW192/3/1/23/1/9: Black and white photograph showing Victorian crowds walking and sitting alongside Rudyard Lake. (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/9',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.9',
  },
  crt_bw192_3_1_23_5_4: {
    id: 'crt_bw192_3_1_23_5_4',
    label:
      'Canal & River Trust BW192/3/1/23/5/4: Black and white photograph showing Soote Hill Bridge number 200 on the Trent and Mersey Canal at Bar (1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/4',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.4',
  },
  crt_bw192_3_1_23_1_6: {
    id: 'crt_bw192_3_1_23_1_6',
    label:
      'Canal & River Trust BW192/3/1/23/1/6: Black and white photograph showing Rudyard Reservoir and the surrounding area by the Caldon Canal. T (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/1/6',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.1.6',
  },
  crt_bw192_3_1_23_5_3: {
    id: 'crt_bw192_3_1_23_5_3',
    label:
      'Canal & River Trust BW192/3/1/23/5/3: Black and white photograph showing a scene at Preston Brook Bridge on the Trent and Mersey Canal. Ta (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/3',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.3',
  },
  crt_bw192_3_1_23_5_7: {
    id: 'crt_bw192_3_1_23_5_7',
    label:
      'Canal & River Trust BW192/3/1/23/5/7: Black and white photograph showing the front of the Anderton Boat Lift. Taken looking across the can (1910)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/7',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.7',
  },
  crt_bw192_3_1_23_5_8: {
    id: 'crt_bw192_3_1_23_5_8',
    label:
      'Canal & River Trust BW192/3/1/23/5/8: Black and white photograph showing the Northwich horse boat "Golden Lily" (1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/8',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.8',
  },
  crt_bw192_3_1_23_5_1: {
    id: 'crt_bw192_3_1_23_5_1',
    label:
      'Canal & River Trust BW192/3/1/23/5/1: Black and white photograph taken from the side of the canal showing the front end of the flat which (c.1890)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.1',
  },
  crt_bw192_3_1_23_5_6: {
    id: 'crt_bw192_3_1_23_5_6',
    label:
      'Canal & River Trust BW192/3/1/23/5/6: Black and white photograph taken at the end of the tunnel at Barnton on the Trent and Mersey Canal. (1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/6',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.6',
  },
  crt_bw192_3_1_23_5_5: {
    id: 'crt_bw192_3_1_23_5_5',
    label:
      "Canal & River Trust BW192/3/1/23/5/5: Black and white photograph showing the Anderton Company horse boat 'Marjery' on the Trent and Mersey (c.1920)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/5',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.5',
  },
  crt_bw192_3_1_23_5_9: {
    id: 'crt_bw192_3_1_23_5_9',
    label:
      "Canal & River Trust BW192/3/1/23/5/9: Black and white photograph showing the horse boat 'Gertrude' being towed by a horse on the Trent and (c.1930)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/9',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.9',
  },
  crt_bw192_3_1_23_5_17: {
    id: 'crt_bw192_3_1_23_5_17',
    label:
      "Canal & River Trust BW192/3/1/23/5/17: Black and white photograph showing the wide horse boat 'Agnes' being towed along the Trent and Merse (c.1910)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/17',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.17',
  },
  crt_bw192_3_1_23_5_10: {
    id: 'crt_bw192_3_1_23_5_10',
    label:
      'Canal & River Trust BW192/3/1/23/5/10: Black and white photograph of Middlewich taken from the towpath by the side of the Trent and Mersey (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/10',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.10',
  },
  crt_bw192_3_1_23_5_11: {
    id: 'crt_bw192_3_1_23_5_11',
    label:
      'Canal & River Trust BW192/3/1/23/5/11: Black and white photograph showing the North Staffordshire Railway maintenance boat "Lawton" on the (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/11',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.11',
  },
  crt_bw192_3_1_23_5_18: {
    id: 'crt_bw192_3_1_23_5_18',
    label:
      'Canal & River Trust BW192/3/1/23/5/18: Black and white photograph taken from the towpath showing the Milking Bank Bridge over the Trent and (c.1910)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/18',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.18',
  },
  crt_bw192_3_1_23_5_13: {
    id: 'crt_bw192_3_1_23_5_13',
    label:
      'Canal & River Trust BW192/3/1/23/5/13: Black and white photograph showing boys fishing in a tree lined cutting at Meaford on the Trent and (1910)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/13',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.13',
  },
  crt_bw192_3_1_23_5_14: {
    id: 'crt_bw192_3_1_23_5_14',
    label:
      'Canal & River Trust BW192/3/1/23/5/14: Black and white photograph taken looking across the canal towards the railway viaduct, there is scaf (1917)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/14',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.14',
  },
  crt_bw192_3_1_23_5_19: {
    id: 'crt_bw192_3_1_23_5_19',
    label:
      'Canal & River Trust BW192/3/1/23/5/19: Black and white photograph showing Roving Bridge in the foreground and Bridge number 74 over the can (c.1950s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/19',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.19',
  },
  crt_bw192_3_1_23_5_16: {
    id: 'crt_bw192_3_1_23_5_16',
    label:
      'Canal & River Trust BW192/3/1/23/5/16: Black and white photograph showing the canal wharf at Stone on Trent. Taken from the towpath looking (c.1920)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/16',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.16',
  },
  crt_bw192_3_1_23_5_20: {
    id: 'crt_bw192_3_1_23_5_20',
    label:
      'Canal & River Trust BW192/3/1/23/5/20: Black and white photograph showing a steam passenger launch and rowing boats on the Trent and Mersey (c.1900)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/23/5/20',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.23.5.20',
  },
  crt_bw192_3_1_2_13_2: {
    id: 'crt_bw192_3_1_2_13_2',
    label:
      'Canal & River Trust BW192/3/1/2/13/2: Black and white photograph taken by Cyril Arapoff of the top of the Anderton Boat Lift. Taken opposi (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/2',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.2',
  },
  crt_bw192_3_1_2_13_1: {
    id: 'crt_bw192_3_1_2_13_1',
    label:
      'Canal & River Trust BW192/3/1/2/13/1: Black and white photograph taken by Cyril Arapoff showing an unidentified narrowboat in the top of t (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/1',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.1',
  },
  crt_bw192_3_1_2_13_6: {
    id: 'crt_bw192_3_1_2_13_6',
    label:
      'Canal & River Trust BW192/3/1/2/13/6: Black and white photograph taken by Cyril Arapoff showing the narrowboat "Severn" moored at the bott (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/6',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.6',
  },
  crt_bw192_3_1_2_13_10: {
    id: 'crt_bw192_3_1_2_13_10',
    label:
      'Canal & River Trust BW192/3/1/2/13/10: Black and white photograph taken by Cyril Arapoff of the top basin at the Anderton Lift. Taken from (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/10',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.10',
  },
  crt_bw192_3_1_2_13_5: {
    id: 'crt_bw192_3_1_2_13_5',
    label:
      'Canal & River Trust BW192/3/1/2/13/5: Black and white photograph taken by Cyril Arapoff showing the narrowboat "Severn" moored at the bott (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/5',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.5',
  },
  crt_bw192_3_1_2_13_3: {
    id: 'crt_bw192_3_1_2_13_3',
    label:
      'Canal & River Trust BW192/3/1/2/13/3: Black and white photograph taken by Cyril Arapoff showing an unidentified narrowboat in the top of t (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/3',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.3',
  },
  crt_bw192_3_1_2_13_4: {
    id: 'crt_bw192_3_1_2_13_4',
    label:
      'Canal & River Trust BW192/3/1/2/13/4: Black and white photograph taken by Cyril Arapoff showing one side of the lift, the bow of a steamer (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/4',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.4',
  },
  crt_bw192_3_1_2_13_7: {
    id: 'crt_bw192_3_1_2_13_7',
    label:
      'Canal & River Trust BW192/3/1/2/13/7: Black and white photograph taken by Cyril Arapoff showing 4 unidentified working narrowboats at the (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/7',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.7',
  },
  crt_bw192_3_1_2_13_9: {
    id: 'crt_bw192_3_1_2_13_9',
    label:
      'Canal & River Trust BW192/3/1/2/13/9: Black and white photograph taken by Cyril Arapoff of the top basin at the Anderton Lift. Taken from (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/9',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.9',
  },
  crt_bw192_3_1_2_13_16: {
    id: 'crt_bw192_3_1_2_13_16',
    label:
      'Canal & River Trust BW192/3/1/2/13/16: Black and white photograph taken by Cyril Arapoff showing two entrances to the Harecastle Tunnel on (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/16',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.16',
  },
  crt_bw192_3_1_2_13_19: {
    id: 'crt_bw192_3_1_2_13_19',
    label:
      'Canal & River Trust BW192/3/1/2/13/19: Black and white photograph taken by Cyril Arapoff showing a scene on the Trent and Mersey Canal. Tak (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/19',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.19',
  },
  crt_bw192_3_1_2_13_11: {
    id: 'crt_bw192_3_1_2_13_11',
    label:
      'Canal & River Trust BW192/3/1/2/13/11: Black and white photograph taken by Cyril Arapoff showing 3 working narrowboats at the top of the An (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/11',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.11',
  },
  crt_bw192_3_1_2_13_14: {
    id: 'crt_bw192_3_1_2_13_14',
    label:
      'Canal & River Trust BW192/3/1/2/13/14: Black and white photograph taken by Cyril Arapoff showing 3 working narrowboats at the top of the An (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/14',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.14',
  },
  crt_bw192_3_1_2_13_8: {
    id: 'crt_bw192_3_1_2_13_8',
    label:
      'Canal & River Trust BW192/3/1/2/13/8: Black and white photograph taken by Cyril Arapoff showing 4 unidentified working narrowboats at the (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/8',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.8',
  },
  mace_1958_midlands_news_21051958_duke_edinburgh: {
    id: 'mace_1958_midlands_news_21051958_duke_edinburgh',
    label:
      'MACE Archive: Midlands News: 21.05.1958: Duke of Edinburgh visits Wedgwood Memorial College (1958)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef:
      'MACE Archive: midlands-news-21051958-duke-edinburgh-visits-wedgwood-memorial-college',
    url: 'https://www.macearchive.org/films/midlands-news-21051958-duke-edinburgh-visits-wedgwood-memorial-college',
  },
  mace_1971_atv_today_15031971_report_stoke_preser: {
    id: 'mace_1971_atv_today_15031971_report_stoke_preser',
    label: 'MACE Archive: ATV Today: 15.03.1971: Report from Stoke on preservation of kilns (1971)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-15031971-report-stoke-preservation-kilns',
    url: 'https://www.macearchive.org/films/atv-today-15031971-report-stoke-preservation-kilns',
  },
  crt_bw192_3_1_2_13_24: {
    id: 'crt_bw192_3_1_2_13_24',
    label:
      "Canal & River Trust BW192/3/1/2/13/24: Black and white photograph taken by Cyril Arapoff showing the Anderton Canal Carrying Company's Whar (c.1930s)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/24',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.24',
  },
  crt_bw192_3_1_2_13_25: {
    id: 'crt_bw192_3_1_2_13_25',
    label:
      "Canal & River Trust BW192/3/1/2/13/25: Black and white photograph taken by Cyril Arapoff showing the Anderton Canal Carrying Company's Whar (c.1930s)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/25',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.25',
  },
  crt_bw192_3_1_2_13_23: {
    id: 'crt_bw192_3_1_2_13_23',
    label:
      "Canal & River Trust BW192/3/1/2/13/23: Black and white photograph taken by Cyril Arapoff showing the Anderton Canal Carrying Company's Whar (c.1930s)",
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/23',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.23',
  },
  crt_bw192_3_1_2_13_18: {
    id: 'crt_bw192_3_1_2_13_18',
    label:
      'Canal & River Trust BW192/3/1/2/13/18: Black and white photograph taken by Cyril Arapoff showing spoil heaps and swans by the Trent and Mer (c.1930s)',
    repository: 'Canal & River Trust Collections',
    sourceTier: 'primary',
    archiveRef: 'BW192/3/1/2/13/18',
    url: 'https://collections.canalrivertrust.org.uk/bw192.3.1.2.13.18',
  },
  mace_1913_royal_tour_through_potteries: {
    id: 'mace_1913_royal_tour_through_potteries',
    label: 'MACE Archive: The Royal Tour Through the Potteries (1913)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: royal-tour-through-potteries',
    url: 'https://www.macearchive.org/films/royal-tour-through-potteries',
  },
  mace_1966_midlands_news_10031966_lord_mayor_stok: {
    id: 'mace_1966_midlands_news_10031966_lord_mayor_stok',
    label: 'MACE Archive: Midlands News: 10.03.1966: Lord Mayor of Stoke on Trent (1966)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-10031966-lord-mayor-stoke-trent',
    url: 'https://www.macearchive.org/films/midlands-news-10031966-lord-mayor-stoke-trent',
  },
  mace_1974_atv_today_21051974_shortage_statues_st: {
    id: 'mace_1974_atv_today_21051974_shortage_statues_st',
    label: 'MACE Archive: ATV Today: 21.05.1974: Shortage of statues in Stoke on Trent (1974)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-21051974-shortage-statues-stoke-trent',
    url: 'https://www.macearchive.org/films/atv-today-21051974-shortage-statues-stoke-trent',
  },
  mace_1965_midlands_news_30061965_princess_margar: {
    id: 'mace_1965_midlands_news_30061965_princess_margar',
    label: 'MACE Archive: Midlands News: 30.06.1965: Princess Margaret at Stoke (1965)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-30061965-princess-margaret-stoke',
    url: 'https://www.macearchive.org/films/midlands-news-30061965-princess-margaret-stoke',
  },
  mace_1964_midland_montage_30071964_wakes_fortnig: {
    id: 'mace_1964_midland_montage_30071964_wakes_fortnig',
    label: 'MACE Archive: Midland Montage: 30.07.1964: Wakes Fortnight (1964)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midland-montage-30071964-wakes-fortnight',
    url: 'https://www.macearchive.org/films/midland-montage-30071964-wakes-fortnight',
  },
  mace_1973_atv_today_31011973_student_protest_mar: {
    id: 'mace_1973_atv_today_31011973_student_protest_mar',
    label: 'MACE Archive: ATV Today: 31.01.1973: Student protest march Stoke-on-Trent (1973)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-31011973-student-protest-march-stoke-trent',
    url: 'https://www.macearchive.org/films/atv-today-31011973-student-protest-march-stoke-trent',
  },
  mace_1960_midlands_news_04041960_stoke_trent_wom: {
    id: 'mace_1960_midlands_news_04041960_stoke_trent_wom',
    label:
      'MACE Archive: Midlands News: 04.04.1960: Stoke-on-Trent woman leaving for South Africa (1960)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-04041960-stoke-trent-woman-leaving-south-africa',
    url: 'https://www.macearchive.org/films/midlands-news-04041960-stoke-trent-woman-leaving-south-africa',
  },
  mace_1971_atv_today_24081971_potteries_road_cons: {
    id: 'mace_1971_atv_today_24081971_potteries_road_cons',
    label: 'MACE Archive: ATV Today: 24.08.1971: Potteries Road Construction (1971)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-24081971-potteries-road-construction',
    url: 'https://www.macearchive.org/films/atv-today-24081971-potteries-road-construction',
  },
  mace_1985_central_news_east_01051985_pottery: {
    id: 'mace_1985_central_news_east_01051985_pottery',
    label: 'MACE Archive: Central News East: 01.05.1985: Pottery (1985)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: central-news-east-01051985-pottery',
    url: 'https://www.macearchive.org/films/central-news-east-01051985-pottery',
  },
  mace_1971_atv_today_02121971_slums_and_derelict: {
    id: 'mace_1971_atv_today_02121971_slums_and_derelict',
    label:
      'MACE Archive: ATV Today: 02.12.1971: Slums and Derelict Buildings in Stoke-on-Trent (1971)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-02121971-slums-and-derelict-buildings-stoke-trent',
    url: 'https://www.macearchive.org/films/atv-today-02121971-slums-and-derelict-buildings-stoke-trent',
  },
  mace_2025_back_back: {
    id: 'mace_2025_back_back',
    label: 'MACE Archive: Back to Back (2025)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: back-back',
    url: 'https://www.macearchive.org/films/back-back',
  },
  mace_1982_central_news_15121982_potteries_recess: {
    id: 'mace_1982_central_news_15121982_potteries_recess',
    label: 'MACE Archive: Central News: 15.12.1982: Potteries Recession (1982)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: central-news-15121982-potteries-recession',
    url: 'https://www.macearchive.org/films/central-news-15121982-potteries-recession',
  },
  mace_1975_atv_today_24041975_pottery_museum_long: {
    id: 'mace_1975_atv_today_24041975_pottery_museum_long',
    label:
      'MACE Archive: ATV Today: 24.04.1975: Pottery Museum at Longton, Stoke on Trent Opened (1975)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-24041975-pottery-museum-longton-stoke-trent-opened',
    url: 'https://www.macearchive.org/films/atv-today-24041975-pottery-museum-longton-stoke-trent-opened',
  },
  mace_1975_atv_today_22101975_lord_snowdon_visiti: {
    id: 'mace_1975_atv_today_22101975_lord_snowdon_visiti',
    label:
      'MACE Archive: ATV Today: 22.10.1975: Lord Snowdon visiting the Royal Doulton pottery works (1975)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef:
      'MACE Archive: atv-today-22101975-lord-snowdon-visiting-royal-doulton-pottery-works',
    url: 'https://www.macearchive.org/films/atv-today-22101975-lord-snowdon-visiting-royal-doulton-pottery-works',
  },
  mace_1967_midlands_news_03111967_ray_gunter_visi: {
    id: 'mace_1967_midlands_news_03111967_ray_gunter_visi',
    label: 'MACE Archive: Midlands News: 03.11.1967: Ray Gunter Visits Royal Doulton (1967)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: midlands-news-03111967-ray-gunter-visits-royal-doulton',
    url: 'https://www.macearchive.org/films/midlands-news-03111967-ray-gunter-visits-royal-doulton',
  },
  mace_2025_something_treasure_bottle_kilns_and_ir: {
    id: 'mace_2025_something_treasure_bottle_kilns_and_ir',
    label: 'MACE Archive: Something to Treasure [Bottle Kilns and Ironstone] (2025)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: something-treasure-bottle-kilns-and-ironstone',
    url: 'https://www.macearchive.org/films/something-treasure-bottle-kilns-and-ironstone',
  },
  mace_1969_atv_today_26111969_longton_spiritualis: {
    id: 'mace_1969_atv_today_26111969_longton_spiritualis',
    label: 'MACE Archive: ATV Today: 26.11.1969: Longton Spiritualists Church (1969)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-26111969-longton-spiritualists-church',
    url: 'https://www.macearchive.org/films/atv-today-26111969-longton-spiritualists-church',
  },
  mace_1972_atv_today_24011972_miners_strike: {
    id: 'mace_1972_atv_today_24011972_miners_strike',
    label: 'MACE Archive: ATV Today: 24.01.1972: Miners Strike (1972)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-24011972-miners-strike',
    url: 'https://www.macearchive.org/films/atv-today-24011972-miners-strike',
  },
  mace_2025_mauing_saggar: {
    id: 'mace_2025_mauing_saggar',
    label: "MACE Archive: Mau'ing the Saggar (2025)",
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: mauing-saggar',
    url: 'https://www.macearchive.org/films/mauing-saggar',
  },
  mace_1985_victoria_methodist_sunday_school_queen: {
    id: 'mace_1985_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Sharon Bunn, 1985 (1985)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-sharon-bunn-1985',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-sharon-bunn-1985',
  },
  mace_1978_victoria_methodist_sunday_school_queen: {
    id: 'mace_1978_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Sharon Rowley, 1978 (1978)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-sharon-rowley-1978',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-sharon-rowley-1978',
  },
  mace_1982_central_news_22011982_jollees_nightclu: {
    id: 'mace_1982_central_news_22011982_jollees_nightclu',
    label: 'MACE Archive: Central News: 22.01.1982: Jollees Nightclub (1982)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: central-news-22011982-jollees-nightclub',
    url: 'https://www.macearchive.org/films/central-news-22011982-jollees-nightclub',
  },
  mace_1968_meet_mayor_10111968_stoke_trent: {
    id: 'mace_1968_meet_mayor_10111968_stoke_trent',
    label: 'MACE Archive: Meet The Mayor: 10.11.1968: Stoke on Trent (1968)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: meet-mayor-10111968-stoke-trent',
    url: 'https://www.macearchive.org/films/meet-mayor-10111968-stoke-trent',
  },
  mace_1981_atv_today_03061981_prince_charles_staf: {
    id: 'mace_1981_atv_today_03061981_prince_charles_staf',
    label: 'MACE Archive: ATV Today: 03.06.1981: Prince Charles in Staffordshire (1981)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-03061981-prince-charles-staffordshire',
    url: 'https://www.macearchive.org/films/atv-today-03061981-prince-charles-staffordshire',
  },
  mace_1983_stanley_victoria_methodist_sunday_scho: {
    id: 'mace_1983_stanley_victoria_methodist_sunday_scho',
    label:
      'MACE Archive: Stanley: Victoria Methodist Sunday School Queen, Karen Prunell, 1983 (1983)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: stanley-victoria-methodist-sunday-school-queen-karen-prunell-1983',
    url: 'https://www.macearchive.org/films/stanley-victoria-methodist-sunday-school-queen-karen-prunell-1983',
  },
  mace_1981_victoria_methodist_sunday_school_queen: {
    id: 'mace_1981_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, 1981 (1981)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-1981',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-1981',
  },
  mace_1972_victoria_methodist_sunday_school_queen: {
    id: 'mace_1972_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Susan Smith, 1972 (1972)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-susan-smith-1972',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-susan-smith-1972',
  },
  mace_1977_victoria_methodist_sunday_school_queen: {
    id: 'mace_1977_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Claire Bowyer, 1977 (1977)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-claire-bowyer-1977',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-claire-bowyer-1977',
  },
  mace_1980_victoria_methodist_sunday_school_queen: {
    id: 'mace_1980_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Debra Gibson, 1980 (1980)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-debra-gibson-1980',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-debra-gibson-1980',
  },
  mace_1980_victoria_methodist_sunday_school_queen_2: {
    id: 'mace_1980_victoria_methodist_sunday_school_queen_2',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, c1982 (1980)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-c1982',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-c1982',
  },
  mace_1972_atv_today_26091972_strike_michelin_tyr: {
    id: 'mace_1972_atv_today_26091972_strike_michelin_tyr',
    label: 'MACE Archive: ATV Today: 26.09.1972: Strike at the Michelin Tyre Factory (1972)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-26091972-strike-michelin-tyre-factory',
    url: 'https://www.macearchive.org/films/atv-today-26091972-strike-michelin-tyre-factory',
  },
  mace_1974_atv_today_07011974_esperanto_pub: {
    id: 'mace_1974_atv_today_07011974_esperanto_pub',
    label: 'MACE Archive: ATV Today: 07.01.1974: Esperanto Pub (1974)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: atv-today-07011974-esperanto-pub',
    url: 'https://www.macearchive.org/films/atv-today-07011974-esperanto-pub',
  },
  mace_1979_victoria_methodist_sunday_school_queen: {
    id: 'mace_1979_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Melanie Rowley, 1979 (1979)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-melanie-rowley-1979',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-melanie-rowley-1979',
  },
  mace_1975_victoria_methodist_sunday_school_queen: {
    id: 'mace_1975_victoria_methodist_sunday_school_queen',
    label: 'MACE Archive: Victoria Methodist Sunday School Queen, Jane Barker, 1975 (1975)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-sunday-school-queen-jane-barker-1975',
    url: 'https://www.macearchive.org/films/victoria-methodist-sunday-school-queen-jane-barker-1975',
  },
  mace_1971_victoria_methodist_queen_1971: {
    id: 'mace_1971_victoria_methodist_queen_1971',
    label: 'MACE Archive: Victoria Methodist Queen 1971 (1971)',
    repository: 'Media Archive for Central England (MACE)',
    sourceTier: 'primary',
    archiveRef: 'MACE Archive: victoria-methodist-queen-1971',
    url: 'https://www.macearchive.org/films/victoria-methodist-queen-1971',
  },
  bfa_epw019988: {
    id: 'bfa_epw019988',
    label: 'Britain from Above EPW019988: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019988',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019988',
  },
  bfa_epw019992: {
    id: 'bfa_epw019992',
    label: 'Britain from Above EPW019992: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019992',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019992',
  },
  bfa_epw019993: {
    id: 'bfa_epw019993',
    label: 'Britain from Above EPW019993: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019993',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019993',
  },
  bfa_epw019989: {
    id: 'bfa_epw019989',
    label: 'Britain from Above EPW019989: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019989',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019989',
  },
  bfa_epw019990: {
    id: 'bfa_epw019990',
    label: 'Britain from Above EPW019990: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019990',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019990',
  },
  bfa_epw019994: {
    id: 'bfa_epw019994',
    label: 'Britain from Above EPW019994: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019994',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019994',
  },
  bfa_epw019991: {
    id: 'bfa_epw019991',
    label: 'Britain from Above EPW019991: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019991',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019991',
  },
  bfa_epw026992: {
    id: 'bfa_epw026992',
    label: 'Britain from Above EPW026992: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026992',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026992',
  },
  bfa_epw019996: {
    id: 'bfa_epw019996',
    label: 'Britain from Above EPW019996: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019996',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019996',
  },
  bfa_epw026994: {
    id: 'bfa_epw026994',
    label: 'Britain from Above EPW026994: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026994',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026994',
  },
  bfa_epw026991: {
    id: 'bfa_epw026991',
    label: 'Britain from Above EPW026991: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026991',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026991',
  },
  bfa_epw019995: {
    id: 'bfa_epw019995',
    label: 'Britain from Above EPW019995: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019995',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019995',
  },
  bfa_epw026995: {
    id: 'bfa_epw026995',
    label: 'Britain from Above EPW026995: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026995',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026995',
  },
  bfa_epw019997: {
    id: 'bfa_epw019997',
    label: 'Britain from Above EPW019997: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019997',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019997',
  },
  bfa_epw026993: {
    id: 'bfa_epw026993',
    label: 'Britain from Above EPW026993: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026993',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026993',
  },
  bfa_eaw035044: {
    id: 'bfa_eaw035044',
    label: 'Britain from Above EAW035044: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035044',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035044',
  },
  bfa_epw019998: {
    id: 'bfa_epw019998',
    label: 'Britain from Above EPW019998: The Michelin Tyre Company, Trent Vale, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW019998',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW019998',
  },
  bfa_eaw035041: {
    id: 'bfa_eaw035041',
    label: 'Britain from Above EAW035041: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035041',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035041',
  },
  bfa_eaw035045: {
    id: 'bfa_eaw035045',
    label: 'Britain from Above EAW035045: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035045',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035045',
  },
  bfa_eaw036105: {
    id: 'bfa_eaw036105',
    label:
      'Britain from Above EAW036105: The Michelin Tyre Factory, Trent Vale, from the north-east, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036105',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036105',
  },
  bfa_eaw035043: {
    id: 'bfa_eaw035043',
    label: 'Britain from Above EAW035043: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035043',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035043',
  },
  bfa_epw026999: {
    id: 'bfa_epw026999',
    label:
      'Britain from Above EPW026999: The Michelin Tyre Manufactory and environs, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026999',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026999',
  },
  bfa_epw026998: {
    id: 'bfa_epw026998',
    label:
      'Britain from Above EPW026998: The Michelin Tyre Manufactory and environs, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026998',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026998',
  },
  bfa_epw026996: {
    id: 'bfa_epw026996',
    label: 'Britain from Above EPW026996: The Michelin Tyre Manufactory, Boothen, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW026996',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW026996',
  },
  bfa_eaw035042: {
    id: 'bfa_eaw035042',
    label: 'Britain from Above EAW035042: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035042',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035042',
  },
  bfa_eaw035049: {
    id: 'bfa_eaw035049',
    label: 'Britain from Above EAW035049: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035049',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035049',
  },
  bfa_eaw036107: {
    id: 'bfa_eaw036107',
    label:
      'Britain from Above EAW036107: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036107',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036107',
  },
  bfa_eaw035050: {
    id: 'bfa_eaw035050',
    label: 'Britain from Above EAW035050: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035050',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035050',
  },
  bfa_eaw035047: {
    id: 'bfa_eaw035047',
    label: 'Britain from Above EAW035047: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035047',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035047',
  },
  bfa_eaw035046: {
    id: 'bfa_eaw035046',
    label: 'Britain from Above EAW035046: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035046',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035046',
  },
  bfa_eaw036106: {
    id: 'bfa_eaw036106',
    label:
      'Britain from Above EAW036106: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036106',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036106',
  },
  bfa_eaw036112: {
    id: 'bfa_eaw036112',
    label:
      'Britain from Above EAW036112: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036112',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036112',
  },
  bfa_eaw036113: {
    id: 'bfa_eaw036113',
    label:
      'Britain from Above EAW036113: The Michelin Tyre Factory and environs, Trent Vale, from the north-east, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036113',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036113',
  },
  bfa_eaw036111: {
    id: 'bfa_eaw036111',
    label:
      'Britain from Above EAW036111: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036111',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036111',
  },
  bfa_eaw045902: {
    id: 'bfa_eaw045902',
    label:
      'Britain from Above EAW045902: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045902',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045902',
  },
  bfa_eaw045903: {
    id: 'bfa_eaw045903',
    label:
      'Britain from Above EAW045903: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045903',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045903',
  },
  bfa_eaw035048: {
    id: 'bfa_eaw035048',
    label: 'Britain from Above EAW035048: The Michelin Tyre Factory, Stoke-on-Trent, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW035048',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW035048',
  },
  bfa_eaw036109: {
    id: 'bfa_eaw036109',
    label:
      'Britain from Above EAW036109: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036109',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036109',
  },
  bfa_eaw045907: {
    id: 'bfa_eaw045907',
    label:
      'Britain from Above EAW045907: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045907',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045907',
  },
  bfa_eaw036108: {
    id: 'bfa_eaw036108',
    label:
      'Britain from Above EAW036108: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036108',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036108',
  },
  bfa_eaw036110: {
    id: 'bfa_eaw036110',
    label:
      'Britain from Above EAW036110: The Michelin Tyre Factory, Trent Vale, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW036110',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW036110',
  },
  bfa_eaw045910: {
    id: 'bfa_eaw045910',
    label:
      'Britain from Above EAW045910: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045910',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045910',
  },
  bfa_eaw045905: {
    id: 'bfa_eaw045905',
    label:
      'Britain from Above EAW045905: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045905',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045905',
  },
  bfa_epw047618: {
    id: 'bfa_epw047618',
    label:
      'Britain from Above EPW047618: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047618',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047618',
  },
  bfa_eaw045908: {
    id: 'bfa_eaw045908',
    label:
      'Britain from Above EAW045908: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045908',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045908',
  },
  bfa_eaw045904: {
    id: 'bfa_eaw045904',
    label:
      'Britain from Above EAW045904: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045904',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045904',
  },
  bfa_eaw045911: {
    id: 'bfa_eaw045911',
    label:
      'Britain from Above EAW045911: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045911',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045911',
  },
  bfa_eaw045909: {
    id: 'bfa_eaw045909',
    label:
      'Britain from Above EAW045909: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045909',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045909',
  },
  bfa_eaw045906: {
    id: 'bfa_eaw045906',
    label:
      'Britain from Above EAW045906: The W.T. Copeland & Sons Ltd Spode Works and environs, Stoke-on-Trent, 1952. This image was marked by Aerofilms Ltd for photo editing. (1952)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW045906',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW045906',
  },
  bfa_epw047619: {
    id: 'bfa_epw047619',
    label:
      'Britain from Above EPW047619: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047619',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047619',
  },
  bfa_epw047621: {
    id: 'bfa_epw047621',
    label:
      'Britain from Above EPW047621: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047621',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047621',
  },
  bfa_epw028016: {
    id: 'bfa_epw028016',
    label:
      'Britain from Above EPW028016: Newcastle Street and the town centre, Burslem, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028016',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028016',
  },
  bfa_epw047620: {
    id: 'bfa_epw047620',
    label:
      'Britain from Above EPW047620: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047620',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047620',
  },
  bfa_epw047617: {
    id: 'bfa_epw047617',
    label:
      'Britain from Above EPW047617: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047617',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047617',
  },
  bfa_epw047616: {
    id: 'bfa_epw047616',
    label:
      'Britain from Above EPW047616: Flint Mill and Refuse Destructor off Federation Road, Burslem, 1935 (1935)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW047616',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW047616',
  },
  bfa_epw045344: {
    id: 'bfa_epw045344',
    label:
      'Britain from Above EPW045344: The T and R Boote Ltd Potteries and Manufactory, Burslem, 1934 (1934)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045344',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045344',
  },
  bfa_epw028017: {
    id: 'bfa_epw028017',
    label:
      'Britain from Above EPW028017: The Royal Pottery (Earthenware) and the town centre, Burslem, 1929 (1929)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW028017',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW028017',
  },
  bfa_eaw027934: {
    id: 'bfa_eaw027934',
    label:
      'Britain from Above EAW027934: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027934',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027934',
  },
  bfa_epw045342: {
    id: 'bfa_epw045342',
    label:
      'Britain from Above EPW045342: The T and R Boote Ltd Potteries and Manufactory, Burslem, 1934 (1934)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045342',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045342',
  },
  bfa_epw045345: {
    id: 'bfa_epw045345',
    label:
      'Britain from Above EPW045345: The T and R Boote Ltd Potteries and Manufactory, Burslem, 1934 (1934)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045345',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045345',
  },
  bfa_eaw027933: {
    id: 'bfa_eaw027933',
    label:
      'Britain from Above EAW027933: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027933',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027933',
  },
  bfa_epw045343: {
    id: 'bfa_epw045343',
    label:
      'Britain from Above EPW045343: The T and R Boote Ltd Potteries and Manufactory, Burslem, 1934 (1934)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045343',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045343',
  },
  bfa_eaw027932: {
    id: 'bfa_eaw027932',
    label:
      'Britain from Above EAW027932: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027932',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027932',
  },
  bfa_eaw027935: {
    id: 'bfa_eaw027935',
    label:
      'Britain from Above EAW027935: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027935',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027935',
  },
  bfa_eaw038485: {
    id: 'bfa_eaw038485',
    label:
      'Britain from Above EAW038485: The Albany and Harvey Potteries, Burslem, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038485',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038485',
  },
  bfa_eaw027938: {
    id: 'bfa_eaw027938',
    label:
      'Britain from Above EAW027938: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image has been produced from a damaged negative. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027938',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027938',
  },
  bfa_epw045341: {
    id: 'bfa_epw045341',
    label:
      'Britain from Above EPW045341: The T and R Boote Ltd Potteries and Manufactory, Burslem, 1934 (1934)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW045341',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW045341',
  },
  bfa_eaw027937: {
    id: 'bfa_eaw027937',
    label:
      'Britain from Above EAW027937: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027937',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027937',
  },
  bfa_eaw039842: {
    id: 'bfa_eaw039842',
    label:
      'Britain from Above EAW039842: The Victoria Estate, Kirkhams and environs, Whitefield, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW039842',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW039842',
  },
  bfa_eaw027936: {
    id: 'bfa_eaw027936',
    label:
      'Britain from Above EAW027936: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image was marked by Aerofilms Ltd for photo editing. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027936',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027936',
  },
  bfa_eaw038487: {
    id: 'bfa_eaw038487',
    label:
      'Britain from Above EAW038487: The Albany and Harvey Potteries off Moorland Road, Burslem, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038487',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038487',
  },
  bfa_eaw027939: {
    id: 'bfa_eaw027939',
    label:
      'Britain from Above EAW027939: The Richards Tiles Ltd Flint Mill, Burslem, 1950. This image has been produced from a damaged negative. (1950)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW027939',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW027939',
  },
  bfa_eaw038488: {
    id: 'bfa_eaw038488',
    label:
      'Britain from Above EAW038488: The Albany and Harvey Potteries and environs, Burslem, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038488',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038488',
  },
  bfa_eaw038491: {
    id: 'bfa_eaw038491',
    label:
      'Britain from Above EAW038491: The Albany and Harvey Potteries and environs, Burslem, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038491',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038491',
  },
  bfa_eaw038495: {
    id: 'bfa_eaw038495',
    label:
      'Britain from Above EAW038495: The Kirkhams Ltd Earthenware Factory and environs, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038495',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038495',
  },
  bfa_epw036113: {
    id: 'bfa_epw036113',
    label:
      'Britain from Above EPW036113: The town, Burslem, 1931. This image has been produced from a copy-negative. (1931)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW036113',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW036113',
  },
  bfa_eaw039838: {
    id: 'bfa_eaw039838',
    label:
      'Britain from Above EAW039838: Kirkhams, Heaton Park Reservoir and environs, Whitefield, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW039838',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW039838',
  },
  bfa_eaw038493: {
    id: 'bfa_eaw038493',
    label:
      'Britain from Above EAW038493: The Kirkhams Ltd Earthenware Factory and environs, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038493',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038493',
  },
  bfa_eaw039837: {
    id: 'bfa_eaw039837',
    label: 'Britain from Above EAW039837: Kirkhams and environs, Whitefield, 1951 (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW039837',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW039837',
  },
  bfa_epw020009: {
    id: 'bfa_epw020009',
    label:
      'Britain from Above EPW020009: The North Staffordshire Royal Infirmary, Hartshill, from the south-west, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020009',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020009',
  },
  bfa_epw020067: {
    id: 'bfa_epw020067',
    label:
      'Britain from Above EPW020067: Public Assistance Institution (City General Hospital), Hartshill, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020067',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020067',
  },
  bfa_eaw038496: {
    id: 'bfa_eaw038496',
    label:
      'Britain from Above EAW038496: The Kirkhams Ltd Earthenware Factory, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038496',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038496',
  },
  bfa_epw020014: {
    id: 'bfa_epw020014',
    label:
      'Britain from Above EPW020014: The North Staffordshire Royal Infirmary, Hartshill, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020014',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020014',
  },
  bfa_epw020011: {
    id: 'bfa_epw020011',
    label:
      'Britain from Above EPW020011: Greatbach Avenue and the North Staffordshire Blind and Deaf School, Hartshill, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020011',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020011',
  },
  bfa_eaw038494: {
    id: 'bfa_eaw038494',
    label:
      'Britain from Above EAW038494: The Kirkhams Ltd Earthenware Factory, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038494',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038494',
  },
  bfa_epw042882: {
    id: 'bfa_epw042882',
    label:
      'Britain from Above EPW042882: Jees Granite and Brick Company Hartshill Quarries and surrounding countryside, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042882',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042882',
  },
  bfa_epw020063: {
    id: 'bfa_epw020063',
    label: 'Britain from Above EPW020063: Hartshill Road and surroundings, Hartshill, 1927 (1927)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020063',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020063',
  },
  bfa_epw042883: {
    id: 'bfa_epw042883',
    label:
      'Britain from Above EPW042883: Jees Granite and Brick Company Hartshill Quarries and surrounding countryside, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042883',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042883',
  },
  bfa_eaw038497: {
    id: 'bfa_eaw038497',
    label:
      'Britain from Above EAW038497: The Kirkhams Ltd Earthenware Factory, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038497',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038497',
  },
  bfa_epw042885: {
    id: 'bfa_epw042885',
    label:
      'Britain from Above EPW042885: Jees Granite and Brick Company Hartshill Quarries and surrounding countryside, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042885',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042885',
  },
  bfa_eaw038499: {
    id: 'bfa_eaw038499',
    label:
      'Britain from Above EAW038499: The Kirkhams Ltd Earthenware Factory, Stoke-on-Trent, 1951. This image has been produced from a print marked by Aerofilms Ltd for photo editing. (1951)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EAW038499',
    url: 'https://www.britainfromabove.org.uk/en/image/EAW038499',
  },
  bfa_epw042884: {
    id: 'bfa_epw042884',
    label:
      'Britain from Above EPW042884: Jees Granite and Brick Company Hartshill Quarries and surrounding countryside, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042884',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042884',
  },
  bfa_epw043451: {
    id: 'bfa_epw043451',
    label: 'Britain from Above EPW043451: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043451',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043451',
  },
  bfa_epw043450: {
    id: 'bfa_epw043450',
    label: 'Britain from Above EPW043450: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043450',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043450',
  },
  bfa_epw043449: {
    id: 'bfa_epw043449',
    label: 'Britain from Above EPW043449: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043449',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043449',
  },
  bfa_epw054093: {
    id: 'bfa_epw054093',
    label:
      'Britain from Above EPW054093: The Dominican Convent, Hartshill Road and environs, Hartshill, 1937 (1937)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW054093',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW054093',
  },
  bfa_epw042886: {
    id: 'bfa_epw042886',
    label:
      'Britain from Above EPW042886: Jees Granite and Brick Company Hartshill Quarries and surrounding countryside, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW042886',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW042886',
  },
  bfa_epw006126: {
    id: 'bfa_epw006126',
    label:
      'Britain from Above EPW006126: Peter Mathieson and Sons Ltd Perambulator Works, New Basford, 1921 (1921)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW006126',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW006126',
  },
  bfa_epw006125: {
    id: 'bfa_epw006125',
    label: "Britain from Above EPW006125: Shipstone's Mineral Waters, New Basford, 1921 (1921)",
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW006125',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW006125',
  },
  bfa_epw043455: {
    id: 'bfa_epw043455',
    label: 'Britain from Above EPW043455: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043455',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043455',
  },
  bfa_epw043452: {
    id: 'bfa_epw043452',
    label: 'Britain from Above EPW043452: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043452',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043452',
  },
  bfa_epw043456: {
    id: 'bfa_epw043456',
    label:
      'Britain from Above EPW043456: The Hartshill Quarries, Hartshill, from the south-west, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043456',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043456',
  },
  bfa_epw043453: {
    id: 'bfa_epw043453',
    label: 'Britain from Above EPW043453: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043453',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043453',
  },
  bfa_epw020929: {
    id: 'bfa_epw020929',
    label: 'Britain from Above EPW020929: The Star Brewey and environs, New Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020929',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020929',
  },
  bfa_epw043454: {
    id: 'bfa_epw043454',
    label: 'Britain from Above EPW043454: The Hartshill Quarries, Hartshill, 1933 (1933)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW043454',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW043454',
  },
  bfa_epw020942: {
    id: 'bfa_epw020942',
    label: 'Britain from Above EPW020942: The Vedonis Knitwear Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020942',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020942',
  },
  bfa_epw013019: {
    id: 'bfa_epw013019',
    label:
      'Britain from Above EPW013019: Stevens and Pedley Hosiery Works, New Basford, 1925 (1925)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW013019',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW013019',
  },
  bfa_epw020928: {
    id: 'bfa_epw020928',
    label: 'Britain from Above EPW020928: The Star Brewey and environs, New Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020928',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020928',
  },
  bfa_epw013011: {
    id: 'bfa_epw013011',
    label: 'Britain from Above EPW013011: The Star Brewery, New Basford, 1925 (1925)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW013011',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW013011',
  },
  bfa_epw020944: {
    id: 'bfa_epw020944',
    label:
      'Britain from Above EPW020944: Unidentified factory near the Perambulator Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020944',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020944',
  },
  bfa_epw020945: {
    id: 'bfa_epw020945',
    label:
      'Britain from Above EPW020945: Unidentified factory near the Perambulator Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020945',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020945',
  },
  bfa_epw020941: {
    id: 'bfa_epw020941',
    label:
      'Britain from Above EPW020941: Perambulator Works and the Vedonis Knitwear Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020941',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020941',
  },
  bfa_epw020943: {
    id: 'bfa_epw020943',
    label: 'Britain from Above EPW020943: The Vedonis Knitwear Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW020943',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW020943',
  },
  bfa_epw038486: {
    id: 'bfa_epw038486',
    label: 'Britain from Above EPW038486: The Basford Tileries, Stoke-on-Trent, 1932 (1932)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038486',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038486',
  },
  bfa_epw038487: {
    id: 'bfa_epw038487',
    label: 'Britain from Above EPW038487: The Basford Tileries, Stoke-on-Trent, 1932 (1932)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW038487',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW038487',
  },
  commons_1950_cobridge_greyhound_stadium_c_1: {
    id: 'commons_1950_cobridge_greyhound_stadium_c_1',
    label: 'Wikimedia Commons: Cobridge Greyhound Stadium c.1950 (c.1950, RJRoweCollection)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Cobridge_Greyhound_Stadium_c.1950.png',
    url: 'https://commons.wikimedia.org/wiki/File:Cobridge_Greyhound_Stadium_c.1950.png',
  },
  bfa_epw021112: {
    id: 'bfa_epw021112',
    label:
      'Britain from Above EPW021112: Vedonis Knitwear Works and Allotment Gardens, Old Basford, from the east, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW021112',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW021112',
  },
  bfa_epw021110: {
    id: 'bfa_epw021110',
    label:
      'Britain from Above EPW021110: Unidentified factory near Perambulator Works, Old Basford, 1928 (1928)',
    repository: 'Historic England / Britain from Above (Aerofilms)',
    sourceTier: 'official',
    archiveRef: 'EPW021110',
    url: 'https://www.britainfromabove.org.uk/en/image/EPW021110',
  },
  commons_2026_aerial_view_of_chatterley_whit: {
    id: 'commons_2026_aerial_view_of_chatterley_whit',
    label:
      'Wikimedia Commons: Aerial view of Chatterley Whitfield Colliery (29 October 2026, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Chatterley_Whitfield_Colliery.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Chatterley_Whitfield_Colliery.jpg',
  },
  commons_2026_aerial_view_of_amphitheatre_at: {
    id: 'commons_2026_aerial_view_of_amphitheatre_at',
    label:
      'Wikimedia Commons: Aerial view of Amphitheatre at Berryhill Fields (25 May 2026, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Amphitheatre_at_Berryhill_Fields.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Amphitheatre_at_Berryhill_Fields.jpg',
  },
  commons_2026_aerial_view_of_gladstone_potte: {
    id: 'commons_2026_aerial_view_of_gladstone_potte',
    label:
      'Wikimedia Commons: Aerial view of Gladstone Pottery Museum (6 December 2026, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Gladstone_Pottery_Museum.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Gladstone_Pottery_Museum.jpg',
  },
  commons_2025_royal_stoke_university_hospita: {
    id: 'commons_2025_royal_stoke_university_hospita',
    label:
      'Wikimedia Commons: Royal Stoke University Hospital from above (21 January 2025, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Royal_Stoke_University_Hospital_from_above.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Royal_Stoke_University_Hospital_from_above.jpg',
  },
  commons_2025_aerial_view_of_bet_365_stadium: {
    id: 'commons_2025_aerial_view_of_bet_365_stadium',
    label: 'Wikimedia Commons: Aerial view of Bet 365 Stadium (8 August 2025, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Bet_365_Stadium.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Bet_365_Stadium.jpg',
  },
  commons_2026_aerial_view_of_stone_circel_at: {
    id: 'commons_2026_aerial_view_of_stone_circel_at',
    label:
      'Wikimedia Commons: Aerial view of Stone Circle at Berryhill Fields (1 May 2026, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Stone_Circel_at_Berryhill_Fields.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Stone_Circel_at_Berryhill_Fields.jpg',
  },
  commons_2025_aerial_veiw_of_former_st_edwar: {
    id: 'commons_2025_aerial_veiw_of_former_st_edwar',
    label: 'Wikimedia Commons: Aerial view of Former St Edwards Hospital (10 May 2025, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_veiw_of_Former_St_Edwards_Hosptal.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_veiw_of_Former_St_Edwards_Hosptal.jpg',
  },
  commons_2025_aerial_view_of_royal_stoke_uni: {
    id: 'commons_2025_aerial_view_of_royal_stoke_uni',
    label:
      'Wikimedia Commons: Aerial view of Royal Stoke University Hospital (4 January 2025, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Royal_Stoke_University_Hospital.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Royal_Stoke_University_Hospital.jpg',
  },
  commons_2024_aerial_view_of_hanley_town_hal: {
    id: 'commons_2024_aerial_view_of_hanley_town_hal',
    label: 'Wikimedia Commons: Aerial view of Hanley Town Hall (27 September 2024, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Hanley_Town_Hall.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Hanley_Town_Hall.jpg',
  },
  commons_2024_aerial_view_of_fenton_industri: {
    id: 'commons_2024_aerial_view_of_fenton_industri',
    label:
      'Wikimedia Commons: Aerial view of Fenton Industrial complex as September 2024 (9 September 2024, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Fenton_Industrial_complex_as_September_2024.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Fenton_Industrial_complex_as_September_2024.jpg',
  },
  commons_2024_aerial_view_of_longton_park_po: {
    id: 'commons_2024_aerial_view_of_longton_park_po',
    label: 'Wikimedia Commons: Aerial view of Longton Park pond (3 September 2024, Gkbediako)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Aerial_view_of_Longton_Park_pond.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Longton_Park_pond.jpg',
  },
  flickr_55176585871: {
    id: 'flickr_55176585871',
    label:
      'Flickr: PMT Weymann Fanfare coach at Hanley Bus Station (c.1955) (c.1955, Martyn Hearson)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 55176585871',
    url: 'https://www.flickr.com/photos/22455491@N02/55176585871/',
  },
  flickr_54370096710: {
    id: 'flickr_54370096710',
    label:
      "Flickr: Stonier's bus in the late 1950s along the Bucknall–Hanley corridor (c.1958, Martyn Hearson)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 54370096710',
    url: 'https://www.flickr.com/photos/22455491@N02/54370096710/',
  },
  flickr_52035605112: {
    id: 'flickr_52035605112',
    label:
      'Flickr: Sneyd Colliery pit mound, Burslem (1959, photo Ewart Morris) (1959, Nigel Dale)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 52035605112',
    url: 'https://www.flickr.com/photos/190833885@N06/52035605112/',
  },
  flickr_5354234752: {
    id: 'flickr_5354234752',
    label:
      'Flickr: Shelton Bar Steelworks beside the Trent & Mersey Canal (1968) (1968, Ken Davis)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5354234752',
    url: 'https://www.flickr.com/photos/ken_davis_archive/5354234752/',
  },
  flickr_5352359518: {
    id: 'flickr_5352359518',
    label: 'Flickr: Etruria Gasworks skyline and gasholders (c.1968) (c.1968, Ken Davis)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5352359518',
    url: 'https://www.flickr.com/photos/ken_davis_archive/5352359518/',
  },
  flickr_165621325: {
    id: 'flickr_165621325',
    label: 'Flickr: Shelton Bar Steelworks, Stoke-on-Trent (1973) (1973, loose_grip_99)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 165621325',
    url: 'https://www.flickr.com/photos/loose_grip_99/165621325/',
  },
  flickr_51365177217: {
    id: 'flickr_51365177217',
    label:
      'Flickr: Shelton Bar Steelworks industrial view, Stoke-on-Trent (1973) (1973, loose_grip_99)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 51365177217',
    url: 'https://www.flickr.com/photos/loose_grip_99/51365177217/',
  },
  flickr_53781924667: {
    id: 'flickr_53781924667',
    label:
      'Flickr: Shelton Bar Steelworks, Stoke-on-Trent (November 1973) (November 1973, loose_grip_99)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 53781924667',
    url: 'https://www.flickr.com/photos/loose_grip_99/53781924667/',
  },
  flickr_2653689860: {
    id: 'flickr_2653689860',
    label: 'Flickr: Shelton Bar Steelworks blast furnaces and plant (1975) (1975, Nick)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2653689860',
    url: 'https://www.flickr.com/photos/34517490@N00/2653689860/',
  },
  flickr_52976988873: {
    id: 'flickr_52976988873',
    label: 'Flickr: Hanley, Stoke-on-Trent streetscape in summer 1975 (1975, loose_grip_99)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 52976988873',
    url: 'https://www.flickr.com/photos/loose_grip_99/52976988873/',
  },
  flickr_24654240278: {
    id: 'flickr_24654240278',
    label:
      'Flickr: Hanley railway and urban corridor view (27 April 1975) (27 April 1975, David Blower)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 24654240278',
    url: 'https://www.flickr.com/photos/90214143@N04/24654240278/',
  },
  flickr_26748919679: {
    id: 'flickr_26748919679',
    label:
      'Flickr: Hanley Loop Line and townscape view (27 April 1975) (27 April 1975, David Blower)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 26748919679',
    url: 'https://www.flickr.com/photos/90214143@N04/26748919679/',
  },
  flickr_24654706808: {
    id: 'flickr_24654706808',
    label: 'Flickr: Hanley industrial townscape (27 April 1975) (27 April 1975, David Blower)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 24654706808',
    url: 'https://www.flickr.com/photos/90214143@N04/24654706808/',
  },
  flickr_26592027585: {
    id: 'flickr_26592027585',
    label:
      'Flickr: British Rail Class 24 locomotive 24054 at Milton Junction, Stoke-on-Trent (c.1975, David Hancox)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 26592027585',
    url: 'https://www.flickr.com/photos/124087962@N08/26592027585/',
  },
  flickr_2579014356: {
    id: 'flickr_2579014356',
    label:
      'Flickr: PMT bus pulling up the gradient on the Stoke-on-Trent corridor (June 1978) (June 1978, Martyn Hearson)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 2579014356',
    url: 'https://www.flickr.com/photos/22455491@N02/2579014356/',
  },
  flickr_19703474084: {
    id: 'flickr_19703474084',
    label: 'Flickr: Potteries bus scene in the mid-1980s (c.1984, Martyn Hearson)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 19703474084',
    url: 'https://www.flickr.com/photos/22455491@N02/19703474084/',
  },
  flickr_3347361034: {
    id: 'flickr_3347361034',
    label: 'Flickr: Part of Etruria Gasworks, Stoke-on-Trent (1985) (1985, Deltabus)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 3347361034',
    url: 'https://www.flickr.com/photos/27302738@N06/3347361034/',
  },
  flickr_51404818747: {
    id: 'flickr_51404818747',
    label:
      'Flickr: 1880 NSR / LMS Milton Junction Signal Box photographed on 17 August 1986 (17 August 1986, Robin Stewart-Smith)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 51404818747',
    url: 'https://www.flickr.com/photos/robin_47_sherwood/51404818747/',
  },
  flickr_49642518563: {
    id: 'flickr_49642518563',
    label:
      'Flickr: NWF (ex-Flare) Townsend Garage, Eaves Lane, Bucknall (1991) (1991, Chris Barker)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 49642518563',
    url: 'https://www.flickr.com/photos/131286969@N05/49642518563/',
  },
  flickr_49595498977: {
    id: 'flickr_49595498977',
    label: 'Flickr: Texaco filling station, Bucknall New Road, Hanley (1991) (1991, Chris Barker)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 49595498977',
    url: 'https://www.flickr.com/photos/131286969@N05/49595498977/',
  },
  flickr_49704026397: {
    id: 'flickr_49704026397',
    label:
      'Flickr: Burmah filling station, Bucknall Road, Stoke-on-Trent ST1 6AJ (1991) (1991, Chris Barker)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 49704026397',
    url: 'https://www.flickr.com/photos/131286969@N05/49704026397/',
  },
  flickr_47013657004: {
    id: 'flickr_47013657004',
    label:
      "Flickr: BSC Shelton Bar Steelworks — Bagnall 'Hawarden' shunting billets in Bloom Bay (19 March 1995) (19 March 1995, Robin Stewart-Smith)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 47013657004',
    url: 'https://www.flickr.com/photos/robin_47_sherwood/47013657004/',
  },
  flickr_25512279387: {
    id: 'flickr_25512279387',
    label:
      "Flickr: BSC Shelton Bar Steelworks — Bagnall 'Hawarden' in Bloom Bay (19 March 1999) (19 March 1999, Robin Stewart-Smith)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 25512279387',
    url: 'https://www.flickr.com/photos/robin_47_sherwood/25512279387/',
  },
  flickr_50116307602: {
    id: 'flickr_50116307602',
    label: 'Flickr: Shelton Bar Steel & Steam Finale (8 April 2000) (8 April 2000, Gordon Edgar)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 50116307602',
    url: 'https://www.flickr.com/photos/12a_kingmoor_klickr/50116307602/',
  },
  flickr_8565874965: {
    id: 'flickr_8565874965',
    label:
      'Flickr: Howson Street, Eastwood / Hanley (since demolished, 2001) (2001, JOHN ROBERTSON)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 8565874965',
    url: 'https://www.flickr.com/photos/82985778@N02/8565874965/',
  },
  flickr_6766137551: {
    id: 'flickr_6766137551',
    label: 'Flickr: Joiners Square, Hanley streetscape (2 May 2005) (2 May 2005, Stephen Dainty)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 6766137551',
    url: 'https://www.flickr.com/photos/marneyd/6766137551/',
  },
  flickr_14766694526: {
    id: 'flickr_14766694526',
    label:
      "Flickr: Scragg's of Bucknall coach 6727 VT (13 March 2009) (13 March 2009, Nick Mannion)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 14766694526',
    url: 'https://www.flickr.com/photos/nicksbuscoach/14766694526/',
  },
  flickr_8607970356: {
    id: 'flickr_8607970356',
    label:
      "Flickr: Scragg's Blue Bus of Bucknall NUI 6172 (13 March 2009) (13 March 2009, Nick Mannion)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 8607970356',
    url: 'https://www.flickr.com/photos/nicksbuscoach/8607970356/',
  },
  flickr_4681761919: {
    id: 'flickr_4681761919',
    label:
      "Flickr: Scragg's of Bucknall, Stoke-on-Trent 5437 VT (17 May 2010) (17 May 2010, EYBusman)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 4681761919',
    url: 'https://www.flickr.com/photos/eybusman/4681761919/',
  },
  flickr_5980921831: {
    id: 'flickr_5980921831',
    label:
      'Flickr: Potteries Loop Line Hanley Junction site (27 July 2011) (27 July 2011, fugly ucker)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 5980921831',
    url: 'https://www.flickr.com/photos/fuglyucker/5980921831/',
  },
  flickr_6258055891: {
    id: 'flickr_6258055891',
    label:
      'Flickr: Ivy House Road motorised lift bridge on the Caldon Canal (16 October 2011) (16 October 2011, Gary Sheldon)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 6258055891',
    url: 'https://www.flickr.com/photos/64109888@N02/6258055891/',
  },
  flickr_20269155626: {
    id: 'flickr_20269155626',
    label:
      'Flickr: R. Goodwin & Sons (Ivy House Foundry), Hanley (3 March 2013) (3 March 2013, tarboat)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 20269155626',
    url: 'https://www.flickr.com/photos/93173492@N00/20269155626/',
  },
  flickr_29313190924: {
    id: 'flickr_29313190924',
    label:
      'Flickr: Former Bucknall Hospital pavilion ward building, Stoke-on-Trent (22 September 2016) (22 September 2016, Jenna Goodwin)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 29313190924',
    url: 'https://www.flickr.com/photos/ravenphotography2012/29313190924/',
  },
  flickr_29906268496: {
    id: 'flickr_29906268496',
    label:
      'Flickr: Bucknall Hospital grounds and brickwork, Stoke-on-Trent (22 September 2016) (22 September 2016, Jenna Goodwin)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 29906268496',
    url: 'https://www.flickr.com/photos/ravenphotography2012/29906268496/',
  },
  flickr_35049478986: {
    id: 'flickr_35049478986',
    label:
      'Flickr: North Staffordshire Railway trackbed and remains at Bucknall (3 June 2017) (3 June 2017, Jason Hood)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 35049478986',
    url: 'https://www.flickr.com/photos/133909440@N06/35049478986/',
  },
  flickr_53295100171: {
    id: 'flickr_53295100171',
    label:
      "Flickr: All Saints' Church, Joiners Square, Hanley (29 October 2023) (29 October 2023, John Lord)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 53295100171',
    url: 'https://www.flickr.com/photos/yellowbookltd/53295100171/',
  },
  flickr_39205759582: {
    id: 'flickr_39205759582',
    label:
      'Flickr: Carmountside Crematorium WW2 Fallen Memorial Panel 1 (2018, The fallen and other military)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 39205759582',
    url: 'https://www.flickr.com/photos/34476320@N02/39205759582/',
  },
  flickr_39205759052: {
    id: 'flickr_39205759052',
    label:
      'Flickr: Carmountside Crematorium WW2 Fallen Memorial Panel 2 (2018, The fallen and other military)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 39205759052',
    url: 'https://www.flickr.com/photos/34476320@N02/39205759052/',
  },
  flickr_54776156464: {
    id: 'flickr_54776156464',
    label:
      'Flickr: Villiers Street and Bridle Path, Dresden, Stoke-on-Trent (1967) (1967, ken_davis)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 54776156464',
    url: 'https://www.flickr.com/photos/kdphotos/54776156464/',
  },
  flickr_6598151037: {
    id: 'flickr_6598151037',
    label:
      'Flickr: Stoke (Cockshute TMD) locomotives D5089 and D232 stabled (1972) (1972, ACTON WELLS JUNCTION)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 6598151037',
    url: 'https://www.flickr.com/photos/actonwellsjunction/6598151037/',
  },
  flickr_45883151465: {
    id: 'flickr_45883151465',
    label:
      'Flickr: Class 47 locomotive 47600 at Stoke-on-Trent Station (30 March 1990) (30 March 1990, Dave Sallery)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 45883151465',
    url: 'https://www.flickr.com/photos/penmorfas/45883151465/',
  },
  flickr_55196246745: {
    id: 'flickr_55196246745',
    label:
      "Flickr: Beyer Peacock No. 1827 and Bagnall 'Hawarden' on Foxfield Colliery hoppers (18 July 2004) (18 July 2004, Robin Stewart-Smith)",
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 55196246745',
    url: 'https://www.flickr.com/photos/robin_47_sherwood/55196246745/',
  },
  flickr_50572354093: {
    id: 'flickr_50572354093',
    label:
      'Flickr: Old Potteries Loop Line greenway at Kidsgrove (6 November 2020) (6 November 2020, Phil Eptlett)',
    repository: 'Flickr',
    sourceTier: 'secondary',
    archiveRef: 'Flickr 50572354093',
    url: 'https://www.flickr.com/photos/128954870@N02/50572354093/',
  },
  commons_1873_etruria1: {
    id: 'commons_1873_etruria1',
    label:
      'Wikimedia Commons: Etruria Ironworks blast furnaces engraving by Samuel Griffiths (1873) (1873, Samuel Griffiths)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Etruria1.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria1.jpg',
  },
  commons_1873_etruria2: {
    id: 'commons_1873_etruria2',
    label:
      'Wikimedia Commons: Etruria Mills and ironworks engraving by Samuel Griffiths (1873) (1873, Samuel Griffiths)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Etruria2.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Etruria2.jpg',
  },
  commons_1960_waterloo_road_nsr: {
    id: 'commons_1960_waterloo_road_nsr',
    label:
      'Wikimedia Commons: Waterloo Road railway station on the North Staffordshire Railway Potteries Loop Line (pre-1964) (c.1960, Maccer at English Wikipedia)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:Waterloo_Road(NSR).jpg',
    url: 'https://commons.wikimedia.org/wiki/File:Waterloo_Road(NSR).jpg',
  },
  commons_1961_shelton_steelworks_by_canal_1961: {
    id: 'commons_1961_shelton_steelworks_by_canal_1961',
    label:
      'Wikimedia Commons: Shelton Steelworks beside the Trent & Mersey Canal, view (a) (10 April 1961) (10 April 1961, Robin Webster)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1629705 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Shelton_steelworks_by_canal%2C_1961_(a)_-_geograph.org.uk_-_1629705.jpg',
  },
  commons_1961_shelton_steelworks_by_canal_1961_2: {
    id: 'commons_1961_shelton_steelworks_by_canal_1961_2',
    label:
      'Wikimedia Commons: Shelton Steelworks beside the Trent & Mersey Canal, view (b) (10 April 1961) (10 April 1961, Robin Webster)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1629722 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Shelton_Steelworks_by_canal%2C_1961_(b)_-_geograph.org.uk_-_1629722.jpg',
  },
  commons_1989_eastwood_hanley_vs_accrington_st: {
    id: 'commons_1989_eastwood_hanley_vs_accrington_st',
    label:
      'Wikimedia Commons: Eastwood Hanley F.C. vs Accrington Stanley at Trentmill Road (May 1989) (May 1989, Peter Moore)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2305472 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Eastwood_Hanley_vs_Accrington_Stanley_-_geograph.org.uk_-_2305472.jpg',
  },
  commons_1999_bottle_kiln_at_dudson_pottery_ha: {
    id: 'commons_1999_bottle_kiln_at_dudson_pottery_ha',
    label:
      'Wikimedia Commons: Bottle kiln at Dudson Pottery, Hanley (October 1999) (October 1999, Steven Birks)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 342670 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_Kiln_at_Dudson_Pottery%2C_Hanley_-_geograph.org.uk_-_342670.jpg',
  },
  commons_2007_enclosed_bottle_kiln_smithfield: {
    id: 'commons_2007_enclosed_bottle_kiln_smithfield',
    label:
      'Wikimedia Commons: Enclosed bottle kiln at Smithfield Pottery, Hanley (2 September 2007, Brian Deegan)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5108469 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Enclosed_Bottle_Kiln_(Smithfield_Pottery)%2C_Hanley_-_geograph.org.uk_-_5108469.jpg',
  },
  commons_2009_caldon_canal_near_milton_stoke_o: {
    id: 'commons_2009_caldon_canal_near_milton_stoke_o',
    label:
      'Wikimedia Commons: Caldon Canal near Milton, Stoke-on-Trent (4 September 2009, Roger Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6108640 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Milton%2C_Stoke-on-Trent_-_geograph.org.uk_-_6108640.jpg',
  },
  commons_2010_caldon_canal_hanley_geograph_org: {
    id: 'commons_2010_caldon_canal_hanley_geograph_org',
    label:
      'Wikimedia Commons: Caldon Canal passing through Hanley (26 January 2010, Stephen McKay)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1684651 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal%2C_Hanley_-_geograph.org.uk_-_1684651.jpg',
  },
  commons_2010_sign_for_the_new_finney_gardens: {
    id: 'commons_2010_sign_for_the_new_finney_gardens',
    label:
      'Wikimedia Commons: Sign for the New Finney Gardens, Bucknall (2010) (4 April 2010, Maigheach-gheal)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1878490 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Sign_for_the_New_Finney_Gardens_-_geograph.org.uk_-_1878490.jpg',
  },
  commons_2010_preserved_bottle_ovens_hanley_ge: {
    id: 'commons_2010_preserved_bottle_ovens_hanley_ge',
    label: 'Wikimedia Commons: Preserved bottle ovens, Hanley (1 August 2010, Chris Allen)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1992607 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Preserved_bottle_ovens%2C_Hanley_-_geograph.org.uk_-_1992607.jpg',
  },
  commons_2010_bottle_ovens_kilns_hanley_geogra: {
    id: 'commons_2010_bottle_ovens_kilns_hanley_geogra',
    label: 'Wikimedia Commons: Bottle ovens (kilns), Hanley (1 August 2010, Chris Allen)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4435771 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_ovens_(kilns)%2C_Hanley_-_geograph.org.uk_-_4435771.jpg',
  },
  commons_2011_caldon_canal_east_of_hanley_stok: {
    id: 'commons_2011_caldon_canal_east_of_hanley_stok',
    label:
      'Wikimedia Commons: Caldon Canal east of Hanley, Stoke-on-Trent (27 May 2011, Roger Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2482215 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_east_of_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_2482215.jpg',
  },
  commons_2013_caldon_canal_hanley_park_geograp: {
    id: 'commons_2013_caldon_canal_hanley_park_geograp',
    label: 'Wikimedia Commons: Caldon Canal flowing through Hanley Park (21 July 2013, Glyn Baker)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3570285 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal%2C_Hanley_park_-_geograph.org.uk_-_3570285.jpg',
  },
  commons_2015_sign_for_the_new_finney_gardens: {
    id: 'commons_2015_sign_for_the_new_finney_gardens',
    label:
      'Wikimedia Commons: Sign for the New Finney Gardens, Bucknall (2015) (20 June 2015, JThomas)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4535443 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Sign_for_the_New_Finney_Gardens_-_geograph.org.uk_-_4535443.jpg',
  },
  commons_2015_caldon_canal_south_of_hanley_sto: {
    id: 'commons_2015_caldon_canal_south_of_hanley_sto',
    label:
      'Wikimedia Commons: Caldon Canal south of Hanley, Stoke-on-Trent (31 July 2015, Roger Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5575218 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_south_of_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_5575218.jpg',
  },
  commons_2015_caldon_canal_east_of_hanley_stok: {
    id: 'commons_2015_caldon_canal_east_of_hanley_stok',
    label:
      'Wikimedia Commons: Caldon Canal east of Hanley towards Bucknall (31 July 2015, Roger Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5578780 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_east_of_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_5578780.jpg',
  },
  commons_2015_bottle_kilns_south_east_of_hanle: {
    id: 'commons_2015_bottle_kilns_south_east_of_hanle',
    label:
      'Wikimedia Commons: Bottle kilns south-east of Hanley, Stoke-on-Trent (31 July 2015, Roger Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5577852 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_kilns_south-east_of_Hanley_in_Stoke-on-Trent_-_geograph.org.uk_-_5577852.jpg',
  },
  commons_2015_caldon_canal_near_hanley_stoke_o: {
    id: 'commons_2015_caldon_canal_near_hanley_stoke_o',
    label:
      'Wikimedia Commons: Caldon Canal near Hanley, Stoke-on-Trent (2 August 2015, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868944 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_6868944.jpg',
  },
  commons_2015_bottle_kilns_eastwood_area_of_ha: {
    id: 'commons_2015_bottle_kilns_eastwood_area_of_ha',
    label:
      'Wikimedia Commons: Bottle kilns in the Eastwood area of Hanley (11 October 2015, Stu JP)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4695324 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_Kilns_(Eastwood_area_of_Hanley)_-_geograph.org.uk_-_4695324.jpg',
  },
  commons_2016_hanley_park_caldon_canal_geograp: {
    id: 'commons_2016_hanley_park_caldon_canal_geograp',
    label:
      'Wikimedia Commons: Hanley Park beside the Caldon Canal (view 1) (5 November 2016, Jonathan Hutchins)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5182581 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Hanley_Park%2C_Caldon_Canal_-_geograph.org.uk_-_5182581.jpg',
  },
  commons_2017_bottle_kilns_hanley_geograph_org: {
    id: 'commons_2017_bottle_kilns_hanley_geograph_org',
    label:
      'Wikimedia Commons: Bottle kilns in Hanley, Stoke-on-Trent (2 October 2017, Chris Andrews)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 5564149 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Bottle_Kilns%2C_Hanley_-_geograph.org.uk_-_5564149.jpg',
  },
  commons_2019_shelton_bar_trigpoint_geograph_o: {
    id: 'commons_2019_shelton_bar_trigpoint_geograph_o',
    label:
      'Wikimedia Commons: Shelton Bar Trigpoint overlooking the former steelworks valley (24 April 2019, Brian Deegan)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6153377 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Shelton_Bar_Trigpoint_-_geograph.org.uk_-_6153377.jpg',
  },
  commons_2019_caldon_canal_in_hanley_park_stok: {
    id: 'commons_2019_caldon_canal_in_hanley_park_stok',
    label:
      'Wikimedia Commons: Caldon Canal in Hanley Park, Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6367451 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_in_Hanley_Park%2C_Stoke-on-Trent_-_geograph.org.uk_-_6367451.jpg',
  },
  commons_2019_preserved_bottle_kilns_south_eas: {
    id: 'commons_2019_preserved_bottle_kilns_south_eas',
    label:
      'Wikimedia Commons: Preserved bottle kilns south-east of Hanley, Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6368805 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Preserved_bottle_kilns_south-east_of_Hanley%2C_Stoke-on-Trent_-_geograph.org.uk_-_6368805.jpg',
  },
  commons_2019_caldon_canal_approaching_milton: {
    id: 'commons_2019_caldon_canal_approaching_milton',
    label:
      'Wikimedia Commons: Caldon Canal approaching Milton, Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372246 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_approaching_Milton%2C_Stoke-on-Trent_-_geograph.org.uk_-_6372246.jpg',
  },
  commons_2019_caldon_canal_at_milton_stoke_on: {
    id: 'commons_2019_caldon_canal_at_milton_stoke_on',
    label:
      'Wikimedia Commons: Caldon Canal at Milton, Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6372268 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_at_Milton%2C_Stoke-on-Trent_-_geograph.org.uk_-_6372268.jpg',
  },
  commons_2019_caldon_canal_near_milton_in_stok: {
    id: 'commons_2019_caldon_canal_near_milton_in_stok',
    label:
      'Wikimedia Commons: Caldon Canal near Milton in Stoke-on-Trent (12 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6374855 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Milton_in_Stoke-on-Trent_-_geograph.org.uk_-_6374855.jpg',
  },
  commons_2019_caldon_canal_near_milton_stoke_o: {
    id: 'commons_2019_caldon_canal_near_milton_stoke_o',
    label:
      'Wikimedia Commons: Caldon Canal towpath near Milton, Stoke-on-Trent (15 September 2019, Roger D Kidd)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6341015 (Wikimedia Commons)',
    url: 'https://commons.wikimedia.org/wiki/File:Caldon_Canal_near_Milton%2C_Stoke-on-Trent_-_geograph.org.uk_-_6341015.jpg',
  },
  commons_2026_the_1942_sneyd_colliery_disaster: {
    id: 'commons_2026_the_1942_sneyd_colliery_disaster',
    label:
      'Wikimedia Commons: The 1942 Sneyd Colliery Disaster Memorial plaque, Burslem (24 May 2026, BiscuitsBeforeBias)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:The_1942_Sneyd_Colliery_Disaster_Memorial_plaque.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:The_1942_Sneyd_Colliery_Disaster_Memorial_plaque.jpg',
  },
  commons_2026_1942_sneyd_colliery_disaster_mem: {
    id: 'commons_2026_1942_sneyd_colliery_disaster_mem',
    label:
      'Wikimedia Commons: The 1942 Sneyd Colliery Disaster Memorial in Burslem (24 May 2026, BiscuitsBeforeBias)',
    repository: 'Wikimedia Commons',
    sourceTier: 'secondary',
    archiveRef: 'Commons: File:1942_Sneyd_Colliery_Disaster_Memoriall_in_Burslem.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:1942_Sneyd_Colliery_Disaster_Memoriall_in_Burslem.jpg',
  },
  geograph_p6a2_1501953: {
    id: 'geograph_p6a2_1501953',
    label:
      'Geograph Britain and Ireland: Disused railway bridge on the Bucknall–Hanley corridor (Geograph 1501953) (20 September 2009, John M)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 1501953 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/1501953',
  },
  geograph_p6a2_3022063: {
    id: 'geograph_p6a2_3022063',
    label:
      'Geograph Britain and Ireland: Ivy House Lift Bridge on the Caldon Canal (Geograph 3022063) (27 June 2012, Stephen McKay)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3022063 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/3022063',
  },
  geograph_p6a2_4068576: {
    id: 'geograph_p6a2_4068576',
    label:
      'Geograph Britain and Ireland: Leek Road (A52) looking north-east towards Bucknall (Geograph 4068576) (12 July 2014, JThomas)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068576 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/4068576',
  },
  geograph_p6a2_6088530: {
    id: 'geograph_p6a2_6088530',
    label:
      'Geograph Britain and Ireland: Industry and Caldon Canal near Joiners Square, Stoke-on-Trent (Geograph 6088530) (1 September 2009, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6088530 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6088530',
  },
  geograph_p6a2_2449065: {
    id: 'geograph_p6a2_2449065',
    label:
      'Geograph Britain and Ireland: Zion Methodist Church near Joiners Square / Hanley (Geograph 2449065) (15 November 2009, Carl Farnell)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 2449065 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/2449065',
  },
  geograph_p6a2_4535450: {
    id: 'geograph_p6a2_4535450',
    label:
      'Geograph Britain and Ireland: Sign for the Travellers Rest public house, Bucknall (Geograph 4535450) (20 June 2015, JThomas)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4535450 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/4535450',
  },
  geograph_p6a2_6868821: {
    id: 'geograph_p6a2_6868821',
    label:
      'Geograph Britain and Ireland: Ivy House Lift Bridge on the Caldon Canal near Hanley (Geograph 6868821) (2 August 2015, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6868821 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6868821',
  },
  geograph_p6a2_6369634: {
    id: 'geograph_p6a2_6369634',
    label:
      'Geograph Britain and Ireland: Derelict factory buildings beside the Caldon Canal near Hanley (Geograph 6369634) (12 September 2019, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6369634 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6369634',
  },
  geograph_p6a2_6371190: {
    id: 'geograph_p6a2_6371190',
    label:
      'Geograph Britain and Ireland: Caldon Canal east of Birches Head, Stoke-on-Trent (Geograph 6371190) (12 September 2019, Roger D Kidd)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6371190 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6371190',
  },
  geograph_p6a2_4068646: {
    id: 'geograph_p6a2_4068646',
    label:
      'Geograph Britain and Ireland: Dividy Road (A5272) at Bentilee / Berryhill (Geograph 4068646) (12 July 2014, JThomas)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4068646 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/4068646',
  },
  geograph_p6a2_345823: {
    id: 'geograph_p6a2_345823',
    label:
      'Geograph Britain and Ireland: Footpath across Berryhill Fields, Stoke-on-Trent (Geograph 345823) (21 January 2006, Steven Birks)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 345823 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/345823',
  },
  geograph_p6a2_6483740: {
    id: 'geograph_p6a2_6483740',
    label:
      'Geograph Britain and Ireland: Foot and road bridge under the disused Biddulph Valley Line (Geograph 6483740) (20 May 2020, Brian Deegan)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 6483740 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/6483740',
  },
  geograph_p6a2_3236236: {
    id: 'geograph_p6a2_3236236',
    label:
      'Geograph Britain and Ireland: Path along the side of the young River Trent at Bucknall / Botteslow (Geograph 3236236) (24 November 2012, Moston-Harratt)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3236236 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/3236236',
  },
  geograph_p6a2_3236157: {
    id: 'geograph_p6a2_3236157',
    label:
      'Geograph Britain and Ireland: Weir on the young River Trent near Botteslow (Geograph 3236157) (24 November 2012, Moston-Harratt)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3236157 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/3236157',
  },
  geograph_p6a2_3236172: {
    id: 'geograph_p6a2_3236172',
    label:
      'Geograph Britain and Ireland: Eastwood Hanley football ground site off Trentmill Road (Geograph 3236172) (24 November 2012, Moston-Harratt)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 3236172 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/3236172',
  },
  geograph_p6a2_7522324: {
    id: 'geograph_p6a2_7522324',
    label:
      'Geograph Britain and Ireland: Cast-iron Mile Marker on the Caldon Canal in Hanley Park (Geograph 7522324) (25 June 2023, Billy Hufton)',
    repository: 'Geograph Britain and Ireland',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 7522324 (Geograph Britain and Ireland)',
    url: 'https://www.geograph.org.uk/photo/7522324',
  },
} as const satisfies Record<string, SourceRecord>;
