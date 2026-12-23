import { Search, X } from 'lucide-react';
import type { KeyboardEvent, RefObject } from 'react';

interface SearchInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  placeholder: string;
  clearLabel: string;
  widthClass?: string;
  variant?: 'default' | 'editorial';
  inputRef?: RefObject<HTMLInputElement | null>;
}

const INPUT_VARIANT_CLASSES: Record<NonNullable<SearchInputProps['variant']>, string> = {
  default:
    'w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-8 py-1.5 rounded-lg bg-paper-bg border border-control-border text-sm text-ink-primary placeholder:text-ink-secondary',
  editorial:
    'w-full min-h-[44px] sm:min-h-[42px] pl-9 pr-8 py-1.5 rounded-xl bg-paper-bg border border-control-border text-sm text-ink-primary placeholder:text-ink-secondary',
};

export function SearchInput({
  id,
  label,
  value,
  onChange,
  onKeyDown,
  placeholder,
  clearLabel,
  widthClass = 'sm:max-w-sm',
  variant = 'default',
  inputRef,
}: SearchInputProps) {
  return (
    <div className={`relative w-full ${widthClass}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="w-4 h-4 text-ink-secondary pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={INPUT_VARIANT_CLASSES[variant]}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-secondary hover:text-ink-primary cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
