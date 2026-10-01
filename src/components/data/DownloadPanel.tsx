import { useEffect, useRef, useState } from 'react';
import type { BCIEvent, EventResults } from '@/api/types';
import { cn } from '@/lib/cn';
import { DOWNLOAD_INFO, GENERATORS, saveFile, type DownloadKind } from '@/lib/downloads';
import { CheckIcon, DownloadIcon } from '@/components/icons';

const UNAVAILABLE: Record<DownloadKind, string> = {
  summary: 'No numbers have been published for this event yet.',
  timeline: 'No yearly history is recorded for this count yet.',
  raw: 'Detailed data will be available once results are compiled.',
};

type Phase = 'idle' | 'preparing' | 'done' | 'error';

function DownloadButton({
  kind,
  event,
  results,
}: {
  kind: DownloadKind;
  event: BCIEvent;
  results: EventResults | null | undefined;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const info = DOWNLOAD_INFO[kind];
  const available = GENERATORS[kind](event, results) !== null;
  const reasonId = `dl-${event.slug}-${kind}-reason`;

  const onClick = () => {
    setPhase('preparing');
    // Generation is instant for mock data; the short pause makes the state visible
    // and mirrors the wait a real export endpoint would have.
    timer.current = setTimeout(() => {
      try {
        const file = GENERATORS[kind](event, results);
        if (!file) throw new Error('Nothing to export');
        saveFile(file);
        setPhase('done');
        timer.current = setTimeout(() => setPhase('idle'), 2500);
      } catch {
        setPhase('error');
      }
    }, 400);
  };

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onClick}
        disabled={!available || phase === 'preparing'}
        aria-describedby={reasonId}
        data-download={kind}
        className={cn(
          'group flex items-start gap-3 border-2 border-line bg-surface p-4 text-left transition-[transform,box-shadow]',
          available
            ? 'shadow-brut-sm hover:-translate-y-0.5 hover:shadow-brut active:translate-y-0.5 active:shadow-none'
            : 'cursor-not-allowed border-dashed opacity-60',
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center border-2 border-line bg-mustard text-on-accent">
          {phase === 'done' ? (
            <CheckIcon className="size-5" />
          ) : (
            <DownloadIcon className={cn('size-5', phase === 'preparing' && 'animate-bounce')} />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg !leading-tight">{info.title}</span>
          <span className="block text-xs text-muted">
            {info.format} · {info.description}
          </span>
        </span>
      </button>
      <p id={reasonId} role="status" className="mt-1.5 min-h-5 text-xs text-muted">
        {!available
          ? UNAVAILABLE[kind]
          : phase === 'preparing'
            ? 'Preparing file…'
            : phase === 'done'
              ? 'Downloaded.'
              : phase === 'error'
                ? 'Something went wrong. Please try again.'
                : ''}
      </p>
    </div>
  );
}

/** "Download Data": Current Summary, Full Timeline, Raw Data (wireframe page 7). */
export function DownloadPanel({
  event,
  results,
}: {
  event: BCIEvent;
  results: EventResults | null | undefined;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(['summary', 'timeline', 'raw'] as const).map((kind) => (
        <DownloadButton key={kind} kind={kind} event={event} results={results} />
      ))}
    </div>
  );
}
