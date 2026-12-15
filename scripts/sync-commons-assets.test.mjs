import { describe, expect, it } from 'vitest';
import { normalizeDate, normalizeLicenseUrl } from './sync-commons-assets.mjs';

describe('sync-commons-assets normalization helpers', () => {
  it('normalizes ISO YYYY-MM-DD dates in both rawDate and fallbackDate to UkArchivalDate', () => {
    expect(normalizeDate('2015-07-31 14:22:00', '2015')).toBe('31 July 2015');
    expect(normalizeDate('', '2019-06-14')).toBe('14 June 2019');
    expect(normalizeDate(undefined, '2011-06-10')).toBe('10 June 2011');
    expect(normalizeDate('1883-12-31', '1883–1894')).toBe('1883–1894');
    expect(normalizeDate('', 'c.1910')).toBe('c.1910');
  });

  it('canonicalizes open-licence URLs to https and consistent trailing slashes', () => {
    expect(normalizeLicenseUrl('http://creativecommons.org/licenses/by-sa/2.0', undefined)).toBe(
      'https://creativecommons.org/licenses/by-sa/2.0/'
    );
    expect(normalizeLicenseUrl('https://creativecommons.org/licenses/by-sa/4.0', undefined)).toBe(
      'https://creativecommons.org/licenses/by-sa/4.0/'
    );
    expect(
      normalizeLicenseUrl(
        'http://www.nationalarchives.gov.uk/doc/open-government-licence/version/1',
        undefined
      )
    ).toBe('https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/');
    expect(normalizeLicenseUrl('https://www.flickr.com/commons/usage', undefined)).toBe(
      'https://www.flickr.com/commons/usage/'
    );
    expect(normalizeLicenseUrl('https://www.openstreetmap.org/copyright/', undefined)).toBe(
      'https://www.openstreetmap.org/copyright'
    );
  });
});
