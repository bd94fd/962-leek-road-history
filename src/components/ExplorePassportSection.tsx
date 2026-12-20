import { Award, Check, Map as MapIcon, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WalkingAdventureId } from '../data/localStoriesIndex';
import { prefersReducedMotion } from '../utils/motion';
import type { TrailProgress, WalkthroughProgress } from '../utils/walkPassport';

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface ExplorePassportSectionProps {
  spottedIds: readonly string[];
  allWalkthroughSpottedCount: number;
  totalWalkthroughStampCount: number;
  trailProgress: readonly TrailProgress[];
  walkthroughProgress: readonly WalkthroughProgress[];
  selectedAdventure: WalkingAdventureId | null;
  setSelectedAdventure: (
    next:
      | WalkingAdventureId
      | null
      | ((prev: WalkingAdventureId | null) => WalkingAdventureId | null)
  ) => void;
  onStartGuidedWalk: (tourId?: string) => void;
  resetPassport: () => void;
  restorePassport: (ids: readonly string[]) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  trailsPassportOpen: boolean;
}

export function ExplorePassportSection({
  spottedIds,
  allWalkthroughSpottedCount,
  totalWalkthroughStampCount,
  trailProgress,
  walkthroughProgress,
  selectedAdventure,
  setSelectedAdventure,
  onStartGuidedWalk,
  resetPassport,
  restorePassport,
  focusedItemId = null,
  focusRequestNonce = 0,
  trailsPassportOpen,
}: ExplorePassportSectionProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<string[] | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const passportHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const lastFocusedPassportKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (focusedItemId !== 'family-stamp-book-heading') {
      lastFocusedPassportKeyRef.current = null;
      return;
    }
    if (!trailsPassportOpen) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastFocusedPassportKeyRef.current === focusKey) return;
    const heading = passportHeadingRef.current;
    if (!heading) return;
    lastFocusedPassportKeyRef.current = focusKey;
    heading.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
    heading.focus?.({ preventScroll: true });
  }, [focusedItemId, focusRequestNonce, trailsPassportOpen]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleConfirmResetPassport = () => {
    const snapshot = [...spottedIds];
    resetPassport();
    setConfirmingReset(false);
    if (snapshot.length > 0) {
      setUndoSnapshot(snapshot);
      if (undoTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(undoTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        undoTimerRef.current = window.setTimeout(() => {
          setUndoSnapshot(null);
          undoTimerRef.current = null;
        }, 10000);
      }
    }
  };

  const handleUndoResetPassport = () => {
    if (!undoSnapshot) return;
    if (undoTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    restorePassport(undoSnapshot);
    setUndoSnapshot(null);
  };

  const guidedTourProgress = walkthroughProgress.filter((wt) => wt.kind === 'guided-tour');
  const completedWalkthroughs = walkthroughProgress.filter((wt) => wt.completed);
  const allWalkthroughsCompleted =
    allWalkthroughSpottedCount === totalWalkthroughStampCount && totalWalkthroughStampCount > 0;
  const progressRatio =
    totalWalkthroughStampCount > 0 ? allWalkthroughSpottedCount / totalWalkthroughStampCount : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  return (
    <section
      aria-labelledby="family-stamp-book-heading"
      className="rounded-2xl bg-surface-muted border border-border-hairline p-4 sm:p-6 shadow-card space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Tactile SVG Circular Progress Ring */}
          <div
            className="relative shrink-0 w-[76px] h-[76px] flex items-center justify-center"
            role="img"
            aria-label={`${allWalkthroughSpottedCount} of ${totalWalkthroughStampCount} walkthrough stamps spotted`}
          >
            <svg
              viewBox="0 0 76 76"
              width="76"
              height="76"
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="38"
                cy="38"
                r={RING_RADIUS}
                fill="var(--color-paper-bg)"
                stroke="var(--color-border-hairline)"
                strokeWidth="6"
              />
              <circle
                cx="38"
                cy="38"
                r={RING_RADIUS}
                fill="none"
                stroke={allWalkthroughsCompleted ? '#3E5C45' : '#9B3D26'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
              <span className="text-base font-bold text-ink-primary tabular-nums">
                {allWalkthroughSpottedCount}/{totalWalkthroughStampCount}
              </span>
              <span className="text-xs font-semibold uppercase tracking-tight text-ink-secondary mt-0.5">
                Spotted
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <span className="block text-micro-label text-potteries-brick">Explorer Passport</span>
            <h2
              ref={passportHeadingRef}
              id="family-stamp-book-heading"
              tabIndex={-1}
              className="text-xl sm:text-2xl font-semibold text-ink-primary leading-tight focus:outline-hidden focus-visible:ring-2 focus-visible:ring-potteries-brick focus-visible:ring-offset-2 rounded"
            >
              Family Walk Stamp Book
            </h2>
            <p className="text-copy-secondary text-ink-secondary">
              Spot clues together on your walks
            </p>
          </div>
        </div>

        {/* Labeled Story Filters & Guided Map Tours Badge Groups */}
        <div className="flex flex-wrap items-start gap-4 md:justify-end">
          {/* biome-ignore lint/a11y/useSemanticElements: passport badge subgroup uses ARIA group with explicit heading label */}
          <div role="group" aria-labelledby="passport-story-filters-label" className="space-y-1.5">
            <span
              id="passport-story-filters-label"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              Story Filters
            </span>
            <ul className="flex flex-wrap items-center gap-2.5" aria-label="Story Filters">
              {trailProgress.map((trail) => {
                const isSelected = selectedAdventure === trail.adventureId;
                return (
                  <li
                    key={trail.adventureId}
                    title={`${trail.title}: ${trail.spotted} of ${trail.total} spotted`}
                    className="flex flex-col items-center gap-1"
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        const next = isSelected ? null : trail.adventureId;
                        setSelectedAdventure(next);
                        if (next) {
                          document.getElementById('local-stories-heading')?.scrollIntoView?.({
                            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                            block: 'start',
                          });
                        }
                      }}
                      aria-label={
                        trail.completed
                          ? `${trail.title} story filter: ${trail.spotted} of ${trail.total} spotted (completed)`
                          : undefined
                      }
                      className={`w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 transition-[background-color,border-color,color,box-shadow] cursor-pointer shadow-card ${
                        trail.completed
                          ? 'text-white border-white/60 shadow-card stamp-pop'
                          : 'bg-paper-bg text-ink-secondary border-dashed border-control-border hover:border-ink-secondary'
                      } ${
                        isSelected
                          ? 'ring-2 ring-offset-2 ring-potteries-brick ring-offset-surface-muted border-solid border-potteries-brick text-ink-primary'
                          : ''
                      }`}
                      style={trail.completed ? { backgroundColor: trail.accentColor } : undefined}
                    >
                      {trail.completed ? (
                        <Check className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <>
                          <span className="text-xs font-bold tabular-nums">
                            {trail.spotted}/{trail.total}
                          </span>
                          <span className="sr-only"> spotted — filter by {trail.title}</span>
                        </>
                      )}
                    </button>
                    <span className="text-xs font-semibold text-ink-secondary max-w-[96px] text-center leading-tight">
                      {trail.shortTitle}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {guidedTourProgress.length > 0 && (
            /* biome-ignore lint/a11y/useSemanticElements: passport badge subgroup uses ARIA group with explicit heading label */
            <div
              role="group"
              aria-labelledby="passport-guided-tours-label"
              className="space-y-1.5 sm:pl-4 sm:border-l sm:border-border-hairline"
            >
              <span
                id="passport-guided-tours-label"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1F4E5F]"
              >
                <MapIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Guided Map Tours</span>
              </span>
              <ul className="flex flex-wrap items-center gap-2.5" aria-label="Guided Map Tours">
                {guidedTourProgress.map((tour) => {
                  const badgeLabel = tour.shortTitle;
                  return (
                    <li
                      key={tour.walkthroughId}
                      title={`${tour.title}: ${tour.spotted} of ${tour.total} stops stamped — opens on Historic Map`}
                      className="flex flex-col items-center gap-1"
                    >
                      <button
                        type="button"
                        onClick={() => onStartGuidedWalk(tour.walkthroughId)}
                        aria-label={
                          tour.completed
                            ? `Open ${tour.title} on Historic Map (${tour.spotted} of ${tour.total} stamped, completed)`
                            : undefined
                        }
                        className={`relative w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 transition-[background-color,border-color,color,box-shadow] cursor-pointer shadow-card ${
                          tour.completed
                            ? 'text-white border-white/60 shadow-card stamp-pop'
                            : 'bg-paper-bg text-[#1F4E5F] border-dotted border-[#1F4E5F] hover:border-[#163B49]'
                        }`}
                        style={tour.completed ? { backgroundColor: tour.accentColor } : undefined}
                      >
                        {tour.completed ? (
                          <Check className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <>
                            <span className="text-xs font-bold tabular-nums">
                              {tour.spotted}/{tour.total}
                            </span>
                            <span className="sr-only">
                              {' '}
                              stamped — open {tour.title} on Historic Map
                            </span>
                          </>
                        )}
                        <span
                          data-testid={`passport-tour-map-cue-${tour.walkthroughId}`}
                          aria-hidden="true"
                          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1F4E5F] text-white border border-paper-bg flex items-center justify-center shadow-card"
                        >
                          <MapIcon className="w-2.5 h-2.5" />
                        </span>
                      </button>
                      <span className="text-xs font-semibold text-[#1F4E5F] max-w-[116px] text-center leading-tight">
                        {badgeLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {allWalkthroughSpottedCount > 0 &&
            (confirmingReset ? (
              <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-potteries-brick/10 border border-potteries-brick px-3 py-1 text-xs">
                <span className="font-semibold text-potteries-brick">Reset all stamps?</span>
                <button
                  type="button"
                  onClick={handleConfirmResetPassport}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-full bg-potteries-brick text-white font-semibold hover:bg-potteries-brick-hover cursor-pointer"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-full bg-white border border-control-border text-ink-primary font-semibold hover:bg-surface-muted cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-full bg-paper-bg text-ink-secondary border border-control-border hover:text-ink-primary hover:bg-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            ))}
        </div>
      </div>

      {/* Temporary Undo Banner after Stamp Book Reset */}
      {undoSnapshot && allWalkthroughSpottedCount === 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white border border-control-border text-xs sm:text-sm text-ink-primary"
        >
          <span>
            Walk Stamp Book cleared ({undoSnapshot.length}{' '}
            {undoSnapshot.length === 1 ? 'stamp' : 'stamps'}).
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndoResetPassport}
              className="px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-blue-brick text-white font-semibold hover:bg-blue-brick-hover cursor-pointer"
            >
              Undo reset
            </button>
            <button
              type="button"
              onClick={() => setUndoSnapshot(null)}
              className="px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-ink-secondary hover:text-ink-primary hover:bg-surface-muted font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Celebratory Banner when a Trail/Tour or All Walkthrough Stamps are Completed */}
      {(allWalkthroughsCompleted || completedWalkthroughs.length > 0) && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#EEF4F0] border border-[#3E5C45]/35 text-xs sm:text-sm text-[#1F3A26] font-medium"
        >
          {allWalkthroughsCompleted ? (
            <>
              <Award className="w-5 h-5 shrink-0 text-[#3E5C45]" aria-hidden="true" />
              <span>
                <strong>All {totalWalkthroughStampCount} Bucknall clues spotted!</strong> Your
                family completed every Walking Adventure and Guided Tour in the Staffordshire
                Archival Stamp Book.
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0 text-[#3E5C45]" aria-hidden="true" />
              <span>
                <strong>Trail badge earned!</strong> Completed{' '}
                {completedWalkthroughs.map((t) => t.title).join(' & ')} — keep exploring to stamp
                all {totalWalkthroughStampCount} stops.
              </span>
            </>
          )}
        </div>
      )}
    </section>
  );
}
