export interface EmptyFilterStateProps {
  message: string;
  resetLabel?: string;
  onReset?: () => void;
  variant?: 'inset' | 'card' | 'editorial';
}

const CONTAINER_VARIANT_CLASSES: Record<NonNullable<EmptyFilterStateProps['variant']>, string> = {
  inset: 'rounded-lg bg-[#F7F4EE] border border-[#8C8377] p-6 text-center space-y-3',
  card: 'bg-white rounded-xl border border-[#8C8377] p-6 text-center space-y-3',
  editorial: 'bg-white rounded-2xl border border-[#E6DFD3] p-6 text-center space-y-3',
};

const BUTTON_VARIANT_CLASSES: Record<NonNullable<EmptyFilterStateProps['variant']>, string> = {
  inset:
    'px-4 py-2 min-h-[40px] rounded-lg bg-[#9E3B2E] text-white text-sm font-medium cursor-pointer hover:bg-[#822E23]',
  card: 'px-4 py-2 min-h-[40px] rounded-lg bg-[#9E3B2E] text-white text-sm font-medium cursor-pointer hover:bg-[#822E23]',
  editorial:
    'px-4 py-2 min-h-[44px] rounded-xl bg-[#9E3B2E] text-white text-sm font-semibold cursor-pointer hover:bg-[#822E23]',
};

export function EmptyFilterState({
  message,
  resetLabel,
  onReset,
  variant = 'inset',
}: EmptyFilterStateProps) {
  return (
    <div className={CONTAINER_VARIANT_CLASSES[variant]}>
      <p className="text-base text-[#57524C]">{message}</p>
      {onReset && resetLabel && (
        <button type="button" onClick={onReset} className={BUTTON_VARIANT_CLASSES[variant]}>
          {resetLabel}
        </button>
      )}
    </div>
  );
}
