import policy from './homonymExclusions.json';

export const EXCLUDED_HOMONYM_REGEX = new RegExp(policy.homonymPatterns.join('|'), 'i');

const MODERN_PERSONAL_BANKRUPTCY_INDICATOR_REGEX = new RegExp(
  policy.modernPersonalBankruptcyIndicators.join('|'),
  'i'
);
const MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX = new RegExp(
  policy.modernPersonalBankruptcyKeywords,
  'i'
);
const MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX = new RegExp(
  policy.modernPersonalBankruptcyYearPattern,
  'i'
);

const MODERN_BANKRUPTCY_PROXIMITY_CHARS = 160;
const MODERN_PERSONAL_BANKRUPTCY_KEYWORD_GLOBAL_REGEX = new RegExp(
  policy.modernPersonalBankruptcyKeywords,
  'gi'
);
const MODERN_PERSONAL_BANKRUPTCY_YEAR_GLOBAL_REGEX = new RegExp(
  policy.modernPersonalBankruptcyYearPattern,
  'gi'
);

export function isModernPersonalBankruptcy(text?: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\s+/g, ' ');
  if (MODERN_PERSONAL_BANKRUPTCY_INDICATOR_REGEX.test(normalized)) {
    return true;
  }
  if (
    !MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX.test(normalized) ||
    !MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX.test(normalized)
  ) {
    return false;
  }
  const sentences = normalized.split(/(?<=[.!?])\s+/);
  for (const sentence of sentences) {
    if (
      MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX.test(sentence) &&
      MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX.test(sentence)
    ) {
      return true;
    }
  }
  const keywordSpans: Array<[number, number]> = [];
  for (const m of normalized.matchAll(MODERN_PERSONAL_BANKRUPTCY_KEYWORD_GLOBAL_REGEX)) {
    if (m.index !== undefined) {
      keywordSpans.push([m.index, m.index + m[0].length]);
    }
  }
  const yearSpans: Array<[number, number]> = [];
  for (const m of normalized.matchAll(MODERN_PERSONAL_BANKRUPTCY_YEAR_GLOBAL_REGEX)) {
    if (m.index !== undefined) {
      yearSpans.push([m.index, m.index + m[0].length]);
    }
  }
  for (const [kStart, kEnd] of keywordSpans) {
    for (const [yStart, yEnd] of yearSpans) {
      const distance = Math.max(0, Math.max(kStart - yEnd, yStart - kEnd));
      if (distance <= MODERN_BANKRUPTCY_PROXIMITY_CHARS) {
        return true;
      }
    }
  }
  return false;
}

export function isExcludedHomonymText(text?: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\s+/g, ' ');
  return EXCLUDED_HOMONYM_REGEX.test(normalized) || isModernPersonalBankruptcy(normalized);
}
