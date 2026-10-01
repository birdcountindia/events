import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TabItem<K extends string> {
  key: K;
  label: ReactNode;
  disabled?: boolean;
}

interface TabsProps<K extends string> {
  items: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  label: string;
  className?: string;
  /** Renders the panel for the active tab. */
  children: (active: K) => ReactNode;
}

/** WAI-ARIA tabs with roving focus (arrow keys, Home, End). */
export function Tabs<K extends string>({
  items,
  value,
  onChange,
  label,
  className,
  children,
}: TabsProps<K>) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = items.filter((i) => !i.disabled);

  const onKeyDown = (e: KeyboardEvent) => {
    const index = enabled.findIndex((i) => i.key === value);
    let next = -1;
    if (e.key === 'ArrowRight') next = (index + 1) % enabled.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = enabled[next];
    if (!target) return;
    onChange(target.key);
    refs.current[items.indexOf(target)]?.focus();
  };

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
        {items.map((item, i) => {
          const selected = item.key === value;
          return (
            <button
              key={item.key}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${id}-tab-${item.key}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => onChange(item.key)}
              onKeyDown={onKeyDown}
              className={cn(
                'border-2 border-line px-3.5 py-2 text-sm font-bold uppercase tracking-wide transition-[transform,box-shadow,background-color]',
                selected
                  ? 'bg-mustard text-on-accent shadow-brut-sm'
                  : 'bg-surface text-ink hover:bg-surface-2',
                'disabled:opacity-40',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${value}`}
        tabIndex={0}
        className="mt-5 focus-visible:outline-offset-4"
      >
        {children(value)}
      </div>
    </div>
  );
}
