import { deriveResidents } from './deriveHistory';
import type { ResidentRecord } from './types';

export const RESIDENTS: ResidentRecord[] = deriveResidents();
