import { CheckCircle2, Circle } from 'lucide-react';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CHECKLIST } from '../data/checklistData';
import { SOURCES } from '../data/sources';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { getChecklistRecordId } from '../utils/recordIds';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';

const STORAGE_KEY = 'leek962-checklist';

type StatusFilter = 'all' | 'remaining' | 'completed';

interface ChecklistTabProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

export default function ChecklistTab({
  focusedItemId,
  focusRequestNonce = 0,
  onClearFocus,
  onReturnToSearch,
}: ChecklistTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const listRef = useRef<HTMLDivElement | null>(null);

  const focusedTask = useMemo(
    () =>
      focusedItemId
        ? (CHECKLIST.find((item) => getChecklistRecordId(item.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore storage errors
    }
  }, [doneIds]);

  const isItemCompleted = (itemId: string) => {
    const item = CHECKLIST.find((entry) => entry.id === itemId);
    return item?.repositoryStatus === 'verified' || doneIds.includes(itemId);
  };

  const toggleChecklist = (id: string) => {
    const item = CHECKLIST.find((entry) => entry.id === id);
    if (item?.repositoryStatus === 'verified') return;
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const completedCount = CHECKLIST.filter((item) => isItemCompleted(item.id)).length;
  const remainingCount = CHECKLIST.length - completedCount;

  const filteredItems = useMemo(() => {
    return CHECKLIST.filter((item) => {
      const checked = item.repositoryStatus === 'verified' || doneIds.includes(item.id);
      if (statusFilter === 'completed') return checked;
      if (statusFilter === 'remaining') return !checked;
      return true;
    });
  }, [doneIds, statusFilter]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedTask &&
          filteredItems.some((item) => getChecklistRecordId(item.id) === focusedItemId)
      ),
    [focusedItemId, focusedTask, filteredItems]
  );

  useEffect(() => {
    if (!focusedItemId || !focusedTask || isFocusedVisible) return;
    setStatusFilter('all');
  }, [focusedItemId, focusedTask, isFocusedVisible]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  return (
    <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold">Decisive Offline Archive Checklist</h2>
          <p className="prose-measure text-[#57524C]">
            Tick off steps as you obtain the 1910 Valuation Survey, 1950s renumbering schedule, and
            £7 HMLR Title Register.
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

      {/* Status Filter Pills */}
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3 pt-1 pb-2 border-b border-[#DFD8CC]">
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
        <p className="text-xs font-mono-ref text-[#57524C]" aria-live="polite" role="status">
          Showing {filteredItems.length} of {CHECKLIST.length} archive tasks
        </p>
      </div>

      {focusedTask && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>
            Showing search match: <strong>{focusedTask.title}</strong>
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
            statusFilter === 'completed'
              ? 'No checklist steps have been marked completed yet.'
              : 'All archive checklist steps are marked completed.'
          }
          resetLabel="Show all tasks"
          onReset={() => setStatusFilter('all')}
        />
      ) : (
        <div ref={listRef} className="space-y-3">
          {filteredItems.map((item) => {
            const isRepoVerified = item.repositoryStatus === 'verified';
            const checked = isRepoVerified || doneIds.includes(item.id);
            const recordId = getChecklistRecordId(item.id);
            const isFocused = focusedItemId === recordId;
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
                  onClick={() => toggleChecklist(item.id)}
                  className="w-full text-left p-4 flex items-start gap-3 cursor-pointer"
                >
                  {checked ? (
                    <CheckCircle2
                      className="w-5 h-5 text-[#9E3B2E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle className="w-5 h-5 text-[#57524C] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#2B3A4A] text-white">
                        {item.priority}
                      </span>
                      <span
                        className={`text-base font-bold text-[#1E1C1A] ${checked ? 'line-through' : ''}`}
                      >
                        {item.title}
                      </span>
                    </div>
                    <p className="text-xs font-mono-ref text-[#9E3B2E]">{item.reference}</p>
                    <p className="prose-measure text-[#57524C]">{item.detail}</p>
                  </div>
                </button>
                <div className="px-4 pt-1.5 pb-3 pl-12 flex items-center gap-1.5 flex-wrap">
                  <CitationList sourceIds={item.sourceIds} sources={SOURCES} compact />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
