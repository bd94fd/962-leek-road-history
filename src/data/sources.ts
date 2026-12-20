import { OVERVIEW_SOURCES, type SourceRecord, type SourceTier } from './overviewSources';
import { CORE_SOURCES } from './sourcesCore';
import { MEDIA_SOURCES } from './sourcesMedia';
import { NATIONAL_SOURCES } from './sourcesNational';

export type { SourceRecord, SourceTier };

export const SOURCES = {
  ...OVERVIEW_SOURCES,
  ...CORE_SOURCES,
  ...NATIONAL_SOURCES,
  ...MEDIA_SOURCES,
} as const satisfies Record<string, SourceRecord>;

export type SourceId = keyof typeof SOURCES;
