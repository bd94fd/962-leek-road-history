import { Search, X } from 'lucide-react';
import type { RefObject } from 'react';

export interface SearchInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearLabel: string;
  widthClass?: string;
  variant?: 'default' | 'editorial';
  inputRef?: RefObject<HTMLInputElement | null>;
}

const INPUT_VARIANT_CLASSES: Record<NonNullable<SearchInputProps['variant']>, string> = {
  default:
    'w-full min-h-[40px] pl-9 pr-8 py-1.5 rounded-lg bg-[#F7F4EE] border border-[#8C8377] text-sm text-[#1E1C1A] placeholder:text-[#57524C]',
  editorial:
    'w-full min-h-[42px] pl-9 pr-8 py-1.5 rounded-xl bg-[#FAF8F4] border border-control-border text-sm text-[#1E1C1A] placeholder:text-[#57524C]',
};

export function SearchInput({
  id,
  label,
  value,
  onChange,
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
        className="w-4 h-4 text-[#57524C] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_VARIANT_CLASSES[variant]}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#57524C] hover:text-[#1E1C1A] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
