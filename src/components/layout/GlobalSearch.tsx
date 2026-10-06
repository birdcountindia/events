import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { searchAll } from '@/api/client';
import type { SearchResult } from '@/api/types';
import { useEvents, useSpecies } from '@/hooks/queries';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDismiss } from '@/hooks/useDismiss';
import { BirdIcon, CalendarIcon, CloseIcon, PinIcon, SearchIcon } from '@/components/icons';

const KIND_LABEL: Record<SearchResult['kind'], string> = {
  event: 'Events',
  species: 'Species',
  location: 'Locations',
};

const KIND_ICON = { event: CalendarIcon, species: BirdIcon, location: PinIcon };

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}

/** Search events, species and locations. Press "/" anywhere to focus it. */
export function GlobalSearch() {
  const navigate = useNavigate();
  const listId = useId();
  const container = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(query, 150);

  const { data: events } = useEvents();
  const { data: species } = useSpecies();
  const results = useMemo(
    () => searchAll(debounced, events ?? [], species ?? []),
    [debounced, events, species],
  );

  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
    setMobileOpen(false);
  }, []);
  useDismiss(container, open || mobileOpen, close);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === '/' && !isTypingTarget(e.target) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setMobileOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const go = (to: string) => {
    navigate(to);
    setQuery('');
    close();
    input.current?.blur();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = results[active];
      if (hit) go(hit.to);
      else if (query.trim()) go(`/events?q=${encodeURIComponent(query.trim())}`);
    } else if (e.key === 'Escape') {
      close();
    }
  };

  const showList = open && debounced.trim().length >= 2;

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        className="grid size-10 place-items-center border-2 border-line bg-surface sm:hidden"
        aria-label="Search"
        aria-expanded={mobileOpen}
        onClick={() => {
          setMobileOpen((v) => !v);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        <SearchIcon className="size-5" />
      </button>

      <div
        className={cn(
          'sm:relative sm:inset-auto sm:z-auto sm:block sm:w-52 lg:w-72 xl:w-52 2xl:w-80',
          mobileOpen ? 'fixed inset-x-4 top-[4.25rem] z-40 block' : 'hidden',
        )}
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search events, species, locations
        </label>
        <SearchIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink" />
        <input
          ref={input}
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          autoComplete="off"
          placeholder="Search events, species, locations…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-10 w-full rounded-full border-[1.5px] border-line bg-surface pr-10 pl-4 text-[0.8rem] text-ink shadow-brut-sm placeholder:text-muted sm:shadow-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              input.current?.focus();
            }}
            className="absolute top-1/2 right-9 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
            aria-label="Clear search"
          >
            <CloseIcon className="size-3.5" />
          </button>
        )}

        {showList && (
          <div className="absolute top-[calc(100%+8px)] right-0 left-0 z-50 max-h-[70vh] overflow-y-auto border-2 border-line bg-surface shadow-brut sm:left-auto sm:w-[26rem]">
            <ul id={`${listId}-list`} role="listbox" aria-label="Search suggestions">
              {results.map((r, i) => {
                const Icon = KIND_ICON[r.kind];
                const heading = r.kind !== results[i - 1]?.kind ? KIND_LABEL[r.kind] : null;
                return (
                  // Keyboard selection is handled by the combobox input (aria-activedescendant).
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                  <li
                    key={`${r.kind}-${r.id}`}
                    id={`${listId}-opt-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => go(r.to)}
                    onMouseEnter={() => setActive(i)}
                    className={cn('cursor-pointer', heading && i > 0 && 'border-t border-hairline')}
                  >
                    {heading && (
                      <span className="block px-4 pt-3 pb-1 text-[0.68rem] font-bold tracking-widest text-muted uppercase">
                        {heading}
                      </span>
                    )}
                    <span
                      className={cn(
                        'flex items-center gap-3 px-4 py-2',
                        i === active && 'bg-mustard text-on-accent',
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{r.label}</span>
                        {r.sublabel && (
                          <span
                            className={cn(
                              'block truncate text-xs',
                              i === active ? 'opacity-80' : 'text-muted',
                            )}
                          >
                            {r.sublabel}
                          </span>
                        )}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {results.length === 0 && (
              <p className="px-4 py-4 text-sm text-muted">
                No matches for “{debounced.trim()}”. Press Enter to search all events.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
