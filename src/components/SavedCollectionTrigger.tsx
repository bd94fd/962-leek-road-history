import { Bookmark } from 'lucide-react';
import { useSavedCollectionCount } from '../utils/savedCollectionCount';

export interface SavedCollectionTriggerProps {
  collectionDrawerOpen: boolean;
  sharedColParam: string | null;
  onOpen: () => void;
}

/**
 * Isolated header trigger for the Saved Collection drawer so toggling bookmarks
 * only re-renders this tiny badge button rather than the entire `<App />` tree.
 */
export function SavedCollectionTrigger({
  collectionDrawerOpen,
  sharedColParam,
  onOpen,
}: SavedCollectionTriggerProps) {
  const savedCollectionCount = useSavedCollectionCount();
  const hasSaved = savedCollectionCount > 0 || Boolean(sharedColParam);

  return (
    <button
      type="button"
      data-testid="saved-collection-trigger"
      aria-expanded={collectionDrawerOpen}
      onClick={onOpen}
      className={`print-hidden relative inline-flex items-center justify-center gap-1.5 px-3 min-w-[44px] min-h-[44px] md:min-h-[38px] rounded-full border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
        hasSaved
          ? 'bg-potteries-brick text-white border-potteries-brick hover:bg-potteries-brick-hover'
          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
      }`}
    >
      <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Saved</span>{' '}
      <span
        data-testid="saved-collection-badge"
        className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] tabular-nums font-semibold ${
          hasSaved ? 'bg-white/20 text-white' : 'bg-surface-muted text-ink-secondary'
        }`}
      >
        {savedCollectionCount}
      </span>
      <span className="sr-only">
        {' '}
        {savedCollectionCount === 1 ? 'item' : 'items'} in collection
      </span>
    </button>
  );
}
