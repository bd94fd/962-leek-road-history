import {
  deriveChecklist,
  deriveFollowUpTasks,
  deriveUnconfirmedLeads,
  type FollowUpTask,
  type UnconfirmedLeadItem,
} from './deriveHistory';
import type { ChecklistItem } from './types';

export const CHECKLIST: ChecklistItem[] = deriveChecklist();
export const UNCONFIRMED_LEADS: UnconfirmedLeadItem[] = deriveUnconfirmedLeads();
export const FOLLOW_UP_TASKS: FollowUpTask[] = deriveFollowUpTasks();
