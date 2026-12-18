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

export function isModernPersonalBankruptcy(text?: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\s+/g, ' ');
  if (MODERN_PERSONAL_BANKRUPTCY_INDICATOR_REGEX.test(normalized)) {
    return true;
  }
  return (
    MODERN_PERSONAL_BANKRUPTCY_KEYWORD_REGEX.test(normalized) &&
    MODERN_PERSONAL_BANKRUPTCY_YEAR_REGEX.test(normalized)
  );
}

export function isExcludedHomonymText(text?: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\s+/g, ' ');
  return EXCLUDED_HOMONYM_REGEX.test(normalized) || isModernPersonalBankruptcy(normalized);
}
