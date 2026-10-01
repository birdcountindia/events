import { Chip } from '@/components/ui/Chip';
import { STATUS_CHIP_LABEL, statusLongLabel, type EventStatus } from '@/lib/status';

interface StatusChipProps {
  status: EventStatus;
  isNext?: boolean;
  /** "short": ONGOING/UPCOMING/PAST (mockup). "long": Happening now/Next Event/Completed (wireframe). */
  wording?: 'short' | 'long';
  className?: string;
}

const DOT: Record<EventStatus, string> = {
  ongoing: '●',
  upcoming: '◷',
  past: '✓',
};

/** Status is carried by text and a glyph, not colour alone. */
export function StatusChip({
  status,
  isNext = false,
  wording = 'short',
  className,
}: StatusChipProps) {
  const label = wording === 'short' ? STATUS_CHIP_LABEL[status] : statusLongLabel(status, isNext);
  return (
    <Chip tone={status} className={className}>
      <span aria-hidden className="text-[0.85em] leading-none">
        {DOT[status]}
      </span>
      <span>
        <span className="sr-only">Status: </span>
        {label}
      </span>
    </Chip>
  );
}
