import { deriveModernResidents, deriveResidents } from './deriveHistory';
import type { ModernResidentRecord, ResidentRecord } from './types';

export const RESIDENTS: ResidentRecord[] = deriveResidents();
export const MODERN_RESIDENTS: ModernResidentRecord[] = deriveModernResidents();
