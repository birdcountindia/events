import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { queryKeys } from '@/hooks/queries';
import { allEventsRawFile, saveFile } from '@/lib/downloads';
import { cn } from '@/lib/cn';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { CheckIcon, DownloadIcon } from '@/components/icons';

type Phase = 'idle' | 'preparing' | 'done' | 'error';

/** "Download Raw Data (CSV)": every event's regional figures in one file. */
export function RawDataCsvButton({ className }: { className?: string }) {
  const client = useQueryClient();
  const [phase, setPhase] = useState<Phase>('idle');

  const download = async () => {
    setPhase('preparing');
    try {
      // Reuses anything already cached; fetches the rest.
      const events = await client.fetchQuery({
        queryKey: queryKeys.events,
        queryFn: api.listEvents,
      });
      const results = await Promise.all(
        events.map((e) =>
          client.fetchQuery({
            queryKey: queryKeys.results(e.slug),
            queryFn: () => api.getEventResults(e.slug),
          }),
        ),
      );
      const file = allEventsRawFile(
        events,
        new Map(events.map((e, i) => [e.slug, results[i] ?? null])),
      );
      if (!file) throw new Error('Nothing to export');
      saveFile(file);
      setPhase('done');
    } catch {
      setPhase('error');
    }
  };

  return (
    <div className={cn('flex flex-col items-start gap-2', className)}>
      <button
        type="button"
        onClick={download}
        disabled={phase === 'preparing'}
        data-download="raw-csv"
        className={buttonClasses({ variant: 'primary', size: 'md' })}
      >
        {phase === 'done' ? (
          <CheckIcon className="size-5" />
        ) : (
          <DownloadIcon className={cn('size-5', phase === 'preparing' && 'animate-bounce')} />
        )}
        <span>Download Raw Data (CSV)</span>
      </button>
      <p role="status" className="min-h-5 text-xs text-muted">
        {phase === 'preparing'
          ? 'Preparing file…'
          : phase === 'done'
            ? 'Downloaded bci-raw-data.csv.'
            : phase === 'error'
              ? 'Something went wrong. Please try again.'
              : 'All events, one row per state, district or country.'}
      </p>
    </div>
  );
}
