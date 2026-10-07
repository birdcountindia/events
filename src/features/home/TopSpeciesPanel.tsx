import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { SpeciesTile, SpeciesTileSkeleton } from '@/components/species/SpeciesTile';
import { useHomeSummary } from '@/hooks/queries';

export function TopSpeciesPanel() {
  const { data, isPending, isError, refetch, isRefetching } = useHomeSummary();

  return (
    <section
      aria-labelledby="top-species-title"
      className="@container h-full border-2 border-hairline bg-surface p-5"
    >
      <SectionHeading
        id="top-species-title"
        title={
          <>
            Top 5 species{' '}
            <span className="font-sans text-xs font-medium normal-case">(all events)</span>
          </>
        }
        size="sm"
        action={{ label: 'View all species', to: '/species' }}
      />
      <p className="mt-1 text-xs text-muted">
        Ranked by number of checklists reporting the species
      </p>
      <div className="mt-4">
        {isError ? (
          <ErrorState compact onRetry={() => refetch()} retrying={isRefetching} />
        ) : isPending ? (
          <LoadingRegion
            label="Loading species"
            className="grid grid-cols-2 gap-3 @xs:grid-cols-3 @lg:grid-cols-5"
          >
            {Array.from({ length: 5 }, (_, i) => (
              <SpeciesTileSkeleton key={i} />
            ))}
          </LoadingRegion>
        ) : data.topSpecies.length === 0 ? (
          <EmptyState compact>No species reported yet.</EmptyState>
        ) : (
          <ol className="grid grid-cols-2 gap-3 @xs:grid-cols-3 @lg:grid-cols-5">
            {data.topSpecies.map((sp, i) => (
              <li key={sp.code}>
                <SpeciesTile species={sp} rank={i + 1} showScientific={false} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
