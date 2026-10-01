import { cn } from '@/lib/cn';
import type { Bucket } from '@/lib/buckets';
import { bucketFill } from './mapScale';

interface MapLegendProps {
  buckets: Bucket[];
  title: string;
  className?: string;
  /** Highest class first, as in the mockup. */
  descending?: boolean;
}

const HATCH =
  'repeating-linear-gradient(45deg, var(--map-empty) 0 3px, color-mix(in srgb, var(--muted) 35%, var(--map-empty)) 3px 4px)';

export function MapLegend({ buckets, title, className, descending = true }: MapLegendProps) {
  const items = descending ? [...buckets].reverse() : buckets;
  return (
    <div className={cn('text-xs', className)}>
      <p className="mb-2 font-bold">{title}</p>
      <ul className="space-y-1.5">
        {items.map((b) => (
          <li key={b.index} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-3.5 shrink-0 border border-hairline"
              style={{ background: bucketFill(b, buckets.length, '') }}
            />
            <span className="tabular">{b.label}</span>
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-3.5 shrink-0 border border-hairline"
            style={{ background: HATCH }}
          />
          <span>No data</span>
        </li>
      </ul>
    </div>
  );
}
