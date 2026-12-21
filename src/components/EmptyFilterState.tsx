interface EmptyFilterStateProps {
  message: string;
  resetLabel?: string;
  onReset?: () => void;
  variant?: 'inset' | 'card' | 'editorial';
}

const CONTAINER_VARIANT_CLASSES: Record<NonNullable<EmptyFilterStateProps['variant']>, string> = {
  inset: 'rounded-lg bg-paper-bg border border-border-hairline p-6 text-center space-y-3',
  card: 'bg-card-surface rounded-xl border border-border-hairline shadow-card p-6 text-center space-y-3',
  editorial:
    'bg-card-surface rounded-2xl border border-border-hairline shadow-card p-6 text-center space-y-3',
};

const BUTTON_VARIANT_CLASSES: Record<NonNullable<EmptyFilterStateProps['variant']>, string> = {
  inset:
    'px-4 py-2 min-h-[40px] rounded-lg bg-potteries-brick text-scrim-espresso text-sm font-medium cursor-pointer hover:bg-potteries-brick-hover',
  card: 'px-4 py-2 min-h-[40px] rounded-lg bg-potteries-brick text-scrim-espresso text-sm font-medium cursor-pointer hover:bg-potteries-brick-hover',
  editorial:
    'px-4 py-2 min-h-[44px] rounded-xl bg-potteries-brick text-scrim-espresso text-sm font-semibold cursor-pointer hover:bg-potteries-brick-hover',
};

export function EmptyFilterState({
  message,
  resetLabel,
  onReset,
  variant = 'inset',
}: EmptyFilterStateProps) {
  return (
    <div className={CONTAINER_VARIANT_CLASSES[variant]}>
      <p className="text-base text-ink-secondary">{message}</p>
      {onReset && resetLabel && (
        <button type="button" onClick={onReset} className={BUTTON_VARIANT_CLASSES[variant]}>
          {resetLabel}
        </button>
      )}
    </div>
  );
}
