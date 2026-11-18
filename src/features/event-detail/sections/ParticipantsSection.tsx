import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { BCIEvent } from '@/api/types';
import { useParticipants } from '@/hooks/queries';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { SearchInput } from '@/components/ui/SearchInput';
import { Section } from './Section';

/** Above this many names the wall opens on one letter at a time. */
const ALL_AT_ONCE = 1200;

/** First letter for the A–Z strip (names starting with anything else go under "#"). */
const letterOf = (name: string) => {
  const c = name.normalize('NFKD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
};

/** A steady look per name, so the wall doesn't reshuffle on every render. */
const STYLES = [
  'font-sans text-lg font-bold text-ink',
  'font-hand text-2xl text-forest-text',
  'font-sans text-base font-semibold text-coral-text',
  'font-sans text-base font-bold text-blue-text',
  'font-sans text-lg text-ink',
  'font-hand text-xl text-orange-text',
];
const styleOf = (name: string) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return STYLES[h % STYLES.length]!;
};

/**
 * "Thank you, eBirders": every participant's name as a colourful wall, with an
 * A–Z strip and a search box to find yours. Hidden when the outputs have no
 * list for this event.
 */
export function ParticipantsSection({ event }: { event: BCIEvent }) {
  const { data } = useParticipants(event.slug);
  const location = useLocation();
  const [opened, setOpened] = useState(false);
  const hasNames = Boolean(data && data.names.length > 0);
  // The names open (and the page goes to them) only when asked: from "See
  // their names", which links to #participants, or this section's own button.
  const asked = location.hash === '#participants';
  const open = opened || asked;
  useEffect(() => {
    if (!asked || !hasNames) return;
    requestAnimationFrame(() =>
      document.getElementById('participants')?.scrollIntoView({ block: 'start' }),
    );
  }, [asked, location.key, hasNames]);
  if (!data || !hasNames) return null;
  return (
    <Section
      id="participants"
      title="Thank you, eBirders!"
      description={`The ${formatNumber(data.observers)} birdwatchers who counted for ${event.shortName ?? event.name}, in alphabetical order.`}
    >
      {open ? (
        <NameWall names={data.names} />
      ) : (
        <button
          type="button"
          onClick={() => setOpened(true)}
          aria-expanded={false}
          className="border-2 border-line bg-surface px-4 py-2 text-sm font-semibold shadow-brut-sm hover:bg-mustard hover:text-on-accent"
        >
          Show all {formatNumber(data.names.length)} names
        </button>
      )}
    </Section>
  );
}

function NameWall({ names }: { names: string[] }) {
  const letters = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const n of names) {
      const l = letterOf(n);
      if (!m.has(l)) m.set(l, []);
      m.get(l)!.push(n);
    }
    return m;
  }, [names]);
  const keys = [...letters.keys()].sort((a, b) =>
    a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b),
  );
  const small = names.length <= ALL_AT_ONCE;
  const [letter, setLetter] = useState<string>(small ? 'all' : (keys[0] ?? 'all'));
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const shown = q
    ? names.filter((n) => n.toLowerCase().includes(q))
    : letter === 'all'
      ? names
      : (letters.get(letter) ?? []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <SearchInput
          label="Find a name"
          placeholder="Find your name…"
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          className="min-w-0 flex-1 basis-60"
        />
        <p className="text-sm text-muted" role="status" aria-live="polite">
          {q
            ? `${formatNumber(shown.length)} ${shown.length === 1 ? 'name' : 'names'} found`
            : `${formatNumber(names.length)} names`}
        </p>
      </div>

      {!q && (
        <nav aria-label="Names by first letter" className="flex flex-wrap gap-1">
          {small && (
            <LetterButton active={letter === 'all'} onClick={() => setLetter('all')}>
              All
            </LetterButton>
          )}
          {keys.map((l) => (
            <LetterButton key={l} active={letter === l} onClick={() => setLetter(l)}>
              {l}
            </LetterButton>
          ))}
        </nav>
      )}

      <div className="relative overflow-hidden border-2 border-line bg-surface p-5 sm:p-7">
        {/* Soft confetti dots behind the names. */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-mustard/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-12 -left-8 size-36 rounded-full bg-forest/10"
        />
        {shown.length === 0 ? (
          <p className="relative text-sm text-muted">
            No names match “{query.trim()}”. Names are as they appear on eBird.
          </p>
        ) : (
          <ul
            className="relative flex max-h-[28rem] flex-wrap items-baseline gap-x-4 gap-y-1.5 overflow-y-auto pr-1 leading-snug"
            aria-label="Participants"
          >
            {shown.map((n) => (
              <li key={n} className={cn('break-words', styleOf(n))}>
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-muted">
        Names as they appear on eBird. To have your name removed from this list, contact Bird Count
        India.
      </p>
    </div>
  );
}

function LetterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'min-w-9 border-2 border-line px-2 py-1 text-sm font-bold',
        active ? 'bg-mustard text-on-accent shadow-brut-sm' : 'bg-surface hover:bg-surface-2',
      )}
    >
      {children}
    </button>
  );
}
