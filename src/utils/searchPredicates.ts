import type { ExcludedHomonymRecord } from '../data/checklistData';
import type { FollowUpTask, UnconfirmedLeadItem } from '../data/deriveHistory';
import type { LocalGlossaryTerm } from '../data/localGlossary';
import type { EnrichedLocalStory, WalkingAdventure } from '../data/localStories';
import type {
  ArcGisGeoJsonOverlay,
  BgsBoreholeRecord,
  GeologyWmsOverlay,
  HistoricAerialView,
  HistoricOverlayLayer,
  LocalMapPlate,
  MapLandmark,
  StatutoryHeritageRecord,
  TerraceCorridorOutline,
} from '../data/mapData';
import type { SecondaryLeadRecord } from '../data/secondaryLeadsData';
import type {
  ChecklistItem,
  GalleryItem,
  ModernResidentRecord,
  ResidentRecord,
  SoldPriceRecord,
  TerraceEpcOnlyRecord,
  TerraceSale,
  TimelineEvent,
} from '../data/types';
import { canonicalizeOsgbGridRefs } from './osgb';

export type StoryAdventureMetadata = Pick<WalkingAdventure, 'title' | 'subtitle' | 'description'>;

interface GallerySearchableItem {
  caption: string;
  alt: string;
  category: string;
  source: string;
  date: string;
  creator?: string;
  license: string;
  archiveRef?: string;
  file: string;
}

/**
 * Shared pure, dependency-free text folding for archive search and per-tab filters:
 * - Decomposes Unicode (NFD) and strips combining diacritical marks (U+0300–U+036F)
 * - Folds Unicode dashes (U+2010–U+2015, U+2212) to ASCII `-`
 * - Folds curly apostrophes (U+2018, U+2019, U+02BC, U+2032) to ASCII `'`
 * - Folds curly double quotes (U+201C, U+201D) to ASCII `"`
 * - Lowercases, maps standalone whitespace-bounded `&` to `and`, and trims/collapses whitespace
 */
function isPureAscii(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) > 0x7f) return false;
  }
  return true;
}

const UK_POSTCODE_RE = /(?<![a-z0-9])([a-z]{1,2}\d[a-z\d]?)\s*(\d[a-z]{2})(?![a-z0-9])/g;

function foldNormalizedSearchPunctuationAndCodes(lower: string): string {
  let result = lower.includes('&') ? lower.replace(/(^|\s)&(?=\s|$)/g, '$1and') : lower;
  if (result.includes("'")) {
    result = result.replace(/(?<=[a-z0-9])'(?=[a-z0-9])/g, '');
  }
  if (result.includes('.')) {
    result = result.replace(/(?<=[a-z])\.(?=\s|$)/g, '');
  }
  if (result.includes('-')) {
    result = result.replace(/(?<=[a-z])-(?=[a-z])/g, ' ');
  }
  if (result.includes('/')) {
    result = result.replace(/(?<![a-z0-9])(\d+)\/([a-z])(?![a-z0-9])/g, '$1$2');
  }
  if (/\d/.test(result)) {
    result = result.replace(UK_POSTCODE_RE, '$1 $2');
    result = canonicalizeOsgbGridRefs(result);
  }
  return result.trim().replace(/\s+/g, ' ');
}

export function normalizeSearchText(text: string): string {
  if (!text) return '';
  if (isPureAscii(text)) {
    return foldNormalizedSearchPunctuationAndCodes(text.toLowerCase());
  }
  const foldedUnicode = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u2018\u2019\u02bc\u2032]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .toLowerCase();
  return foldNormalizedSearchPunctuationAndCodes(foldedUnicode);
}

export function normalizeQuery(query: string): string {
  return normalizeSearchText(query);
}

export function tokenizeQuery(normalizedQuery: string): string[] {
  const cleaned = normalizeQuery(normalizedQuery);
  if (!cleaned) return [];
  return cleaned.split(/\s+/).filter(Boolean);
}

function isAsciiDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

function isAsciiLowerAlpha(code: number): boolean {
  return code >= 97 && code <= 122;
}

function isAsciiAlnum(code: number): boolean {
  return isAsciiDigit(code) || isAsciiLowerAlpha(code);
}

/**
 * Matches a single lowercased token against a lowercased haystack.
 * - Pure alphabetic tokens use substring matching so incremental prefix typing works.
 * - Numeric and alphanumeric reference tokens (containing any digit, e.g. `962`, `964`,
 *   `ST2`, `9`, `938/a`, `65,000`) enforce digit/word boundaries so `962` does not match
 *   `1962`, `964` does not match `1964`, and `ST2 9` does not match `SI 1993/2635`.
 */
export function matchesTokenInHaystack(lowercasedHaystack: string, token: string): boolean {
  if (!token) return true;
  let hasDigit = false;
  let hasLetter = false;
  for (let i = 0; i < token.length; i += 1) {
    const code = token.charCodeAt(i);
    if (isAsciiDigit(code)) hasDigit = true;
    else if (isAsciiLowerAlpha(code)) hasLetter = true;
  }

  if (!hasDigit) {
    return lowercasedHaystack.includes(token);
  }

  const firstCode = token.charCodeAt(0);
  const lastCode = token.charCodeAt(token.length - 1);
  const startsWithDigit = isAsciiDigit(firstCode);
  const endsWithDigit = isAsciiDigit(lastCode);
  const startsWithAlnum = isAsciiAlnum(firstCode);
  const endsWithAlnum = isAsciiAlnum(lastCode);

  let fromIndex = 0;
  while (fromIndex <= lowercasedHaystack.length - token.length) {
    const idx = lowercasedHaystack.indexOf(token, fromIndex);
    if (idx === -1) return false;

    const prevCode = idx > 0 ? lowercasedHaystack.charCodeAt(idx - 1) : -1;
    const nextIdx = idx + token.length;
    const nextCode =
      nextIdx < lowercasedHaystack.length ? lowercasedHaystack.charCodeAt(nextIdx) : -1;

    const leftOk =
      prevCode === -1
        ? true
        : hasLetter && startsWithAlnum
          ? !isAsciiAlnum(prevCode)
          : startsWithDigit
            ? !isAsciiDigit(prevCode)
            : true;

    const rightOk =
      nextCode === -1
        ? true
        : endsWithDigit
          ? !isAsciiDigit(nextCode)
          : hasLetter && endsWithAlnum
            ? !isAsciiAlnum(nextCode)
            : true;

    if (leftOk && rightOk) {
      return true;
    }
    fromIndex = idx + 1;
  }
  return false;
}

/**
 * Fast pre-tokenized AND matcher against an already-lowercased haystack string.
 */
export function matchesPreNormalizedTokens(
  lowercasedHaystack: string,
  tokens: readonly string[]
): boolean {
  for (let i = 0; i < tokens.length; i += 1) {
    if (!matchesTokenInHaystack(lowercasedHaystack, tokens[i])) {
      return false;
    }
  }
  return true;
}

/**
 * Tokenized AND matcher: every whitespace-separated token in `normalizedQuery`
 * must appear somewhere in `text` (case-insensitive).
 */
export function matchesQueryText(text: string, normalizedQuery: string): boolean {
  const tokens = tokenizeQuery(normalizedQuery);
  if (tokens.length === 0) return true;
  return matchesPreNormalizedTokens(normalizeSearchText(text), tokens);
}

export function matchesTimelineQuery(ev: TimelineEvent, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(`${ev.year} ${ev.era} ${ev.title} ${ev.detail}`, normalizedQuery);
}

export function matchesResidentQuery(r: ResidentRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${r.oldNo} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''}`,
    normalizedQuery
  );
}

export function matchesModernResidentQuery(
  r: ModernResidentRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${r.modernHouseNo} Leek Road Bay ${r.bayIndexFromRiver} ${r.addressAsRecorded ?? ''} ${r.parish ?? ''} ${r.name} ${r.dates} ${r.tradeOrRole} ${r.biography} ${r.highlight ?? ''} post-1950s`,
    normalizedQuery
  );
}

export function matchesSaleQuery(row: TerraceSale, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${row.houseNo} ${row.area} ${row.epc} ${row.epcStatus ?? ''} ${row.epcValidUntil ?? ''} ${row.earliest} ${row.latest} ${row.notes}`,
    normalizedQuery
  );
}

export function matchesEpcOnlyQuery(entry: TerraceEpcOnlyRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${entry.houseNo} Leek Road ${entry.area} ${entry.epc} ${entry.epcStatus} ${entry.epcValidUntil ?? ''} ${entry.wallConstruction ?? ''} ${entry.epcRef} ${entry.notes} epc-only`,
    normalizedQuery
  );
}

export function matchesSoldPrice962Query(
  record: SoldPriceRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `962 Leek Road ${record.date} ${record.price} ${record.note} freehold sale`,
    normalizedQuery
  );
}

export function matchesBoreholeQuery(bh: BgsBoreholeRecord, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${bh.id} ${bh.series} ${bh.year} ${bh.location} ${bh.depthLabel} ${bh.accessNote} borehole bgs`,
    normalizedQuery
  );
}

export function matchesStatutoryHeritageQuery(
  rec: StatutoryHeritageRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${rec.id} ${rec.designation} ${rec.reference} ${rec.name} ${rec.distanceNote} ${rec.authority} ${rec.designatedDate ?? ''}`,
    normalizedQuery
  );
}

export function getGallerySearchText(
  item: GallerySearchableItem,
  linkedLandmarkTitles?: string
): string {
  const base = `${item.caption} ${item.alt} ${item.category} ${item.source} ${item.date} ${item.creator ?? ''} ${item.license} ${item.archiveRef ?? ''} ${item.file}`;
  return linkedLandmarkTitles ? `${base} ${linkedLandmarkTitles}` : base;
}

export function matchesGalleryQuery(
  item: GalleryItem,
  normalizedQuery: string,
  linkedLandmarkTitles?: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getGallerySearchText(item, linkedLandmarkTitles), normalizedQuery);
}

export function matchesLandmarkQuery(landmark: MapLandmark, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${landmark.title} ${landmark.shortTitle} ${landmark.category} ${landmark.gridRef} ${landmark.era} ${landmark.summary}`,
    normalizedQuery
  );
}

export function matchesChecklistQuery(item: ChecklistItem, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${item.priority} ${item.title} ${item.reference} ${item.detail}`,
    normalizedQuery
  );
}

export function matchesUnconfirmedLeadQuery(
  lead: UnconfirmedLeadItem,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`,
    normalizedQuery
  );
}

export function matchesFollowUpTaskQuery(task: FollowUpTask, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(
    `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`,
    normalizedQuery
  );
}

export function getStorySearchText(
  story: EnrichedLocalStory,
  adventure?: StoryAdventureMetadata,
  audioSearchExtra?: string
): string {
  const base = `${story.title} ${story.era} ${story.hook} ${story.paragraphs.join(' ')} ${story.spotToday} ${story.didYouKnow} ${story.landmark.title} ${adventure?.title ?? ''} ${adventure?.subtitle ?? ''} ${adventure?.description ?? ''}`;
  return audioSearchExtra ? `${base} ${audioSearchExtra}` : base;
}

export function matchesStoryQuery(
  story: EnrichedLocalStory,
  normalizedQuery: string,
  adventure?: StoryAdventureMetadata,
  audioSearchExtra?: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getStorySearchText(story, adventure, audioSearchExtra), normalizedQuery);
}

export function getGlossaryTermSearchText(entry: LocalGlossaryTerm): string {
  return `${entry.id} ${entry.term} ${entry.plainEnglish} glossary local term potteries`;
}

export function getArcGisOverlaySearchText(overlay: ArcGisGeoJsonOverlay): string {
  const sublayerLabels = overlay.sublayers.map((s) => s.label).join(' ');
  return `${overlay.id} ${overlay.label} ${overlay.shortLabel} ${overlay.description} ${overlay.attribution} ${sublayerLabels} live vector arcgis geojson overlay`;
}

export function matchesArcGisOverlayQuery(
  overlay: ArcGisGeoJsonOverlay,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getArcGisOverlaySearchText(overlay), normalizedQuery);
}

export function getCorridorHighlightSearchText(outline: TerraceCorridorOutline): string {
  return `${outline.id} ${outline.label} ${outline.description} corridor highlight terrace footprint osm`;
}

export function getHistoricOverlaySearchText(layer: HistoricOverlayLayer): string {
  return `${layer.id} ${layer.label} ${layer.shortLabel} ${layer.era} ${layer.description} ${layer.attribution} historic map overlay`;
}

export function matchesHistoricOverlayQuery(
  layer: HistoricOverlayLayer,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getHistoricOverlaySearchText(layer), normalizedQuery);
}

export function getGeologyWmsSearchText(wms: GeologyWmsOverlay): string {
  return `${wms.id} ${wms.label} ${wms.shortLabel} ${wms.description} ${wms.layers} ${wms.attribution} geology wms`;
}

export function matchesGeologyWmsQuery(wms: GeologyWmsOverlay, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getGeologyWmsSearchText(wms), normalizedQuery);
}

export function getHistoricAerialViewSearchText(view: HistoricAerialView): string {
  return `${view.id} ${view.archiveRef} ${view.year} ${view.title} ${view.viewDirection} ${view.imageFile} aerial britain from above`;
}

export function matchesHistoricAerialViewQuery(
  view: HistoricAerialView,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getHistoricAerialViewSearchText(view), normalizedQuery);
}

export function getLocalMapPlateSearchText(plate: LocalMapPlate): string {
  const sheetText = (plate.sheets ?? []).map((s) => `${s.label} ${s.imageFile}`).join(' ');
  return `${plate.layerId} ${plate.label} ${plate.imageFile} ${sheetText} local map plate`;
}

export function matchesLocalMapPlateQuery(plate: LocalMapPlate, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getLocalMapPlateSearchText(plate), normalizedQuery);
}

export function getExcludedHomonymSearchText(homonym: ExcludedHomonymRecord): string {
  return `${homonym.name} ${homonym.location} ${homonym.postcode ?? ''} ${homonym.reason} excluded homonym false positive`;
}

export function matchesExcludedHomonymQuery(
  homonym: ExcludedHomonymRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getExcludedHomonymSearchText(homonym), normalizedQuery);
}

export function getSecondaryLeadSearchText(lead: SecondaryLeadRecord): string {
  const refsText = lead.citedPrimaryReferences
    .map((ref) => `${ref.repository} ${ref.reference} ${ref.notes ?? ''}`)
    .join(' ');
  return [
    lead.sourceTitle,
    lead.sourceCategory,
    lead.claims.join(' '),
    lead.dates.join(' '),
    lead.personalNames.join(' '),
    lead.placeNames.join(' '),
    lead.localityTags.join(' '),
    refsText,
    lead.notes ?? '',
    'secondary lead unverified',
  ].join(' ');
}

export function matchesSecondaryLeadQuery(
  lead: SecondaryLeadRecord,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(getSecondaryLeadSearchText(lead), normalizedQuery);
}

export const TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT =
  'central passage between no. 978 and no. 980 divider';

export function matchesCentralPassageQuery(normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return matchesQueryText(TERRACE_CENTRAL_PASSAGE_SEARCH_TEXT, normalizedQuery);
}
