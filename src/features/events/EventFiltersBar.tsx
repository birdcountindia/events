import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { monthName } from '@/lib/format';
import type { CategoryFilter, EventFilterState, StatusFilter } from '@/lib/eventFilters';
import { hasActiveFilters } from '@/lib/eventFilters';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { CloseIcon, FilterIcon } from '@/components/icons';

interface EventFiltersBarProps {
  filters: EventFilterState;
  onChange: (next: Partial<EventFilterState>) => void;
  onClear: () => void;
}

const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  { value: 'main', label: 'Main events' },
  { value: 'regional', label: 'Regional events' },
  { value: 'partner', label: 'Partner events' },
];

const MONTH_OPTIONS = [
  { value: 'all', label: 'All months' },
  ...Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: monthName(i) })),
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

export function EventFiltersBar({ filters, onChange, onClear }: EventFiltersBarProps) {
  // Local text state, pushed to the URL after a short pause in typing.
  const [query, setQuery] = useState(filters.q);
  const debounced = useDebouncedValue(query, 250);
  const [syncedQ, setSyncedQ] = useState(filters.q);

  // External changes (back/forward, "clear filters") update the box.
  if (filters.q !== syncedQ) {
    setSyncedQ(filters.q);
    setQuery(filters.q);
  }

  useEffect(() => {
    if (debounced !== filters.q) onChange({ q: debounced });
    // onChange identity changes with filters; only react to typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const active = hasActiveFilters(filters);

  return (
    <div className="space-y-4">
      <SearchInput
        label="Search for an event"
        placeholder="Search for an event, state or partner…"
        value={query}
        onChange={setQuery}
        onClear={() => {
          setQuery('');
          onChange({ q: '' });
        }}
      />
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label="Type of event"
          className="w-full xs:w-44"
          value={filters.type}
          options={TYPE_OPTIONS}
          onChange={(v) => onChange({ type: v as CategoryFilter })}
        />
        <Select
          label="Months"
          className="w-full xs:w-40"
          value={filters.month === 'all' ? 'all' : String(filters.month)}
          options={MONTH_OPTIONS}
          onChange={(v) => onChange({ month: v === 'all' ? 'all' : Number(v) })}
        />
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-xs font-bold tracking-wider uppercase">Status</legend>
          <div className="flex flex-wrap border-2 border-line bg-surface shadow-brut-sm">
            {STATUS_OPTIONS.map((o) => (
              <label
                key={o.value}
                className={cn(
                  'cursor-pointer px-3 py-2.5 text-sm font-semibold focus-within:outline-3 focus-within:outline-[var(--focus)] [&+&]:border-l-2 [&+&]:border-line',
                  filters.status === o.value ? 'bg-mustard text-on-accent' : 'hover:bg-surface-2',
                )}
              >
                <input
                  type="radio"
                  name="status"
                  value={o.value}
                  checked={filters.status === o.value}
                  onChange={() => onChange({ status: o.value })}
                  className="sr-only"
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={() => {
            setQuery('');
            onClear();
          }}
          disabled={!active}
          className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-line bg-surface px-4 text-sm font-semibold disabled:opacity-40"
        >
          <FilterIcon className="size-4" />
          Clear filters
          <CloseIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
