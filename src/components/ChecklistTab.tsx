import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Lock,
  RotateCcw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import {
  type ChangeEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CHECKLIST, FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import { SOURCES } from '../data/sources';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { copyTextToClipboard } from '../utils/citationFormat';
import { buildChecklistCsv, buildChecklistJson, downloadTextFile } from '../utils/dataExport';
import { getChecklistRecordId, getFollowUpRecordId, getLeadRecordId } from '../utils/recordIds';
import {
  matchesChecklistQuery,
  matchesFollowUpTaskQuery,
  matchesUnconfirmedLeadQuery,
  normalizeQuery,
} from '../utils/searchPredicates';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { SearchInput } from './SearchInput';

const STORAGE_KEY = 'leek962-checklist';

type StatusFilter = 'all' | 'remaining' | 'completed';
type QueueTypeFilter = 'all' | 'leads' | 'followups';

interface ChecklistStorageV2 {
  version: 2;
  doneIds: string[];
  notes: Record<string, string>;
}

interface ChecklistTabProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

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

export default function ChecklistTab({
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  onClearFocus,
  onReturnToSearch,
}: ChecklistTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const initialState = useMemo(() => loadInitialChecklistState(), []);
  const [doneIds, setDoneIds] = useState<string[]>(initialState.doneIds);
  const [notes, setNotes] = useState<Record<string, string>>(initialState.notes);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [queueTypeFilter, setQueueTypeFilter] = useState<QueueTypeFilter>('all');
  const [queueFacetFilter, setQueueFacetFilter] = useState<string>('all');
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const listRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const lastQueryFocusNonceRef = useRef(0);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setKeyword(initialQuery ?? '');
      if (
        initialQuery != null &&
        focusRequestNonce > 0 &&
        lastQueryFocusNonceRef.current !== focusRequestNonce
      ) {
        lastQueryFocusNonceRef.current = focusRequestNonce;
        searchInputRef.current?.focus();
      }
    }
  }, [initialQuery, focusRequestNonce]);

  const handleKeywordChange = (next: string) => {
    setKeyword(next);
    onQueryChange?.(next);
  };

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

  const focusedLabel = focusedTask?.title ?? focusedLead?.title ?? focusedFollowUp?.subject ?? null;

  const persistState = useCallback((nextDone: string[], nextNotes: Record<string, string>) => {
    const payload: ChecklistStorageV2 = {
      version: 2,
      doneIds: nextDone,
      notes: nextNotes,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setStorageError(null);
    } catch {
      setStorageError(
        'Could not save checklist progress to browser storage (storage full or restricted). Use Copy backup or Backup JSON to avoid losing notes.'
      );
    }
  }, []);

  useEffect(() => {
    persistState(doneIds, notes);
  }, [doneIds, notes, persistState]);

  const isItemCompleted = (itemId: string) => {
    const item = CHECKLIST.find((entry) => entry.id === itemId);
    return item?.repositoryStatus === 'verified' || doneIds.includes(itemId);
  };

  const toggleChecklist = (id: string) => {
    const item = CHECKLIST.find((entry) => entry.id === id);
    if (item?.repositoryStatus === 'verified') return;
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const updateNote = (id: string, value: string) => {
    setNotes((prev) => {
      if (!value) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: value };
    });
  };

  const handleCopyBackup = async () => {
    const payload: ChecklistStorageV2 = { version: 2, doneIds, notes };
    const ok = await copyTextToClipboard(JSON.stringify(payload, null, 2));
    if (ok) {
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 1800);
    }
  };

  const handleDownloadBackup = () => {
    const payload: ChecklistStorageV2 = { version: 2, doneIds, notes };
    downloadTextFile(
      '962-leek-road-checklist-backup.json',
      JSON.stringify(payload, null, 2),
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

      setDoneIds(nextDone);
      setNotes(nextNotes);
      setRestoreFeedback(
        `Restored ${nextDone.length} completed step${nextDone.length === 1 ? '' : 's'} and ${Object.keys(nextNotes).length} note${Object.keys(nextNotes).length === 1 ? '' : 's'}.`
      );
    } catch {
      setRestoreFeedback('Could not restore backup: please select a valid checklist JSON file.');
    }
  };

  const handleConfirmReset = () => {
    setDoneIds([]);
    setNotes({});
    setConfirmingReset(false);
    setRestoreFeedback('Cleared local checklist progress and research notes.');
  };

  const handleExportCsv = () => {
    downloadTextFile(
      '962-leek-road-archive-checklist.csv',
      buildChecklistCsv(CHECKLIST, doneIds, notes),
      'text/csv;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      '962-leek-road-archive-checklist.json',
      buildChecklistJson(CHECKLIST, doneIds, notes),
      'application/json;charset=utf-8'
    );
  };

  const completedCount = CHECKLIST.filter((item) => isItemCompleted(item.id)).length;
  const remainingCount = CHECKLIST.length - completedCount;

  const filteredItems = useMemo(() => {
    const q = normalizeQuery(keyword);
    return CHECKLIST.filter((item) => {
      const checked = item.repositoryStatus === 'verified' || doneIds.includes(item.id);
      if (statusFilter === 'completed' && !checked) return false;
      if (statusFilter === 'remaining' && checked) return false;
      if (!q) return true;
      const noteText = notes[item.id] ?? '';
      return matchesChecklistQuery(item, q) || noteText.toLowerCase().includes(q);
    });
  }, [doneIds, notes, statusFilter, keyword]);

  const queueFacets = useMemo(() => {
    const set = new Set<string>();
    for (const lead of UNCONFIRMED_LEADS) {
      set.add(lead.parish);
      set.add(lead.repositoryCode);
    }
    for (const task of FOLLOW_UP_TASKS) {
      set.add(task.repositoryCode);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const filteredLeads = useMemo(() => {
    if (queueTypeFilter === 'followups') return [];
    const q = normalizeQuery(keyword);
    return UNCONFIRMED_LEADS.filter((lead) => {
      if (
        queueFacetFilter !== 'all' &&
        lead.parish !== queueFacetFilter &&
        lead.repositoryCode !== queueFacetFilter
      ) {
        return false;
      }
      return matchesUnconfirmedLeadQuery(lead, q);
    });
  }, [queueTypeFilter, queueFacetFilter, keyword]);

  const filteredFollowUps = useMemo(() => {
    if (queueTypeFilter === 'leads') return [];
    const q = normalizeQuery(keyword);
    return FOLLOW_UP_TASKS.filter((task) => {
      if (queueFacetFilter !== 'all' && task.repositoryCode !== queueFacetFilter) {
        return false;
      }
      return matchesFollowUpTaskQuery(task, q);
    });
  }, [queueTypeFilter, queueFacetFilter, keyword]);

  const totalQuarantinedCount = UNCONFIRMED_LEADS.length + FOLLOW_UP_TASKS.length;
  const visibleQuarantinedCount = filteredLeads.length + filteredFollowUps.length;

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          ((focusedTask &&
            filteredItems.some((item) => getChecklistRecordId(item.id) === focusedItemId)) ||
            (focusedLead &&
              filteredLeads.some((lead) => getLeadRecordId(lead.id) === focusedItemId)) ||
            (focusedFollowUp &&
              filteredFollowUps.some((task) => getFollowUpRecordId(task.id) === focusedItemId)))
      ),
    [
      focusedItemId,
      focusedTask,
      focusedLead,
      focusedFollowUp,
      filteredItems,
      filteredLeads,
      filteredFollowUps,
    ]
  );

  useEffect(() => {
    if (!focusedItemId || isFocusedVisible) return;
    if (focusedTask) {
      setStatusFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesChecklistQuery(focusedTask, q) ? '' : prev;
      });
    } else if (focusedLead) {
      setQueueTypeFilter('all');
      setQueueFacetFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesUnconfirmedLeadQuery(focusedLead, q) ? '' : prev;
      });
    } else if (focusedFollowUp) {
      setQueueTypeFilter('all');
      setQueueFacetFilter('all');
      setKeyword((prev) => {
        const q = normalizeQuery(prev);
        return q && !matchesFollowUpTaskQuery(focusedFollowUp, q) ? '' : prev;
      });
    }
  }, [focusedItemId, focusedTask, focusedLead, focusedFollowUp, isFocusedVisible]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  return (
    <div ref={listRef} className="space-y-6">
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold">Decisive Offline Archive Checklist</h2>
            <p className="prose-measure text-[#57524C]">
              Tick off steps as you obtain the 1910 Valuation Survey, 1950s renumbering schedule,
              and £7 HMLR Title Register.
            </p>
          </div>
          <span
            aria-live="polite"
            role="status"
            className="font-mono-ref text-xs px-3 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A] border border-[#8C8377]"
          >
            {completedCount} / {CHECKLIST.length} completed
          </span>
        </div>

        {/* Storage Error Alert */}
        {storageError && (
          <div
            role="alert"
            className="print-hidden rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E] p-3.5 text-xs text-[#1E1C1A] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 min-w-0">
              <AlertTriangle
                className="w-4 h-4 text-[#9E3B2E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{storageError}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => persistState(doneIds, notes)}
                className="px-2.5 py-1 min-h-[28px] rounded bg-[#9E3B2E] text-white font-semibold hover:bg-[#822F24] cursor-pointer"
              >
                Retry save
              </button>
              <button
                type="button"
                onClick={() => void handleCopyBackup()}
                className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[28px] rounded bg-white border border-[#8C8377] text-[#2B3A4A] font-semibold hover:bg-[#EFEAE0] cursor-pointer"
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
        <div className="print-hidden space-y-3 pt-1 pb-2 border-b border-[#DFD8CC]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchInput
              id="checklist-search"
              inputRef={searchInputRef}
              label="Filter archive checklist by keyword or reference"
              value={keyword}
              onChange={handleKeywordChange}
              placeholder="Filter checklist by keyword, reference or notes…"
              clearLabel="Clear checklist filter"
            />
            <span className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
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
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#EFEAE0] text-[#1E1C1A] border-[#8C8377] hover:bg-[#DFD8CC]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8C8377] bg-[#F7F4EE] text-[#2B3A4A] text-xs font-mono-ref hover:bg-[#EFEAE0] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8C8377] bg-[#F7F4EE] text-[#2B3A4A] text-xs font-mono-ref hover:bg-[#EFEAE0] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8C8377] bg-white text-[#2B3A4A] text-xs font-mono-ref hover:bg-[#EFEAE0] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Backup</span>
              </button>
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8C8377] bg-white text-[#2B3A4A] text-xs font-mono-ref hover:bg-[#EFEAE0] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore</span>
              </button>
              <input
                ref={restoreInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleRestoreFile(e)}
                className="sr-only"
                aria-label="Restore checklist backup JSON file"
              />
              {confirmingReset ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E] px-2 py-1 text-xs">
                  <span className="font-mono-ref text-[#9E3B2E]">Clear notes &amp; ticks?</span>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="px-2 py-0.5 min-h-[24px] rounded bg-[#9E3B2E] text-white font-semibold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-2 py-0.5 min-h-[24px] rounded bg-white border border-[#8C8377] text-[#1E1C1A] cursor-pointer"
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8C8377] bg-white text-[#9E3B2E] text-xs font-mono-ref hover:bg-[#9E3B2E]/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {restoreFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="text-xs font-mono-ref text-[#2B3A4A] bg-[#EFEAE0] border border-[#DFD8CC] rounded-lg px-3 py-1.5 flex items-center justify-between gap-2"
            >
              <span>{restoreFeedback}</span>
              <button
                type="button"
                onClick={() => setRestoreFeedback(null)}
                className="text-[#9E3B2E] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>

        {focusedLabel && (
          <div
            role="status"
            className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
          >
            <span>
              Showing search match: <strong>{focusedLabel}</strong>
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {onReturnToSearch && (
                <button
                  type="button"
                  onClick={onReturnToSearch}
                  className="font-semibold text-[#2B3A4A] hover:underline cursor-pointer min-h-[24px] py-0.5"
                >
                  Return to search
                </button>
              )}
              {onClearFocus && (
                <button
                  type="button"
                  onClick={onClearFocus}
                  className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer min-h-[24px] py-0.5"
                >
                  Dismiss highlight
                </button>
              )}
            </div>
          </div>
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
              const isRepoVerified = item.repositoryStatus === 'verified';
              const checked = isRepoVerified || doneIds.includes(item.id);
              const recordId = getChecklistRecordId(item.id);
              const isFocused = focusedItemId === recordId;
              const noteId = `checklist-note-${item.id}`;
              const noteValue = notes[item.id] ?? '';
              return (
                <div
                  key={item.id}
                  data-record-id={recordId}
                  tabIndex={-1}
                  data-completed={checked ? 'true' : 'false'}
                  className={`scroll-target-record rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                    isFocused
                      ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                      : checked
                        ? 'bg-[#EFEAE0] border-[#8C8377] border-l-4 border-l-[#9E3B2E]'
                        : 'bg-[#F7F4EE] border-[#8C8377] hover:border-[#9E3B2E]'
                  }`}
                >
                  {/* biome-ignore lint/a11y/useSemanticElements: full-card interactive toggle preserves ARIA checkbox semantics */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-disabled={isRepoVerified ? 'true' : undefined}
                    onClick={() => toggleChecklist(item.id)}
                    className={`w-full text-left p-4 flex items-start gap-3 ${
                      isRepoVerified ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2
                        className="w-5 h-5 text-[#9E3B2E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-5 h-5 text-[#57524C] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                          {item.priority}
                        </span>
                        {isRepoVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono-ref px-2 py-0.5 rounded bg-[#2B593F] text-white">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            <span>Verified in repository</span>
                          </span>
                        )}
                        <span
                          className={`text-base font-bold text-[#1E1C1A] ${checked ? 'line-through' : ''}`}
                        >
                          {item.title}
                        </span>
                      </div>
                      <p className="text-copy-meta font-mono-ref text-[#9E3B2E]">
                        {item.reference}
                      </p>
                      <p className="prose-measure text-[#57524C]">{item.detail}</p>
                    </div>
                  </button>
                  <div className="px-4 pt-1.5 pb-3 pl-12 flex items-center gap-1.5 flex-wrap min-w-0">
                    <CitationList
                      sourceIds={item.sourceIds}
                      sources={SOURCES}
                      compact
                      maxVisible={3}
                    />
                  </div>
                  <div className="px-4 pb-3.5 pl-12 print-hidden">
                    <label
                      htmlFor={noteId}
                      className="block text-[11px] font-mono-ref uppercase tracking-wider text-[#57524C] mb-1"
                    >
                      Research notes
                    </label>
                    <textarea
                      id={noteId}
                      rows={noteValue ? 2 : 1}
                      value={noteValue}
                      onChange={(e) => updateNote(item.id, e.target.value)}
                      placeholder="Add archive reference numbers, call slips, or personal findings…"
                      className="w-full rounded-lg border border-[#DFD8CC] bg-white px-3 py-1.5 text-xs text-[#1E1C1A] placeholder:text-[#8C8377] focus:border-[#2B3A4A] focus:outline-none"
                    />
                  </div>
                  {noteValue && (
                    <div className="hidden print:block px-4 pb-3 pl-12 text-xs text-[#1E1C1A]">
                      <strong>Research notes:</strong> {noteValue}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quarantined Unverified Leads & Follow-Up Queue */}
      <section
        aria-labelledby="quarantined-leads-heading"
        className="print-hidden bg-[#FAF8F4] rounded-xl border border-[#C9B99B] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-ref uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EFEAE0] text-[#7A5714] border border-[#C9B99B]">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quarantined Research Queue</span>
            </div>
            <h2 id="quarantined-leads-heading" className="text-xl font-semibold text-[#1E1C1A]">
              Unverified Leads &amp; Follow-Up Queue
            </h2>
            <p className="prose-measure text-sm text-[#57524C]">
              Secondary-only leads and open archival verification tasks are kept strictly separate
              from the verified Residents register and Timeline until corroborated against a primary
              or official record.
            </p>
          </div>
          <span
            aria-live="polite"
            role="status"
            className="font-mono-ref text-xs px-3 py-1 rounded-full bg-[#EFEAE0] text-[#57524C] border border-[#C9B99B]"
          >
            Showing {visibleQuarantinedCount} of {totalQuarantinedCount} quarantined items
          </span>
        </div>

        <div className="print-hidden flex flex-wrap items-center justify-between gap-2 pt-1 pb-2 border-b border-[#DFD8CC]">
          {/* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */}
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter quarantined queue by type"
          >
            {(
              [
                { id: 'all', label: `All Quarantined (${totalQuarantinedCount})` },
                { id: 'leads', label: `Unverified Leads (${UNCONFIRMED_LEADS.length})` },
                { id: 'followups', label: `Follow-Up Tasks (${FOLLOW_UP_TASKS.length})` },
              ] as const
            ).map((chip) => {
              const active = queueTypeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setQueueTypeFilter(chip.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#7A5714] text-white border-[#7A5714]'
                      : 'bg-[#EFEAE0] text-[#1E1C1A] border-[#C9B99B] hover:bg-[#E5DEC9]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {queueFacets.length > 1 && (
            /* biome-ignore lint/a11y/useSemanticElements: button toggle group uses ARIA group */
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter quarantined queue by parish or repository"
            >
              <button
                type="button"
                aria-pressed={queueFacetFilter === 'all'}
                onClick={() => setQueueFacetFilter('all')}
                className={`px-2.5 py-1 min-h-[32px] rounded-full text-[11px] font-mono-ref border cursor-pointer transition-colors ${
                  queueFacetFilter === 'all'
                    ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                    : 'bg-white text-[#57524C] border-[#C9B99B] hover:bg-[#EFEAE0]'
                }`}
              >
                All parishes/repos
              </button>
              {queueFacets.map((facet) => {
                const active = queueFacetFilter === facet;
                return (
                  <button
                    key={facet}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setQueueFacetFilter(facet)}
                    className={`px-2.5 py-1 min-h-[32px] rounded-full text-[11px] font-mono-ref border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-white text-[#57524C] border-[#C9B99B] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {facet}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {visibleQuarantinedCount === 0 ? (
          <EmptyFilterState
            message="No quarantined unverified leads or follow-up tasks match the active filter."
            resetLabel="Show all quarantined items"
            onReset={() => {
              setQueueTypeFilter('all');
              setQueueFacetFilter('all');
              handleKeywordChange('');
            }}
          />
        ) : (
          <div className="space-y-3">
            {filteredLeads.map((lead) => {
              const recordId = getLeadRecordId(lead.id);
              const isFocused = focusedItemId === recordId;
              return (
                <article
                  key={lead.id}
                  data-record-id={recordId}
                  tabIndex={-1}
                  className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                    isFocused
                      ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                      : 'bg-white border-[#C9B99B] border-l-4 border-l-[#9A6E1C]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9A6E1C] text-white">
                      Unverified Lead: Secondary Source Only
                    </span>
                    <span className="text-[11px] font-mono-ref px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] border border-[#C9B99B]">
                      {lead.repositoryCode} · {lead.parish}
                    </span>
                    <span className="text-[11px] font-mono-ref px-2 py-0.5 rounded bg-[#F7F4EE] text-[#57524C] border border-[#DFD8CC]">
                      Status: {lead.transcriptionStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-medium text-[#1E1C1A]">{lead.title}</h3>
                  {lead.archiveReference.trim().toLowerCase() !==
                    lead.title.trim().toLowerCase() && (
                    <p className="text-copy-meta font-mono-ref text-[#7A5714]">
                      {lead.archiveReference}
                    </p>
                  )}
                  <p className="prose-measure text-sm text-[#57524C]">{lead.summary}</p>
                  {lead.notes && (
                    <p className="text-xs text-[#57524C] bg-[#F7F4EE] border border-[#DFD8CC] rounded-lg px-3 py-2">
                      <strong className="text-[#1E1C1A]">Verification gate:</strong> {lead.notes}
                    </p>
                  )}
                  <div className="pt-1 flex items-center gap-1.5 flex-wrap min-w-0">
                    <CitationList
                      sourceIds={lead.sourceIds}
                      sources={SOURCES}
                      compact
                      maxVisible={3}
                    />
                  </div>
                </article>
              );
            })}

            {filteredFollowUps.map((task) => {
              const recordId = getFollowUpRecordId(task.id);
              const isFocused = focusedItemId === recordId;
              return (
                <article
                  key={task.id}
                  data-record-id={recordId}
                  tabIndex={-1}
                  className={`scroll-target-record rounded-xl border p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                    isFocused
                      ? 'bg-[#9E3B2E]/10 border-[#9E3B2E] ring-2 ring-[#9E3B2E]'
                      : 'bg-white border-[#C9B99B] border-l-4 border-l-[#6B6258]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-ref uppercase px-2 py-0.5 rounded bg-[#6B6258] text-white">
                      Pending Follow-Up
                    </span>
                    <span className="text-[11px] font-mono-ref px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] border border-[#C9B99B]">
                      {task.repositoryCode}
                      {task.relatedOldNo ? ` · ${task.relatedOldNo} Trent Terrace` : ''}
                    </span>
                  </div>
                  <h3 className="text-base font-medium text-[#1E1C1A]">{task.subject}</h3>
                  <p className="text-copy-meta font-mono-ref text-[#7A5714]">
                    {task.archiveReference}
                  </p>
                  <p className="prose-measure text-sm text-[#57524C]">{task.notes}</p>
                  <div className="pt-1 flex items-center gap-1.5 flex-wrap min-w-0">
                    <CitationList
                      sourceIds={task.sourceIds}
                      sources={SOURCES}
                      compact
                      maxVisible={3}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
