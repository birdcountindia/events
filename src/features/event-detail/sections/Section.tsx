import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import type { EventResults } from '@/api/types';
import { cn } from '@/lib/cn';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';

interface SectionProps {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Small aside next to the heading (links, chips). */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Editorial report section with a heading and a hairline rule. */
export function Section({ id, title, description, aside, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn('scroll-mt-6 border-t-2 border-line pt-8', className)}
    >
      <SectionHeading
        id={`${id}-title`}
        title={title}
        description={description}
        sparks
        className="mb-6"
      >
        {aside}
      </SectionHeading>
      {children}
    </section>
  );
}

export type ResultsQuery = UseQueryResult<EventResults | null>;

/** Renders loading / error / missing states for sections that need results. */
export function WithResults({
  query,
  children,
  skeleton = <Skeleton className="h-64 w-full" />,
}: {
  query: ResultsQuery;
  children: (results: EventResults) => ReactNode;
  skeleton?: ReactNode;
}) {
  if (query.isPending) return <LoadingRegion label="Loading results">{skeleton}</LoadingRegion>;
  if (query.isError) {
    return <ErrorState compact onRetry={() => query.refetch()} retrying={query.isRefetching} />;
  }
  if (!query.data) {
    return <p className="text-sm text-muted">Results for this event haven’t been published yet.</p>;
  }
  return <>{children(query.data)}</>;
}
