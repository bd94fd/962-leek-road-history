import type { SourceTier } from './overviewSources';
import sourceTierIndexRaw from './sourceTierIndex.json';

interface RawSourceTierIndex {
  p: readonly string[];
  o: readonly string[];
  s: readonly string[];
}

const raw = sourceTierIndexRaw as RawSourceTierIndex;
const SOURCE_TIER_BY_ID = new Map<string, SourceTier>();
for (const id of raw.p) SOURCE_TIER_BY_ID.set(id, 'primary');
for (const id of raw.o) SOURCE_TIER_BY_ID.set(id, 'official');
for (const id of raw.s) SOURCE_TIER_BY_ID.set(id, 'secondary');

export function getSourceTierById(id: string): SourceTier | undefined {
  return SOURCE_TIER_BY_ID.get(id);
}
