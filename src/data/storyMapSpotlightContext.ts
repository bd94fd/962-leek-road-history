import type { StoryMapLayerSelection } from '../utils/storyMapLayer';

export interface StoryMapSpotlightContext {
  readonly eraWhy: string;
  readonly whereToLook: string;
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
    spotToday?: string;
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
    'os-1883-staffordshire-012sw': `The ${storyMapLayer.eraTitle} records Bucknall village, St Mary the Virgin, Hanley, Milton, and the early North Staffordshire Railway lines in crisp six-inch detail.`,
    'northwood-park-1898': `The ${storyMapLayer.eraTitle} shows Northwood Park just after opening alongside Keelings Road, the Potteries Loop Line, and surrounding Victorian terraces.`,
    'potteries-loop-1902': `The ${storyMapLayer.eraTitle} traces the North Staffordshire Railway Potteries Loop Line through Etruria, Hanley, and Bucknall Road in 1902.`,
    'crt-caldon-subsidence-1941-1949': `The ${storyMapLayer.eraTitle} tracks wartime and post-war coal-mining subsidence year by year along the Caldon Canal and Etruria corridor.`,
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

  const whereToLook = story.spotToday?.trim()
    ? story.spotToday.trim()
    : `Look inside the glowing amber ring at ${story.landmark.title} and fade between the ${storyMapLayer.yearLabel} map and Today to see what changed.`;

  return { eraWhy, whereToLook };
}
