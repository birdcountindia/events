import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { CloseIcon, SearchIcon } from '@/components/icons';

interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'size'
> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  size?: 'sm' | 'md';
  /** Keyboard hint shown at the right edge, e.g. "/". */
  shortcut?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { label, value, onChange, onClear, size = 'md', shortcut, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      <input
        ref={ref}
        id={inputId}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        className={cn(
          'w-full min-w-0 border-2 border-line bg-surface pl-10 text-ink placeholder:text-muted',
          '[&::-webkit-search-cancel-button]:hidden',
          size === 'sm' ? 'h-10 rounded-full pr-16 text-sm' : 'h-12 pr-20 text-base shadow-brut-sm',
        )}
        {...rest}
      />
      <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="grid size-7 place-items-center rounded-full hover:bg-surface-2"
            aria-label="Clear search"
          >
            <CloseIcon className="size-4" />
          </button>
        )}
        {shortcut && !value && (
          <kbd className="hidden border border-hairline px-1.5 py-0.5 font-sans text-[0.7rem] text-muted sm:inline-block">
            {shortcut}
          </kbd>
        )}
      </div>
    </div>
  );
});
