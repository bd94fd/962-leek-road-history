import archivalRecords from './archivalRecords.json';
import {
  deriveChecklist,
  deriveFollowUpTasks,
  deriveUnconfirmedLeads,
  type FollowUpTask,
  type UnconfirmedLeadItem,
} from './deriveHistory';
import type { ChecklistItem } from './types';

export interface ExcludedHomonymRecord {
  name: string;
  location: string;
  postcode?: string;
  reason: string;
}

export const CHECKLIST: ChecklistItem[] = deriveChecklist();
export const UNCONFIRMED_LEADS: UnconfirmedLeadItem[] = deriveUnconfirmedLeads();
export const FOLLOW_UP_TASKS: FollowUpTask[] = deriveFollowUpTasks();
export const EXCLUDED_HOMONYMS: readonly ExcludedHomonymRecord[] =
  (archivalRecords as { excludedHomonyms?: ExcludedHomonymRecord[] }).excludedHomonyms ?? [];
