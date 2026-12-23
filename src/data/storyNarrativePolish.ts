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
      pairId: 'trent-terrace-facade',
      whatYouAreLookingAt:
        'An east-side red-brick Edwardian terrace along Leek Road in Bucknall—recorded by Bert Bentley in October 1964 and photographed again in 2022–2023.',
      whyItChanged:
        'The Edwardian brickwork, Staffordshire blue-brick plinth, and hood lintels survive almost unchanged, while modern glazing, satellite dishes, and parked cars mark six decades of everyday life.',
    },
    {
      pairId: 'abbey-lane-a5009',
      whatYouAreLookingAt:
        'Leek Road (A5009) at Abbey Hulton looking along the corridor immediately north of Bucknall in October 1964 and July 2014.',
      whyItChanged:
        'The same turnpike line still carries commuters between Hanley and Leek, but open post-war verges have matured into tree-lined pavements and modern A-road traffic infrastructure.',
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
  ],
  'canal-milemarker-winding-hole': [
    {
      pairId: 'caldon-canal-cast-iron-milestones',
      whatYouAreLookingAt:
        'Cast-iron Caldon Canal towpath milemarkers recorded in September 1954 and in 2003 along the Bucknall–Northwood reach.',
      whyItChanged:
        'Originally cast to calculate boatmen’s toll charges to Etruria and Uttoxeter, the surviving markers have been repainted and preserved as listed-style heritage features along the walking towpath.',
    },
  ],
  'milton-canal-wharves-and-station': [
    {
      pairId: 'milton-railway-station',
      whatYouAreLookingAt:
        'The North Staffordshire Railway station building on Maunders Road at Milton in June 1964 and June 2018.',
      whyItChanged:
        'Although passenger trains stopped serving Milton, the distinctive Victorian brick station house survived and was adapted for modern use beside the greenway.',
    },
    {
      pairId: 'st-philip-st-james-milton',
      whatYouAreLookingAt:
        'St Philip & St James Parish Church on Leek Road at Milton Crossroads on an Edwardian postcard and in June 2015.',
      whyItChanged:
        'The 1848 stone parish church remains the visual anchor of Milton village, framed today by taller trees and modern traffic markings along Leek Road.',
    },
    {
      pairId: 'milton-bridge-no18-caldon-canal',
      whatYouAreLookingAt:
        'Bridge No. 18 (Milton Bridge) over the Caldon Canal—photographed by Bert Bentley in June 1964 and again in May 2024.',
      whyItChanged:
        'The canal channel and bridge crossing remain on the same line, but working wharves and industrial smoke have been replaced by moored leisure boats and planted banks.',
    },
    {
      pairId: 'milton-crossroads-leek-road',
      whatYouAreLookingAt:
        'Milton Crossroads looking along Leek Road during a 1915–1920 military funeral procession and again in February 2007.',
      whyItChanged:
        'The corner street geometry is instantly recognisable a century later, with horse-drawn processions and quiet cobbles replaced by surfaced junctions and shopfronts.',
    },
    {
      pairId: 'bagnall-road-milton-corridor',
      whatYouAreLookingAt:
        'Bagnall Road climbing out of Milton village in June 1964 and February 2007.',
      whyItChanged:
        'Many of the brick terraces and rooflines endure along the same hill, while modern signage, cars, and infill homes reflect post-war village growth.',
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
  'hanley-pottery-bucknall-new-road': [
    {
      pairId: 'falcon-works-weatherby-hanley',
      whatYouAreLookingAt:
        'J. H. Weatherby & Sons’ Falcon Pottery Works in Hanley (Grade II listed) in October 1963 and August 2010.',
      whyItChanged:
        'While neighbouring potbanks were demolished after the Clean Air Act and industry contraction, Falcon Works’ Victorian brick ranges survived as a rare listed landmark.',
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
    {
      pairId: 'st-chads-church-bagnall-1857-2024',
      whatYouAreLookingAt:
        'St. Chad’s Parish Church in Bagnall (historic parish of Bucknall-cum-Bagnall)—recorded in 1857 and photographed again in December 2024.',
      whyItChanged:
        'Set on the moorland ridge above Bucknall, the stone village church retains its nineteenth-century silhouette across 167 years while churchyard trees have matured around it.',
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
  'hanley-markets-halls-and-theatres': [
    {
      pairId: 'bethesda-chapel-albion-street-1963-2017',
      whatYouAreLookingAt:
        'The monumental classical frontage of Bethesda Methodist Chapel on Albion Street, Hanley—photographed in October 1963 and again in November 2017.',
      whyItChanged:
        'Built to seat over 2,000 people for worship, lectures, and civic gatherings in central Hanley, the Grade II* frontage survived surrounding post-war redevelopment through dedicated heritage restoration.',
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
};

/**
 * Curated inline story photographs woven directly beside the paragraph they
 * illustrate. Every `file` is a verified entry from that story's
 * `galleryImageFiles` (guaranteed in `src/data/imageManifest.json`).
 */
export const STORY_INLINE_PHOTOS: Readonly<Record<string, readonly StoryInlinePhotoCue[]>> = {
  'steam-trains-down-the-road': [
    {
      file: 'europeana_154_s_jvm_photo_jvmkcab00392_nglok_north_staffordsh.jpg',
      paragraphIndex: 0,
      whatItShows:
        'An archival photograph of North Staffordshire Railway steam locomotive Class K No. 55 (Swedish Railway Museum via Europeana).',
      whyItMatters:
        'Illustrates the classic North Staffordshire Railway motive power that operated passenger and mineral services across the Potteries network.',
    },
    {
      file: 'pasttrack_1963_bucknall_station_35675.png',
      paragraphIndex: 1,
      whatItShows:
        'Bucknall & Northwood Station platform and footbridge photographed in 1963 shortly after closure.',
      whyItMatters:
        'Shows the exact modest suburban platform where commuters and Finney Gardens day-trippers once boarded North Staffordshire Railway steam trains.',
    },
    {
      file: 'commons_2020_bucknall_northwood_station_6486867.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The wooded greenway occupying the disused Biddulph Valley railway cutting behind Leek Road in Bucknall in May 2020.',
      whyItMatters:
        'Illustrates how nature reclaimed the straight rail formation after the 1962 station closure, creating the walking path still visible today.',
    },
    {
      file: 'potteries_1902_1902_map_of_the_potteries_loop_hanley_1902.jpg',
      paragraphIndex: 0,
      whatItShows: 'A 1902 map showing the Potteries Loop Line curving through Etruria and Hanley.',
      whyItMatters:
        'Maps the wider North Staffordshire Railway network that connected directly with the Biddulph Valley branch behind Leek Road.',
    },
    {
      file: 'potteries_2000_century_street_potteries_loop_2000.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Century Street bridge over the former Potteries Loop Line in Hanley, photographed in 2000.',
      whyItMatters:
        'Shows how surviving masonry railway bridges still mark the route of lost Potteries branch lines decades after the tracks were lifted.',
    },
  ],
  'turnpike-road-and-buses': [
    {
      file: 'flickr_1958_54370096710_stonier_s_in_the_late_50s.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A late-1950s Stonier’s single-deck bus photographed on local service in the Potteries (c.1958).',
      whyItMatters:
        'Captures the Bucknall-to-Hanley bus operator right as passenger steam trains ended along the Leek Road corridor.',
    },
    {
      file: 'pasttrack_1982_roebuck_hotel_leek_road_435.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Roebuck Hotel standing along Leek Road in 1982 on the old Newcastle-under-Lyme to Leek turnpike corridor.',
      whyItMatters:
        'Shows the coaching-road streetscape that PMT and Stonier’s buses served daily along Leek Road in Bucknall.',
    },
    {
      file: 'flickr_1980_5985050918_staffs_stoniers_goldenhill_comfy.jpg',
      paragraphIndex: 2,
      whatItShows: 'A Stoniers coach serving the Hanley–Bucknall corridor in 1980.',
      whyItMatters:
        'Highlights the independent local bus operators that replaced passenger steam trains along Leek Road after 1956.',
    },
    {
      file: 'potteries_1910_town_road_hanley_road_sneyd_gr_1910.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An Edwardian postcard view of Town Road (Hanley Road) at Sneyd Green around 1910.',
      whyItMatters:
        'Shows the open turnpike character of the ridge road linking Hanley towards Milton and Bucknall before inter-war bus suburbs filled in the frontage.',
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
  ],
  'northwood-park-schools-and-loop-line': [
    {
      file: 'potteries_1910_parks_northwood_index_1910.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Northwood Park and Park Terrace photographed in 1910, shortly after the municipal park opened.',
      whyItMatters:
        'Shows the Edwardian public park laid out for terraced families along the Bucknall and Hanley hillside.',
    },
    {
      file: 'bfa_1937_epw053359_broom_street_northwood.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1937 Britain from Above Aerofilms oblique looking across Broom Street, Northwood Park, and the surrounding Edwardian streets.',
      whyItMatters:
        'Shows how densely Northwood’s schools, terraced streets, and Jubilee parkland sat beside the Hanley railway corridor between the wars.',
    },
    {
      file: 'commons_1999_ford_green_smallthorne_station_site_geogra.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The former Potteries Loop Line corridor looking north from Northwood toward Ford Green.',
      whyItMatters:
        'Traces the rail route that linked Hanley, Northwood, and Burslem for nearly a century.',
    },
    {
      file: 'potteries_1932_coal_train_passing_through_cob_cobridge_train.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A steam coal train steaming through Cobridge Station on the Potteries Loop Line in 1932.',
      whyItMatters:
        'Captures the everyday mineral and passenger traffic that ran just west of Northwood before the Loop Line closed to passengers in 1964.',
    },
    {
      file: 'potteries_1947_hanley_station_and_potteries_l_hanley_1947.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An elevated 1947 view across Hanley Station and the curving Potteries Loop Line cutting.',
      whyItMatters:
        'Reveals how the railway sliced through dense Hanley streets and linked Northwood and Cobridge directly to the town centre.',
    },
    {
      file: 'potteries_undated_granville_street_school_by_the_granville_school.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Granville Street School standing immediately beside the Potteries Loop Line cutting in Hanley during the 1950s.',
      whyItMatters:
        'Shows how neighbourhood board schools and railway cuttings shared the same tight hillside terraces around Northwood and Hanley.',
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
      file: 'crt_1954_bw192_3_2_1_5_20_caldon_canal_milestone.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A 1954 Canal & River Trust inspection photograph of a Caldon Canal milestone standing beside the towpath.',
      whyItMatters:
        'Documents the historic distance markers in active waterway use before modern canal restoration.',
    },
    {
      file: 'commons_2003_caldon_canal_old_milemarker_6077232.jpg',
      paragraphIndex: 2,
      whatItShows:
        'An original cast-iron Caldon Canal milemarker standing beside the Northwood–Birches Head towpath.',
      whyItMatters:
        'Shows the exact style of cast-iron distance post used by nineteenth-century boatmen and toll clerks.',
    },
    {
      file: 'potteries_2000_cast_iron_canal_milepost_by_sh_mile_post.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A cast-iron canal milepost beside Shelton Steel Works on the Trent and Mersey Canal, photographed in April 2000.',
      whyItMatters:
        'Pairs directly with the cast-iron milemarkers along the Caldon Canal, showing how toll distances were measured in iron along every towpath.',
    },
  ],
  'milton-canal-wharves-and-station': [
    {
      file: 'flickr_1986_51404818747_lms_milton_junction_signal_box_nsr.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The 1880 North Staffordshire Railway / LMS Milton Junction Signal Box photographed on 17 August 1986.',
      whyItMatters:
        'Preserves the Victorian signalling landmark that controlled freight and mineral traffic where the Leek and Biddulph lines met at Milton.',
    },
    {
      file: 'pasttrack_1964_milton_aluminium_works_redhills_33196.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bert Bentley’s June 1964 photograph of the British Aluminium rolling mills on Redhills Road, Milton.',
      whyItMatters:
        'Captures the industrial scale of the Milton canal-and-rail corridor at its mid-century peak.',
    },
    {
      file: 'pasttrack_1964_milton_station_platform_33141.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Looking north from Milton Station platform toward Leek New Road bridge in June 1964.',
      whyItMatters:
        'Documents the railway link that ran right alongside Milton’s working canal wharves.',
    },
  ],
  'when-bombs-fell-1942': [
    {
      file: 'pasttrack_1964_trent_terrace_rear.png',
      paragraphIndex: 1,
      whatItShows:
        'The rear of the Leek Road terraces and the open valley ground viewed from Heath House Lane bridge in October 1964.',
      whyItMatters:
        'Shows just how close the fields behind Heath House Lane sat to the back gardens along Leek Road when the 1942 bomb fell.',
    },
    {
      file: 'commons_2024_aerial_bucknall_park_pond.jpg',
      paragraphIndex: 2,
      whatItShows:
        'A September 2024 aerial view over the open green valley floor beside Bucknall Park and Heath House Lane.',
      whyItMatters:
        'Contrasts today’s peaceful parkland and fields with the wartime air-raid targets plotted along the corridor in 1942.',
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
      file: 'coal_mine_entries_2026.png',
      paragraphIndex: 4,
      whatItShows:
        'Modern official mine-entry map showing the dense cluster of capped shafts across the Bucknall corridor.',
      whyItMatters:
        'Visualises the hidden underground network left behind by three centuries of local coal mining.',
    },
  ],
  'waterwheel-flint-mill': [
    {
      file: 'pasttrack_1964_bucknall_flint_mill_38988.png',
      paragraphIndex: 1,
      whatItShows:
        'George Edwards’ brick flint mill beside the River Trent mill race near Finney Gardens, c.1964.',
      whyItMatters:
        'Shows the working mill complex that ground calcined flint for Potteries earthenware bodies.',
    },
    {
      file: 'commons_2009_river_trent_leaving_bucknall_park_1501676.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The River Trent leaving Bucknall Park beneath overhanging trees on its course toward the Leek Road bridge in September 2009.',
      whyItMatters:
        'Illustrates the same modest valley watercourse whose gradient turned Bucknall’s mill wheels for four centuries.',
    },
  ],
  'potteries-unrest-1842-and-clean-air': [
    {
      file: 'tate_1938_t07040_trevelyan.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Julian Trevelyan’s c.1938 depiction of the smoke-laden Potteries bottle-oven skyline (Tate Collection).',
      whyItMatters:
        'Conveys the heavy coal smoke that spurred clean-air campaigners like Bucknall resident Alderman George Timmis.',
    },
    {
      file: 'commons_2024_caldon_canal_northwood_7769322.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Clear skies and green towpath banks along the Caldon Canal near Cromer Road, Northwood in May 2024.',
      whyItMatters:
        'Shows the dramatic environmental transformation brought about by the 1956 Clean Air Act and Stoke-on-Trent smoke-control orders.',
    },
    {
      file: 'pasttrack_1793_hanley_november_11_1793_document_f_17045.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A printed public notice dated 11 November 1793 from Hanley, preserved in the Enoch Wood scrapbook.',
      whyItMatters:
        'Documents the recurring food-price tensions and civic appeals in Hanley that foreshadowed the sharper industrial unrest of the nineteenth century.',
    },
  ],
  'glowing-steel-ivy-house-foundry': [
    {
      file: 'pasttrack_1963_goodwin_foundry_ivy_house_38578.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bert Bentley’s September 1963 exterior view of Goodwin’s Engineering Works and Foundry on Ivy House Road.',
      whyItMatters:
        'Places the foundry right beside the Caldon Canal at the foot of Leek Road where it has operated since 1883.',
    },
    {
      file: 'commons_2011_goodwin_castings_heat_treatment.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Massive glowing steel castings emerging from a heat-treatment furnace at Goodwin Steel Castings in 2011.',
      whyItMatters:
        'Proves that heavy metalworking continues on this exact canalside plot more than 140 years after its founding.',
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
  ],
  'eastwood-emma-bridgewater-pottery': [
    {
      file: 'commons_2005_johnson_brothers_bottle_kilns_geograph_343832.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Surviving brick bottle kilns at the former Johnson Brothers Hanley Pottery works in July 2005.',
      whyItMatters:
        'Illustrates the dense canalside cluster of potbanks that lined Eastwood and Lichfield Street.',
    },
    {
      file: 'commons_2024_eastwood_pottery_hanley_7769316.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Eastwood Works (Emma Bridgewater Pottery) standing beside the Caldon Canal in May 2024.',
      whyItMatters:
        'Shows how the Victorian factory courtyard was saved and revived as a thriving working pottery.',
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
  ],
  'carmountside-and-bucknall-war-memorials': [
    {
      file: 'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1915–1920 military funeral procession moving along Leek Road at Milton Crossroads.',
      whyItMatters:
        'Shows the immediate, solemn wartime grief that led local parishes to raise permanent war memorials.',
    },
    {
      file: 'flickr_2018_39205759582_carmountside_ww2_fallen_panel_1.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Panel 1 of the Second World War Fallen Memorial screen wall at Carmountside Crematorium.',
      whyItMatters:
        'Records the engraved names of Potteries service personnel commemorated along Leek Road north of Bucknall.',
    },
    {
      file: 'commons_2019_carmountside_crematorium_6040360.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Carmountside Crematorium and its landscaped memorial gardens north along Leek Road.',
      whyItMatters:
        'Marks the home of the Commonwealth War Graves Commission Screen Wall honouring Second World War casualties.',
    },
    {
      file: 'pasttrack_1954_festival_of_remembrance_victoria_h_13918.jpg',
      paragraphIndex: 1,
      whatItShows: 'The 1954 Festival of Remembrance inside Victoria Hall, Hanley.',
      whyItMatters:
        'Shows how civic remembrance services filled Hanley’s main concert hall alongside local parish ceremonies at Bucknall and Carmountside.',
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
  ],
  'bucknall-hospital-and-ash-hall': [
    {
      file: 'commons_1902_bucknall_hospital_plan_wellcome_v0047600.jpg',
      paragraphIndex: 0,
      whatItShows:
        'The 1902 Wellcome architectural block plan of Bucknall Joint Infectious Diseases Hospital.',
      whyItMatters:
        'Shows the detached pavilion-ward layout specifically engineered to isolate infectious patients in fresh hilltop air.',
    },
    {
      file: 'pasttrack_1964_bucknall_hospital_wards_38832.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bert Bentley’s October 1964 view of the single-storey brick ward blocks from Cliveden Road.',
      whyItMatters:
        'Confirms how those 1902 pavilion wards looked in active NHS service six decades later.',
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
      paragraphIndex: 0,
      whatItShows:
        'Josiah Hardman’s private railway wagons crossing the Caldon Canal bridge at Milton, 1900–1910.',
      whyItMatters:
        'Captures how Hardman’s chemical and tar works tied private rail sidings directly into the canal corridor.',
    },
    {
      file: 'commons_2019_factory_bridge_milton_caldon_canal_6372240.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Factory Bridge spanning the Caldon Canal beside the former British Aluminium site at Milton in September 2019.',
      whyItMatters:
        'Shows how the old works crossing survives today as a leafy towpath landmark along the former industrial bank.',
    },
    {
      file: 'pasttrack_1964_stoke_leek_line_bullers_milton_33174.jpg',
      paragraphIndex: 2,
      whatItShows: 'The Stoke–Leek railway line running past Bullers’ Milton factory in June 1964.',
      whyItMatters:
        'Shows the third major industrial neighbour alongside Hardman’s and British Aluminium at Milton.',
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
  ],
  'hanley-etruria-gasworks-and-junction': [
    {
      file: 'commons_1993_etruria_caldon_canal_junction.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Etruria Junction in May 1993 where the Caldon Canal meets the Trent & Mersey Canal.',
      whyItMatters:
        'Shows the exact western starting point of the Caldon Canal surrounded by its historic industrial buildings.',
    },
    {
      file: 'commons_1974_stoke_on_trent_gas_works_etruria_steam_eng_6250216.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Steam engines inside Stoke-on-Trent Gas Works at Etruria photographed in April 1974.',
      whyItMatters:
        'Gives a rare glimpse inside the municipal utility plant that lit and heated Hanley and Bucknall.',
    },
    {
      file: 'flickr_1968_5352359518_etruria_c_1968.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Ken Davis’s c.1968 view of the Etruria Gasworks skyline and gasholders beside the valley corridor.',
      whyItMatters:
        'Captures the monumental gasworks complex long before its demolition and regeneration.',
    },
    {
      file: 'potteries_1906_1906_postcard_of_the_fountain_1906_postcard.jpg',
      paragraphIndex: 0,
      whatItShows:
        'A 1906 postcard of the ornamental fountain in Etruria Park with Wedgwood’s Etruria Works smoking in the background.',
      whyItMatters:
        'Captures the striking contrast between municipal Victorian parkland and the heavy canal-side industry immediately behind it.',
    },
    {
      file: 'potteries_1941_trent_and_mersey_canal_and_pot_canal_1941.jpg',
      paragraphIndex: 1,
      whatItShows:
        'The Trent and Mersey Canal passing beneath the Potteries Loop Line railway bridge at Etruria in 1941.',
      whyItMatters:
        'Illustrates the dense wartime transport knot where canal barges, main-line rails, and Loop Line tracks converged below Hanley.',
    },
    {
      file: 'pasttrack_1964_fowlea_brook_at_etruria_stoke_on_t_35928.jpg',
      paragraphIndex: 2,
      whatItShows: 'Fowlea Brook running through industrial Etruria in March 1964.',
      whyItMatters:
        'Documents the heavily culverted valley stream that drained the Etruria gasworks, ironworks, and canal basin.',
    },
  ],
  'corridor-poor-law-unions-and-workhouses': [
    {
      file: 'pasttrack_1964_bucknall_road_bridge_trent_38829.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bert Bentley’s October 1964 view east from the old Bucknall Road stone bridge across the River Trent between Hanley and Bucknall.',
      whyItMatters:
        'Anchors the historic township crossing where neighbouring Leek Road corridor parishes fell under three separate Victorian Poor Law Unions.',
    },
    {
      file: 'commons_2017_turnhurst_road_chell_5326111.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Turnhurst Road at Chell, site of the former Wolstanton & Burslem Union Workhouse.',
      whyItMatters:
        'Grounds the western Poor Law Union whose 1836 correspondence survives in The National Archives.',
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
  ],
  'shelton-bar-ironworks-and-corridor-industry': [
    {
      file: 'nrm_1950s_1983_5236_56033_daily_herald_shelton_works.jpg',
      paragraphIndex: 0,
      whatItShows: 'A 1950s Daily Herald press photograph of Shelton Iron and Steel Works.',
      whyItMatters:
        'Shows the towering steelworks west of Bucknall that employed generations of corridor families.',
    },
    {
      file: 'commons_1999_bridgewater_pottery_works_eastwood_344857.jpg',
      paragraphIndex: 1,
      whatItShows:
        'Bridgewater Pottery Works beside the Caldon Canal at Eastwood in September 1999.',
      whyItMatters:
        'Illustrates the surviving Eastwood ceramic and brickmaking corridor right beside the waterway.',
    },
    {
      file: 'pasttrack_2001_shelton_bar_steelworks_stoke_on_tren_49619.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Shelton Bar Steelworks in 2001, photographed shortly after steelmaking ended at the works.',
      whyItMatters:
        'Records the last standing steelworks buildings after rolling finally ceased in 2000, closing over 160 years of iron and steel on the Etruria valley floor.',
    },
    {
      file: 'potteries_1950_shelton_steel_works_and_potter_shelton_1950.jpg',
      paragraphIndex: 0,
      whatItShows: 'Shelton Steel Works towering beside the Potteries Loop Line around 1950.',
      whyItMatters:
        'Shows the sheer scale of Shelton Bar when blast furnaces, rolling mills, and rail sidings dominated the valley floor.',
    },
    {
      file: 'potteries_1956_yorkshire_engine_co_janus_loco_loco_janus.jpg',
      paragraphIndex: 1,
      whatItShows:
        'A Yorkshire Engine Company Janus diesel-electric shunting locomotive working at Shelton Iron and Steel Works in the late 1950s.',
      whyItMatters:
        'Marks the post-war modernisation of Shelton Bar’s internal railway network, hauling hot metal and coal wagons across the works.',
    },
    {
      file: 'potteries_2000_entrance_to_shelton_steel_work_corus.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The entrance to Shelton Steel Works photographed on its final working day in April 2000.',
      whyItMatters:
        'Records the end of more than 160 years of continuous iron and steelmaking at Shelton Bar.',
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
  ],
  'corridor-sanitary-ware-and-china-works': [
    {
      file: 'pasttrack_1963_howsons_sanitary_ware_lichfield_street_han_32697.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Bert Bentley’s August 1963 view of George Howson’s Sanitary Ware works on Lichfield Street in Hanley.',
      whyItMatters:
        'Preserves the canalside brick factory whose sanitary designs were registered at the Patent Office from 1894.',
    },
    {
      file: 'mace_1929_twyfords_limited.jpg',
      paragraphIndex: 1,
      whatItShows: 'A 1929 archival film still from Twyfords Limited at Etruria.',
      whyItMatters:
        'Shows the scale of Stoke-on-Trent’s flagship sanitary-ware manufacturer during its interwar export peak.',
    },
    {
      file: 'commons_2005_johnson_brothers_sanitary_ware_geograph_343831.jpg',
      paragraphIndex: 2,
      whatItShows:
        'Johnson Brothers’ sanitary-ware factory at Eastwood Works in Hanley photographed in December 2005.',
      whyItMatters:
        'Documents the last surviving fabric of Eastwood’s sanitary-ware complex before modern redevelopment.',
    },
  ],
  'hanley-power-station-and-caldon-flint-mills': [
    {
      file: 'pasttrack_1974_1975_hanley_power_station_ridgway_road_6657.jpg',
      paragraphIndex: 0,
      whatItShows:
        'Hanley Power Station on Ridgway Road beside Hanley Park photographed in 1974–1975.',
      whyItMatters:
        'Shows the brick generating station opened on 26 July 1894 that powered Hanley’s streets and federated borough supply.',
    },
    {
      file: 'bfa_1933_epw042665_westwood_new_mills_caldon_canal.jpg',
      paragraphIndex: 1,
      whatItShows:
        'An August 1933 Aerofilms aerial view of Westwood and New Mills flint mills directly beside the Caldon Canal.',
      whyItMatters:
        'Illustrates how flint-grinding mills and electricity works clustered along the same canal water supply.',
    },
    {
      file: 'commons_2019_caldon_canal_east_northwood_6342032.jpg',
      paragraphIndex: 2,
      whatItShows:
        'The Caldon Canal east of Northwood photographed in September 2019 along the Botteslow mill corridor.',
      whyItMatters:
        'Contrasts today’s quiet green towpath with the coal barges and grinding mills that once lined this exact reach.',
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
  const eraDescriptions: Record<string, string> = {
    '1836': `The ${storyMapLayer.eraTitle} preserves the early-nineteenth-century turnpike road, Caldon Canal, and pre-railway fields around ${story.landmark.shortTitle}.`,
    '1837': `The ${storyMapLayer.eraTitle} captures eastern Bucknall, Abbey Hulton, and the rural moorland fringe in 1837 before colliery railways crossed the valley.`,
    '1845': `The ${storyMapLayer.eraTitle} records mid-nineteenth-century Bucknall and Bagnall field enclosures, farmsteads, and lanes around ${story.landmark.shortTitle}.`,
    '1848': `The ${storyMapLayer.eraTitle} maps the 1848 Ivy House, Bucknall, and Caldon Canal corridor just before Victorian railway and housing expansion.`,
    '1849': `The ${storyMapLayer.eraTitle} traces Botteslow’s river meadows, canal wharves, and lower Leek Road plots in 1849.`,
    '1880s': `The ${storyMapLayer.eraTitle} captures the Leek Road corridor during the high Victorian boom, while railways, collieries, potbanks, and canals were at full strength.`,
    '1890': `The ${storyMapLayer.eraTitle} details Milton’s Caldon Canal wharf, Biddulph Valley railway junction, and surrounding village lanes in 1890.`,
    '1897': `The ${storyMapLayer.eraTitle} shows Thomas Mawson’s late-Victorian landscape design for Hanley Park, its lake, pavilion, and Caldon Canal frontage.`,
    '1900': `The ${storyMapLayer.eraTitle} shows the corridor around ${story.landmark.shortTitle} as turn-of-the-century brick streets, collieries, and civic landmarks took shape.`,
    '1902': `The ${storyMapLayer.eraTitle} lays out the detached brick pavilion wards and hillside grounds of Bucknall Infectious Diseases Hospital off Eaves Lane in 1902.`,
    '1920s': `The ${storyMapLayer.eraTitle} records the interwar road, rail, and canal network around ${story.landmark.shortTitle}.`,
    '1930s': `The ${storyMapLayer.eraTitle} maps working land use, factories, and open fields across the valley during the 1930s.`,
    '1945': `The ${storyMapLayer.eraTitle} freezes the wartime and immediate post-war landscape around ${story.landmark.shortTitle}.`,
    '1950s': `The ${storyMapLayer.eraTitle} shows the corridor just before 1960s railway closures, slum clearances, and post-war redevelopment reshaped it.`,
    '1967': `The ${storyMapLayer.eraTitle} records post-war Abbey Hulton, Leek Road, and the Hulton Abbey estate layout in 1967.`,
  };

  const eraWhy =
    eraDescriptions[storyMapLayer.yearLabel] ??
    `The ${storyMapLayer.eraTitle} matches this story’s era (${story.era}) around ${story.landmark.shortTitle}.`;

  const whereToLook = story.spotToday.trim()
    ? story.spotToday.trim()
    : `Look inside the glowing amber ring at ${story.landmark.title} and fade between the ${storyMapLayer.yearLabel} map and Today to see what changed.`;

  return { eraWhy, whereToLook };
}
