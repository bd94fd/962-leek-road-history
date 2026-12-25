import type { StoryMapLayerSelection } from '../utils/storyMapLayer';

export interface StorySamePlaceComparison {
  readonly pairId: string;
  readonly whatYouAreLookingAt: string;
  readonly whyItChanged: string;
}

export interface StoryInlinePhotoCue {
  readonly file: string;
  readonly paragraphIndex: 0 | 1 | 2 | 3 | 4 | 5;
  readonly whatItShows: string;
  readonly whyItMatters: string;
}

export interface StoryMapSpotlightContext {
  readonly eraWhy: string;
  readonly whereToLook: string;
}

/**
 * Strict "exact same place" audit of Then & Now comparison pairs shown in Stories.
 *
 * Every entry here is verified to compare two views of the exact same building,
 * bridge, station site, ruin, lock, or street stretch, directly illustrating its
 * parent Story. Mismatched, approximate, aerial-vs-ground, book-cover, or
 * landmark-fallback pairs are intentionally excluded from Stories while remaining
 * intact in `src/data/comparisonPairs.ts` and `src/data/imageManifest.json`.
 */
export const STORY_SAME_PLACE_COMPARISONS: Readonly<
  Record<string, readonly StorySamePlaceComparison[]>
> = {
  'steam-trains-down-the-road': [
    {
      pairId: 'bucknall-northwood-station',
      whatYouAreLookingAt:
        'The exact site of Bucknall & Northwood Station on the Biddulph Valley line beside Leek Road in Bucknall—photographed in August 1962 just after closure, and again in May 2020.',
      whyItChanged:
        'After passenger trains ended in 1956 and the station closed in June 1962, the platforms, signal box, and rails were lifted and nature reclaimed the cutting into a wooded greenway.',
    },
    {
      pairId: 'abbey-hulton-canal-rail-bridge',
      whatYouAreLookingAt:
        'The North Staffordshire Railway bridge carrying the Biddulph Valley line over the Caldon Canal at Abbey Hulton (Mill Farm Bridge No. 14A) in June 1964 and April 2018.',
      whyItChanged:
        'The brick abutments and iron bridge crossing still span the canal, but the active mineral tracks have been replaced by a quiet, tree-lined walking path.',
    },
    {
      pairId: 'abbey-level-crossing-hulton',
      whatYouAreLookingAt:
        'Abbey Level Crossing where the Biddulph Valley & Leek railway crossed Abbey Lane in February 1965 versus the same crossing point in 2019.',
      whyItChanged:
        'Once goods trains ceased running along the branch, the crossing gates and rails were removed, leaving the road uninterrupted while the disused trackbed runs quietly beside it.',
    },
  ],
  'turnpike-road-and-buses': [
    {
      pairId: 'abbey-lane-a5009',
      whatYouAreLookingAt:
        'Leek Road (A5009) at Abbey Hulton looking along the corridor immediately north of Bucknall in October 1964 and July 2014.',
      whyItChanged:
        'The same turnpike line still carries commuters between Hanley and Leek, but open post-war verges have matured into tree-lined pavements and modern A-road traffic infrastructure.',
    },
    {
      pairId: 'milton-crossroads-leek-road',
      whatYouAreLookingAt:
        'Milton Crossroads where Leek Road meets Bagnall Road and Millrise Road—recorded during a 1915–1920 procession and photographed again in February 2007.',
      whyItChanged:
        'The historic turnpike crossroads layout and corner buildings remain recognisable, while cobbles and pedestrian crowds have given way to tarmac lanes, traffic signals, and modern commuter buses.',
    },
  ],
  'narrowboats-caldon-canal': [
    {
      pairId: 'ivy-house-lift-bridge',
      whatYouAreLookingAt:
        'Ivy House Lift Bridge (Bridge No. 11) carrying Ivy House Road across the Caldon Canal—first photographed around 1900 with a stone-laden narrowboat, and again in April 2018.',
      whyItChanged:
        'The old hand-operated timber lift bridge was replaced by a heavier counterbalanced steel lift bridge for modern road traffic, while the canal itself shifted from industrial freight to leisure boats.',
    },
    {
      pairId: 'planet-lock-shelton-caldon-canal',
      whatYouAreLookingAt:
        'Planet Lock on the Caldon Canal above Bedford Street Staircase Locks in May 1993 and September 2009.',
      whyItChanged:
        'Saved from threatened 1960s closure and restored by volunteers, the same stone lock chamber now welcomes painted leisure narrowboats beside cleaner, greener banks.',
    },
  ],
  'northwood-park-schools-and-loop-line': [
    {
      pairId: 'hanley-railway-station-site',
      whatYouAreLookingAt:
        'The site of Hanley Railway Station on the Potteries Loop Line—captured by Bert Bentley in May 1963 and revisited in 2022.',
      whyItChanged:
        'Following the 1964 Beeching-era closure of the Loop Line, the station buildings and platforms were cleared for modern Hanley road and commercial redevelopment.',
    },
    {
      pairId: 'moorcroft-pottery-cobridge-sandbach-road',
      whatYouAreLookingAt:
        'Moorcroft Pottery on Sandbach Road beside the former Potteries Loop Line at Cobridge—photographed during the c.1982 architectural survey and again in August 2018.',
      whyItChanged:
        'While neighbouring Cobridge potbanks and the Loop Line station disappeared, Moorcroft’s brick frontage and surviving bottle oven remain preserved as an active art-pottery works.',
    },
  ],
  'statutory-heritage-caldon-and-abbey': [
    {
      pairId: 'birches-head-road-bridge-15-canal',
      whatYouAreLookingAt:
        'Birches Head Road Bridge (Bridge No. 15) crossing the Caldon Canal in June 1964 and September 2019.',
      whyItChanged:
        'Now protected within the Caldon Canal Conservation Area, the historic canal bridge and towpath masonry remain intact while surrounding industrial yards gave way to leafy banks.',
    },
    {
      pairId: 'caldon-canal-cast-iron-milestones',
      whatYouAreLookingAt:
        'Cast-iron Caldon Canal towpath milemarkers recorded in September 1954 and in 2003 along the Bucknall–Northwood reach.',
      whyItChanged:
        'Originally cast to calculate boatmen’s toll charges to Etruria and Uttoxeter, the surviving markers have been repainted and preserved as listed-style heritage features along the towpath.',
    },
  ],

  'waterwheel-flint-mill': [
    {
      pairId: 'ruxley-road-bucknall',
      whatYouAreLookingAt:
        'Ruxley Road sloping west down through Bucknall toward the River Trent valley in October 1964 and June 2017.',
      whyItChanged:
        'The valley slope that powered Bucknall’s mill race is still the same, while older roadside plots and workshops gave way to modern residential gardens and parked cars.',
    },
  ],
  'glowing-steel-ivy-house-foundry': [
    {
      pairId: 'goodwin-foundry-ivy-house-1963-2013',
      whatYouAreLookingAt:
        'The exterior of R. Goodwin & Sons’ Ivy House Foundry on Ivy House Road—photographed by Bert Bentley in September 1963 and again fifty years later in March 2013.',
      whyItChanged:
        'Cladding, signage, and modern casting bays updated the street elevation over half a century, yet Goodwin’s remains an active heavy steel foundry on the exact same canalside site.',
    },
  ],
  'eastwood-emma-bridgewater-pottery': [
    {
      pairId: 'eastwood-emma-bridgewater-pottery',
      whatYouAreLookingAt:
        'Eastwood Pottery on Lichfield Street beside the Caldon Canal in August 1963 and May 2024.',
      whyItChanged:
        'Instead of being cleared like nearby factories, the Victorian red-brick works was revived as Emma Bridgewater Pottery—keeping active ceramic production and its canal courtyard alive.',
    },
    {
      pairId: 'falcon-works-weatherby-hanley',
      whatYouAreLookingAt:
        'J. H. Weatherby & Sons’ Falcon Pottery Works in Hanley (Grade II listed) in October 1963 and August 2010.',
      whyItChanged:
        'While neighbouring potbanks were demolished after the Clean Air Act and industry contraction, Falcon Works’ Victorian brick ranges survived as a rare listed landmark.',
    },
    {
      pairId: 'nelson-pottery-caldon-canal-hanley',
      whatYouAreLookingAt:
        'Elijah Cotton’s Nelson Pottery beside the Caldon Canal in Hanley—recorded by Bert Bentley in August 1963 and photographed again in July 2005.',
      whyItChanged:
        'Coal smoke and bottle ovens have vanished since the 1960s, leaving the weathered Victorian brick factory ranges standing directly over the quieter modern canal.',
    },
    {
      pairId: 'eastwood-works-bottle-ovens-1963-2015',
      whatYouAreLookingAt:
        'Brick bottle ovens rising over Eastwood Works in Hanley—captured in October 1963 at Howson’s works and again in October 2015.',
      whyItChanged:
        'Most coal-fired bottle kilns were demolished after the 1956 Clean Air Act, making the surviving listed Eastwood bottle kilns rare monuments to Hanley’s Victorian skyline.',
    },
    {
      pairId: 'eastwood-road-bridge-hanley-canal',
      whatYouAreLookingAt:
        'Eastwood Road Bridge spanning the Caldon Canal in August 1963 and 2019.',
      whyItChanged:
        'The crossing and canal alignment remain fixed, while the dense potbank chimneys behind the bridge were cleared during late-twentieth-century regeneration.',
    },
  ],
  'hanley-park-and-joiners-square': [
    {
      pairId: 'hanley-park-caldon-canal',
      whatYouAreLookingAt:
        'Aerial views of Hanley Park and the Caldon Canal slicing through it—captured by Aerofilms in 1931 and by drone in September 2024.',
      whyItChanged:
        'Thomas Mawson’s Victorian park layout and curving canal remain unmistakably intact, while the surrounding ring of smoky bottle-oven potbanks has given way to modern university buildings and trees.',
    },
    {
      pairId: 'hanley-park-canal-towpath-footbridge',
      whatYouAreLookingAt:
        'The Caldon Canal and ornamental footbridge inside Hanley Park in October 1963 and November 2016.',
      whyItChanged:
        'Heritage Lottery restoration refurbished the ironwork, stonework, and canal banks, turning a soot-darkened 1960s corridor into a bright civic promenade.',
    },
    {
      pairId: 'hanley-park-pavilion-bandstand',
      whatYouAreLookingAt:
        'Hanley Park’s Victorian terracotta pavilion—comparing an early c.1900 heritage view with the restored building in 2016.',
      whyItChanged:
        'After decades of weathering, careful conservation restored the Grade II* park’s centrepiece pavilion and surrounding terraces.',
    },
    {
      pairId: 'hanley-park-lake-boathouse',
      whatYouAreLookingAt:
        'The boathouse beside Hanley Park’s boating lake around 1900 and in November 2016.',
      whyItChanged:
        'The timbered waterside boathouse still overlooks the same lake, framed now by a century of mature parkland trees.',
    },
    {
      pairId: 'hanley-park-ornamental-lake',
      whatYouAreLookingAt:
        'Hanley Park’s ornamental lake near Caldon Canal Bridges 5a and 6 in the 1970s and in November 2016.',
      whyItChanged:
        'Dredging, bank repairs, and planting restored clear water and lakeside walks across the Victorian pleasure ground.',
    },
  ],
  'deep-pit-sneyd-and-mossfield-disasters': [
    {
      pairId: 'central-forest-park-post-reclamation',
      whatYouAreLookingAt:
        'Central Forest Park on the former Hanley Deep Pit site—first photographed at ground level in 1978 shortly after land reclamation, and again from the park paths in July 2018.',
      whyItChanged:
        'Forty years of tree growth have turned freshly sculpted colliery spoil heaps into mature woodland, lakes, and public parkland.',
    },
    {
      pairId: 'sneyd-colliery-sneyd-hill-park',
      whatYouAreLookingAt:
        'Sneyd Colliery and its towering spoil tip seen from Sneyd Street in November 1963 compared with the reclaimed green hillside at Sneyd Hill in November 2016.',
      whyItChanged:
        'After the deep pit closed, the industrial tip and pithead buildings were landscaped into public parkland overlooking Burslem and the northern corridor.',
    },
  ],
  'young-river-trent': [
    {
      pairId: 'river-trent-bucknall-park',
      whatYouAreLookingAt:
        'The young River Trent channel flowing past Bucknall in June 1964 and through Bucknall Park in September 2009.',
      whyItChanged:
        'Open, sparsely vegetated post-industrial banks from the 1960s have matured into shaded woodland and parkland footpaths alongside the same winding stream.',
    },
  ],
  'finney-gardens-brass-bands': [
    {
      pairId: 'finney-gardens-corridor',
      whatYouAreLookingAt:
        'Werrington Road (A52) passing the former Finney Gardens corner in October 1964 and in 2015.',
      whyItChanged:
        'The hoardings enclosing the old pleasure grounds were cleared for modern road layout and housing, though the curving A52 approach remains identical.',
    },
  ],
  'village-school-and-st-marys': [
    {
      pairId: 'st-mary-church-bucknall',
      whatYouAreLookingAt:
        'St Mary the Virgin Parish Church on the hilltop at Bucknall—photographed in winter 1955–1956 and again in May 2020.',
      whyItChanged:
        'Ward & Son’s 1856 stone church stands virtually untouched on the ridge, surrounded today by fuller mature trees across the churchyard.',
    },
    {
      pairId: 'st-chads-church-bagnall-1857-2024',
      whatYouAreLookingAt:
        'St. Chad’s Parish Church in Bagnall (historic parish of Bucknall-cum-Bagnall)—recorded in 1857 and photographed again in December 2024.',
      whyItChanged:
        'Set on the moorland ridge above Bucknall, the stone village church retains its nineteenth-century silhouette across 167 years while churchyard trees have matured around it.',
    },
  ],
  'corridor-inns-and-pubs': [
    {
      pairId: 'travellers-rest-milton-leek-road',
      whatYouAreLookingAt:
        'The Travellers Rest public house on Leek Road at Milton in the 1982 Historic Buildings Survey and in February 2007.',
      whyItChanged:
        'The nineteenth-century roadside inn retains its core brick proportions and prominent corner position along Leek Road, updated with modern signage and glazing.',
    },
  ],
  'bucknall-hospital-and-ash-hall': [
    {
      pairId: 'bucknall-hospital-eaves-lane',
      whatYouAreLookingAt:
        'Bucknall Hospital’s entrance and Victorian brick buildings on Eaves Lane in October 1964 and September 2012.',
      whyItChanged:
        'The gatehouse and brick pavilion buildings stood for over a century before hospital services closed and the hillside site was cleared for redevelopment.',
    },
    {
      pairId: 'bucknall-hospital-wards-1964-2016',
      whatYouAreLookingAt:
        'Bucknall Isolation Hospital’s red-brick pavilion ward blocks—photographed from Cliveden Road in October 1964 and revisited in September 2016.',
      whyItChanged:
        'Purpose-built as ventilated infectious-disease pavilions in the late nineteenth century, the brick ward ranges survived into the twenty-first century before final demolition after closure.',
    },
  ],
  'monks-of-hulton-abbey': [
    {
      pairId: 'hulton-abbey-ruins',
      whatYouAreLookingAt:
        'The medieval Cistercian ruins of Hulton Abbey at Abbey Hulton—recorded by Bert Bentley in October 1964 and photographed again in July 2017.',
      whyItChanged:
        'Major archaeological excavations uncovered the full footprint of the abbey church and cloisters, consolidating the low sandstone walls inside public parkland.',
    },
  ],
  'bagnall-and-corridor-churches': [
    {
      pairId: 'st-benedict-church-abbey-hulton',
      whatYouAreLookingAt:
        'The Church of Our Lady & St Benedict on Abbey Lane, Abbey Hulton in 1963–1964 and July 2006.',
      whyItChanged:
        'The twentieth-century parish church and presbytery still anchor Abbey Lane, with mature hedges and trees framing the unchanged brick elevation.',
    },
    {
      pairId: 'bethesda-chapel-albion-street-1964',
      whatYouAreLookingAt:
        'Bethesda Methodist Chapel on Albion Street, Hanley—photographed around 1964 and again in November 2017.',
      whyItChanged:
        'After closing as a place of worship, the Grade II* “Cathedral of the Potteries” underwent volunteer-led conservation to preserve its classical facade.',
    },
    {
      pairId: 'sacred-heart-church-jasper-street-hanley',
      whatYouAreLookingAt:
        'Sacred Heart Catholic Church on Jasper Street in Hanley—captured by Bert Bentley in October 1963 and photographed again in July 2022.',
      whyItChanged:
        'The Victorian brick church remains an active listed landmark on Jasper Street, with cleaner masonry and surrounding trees replacing the smoky mid-century streetscape.',
    },
  ],
  '962-leek-road-trent-terrace': [
    {
      pairId: 'trent-terrace-facade',
      whatYouAreLookingAt:
        'The east-side frontage of Trent Terrace on Leek Road—captured by Bert Bentley in October 1964 and photographed again in 2022–2023 at Nos. 966–962.',
      whyItChanged:
        'The continuous Edwardian red-brick terrace, blue-brick plinth, and lintel detailing remain intact, while windows, doors, and kerbside cars show six decades of domestic updates.',
    },
  ],
  'hardmans-tar-works-milton-works': [
    {
      pairId: 'british-aluminium-factory-bridge-milton',
      whatYouAreLookingAt:
        'Factory Bridge spanning the Caldon Canal beside the former British Aluminium works at Milton on 19 September 1954 and in September 2019.',
      whyItChanged:
        'The heavy rolling-mill frontage has quietened and greenery has softened the towpath, but the bridge crossing still links the old industrial bank across the canal.',
    },
  ],
  'bentilee-ubberley-postwar-renewal': [
    {
      pairId: 'dividy-road-bucknall-1985-2014',
      whatYouAreLookingAt:
        'Dividy Road (A5272) linking Bucknall and Bentilee—photographed in 1985 and again in July 2014.',
      whyItChanged:
        'The wide post-war arterial road and housing layout remain familiar, with cleaner air, greener verges, and modern street furniture brightening the corridor.',
    },
  ],
  'hanley-etruria-gasworks-and-junction': [
    {
      pairId: 'etruria-staircase-lock-caldon-junction',
      whatYouAreLookingAt:
        'Etruria Staircase Lock where the Caldon Canal meets the Trent & Mersey Canal—photographed in April 1978 and August 2004.',
      whyItChanged:
        'Post-industrial dereliction around the locks gave way to canal restoration, heritage conservation, and landscaped towpaths beside the Etruria Industrial Museum.',
    },
  ],
  'hazelhurst-aqueduct-and-upper-caldon': [
    {
      pairId: 'hazelhurst-aqueduct-1962-2020',
      whatYouAreLookingAt:
        'Hazelhurst Junction and the Grade II brick aqueduct on the Upper Caldon Canal—photographed in 1962 before restoration and again in 2020.',
      whyItChanged:
        'Volunteer and British Waterways restoration reopened the overgrown pre-1974 channel so narrowboats once again pass above and below the brick arch.',
    },
    {
      pairId: 'froghall-basin-1905-2010',
      whatYouAreLookingAt:
        'Froghall Wharf and Basin at the eastern terminus of the Caldon Canal—comparing 1905 limestone loading with the restored canal basin in February 2010.',
      whyItChanged:
        'Industrial limestone transhipment ended decades ago, leaving the Grade II wharf warehouse and quiet basin as a heritage terminus for narrowboats and walkers.',
    },
  ],
  'corridor-nonconformist-chapels': [
    {
      pairId: 'bethesda-chapel-albion-street-1964',
      whatYouAreLookingAt:
        'Bethesda Methodist Chapel on Albion Street, Hanley—photographed around 1964 and again in November 2017.',
      whyItChanged:
        'After closing as a place of worship, the Grade II* “Cathedral of the Potteries” underwent volunteer-led conservation to preserve its classical facade.',
    },
  ],
  'corridor-sporting-grounds-and-clubs': [
    {
      pairId: 'eastwood-hanley-fc-trentmill-road',
      whatYouAreLookingAt:
        'Eastwood Hanley F.C.’s football ground off Trentmill Road—photographed during a May 1989 match against Accrington Stanley and again as a cleared site in November 2012.',
      whyItChanged:
        'After Eastwood Hanley F.C. folded in 1997, the terraces, floodlights, and pitch beside the Caldon Canal corridor were cleared, leaving open land where non-league football once drew local crowds.',
    },
    {
      pairId: 'hanley-greyhound-stadium-entrance',
      whatYouAreLookingAt:
        'The entrance approach to Hanley Greyhound Stadium—recorded by Bert Bentley in September 1963 and revisited from the same street angle in January 2024.',
      whyItChanged:
        'Once a busy floodlit evening venue for greyhound racing and speedway crowds, the stadium buildings were cleared for modern commercial redevelopment along the same frontage.',
    },
  ],
  'corridor-home-front-civil-defence': [
    {
      pairId: 'ash-hall-bucknall-werrington-1960s-2007',
      whatYouAreLookingAt:
        'Ash Hall on the Bucknall–Werrington ridge—photographed between 1960 and 1970 and again in February 2007.',
      whyItChanged:
        'Evacuated from Kent during the Second World War to house the Cassel Hospital for Functional Nervous Disorders, the Victorian mansion survived intact and later transitioned into residential and golf-club grounds.',
    },
  ],
  'coal-miners-under-bucknall': [
    {
      pairId: 'anchor-road-adderley-green-colliery',
      whatYouAreLookingAt:
        'Anchor Road through the Adderley Green colliery corridor—photographed by William Blake between 1900 and 1940 and again along the modern B5039 in July 2014.',
      whyItChanged:
        'The working colliery headstocks and coal wagons that once dominated Adderley Green have vanished, leaving a surfaced commuter road bordered by modern housing and green verges.',
    },
  ],
  'corridor-policing-courts-and-elections': [
    {
      pairId: 'hanley-town-hall-albion-street',
      whatYouAreLookingAt:
        'Hanley Town Hall at the top of Albion Street—photographed by Bert Bentley in October 1963 and seen along the conserved civic frontage around 2000.',
      whyItChanged:
        'Originally built as the Queen’s Hotel in 1869 before serving as Hanley’s municipal offices and courts, the grand Victorian stone facade survived surrounding town-centre redevelopment.',
    },
  ],
  'shelton-bar-ironworks-and-corridor-industry': [
    {
      pairId: 'etruria-park-fountain-shelton-bar',
      whatYouAreLookingAt:
        'The ornamental drinking fountain in Etruria Park—captured on a 1906 postcard with Wedgwood’s Etruria Works and Shelton industry behind, and photographed again around 2000–2005.',
      whyItChanged:
        'The heavy furnaces and pottery ranges across the Etruria valley have disappeared, leaving the restored Victorian park fountain framed by open trees.',
    },
  ],
  'bucknall-farms-allotments-charities': [
    {
      pairId: 'lawn-farm-berry-hill-moated-site',
      whatYouAreLookingAt:
        'Lawn Farm on the Berry Hill hillside—recorded by Bert Bentley in September 1964 and revisited at the Berryhill Fields moated site in April 2018.',
      whyItChanged:
        'Working farm buildings gave way to late-twentieth-century land reclamation and open grassland, while the medieval moated earthwork footprint remains preserved inside Berryhill Fields.',
    },
  ],
  'hanley-fire-brigade-and-berry-hill-rescue': [
    {
      pairId: 'eaton-park-mineral-railway',
      whatYouAreLookingAt:
        'The Adderley Green and Berry Hill mineral corridor in September 1964 and the surviving railway bridge beside Berry Hill in May 2020.',
      whyItChanged:
        'Deep-pit spoil tips and coal sidings around Berry Hill have been reclaimed into open green fields, leaving the old mineral bridge as a quiet marker beside the former mines rescue hub.',
    },
  ],
  'corridor-catholic-missions-and-parishes': [
    {
      pairId: 'st-benedict-church-abbey-hulton',
      whatYouAreLookingAt:
        'St Benedict’s Catholic Church on Abbey Lane in Abbey Hulton—photographed in 1963–1964 and again in July 2006.',
      whyItChanged:
        'Built to serve the growing interwar and post-war estates around Abbey Hulton, the church building still anchors the same stretch of Abbey Lane.',
    },
    {
      pairId: 'sacred-heart-church-jasper-street-hanley',
      whatYouAreLookingAt:
        'Sacred Heart Catholic Church on Jasper Street in Hanley—photographed by Bert Bentley in October 1963 and again in July 2022.',
      whyItChanged:
        'While surrounding terraced streets and potbanks around Hanley were cleared, the listed brick church remained a lasting landmark for the parish.',
    },
  ],
  'milton-fenton-manor-branch-railways': [
    {
      pairId: 'milton-railway-station',
      whatYouAreLookingAt:
        'Milton Railway Station on Maunders Road—photographed by Bert Bentley in June 1964 and again as the surviving station building in 2018.',
      whyItChanged:
        'Passenger trains stopped calling in 1956, yet the solid brick station house survived intact beside the former Biddulph Valley trackbed.',
    },
    {
      pairId: 'fenton-manor-station-victoria-road',
      whatYouAreLookingAt:
        'Fenton Manor Station on Victoria Road—photographed in April 1963 and seen beside the same road frontage in September 2017.',
      whyItChanged:
        'After the Stoke–Leek branch closed to passengers, the station buildings were cleared and Victoria Road was reshaped for modern traffic.',
    },
  ],
  'canal-milemarker-winding-hole': [
    {
      pairId: 'caldon-canal-bucknall-trent-valley-1954',
      whatYouAreLookingAt:
        'The Caldon Canal embankment overlooking the River Trent valley near Bucknall—photographed in September 1954 and again in August 2015.',
      whyItChanged:
        'The working canal banks that once carried coal and paper-mill supplies have grown quieter and greener, now shared by walkers and leisure boats.',
    },
    {
      pairId: 'caldon-canal-cast-iron-milestones',
      whatYouAreLookingAt:
        'A cast-iron Caldon Canal milestone photographed during a 1954 inspection alongside a surviving historic milemarker in 2003.',
      whyItChanged:
        'Even after commercial freight vanished from the waterway, these cast-iron distance posts kept marking out the old canal miles along the towpath.',
    },
  ],
  'hanley-pottery-bucknall-new-road': [
    {
      pairId: 'johnson-brothers-hanley-pottery-eastwood',
      whatYouAreLookingAt:
        'Johnson Brothers’ Hanley Pottery off Eastwood Road—photographed in 1963 and again during demolition in 2004.',
      whyItChanged:
        'One of the corridor’s largest tableware factories operated for over a century before closure and clearance reshaped the Eastwood skyline.',
    },
    {
      pairId: 'nelson-pottery-elijah-cotton-2005',
      whatYouAreLookingAt:
        'Elijah Cotton’s Nelson Pottery beside Bucknall New Road—photographed in August 1963 and again in July 2005.',
      whyItChanged:
        'Long after coal-fired kilns went cold along the Hanley corridor, the red-brick pottery frontage stood on as a rare survivor of the industrial era.',
    },
  ],
  'botteslow-eastwood-industrial-corridor': [
    {
      pairId: 'botteslow-street-road-bridge-caldon-canal',
      whatYouAreLookingAt:
        'Botteslow Street Bridge over the Caldon Canal—photographed by Bert Bentley in 1963 and again in September 2009.',
      whyItChanged:
        'Heavy clay and coal traffic gave way to a quieter waterside crossing, though the brick bridge and canal bend remain easy to recognise.',
    },
    {
      pairId: 'lichfield-street-bridge-joiners-square',
      whatYouAreLookingAt:
        'Lichfield Street Bridge over the Caldon Canal near Joiners Square—photographed in 1974 and again in September 2019.',
      whyItChanged:
        'The industrial canal wharves and adjacent inn have softened into a tree-lined towpath, while the bridge still carries Lichfield Street across the cut.',
    },
  ],
  'hanley-markets-halls-and-theatres': [
    {
      pairId: 'hanley-town-hall-albion-street',
      whatYouAreLookingAt:
        'Hanley Town Hall on Albion Street beside Victoria Hall—photographed in October 1963 and seen again around 2000.',
      whyItChanged:
        'While many surrounding shops and Victorian theatres disappeared, Hanley’s grand stone civic frontage survived at the heart of the cultural quarter.',
    },
  ],
  'corridor-coops-workingmens-clubs-and-retail': [
    {
      pairId: 'ruxley-road-bucknall',
      whatYouAreLookingAt:
        'Ruxley Road climbing through Bucknall village—photographed by Bert Bentley in October 1964 and again in June 2017.',
      whyItChanged:
        'Older village corners and small shops gave way to modern housing, yet the hillside slope down toward the Trent valley remains unmistakably the same.',
    },
  ],
  'corridor-cinemas-dance-halls': [
    {
      pairId: 'hanley-town-hall-albion-street',
      whatYouAreLookingAt:
        'Albion Street at Hanley Town Hall, right beside the Victoria Hall ballroom—photographed in October 1963 and around 2000.',
      whyItChanged:
        'Even as neighbourhood cinemas closed across the corridor, the Albion Street civic quarter kept drawing crowds for concerts and big nights out.',
    },
  ],
  'berry-hill-colliery-and-brickworks': [
    {
      pairId: 'lawn-farm-berry-hill-moated-site',
      whatYouAreLookingAt:
        'Lawn Farm on the Berry Hill hillside—photographed in September 1964 and revisited at Berryhill Fields in April 2018.',
      whyItChanged:
        'After colliery and brickworks activity ended, the scarred hillside was reshaped into open grassland around the surviving moated earthwork.',
    },
    {
      pairId: 'eaton-park-mineral-railway',
      whatYouAreLookingAt:
        'The mineral railway serving Berry Hill and Adderley Green in September 1964 and the surviving brick bridge in May 2020.',
      whyItChanged:
        'Coal wagons no longer rumble along the branch, leaving the old railway bridge standing quietly beside the green fields of Berry Hill.',
    },
  ],
  'corridor-brickworks-and-marl-holes': [
    {
      pairId: 'fenton-manor-station-victoria-road',
      whatYouAreLookingAt:
        'Fenton Manor Station on Victoria Road beside the marl-hole and brickworks corridor—photographed in April 1963 and again in September 2017.',
      whyItChanged:
        'The railway sidings that hauled local clay and bricks have been cleared, replaced by modern road frontages and reclaimed ground.',
    },
  ],
  'street-rails-to-motor-buses-pet-pmt': [
    {
      pairId: 'leek-road-joiners-square-corridor',
      whatYouAreLookingAt:
        'Leek Road approaching Joiners Square—photographed by Bert Bentley in May 1963 and again in June 2015.',
      whyItChanged:
        'Once lined with tram wires and busy PMT bus stops, the narrow Victorian frontage was widened into a modern arterial road through Joiners Square.',
    },
  ],
  'corridor-sanitary-ware-and-china-works': [
    {
      pairId: 'trent-sanitary-works-1931-1951-aerials',
      whatYouAreLookingAt:
        'Johnson Brothers’ Trent Sanitary Works along the Hanley canal corridor—photographed in August 1963 and revisited at the surviving Johnson Brothers bottle kilns in July 2005.',
      whyItChanged:
        'Coal-fired bottle-oven ranges gave way to modernised brick factory blocks and later site clearance, leaving only preserved bottle kilns as landmarks of the sanitary-ware era.',
    },
  ],
};

/**
 * Curated inline story photographs woven directly beside the paragraph they
 * illustrate. Every `file` is a verified entry from that story's
 * `galleryImageFiles` (guaranteed in `src/data/imageManifest.json`).
 */
export const STORY_INLINE_PHOTOS: Readonly<Record<string, readonly StoryInlinePhotoCue[]>> = {
  'steam-trains-down-the-road': [
    {
      file: 'commons_1920_north_staffordshire_railway_map.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1920 North Staffordshire Railway system map showing the Biddulph Valley line through Bucknall and Milton.',
      whyItMatters:
        'Shows how Bucknall and Northwood Station linked directly into Stoke, Leek, and the wider coalfield.',
    },
    {
      file: 'pasttrack_1963_fenton_manor_station_38752.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Fenton Manor Station on the Biddulph Valley and Leek branch, photographed by Bert Bentley in April 1963.',
      whyItMatters:
        'Captures the next station south down the line, built in the same North Staffordshire Railway style.',
    },
    {
      file: 'commons_2019_disused_railway_bridge_canal_6080362.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The disused Biddulph Valley railway bridge crossing the Caldon Canal in February 2019.',
      whyItMatters:
        'Shows a solid brick survival where the mineral railway once crossed over the waterway.',
    },
    {
      file: 'pasttrack_1910_wall_grange_station_near_cheddleton_30454.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Wall Grange Station near Cheddleton on the Stoke to Leek branch line around 1910\u20131915.',
      whyItMatters:
        "Shows the North Staffordshire Railway's tidy rural station architecture up the line from Bucknall and Milton.",
    },
    {
      file: 'potteries_1953_mineral_railway_crossing_birches_head_ro_image.jpg',
      paragraphIndex: 2,
      whatItShows: 'A steam mineral train crossing Birches Head Road around 1953.',
      whyItMatters:
        'Captures coal trains rumbling right across the corridor streets between Hanley, Birches Head, and Bucknall.',
    },
    {
      file: 'pasttrack_1965_the_railway_at_stockton_brook_33133.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Stoke to Leek railway line at Stockton Brook (photographed in September 1965, depicting the 1867 branch line).',
      whyItMatters:
        'Shows the quiet trackbed and road bridge just as steam-era traffic was fading from the corridor.',
    },
    {
      file: 'commons_2009_biddulph_valley_way_1342722.jpg',
      paragraphIndex: 0,
      whatItShows: 'Biddulph Valley Way (7 June 2009, photographed by Jonathan Kington).',
      whyItMatters:
        'Adds a verified 7 June 2009 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_1910_20536537186_north_staffordshire_railway.jpg',
      paragraphIndex: 1,
      whatItShows:
        'North Staffordshire Railway Class E 0-6-0 locomotive No. 120, built by Beyer Peacock in 1874 (vintage pre-grouping print scan, c. 1874–1923).',
      whyItMatters:
        'Shows the sturdy freight steam power that hauled coal and pottery traffic past Bucknall and Northwood before the 1923 grouping.',
    },
    {
      file: 'flickr_1975_26547559771_british_rail_24056_biddulph_valley_branc.jpg',
      paragraphIndex: 2,
      whatItShows:
        'British Rail Class 24 locomotive 24056 hauling wagons on the Biddulph Valley Branch in 1975.',
      whyItMatters:
        'Documents late mineral freight still using the Bucknall and Milton rail corridor long after passenger services ended in 1956.',
    },
    {
      file: 'flickr_2026_55300414397_bucknall_and_northwood_station.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The site of Bucknall & Northwood Station along the former Biddulph Valley line in 2026.',
      whyItMatters:
        'Shows how the old station cutting near Leek Road has matured into a quiet green corridor.',
    },
    {
      file: 'flickr_2017_35122612585_on_rail_level_at_bucknall_and_northwood.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Standing at rail level along the former trackbed of Bucknall & Northwood Station in 2017.',
      whyItMatters:
        'Lets readers picture the exact platform level where Bucknall commuters once boarded trains for Stoke and Leek.',
    },
    {
      file: 'geograph_2011_disused_railway_north_of_bucknall_stoke_2484157.jpg',
      paragraphIndex: 3,
      whatItShows: 'The disused Biddulph Valley railway trackbed north of Bucknall in 2011.',
      whyItMatters:
        'Traces the greened cutting just north of Bucknall where mineral trains ran until the 1980s.',
    },
    {
      file: 'pasttrack_1958_wall_grange_station_near_cheddleton_31645.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Wall Grange Station, near Cheddleton in Milton (1958, Staffordshire Past Track 31645).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1900_wall_grange_station_near_cheddleton_31649.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Wall Grange Station, near Cheddleton in Milton (c. 1900–1905, Staffordshire Past Track 31649).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1910_wall_grange_station_near_cheddleton_49871.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Wall Grange Station, near Cheddleton in Wall Grange / Cheddleton (Caldon Valley) (c. 1910–1915, Staffordshire Past Track 49871).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1904_wall_grange_station_near_cheddleton_49950.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Wall Grange Station, near Cheddleton in Wall Grange / Cheddleton (Caldon Valley) (c. 1904–1907, Staffordshire Past Track 49950).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1964_bank_haye_brook_valley_stoke_on_trent_33354.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Bank Haye Brook valley, Stoke-on-Trent in Hanley (May 1964, Staffordshire Past Track 33354).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1963_hot_lane_burslem_35361.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hot Lane, Burslem in Burslem (November 1963, Staffordshire Past Track 35361).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1964_longport_station_stoke_on_trent_35604.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Longport Station, Stoke-on-Trent in Burslem (April 1964, Staffordshire Past Track 35604).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'pasttrack_1964_train_at_wall_grange_near_cheddleton_31644.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Train at Wall Grange, near Cheddleton in Milton (1964, Staffordshire Past Track 31644).',
      whyItMatters:
        'Captures the North Staffordshire Railway stations, trackbeds, and steam trains that linked the Potteries and Caldon Valley.',
    },
    {
      file: 'geograph_2009_etruria_industrial_museum_beam_eng_6906457.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Etruria Industrial Museum - beam engine in Etruria, Stoke-on-Trent (November 2009).',
      whyItMatters:
        'Highlights North Staffordshire’s surviving steam heritage along the Etruria and Leek Brook corridor.',
    },
    {
      file: 'commons_2019_leekbrook_geograph_6345849_by_bria_6345849.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Leekbrook - Geograph-6345849-by-Brian-Deegan in Stoke-on-Trent, Staffordshire (December 2019).',
      whyItMatters:
        'Highlights North Staffordshire’s surviving steam heritage along the Etruria and Leek Brook corridor.',
    },
  ],
  'turnpike-road-and-buses': [
    {
      file: 'flickr_1958_54370096710_stonier_s_in_the_late_50s.jpg',
      paragraphIndex: 3,
      whatItShows: "A Stonier's bus working the Bucknall and Hanley route in the late 1950s.",
      whyItMatters:
        'Captures the local bus operator that became a daily lifeline for corridor commuters.',
    },
    {
      file: 'commons_1979_stoniers_bus_bentilee_7449819.jpg',
      paragraphIndex: 4,
      whatItShows:
        "A Stonier's bus serving the Bentilee estate just south-east of Bucknall in July 1979.",
      whyItMatters:
        'Shows how independent buses linked post-war estates directly onto the old Leek Road corridor.',
    },
    {
      file: 'commons_2012_joiners_square_geograph_3234047.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Joiners Square crossroads in November 2012 on the former Potteries Electric Traction tram route.',
      whyItMatters:
        'Marks the busy southern junction where tram wires and buses met the Caldon Canal gateway.',
    },
    {
      file: 'pasttrack_1965_old_turnpike_milestone_on_leek_new_road_33253.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An old turnpike milestone on Leek New Road (photographed in August 1965, depicting the 1828 coaching-era milestone).',
      whyItMatters:
        'Preserves a physical relic of the turnpike trusts that paved and measured the road out of Hanley toward Leek.',
    },
    {
      file: 'potteries_1970_hanley_bus_station_image.jpg',
      paragraphIndex: 3,
      whatItShows: 'Hanley Bus Station busy with Potteries buses in 1970.',
      whyItMatters:
        'Shows the central interchange where Leek Road and Bucknall services converged every few minutes.',
    },
    {
      file: 'flickr_1958_30203869274_beckett_of_bucknall.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Beckett of Bucknall fleet vehicles including ex-London Transport RT1430 and a Guy Arab bus (vintage print scan, c. 1954–1960s).',
      whyItMatters:
        "Preserves a rare period view of Bucknall's own independent bus operator working the corridor alongside Potteries Motor Traction.",
    },
    {
      file: 'flickr_1974_35804211013_pmt_trainers.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Potteries Motor Traction AEC Reliance and lowbridge PD2 training buses in Stoke-on-Trent (October 1974).',
      whyItMatters:
        'Documents the everyday fleet training vehicles that kept Hanley and Leek Road bus services running through the 1970s.',
    },
    {
      file: 'flickr_1980_8486191535_hanley_bus_station_in_the_nbc_era.jpg',
      paragraphIndex: 2,
      whatItShows: 'Hanley bus station in the NBC era (c.1980, photographed by Martyn Hearson).',
      whyItMatters:
        'Preserves an authentic c.1980 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_1986_36915393992_slide_102_98.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hanley Bus Station (scanned slide 102-98) (May 1986, photographed by Steve Guess).',
      whyItMatters:
        'Preserves an authentic May 1986 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_2013_43990652505_hanley_bus_station.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Preserved 1959 PMT Leyland Atlantean 766 EVT at Hanley Bus Station (17 February 2013, photographed by Flickr contributor tarboat).',
      whyItMatters:
        'Adds a verified 17 February 2013 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2022_52018245804_last_week_of_first_potteries_at_abbey_hu.jpg',
      paragraphIndex: 4,
      whatItShows:
        'First Potteries buses operating through Abbey Hulton during their final week in 2022.',
      whyItMatters:
        'Records a modern turning point in the long Leek Road bus corridor from PMT red buses to today.',
    },
  ],
  'narrowboats-caldon-canal': [
    {
      file: 'crt_1900_bw192_3_2_1_5_2_ivy_house_bridge.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A stone-laden working narrowboat passing Ivy House Bridge on the Caldon Canal around 1900.',
      whyItMatters:
        "Captures the everyday working freight that kept Hanley's flint mills, paper mill, and potbanks supplied.",
    },
    {
      file: 'crt_1954_bw192_3_2_1_30_124_ivy_house_lift_bridge.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The old timber Ivy House Lift Bridge standing semi-lifted on 19 September 1954.',
      whyItMatters:
        'Shows the hand-operated wooden crossing before modern steel and electric motors took over.',
    },
    {
      file: 'commons_2004_caldon_canal_ivy_house_345112.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The restored Caldon Canal towpath at Ivy House with colourful leisure boats moored beside the banks.',
      whyItMatters:
        'Shows how a working industrial artery transformed into a peaceful green corridor.',
    },
    {
      file: 'pasttrack_1925_punting_on_the_caldon_canal_30453.jpg',
      paragraphIndex: 1,
      whatItShows: 'Punting along a quiet stretch of the Caldon Canal around 1925–1930.',
      whyItMatters:
        'Shows that even during its working commercial era, the Caldon Canal offered rural leisure outings just beyond Hanley and Bucknall.',
    },
    {
      file: 'commons_2007_caldon_canal_hanley_staffordshire_591213.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal, Hanley, Staffordshire (16 October 2007, photographed by Roger Kidd).',
      whyItMatters:
        'Adds a verified 16 October 2007 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'commons_2007_engine_lock_no_20_caldon_canal_staffor_591169.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Engine Lock (No 20), Caldon Canal, Staffordshire (16 October 2007, photographed by Roger Kidd).',
      whyItMatters:
        'Adds a verified 16 October 2007 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'commons_2009_canal_junction_at_etruria_6906569.jpg',
      paragraphIndex: 2,
      whatItShows: 'Canal junction at Etruria (14 November 2009, photographed by Chris Allen).',
      whyItMatters:
        'Adds a verified 14 November 2009 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2011_6540186167_broken_reflections.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Botteslow Street Bridge over the Caldon Canal, Hanley (18 December 2011, photographed by Gary Sheldon).',
      whyItMatters:
        'Adds a verified 18 December 2011 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2023_52638498243_caldon_canal.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Caldon Canal looking towards Albion Bridge, Eastwood Road, Hanley (20 January 2023, photographed by Nigel S).',
      whyItMatters:
        'Adds a verified 20 January 2023 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2011_6255529106_looking_along_the_canal_towards_the_ivy.jpg',
      paragraphIndex: 1,
      whatItShows: 'Looking along the Caldon Canal toward Ivy House Road Lift Bridge in 2011.',
      whyItMatters:
        'Shows the working canal approach just west of Bucknall where narrowboats still wait for the counterbalanced bridge.',
    },
    {
      file: 'geograph_2015_ivy_house_lift_bridge_near_hanley_stoke_5579115.jpg',
      paragraphIndex: 2,
      whatItShows: 'Ivy House Lift Bridge spanning the Caldon Canal near Hanley in 2015.',
      whyItMatters:
        'Shows the steel counterbalanced road bridge carrying Ivy House Road over the busy narrowboat cut.',
    },
    {
      file: 'geograph_2019_planet_lock_north_of_shelton_in_stoke_on_6386500.jpg',
      paragraphIndex: 3,
      whatItShows: 'Planet Lock on the Caldon Canal north of Shelton in 2019.',
      whyItMatters:
        'Captures the restored lock chamber that lifts boats up from Etruria toward Hanley Park and Bucknall.',
    },
    {
      file: 'geograph_2010_planet_lock_caldon_canal_1684316.jpg',
      paragraphIndex: 2,
      whatItShows: 'Planet Lock on the Caldon Canal photographed in 2010.',
      whyItMatters:
        'Gives a clear view of the stone lock gates and towpath that volunteers helped rescue from 1960s dereliction.',
    },
    {
      file: 'geograph_2019_caldon_canal_south_east_of_hanley_in_sto_6370225.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Caldon Canal south-east of Hanley photographed in 2019.',
      whyItMatters:
        'Shows the quiet tree-lined towpath linking Hanley Park toward Ivy House and Bucknall.',
    },
    {
      file: 'commons_1993_caldon_canal_604021.jpg',
      paragraphIndex: 0,
      whatItShows: 'The Caldon Canal photographed in 1993.',
      whyItMatters:
        'Records the canal corridor two decades after its 1974 reopening to navigation.',
    },
    {
      file: 'crt_w3_011_bw200_1_18_caldon_canal.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Historic view of the Caldon Canal (1958–1971) from the Canal & River Trust archive (BW200/1/18).',
      whyItMatters:
        'Shows the working character of the Caldon Canal during the mid-twentieth-century transition from commercial freight narrowboats to restoration.',
    },
    {
      file: 'pasttrack_1943_black_lion_consall_50205.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Black Lion, Consall in Wall Grange / Cheddleton (Caldon Valley) (1943, Staffordshire Past Track 50205).',
      whyItMatters:
        'Captures the waterside inns, locks, and feeder reservoirs that kept commercial and leisure traffic moving along the Caldon Canal valley.',
    },
    {
      file: 'pasttrack_1900_boat_inn_cheddleton_49730.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Boat Inn, Cheddleton in Wall Grange / Cheddleton (Caldon Valley) (c. 1900–1917, Staffordshire Past Track 49730).',
      whyItMatters:
        'Captures the waterside inns, locks, and feeder reservoirs that kept commercial and leisure traffic moving along the Caldon Canal valley.',
    },
    {
      file: 'pasttrack_1900_boats_and_visitors_rudyard_lake_40277.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Boats and visitors, Rudyard Lake in Rudyard (Caldon Feeder) (c. 1900–1905, Staffordshire Past Track 40277).',
      whyItMatters:
        'Captures the waterside inns, locks, and feeder reservoirs that kept commercial and leisure traffic moving along the Caldon Canal valley.',
    },
    {
      file: 'pasttrack_1920_boats_and_visitors_rudyard_lake_47957.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Boats and visitors, Rudyard Lake in Rudyard (Caldon Feeder) (c. 1920–1925, Staffordshire Past Track 47957).',
      whyItMatters:
        'Captures the waterside inns, locks, and feeder reservoirs that kept commercial and leisure traffic moving along the Caldon Canal valley.',
    },
    {
      file: 'geograph_1985_narrowboat_at_kidd_s_bridge_near_e_8440249.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Narrowboat at Kidd's Bridge near Endon, Staffordshire in Caldon Canal, Stoke-on-Trent (October 1985).",
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
    {
      file: 'commons_2019_narrowboat_near_abbey_hulton_stoke_6372117.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Narrowboat near Abbey Hulton, Stoke-on-Trent in Abbey Hulton, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
    {
      file: 'commons_2019_caldon_canal_near_joiner_s_square_6368024.jpg',
      paragraphIndex: 2,
      whatItShows:
        "Caldon Canal near Joiner's Square, Stoke-on-Trent in Caldon Canal, Stoke-on-Trent (September 2019).",
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
    {
      file: 'commons_2009_caldon_canal_near_joiner_s_square_6110367.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Caldon Canal near Joiner's Square in Stoke-on-Trent in Caldon Canal, Stoke-on-Trent (September 2009).",
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
    {
      file: 'commons_2015_caldon_canal_near_joiners_square_s_5576725.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Caldon Canal near Joiners Square, Stoke-on-Trent in Joiners Square, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
    {
      file: 'commons_2015_caldon_canal_north_of_joiners_squa_5577848.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal north of Joiners Square, Stoke-on-Trent in Joiners Square, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Shows narrowboats and historic canal reaches along the Caldon Canal between Joiners Square, Abbey Hulton, and Endon.',
    },
  ],
  'northwood-park-schools-and-loop-line': [
    {
      file: 'pasttrack_1963_cobridge_tunnel_loop_line_35728.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The dark brick portal of Cobridge Tunnel on the Potteries Loop Line in October 1963.',
      whyItMatters:
        "Captures the dramatic underground passage that carried trains beneath Cobridge's streets.",
    },
    {
      file: 'pasttrack_1963_burslem_railway_station_35403.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Burslem Railway Station on the Potteries Loop Line, photographed by Bert Bentley in November 1963.',
      whyItMatters:
        'Shows the busy Potteries suburban station just months before passenger services ceased in 1964.',
    },
    {
      file: 'commons_2021_ncn_route_5_potteries_loop_line_burslem_6877577.jpg',
      paragraphIndex: 4,
      whatItShows:
        'National Cycle Network Route 5 signpost along the former Potteries Loop Line at Burslem in June 2021.',
      whyItMatters:
        'Shows how the dismantled railway cutting found a second life as a greenway across the city.',
    },
    {
      file: 'potteries_1902_burslem_and_cobridge_on_the_potteries_lo_image.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1902 Ordnance Survey map and historic Loop Line view tracing the railway curve through Burslem and Cobridge.',
      whyItMatters:
        'Maps how the Potteries Loop Line threaded tightly between potbanks, streets, and tunnels just north of Northwood.',
    },
    {
      file: 'potteries_1902_tunstall_on_the_potteries_loop_line_image.jpg',
      paragraphIndex: 2,
      whatItShows:
        "1902 Ordnance Survey map and historic Loop Line view showing Tunstall's station and sidings.",
      whyItMatters:
        'Shows the northern suburban stations that linked Northwood and Hanley commuters across the Six Towns.',
    },
    {
      file: 'pasttrack_1964_tunstall_station_35218.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Tunstall Station on the Potteries Loop Line, photographed by Bert Bentley in March 1964.',
      whyItMatters:
        'Captures the station platforms just before passenger services along the Loop Line closed for good.',
    },
    {
      file: 'pasttrack_1964_newfield_branch_line_in_tunstall_35012.jpg',
      paragraphIndex: 3,
      whatItShows: 'The Newfield branch line cutting through Tunstall in March 1964.',
      whyItMatters:
        'Shows the industrial mineral spurs that fed coal and clay off the main Loop Line tracks.',
    },
    {
      file: 'flickr_1975_38492975082_hanley.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Hanley Station on the Potteries Loop Line (27 April 1975, photographed by David Blower).',
      whyItMatters:
        'Preserves an authentic 27 April 1975 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_2011_5979091487_potteries_loop_line_burlsem_station.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Potteries Loop Line Burlsem station looking south 260711 (26 July 2011, photographed by Flickr contributor fugly ucker).',
      whyItMatters:
        'Adds a verified 26 July 2011 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2011_5979095295_potteries_loop_line_cobridge_station.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Potteries Loop Line Cobridge Station looking south 260711 (26 July 2011, photographed by Flickr contributor fugly ucker).',
      whyItMatters:
        'Adds a verified 26 July 2011 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2011_5980919709_potteries_loop_line_etruria_station.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Potteries Loop Line etruria station looking north 270711 (27 July 2011, photographed by Flickr contributor fugly ucker).',
      whyItMatters:
        'Adds a verified 27 July 2011 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'geograph_2019_caldon_canal_near_northwood_in_sto_6341742.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal near Northwood in Stoke-on-Trent in Northwood, Hanley, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Captures the Caldon Canal and terraced housing edging Northwood on the eastern flank of Hanley.',
    },
    {
      file: 'geograph_2015_canalside_housing_near_northwood_s_5579814.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Canalside housing near Northwood, Stoke-on-Trent in Northwood, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Captures the Caldon Canal and terraced housing edging Northwood on the eastern flank of Hanley.',
    },
    {
      file: 'geograph_2011_canal_and_housing_near_northwood_s_2483457.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Canal and housing near Northwood, Stoke-on-Trent in Northwood, Hanley, Stoke-on-Trent (May 2011).',
      whyItMatters:
        'Captures the Caldon Canal and terraced housing edging Northwood on the eastern flank of Hanley.',
    },
    {
      file: 'geograph_2015_caldon_canal_near_northwood_stoke_5579824.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Caldon canal near Northwood, Stoke-on-Trent in Northwood, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Captures the Caldon Canal and terraced housing edging Northwood on the eastern flank of Hanley.',
    },
  ],
  'statutory-heritage-caldon-and-abbey': [
    {
      file: 'crt_1969_bw200_1_18_12_etruria_junction_1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The neglected Caldon Canal at Etruria Junction in 1969, right after the Transport Act 1968 downgraded it.',
      whyItMatters:
        'Shows just how derelict and overgrown the waterway had become before volunteers intervened.',
    },
    {
      file: 'crt_1973_bw192_3_2_1_5_1_engine_lock_restoration.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Sir Frank Price lowering a new lock gate into Engine Lock around 1973 to launch the restoration.',
      whyItMatters:
        'Captures the turning point when official backing joined the grassroots campaign to reopen the canal.',
    },
    {
      file: 'crt_1998_crt_mor_2_19_caldon_canal_railway_bridge.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The restored Caldon Canal gliding beneath an abandoned mineral railway bridge around 1998.',
      whyItMatters:
        'A striking reversal of history: the coal railway above had closed, while the rescued canal below thrived.',
    },
  ],
  'canal-milemarker-winding-hole': [
    {
      file: 'pasttrack_1963_brittains_paper_works_commercial_road_hanl_38454.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Brittains' paper works on Commercial Road in Hanley, photographed by Bert Bentley in August 1963.",
      whyItMatters:
        'Shows the red-brick mill buildings that carried on the Fourdrinier pottery-tissue tradition for over a century.',
    },
    {
      file: 'pasttrack_1930_brittain_s_paper_mills_caldon_canal_30470.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Brittains' sister paper mill beside the Caldon Canal at Cheddleton during the 1930s.",
      whyItMatters:
        'Highlights how the same company used the Caldon Canal corridor to link its Hanley and Moorlands mills.',
    },
    {
      file: 'commons_2015_joiners_square_caldon_canal_5576721.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Caldon Canal near Joiners Square in July 2015 after industrial clearance.',
      whyItMatters:
        "Contrasts today's calm waterside gateway with the crowded nineteenth-century mill yard.",
    },
    {
      file: 'commons_2003_replica_milemarker_by_caldon_canal_north_6076486.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Replica cast-iron milemarker beside the Caldon Canal north of Stanley Road bridge in 2003.',
      whyItMatters:
        'Shows how traditional canal distance posts guided boatmen along the cut toward Leek and Froghall.',
    },
    {
      file: 'commons_2003_replica_milemarker_by_the_caldon_canal_s_6076500.jpg',
      paragraphIndex: 2,
      whatItShows: 'Replica Caldon Canal milemarker in Stoke-on-Trent photographed in 2003.',
      whyItMatters:
        'Highlights the restored milepost series matching the historic milemarker near Bucknall.',
    },
  ],

  'when-bombs-fell-1942': [
    {
      file: 'potteries_1940_os_abbey_hulton.png',
      paragraphIndex: 0,
      whatItShows:
        'A 1940 Ordnance Survey map extract of Abbey Hulton and Leek Road at the outbreak of the war.',
      whyItMatters:
        'Shows the exact wartime layout of fields and terraced lanes just north of Heath House Lane.',
    },
    {
      file: 'potteries_districts_abbey_hulton_map_1940_abbey_road.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1940 map extract showing Abbey Road and the surrounding wartime corridor in Abbey Hulton.',
      whyItMatters:
        'Illustrates how close the open fields behind Heath House Lane lay to busy residential streets.',
    },
    {
      file: 'commons_2015_werrington_road_a52_4578288.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Werrington Road (A52) at Bucknall in June 2015, just moments from Heath House Lane and Finney Gardens.',
      whyItMatters:
        'Shows the peaceful residential Bucknall hillside where families once crouched in backyard Anderson shelters.',
    },
    {
      file: 'pasttrack_1941_bomb_damage_pittshill_stoke_on_trent_21245.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bomb Damage, Pittshill, Stoke-on-Trent in Pittshill (14 March 1941, Staffordshire Past Track 21245).',
      whyItMatters:
        'Preserves primary wartime photographic evidence of Luftwaffe bomb damage across Stoke-on-Trent neighbourhoods during the Blitz.',
    },
    {
      file: 'pasttrack_1941_bomb_damage_pitts_hill_stoke_on_trent_7034.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bomb damage, Pitts Hill, Stoke-on-Trent in Pittshill (1941, Staffordshire Past Track 7034).',
      whyItMatters:
        'Preserves primary wartime photographic evidence of Luftwaffe bomb damage across Stoke-on-Trent neighbourhoods during the Blitz.',
    },
    {
      file: 'pasttrack_1941_bomb_damage_pittshill_stoke_on_trent_21242.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Bomb damage, Pittshill, Stoke-on-Trent in Pittshill (14 March 1941, Staffordshire Past Track 21242).',
      whyItMatters:
        'Preserves primary wartime photographic evidence of Luftwaffe bomb damage across Stoke-on-Trent neighbourhoods during the Blitz.',
    },
  ],
  'secret-wwi-gas-depot': [
    {
      file: 'potteries_1900_os_abbey_hulton.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1900 large-scale map of Leek Road and the Biddulph Valley railway sidings serving the timber yard.',
      whyItMatters:
        'Shows the direct rail connection that let wartime wagons roll straight into the cylinder depot out of public view.',
    },
    {
      file: 'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The old stone signpost between Bucknall and Abbey Hulton on Leek Road, photographed in October 1964.',
      whyItMatters:
        'Marks the everyday roadside stretch where thousands passed by without knowing a wartime chemical-warfare depot had stood just behind the fences.',
    },
  ],
  'coal-miners-under-bucknall': [
    {
      file: 'potteries_1880_os_hanley_bucknall_colliery.png',
      paragraphIndex: 1,
      whatItShows:
        '1880 map extract showing the Hanley and Bucknall Colliery shafts and railway sidings at Fellbrook.',
      whyItMatters:
        'Pins down the exact industrial footprint of the pit complex directly beside Leek Road and Abbey Lane.',
    },
    {
      file: 'pasttrack_1964_abbey_lane_38824.png',
      paragraphIndex: 2,
      whatItShows:
        'Abbey Lane looking north from Heath House Lane in October 1964, with the old colliery ground on the right.',
      whyItMatters:
        'Shows the scarred pit land just before post-war housing and greenery erased the last surface traces.',
    },
    {
      file: 'pasttrack_1964_whitehouse_road_abbey_hulton_33077.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Bert Bentley's October 1964 view west along Whitehouse Road from Blakelow in Abbey Hulton.",
      whyItMatters:
        'Captures the Blakelow ridge where colliery workings once sat directly beneath neighbourhood streets.',
    },
    {
      file: 'potteries_1903_man_engulfed_terrible_accident_in_hanley_image.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1903 illustrated newspaper report showing a sudden pitshaft collapse in St John Street, Hanley.',
      whyItMatters:
        'Shows the real danger of shallow, unmapped coal workings lying directly beneath Potteries streets and houses.',
    },
    {
      file: 'pasttrack_1965_the_view_from_grove_road_fenton_39503.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The industrial view looking across Fenton from Grove Road, photographed by Bert Bentley in March 1965.',
      whyItMatters:
        'Captures the chimneys, marl holes, and colliery skyline that surrounded the Bucknall and Hanley coalfield.',
    },
    {
      file: 'mace_w3_atv_today_21011972_miners_welfare_club.jpg',
      paragraphIndex: 3,
      whatItShows:
        'ATV Today television broadcast still (21 January 1972) filmed inside a North Staffordshire Miners Welfare Club during the 1972 national coal strike (MACE Archive).',
      whyItMatters:
        'Captures the everyday solidarity and welfare-club social life of North Staffordshire colliery communities during the winter 1972 miners strike.',
    },
    {
      file: 'geograph_2020_old_train_line_pathway_site_of_the_6371088.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Old Train Line Pathway, Site of the former Adderley Green Colliery in Bucknall, Stoke-on-Trent (January 2020).',
      whyItMatters:
        'Traces the old mineral railway line across the former Adderley Green Colliery site near Bucknall.',
    },
  ],
  'waterwheel-flint-mill': [
    {
      file: 'pasttrack_1964_bucknall_flint_mill_38988.png',
      paragraphIndex: 1,
      whatItShows:
        "George Edwards' Flint Mill standing beside the River Trent mill race near Finney Gardens in October 1964.",
      whyItMatters:
        'Preserves the brick mill house and water channel shortly before road realignment cleared the site.',
    },
    {
      file: 'bfa_1933_epw042665_westwood_new_mills_caldon_canal.jpg',
      paragraphIndex: 3,
      whatItShows:
        'An August 1933 aerial view of Westwood and New Mills grinding flint and stone beside the Caldon Canal.',
      whyItMatters:
        'Shows how canal-side steam mills grew far larger than the older water-powered mill in Bucknall.',
    },
    {
      file: 'bfa_1933_epw042668_central_flint_mill_hanley.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Central Mill for flint and stone in Hanley photographed from the air in August 1933.',
      whyItMatters:
        'Illustrates the dense cluster of grinding mills that kept every nearby potbank supplied with white flint.',
    },
    {
      file: 'commons_2012_caldon_canal_northwood_geograph_3030347.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The quiet modern Caldon Canal reach passing Northwood and Ivy House near Bucknall in June 2012.',
      whyItMatters:
        'Contrasts today’s leafy towpath with the grinding flint mills and boat basins that once lined this bank.',
    },
    {
      file: 'geograph_1978_cheddleton_church_from_the_flint_mill_1612166.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Cheddleton church from the flint mill (29 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Preserves an authentic 29 May 1978 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1978_waterwheel_cheddleton_flint_mill_1978_6996211.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Waterwheel, Cheddleton Flint Mill, 1978 (29 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Preserves an authentic 29 May 1978 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1978_waterwheels_cheddleton_flint_mill_1978_6996229.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Waterwheels, Cheddleton Flint Mill, 1978 (29 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Preserves an authentic 29 May 1978 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1987_steam_engine_cheddleton_flint_mill_656247.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Steam engine, Cheddleton Flint Mill (19 July 1987, photographed by Chris Allen).',
      whyItMatters:
        'Preserves an authentic 19 July 1987 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_2017_33974298204_cheddleton_flint_mills.jpg',
      paragraphIndex: 4,
      whatItShows: 'Cheddleton Flint Mills (18 May 2017, photographed by Blue-Pelican).',
      whyItMatters:
        'Adds a verified 18 May 2017 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'pasttrack_1896_brittains_paper_mills_cheddleton_30456.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Brittain's Paper Mills, Cheddleton in Hanley (1896, Staffordshire Past Track 30456).",
      whyItMatters:
        'Shows the water-powered flint and paper mills along the Cheddleton and Caldon valley that supplied materials to Potteries workshops.',
    },
    {
      file: 'pasttrack_1905_brittains_paper_mills_cheddleton_30498.jpg',
      paragraphIndex: 1,
      whatItShows:
        "Brittain's Paper Mills, Cheddleton in Hanley (c. 1905–1910, Staffordshire Past Track 30498).",
      whyItMatters:
        'Shows the water-powered flint and paper mills along the Cheddleton and Caldon valley that supplied materials to Potteries workshops.',
    },
    {
      file: 'pasttrack_1960_cheddleton_flint_mill_13338.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Cheddleton Flint Mill in Wall Grange / Cheddleton (Caldon Valley) (c. 1960–1970, Staffordshire Past Track 13338).',
      whyItMatters:
        'Shows the water-powered flint and paper mills along the Cheddleton and Caldon valley that supplied materials to Potteries workshops.',
    },
    {
      file: 'pasttrack_1960_cheddleton_flint_mill_and_silk_mill_13352.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Cheddleton Flint Mill and Silk Mill in Wall Grange / Cheddleton (Caldon Valley) (c. 1960–1970, Staffordshire Past Track 13352).',
      whyItMatters:
        'Shows the water-powered flint and paper mills along the Cheddleton and Caldon valley that supplied materials to Potteries workshops.',
    },
    {
      file: 'va_b4c_58_o596451_inside_a_mill_grinding_bone_ne.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1943 watercolour painting showing the interior of a traditional Staffordshire bone-grinding mill near Moddershall.',
      whyItMatters:
        'Gives a rare colour glimpse inside the wet-grinding pan mills that prepared bone and flint for Potteries clay bodies, just like Bucknall’s own waterwheel flint mill.',
    },
  ],
  'potteries-unrest-1842-and-clean-air': [
    {
      file: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The widened A5009 Leek Road running north through Abbey Hulton toward Milton in July 2014.',
      whyItMatters:
        'Shows the broad modern carriageway that finally replaced the dangerous pre-war bottleneck.',
    },
    {
      file: 'commons_2014_leek_road_a52_4068614.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The A52 Leek Road approach climbing through Bucknall toward the city corridor in July 2014.',
      whyItMatters:
        'Illustrates the steep, busy arterial stretch at the heart of the 1959 Commons safety debate.',
    },
    {
      file: 'commons_2000_old_milepost_a5009.jpg',
      paragraphIndex: 4,
      whatItShows: 'An old cast-iron milepost surviving beside the A5009 Leek Road in 2000.',
      whyItMatters: "Anchors the historic turnpike alignment beneath today's widened highway.",
    },
    {
      file: 'thepotteries_districts_001_p2.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A c.1900 archival view along the Botteslow and Leek Road corridor between Hanley and Bucknall.',
      whyItMatters:
        'Shows the narrow pre-motorway road alignment before rising lorry traffic made Bucknall’s junctions deadly.',
    },
    {
      file: 'pasttrack_1900_a_bit_thick_for_father_christmas_in_th_10499.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A Bit Thick for Father Christmas In the Potteries. Photographed by William Blake in Longton (c. 1900–1940, Staffordshire Past Track 10499).',
      whyItMatters:
        'Illustrates the smoky nineteenth- and early twentieth-century Potteries streets and townships behind the 1842 unrest and later clean-air reforms.',
    },
    {
      file: 'thepotteries_1842_maps_1842_hanley.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1842 Map of the Townships of Hanley and Shelton in Hanley (1842, ThePotteries.org).',
      whyItMatters:
        'Illustrates the smoky nineteenth- and early twentieth-century Potteries streets and townships behind the 1842 unrest and later clean-air reforms.',
    },
  ],
  'glowing-steel-ivy-house-foundry': [
    {
      file: 'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
      paragraphIndex: 0,
      whatItShows: "Goodwin's Engineering Works and Foundry on Ivy House Road in September 1963.",
      whyItMatters:
        'Shows the Victorian street frontage and workshop roofs eighty years after the first 1883 casting.',
    },
    {
      file: 'commons_2011_goodwin_filling_the_ladle.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Liquid steel pouring into a giant foundry ladle inside Goodwin Steel Castings in January 2011.',
      whyItMatters:
        'Captures the raw heat and scale of heavy steel casting still carried out beside the towpath.',
    },
    {
      file: 'commons_2008_bottle_kilns_bullers_hanley_5110790.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Surviving bottle kilns at the former Bullers Works beside the Caldon Canal in July 2008.',
      whyItMatters:
        "Marks Goodwin's industrial neighbour, which fired high-voltage electrical porcelain along the same canal reach.",
    },
    {
      file: 'flickr_2011_6407418663_not_sure_whether_i_m_a_fan_of_this.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Canalside industrial pipework and brickwork along the Ivy House corridor in Hanley.',
      whyItMatters:
        'Places the Ivy House canalside corridor and lift bridge beside the historic foundry and works on Hanley’s eastern edge.',
    },
    {
      file: 'commons_2015_ivy_house_lift_bridge_near_hanley_5578802.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Ivy House Lift Bridge near Hanley, Stoke-on-Trent in Ivy House, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Places the Ivy House canalside corridor and lift bridge beside the historic foundry and works on Hanley’s eastern edge.',
    },
    {
      file: 'geograph_2015_caldon_canal_south_east_of_hanley_5578065.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Caldon Canal south-east of Hanley, Stoke-on-Trent in Ivy House, Hanley, Stoke-on-Trent (July 2015).',
      whyItMatters:
        'Places the Ivy House canalside corridor and lift bridge beside the historic foundry and works on Hanley’s eastern edge.',
    },
  ],
  'hanley-pottery-bucknall-new-road': [
    {
      file: 'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Pottery workers and young boys inside a Hanley workshop near Joiners Square at the turn of the century.',
      whyItMatters:
        'Shows the faces of the potbank workforce whose wages and conditions drove the bitter 1842 strike.',
    },
    {
      file: 'commons_2010_falcon_works_hanley_1992584.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Surviving industrial brickwork on the Hanley approach where potbanks and colliery roads met.',
      whyItMatters:
        'Grounds the story in the tight grid of factories and streets that glowed orange during the nights of 14 and 15 August 1842.',
    },
    {
      file: 'pasttrack_1963_neale_harrison_pottery_in_majolica_38672.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Neale Harrison Pottery on Majolica Street, Hanley, photographed in October 1963.',
      whyItMatters:
        'Captures a working Hanley potbank tucked into the terraced streets bordering the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1967_chromo_pottery_transfers_ltd_meigh_38675.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Chromo Pottery Transfers Ltd on Meigh Street, Hanley, photographed around 1967–1969.',
      whyItMatters:
        'Highlights the specialist lithographic transfer printers who supplied decorative patterns to potbanks across Hanley and Bucknall.',
    },
    {
      file: 'flickr_2010_7603342780_hanley_eagle_pottery_demolished_2005.jpg',
      paragraphIndex: 2,
      whatItShows: 'Eagle Pottery in Hanley, demolished in 2005, recorded from archival imagery.',
      whyItMatters:
        'Preserves a lost Hanley potbank from the dense ceramic belt beside Bucknall New Road.',
    },
    {
      file: 'geograph_1999_dudson_pottery_hanley_342665.jpg',
      paragraphIndex: 1,
      whatItShows: 'Dudson Pottery works in Hanley photographed in 1999.',
      whyItMatters:
        'Documents one of the longest-running family potteries in the Hanley ceramic district.',
    },
    {
      file: 'europeana_w3_101_staffordshire_pottery.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Atmospheric monochrome photograph of Staffordshire pottery bottle ovens, terraced roofs, and a streetlamp across the smoky Potteries skyline (Europeana / TopFoto).',
      whyItMatters:
        'Conveys the dense skyline of bottle kilns and industrial smoke that framed Hanley and the Bucknall New Road approach for generations.',
    },
    {
      file: 'europeana_w3_102_potteries_in_hanley.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Historic archival photograph of pottery works and bottle kilns in Hanley, Stoke-on-Trent (Europeana / International Institute of Social History).',
      whyItMatters:
        'Documents the tightly packed Hanley potbanks that sat just up the hill from Bucknall New Road and employed families across the corridor.',
    },
    {
      file: 'pasttrack_1930_upper_hanley_pottery_15376.jpg',
      paragraphIndex: 0,
      whatItShows: 'Upper Hanley Pottery in Hanley (c. 1930–1931, Staffordshire Past Track 15376).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'thepotteries_1906_works_hanley_weatherby_kiln.jpg',
      paragraphIndex: 1,
      whatItShows:
        'J. H. Weatherby & Sons Falcon Pottery Kiln, Old Town Road, Hanley in Hanley (c. 1906–1950, ThePotteries.org).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'thepotteries_1927_heritage_works_weatherby.jpg',
      paragraphIndex: 2,
      whatItShows:
        'J. H. Weatherby & Sons Falcon Pottery, Old Town Road, Hanley (1927) in Hanley (1927, ThePotteries.org).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1963_blue_john_pottery_hanley_38768.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Blue John Pottery, Hanley in Hanley (October 1963, Staffordshire Past Track 38768).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1963_dudsons_pottery_works_hanover_street_h_38444.jpg',
      paragraphIndex: 4,
      whatItShows:
        "Dudson's pottery works, Hanover Street, Hanley in Hanley (October 1963, Staffordshire Past Track 38444).",
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1962_new_hall_pottery_hanley_38501.jpg',
      paragraphIndex: 0,
      whatItShows:
        'New Hall Pottery, Hanley in Hanley (October 1962, Staffordshire Past Track 38501).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1962_new_hall_pottery_new_hall_street_hanle_32740.jpg',
      paragraphIndex: 1,
      whatItShows:
        'New Hall Pottery, New Hall Street, Hanley in Hanley (October 1962, Staffordshire Past Track 32740).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1963_ovens_at_new_hall_pottery_hanley_38330.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Ovens at New Hall Pottery, Hanley in Hanley (October 1963, Staffordshire Past Track 38330).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'pasttrack_1963_unidentified_bottle_oven_sampson_stree_38721.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Unidentified bottle oven, Sampson Street, Hanley in Hanley (October 1963, Staffordshire Past Track 38721).',
      whyItMatters:
        'Documents the bottle ovens and working pottery factories that crowded Hanley’s streets beside the Bucknall New Road corridor.',
    },
    {
      file: 'commons_2019_bottle_kiln_and_housing_south_east_6368835.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bottle kiln and housing south-east of Hanley, Stoke-on-Trent in Hanley, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Preserves surviving bottle kilns and former pottery works around Hanley and Bucknall New Road.',
    },
    {
      file: 'commons_2017_former_smithfield_pottery_and_bott_b4b100.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Former Smithfield Pottery And Bottle Oven in Hanley, Stoke-on-Trent (November 2017).',
      whyItMatters:
        'Preserves surviving bottle kilns and former pottery works around Hanley and Bucknall New Road.',
    },
    {
      file: 'commons_2020_collapsed_bottle_kiln_falcon_works_6526272.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Collapsed Bottle Kiln, Falcon Works, Hanley in Hanley, Stoke-on-Trent (June 2020).',
      whyItMatters:
        'Preserves surviving bottle kilns and former pottery works around Hanley and Bucknall New Road.',
    },
    {
      file: 'commons_2020_dudson_bottle_kiln_hanley_6568889.jpg',
      paragraphIndex: 3,
      whatItShows: 'Dudson Bottle Kiln, Hanley in Hanley, Stoke-on-Trent (July 2020).',
      whyItMatters:
        'Preserves surviving bottle kilns and former pottery works around Hanley and Bucknall New Road.',
    },
    {
      file: 'commons_2010_former_smithfield_pottery_hanley_1992617.jpg',
      paragraphIndex: 4,
      whatItShows: 'Former Smithfield pottery, Hanley in Hanley, Stoke-on-Trent (August 2010).',
      whyItMatters:
        'Preserves surviving bottle kilns and former pottery works around Hanley and Bucknall New Road.',
    },
    {
      file: 'europeana_b4c_32_potters.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Early twentieth-century Staffordshire potters photographed at work in the Potteries.',
      whyItMatters:
        'Grounds the 1842 Hanley uprising story in the skilled working community whose wages and livelihoods depended on local potbanks.',
    },
    {
      file: 'va_b4c_55_o1078396_pattern_book_by_the_decorative.jpg',
      paragraphIndex: 2,
      whatItShows:
        'An 1881–1887 pattern book produced by the Decorative Art Tile Company in Hanley.',
      whyItMatters:
        'Shows the intricate glazed-tile trade that flourished in Hanley’s potteries in the decades following the 1842 unrest.',
    },
  ],
  'eastwood-emma-bridgewater-pottery': [
    {
      file: 'pasttrack_j_h_weatherby_s_falcon_pottery_hanle_32786.jpg',
      paragraphIndex: 1,
      whatItShows:
        "J. H. Weatherby's Falcon Pottery in Hanley, photographed by Bert Bentley in October 1963.",
      whyItMatters:
        'Shows the Grade II listed potbank architecture that lined the Northwood edge of the corridor.',
    },
    {
      file: 'pasttrack_1963_j_g_meakins_eagle_pottery_hanley_38500.jpg',
      paragraphIndex: 2,
      whatItShows: "J. and G. Meakin's Eagle Pottery near Ivy House in August 1963.",
      whyItMatters:
        "Captures one of Hanley's biggest tableware exporters at the end of the traditional bottle-oven era.",
    },
    {
      file: 'commons_2015_bucknall_china_works_4535434.jpg',
      paragraphIndex: 3,
      whatItShows: 'Bucknall China works premises in Bucknall village, photographed in June 2015.',
      whyItMatters:
        'Shows that ceramic work extended right out into Bucknall village beyond the main Hanley canal belt.',
    },
    {
      file: 'potteries_1877_the_etruria_works_on_the_1877_ordnance_s_image.jpg',
      paragraphIndex: 0,
      whatItShows:
        "1877 Ordnance Survey map of Wedgwood's Etruria Works beside the Trent and Mersey Canal.",
      whyItMatters:
        'Maps the canal-side factory layout that set the template for Potteries ceramics manufacturing.',
    },
    {
      file: 'potteries_1924_1924_ordnance_survey_map_of_etruria_vill_image.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1924 Ordnance Survey map showing Etruria Village and the expanded Wedgwood Works.',
      whyItMatters:
        'Tracks how housing, canals, and bottle-oven ranges grew together across the valley.',
    },
    {
      file: 'potteries_1930_bottle_kilns_at_wedgwood_etruria_c_1930_image.jpg',
      paragraphIndex: 2,
      whatItShows:
        "Row of smoking bottle kilns at Wedgwood's Etruria Works photographed around 1930.",
      whyItMatters:
        'Shows the traditional coal-fired kilns that dominated the Potteries skyline until mid-century smoke laws.',
    },
    {
      file: 'geograph_1999_remains_of_bottle_kiln_hanley_344579.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Remains of Bottle Kiln, Hanley (13 November 1999, photographed by Steven Birks).',
      whyItMatters:
        'Adds a verified 13 November 1999 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'commons_2005_bottle_kilns_next_to_cauldon_canal_in_ha_73625.jpg',
      paragraphIndex: 2,
      whatItShows: 'Bottle kilns standing beside the Caldon Canal in Hanley in 2005.',
      whyItMatters:
        'Captures the unmistakable silhouette of surviving Hanley bottle ovens reflected in the canal beside Eastwood.',
    },
    {
      file: 'flickr_2014_12779059404_an_old_potbank_in_good_hands.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The 1883 Charles Meakin potbank—now the Emma Bridgewater works—in Eastwood, Hanley.',
      whyItMatters:
        'Shows the surviving Victorian potbank on Lichfield Street where traditional earthenware production continues today.',
    },
  ],
  'botteslow-eastwood-industrial-corridor': [
    {
      file: 'commons_2017_red_lion_bucknall_5441386.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Red Lion Inn on Ruxley Road in Bucknall, roughly two hundred metres from the Lillydale shaft.',
      whyItMatters:
        "After the 3 May 1881 explosion, the coroner held the inquest at the Red Lion, making this corner the focal point of the village's grief.",
    },
    {
      file: 'commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Lillydale Road in Bucknall, which still carries the name of the small Victorian colliery.',
      whyItMatters:
        'Even after the shafts were capped and grassed over, the street name kept Lillydale on the local map.',
    },
    {
      file: 'commons_2012_ruxley_road_west_bucknall_5705046.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Looking west down Ruxley Road toward Bucknall village and the green valley slopes.',
      whyItMatters:
        "Shows how close the quiet village streets sat to the coal seams and St Mary's churchyard where Samuel Biddulph was laid to rest.",
    },
    {
      file: 'flickr_2013_10333928535_botteslow_street.jpg',
      paragraphIndex: 1,
      whatItShows: 'Botteslow Street in Hanley photographed in 2013.',
      whyItMatters:
        'Captures the brick industrial streetscape linking Hanley town centre to the Caldon Canal and Eastwood works.',
    },
    {
      file: 'flickr_2014_12778680173_whatever_happened_to_waterside.jpg',
      paragraphIndex: 3,
      whatItShows: 'Waterside and Botteslow in Hanley photographed in 2014.',
      whyItMatters:
        'Shows the changing face of the canal-side industrial district where potbanks and wharves once crowded the water.',
    },
    {
      file: 'flickr_2016_25878063736_potter_edward_potter_stoke_on_tren.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Potter Edward Potter - STOKE-ON-TRENT (HANLEY) CEMETERY in Botteslow, Stoke-on-Trent (February 2016).',
      whyItMatters:
        'Illustrates the canalside potbanks, brickwork, and industrial yards lining the Botteslow and Eastwood corridor.',
    },
    {
      file: 'flickr_2014_15532021041_a_mixture_of_styles_in_brickwork.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Victorian and later brickwork styles along Lichfield Street in Eastwood, Hanley.',
      whyItMatters:
        'Illustrates the canalside potbanks, brickwork, and industrial yards lining the Botteslow and Eastwood corridor.',
    },
    {
      file: 'geograph_2019_derelict_canalside_factory_near_ha_6369622.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Derelict canalside factory near Hanley, Stoke-on-Trent in Botteslow, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Illustrates the canalside potbanks, brickwork, and industrial yards lining the Botteslow and Eastwood corridor.',
    },
    {
      file: 'geograph_2009_derelict_factory_by_the_caldon_can_6108723.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Derelict factory by the Caldon Canal near Hanley, Stoke-on-Trent in Botteslow, Stoke-on-Trent (September 2009).',
      whyItMatters:
        'Illustrates the canalside potbanks, brickwork, and industrial yards lining the Botteslow and Eastwood corridor.',
    },
    {
      file: 'geograph_2009_caldon_canal_south_east_of_hanley_6108721.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Caldon Canal south-east of Hanley in Stoke-on-Trent in Botteslow, Stoke-on-Trent (September 2009).',
      whyItMatters:
        'Illustrates the canalside potbanks, brickwork, and industrial yards lining the Botteslow and Eastwood corridor.',
    },
  ],
  'hanley-park-and-joiners-square': [
    {
      file: 'potteries_1930_parks_hanley_12_post_chartist.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1930 postcard view of Hanley Park commemorating the Potteries Chartist heritage along the Cauldon Grounds.',
      whyItMatters:
        'Connects Hanley’s Victorian civic park with the nineteenth-century working-class reform movement across the Six Towns.',
    },
    {
      file: 'commons_2005_hanley_hanley_park.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Thomas Mawson’s landscaped paths and green lawns inside Grade II* Registered Hanley Park.',
      whyItMatters:
        'Shows the grand Victorian civic park opened in 1897 as a green sanctuary for Potteries families.',
    },
    {
      file: 'pasttrack_1963_caldon_canal_hanley_park_35801.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Bert Bentley’s 1963 photograph of the Caldon Canal skirting the edge of Hanley Park.',
      whyItMatters:
        'Captures how the working waterway and Mawson’s landscaped parkland met right beside Joiners Square.',
    },
    {
      file: 'commons_2006_hanley_park_lake_129296.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley Park Lake (27 February 2006, photographed by Phil Eptlett).',
      whyItMatters:
        'Adds a verified 27 February 2006 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2023_52841101782_bullers_co_joiners_sq_hanley.jpg',
      paragraphIndex: 3,
      whatItShows: 'Bullers & Co electrical porcelain premises at Joiners Square, Hanley, in 2023.',
      whyItMatters:
        'Links the Joiners Square industrial hub to the wider Hanley and Milton electrical-porcelain trade.',
    },
    {
      file: 'flickr_2008_2334828464_hanley_park_stoke_on_trent_6.jpg',
      paragraphIndex: 2,
      whatItShows: 'Hanley Park grounds and mature trees photographed in 2008.',
      whyItMatters:
        'Highlights the Victorian public park laid out right beside the Caldon Canal between Shelton and Joiners Square.',
    },
    {
      file: 'thepotteries_1952_streets_hanley_hampton_st_1952_map_joiner_sq.jpg',
      paragraphIndex: 0,
      whatItShows:
        '1952 Map of Joiners Square and Hampton Street, Hanley in Hanley (1952, ThePotteries.org).',
      whyItMatters:
        'Maps Joiners Square and Hampton Street in 1952, showing the dense industrial neighbourhood bordering Hanley Park and Leek Road.',
    },
    {
      file: 'commons_2002_all_saints_church_joiners_square_344847.jpg',
      paragraphIndex: 0,
      whatItShows:
        'All Saints Church, Joiners Square in Joiners Square, Hanley, Stoke-on-Trent (January 2002).',
      whyItMatters:
        'Illustrates the green parkland, canal towpath, and Joiners Square church landmarks linking Hanley to Leek Road.',
    },
    {
      file: 'commons_2012_looking_towards_joiners_square_3236146.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Looking towards Joiners square in Joiners Square, Hanley, Stoke-on-Trent (November 2012).',
      whyItMatters:
        'Illustrates the green parkland, canal towpath, and Joiners Square church landmarks linking Hanley to Leek Road.',
    },
    {
      file: 'commons_2019_cruising_through_hanley_park_in_st_6367458.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Cruising through Hanley Park in Stoke-on-Trent in Hanley, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Illustrates the green parkland, canal towpath, and Joiners Square church landmarks linking Hanley to Leek Road.',
    },
    {
      file: 'commons_2013_hanley_park_3570291.jpg',
      paragraphIndex: 3,
      whatItShows: 'Hanley Park in Hanley, Stoke-on-Trent (July 2013).',
      whyItMatters:
        'Illustrates the green parkland, canal towpath, and Joiners Square church landmarks linking Hanley to Leek Road.',
    },
  ],
  'deep-pit-sneyd-and-mossfield-disasters': [
    {
      file: 'pasttrack_mossfield_colliery_dirt_tip_fenton_39484.jpg',
      paragraphIndex: 1,
      whatItShows:
        "Mossfield Colliery's towering dirt tip overlooking Fenton, photographed in September 1964.",
      whyItMatters:
        'Shows the sheer scale of the pit where the March 1940 explosion sparked a public inquiry at Hanley Town Hall.',
    },
    {
      file: 'bfa_1946_eaw001875_sneyd_colliery_burslem.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A July 1946 aerial view of Sneyd Colliery and Brick Works in Burslem, just four years after the disaster.',
      whyItMatters:
        'Shows the pithead buildings and densely packed surrounding homes that felt the shock of New Year’s Day 1942.',
    },
    {
      file: 'commons_2026_the_1942_sneyd_colliery_disaster_memor.jpg',
      paragraphIndex: 4,
      whatItShows: 'The 1942 Sneyd Colliery Disaster Memorial plaque in Burslem.',
      whyItMatters:
        'Preserves the public remembrance of the fifty-seven miners lost on 1 January 1942.',
    },
    {
      file: 'pasttrack_1925_sneyd_colliery_stoke_on_trent_7025.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Loaded wooden coal wagons at Sneyd Colliery in 1925, waiting beneath the screens for movement onto the Potteries Loop Line.',
      whyItMatters:
        'Shows the working scale of Sneyd Colliery seventeen years before the 1942 underground explosion that devastated families across Burslem, Cobridge, and Bucknall.',
    },
    {
      file: 'pasttrack_1963_sneyd_colliery_from_nile_street_bu_33448.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The headgear, surface buildings, and winding stacks of Sneyd Colliery rising above terraced housing from Nile Street in November 1963.',
      whyItMatters:
        'Captures how closely pithead infrastructure towered over everyday Potteries streets right through the post-war coal years.',
    },
    {
      file: 'pasttrack_1987_sneyd_colliery_burslem_25657.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Sneyd Colliery photographed in the late 1980s, decades after its mid-century modernisation.',
      whyItMatters:
        'Marks the late industrial chapter of the Sneyd site before its final clearance into landscaped parkland.',
    },
    {
      file: 'pasttrack_1920_mossfield_colliery_longton_42807.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Mossfield Colliery surface plant, chimneys, and winding gear photographed in 1920.',
      whyItMatters:
        'Shows the full industrial scale of the pit whose 1889 explosion claimed 64 lives across Longton, Adderley Green, and Bucknall.',
    },
    {
      file: 'pasttrack_1920_engine_house_mossfield_colliery_longton_42808.jpg',
      paragraphIndex: 1,
      whatItShows: 'The brick winding engine house at Mossfield Colliery in 1920.',
      whyItMatters:
        'Captures the steam machinery that lowered miners hundreds of yards down the deep shafts each shift.',
    },
    {
      file: 'pasttrack_1963_old_mossfield_colliery_tramway_wharf_gol_39812.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The old Mossfield Colliery tramway wharf on Goldenhill Road in Fenton, photographed by Bert Bentley in April 1963.',
      whyItMatters:
        'Shows how coal left the colliery yards by tramway and rail to supply nearby kilns and homes.',
    },
    {
      file: 'pasttrack_1965_first_aid_team_mossfield_colliery_longto_42806.jpg',
      paragraphIndex: 3,
      whatItShows: 'Members of the Mossfield Colliery First Aid Team photographed in 1965.',
      whyItMatters:
        "Highlights the pit-head rescue and medical training that grew directly out of North Staffordshire's mining tragedies.",
    },
    {
      file: 'commons_2005_central_forest_park_hanley_83578.jpg',
      paragraphIndex: 0,
      whatItShows: 'Central Forest Park, Hanley (24 November 2005, photographed by Phil Eptlett).',
      whyItMatters:
        'Adds a verified 24 November 2005 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2020_50633007617_disaster_memorial.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Memorial to the 57 men killed in the 1942 Sneyd Colliery explosion, Burslem (15 October 2020, photographed by Flickr contributor tarboat).',
      whyItMatters:
        'Adds a verified 15 October 2020 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2009_6815710035_sneyd_collery_burslem.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Sneyd Colliery and Brickworks Company stamped brick, Burslem (9 February 2009, photographed by Flickr contributor tarboat).',
      whyItMatters:
        'Adds a verified 9 February 2009 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'smg_1931_co8594498_beyer_garratt_sneyd_colliery.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1931–1955 Beyer Peacock printing block showing a heavy Beyer-Garratt steam locomotive working at Sneyd Colliery in Burslem (NRM Y1966.24.1.253).',
      whyItMatters:
        "Illustrates the sheer industrial haulage power needed to shift coal out of Sneyd Colliery's deep shafts during the pit's peak decades.",
    },
    {
      file: 'smg_1931_co8596978_beyer_garratt_sneyd_collieries.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A 1931–1955 Beyer Peacock works printing block of the 0-4-0+0-4-0 Beyer-Garratt locomotive built for Sneyd Collieries Ltd (NRM Y1966.24.1.748).',
      whyItMatters:
        "Documents the specialised colliery locomotive fleet that worked the steep sidings above Sneyd's deep underground seams.",
    },
    {
      file: 'smg_1975_co439457_sneyd_colliery_coal_wagon_model.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1975 National Railway Museum scale model depicting Sneyd Collieries private-owner 10-ton coal wagon No. 412 in its 1910 livery (NRM 1998-7802).',
      whyItMatters:
        'Shows the distinctive private-owner coal wagons that carried North Staffordshire coal from Sneyd Colliery across the local rail network.',
    },
    {
      file: 'pasttrack_1905_florence_colliery_longton_11974.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Florence Colliery, Longton in Longton (c. 1905–1920, Staffordshire Past Track 11974).',
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'pasttrack_1900_florence_colliery_longton_photographed_12016.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Florence Colliery, Longton. Photographed by William Blake in Longton (c. 1900–1940, Staffordshire Past Track 12016).',
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'pasttrack_1926_miners_home_rudyard_12703.jpg',
      paragraphIndex: 2,
      whatItShows:
        "Miner's Home , Rudyard in Rudyard (Caldon Feeder) (1926, Staffordshire Past Track 12703).",
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'pasttrack_1926_miners_home_rudyard_12701.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Miners' Home , Rudyard in Rudyard (Caldon Feeder) (1926, Staffordshire Past Track 12701).",
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'thepotteries_1900_photos_set_glebe_col_fenton.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Glebe Colliery, Fenton (Historic Photograph) in Fenton (c. 1900–1950, ThePotteries.org).',
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'pasttrack_1966_grouting_a_colliery_shaft_stoke_on_tre_49089.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Grouting a colliery shaft, Stoke-on-Trent in Stoke-on-Trent (The Potteries) (c. 1966–1968, Staffordshire Past Track 49089).',
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'pasttrack_1964_norton_colliery_from_harrison_road_nor_33450.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Norton Colliery from Harrison Road, Norton-in-the-Moors in Norton-in-the-Moors / Bradeley / Ball Green (June 1964, Staffordshire Past Track 33450).',
      whyItMatters:
        'Documents the North Staffordshire collieries, shaft engineering, and miners’ welfare homes built around the coalfield communities.',
    },
    {
      file: 'flickr_2025_55205575921_the_sneyd_collieries_monument.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The Sneyd Collieries Monument in Sneyd / Burslem, Stoke-on-Trent (December 2025).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
    {
      file: 'flickr_1930_5642930057_hanley_deep_pit_north_staffordshir.jpg',
      paragraphIndex: 1,
      whatItShows: 'Hanley Deep Pit, North Staffordshire in Shelton, Stoke-on-Trent (1930s).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
    {
      file: 'flickr_1960_51176163337_hanley_deep_pit.jpg',
      paragraphIndex: 2,
      whatItShows: 'Hanley Deep Pit in Hanley, Stoke-on-Trent (1960).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
    {
      file: 'flickr_2008_2839572884_burslem_sneyd_colliery.jpg',
      paragraphIndex: 3,
      whatItShows: 'Burslem Sneyd Colliery in Sneyd / Burslem, Stoke-on-Trent (September 2008).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
    {
      file: 'flickr_2011_5873062223_sneyd_colliery_burslem.jpg',
      paragraphIndex: 4,
      whatItShows: 'Sneyd Colliery Burslem in Sneyd / Burslem, Stoke-on-Trent (June 2011).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
    {
      file: 'flickr_2011_5873062217_sneyd_colliery_burslem_obverse.jpg',
      paragraphIndex: 5,
      whatItShows: 'Sneyd Colliery Burslem obverse in Sneyd / Burslem, Stoke-on-Trent (June 2011).',
      whyItMatters:
        'Preserves rare views and memorials of Hanley Deep Pit and Sneyd Colliery, where generations of corridor miners worked.',
    },
  ],
  'young-river-trent': [
    {
      file: 'pasttrack_1964_river_trent_33007.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The River Trent curving past Leek Road and the old railway embankment in October 1964, before the 1972 realignment.',
      whyItMatters:
        "Captures the older, wilder course of the valley stream flowing right over Bucknall's buried coal measures.",
    },
    {
      file: 'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The old Biddulph Valley railway bridge spanning the young River Trent near Bucknall Park in 2009.',
      whyItMatters:
        'Shows how Victorian coal trains once crossed directly over the narrow stream that gave the valley its shape.',
    },
    {
      file: 'commons_2009_river_trent_waterside_park_1500142.jpg',
      paragraphIndex: 4,
      whatItShows: 'The River Trent leaving Waterside Park beside Bucknall Bridge on Leek Road.',
      whyItMatters: "Shows the modern managed channel monitored by Bucknall's flood-warning gauge.",
    },
    {
      file: 'pasttrack_1910_source_of_the_river_trent_biddulph_moo_40170.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Source of the River Trent, Biddulph Moor in Hanley (c. 1910–1911, Staffordshire Past Track 40170).',
      whyItMatters:
        'Traces the River Trent back to its spring headwaters on Biddulph Moor before it flows south past Milton and Bucknall.',
    },
    {
      file: 'geograph_2009_river_trent_downstream_of_the_a50_1501783.jpg',
      paragraphIndex: 0,
      whatItShows:
        'River Trent - Downstream of the A50 in Stoke-on-Trent, Staffordshire (September 2009).',
      whyItMatters:
        'Shows the upper River Trent and its bridges winding past Bucknall and south of Hanley.',
    },
    {
      file: 'geograph_2019_botany_bay_bridge_north_east_of_ha_6341170.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Botany Bay Bridge north-east of Hanley, Stoke-on-Trent in Bucknall, Stoke-on-Trent (September 2019).',
      whyItMatters:
        'Shows the upper River Trent and its bridges winding past Bucknall and south of Hanley.',
    },
  ],
  'finney-gardens-brass-bands': [
    {
      file: 'potteries_1898_map_finney_gardens.png',
      paragraphIndex: 1,
      whatItShows:
        '1898 large-scale map showing the sixteen-acre layout of Finney Gardens beside the River Trent.',
      whyItMatters:
        'Maps the Victorian pleasure grounds at the height of their rose shows, brass band contests, and footraces.',
    },
    {
      file: 'flickr_1956_35913183623_rally_in_the_bucknall_park_1956.jpg',
      paragraphIndex: 4,
      whatItShows: 'A 1956 public rally on the levelled green playing fields of Bucknall Park.',
      whyItMatters:
        'Shows how the filled-in Victorian hollow became the open community park still enjoyed by Bucknall families today.',
    },
    {
      file: 'pasttrack_1970_royal_doulton_brass_band_trentham_gard_13586.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Royal Doulton Brass Band, Trentham Gardens in Longton (c. 1970–1979, Staffordshire Past Track 13586).',
      whyItMatters:
        'Captures the Potteries works brass-band tradition performing in public at Trentham Gardens.',
    },
  ],
  'carmountside-and-bucknall-war-memorials': [
    {
      file: 'flickr_39205757732.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Commonwealth War Graves Commission Second World War memorial at Carmountside Crematorium in 2017.',
      whyItMatters:
        'Honours service personnel cremated at Carmountside whose names are preserved on the stone screen wall.',
    },
    {
      file: 'flickr_2018_39205759582_carmountside_ww2_fallen_panel_1.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Panel 1 of the Carmountside Crematorium Second World War Fallen Memorial, photographed in 2018.',
      whyItMatters:
        'Shows the engraved roll of local and regional names maintained inside the quiet cemetery grounds.',
    },
    {
      file: 'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A First World War military funeral procession passing Milton crossroads on Leek Road around 1915–1920.',
      whyItMatters: "Captures the raw grief of the corridor's communities during the Great War.",
    },
    {
      file: 'potteries_1914_purple_cross_horses_in_the_war_image.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A First World War Purple Cross card from 1914\u20131918 commemorating horses sent to the front.',
      whyItMatters:
        'Reflects the local wartime fundraising and remembrance culture that touched families across the Potteries.',
    },
    {
      file: 'flickr_2022_52066686095_grey_day_modernism_carmountside_cremator.jpg',
      paragraphIndex: 1,
      whatItShows: 'Modernist brick chapels and tower of Carmountside Crematorium in 2022.',
      whyItMatters:
        'Shows the distinctive 1938 civic architecture designed for Stoke-on-Trent on the hillside north of Bucknall.',
    },
    {
      file: 'flickr_2010_39205758552_carmountside_ww2_fallen_panel_3.jpg',
      paragraphIndex: 3,
      whatItShows: 'Panel 3 of the Second World War Roll of Honour at Carmountside.',
      whyItMatters:
        'Records individual local names commemorated on the hillside memorial panels serving Bucknall and Stoke-on-Trent.',
    },
    {
      file: 'geograph_2026_hanley_war_memorial_8455784.jpg',
      paragraphIndex: 2,
      whatItShows: 'Hanley War Memorial photographed in 2026.',
      whyItMatters:
        'Pairs Hanley civic remembrance with the Bucknall and Carmountside war memorials along the corridor.',
    },
    {
      file: 'pasttrack_1915_north_staffordshire_regiment_soldiers_27565.jpg',
      paragraphIndex: 0,
      whatItShows:
        'North Staffordshire Regiment soldiers, Belgium in Hanley (September 1915, Staffordshire Past Track 27565).',
      whyItMatters:
        'Honours the North Staffordshire Regiment soldiers and local families whose First World War service is commemorated across the corridor.',
    },
    {
      file: 'pasttrack_1915_the_dyke_brothers_machine_gun_corps_27614.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Dyke brothers, Machine Gun Corps in Hanley (c. 1915–1916, Staffordshire Past Track 27614).',
      whyItMatters:
        'Honours the North Staffordshire Regiment soldiers and local families whose First World War service is commemorated across the corridor.',
    },
    {
      file: 'pasttrack_1914_tom_simpson_of_burslem_27039.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Tom Simpson of Burslem in Hanley (c. 1914–1918, Staffordshire Past Track 27039).',
      whyItMatters:
        'Honours the North Staffordshire Regiment soldiers and local families whose First World War service is commemorated across the corridor.',
    },
    {
      file: 'flickr_2016_26585032432_johnson_stanley_joseph_johnson_buc.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Johnson - Stanley Joseph Johnson - BUCKNALL (ST. MARY) CHURCHYARD in Bucknall, Stoke-on-Trent (April 2016).',
      whyItMatters:
        'Preserves the individual headstones at St Mary’s churchyard in Bucknall honoring local men lost in wartime.',
    },
    {
      file: 'flickr_2016_26612284901_kelsall_ernest_kelsall_bucknall_st.jpg',
      paragraphIndex: 1,
      whatItShows:
        'kelsall - Ernest Kelsall - BUCKNALL (ST. MARY) CHURCHYARD in Bucknall, Stoke-on-Trent (April 2016).',
      whyItMatters:
        'Preserves the individual headstones at St Mary’s churchyard in Bucknall honoring local men lost in wartime.',
    },
    {
      file: 'europeana_b4c_38_harry_coppelman.jpg',
      paragraphIndex: 1,
      whatItShows: 'A First World War portrait of Harry Coppelman from Hanley.',
      whyItMatters:
        'Puts a human face to the local Hanley families whose sons marched away between 1914 and 1918.',
    },
    {
      file: 'europeana_b4c_39_alexander_solomon_schwartz.jpg',
      paragraphIndex: 1,
      whatItShows: 'A First World War portrait of Alexander Solomon Schwartz from Hanley.',
      whyItMatters:
        'Remembers one of the young Hanley men who served during the First World War alongside neighbours from Bucknall and Northwood.',
    },
    {
      file: 'europeana_b4c_40_isaac_solomon_schwartz.jpg',
      paragraphIndex: 0,
      whatItShows: 'A First World War portrait of Isaac Solomon Schwartz from Hanley.',
      whyItMatters:
        'Highlights how the Great War reached into every corner of Hanley and its neighbouring valley communities.',
    },
    {
      file: 'mace_b4c_74_midlands_news_02021959_amalgamation.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A 1959 Midlands News television still showing the formal amalgamation of the North and South Staffordshire Regiments.',
      whyItMatters:
        'Marks the historic closing chapter of the North Staffordshire Regiment in which so many Bucknall, Hanley, and Milton soldiers served.',
    },
    {
      file: 'mace_b4c_75_midlands_news_03091957_north_staffor.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1957 Midlands News television still showing the North Staffordshire Regiment parading in Lichfield.',
      whyItMatters:
        'Captures the county regiment on parade just over a decade after the Second World War names were carved onto the Carmountside memorial panels.',
    },
  ],
  'village-school-and-st-marys': [
    {
      file: 'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
      paragraphIndex: 0,
      whatItShows: 'St Mary’s Parish Church in Bucknall photographed in winter 1955–1956.',
      whyItMatters:
        'Shows the hilltop parish heart of a village already recorded in the 1086 Domesday Book.',
    },
    {
      file: 'pasttrack_1900_1920_brook_house_bucknall_11571.jpg',
      paragraphIndex: 1,
      whatItShows:
        'William Blake’s early-twentieth-century view of historic Brook House in Bucknall.',
      whyItMatters:
        'Illustrates the older rural village fabric that existed around Bucknall’s endowed 1719 charity school.',
    },
    {
      file: 'flickr_2009_3635409014_staffordshire_bagnall.jpg',
      paragraphIndex: 0,
      whatItShows:
        "St Chad's Church, Bagnall exterior (16 May 2009, photographed by jmc4 (Church Explorer)).",
      whyItMatters:
        'Adds a verified 16 May 2009 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2015_22822366463_mary_church_bucknall.jpg',
      paragraphIndex: 2,
      whatItShows: "St Mary's Church in Bucknall village photographed in 2015.",
      whyItMatters:
        'Shows the parish church that anchored Bucknall village life beside the school and churchyard.',
    },
  ],
  'corridor-inns-and-pubs': [
    {
      file: 'commons_2017_red_lion_bucknall_5441392.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Red Lion public house in Bucknall village (June 2017).',
      whyItMatters:
        'Shows one of the historic Bucknall inns that served as community meeting rooms and inquest venues.',
    },
    {
      file: 'commons_2014_trent_tavern_bucknall_4068633.jpg',
      paragraphIndex: 2,
      whatItShows: 'The Trent Tavern near Bucknall and the River Trent corridor (July 2014).',
      whyItMatters:
        'Illustrates the roadside pubs lining the Leek Road and Bucknall corridor for over a century.',
    },
    {
      file: 'pasttrack_1920_windmill_inn_werrington_48824.jpg',
      paragraphIndex: 0,
      whatItShows: 'The Windmill Inn at Werrington photographed around 1920–1923.',
      whyItMatters:
        'Captures a traditional wayside inn on the eastern ridge above Bucknall when horse carts and early motor buses climbed out of the Trent valley.',
    },
    {
      file: 'pasttrack_1951_borough_hotel_trinity_street_hanle_6892.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Borough Hotel on Trinity Street, Hanley, photographed in 1951.',
      whyItMatters:
        'Records the grander town-centre hotel architecture that stood at the Hanley end of the Leek Road corridor.',
    },
    {
      file: 'pasttrack_1963_the_vine_inn_and_vine_street_hanle_38769.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Vine Inn and terraced housing along Vine Street, Hanley, photographed in October 1963.',
      whyItMatters:
        'Preserves a classic back-street Potteries corner pub shortly before 1960s urban clearance reshaped central Hanley.',
    },
    {
      file: 'pasttrack_1775_the_raven_sneyd_street_burslem_392.jpg',
      paragraphIndex: 0,
      whatItShows: 'An early engraving of The Raven inn on Sneyd Street, Burslem (1775\u20131799).',
      whyItMatters:
        'Shows the timbered coaching-era Potteries inn architecture that preceded the Victorian street-corner pubs.',
    },
    {
      file: 'geograph_2007_sign_at_stafford_arms_pub_bagnall_341556.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Sign at Stafford Arms pub, Bagnall (15 February 2007, photographed by Steven Birks).',
      whyItMatters:
        'Adds a verified 15 February 2007 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2019_46813995314_are_you_ready_for_an_unusual_greetin.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Masons Arms public house, Dilke Street, Northwood (2 April 2019, photographed by Gary Sheldon).',
      whyItMatters:
        'Adds a verified 2 April 2019 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2009_4241152513_botteslow_arms.jpg',
      paragraphIndex: 2,
      whatItShows: 'The Botteslow Arms public house in Botteslow photographed in 2009.',
      whyItMatters:
        'Documents one of the working-class corridor inns that served pottery and canal workers between Hanley and Bucknall.',
    },
    {
      file: 'thepotteries_1900_streets_hanley_huntbach_st_grapes.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The Grapes Public House, Huntbach Street, Hanley in Hanley (c. 1900–1950, ThePotteries.org).',
      whyItMatters:
        'Captures a traditional Hanley street-corner public house that served potters, travellers, and neighbours along the corridor.',
    },
    {
      file: 'geograph_2024_the_albion_hotel_hanley_7737599.jpg',
      paragraphIndex: 0,
      whatItShows: 'The Albion Hotel, Hanley in Hanley, Stoke-on-Trent (March 2024).',
      whyItMatters:
        'Documents the historic inns and neighborhood pubs that anchored social life along the Hanley and Northwood corridor.',
    },
    {
      file: 'flickr_2019_40558127453_a_third_incarnation.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The former Holly Bush pub in Northwood, Hanley, adapted into a later community use.',
      whyItMatters:
        'Documents the historic inns and neighborhood pubs that anchored social life along the Hanley and Northwood corridor.',
    },
  ],
  'bucknall-hospital-and-ash-hall': [
    {
      file: 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The 1902 architectural block plan of the Hanley, Stoke and Fenton Joint Infectious Diseases Hospital at Bucknall.',
      whyItMatters:
        'Shows how separate pavilion blocks were spaced apart to stop deadly fevers spreading between wards.',
    },
    {
      file: 'commons_2012_bucknall_hospital_4255253.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Bucknall Hospital's Victorian red-brick buildings and entrance on Eaves Lane in September 2012.",
      whyItMatters:
        'Captures the original nineteenth-century brickwork shortly before site clearance.',
    },
    {
      file: 'commons_2013_bucknall_hospital_waiting_hall_3569677.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Waiting Hall pavilion at Bucknall Hospital off Eaves Lane in July 2013.',
      whyItMatters:
        "Preserves a final glimpse of the hospital's pavilion design before demolition.",
    },
    {
      file: 'flickr_2016_29646633540_bucknall_hospital_stoke_on_trent_sta.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bucknall Isolation Hospital, Eaves Lane (pre-demolition view, founded 1886) (22 September 2016, photographed by Jenna Goodwin).',
      whyItMatters:
        'Documents the 1886 Bucknall Isolation Hospital buildings off Eaves Lane in September 2016 shortly before demolition.',
    },
    {
      file: 'flickr_2016_29940589385_bucknall_hospital_stoke_on_trent_sta.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bucknall Isolation Hospital, Eaves Lane ward block (pre-demolition view, founded 1886) (22 September 2016, photographed by Jenna Goodwin).',
      whyItMatters:
        'Documents the 1886 Bucknall Isolation Hospital buildings off Eaves Lane in September 2016 shortly before demolition.',
    },
    {
      file: 'flickr_2016_29314085563_bucknall_hospital_stoke_on_trent_staffor.jpg',
      paragraphIndex: 3,
      whatItShows: 'Bucknall Hospital buildings on Eaves Lane photographed in 2016.',
      whyItMatters:
        'Preserves the look of the former isolation hospital complex on the ridge above Bucknall before modern redevelopment.',
    },
    {
      file: 'flickr_2016_29857448721_bucknall_hospital_stoke_on_trent_s.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bucknall Hospital, Stoke on Trent, Staffordshire in Bucknall, Stoke-on-Trent (September 2016).',
      whyItMatters:
        'Records the historic isolation hospital grounds in Bucknall that served the Potteries from 1886 onward.',
    },
  ],
  'medieval-buckenhale-manor-and-subsidies': [
    {
      file: 'pasttrack_1964_great_eaves_farm_bucknall_38855.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Great Eaves Farm on the ridge above Bucknall, photographed by Bert Bentley in October 1964.',
      whyItMatters:
        'Shows the rural hillside landscape of old Buckenhale before modern estates reached the ridge.',
    },
    {
      file: 'commons_2015_farmland_near_simfields_bucknall_4533105.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Open pastureland right beside the Simfields Moated Site on Bucknall's eastern fringe.",
      whyItMatters:
        'Gives a clear sense of the medieval farmland that sustained the sixteen taxpayers recorded in 1332.',
    },
    {
      file: 'commons_2014_brookhouse_lane_bucknall_4189097.jpg',
      paragraphIndex: 4,
      whatItShows: 'Brookhouse Lane winding through the rural edge of Bucknall.',
      whyItMatters:
        'Follows the ancient country lanes linking medieval farmsteads along the parish boundary.',
    },
  ],
  'monks-of-hulton-abbey': [
    {
      file: 'pasttrack_1964_hulton_abbey_33113.jpg',
      paragraphIndex: 1,
      whatItShows:
        "Bert Bentley's October 1964 view of the excavated Hulton Abbey ruins at Carmountside.",
      whyItMatters:
        'Shows the medieval church footings emerging from the turf as the surrounding post-war estate grew around them.',
    },
    {
      file: 'commons_2015_hulton_abbey_foundations_4393311.jpg',
      paragraphIndex: 2,
      whatItShows: 'Low sandstone foundations outlining the monastic church and cloister walls.',
      whyItMatters:
        'Reveals the compact scale of the Cistercian house where the abbot and eight monks lived until 1538.',
    },
    {
      file: 'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Weathered carved stone blocks resting on the grass of the former abbey precinct.',
      whyItMatters:
        'A tangible reminder of the masonry dismantled after the 1538 surrender and reused across local farms.',
    },
    {
      file: 'flickr_2008_2318069179_hulton_abbey_stoke_on_trent.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hulton Abbey Stoke-on-Trent (8 March 2008, photographed by Nick Barber).',
      whyItMatters:
        'Adds a verified 8 March 2008 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'thepotteries_1940_listed_abbey_hulton_map_1940_farm_abbey.jpg',
      paragraphIndex: 0,
      whatItShows:
        '1940 Map of Abbey Farm House, Birches Head Road, Abbey Hulton in Abbey Hulton (1940, ThePotteries.org).',
      whyItMatters:
        'Maps the surviving Abbey Farm site on Birches Head Road beside the medieval Hulton Abbey precinct.',
    },
  ],
  'bagnall-and-corridor-churches': [
    {
      file: 'pasttrack_1834_bagnall_church_water_colour_painting_7172.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An 1834 watercolour of St Chad’s Church at Bagnall on the upland ridge north-east of Bucknall.',
      whyItMatters:
        'Preserves the Georgian village church in the very year it was rebuilt as a chapelry linked to Bucknall parish.',
    },
    {
      file: 'commons_2008_bagnall_parish_church_geograph_1046413.jpg',
      paragraphIndex: 1,
      whatItShows: 'St Chad’s Church approached across Bagnall village green.',
      whyItMatters:
        'Illustrates the historic hilltop village green where eleven Grade II listed structures cluster together.',
    },
    {
      file: 'commons_2007_stafford_arms_bagnall_geograph_339316.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Grade II listed Stafford Arms opposite St Chad’s Church on Bagnall green.',
      whyItMatters:
        'Shows the remarkably preserved historic village ensemble of Bucknall-cum-Bagnall.',
    },
    {
      file: 'potteries_1879_mission_church_of_st_simon_and_mission_church.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The early Mission Church of St Simon and St Jude on Beresford Street, Shelton, photographed around 1879–1895.',
      whyItMatters:
        'Shows how Victorian parishes planted modest mission buildings in fast-growing Potteries neighbourhoods before permanent churches were built.',
    },
    {
      file: 'potteries_2000_entrance_gates_and_chapels_of_gates.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The entrance gates and Victorian chapels of Hanley Municipal Cemetery on Cemetery Road, Shelton, photographed around 2000–2005.',
      whyItMatters:
        'Opened in 1860 to relieve overcrowded parish churchyards, the cemetery became the resting place for generations of Hanley and corridor families.',
    },
    {
      file: 'commons_2017_st_matthew_birches_head_012.jpg',
      paragraphIndex: 0,
      whatItShows: 'St Matthew Birches Head (25 May 2017, photographed by AtticTapestry).',
      whyItMatters:
        'Adds a verified 25 May 2017 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'commons_2019_st_stephens_bentilee_013.jpg',
      paragraphIndex: 1,
      whatItShows: 'St Stephens Bentilee (4 July 2019, photographed by AtticTapestry).',
      whyItMatters:
        'Adds a verified 4 July 2019 visual record directly connected to the local landmark and history described in this story.',
    },
  ],
  'hazelhurst-aqueduct-and-upper-caldon': [
    {
      file: 'geograph_2020_hazelhurst_aqueduct_6414693.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The brick arch of Hazelhurst Aqueduct carrying the Leek Branch directly over the main Caldon Canal.',
      whyItMatters:
        'Shows the ingenious Georgian water-over-water crossing authorised by the 1797 Leek Branch Act.',
    },
    {
      file: 'commons_2012_cheddleton_flint_mill_geograph_2836146.jpg',
      paragraphIndex: 3,
      whatItShows: 'Cheddleton Flint Mill standing beside the Caldon Canal and River Churnet.',
      whyItMatters:
        "Preserves the water-powered wet flint-grinding mills built on Thomas Benson's life-saving 1726 and 1731 patents.",
    },
    {
      file: 'crt_r2633.jpg',
      paragraphIndex: 4,
      whatItShows: 'Limestone being loaded onto the narrowboat Dorothy at Froghall Wharf in 1910.',
      whyItMatters:
        'Shows the real working cargo that justified building the entire upper Caldon Canal.',
    },
    {
      file: 'pasttrack_1910_hauling_a_boat_out_of_froghall_tunne_31639.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Boatmen hauling a narrowboat out of the low stone arch of Froghall Tunnel in 1910.',
      whyItMatters:
        'Captures the tight clearance and muscle power needed at the far eastern end of the limestone cut.',
    },
    {
      file: 'pasttrack_1960_the_weir_knypersley_pool_5456.jpg',
      paragraphIndex: 0,
      whatItShows: 'The stone weir at Knypersley Pool photographed in 1960.',
      whyItMatters:
        'Knypersley reservoir was built to feed the Caldon Canal summit and keep water flowing down past Milton and Bucknall through dry summers.',
    },
    {
      file: 'pasttrack_1964_leek_canal_tunnel_31653.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The brick portal of the Leek Canal Tunnel on the Leek branch of the Caldon Canal, photographed on 27 April 1964.',
      whyItMatters:
        'Records the quiet northern feeder branch just before volunteer restoration saved the upper Caldon network from abandonment.',
    },
    {
      file: 'pasttrack_1965_victoria_mill_stanley_moss_lane_st_33330.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Victoria Mill on Stanley Moss Lane near Stanley Pool, photographed in August 1965.',
      whyItMatters:
        'Shows the water-powered milling landscape around Stanley Pool, another key feeder reservoir for the Caldon Canal.',
    },
    {
      file: 'pasttrack_1910_working_narrow_boat_caldon_canal_stockto_30468.jpg',
      paragraphIndex: 1,
      whatItShows:
        "William Blake's photograph of a working narrowboat gliding along the Caldon Canal at Stockton Brook (1910\u20131920).",
      whyItMatters:
        'Captures everyday commercial freight along the upper Caldon Canal just north of Milton before leisure boating took over.',
    },
    {
      file: 'pasttrack_1960_stockton_brook_top_lock_endon_13520.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Stockton Brook Top Lock with its lock cottage and small canal warehouses (photographed 1960\u20131970, depicting the 1777 canal lock).',
      whyItMatters:
        'Shows the stone lock chamber and waterside buildings that lifted boats up the steep climb from Milton toward Endon.',
    },
    {
      file: 'pasttrack_1905_the_caldon_canal_at_cheddleton_wharf_30465.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Caldon Canal at Cheddleton Wharf in 1905\u20131906, with loaded narrowboats moored beside the stone basin.',
      whyItMatters:
        'Illustrates the working wharf beside Cheddleton Flint Mill where flint and limestone cargoes changed hands.',
    },
    {
      file: 'pasttrack_1920_consall_mill_photographed_by_william_bla_10576.jpg',
      paragraphIndex: 3,
      whatItShows:
        "William Blake's 1920\u20131925 view of Consall Mill beside the Churnet Valley waterway.",
      whyItMatters:
        'Preserves the quiet wooded valley landscape that turned the upper Caldon into a working rural corridor.',
    },
    {
      file: 'pasttrack_1913_bolton_s_brass_works_froghall_12811.jpg',
      paragraphIndex: 4,
      whatItShows:
        "Thomas Bolton's Brass and Copper Works at Froghall around 1913\u20131914 at the far end of the canal.",
      whyItMatters:
        'Shows the heavy metalworks that depended on Caldon Canal narrowboats and the Froghall wharf.',
    },
    {
      file: 'commons_2005_caldon_canal_froghall_1537238.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal at Froghall (view 1, Geograph 1537238) (15 August 2005, photographed by Paul Buckingham).',
      whyItMatters:
        'Adds a verified 15 August 2005 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'geograph_1978_navigating_the_caldon_canal_leek_branc_2457310.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Navigating the Caldon Canal, Leek branch, 1978 (28 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Preserves an authentic 28 May 1978 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1978_lock_7_railway_lock_caldon_canal_1978_6995605.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Lock 7, Railway Lock, Caldon Canal, 1978 (28 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Preserves an authentic 28 May 1978 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1978_hazelhurst_aqueduct_caldon_canal_1978_6995862.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hazelhurst Aqueduct, Caldon Canal. 1978 (28 May 1978, photographed by Robin Webster).',
      whyItMatters:
        'Captures Hazelhurst Aqueduct in May 1978 where the Leek Branch crosses over the main Caldon Canal line.',
    },
    {
      file: 'geograph_1983_site_of_consall_station_churnet_valley_3317768.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Site of Consall station, Churnet Valley Railway, 1983 (27 August 1983, photographed by Ben Brooksbank).',
      whyItMatters:
        'Preserves an authentic 27 August 1983 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1983_caldon_canal_and_river_churnet_at_cons_3434393.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal and River Churnet at Consall Wharf, 1983 (27 August 1983, photographed by Ben Brooksbank).',
      whyItMatters:
        'Preserves an authentic 27 August 1983 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1983_cheddleton_station_1983_3846882.jpg',
      paragraphIndex: 3,
      whatItShows: 'Cheddleton Station on the Churnet Valley and upper Caldon corridor in 1983.',
      whyItMatters:
        'Shows the preserved North Staffordshire Railway station that once shared coal and limestone traffic with the canal.',
    },
    {
      file: 'geograph_2019_caldon_canal_main_line_near_hazelhurst_l_6294540.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Caldon Canal Main Line approaching Hazelhurst Locks in 2019.',
      whyItMatters:
        'Shows the rural upper reach where the Leek Branch splits away above the Churnet valley.',
    },
    {
      file: 'geograph_2020_the_abutments_of_chadwicks_bridge_no_46_6638889.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Stone abutments of Chadwicks Bridge (No. 46) on the upper Caldon Canal in 2020.',
      whyItMatters:
        'Reveals the masonry engineering that carried rural lanes across the limestone-carrying canal.',
    },
    {
      file: 'commons_2003_cheddleton_flint_mill_3893.jpg',
      paragraphIndex: 0,
      whatItShows: 'Cheddleton Flint Mill beside the upper Caldon Canal and River Churnet in 2003.',
      whyItMatters:
        'Shows the twin waterwheels and drying kilns that ground flint for Stoke-on-Trent potteries.',
    },
    {
      file: 'commons_2004_below_hazelhurst_locks_61740.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Caldon Canal looking below Hazelhurst Locks in 2004.',
      whyItMatters:
        'Shows the lock flight descending toward the Churnet valley where the canal meets the river.',
    },
    {
      file: 'crt_w3_001_992_0756_caldon_canal_main_line_waterwork.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal main line waterworks at Stockton Brook (1900–1975), photographed in the Canal & River Trust archive (992.0756).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_002_r0396_caldon_canal_endon_stone_chute.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Caldon Canal/ Endon stone chute (1917), photographed in the Canal & River Trust archive (R0396).',
      whyItMatters:
        'Illustrates how limestone and quarry stone were loaded straight into narrowboats along the upper Caldon Canal between Endon and Stockton Brook.',
    },
    {
      file: 'crt_w3_003_r0397_caldon_canal_endon_stone_chute.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Caldon Canal/ Endon stone chute (1917), photographed in the Canal & River Trust archive (R0397).',
      whyItMatters:
        'Illustrates how limestone and quarry stone were loaded straight into narrowboats along the upper Caldon Canal between Endon and Stockton Brook.',
    },
    {
      file: 'crt_w3_004_r0398_caldon_canal_endon_stone_chute.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Caldon Canal/ Endon stone chute (1900–1975), photographed in the Canal & River Trust archive (R0398).',
      whyItMatters:
        'Illustrates how limestone and quarry stone were loaded straight into narrowboats along the upper Caldon Canal between Endon and Stockton Brook.',
    },
    {
      file: 'crt_w3_005_r0399_caldon_canal_endon_stone_chute_b.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Caldon Canal/ Endon stone chute/ boat.n loaded under chute (1900–1975), photographed in the Canal & River Trust archive (R0399).',
      whyItMatters:
        'Illustrates how limestone and quarry stone were loaded straight into narrowboats along the upper Caldon Canal between Endon and Stockton Brook.',
    },
    {
      file: 'crt_w3_006_r0402_caldon_canal_stockton_brook.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Caldon Canal/ Stockton Brook (1900–1975), photographed in the Canal & River Trust archive (R0402).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_007_r0403_caldon_canal_stockton_brook.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Caldon Canal/ Stockton Brook (1900–1975), photographed in the Canal & River Trust archive (R0403).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_008_bw200_1_18_11_the_caldon_canal_uttoxeter_branc.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Caldon Canal Uttoxeter Branch (July 1968), photographed in the Canal & River Trust archive (BW200/1/18/11).',
      whyItMatters:
        'Preserves a mid-twentieth-century view of the upper Caldon Canal and its historic Uttoxeter branch before full leisure restoration.',
    },
    {
      file: 'crt_w3_009_bw200_1_18_8_the_caldon_canal_near_stanley.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Caldon Canal near Stanley (June 1962), photographed in the Canal & River Trust archive (BW200/1/18/8).',
      whyItMatters:
        'Preserves a mid-twentieth-century view of the upper Caldon Canal and its historic Uttoxeter branch before full leisure restoration.',
    },
    {
      file: 'crt_w3_010_bw200_1_18_9_stockton_brook_locks_on_the_cald.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Stockton Brook locks on the Caldon Canal (June 1962), photographed in the Canal & River Trust archive (BW200/1/18/9).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_012_bw192_3_2_1_30_57_lift_up_bridge_near_stockton_bro.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Lift up bridge near Stockton Brook on the Trent and Mersey Canal on the Caldon Canal (c.1960), photographed in the Canal & River Trust archive (BW192/3/2/1/30/57).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_013_bw192_3_2_1_5_21_oak_meadow_ford_lift_bridge_on_t.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Oak Meadow Ford lift bridge on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/21).',
      whyItMatters:
        'Records the rural Churnet Valley reach of the Caldon Canal where working locks and timber lift bridges linked industrial Stoke with the Staffordshire Moorlands.',
    },
    {
      file: 'crt_w3_014_bw192_3_2_1_5_23_men_on_a_boat_near_consall_bridg.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Men on a boat near Consall Bridge on the River Churnet section of the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/23).',
      whyItMatters:
        'Records the rural Churnet Valley reach of the Caldon Canal where working locks and timber lift bridges linked industrial Stoke with the Staffordshire Moorlands.',
    },
    {
      file: 'crt_w3_015_bw192_3_2_1_5_22_view_of_the_river_churnet_sectio.jpg',
      paragraphIndex: 3,
      whatItShows:
        'View of the River Churnet section of the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/22).',
      whyItMatters:
        'Records the rural Churnet Valley reach of the Caldon Canal where working locks and timber lift bridges linked industrial Stoke with the Staffordshire Moorlands.',
    },
    {
      file: 'crt_w3_016_bw192_3_2_1_5_19_woods_lock_bridge_no_45_on_the_c.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Woods Lock Bridge No. 45 on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/19).',
      whyItMatters:
        'Records the rural Churnet Valley reach of the Caldon Canal where working locks and timber lift bridges linked industrial Stoke with the Staffordshire Moorlands.',
    },
    {
      file: 'crt_w3_017_bw192_3_2_1_5_14_stockton_brook_top_lock_and_brid.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Stockton Brook top lock and Bridge No. 26 on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/14).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_018_bw192_3_2_1_5_13_depot_dilapidations_at_stockton.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Depot dilapidations at Stockton Brook top lock on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/13).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_019_bw192_3_2_1_5_12_railway_bridge_and_lock_on_the_c.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Railway Bridge and lock on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/12).',
      whyItMatters:
        'Documents the working locks, bridges, and water-supply engineering along the upper Caldon Canal corridor above Bucknall and Milton.',
    },
    {
      file: 'crt_w3_020_bw192_3_2_1_5_11_bottom_lock_leaking_at_stockton.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Bottom lock leaking at Stockton Brook on the Caldon Canal (19 September 1954), photographed in the Canal & River Trust archive (BW192/3/2/1/5/11).',
      whyItMatters:
        'Captures the five-lock flight, waterworks, and canal maintenance challenges at Stockton Brook on the Caldon Canal just northeast of Milton.',
    },
    {
      file: 'crt_w3_021_bw192_3_2_1_5_8_panorama_of_rudyard_lake_near_th.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Panorama of Rudyard Lake near the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/8).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'crt_w3_022_bw192_3_2_1_5_7_reservoir_dam_at_rudyard_lake_ne.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Reservoir Dam at Rudyard Lake near the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/7).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'crt_w3_023_bw192_3_2_1_5_6_boat_house_on_rudyard_lake_near.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Boat house on Rudyard Lake near the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/6).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'crt_w3_024_bw192_3_2_1_5_5_rudyard_lake_near_the_caldon_can.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Rudyard Lake near the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/5).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'crt_w3_025_bw192_3_2_1_5_4_rudyard_village_on_the_caldon_ca.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Rudyard Village on the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/4).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'crt_w3_026_bw192_3_2_1_5_3_landing_stage_at_rudyard_lake_ne.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Landing stage at Rudyard Lake near the Caldon Canal (c.1920), photographed in the Canal & River Trust archive (BW192/3/2/1/5/3).',
      whyItMatters:
        'Shows Rudyard Lake, the reservoir that fed the upper Caldon Canal summit and kept water flowing down through Stockton Brook and Milton.',
    },
    {
      file: 'pasttrack_1960_bridge_at_hazlehurst_junction_near_end_13502.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bridge at Hazlehurst Junction, near Endon in Wall Grange / Cheddleton (Caldon Valley) (c. 1960–1970, Staffordshire Past Track 13502).',
      whyItMatters:
        'Captures the canal bridges and lock-side engineering at Hazlehurst Junction on the upper Caldon Canal.',
    },
  ],
  '962-leek-road-trent-terrace': [
    {
      file: 'pasttrack_1964_trent_terrace_front.png',
      paragraphIndex: 0,
      whatItShows:
        'Bert Bentley’s October 1964 view along the unbroken 41-bay red-brick frontage of Trent Terrace.',
      whyItMatters:
        'Shows the full sweep of the Edwardian terrace built c.1900 along the old Abbey Road turnpike.',
    },
    {
      file: 'rear_elevation_956.png',
      paragraphIndex: 2,
      whatItShows:
        'The rear elevation of neighbouring No. 956 Leek Road showing English Garden Wall brickwork and canted bay.',
      whyItMatters:
        'Illustrates the matching rear construction shared across Trent Terrace’s southern bays.',
    },
  ],
  'hardmans-tar-works-milton-works': [
    {
      file: 'pasttrack_1900_1910_hardmans_railway_bridge_milton_30530.jpg',
      paragraphIndex: 1,
      whatItShows:
        "Josiah Hardman's private railway wagons crossing the Caldon Canal bridge at Milton around 1900–1910.",
      whyItMatters:
        'Shows how the tar works linked its chemical stills directly into the main Leek railway network.',
    },
    {
      file: 'pasttrack_1964_milton_aluminium_works_redhills_33196.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The British Aluminium rolling mills on Redhills Road in Milton, photographed by Bert Bentley in June 1964.',
      whyItMatters:
        'Records the vast metalworking sheds that made Milton a strategic target during the Second World War.',
    },
    {
      file: 'pasttrack_1964_shraff_tip_at_bullers_electrical_porcelain_33176.jpg',
      paragraphIndex: 3,
      whatItShows:
        "A mound of broken white porcelain at Bullers' electrical insulator works in Milton in June 1964.",
      whyItMatters:
        'Reveals the sheer volume of industrial ceramics fired beside Milton crossroads.',
    },
    {
      file: 'flickr_34277940934.jpg',
      paragraphIndex: 3,
      whatItShows: 'Disused industrial railway rails crossing Leek Road at Milton in 2017.',
      whyItMatters:
        'Preserves physical traces of the busy sidings that once served Hardman’s Tar Works and Milton’s factories.',
    },
  ],
  'bentilee-ubberley-postwar-renewal': [
    {
      file: 'flickr_1985_7421473346_depressingly_dull_day_in_dividy.jpg',
      paragraphIndex: 0,
      whatItShows: 'Dividy Road in 1985 linking Bucknall village to the post-war Bentilee estate.',
      whyItMatters:
        'Documents the main road artery that carried thousands of families out to Stoke-on-Trent’s largest post-war housing estate.',
    },
    {
      file: 'commons_2019_bentilee_community_centre_6212250.jpg',
      paragraphIndex: 1,
      whatItShows: 'Bentilee Community Centre photographed in July 2019.',
      whyItMatters:
        'Represents the civic heart built to serve the brand-new post-war neighbourhood.',
    },
    {
      file: 'potteries_1960_anchor_road_adderley_green_loo_adderley_green.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An early twentieth-century postcard looking along Anchor Road at Adderley Green towards Dividy and Park Hall Road.',
      whyItMatters:
        'Shows the semi-rural colliery lanes along the southern edge of Bucknall and Ubberley decades before the post-war Bentilee estate transformed the hillside.',
    },
    {
      file: 'commons_2019_bentilee_shopping_centre_014.jpg',
      paragraphIndex: 0,
      whatItShows: 'Bentilee shopping centre (4 July 2019, photographed by AtticTapestry).',
      whyItMatters:
        'Adds a verified 4 July 2019 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'geograph_2006_bentilee_342697.jpg',
      paragraphIndex: 1,
      whatItShows: 'Bentilee (21 January 2006, photographed by Steven Birks).',
      whyItMatters:
        'Adds a verified 21 January 2006 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'mace_w3_atv_today_27111969_ufo_sightings_stoke_trent.jpg',
      paragraphIndex: 3,
      whatItShows:
        'ATV Today television broadcast still (27 November 1969) interviewing Stoke-on-Trent residents about reported UFO sightings over the postwar estates (MACE Archive).',
      whyItMatters:
        'Preserves a candid late-1960s local news snapshot of everyday voices and streetscapes across postwar eastern Stoke-on-Trent.',
    },
    {
      file: 'flickr_1968_8671497023_bentilee_1968.jpg',
      paragraphIndex: 0,
      whatItShows: 'Bentilee 1968 in Bentilee / Ubberley, Stoke-on-Trent (1968).',
      whyItMatters:
        'Shows how post-war estates and social clubs reshaped the eastern hills above Bucknall and Hanley.',
    },
    {
      file: 'geograph_2015_hanley_flats_stoke_on_trent_4615545.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Hanley Flats, Stoke-on-Trent in Bentilee / Ubberley, Stoke-on-Trent (August 2015).',
      whyItMatters:
        'Shows how post-war estates and social clubs reshaped the eastern hills above Bucknall and Hanley.',
    },
    {
      file: 'commons_2013_disused_social_club_bentilee_3562806.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Disused social club, Bentilee in Bentilee / Ubberley, Stoke-on-Trent (July 2013).',
      whyItMatters:
        'Shows how post-war estates and social clubs reshaped the eastern hills above Bucknall and Hanley.',
    },
    {
      file: 'commons_2019_berryhill_working_men_s_club_benti_6212387.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Berryhill Working Men's Club, Bentilee in Bentilee / Ubberley, Stoke-on-Trent (July 2019).",
      whyItMatters:
        'Shows how post-war estates and social clubs reshaped the eastern hills above Bucknall and Hanley.',
    },
    {
      file: 'commons_2013_chelmsford_drive_bentilee_3561683.jpg',
      paragraphIndex: 4,
      whatItShows: 'Chelmsford Drive, Bentilee in Bentilee / Ubberley, Stoke-on-Trent (July 2013).',
      whyItMatters:
        'Shows how post-war estates and social clubs reshaped the eastern hills above Bucknall and Hanley.',
    },
  ],
  'hanley-etruria-gasworks-and-junction': [
    {
      file: 'bfa_1933_epw042670_electricity_works_flint_mills_caldon_canal.jpg',
      paragraphIndex: 2,
      whatItShows:
        'An August 1933 aerial view of Stoke-on-Trent Corporation Electricity Works beside the Caldon Canal.',
      whyItMatters:
        'Shows how the generating station drew cooling water straight from the canal network.',
    },
    {
      file: 'pasttrack_1969_etruria_gasworks_17655.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Etruria Gasworks and its towering gasholders photographed between 1969 and 1971.',
      whyItMatters:
        'Shows the massive coal-gas utility complex that lit Hanley and Bucknall before electricity took over.',
    },
    {
      file: 'commons_2024_aerial_hanley_park.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A September 2024 aerial view over Hanley Park and the Caldon Canal beside the former Ridgway Road Power Station.',
      whyItMatters:
        'Reveals the clear skies over the corridor decades after clean-air laws ended the coal-smoke era.',
    },
    {
      file: 'potteries_1969_hanley_electricity_works_bethesda_road_h_image.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Hanley Electricity Works on Bethesda Road (photographed in 1969, depicting the 1894 municipal power station).',
      whyItMatters:
        'Preserves the Victorian red-brick generating station that first brought electric light to Hanley.',
    },
    {
      file: 'pasttrack_undated_canal_at_stoke_station_17683.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The canal near Stoke Station with electric railway gantries and the tall gasworks holder behind (c.1970s).',
      whyItMatters:
        'Shows how canals, gasworks, and electrified railways shared the same narrow industrial valley.',
    },
    {
      file: 'flickr_1975_40239873532_etruria_former_junction.jpg',
      paragraphIndex: 2,
      whatItShows: 'Former Etruria Junction railway lines and industrial backdrop in 1975.',
      whyItMatters:
        'Records the rail interchange that linked Hanley, Shelton Bar, and the Caldon Canal corridor to the main line.',
    },
    {
      file: 'flickr_2014_16057313410_etruria_junction.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Etruria Junction where the Caldon Canal leaves the Trent & Mersey Canal in 2014.',
      whyItMatters:
        'Marks the western gateway of the Caldon Canal corridor that runs east past Hanley and Bucknall.',
    },
    {
      file: 'geograph_2019_etruria_industrial_museum_etruscan_bone_6334017.jpg',
      paragraphIndex: 1,
      whatItShows: 'Etruria Industrial Museum and the Etruscan Bone & Stone Mill in 2019.',
      whyItMatters:
        'Shows the surviving steam-powered flint and bone mill right beside Etruria Junction on the Caldon Canal.',
    },
    {
      file: 'geograph_2015_canal_bridge_in_etruria_stoke_on_trent_6883423.jpg',
      paragraphIndex: 3,
      whatItShows: 'Canal bridge in Etruria, Stoke-on-Trent, photographed in 2015.',
      whyItMatters:
        'Illustrates the brick and iron crossings threading the Etruria canal and gasworks basin.',
    },
    {
      file: 'commons_1986_stoke_garden_festival_1986_280767.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Stoke-on-Trent National Garden Festival on the reclaimed Etruria and Shelton Bar site in July 1986.',
      whyItMatters:
        'Captures the landmark 1986 regeneration that transformed heavy steelworks ground into Festival Park.',
    },
    {
      file: 'commons_1990_etruria_industrial_museum_6904428.jpg',
      paragraphIndex: 1,
      whatItShows: 'Etruria Industrial Museum buildings beside the canal junction in 1990.',
      whyItMatters:
        'Shows the restored nineteenth-century bone and stone mill soon after its preservation as a working museum.',
    },
    {
      file: 'commons_1990_etruria_industrial_museum_boiler_6904468.jpg',
      paragraphIndex: 2,
      whatItShows: 'The historic coal-fired boiler at Etruria Industrial Museum in 1990.',
      whyItMatters:
        'Reveals the steam plant that powered grinding pans preparing raw materials for Potteries potbanks.',
    },
    {
      file: 'commons_1995_etruria_station_3461833.jpg',
      paragraphIndex: 3,
      whatItShows: 'Etruria Station photographed by Ben Brooksbank in 1995.',
      whyItMatters:
        'Documents the West Coast Main Line station beside Etruria Junction a decade before its 2005 closure.',
    },
    {
      file: 'commons_2004_the_start_of_the_caldon_canal_315837.jpg',
      paragraphIndex: 0,
      whatItShows: 'The start of the Caldon Canal at Etruria Junction in 2004.',
      whyItMatters:
        'Frames the exact basin where the Caldon Canal branches east off the Trent & Mersey Canal.',
    },
    {
      file: 'pasttrack_1964_longport_gas_works_canal_street_stoke_35633.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Longport Gas Works, Canal Street., Stoke-on-Trent in Etruria (April 1964, Staffordshire Past Track 35633).',
      whyItMatters:
        'Documents the gasworks, street-lamp maintenance, and railway junctions that powered the Etruria, Shelton, and Hanley corridor.',
    },
    {
      file: 'pasttrack_1964_newcastle_railway_junction_shelton_sto_31979.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Newcastle Railway Junction, Shelton, Stoke-on-Trent in Shelton (8 April 1964, Staffordshire Past Track 31979).',
      whyItMatters:
        'Documents the gasworks, street-lamp maintenance, and railway junctions that powered the Etruria, Shelton, and Hanley corridor.',
    },
    {
      file: 'pasttrack_1964_street_gas_light_cleaner_unwin_street_32605.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Street gas light cleaner, Unwin Street, Bradeley, Stoke-on-Trent in Norton-in-the-Moors / Bradeley / Ball Green (1964, Staffordshire Past Track 32605).',
      whyItMatters:
        'Documents the gasworks, street-lamp maintenance, and railway junctions that powered the Etruria, Shelton, and Hanley corridor.',
    },
    {
      file: 'geograph_2014_demolition_in_etruria_stoke_on_tre_4168534.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Demolition in Etruria, Stoke-on-Trent in Etruria, Stoke-on-Trent (September 2014).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
    {
      file: 'geograph_2015_railway_and_pipe_bridge_at_stockto_6867636.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Railway and pipe bridge at Stockton Brook, Stoke-on-Trent in Stockton Brook, Staffordshire (August 2015).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
    {
      file: 'geograph_2014_canal_approaching_etruria_stoke_on_6931846.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Canal approaching Etruria, Stoke-on-Trent in Shelton, Stoke-on-Trent (September 2014).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
    {
      file: 'geograph_2011_disused_canalside_land_north_of_et_7143689.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Disused canalside land north of Etruria, Stoke-on-Trent in Shelton, Stoke-on-Trent (September 2011).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
    {
      file: 'geograph_2014_forge_lane_in_etruria_stoke_on_tre_6936166.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Forge Lane in Etruria, Stoke-on-Trent in Shelton, Stoke-on-Trent (September 2014).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
    {
      file: 'geograph_2014_media_way_in_etruria_stoke_on_tren_6936114.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Media Way in Etruria, Stoke-on-Trent in Shelton, Stoke-on-Trent (September 2014).',
      whyItMatters:
        'Captures the canalside wharves, bridges, and industrial redevelopment around Etruria and Shelton.',
    },
  ],

  'corridor-nonconformist-chapels': [
    {
      file: 'pasttrack_1949_bethesda_chapel_hanley_6601.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bethesda Methodist New Connexion Chapel on Albion Street, Hanley, photographed in April 1949.',
      whyItMatters:
        'Captures the Cathedral of the Potteries in full mid-century use, anchor of the corridor’s chapel congregations.',
    },
    {
      file: 'pasttrack_1964_leigh_memorial_chapel_milton_33177.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Leigh Memorial Methodist Chapel on Leek Road, Milton, photographed by Bert Bentley in June 1964.',
      whyItMatters:
        'Shows the prominent Nonconformist chapels built right along Leek Road as local congregations grew.',
    },
    {
      file: 'pasttrack_1964_exhibition_details_38286.jpg',
      paragraphIndex: 2,
      whatItShows: 'Bethesda Methodist New Connexion Chapel on Albion Street, Hanley, c.1964.',
      whyItMatters:
        'Captures the flagship “Cathedral of the Potteries” that anchored corridor dissent for over a century.',
    },
    {
      file: 'pasttrack_1962_hanley_tabernacle_town_road_hanley_38309.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley Tabernacle on Town Road, photographed in October 1962.',
      whyItMatters:
        'Records one of the historic nonconformist congregations that shaped religious and civic life along the main road from Hanley towards Bucknall.',
    },
    {
      file: 'pasttrack_1964_birch_terrace_synagogue_hanley_38288.jpg',
      paragraphIndex: 2,
      whatItShows: 'Birch Terrace Synagogue in Hanley, photographed in February 1964.',
      whyItMatters:
        'Broadens the corridor’s religious history beyond Methodism and Anglicanism to include Stoke-on-Trent’s historic Jewish community.',
    },
    {
      file: 'flickr_2008_35489064615_51635_stoke_on_trent_bethesda_chapel.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bethesda Methodist Chapel, Albion Street, Hanley — Nuttall Window (built 1819, remodelled 1859) (8 November 2008, photographed by Budby).',
      whyItMatters:
        'Adds a verified 8 November 2008 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2019_40558125583_cubs_scouts_and_jumble_sales.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Trinity Wesleyan Methodist Chapel, Keelings Road, Northwood (2 April 2019, photographed by Gary Sheldon).',
      whyItMatters:
        'Adds a verified 2 April 2019 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'pasttrack_1900_tabernacle_congregational_church_hanle_12640.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Tabernacle Congregational Church, Hanley in Hanley (c. 1900–1910, Staffordshire Past Track 12640).',
      whyItMatters:
        'Captures Hanley’s landmark Nonconformist chapels that shaped Victorian religious, musical, and civic life across the Potteries.',
    },
    {
      file: 'thepotteries_1800s_bethesda_conference_church.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bethesda Chapel, Hanley (19th-Century Engraving) in Hanley (19th century, ThePotteries.org).',
      whyItMatters:
        'Captures Hanley’s landmark Nonconformist chapels that shaped Victorian religious, musical, and civic life across the Potteries.',
    },
  ],
  'corridor-home-front-civil-defence': [
    {
      file: 'wellcome_1941_cassel_hospital_ash_hall.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The 1941 Cassel Hospital annual report cover showing Ash Hall during its wartime evacuation to Bucknall.',
      whyItMatters:
        'Proves how the mansion operated as a small, open therapeutic hospital with gardens and workshops rather than a locked asylum.',
    },
    {
      file: 'pasttrack_1960_1970_ash_hall_werrington_13137.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Ash Hall on the ridge above Bucknall in the 1960s, after the hospital had returned to London.',
      whyItMatters:
        "Captures Job Meigh's stone facade overlooking the valley where pioneering psychiatric work took place between 1940 and 1947.",
    },
    {
      file: 'pasttrack_1940_fire_watching_team_bratt_and_dyke_27621.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The wartime fire-watching team outside Bratt and Dyke’s department store in Hanley in 1940.',
      whyItMatters:
        'Puts human faces to the civilian rooftop watchers who guarded Hanley’s shops and streets during the Blitz.',
    },
    {
      file: 'pasttrack_1972_the_spitfire_bethesda_street_hanle_38321.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The R. J. Mitchell Spitfire displayed outside the City Museum on Bethesda Street, Hanley, in 1972.',
      whyItMatters:
        'Honours Potteries-born designer Reginald Mitchell and the local wartime pride that linked Stoke-on-Trent to the Battle of Britain.',
    },
    {
      file: 'pasttrack_1941_arp_at_the_vicarage_cheddleton_50207.jpg',
      paragraphIndex: 0,
      whatItShows:
        'ARP at the Vicarage, Cheddleton in Wall Grange / Cheddleton (Caldon Valley) (c. 1941–1945, Staffordshire Past Track 50207).',
      whyItMatters:
        'Documents local Air Raid Precautions and civil-defence volunteers organising along the Staffordshire Moorlands and Potteries corridor during the Second World War.',
    },
  ],
  'corridor-post-office-savings-building-societies': [
    {
      file: 'pasttrack_1992_royal_mail_sorting_office_leek_road_33627.jpg',
      paragraphIndex: 0,
      whatItShows: 'The Royal Mail Delivery and Sorting Office on Leek Road photographed in 1992.',
      whyItMatters:
        'Shows the long-running postal infrastructure directly serving Leek Road and Bucknall households.',
    },
    {
      file: 'potteries_2009_detail_telephone_buildings_corner_pot023.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Carved Edwardian stonework on Hanley’s Telephone Buildings at Marsh Street and Trinity Street.',
      whyItMatters:
        'Surviving architectural proof of the civic telegraph and telephone exchange debated in Parliament.',
    },
    {
      file: 'pasttrack_1923_post_office_grocers_bake_house_cheddle_49712.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Post Office & Grocers & Bake House, Cheddleton in Wall Grange / Cheddleton (Caldon Valley) (c. 1923–1930, Staffordshire Past Track 49712).',
      whyItMatters:
        'Shows the post offices and local building societies where Potteries families saved, banked, and sent letters.',
    },
    {
      file: 'thepotteries_1906_postcards_hanley_x_post_office.jpg',
      paragraphIndex: 1,
      whatItShows: 'Hanley New Post Office, 1906 (Postcard) in Hanley (1906, ThePotteries.org).',
      whyItMatters:
        'Shows the post offices and local building societies where Potteries families saved, banked, and sent letters.',
    },
    {
      file: 'pasttrack_1975_hanley_economic_building_society_ironm_50332.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Hanley Economic Building Society, Ironmarket, Newcastle-under-Lyme in Hanley (June 1975, Staffordshire Past Track 50332).',
      whyItMatters:
        'Shows the post offices and local building societies where Potteries families saved, banked, and sent letters.',
    },
    {
      file: 'pasttrack_1963_hanley_post_office_tontine_street_hanl_38310.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hanley Post Office, Tontine Street, Hanley in Hanley (October 1963, Staffordshire Past Track 38310).',
      whyItMatters:
        'Shows the post offices and local building societies where Potteries families saved, banked, and sent letters.',
    },
  ],
  'shelton-bar-ironworks-and-corridor-industry': [
    {
      file: 'commons_1873_etruria1.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Samuel Griffiths' 1873 engraving of the Etruria Ironworks blast furnaces rising above the canal.",
      whyItMatters:
        'Shows the Victorian ironmaking giant at the moment Shelton Bar was expanding across the Etruria valley.',
    },
    {
      file: 'flickr_1975_2653689860_shelton_bar_steelworks_1975.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Shelton Bar Steelworks blast furnaces and plant in 1975, the year of the Beswick Closure Review.',
      whyItMatters:
        'Captures the towering steelworks during the intense campaign to keep steelmaking alive in Stoke-on-Trent.',
    },
    {
      file: 'pasttrack_1970_blast_furnace_demolition_at_shelton_553.jpg',
      paragraphIndex: 3,
      whatItShows: 'Demolition of a blast furnace at Shelton Bar steelworks in the late 1970s.',
      whyItMatters:
        'Marks the dramatic end of more than a century of iron and steel smelting in the valley.',
    },
    {
      file: 'commons_2004_etruria_staircase_lock_geograph_315836.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Etruria Staircase Lock on the Caldon Canal directly below the former Shelton Bar valley in August 2004.',
      whyItMatters:
        'Shows the green post-industrial waterway that replaced a century of blast furnaces and rolling mills.',
    },
    {
      file: 'potteries_1968_shelton_iron_steel_works_from_etruria_pa_image.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Shelton Iron and Steel Works rising behind Etruria Park (photographed in 1968, depicting the early-1900s ironworks).',
      whyItMatters:
        "Shows how closely Shelton's blast furnaces and chimneys loomed over the neighbouring Victorian park.",
    },
    {
      file: 'commons_2005_yorkshire_engine_janus_2787_at_shelton_002.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Yorkshire Engine Janus 2787 at Shelton (29 October 2005, photographed by AHEMSLTD (Wikimedia Commons)).',
      whyItMatters:
        'Adds a verified 29 October 2005 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'geograph_1982_on_the_trent_mersey_canal_passing_thro_6437837.jpg',
      paragraphIndex: 1,
      whatItShows:
        'On the Trent & Mersey Canal passing through Shelton Steel Works (13 September 1982, photographed by Colin Park).',
      whyItMatters:
        'Shows the Trent and Mersey Canal cutting straight through the working Shelton Steel Works in September 1982 before clearance.',
    },
    {
      file: 'flickr_1994_49153332017_0_6_0de_atlas_ye_2787_1961_at_shelto.jpg',
      paragraphIndex: 2,
      whatItShows:
        "0-6-0DE 'Atlas' (YE 2787/1961) at Shelton Bar Steelworks (7 March 1994, photographed by Adrian Nicholls).",
      whyItMatters:
        'Adds a verified 7 March 1994 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_1999_52649066935_bsc_shelton_bar_steelworks_locoshed.jpg',
      paragraphIndex: 3,
      whatItShows:
        'BSC Shelton Bar Steelworks Locoshed - Steam Locomotive Preparations! - 28.iii.1999 (28 March 1999, photographed by Robin Stewart-Smith).',
      whyItMatters:
        'Preserves an authentic 28 March 1999 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_2000_32591709140_shelton_steelworks.jpg',
      paragraphIndex: 4,
      whatItShows: 'Shelton Steelworks (7 April 2000, photographed by Michael Atkinson).',
      whyItMatters:
        'Adds a verified 7 April 2000 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2008_2688382747_berry_hill_brickworks_stoke_on_trent.jpg',
      paragraphIndex: 2,
      whatItShows: 'Berry Hill Brickworks in Stoke-on-Trent photographed in 2008.',
      whyItMatters:
        'Illustrates the heavy clay and marl extraction industry that operated right across the valley from Shelton Bar.',
    },
    {
      file: 'commons_1999_the_steel_man_hanley_272800.jpg',
      paragraphIndex: 4,
      whatItShows: '"The Steel Man" sculpture in Hanley photographed in 1999.',
      whyItMatters:
        'Shows the public tribute honouring generations of Shelton Bar iron and steelworkers.',
    },
    {
      file: 'commons_2023_1901_dubs_no_4101_0_4_0ct_crane_tank_ex_w2a55.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Preserved 1901 D\u00fcbs No. 4101 0-4-0CT crane tank locomotive, formerly of Shelton Steelworks, in 2023.',
      whyItMatters:
        'Brings to life the heavy industrial steam locomotives that shunted hot metal and slag around Shelton Bar.',
    },
    {
      file: 'thepotteries_1900_shelton_1900map.jpg',
      paragraphIndex: 0,
      whatItShows: '1900 Map of Shelton Iron & Steel Works in Shelton (1900, ThePotteries.org).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'thepotteries_1841_shelton_painting1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Shelton Iron & Steel Works (1841 Painting) in Shelton (1841, ThePotteries.org).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'pasttrack_1963_cliff_vale_engineering_works_shelton_n_33115.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Cliff Vale Engineering works, Shelton New Road, Stoke-on-Trent in Shelton (May 1963, Staffordshire Past Track 33115).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'pasttrack_1964_entrance_to_shelton_steel_iron_works_n_35656.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Entrance to Shelton Steel & Iron Works, Newport Lane, Middleport in Shelton (May 1964, Staffordshire Past Track 35656).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'pasttrack_1963_mines_steelworks_iron_foundries_etruri_32487.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Mines, steelworks & iron foundries, Etruria, Stoke-on-Trent in Shelton (September 1963, Staffordshire Past Track 32487).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'thepotteries_1980_shelton_old_pics_demolish_blast.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Shelton Bar Blast Furnace — 1980 Demolition in Shelton (1980, ThePotteries.org).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'thepotteries_1980_shelton_tapping.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Shelton Bar Blast Furnace — Tapping the Blast Furnace in Shelton (1980, ThePotteries.org).',
      whyItMatters:
        'Documents the vast Shelton Bar iron and steel works—from its 1841 furnaces and 1900 site map to its final 1980 demolition.',
    },
    {
      file: 'flickr_1978_2663799781_shelton_bar_steelworks.jpg',
      paragraphIndex: 0,
      whatItShows: 'Shelton Bar Steelworks in Shelton, Stoke-on-Trent (1978).',
      whyItMatters:
        'Preserves period views of Shelton Bar steelworks and the workers who forged North Staffordshire’s heavy industry.',
    },
    {
      file: 'flickr_1970_30920153717_the_steel_man.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Steel Man in Shelton, Stoke-on-Trent (1970).',
      whyItMatters:
        'Preserves period views of Shelton Bar steelworks and the workers who forged North Staffordshire’s heavy industry.',
    },
    {
      file: 'flickr_1976_52837176721_steel_man.jpg',
      paragraphIndex: 2,
      whatItShows: 'Steel man in Shelton, Stoke-on-Trent (1976).',
      whyItMatters:
        'Preserves period views of Shelton Bar steelworks and the workers who forged North Staffordshire’s heavy industry.',
    },
    {
      file: 'flickr_2012_6710735529_a_beautifully_lit_wasteland.jpg',
      paragraphIndex: 3,
      whatItShows: 'Sunlight across the cleared Shelton Bar steelworks site in January 2012.',
      whyItMatters:
        'Preserves period views of Shelton Bar steelworks and the workers who forged North Staffordshire’s heavy industry.',
    },
    {
      file: 'flickr_2023_53102171303_shelton_bar_worker.jpg',
      paragraphIndex: 4,
      whatItShows: 'Shelton Bar Worker in Shelton, Stoke-on-Trent (July 2023).',
      whyItMatters:
        'Preserves period views of Shelton Bar steelworks and the workers who forged North Staffordshire’s heavy industry.',
    },
  ],
  'corridor-policing-courts-and-elections': [
    {
      file: 'mace_1966_midlands_news_10031966_lord_mayor_stok.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 10 March 1966 Midlands News archival film still featuring the Lord Mayor of Stoke-on-Trent (MACE Archive).',
      whyItMatters:
        'Captures mid-twentieth-century civic leadership in the federated Six Towns alongside the courts and elections documented in this story.',
    },
    {
      file: 'va_o1767373_seal_of_the_corporation_of.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The 1901 Seal of the Corporation of Stoke-upon-Trent (Victoria & Albert Museum).',
      whyItMatters:
        'Symbolises the municipal civic authority behind local courts, boroughs, and parliamentary elections.',
    },
    {
      file: 'pasttrack_1964_finney_gardens_police_ground.png',
      paragraphIndex: 2,
      whatItShows:
        'Bert Bentley’s October 1964 photograph of the Stoke-on-Trent Police athletic ground at Finney Gardens on Bucknall Road.',
      whyItMatters:
        'Anchors the city’s twentieth-century Borough Police force directly on the Bucknall–Hanley corridor.',
    },
    {
      file: 'pasttrack_1963_hanley_town_hall_38270.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley Town Hall photographed in October 1963.',
      whyItMatters:
        'The former Queen’s Hotel became Hanley’s municipal seat and courtroom hub, anchoring local government and election counts across the corridor.',
    },
    {
      file: 'pasttrack_1831_address_of_the_coal_miners_of_the_north_16474.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Printed address of the Coal Miners of the North Staffordshire District dated 5 May 1831, from the Enoch Wood scrapbook.',
      whyItMatters:
        'Captures working-class political organizing in the Potteries eight years before Parliament created the district police force.',
    },
    {
      file: 'pasttrack_1838_anderton_carrying_company_document_from_17103.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An Anderton Carrying Company notice dated 24 April 1838 from the Enoch Wood scrapbook.',
      whyItMatters:
        'Illustrates the canal freight trade whose thefts and disputes prompted the 1839 Potteries policing Act.',
    },
    {
      file: 'pasttrack_1832_elections_document_from_the_enoch_wood_16578.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Elections - Document from the Enoch Wood scrapbook in Hanley (November 1832, Staffordshire Past Track 16578).',
      whyItMatters:
        'Shows Hanley’s civic heart—its Town Hall, streets, and election broadsides—where local policing, courts, and parliamentary contests unfolded.',
    },
    {
      file: 'thepotteries_1893_descriptive_account_hanley_11bot.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Hanley Town Hall (1893 Descriptive Account, Lower View) in Hanley (1893, ThePotteries.org).',
      whyItMatters:
        'Shows Hanley’s civic heart—its Town Hall, streets, and election broadsides—where local policing, courts, and parliamentary contests unfolded.',
    },
    {
      file: 'thepotteries_1893_descriptive_account_hanley_11top.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Hanley Town Hall (1893 Descriptive Account, Upper View) in Hanley (1893, ThePotteries.org).',
      whyItMatters:
        'Shows Hanley’s civic heart—its Town Hall, streets, and election broadsides—where local policing, courts, and parliamentary contests unfolded.',
    },
    {
      file: 'thepotteries_1905_postcards_hanley_town_hall.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hanley Town Hall (Edwardian Postcard) in Hanley (c. 1905–1915, ThePotteries.org).',
      whyItMatters:
        'Shows Hanley’s civic heart—its Town Hall, streets, and election broadsides—where local policing, courts, and parliamentary contests unfolded.',
    },
    {
      file: 'pasttrack_1963_cheapside_from_the_town_hall_hanley_38390.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Cheapside from the Town Hall, Hanley in Hanley (June 1963, Staffordshire Past Track 38390).',
      whyItMatters:
        'Shows Hanley’s civic heart—its Town Hall, streets, and election broadsides—where local policing, courts, and parliamentary contests unfolded.',
    },
    {
      file: 'geograph_2019_hanley_war_memorial_and_town_hall_6342561.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley War Memorial and Town Hall in Hanley, Stoke-on-Trent (December 2019).',
      whyItMatters:
        'Shows the Hanley civic square, former town hall, and war memorial where local government and public life centered.',
    },
    {
      file: 'geograph_2024_war_memorial_hanley_7739134.jpg',
      paragraphIndex: 1,
      whatItShows: 'War memorial, Hanley in Hanley, Stoke-on-Trent (March 2024).',
      whyItMatters:
        'Shows the Hanley civic square, former town hall, and war memorial where local government and public life centered.',
    },
    {
      file: 'geograph_2024_former_town_hall_hanley_7739150.jpg',
      paragraphIndex: 2,
      whatItShows: 'Former town hall, Hanley in Hanley, Stoke-on-Trent (March 2024).',
      whyItMatters:
        'Shows the Hanley civic square, former town hall, and war memorial where local government and public life centered.',
    },
    {
      file: 'geograph_2026_pot_dogs_at_hanley_municipal_offic_8455790.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Pot dogs at Hanley municipal offices in Hanley, Stoke-on-Trent (September 2026).',
      whyItMatters:
        'Shows the Hanley civic square, former town hall, and war memorial where local government and public life centered.',
    },
  ],
  'corridor-friendly-societies-unions-whitley-council': [
    {
      file: 'commons_2011_bucknall_new_road_hanley_2455197.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bucknall New Road descending toward Hanley along the corridor linking Bucknall and Leek Road to Northwood and 16 Bucknall Road.',
      whyItMatters:
        'Traces the exact corridor where the 1899 Oddfellows Juvenile Friendly Society and local mutual-aid lodges met.',
    },
    {
      file: 'bfa_1951_eaw036103_hanley_pottery_environs.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A May 1951 aerial of Hanley’s dense pottery district where trade unions and employers negotiated.',
      whyItMatters:
        'Illustrates the pottery heartland that gave rise to Britain’s first national Whitley Council.',
    },
    {
      file: 'pasttrack_1984_miners_strike_demonstration_in_han_4702.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Miners and supporters marching through Hanley during the 1984 miners’ strike demonstration.',
      whyItMatters:
        'Shows the late twentieth-century continuation of North Staffordshire trade-union solidarity in the same town square where earlier potters and colliers rallied.',
    },
    {
      file: 'pasttrack_1802_earthenware_manufacturers_discuss_the_17147.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Earthenware Manufacturers discuss the claims of the Journeymen Cratemakers (Enoch Wood Scrapbook) in Stoke-on-Trent (The Potteries) (17 September 1802, Staffordshire Past Track 17147).',
      whyItMatters:
        'Preserves primary visual records of Potteries trade unions, workers’ societies, and industrial disputes from the 1800s to the 1980s.',
    },
    {
      file: 'pasttrack_1831_libel_handbill_from_the_enoch_wood_scr_16470.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Libel! - Handbill from the Enoch Wood Scrapbook in Hanley (6 June 1831, Staffordshire Past Track 16470).',
      whyItMatters:
        'Preserves primary visual records of Potteries trade unions, workers’ societies, and industrial disputes from the 1800s to the 1980s.',
    },
    {
      file: 'pasttrack_1825_rules_and_orders_of_the_potters_union_17058.jpg',
      paragraphIndex: 2,
      whatItShows:
        "Rules and Orders of the Potter's Union Society, Swan Inn, Burslem in Burslem (18 April 1825, Staffordshire Past Track 17058).",
      whyItMatters:
        'Preserves primary visual records of Potteries trade unions, workers’ societies, and industrial disputes from the 1800s to the 1980s.',
    },
    {
      file: 'pasttrack_1984_arthur_scargill_at_a_miners_strike_dem_4703.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Arthur Scargill at a miner's strike demonstration, Hanley, Stoke-on-Trent 1984 in Hanley (September 1984, Staffordshire Past Track 4703).",
      whyItMatters:
        'Preserves primary visual records of Potteries trade unions, workers’ societies, and industrial disputes from the 1800s to the 1980s.',
    },
    {
      file: 'pasttrack_1963_pottery_workers_society_offices_hillcr_38499.jpg',
      paragraphIndex: 4,
      whatItShows:
        "Pottery Workers' Society offices, Hillcrest Street, Hanley in Hanley (September 1963, Staffordshire Past Track 38499).",
      whyItMatters:
        'Preserves primary visual records of Potteries trade unions, workers’ societies, and industrial disputes from the 1800s to the 1980s.',
    },
  ],
  'bucknall-farms-allotments-charities': [
    {
      file: 'pasttrack_stoke_upon_trent_staffordshire_buckn_42601.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The giant 1845 hand-drawn Bucknall and Bagnall township map recording every field and farmstead.',
      whyItMatters:
        'Preserves the lost jigsaw of meadows, lanes, and farm names before Victorian mining and housing reshaped the valley.',
    },
    {
      file: 'commons_2007_greenfields_farm_jack_hayes_lane_339381.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Rural farm buildings along Jack Hayes Lane near Jack Hayes Farmhouse on the Milton border.',
      whyItMatters:
        'Shows the surviving rural fringe where historic stone farmsteads still face open Staffordshire fields.',
    },
    {
      file: 'commons_2015_baling_hay_off_eaves_lane_4574213.jpg',
      paragraphIndex: 4,
      whatItShows: 'Hay baling in the working fields off Eaves Lane above Bucknall in July 2015.',
      whyItMatters:
        'Proves that farming never completely vanished from the Bucknall ridge, continuing a tradition documented since 1634.',
    },
  ],
  'hanley-fire-brigade-and-berry-hill-rescue': [
    {
      file: 'pasttrack_berry_hill_mines_rescue_station_hanl_38316.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Berry Hill Mines Rescue Station in Hanley, photographed by Bert Bentley in May 1963.',
      whyItMatters:
        "Shows the brick headquarters where North Staffordshire's breathing-apparatus teams stayed on standby for pit emergencies.",
    },
    {
      file: 'pasttrack_slater_s_fireclay_pit_berry_hill_sto_39159.jpg',
      paragraphIndex: 2,
      whatItShows: "Slater's Fireclay Pit at Berry Hill, photographed in May 1963.",
      whyItMatters:
        'Illustrates the rugged mining and marl-pit terrain directly beside the Berry Hill rescue station.',
    },
    {
      file: 'commons_2006_berry_hill_stoke_120585.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Reclaimed green hillside at Berry Hill overlooking Bucknall and Stoke-on-Trent in 2006.',
      whyItMatters:
        "Contrasts today's peaceful hilltop open space with the busy colliery and rescue hub that once stood here.",
    },
    {
      file: 'pasttrack_1949_the_theatre_royal_hanley_after_the_23615.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The gutted shell of Hanley’s Theatre Royal on Pall Mall after the June 1949 fire.',
      whyItMatters:
        'Demonstrates the major town-centre blazes that tested Stoke-on-Trent’s newly reorganised post-war fire brigade.',
    },
    {
      file: 'pasttrack_1910_burslem_fire_brigade_6570.jpg',
      paragraphIndex: 0,
      whatItShows: 'Burslem Fire Brigade in Burslem (c. 1910–1920, Staffordshire Past Track 6570).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'pasttrack_1945_glebe_colliery_fenton_mines_rescue_tea_17811.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Glebe colliery Fenton, Mines Rescue team in Fenton (c. 1945–1950, Staffordshire Past Track 17811).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'pasttrack_1909_longton_fire_brigade_15246.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Longton Fire Brigade in Longton (c. 1909–1910, Staffordshire Past Track 15246).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'pasttrack_1900_mines_rescue_team_chatterley_whitfield_7028.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Mines Rescue Team, Chatterley Whitfield, Stoke-on-Trent in Stoke-on-Trent (The Potteries) (c. 1900–1901, Staffordshire Past Track 7028).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'pasttrack_1950_stoke_on_trent_fire_brigade_31538.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Stoke-on-Trent Fire Brigade in Longton (c. 1950–1951, Staffordshire Past Track 31538).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'pasttrack_1977_fire_station_fenton_6872.jpg',
      paragraphIndex: 0,
      whatItShows: 'Fire Station, Fenton in Hanley (1977, Staffordshire Past Track 6872).',
      whyItMatters:
        'Documents the local fire brigades and mines rescue teams who protected Potteries towns, factories, and collieries.',
    },
    {
      file: 'flickr_2005_5934164263_hanley_fire_station.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley Fire station in Hanley, Stoke-on-Trent (July 2005).',
      whyItMatters:
        'Documents Hanley’s fire station across the years as emergency crews guarded the surrounding potbanks and terraced streets.',
    },
    {
      file: 'flickr_2009_3196470725_hanley_fire_station_staffordshire.jpg',
      paragraphIndex: 1,
      whatItShows: 'Hanley Fire Station, Staffordshire in Hanley, Stoke-on-Trent (January 2009).',
      whyItMatters:
        'Documents Hanley’s fire station across the years as emergency crews guarded the surrounding potbanks and terraced streets.',
    },
    {
      file: 'flickr_2017_33682599093_staffordshire_fire_and_rescue_serv.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Staffordshire Fire & Rescue Service (Hanley) in Hanley, Stoke-on-Trent (April 2017).',
      whyItMatters:
        'Documents Hanley’s fire station across the years as emergency crews guarded the surrounding potbanks and terraced streets.',
    },
    {
      file: 'flickr_2026_55334457414_staffordshire_fire_and_rescue_serv.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Staffordshire Fire And Rescue Service Hanley Fire Station in Hanley, Stoke-on-Trent (June 2026).',
      whyItMatters:
        'Documents Hanley’s fire station across the years as emergency crews guarded the surrounding potbanks and terraced streets.',
    },
  ],
  'corridor-sporting-grounds-and-clubs': [
    {
      file: 'commons_1989_eastwood_hanley_vs_accrington_stanley.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Eastwood Hanley F.C. playing Accrington Stanley at the Trentmill Road ground in May 1989.',
      whyItMatters:
        'Captures live matchday action at the historic corridor ground just off Leek Road before the club folded.',
    },
    {
      file: 'bfa_1935_epw047683_greyhound_racing_track_hanley.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A June 1935 Aerofilms oblique aerial photograph of the Sun Street greyhound racing track in Hanley.',
      whyItMatters:
        'Captures the oval stadium built on the former brick and marl site during its interwar heyday.',
    },
    {
      file: 'pasttrack_1964_milton_recreation_and_bowling_club_stoke_o_33180.jpg',
      paragraphIndex: 2,
      whatItShows: 'Milton Recreation and Bowling Club photographed in June 1964.',
      whyItMatters:
        'Documents the everyday neighbourhood bowls and recreation clubs that thrived along the corridor.',
    },
    {
      file: 'commons_2015_meakin_cricket_club_5078882.jpg',
      paragraphIndex: 2,
      whatItShows: 'Meakin Cricket Club ground in North Staffordshire in 2015.',
      whyItMatters:
        'Connects the Meakin family’s surviving twentieth-century cricket scrapbooks to a living local ground.',
    },
    {
      file: 'pasttrack_1956_sneyd_cricket_club_ground_and_spoi_33446.jpg',
      paragraphIndex: 0,
      whatItShows: 'Sneyd Cricket Club ground beneath the towering colliery spoil tip in 1956.',
      whyItMatters:
        'Illustrates how colliery welfare sports grounds sat directly beside working pit heaps, turning industrial edges into Saturday gathering places.',
    },
    {
      file: 'pasttrack_1963_sneyd_cricket_football_and_sports_35302.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The pavilion and playing fields of Sneyd Cricket, Football and Sports Club in November 1963.',
      whyItMatters:
        'Documents the multi-sport club facilities that anchored working-class recreation along the northern Potteries corridor.',
    },
    {
      file: 'potteries_1908_hanley_swifts_football_club_image.jpg',
      paragraphIndex: 0,
      whatItShows: 'Team portrait of Hanley Swifts Football Club photographed in 1908.',
      whyItMatters:
        'Shows the deep Edwardian roots of organised local football in Hanley alongside Port Vale.',
    },
    {
      file: 'pasttrack_1955_sir_stanley_matthews_15706.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Portrait of Hanley-born football legend Sir Stanley Matthews photographed around 1955\u20131960.',
      whyItMatters:
        "Celebrates the Potteries' most famous sporting son during his peak years on the wing.",
    },
    {
      file: 'pasttrack_1963_sir_stanley_matthews_the_footballer_of_t_21218.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Sir Stanley Matthews pictured in 1963 after winning Footballer of the Year for the second time.',
      whyItMatters:
        'Captures the enduring pride that North Staffordshire felt for its local sporting heroes.',
    },
    {
      file: 'geograph_1983_the_bycars_end_at_vale_park_6103371.jpg',
      paragraphIndex: 0,
      whatItShows: 'The Bycars End at Vale Park (12 November 1983, photographed by Steve Daniels).',
      whyItMatters:
        'Preserves an authentic 12 November 1983 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'mace_1982_central_news_17091982_stoke_city_football.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Central News television broadcast still (17 September 1982) covering Mark Chamberlain's move from Port Vale to local rivals Stoke City (MACE Archive).",
      whyItMatters:
        'Captures the fierce Potteries football rivalry between Port Vale and Stoke City during the early 1980s.',
    },
    {
      file: 'mace_1982_central_news_29101982_port_vale.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Central News broadcast still (29 October 1982) from Bob Hall's television report on Port Vale Football Club in Burslem (MACE Archive).",
      whyItMatters:
        "Shows Port Vale at Vale Park in Burslem during a standout 1982 season, three decades after leaving Hanley's Old Recreation Ground.",
    },
    {
      file: 'mace_w3_midlands_news_21041964_garfield_sobers_joins_norton_cric.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Midlands News television broadcast still (21 April 1964) reporting West Indies cricket legend Garfield Sobers joining Norton Cricket Club in North Staffordshire (MACE Archive).',
      whyItMatters:
        'Highlights the remarkable stature of local North Staffordshire league cricket just north of Bucknall and Abbey Hulton in the 1960s.',
    },
    {
      file: 'pasttrack_1957_england_football_cap_21220.jpg',
      paragraphIndex: 0,
      whatItShows: 'England Football Cap in Hanley (8 May 1957, Staffordshire Past Track 21220).',
      whyItMatters:
        'Highlights North Staffordshire’s rich sporting heritage and international football honours linked to the Potteries.',
    },
  ],
  'hanley-markets-halls-and-theatres': [
    {
      file: 'bfa_1937_epw053356_fountain_square_hanley.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A May 1937 Aerofilms aerial view across Fountain Square and Market Square in Hanley.',
      whyItMatters:
        'Shows the bustling civic and market geometry created under Hanley’s 1813 and 1825 parliamentary Acts.',
    },
    {
      file: 'commons_2017_bethesda_chapel_albion_street_geograph_5614250.jpg',
      paragraphIndex: 2,
      whatItShows: 'Bethesda Methodist Chapel on Albion Street in Hanley in 2017.',
      whyItMatters:
        'Stands alongside Hanley Town Hall and Victoria Hall inside the Albion Street Conservation Area designated in 1993.',
    },
    {
      file: 'pasttrack_1833_district_bank_market_square_hanley_8180.jpg',
      paragraphIndex: 0,
      whatItShows: 'An 1833 lithograph of the District Bank facing Market Square in Hanley.',
      whyItMatters:
        'Preserves one of the earliest visual records of Hanley’s commercial centre before Victorian rebuilding transformed the square.',
    },
    {
      file: 'pasttrack_1947_theatre_royal_pall_mall_hanley_23613.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Pall Mall frontage of the Theatre Royal in Hanley, photographed in 1947.',
      whyItMatters:
        'Shows the busy post-war playhouse just two years before the devastating June 1949 fire forced a full rebuild.',
    },
    {
      file: 'pasttrack_1963_parliament_square_and_hanley_meat_38605.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Parliament Square and Hanley’s Victorian meat market hall photographed in October 1963.',
      whyItMatters:
        'Captures the bustling market-day streetscape at the heart of Hanley before modern shopping-centre redevelopment.',
    },
    {
      file: 'pasttrack_1813_peace_meeting_at_hanley_town_hall_a_docu_16664.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A printed notice from the Enoch Wood scrapbook calling a peace meeting at Hanley Town Hall on 27 January 1813.',
      whyItMatters:
        "Documents Hanley's early civic meeting hall in the very year Parliament granted the town its 1813 Market Act.",
    },
    {
      file: 'potteries_1934_hanley_market_square_c_1934_image.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Bustling Hanley Market Square around 1934, packed with shoppers and delivery vans.',
      whyItMatters:
        'Shows the dense Victorian market heart at full tilt when Bucknall and Northwood families rode up the hill to shop.',
    },
    {
      file: 'pasttrack_1963_piccadilly_hanley_38612.jpg',
      paragraphIndex: 2,
      whatItShows: 'Piccadilly in central Hanley photographed by Bert Bentley in October 1963.',
      whyItMatters:
        "Preserves the everyday streetscape linking Hanley's shops, cafes, and theatres before modern redevelopment.",
    },
    {
      file: 'pasttrack_1960_ceramic_city_choir_victoria_hall_hanley_6636.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The Ceramic City Choir performing inside Victoria Hall, Hanley, around 1960\u20131967.',
      whyItMatters:
        "Captures the grand concert hall acoustic that still anchors Hanley's Cultural Quarter today.",
    },
    {
      file: 'flickr_1989_337326732_89_hanley_theatre_royal_26.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Hanley Theatre Royal exterior (scanned negative frame 26) (May 1989, photographed by Ian).',
      whyItMatters:
        'Preserves rare May 1989 scanned-negative views of Hanley Theatre Royal while it was still open as a working theatre.',
    },
    {
      file: 'flickr_1989_337326730_89_hanley_theatre_royal_30.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Hanley Theatre Royal auditorium (scanned negative frame 30) (May 1989, photographed by Ian).',
      whyItMatters:
        'Preserves rare May 1989 scanned-negative views of Hanley Theatre Royal while it was still open as a working theatre.',
    },
    {
      file: 'flickr_1989_2670352621_89_hanley_theatre_royal_34.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Hanley Theatre Royal steep balcony and dress circle (scanned negative frame 34) (May 1989, photographed by Ian).',
      whyItMatters:
        'Preserves rare May 1989 scanned-negative views of Hanley Theatre Royal while it was still open as a working theatre.',
    },
    {
      file: 'flickr_2008_2603979424_0806_stoke_victoria_hall_10.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Victoria Hall, Hanley auditorium (built 1888) (9 June 2008, photographed by Ian).',
      whyItMatters:
        'Adds a verified 9 June 2008 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2008_2603149169_0806_stoke_victoria_hall_41.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Victoria Hall, Hanley choir stalls and concert organ (9 June 2008, photographed by Ian).',
      whyItMatters:
        'Adds a verified 9 June 2008 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'geograph_2005_demolition_of_unity_house_hanley_343830.jpg',
      paragraphIndex: 3,
      whatItShows: 'Demolition of Unity House in Hanley during 2005.',
      whyItMatters:
        'Marks the disappearance of a familiar twentieth-century landmark from Hanley town centre.',
    },
    {
      file: 'geograph_2026_the_tontines_hanley_8455831.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Tontines in Hanley photographed in 2026.',
      whyItMatters: 'Captures the historic civic square at the commercial heart of Hanley.',
    },
    {
      file: 'thepotteries_1905_postcards_hanley_grand_theatre.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Grand Theatre, Trinity Street, Hanley in Hanley (c. 1905–1915, ThePotteries.org).',
      whyItMatters:
        'Shows Edwardian Hanley’s bustling Market Square and Grand Theatre at the height of the town’s commercial and entertainment life.',
    },
    {
      file: 'thepotteries_1908_postcards_hanley_market_sq.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Hanley Market Square (Edwardian Postcard, View 1) in Hanley (c. 1908, ThePotteries.org).',
      whyItMatters:
        'Shows Edwardian Hanley’s bustling Market Square and Grand Theatre at the height of the town’s commercial and entertainment life.',
    },
    {
      file: 'thepotteries_1908_postcards_hanley_x_market_sq.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Hanley Market Square (Edwardian Postcard, View 2) in Hanley (c. 1908, ThePotteries.org).',
      whyItMatters:
        'Shows Edwardian Hanley’s bustling Market Square and Grand Theatre at the height of the town’s commercial and entertainment life.',
    },
    {
      file: 'thepotteries_1908_postcards_hanley_x_upper_mkt_sq.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Upper Market Square, Hanley (Edwardian Postcard) in Hanley (c. 1908, ThePotteries.org).',
      whyItMatters:
        'Shows Edwardian Hanley’s bustling Market Square and Grand Theatre at the height of the town’s commercial and entertainment life.',
    },
    {
      file: 'flickr_1958_9636989553_princess_margaret_arrives_at_conce.jpg',
      paragraphIndex: 0,
      whatItShows: 'Princess Margaret arriving for a 1958 concert in Hanley, Stoke-on-Trent.',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'geograph_2024_the_tontine_shops_hanley_7744712.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Tontine Shops, Hanley in Hanley, Stoke-on-Trent (March 2024).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'commons_2008_victoriahall_hanley_b4b94.jpg',
      paragraphIndex: 2,
      whatItShows: 'VictoriaHall.Hanley in Hanley, Stoke-on-Trent (2008).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'commons_2012_victoria_hall_hanley_3179390.jpg',
      paragraphIndex: 3,
      whatItShows: 'Victoria Hall, Hanley in Hanley, Stoke-on-Trent (October 2012).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'commons_2013_victoria_hall_hanley_3670634.jpg',
      paragraphIndex: 4,
      whatItShows: 'Victoria Hall, Hanley in Hanley, Stoke-on-Trent (June 2013).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'commons_2012_hanley_victoria_hall_3000986.jpg',
      paragraphIndex: 0,
      whatItShows: 'Hanley - Victoria Hall in Hanley, Stoke-on-Trent (June 2012).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'commons_2024_victoria_hall_hanley_7737610.jpg',
      paragraphIndex: 1,
      whatItShows: 'Victoria Hall, Hanley in Hanley, Stoke-on-Trent (March 2024).',
      whyItMatters:
        'Shows Hanley’s Victoria Hall, Tontine shopping arcade, and royal concert visits at the heart of Potteries civic life.',
    },
    {
      file: 'va_b4c_51_o1167425_the_eternal_city_poster.jpg',
      paragraphIndex: 3,
      whatItShows: 'A colourful 1904 theatrical poster advertising The Eternal City at Hanley.',
      whyItMatters:
        'Captures the bold Edwardian street publicity that filled Hanley playhouses night after night.',
    },
    {
      file: 'va_b4c_52_o1168121_poster_advertising_mrs_wiggs_o.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A 1904 playbill advertising Mrs. Wiggs of the Cabbage Patch at the Theatre Royal in Hanley.',
      whyItMatters:
        'Shows touring stage productions drawing packed audiences to Hanley just up the hill from Bucknall New Road.',
    },
    {
      file: 'va_b4c_53_o90429_album_compiled_by_the_commerci.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A page from commercial artist George Cooke’s 1903–1905 album sketching performers who appeared at the Grand Theatre of Varieties in Hanley.',
      whyItMatters:
        'Preserves lively firsthand caricatures of the variety acts who entertained Potteries crowds in Edwardian Hanley.',
    },
    {
      file: 'va_b4c_54_o93807_album_compiled_by_the_commerci.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A second volume of George Cooke’s 1905–1907 caricatures of variety performers at Hanley’s Grand Theatre.',
      whyItMatters:
        'Documents the sustained golden age of live entertainment in Hanley’s theatre district.',
    },
  ],
  'corridor-secondary-nursery-catholic-schools': [
    {
      file: 'pasttrack_1930_1940_broom_street_nursery_school_hanley_6568.jpg',
      paragraphIndex: 0,
      whatItShows: 'Broom Street Nursery School in Hanley photographed in the 1930s.',
      whyItMatters:
        'Captures the early-years classrooms documented in Board of Education nursery files from 1920 to 1963.',
    },
    {
      file: 'pasttrack_1964_carmountside_school_33152.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bert Bentley’s October 1964 photograph of Carmountside Junior High School on Leek Road, Abbey Hulton.',
      whyItMatters:
        'Shows the 1930s council school built to serve expanding northern corridor estates.',
    },
    {
      file: 'commons_2013_oak_street_northwood_3579086.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Oak Street in Birches Head photographed in August 2013 along the Grove School and Catholic parish corridor.',
      whyItMatters:
        'Connects the twentieth-century school catchment of Northwood and Birches Head to the neighbourhood streets still walked today.',
    },
    {
      file: 'geograph_2006_berry_hill_high_school_342681.jpg',
      paragraphIndex: 0,
      whatItShows: 'Berry Hill High School (21 January 2006, photographed by Steven Birks).',
      whyItMatters:
        'Adds a verified 21 January 2006 visual record directly connected to the local landmark and history described in this story.',
    },
  ],
  'corridor-sanitary-ware-and-china-works': [
    {
      file: 'pasttrack_johnson_brothers_trent_sanitary_ware_38439.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Johnson Brothers' Trent Sanitary Ware Works in Hanley, photographed by Bert Bentley in August 1963.",
      whyItMatters:
        'Shows the brick works frontage along the Caldon Canal where thousands of porcelain fixtures were cast.',
    },
    {
      file: 'bfa_1951_eaw036096_trent_sanitary_works_canal.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A May 1951 aerial view of Trent Sanitary Works and its Caldon Canal basin near Joiners Square.',
      whyItMatters:
        'Reveals the massive scale of the sanitary-ware complex just a year after the 1950 Health and Welfare Regulations.',
    },
    {
      file: 'pasttrack_howson_s_bottle_ovens_eastwood_works_32770.jpg',
      paragraphIndex: 3,
      whatItShows: "George Howson's sanitary-ware bottle ovens at Eastwood Works in October 1963.",
      whyItMatters:
        'Documents the traditional kilns where oven drawers endured fierce heat and choking dust.',
    },
    {
      file: 'commons_2009_botteslow_road_bridge_near_hanley_stoke_on_trent.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Botteslow Road Bridge crossing the Caldon Canal between Hanley and Bucknall in September 2009.',
      whyItMatters:
        'Marks the exact canal-side stretch where Trent Sanitary Works once loaded crates of glazed porcelain.',
    },
    {
      file: 'potteries_1930_broad_street_hanley_from_ashworth_s_chim_image.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Broad Street, Hanley, photographed from atop Ashworth's tall pottery chimney around 1930.",
      whyItMatters:
        "Reveals the dense sea of bottle ovens and pottery roofs crowding right beside Hanley's streets and canal.",
    },
    {
      file: 'pasttrack_1963_vulcan_works_clough_street_hanley_38452.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Vulcan Works on Clough Street, Hanley, photographed by Bert Bentley in October 1963.',
      whyItMatters:
        'Shows a classic Victorian pottery factory whose crowded workshops lay at the heart of the dust and lead debates.',
    },
    {
      file: 'pasttrack_1964_the_site_of_ashworth_s_and_clementson_s_38433.jpg',
      paragraphIndex: 4,
      whatItShows:
        "The cleared site of Ashworth's and Clementson's potteries in Hanley, photographed in March 1964.",
      whyItMatters:
        "Marks the post-war wave of demolition that reshaped Hanley's old industrial pottery quarter.",
    },
    {
      file: 'geograph_1984_royal_doulton_fine_china_nile_street_b_386027.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Royal Doulton Fine China, Nile Street, Burslem (5 January 1984, photographed by Chris Allen).',
      whyItMatters:
        'Preserves an authentic 5 January 1984 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1984_royal_doulton_fine_china_nile_street_b_6458788.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Royal Doulton Fine China, Nile Street, Burslem - boiler house (5 January 1984, photographed by Chris Allen).',
      whyItMatters:
        'Preserves an authentic 5 January 1984 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1989_cliffe_vale_pottery_765286.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Cliffe Vale Pottery (Caradon Twyfords) bottle ovens and yard (11 February 1989, photographed by Chris Allen).',
      whyItMatters:
        'Preserves an authentic 11 February 1989 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'geograph_1989_cliffe_vale_pottery_1464245.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Cliffe Vale Pottery (Caradon Twyfords) surviving listed bottle ovens (11 February 1989, photographed by Chris Allen).',
      whyItMatters:
        'Preserves an authentic 11 February 1989 period view directly illustrating this stretch of the Bucknall–Hanley and Caldon corridor.',
    },
    {
      file: 'flickr_2022_52511448841_trent_sanitary_works.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Trent Sanitary Works (Johnson Bros), Hanley (20 November 2022, photographed by Nigel S).',
      whyItMatters:
        'Adds a verified 20 November 2022 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'smg_1900_co8406758_twyfords_sanitary_ware_toilet_bowl.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A 1900 glazed ceramic sanitary-ware toilet bowl made by Twyfords Ltd at Cliffe Vale Works in Hanley (Science Museum Group Y1988.67).',
      whyItMatters:
        'Shows the finished sanitary ware that turned Potteries canal-side works like Twyfords into household names worldwide.',
    },
    {
      file: 'thepotteries_1900_photos_set_glost_twyfords.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Twyfords Sanitary Ware Glost Kilns, Cliff Vale in Stoke-on-Trent (The Potteries) (c. 1900–1950, ThePotteries.org).',
      whyItMatters:
        'Documents the bottle kilns and glost ovens at Twyfords’ famous Cliff Vale sanitary-ware works.',
    },
    {
      file: 'thepotteries_1900_bottle_kiln_existing_twyfords.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Twyfords Sanitary Ware Bottle Kilns, Cliff Vale in Stoke-on-Trent (The Potteries) (c. 1900–1950, ThePotteries.org).',
      whyItMatters:
        'Documents the bottle kilns and glost ovens at Twyfords’ famous Cliff Vale sanitary-ware works.',
    },
    {
      file: 'va_b4c_56_o201891_advertising_broadsheet_for_stu.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A mid-1930s advertising broadsheet issued by the Stuart Tile Works in Stoke-on-Trent.',
      whyItMatters:
        'Illustrates how Potteries tile and sanitary-ware makers marketed modern hygienic ceramics across Britain.',
    },
    {
      file: 'va_b4c_66_o1769115_painting_showing_construction.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A 1948 watercolour by Eric Owen showing post-war construction at the modern Barlaston pottery factory.',
      whyItMatters:
        'Contrasts the clean, spacious post-war ceramics factories with the cramped Victorian potbanks where dust and lead had taken such a heavy toll.',
    },
  ],

  'corridor-coops-workingmens-clubs-and-retail': [
    {
      file: 'potteries_streets_abbey_hulton_leek_rd_coop_oct02.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The Abbey Hulton Co-operative Society store on Leek Road photographed in October 2002.',
      whyItMatters:
        'Carries the carved co-operative heritage of societies founded in Burslem and Hanley in the 1850s.',
    },
    {
      file: 'commons_2013_social_club_abbey_hulton_geograph_3568452.jpg',
      paragraphIndex: 1,
      whatItShows: 'Abbey Hulton Social Club along the Leek Road corridor in July 2013.',
      whyItMatters:
        'Represents the workingmen’s and social club tradition recorded in London Gazette notices from 1903 to 2015.',
    },
    {
      file: 'commons_2017_ruxley_road_bucknall_attictapestry.jpg',
      paragraphIndex: 2,
      whatItShows: 'Ruxley Road in Bucknall village photographed in June 2017.',
      whyItMatters:
        'Frames the village retail and club neighbourhood beside Grove House on Marychurch Road.',
    },
    {
      file: 'potteries_1895_sentinel_newspaper_building_trinity_stre_image.jpg',
      paragraphIndex: 1,
      whatItShows: 'The Sentinel newspaper building on Trinity Street in Hanley around 1895.',
      whyItMatters:
        "Shows the busy Victorian commercial streets where Hanley's Co-op stores and local traders built loyal followings.",
    },
    {
      file: 'potteries_1922_w_s_brown_butchers_27_broad_street_hanle_image.jpg',
      paragraphIndex: 2,
      whatItShows:
        "W. S. Brown's butcher shop at 27 Broad Street, Hanley, photographed around 1922.",
      whyItMatters:
        "Captures an independent family shopfront typical of the corridor's pre-war high street trade.",
    },
    {
      file: 'pasttrack_1966_lewis_s_arcade_stafford_street_hanley_38511.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Lewis's Arcade on Stafford Street, Hanley (photographed 1966\u20131969, depicting the 1934 Art Deco building).",
      whyItMatters:
        'Shows the landmark department-store arcade that drew shoppers up from Bucknall and Abbey Hulton.',
    },
    {
      file: 'flickr_2019_46765134074_one_of_these_days_these_boots_are_go.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Brassington Brothers historic shoe shop, Northwood and Hanley (24 March 2019, photographed by Gary Sheldon).',
      whyItMatters:
        'Adds a verified 24 March 2019 visual record directly connected to the local landmark and history described in this story.',
    },
  ],
  'hanley-cemetery-and-victorian-parishes': [
    {
      file: 'pasttrack_holy_trinity_church_northwood_30237.jpg',
      paragraphIndex: 0,
      whatItShows: 'An 1860 archival view of Holy Trinity Church in Northwood.',
      whyItMatters:
        'Captures the Victorian parish church whose 1851 Religious Census return recorded 326 Sunday attendances.',
    },
    {
      file: 'bfa_epw023582.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1928 Aerofilms aerial photograph looking across Hanley Municipal Cemetery and the Cliffe Vale potbanks.',
      whyItMatters:
        'Shows the 1860 municipal burial ground laid out to relieve overcrowded Hanley and Shelton churchyards.',
    },
    {
      file: 'commons_2015_st_philip_st_james_milton_4518074.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Church of St Philip and St James on Leek Road in Milton photographed in June 2015.',
      whyItMatters:
        'Stands as a living Victorian parish landmark endowed through four Ecclesiastical Commissioners grants between 1869 and 1897.',
    },
    {
      file: 'pasttrack_1976_potbank_seen_from_cemetery_15357.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A pottery factory seen rising directly behind the headstones of Hanley Cemetery in 1976.',
      whyItMatters:
        'Captures the stark Potteries contrast between quiet Victorian burial grounds and working potbanks.',
    },
    {
      file: 'flickr_2019_47471487672_built_in_the_early_english_style.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Holy Trinity Parish Church, Lower Mayer Street, Northwood (2 April 2019, photographed by Gary Sheldon).',
      whyItMatters:
        'Adds a verified 2 April 2019 visual record directly connected to the local landmark and history described in this story.',
    },
    {
      file: 'flickr_2012_7676451334_hanley_cemetery_033.jpg',
      paragraphIndex: 0,
      whatItShows: 'hanley cemetery 033 in Hanley, Stoke-on-Trent (May 2012).',
      whyItMatters:
        'Records the Victorian chapels, registry lodge, and canalside edge of Hanley Cemetery.',
    },
    {
      file: 'flickr_2012_7676672388_hanley_cemetery_109.jpg',
      paragraphIndex: 1,
      whatItShows: 'hanley cemetery 109 in Hanley, Stoke-on-Trent (May 2012).',
      whyItMatters:
        'Records the Victorian chapels, registry lodge, and canalside edge of Hanley Cemetery.',
    },
    {
      file: 'geograph_2011_canal_in_stoke_on_trent_7149773.jpg',
      paragraphIndex: 2,
      whatItShows: 'Canal in Stoke-on-Trent in Hanley, Stoke-on-Trent (September 2011).',
      whyItMatters:
        'Records the Victorian chapels, registry lodge, and canalside edge of Hanley Cemetery.',
    },
    {
      file: 'commons_2014_the_old_registry_hanley_cemetery_b4b63.jpg',
      paragraphIndex: 3,
      whatItShows: 'The Old Registry, Hanley Cemetery in Hanley, Stoke-on-Trent (March 2014).',
      whyItMatters:
        'Records the Victorian chapels, registry lodge, and canalside edge of Hanley Cemetery.',
    },
  ],
  'staffordshire-potteries-waterworks': [
    {
      file: 'pasttrack_1950_caldon_canal_at_wall_grange_30528.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1950–1960 view along the Caldon Canal valley at Wall Grange in the Staffordshire Moorlands.',
      whyItMatters:
        'Shows the Wall Grange valley where the Duke of Sutherland conveyed clean spring water to the Staffordshire Potteries Waterworks in July 1850.',
    },
    {
      file: 'pasttrack_1963_staffordshire_water_board_offices_al_38272.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Staffordshire Potteries Water Board offices on Albion Street in Hanley, photographed in October 1963.',
      whyItMatters:
        'Anchors the public Water Board created in 1924 to manage piped water supplies from Wall Grange and Birches Head across the Six Towns.',
    },
    {
      file: 'pasttrack_1990_ashton_frost_pumping_engine_mill_meece_17819.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Ashton Frost pumping engine , Mill Meece Pumping Station in Mill Meece / Cresswell (Staffs Potteries Waterworks) (1990, Staffordshire Past Track 17819).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'pasttrack_1980_cresswell_pumping_station_draycott_in_23228.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Cresswell Pumping Station, Draycott-in-the-Moors in Mill Meece / Cresswell (Staffs Potteries Waterworks) (1980, Staffordshire Past Track 23228).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'pasttrack_1966_mill_meece_pumping_session_32229.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Mill Meece Pumping Station (1966 Survey) in Mill Meece / Cresswell (Staffs Potteries Waterworks) (1966, Staffordshire Past Track 32229).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'pasttrack_1985_mill_meece_pumping_station_48004.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Mill Meece Pumping Station in Mill Meece / Cresswell (Staffs Potteries Waterworks) (c. 1985–1995, Staffordshire Past Track 48004).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'pasttrack_1985_steam_engines_mill_meece_pumping_stati_48005.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Steam engines, Mill Meece Pumping Station in Mill Meece / Cresswell (Staffs Potteries Waterworks) (c. 1985–1995, Staffordshire Past Track 48005).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'pasttrack_1992_weir_pump_mill_meece_pumping_station_17820.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Weir pump, Mill Meece Pumping Station in Mill Meece / Cresswell (Staffs Potteries Waterworks) (c. 1992, Staffordshire Past Track 17820).',
      whyItMatters:
        'Shows the historic steam pumping engines and pumping stations that supplied clean water across the Staffordshire Potteries.',
    },
    {
      file: 'flickr_2007_2422519161_stockton_brook.jpg',
      paragraphIndex: 0,
      whatItShows: 'Stockton Brook in Stockton Brook, Staffordshire (September 2007).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2008_51117629630_pumping_station.jpg',
      paragraphIndex: 1,
      whatItShows: 'Pumping station in Stoke-on-Trent, Staffordshire (August 2008).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2017_49522696952_mill_meece_pumping_station.jpg',
      paragraphIndex: 2,
      whatItShows: 'Mill Meece pumping station in Stoke-on-Trent, Staffordshire (March 2017).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2016_30594744584_stockton_brook_pumping_station_cal.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Stockton Brook Pumping Station, Caldon Canal in Stockton Brook, Staffordshire (November 2016).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2018_44211000571_victorian_stockton_brook_pumping_s.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Victorian Stockton Brook Pumping Station in Stockton Brook, Staffordshire (August 2018).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2013_8609335505_stockton_brook_pumping_station.jpg',
      paragraphIndex: 0,
      whatItShows: 'Stockton Brook pumping station in Stockton Brook, Staffordshire (April 2013).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
    {
      file: 'flickr_2026_55166798797_stockton_brook_waterworks_and_pump.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Stockton Brook Waterworks and Pumping Station in Stockton Brook, Staffordshire (March 2026).',
      whyItMatters:
        'Documents the Victorian pumping stations at Stockton Brook and Mill Meece that supplied clean water across the Potteries.',
    },
  ],
  'potters-lead-poisoning-and-silicosis': [
    {
      file: 'pasttrack_1964_bucknall_flint_mill_kilns_38986.jpg',
      paragraphIndex: 1,
      whatItShows:
        'October 1964 Bert Bentley photograph of calcining kilns at Bucknall Flint Mill on Ruxley Road.',
      whyItMatters:
        'Shows where raw flint was roasted and crushed into fine white silica dust for Potteries clay bodies—the exact airborne hazard behind potters’ silicosis.',
    },
    {
      file: 'commons_2007_preserved_bottle_kilns_hanley_staffordshire_geog.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Preserved brick pottery bottle kilns standing in Hanley, photographed in October 2007.',
      whyItMatters:
        'Reminds modern visitors of the Hanley kiln yards where generations of oven men, dippers, and placers fought for safer lead-free and dust-controlled workshops.',
    },
    {
      file: 'pasttrack_1910_dippers_at_work_15202.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Dippers at Work in Stoke-on-Trent (The Potteries) (c. 1910, Staffordshire Past Track 15202).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1920_dipping_ware_15197.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Dipping Ware in Stoke-on-Trent (The Potteries) (1920, Staffordshire Past Track 15197).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1930_dipping_ware_15198.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Dipping Ware in Stoke-on-Trent (The Potteries) (c. 1930–1939, Staffordshire Past Track 15198).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1890_dipping_ware_15199.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Dipping Ware in Stoke-on-Trent (The Potteries) (c. 1890–1899, Staffordshire Past Track 15199).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1950_dipping_ware_in_a_pottery_factory_15196.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Dipping ware in a pottery factory in Stoke-on-Trent (The Potteries) (c. 1950–1959, Staffordshire Past Track 15196).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1920_dipping_15200.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Dipping in Stoke-on-Trent (The Potteries) (1920, Staffordshire Past Track 15200).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1930_dipping_15201.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Dipping in Stoke-on-Trent (The Potteries) (c. 1930–1939, Staffordshire Past Track 15201).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'pasttrack_1960_dipping_ware_spode_stoke_on_trent_15195.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Dipping Ware, Spode, Stoke-on-Trent in Stoke-on-Trent (The Potteries) (1960, Staffordshire Past Track 15195).',
      whyItMatters:
        'Shows workers inside Potteries dipping houses handling liquid lead glaze—the exact workplace hazard that drove factory health reforms.',
    },
    {
      file: 'europeana_b4c_34_gums_and_tongue_from_a_case_of_lea.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A nineteenth-century medical illustration showing the characteristic dark gum line caused by chronic lead poisoning.',
      whyItMatters:
        'Illustrates the unmistakable physical symptom that doctors and factory inspectors looked for among Potteries glaze dippers exposed to raw lead.',
    },
  ],
  'berry-hill-colliery-and-brickworks': [
    {
      file: 'pasttrack_1963_bucknall_station_south_38374.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A September 1963 view looking south from Bucknall and Northwood Station toward the Berry Hill spoil tip.',
      whyItMatters:
        'Captures the towering colliery spoil horizon rising just south of Bucknall at the close of deep mining at Berry Hill.',
    },
    {
      file: 'commons_2015_berryhill_pithead_wheels_4769094.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The colliery pithead wheels monument standing on the reclaimed slopes of Berryhill Fields in December 2015.',
      whyItMatters:
        'Marks the former colliery and brickworks landscape where deep shafts once worked coal and fireclay beneath Botteslow and Fenton.',
    },
    {
      file: 'flickr_2011_6185025567_henry_warrington_stoke_on_trent.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Henry Warrington, Stoke On Trent in Berry Hill, Stoke-on-Trent (September 2011).',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
    {
      file: 'flickr_2009_6812749591_henry_warrington_and_son.jpg',
      paragraphIndex: 1,
      whatItShows: 'Henry Warrington & Son in Berry Hill, Stoke-on-Trent (September 2009).',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
    {
      file: 'flickr_1982_4680453584_patera_building_1982_prototype_01.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The 1982 Patera prototype building erected on the former Berry Hill industrial site.',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
    {
      file: 'flickr_2018_44279319512_h_warrington_and_son_stoke_on_tren.jpg',
      paragraphIndex: 3,
      whatItShows:
        'H Warrington & Son Stoke on Trent - Found Blackburn, Lancs. 2018 in Berry Hill, Stoke-on-Trent (August 2018).',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
    {
      file: 'flickr_2017_39213707334_h_warrington_stoke_on_trent_found.jpg',
      paragraphIndex: 4,
      whatItShows:
        'H Warrington Stoke on Trent - Found Southwick, Northants. 2017 in Berry Hill, Stoke-on-Trent (November 2017).',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
    {
      file: 'geograph_2016_berry_hill_fields_5190902.jpg',
      paragraphIndex: 0,
      whatItShows: 'Berry Hill Fields in Berry Hill, Stoke-on-Trent (November 2016).',
      whyItMatters:
        'Captures the bricks, pits, and open fields left behind by Berry Hill colliery and Henry Warrington’s brickworks.',
    },
  ],
  'milton-fenton-manor-branch-railways': [
    {
      file: 'pasttrack_1963_looking_south_from_fenton_manor_station_fe_39859.jpg',
      paragraphIndex: 0,
      whatItShows:
        'April 1963 Bert Bentley photograph looking south along the tracks from Fenton Manor Station on the Biddulph Valley and Leek branch line.',
      whyItMatters:
        'Shows the southern gateway station inspected by the Board of Trade in 1889 that linked Fenton, Bucknall, and Milton.',
    },
    {
      file: 'pasttrack_1963_hanley_station_38311.jpg',
      paragraphIndex: 1,
      whatItShows:
        'May 1963 view along the platforms, canopies, and trackbed of Hanley Station on the Potteries Loop Line.',
      whyItMatters:
        'Captures the heart of the 1865 Potteries Loop Line shortly before passenger trains ended and the city bought the trackbed.',
    },
    {
      file: 'pasttrack_1964_level_crossing_on_the_birches_head_road_st_33169.jpg',
      paragraphIndex: 2,
      whatItShows:
        'June 1964 Bert Bentley view of the railway level crossing across Birches Head Road near Hanley and Northwood.',
      whyItMatters:
        'Illustrates how closely branch-line trains intersected busy residential streets along the corridor.',
    },
    {
      file: 'flickr_29126218976.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1975 photograph by David Hancox of the North Staffordshire Railway signal box at Milton Junction.',
      whyItMatters:
        'Documents the junction where the Biddulph Valley line split from the Leek branch toward Endon and Wall Grange.',
    },
    {
      file: 'pasttrack_north_staffordshire_lines_timetable_48786.jpg',
      paragraphIndex: 4,
      whatItShows:
        'North Staffordshire Lines passenger railway timetable valid from 9 September 1963 to 14 June 1964.',
      whyItMatters:
        'Shows the final Beeching-era passenger timetable just as MPs debated branch closures and main-line upgrades in 1964.',
    },
    {
      file: 'commons_2018_former_milton_station_building.jpg',
      paragraphIndex: 4,
      whatItShows:
        'June 2018 photograph of the surviving brick former North Staffordshire Railway station building at Milton.',
      whyItMatters:
        'Shows how the Victorian station house still stands beside the old Leek branch trackbed decades after passenger trains ended.',
    },
    {
      file: 'flickr_1976_26283610392_milton_junction_signal_box_stoke_on_tren.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Milton Junction Signal Box beside the Biddulph Valley and Stoke-to-Leekbrook lines in April 1976.',
      whyItMatters:
        'Shows the surviving North Staffordshire Railway signalling hub that controlled freight and branch traffic north of Bucknall.',
    },
    {
      file: 'flickr_1976_27425956632_british_rail_25247_at_milton_junction_st.jpg',
      paragraphIndex: 2,
      whatItShows:
        'British Rail Class 25 locomotive 25247 working through Milton Junction in April 1976.',
      whyItMatters:
        'Captures post-steam diesel haulage keeping the Milton branch tracks alive two decades after passenger trains stopped.',
    },
    {
      file: 'flickr_1976_26385983625_milton_junction_stoke_on_trent.jpg',
      paragraphIndex: 3,
      whatItShows: 'Trackside view across Milton Junction in Stoke-on-Trent during April 1976.',
      whyItMatters:
        'Illustrates the junction layout where branch tracks split toward the Biddulph Valley and the Churnet line.',
    },
    {
      file: 'flickr_1981_44119249704_leek_brook_junction.jpg',
      paragraphIndex: 0,
      whatItShows: 'Leek Brook Junction in Milton, Stoke-on-Trent (1981).',
      whyItMatters:
        'Traces the branch railway junctions and tree-lined trackbeds that carried coal and pottery past Milton and Leek Brook.',
    },
    {
      file: 'geograph_2019_cruising_on_the_caldon_canal_near_6372099.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Cruising on The Caldon Canal near Stoke-on-Trent in Stockton Brook, Staffordshire (September 2019).',
      whyItMatters:
        'Traces the branch railway junctions and tree-lined trackbeds that carried coal and pottery past Milton and Leek Brook.',
    },
    {
      file: 'geograph_2019_canal_maintenance_north_east_of_st_6372172.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Canal maintenance north-east of Stoke-on-Trent in Stockton Brook, Staffordshire (September 2019).',
      whyItMatters:
        'Traces the branch railway junctions and tree-lined trackbeds that carried coal and pottery past Milton and Leek Brook.',
    },
    {
      file: 'commons_2011_disused_railway_near_milton_stoke_2488107.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Disused railway near Milton, Stoke-on-Trent in Milton, Stoke-on-Trent (May 2011).',
      whyItMatters:
        'Traces the branch railway junctions and tree-lined trackbeds that carried coal and pottery past Milton and Leek Brook.',
    },
    {
      file: 'commons_2011_disused_railway_track_bed_near_mil_2488503.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Disused railway track bed near Milton, Stoke-on-Trent in Milton, Stoke-on-Trent (May 2011).',
      whyItMatters:
        'Traces the branch railway junctions and tree-lined trackbeds that carried coal and pottery past Milton and Leek Brook.',
    },
    {
      file: 'crt_b4c_29_bwwn_22_24_railway_rate_newton_abbot_to.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1937 freight-rate sheet comparing railway charges for carrying china clay from Newton Abbot in Devon to the Potteries.',
      whyItMatters:
        'Shows how tightly North Staffordshire branch lines and local canal wharves competed to deliver raw china clay into Hanley, Milton, and Fenton.',
    },
  ],
  'street-rails-to-motor-buses-pet-pmt': [
    {
      file: 'crt_1905_d4099_2_cauldon_bridge_raising_section.png',
      paragraphIndex: 0,
      whatItShows:
        '29 September 1905 County Borough of Hanley engineering section drawing showing Cauldon Bridge raised with tram rails from Chatham Street to Cemetery Road.',
      whyItMatters:
        'Documents the exact street-level engineering that carried Potteries Electric Traction rails out of Hanley toward Bucknall.',
    },
    {
      file: 'crt_1900_d4099_1_cauldon_bridge_cross_section.jpg',
      paragraphIndex: 1,
      whatItShows:
        'c.1900 Canal & River Trust engineering cross-section drawing of Cauldon Bridge over the Caldon Canal.',
      whyItMatters:
        'Shows the masonry canal arch before Hanley Corporation raised the deck in 1905 to carry electric tram rails.',
    },
    {
      file: 'commons_2015_leek_road_joiners_square_4520527.jpg',
      paragraphIndex: 4,
      whatItShows: 'June 2015 photograph looking along Leek Road toward Joiners Square and Hanley.',
      whyItMatters:
        'Shows the modern road corridor where electric tram rails once ran before PMT buses took over in 1928.',
    },
    {
      file: 'pasttrack_1880_horse_drawn_tram_hanley_or_burslem_7078.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Horse Drawn Tram, Hanley or Burslem in Hanley (1880, Staffordshire Past Track 7078).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1867_horse_tram_in_hope_street_hanley_32694.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Horse tram in Hope Street, Hanley in Hanley (c. 1867–1870, Staffordshire Past Track 32694).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1959_pmt_bus_burslem_38419.jpg',
      paragraphIndex: 2,
      whatItShows: 'PMT Bus, Burslem in Burslem (1959, Staffordshire Past Track 38419).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1936_potteries_motor_traction_co_ltd_butler_11625.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Potteries Motor Traction Co. Ltd., Butler Street, Stoke-on-Trent in Hanley (10 March 1936, Staffordshire Past Track 11625).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1920_the_strand_longton_6884.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Strand, Longton in Longton (c. 1920–1921, Staffordshire Past Track 6884).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1963_pmt_garage_in_clough_street_hanley_38445.jpg',
      paragraphIndex: 0,
      whatItShows:
        'PMT Garage in Clough Street, Hanley in Hanley (September 1963, Staffordshire Past Track 38445).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1964_pmt_depot_scotia_road_burslem_35484.jpg',
      paragraphIndex: 1,
      whatItShows:
        'PMT depot, Scotia Road, Burslem in Burslem (February 1964, Staffordshire Past Track 35484).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'pasttrack_1963_potteries_motor_traction_company_pmt_d_32692.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Potteries Motor Traction Company (PMT) depot, Clough Street, Hanley in Hanley (September 1963, Staffordshire Past Track 32692).',
      whyItMatters:
        'Traces the shift from Victorian horse-drawn street trams to Potteries Motor Traction (PMT) garages and buses across Hanley, Burslem, and Longton.',
    },
    {
      file: 'flickr_1959_50771528192_775_775_evt_potteries.jpg',
      paragraphIndex: 0,
      whatItShows: 'Potteries Motor Traction bus 775 EVT in service in Hanley in 1959.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1969_49120998671_potteries_motor_traction_s5626_wjo.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Potteries Motor Traction . S5626 WJO744 . Hanley Bus Station , Staffordshire in Hanley, Stoke-on-Trent (August 1969).',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1928_4603814891_potteries_electric_traction.jpg',
      paragraphIndex: 2,
      whatItShows: 'Potteries Electric Traction in Stoke-on-Trent, Staffordshire (1928).',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_2024_53716175900_red_lion.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The former Red Lion pub—originally opposite the PET tram depot in Stoke-on-Trent and later rebuilt brick-by-brick at Crich.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1960_51370266533_potteries_motor_traction_stoke_on.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A c. 1960 Potteries Motor Traction printed advert promoting local bus services in Stoke-on-Trent.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1970_34276358083_242a19.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1958-built Potteries Motor Traction Leyland Atlantean double-decker photographed in the 1970s.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1987_55622366807_455_d455_ere_pmt.jpg',
      paragraphIndex: 1,
      whatItShows: 'Potteries Motor Traction bus D455 ERE operating in Hanley in 1987.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1968_5354235040_stoke_glebe_street_1968.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Glebe Street in Stoke-on-Trent in 1968, showing everyday street traffic and buses.',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
    {
      file: 'flickr_1961_52178042275_last_man_out.jpg',
      paragraphIndex: 3,
      whatItShows: 'A 1961 view of late-shift bus operations in Stoke-on-Trent ("Last man out").',
      whyItMatters:
        'Captures Potteries Electric Traction trams, PMT motor buses, and crew landmarks from 1928 through the 1980s.',
    },
  ],
  'corridor-catholic-missions-and-parishes': [
    {
      file: 'pasttrack_1860_christ_church_cobridge_30217.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1860 view of Christ Church, Cobridge, fifteen years after its 1845 chapelry district stretched across Sneyd Green and Abbey Hulton.',
      whyItMatters:
        'Shows the early Victorian Anglican parish hub that later shared boundary changes with Northwood and Burslem.',
    },
    {
      file: 'pasttrack_1963_sacred_heart_church_jasper_street_ha_38331.jpg',
      paragraphIndex: 1,
      whatItShows:
        'October 1963 photograph of Sacred Heart Roman Catholic Church on Jasper Street, Hanley.',
      whyItMatters:
        'Documents the permanent church that replaced the old Foundry Lane chapel school in October 1891.',
    },
    {
      file: 'pasttrack_1963_st_michaels_anglican_mission_church_buckna_38314.jpg',
      paragraphIndex: 2,
      whatItShows:
        'September 1963 Bert Bentley view of St Michael’s Anglican Mission Church on Bucknall Old Road, Hanley.',
      whyItMatters:
        'Captures the brick corridor mission whose marriage registration finally closed in June 2024.',
    },
    {
      file: 'pasttrack_st_margaret_s_mission_church_victori_38754.jpg',
      paragraphIndex: 2,
      whatItShows:
        'December 1962 photograph of St Margaret’s Mission Church on Victoria Road, Fenton Low.',
      whyItMatters:
        'Illustrates how small mission churches served terraced industrial streets between Hanley and Fenton.',
    },
    {
      file: 'potteries_1963_1964_abbey_lane_rc_junior_school.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1963–1964 view of the Roman Catholic Junior School on Abbey Lane beside Our Lady and St Benedict.',
      whyItMatters:
        'Shows the parish classroom life linked to the corridor schools recorded in Parliamentary education returns.',
    },
    {
      file: 'commons_2006_st_benedict_abbey_hulton_197901.jpg',
      paragraphIndex: 4,
      whatItShows:
        'July 2006 photograph of Our Lady and St Benedict Roman Catholic Church in Abbey Hulton.',
      whyItMatters:
        'Shows how the 1938 Abbey Hulton parish church still anchors the neighbourhood decades after 1960s views.',
    },
    {
      file: 'commons_2012_sacred_heart_church_hanley_3006990.jpg',
      paragraphIndex: 4,
      whatItShows: 'June 2012 view of Sacred Heart Roman Catholic Church in Hanley.',
      whyItMatters:
        'Pairs with the 1963 street view to show the enduring Victorian Catholic landmark serving Hanley.',
    },
  ],
  'corridor-breweries-bakeries-and-markets': [
    {
      file: 'potteries_1904_abbey_hulton_corn_mill.jpg',
      paragraphIndex: 0,
      whatItShows:
        '1904 photograph of Abbey Hulton Corn Mill along the northern edge of the Bucknall corridor.',
      whyItMatters:
        'Anchors the grain-milling end of local bread supply before flour reached nearby village and town bakehouses.',
    },
    {
      file: 'pasttrack_caudwell_s_bakery_college_road_shelt_35804.jpg',
      paragraphIndex: 1,
      whatItShows: 'September 1963 photograph of Caudwell’s Bakery on College Road, Shelton.',
      whyItMatters:
        'Shows the kind of independent neighbourhood bakery contrasted with industrial plant bakeries in 1954 Commons debates.',
    },
    {
      file: 'pasttrack_1964_bakery_maunders_road_milton_stoke_on_trent_33179.jpg',
      paragraphIndex: 2,
      whatItShows:
        'June 1964 Bert Bentley photograph of the neighbourhood bakery on Maunders Road, Milton.',
      whyItMatters:
        'Documents everyday village baking on the same Milton street later covered by 1968–1970 bridge weight orders.',
    },
    {
      file: 'pasttrack_1985_butchers_shop_near_lichfield_street_hanley_33632.jpg',
      paragraphIndex: 3,
      whatItShows: '1985 view of a traditional butcher’s shop near Lichfield Street in Hanley.',
      whyItMatters:
        'Shows the retail counter at the end of the meat-inspection chain running from Hanley’s Public Abattoir.',
    },
    {
      file: 'commons_2015_corner_shop_werrington_road_4578290.jpg',
      paragraphIndex: 4,
      whatItShows:
        'June 2015 photograph of a corner shop frontage on Werrington Road in Bucknall village.',
      whyItMatters:
        'Connects historic Bucknall provision rounds to the surviving village streetscape today.',
    },
    {
      file: 'potteries_photo_wk_2010_sids_bott_sid.jpg',
      paragraphIndex: 4,
      whatItShows:
        '2010 photograph of the Botteslow Arms public house and Sid’s Shop on the Leek Road corridor.',
      whyItMatters:
        'Captures the lasting everyday pairing of local pub and corner provision shop along Leek Road.',
    },
  ],
  'corridor-hartshill-infirmary-and-workhouse': [
    {
      file: 'pasttrack_1819_north_staffordshire_infirmary_etruri_8076.jpg',
      paragraphIndex: 0,
      whatItShows:
        '1819 line engraving of the original North Staffordshire Infirmary at Etruria, launched by public subscription in 1815.',
      whyItMatters:
        'Shows the crowded early building that pushed local trustees to buy higher ground at Hartshill in the 1860s.',
    },
    {
      file: 'bfa_1927_epw020009_the_north_staffordshir.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1927 aerial view looking across the North Staffordshire Royal Infirmary from the south-west, two years after it won its Royal title.',
      whyItMatters:
        'Reveals the pavilion wards and expanding extensions paid for by generations of workers’ weekly pennies.',
    },
    {
      file: 'bfa_1927_epw020014_the_north_staffordshir.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1927 aerial photograph of the full Hartshill Royal Infirmary grounds and ward blocks.',
      whyItMatters:
        'Captures the voluntary hospital at its interwar peak before the post-war transition to the National Health Service.',
    },
    {
      file: 'bfa_1927_epw020067_public_assistance_inst.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1927 aerial view of the London Road Public Assistance Institution, formerly Spittals Workhouse and later City General Hospital.',
      whyItMatters:
        'Documents the vast Poor Law complex just as civic reforms began turning workhouse wards into a public hospital.',
    },
    {
      file: 'commons_2025_aerial_view_of_royal_stoke_univers.jpg',
      paragraphIndex: 4,
      whatItShows:
        'January 2025 aerial view of Royal Stoke University Hospital on the combined Hartshill Infirmary and City General footprint.',
      whyItMatters:
        'Shows how the nineteenth-century voluntary infirmary and former Poor Law institution merged into one modern NHS acute campus.',
    },
  ],
  'corridor-brickworks-and-marl-holes': [
    {
      file: 'pasttrack_marl_hole_and_coal_tip_berry_hill_st_10477.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Edwardian view (1900–1910) of a deep marl hole and neighbouring coal tip at Berry Hill.',
      whyItMatters:
        'Shows how Etruria clay extraction and coal mining worked side by side on the edge of the corridor.',
    },
    {
      file: 'pasttrack_coal_tip_and_marl_hole_berry_hill_st_11242.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Early twentieth-century photograph of the coal tip and terraced clay pit at Berry Hill.',
      whyItMatters:
        'Captures the sheer depth of the open-cast excavations that supplied bricks and saggers for the Six Towns.',
    },
    {
      file: 'pasttrack_1963_fenton_manor_marlpit_fenton_38992.jpg',
      paragraphIndex: 2,
      whatItShows:
        'May 1963 Bert Bentley photograph of the Fenton Manor marlpit alongside the railway corridor.',
      whyItMatters:
        'Documents one of the steepest surviving clay excavations right along the Fenton Manor borehole belt.',
    },
    {
      file: 'pasttrack_slater_s_brickworks_and_sanitary_war_39160.jpg',
      paragraphIndex: 2,
      whatItShows:
        'May 1963 view of Slater’s Brickworks and Sanitary Ware works in Stoke-on-Trent.',
      whyItMatters:
        'Shows the brick kilns and heavy clayware yards that turned local mudstone into pipes, bricks, and tiles.',
    },
    {
      file: 'pasttrack_1963_fireclay_pit_off_waterloo_road_cobridge_35730.jpg',
      paragraphIndex: 3,
      whatItShows:
        'October 1963 Bert Bentley photograph of the fireclay pit off Waterloo Road in Cobridge.',
      whyItMatters:
        'Illustrates the steep-walled craters that Stoke MPs warned Parliament left children with almost no playing fields.',
    },
    {
      file: 'pasttrack_1963_cobridge_brick_marl_company_sneyd_bu_35529.jpg',
      paragraphIndex: 4,
      whatItShows:
        'November 1963 photograph of the Cobridge Brick and Marl Company works at Sneyd, Burslem.',
      whyItMatters:
        'Captures a working brick and marl site on the northern corridor just years before city-wide land reclamation began.',
    },
    {
      file: 'geograph_2006_footpath_berryhill_fields_345823.jpg',
      paragraphIndex: 4,
      whatItShows:
        'January 2006 footpath view across the reclaimed green landscape of Berryhill Fields.',
      whyItMatters:
        'Shows the post-reclamation green space that replaced the deep clay pits and brickworks tips along the corridor ridge.',
    },
  ],
  'corridor-sewage-destructor-baths': [
    {
      file: 'commons_2024_caldon_canal_northwood_7769322.jpg',
      paragraphIndex: 1,
      whatItShows:
        'May 2024 view of the Caldon Canal channel and towpath beside Cromer Road in Northwood.',
      whyItMatters:
        'Grounds the exact canal-side corridor where Hanley built its municipal refuse destructor after condemning the Tinkersclough tips.',
    },
    {
      file: 'bfa_1935_epw047618_flint_mill_and_refuse.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1935 aerial photograph of a Potteries flint mill and municipal refuse destructor off Federation Road, Burslem.',
      whyItMatters:
        'Illustrates the chimneyed destructor architecture that Six Towns councils adopted to burn town refuse cleanly.',
    },
    {
      file: 'bfa_1935_epw047619_flint_mill_and_refuse.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Second 1935 aerial angle across the Federation Road flint mill and refuse destructor complex.',
      whyItMatters:
        'Shows how municipal refuse destructors sat tightly woven into working industrial yards across the Potteries.',
    },
    {
      file: 'flickr_50157675748.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1970s photograph of Hanley Sewage Works along Leek Road, where Dr George Reid’s pioneering biological filters opened in 1905.',
      whyItMatters:
        'Documents the Leek Road treatment works that served as a national model for bacterial sewage purification.',
    },
    {
      file: 'commons_2011_caldon_canal_northwood_2483503.jpg',
      paragraphIndex: 4,
      whatItShows: 'May 2011 view of the Caldon Canal at Northwood approaching Cromer Road Bridge.',
      whyItMatters:
        'Shows how modern blue-green waterways run past the historic sanitary engineering corridor today.',
    },
  ],
  'corridor-cinemas-dance-halls': [
    {
      file: 'pasttrack_1920_charabanc_outside_wellington_road_garage_h_21440.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1920 photograph of an open-top charabanc parked outside Wellington Road Garage in Hanley.',
      whyItMatters:
        'Captures the early motor-coach outings that expanded working-class weekend leisure alongside the new picture houses.',
    },
    {
      file: 'pasttrack_undated_resource_details_52626.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1924 group photograph of Mossfield Colliery workers on a charabanc outing to the British Empire Exhibition in London.',
      whyItMatters:
        'Shows corridor miners enjoying organised collective days out during the interwar leisure boom.',
    },
    {
      file: 'pasttrack_the_royal_cinema_manor_street_fenton_39742.jpg',
      paragraphIndex: 1,
      whatItShows:
        'April 1963 Bert Bentley photograph of The Royal Cinema on Manor Street, Fenton.',
      whyItMatters:
        'Documents a classic neighbourhood picture palace serving the southern end of the corridor.',
    },
    {
      file: 'pasttrack_1952_dance_troops_at_victoria_hall_hanl_24871.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Early 1950s photograph of dance troupes performing inside Victoria Hall, Hanley.',
      whyItMatters:
        'Captures the vibrant post-war ballroom and stage culture that packed Hanley’s flagship civic hall.',
    },
    {
      file: 'pasttrack_1953_audience_at_the_victoria_hall_hanl_47732.jpg',
      paragraphIndex: 3,
      whatItShows:
        'October 1953 photograph of a full audience gathered inside Victoria Hall, Hanley.',
      whyItMatters:
        'Shows the sheer scale of post-war community nights out before television reshaped evening habits.',
    },
    {
      file: 'pasttrack_1964_queen_s_cinema_palace_jupiter_street_35409.jpg',
      paragraphIndex: 4,
      whatItShows:
        'May 1964 Bert Bentley photograph of Queen’s Cinema Palace on Jupiter Street, Smallthorne.',
      whyItMatters:
        'Preserves a local neighbourhood cinema shortly after Smallthorne Picture Palace Limited was struck off in 1963.',
    },
    {
      file: 'commons_2024_aerial_view_of_hanley_town_hall.jpg',
      paragraphIndex: 4,
      whatItShows:
        'September 2024 aerial view of Hanley Town Hall beside the Victoria Hall and Hanley Cultural Quarter.',
      whyItMatters:
        'Shows how the surviving civic quarter around Victoria Hall anchors modern Hanley long after the corridor’s neighbourhood picture houses closed.',
    },
  ],
};

/**
 * Filters candidate comparison pair IDs down to ONLY those strictly verified
 * as exact-same-place comparisons for the given Story.
 */
export function filterSamePlaceComparisonIdsForStory(
  storyId: string,
  candidatePairIds: readonly string[]
): readonly string[] {
  const audited = STORY_SAME_PLACE_COMPARISONS[storyId];
  if (!audited || audited.length === 0) return [];
  const candidateSet = new Set(candidatePairIds);
  return audited.map((entry) => entry.pairId).filter((pairId) => candidateSet.has(pairId));
}

/**
 * Returns the plain-English "what you're looking at" and "why it changed"
 * explanation for an audited Story Then & Now pair.
 */
export function getSamePlaceComparisonExplanation(
  storyId: string,
  pairId: string | null
): { whatYouAreLookingAt: string; whyItChanged: string } | null {
  if (!pairId) return null;
  const audited = STORY_SAME_PLACE_COMPARISONS[storyId];
  if (!audited) return null;
  const match = audited.find((entry) => entry.pairId === pairId);
  if (!match) return null;
  return {
    whatYouAreLookingAt: match.whatYouAreLookingAt,
    whyItChanged: match.whyItChanged,
  };
}

/**
 * Returns the curated inline Story photos pinned to narrative paragraphs.
 */
export function getInlinePhotosForStory(storyId: string): readonly StoryInlinePhotoCue[] {
  return STORY_INLINE_PHOTOS[storyId] ?? [];
}

/**
 * Builds a concise, story-specific explanation of why a historic map era
 * and the spotlighted pin matter when jumping from a Story to the Map.
 */
export function getStoryMapSpotlightContext(
  story: {
    id: string;
    title: string;
    era: string;
    spotToday: string;
    landmark: { title: string; shortTitle: string };
  },
  storyMapLayer: StoryMapLayerSelection
): StoryMapSpotlightContext {
  const eraDescriptionsByLayerId: Record<string, string> = {
    'bl-osd-346-stoke-1836': `The ${storyMapLayer.eraTitle} preserves the early-nineteenth-century turnpike road, Caldon Canal, and pre-railway fields around ${story.landmark.shortTitle}.`,
    'bl-osd-347-cheadle-1837': `The ${storyMapLayer.eraTitle} captures eastern Bucknall, Abbey Hulton, and the rural moorland fringe in 1837 before colliery railways crossed the valley.`,
    'tithe-bucknall-bagnall-1845': `The ${storyMapLayer.eraTitle} records mid-nineteenth-century Bucknall and Bagnall field enclosures, farmsteads, and lanes around ${story.landmark.shortTitle}.`,
    'ivy-house-bucknall-1848': `The ${storyMapLayer.eraTitle} maps the 1848 Ivy House, Bucknall, and Caldon Canal corridor just before Victorian railway and housing expansion.`,
    'tithe-botteslow-1849': `The ${storyMapLayer.eraTitle} traces Botteslow’s river meadows, canal wharves, and lower Leek Road plots in 1849.`,
    'nls-6inch-1st': `The ${storyMapLayer.eraTitle} captures the Leek Road corridor during the high Victorian boom, while railways, collieries, potbanks, and canals were at full strength.`,
    'os-milton-caldon-1890': `The ${storyMapLayer.eraTitle} details Milton’s Caldon Canal wharf, Biddulph Valley railway junction, and surrounding village lanes in 1890.`,
    'crt-caldon-strip-1890': `The ${storyMapLayer.eraTitle} traces the Caldon Canal locks, wharves, bridges, and adjoining pottery works from Shelton through Bucknall to Milton.`,
    'hanley-park-plans-1897': `The ${storyMapLayer.eraTitle} shows Thomas Mawson’s late-Victorian landscape design for Hanley Park, its lake, pavilion, and Caldon Canal frontage.`,
    'ash-hall-os-1899': `The ${storyMapLayer.eraTitle} maps Ash Hall, its wooded parkland, and Werrington Road in 1899 before suburban housing reached Ash Bank.`,
    'nls-6inch': `The ${storyMapLayer.eraTitle} shows the corridor around ${story.landmark.shortTitle} as turn-of-the-century brick streets, collieries, and civic landmarks took shape.`,
    'nls-25inch': `The ${storyMapLayer.eraTitle} zooms in to individual terraces, potbank kilns, sidings, and canal bridges around ${story.landmark.shortTitle} at the turn of the century.`,
    'nls-1inch': `The ${storyMapLayer.eraTitle} frames ${story.landmark.shortTitle} within the wider Potteries coalfield, railways, and turnpike network around 1900.`,
    'nls-1inch-revised-colour': `The ${storyMapLayer.eraTitle} highlights the hills, valleys, railways, and roads linking ${story.landmark.shortTitle} to Hanley and the Staffordshire Moorlands.`,
    'nls-bartholomew-halfinch': `The ${storyMapLayer.eraTitle} sets ${story.landmark.shortTitle} against Edwardian contours, main roads, and rail corridors across North Staffordshire.`,
    'crt-cauldon-bridge-1900': `The ${storyMapLayer.eraTitle} preserves the canal engineer’s cross-section of Cauldon Bridge where Leek Road crossed the Caldon Canal.`,
    'bucknall-hospital-1902': `The ${storyMapLayer.eraTitle} lays out the detached brick pavilion wards and hillside grounds of Bucknall Infectious Diseases Hospital off Eaves Lane in 1902.`,
    'bgs-1906-sheet123-solid': `The ${storyMapLayer.eraTitle} maps the deep Coal Measures, sandstone ridges, and geological faults underlying ${story.landmark.shortTitle}.`,
    'nls-bgs-sheet123': `The ${storyMapLayer.eraTitle} reveals the coal seams, marl beds, and fault lines that drove mining and brickmaking around ${story.landmark.shortTitle}.`,
    'nls-popular-1919': `The ${storyMapLayer.eraTitle} records the interwar road, rail, and canal network around ${story.landmark.shortTitle}.`,
    'bgs-1924-sheet123-drift': `The ${storyMapLayer.eraTitle} charts the glacial clay, valley alluvium, and superficial deposits blanketing the bedrock around ${story.landmark.shortTitle}.`,
    'crt-fowler-caldon-1932': `The ${storyMapLayer.eraTitle} records the 1932 canal survey of bridges, towpaths, and waterside works along the Caldon Canal.`,
    'nls-land-use-1930s': `The ${storyMapLayer.eraTitle} maps working land use, factories, and open fields across the valley during the 1930s.`,
    'ash-hall-os-1937': `The ${storyMapLayer.eraTitle} captures Ash Hall and Werrington Road in 1937 shortly before the estate became a wartime psychiatric hospital.`,
    'nls-newpopular-1945': `The ${storyMapLayer.eraTitle} freezes the wartime and immediate post-war landscape around ${story.landmark.shortTitle}.`,
    'nls-25k': `The ${storyMapLayer.eraTitle} traces footpaths, railway branches, estates, and industrial plots around ${story.landmark.shortTitle} at mid-century.`,
    'nls-natgrid-1250': `The ${storyMapLayer.eraTitle} shows post-war house plots, yards, and street frontages along the corridor around ${story.landmark.shortTitle} in fine detail.`,
    'nls-natgrid-10k': `The ${storyMapLayer.eraTitle} shows the corridor just before 1960s railway closures, slum clearances, and post-war redevelopment reshaped it.`,
    'bgs-1961-sj84ne': `The ${storyMapLayer.eraTitle} pairs detailed 1961 solid and drift geology sheets across Hanley, Bucknall, and Abbey Hulton.`,
    'os-natgrid-abbey-hulton-1967': `The ${storyMapLayer.eraTitle} records post-war Abbey Hulton, Leek Road, and the Hulton Abbey estate layout in 1967.`,
    'bgs-1975-sj84ne': `The ${storyMapLayer.eraTitle} documents the 1975 geological survey of bedrock, coal outcrops, and drift cover across Hanley and Bucknall.`,
    'bgs-1979-sj94nw': `The ${storyMapLayer.eraTitle} maps the eastern Bucknall, Werrington, and Ash Bank geology in 1979.`,
    'bgs-1991-sj84ne': `The ${storyMapLayer.eraTitle} updates the geological record of worked coal seams, made ground, and bedrock across Hanley and Bucknall in 1991.`,
  };

  const eraDescriptions: Record<string, string> = {
    '1836': eraDescriptionsByLayerId['bl-osd-346-stoke-1836'],
    '1837': eraDescriptionsByLayerId['bl-osd-347-cheadle-1837'],
    '1845': eraDescriptionsByLayerId['tithe-bucknall-bagnall-1845'],
    '1848': eraDescriptionsByLayerId['ivy-house-bucknall-1848'],
    '1849': eraDescriptionsByLayerId['tithe-botteslow-1849'],
    '1880s': eraDescriptionsByLayerId['nls-6inch-1st'],
    '1890': eraDescriptionsByLayerId['os-milton-caldon-1890'],
    '1897': eraDescriptionsByLayerId['hanley-park-plans-1897'],
    '1900': eraDescriptionsByLayerId['nls-6inch'],
    '1902': eraDescriptionsByLayerId['bucknall-hospital-1902'],
    '1920s': eraDescriptionsByLayerId['nls-popular-1919'],
    '1930s': eraDescriptionsByLayerId['nls-land-use-1930s'],
    '1945': eraDescriptionsByLayerId['nls-newpopular-1945'],
    '1950s': eraDescriptionsByLayerId['nls-natgrid-10k'],
    '1967': eraDescriptionsByLayerId['os-natgrid-abbey-hulton-1967'],
  };

  const eraWhy =
    eraDescriptionsByLayerId[storyMapLayer.layerId] ??
    eraDescriptions[storyMapLayer.yearLabel] ??
    `The ${storyMapLayer.eraTitle} matches this story’s era (${story.era}) around ${story.landmark.shortTitle}.`;

  const whereToLook = story.spotToday.trim()
    ? story.spotToday.trim()
    : `Look inside the glowing amber ring at ${story.landmark.title} and fade between the ${storyMapLayer.yearLabel} map and Today to see what changed.`;

  return { eraWhy, whereToLook };
}
