import {
  Check,
  ChevronDown,
  Circle,
  CircleCheck,
  Copy,
  Download,
  ExternalLink,
  Lock,
  RotateCcw,
  ShieldExclamationPoint,
  SlidersHorizontal,
  TriangleExclamationPoint,
  Upload,
} from 'lucide-react';
import {
  type ChangeEvent,
  memo,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CHECKLIST,
  EXCLUDED_HOMONYMS,
  FOLLOW_UP_TASKS,
  UNCONFIRMED_LEADS,
} from '../data/checklistData';
import {
  type CorridorLocality,
  SECONDARY_LEAD_CATEGORY_LABELS,
  SECONDARY_LEADS,
  type SecondarySourceCategory,
} from '../data/secondaryLeadsData';
import { useActionMenu } from '../hooks/useActionMenu';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { buildChecklistCsv, buildChecklistJson, downloadTextFile } from '../utils/dataExport';
import type { HashChecklistQueue, HashChecklistStatus } from '../utils/hashState';
import { getRotatingChevronClass } from '../utils/overlayPrimitives';
import {
  getChecklistRecordId,
  getExcludedHomonymRecordId,
  getFollowUpRecordId,
  getLeadRecordId,
  getSecondaryLeadRecordId,
} from '../utils/recordIds';
import {
  getExcludedHomonymSearchText,
  getSecondaryLeadSearchText,
  matchesChecklistQuery,
  matchesExcludedHomonymQuery,
  matchesFollowUpTaskQuery,
  matchesPreNormalizedTokens,
  matchesSecondaryLeadQuery,
  matchesUnconfirmedLeadQuery,
  normalizeQuery,
  normalizeSearchText,
  tokenizeQuery,
} from '../utils/searchPredicates';
import { type AccessibleTabItem, AccessibleTabList } from './AccessibleTabList';
import { CitationList } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { PrintModeContext } from './PrintModeContext';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

const STORAGE_KEY = 'leek962-checklist';
const NOTE_DEBOUNCE_MS = 250;
const EMPTY_NOTES: Record<string, string> = {};

type ChecklistItem = (typeof CHECKLIST)[number];
type UnconfirmedLead = (typeof UNCONFIRMED_LEADS)[number];
type FollowUpTask = (typeof FOLLOW_UP_TASKS)[number];
type SecondaryLead = (typeof SECONDARY_LEADS)[number];

let checklistHaystackCache: Map<string, string> | null = null;
function getChecklistHaystackMap(): Map<string, string> {
  if (!checklistHaystackCache) {
    checklistHaystackCache = new Map(
      CHECKLIST.map((item) => [
        item.id,
        normalizeSearchText(`${item.priority} ${item.title} ${item.reference} ${item.detail}`),
      ])
    );
  }
  return checklistHaystackCache;
}

let unconfirmedLeadHaystackCache: Map<string, string> | null = null;
function getUnconfirmedLeadHaystackMap(): Map<string, string> {
  if (!unconfirmedLeadHaystackCache) {
    unconfirmedLeadHaystackCache = new Map(
      UNCONFIRMED_LEADS.map((lead) => [
        lead.id,
        normalizeSearchText(
          `${lead.title} ${lead.oldNo ?? ''} ${lead.parish} ${lead.repositoryCode} ${lead.archiveReference} ${lead.sourceCitation} ${lead.summary} ${lead.notes ?? ''}`
        ),
      ])
    );
  }
  return unconfirmedLeadHaystackCache;
}

let followUpTaskHaystackCache: Map<string, string> | null = null;
function getFollowUpTaskHaystackMap(): Map<string, string> {
  if (!followUpTaskHaystackCache) {
    followUpTaskHaystackCache = new Map(
      FOLLOW_UP_TASKS.map((task) => [
        task.id,
        normalizeSearchText(
          `${task.subject} ${task.relatedOldNo ?? ''} ${task.repositoryCode} ${task.archiveReference} ${task.sourceCitation} ${task.notes}`
        ),
      ])
    );
  }
  return followUpTaskHaystackCache;
}

let excludedHomonymHaystackCache: Map<string, string> | null = null;
function getExcludedHomonymHaystackMap(): Map<string, string> {
  if (!excludedHomonymHaystackCache) {
    excludedHomonymHaystackCache = new Map(
      EXCLUDED_HOMONYMS.map((homonym) => [
        homonym.name,
        normalizeSearchText(getExcludedHomonymSearchText(homonym)),
      ])
    );
  }
  return excludedHomonymHaystackCache;
}

let secondaryLeadHaystackCache: Map<string, string> | null = null;
function getSecondaryLeadHaystackMap(): Map<string, string> {
  if (!secondaryLeadHaystackCache) {
    secondaryLeadHaystackCache = new Map(
      SECONDARY_LEADS.map((lead) => [
        lead.id,
        normalizeSearchText(getSecondaryLeadSearchText(lead)),
      ])
    );
  }
  return secondaryLeadHaystackCache;
}
type ExcludedHomonym = (typeof EXCLUDED_HOMONYMS)[number];

const CHECKLIST_BY_ID = new Map<string, ChecklistItem>(CHECKLIST.map((item) => [item.id, item]));

const REPOSITORY_NAMES: Record<string, string> = {
  CRT: 'Canal & River Trust',
  CWGC: 'Commonwealth War Graves Commission',
  EA: 'Environment Agency',
  FRP: 'FreeREG / Parish Registers',
  GAZETTE: 'The London Gazette',
  HANSARD: 'UK Parliament Hansard',
  HE: 'Historic England',
  HMLR: 'HM Land Registry',
  IA: 'Internet Archive',
  IWM: 'Imperial War Museums',
  MRA: 'Midland Railway Study Centre',
  NLS: 'National Library of Scotland',
  PASTTRACK: 'Staffordshire Past Track',
  PLANNING: 'Stoke-on-Trent Planning Portal',
  POTTERIES: 'ThePotteries.org',
  SBMD: 'Staffordshire BMD',
  SCA: 'Stoke-on-Trent City Archives',
  SHC: 'Staffordshire History Centre',
  SRO: 'Staffordshire Record Office',
  TLA: 'The Local Archive / Directories',
  TNA: 'The National Archives',
  UKLA: 'UK Legislation Archive',
  WEB_SECONDARY: 'Secondary Web Reference',
  WELLCOME: 'Wellcome Collection',
};

function formatRepositoryName(code: string): string {
  return REPOSITORY_NAMES[code] ?? code;
}

function formatLeadStatus(status: string): string {
  if (status === 'transcribed') return 'Transcript found — needs original';
  if (status === 'pending') return 'Awaiting original record';
  return status;
}

function formatSecondaryVerificationStatus(status: string): string {
  if (status === 'unverified') return 'Unverified';
  if (status === 'in_review') return 'In review';
  if (status === 'promoted') return 'Promoted';
  if (status === 'rejected') return 'Rejected';
  return status;
}

type StatusFilter = HashChecklistStatus;
type QueueTypeFilter = HashChecklistQueue;
type ChecklistSubTab = 'homeowner' | 'research';

interface ChecklistStorageV2 {
  version: 2;
  doneIds: string[];
  notes: Record<string, string>;
}

interface ChecklistTabProps extends TabFocusQueryProps {
  statusFilter?: StatusFilter;
  onStatusFilterChange?: (next: StatusFilter) => void;
  queueTypeFilter?: QueueTypeFilter;
  onQueueTypeFilterChange?: (next: QueueTypeFilter) => void;
  parishFilter?: string | null;
  onParishFilterChange?: (next: string | null) => void;
  repoFilter?: string | null;
  onRepoFilterChange?: (next: string | null) => void;
  secondaryLocalityFilter?: CorridorLocality | null;
  onSecondaryLocalityFilterChange?: (next: CorridorLocality | null) => void;
  secondaryCategoryFilter?: SecondarySourceCategory | null;
  onSecondaryCategoryFilterChange?: (next: SecondarySourceCategory | null) => void;
}

const SECONDARY_LEADS_PER_PAGE = 24;

function loadInitialChecklistState(): { doneIds: string[]; notes: Record<string, string> } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { doneIds: [], notes: {} };
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return {
        doneIds: parsed.filter((id): id is string => typeof id === 'string'),
        notes: {},
      };
    }
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Partial<ChecklistStorageV2>;
      const doneIds = Array.isArray(obj.doneIds)
        ? obj.doneIds.filter((id): id is string => typeof id === 'string')
        : [];
      const notes: Record<string, string> = {};
      if (obj.notes && typeof obj.notes === 'object') {
        for (const [key, val] of Object.entries(obj.notes)) {
          if (typeof val === 'string' && val.length > 0) {
            notes[key] = val;
          }
        }
      }
      return { doneIds, notes };
    }
    return { doneIds: [], notes: {} };
  } catch {
    return { doneIds: [], notes: {} };
  }
}

interface ChecklistNoteEditorProps {
  itemId: string;
  savedNote: string;
  resetEpoch: number;
  pendingNotesRef: RefObject<Map<string, string>>;
  onCommitNote: (id: string, value: string, flushStorage?: boolean) => void;
}

const ChecklistNoteEditor = memo(function ChecklistNoteEditor({
  itemId,
  savedNote,
  resetEpoch,
  pendingNotesRef,
  onCommitNote,
}: ChecklistNoteEditorProps) {
  const [draft, setDraft] = useState(savedNote);
  const draftRef = useRef(savedNote);
  const timerRef = useRef<number | null>(null);
  const noteId = `checklist-note-${itemId}`;

  // Resynchronize local draft when parent note changes externally (e.g. restore or reset)
  // biome-ignore lint/correctness/useExhaustiveDependencies: resetEpoch intentionally forces draft sync even when savedNote stays empty
  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingNotesRef.current.delete(itemId);
    draftRef.current = savedNote;
    setDraft(savedNote);
  }, [itemId, savedNote, resetEpoch, pendingNotesRef]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (pendingNotesRef.current.has(itemId)) {
        pendingNotesRef.current.delete(itemId);
        onCommitNote(itemId, draftRef.current, true);
      }
    };
  }, [itemId, onCommitNote, pendingNotesRef]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    draftRef.current = nextValue;
    setDraft(nextValue);
    pendingNotesRef.current.set(itemId, nextValue);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      pendingNotesRef.current.delete(itemId);
      onCommitNote(itemId, draftRef.current, false);
    }, NOTE_DEBOUNCE_MS);
  };

  const handleBlur = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingNotesRef.current.has(itemId)) {
      pendingNotesRef.current.delete(itemId);
      onCommitNote(itemId, draftRef.current, true);
    }
  };

  return (
    <>
      <div className="px-4 pb-3.5 sm:pl-12 print-hidden">
        <label
          htmlFor={noteId}
          className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary mb-1"
        >
          Research notes
        </label>
        <textarea
          id={noteId}
          rows={2}
          value={draft}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Add archive reference numbers, call slips, or personal findings…"
          className="w-full min-h-[48px] rounded-lg border border-control-border bg-card-surface px-3 py-1.5 text-xs text-ink-primary placeholder:text-ink-secondary focus:border-blue-brick"
        />
      </div>
      {draft && (
        <div className="hidden print:block px-4 pb-3 pl-12 text-xs text-ink-primary">
          <strong>Research notes:</strong> {draft}
        </div>
      )}
    </>
  );
});

interface ChecklistStepCardProps {
  item: ChecklistItem;
  checked: boolean;
  isFocused: boolean;
  savedNote: string;
  resetEpoch: number;
  pendingNotesRef: RefObject<Map<string, string>>;
  onToggle: (id: string) => void;
  onCommitNote: (id: string, value: string, flushStorage?: boolean) => void;
}

const ChecklistStepCard = memo(function ChecklistStepCard({
  item,
  checked,
  isFocused,
  savedNote,
  resetEpoch,
  pendingNotesRef,
  onToggle,
  onCommitNote,
}: ChecklistStepCardProps) {
  const isRepoVerified = item.repositoryStatus === 'verified';
  const recordId = getChecklistRecordId(item.id);
  const handleToggle = useCallback(() => {
    onToggle(item.id);
  }, [onToggle, item.id]);

  return (
    <div
      data-record-id={recordId}
      tabIndex={-1}
      data-completed={checked ? 'true' : 'false'}
      className={`scroll-target-record rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : checked
            ? 'bg-surface-muted border-control-border border-l-4 border-l-potteries-brick'
            : 'bg-paper-bg border-control-border hover:border-potteries-brick'
      }`}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: full-card interactive toggle preserves ARIA checkbox semantics */}
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-disabled={isRepoVerified ? 'true' : undefined}
        onClick={handleToggle}
        className={`w-full text-left p-4 flex items-start gap-3 ${
          isRepoVerified ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        {checked ? (
          <CircleCheck
            className="w-5 h-5 text-potteries-brick shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <Circle className="w-5 h-5 text-ink-secondary shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-blue-brick text-scrim-espresso">
              {item.priority}
            </span>
            {isRepoVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-mono-ref px-2 py-0.5 rounded bg-[#2B593F] text-white">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Verified in archive</span>
              </span>
            )}
            <span
              className={`text-base font-bold text-ink-primary ${checked ? 'line-through' : ''}`}
            >
              {item.title}
            </span>
          </div>
          <p className="prose-measure text-ink-secondary">{item.detail}</p>
          <p className="text-copy-secondary max-w-[65ch] break-words text-ink-secondary">
            <span className="font-semibold text-ink-primary">Archive reference:</span>{' '}
            <span className="font-mono-ref text-potteries-brick">{item.reference}</span>
          </p>
        </div>
      </button>
      <div className="px-4 pt-1.5 pb-3 pl-12 flex items-center gap-1.5 flex-wrap min-w-0">
        <CitationList sourceIds={item.sourceIds} compact maxVisible={3} />
      </div>
      <ChecklistNoteEditor
        itemId={item.id}
        savedNote={savedNote}
        resetEpoch={resetEpoch}
        pendingNotesRef={pendingNotesRef}
        onCommitNote={onCommitNote}
      />
    </div>
  );
});

const UnconfirmedLeadCard = memo(function UnconfirmedLeadCard({
  lead,
  isFocused,
}: {
  lead: UnconfirmedLead;
  isFocused: boolean;
}) {
  const recordId = getLeadRecordId(lead.id);
  return (
    <article
      data-record-id={recordId}
      tabIndex={-1}
      className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : 'bg-card-surface border-control-border border-l-4 border-l-[#9A6E1C]'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9A6E1C] text-white">
          Research in progress
        </span>
        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-surface-muted text-blue-brick border border-control-border">
          {formatRepositoryName(lead.repositoryCode)} · {lead.parish}
        </span>
        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-paper-bg text-ink-secondary border border-border-hairline">
          {formatLeadStatus(lead.transcriptionStatus)}
        </span>
      </div>
      <h3 className="text-base font-medium text-ink-primary">{lead.title}</h3>
      {lead.archiveReference.trim().toLowerCase() !== lead.title.trim().toLowerCase() && (
        <p className="max-w-prose break-words text-copy-meta font-mono-ref text-brass-gold">
          {lead.archiveReference}
        </p>
      )}
      <p className="prose-measure text-sm text-ink-secondary">{lead.summary}</p>
      {lead.notes && (
        <div className="bg-paper-bg border border-border-hairline rounded-lg px-3 py-2">
          <p className="prose-measure text-ink-secondary">
            <strong className="text-ink-primary">Still needed:</strong> {lead.notes}
          </p>
        </div>
      )}
      <div className="pt-1 flex items-center gap-1.5 flex-wrap min-w-0">
        <CitationList sourceIds={lead.sourceIds} compact maxVisible={3} />
      </div>
    </article>
  );
});

const FollowUpTaskCard = memo(function FollowUpTaskCard({
  task,
  isFocused,
}: {
  task: FollowUpTask;
  isFocused: boolean;
}) {
  const recordId = getFollowUpRecordId(task.id);
  return (
    <article
      data-record-id={recordId}
      tabIndex={-1}
      className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : 'bg-card-surface border-control-border border-l-4 border-l-ink-secondary'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-ink-secondary text-white">
          Open archive check
        </span>
        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-surface-muted text-blue-brick border border-control-border">
          {formatRepositoryName(task.repositoryCode)}
          {task.relatedOldNo ? ` · ${task.relatedOldNo} Trent Terrace` : ''}
        </span>
      </div>
      <h3 className="text-base font-medium text-ink-primary">{task.subject}</h3>
      <p className="max-w-prose break-words text-copy-meta font-mono-ref text-brass-gold">
        {task.archiveReference}
      </p>
      <p className="prose-measure text-sm text-ink-secondary">{task.notes}</p>
      <div className="pt-1 flex items-center gap-1.5 flex-wrap min-w-0">
        <CitationList sourceIds={task.sourceIds} compact maxVisible={3} />
      </div>
    </article>
  );
});

const SecondaryLeadCard = memo(function SecondaryLeadCard({
  lead,
  isFocused,
}: {
  lead: SecondaryLead;
  isFocused: boolean;
}) {
  const recordId = getSecondaryLeadRecordId(lead.id);
  return (
    <article
      data-record-id={recordId}
      tabIndex={-1}
      className={`scroll-target-record rounded-xl border p-4 space-y-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : 'bg-card-surface border-control-border border-l-4 border-l-[#7A5714]'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#7A5714] text-white">
          Unverified — Secondary Lead Only
        </span>
        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-surface-muted text-blue-brick border border-control-border">
          {SECONDARY_LEAD_CATEGORY_LABELS[lead.sourceCategory]}
        </span>
        <span className="text-xs font-mono-ref px-2 py-0.5 rounded bg-paper-bg text-ink-secondary border border-border-hairline">
          {formatSecondaryVerificationStatus(lead.verificationStatus)}
        </span>
        <span className="text-xs font-mono-ref text-ink-secondary">
          Retrieved {lead.retrievedDate}
        </span>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="text-base font-semibold text-ink-primary">{lead.sourceTitle}</h4>
        <a
          href={lead.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-mono-ref text-blue-brick hover:text-potteries-brick hover:underline shrink-0"
        >
          <span>Open source</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {lead.localityTags.map((tag) => (
          <span
            key={tag}
            className="text-xs font-mono-ref px-2 py-0.5 rounded-full bg-paper-bg text-ink-primary border border-border-hairline"
          >
            {tag}
          </span>
        ))}
      </div>
      <ul className="list-disc pl-5 space-y-1 text-sm text-ink-secondary prose-measure">
        {lead.claims.map((claim) => (
          <li key={`${lead.id}-${claim}`}>{claim}</li>
        ))}
      </ul>
      {(lead.dates.length > 0 ||
        lead.personalNames.length > 0 ||
        lead.placeNames.length > 0 ||
        lead.citedPrimaryReferences.length > 0) && (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-paper-bg border border-border-hairline rounded-lg px-3 py-2">
          {lead.dates.length > 0 && (
            <div>
              <dt className="font-mono-ref uppercase text-ink-secondary">Dates mentioned</dt>
              <dd className="text-ink-primary">{lead.dates.join(', ')}</dd>
            </div>
          )}
          {lead.personalNames.length > 0 && (
            <div>
              <dt className="font-mono-ref uppercase text-ink-secondary">Personal names</dt>
              <dd className="text-ink-primary">{lead.personalNames.join(', ')}</dd>
            </div>
          )}
          {lead.placeNames.length > 0 && (
            <div>
              <dt className="font-mono-ref uppercase text-ink-secondary">Places mentioned</dt>
              <dd className="text-ink-primary">{lead.placeNames.join(', ')}</dd>
            </div>
          )}
          {lead.citedPrimaryReferences.length > 0 && (
            <div>
              <dt className="font-mono-ref uppercase text-ink-secondary">
                Cited primary references
              </dt>
              <dd className="font-mono-ref text-brass-gold">
                {lead.citedPrimaryReferences
                  .map((ref) => `${ref.repository}: ${ref.reference}`)
                  .join('; ')}
              </dd>
            </div>
          )}
        </dl>
      )}
      {lead.notes && (
        <p className="text-xs text-ink-secondary prose-measure">
          <strong className="text-ink-primary">Notes:</strong> {lead.notes}
        </p>
      )}
    </article>
  );
});

const ExcludedHomonymCard = memo(function ExcludedHomonymCard({
  homonym,
  isFocused,
}: {
  homonym: ExcludedHomonym;
  isFocused: boolean;
}) {
  const recordId = getExcludedHomonymRecordId(homonym.name);
  return (
    <article
      data-record-id={recordId}
      tabIndex={-1}
      className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : 'bg-card-surface border-control-border border-l-4 border-l-border-interactive'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-surface-muted text-ink-primary border border-control-border">
          Lookalike place
        </span>
        <span className="text-xs font-mono-ref text-blue-brick">
          {homonym.location}
          {homonym.postcode ? ` · ${homonym.postcode}` : ''}
        </span>
      </div>
      <h4 className="text-base font-semibold text-ink-primary">{homonym.name}</h4>
      <p className="text-copy-secondary text-ink-secondary">{homonym.reason}</p>
    </article>
  );
});

export default function ChecklistTab({
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
  statusFilter: controlledStatusFilter,
  onStatusFilterChange,
  queueTypeFilter: controlledQueueTypeFilter,
  onQueueTypeFilterChange,
  parishFilter: controlledParishFilter,
  onParishFilterChange,
  repoFilter: controlledRepoFilter,
  onRepoFilterChange,
  secondaryLocalityFilter: controlledSecondaryLocalityFilter,
  onSecondaryLocalityFilterChange,
  secondaryCategoryFilter: controlledSecondaryCategoryFilter,
  onSecondaryCategoryFilterChange,
}: ChecklistTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const initialState = useMemo(() => loadInitialChecklistState(), []);
  const [doneIds, setDoneIds] = useState<string[]>(initialState.doneIds);
  const [notes, setNotes] = useState<Record<string, string>>(initialState.notes);
  const [notesResetEpoch, setNotesResetEpoch] = useState(0);
  const [storageError, setStorageError] = useState<string | null>(null);
  const pendingNotesRef = useRef<Map<string, string>>(new Map());
  const doneIdsRef = useRef(doneIds);
  doneIdsRef.current = doneIds;
  const notesRef = useRef(notes);
  notesRef.current = notes;
  const persistTimerRef = useRef<number | null>(null);
  const lastPersistedJsonRef = useRef<string | null>(null);
  const { copied: copiedBackup, copy: copyBackup } = useCopyFeedback({ successDurationMs: 1800 });
  const [restoreFeedback, setRestoreFeedback] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const [internalStatusFilter, setInternalStatusFilter] = useState<StatusFilter>('all');
  const [internalQueueTypeFilter, setInternalQueueTypeFilter] = useState<QueueTypeFilter>('all');
  const [internalParishFilter, setInternalParishFilter] = useState<string>('all');
  const [internalRepoFilter, setInternalRepoFilter] = useState<string>('all');
  const [internalSecondaryLocalityFilter, setInternalSecondaryLocalityFilter] =
    useState<string>('all');
  const [internalSecondaryCategoryFilter, setInternalSecondaryCategoryFilter] = useState<
    'all' | SecondarySourceCategory
  >('all');
  const [secondaryPage, setSecondaryPage] = useState<number>(1);
  const lastSyncedSecondaryPageFocusKeyRef = useRef<string | null>(null);

  const statusFilter: StatusFilter = controlledStatusFilter ?? internalStatusFilter;
  const queueTypeFilter: QueueTypeFilter = controlledQueueTypeFilter ?? internalQueueTypeFilter;
  const parishFilter: string =
    controlledParishFilter !== undefined ? (controlledParishFilter ?? 'all') : internalParishFilter;
  const repoFilter: string =
    controlledRepoFilter !== undefined ? (controlledRepoFilter ?? 'all') : internalRepoFilter;
  const secondaryLocalityFilter: string =
    controlledSecondaryLocalityFilter !== undefined
      ? (controlledSecondaryLocalityFilter ?? 'all')
      : internalSecondaryLocalityFilter;
  const secondaryCategoryFilter: 'all' | SecondarySourceCategory =
    controlledSecondaryCategoryFilter !== undefined
      ? (controlledSecondaryCategoryFilter ?? 'all')
      : internalSecondaryCategoryFilter;

  const [activeSubTab, setActiveSubTab] = useState<ChecklistSubTab>(() => {
    const hasResearchUrlFilter =
      (controlledQueueTypeFilter !== undefined && controlledQueueTypeFilter !== 'all') ||
      Boolean(controlledParishFilter) ||
      Boolean(controlledRepoFilter) ||
      Boolean(controlledSecondaryLocalityFilter) ||
      Boolean(controlledSecondaryCategoryFilter);
    if (hasResearchUrlFilter) return 'research';
    if (focusedItemId) {
      const isBacklogTarget =
        UNCONFIRMED_LEADS.some((lead) => getLeadRecordId(lead.id) === focusedItemId) ||
        FOLLOW_UP_TASKS.some((task) => getFollowUpRecordId(task.id) === focusedItemId) ||
        EXCLUDED_HOMONYMS.some(
          (homonym) => getExcludedHomonymRecordId(homonym.name) === focusedItemId
        ) ||
        SECONDARY_LEADS.some((lead) => getSecondaryLeadRecordId(lead.id) === focusedItemId);
      if (isBacklogTarget) return 'research';
    }
    return 'homeowner';
  });

  const setStatusFilter = useCallback(
    (next: StatusFilter) => {
      if (onStatusFilterChange) {
        onStatusFilterChange(next);
      } else {
        setInternalStatusFilter(next);
      }
    },
    [onStatusFilterChange]
  );

  const setQueueTypeFilter = useCallback(
    (next: QueueTypeFilter) => {
      if (onQueueTypeFilterChange) {
        onQueueTypeFilterChange(next);
      } else {
        setInternalQueueTypeFilter(next);
      }
    },
    [onQueueTypeFilterChange]
  );

  const setParishFilter = useCallback(
    (next: string) => {
      if (onParishFilterChange) {
        onParishFilterChange(next === 'all' ? null : next);
      } else {
        setInternalParishFilter(next);
      }
    },
    [onParishFilterChange]
  );

  const setRepoFilter = useCallback(
    (next: string) => {
      if (onRepoFilterChange) {
        onRepoFilterChange(next === 'all' ? null : next);
      } else {
        setInternalRepoFilter(next);
      }
    },
    [onRepoFilterChange]
  );

  const setSecondaryLocalityFilter = useCallback(
    (next: string) => {
      if (onSecondaryLocalityFilterChange) {
        onSecondaryLocalityFilterChange(next === 'all' ? null : (next as CorridorLocality));
      } else {
        setInternalSecondaryLocalityFilter(next);
      }
    },
    [onSecondaryLocalityFilterChange]
  );

  const setSecondaryCategoryFilter = useCallback(
    (next: 'all' | SecondarySourceCategory) => {
      if (onSecondaryCategoryFilterChange) {
        onSecondaryCategoryFilterChange(next === 'all' ? null : next);
      } else {
        setInternalSecondaryCategoryFilter(next);
      }
    },
    [onSecondaryCategoryFilterChange]
  );

  const { keyword, setKeyword, handleKeywordChange, searchInputRef } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
    onFocusRequest: () => {
      setStatusFilter('all');
      if (!onQueueTypeFilterChange) {
        setQueueTypeFilter('all');
      }
      setParishFilter('all');
      setRepoFilter('all');
      setSecondaryLocalityFilter('all');
      setSecondaryCategoryFilter('all');
    },
  });
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const confirmResetBtnRef = useRef<HTMLButtonElement | null>(null);
  const restoreManageTriggerOnResetExitRef = useRef(false);

  const {
    open: manageMenuOpen,
    closeMenu: closeManageMenu,
    toggleMenu: toggleManageMenu,
    containerRef: manageMenuContainerRef,
    menuRef: manageMenuRef,
    triggerRef: manageTriggerRef,
    handleTriggerKeyDown: handleManageTriggerKeyDown,
    handleMenuKeyDown: handleManageMenuKeyDown,
  } = useActionMenu();

  useEffect(() => {
    if (confirmingReset) {
      restoreManageTriggerOnResetExitRef.current = true;
      confirmResetBtnRef.current?.focus();
    } else if (restoreManageTriggerOnResetExitRef.current) {
      restoreManageTriggerOnResetExitRef.current = false;
      manageTriggerRef.current?.focus();
    }
  }, [confirmingReset, manageTriggerRef]);

  const focusedTask = useMemo(
    () =>
      focusedItemId
        ? (CHECKLIST.find((item) => getChecklistRecordId(item.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const focusedLead = useMemo(
    () =>
      focusedItemId
        ? (UNCONFIRMED_LEADS.find((lead) => getLeadRecordId(lead.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const focusedFollowUp = useMemo(
    () =>
      focusedItemId
        ? (FOLLOW_UP_TASKS.find((task) => getFollowUpRecordId(task.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const focusedHomonym = useMemo(
    () =>
      focusedItemId
        ? (EXCLUDED_HOMONYMS.find(
            (homonym) => getExcludedHomonymRecordId(homonym.name) === focusedItemId
          ) ?? null)
        : null,
    [focusedItemId]
  );

  const focusedSecondaryLead = useMemo(
    () =>
      focusedItemId
        ? (SECONDARY_LEADS.find((lead) => getSecondaryLeadRecordId(lead.id) === focusedItemId) ??
          null)
        : null,
    [focusedItemId]
  );

  const focusedLabel =
    focusedTask?.title ??
    focusedLead?.title ??
    focusedFollowUp?.subject ??
    (focusedHomonym ? `${focusedHomonym.name} (Lookalike place)` : null) ??
    (focusedSecondaryLead ? `${focusedSecondaryLead.sourceTitle} (Community mention)` : null);

  const persistStateNow = useCallback((nextDone: string[], nextNotes: Record<string, string>) => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    const payload: ChecklistStorageV2 = {
      version: 2,
      doneIds: nextDone,
      notes: nextNotes,
    };
    const serialized = JSON.stringify(payload);
    if (serialized === lastPersistedJsonRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
      lastPersistedJsonRef.current = serialized;
      setStorageError((prev) => (prev === null ? prev : null));
    } catch {
      setStorageError(
        'Could not save checklist progress to browser storage (storage full or restricted). Use Copy backup or Backup JSON to avoid losing notes.'
      );
    }
  }, []);

  const getMergedNotes = useCallback((): Record<string, string> => {
    if (pendingNotesRef.current.size === 0) return notesRef.current;
    const merged: Record<string, string> = { ...notesRef.current };
    for (const [id, val] of pendingNotesRef.current) {
      if (!val) {
        delete merged[id];
      } else {
        merged[id] = val;
      }
    }
    return merged;
  }, []);

  const flushPendingNotes = useCallback((): Record<string, string> => {
    if (pendingNotesRef.current.size === 0) return notesRef.current;
    const merged = getMergedNotes();
    pendingNotesRef.current.clear();
    notesRef.current = merged;
    setNotes(merged);
    persistStateNow(doneIdsRef.current, merged);
    return merged;
  }, [getMergedNotes, persistStateNow]);

  // Persist doneIds changes immediately (e.g. checkbox toggles, restore, reset, initial v1->v2 migration)
  useEffect(() => {
    persistStateNow(doneIds, notesRef.current);
  }, [doneIds, persistStateNow]);

  // Debounce localStorage writes for note updates and flush on pagehide / beforeprint / unmount
  useEffect(() => {
    const serialized = JSON.stringify({
      version: 2,
      doneIds: doneIdsRef.current,
      notes,
    } satisfies ChecklistStorageV2);
    if (serialized === lastPersistedJsonRef.current) return;
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
    }
    persistTimerRef.current = window.setTimeout(() => {
      persistTimerRef.current = null;
      persistStateNow(doneIdsRef.current, notesRef.current);
    }, NOTE_DEBOUNCE_MS);
  }, [notes, persistStateNow]);

  useEffect(() => {
    const handleFlush = () => {
      const merged = getMergedNotes();
      if (pendingNotesRef.current.size > 0) {
        pendingNotesRef.current.clear();
        notesRef.current = merged;
      }
      persistStateNow(doneIdsRef.current, merged);
    };
    window.addEventListener('pagehide', handleFlush);
    window.addEventListener('beforeprint', handleFlush);
    return () => {
      window.removeEventListener('pagehide', handleFlush);
      window.removeEventListener('beforeprint', handleFlush);
      handleFlush();
    };
  }, [getMergedNotes, persistStateNow]);

  useEffect(() => {
    if (isPrinting) {
      flushPendingNotes();
    }
  }, [isPrinting, flushPendingNotes]);

  const doneIdsSet = useMemo(() => new Set(doneIds), [doneIds]);

  const toggleChecklist = useCallback((id: string) => {
    const item = CHECKLIST_BY_ID.get(id);
    if (item?.repositoryStatus === 'verified') return;
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const commitNote = useCallback(
    (id: string, value: string, flushStorage = false) => {
      const current = notesRef.current;
      const prevVal = current[id] ?? '';
      let nextNotes = current;
      if (prevVal !== value) {
        if (!value) {
          const copy = { ...current };
          delete copy[id];
          nextNotes = copy;
        } else {
          nextNotes = { ...current, [id]: value };
        }
        notesRef.current = nextNotes;
        setNotes(nextNotes);
      }
      if (flushStorage) {
        persistStateNow(doneIdsRef.current, nextNotes);
      }
    },
    [persistStateNow]
  );

  const handleCopyBackup = async () => {
    const resolvedNotes = flushPendingNotes();
    const payload: ChecklistStorageV2 = { version: 2, doneIds, notes: resolvedNotes };
    await copyBackup(JSON.stringify(payload, null, 2));
  };

  const handleDownloadBackup = () => {
    const resolvedNotes = flushPendingNotes();
    downloadTextFile(
      '962-leek-road-checklist-backup.json',
      buildChecklistJson(CHECKLIST, doneIds, resolvedNotes),
      'application/json;charset=utf-8'
    );
  };

  const handleRestoreFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validIds = new Set(CHECKLIST.map((c) => c.id));
      let nextDone: string[] = [];
      const nextNotes: Record<string, string> = {};

      if (Array.isArray(parsed)) {
        nextDone = parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
      } else if (parsed && typeof parsed === 'object') {
        const obj = parsed as Partial<ChecklistStorageV2>;
        if (Array.isArray(obj.doneIds)) {
          nextDone = obj.doneIds.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id)
          );
        }
        if (obj.notes && typeof obj.notes === 'object') {
          for (const [k, v] of Object.entries(obj.notes)) {
            if (validIds.has(k) && typeof v === 'string' && v.trim().length > 0) {
              nextNotes[k] = v;
            }
          }
        }
      } else {
        throw new Error('Invalid backup format');
      }

      pendingNotesRef.current.clear();
      doneIdsRef.current = nextDone;
      notesRef.current = nextNotes;
      setDoneIds(nextDone);
      setNotes(nextNotes);
      setNotesResetEpoch((prev) => prev + 1);
      persistStateNow(nextDone, nextNotes);
      setRestoreFeedback(
        `Restored ${nextDone.length} completed step${nextDone.length === 1 ? '' : 's'} and ${Object.keys(nextNotes).length} note${Object.keys(nextNotes).length === 1 ? '' : 's'}.`
      );
    } catch {
      setRestoreFeedback('Could not restore backup: please select a valid checklist JSON file.');
    }
  };

  const handleConfirmReset = () => {
    pendingNotesRef.current.clear();
    doneIdsRef.current = [];
    notesRef.current = {};
    setDoneIds([]);
    setNotes({});
    setNotesResetEpoch((prev) => prev + 1);
    persistStateNow([], {});
    setConfirmingReset(false);
    setRestoreFeedback('Cleared local checklist progress and research notes.');
  };

  const handleExportCsv = () => {
    const resolvedNotes = flushPendingNotes();
    downloadTextFile(
      '962-leek-road-archive-checklist.csv',
      buildChecklistCsv(CHECKLIST, doneIds, resolvedNotes),
      'text/csv;charset=utf-8'
    );
  };

  const completedCount = useMemo(
    () =>
      CHECKLIST.filter((item) => item.repositoryStatus === 'verified' || doneIdsSet.has(item.id))
        .length,
    [doneIdsSet]
  );
  const remainingCount = CHECKLIST.length - completedCount;

  const normalizedKeyword = useMemo(() => normalizeQuery(keyword), [keyword]);
  const keywordTokens = useMemo(
    () => (normalizedKeyword ? tokenizeQuery(normalizedKeyword) : []),
    [normalizedKeyword]
  );
  const notesForFiltering = normalizedKeyword ? notes : EMPTY_NOTES;

  const filteredItems = useMemo(() => {
    const haystacks = keywordTokens.length > 0 ? getChecklistHaystackMap() : null;
    return CHECKLIST.filter((item) => {
      const checked = item.repositoryStatus === 'verified' || doneIdsSet.has(item.id);
      if (statusFilter === 'completed' && !checked) return false;
      if (statusFilter === 'remaining' && checked) return false;
      if (keywordTokens.length === 0) return true;
      if (matchesPreNormalizedTokens(haystacks?.get(item.id) ?? '', keywordTokens)) {
        return true;
      }
      const noteText = notesForFiltering[item.id] ?? '';
      return (
        noteText.length > 0 &&
        matchesPreNormalizedTokens(normalizeSearchText(noteText), keywordTokens)
      );
    });
  }, [doneIdsSet, notesForFiltering, statusFilter, keywordTokens]);

  const parishOptions = useMemo(() => {
    const set = new Set<string>();
    for (const lead of UNCONFIRMED_LEADS) {
      if (lead.parish) set.add(lead.parish);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const repoOptions = useMemo(() => {
    const set = new Set<string>();
    for (const lead of UNCONFIRMED_LEADS) {
      if (lead.repositoryCode) set.add(lead.repositoryCode);
    }
    for (const task of FOLLOW_UP_TASKS) {
      if (task.repositoryCode) set.add(task.repositoryCode);
    }
    return [...set].sort((a, b) => formatRepositoryName(a).localeCompare(formatRepositoryName(b)));
  }, []);

  const secondaryLocalityOptions = useMemo(() => {
    const set = new Set<string>();
    for (const lead of SECONDARY_LEADS) {
      for (const tag of lead.localityTags) {
        set.add(tag);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const secondaryCategoryOptions = useMemo(() => {
    const set = new Set<SecondarySourceCategory>();
    for (const lead of SECONDARY_LEADS) {
      set.add(lead.sourceCategory);
    }
    return [...set].sort((a, b) =>
      SECONDARY_LEAD_CATEGORY_LABELS[a].localeCompare(SECONDARY_LEAD_CATEGORY_LABELS[b])
    );
  }, []);

  const filteredLeads = useMemo(() => {
    if (
      queueTypeFilter === 'followups' ||
      queueTypeFilter === 'homonyms' ||
      queueTypeFilter === 'secondary'
    ) {
      return [];
    }
    const haystacks = keywordTokens.length > 0 ? getUnconfirmedLeadHaystackMap() : null;
    return UNCONFIRMED_LEADS.filter((lead) => {
      if (parishFilter !== 'all' && lead.parish !== parishFilter) {
        return false;
      }
      if (repoFilter !== 'all' && lead.repositoryCode !== repoFilter) {
        return false;
      }
      if (keywordTokens.length === 0) return true;
      return matchesPreNormalizedTokens(haystacks?.get(lead.id) ?? '', keywordTokens);
    });
  }, [queueTypeFilter, parishFilter, repoFilter, keywordTokens]);

  const filteredFollowUps = useMemo(() => {
    if (
      queueTypeFilter === 'leads' ||
      queueTypeFilter === 'homonyms' ||
      queueTypeFilter === 'secondary'
    ) {
      return [];
    }
    if (parishFilter !== 'all') return [];
    const haystacks = keywordTokens.length > 0 ? getFollowUpTaskHaystackMap() : null;
    return FOLLOW_UP_TASKS.filter((task) => {
      if (repoFilter !== 'all' && task.repositoryCode !== repoFilter) {
        return false;
      }
      if (keywordTokens.length === 0) return true;
      return matchesPreNormalizedTokens(haystacks?.get(task.id) ?? '', keywordTokens);
    });
  }, [queueTypeFilter, parishFilter, repoFilter, keywordTokens]);

  const filteredHomonyms = useMemo(() => {
    if (
      queueTypeFilter === 'leads' ||
      queueTypeFilter === 'leads-and-followups' ||
      queueTypeFilter === 'followups' ||
      queueTypeFilter === 'secondary'
    ) {
      return [];
    }
    if (parishFilter !== 'all' || repoFilter !== 'all') return [];
    if (keywordTokens.length === 0) return EXCLUDED_HOMONYMS;
    const haystacks = getExcludedHomonymHaystackMap();
    return EXCLUDED_HOMONYMS.filter((homonym) =>
      matchesPreNormalizedTokens(haystacks.get(homonym.name) ?? '', keywordTokens)
    );
  }, [queueTypeFilter, parishFilter, repoFilter, keywordTokens]);

  const filteredSecondaryLeads = useMemo(() => {
    if (
      queueTypeFilter === 'leads' ||
      queueTypeFilter === 'leads-and-followups' ||
      queueTypeFilter === 'followups' ||
      queueTypeFilter === 'homonyms'
    ) {
      return [];
    }
    if (parishFilter !== 'all' || repoFilter !== 'all') return [];
    const haystacks = keywordTokens.length > 0 ? getSecondaryLeadHaystackMap() : null;
    return SECONDARY_LEADS.filter((lead) => {
      if (
        secondaryLocalityFilter !== 'all' &&
        !lead.localityTags.includes(secondaryLocalityFilter as (typeof lead.localityTags)[number])
      ) {
        return false;
      }
      if (secondaryCategoryFilter !== 'all' && lead.sourceCategory !== secondaryCategoryFilter) {
        return false;
      }
      if (keywordTokens.length === 0) return true;
      return matchesPreNormalizedTokens(haystacks?.get(lead.id) ?? '', keywordTokens);
    });
  }, [
    queueTypeFilter,
    parishFilter,
    repoFilter,
    secondaryLocalityFilter,
    secondaryCategoryFilter,
    keywordTokens,
  ]);

  const totalSecondaryPages = Math.max(
    1,
    Math.ceil(filteredSecondaryLeads.length / SECONDARY_LEADS_PER_PAGE)
  );
  const safeSecondaryPage = Math.min(secondaryPage, totalSecondaryPages);
  const visibleSecondaryLeads = useMemo(
    () =>
      isPrinting
        ? filteredSecondaryLeads
        : filteredSecondaryLeads.slice(
            (safeSecondaryPage - 1) * SECONDARY_LEADS_PER_PAGE,
            safeSecondaryPage * SECONDARY_LEADS_PER_PAGE
          ),
    [filteredSecondaryLeads, isPrinting, safeSecondaryPage]
  );

  // Reset secondary pagination to page 1 when filters or search query change
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional page reset on filter change
  useEffect(() => {
    setSecondaryPage(1);
  }, [
    queueTypeFilter,
    parishFilter,
    repoFilter,
    secondaryLocalityFilter,
    secondaryCategoryFilter,
    keyword,
  ]);

  // Sync secondary leads page to focusedSecondaryLead once it is present in filteredSecondaryLeads
  useEffect(() => {
    if (isPrinting || !focusedItemId || !focusedSecondaryLead || focusRequestNonce < 0) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastSyncedSecondaryPageFocusKeyRef.current === focusKey) return;
    const focusedIndex = filteredSecondaryLeads.findIndex(
      (lead) => getSecondaryLeadRecordId(lead.id) === focusedItemId
    );
    if (focusedIndex === -1) return;
    lastSyncedSecondaryPageFocusKeyRef.current = focusKey;
    setSecondaryPage(Math.floor(focusedIndex / SECONDARY_LEADS_PER_PAGE) + 1);
  }, [isPrinting, focusedItemId, focusedSecondaryLead, focusRequestNonce, filteredSecondaryLeads]);

  const secondaryRangeStart =
    filteredSecondaryLeads.length === 0
      ? 0
      : (safeSecondaryPage - 1) * SECONDARY_LEADS_PER_PAGE + 1;
  const secondaryRangeEnd = Math.min(
    safeSecondaryPage * SECONDARY_LEADS_PER_PAGE,
    filteredSecondaryLeads.length
  );

  const secondaryPageNumbers = useMemo(() => {
    if (totalSecondaryPages <= 7) {
      return Array.from({ length: totalSecondaryPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [1];
    const windowStart = Math.max(2, safeSecondaryPage - 1);
    const windowEnd = Math.min(totalSecondaryPages - 1, safeSecondaryPage + 1);
    if (windowStart > 2) pages.push('ellipsis-start');
    for (let p = windowStart; p <= windowEnd; p += 1) {
      pages.push(p);
    }
    if (windowEnd < totalSecondaryPages - 1) pages.push('ellipsis-end');
    pages.push(totalSecondaryPages);
    return pages;
  }, [safeSecondaryPage, totalSecondaryPages]);

  const totalQuarantinedCount =
    UNCONFIRMED_LEADS.length +
    FOLLOW_UP_TASKS.length +
    EXCLUDED_HOMONYMS.length +
    SECONDARY_LEADS.length;
  const visibleQuarantinedCount =
    filteredLeads.length +
    filteredFollowUps.length +
    filteredHomonyms.length +
    filteredSecondaryLeads.length;

  // Auto-switch between Archive Research Queue and Homeowner Checklist when controlled URL params or View all handoffs update
  const lastSubTabResetFocusNonceRef = useRef(focusRequestNonce);

  useEffect(() => {
    const hasControlledResearchFilter = Boolean(
      (controlledQueueTypeFilter !== undefined && controlledQueueTypeFilter !== 'all') ||
        controlledParishFilter ||
        controlledRepoFilter ||
        controlledSecondaryLocalityFilter ||
        controlledSecondaryCategoryFilter
    );
    const isNewNavigationHandoff =
      focusRequestNonce > 0 && focusRequestNonce !== lastSubTabResetFocusNonceRef.current;
    lastSubTabResetFocusNonceRef.current = focusRequestNonce;

    if (hasControlledResearchFilter) {
      setActiveSubTab('research');
    } else if (isNewNavigationHandoff && controlledQueueTypeFilter === 'all' && !focusedItemId) {
      setActiveSubTab('homeowner');
    }
  }, [
    controlledQueueTypeFilter,
    controlledParishFilter,
    controlledRepoFilter,
    controlledSecondaryLocalityFilter,
    controlledSecondaryCategoryFilter,
    focusedItemId,
    focusRequestNonce,
  ]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          ((focusedTask &&
            (isPrinting || activeSubTab === 'homeowner') &&
            filteredItems.some((item) => getChecklistRecordId(item.id) === focusedItemId)) ||
            (!isPrinting &&
              activeSubTab === 'research' &&
              ((focusedLead &&
                filteredLeads.some((lead) => getLeadRecordId(lead.id) === focusedItemId)) ||
                (focusedFollowUp &&
                  filteredFollowUps.some(
                    (task) => getFollowUpRecordId(task.id) === focusedItemId
                  )) ||
                (focusedHomonym &&
                  filteredHomonyms.some(
                    (homonym) => getExcludedHomonymRecordId(homonym.name) === focusedItemId
                  )) ||
                (focusedSecondaryLead &&
                  visibleSecondaryLeads.some(
                    (lead) => getSecondaryLeadRecordId(lead.id) === focusedItemId
                  )))))
      ),
    [
      focusedItemId,
      isPrinting,
      activeSubTab,
      focusedTask,
      focusedLead,
      focusedFollowUp,
      focusedHomonym,
      focusedSecondaryLead,
      filteredItems,
      filteredLeads,
      filteredFollowUps,
      filteredHomonyms,
      visibleSecondaryLeads,
    ]
  );

  useEffect(() => {
    if (!focusedItemId) {
      lastHandledFocusKeyRef.current = null;
      return;
    }
    if (
      !focusedTask &&
      !focusedLead &&
      !focusedFollowUp &&
      !focusedHomonym &&
      !focusedSecondaryLead
    ) {
      return;
    }
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === focusKey) return;
    lastHandledFocusKeyRef.current = focusKey;
    if (focusedTask) {
      setActiveSubTab('homeowner');
      if (isFocusedVisible) return;
      setStatusFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesChecklistQuery(focusedTask, q) ? '' : prev;
      });
    } else if (focusedLead) {
      setActiveSubTab('research');
      if (isFocusedVisible) return;
      setQueueTypeFilter('all');
      setParishFilter('all');
      setRepoFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesUnconfirmedLeadQuery(focusedLead, q) ? '' : prev;
      });
    } else if (focusedFollowUp) {
      setActiveSubTab('research');
      if (isFocusedVisible) return;
      setQueueTypeFilter('all');
      setParishFilter('all');
      setRepoFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesFollowUpTaskQuery(focusedFollowUp, q) ? '' : prev;
      });
    } else if (focusedHomonym) {
      setActiveSubTab('research');
      if (isFocusedVisible) return;
      setQueueTypeFilter('all');
      setParishFilter('all');
      setRepoFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesExcludedHomonymQuery(focusedHomonym, q) ? '' : prev;
      });
    } else if (focusedSecondaryLead) {
      setActiveSubTab('research');
      if (isFocusedVisible) return;
      setQueueTypeFilter('secondary');
      setParishFilter('all');
      setRepoFilter('all');
      setSecondaryLocalityFilter('all');
      setSecondaryCategoryFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesSecondaryLeadQuery(focusedSecondaryLead, q) ? '' : prev;
      });
    }
  }, [
    focusedItemId,
    focusRequestNonce,
    focusedTask,
    focusedLead,
    focusedFollowUp,
    focusedHomonym,
    focusedSecondaryLead,
    isFocusedVisible,
    setKeyword,
    setParishFilter,
    setQueueTypeFilter,
    setRepoFilter,
    setSecondaryCategoryFilter,
    setSecondaryLocalityFilter,
    setStatusFilter,
  ]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const checklistSubTabs: readonly AccessibleTabItem<ChecklistSubTab>[] = useMemo(
    () => [
      {
        id: 'homeowner',
        label: `Homeowner Checklist (${CHECKLIST.length})`,
      },
      {
        id: 'research',
        label: `Archive Research Queue (${totalQuarantinedCount})`,
      },
    ],
    [totalQuarantinedCount]
  );

  const showHomeownerTab = isPrinting || activeSubTab === 'homeowner';
  const showResearchTab = !isPrinting && activeSubTab === 'research';

  return (
    <div ref={listRef} className="space-y-4">
      {!isPrinting && (
        <div className="print-hidden flex flex-wrap items-center justify-between gap-2">
          <AccessibleTabList
            items={checklistSubTabs}
            activeId={activeSubTab}
            onSelect={setActiveSubTab}
            ariaLabel="Checklist views"
            idPrefix="checklist-subtab-"
            panelIdPrefix="checklist-subpanel-"
            className="inline-flex flex-wrap gap-1.5 rounded-xl bg-surface-muted p-1 border border-control-border"
            getTabClassName={(active) =>
              `px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-brick text-scrim-espresso shadow-card border border-blue-brick'
                  : 'bg-paper-bg text-ink-secondary border border-control-border hover:text-ink-primary hover:bg-surface-muted'
              }`
            }
            renderTabContent={(item) => <span>{item.label}</span>}
          />
        </div>
      )}

      {showHomeownerTab && (
        <section
          id="checklist-subpanel-homeowner"
          role={!isPrinting ? 'tabpanel' : undefined}
          aria-labelledby={!isPrinting ? 'checklist-subtab-homeowner' : undefined}
          className="bg-card-surface rounded-2xl border border-border-hairline shadow-card p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-semibold">
                Key Evidence &amp; Records for 962 Leek Road
              </h2>
              <p className="prose-measure text-ink-secondary">
                See what each key historical record proves about 962 Leek Road and track any records
                you have reviewed or obtained.
              </p>
            </div>
            <span
              aria-live="polite"
              role="status"
              className="font-mono-ref text-xs px-3 py-1 rounded-full bg-surface-muted text-blue-brick border border-control-border"
            >
              {completedCount} / {CHECKLIST.length} completed
            </span>
          </div>

          {/* Storage Error Alert */}
          {storageError && (
            <div
              role="alert"
              className="print-hidden rounded-lg bg-potteries-brick/10 border border-potteries-brick p-3.5 text-xs text-ink-primary flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 min-w-0">
                <TriangleExclamationPoint
                  className="w-4 h-4 text-potteries-brick shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{storageError}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => persistStateNow(doneIds, flushPendingNotes())}
                  className="px-2.5 py-1 min-h-[28px] rounded bg-potteries-brick text-scrim-espresso font-semibold hover:bg-potteries-brick-hover cursor-pointer"
                >
                  Retry save
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyBackup()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[28px] rounded bg-card-surface border border-control-border text-blue-brick font-semibold hover:bg-surface-muted cursor-pointer"
                >
                  {copiedBackup ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy backup</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Status Filter Pills, Keyword Filter & Data Utilities */}
          <div className="print-hidden space-y-3 pt-1 pb-2 border-b border-border-hairline">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SearchInput
                id="checklist-search"
                inputRef={searchInputRef}
                label="Filter archive checklist by keyword or reference"
                value={keyword}
                onChange={handleKeywordChange}
                placeholder="Filter checklist…"
                clearLabel="Clear checklist filter"
              />
              <span
                className="text-xs font-mono-ref text-ink-secondary"
                aria-live="polite"
                role="status"
              >
                Showing {filteredItems.length} of {CHECKLIST.length} archive tasks
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter checklist by status"
              >
                {(
                  [
                    { id: 'all', label: `All (${CHECKLIST.length})` },
                    { id: 'remaining', label: `Remaining (${remainingCount})` },
                    { id: 'completed', label: `Completed (${completedCount})` },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                          : 'bg-surface-muted text-ink-primary border-control-border hover:bg-border-hairline'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={restoreInputRef}
                  type="file"
                  accept="application/json,.json"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(e) => void handleRestoreFile(e)}
                  className="sr-only"
                  aria-label="Restore checklist backup JSON file"
                />
                {confirmingReset ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-potteries-brick/10 border border-potteries-brick px-2 py-1 text-xs">
                    <span className="font-mono-ref text-potteries-brick">
                      Clear notes &amp; ticks?
                    </span>
                    <button
                      ref={confirmResetBtnRef}
                      type="button"
                      onClick={handleConfirmReset}
                      className="px-2 py-0.5 min-h-[28px] rounded bg-potteries-brick text-scrim-espresso font-semibold cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="px-2 py-0.5 min-h-[28px] rounded bg-card-surface border border-control-border text-ink-primary cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <div ref={manageMenuContainerRef} className="relative">
                    <button
                      ref={manageTriggerRef}
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={manageMenuOpen}
                      aria-controls="checklist-manage-data-menu"
                      onClick={toggleManageMenu}
                      onKeyDown={handleManageTriggerKeyDown}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-control-border bg-paper-bg text-blue-brick text-xs font-semibold hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Manage data</span>
                      <ChevronDown
                        className={getRotatingChevronClass(manageMenuOpen)}
                        aria-hidden="true"
                      />
                    </button>
                    {manageMenuOpen && (
                      <div
                        ref={manageMenuRef}
                        id="checklist-manage-data-menu"
                        role="menu"
                        aria-label="Manage checklist data"
                        onKeyDown={handleManageMenuKeyDown}
                        className="popover-reveal absolute right-0 top-full mt-1.5 z-30 w-52 rounded-xl bg-card-surface border border-control-border shadow-floating p-1.5 space-y-0.5"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          tabIndex={-1}
                          onClick={() => {
                            handleExportCsv();
                            closeManageMenu(true);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted cursor-pointer text-left"
                        >
                          <Download className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                          <span>Export CSV</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          tabIndex={-1}
                          onClick={() => {
                            handleDownloadBackup();
                            closeManageMenu(true);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted cursor-pointer text-left"
                        >
                          <Download className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                          <span>Backup JSON</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          tabIndex={-1}
                          onClick={() => {
                            closeManageMenu(false);
                            restoreInputRef.current?.click();
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-muted cursor-pointer text-left"
                        >
                          <Upload className="w-3.5 h-3.5 text-blue-brick" aria-hidden="true" />
                          <span>Restore backup</span>
                        </button>
                        <hr className="my-1 border-0 border-t border-border-hairline" />
                        <button
                          type="button"
                          role="menuitem"
                          tabIndex={-1}
                          onClick={() => {
                            closeManageMenu(false);
                            setConfirmingReset(true);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-potteries-brick hover:bg-potteries-brick/10 cursor-pointer text-left"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reset progress</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {restoreFeedback && (
              <div
                role="status"
                aria-live="polite"
                className="text-xs font-mono-ref text-blue-brick bg-surface-muted border border-border-hairline rounded-lg px-3 py-1.5 flex items-center justify-between gap-2"
              >
                <span>{restoreFeedback}</span>
                <button
                  type="button"
                  onClick={() => setRestoreFeedback(null)}
                  className="text-potteries-brick hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {focusedLabel && (
            <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
              Showing search match: <strong>{focusedLabel}</strong>
            </SearchMatchBanner>
          )}

          {filteredItems.length === 0 ? (
            <EmptyFilterState
              message={
                keyword.trim()
                  ? `No archive checklist tasks match “${keyword.trim()}”.`
                  : statusFilter === 'completed'
                    ? 'No checklist steps have been marked completed yet.'
                    : 'All archive checklist steps are marked completed.'
              }
              resetLabel="Show all tasks"
              onReset={() => {
                setStatusFilter('all');
                handleKeywordChange('');
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const checked = item.repositoryStatus === 'verified' || doneIdsSet.has(item.id);
                const recordId = getChecklistRecordId(item.id);
                return (
                  <ChecklistStepCard
                    key={item.id}
                    item={item}
                    checked={checked}
                    isFocused={focusedItemId === recordId}
                    savedNote={notes[item.id] ?? ''}
                    resetEpoch={notesResetEpoch}
                    pendingNotesRef={pendingNotesRef}
                    onToggle={toggleChecklist}
                    onCommitNote={commitNote}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Archive Research Queue (Leads, Open Checks, Community Mentions, Lookalike Places) */}
      {showResearchTab && (
        <section
          id="checklist-subpanel-research"
          role="tabpanel"
          aria-labelledby="checklist-subtab-research"
          className="print-hidden bg-paper-bg rounded-2xl border border-border-hairline p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-surface-muted text-brass-gold border border-control-border">
                <ShieldExclamationPoint className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Research in progress</span>
              </div>
              <h2 id="quarantined-leads-heading" className="text-xl font-semibold text-ink-primary">
                Archive Research Queue
              </h2>
              <p className="prose-measure text-sm text-ink-secondary">
                Unconfirmed leads, open archive checks, community mentions, and ruled-out lookalike
                places are kept separate from the verified Residents register and Timeline until
                confirmed against an original or official record.
              </p>
            </div>
            <span
              aria-live="polite"
              role="status"
              className="font-mono-ref text-xs px-3 py-1 rounded-full bg-surface-muted text-ink-secondary border border-control-border"
            >
              Showing {visibleQuarantinedCount} of {totalQuarantinedCount} leads &amp; checks
            </span>
          </div>

          <div className="print-hidden space-y-2.5 pt-1 pb-2 border-b border-border-hairline">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SearchInput
                id="checklist-research-search"
                inputRef={searchInputRef}
                label="Filter archive research queue by keyword or reference"
                value={keyword}
                onChange={handleKeywordChange}
                placeholder="Filter leads, mentions, or archive references…"
                clearLabel="Clear research queue filter"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter leads and checks by type"
              >
                {(
                  [
                    { id: 'all', label: `All (${totalQuarantinedCount})` },
                    { id: 'leads', label: `Leads to Check (${UNCONFIRMED_LEADS.length})` },
                    { id: 'secondary', label: `Community Mentions (${SECONDARY_LEADS.length})` },
                    { id: 'followups', label: `Open Checks (${FOLLOW_UP_TASKS.length})` },
                    { id: 'homonyms', label: `Lookalike Places (${EXCLUDED_HOMONYMS.length})` },
                  ] as const
                ).map((chip) => {
                  const active = queueTypeFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setQueueTypeFilter(chip.id);
                        if (chip.id === 'all') {
                          if (parishFilter !== 'all') setParishFilter('all');
                          if (repoFilter !== 'all') setRepoFilter('all');
                          if (secondaryLocalityFilter !== 'all') setSecondaryLocalityFilter('all');
                          if (secondaryCategoryFilter !== 'all') setSecondaryCategoryFilter('all');
                          return;
                        }
                        if (
                          (chip.id === 'followups' ||
                            chip.id === 'homonyms' ||
                            chip.id === 'secondary') &&
                          parishFilter !== 'all'
                        ) {
                          setParishFilter('all');
                        }
                        if (
                          (chip.id === 'homonyms' || chip.id === 'secondary') &&
                          repoFilter !== 'all'
                        ) {
                          setRepoFilter('all');
                        }
                        if (chip.id !== 'secondary') {
                          if (secondaryLocalityFilter !== 'all') setSecondaryLocalityFilter('all');
                          if (secondaryCategoryFilter !== 'all') setSecondaryCategoryFilter('all');
                        }
                      }}
                      className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#7A5714] text-white border-[#7A5714]'
                          : 'bg-surface-muted text-ink-primary border-control-border hover:bg-border-hairline'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {queueTypeFilter !== 'all' && queueTypeFilter !== 'homonyms' && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {parishOptions.length > 0 && queueTypeFilter === 'leads' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-mono-ref text-ink-secondary">Parish:</span>
                    {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label="Filter leads by parish"
                    >
                      <button
                        type="button"
                        aria-pressed={parishFilter === 'all'}
                        onClick={() => setParishFilter('all')}
                        className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                          parishFilter === 'all'
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        All parishes
                      </button>
                      {parishOptions.map((parish) => {
                        const active = parishFilter === parish;
                        return (
                          <button
                            key={parish}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setParishFilter(parish)}
                            className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                              active
                                ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                                : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            {parish}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {repoOptions.length > 0 &&
                  (queueTypeFilter === 'leads' ||
                    queueTypeFilter === 'leads-and-followups' ||
                    queueTypeFilter === 'followups') && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-mono-ref text-ink-secondary">
                        Archive source:
                      </span>
                      {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
                      <div
                        className="flex flex-wrap gap-1.5"
                        role="group"
                        aria-label="Filter leads and checks by archive source"
                      >
                        <button
                          type="button"
                          aria-pressed={repoFilter === 'all'}
                          onClick={() => setRepoFilter('all')}
                          className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                            repoFilter === 'all'
                              ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                              : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          All archives
                        </button>
                        {repoOptions.map((code) => {
                          const active = repoFilter === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setRepoFilter(code)}
                              className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                                  : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                              }`}
                            >
                              {formatRepositoryName(code)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {queueTypeFilter === 'secondary' && secondaryLocalityOptions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-mono-ref text-ink-secondary">
                      Corridor locality:
                    </span>
                    {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label="Filter community mentions by corridor locality"
                    >
                      <button
                        type="button"
                        aria-pressed={secondaryLocalityFilter === 'all'}
                        onClick={() => setSecondaryLocalityFilter('all')}
                        className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                          secondaryLocalityFilter === 'all'
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        All localities
                      </button>
                      {secondaryLocalityOptions.map((locality) => {
                        const active = secondaryLocalityFilter === locality;
                        return (
                          <button
                            key={locality}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSecondaryLocalityFilter(locality)}
                            className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                              active
                                ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                                : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            {locality}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {queueTypeFilter === 'secondary' && secondaryCategoryOptions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-mono-ref text-ink-secondary">Category:</span>
                    {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label="Filter community mentions by source category"
                    >
                      <button
                        type="button"
                        aria-pressed={secondaryCategoryFilter === 'all'}
                        onClick={() => setSecondaryCategoryFilter('all')}
                        className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                          secondaryCategoryFilter === 'all'
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        All categories
                      </button>
                      {secondaryCategoryOptions.map((category) => {
                        const active = secondaryCategoryFilter === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSecondaryCategoryFilter(category)}
                            className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                              active
                                ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                                : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            {SECONDARY_LEAD_CATEGORY_LABELS[category]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {focusedLabel && !focusedTask && (
            <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
              Showing search match: <strong>{focusedLabel}</strong>
            </SearchMatchBanner>
          )}

          {visibleQuarantinedCount === 0 ? (
            <EmptyFilterState
              message="No leads or open archive checks match the active filter."
              resetLabel="Show all leads and checks"
              onReset={() => {
                setQueueTypeFilter('all');
                setParishFilter('all');
                setRepoFilter('all');
                setSecondaryLocalityFilter('all');
                setSecondaryCategoryFilter('all');
                handleKeywordChange('');
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredLeads.map((lead) => (
                <UnconfirmedLeadCard
                  key={lead.id}
                  lead={lead}
                  isFocused={focusedItemId === getLeadRecordId(lead.id)}
                />
              ))}

              {filteredFollowUps.map((task) => (
                <FollowUpTaskCard
                  key={task.id}
                  task={task}
                  isFocused={focusedItemId === getFollowUpRecordId(task.id)}
                />
              ))}

              {filteredSecondaryLeads.length > 0 && (
                <div className="pt-3 mt-3 border-t border-border-hairline space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-ink-primary">
                        Community and blog mentions ({filteredSecondaryLeads.length})
                      </h3>
                      <p className="text-copy-secondary text-ink-secondary max-w-[65ch]">
                        Local history blogs, heritage society posts, museum essays, and community
                        threads kept separate until corroborated against primary archival records.
                      </p>
                    </div>
                    {!isPrinting && totalSecondaryPages > 1 && (
                      <span className="text-xs font-mono-ref tabular-nums text-ink-secondary">
                        Showing {secondaryRangeStart}–{secondaryRangeEnd} of{' '}
                        {filteredSecondaryLeads.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-3">
                    {visibleSecondaryLeads.map((lead) => (
                      <SecondaryLeadCard
                        key={lead.id}
                        lead={lead}
                        isFocused={focusedItemId === getSecondaryLeadRecordId(lead.id)}
                      />
                    ))}
                  </div>
                  {!isPrinting && totalSecondaryPages > 1 && (
                    <nav
                      aria-label="Community mentions pagination"
                      className="print-hidden flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-hairline"
                    >
                      <button
                        type="button"
                        disabled={safeSecondaryPage <= 1}
                        onClick={() => setSecondaryPage(Math.max(1, safeSecondaryPage - 1))}
                        className="inline-flex items-center justify-center px-3.5 py-1.5 min-h-[40px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <div className="flex flex-wrap items-center gap-1">
                        {secondaryPageNumbers.map((entry) =>
                          typeof entry === 'number' ? (
                            <button
                              key={entry}
                              type="button"
                              aria-current={entry === safeSecondaryPage ? 'page' : undefined}
                              onClick={() => setSecondaryPage(entry)}
                              className={`min-w-[36px] min-h-[36px] px-2 rounded-lg text-xs font-mono-ref font-semibold transition-colors cursor-pointer ${
                                entry === safeSecondaryPage
                                  ? 'bg-ink-primary text-scrim-espresso'
                                  : 'bg-card-surface text-ink-primary border border-control-border hover:bg-surface-muted'
                              }`}
                            >
                              {entry}
                            </button>
                          ) : (
                            <span
                              key={entry}
                              aria-hidden="true"
                              className="px-1.5 text-xs text-ink-secondary"
                            >
                              …
                            </span>
                          )
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={safeSecondaryPage >= totalSecondaryPages}
                        onClick={() =>
                          setSecondaryPage(Math.min(totalSecondaryPages, safeSecondaryPage + 1))
                        }
                        className="inline-flex items-center justify-center px-3.5 py-1.5 min-h-[40px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </div>
              )}

              {filteredHomonyms.length > 0 && (
                <div className="pt-3 mt-3 border-t border-border-hairline space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-ink-primary">
                        Ruled-out lookalike places ({filteredHomonyms.length})
                      </h3>
                      <p className="text-copy-secondary text-ink-secondary max-w-[65ch]">
                        Same-named places and streets outside Bucknall ruled out during archive
                        verification so they are never mixed up with Trent Terrace, Bucknall.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredHomonyms.map((homonym) => {
                      const recordId = getExcludedHomonymRecordId(homonym.name);
                      return (
                        <ExcludedHomonymCard
                          key={recordId}
                          homonym={homonym}
                          isFocused={focusedItemId === recordId}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
