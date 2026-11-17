import { useState } from 'react';
import type { BCIEvent, EventResults } from '@/api/types';
import { cn } from '@/lib/cn';
import { resultsCardBlob, resultsCardFilename } from '@/lib/resultsCard';
import { DownloadIcon } from '@/components/icons';
import { buttonClasses } from '@/components/ui/buttonStyles';

/**
 * Download button for the event's results card (a 1080×1350 JPG, sized for
 * Instagram). The card is drawn in the browser, from the same data as the
 * page, only when the button is pressed.
 */
export function ResultsCardDownload({
  event,
  results,
  className,
}: {
  event: BCIEvent;
  results: EventResults;
  className?: string;
}) {
  const [state, setState] = useState<'idle' | 'drawing' | 'failed'>('idle');

  const download = async () => {
    setState('drawing');
    try {
      const blob = await resultsCardBlob(event, results);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = resultsCardFilename(event);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <button
        type="button"
        onClick={download}
        disabled={state === 'drawing'}
        className={buttonClasses({ variant: 'primary', size: 'sm' })}
      >
        <DownloadIcon className="size-4" />
        {state === 'drawing' ? 'Preparing card…' : 'Download results card (JPG)'}
      </button>
      <p className="text-xs text-muted">1080 × 1350, sized for Instagram posts.</p>
      {state === 'failed' && (
        <p className="text-sm text-muted" role="status">
          The results card couldn’t be drawn in this browser.
        </p>
      )}
    </div>
  );
}
