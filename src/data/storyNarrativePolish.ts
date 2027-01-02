export {
  getStoryMapSpotlightContext,
  type StoryMapSpotlightContext,
} from './storyMapSpotlightContext';

export interface StorySamePlaceComparison {
  readonly pairId: string;
  readonly whatYouAreLookingAt: string;
  readonly whyItChanged: string;
}

export interface StoryInlinePhotoCue {
  readonly file: string;
  readonly paragraphIndex: number;
  readonly whatItShows: string;
  readonly whyItMatters: string;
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
      pairId: 'trent-sanitary-works-1963-2005',
      whatYouAreLookingAt:
        'Johnson Brothers’ Trent Sanitary Works along the Hanley canal corridor—photographed in August 1963 and revisited at the surviving Johnson Brothers bottle kilns in July 2005.',
      whyItChanged:
        'Coal-fired bottle-oven ranges gave way to modernised brick factory blocks and later site clearance, leaving only preserved bottle kilns as landmarks of the sanitary-ware era.',
    },
  ],
  'ubberley-adderley-green-mineral-railway': [
    {
      pairId: 'adderley-green-colliery-greenway',
      whatYouAreLookingAt:
        'Adderley Green Colliery’s winding headgear and sidings in 1925 compared against the reclaimed greenway footpath beside Anchor Road in July 2014.',
      whyItChanged:
        'Once deep coal mining ended, the pithead towers, engine houses, and railway sidings were cleared and replaced by quiet tree-lined walking paths.',
    },
    {
      pairId: 'eaton-park-mineral-railway',
      whatYouAreLookingAt:
        'The single-track Adderley Green to Bucknall mineral railway in September 1964 compared against the surviving disused railway bridge at Eaton Park in May 2020.',
      whyItChanged:
        'After British Railways closed the mineral branch between 1964 and 1965, the tracks were lifted and the old cutting became a wooded corridor beneath the surviving stone bridge.',
    },
  ],
  'botteslow-manor-brook-house': [
    {
      pairId: 'brookhouse-lane-farmhouse-bucknall-pair',
      whatYouAreLookingAt:
        'William Blake’s early twentieth-century view of c.1636 Brook House in Bucknall compared with the tree-lined Brookhouse Lane approach a century later.',
      whyItChanged:
        'Even as surrounding fields gave way to twentieth-century housing along Werrington Road and Bentilee, the old lane and stone farmstead boundary survived on the edge of the village.',
    },
  ],
  'job-meigh-ash-hall-estate': [
    {
      pairId: 'ash-hall-bucknall-cassel-hospital',
      whatYouAreLookingAt:
        'Ash Hall on the hillside above Bucknall around 1900 compared with the Grade II listed stone mansion photographed in February 2007.',
      whyItChanged:
        'Built for pottery magnate Job Meigh in the 1840s and later requisitioned as the wartime Cassel Hospital, the country house was converted into a hotel and golf club while keeping its dressed-stone frontage.',
    },
  ],
  'milton-village-parish-and-cruck-house': [
    {
      pairId: 'st-philip-st-james-milton',
      whatYouAreLookingAt:
        'An Edwardian postcard of St Philip & St James Church at Milton Crossroads compared with the same 1848 stone parish church along Leek Road in 2015.',
      whyItChanged:
        'While Milton’s timber cruck cottage and village shops changed around the crossroads, the Victorian stone church and churchyard wall remained the visual anchor of the village.',
    },
  ],
  'abbey-hulton-interwar-estates-sutton-dwellings': [
    {
      pairId: 'greasley-road-eaves-lane',
      whatYouAreLookingAt:
        'Bert Bentley’s October 1964 photograph of Little Eaves Lane beside the Sutton Dwellings Trust estate compared with Eaves Lane and Greasley Road in July 2013.',
      whyItChanged:
        'The interwar council and Sutton Trust estates transformed open Abbey Hulton farmland into tree-lined residential avenues whose brick terraces still define the neighbourhood today.',
    },
  ],
  'foxley-lift-bridge-british-aluminium-milton': [
    {
      pairId: 'foxley-lift-bridge-caldon-canal',
      whatYouAreLookingAt:
        'A June 1962 Canal & River Trust view of the timber Foxley Lift Bridge No. 17 over the Caldon Canal compared with the restored Milton canal reach beside The Foxley in 2009.',
      whyItChanged:
        'Following the 1960s–1970s Caldon Canal restoration, the overgrown towpath and aging lift bridge were rebuilt for leisure narrowboats while industrial traffic shifted to road.',
    },
  ],
  'hanley-cemetery-and-victorian-parishes': [
    {
      pairId: 'hanley-municipal-cemetery-chapels',
      whatYouAreLookingAt:
        'A c.1982 survey photograph of the 1860 Shelton Cemetery chapel on Cemetery Road compared with the surviving Victorian Gothic stone chapels in January 2020.',
      whyItChanged:
        'While neighbouring potbanks and soot-blackened works have vanished, the 1860 municipal cemetery chapels and mature avenues survive as a quiet green pocket beside the canal.',
    },
  ],
  'corridor-sewage-destructor-baths': [
    {
      pairId: 'caldon-canal-cromer-road-northwood',
      whatYouAreLookingAt:
        'Bert Bentley’s October 1964 photograph of the Cromer Road Refuse Destructor Works beside the Caldon Canal compared with the leafy Cromer Road canal bridge in May 2011.',
      whyItChanged:
        'Once Stoke-on-Trent retired its Victorian coal-fired refuse destructor furnaces and chimneys, the canal bank was cleared and softened into a green towpath corridor.',
    },
  ],
  'staffordshire-potteries-waterworks': [
    {
      pairId: 'stockton-brook-waterworks-pumping-station',
      whatYouAreLookingAt:
        'Stockton Brook Waterworks beside the Caldon Canal in August 1965 compared with the surviving red-brick Victorian pumping station photographed in March 2026.',
      whyItChanged:
        'Although modern electric pumps and reservoirs took over from steam-driven beam engines, the ornate Victorian pumping house still stands beside the canal as a monument to the 1847 waterworks.',
    },
  ],
  'norton-in-the-moors-and-st-bartholomews': [
    {
      pairId: 'norton-st-bartholomews-church-1896-2022',
      whatYouAreLookingAt:
        'St Bartholomew’s parish church on the Norton-in-the-Moors ridge—captured in 1896 before its First World War chancel rebuild, and photographed again in April 2022.',
      whyItChanged:
        'Architect J. H. Beckett extended the stone chancel and south chapel during the First World War, while the surrounding moorland lanes matured into leafy parish grounds around the listed church.',
    },
  ],
  'etruria-hall-wedgwood-and-1930-pageant': [
    {
      pairId: 'etruria-hall-wedgwood-frontage',
      whatYouAreLookingAt:
        'Josiah Wedgwood’s hilltop Georgian mansion at Etruria Hall—shown in an early nineteenth-century engraving and again as the restored Grade II* listed frontage.',
      whyItChanged:
        'After steelworks and coal spoil scarred the valley below for over a century, the 1986 National Garden Festival reclamation restored Etruria Hall’s parkland setting and red-brick symmetry.',
    },
  ],
  'corridor-hartshill-infirmary-and-workhouse': [
    {
      pairId: 'hartshill-royal-infirmary-1960-2015',
      whatYouAreLookingAt:
        'The North Staffordshire Royal Infirmary on the Hartshill ridge—photographed in 1960–1961 during its post-war NHS peak and again in April 2015 as Corporate Services.',
      whyItChanged:
        'When acute hospital care consolidated onto the modern Royal Stoke site nearby, parts of the historic Hartshill pavilion campus closed or shifted to administrative and heritage use.',
    },
  ],
  'corridor-breweries-bakeries-and-markets': [
    {
      pairId: 'brewery-street-hanley-1963-2000',
      whatYouAreLookingAt:
        'Brewery Street in central Hanley—recorded by Bert Bentley in October 1963 amid old brick trade premises and revisited around 2000.',
      whyItChanged:
        'Post-war redevelopment and modern commercial blocks replaced many of the small Victorian brewery yards and cramped bakehouses that once lined Hanley’s side streets.',
    },
    {
      pairId: 'hanley-market-square-1934-2012',
      whatYouAreLookingAt:
        'Hanley Market Square at the heart of the Six Towns—photographed around 1934 with open market crowds and again as pedestrianised Upper Market Square in January 2012.',
      whyItChanged:
        'Motor traffic was cleared from the square in favour of wide stone paving, modern shopfronts, and indoor market halls, yet the civic meeting space still anchors Hanley trade.',
    },
  ],
  'lime-kiln-junction-road-safety': [
    {
      pairId: 'finney-gardens-corridor',
      whatYouAreLookingAt:
        'The A52 Werrington Road approach descending past Finney Gardens toward Lime Kiln lights—captured by Bert Bentley in October 1964 and again in June 2015.',
      whyItChanged:
        'Heavier commuter flows prompted road widening, clearer lane markings, and modern signal controls along the same Bucknall approach that residents warned about in the 1950s.',
    },
  ],
  'corridor-secondary-nursery-catholic-schools': [
    {
      pairId: 'st-benedict-abbey-hulton-1963-2006',
      whatYouAreLookingAt:
        'Our Lady and St Benedict Roman Catholic Church and parish school campus on Abbey Lane, Abbey Hulton—photographed in October 1963 and again in July 2006.',
      whyItChanged:
        'Built to serve the fast-growing interwar and post-war Abbey Hulton estates, the parish church and neighbouring school grounds matured into a settled brick neighbourhood landmark.',
    },
  ],
  'potteries-unrest-1842-and-clean-air': [
    {
      pairId: 'leek-road-a52-corridor',
      whatYouAreLookingAt:
        'The Leek Road (A52) turnpike corridor climbing past Ivy House—shown with a Stonier’s double-decker bus in July 1979 and as the widened modern carriageway in July 2014.',
      whyItChanged:
        'After decades of parliamentary pressure over narrow bottlenecks and casualties between Stoke, Bucknall, and Milton, road widening and modernised crossings reshaped the historic turnpike.',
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
      file: 'flickr_2026_55300414397_bucknall_and_northwood_station.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The quiet green site of Bucknall and Northwood Station along the former Biddulph Valley line in 2026.',
      whyItMatters:
        'Marks the exact spot behind Leek Road where Biddulph Valley mineral trains began running in 1859 and passenger trains stopped from 1 June 1864.',
    },
    {
      file: 'commons_1920_north_staffordshire_railway_map.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1920 North Staffordshire Railway system map showing the Biddulph Valley and Leek branches through Bucknall and Milton.',
      whyItMatters:
        'Shows how Bucknall sat at the working junction linking Stoke and Fenton Manor north to Milton and east toward Cheddleton.',
    },
    {
      file: 'pasttrack_1963_fenton_manor_station_38752.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Fenton Manor Station on the Biddulph Valley and Leek branch, photographed by Bert Bentley in April 1963.',
      whyItMatters:
        'Captures the next red-brick North Staffordshire Railway stop south down the valley toward Stoke and Hanley.',
    },
    {
      file: 'flickr_1910_20536537186_north_staffordshire_railway.jpg',
      paragraphIndex: 4,
      whatItShows:
        'North Staffordshire Railway Class E 0-6-0 locomotive No. 120, built by Beyer Peacock in 1874.',
      whyItMatters:
        'Pictures the sturdy pre-grouping steam freight locomotives that hauled coal, clay, and pottery past Bucknall before 1923.',
    },
    {
      file: 'potteries_1953_mineral_railway_crossing_birches_head_ro_image.jpg',
      paragraphIndex: 5,
      whatItShows:
        'A steam mineral train rumbling across the Birches Head Road level crossing around 1953.',
      whyItMatters:
        'Shows coal wagons halting everyday street traffic along the valley corridor between Hanley, Birches Head, and Bucknall.',
    },
    {
      file: 'pasttrack_1912_knotty_rail_motor_16050.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A 1912 North Staffordshire Railway steam rail motor carriage standing on the line with its uniformed crew alongside.',
      whyItMatters:
        'Brings to life the clerks, stationmasters, signallers, and train crews whose registers and 1914 signalling diagrams kept the Knotty running safely.',
    },
    {
      file: 'pasttrack_1958_wall_grange_station_near_cheddleton_31645.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Wall Grange Station near Cheddleton photographed in 1958 during its final steam years.',
      whyItMatters:
        'Illustrates the rural Churnet Valley stops that carried Bucknall day-trippers and farm milk churns east of Milton.',
    },
    {
      file: 'flickr_2017_35122612585_on_rail_level_at_bucknall_and_northwood.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Standing at rail level inside the former Bucknall and Northwood Station cutting beneath the A52 road bridge in 2017.',
      whyItMatters:
        'Shows the trackbed and strengthened A52 bridge structure that carried Leek Road buses above the fading passenger platforms.',
    },
    {
      file: 'flickr_1975_26547559771_british_rail_24056_biddulph_valley_branc.jpg',
      paragraphIndex: 10,
      whatItShows:
        'British Rail Class 24 diesel locomotive 24056 hauling coal wagons along the Biddulph Valley Branch in 1975.',
      whyItMatters:
        'Proves how heavy mineral freight kept rolling past Bucknall and Milton long after regular passenger trains ended.',
    },
    {
      file: 'commons_2019_disused_railway_bridge_canal_6080362.jpg',
      paragraphIndex: 12,
      whatItShows:
        'The disused Biddulph Valley railway brick bridge arching across the Caldon Canal in February 2019.',
      whyItMatters:
        'Preserves a solid masonry survival along the greenway where mineral trains once crossed above the canal.',
    },
    {
      file: 'flickr_1975_51274694430_br_24057.jpg',
      paragraphIndex: 2,
      whatItShows:
        'British Rail Class 24 diesel 24057 shunting empty coal wagons at Norton Colliery Exchange Sidings on the Biddulph Valley line in 1975.',
      whyItMatters:
        'Even after steam gave way to diesel, heavy colliery shunting along the branch kept neighbours living to the steady rhythm of the railway.',
    },
    {
      file: 'flickr_1975_26592978456_british_rail_24063_biddulph_valley.jpg',
      paragraphIndex: 6,
      whatItShows:
        'British Rail locomotive 24063 hauling a loaded coal train from Victoria Colliery along the Biddulph Valley branch toward Ford Green Signal Box in 1975.',
      whyItMatters:
        'Long, heavy mineral trains descending through level crossings and junctions demanded constant vigilance from crews working the branch.',
    },
    {
      file: 'flickr_1975_54249210082_british_rail_24063_biddulph_valley.jpg',
      paragraphIndex: 11,
      whatItShows:
        'British Rail 24063 pulling empty coal wagons past Ford Green Level Crossing toward Chatterley Whitfield Colliery in 1975.',
      whyItMatters:
        'Within years of this 1975 working, the last pit trains ceased and the northern Biddulph Valley trackbed quietened under brambles.',
    },
    {
      file: 'commons_2019_railway_bridge_north_bucknall_6341155.jpg',
      paragraphIndex: 13,
      whatItShows:
        'The brick railway bridge spanning the wooded disused Biddulph Valley line cutting north of Bucknall in September 2019.',
      whyItMatters:
        'Shows the intact railway cutting behind Bucknall that still inspires parliamentary debates over reopening the Stoke-to-Leek line.',
    },
  ],
  'turnpike-road-and-buses': [
    {
      file: 'pasttrack_1965_old_turnpike_milestone_on_leek_new_road_33253.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An 1828 coaching-era turnpike milestone standing beside Leek New Road, photographed in August 1965.',
      whyItMatters:
        'Preserves a physical distance marker left by the Georgian turnpike trusts that paved and drained the road out of Hanley toward Leek.',
    },
    {
      file: 'commons_2012_joiners_square_geograph_3234047.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Joiners Square crossroads in November 2012 along the former Potteries Electric Traction route out of Hanley.',
      whyItMatters:
        'Marks the busy gateway where overhead tram wires once carried streetcars up toward Bucknall and Werrington Road.',
    },
    {
      file: 'flickr_1958_30203869274_beckett_of_bucknall.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Beckett of Bucknall independent bus fleet vehicles, including an ex-London Transport RT double-decker and Guy Arab, around 1958.',
      whyItMatters:
        'Preserves a rare period view of Bucknall’s own local bus operator running alongside Stonier’s and PMT along Leek Road.',
    },
    {
      file: 'commons_1979_stoniers_bus_bentilee_7449819.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A maroon-and-cream Stonier’s bus serving the post-war Bentilee estate near Bucknall in July 1979.',
      whyItMatters:
        'Shows how independent operators knitted new post-war housing estates directly onto the ancient Hanley–Bucknall turnpike corridor.',
    },
    {
      file: 'flickr_2022_52018245804_last_week_of_first_potteries_at_abbey_hu.jpg',
      paragraphIndex: 12,
      whatItShows:
        'First Potteries buses working through Abbey Hulton during their final week of operation in 2022.',
      whyItMatters:
        'Records a modern livery milestone along the same Leek Road bus route once worked by red-and-cream PMT fleets.',
    },
    {
      file: 'flickr_1958_54370096710_stonier_s_in_the_late_50s.jpg',
      paragraphIndex: 13,
      whatItShows: 'A Stonier’s bus climbing the Bucknall and Hanley corridor in the late 1950s.',
      whyItMatters:
        'Captures the everyday commuter lifeline that followed the exact Georgian turnpike line over Ivy House Bridge.',
    },
  ],
  'narrowboats-caldon-canal': [
    {
      file: 'commons_2009_canal_junction_at_etruria_6906569.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The canal junction at Etruria where the Caldon Canal branches away from the Trent and Mersey Canal.',
      whyItMatters:
        'Marks the Georgian gateway opened in 1779 that sent limestone, coal, and flint traffic east toward Hanley and Bucknall.',
    },
    {
      file: 'geograph_2010_planet_lock_caldon_canal_1684316.jpg',
      paragraphIndex: 1,
      whatItShows: 'Planet Lock on the Caldon Canal north of Shelton, photographed in 2010.',
      whyItMatters:
        'Shows the stone lock chamber that lifted narrowboats up from Etruria toward Northwood and Birches Head.',
    },
    {
      file: 'crt_1900_bw192_3_2_1_5_2_ivy_house_bridge.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A stone-laden working knobstick narrowboat passing under Ivy House Bridge around 1900.',
      whyItMatters:
        'Captures the heavy limestone and flint cargoes that rode low in the water past Bucknall every day.',
    },
    {
      file: 'flickr_2011_6540186167_broken_reflections.jpg',
      paragraphIndex: 3,
      whatItShows: 'Botteslow Street Bridge crossing the Caldon Canal in Hanley in December 2011.',
      whyItMatters:
        'Frames the waterside corridor linking Ivy House Paper Mill, Westwood Mills, and Mellor Mineral Mills.',
    },
    {
      file: 'crt_1954_bw192_3_2_1_30_124_ivy_house_lift_bridge.jpg',
      paragraphIndex: 5,
      whatItShows:
        'The old hand-worked timber Ivy House Lift Bridge standing semi-lifted on 19 September 1954.',
      whyItMatters:
        'Preserves Bridge No. 11 in action while wooden decks still rose skyward to stop road traffic for passing narrowboats.',
    },
    {
      file: 'pasttrack_1925_punting_on_the_caldon_canal_30453.jpg',
      paragraphIndex: 7,
      whatItShows: 'Local people punting along a quiet stretch of the Caldon Canal around 1925.',
      whyItMatters:
        'Shows how the canal offered green breathing space between the wars just yards from smoking bottle ovens.',
    },
    {
      file: 'crt_w3_011_bw200_1_18_caldon_canal.jpg',
      paragraphIndex: 9,
      whatItShows: 'A mid-century working view of the Caldon Canal captured between 1958 and 1971.',
      whyItMatters:
        'Records the cut during the decisive years when volunteers fought off closure and won the 1974 reopening.',
    },
    {
      file: 'flickr_2023_52638498243_caldon_canal.jpg',
      paragraphIndex: 10,
      whatItShows:
        'The Caldon Canal looking toward Albion Bridge on Eastwood Road in January 2023.',
      whyItMatters:
        'Shows the Eastwood waterside reach where pottery firms once registered wharves and unloaded clay straight from barges.',
    },
    {
      file: 'commons_2004_caldon_canal_ivy_house_345112.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Colourful leisure narrowboats moored along the restored Caldon Canal towpath at Ivy House.',
      whyItMatters:
        'Contrasts today’s peaceful moorings beside the former Goodwin Foundry with two centuries of heavy stone barges.',
    },
    {
      file: 'flickr_undated_2301106526_caldon_canal.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A calm stretch of the Caldon Canal winding between stone walls and trees along the Stoke-on-Trent corridor.',
      whyItMatters:
        'Protected by late eighteenth-century Acts of Parliament, this narrow waterway remained a vital commercial artery for Potteries manufacturers.',
    },
    {
      file: 'flickr_undated_55258393021_bridge_50_caldon_canal_staffordshi.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A narrowboat gliding beneath stone Bridge 50 along the Caldon Canal in Staffordshire.',
      whyItMatters:
        'Seeing a full-length narrowboat thread a tight stone arch shows why canal builders had to add winding holes and milemarkers along the cut.',
    },
    {
      file: 'geograph_2019_caldon_canal_pipe_bridge_milton_6372256.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A steel utility pipe bridge spanning the Caldon Canal and towpath near Milton in 2019.',
      whyItMatters:
        'Crossings like this show the constant practical engineering needed to keep water, utilities, and narrowboats moving together across a mined valley.',
    },
  ],
  'northwood-park-schools-and-loop-line': [
    {
      file: 'flickr_2011_5980919709_potteries_loop_line_etruria_station.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The former Potteries Loop Line route leaving Etruria Station northward in July 2011.',
      whyItMatters:
        'Marks Etruria Junction, where North Staffordshire Railway Loop Line trains swung off the main line in 1873.',
    },
    {
      file: 'pasttrack_1963_potteries_loop_line_hanley_etruria_35931.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The double-track Potteries Loop Line curving along industrial embankments between Hanley and Etruria in May 1963.',
      whyItMatters:
        'Shows the engineered curves built under the 1865 parliamentary plans and 1870 Pickering construction contract.',
    },
    {
      file: 'flickr_1975_38492975082_hanley.jpg',
      paragraphIndex: 2,
      whatItShows: 'The disused cutting and buildings of Hanley Station in April 1975.',
      whyItMatters:
        'Shows the tight, sunken town-centre hollow where Hanley’s curving platforms sat beneath echoing street bridges.',
    },
    {
      file: 'pasttrack_1963_hanley_station_38395.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hanley Station brick buildings, arched windows, and the cramped Loop Line approach photographed in May 1963.',
      whyItMatters:
        'Pictures the busy Hanley cutting that drew repeated Edwardian Board of Trade inspections and saw railway accidents in 1902 and 1908.',
    },
    {
      file: 'pasttrack_1963_cobridge_tunnel_loop_line_35728.jpg',
      paragraphIndex: 4,
      whatItShows: 'The dark brick mouth of Cobridge Tunnel photographed in October 1963.',
      whyItMatters:
        'Captures the smoky underground portal that swallowed Loop Line locomotives leaving Hanley.',
    },
    {
      file: 'flickr_2011_5979095295_potteries_loop_line_cobridge_station.jpg',
      paragraphIndex: 5,
      whatItShows: 'The sunken former trackbed of Cobridge Station looking south in July 2011.',
      whyItMatters:
        'Traces the narrow cutting where coal wagons and commuter coaches once emerged north of Cobridge Tunnel.',
    },
    {
      file: 'potteries_1902_burslem_and_cobridge_on_the_potteries_lo_image.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A 1902 Ordnance Survey map tracing the curving Loop Line between Cobridge and Burslem.',
      whyItMatters:
        'Shows how engineers threaded double tracks tightly between marl pits, bottle ovens, and terraced streets.',
    },
    {
      file: 'pasttrack_1963_burslem_railway_station_35403.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Burslem Railway Station on the Potteries Loop Line, photographed by Bert Bentley in November 1963.',
      whyItMatters:
        'Preserves the sunken Mother Town platforms just months before passenger services ended.',
    },
    {
      file: 'potteries_1902_tunstall_on_the_potteries_loop_line_image.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A 1902 Ordnance Survey map of Tunstall Station and its branching industrial sidings.',
      whyItMatters:
        'Illustrates the collieries, ironworks, and tile spurs that fed freight onto the northern Loop Line.',
    },
    {
      file: 'pasttrack_1964_tunstall_station_35218.jpg',
      paragraphIndex: 9,
      whatItShows: 'Tunstall Station photographed by Bert Bentley in March 1964.',
      whyItMatters:
        'Captures the quiet platforms on the eve of the 1964 Beeching passenger closure.',
    },
    {
      file: 'pasttrack_1964_newfield_branch_line_in_tunstall_35012.jpg',
      paragraphIndex: 10,
      whatItShows: 'The Newfield branch line cutting through Tunstall in March 1964.',
      whyItMatters:
        'Records one of the short mineral spurs that wound down alongside the main Loop Line before track lifting in 1977.',
    },
    {
      file: 'commons_2021_ncn_route_5_potteries_loop_line_burslem_6877577.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A National Cycle Network Route 5 signpost along the former Loop Line at Burslem in June 2021.',
      whyItMatters:
        'Shows how the dismantled railway cutting found a second life as a leafy walking and cycling greenway.',
    },
  ],
  'statutory-heritage-caldon-and-abbey': [
    {
      file: 'geograph_2009_planet_lock_north_of_shelton_in_stok_6110619.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Planet Lock No. 3 on the Caldon Canal north of Shelton in September 2009, restored to full working order with clean water and timber gates.',
      whyItMatters:
        'Seeing Planet Lock clear and navigable today contrasts sharply with the silted, rotting locks that nearly doomed the canal in the 1960s.',
    },
    {
      file: 'crt_1932_bw109_1_2_5_fowler_caldon_survey_sheet1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Sheet 1 of Henry Fowler’s 1932 engineering survey of the Caldon Branch of the Trent and Mersey Canal.',
      whyItMatters:
        'Documents the interwar locks, towpath structures, and bridge crossings that grew out of the 1797 parliamentary canal scheme.',
    },
    {
      file: 'geograph_2009_stoke_road_bridge_near_shelton_in_st_6110817.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Stoke Road Bridge No. 4 spanning the Caldon Canal beside Planet Lock near Shelton in September 2009.',
      whyItMatters:
        'Under the 1968 Transport Act downgrade, bridges and locks along this Shelton stretch risked losing their legal right to remain open to boats.',
    },
    {
      file: 'crt_1969_bw200_1_18_12_etruria_junction_1.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The silted, weed-choked Caldon Canal at Etruria Junction in 1969, right after the Transport Act 1968 downgraded it.',
      whyItMatters:
        'Shows how derelict the western gateway had become before Caldon Canal Society volunteers stepped in.',
    },
    {
      file: 'geograph_2009_caldon_canal_and_college_near_shelto_1579194.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The restored Caldon Canal curving past Cauldon Campus of Stoke-on-Trent College near Shelton in September 2009.',
      whyItMatters:
        'Every navigable mile past Shelton today owes its survival to Caldon Canal Society volunteers who dug the choked channel out by hand.',
    },
    {
      file: 'crt_1973_bw192_3_2_1_5_1_engine_lock_restoration.jpg',
      paragraphIndex: 6,
      whatItShows:
        'British Waterways chairman Sir Frank Price lowering a brand-new lock gate into Engine Lock around 1973.',
      whyItMatters:
        'Captures the turning point when official engineering backing joined the local volunteer restoration.',
    },
    {
      file: 'commons_2010_froghall_basin_geograph_1731559.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Froghall Basin at the moorland terminus of the Caldon Canal beside the historic limestone wharves in February 2010.',
      whyItMatters:
        'Shows the upper basin that narrowboats reached again when the restored canal reopened all the way from Etruria to Froghall in 1974.',
    },
    {
      file: 'pasttrack_1964_resource_details_33326.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Stanley Pool (Stanley Reservoir) in the Staffordshire Moorlands, photographed around 1964.',
      whyItMatters:
        'Illustrates the vital feeder reservoir whose water supply MPs later debated in Westminster to keep the Caldon Canal open.',
    },
    {
      file: 'crt_1998_crt_mor_2_19_caldon_canal_railway_bridge.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The restored Caldon Canal gliding beneath an abandoned mineral railway bridge around 1998.',
      whyItMatters:
        'Highlights the historic reversal: the coal railway above had closed, while the rescued canal below thrived as a protected greenway.',
    },
    {
      file: 'geograph_2015_botany_bay_bridge_northwood_6868779.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Botany Bay Bridge arching across the restored Caldon Canal towpath at Northwood in 2015.',
      whyItMatters:
        'Protected within the Caldon Canal Conservation Area, historic crossings like Botany Bay Bridge show why volunteers and councils fought to keep the waterway open.',
    },
    {
      file: 'commons_2019_caldon_canal_pasture_norton_6379085.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The tree-lined Caldon Canal winding past open green grazing pasture near Norton-in-the-Moors in September 2019.',
      whyItMatters:
        'This rural stretch illustrates how the conservation corridor links industrial Stoke-on-Trent straight into the open moorland edge of North Staffordshire.',
    },
  ],
  'canal-milemarker-winding-hole': [
    {
      file: 'commons_2003_replica_milemarker_by_caldon_canal_north_6076486.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 2003 replica cast-iron milemarker beside the Caldon Canal north of Stanley Road bridge.',
      whyItMatters:
        'Marks the towpath distance posts that guided coal boats moving along the Caldon Canal toward Ivy House wharf.',
    },
    {
      file: 'pasttrack_1963_brittains_paper_works_commercial_road_hanl_38454.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Brittains’ red-brick paper works on Commercial Road in Hanley, photographed by Bert Bentley in August 1963.',
      whyItMatters:
        'Shows the tall chimneys and brick ranges beside Joiners Square that carried Fourdrinier’s pottery-tissue trade into the twentieth century.',
    },
    {
      file: 'pasttrack_1930_brittain_s_paper_mills_caldon_canal_30470.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Brittains’ sister paper mill beside the Caldon Canal at Cheddleton during the 1930s.',
      whyItMatters:
        'Illustrates the Moorlands end of the canal corridor that linked Cheddleton directly to Brittains’ Hanley works by water.',
    },
    {
      file: 'commons_2015_joiners_square_caldon_canal_5576721.jpg',
      paragraphIndex: 8,
      whatItShows: 'The Caldon Canal near Joiners Square in July 2015 after industrial clearance.',
      whyItMatters:
        'Contrasts today’s calm canal water with the bustling nineteenth-century paper mill wharf that once lined these banks.',
    },
    {
      file: 'pasttrack_1980_50029_brittains_paper_mill_cheddleton.jpg',
      paragraphIndex: 5,
      whatItShows: "Brittain's Paper Mill beside the Caldon Canal at Cheddleton in the 1980s.",
      whyItMatters:
        'Like Ivy House Paper Mill downstream in Hanley, Brittain’s relied on Caldon Canal water and wharves to make specialist tissue paper for Staffordshire potters.',
    },
  ],
  'when-bombs-fell-1942': [
    {
      file: 'potteries_1940_os_abbey_hulton.png',
      paragraphIndex: 0,
      whatItShows:
        'A 1940 map extract of Abbey Hulton and Leek Road at the outbreak of the Second World War.',
      whyItMatters:
        'Shows how tightly terraced homes sat beside open fields, factories, and railway lines near Heath House Lane.',
    },
    {
      file: 'pasttrack_1941_bomb_damage_pittshill_stoke_on_trent_21245.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Shattered terraced roofs and brickwork at Pittshill in northern Stoke-on-Trent after the 14 March 1941 air raid.',
      whyItMatters:
        'Shows the harsh reality of high-explosive Blitz damage across ordinary Potteries streets just months before Bucknall was hit.',
    },
    {
      file: 'potteries_districts_abbey_hulton_map_1940_abbey_road.jpg',
      paragraphIndex: 5,
      whatItShows:
        'A 1940 map extract covering Abbey Road and the open fields behind Heath House Lane in Abbey Hulton.',
      whyItMatters:
        'Illustrates how close the 23 August 1942 bomb crater fell to packed residential rows along Abbey Road and Leek Road.',
    },
    {
      file: 'commons_2015_werrington_road_a52_4578288.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The peaceful Bucknall hillside along Werrington Road (A52) in June 2015, moments from Heath House Lane.',
      whyItMatters:
        'Contrasts today’s quiet gardens and modern streets with the wartime blackout night when bombs fell behind Heath House Lane.',
    },
    {
      file: 'geograph_2013_dickens_street_bucknall_3569394.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Traditional red-brick terraced houses lining Dickens Street in Bucknall, photographed in 2013.',
      whyItMatters:
        'Streets of closely packed Bucknall terraces like this were where families dug backyard Anderson shelters when the wartime sirens sounded.',
    },
  ],
  'secret-wwi-gas-depot': [
    {
      file: 'potteries_1900_os_abbey_hulton.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1900 large-scale map of Leek Road and the Biddulph Valley railway sidings curving into the timber yard.',
      whyItMatters:
        'Shows the discreet rail connection that let wartime wagons roll straight behind the depot fences out of public view.',
    },
    {
      file: 'pasttrack_1964_abbey_hulton_bucknall_signpost_38853.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The old stone signpost between Bucknall and Abbey Hulton on Leek Road, photographed in October 1964.',
      whyItMatters:
        'Marks the everyday roadside stretch where neighbours passed for decades unaware of the wartime cylinder depot behind the gates.',
    },
  ],
  'coal-miners-under-bucknall': [
    {
      file: 'potteries_1880_os_hanley_bucknall_colliery.png',
      paragraphIndex: 4,
      whatItShows:
        'An 1880 map extract showing the Hanley and Bucknall Colliery shafts and railway sidings at Fellbrook.',
      whyItMatters:
        'Maps the exact pithead footprint east of Leek Road where wagons rolled directly onto the Biddulph Valley railway.',
    },
    {
      file: 'pasttrack_1964_whitehouse_road_abbey_hulton_33077.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Bert Bentley’s October 1964 view west along Whitehouse Road from Blakelow in Abbey Hulton.',
      whyItMatters:
        'Frames the Blakelow ridge where Victorian colliery workings crowded beneath future Abbey Hulton streets.',
    },
    {
      file: 'pasttrack_1964_victoria_colliery_site_bucknall_38888.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Bert Bentley’s September 1964 view from Hyndley Close across the reclaimed embankments of old Victoria Colliery in Bucknall.',
      whyItMatters:
        'Shows the lasting earthworks left behind by Bucknall’s twentieth-century colliery leases and mineral workings.',
    },
    {
      file: 'geograph_2020_old_train_line_pathway_site_of_the_6371088.jpg',
      paragraphIndex: 12,
      whatItShows:
        'The reclaimed mineral railway pathway crossing the former Adderley Green Colliery site near Bucknall in January 2020.',
      whyItMatters:
        'Follows the old rail corridor that once hauled deep-mined coal out from Adderley Green and Berry Hill.',
    },
    {
      file: 'potteries_1903_man_engulfed_terrible_accident_in_hanley_image.jpg',
      paragraphIndex: 13,
      whatItShows:
        'A 1903 illustrated newspaper report depicting a sudden pitshaft collapse in St John Street, Hanley.',
      whyItMatters:
        'Captures the terrifying surface danger posed by shallow, unmapped coal shafts hidden beneath busy Potteries streets.',
    },
    {
      file: 'mace_w3_atv_today_21011972_miners_welfare_club.jpg',
      paragraphIndex: 14,
      whatItShows:
        'An ATV Today broadcast still from 21 January 1972 filmed inside a North Staffordshire Miners Welfare Club during the winter coal strike.',
      whyItMatters:
        'Shows the close-knit pit community solidarity that endured through nationalisation and hard coalfield disputes.',
    },
    {
      file: 'pasttrack_1964_abbey_lane_38824.png',
      paragraphIndex: 15,
      whatItShows:
        'Abbey Lane looking north from Heath House Lane in October 1964, with the old Fellbrook colliery ground on the right.',
      whyItMatters:
        'Records the scarred pit land off Abbey Lane just before modern housing and grass covered the last surface traces.',
    },
    {
      file: 'pasttrack_1900_46693_blacksmiths_at_norton_colliery_norto.jpg',
      paragraphIndex: 6,
      whatItShows: 'Colliery blacksmiths working at Norton Colliery around 1900 to 1910.',
      whyItMatters:
        'Skilled surface smiths forged and repaired the iron cage guides, chains, and haulage gear that kept deep valley shafts running safely.',
    },
    {
      file: 'pasttrack_1900_46694_norton_colliery_norton_in_the_moors.jpg',
      paragraphIndex: 0,
      whatItShows: 'Norton Colliery in Norton-in-the-Moors photographed around 1900 to 1910.',
      whyItMatters:
        'Just up the valley from Bucknall, deep pits like Norton worked the same North Staffordshire coal measures that landowners had leased since the seventeenth century.',
    },
    {
      file: 'pasttrack_1950_17612_norton_colliery_ford_green_1860_1977.jpg',
      paragraphIndex: 3,
      whatItShows: 'Norton Colliery at Ford Green photographed in the 1950s.',
      whyItMatters:
        'Its winding gear and pithead buildings show the industrial scale that local hillside collieries reached as they supplied coal to Hanley’s bottle ovens and ironworks.',
    },
  ],
  'waterwheel-flint-mill': [
    {
      file: 'va_b4c_58_o596451_inside_a_mill_grinding_bone_ne.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A 1943 watercolour painting capturing the damp interior of a Staffordshire wet-pan grinding mill near Moddershall.',
      whyItMatters:
        'Gives a rare colour look inside the circular stone pans where bone and flint were ground into white slop for local potbanks.',
    },
    {
      file: 'pasttrack_1964_bucknall_flint_mill_38988.png',
      paragraphIndex: 5,
      whatItShows:
        'George Edwards’s Bucknall Flint Mill standing beside the River Trent mill race near Finney Gardens in October 1964.',
      whyItMatters:
        'Preserves the dark brick mill house and water channel on Ruxley Road shortly before road realignment cleared the site.',
    },
    {
      file: 'pasttrack_1963_hargreaves_mills_on_botteslow_street_hanle_38349.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Bert Bentley’s August 1963 photograph of Hargreaves Mills along Botteslow Street in Hanley.',
      whyItMatters:
        'Captures the surviving flint-and-stone grinding reach downstream of Bucknall where Botteslow Flint Mill also operated.',
    },
    {
      file: 'bfa_1933_epw042665_westwood_new_mills_caldon_canal.jpg',
      paragraphIndex: 7,
      whatItShows:
        'An August 1933 aerial view of Westwood Mills and New Mills beside the Caldon Canal on Lichfield Street.',
      whyItMatters:
        'Shows how canal-side steam flint mills drew barges straight to their wharves and outgrew smaller rural waterwheels.',
    },
    {
      file: 'bfa_1933_epw042668_central_flint_mill_hanley.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Central Mill for flint and stone in Hanley photographed from the air beside the Caldon Canal in August 1933.',
      whyItMatters:
        'Illustrates the dense cluster of grinding mills along the Northwood and Ivy House canal reach feeding Six Towns potbanks.',
    },
    {
      file: 'geograph_1978_waterwheels_cheddleton_flint_mill_1978_6996229.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The twin working waterwheels turning side by side at Cheddleton Flint Mill in May 1978.',
      whyItMatters:
        'Shows the surviving Churnet valley wet-pan machinery preserved by volunteers in the 1960s and 1970s.',
    },
    {
      file: 'pasttrack_1964_bucknall_flint_mill_courtyard_38987.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Bert Bentley’s October 1964 view of the brick courtyard and grinding sheds at George Edwards’s Bucknall Flint Mill on Ruxley Road.',
      whyItMatters:
        'Records the working mill yard shortly before the 1968 land notices and road realignment erased the old wheelpit.',
    },
  ],
  'potteries-unrest-1842-and-clean-air': [
    {
      file: 'thepotteries_districts_001_p2.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An early archival view along the Botteslow and Leek Road turnpike corridor between Hanley and Bucknall.',
      whyItMatters:
        'Shows the narrow pre-motorway road alignment laid out for horse carts long before twentieth-century lorry traffic.',
    },
    {
      file: 'commons_2014_leek_road_a52_4068614.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The A52 Leek Road approach climbing through Bucknall toward the city corridor in July 2014.',
      whyItMatters:
        'Frames the steep, busy stretch near the railway and River Trent crossings where tight carriageways stayed hazardous for years.',
    },
    {
      file: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
      paragraphIndex: 7,
      whatItShows:
        'The widened A5009 Leek Road running north through Abbey Hulton toward Milton in July 2014.',
      whyItMatters:
        'Shows the broader modern highway that eventually replaced the dangerous junctions and right-turn traps along Leek Road.',
    },
    {
      file: 'commons_2000_old_milepost_a5009.jpg',
      paragraphIndex: 9,
      whatItShows: 'An old cast-iron milepost surviving beside the A5009 Leek Road in 2000.',
      whyItMatters:
        'Anchors the historic Georgian turnpike alignment beneath today’s widened Bucknall crossroads.',
    },
  ],
  'glowing-steel-ivy-house-foundry': [
    {
      file: 'geograph_2015_caldon_canal_south_east_of_hanley_5578065.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The straight cut of the Caldon Canal running south-east of Hanley beside the Ivy House industrial banks in July 2015.',
      whyItMatters:
        'Traces the exact canal reach that brought coal, pig iron, and sand barges straight to the foundry wharves.',
    },
    {
      file: 'commons_2015_ivy_house_lift_bridge_near_hanley_5578802.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Ivy House Lift Bridge spanning the Caldon Canal right beside Goodwin’s foundry yard in July 2015.',
      whyItMatters:
        'Shows the steel lift bridge where wagons rolled finished iron gear out onto Leek Road while narrowboats glided past the workshops.',
    },
    {
      file: 'commons_2011_goodwin_filling_the_ladle.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Molten steel pouring into a giant swinging ladle inside Goodwin Steel Castings in January 2011.',
      whyItMatters:
        'Captures the raw heat and heavy furnace work inside the Ivy House foundry bays.',
    },
    {
      file: 'commons_2008_bottle_kilns_bullers_hanley_5110790.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Preserved brick bottle kilns at the former Bullers Works beside the Caldon Canal in July 2008.',
      whyItMatters:
        'Marks Goodwin’s electrical-porcelain neighbour, incorporated in 1890 along the very same canal stretch.',
    },
    {
      file: 'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Bert Bentley’s September 1963 view of Goodwin’s Engineering Works and Foundry on Ivy House Road.',
      whyItMatters:
        'Shows the Victorian street frontage and workshop roofs eighty years after the foundry’s first 1883 casting.',
    },
    {
      file: 'flickr_undated_8176530584_new_housing_beside_an_old_trunk_ro.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Ivy House Road’s motorised lift bridge and overhead industrial pipe crossing the Caldon Canal right beside Goodwins Foundry.',
      whyItMatters:
        'This canal crossing sits at the doorstep of the Ivy House site where R. Goodwin and Sons began casting colliery ironwork in 1883.',
    },
    {
      file: 'commons_2006_goodwin_jiangyin_cable_band.jpg',
      paragraphIndex: 10,
      whatItShows:
        'An engineer at Goodwin Steel Castings measuring a 12-bolt, 1,800 mm machined steel cable band assembly on 8 September 2006.',
      whyItMatters:
        'Shows how the 1883 Ivy House Foundry evolved from local colliery ironwork to precision bridge castings shipped to China’s Jiangyin Suspension Bridge.',
    },
  ],
  'hanley-pottery-bucknall-new-road': [
    {
      file: 'europeana_b4c_32_potters.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Early twentieth-century Staffordshire potters photographed at work inside a Potteries workshop.',
      whyItMatters:
        'Puts real working faces to the potters whose wage cuts and hard conditions pushed the district to breaking point in August 1842.',
    },
    {
      file: 'europeana_w3_102_potteries_in_hanley.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Historic archival view of tightly packed pottery works and bottle kilns across Hanley.',
      whyItMatters:
        'Shows the crowded industrial streets below Crown Bank where up to ten thousand strikers gathered on 15 August 1842.',
    },
    {
      file: 'europeana_w3_101_staffordshire_pottery.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Atmospheric monochrome view of Staffordshire bottle ovens, terraced roofs, and smoky Potteries skies.',
      whyItMatters:
        'Evokes the dense skyline of kilns and streets that glowed orange during the arsons across Hanley, Shelton, and Stoke.',
    },
    {
      file: 'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Turn-of-the-century portrait of pottery mouldmakers and young boys inside a Hanley workshop near Joiners Square.',
      whyItMatters:
        'Illustrates the young potbank workforce that drew government inspectors to examine 150 Potteries children after the 1842 unrest.',
    },
    {
      file: 'bfa_1951_eaw036104_hanley_pottery_bucknall_new_road.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A May 1951 aerial view over Hanley Pottery and the dense potbank belt lining Bucknall New Road.',
      whyItMatters:
        'Shows how pottery works still crowded the skyline above Bucknall New Road more than a century after the 1842 riots.',
    },
    {
      file: 'commons_2010_falcon_works_hanley_1992584.jpg',
      paragraphIndex: 10,
      whatItShows:
        "August 2010 view of surviving industrial brickwork at Weatherby's Grade II listed Falcon Works in Hanley.",
      whyItMatters:
        "Preserves the brick factory frontage that still anchors Hanley's historic pottery belt beside Bucknall New Road today.",
    },
  ],
  'eastwood-emma-bridgewater-pottery': [
    {
      file: 'flickr_2014_12779059404_an_old_potbank_in_good_hands.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The restored Victorian Eastwood potbank on Lichfield Street, now Emma Bridgewater Pottery, photographed in February 2014.',
      whyItMatters:
        'Shows the red-brick canal-side courtyard works where narrowboats once delivered clay and coal and where mugs are still crafted today.',
    },
    {
      file: 'pasttrack_j_h_weatherby_s_falcon_pottery_hanle_32786.jpg',
      paragraphIndex: 2,
      whatItShows:
        "J. H. Weatherby's Grade II listed Falcon Pottery in Hanley, photographed by Bert Bentley in October 1963.",
      whyItMatters:
        'Captures the traditional brick workshops and bottle-oven yards standing on the Northwood edge of the potbank belt.',
    },
    {
      file: 'pasttrack_1963_j_g_meakins_eagle_pottery_hanley_38500.jpg',
      paragraphIndex: 4,
      whatItShows:
        "J. and G. Meakin's Eagle Pottery near Ivy House photographed by Bert Bentley in August 1963.",
      whyItMatters:
        "Documents one of Hanley's greatest global ironstone tableware exporters at the close of the coal-fired bottle-oven era.",
    },
    {
      file: 'commons_2015_bucknall_china_works_4535434.jpg',
      paragraphIndex: 7,
      whatItShows: 'Bucknall China works premises in Bucknall village near Leek Road in June 2015.',
      whyItMatters:
        "Proves that ceramic craft reached right out into Bucknall village beyond Hanley's main canal-side factories.",
    },
    {
      file: 'geograph_1999_remains_of_bottle_kiln_hanley_344579.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The surviving brick shell of a Hanley bottle kiln photographed in November 1999.',
      whyItMatters:
        "Preserves the coal-fired kiln silhouette that once towered above Eastwood and Hanley's terraced rooftops.",
    },
    {
      file: 'commons_2005_bottle_kilns_next_to_cauldon_canal_in_ha_73625.jpg',
      paragraphIndex: 9,
      whatItShows: 'Surviving bottle kilns reflected beside the Caldon Canal in Hanley in 2005.',
      whyItMatters:
        'Captures the classic pairing of bottle ovens and canal water that defined the Eastwood ceramic corridor.',
    },
    {
      file: 'flickr_2007_2800158281_bottle_kiln_hanley_st1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Grade II listed bottle oven and brick ranges of the former Smithfield Pottery on Warren Street, Hanley, photographed in September 2007.',
      whyItMatters:
        'Surviving brick potbank courtyards in Hanley show the industrial world Emma Bridgewater later rescued and brought back to life at Eastwood.',
    },
    {
      file: 'flickr_undated_18120756985_new_versus_old.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Modern waterside housing along the Caldon Canal in Hanley occupying the cleared footprint of J & G Meakin’s old Eagle potbank near Ivy House.',
      whyItMatters:
        'Where coal-fired bottle ovens once darkened the canal skyline, clean post-1960s air rules and later redevelopment transformed the towpath completely.',
    },
    {
      file: 'flickr_undated_52844683794_smithfield_pottery_works_mollart_s.jpg',
      paragraphIndex: 5,
      whatItShows: 'The 1880 brick facade of Smithfield Pottery Works on Mollart Street, Hanley.',
      whyItMatters:
        'While Meakin’s Eagle Pottery fell to bulldozers in 2004, neighbouring Victorian works like Smithfield preserve the scale of Hanley’s vanished potbanks.',
    },
    {
      file: 'geograph_2024_falcon_pottery_hanley_7928002.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The surviving brick works frontage of the former Falcon Pottery in Hanley, photographed in 2024.',
      whyItMatters:
        'Standing just up from Eastwood and the Caldon Canal, Falcon Pottery’s brick walls preserve the working scale of Hanley’s specialist ceramic trade.',
    },
  ],
  'botteslow-eastwood-industrial-corridor': [
    {
      file: 'commons_2017_red_lion_bucknall_5441386.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Red Lion Inn on Ruxley Road in Bucknall, roughly two hundred metres from the Lillydale Colliery shaft.',
      whyItMatters:
        'After the 3 May 1881 Lillydale explosion, the coroner held the inquest at the Red Lion, making this Ruxley Road corner the focal point of Bucknall’s grief.',
    },
    {
      file: 'commons_2015_the_queen_of_hearts_lillydale_road_bucknal_4561639.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Lillydale Road in Bucknall, which still carries the name of the small Victorian colliery.',
      whyItMatters:
        'Even after the Cockshead, Banbury, Little Row, and Brick-kiln seams were abandoned and capped, the street name kept Lillydale on the local map.',
    },
    {
      file: 'commons_2012_ruxley_road_west_bucknall_5705046.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Looking west down Ruxley Road toward Bucknall village and the green valley slopes.',
      whyItMatters:
        'Shows how close Bucknall’s quiet lanes sit to the grassed-over Lillydale workings and St Mary’s churchyard where Samuel Biddulph was buried.',
    },
    {
      file: 'geograph_2009_new_housing_by_the_caldon_canal_near_6108915.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Modern waterside housing beside the Caldon Canal south-west of Botteslow Road Bridge No. 10 near Hanley in September 2009.',
      whyItMatters:
        'Quiet canal banks and new homes now cover the industrial fringe near Botteslow where small Bucknall pits once worked the Bullhurst seam.',
    },
    {
      file: 'geograph_2009_caldon_canal_south_east_of_hanley_in_6108717.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Caldon Canal south-east of Hanley in September 2009 where older industrial yards along the Botteslow corridor were cleared for redevelopment.',
      whyItMatters:
        'This cleared corridor marks the same working fringe where local mining families like the Biddulphs walked between their Leek Road homes and the pits.',
    },
  ],
  'hanley-park-and-joiners-square': [
    {
      file: 'thepotteries_1952_streets_hanley_hampton_st_1952_map_joiner_sq.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1952 street map of Joiners Square and Hampton Street showing the tightly packed yards beside Hanley Park.',
      whyItMatters:
        'Maps the dense industrial neighbourhood of clay works and terraced streets bordering the park edge.',
    },
    {
      file: 'commons_2006_hanley_park_lake_129296.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The broad ornamental boating lake inside Hanley Park, photographed in February 2006.',
      whyItMatters:
        'Shows the open water Thomas Mawson carved across scarred clay ground when Hanley Park opened in 1897.',
    },
    {
      file: 'commons_2005_hanley_hanley_park.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Thomas Mawson’s sweeping green lawns and tree-lined walks inside Hanley Park in July 2005.',
      whyItMatters:
        'Captures the bright Victorian parkland where Sunday crowds gathered for bandstand music and fresh air.',
    },
    {
      file: 'pasttrack_1963_caldon_canal_hanley_park_35801.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Bert Bentley’s September 1963 photograph of the Caldon Canal passing straight through Hanley Park.',
      whyItMatters:
        'Shows how Mawson wove the working waterway right through the middle of the landscaped lawns.',
    },
    {
      file: 'commons_2019_cruising_through_hanley_park_in_st_6367458.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A narrowboat cruising beneath the leafy ornamental bridges of Hanley Park in September 2019.',
      whyItMatters:
        'Illustrates how canal boats still glide quietly through the centre of the park just as they did in Victorian days.',
    },
    {
      file: 'flickr_2023_52841101782_bullers_co_joiners_sq_hanley.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Former Bullers electrical porcelain premises beside Joiners Square photographed in 2023.',
      whyItMatters:
        'Highlights the heavy industrial neighbour whose kilns stood just beyond Hanley Park’s green boundary.',
    },
    {
      file: 'commons_2002_all_saints_church_joiners_square_344847.jpg',
      paragraphIndex: 8,
      whatItShows: 'Grade II listed All Saints Church rising above Joiners Square in January 2002.',
      whyItMatters:
        'Shows the Gothic brick-and-stone church rebuilt by architect Gerald Horsley in 1911–1913 on the site of the c. 1870 mission room.',
    },
    {
      file: 'commons_2012_looking_towards_joiners_square_3236146.jpg',
      paragraphIndex: 9,
      whatItShows: 'A November 2012 view looking down the busy road approach into Joiners Square.',
      whyItMatters:
        'Frames the bustling eastern gateway where main roads, former tram routes, and the canal meet.',
    },
    {
      file: 'potteries_1930_parks_hanley_12_post_chartist.jpg',
      paragraphIndex: 10,
      whatItShows:
        'A 1930 Hanley Park postcard commemorating the Potteries Chartist speeches along the old Cauldon Grounds.',
      whyItMatters:
        'Connects Hanley’s beloved civic park with the proud working-class history of the Six Towns.',
    },
    {
      file: 'flickr_undated_52443428713_parkview.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Caldon Canal cutting cleanly through the landscaped lawns and trees of Hanley Park in Stoke-on-Trent.',
      whyItMatters:
        'The same canal that served John Ridgway’s Cauldon Place potbank became the scenic centrepiece of the valley floor.',
    },
    {
      file: 'flickr_undated_8894483065_hanley_53_caldon_canal.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A towpath view along the Caldon Canal running through the heart of Hanley Park, Stoke-on-Trent.',
      whyItMatters:
        'Thomas Mawson’s 1890s design wove the working canal directly into sixty acres of green parkland for surrounding pottery families.',
    },
    {
      file: 'geograph_2009_caldon_canal_near_hanley_park_stoke_6110380.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The Caldon Canal passing Bethesda Road housing near Hanley Park in September 2009.',
      whyItMatters:
        'Tidy rows of brick terraces framing the parks and canal reflect the same civic pride that brought Northwood Park to life in 1907.',
    },
  ],
  'deep-pit-sneyd-and-mossfield-disasters': [
    {
      file: 'pasttrack_1963_sneyd_colliery_from_nile_street_bu_33448.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Sneyd Colliery headgear and surface stacks rising above terraced housing from Nile Street, Burslem, in November 1963.',
      whyItMatters:
        'Shows the exact Nile Street frontage in Burslem where Sneyd Collieries Limited set up its registered offices in December 1900.',
    },
    {
      file: 'flickr_2009_6815710035_sneyd_collery_burslem.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A building brick stamped by the Sneyd Colliery and Brickworks Company in Burslem.',
      whyItMatters:
        "Proves how Sneyd's 565-acre Burslem estate fired local marl into branded bricks alongside deep coal and ironstone extraction.",
    },
    {
      file: 'smg_1975_co439457_sneyd_colliery_coal_wagon_model.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A National Railway Museum scale model of Sneyd Collieries 10-ton private-owner coal wagon No. 412 in 1910 livery.',
      whyItMatters:
        "Illustrates the private-owner mineral wagons that carried coal raised from Sneyd's newly sunk Banbury and Cockshead shafts.",
    },
    {
      file: 'pasttrack_1925_sneyd_colliery_stoke_on_trent_7025.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Loaded wooden coal wagons standing beneath the screens at Sneyd Colliery in 1925.',
      whyItMatters:
        'Captures Sneyd Colliery at full interwar stretch, feeding coal trains straight onto the Potteries Loop Line.',
    },
    {
      file: 'smg_1931_co8596978_beyer_garratt_sneyd_collieries.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A Beyer Peacock printing block depicting a heavy 0-4-0+0-4-0 Beyer-Garratt steam locomotive built for Sneyd Collieries.',
      whyItMatters:
        "Highlights the massive articulated locomotives required to haul heavy coal loads up Sneyd's steep pithead sidings.",
    },
    {
      file: 'flickr_1930_5642930057_hanley_deep_pit_north_staffordshir.jpg',
      paragraphIndex: 8,
      whatItShows: 'Hanley Deep Pit in North Staffordshire photographed during the 1930s.',
      whyItMatters:
        'Shows the neighbouring deep colliery where a 1935 underground roof fall sparked an Edward Medal rescue.',
    },
    {
      file: 'pasttrack_1920_mossfield_colliery_longton_42807.jpg',
      paragraphIndex: 9,
      whatItShows:
        "Mossfield Colliery's surface plant, brick chimneys, and winding gear photographed in 1920.",
      whyItMatters:
        'Sets the scene at Mossfield Colliery ahead of the wartime underground blasts that shook North Staffordshire.',
    },
    {
      file: 'pasttrack_mossfield_colliery_dirt_tip_fenton_39484.jpg',
      paragraphIndex: 10,
      whatItShows: "Mossfield Colliery's towering dirt tip overlooking Fenton in September 1964.",
      whyItMatters:
        "Shows the vast scale of the colliery where the 21 March 1940 explosion led to Chief Inspector Wynne's Hanley Town Hall inquiry.",
    },
    {
      file: 'bfa_1946_eaw001875_sneyd_colliery_burslem.jpg',
      paragraphIndex: 11,
      whatItShows: 'A July 1946 aerial view of Sneyd Colliery and Brick Works in Burslem.',
      whyItMatters:
        "Shows the pithead buildings and closely packed Burslem streets just four years after the New Year's Day 1942 tragedy.",
    },
    {
      file: 'pasttrack_1965_first_aid_team_mossfield_colliery_longto_42806.jpg',
      paragraphIndex: 12,
      whatItShows: 'Members of the Mossfield Colliery First Aid Team photographed in 1965.',
      whyItMatters:
        "Honours the pit-head rescue and medical discipline forged in the wake of North Staffordshire's colliery disasters.",
    },
    {
      file: 'commons_2005_central_forest_park_hanley_83578.jpg',
      paragraphIndex: 14,
      whatItShows: 'Central Forest Park in Hanley photographed in November 2005.',
      whyItMatters:
        'Shows how the spoil heaps of Hanley Deep Pit were reclaimed into green parkland after the deep shafts closed.',
    },
    {
      file: 'commons_2006_berryhill_pithead_wheels_331953.jpg',
      paragraphIndex: 16,
      whatItShows:
        'Mounted iron colliery pithead winding wheels standing on reclaimed open grassland at Berryhill Fields in January 2006.',
      whyItMatters:
        'Marks the Adderley Green and Mossfield coalfield skyline after Mossfield Colliery closed between 1961 and 1963.',
    },
    {
      file: 'commons_2026_the_1942_sneyd_colliery_disaster_memor.jpg',
      paragraphIndex: 17,
      whatItShows: 'The 1942 Sneyd Colliery Disaster Memorial plaque in Burslem.',
      whyItMatters:
        "Keeps the memory of all fifty-seven miners lost on New Year's Day 1942 visible in stone for future generations.",
    },
  ],
  'young-river-trent': [
    {
      file: 'pasttrack_1910_source_of_the_river_trent_biddulph_moo_40170.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The spring headwaters of the River Trent on Biddulph Moor photographed around 1910–1911.',
      whyItMatters:
        'Traces the narrow Bucknall Park stream back to its hillside source just a few miles north above Milton.',
    },
    {
      file: 'bgs_1906_sheet123_stoke_upon_trent_solid_1003264.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The 1906 British Geological Survey Solid edition Sheet 123 mapping the North Staffordshire Coalfield beneath Stoke-on-Trent.',
      whyItMatters:
        'Charts the Pennine Middle Coal Measures bedrock laid down more than 310 million years ago beneath the River Trent valley.',
    },
    {
      file: 'geograph_2019_botany_bay_bridge_north_east_of_ha_6341170.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Botany Bay Bridge crossing the upper River Trent near Bucknall in September 2019.',
      whyItMatters:
        'Shows how tightly historic stone crossings, pasture, and water share this narrow Staffordshire valley floor.',
    },
    {
      file: 'commons_2009_disused_railway_bridge_river_trent_1500192.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The disused Biddulph Valley railway bridge spanning the young River Trent near Bucknall Park in September 2009.',
      whyItMatters:
        'Shows how Victorian coal trains once rumbled straight over the narrow stream that carved the valley.',
    },
    {
      file: 'pasttrack_1964_river_trent_33007.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Bert Bentley’s October 1964 view of the River Trent curving between Leek Road and the old railway embankment.',
      whyItMatters:
        'Captures the older, wilder meandering channel across the meadow eight years before the 1972 realignment.',
    },
    {
      file: 'geograph_2009_river_trent_downstream_of_the_a50_1501783.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The River Trent gathering pace downstream of the A50 in Stoke-on-Trent in September 2009.',
      whyItMatters:
        'Follows the young river south after it passes Bucknall’s flood-monitoring gauge on its journey toward the sea.',
    },
    {
      file: 'commons_2009_river_trent_waterside_park_1500142.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The managed River Trent leaving Waterside Park beside Bucknall Bridge on Leek Road in September 2009.',
      whyItMatters:
        'Shows the modern channel watched after every moorland storm right beside Bucknall’s footbridge.',
    },
  ],
  'finney-gardens-brass-bands': [
    {
      file: 'potteries_1898_map_finney_gardens.png',
      paragraphIndex: 2,
      whatItShows:
        'An 1898 large-scale map tracing the sixteen-acre layout of Finney Gardens beside the River Trent and Bucknall station.',
      whyItMatters:
        'Maps Theophilus Cartlidge’s Victorian pleasure grounds at the height of their summer rose shows, brass bands, and footraces.',
    },
    {
      file: 'potteries_1950s_aerial_leek_road_finney.png',
      paragraphIndex: 8,
      whatItShows:
        'A 1950s aerial view showing the curve of Leek Road beside the levelled parkland and pitches of the former Finney Gardens hollow.',
      whyItMatters:
        'Shows the broad, flat recreation ground created after municipal tipping began in 1925 and accelerated in 1935.',
    },
    {
      file: 'flickr_1956_35913183623_rally_in_the_bucknall_park_1956.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A crowded 1956 public rally gathered on the levelled green playing fields of Bucknall Park.',
      whyItMatters:
        'Shows how the filled-in Victorian hollow grew into the open community park still enjoyed by Bucknall families.',
    },
    {
      file: 'commons_2010_new_finney_gardens_1878497.jpg',
      paragraphIndex: 10,
      whatItShows:
        'The New Finney Gardens public house standing beside Bucknall Road in April 2010, right opposite the old valley grounds.',
      whyItMatters:
        'Keeps the Victorian pleasure ground’s name alive on the modern streetscape long after the bandstands and running track disappeared.',
    },
  ],
  'carmountside-and-bucknall-war-memorials': [
    {
      file: 'pasttrack_1915_north_staffordshire_regiment_soldiers_27565.jpg',
      paragraphIndex: 1,
      whatItShows:
        'North Staffordshire Regiment soldiers resting behind the lines in Belgium in September 1915.',
      whyItMatters:
        'Pictures local county troops overseas, far from the clay yards and kilns of Hanley and Bucknall.',
    },
    {
      file: 'europeana_b4c_38_harry_coppelman.jpg',
      paragraphIndex: 2,
      whatItShows: 'A First World War portrait of Hanley serviceman Harry Coppelman.',
      whyItMatters:
        'Puts a human face to the Hanley families whose sons served alongside neighbours from Bucknall and Northwood.',
    },
    {
      file: 'pasttrack_1915_the_dyke_brothers_machine_gun_corps_27614.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Hanley’s Dyke brothers photographed together in Machine Gun Corps uniform around 1915–1916.',
      whyItMatters:
        'Shows how single Potteries households sent multiple sons to the front, echoing Bucknall’s Oates brothers.',
    },
    {
      file: 'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A First World War military funeral procession passing Milton crossroads along Leek Road around 1915–1920.',
      whyItMatters:
        'Captures the quiet grief that met wartime processions moving through the corridor’s own villages.',
    },
    {
      file: 'geograph_2026_hanley_war_memorial_8455784.jpg',
      paragraphIndex: 7,
      whatItShows: 'Hanley War Memorial photographed in 2026.',
      whyItMatters:
        'Links Hanley’s civic memorial with Bucknall’s stone obelisk and the parish memorials along the corridor.',
    },
    {
      file: 'flickr_2022_52066686095_grey_day_modernism_carmountside_cremator.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The 1938 modernist brick chapels and tower of Carmountside Crematorium photographed in 2022.',
      whyItMatters:
        'Shows the distinctive civic landmark built on the hillside north of Bucknall just before the Second World War.',
    },
    {
      file: 'flickr_39205757732.jpg',
      paragraphIndex: 10,
      whatItShows:
        'The Commonwealth War Graves Commission Second World War stone screen wall at Carmountside Crematorium in 2017.',
      whyItMatters:
        'Honours Second World War airmen, sailors, and soldiers cremated at Stoke-on-Trent.',
    },
    {
      file: 'flickr_2018_39205759582_carmountside_ww2_fallen_panel_1.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Panel 1 of the Carmountside Crematorium Second World War Fallen Memorial, photographed in 2018.',
      whyItMatters:
        'Shows the engraved stone roll of names preserved inside the quiet hillside memorial court.',
    },
    {
      file: 'mace_b4c_74_midlands_news_02021959_amalgamation.jpg',
      paragraphIndex: 12,
      whatItShows:
        'A 2 February 1959 Midlands News still recording the amalgamation of the North and South Staffordshire Regiments.',
      whyItMatters:
        'Marks the closing chapter of the North Staffordshire Regiment in which so many corridor men served.',
    },
  ],
  'village-school-and-st-marys': [
    {
      file: 'pasttrack_1955_1956_st_marys_church_bucknall_49558.jpg',
      paragraphIndex: 0,
      whatItShows: 'St Mary’s Parish Church in Bucknall standing in winter snow during 1955–1956.',
      whyItMatters:
        'Shows the hilltop churchyard heart of an ancient farming ridge already recorded as Buchenole in 1086.',
    },
    {
      file: 'pasttrack_1900_1920_brook_house_bucknall_11571.jpg',
      paragraphIndex: 3,
      whatItShows:
        'William Blake’s early-twentieth-century photograph of historic Brook House in Bucknall.',
      whyItMatters:
        'Illustrates the older rural lanes and farmhouses that surrounded Bucknall’s endowed 1719 charity school.',
    },
    {
      file: 'flickr_2015_22822366463_mary_church_bucknall.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Ward and Son’s 1856 stone St Mary’s Church in Bucknall village photographed in 2015.',
      whyItMatters:
        'Shows the sturdy Victorian church that anchored Bucknall village life beside the National School and churchyard.',
    },
    {
      file: 'flickr_2009_3635409014_staffordshire_bagnall.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The stone tower and exterior of St Chad’s Church on Bagnall village green, photographed in May 2009.',
      whyItMatters:
        'Frames Bucknall’s hilltop twin chapelry, surrounded by eleven protected landmarks above the eastern ridge.',
    },
    {
      file: 'pasttrack_1964_bucknall_parish_church_hall_39145.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Bert Bentley’s October 1964 photograph of Bucknall Parish Church Hall fronting Werrington Road.',
      whyItMatters:
        'Shows the post-war parish hall completed in 1956 under Rector E. K. Victor Pearce and architects R. Scrivener and Sons.',
    },
  ],
  'corridor-inns-and-pubs': [
    {
      file: 'pasttrack_1775_the_raven_sneyd_street_burslem_392.jpg',
      paragraphIndex: 0,
      whatItShows: 'A late eighteenth-century engraving of The Raven inn on Sneyd Street, Burslem.',
      whyItMatters:
        'Shows the timbered coaching-era Potteries inn architecture that sheltered travellers alongside north Pirehill’s early licensed alehouses.',
    },
    {
      file: 'pasttrack_1920_windmill_inn_werrington_48824.jpg',
      paragraphIndex: 3,
      whatItShows: 'The Windmill Inn at Werrington photographed around 1920–1923.',
      whyItMatters:
        'Captures the eastern ridge wayside inn above Bucknall just as early motor buses began replacing horse carts along the moorland road.',
    },
    {
      file: 'commons_2014_trent_tavern_bucknall_4068633.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Trent Tavern near Bucknall crossroads photographed in July 2014.',
      whyItMatters:
        'Anchors the roadside pub where Victorian friendly societies held monthly club nights and lodge meetings.',
    },
    {
      file: 'commons_2017_red_lion_bucknall_5441392.jpg',
      paragraphIndex: 5,
      whatItShows: 'The Red Lion public house on Ruxley Road in Bucknall village in June 2017.',
      whyItMatters:
        'Preserves the village inn that served as a solemn coroner’s court after the May 1881 Lillydale Colliery disaster.',
    },
    {
      file: 'flickr_2009_4241152513_botteslow_arms.jpg',
      paragraphIndex: 6,
      whatItShows: 'The Botteslow Arms public house along the Botteslow corridor in 2009.',
      whyItMatters:
        'Connects directly to beerseller James Dabbs’s 1875 Botteslow Arms trade beside the Leek Road turnpike, canal, and brickyards.',
    },
    {
      file: 'flickr_2019_46813995314_are_you_ready_for_an_unusual_greetin.jpg',
      paragraphIndex: 7,
      whatItShows: 'The Masons Arms public house on Dilke Street in Northwood in April 2019.',
      whyItMatters:
        'Shows the corner-plot architecture of a surviving Victorian back-street local built steps from Northwood’s factory shifts.',
    },
    {
      file: 'pasttrack_1951_borough_hotel_trinity_street_hanle_6892.jpg',
      paragraphIndex: 8,
      whatItShows: 'The Borough Hotel on Trinity Street, Hanley, photographed in 1951.',
      whyItMatters:
        'Contrasts Hanley’s grander town-centre hotels, licensed each year at brewster sessions, with the surrounding back-street beerhouses.',
    },
    {
      file: 'thepotteries_1900_streets_hanley_huntbach_st_grapes.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The Grapes public house on Huntbach Street in Hanley in the early twentieth century.',
      whyItMatters:
        'Illustrates the bustling Hanley corner pubs that regional brewers like Parker’s and Ind Coope competed to tie to their taps.',
    },
    {
      file: 'flickr_2019_40558127453_a_third_incarnation.jpg',
      paragraphIndex: 10,
      whatItShows: 'The former Holly Bush public house in Northwood photographed in April 2019.',
      whyItMatters:
        'Shows how older brick corner locals in Northwood adapted into new community uses long after calling last orders.',
    },
    {
      file: 'flickr_undated_53364906323_caught_before_converted.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The former Miners Arms public house on Millrise Road in Milton, photographed shortly before conversion.',
      whyItMatters:
        'Traditional roadside pubs like the Miners Arms carried on the centuries-old role of corridor taprooms where neighbours gathered after shifts.',
    },
    {
      file: 'geograph_2011_the_foxley_at_milton_stoke_on_trent_2486741.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Foxley public house at Foxley Lane and Milton Road beside the Caldon Canal winding hole in May 2011.',
      whyItMatters:
        'Like the 1834 directory inns of Bucknall, canalside pubs at Milton anchored daily trade for boatmen, miners, and road travellers alike.',
    },
  ],
  'bucknall-hospital-and-ash-hall': [
    {
      file: 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Elijah Jones’s 1902 architectural block plan of the Hanley, Stoke and Fenton Joint Infectious Diseases Hospital at Bucknall.',
      whyItMatters:
        'Shows how detached fever pavilions were spaced across wide lawns so hillside breezes could separate infectious wards.',
    },
    {
      file: 'flickr_2016_29940589385_bucknall_hospital_stoke_on_trent_sta.jpg',
      paragraphIndex: 3,
      whatItShows:
        'One of the detached red-brick fever ward blocks at Bucknall Isolation Hospital on Eaves Lane, photographed in September 2016.',
      whyItMatters:
        'Illustrates the airy ward architecture that cut scarlet fever mortality to 1.6 percent in 1894.',
    },
    {
      file: 'flickr_2016_29646633540_bucknall_hospital_stoke_on_trent_sta.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The main red-brick entrance range of the 1886 Bucknall Isolation Hospital off Eaves Lane in September 2016.',
      whyItMatters:
        'Shows the gateway that welcomed rising waves of scarlet fever admissions after smallpox was excluded in 1897.',
    },
    {
      file: 'flickr_2016_29857448721_bucknall_hospital_stoke_on_trent_s.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The wider Bucknall Hospital grounds and spaced ward ranges off Eaves Lane, photographed in September 2016.',
      whyItMatters:
        'Captures the generous hillside site that expanded to 161 beds and 776 patients by 1913.',
    },
    {
      file: 'flickr_2016_29314085563_bucknall_hospital_stoke_on_trent_staffor.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Bucknall Hospital’s brick ward ranges on the Eaves Lane ridge, photographed in 2016.',
      whyItMatters:
        'Preserves the complex that shifted from childhood fevers to a 32-bed Chest Ward for miners and potters in 1963.',
    },
    {
      file: 'commons_2012_bucknall_hospital_4255253.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Bucknall Hospital’s Victorian red-brick buildings and entrance gate on Eaves Lane in September 2012.',
      whyItMatters:
        'Records the original nineteenth-century brickwork still standing guard after decades of NHS and Abbey View Rehab care.',
    },
    {
      file: 'commons_2013_bucknall_hospital_waiting_hall_3569677.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The old Waiting Hall pavilion at Bucknall Hospital off Eaves Lane in July 2013.',
      whyItMatters:
        'Preserves a final glimpse of the hillside pavilion design just before clearance made way for modern housing.',
    },
    {
      file: 'flickr_undated_29646460230_bucknall_hospital_stoke_on_trent_s.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The red-brick pavilion buildings of Bucknall Hospital off Eaves Lane, opened in 1886 for infectious diseases across Hanley, Stoke, and Longton.',
      whyItMatters:
        'Set on high ground away from crowded terraces, these isolation wards answered the 1880 push to halt scarlet fever, typhoid, and diphtheria.',
    },
  ],
  'medieval-buckenhale-manor-and-subsidies': [
    {
      file: 'pasttrack_1964_great_eaves_farm_bucknall_38855.jpg',
      paragraphIndex: 2,
      whatItShows:
        'October 1964 Bert Bentley photograph of Great Eaves Farm on the ridge above Bucknall.',
      whyItMatters:
        'Captures the open hillside farmstead landscape of the Eaves before modern estates reached the ridge.',
    },
    {
      file: 'geograph_2012_path_along_the_side_of_the_riv_3236236.jpg',
      paragraphIndex: 6,
      whatItShows:
        'November 2012 view of the path following the young River Trent between Bucknall and Botteslow.',
      whyItMatters:
        'Shows the valley waterway that powered the working Buckenhale water-mill valued in the 1327 and 1328 estate surveys.',
    },
    {
      file: 'commons_2015_farmland_near_simfields_bucknall_4533105.jpg',
      paragraphIndex: 7,
      whatItShows:
        "June 2015 view across open pastureland beside Simfields Moated Site on Bucknall's eastern edge.",
      whyItMatters:
        'Gives a clear sense of the medieval farmland that supported the taxpayers listed on the 1327 and 1332 rolls.',
    },
    {
      file: 'commons_2014_brookhouse_lane_bucknall_4189097.jpg',
      paragraphIndex: 15,
      whatItShows:
        'September 2014 view along Brookhouse Lane winding through the rural fringe of Bucknall.',
      whyItMatters:
        'Follows the ancient country lanes linking medieval homesteads and moated enclosures along the parish edge.',
    },
  ],
  'monks-of-hulton-abbey': [
    {
      file: 'flickr_2008_2318069179_hulton_abbey_stoke_on_trent.jpg',
      paragraphIndex: 0,
      whatItShows:
        'March 2008 view of the excavated sandstone foundations of Hulton Abbey on the Abbey Hulton valley floor.',
      whyItMatters:
        "Reveals the quiet monastic footprint where Baron Henry de Audley's white monks settled in 1219.",
    },
    {
      file: 'commons_2015_hulton_abbey_foundations_4393311.jpg',
      paragraphIndex: 3,
      whatItShows:
        'March 2015 view across the low sandstone church and cloister foundations of Hulton Abbey.',
      whyItMatters:
        'Frames the excavated burial ground where archaeologists uncovered ninety-one graves, a wax chalice, and prehistoric flints.',
    },
    {
      file: 'commons_2015_hulton_abbey_stone_blocks_4393327.jpg',
      paragraphIndex: 7,
      whatItShows:
        'March 2015 photograph of weathered carved medieval sandstone blocks resting on the abbey grass.',
      whyItMatters:
        'Offers a tangible reminder of the dressed masonry dismantled after 1538 and reused across local farms.',
    },
    {
      file: 'commons_2009_river_trent_downstream_abbey_farm_1500085.jpg',
      paragraphIndex: 9,
      whatItShows:
        'September 2009 view of the young River Trent flowing between wooded banks downstream of Abbey Farm.',
      whyItMatters:
        'Anchors the valley boundary line walked by Ordnance Survey teams across Abbey Hulton and Rushton Grange in 1851.',
    },
    {
      file: 'thepotteries_1940_listed_abbey_hulton_map_1940_farm_abbey.jpg',
      paragraphIndex: 10,
      whatItShows:
        '1940 map of Abbey Farm House on Birches Head Road beside the medieval Hulton Abbey precinct.',
      whyItMatters:
        "Records the Sneyd estate's historic farmstead eleven years before the 1951 Keele auction broke up the manor.",
    },
    {
      file: 'pasttrack_1964_hulton_abbey_33113.jpg',
      paragraphIndex: 11,
      whatItShows:
        'October 1964 Bert Bentley photograph of the Hulton Abbey ruins at Carmountside.',
      whyItMatters:
        'Shows the medieval church footings emerging from the turf as post-war Abbey Hulton estates grew around them.',
    },
    {
      file: 'flickr_undated_33252492575_parts_of_a_old_building_potteries.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Carved medieval stonework fragments recovered from Hulton Abbey on display at the Potteries Museum and Art Gallery.',
      whyItMatters:
        'These weathered stone carvings are physical survivors of the wealthy Cistercian house whose abbots fought so fiercely over moorland estates.',
    },
    {
      file: 'potteries_1880_abbey_hulton_map.jpg',
      paragraphIndex: 8,
      whatItShows:
        'An 1880 Ordnance Survey map showing Hulton Abbey Farm and open rural fields across Abbey Hulton during the Sneyd estate era.',
      whyItMatters:
        'It shows how completely rural the old abbey lands remained in the late nineteenth century, more than three centuries after the monks surrendered the house.',
    },
  ],
  'bagnall-and-corridor-churches': [
    {
      file: 'pasttrack_1834_bagnall_church_water_colour_painting_7172.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An 1834 watercolour of St Chad’s Church at Bagnall on the upland ridge north-east of Hanley.',
      whyItMatters:
        'Preserves the crisp stone outline of Bagnall’s hilltop church in the very year it was rebuilt for the joint Bucknall-cum-Bagnall parish.',
    },
    {
      file: 'commons_2008_bagnall_parish_church_geograph_1046413.jpg',
      paragraphIndex: 2,
      whatItShows: 'St Chad’s Church approached across Bagnall village green in May 2008.',
      whyItMatters:
        'Shows the quiet stone tower and churchyard cross that anchored Bucknall-cum-Bagnall for generations.',
    },
    {
      file: 'commons_2007_stafford_arms_bagnall_geograph_339316.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The Grade II listed Stafford Arms inn opposite St Chad’s Church on Bagnall village green.',
      whyItMatters:
        'Highlights the preserved historic ensemble of eleven Grade II listed landmarks clustered around Bagnall green.',
    },
    {
      file: 'potteries_1879_mission_church_of_st_simon_and_mission_church.jpg',
      paragraphIndex: 5,
      whatItShows:
        'The Mission Church of St Simon and St Jude on Beresford Street, Shelton, photographed around 1879–1895.',
      whyItMatters:
        'Shows the modest Victorian mission buildings planted in fast-growing Shelton and Hanley streets before permanent churches were erected.',
    },
    {
      file: 'commons_2017_st_matthew_birches_head_012.jpg',
      paragraphIndex: 8,
      whatItShows: 'St Matthew’s Church in Birches Head, photographed in May 2017.',
      whyItMatters:
        'Shows the brick parish church finished by Tom Foster and Sons in 1959 to serve Birches Head’s growing terraces.',
    },
    {
      file: 'commons_2019_st_stephens_bentilee_013.jpg',
      paragraphIndex: 11,
      whatItShows: 'St Stephen’s Parish Church in Bentilee, photographed in July 2019.',
      whyItMatters:
        'Captures the bold post-war modernist Anglican church built for Bentilee’s new estate, contrasting with Victorian stone towers down in Hanley.',
    },
    {
      file: 'geograph_2024_st_john_the_evangelist_hanley_7745120.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The Grade II* listed Church of St John the Evangelist in Hanley in March 2024, built in 1737 and closed in 1985.',
      whyItMatters:
        'Standing close to Hanley’s Victorian Catholic and Anglican parishes, St John’s reflects the centuries of layered church building across the town.',
    },
    {
      file: 'geograph_2024_window_of_st_john_the_evangelist_han_7745119.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Close-up detail of an arched window on Grade II* listed St John the Evangelist in Hanley, photographed in March 2024.',
      whyItMatters:
        'Fine stonework and Georgian glazing in central Hanley endured even as growing suburbs like Birches Head and Abbey Hulton built newer churches.',
    },
  ],
  'hazelhurst-aqueduct-and-upper-caldon': [
    {
      file: 'pasttrack_1960_the_weir_knypersley_pool_5456.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1960 photograph of the stone weir at Knypersley Pool, a key upland feeder reservoir.',
      whyItMatters:
        'Shows how Georgian engineers stored moorland water to keep the Caldon Canal summit flowing through dry summers.',
    },
    {
      file: 'pasttrack_1960_stockton_brook_top_lock_endon_13520.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1960s view of Stockton Brook Top Lock with its lock cottage and small canal warehouses.',
      whyItMatters:
        'Documents the summit of the five-lock flight that lifted narrowboats out of Milton toward Endon.',
    },
    {
      file: 'pasttrack_1910_working_narrow_boat_caldon_canal_stockto_30468.jpg',
      paragraphIndex: 3,
      whatItShows:
        "William Blake's 1910–1920 photograph of a working narrowboat gliding along the Caldon Canal at Stockton Brook.",
      whyItMatters:
        'Captures everyday commercial boatmen hauling freight along the upper cut before leisure boating took over.',
    },
    {
      file: 'pasttrack_1965_victoria_mill_stanley_moss_lane_st_33330.jpg',
      paragraphIndex: 4,
      whatItShows:
        'August 1965 photograph of Victoria Mill on Stanley Moss Lane near Stanley Pool.',
      whyItMatters:
        'Illustrates the rural water-milling landscape around Stanley Pool that shared streams with the canal feeders.',
    },
    {
      file: 'pasttrack_1964_leek_canal_tunnel_31653.jpg',
      paragraphIndex: 5,
      whatItShows: 'April 1964 view of the brick portal of Leek Canal Tunnel on the Leek Branch.',
      whyItMatters:
        'Records the northern branch tunnel authorised by the 1797 Act just before volunteer restoration saved the route.',
    },
    {
      file: 'geograph_2020_hazelhurst_aqueduct_6414693.jpg',
      paragraphIndex: 6,
      whatItShows:
        '2020 photograph of Hazelhurst Aqueduct carrying the Leek Branch directly above the main Caldon Canal.',
      whyItMatters:
        'Shows the Grade II Georgian water-over-water crossing where one narrowboat can sail over another.',
    },
    {
      file: 'commons_2004_below_hazelhurst_locks_61740.jpg',
      paragraphIndex: 7,
      whatItShows:
        '2004 view looking down the Caldon Canal below Hazelhurst Locks toward the valley.',
      whyItMatters:
        'Traces the steep lock flight dropping from the junction down into the wooded Churnet gorge.',
    },
    {
      file: 'commons_2012_cheddleton_flint_mill_geograph_2836146.jpg',
      paragraphIndex: 8,
      whatItShows:
        'March 2012 view of Grade II* listed Cheddleton Flint Mill beside the Caldon Canal and River Churnet.',
      whyItMatters:
        "Preserves the water-powered wet flint-grinding mills built on Thomas Benson's life-saving 1726 and 1731 patents.",
    },
    {
      file: 'geograph_1983_cheddleton_station_1983_3846882.jpg',
      paragraphIndex: 9,
      whatItShows:
        '1983 photograph of Cheddleton Station along the Churnet Valley Railway corridor.',
      whyItMatters:
        'Shows the Victorian railway station that shared coal and limestone traffic with the canal and now hosts heritage steam.',
    },
    {
      file: 'crt_r2633.jpg',
      paragraphIndex: 10,
      whatItShows:
        '1910 archival photograph of the narrowboat Dorothy loading limestone at Froghall Wharf.',
      whyItMatters:
        'Proves the real working stone cargo that justified building the entire upper Caldon Canal.',
    },
    {
      file: 'crt_w3_015_bw192_3_2_1_5_22_view_of_the_river_churnet_sectio.jpg',
      paragraphIndex: 11,
      whatItShows:
        'September 1954 Canal & River Trust view along the River Churnet section of the Caldon Canal.',
      whyItMatters:
        'Captures the quiet moorland reach shortly before dereliction and the landmark 1974 volunteer restoration.',
    },
    {
      file: 'pasttrack_1910_30444_lime_kilns_and_canal_wharf_froghall.jpg',
      paragraphIndex: 0,
      whatItShows: 'The lime kilns and Caldon Canal wharf at Froghall around 1910 to 1912.',
      whyItMatters:
        'Froghall limestone was the exact cargo that justified carving the Caldon Canal into the Moorlands under the Georgian Acts of 1776, 1783, and 1802.',
    },
  ],
  '962-leek-road-trent-terrace': [
    {
      file: 'pasttrack_1964_trent_terrace_front.png',
      paragraphIndex: 0,
      whatItShows:
        'Bert Bentley’s October 1964 view along the unbroken 41-bay red-brick frontage of Trent Terrace.',
      whyItMatters:
        'Shows the full sweep of the forty-one Edwardian brick bays built around 1900 along old Abbey Road and Leek Road.',
    },
    {
      file: 'rear_elevation_956.png',
      paragraphIndex: 1,
      whatItShows:
        'The rear elevation of neighbouring No. 956 Leek Road showing English Garden Wall brickwork and a canted bay.',
      whyItMatters:
        'Illustrates the matched English Garden Wall rear construction shared across the southern bays of the terrace.',
    },
    {
      file: 'os_plan_964_962.png',
      paragraphIndex: 2,
      whatItShows:
        'Large-scale Ordnance Survey plot plan of 962 and 964 Leek Road backing directly onto the former mineral railway line.',
      whyItMatters:
        'Maps the exact bay-thirteen footprint between Leek Road and the old Biddulph Valley railway embankment.',
    },
    {
      file: 'ia_1913_john_bull_16_trent_terrace.png',
      paragraphIndex: 4,
      whatItShows:
        'Printed 19 July 1913 John Bull prize list naming W. Callear at 16 Trent Terrace, Hanley.',
      whyItMatters:
        'Provides the earliest exact-date Hanley postal record for Trent Terrace and lowers its proved old house numbering to number 16.',
    },
    {
      file: 'ia_1925_ceramic_society_38_trent_terrace.png',
      paragraphIndex: 6,
      whatItShows:
        'Printed 1925 Transactions of the Ceramic Society membership entry listing H. F. Cooper at 38 Trent Terrace, Hanley.',
      whyItMatters:
        'Documents an interwar resident linked to North Staffordshire’s ceramic technical community living at old number 38 from 1921 to 1925.',
    },
    {
      file: 'tna_ir132_6_bucknall.png',
      paragraphIndex: 10,
      whatItShows:
        'The 1910–1915 Inland Revenue Valuation Office record-map catalogue entry for Bucknall covering Trent Terrace.',
      whyItMatters:
        'Points directly to the historic valuation plans and field books needed to match 962 Leek Road back to its original pre-1950s house number.',
    },
  ],
  'hardmans-tar-works-milton-works': [
    {
      file: 'pasttrack_1900_1910_hardmans_railway_bridge_milton_30530.jpg',
      paragraphIndex: 3,
      whatItShows:
        "Early 1900s view of Josiah Hardman's private railway wagons crossing the Caldon Canal bridge at Milton.",
      whyItMatters:
        "Shows how Hardman's tar works bridged the canal to shunt chemical wagons straight onto the Leek branch railway.",
    },
    {
      file: 'pasttrack_1964_milton_aluminium_works_redhills_33196.jpg',
      paragraphIndex: 5,
      whatItShows:
        'June 1964 Bert Bentley photograph of the British Aluminium rolling mills along Redhills Road in Milton.',
      whyItMatters:
        "Captures the sprawling light-metal sheds that grew from British Aluminium's Milton opening into a major local employer.",
    },
    {
      file: 'pasttrack_1964_shraff_tip_at_bullers_electrical_porcelain_33176.jpg',
      paragraphIndex: 7,
      whatItShows:
        "June 1964 Bert Bentley photograph of the white shraff tip at Bullers' electrical porcelain works in Milton.",
      whyItMatters:
        "Reveals the mountains of broken white insulator porcelain fired beside the railway for Britain's power lines.",
    },
    {
      file: 'flickr_34277940934.jpg',
      paragraphIndex: 9,
      whatItShows:
        '2017 photograph of disused industrial railway rails still set across Leek Road at Milton.',
      whyItMatters:
        "Preserves a visible metal trace of the busy factory sidings that once served Hardman's, British Aluminium, and Bullers.",
    },
    {
      file: 'geograph_2011_caldon_canal_south_of_milton_stoke_o_2486132.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The Caldon Canal south of Milton in May 2011 running past the industrial works along Redhills Road.',
      whyItMatters:
        'This tight squeeze between canal, road, and factory yards shows why Milton became an ideal hub for tar distilling, metalworking, and ceramics.',
    },
  ],
  'bentilee-ubberley-postwar-renewal': [
    {
      file: 'geograph_2006_bentilee_342697.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Sweeping hillside avenues of post-war council housing across Bentilee, photographed in January 2006.',
      whyItMatters:
        'Shows how open grazing land east of Bucknall became one of Britain’s largest post-war council estates after the 1951 Ubberley Road order.',
    },
    {
      file: 'flickr_1968_8671497023_bentilee_1968.jpg',
      paragraphIndex: 4,
      whatItShows: 'Everyday street life on the young Bentilee estate in 1968.',
      whyItMatters:
        'Captures the bustling hilltop avenues in the decade after the 1962–1963 National Coal Board deal brought incoming pit families to Bentilee.',
    },
    {
      file: 'commons_2019_bentilee_shopping_centre_014.jpg',
      paragraphIndex: 5,
      whatItShows: 'Bentilee’s planned neighbourhood shopping precinct, photographed in July 2019.',
      whyItMatters:
        'Links to the Dawlish Drive shopping precinct and General Post Office that gave Ubberley and Bentilee residents local shops and postal services.',
    },
    {
      file: 'commons_2019_bentilee_community_centre_6212250.jpg',
      paragraphIndex: 6,
      whatItShows: 'Bentilee Community Centre photographed in July 2019.',
      whyItMatters:
        'Marks the civic gathering hall that helped turn newly built estate streets into a tight-knit neighbourhood.',
    },
    {
      file: 'commons_2019_berryhill_working_men_s_club_benti_6212387.jpg',
      paragraphIndex: 7,
      whatItShows: 'Berryhill Working Men’s Club on Bentilee, photographed in July 2019.',
      whyItMatters:
        'Shows one of the hilltop working men’s clubs where mining and pottery families gathered for darts, concerts, and weekend socials.',
    },
    {
      file: 'flickr_1985_7421473346_depressingly_dull_day_in_dividy.jpg',
      paragraphIndex: 8,
      whatItShows: 'Dividy Road in 1985 linking Bucknall village up toward the Bentilee estate.',
      whyItMatters:
        'Documents the main bus artery that carried PMT and Stoniers passengers between the hilltop estate and Hanley’s potbanks.',
    },
    {
      file: 'commons_2013_chelmsford_drive_bentilee_3561683.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Wide curved avenues and front gardens along Chelmsford Drive in Bentilee, July 2013.',
      whyItMatters:
        'Illustrates the airy post-war streetscape that emerged under cleaner skies after Stoke-on-Trent’s 1962 and 1966 Smoke Control Orders.',
    },
    {
      file: 'commons_2013_disused_social_club_bentilee_3562806.jpg',
      paragraphIndex: 10,
      whatItShows: 'A closed social club on Bentilee photographed in July 2013.',
      whyItMatters:
        'Records the later decades of change on the post-war estate as older social halls closed alongside fresh urban regeneration.',
    },
  ],
  'hanley-etruria-gasworks-and-junction': [
    {
      file: 'pasttrack_1969_etruria_gasworks_17655.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Towering coal-gas holders at Etruria Gasworks photographed between 1969 and 1971.',
      whyItMatters:
        'Shows the massive gasworks complex that lit Hanley and Bucknall streets before electric switches took over.',
    },
    {
      file: 'commons_2004_the_start_of_the_caldon_canal_315837.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The junction basin at Etruria where the Caldon Canal branches east off the Trent and Mersey Canal in 2004.',
      whyItMatters:
        'Frames the exact waterway turning that fed coal, clay, and lime boats into the Hanley industrial valley.',
    },
    {
      file: 'potteries_1969_hanley_electricity_works_bethesda_road_h_image.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1969 view of Hanley’s red-brick 1894 municipal electricity works on Bethesda Road.',
      whyItMatters:
        'Preserves the Victorian generating station the Mayor of Hanley switched on in July 1894.',
    },
    {
      file: 'bfa_eaw020980.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A 1949 Aerofilms aerial photograph looking across the sprawling gasholders and yards of Etruria Gas Works.',
      whyItMatters:
        'Shows the centralised gasworks that Stoke-on-Trent brought under municipal ownership through the 1922 Gas Consolidation Act.',
    },
    {
      file: 'bfa_eaw020983.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A closer 1949 Aerofilms aerial view of part of Etruria Gas Works, its retort houses, and neighbouring rail sidings.',
      whyItMatters:
        'Captures the post-war gasworks at full stretch just as Parliament approved fresh Stoke-on-Trent gas orders in 1946–1949.',
    },
    {
      file: 'bfa_1933_epw042670_electricity_works_flint_mills_caldon_canal.jpg',
      paragraphIndex: 7,
      whatItShows:
        'An August 1933 aerial view of Stoke-on-Trent Corporation Electricity Works steaming beside the Caldon Canal and flint mills.',
      whyItMatters:
        'Shows how the generating station pulled cooling water directly from the canal cut to keep its turbines turning.',
    },
    {
      file: 'flickr_1975_40239873532_etruria_former_junction.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Former railway lines and industrial sidings at Etruria Junction photographed in 1975.',
      whyItMatters:
        'Records the busy rail interchange that once rolled coal wagons straight to the gasworks and generating boilers.',
    },
    {
      file: 'commons_2024_aerial_hanley_park.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A September 2024 aerial view over Hanley Park and the Caldon Canal beside the former Ridgway Road power station.',
      whyItMatters:
        'Reveals clean modern skies over the valley decades after Smoke Control Orders cleared the winter smog.',
    },
    {
      file: 'flickr_1928_55277711553_city_of_stoke_on_trent_inauguratio.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A commemorative 1928 booklet cover marking Prime Minister Stanley Baldwin’s inauguration of centralised gas manufacture at Etruria Gas Works.',
      whyItMatters:
        'Centralising gas production at Etruria was the direct next step after the six towns pooled their municipal power and utility ledgers.',
    },
  ],
  'corridor-nonconformist-chapels': [
    {
      file: 'pasttrack_1962_hanley_tabernacle_town_road_hanley_38309.jpg',
      paragraphIndex: 1,
      whatItShows: 'Hanley Tabernacle on Town Road photographed in October 1962.',
      whyItMatters:
        'Shows the historic Independent chapel whose baptism books began in 1786 and whose doors licensed nonconformist weddings from 1837.',
    },
    {
      file: 'thepotteries_1800s_bethesda_conference_church.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A nineteenth-century engraving of Bethesda Methodist New Connexion Chapel in Hanley.',
      whyItMatters:
        'Captures the sweeping 1819 classical rebuilding on Albion Street that earned Bethesda its nickname as the Cathedral of the Potteries.',
    },
    {
      file: 'pasttrack_1964_leigh_memorial_chapel_milton_33177.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Leigh Memorial Methodist Chapel on Leek Road, Milton, photographed in June 1964.',
      whyItMatters:
        'Illustrates how village chapels lined the Leek Road corridor beyond Hanley, serving growing congregations in Bucknall, Milton, and Abbey Hulton.',
    },
    {
      file: 'flickr_2019_40558125583_cubs_scouts_and_jumble_sales.jpg',
      paragraphIndex: 5,
      whatItShows: 'Trinity Wesleyan Methodist Chapel on Keelings Road in Northwood in April 2019.',
      whyItMatters:
        'Preserves the neighbourhood Wesleyan chapel and Sunday-school hall that anchored choirs, youth groups, and jumble sales along Keelings Road.',
    },
    {
      file: 'pasttrack_1964_birch_terrace_synagogue_hanley_38288.jpg',
      paragraphIndex: 8,
      whatItShows: 'Birch Terrace Synagogue in Hanley photographed in February 1964.',
      whyItMatters:
        'Shows how Hanley’s diverse religious landscape reached beyond Methodism to include Stoke-on-Trent’s historic Jewish community.',
    },
    {
      file: 'pasttrack_1949_bethesda_chapel_hanley_6601.jpg',
      paragraphIndex: 9,
      whatItShows: 'Bethesda Chapel on Albion Street, Hanley, photographed in April 1949.',
      whyItMatters:
        'Shows the flagship chapel still thriving two decades after Hanley’s 1928 conference and the 1929 Methodist Union Act.',
    },
    {
      file: 'flickr_2008_35489064615_51635_stoke_on_trent_bethesda_chapel.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The restored classical portico and tall Nuttall Window of Bethesda Chapel in November 2008.',
      whyItMatters:
        'Demonstrates how Bethesda’s surviving stone frontage on Albion Street still honours generations of working-class Potteries worshippers.',
    },
    {
      file: 'pasttrack_1963_32690_st_marks_mission_church_clough_stree.jpg',
      paragraphIndex: 10,
      whatItShows:
        "St Mark's Mission Church on Clough Street in Hanley, photographed in September 1963.",
      whyItMatters:
        'Captured during the 1960s urban clearance wave, it records one of the smaller neighbourhood places of worship that vanished as inner Hanley was rebuilt.',
    },
    {
      file: 'pasttrack_1963_38442_hanley_salvation_army_citadel_glass.jpg',
      paragraphIndex: 7,
      whatItShows: 'Hanley Salvation Army Citadel on Glass Street in October 1963.',
      whyItMatters:
        'Alongside Methodists and Independents, mission halls like the Glass Street Citadel reflected how varied and crowded nonconformist worship was in Hanley.',
    },
    {
      file: 'potteries_undated_walks_etruria_chapel_front.jpg',
      paragraphIndex: 3,
      whatItShows: 'The brick frontage of Etruria Wesleyan Methodist Chapel.',
      whyItMatters:
        'Working-class chapels like this across Hanley and Etruria were built from small weekly subscriptions pooled by potbank and colliery families.',
    },
  ],
  'corridor-home-front-civil-defence': [
    {
      file: 'pasttrack_ash_hall_entrance_porch_13138.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Gothic stone entrance and porch of Ash Hall, Werrington, photographed in the 1960s.',
      whyItMatters:
        'Shows the exact mansion doorway that welcomed evacuated Cassel Hospital patients arriving from Kent in November 1940.',
    },
    {
      file: 'wellcome_1941_cassel_hospital_ash_hall.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The 1941 annual report cover of the Cassel Hospital during its wartime stay at Ash Hall, Bucknall.',
      whyItMatters:
        'Documents the open therapeutic routine of gardens, vegetable plots, and craft workshops that set Ash Hall apart from locked asylums.',
    },
    {
      file: 'pasttrack_1960_1970_ash_hall_werrington_13137.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Ash Hall on the ridge above Bucknall in the 1960s after the hospital returned to London.',
      whyItMatters:
        'Preserves Job Meigh’s stone facade overlooking the valley where Drs Rogerson, Andratschke, and Main pioneered wartime psychiatry until 1947.',
    },
    {
      file: 'pasttrack_1940_fire_watching_team_bratt_and_dyke_27621.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The wartime fire-watching team outside Bratt and Dyke’s department store in Hanley in 1940.',
      whyItMatters:
        'Puts human faces to the civilian rooftop watchers who guarded Hanley’s shops and streets while German planners mapped industrial targets.',
    },
    {
      file: 'pasttrack_1941_arp_at_the_vicarage_cheddleton_50207.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Air Raid Precautions volunteers gathered at Cheddleton vicarage in the Caldon valley during 1941–1945.',
      whyItMatters:
        'Illustrates how civil-defence wardens and moorland volunteers organised along the Caldon valley beyond Hanley’s urban core.',
    },
  ],
  'corridor-post-office-savings-building-societies': [
    {
      file: 'thepotteries_1906_postcards_hanley_x_post_office.jpg',
      paragraphIndex: 3,
      whatItShows: 'A 1906 postcard celebrating the newly opened Hanley Post Office.',
      whyItMatters:
        "Shows the proud Edwardian post office built by Messrs Meiklejohn that opened in October 1906 to handle Hanley's surging mail and telegraph trade.",
    },
    {
      file: 'potteries_2009_detail_telephone_buildings_corner_pot023.jpg',
      paragraphIndex: 4,
      whatItShows:
        "Carved Edwardian stonework on Hanley's Telephone Buildings at the corner of Marsh Street and Trinity Street.",
      whyItMatters:
        "Preserves the civic stonework of the exchange where Hanley's switchboard operators worked before automatic dial lines arrived in 1928.",
    },
    {
      file: 'pasttrack_1963_hanley_post_office_tontine_street_hanl_38310.jpg',
      paragraphIndex: 6,
      whatItShows: 'Hanley Post Office on Tontine Street photographed in October 1963.',
      whyItMatters:
        "Captures the bustling mid-century counter frontage serving Hanley shoppers, savers, and parcel senders at the town's commercial peak.",
    },
    {
      file: 'pasttrack_1975_hanley_economic_building_society_ironm_50332.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A branch of Hanley Economic Building Society on Ironmarket, Newcastle-under-Lyme, in June 1975.',
      whyItMatters:
        'Illustrates how Hanley Economic grew from its 1913 mutual roots and 1959 trustee status into a familiar North Staffordshire high-street lender.',
    },
    {
      file: 'pasttrack_1992_royal_mail_sorting_office_leek_road_33627.jpg',
      paragraphIndex: 10,
      whatItShows: 'The Royal Mail Delivery and Sorting Office on Leek Road photographed in 1992.',
      whyItMatters:
        'Anchors the long-running postal hub on Leek Road that sorted and delivered letters directly across Bucknall and the surrounding valley.',
    },
    {
      file: 'potteries_1900_postcards_hanley_x_miles_bank.jpg',
      paragraphIndex: 2,
      whatItShows: 'An Edwardian postcard view of Miles Bank in central Hanley.',
      whyItMatters:
        'Miles Bank sat at the heart of Hanley’s civic and commercial core, steps from the busy post counters and banking halls serving town families.',
    },
    {
      file: 'pasttrack_1963_35904_victoria_square_hanley.jpg',
      paragraphIndex: 7,
      whatItShows: 'Victoria Square in Hanley photographed in September 1963.',
      whyItMatters:
        'This central square was the everyday backdrop for working-class banking, savings campaigns, and town-centre errands.',
    },
    {
      file: 'pasttrack_1964_32500_the_new_post_office_station_road_sto.jpg',
      paragraphIndex: 0,
      whatItShows: 'The New Post Office on Station Road in Stoke-upon-Trent in February 1964.',
      whyItMatters:
        'It reflects the twentieth-century successor to the Victorian postal network that linked Hanley, Stoke, Milton, and Northwood.',
    },
  ],
  'shelton-bar-ironworks-and-corridor-industry': [
    {
      file: 'thepotteries_1841_shelton_painting1.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An 1841 painting of the early Shelton ironworks smoking beside the Trent and Mersey Canal.',
      whyItMatters:
        'Captures the valley’s first blast furnaces burning local coal and ironstone long before the steel era.',
    },
    {
      file: 'commons_1873_etruria1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Samuel Griffiths’ 1873 engraving of the towering blast furnaces at Etruria Ironworks.',
      whyItMatters:
        'Shows the Victorian ironmaking giant right as the Shelton Bar Iron Company scaled up output.',
    },
    {
      file: 'thepotteries_1900_shelton_1900map.jpg',
      paragraphIndex: 2,
      whatItShows: 'A 1900 map of Shelton Iron, Steel and Coal Company across the Shelton valley.',
      whyItMatters:
        'Reveals the vast self-contained city of rail sidings, slag banks, coke ovens, and furnaces.',
    },
    {
      file: 'commons_2023_1901_dubs_no_4101_0_4_0ct_crane_tank_ex_w2a55.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The preserved 1901 Dübs No. 4101 steam crane tank locomotive that worked at Shelton Steelworks.',
      whyItMatters:
        'Brings to life the rugged internal steam fleet that shunted hot iron and slag around the yards.',
    },
    {
      file: 'potteries_1968_shelton_iron_steel_works_from_etruria_pa_image.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Shelton Iron and Steel Works rising in a wall of chimneys and steam behind Etruria Park in 1968.',
      whyItMatters:
        'Shows the nationalised steel plant looming over neighbouring homes at the height of post-war employment.',
    },
    {
      file: 'flickr_1975_2653689860_shelton_bar_steelworks_1975.jpg',
      paragraphIndex: 7,
      whatItShows: 'Shelton Bar’s blast furnaces and gas mains standing against the sky in 1975.',
      whyItMatters:
        'Captures the works during the tense Beswick Closure Review while local families fought to save steelmaking.',
    },
    {
      file: 'pasttrack_1970_blast_furnace_demolition_at_shelton_553.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The demolition of a blast furnace stack at Shelton Bar steelworks in the late 1970s.',
      whyItMatters:
        'Marks the dramatic fall of the landmarks that had lit up the Stoke-on-Trent skyline for over a century.',
    },
    {
      file: 'geograph_1982_on_the_trent_mersey_canal_passing_thro_6437837.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The Trent and Mersey Canal passing straight through the working Shelton Steel Works in September 1982.',
      whyItMatters:
        'Shows the rolling mill still operating beside the waterway years after the blast furnaces came down.',
    },
    {
      file: 'flickr_2000_32591709140_shelton_steelworks.jpg',
      paragraphIndex: 10,
      whatItShows: 'The rolling mill sheds at Shelton Steelworks on 7 April 2000.',
      whyItMatters:
        'Documents the site on the very eve of its April 2000 closure, ending more than 160 years of Shelton steel.',
    },
    {
      file: 'commons_2004_etruria_staircase_lock_geograph_315836.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Etruria Staircase Lock on the Caldon Canal directly below the former Shelton Bar valley in August 2004.',
      whyItMatters:
        'Shows the quiet green slopes and lock flights that replaced a century of blast furnaces and glowing skies.',
    },
    {
      file: 'pasttrack_1939_31659_shelton_iron_and_steel_works_etruria.jpg',
      paragraphIndex: 4,
      whatItShows: 'Shelton Iron and Steel Works at Etruria in 1939.',
      whyItMatters:
        'The dense skyline of furnaces and chimneys shows the sheer weight of heavy metallurgy running alongside the Six Towns’ pottery trades.',
    },
    {
      file: 'potteries_2000_shelton_pics_april2000_works.jpg',
      paragraphIndex: 6,
      whatItShows: 'Shelton Steel Works photographed on its final working day, 27 April 2000.',
      whyItMatters:
        'Nearly three decades after workers and MPs fought British Steel’s 1972 closure plans, this last-day view marks the final chapter of steelmaking in the valley.',
    },
  ],
  'corridor-policing-courts-and-elections': [
    {
      file: 'pasttrack_1831_address_of_the_coal_miners_of_the_north_16474.jpg',
      paragraphIndex: 0,
      whatItShows: 'The printed May 1831 address of the North Staffordshire District coal miners.',
      whyItMatters:
        'Captures rising working-class political organising across Hanley and the coalfield eight years before the 1839 Stipendiary Act.',
    },
    {
      file: 'pasttrack_1832_elections_document_from_the_enoch_wood_16578.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A fiery November 1832 Hanley election broadside from the first Reform Act contest.',
      whyItMatters:
        'Preserves the sharp street-level rhetoric of the first parliamentary campaign to elect Stoke-on-Trent’s new Members of Parliament.',
    },
    {
      file: 'pasttrack_1838_anderton_carrying_company_document_from_17103.jpg',
      paragraphIndex: 2,
      whatItShows:
        'An April 1838 Anderton Carrying Company freight notice from the Potteries waterways.',
      whyItMatters:
        'Illustrates the busy canal carrying trade whose cargo thefts and waterway crimes pushed Parliament to pass the 1839 policing Act.',
    },
    {
      file: 'pasttrack_1963_hanley_town_hall_38270.jpg',
      paragraphIndex: 5,
      whatItShows: 'Hanley Town Hall on Albion Street photographed in October 1963.',
      whyItMatters:
        'Shows the former Queen’s Hotel that became Hanley’s municipal seat, hosting Quarter Sessions from 1880 and borough licensing justices.',
    },
    {
      file: 'thepotteries_1905_postcards_hanley_town_hall.jpg',
      paragraphIndex: 6,
      whatItShows: 'An Edwardian postcard view of Hanley Town Hall from around 1905–1915.',
      whyItMatters:
        'Frames the Town Hall steps where Hanley’s parliamentary election counts returned William Woodall in 1885 and Enoch Edwards in 1910.',
    },
    {
      file: 'va_o1767373_seal_of_the_corporation_of.jpg',
      paragraphIndex: 7,
      whatItShows: 'The 1901 engraved Seal of the Corporation of Stoke-upon-Trent.',
      whyItMatters:
        'Symbolises the civic authority that expanded into the federated County Borough of Stoke-on-Trent across all Six Towns in 1910.',
    },
    {
      file: 'pasttrack_1964_finney_gardens_police_ground.png',
      paragraphIndex: 8,
      whatItShows:
        'Bert Bentley’s October 1964 photograph of the Stoke-on-Trent Police athletic ground at Finney Gardens on Bucknall Road.',
      whyItMatters:
        'Anchors the federated Stoke-on-Trent Borough Police force directly along the Bucknall-to-Hanley road.',
    },
    {
      file: 'geograph_2024_former_town_hall_hanley_7739150.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The surviving classical facade of the former Hanley Town Hall on Albion Street in March 2024.',
      whyItMatters:
        'Marks the historic courtroom building where Lucy Wedgwood sat as a woman Justice of the Peace from 1920 to 1924.',
    },
    {
      file: 'mace_1966_midlands_news_10031966_lord_mayor_stok.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A 10 March 1966 Midlands News archival film still featuring the Lord Mayor of Stoke-on-Trent.',
      whyItMatters:
        'Captures mid-twentieth-century civic leadership steering the federated Six Towns across its modern courts and constituencies.',
    },
  ],
  'corridor-friendly-societies-unions-whitley-council': [
    {
      file: 'pasttrack_1802_earthenware_manufacturers_discuss_the_17147.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A September 1802 printed notice of earthenware manufacturers debating journeymen cratemakers’ wage claims.',
      whyItMatters:
        'Proves that Potteries craft workers were pressing organised pay disputes in print decades before Victorian trade unions registered.',
    },
    {
      file: 'pasttrack_1831_libel_handbill_from_the_enoch_wood_scr_16470.jpg',
      paragraphIndex: 5,
      whatItShows: 'A sharp June 1831 Hanley handbill from the Enoch Wood Scrapbook.',
      whyItMatters:
        'Captures the heated union agitation sweeping Hanley and the Six Towns in the tense years before the 1842 coalfield slump.',
    },
    {
      file: 'commons_2011_bucknall_new_road_hanley_2455197.jpg',
      paragraphIndex: 7,
      whatItShows: 'Bucknall New Road descending toward Hanley in June 2011.',
      whyItMatters:
        'Traces the exact corridor linking Bucknall and Northwood to 16 Bucknall Road, where the Oddfellows Juvenile Friendly Society met.',
    },
    {
      file: 'pasttrack_1825_rules_and_orders_of_the_potters_union_17058.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The printed April 1825 Rules and Orders of the Potters’ Union Society from the Swan Inn, Burslem.',
      whyItMatters:
        'Documents the early formal rulebooks that paved the way for 1870s flat pressers, mould makers, and miners’ trade societies.',
    },
    {
      file: 'pasttrack_1963_pottery_workers_society_offices_hillcr_38499.jpg',
      paragraphIndex: 11,
      whatItShows:
        'The Hanley headquarters of the National Society of Pottery Workers on Hillcrest Street in September 1963.',
      whyItMatters:
        'Shows the union offices that managed collective negotiations and annual membership returns across North Staffordshire’s potbanks.',
    },
    {
      file: 'bfa_1951_eaw036103_hanley_pottery_environs.jpg',
      paragraphIndex: 12,
      whatItShows:
        'A May 1951 aerial view of Hanley’s dense pottery district and surrounding industrial streets.',
      whyItMatters:
        'Illustrates the ceramic heartland where employers and unions forged Britain’s first National Joint Industrial Whitley Council in 1918.',
    },
    {
      file: 'pasttrack_1984_miners_strike_demonstration_in_han_4702.jpg',
      paragraphIndex: 13,
      whatItShows:
        'North Staffordshire miners and supporters marching through Hanley during the 1984 miners’ strike.',
      whyItMatters:
        'Shows how the collective solidarity forged through the 1900 strike and 1926 lock-out echoed through Hanley’s streets six decades later.',
    },
  ],
  'bucknall-farms-allotments-charities': [
    {
      file: 'commons_2017_st_mary_church_bucknall_5618065.jpg',
      paragraphIndex: 4,
      whatItShows:
        'November 2017 view of St Mary the Virgin parish church and tower standing on the hilltop in Bucknall village.',
      whyItMatters:
        'Marks the village church separated from Stoke-upon-Trent Rectory by the 1807 Act and recorded in early Staffordshire gazetteers.',
    },
    {
      file: 'pasttrack_stoke_upon_trent_staffordshire_buckn_42601.jpg',
      paragraphIndex: 5,
      whatItShows:
        'The giant 1845 hand-drawn Bucknall and Bagnall township tithe map recording every field and farmstead.',
      whyItMatters:
        'Preserves the exact jigsaw of meadows, hedges, mill pools, and farm names surveyed across Bucknall in May 1845.',
    },
    {
      file: 'commons_2007_greenfields_farm_jack_hayes_lane_339381.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Stone farm buildings along Jack Hayes Lane near Jack Hayes Farmhouse on the Milton border.',
      whyItMatters:
        'Shows the surviving rural fringe where historic stone farmsteads still face open Staffordshire fields beyond the estates.',
    },
    {
      file: 'commons_2015_baling_hay_off_eaves_lane_4574213.jpg',
      paragraphIndex: 14,
      whatItShows: 'Hay baling in the working fields off Eaves Lane above Bucknall in July 2015.',
      whyItMatters:
        'Proves that working agriculture never completely vanished from the Bucknall ridge, continuing a farming tradition documented since 1634.',
    },
  ],
  'hanley-fire-brigade-and-berry-hill-rescue': [
    {
      file: 'pasttrack_slater_s_fireclay_pit_berry_hill_sto_39159.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Bert Bentley’s May 1963 photograph of Slater’s Fireclay Pit cut deep into the Berry Hill hillside.',
      whyItMatters:
        'Illustrates the steep coal and fireclay workings dug across Berry Hill since the early 1800s.',
    },
    {
      file: 'pasttrack_1900_mines_rescue_team_chatterley_whitfield_7028.jpg',
      paragraphIndex: 3,
      whatItShows:
        'An early North Staffordshire mines rescue team posed in heavy oxygen breathing sets around 1900.',
      whyItMatters:
        'Shows the pioneering breathing gear local colliery crews strapped on before entering poisoned underground roadways.',
    },
    {
      file: 'pasttrack_1949_the_theatre_royal_hanley_after_the_23615.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The smoking, gutted shell of Hanley’s Theatre Royal on Pall Mall after the June 1949 blaze.',
      whyItMatters:
        'Demonstrates the major town-centre fires that tested Stoke-on-Trent’s newly reorganised post-war brigade.',
    },
    {
      file: 'pasttrack_1950_stoke_on_trent_fire_brigade_31538.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Post-war Stoke-on-Trent Fire Brigade crews lined up beside gleaming red pump escapes around 1950.',
      whyItMatters:
        'Captures the smartly drilled city fire brigade led by honoured officers like William Smith and John Kelly.',
    },
    {
      file: 'pasttrack_berry_hill_mines_rescue_station_hanl_38316.jpg',
      paragraphIndex: 8,
      whatItShows: 'Bert Bentley’s May 1963 view of Berry Hill Mines Rescue Station in Hanley.',
      whyItMatters:
        'Shows the brick colliery foreground building converted around 1956 into North Staffordshire’s round-the-clock rescue headquarters.',
    },
    {
      file: 'flickr_2005_5934164263_hanley_fire_station.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Hanley Fire Station’s appliance bay doors facing Lower Bethesda Street and the ring road in July 2005.',
      whyItMatters:
        'Records the busy central station whose fast road access was safeguarded by the 1995 traffic order.',
    },
    {
      file: 'commons_2006_berry_hill_stoke_120585.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Reclaimed green slopes of Berryhill Fields overlooking Bucknall and Stoke-on-Trent in February 2006.',
      whyItMatters:
        'Contrasts today’s quiet hilltop walks with the busy colliery shafts and rescue station that once stood here.',
    },
    {
      file: 'pasttrack_1941_21395_national_fire_service_hanley_stoke_o.jpg',
      paragraphIndex: 5,
      whatItShows: 'Wartime National Fire Service personnel in Hanley during the 1940s.',
      whyItMatters:
        'These were the crews of Fire Force Area No. 25 who stood watch through Second World War air raids across Hanley and Bucknall.',
    },
  ],
  'corridor-sporting-grounds-and-clubs': [
    {
      file: 'geograph_1983_the_bycars_end_at_vale_park_6103371.jpg',
      paragraphIndex: 1,
      whatItShows: "The Bycars End terrace at Port Vale's Vale Park stadium in November 1983.",
      whyItMatters:
        "Shows the Burslem home ground that Port Vale moved into in 1950 after leaving Hanley's Old Recreation Ground.",
    },
    {
      file: 'mace_1982_central_news_29101982_port_vale.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A Central News television broadcast still from October 1982 covering Port Vale Football Club in Burslem.',
      whyItMatters:
        'Captures the enduring local passion for Port Vale three decades after the stadium move debated in Parliament.',
    },
    {
      file: 'bfa_1935_epw047683_greyhound_racing_track_hanley.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A June 1935 aerial photograph of the Sun Street greyhound racing track in Hanley.',
      whyItMatters:
        'Documents the oval floodlit stadium built inside the former Sun Street brick and marl pit during its interwar peak.',
    },
    {
      file: 'commons_2015_meakin_cricket_club_5078882.jpg',
      paragraphIndex: 6,
      whatItShows: 'J. and G. Meakin Cricket Club ground near Ivy House and Leek Road in 2015.',
      whyItMatters:
        'Links the surviving twentieth-century Meakin cricket scrapbooks and scorebooks to a green corridor pitch still played on today.',
    },
    {
      file: 'pasttrack_1964_milton_recreation_and_bowling_club_stoke_o_33180.jpg',
      paragraphIndex: 7,
      whatItShows: "Bert Bentley's June 1964 photograph of Milton Recreation and Bowling Club.",
      whyItMatters:
        'Shows the tidy neighbourhood bowling green and clubhouse that anchored summer recreation up the Leek Road valley.',
    },
    {
      file: 'commons_1989_eastwood_hanley_vs_accrington_stanley.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Eastwood Hanley Football Club playing Accrington Stanley at Trentmill Road in May 1989.',
      whyItMatters:
        'Preserves live matchday action at the non-league corridor ground off Leek Road eight years before the club folded.',
    },
    {
      file: 'pasttrack_1964_35335_port_vale_football_club_burslem.jpg',
      paragraphIndex: 0,
      whatItShows: 'Port Vale Football Club at Vale Park in Burslem, photographed in June 1964.',
      whyItMatters:
        'After more than thirty years at Hanley’s Old Recreation Ground, Port Vale carried its loyal Six Towns following north to Burslem.',
    },
  ],
  'hanley-markets-halls-and-theatres': [
    {
      file: 'pasttrack_1813_peace_meeting_at_hanley_town_hall_a_docu_16664.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A printed notice calling a public peace meeting at Hanley Town Hall on 27 January 1813.',
      whyItMatters:
        'Documents Hanley’s early civic meeting hall in the very year Parliament granted the 1813 Market Act.',
    },
    {
      file: 'pasttrack_1833_district_bank_market_square_hanley_8180.jpg',
      paragraphIndex: 1,
      whatItShows: 'An 1833 lithograph of the District Bank facing Market Square in Hanley.',
      whyItMatters:
        'Preserves one of the earliest views of Hanley’s Georgian commercial centre shortly after the 1825 Improvement Act.',
    },
    {
      file: 'potteries_1934_hanley_market_square_c_1934_image.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Bustling Hanley Market Square around 1934, packed with shoppers, kerbside stalls, and delivery vans.',
      whyItMatters:
        'Shows Hanley’s interwar shopping hub at full tilt when Bucknall and Northwood families rode up the hill to trade.',
    },
    {
      file: 'bfa_1937_epw053356_fountain_square_hanley.jpg',
      paragraphIndex: 5,
      whatItShows:
        'A May 1937 Aerofilms aerial view looking down across Fountain Square and Upper Market Square in Hanley.',
      whyItMatters:
        'Freezes the tight civic grid of banks, awnings, and crowded pavements at the heart of the Six Towns.',
    },
    {
      file: 'pasttrack_1963_parliament_square_and_hanley_meat_38605.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Bert Bentley’s October 1963 photograph of Parliament Square and Hanley’s Victorian Meat Market.',
      whyItMatters:
        'Captures the covered market streetscape shortly before post-war shopping-centre clearance swept it away.',
    },
    {
      file: 'va_b4c_52_o1168121_poster_advertising_mrs_wiggs_o.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A colourful 1904 playbill advertising Mrs. Wiggs of the Cabbage Patch at the Theatre Royal in Hanley.',
      whyItMatters:
        'Shows how touring stage productions drew packed audiences to Hanley night after night.',
    },
    {
      file: 'thepotteries_1905_postcards_hanley_grand_theatre.jpg',
      paragraphIndex: 8,
      whatItShows:
        'An Edwardian postcard view of the Grand Theatre of Varieties on Trinity Street in Hanley.',
      whyItMatters:
        'Captures the bustling music-hall rival that packed Trinity Street audiences alongside Theatre Royal.',
    },
    {
      file: 'pasttrack_1947_theatre_royal_pall_mall_hanley_23613.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The Pall Mall frontage of Hanley’s Theatre Royal photographed in 1947, two years before the fire.',
      whyItMatters:
        'Shows the beloved playhouse whose June 1949 blaze sparked MP Hugh Fraser’s rebuilding plea in Parliament.',
    },
    {
      file: 'pasttrack_1960_ceramic_city_choir_victoria_hall_hanley_6636.jpg',
      paragraphIndex: 10,
      whatItShows:
        'The Ceramic City Choir singing inside grand Victoria Hall on Bagnall Street in the 1960s.',
      whyItMatters:
        'Captures the soaring concert acoustic that paired music with decades of fierce civic debate.',
    },
    {
      file: 'commons_2017_bethesda_chapel_albion_street_geograph_5614250.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Bethesda Methodist Church on Albion Street photographed in November 2017 inside Hanley’s Cultural Quarter.',
      whyItMatters:
        'Stands alongside Hanley Town Hall and Victoria Hall inside the Albion Street Conservation Area designated in 1993.',
    },
    {
      file: 'commons_2024_hanley_market_w109_47.jpg',
      paragraphIndex: 2,
      whatItShows: 'Hanley Market in central Stoke-on-Trent, photographed on 14 September 2024.',
      whyItMatters:
        'Hanley’s busy indoor market continues the civic trading tradition shaped by market trustees after the 1857 Borough Charter.',
    },
    {
      file: 'potteries_1900_postcards_hanley_x_fountain_sq.jpg',
      paragraphIndex: 3,
      whatItShows: 'An Edwardian postcard of Fountain Square in Hanley.',
      whyItMatters:
        'Fountain Square sat right beside the market stalls, town hall, and political clubs where Hanley’s public life unfolded.',
    },
  ],
  'corridor-secondary-nursery-catholic-schools': [
    {
      file: 'commons_2013_oak_street_northwood_3579086.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Oak Street in Birches Head photographed in August 2013 along the Grove School and Catholic parish corridor.',
      whyItMatters:
        'Connects the twentieth-century school catchment of Grove County Secondary and Saints George and Martin Catholic parish to the terraced streets still walked today.',
    },
    {
      file: 'pasttrack_1930_1940_broom_street_nursery_school_hanley_6568.jpg',
      paragraphIndex: 7,
      whatItShows: 'Broom Street Nursery School in Hanley photographed during the 1930s.',
      whyItMatters:
        'Captures the bright early-years classrooms and nursery care that supported Hanley working families from 1920 into the 1960s.',
    },
    {
      file: 'pasttrack_1964_carmountside_school_33152.jpg',
      paragraphIndex: 9,
      whatItShows:
        "Bert Bentley's October 1964 photograph of Carmountside Junior High School on Leek Road, Abbey Hulton.",
      whyItMatters:
        'Shows the interwar council school on Leek Road whose foundations required costly coal-subsidence protection debated in Parliament in 1937.',
    },
    {
      file: 'pasttrack_1925_15796_reginald_mitchell.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A late-1920s portrait of Spitfire designer Reginald Mitchell, a former pupil of Hanley High School.',
      whyItMatters:
        'Mitchell’s career illustrates the real-world ladder that Hanley’s municipal secondary school opened for North Staffordshire students after the 1903 Education Act.',
    },
    {
      file: 'pasttrack_1964_hanley_high_school_corneville_road_38836.jpg',
      paragraphIndex: 11,
      whatItShows:
        'Bert Bentley’s October 1964 photograph of the south elevation and playing grounds of Hanley High School on Corneville Road, Bucknall.',
      whyItMatters:
        'Shows the spacious post-war hillside campus above Causley Brook tracked by school inspectors during Hanley High School’s Bucknall relocation.',
    },
  ],
  'corridor-sanitary-ware-and-china-works': [
    {
      file: 'pasttrack_johnson_brothers_trent_sanitary_ware_38439.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Johnson Brothers' Trent Sanitary Ware Works in Hanley, photographed by Bert Bentley in August 1963.",
      whyItMatters:
        'Shows the working canal-side frontage where Johnson Brothers cast thousands of white porcelain basins and fixtures for Victorian and modern cities.',
    },
    {
      file: 'pasttrack_howson_s_bottle_ovens_eastwood_works_32770.jpg',
      paragraphIndex: 1,
      whatItShows: "George Howson's brick bottle ovens at Eastwood Works in October 1963.",
      whyItMatters:
        'Documents the traditional coal-fired kilns where Eastwood sanitary ware was fired beside the Caldon Canal.',
    },
    {
      file: 'smg_1900_co8406758_twyfords_sanitary_ware_toilet_bowl.jpg',
      paragraphIndex: 2,
      whatItShows: 'A glazed ceramic toilet bowl made by Twyfords at Cliffe Vale Works in 1900.',
      whyItMatters:
        "Displays the gleaming finished plumbing ware that carried Cliffe Vale's name from Hanley into bathrooms around the world.",
    },
    {
      file: 'pasttrack_1963_vulcan_works_clough_street_hanley_38452.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Vulcan Works on Clough Street, Hanley, photographed by Bert Bentley in October 1963.',
      whyItMatters:
        "Illustrates the cramped Victorian pottery workshops where flint dust and poor ventilation sparked Dr Arlidge's 1864 campaign for factory inspection.",
    },
    {
      file: 'bfa_1951_eaw036097_trent_sanitary_works_joiners_square.jpg',
      paragraphIndex: 4,
      whatItShows:
        "A May 1951 oblique aerial view of Johnson Brothers' Trent Sanitary Works near Joiners Square.",
      whyItMatters:
        "Reveals the dense rows of casting sheds and firing yards built on Johnson Brothers' 1894 and 1901 registered sanitary designs.",
    },
    {
      file: 'pasttrack_1963_johnson_brothers_hanley_pottery_eastwood_r_38438.jpg',
      paragraphIndex: 5,
      whatItShows:
        "Johnson Brothers' Hanley Pottery on Eastwood Road, photographed in August 1963.",
      whyItMatters:
        'Grounds the Hanley pottery factories whose workshop dust and lead glazes stood at the centre of the 1910 inquiry and 1932 rules.',
    },
    {
      file: 'bfa_1951_eaw036096_trent_sanitary_works_canal.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A May 1951 aerial view of Trent Sanitary Works and its Caldon Canal basin near Joiners Square.',
      whyItMatters:
        'Captures the sheer scale of the sanitary-ware plant just one year after the 1950 Health and Welfare rules took effect.',
    },
    {
      file: 'flickr_2022_52511448841_trent_sanitary_works.jpg',
      paragraphIndex: 7,
      whatItShows:
        "Surviving brick factory buildings of Johnson Brothers' Trent Sanitary Works in Hanley in November 2022.",
      whyItMatters:
        'Shows the enduring brick walls of the firm that held Royal Warrants in 1964 and 1966 and drew canal water for heavy casting.',
    },
    {
      file: 'geograph_1989_cliffe_vale_pottery_765286.jpg',
      paragraphIndex: 8,
      whatItShows:
        "Bottle ovens and factory yard at Twyfords' Cliffe Vale Pottery in February 1989.",
      whyItMatters:
        'Captures the historic Cliffe Vale complex where around eleven hundred people still worked in the mid-1980s.',
    },
    {
      file: 'commons_2009_botteslow_road_bridge_near_hanley_stoke_on_trent.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Botteslow Road Bridge crossing the Caldon Canal between Hanley and Bucknall in September 2009.',
      whyItMatters:
        'Marks the peaceful canal stretch near Joiners Square where barges once hauled coal and crated porcelain away from Trent Sanitary Works.',
    },
  ],
  'corridor-coops-workingmens-clubs-and-retail': [
    {
      file: 'potteries_streets_abbey_hulton_leek_rd_coop_oct02.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Abbey Hulton Co-operative Society store on Leek Road photographed in October 2002.',
      whyItMatters:
        'Shows the neighbourhood Co-op branch architecture that served Abbey Hulton, Bucknall, and Northwood before the 1983 merger.',
    },
    {
      file: 'flickr_2019_46765134074_one_of_these_days_these_boots_are_go.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Brassington Brothers historic shoe shop in Northwood and Hanley photographed in March 2019.',
      whyItMatters:
        'Preserves the long-standing independent footwear shopfront that stood alongside Co-op branches on Northwood and Hanley streets.',
    },
    {
      file: 'commons_2017_ruxley_road_bucknall_attictapestry.jpg',
      paragraphIndex: 4,
      whatItShows: 'Ruxley Road in Bucknall village photographed in June 2017.',
      whyItMatters:
        'Frames the village shopping parade beside Marychurch Road where Bucknall families ran daily errands on foot.',
    },
    {
      file: 'potteries_1922_w_s_brown_butchers_27_broad_street_hanle_image.jpg',
      paragraphIndex: 5,
      whatItShows: 'W. S. Brown’s family butcher shop at 27 Broad Street in Hanley around 1922.',
      whyItMatters:
        'Captures the polished brass rails and independent family shopfront typical of Hanley’s Victorian and interwar high streets.',
    },
    {
      file: 'pasttrack_1966_lewis_s_arcade_stafford_street_hanley_38511.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Lewis’s Arcade on Stafford Street, Hanley, photographed in 1966–1969 showing the 1934 Art Deco arcade.',
      whyItMatters:
        'Illustrates the central Hanley department-store shopping that drew weekend visitors up from Bucknall and Abbey Hulton.',
    },
    {
      file: 'commons_2013_social_club_abbey_hulton_geograph_3568452.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Abbey Hulton Social Club along the Leek Road corridor photographed in July 2013.',
      whyItMatters:
        'Represents the workingmen’s club tradition that anchored evening concerts and games nights in Abbey Hulton and Bucknall.',
    },
    {
      file: 'pasttrack_1963_38727_stafford_street_lewiss_store_from_mi.jpg',
      paragraphIndex: 0,
      whatItShows:
        "Stafford Street and Lewis's department store seen from Miles Bank in Hanley in October 1963.",
      whyItMatters:
        'Seeing a major twentieth-century department store highlights the contrast with the Victorian era when working families built their own Co-op shops for a half-yearly dividend.',
    },
  ],
  'hanley-cemetery-and-victorian-parishes': [
    {
      file: 'pasttrack_holy_trinity_church_northwood_30237.jpg',
      paragraphIndex: 2,
      whatItShows: 'An 1860 archival view of Holy Trinity Church watching over Northwood.',
      whyItMatters:
        'Captures the Victorian parish church created under the 1845 Northwood Peel District order.',
    },
    {
      file: 'commons_2015_st_philip_st_james_milton_4518074.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The stone Church of Saints Philip and James on Leek Road in Milton, photographed in June 2015.',
      whyItMatters:
        'Stands as a living Victorian parish landmark backed by four Ecclesiastical Commissioners grants between 1869 and 1897.',
    },
    {
      file: 'flickr_2012_7676451334_hanley_cemetery_033.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Pale ashlar Gothic stonework of Hanley Municipal Cemetery’s 1860 chapels rising above weathered headstones in May 2012.',
      whyItMatters:
        'Shows the Grade II listed twin chapels built among dark cypress trees when the new cemetery opened.',
    },
    {
      file: 'commons_2014_the_old_registry_hanley_cemetery_b4b63.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The stone Old Registry lodge beside Hanley Cemetery’s entrance gates in March 2014.',
      whyItMatters:
        'Documents the gatehouse where clerks recorded generations of Hanley, Shelton, and Northwood burials in heavy ledger books.',
    },
    {
      file: 'geograph_2011_canal_in_stoke_on_trent_7149773.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The quiet canal waterway passing right beside Hanley Cemetery’s boundary wall in September 2011.',
      whyItMatters:
        'Shows how closely narrowboats and working water ran beneath the hillside burial paths.',
    },
    {
      file: 'bfa_epw023582.jpg',
      paragraphIndex: 10,
      whatItShows:
        'A 1928 Aerofilms aerial photograph looking across Hanley Municipal Cemetery straight down onto Cliffe Vale Pottery Works.',
      whyItMatters:
        'Reveals the haunting contrast between the neat 1860 burial ground and the smoking potbanks below.',
    },
    {
      file: 'pasttrack_1976_potbank_seen_from_cemetery_15357.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A working pottery factory rising directly behind mossy headstones in Hanley Cemetery in 1976.',
      whyItMatters:
        'Captures the stark Potteries pairing of quiet Victorian graves and industrial skyline.',
    },
    {
      file: 'geograph_undated_entrance_to_st_lukes_wellington_hanl_338040.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The stone entrance to St Luke’s Church in Wellington, Hanley, whose parish was carved out of Stoke-upon-Trent in August 1845.',
      whyItMatters:
        'New Victorian churches like St Luke’s were built specifically to serve the fast-growing terraced streets pressing across Hanley and Shelton.',
    },
    {
      file: 'potteries_undated_tour_etruria_059.jpg',
      paragraphIndex: 1,
      whatItShows: "St Matthew's Church of England in Etruria, Hanley.",
      whyItMatters:
        'Built as Victorian ecclesiastical districts were carved out of Shelton and Hanley, churches like St Matthew’s served the fast-growing industrial terraces around the valley.',
    },
    {
      file: 'commons_2019_carmountside_cemetery_6040357.jpg',
      paragraphIndex: 12,
      whatItShows:
        'January 2019 view across the winter lawns, paths, and memorials of Carmountside Cemetery on Leek Road.',
      whyItMatters:
        'Shows the post-war municipal cemetery opened in 1947 that Stoke-on-Trent City Council approved to expand in October 2023 for 1,489 new graves.',
    },
  ],
  'staffordshire-potteries-waterworks': [
    {
      file: 'pasttrack_1950_caldon_canal_at_wall_grange_30528.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1950s view along the Caldon Canal valley at Wall Grange in the Staffordshire Moorlands.',
      whyItMatters:
        'Shows the green Moorlands valley whose cold springs Simpson and Elliot planned to pipe south over the ridge to Hanley.',
    },
    {
      file: 'pasttrack_1980_cresswell_pumping_station_draycott_in_23228.jpg',
      paragraphIndex: 6,
      whatItShows: 'Cresswell Pumping Station in Draycott-in-the-Moors, photographed in 1980.',
      whyItMatters:
        'Illustrates the rural pumping outstations that lifted deep groundwater into the growing Staffordshire Potteries network.',
    },
    {
      file: 'pasttrack_1990_ashton_frost_pumping_engine_mill_meece_17819.jpg',
      paragraphIndex: 7,
      whatItShows:
        'The gleaming Ashton Frost steam pumping engine inside Mill Meece Pumping Station in 1990.',
      whyItMatters:
        'Shows the heavy Victorian steam machinery that kept water pressure steady across Six Towns taps and standpipes.',
    },
    {
      file: 'pasttrack_1963_staffordshire_water_board_offices_al_38272.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The Staffordshire Potteries Water Board offices on Albion Street in Hanley, photographed in October 1963.',
      whyItMatters:
        'Anchors the public Water Board created under the 1924 Act to run piped water supplies across the Six Towns.',
    },
  ],
  'potters-lead-poisoning-and-silicosis': [
    {
      file: 'pasttrack_1890_dipping_ware_15199.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Victorian pottery dippers coating ware in liquid glaze in Stoke-on-Trent during the 1890s.',
      whyItMatters:
        'Shows bare-handed work at the raw lead glaze tub—the everyday routine at the heart of potters’ poisoning.',
    },
    {
      file: 'europeana_b4c_34_gums_and_tongue_from_a_case_of_lea.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A nineteenth-century medical plate showing the dark blue gum line caused by chronic lead poisoning.',
      whyItMatters:
        'Illustrates the unmistakable clinical sign doctors checked for among Potteries glaze dippers.',
    },
    {
      file: 'pasttrack_1910_dippers_at_work_15202.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Edwardian dippers working side by side at glaze vats in a Stoke-on-Trent potbank around 1910.',
      whyItMatters:
        'Shows how crowded dipping houses remained decades after the first 1864 Factory Acts rules.',
    },
    {
      file: 'pasttrack_1920_dipping_ware_15197.jpg',
      paragraphIndex: 6,
      whatItShows: 'A 1920 Stoke-on-Trent dipping room stacked high with plates waiting for glaze.',
      whyItMatters:
        'Reflects the gradual shift toward safer low-lead glazes pioneered by William Burton’s Hanley trials.',
    },
    {
      file: 'pasttrack_1964_bucknall_flint_mill_kilns_38986.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Bert Bentley’s October 1964 view of calcining kilns at Bucknall Flint Mill on Ruxley Road.',
      whyItMatters:
        'Shows where raw flint was roasted and crushed into fine silica dust—the airborne killer behind potters’ lung disease.',
    },
    {
      file: 'pasttrack_1930_dipping_ware_15198.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A 1930s Stoke-on-Trent pottery dipper in heavy apron and rolled sleeves beside drying racks.',
      whyItMatters:
        'Captures workshop conditions during the interwar years when the 1932 Silicosis Regulations first took effect.',
    },
    {
      file: 'pasttrack_1950_dipping_ware_in_a_pottery_factory_15196.jpg',
      paragraphIndex: 9,
      whatItShows: 'Post-war glaze dipping inside a Stoke-on-Trent pottery factory in the 1950s.',
      whyItMatters:
        'Shows cleaner post-war dipping rooms just as Parliament debated silicosis care and disabled workers.',
    },
    {
      file: 'commons_2007_preserved_bottle_kilns_hanley_staffordshire_geog.jpg',
      paragraphIndex: 10,
      whatItShows: 'Preserved brick pottery bottle kilns standing in Hanley in October 2007.',
      whyItMatters:
        'Stands as a lasting monument to the Hanley potters who fought for raw-lead bans and clean workshop air.',
    },
    {
      file: 'pasttrack_1897_10823_john_thomas_arlidge.jpg',
      paragraphIndex: 3,
      whatItShows:
        'An 1897 portrait of Dr John Thomas Arlidge, senior physician at the North Staffordshire Infirmary.',
      whyItMatters:
        'Arlidge turned decades of ward observations in Hanley and Hartshill into the statistical proof that forced Parliament to confront potters’ lung disease.',
    },
  ],
  'berry-hill-colliery-and-brickworks': [
    {
      file: 'flickr_2009_6812749591_henry_warrington_and_son.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A stamped Henry Warrington & Son fireclay brick from Berry Hill Brickworks, photographed in September 2009.',
      whyItMatters:
        'Captures the crisp Warrington frog stamp fired from Berry Hill’s deep fireclay before the firm entered receivership in 1918.',
    },
    {
      file: 'pasttrack_1963_bucknall_station_south_38374.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A September 1963 view looking south from Bucknall and Northwood Station toward the Berry Hill spoil tip.',
      whyItMatters:
        'Captures the towering colliery spoil horizon rising just south of Bucknall right after deep mining closed at Berry Hill in 1962.',
    },
    {
      file: 'flickr_2018_44279319512_h_warrington_and_son_stoke_on_tren.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A stamped H. Warrington & Son Stoke-on-Trent brick unearthed in Blackburn, Lancashire, photographed in August 2018.',
      whyItMatters:
        'Shows how rail sidings carried fireclay bricks from Berry Hill Brickworks far beyond Staffordshire into northern towns.',
    },
    {
      file: 'commons_2015_berryhill_pithead_wheels_4769094.jpg',
      paragraphIndex: 10,
      whatItShows:
        'The colliery pithead wheels monument standing on Berryhill Fields in Fenton Park, December 2015.',
      whyItMatters:
        'Marks the cleared pit yards where generations of Berry Hill miners and brickmakers worked coal and fireclay.',
    },
    {
      file: 'geograph_2016_berry_hill_fields_5190902.jpg',
      paragraphIndex: 11,
      whatItShows: 'The wide green slopes of Berry Hill Fields photographed in November 2016.',
      whyItMatters:
        'Shows the reclaimed parkland that now rolls across ground once scarred by Berry Hill’s spoil heaps and marl craters.',
    },
    {
      file: 'flickr_1937_52034274662_pre_wwii_berry_hill_marl_hole_bric.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1937 pre-war panorama across Berry Hill showing the brickworks and open marl hole in the foreground with the colliery headgear and spoil heap behind.',
      whyItMatters:
        'Seeing the marl pit and coal shaft side by side captures the twin geology of fireclay and coal that powered Berry Hill for two centuries.',
    },
    {
      file: 'flickr_undated_3184752218_berry_hill_brick_works_stoke_on_tr.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Berry Hill Brick Works in Stoke-on-Trent, the long-running clayworks developed from William Bowers’s 1870s yards and later Henry Warrington and Son.',
      whyItMatters:
        'The brickworks grew directly out of the same marl and coal valley floor that pottery masters like William Taylor Copeland exploited from the 1840s.',
    },
    {
      file: 'flickr_undated_11861108904_berry_hill_brickworks_ltd.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A collector’s stamped clay brick moulded by Berry Hill Brickworks Ltd between Fenton and Hanley.',
      whyItMatters:
        'Every stamped brick carried the Berry Hill name across the Potteries, produced from the deep marl beside the colliery and its pumping station.',
    },
    {
      file: 'geograph_2012_berryhill_landscape_3236163.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Wide green slopes across Berry Hill Fields in 2012, looking over the hillsides where pit families once gathered beside Berry Hill Farm.',
      whyItMatters:
        'Seeing the open contours of the ridge helps picture where colliery families built their hillside mission chapel above the working shafts.',
    },
  ],
  'milton-fenton-manor-branch-railways': [
    {
      file: 'pasttrack_1963_looking_south_from_fenton_manor_station_fe_39859.jpg',
      paragraphIndex: 1,
      whatItShows:
        'April 1963 Bert Bentley photograph looking south along the tracks from Fenton Manor Station.',
      whyItMatters:
        'Shows the southern branch-line gateway inspected by the Board of Trade that linked Fenton, Bucknall, and Milton.',
    },
    {
      file: 'pasttrack_1963_hanley_station_38311.jpg',
      paragraphIndex: 3,
      whatItShows:
        "May 1963 Bert Bentley view of Hanley Station's platforms and canopies on the Potteries Loop Line.",
      whyItMatters:
        'Captures the 1873 Loop Line hub in full detail shortly before passenger services ended.',
    },
    {
      file: 'pasttrack_1964_level_crossing_on_the_birches_head_road_st_33169.jpg',
      paragraphIndex: 5,
      whatItShows:
        'June 1964 Bert Bentley photograph of the railway level crossing over Birches Head Road.',
      whyItMatters:
        'Illustrates how closely branch-line trains intersected busy local streets and drew constant safety inspections.',
    },
    {
      file: 'flickr_1981_44119249704_leek_brook_junction.jpg',
      paragraphIndex: 6,
      whatItShows:
        '1981 archival photograph of Leek Brook Junction where branch rails split for the Churnet Valley.',
      whyItMatters:
        'Shows the northern junction inspected in 1914 that connected the Milton and Endon branch with the Moorlands.',
    },
    {
      file: 'crt_b4c_29_bwwn_22_24_railway_rate_newton_abbot_to.jpg',
      paragraphIndex: 7,
      whatItShows:
        '1937 freight-rate sheet comparing railway charges for carrying china clay from Newton Abbot to the Potteries.',
      whyItMatters:
        'Proves how tightly branch railways and canal wharves competed to haul raw clay into Hanley, Milton, and Fenton.',
    },
    {
      file: 'pasttrack_north_staffordshire_lines_timetable_48786.jpg',
      paragraphIndex: 9,
      whatItShows:
        'North Staffordshire Lines passenger timetable valid from September 1963 to June 1964.',
      whyItMatters:
        'Records the final Beeching-era timetable just as MPs argued over branch closures and main-line spending in 1964.',
    },
    {
      file: 'flickr_29126218976.jpg',
      paragraphIndex: 10,
      whatItShows:
        '1975 photograph by David Hancox of the North Staffordshire Railway signal box at Milton Junction.',
      whyItMatters:
        'Documents the surviving signalling hub that controlled freight trains splitting toward Biddulph and Leek.',
    },
    {
      file: 'commons_2011_disused_railway_track_bed_near_mil_2488503.jpg',
      paragraphIndex: 11,
      whatItShows: 'May 2011 view along the tree-lined disused railway trackbed near Milton.',
      whyItMatters:
        'Shows how straight, level branch embankments became quiet greenway paths after British Railways lifted the rails.',
    },
    {
      file: 'commons_2018_former_milton_station_building.jpg',
      paragraphIndex: 12,
      whatItShows:
        'June 2018 photograph of the surviving brick former North Staffordshire Railway station building at Milton.',
      whyItMatters:
        'Preserves the Victorian station house still standing beside the old trackbed decades after the last train left.',
    },
    {
      file: 'flickr_1957_8076512054_milton_junction_1957.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A 1957 train crossing Milton Junction, where the Biddulph and Congleton branch splits left and the Leekbrook line curves ahead.',
      whyItMatters:
        'This exact junction brought Charles Cheffins’s 1864 Leek and Biddulph railway plans to life right beside the valley floor.',
    },
    {
      file: 'flickr_1975_29159342355_north_staffordshire_railway_milton.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The former North Staffordshire Railway signal box standing in the V between the Leekbrook and Biddulph Valley lines at Milton Junction in 1975.',
      whyItMatters:
        'Signal boxes along these coalfield junctions were the nerve centres keeping heavy trains safe above mined ground and busy branch splits.',
    },
    {
      file: 'commons_2018_looking_down_at_the_line_near_fenton_w109_46.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A June 2018 view looking down along the surviving railway corridor near Fenton Manor station.',
      whyItMatters:
        'This quiet stretch near Fenton Manor is part of the line that lost its Stoke-to-Leek passenger trains overnight in 1956.',
    },
    {
      file: 'geograph_2024_former_stoke_leek_railway_bridge_milton_7770130.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Surviving masonry abutments of the former Stoke-on-Trent to Leek railway bridge at Milton, photographed in 2024.',
      whyItMatters:
        'Long after the rails were lifted, heavy stone bridgework at Milton still marks the path of the North Staffordshire Railway’s valley branch lines.',
    },
  ],
  'street-rails-to-motor-buses-pet-pmt': [
    {
      file: 'pasttrack_1867_horse_tram_in_hope_street_hanley_32694.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An early horse-drawn street tram working along Hope Street in Hanley around 1867–1870.',
      whyItMatters:
        'Captures the earliest years of public street rails in Hanley before steam and electric trams linked the Six Towns.',
    },
    {
      file: 'flickr_1928_4603814891_potteries_electric_traction.jpg',
      paragraphIndex: 2,
      whatItShows: 'A Potteries Electric Traction vehicle operating in Stoke-on-Trent in 1928.',
      whyItMatters:
        'Pictures the Potteries Electric Traction network that replaced smoky steam trams with electric streetcars.',
    },
    {
      file: 'crt_1905_d4099_2_cauldon_bridge_raising_section.png',
      paragraphIndex: 3,
      whatItShows:
        '29 September 1905 County Borough of Hanley engineering section drawing raising Cauldon Bridge with tram rails from Chatham Street to Cemetery Road.',
      whyItMatters:
        'Documents the exact canal-bridge reconstruction that let electric tram rails climb smoothly out of Hanley toward Bucknall.',
    },
    {
      file: 'pasttrack_1920_the_strand_longton_6884.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The Strand in Longton around 1920–1921 with overhead electric tram wires crossing the busy shopping street.',
      whyItMatters:
        'Shows the Six Towns electric tramway at its bustling peak carrying workers and shoppers across the Potteries.',
    },
    {
      file: 'flickr_2024_53716175900_red_lion.jpg',
      paragraphIndex: 6,
      whatItShows:
        'The former Red Lion pub—originally opposite Stoke’s PET tram depot and rebuilt brick by brick at Crich Tramway Village.',
      whyItMatters:
        'Preserves a tangible Stoke-on-Trent streetcar landmark saved long after the final Potteries electric tram ran on 11 July 1928.',
    },
    {
      file: 'pasttrack_1936_potteries_motor_traction_co_ltd_butler_11625.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Potteries Motor Traction Co. Ltd.’s Butler Street works in Stoke-on-Trent photographed on 10 March 1936.',
      whyItMatters:
        'Documents PMT’s expanding motor-bus headquarters right after North Staffordshire Tramways handed over its books.',
    },
    {
      file: 'pasttrack_1963_pmt_garage_in_clough_street_hanley_38445.jpg',
      paragraphIndex: 10,
      whatItShows:
        'Potteries Motor Traction’s Clough Street bus garage in Hanley in September 1963.',
      whyItMatters:
        'Shows the busy Hanley depot where red-and-cream PMT buses lined up for daily shifts across the Six Towns.',
    },
    {
      file: 'commons_2015_leek_road_joiners_square_4520527.jpg',
      paragraphIndex: 11,
      whatItShows: 'Looking along Leek Road toward Joiners Square and Hanley in June 2015.',
      whyItMatters:
        'Traces the modern tarmac corridor where steel electric tram rails once ran beneath overhead wires.',
    },
    {
      file: 'flickr_1969_49120501143_potteries_motor_traction_136_weh13.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Potteries Motor Traction single-decker 136 (WEH136G) waiting at Hanley Bus Station on Saturday 30 August 1969.',
      whyItMatters:
        'By 1969, quiet motor buses at Hanley’s central station had completely replaced the smoky steam trams that once rattled up the same steep hills.',
    },
    {
      file: 'flickr_1970_49941061626_potteries_motor_traction_h_711_711.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Potteries Motor Traction double-decker H 711 (711AEH), a Leyland Titan PD3/4, working through Hanley at lunchtime on 23 June 1970.',
      whyItMatters:
        'High-capacity PMT double-deckers like this one proved why motor buses won the post-1922 battle over rigid streetcar rails across the Six Towns.',
    },
    {
      file: 'flickr_1970_49941061861_potteries_motor_traction_s_677_yvt.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Potteries Motor Traction single-decker S 677 (YVT572), an AEC Reliance, in Hanley at lunchtime on 23 June 1970.',
      whyItMatters:
        'Once PMT held a near-monopoly on routes out of Hanley, every fare rise on everyday buses like this sparked fierce public pushback.',
    },
  ],
  'corridor-catholic-missions-and-parishes': [
    {
      file: 'pasttrack_1860_christ_church_cobridge_30217.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An 1860 view of Christ Church, Cobridge, fifteen years after its 1845 chapelry district stretched across Sneyd Green and Abbey Hulton.',
      whyItMatters:
        'Shows the early Victorian Anglican parish church that anchored Cobridge and its neighbouring hillside estates.',
    },
    {
      file: 'pasttrack_1963_sacred_heart_church_jasper_street_ha_38331.jpg',
      paragraphIndex: 3,
      whatItShows:
        'Bert Bentley’s October 1963 view of Sacred Heart Roman Catholic Church on Jasper Street, Hanley.',
      whyItMatters:
        'Documents the permanent church that replaced the Foundry Lane chapel school in October 1891.',
    },
    {
      file: 'pasttrack_1963_st_michaels_anglican_mission_church_buckna_38314.jpg',
      paragraphIndex: 5,
      whatItShows:
        'September 1963 Bert Bentley view of St Michael’s Anglican Mission Church on Bucknall Old Road, Hanley.',
      whyItMatters:
        'Captures the red-brick neighbourhood mission church that served working terraces halfway down toward the valley.',
    },
    {
      file: 'pasttrack_st_margaret_s_mission_church_victori_38754.jpg',
      paragraphIndex: 6,
      whatItShows:
        'December 1962 photograph of St Margaret’s Mission Church on Victoria Road, Fenton Low.',
      whyItMatters:
        'Illustrates the modest hall-style mission built to reach shift workers along industrial streets between Hanley and Fenton.',
    },
    {
      file: 'commons_2006_st_benedict_abbey_hulton_197901.jpg',
      paragraphIndex: 7,
      whatItShows:
        'July 2006 photograph of Our Lady and St Benedict Roman Catholic Church on Abbey Lane in Abbey Hulton.',
      whyItMatters:
        'Shows the 1938 Abbey Hulton parish church built to serve the expanding interwar estates.',
    },
    {
      file: 'potteries_1963_1964_abbey_lane_rc_junior_school.jpg',
      paragraphIndex: 8,
      whatItShows:
        '1963–1964 view of the Roman Catholic Junior School on Abbey Lane right beside Our Lady and St Benedict.',
      whyItMatters:
        'Captures the brick parish classrooms that stood beside corridor altars for generations.',
    },
    {
      file: 'commons_2012_sacred_heart_church_hanley_3006990.jpg',
      paragraphIndex: 10,
      whatItShows:
        'June 2012 photograph of the Church of the Sacred Heart on Jasper Street in Hanley.',
      whyItMatters:
        'Shows Hanley’s Victorian Catholic landmark still anchoring its neighbourhood more than a century after opening.',
    },
    {
      file: 'pasttrack_1963_38620_roman_catholic_church_lower_foundry.jpg',
      paragraphIndex: 2,
      whatItShows: 'The Roman Catholic Church on Lower Foundry Street in Hanley in October 1963.',
      whyItMatters:
        'It stands on the historic Foundry Lane mission site where Hanley’s Catholic congregation first worshipped and licensed weddings in 1861.',
    },
  ],
  'corridor-breweries-bakeries-and-markets': [
    {
      file: 'potteries_1904_abbey_hulton_corn_mill.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1904 published illustration of Abbey Hulton Corn Mill standing along the River Trent.',
      whyItMatters:
        'Anchors the grain-milling step that supplied flour to village and town bakehouses across the Bucknall corridor.',
    },
    {
      file: 'pasttrack_caudwell_s_bakery_college_road_shelt_35804.jpg',
      paragraphIndex: 5,
      whatItShows: 'September 1963 photograph of Caudwell’s Bakery on College Road, Shelton.',
      whyItMatters:
        'Shows the classic independent family bakery firing pre-dawn ovens for surrounding terraced streets.',
    },
    {
      file: 'pasttrack_1964_bakery_maunders_road_milton_stoke_on_trent_33179.jpg',
      paragraphIndex: 6,
      whatItShows:
        'June 1964 Bert Bentley photograph of the neighbourhood bakery on Maunders Road, Milton.',
      whyItMatters:
        'Documents everyday village baking on the same Milton street later covered by 1968–1970 bridge weight orders.',
    },
    {
      file: 'pasttrack_1985_butchers_shop_near_lichfield_street_hanley_33632.jpg',
      paragraphIndex: 7,
      whatItShows: '1985 view of a traditional butcher’s shop near Lichfield Street in Hanley.',
      whyItMatters:
        'Shows the retail counter at the end of the meat-inspection chain running from Hanley’s Public Abattoir.',
    },
    {
      file: 'commons_2015_corner_shop_werrington_road_4578290.jpg',
      paragraphIndex: 9,
      whatItShows:
        'June 2015 photograph of a corner shop frontage on Werrington Road in Bucknall village.',
      whyItMatters:
        'Connects historic food-hygiene rounds and local traders to Bucknall’s surviving village streetscape.',
    },
    {
      file: 'potteries_photo_wk_2010_sids_bott_sid.jpg',
      paragraphIndex: 10,
      whatItShows:
        '2010 photograph of the Botteslow Arms public house and Sid’s Shop on the Leek Road corridor.',
      whyItMatters:
        'Captures the enduring everyday pairing of neighbourhood pub and corner provision shop along Leek Road.',
    },
    {
      file: 'geograph_2026_the_tontines_hanley_8455828.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Tontines historic commercial corner in central Hanley, standing close to the town’s Victorian brewing and trading streets.',
      whyItMatters:
        'Surviving corner buildings like this preserve the scale of the commercial streets where local brewers, bakers, and shopkeepers served the Six Towns.',
    },
    {
      file: 'commons_2018_market_square_hanley_5958315.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Hanley Market Square looking across the open civic plaza and historic trading frontages in October 2018.',
      whyItMatters:
        'Right before the Six Towns federated in 1910, Hanley’s market square and nearby bakehouses formed the busiest food-trading hub in North Staffordshire.',
    },
  ],
  'corridor-hartshill-infirmary-and-workhouse': [
    {
      file: 'pasttrack_1819_north_staffordshire_infirmary_etruri_8076.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An 1819 line engraving of the original North Staffordshire Infirmary at Etruria, launched by public subscription in 1815.',
      whyItMatters:
        'Shows the crowded early Etruria hospital that pushed trustees to buy cleaner hillside ground at Hartshill.',
    },
    {
      file: 'wellcome_1866_north_staffs_new_infirmary_hartshill.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 30 June 1866 wood engraving of the new pavilion blocks designed for the North Staffordshire Infirmary on Hartshill ridge.',
      whyItMatters:
        'Shows the airy hillside pavilion layout built between 1866 and 1869 above the heavy smoke of the valley.',
    },
    {
      file: 'bfa_1927_epw020014_the_north_staffordshir.jpg',
      paragraphIndex: 6,
      whatItShows:
        'A 1927 aerial photograph of the expanded North Staffordshire Royal Infirmary grounds and ward blocks at Hartshill.',
      whyItMatters:
        'Captures the newly titled Royal Infirmary just two years after King George the Fifth laid its 1925 extension stone.',
    },
    {
      file: 'bfa_1927_epw020067_public_assistance_inst.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A 1927 aerial view of the London Road institution, formerly Spittals Workhouse and later City General Hospital.',
      whyItMatters:
        'Documents the vast Poor Law complex on London Road before 1930s civic reforms added mental wards and a maternity unit.',
    },
    {
      file: 'commons_2025_aerial_view_of_royal_stoke_univers.jpg',
      paragraphIndex: 13,
      whatItShows:
        'A January 2025 aerial view of Royal Stoke University Hospital across the combined Hartshill and London Road footprint.',
      whyItMatters:
        'Shows how the voluntary infirmary and former workhouse hospital grew together into one modern NHS acute campus.',
    },
    {
      file: 'pasttrack_1895_21871_north_staffordshire_royal_infirmary.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The North Staffordshire Royal Infirmary at Hartshill around the turn of the twentieth century.',
      whyItMatters:
        'Its bright, airy stone pavilion blocks were designed to support the modern ward nursing reforms that local governors sought from Florence Nightingale.',
    },
    {
      file: 'pasttrack_1900_52345_north_staffordshire_infirmary_stoke.jpg',
      paragraphIndex: 3,
      whatItShows:
        'An early 1900s view of the North Staffordshire Infirmary buildings on the Hartshill ridge.',
      whyItMatters:
        'By this period the infirmary had grown into a major regional surgical and medical teaching centre for the Six Towns.',
    },
    {
      file: 'pasttrack_1960_6658_north_staffordshire_royal_infirmary.jpg',
      paragraphIndex: 4,
      whatItShows: 'The North Staffordshire Royal Infirmary at Hartshill photographed around 1960.',
      whyItMatters:
        'These are the hospital grounds where Dr John Thomas Arlidge spent thirty-seven years documenting how flint dust and lead glazes harmed local workers.',
    },
    {
      file: 'pasttrack_1964_32678_the_limes_maternity_hospital_hartshi.jpg',
      paragraphIndex: 10,
      whatItShows: 'The Limes Maternity Hospital on Hartshill Road in June 1964.',
      whyItMatters:
        'Alongside the council maternity block on London Road, specialist local wards like The Limes transformed childbirth care across the Potteries.',
    },
    {
      file: 'pasttrack_1964_36236_princes_road_hartshill_and_the_royal.jpg',
      paragraphIndex: 5,
      whatItShows: "Prince's Road in Hartshill looking toward the Royal Infirmary in August 1964.",
      whyItMatters:
        'For generations, working families who funded the wards through weekly pennies walked this approach road to visit relatives and attend outpatients.',
    },
    {
      file: 'pasttrack_1794_16529_potteries_gentlemen_pledge_support_f.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A 1 February 1794 public notice recording Potteries gentlemen pledging support for a local House of Industry.',
      whyItMatters:
        'This Georgian document marks the very beginning of the local Poor Law workhouse system that Parliament finally abolished when the NHS launched in 1948.',
    },
  ],
  'corridor-brickworks-and-marl-holes': [
    {
      file: 'pasttrack_marl_hole_and_coal_tip_berry_hill_st_10477.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Edwardian view (1900–1910) of a deep Etruria marl hole and neighbouring coal tip at Berry Hill.',
      whyItMatters:
        'Shows how red mudstone digging and shallow coal seams worked side by side across the Potteries.',
    },
    {
      file: 'pasttrack_coal_tip_and_marl_hole_berry_hill_st_11242.jpg',
      paragraphIndex: 2,
      whatItShows:
        'William Blake’s early twentieth-century view of the terraced clay pit and coal tip on the Berry Hill ridge.',
      whyItMatters:
        'Captures the sheer depth of open-cast Berry Hill quarries that supplied bricks and saggers for the Six Towns.',
    },
    {
      file: 'pasttrack_1963_fenton_manor_marlpit_fenton_38992.jpg',
      paragraphIndex: 3,
      whatItShows:
        'May 1963 Bert Bentley photograph of the steep Fenton Manor marlpit alongside the railway corridor.',
      whyItMatters: 'Documents the deep clay strata along the Fenton Manor borehole belt.',
    },
    {
      file: 'pasttrack_slater_s_brickworks_and_sanitary_war_39160.jpg',
      paragraphIndex: 5,
      whatItShows:
        'May 1963 view of Slater’s Brickworks and Sanitary Ware kilns in Stoke-on-Trent.',
      whyItMatters:
        'Shows the heavy clayware yards that fired local mudstone into drainage pipes, bricks, and tiles.',
    },
    {
      file: 'pasttrack_1967_cobridge_brick_tile_company_fireclay_35747.jpg',
      paragraphIndex: 6,
      whatItShows:
        'January 1967 Bert Bentley photograph of the Cobridge Brick and Tile Company fireclay pit.',
      whyItMatters:
        'Illustrates the deep Cobridge and Burslem clay workings that operated alongside underground Peacock Marl levels.',
    },
    {
      file: 'pasttrack_1963_fireclay_pit_off_waterloo_road_cobridge_35730.jpg',
      paragraphIndex: 8,
      whatItShows:
        'October 1963 Bert Bentley photograph of the fireclay pit off Waterloo Road in Cobridge.',
      whyItMatters:
        'Illustrates the steep-walled craters that Stoke MPs warned Parliament left children with almost no playing fields.',
    },
    {
      file: 'pasttrack_1963_cobridge_brick_marl_company_sneyd_bu_35529.jpg',
      paragraphIndex: 9,
      whatItShows:
        'November 1963 photograph of the Cobridge Brick and Marl Company works at Sneyd, Burslem.',
      whyItMatters:
        'Captures a working brick and marl yard at Sneyd just years before city-wide land reclamation began.',
    },
    {
      file: 'geograph_2006_footpath_berryhill_fields_345823.jpg',
      paragraphIndex: 11,
      whatItShows:
        'January 2006 footpath view across the reclaimed green landscape of Berryhill Fields.',
      whyItMatters:
        'Shows how grass and wildflowers healed the deep clay pits and brickworks tips after Berry Hill closed in 1986.',
    },
  ],
  'corridor-sewage-destructor-baths': [
    {
      file: 'commons_2024_caldon_canal_northwood_7769322.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A May 2024 view of the Caldon Canal and towpath beside Cromer Road in Northwood.',
      whyItMatters:
        "Marks the exact canal-side stretch where Hanley councillors built the Cromer Road Refuse Destructor after Dr John Clare condemned Tinkersclough's open tips in 1896.",
    },
    {
      file: 'bfa_1935_epw047618_flint_mill_and_refuse.jpg',
      paragraphIndex: 4,
      whatItShows:
        'A 1935 aerial view of the municipal refuse destructor and flint mill off Federation Road in Burslem.',
      whyItMatters:
        'Illustrates the tall chimneyed destructor furnaces that Six Towns councils built beside working industrial yards to burn town rubbish cleanly.',
    },
    {
      file: 'flickr_50157675748.jpg',
      paragraphIndex: 6,
      whatItShows: 'Hanley Sewage Works along Leek Road photographed in the 1970s.',
      whyItMatters:
        'Shows the Leek Road treatment site where Dr George Reid and engineers Willcox and Raikes built their pioneering bacterial filter beds in 1905.',
    },
    {
      file: 'commons_2011_caldon_canal_northwood_2483503.jpg',
      paragraphIndex: 13,
      whatItShows: 'The Caldon Canal at Northwood approaching Cromer Road Bridge in May 2011.',
      whyItMatters:
        "Contrasts today's restored blue-green canal towpath with the long municipal struggle to keep North Staffordshire's rivers and streams clean.",
    },
    {
      file: 'pasttrack_1964_33015_stoke_on_trent_city_electricity_and.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Stoke-on-Trent City Electricity and Destructor Works on Yeaman Street in June 1964.',
      whyItMatters:
        'Refuse destructors like this burned town waste to generate power, forming one half of the city’s long sanitary fight alongside clean drains and sewage filter beds.',
    },
  ],
  'corridor-cinemas-dance-halls': [
    {
      file: 'pasttrack_1920_charabanc_outside_wellington_road_garage_h_21440.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1920 photograph of an open-top charabanc parked outside Wellington Road Garage in Hanley.',
      whyItMatters:
        'Captures the early motor-coach excursions that carried Hanley workers out beyond the smoke on summer weekends.',
    },
    {
      file: 'pasttrack_undated_resource_details_52626.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1924 group photograph of Mossfield Colliery workers on a charabanc trip to the British Empire Exhibition in London.',
      whyItMatters:
        'Shows corridor miners dressed in their Sunday best for an organised collective day out.',
    },
    {
      file: 'pasttrack_the_royal_cinema_manor_street_fenton_39742.jpg',
      paragraphIndex: 4,
      whatItShows:
        'April 1963 Bert Bentley photograph of The Royal Cinema on Manor Street, Fenton.',
      whyItMatters:
        'Documents a classic neighbourhood picture palace that packed in Fenton crowds alongside Hanley’s Capitol.',
    },
    {
      file: 'pasttrack_1964_starland_bingo_hall_leek_road_abbey_hulton_33151.jpg',
      paragraphIndex: 5,
      whatItShows:
        'October 1964 Bert Bentley photograph of Starland Bingo Hall on Leek Road, Abbey Hulton.',
      whyItMatters:
        'Shows the former 1936 Abbey Cinema just three years after it closed as a picture house and reopened for bingo.',
    },
    {
      file: 'pasttrack_1952_dance_troops_at_victoria_hall_hanl_24871.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Early 1950s photograph of dance troupes performing under the lights of Victoria Hall, Hanley.',
      whyItMatters:
        'Captures the lively post-war ballroom and stage culture that drew cheering crowds from across the Six Towns.',
    },
    {
      file: 'pasttrack_1953_audience_at_the_victoria_hall_hanl_47732.jpg',
      paragraphIndex: 9,
      whatItShows:
        'October 1953 photograph of a full audience packed inside Victoria Hall, Hanley.',
      whyItMatters:
        'Shows the sheer scale of flagship civic nights out before television reshaped evening habits.',
    },
    {
      file: 'pasttrack_1964_queen_s_cinema_palace_jupiter_street_35409.jpg',
      paragraphIndex: 10,
      whatItShows:
        'May 1964 Bert Bentley photograph of Queen’s Cinema Palace on Jupiter Street, Smallthorne.',
      whyItMatters:
        'Preserves a local neighbourhood cinema shortly after Smallthorne Picture Palace was struck off in 1963.',
    },
    {
      file: 'commons_2024_aerial_view_of_hanley_town_hall.jpg',
      paragraphIndex: 11,
      whatItShows:
        'September 2024 aerial view of Hanley Town Hall beside Victoria Hall and the Hanley Cultural Quarter.',
      whyItMatters:
        'Shows how the surviving civic quarter around Victoria Hall still brings live crowds back to Hanley today.',
    },
    {
      file: 'geograph_2026_former_odeon_cinema_foundry_street_h_8453758.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The former Odeon Cinema on Foundry Street in Hanley, photographed in September 2026 on the site where it replaced the Grand Theatre in 1935.',
      whyItMatters:
        'Standing directly on the Grand Theatre’s old footprint, the Odeon building links Hanley’s early cinema boom to its Edwardian stage bands.',
    },
    {
      file: 'pasttrack_1959_10675_the_odeon_cinema_trinity_street_hanl.jpg',
      paragraphIndex: 7,
      whatItShows: 'The Odeon Cinema on Trinity Street in Hanley in 1959.',
      whyItMatters:
        'It shows a bustling post-war Hanley picture palace during the golden era of Saturday and Sunday cinema nights.',
    },
  ],
  'botteslow-manor-brook-house': [
    {
      file: 'pasttrack_1900_1920_brook_house_bucknall_side_11573.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An Edwardian oblique photograph by William Blake showing the half-timbered frontage and brick chimney stack of Brook House.',
      whyItMatters:
        'Captures the c.1636 oak timber framing that anchored the valley slopes between Bucknall and Botteslow for more than three centuries.',
    },
    {
      file: 'geograph_2012_weir_on_the_river_trent_3236157.jpg',
      paragraphIndex: 2,
      whatItShows: 'November 2012 view of a weir on the young River Trent near Botteslow.',
      whyItMatters:
        'Illustrates the river corridor that supported early Stuart water-mill holdings stretching across Botteslow, Bucknall, and Abbey Hulton.',
    },
    {
      file: 'pasttrack_stoke_upon_trent_staffordshire_botte_42602.jpg',
      paragraphIndex: 8,
      whatItShows: 'The 1849 township tithe map of Botteslow, Fenton Vivian, and Fenton Culvert.',
      whyItMatters:
        'Maps the intact Botteslow manor meadows and brook-side plots just two years before Victorian coal leases pierced the farmland.',
    },
    {
      file: 'thepotteries_districts_001_p1.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A turn-of-the-century heritage view of the Botteslow district along the Hanley and Bucknall corridor.',
      whyItMatters:
        'Shows how brick streets and workshops closed in around Botteslow as colliery leases reshaped the valley.',
    },
    {
      file: 'pasttrack_1960_1970_the_brook_house_bucknall_21372.jpg',
      paragraphIndex: 10,
      whatItShows:
        'A 1960s archival photograph of The Brook House in Bucknall during its final decade standing on its original site.',
      whyItMatters:
        'Documents how the ancient farmhouse endured even after Werrington Road traders and post-war housing swallowed nearby farmland.',
    },
    {
      file: 'pasttrack_1900_1940_brook_house_bucknall_detail_11671.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A close architectural study by William Blake of Brook House’s casement windows, dark oak beams, and tiled roofline.',
      whyItMatters:
        'Preserves the fine seventeenth-century carpentry recorded before post-war estates closed in around the old farmhouse.',
    },
    {
      file: 'pasttrack_1974_brook_house_bucknall_13145.jpg',
      paragraphIndex: 12,
      whatItShows:
        'A 1974 archaeological record photograph by I. P. Bailey of The Brook House shortly before workers dismantled it.',
      whyItMatters:
        'Marks the final chapter of the c.1636 timber-framed farmhouse in Bucknall before its oak beams were moved west to Knighton.',
    },
    {
      file: 'commons_2008_botteslow_street_hanley_geograph_1092992.jpg',
      paragraphIndex: 14,
      whatItShows:
        'A November 2008 streetscape view along Botteslow Street on the eastern edge of Hanley.',
      whyItMatters:
        'Shows the modern brick commercial frontage and roads that replaced Botteslow’s lost manor meadows and farmsteads.',
    },
  ],
  'job-meigh-ash-hall-estate': [
    {
      file: 'thepotteries_photo_wk_195_p2.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Turn-of-the-century heritage postcard of Ash Hall set amid its mature hillside grounds above Bucknall.',
      whyItMatters:
        'Shows the Victorian hilltop estate funded by generations of Meigh family pottery enterprise in Hanley.',
    },
    {
      file: 'potteries_walks_ash_hall_ash_hall_front.jpg',
      paragraphIndex: 3,
      whatItShows: 'Main stone front elevation of Ash Hall overlooking Ash Bank and Bucknall.',
      whyItMatters:
        "Displays the circa 1841 stone mansion built for Job Meigh high above the smoke of Hanley's kilns.",
    },
    {
      file: 'potteries_walks_ash_hall_lodge.jpg',
      paragraphIndex: 4,
      whatItShows: 'Grade II listed Ash Hall Entrance Lodge standing beside Werrington Road.',
      whyItMatters:
        'Still anchors the public roadside gateway leading into the old Meigh family parkland.',
    },
    {
      file: 'potteries_walks_ash_hall_lodge_crest.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Close-up of the carved stone heraldic crest set into the Ash Hall Entrance Lodge.',
      whyItMatters:
        "Preserves the proud nineteenth-century masonry announcing the Hanley pottery dynasty's country seat.",
    },
    {
      file: 'potteries_walks_ash_hall_gardners_house.jpg',
      paragraphIndex: 6,
      whatItShows: "Historic Gardener's House tucked within the grounds of the Ash Hall estate.",
      whyItMatters:
        "Illustrates the working staff quarters that kept the Victorian mansion's gardens and parkland running.",
    },
    {
      file: 'thepotteries_maps_1899_ash_p1.jpg',
      paragraphIndex: 7,
      whatItShows:
        '1899 Ordnance Survey map extract of Ash Hall, its drives, and wooded parkland along Werrington Road.',
      whyItMatters:
        'Shows the intact late-Victorian estate grounds well before golf fairways and modern housing reached Ash Bank.',
    },
    {
      file: 'thepotteries_maps_1937_ash_p1.jpg',
      paragraphIndex: 8,
      whatItShows:
        '1937 Ordnance Survey map extract of the Ash Hall estate during its Ash Hall Golf Hotel years.',
      whyItMatters:
        'Captures the pre-war golf hotel layout shortly before the Cassel Hospital evacuated here in November 1940.',
    },
    {
      file: 'commons_2015_ash_bank_road_a52_4578302.jpg',
      paragraphIndex: 9,
      whatItShows:
        'June 2015 view climbing Ash Bank Road past the former Ash Hall estate boundary above Bucknall.',
      whyItMatters:
        "Connects the modern ridge road directly to the surviving wooded edge of Job Meigh's parkland.",
    },
    {
      file: 'potteries_undated_walks_ash_hall_ash_hall.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Ash Hall in Werrington, the country estate later developed by the Meigh family.',
      whyItMatters:
        'The wealth Job Meigh built through his early Hanley land deals and pottery partnerships funded the family’s eventual rise to this grand estate east of Bucknall.',
    },
  ],
  'milton-village-parish-and-cruck-house': [
    {
      file: 'potteries_1890_os_milton_overview.jpg',
      paragraphIndex: 1,
      whatItShows:
        '1890 Ordnance Survey map extract of Milton village, the Caldon Canal, and surrounding fields.',
      whyItMatters:
        'Maps the compact rural lanes and canal crossroads just four years before Milton became a civil parish.',
    },
    {
      file: 'pasttrack_st_philip_and_st_james_church_milton_28160.jpg',
      paragraphIndex: 2,
      whatItShows:
        '1857 archival view of St Philip and St James Church in Milton during its early chapel years.',
      whyItMatters:
        'Shows the modest 1848 brick chapel only six years after Curate John Anderson counted fifty-one Sunday worshippers.',
    },
    {
      file: 'potteries_1900s_st_philip_st_james_milton_postcard.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Early twentieth-century postcard of St Philip and St James Church beside Leek Road in Milton.',
      whyItMatters:
        'Captures the parish church and enclosed burial ground gifted by Baron Norton before the 1921 patronage transfer.',
    },
    {
      file: 'pasttrack_1964_adams_street_milton_stoke_on_trent_33156.jpg',
      paragraphIndex: 5,
      whatItShows: 'June 1964 Bert Bentley street view looking along Adams Street in Milton.',
      whyItMatters:
        "Preserves the close-knit brick village streets that grew within Milton's 1894–1922 civil parish.",
    },
    {
      file: 'pasttrack_1964_leek_new_road_milton_stoke_on_trent_33175.jpg',
      paragraphIndex: 7,
      whatItShows:
        'June 1964 Bert Bentley photograph along Leek New Road through the centre of Milton.',
      whyItMatters:
        'Documents the bustling main road linking Milton south toward Bucknall and north to the Moorlands.',
    },
    {
      file: 'pasttrack_1965_milton_norton_and_beyond_from_forresters_b_33212.jpg',
      paragraphIndex: 8,
      whatItShows:
        'August 1965 Bert Bentley panorama looking across Milton toward Norton-in-the-Moors from Forresters Bank.',
      whyItMatters:
        'Shows Milton nestled in the valley during the exact years St Philip and St James was extended and redesigned.',
    },
    {
      file: 'commons_2007_st_phillip_and_st_james_church_milton_geograph_3.jpg',
      paragraphIndex: 9,
      whatItShows:
        'February 2007 photograph of St Philip and St James Parish Church on Leek Road in Milton.',
      whyItMatters: 'Shows the extended church still anchoring Milton village on Leek Road today.',
    },
  ],
  'norton-in-the-moors-and-st-bartholomews': [
    {
      file: 'commons_2006_st_bartholomew_norton_488691.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A July 2006 view of Grade II listed St Bartholomew’s Parish Church on Norton Lane.',
      whyItMatters:
        'Shows the solid stone church rebuilt by Staffordshire mason Richard Trubshaw in 1738.',
    },
    {
      file: 'crt_1890_1947_bw109_1_2_6_caldon_sheet3_milton.png',
      paragraphIndex: 3,
      whatItShows:
        'An archival Caldon Canal survey sheet tracing the Norton-in-the-Moors, Foxley, and Milton edge.',
      whyItMatters:
        'Places the moorland parish described by Samuel Lewis in 1831 right above the Caldon Canal.',
    },
    {
      file: 'pasttrack_1964_biddulph_valley_norton_colliery_33197.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Bert Bentley’s June 1964 view of the Biddulph Valley railway curving beside Norton Colliery.',
      whyItMatters:
        'Shows the deep coal pit and rail link that transformed Norton’s rural lanes into a mining community.',
    },
    {
      file: 'commons_2022_st_bartholomew_norton_7375703.jpg',
      paragraphIndex: 9,
      whatItShows:
        'An April 2022 view of St Bartholomew’s stone tower and nave standing on the moorland ridge.',
      whyItMatters:
        'Frames the Grade II church tower housing John Taylor’s full ring of eight bells above Norton-in-the-Moors today.',
    },
    {
      file: 'geograph_2007_engine_lock_near_norton_in_the_moors_600386.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Engine Lock on the Caldon Canal near Norton-in-the-Moors in October 2007, showing the deep twelve-foot drop carved into the moorland edge.',
      whyItMatters:
        'Waterways and hillside lanes linked Norton’s old moorland parish to the coal and stone trades of the valley below.',
    },
    {
      file: 'geograph_2009_norton_saint_johns_methodist_church_2447357.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Norton Saint John’s Methodist Church on Knypersley Road near the Endon Road crossroads, photographed in April 2009.',
      whyItMatters:
        'As Norton-in-the-Moors grew into an independent nineteenth-century parish, nonconformist chapels rose alongside St Bartholomew’s to serve local families.',
    },
    {
      file: 'geograph_2011_canal_lock_overflow_channel_near_nor_5644664.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The stone-lined overflow channel bypassing Engine Lock No. 4 on the Caldon Canal near Norton-in-the-Moors in May 2011.',
      whyItMatters:
        'Careful water engineering across the moorland ridge survived long after nineteenth-century mapmakers settled Norton’s parish boundaries and name.',
    },
    {
      file: 'pasttrack_1844_9208_norton_in_the_moors_church_sepia_was.jpg',
      paragraphIndex: 5,
      whatItShows: "An 1844 sepia wash drawing of St Bartholomew's Church in Norton-in-the-Moors.",
      whyItMatters:
        'Drawn just seven years before the 1851 religious census, it captures the pre-1800 parish church as Victorian worshippers knew it.',
    },
    {
      file: 'pasttrack_1857_28162_st_bartholomews_church_norton_in_the.jpg',
      paragraphIndex: 7,
      whatItShows:
        "An 1857 view of St Bartholomew's Church and the surrounding village ridge at Norton-in-the-Moors.",
      whyItMatters:
        'It pictures the rural colliery parish where the Norton School Board later worked to bring pit-cottage children into the classroom.',
    },
    {
      file: 'pasttrack_1896_46696_st_bartholomews_church_norton_in_the.jpg',
      paragraphIndex: 8,
      whatItShows:
        "An 1896 photograph of St Bartholomew's Church in Norton-in-the-Moors before its wartime alterations.",
      whyItMatters:
        'This view preserves the older east end and nave silhouette shortly before architect J. H. Beckett rebuilt the chancel and side chapels in 1914 and 1916.',
    },
  ],
  'hanley-libraries-museum-art-school': [
    {
      file: 'pasttrack_1963_the_old_library_and_museum_buildin_38335.jpg',
      paragraphIndex: 3,
      whatItShows:
        'An October 1963 photograph of the Victorian Pall Mall library and museum frontage in Hanley.',
      whyItMatters:
        'Preserves the original Pall Mall home where Earl Granville opened Hanley Free Library in April 1887.',
    },
    {
      file: 'potteries_1947_old_1947_the_main_city_museum_and_pot006.jpg',
      paragraphIndex: 5,
      whatItShows:
        'A 1947 photograph of the cramped Victorian Pall Mall City Museum and Art Gallery facade in Hanley.',
      whyItMatters:
        'Shows the 528-square-yard rooms where Chief Curator A. J. Caddie displayed ceramics, fossils, and loaned paintings.',
    },
    {
      file: 'potteries_1956_new_the_new_city_museum_and_a_pot009.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A 1956 view of the newly opened City Museum and Art Gallery on Broad Street, Hanley.',
      whyItMatters:
        'Marks the bright post-war break from cramped Pall Mall rooms into purpose-built galleries.',
    },
    {
      file: 'pasttrack_1957_city_museum_art_gallery_bethesda_str_6651.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A 1957 photograph of the City Museum and Art Gallery rising cleanly along Broad Street and Bethesda Street.',
      whyItMatters:
        'Documents the crisp mid-century civic architecture reshaping Hanley’s cultural quarter.',
    },
    {
      file: 'pasttrack_1966_the_potteries_museum_from_crown_stre_38336.jpg',
      paragraphIndex: 9,
      whatItShows:
        'A 1966–1968 view looking across Hanley’s redevelopment toward The Potteries Museum from Crown Street.',
      whyItMatters:
        'Frames the modern museum block just before builders raised the new Central Library beside it.',
    },
    {
      file: 'pasttrack_1968_building_the_city_central_library_38326.jpg',
      paragraphIndex: 10,
      whatItShows:
        'An April 1968 construction photograph of Stoke-on-Trent City Central Library rising on Bethesda Street.',
      whyItMatters:
        'Captures the building of the modern central library that later became a Place of Deposit for public records.',
    },
    {
      file: 'commons_2023_paintings_in_the_potteries_museum_7429968.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A March 2023 interior view of the fine-art galleries inside The Potteries Museum and Art Gallery.',
      whyItMatters:
        'Shows Hanley’s public art collection still shining today, carrying on a tradition begun on Pall Mall in 1847.',
    },
    {
      file: 'potteries_1900_postcards_hanley_x_pall_mall_art.jpg',
      paragraphIndex: 0,
      whatItShows: 'An Edwardian postcard of Pall Mall in Hanley looking toward the School of Art.',
      whyItMatters:
        'It captures the street where hundreds of young pottery workers climbed the steps after clay-bench shifts to study drawing and design.',
    },
    {
      file: 'potteries_1915_postcards_hanley_x_pall_mall.jpg',
      paragraphIndex: 2,
      whatItShows: 'A 1915 postcard view along Pall Mall in Hanley.',
      whyItMatters:
        'By 1915 this single street housed Hanley’s free public library, art school, and civic reading rooms won through the 1883 ratepayers’ campaign.',
    },
    {
      file: 'pasttrack_1920_11344_hanley_museum_and_art_gallery_pall_m.jpg',
      paragraphIndex: 4,
      whatItShows: 'Hanley Museum and Art Gallery on Pall Mall photographed in the 1920s.',
      whyItMatters:
        'Opened next door to the library in 1890, this Pall Mall building brought national loan paintings and historic ceramics directly to local families.',
    },
  ],
  'abbey-hulton-interwar-estates-sutton-dwellings': [
    {
      file: 'pasttrack_1964_whitehouse_road_abbey_hulton_stoke_on_tren_33076.jpg',
      paragraphIndex: 5,
      whatItShows:
        'An October 1964 Bert Bentley view along Whitehouse Road on the interwar Abbey Hulton estate.',
      whyItMatters:
        'Shows the broad hillside streets built under the 1933 clearance plan for families moving out of damp Tinkersclough and Hanley courts.',
    },
    {
      file: 'pasttrack_1964_barratt_gardens_abbey_hulton_33158.jpg',
      paragraphIndex: 6,
      whatItShows: 'A June 1964 Bert Bentley photograph of Barratt Gardens in Abbey Hulton.',
      whyItMatters:
        'Illustrates the airy garden-suburb crescents and sunny front plots that replaced inner-town back-to-backs.',
    },
    {
      file: 'pasttrack_1964_sutton_dwellings_trust_abbey_hulton_33079.jpg',
      paragraphIndex: 7,
      whatItShows:
        'An October 1964 Bert Bentley photograph of the inscribed Sutton Dwellings Trust stone panel in Abbey Hulton.',
      whyItMatters:
        'Marks the 403-house Sutton Dwellings Trust estate opened at Abbey Hulton from 1933, separate from the earlier Trent Vale estate.',
    },
    {
      file: 'pasttrack_1964_hamilton_infants_school_33014.jpg',
      paragraphIndex: 11,
      whatItShows:
        'A June 1964 Bert Bentley view of Hamilton Infants School near Birches Head and Abbey Hulton.',
      whyItMatters:
        'Links to the 1922–1936 Hamilton Road school expansion needed as young families filled the new eastern terraces.',
    },
    {
      file: 'pasttrack_1964_carmountside_junior_high_school_beard_grov_33147.jpg',
      paragraphIndex: 12,
      whatItShows:
        'An October 1964 Bert Bentley photograph of Carmountside Junior High School on Beard Grove, Abbey Hulton.',
      whyItMatters:
        'Shows the permanent estate schools built alongside Abbey Hulton’s new chemist, ante-natal clinic, and postal round.',
    },
    {
      file: 'commons_2007_housing_eaves_lane_abbey_hulton_339384.jpg',
      paragraphIndex: 13,
      whatItShows:
        'A February 2007 modern comparison view of interwar municipal housing along Eaves Lane in Abbey Hulton.',
      whyItMatters:
        'Shows how the interwar brick semis and front gardens still define Abbey Hulton nearly a century after the 1938 building milestone.',
    },
    {
      file: 'flickr_undated_52134627236_bidding_farewell_to_the_cherry_rou.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A First Potteries bus in Cherry Routes livery operating along the Abbey Hulton corridor.',
      whyItMatters:
        'Dedicated bus links eventually tied the huge interwar brick suburb at Abbey Hulton directly into Hanley, replacing the quiet lanes of 1922 farmland.',
    },
    {
      file: 'pasttrack_1964_38165_sutton_dwellings_trust_estate_office.jpg',
      paragraphIndex: 4,
      whatItShows: 'The Sutton Dwellings Trust Estate Office on Sutton Drive in August 1964.',
      whyItMatters:
        'Charitable trusts like the Sutton Dwellings worked alongside the Wheatley and Greenwood council housing acts to replace cramped Victorian terraces with modern homes.',
    },
  ],
  'corridor-colour-glaze-chemical-works': [
    {
      file: 'pasttrack_1963_goodwins_potters_millers_on_the_caldon_can_32698.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An August 1963 Bert Bentley view of Goodwin’s Potters Millers beside the Caldon Canal.',
      whyItMatters:
        'Shows the canal-side grinding pans where firms like Goodwin’s and Podmore crushed raw flint and china stone off barges.',
    },
    {
      file: 'pasttrack_harrison_sons_mill_lichfield_street_38601.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A May 1963 photograph of Harrison & Sons’ potters’ mill on Lichfield Street in Hanley.',
      whyItMatters:
        'Illustrates the Hanley milling range that prepared mineral bases for Harrison’s Phoenix Chemical Works on Garth Street.',
    },
    {
      file: 'bfa_epw038485.jpg',
      paragraphIndex: 3,
      whatItShows:
        'A 1932 aerial photograph of Wengers Ltd.’s ceramic colour and chemical works at Etruria.',
      whyItMatters:
        'Captures the full scale of Wengers’ Etruria compound with its private railway sidings and processing sheds.',
    },
    {
      file: 'pasttrack_1963_etruria_vale_mills_on_the_caldon_canal_sto_35845.jpg',
      paragraphIndex: 7,
      whatItShows:
        'A September 1963 Bert Bentley view of Etruria Vale Mills along the Caldon Canal.',
      whyItMatters:
        'Documents the tightly packed Etruria Vale milling and colour corridor that ran at full stretch through two world wars.',
    },
    {
      file: 'bfa_eaw021617.jpg',
      paragraphIndex: 8,
      whatItShows:
        'A 1949 post-war aerial view of Wengers Ltd.’s ceramic colour and chemical works at Etruria.',
      whyItMatters:
        'Preserves Wengers’ humming post-war Etruria site shortly after the 1947 wage arbitration and before clean-air laws bit.',
    },
    {
      file: 'commons_2012_lichfield_street_caldon_canal_3022072.jpg',
      paragraphIndex: 10,
      whatItShows:
        'A June 2012 towpath view beside the Caldon Canal near Lichfield Street in Hanley.',
      whyItMatters:
        'Shows the quiet modern canal towpath where Harrison’s Phoenix Chemical Works and potters’ flint mills once stood.',
    },
  ],
  'etruria-hall-wedgwood-and-1930-pageant': [
    {
      file: 'commons_1913_wedgwood_staffordshire_pottery_map.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1913 historical map by Josiah C. Wedgwood showing Etruria, Hanley, and the Six Towns.',
      whyItMatters:
        "Places Wedgwood's 1769 Etruria Works and hilltop hall right at the heart of the North Staffordshire canal and pottery network.",
    },
    {
      file: 'va_w108_o1770233_josiah_wedgwood_ii_portrait.jpg',
      paragraphIndex: 2,
      whatItShows:
        'William Owen’s oil portrait of Josiah Wedgwood II painted around 1800, preserved at the Victoria and Albert Museum.',
      whyItMatters:
        'Shows the second-generation head of the Etruria factory who guided the family pottery forward after Josiah Wedgwood’s death.',
    },
    {
      file: 'pasttrack_1964_etruria_station_stoke_on_trent_35909.jpg',
      paragraphIndex: 3,
      whatItShows: "Bert Bentley's March 1964 photograph of Etruria Station in Stoke-on-Trent.",
      whyItMatters:
        "Shows the busy railway junction that linked Etruria's pottery, ironworks, and village directly to the North Staffordshire main line.",
    },
    {
      file: 'va_w108_o1410485_wedgwood_1787_etruria_catalogue.jpg',
      paragraphIndex: 5,
      whatItShows:
        'The 1787 Etruria trade catalogue listing cameos, intaglios, medals, bas-reliefs, and busts issued by Josiah Wedgwood.',
      whyItMatters:
        'Illustrates the long print tradition of Etruria craft catalogues that carried Wedgwood designs around the world from 1787 into the twentieth century.',
    },
    {
      file: 'pasttrack_1930_stoke_on_trent_historical_pageant_wedgwood_22181.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Costumed performers photographed during the May 1930 Stoke-on-Trent Historical Pageant in Hanley Park.',
      whyItMatters:
        "Captures the lively civic spectacle staged across the Six Towns to celebrate Josiah Wedgwood's two hundredth birthday.",
    },
    {
      file: 'pasttrack_1930_stoke_on_trent_historical_pageant_wedgwood_22184.jpg',
      paragraphIndex: 7,
      whatItShows:
        'The open-air arena and packed crowds at the May 1930 Wedgwood Bicentenary Historical Pageant.',
      whyItMatters:
        "Shows how thousands of Potteries residents turned Etruria's craft heritage into a shared city-wide celebration.",
    },
    {
      file: 'pasttrack_1970_1972_caldon_canal_etruria_17686.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The Caldon Canal basin and locks at Etruria photographed between 1970 and 1972.',
      whyItMatters:
        'Documents the industrial waterway just as Etruria Hall and the Round House gained listed protection ahead of valley reclamation.',
    },
    {
      file: 'commons_2004_canal_footbridge_in_etruria_geograph_315835.jpg',
      paragraphIndex: 10,
      whatItShows:
        'An August 2004 view of the cast-iron footbridge spanning the restored canal junction at Etruria.',
      whyItMatters:
        "Shows the clean green waterway of Festival Park today, directly below Josiah Wedgwood's listed Etruria Hall ridge.",
    },
    {
      file: 'potteries_1794_forster_wedgwood.jpg',
      paragraphIndex: 1,
      whatItShows:
        "An early 1794 view of Josiah Wedgwood's Etruria factory complex beside the Trent and Mersey Canal.",
      whyItMatters:
        'It shows the canalside works at the very moment the surrounding village of Etruria was taking shape with its own chapels and church.',
    },
    {
      file: 'potteries_undated_shelton_pics_april2000_wedg_house.jpg',
      paragraphIndex: 4,
      whatItShows:
        'An early nineteenth-century engraving of Etruria Hall standing on the rise above the valley.',
      whyItMatters:
        'Before ironworks and colliery offices took over the building, this hilltop mansion anchored the Wedgwood estate overlooking the canal.',
    },
    {
      file: 'potteries_undated_walks_etruria_round_house.jpg',
      paragraphIndex: 9,
      whatItShows:
        "The surviving Round House and site of Wedgwood's former factory at Etruria after late-twentieth-century reclamation.",
      whyItMatters:
        'Standing beside the redeveloped valley floor, the brick Round House connects the post-Garden Festival landscape back to its eighteenth-century pottery roots.',
    },
  ],
  'foxley-lift-bridge-british-aluminium-milton': [
    {
      file: 'potteries_date_stone_hanley_foxley.jpg',
      paragraphIndex: 1,
      whatItShows: 'A weathered historic date stone carved into stonework at Foxley.',
      whyItMatters:
        'Anchors the long rural and estate history of Foxley before the nineteenth-century canal and railway works arrived.',
    },
    {
      file: 'crt_1962_bw200_1_18_10_foxley_milton_1.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Canalside cottages and approaches beside Foxley Bridge and Milton Bridge No. 18 at Whitsun 1962.',
      whyItMatters:
        'Captures the working village edge where Bagnall Road and local homes hugged the Caldon Canal bank.',
    },
    {
      file: 'crt_1962_bw200_1_18_10_foxley_milton_3.jpg',
      paragraphIndex: 4,
      whatItShows:
        'The Caldon Canal towpath and timber structure at Foxley Lift Bridge No. 17 at Whitsun 1962.',
      whyItMatters:
        'Shows the industrial waterway just as sixty years of aluminium rolling at Milton gave way to a new era.',
    },
    {
      file: 'commons_2019_factory_bridge_milton_caldon_canal_6372240.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Factory Bridge crossing the Caldon Canal beside the former British Aluminium rolling mill site in September 2019.',
      whyItMatters:
        'Marks the exact canal crossing that once linked the Milton rolling sheds to the opposite bank.',
    },
    {
      file: 'crt_1971_bw200_1_18_18_foxley_lift_bridge_2.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Alternate towpath elevation of the wooden Foxley Lift Bridge on the Caldon Canal in June 1971.',
      whyItMatters:
        'Documents the timber lift-bridge deck and balance beams before restoration altered the crossing.',
    },
    {
      file: 'commons_1985_johnson_narrowboats_milton_3318467.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Two unladen Johnson Brothers narrowboats moored along the Caldon Canal at Milton in 1985.',
      whyItMatters:
        'Shows the pottery firm still linked to the Milton canal reach after converting the aluminium mill into a packing house.',
    },
    {
      file: 'commons_2020_the_remains_of_bridge_17_caldon_canal_6635747.jpg',
      paragraphIndex: 8,
      whatItShows:
        'The surviving brick abutments of Bridge 17 along the wooded Caldon Canal bank in September 2020.',
      whyItMatters:
        'Shows what walkers can still spot beside the water where the old wooden lift bridge once stood.',
    },
    {
      file: 'commons_2011_the_foxley_at_milton_stoke_on_trent_2486300.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The Foxley hotel and public house beside Milton Road, photographed in May 2011.',
      whyItMatters:
        'Links the quiet modern canal towpath back to the landmark local pub that still carries the Foxley name.',
    },
  ],
  'ubberley-adderley-green-mineral-railway': [
    {
      file: 'pasttrack_1900_anchor_road_adderley_green_photograp_12246.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An early twentieth-century view along Anchor Road in Adderley Green photographed by William Blake.',
      whyItMatters:
        'Grounds the opening scene in the working mining village that grew up right beside the Adderley Green pits.',
    },
    {
      file: 'commons_1883_1894_os_six_inch_staffs_018_ne.jpg',
      paragraphIndex: 3,
      whatItShows:
        'The 1883–1894 Ordnance Survey six-inch map sheet covering Ubberley, Adderley Green, and the eastern Bucknall collieries.',
      whyItMatters:
        'Maps the exact web of Victorian coal shafts, leases, and colliery sidings shared between Ubberley and Adderley Green.',
    },
    {
      file: 'commons_2014_anchor_road_adderley_green_4068718.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Anchor Road in Adderley Green photographed in July 2014 beside the historic colliery community.',
      whyItMatters:
        'Connects the Victorian cottage leases and colliery mortgages directly to the modern streetscape above the seams.',
    },
    {
      file: 'pasttrack_1964_adderley_green_bucknall_mineral_railway_38993.jpg',
      paragraphIndex: 6,
      whatItShows:
        'Bert Bentley’s September 1964 photograph of the single-track mineral railway curving past open slopes at Bentilee.',
      whyItMatters:
        'Shows the dedicated coal branch authorised in 1866 and 1872 to haul wagons out of Adderley Green.',
    },
    {
      file: 'pasttrack_1964_adderley_green_mineral_railway_38857.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Bert Bentley’s September 1964 view looking north along the Adderley Green to Bucknall mineral railway near Brookhouse Green.',
      whyItMatters:
        'Captures the active coal route folded into the wider Potteries network under the 1894 Transfer Act.',
    },
    {
      file: 'pasttrack_1964_mineral_railway_hall_hill_drive_bridge_39174.jpg',
      paragraphIndex: 9,
      whatItShows:
        'The mineral railway cutting approaching the concrete road bridge at Hall Hill Drive, Adderley Green, in September 1964.',
      whyItMatters:
        'Records the quiet trackbed just months before British Railways closed the Botteslow Junction to Adderley Green branch.',
    },
    {
      file: 'commons_2014_path_anchor_road_adderley_green_4068716.jpg',
      paragraphIndex: 10,
      whatItShows:
        'A tree-shaded greenway footpath off Anchor Road in Adderley Green following the former colliery corridor in July 2014.',
      whyItMatters:
        'Shows how reclaimed woodland now covers the former pit yards and coal sidings along Anchor Road.',
    },
  ],
  'bullers-milton-electrical-porcelain-and-foundries': [
    {
      file: 'commons_2010_former_bullers_works_hanley_4435765.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Brick industrial buildings of the former Bullers Works at Joiner’s Square in Hanley photographed in August 2010.',
      whyItMatters:
        'Shows the surviving Hanley factory complex rooted in Wentworth William Buller and John Divett’s 1866 Joiner’s Square partnership.',
    },
    {
      file: 'commons_2010_former_bullers_works_lichfield_road_1992601.jpg',
      paragraphIndex: 4,
      whatItShows:
        'Street view along Lichfield Road in Hanley showing the brick frontage of the former Bullers ceramic insulator works in August 2010.',
      whyItMatters:
        'Illustrates the Hanley engineering and ceramic workshops documented in 1912 machinery drawings along Lichfield Road.',
    },
    {
      file: 'pasttrack_1964_stoke_leek_line_bullers_milton_33174.jpg',
      paragraphIndex: 5,
      whatItShows:
        'Bert Bentley’s June 1964 view of the Stoke-to-Leek railway line running directly past Bullers electrical porcelain works at Milton.',
      whyItMatters:
        'Shows how rail sidings and Leek New Road connected Bullers’ Milton factory to national telegraph and power networks.',
    },
    {
      file: 'potteries_1958_jackson_bros_milton_foundry.jpg',
      paragraphIndex: 6,
      whatItShows:
        'May 1958 photograph of Jackson Brothers of Milton aluminium and bronze foundry frontage and yard.',
      whyItMatters:
        'Captures the Milton metal foundry documented in 1955–1956 High Court company records right beside Bullers’ industrial landscape.',
    },
    {
      file: 'commons_2018_allied_insulators_bottle_kiln_5747512.jpg',
      paragraphIndex: 9,
      whatItShows:
        'Surviving listed brick bottle kiln inside the former Allied Insulators works at Joiner’s Square photographed in April 2018.',
      whyItMatters:
        'Stands as the last physical landmark of the 1959 Allied Insulators merger and a century of Potteries electrical porcelain.',
    },
  ],
  'staffordshire-sentinel-and-hanley-printers': [
    {
      file: 'potteries_1907_james_moss_milton_advert.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1907 printed trade advertisement from the Staffordshire Sentinel Business Reference for Milton merchant James Moss.',
      whyItMatters:
        'Shows how Sentinel advertising pages linked commercial printers in Hanley with tradesmen in outlying villages like Milton.',
    },
    {
      file: 'pasttrack_1960_wood_mitchell_co_printers_lindop_street_ha_38615.jpg',
      paragraphIndex: 4,
      whatItShows:
        'September 1960 photograph of Wood, Mitchell and Company printers on Lindop Street in Hanley.',
      whyItMatters:
        'Records the commercial print house that incorporated Oriel Works in 1905 and printed Doctor Henry Faulds’s fingerprinting guides.',
    },
    {
      file: 'pasttrack_1963_webberleys_from_parliament_square_38508.jpg',
      paragraphIndex: 7,
      whatItShows:
        'Bert Bentley’s October 1963 view of Webberley’s bookshop and stationers seen from Parliament Square in Hanley.',
      whyItMatters:
        'Captures the landmark corner bookshop at the centre of Hanley’s everyday reading and stationery trade.',
    },
    {
      file: 'commons_2025_hanley_railway_station_site.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Modern June 2025 view of the former Hanley railway station site near Trinity Street and central Hanley’s redeveloped print quarter.',
      whyItMatters:
        'Shows how modern town redevelopment reshaped the Hanley streets where commercial printers and railway poster houses once operated.',
    },
    {
      file: 'pasttrack_1963_webberleys_shop_percy_street_hanle_38730.jpg',
      paragraphIndex: 9,
      whatItShows: 'October 1963 photograph of Webberley’s shopfront along Percy Street in Hanley.',
      whyItMatters:
        'Preserves the Percy Street premises that served Potteries readers for generations until Webberley Limited closed in November 2016.',
    },
  ],
  'hanley-department-stores-shopping-streets-and-exchange': [
    {
      file: 'pasttrack_1963_fountain_square_from_stafford_street_han_38613.jpg',
      paragraphIndex: 1,
      whatItShows:
        'October 1963 street view looking across Fountain Square from Stafford Street in central Hanley.',
      whyItMatters:
        'Shows the bustling town-centre crossroads surrounded by multi-storey shops and Bratt and Dyke’s long-standing Stafford Street frontage.',
    },
    {
      file: 'pasttrack_1963_piccadilly_hanley_38612.jpg',
      paragraphIndex: 3,
      whatItShows:
        'October 1963 photograph of shops, upper-floor offices, and shoppers along Piccadilly in Hanley.',
      whyItMatters:
        'Captures the historic shopping street traced in property deeds from 1815 to 1973 before pedestrianisation cleared its traffic.',
    },
    {
      file: 'pasttrack_1963_lamb_street_hanley_38592.jpg',
      paragraphIndex: 4,
      whatItShows:
        'October 1963 Bert Bentley photograph of Lamb Street in Hanley carrying everyday town-centre traffic.',
      whyItMatters:
        'Records the street just months before the 1964 stopping-up order permanently closed it to motors for a new shopping precinct.',
    },
    {
      file: 'pasttrack_1974_lamb_street_precinct_hanley_17666.jpg',
      paragraphIndex: 5,
      whatItShows:
        '1974 photograph of shoppers strolling through the car-free Lamb Street Precinct in Hanley.',
      whyItMatters:
        'Shows the completed Taylor Woodrow pedestrian precinct that pioneered car-free shopping in the heart of the Potteries.',
    },
    {
      file: 'potteries_2009_front_telephone_buildings_corner_m_pot022.jpg',
      paragraphIndex: 8,
      whatItShows:
        'Front elevation of the Grade II listed Telephone Buildings at the corner of Marsh Street and Trinity Street, Hanley, photographed around 2009.',
      whyItMatters:
        'Preserves the architectural landmark of Hanley’s early telephone hub and Post Office exchange.',
    },
  ],
  'bucknall-district-nursing-midwifery-and-infant-welfare': [
    {
      file: 'pasttrack_1928_st_johns_ambulance_brigade_brittains_c_49491.jpg',
      paragraphIndex: 3,
      whatItShows:
        '1928 group photograph of uniformed St John Ambulance Brigade volunteers serving North Staffordshire.',
      whyItMatters:
        'Illustrates the voluntary first-aid corps that worked alongside district nurses and medical officers across the Potteries.',
    },
    {
      file: 'pasttrack_1945_american_red_cross_hanley_39710.jpg',
      paragraphIndex: 4,
      whatItShows:
        '1945 wartime photograph of Red Cross personnel and premises in Hanley at the close of the Second World War.',
      whyItMatters:
        'Captures the voluntary wartime medical and welfare network that supported local families alongside municipal clinics.',
    },
    {
      file: 'pasttrack_1950s_midwife_rhoda_hordern_bucknall_21428.jpg',
      paragraphIndex: 7,
      whatItShows:
        '1950s photograph of uniformed Bucknall district midwife Nurse Rhoda Hordern tending a local mother and newborn baby at home.',
      whyItMatters:
        'Brings to life the skilled domiciliary midwives who delivered thousands of Bucknall and Stoke-on-Trent babies safely at home.',
    },
    {
      file: 'commons_2017_st_marys_church_bucknall_2.jpg',
      paragraphIndex: 9,
      whatItShows:
        'June 2017 photograph of St Mary’s Church on Werrington Road in Bucknall under clear skies.',
      whyItMatters:
        'Marks the Werrington Road neighbourhood where Bucknall’s 1972 Church Hall baby clinic ran and the 1974 Smoke Control Order cleared coal smoke.',
    },
    {
      file: 'commons_2007_nsri_maternity_unit_2464623.jpg',
      paragraphIndex: 5,
      whatItShows:
        'The Maternity Unit at the North Staffordshire Royal Infirmary in Hartshill, photographed in February 2007.',
      whyItMatters:
        'Under the new NHS after 1948, district midwives in Bucknall worked closely with Hartshill’s hospital maternity wards whenever mothers needed specialist care.',
    },
  ],
  'lime-kiln-junction-road-safety': [
    {
      file: 'pasttrack_1964_werrington_rd_finney_39146.png',
      paragraphIndex: 2,
      whatItShows:
        'October 1964 Bert Bentley street view along Werrington Road beside Finney Gardens approaching Lime Kiln Junction.',
      whyItMatters:
        'Shows how narrow the post-war A52 approach remained five years after Parliament debated 432 casualties along the Stoke-to-Milton corridor.',
    },
    {
      file: 'commons_2014_leek_road_a52_4068561.jpg',
      paragraphIndex: 6,
      whatItShows:
        'July 2014 photograph (Geograph 4068561) along the Leek Road and A52 approach feeding directly into Lime Kiln Junction.',
      whyItMatters:
        'Illustrates the busy arterial corridor studied in Stoke-on-Trent City Council road-safety assessments from 2005 to 2026.',
    },
    {
      file: 'geograph_2015_bus_stop_shelter_a52_bucknall_4578295.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A roadside commuter bus stop shelter beside the A52 Werrington Road approach through Bucknall in 2015.',
      whyItMatters:
        'Every day, buses and commuters still funnel down this A52 approach straight into the four-arm bottleneck at Lime Kiln lights.',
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
