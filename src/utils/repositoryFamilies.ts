export const OTHER_REPOSITORIES_LABEL = 'Other repositories';

/**
 * Normalizes raw archival `source.repository` strings into canonical archive
 * families for `SourcesTab` facet filtering while preserving exact raw strings
 * on source cards, search haystacks, citations, and exports.
 *
 * Kept free of gallery/archive data imports so `SourcesTab` stays chunk-isolated.
 */
export function normalizeRepositoryFamily(rawRepository: string): string {
  const trimmed = rawRepository.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();

  if (
    lower.includes('staffordshire past track') ||
    lower.includes('staffordshire record office') ||
    lower.includes('staffordshire county record office') ||
    lower.includes('staffordshire and stoke-on-trent archive') ||
    lower.includes('staffordshire history centre') ||
    lower.includes('stoke-on-trent city archives')
  ) {
    return 'Staffordshire Record Office & Past Track';
  }
  if (lower.includes('london gazette')) {
    return 'The London Gazette';
  }
  if (lower.includes('legislation.gov.uk')) {
    return 'UK Legislation (legislation.gov.uk)';
  }
  if (lower.includes('hansard') || lower.includes('parliamentary archives')) {
    return 'UK Parliament & Hansard';
  }
  if (
    lower.includes('the national archives') ||
    lower.includes('national archives') ||
    lower.includes('via tna discovery')
  ) {
    return 'The National Archives';
  }
  if (
    lower.includes('historic england') ||
    lower.includes('britain from above') ||
    lower.includes('aerofilms')
  ) {
    return 'Historic England';
  }
  if (lower.includes('british geological survey') || /\bbgs\b/.test(lower)) {
    return 'British Geological Survey';
  }
  if (lower.includes('national library of scotland') || /\bnls\b/.test(lower)) {
    return 'National Library of Scotland';
  }
  if (
    lower.includes('canal & river trust') ||
    lower.includes('canal and river trust') ||
    lower.includes('british waterways')
  ) {
    return 'Canal & River Trust Collections';
  }
  if (lower.includes('thepotteries.org')) {
    return 'ThePotteries.org';
  }
  if (lower.includes('wellcome collection')) {
    return 'Wellcome Collection';
  }
  if (lower.includes('geograph') || lower.includes('wikimedia commons')) {
    return 'Geograph & Wikimedia Commons';
  }
  if (lower.includes('internet archive')) {
    return 'Internet Archive';
  }
  if (lower.includes('science museum group') || lower.includes('national railway museum')) {
    return 'Science Museum Group & NRM';
  }
  if (lower.includes('rail-online')) {
    return 'Rail-Online Photographic Archive';
  }
  if (lower.includes('flickr') || lower.includes('openverse')) {
    return 'Flickr & Openverse';
  }
  if (
    lower.includes('gov.uk') ||
    lower.includes('hm land registry') ||
    lower.includes('epc register')
  ) {
    return 'GOV.UK & HM Land Registry';
  }
  if (
    lower.includes('rightmove') ||
    lower.includes('debra timmis') ||
    lower.includes('onthemarket') ||
    lower.includes('zoopla')
  ) {
    return 'Property & Estate Agent Listings';
  }
  if (lower.includes('media archive for central england') || /\bmace\b/.test(lower)) {
    return 'Media Archive for Central England (MACE)';
  }
  if (lower.includes('british film institute') || /\bbfi\b/.test(lower)) {
    return 'British Film Institute (BFI)';
  }
  if (lower.includes('victoria and albert')) {
    return 'Victoria and Albert Museum';
  }
  if (lower.includes('british history online')) {
    return 'British History Online';
  }
  if (lower.includes('ordnance survey')) {
    return 'Ordnance Survey';
  }
  if (lower.includes('keele university')) {
    return 'Keele University Special Collections';
  }
  if (lower.includes('pubmed central')) {
    return 'PubMed Central (NCBI)';
  }
  return trimmed;
}

export interface RepositoryFamilyCatalog {
  /** Sorted canonical repository options (`[familyLabel, count]`), with `Other repositories` trailing. */
  options: [string, number][];
  /** Families that contain only a single source and are grouped under `Other repositories`. */
  singletonFamilies: ReadonlySet<string>;
  /** Families that appear as direct dropdown options (count >= 2). */
  directFamilies: ReadonlySet<string>;
}

/**
 * Builds canonical repository family dropdown options from a list of sources,
 * collapsing remaining single-source repositories into a trailing `Other repositories` bucket.
 */
export function buildRepositoryFamilyCatalog(
  sources: readonly { repository: string }[]
): RepositoryFamilyCatalog {
  const counts = new Map<string, number>();
  for (const src of sources) {
    const family = normalizeRepositoryFamily(src.repository);
    if (!family) continue;
    counts.set(family, (counts.get(family) ?? 0) + 1);
  }

  const directEntries: [string, number][] = [];
  const singletonFamilies = new Set<string>();
  const directFamilies = new Set<string>();
  let otherCount = 0;

  for (const [family, count] of counts.entries()) {
    if (count <= 1) {
      singletonFamilies.add(family);
      otherCount += count;
    } else {
      directFamilies.add(family);
      directEntries.push([family, count]);
    }
  }

  directEntries.sort((a, b) => a[0].localeCompare(b[0], 'en-GB'));
  if (otherCount > 0) {
    directEntries.push([OTHER_REPOSITORIES_LABEL, otherCount]);
  }

  return {
    options: directEntries,
    singletonFamilies,
    directFamilies,
  };
}

/**
 * Resolves an incoming repository filter (including legacy raw `#tab=sources&repo=` URLs)
 * to a canonical option value in `catalog` or `'all'`.
 */
export function resolveCanonicalRepositoryFilter(
  rawFilter: string | null | undefined,
  catalog: RepositoryFamilyCatalog
): string {
  if (!rawFilter || rawFilter === 'all') return 'all';
  if (rawFilter === OTHER_REPOSITORIES_LABEL) return OTHER_REPOSITORIES_LABEL;
  const normalized = normalizeRepositoryFamily(rawFilter);
  if (catalog.directFamilies.has(normalized)) return normalized;
  if (catalog.singletonFamilies.has(normalized)) return OTHER_REPOSITORIES_LABEL;
  return normalized;
}
