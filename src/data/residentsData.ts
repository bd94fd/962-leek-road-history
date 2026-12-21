import residentsSlice from './residentsSlice.json';
import type { ModernResidentRecord, ResidentRecord } from './types';

export const RESIDENTS: ResidentRecord[] = residentsSlice.residents as ResidentRecord[];
export const MODERN_RESIDENTS: ModernResidentRecord[] =
  residentsSlice.modernResidents as ModernResidentRecord[];
