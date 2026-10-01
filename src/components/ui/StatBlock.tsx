import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { formatNumber, isPresent, NOT_AVAILABLE, PENDING } from '@/lib/format';
import { useCountUp } from '@/hooks/useCountUp';

type Size = 'sm' | 'md' | 'lg' | 'xl';

export interface StatBlockProps {
  label: string;
  value: number | null | undefined;
  /** Value exists upstream but hasn't been published yet. */
  pending?: boolean;
  icon?: ReactNode;
  size?: Size;
  countUp?: boolean;
  hint?: string;
  className?: string;
}

const VALUE_SIZE: Record<Size, string> = {
  sm: 'text-xl',
  md: 'text-2xl sm:text-[1.7rem]',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl lg:text-6xl',
};

const LABEL_SIZE: Record<Size, string> = {
  sm: 'text-xs',
  md: 'text-xs sm:text-[0.8rem]',
  lg: 'text-sm',
  xl: 'text-sm sm:text-base',
};

function AnimatedNumber({ value }: { value: number }) {
  const shown = useCountUp(value);
  return <>{formatNumber(shown ?? value)}</>;
}

/**
 * Editorial statistic: big number, small label. Renders as a <dt>/<dd> pair,
 * so place it inside a <dl> (see StatRow).
 */
export function StatBlock({
  label,
  value,
  pending,
  icon,
  size = 'md',
  countUp,
  hint,
  className,
}: StatBlockProps) {
  const present = isPresent(value);
  const fallback = pending ? PENDING : NOT_AVAILABLE;

  return (
    <div className={cn('flex min-w-0 flex-col-reverse gap-1', className)}>
      <dt className={cn('leading-tight opacity-85', LABEL_SIZE[size])}>
        {label}
        {hint && <span className="sr-only"> ({hint})</span>}
      </dt>
      <dd className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <span className="shrink-0 text-[1.6em] leading-none" aria-hidden>
            {icon}
          </span>
        )}
        <span
          className={cn(
            'font-display tabular !leading-none break-words',
            present ? VALUE_SIZE[size] : 'text-base font-sans normal-case opacity-80',
          )}
          title={hint}
        >
          {present ? (
            countUp ? (
              <>
                <span aria-hidden>
                  <AnimatedNumber value={value} />
                </span>
                <span className="sr-only">{formatNumber(value)}</span>
              </>
            ) : (
              formatNumber(value)
            )
          ) : (
            fallback
          )}
        </span>
      </dd>
    </div>
  );
}

interface StatRowProps {
  children: ReactNode;
  className?: string;
  /** Thin vertical separators between items (editorial style). */
  separators?: boolean;
  label?: string;
}

export function StatRow({ children, className, separators = true, label }: StatRowProps) {
  return (
    <dl
      aria-label={label}
      className={cn(
        'grid auto-cols-fr grid-flow-col',
        separators &&
          '[&>*]:px-3 sm:[&>*]:px-4 [&>*:first-child]:pl-0 [&>*:last-child]:pr-0 [&>*+*]:border-l [&>*+*]:border-current/25',
        className,
      )}
    >
      {children}
    </dl>
  );
}
