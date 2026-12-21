import { ChevronDown, X } from 'lucide-react';
import { memo, useState } from 'react';
import type { GuidedTourStop } from '../../data/mapData';
import { getRotatingChevronClass } from '../../utils/overlayPrimitives';
import { StepperControls } from '../StepperControls';
import { GuidedTourStopAudioButton } from './HistoricMapWidgets';

interface MobileMapTourCardProps {
  activeTourId: string;
  activeTourTitle: string;
  activeTourStop: GuidedTourStop;
  tourStepIndex: number;
  activeTourStopsLength: number;
  onApplyTourStop: (nextIndex: number) => void;
  onExitTour: () => void;
}

export const MobileMapTourCard = memo(function MobileMapTourCard({
  activeTourId,
  activeTourTitle,
  activeTourStop,
  tourStepIndex,
  activeTourStopsLength,
  onApplyTourStop,
  onExitTour,
}: MobileMapTourCardProps) {
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <nav
      data-testid="mobile-map-tour-card"
      aria-label={`Guided Era Tour: ${activeTourTitle}`}
      className="sheet-reveal md:hidden fixed inset-x-3 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+var(--audio-miniplayer-clearance,0px)+env(safe-area-inset-bottom,0px)+0.5rem)] z-40 max-h-[calc(100dvh-var(--mobile-bottom-nav-height,4.25rem)-var(--audio-miniplayer-clearance,0px)-10rem)] overflow-y-auto overscroll-contain rounded-2xl bg-card-surface border-2 border-potteries-brick shadow-modal p-3 space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
            <span
              data-testid="mobile-tour-stop-badge"
              className="px-2 py-0.5 rounded bg-potteries-brick text-scrim-espresso font-semibold whitespace-nowrap"
            >
              Stop {activeTourStop.stepNumber}/{activeTourStopsLength}
            </span>
            <span className="text-ink-primary font-semibold">{activeTourStop.era}</span>
          </div>
          <h3 className="text-sm font-bold text-ink-primary leading-snug">
            {activeTourStop.title}
          </h3>
        </div>

        <button
          type="button"
          data-testid="mobile-tour-exit-btn"
          onClick={onExitTour}
          aria-label="Exit Guided Era Tour"
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Exit</span>
        </button>
      </div>

      {notesOpen && (
        <div
          data-testid="mobile-tour-notes-body"
          className="view-reveal rounded-xl bg-paper-bg border border-border-hairline px-3 py-2.5 text-xs text-ink-secondary leading-relaxed"
        >
          <p className="m-0">{activeTourStop.narrative}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="mobile-tour-notes-btn"
            aria-expanded={notesOpen}
            onClick={() => setNotesOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[44px] rounded-xl bg-paper-bg border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <span>{notesOpen ? 'Hide' : 'Notes'}</span>
            <ChevronDown
              className={getRotatingChevronClass(notesOpen, 'w-3.5 h-3.5')}
              aria-hidden="true"
            />
          </button>

          <GuidedTourStopAudioButton
            activeTourId={activeTourId}
            activeTourStopId={activeTourStop.id}
          />
        </div>

        <StepperControls
          onPrev={() => onApplyTourStop(tourStepIndex - 1)}
          onNext={() => onApplyTourStop(tourStepIndex + 1)}
          canPrev={tourStepIndex > 0}
          canNext={tourStepIndex < activeTourStopsLength - 1}
          prevLabel="Previous"
          nextLabel="Next"
          ariaContext="tour stop"
          size="md"
          className="flex items-center gap-1.5 shrink-0"
        />
      </div>
    </nav>
  );
});
