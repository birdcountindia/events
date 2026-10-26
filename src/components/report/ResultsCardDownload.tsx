import { useEffect, useState } from 'react';
import type { BCIEvent, EventResults } from '@/api/types';
import { cn } from '@/lib/cn';
import { CARD_HEIGHT, CARD_WIDTH, resultsCardBlob, resultsCardFilename } from '@/lib/resultsCard';
import { DownloadIcon } from '@/components/icons';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Skeleton } from '@/components/ui/Skeleton';

/**
 * Preview of the event's results card with a JPG download. The card is drawn
 * in the browser from the same data as the page.
 */
export function ResultsCardDownload({
  event,
  results,
  preview = true,
  className,
}: {
  event: BCIEvent;
  results: EventResults;
  /** Show the card itself above the button. */
  preview?: boolean;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let made: string | null = null;
    resultsCardBlob(event, results)
      .then((blob) => {
        made = URL.createObjectURL(blob);
        if (active) setUrl(made);
        else URL.revokeObjectURL(made);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [event, results]);

  return (
    <div className={cn('space-y-3', className)}>
      {preview &&
        (url ? (
          <img
            src={url}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            alt={`Results card for ${event.name}`}
            className="h-auto w-full max-w-xs border-2 border-line shadow-brut-sm"
          />
        ) : (
          !failed && <Skeleton className="aspect-[4/5] w-full max-w-xs" />
        ))}
      {failed ? (
        <p className="text-sm text-muted">The results card couldn’t be drawn in this browser.</p>
      ) : (
        <a
          href={url ?? undefined}
          download={resultsCardFilename(event)}
          aria-disabled={!url}
          className={buttonClasses({ variant: 'primary', size: 'sm' })}
        >
          <DownloadIcon className="size-4" /> Download results card (JPG)
        </a>
      )}
    </div>
  );
}
