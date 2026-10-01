import { cn } from '@/lib/cn';
import { AlertIcon, RefreshIcon } from '@/components/icons';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'We couldn’t load this section',
  message = 'The data source didn’t respond. Check your connection and try again.',
  onRetry,
  retrying,
  compact,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 border-2 border-line bg-surface',
        compact ? 'p-4' : 'p-6',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <AlertIcon className="size-5 text-coral-text" />
        <p className="font-display text-lg">{title}</p>
      </div>
      <p className="text-sm text-muted">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} disabled={retrying}>
          <span className="inline-flex items-center gap-2">
            <RefreshIcon className={cn('size-4', retrying && 'animate-spin')} />
            {retrying ? 'Retrying…' : 'Try again'}
          </span>
        </Button>
      )}
    </div>
  );
}
