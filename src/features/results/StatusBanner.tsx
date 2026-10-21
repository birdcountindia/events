import type { DataStage } from '@/api/types';
import { cn } from '@/lib/cn';
import { formatDateRange, formatTimestampDate } from '@/lib/format';
import type { EventStatus } from '@/lib/status';
import { CheckIcon, ClipboardIcon, LiveIcon, CalendarIcon } from '@/components/icons';

interface StatusBannerProps {
  stage: DataStage;
  status: EventStatus;
  asOf: string | null | undefined;
  startDate: string;
  endDate: string;
}

const CONFIG: Record<DataStage, { title: string; tone: string; Icon: typeof CheckIcon }> = {
  live: { title: 'Live summary', tone: 'bg-coral text-on-accent', Icon: LiveIcon },
  preliminary: {
    title: 'Preliminary results available',
    tone: 'bg-mustard text-on-accent',
    Icon: ClipboardIcon,
  },
  final: { title: 'Final results', tone: 'bg-panel text-panel-ink', Icon: CheckIcon },
  none: { title: 'Results not yet available', tone: 'bg-surface-2 text-ink', Icon: CalendarIcon },
};

function message(
  stage: DataStage,
  status: EventStatus,
  asOf: string | null | undefined,
  range: string,
): string {
  switch (stage) {
    case 'live':
      return `The count is on (${range}). Numbers update as checklists come in${asOf ? `; last refreshed ${formatTimestampDate(asOf)}` : ''}.`;
    case 'preliminary':
      return 'Detailed reporting coming soon. Figures may change when final results are published.';
    case 'final':
      return `Figures from the Bird Count India analysis outputs${asOf ? ` (files dated ${formatTimestampDate(asOf)})` : ''}.`;
    case 'none':
      return status === 'upcoming'
        ? `The count runs ${range}. Results will appear here once it begins.`
        : 'The count is over and organisers are compiling the results.';
  }
}

/** Adapts to the data stage: Live, Preliminary, Final, or nothing yet (wireframe page 7). */
export function StatusBanner({ stage, status, asOf, startDate, endDate }: StatusBannerProps) {
  const { title, tone, Icon } = CONFIG[stage];
  return (
    <div
      role="status"
      className="flex items-center gap-4 border-2 border-line bg-surface p-4 shadow-brut sm:p-5"
    >
      <span className={cn('grid size-14 shrink-0 place-items-center border-2 border-line', tone)}>
        <Icon className={cn('size-7', stage === 'live' && 'motion-safe:animate-pulse')} />
      </span>
      <div>
        <p className="font-display text-2xl !leading-tight sm:text-3xl">{title}</p>
        <p className="mt-1 text-sm text-muted">
          {message(stage, status, asOf, formatDateRange(startDate, endDate))}
        </p>
      </div>
    </div>
  );
}
