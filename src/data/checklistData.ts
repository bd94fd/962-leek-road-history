import { deriveChecklist } from './deriveHistory';
import type { ChecklistItem } from './types';

export const CHECKLIST: ChecklistItem[] = deriveChecklist();
