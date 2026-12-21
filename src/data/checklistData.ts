import checklistSlice from './checklistSlice.json';
import type { FollowUpTask, UnconfirmedLeadItem } from './deriveHistory';
import type { ChecklistItem } from './types';

export interface ExcludedHomonymRecord {
  name: string;
  location: string;
  postcode?: string;
  reason: string;
}

export const CHECKLIST: ChecklistItem[] = checklistSlice.checklist as ChecklistItem[];
export const UNCONFIRMED_LEADS: UnconfirmedLeadItem[] =
  checklistSlice.unconfirmedLeads as UnconfirmedLeadItem[];
export const FOLLOW_UP_TASKS: FollowUpTask[] = checklistSlice.followUpTasks as FollowUpTask[];
export const EXCLUDED_HOMONYMS: readonly ExcludedHomonymRecord[] =
  checklistSlice.excludedHomonyms as ExcludedHomonymRecord[];
