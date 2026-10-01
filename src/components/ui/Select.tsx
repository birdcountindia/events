import { useId, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { ChevronDown } from '@/components/icons';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label: string;
  /** Visually hide the label (it's still announced). */
  hideLabel?: boolean;
  options: SelectOption[];
  onChange: (value: string) => void;
}

/** Native select (familiar, accessible) dressed in the brutalist style. */
export function Select({
  label,
  hideLabel,
  options,
  onChange,
  className,
  id,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label
        htmlFor={selectId}
        className={cn('text-xs font-bold tracking-wider uppercase', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full min-w-0 cursor-pointer appearance-none border-2 border-line bg-surface pr-10 pl-3 text-sm font-medium text-ink shadow-brut-sm"
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
      </div>
    </div>
  );
}
