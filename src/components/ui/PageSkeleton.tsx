import { LoadingRegion, Skeleton } from './Skeleton';

/** Generic page placeholder while a route chunk or its data loads. */
export function PageSkeleton({ label = 'Loading page' }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-6">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-14 w-full max-w-2xl" />
      <Skeleton className="h-5 w-full max-w-xl" />
      <div className="grid gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-72" />
        ))}
      </div>
    </LoadingRegion>
  );
}
