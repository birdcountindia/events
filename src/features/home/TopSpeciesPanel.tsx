import { SectionHeading } from '@/components/ui/SectionHeading';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { SpeciesTile, SpeciesTileSkeleton } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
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
        title="Top 5 species"
        size="sm"
        action={{ label: 'View all species', to: '/species' }}
      />
      <p className="mt-1 text-xs text-muted">
        Most frequently reported
        {data?.topSpeciesSource ? ` in ${data.topSpeciesSource.name}` : ''} (share of checklists)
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
          <>
            <ol className="grid grid-cols-2 gap-3 @xs:grid-cols-3 @lg:grid-cols-5">
              {data.topSpecies.map((sp) => (
                <li key={sp.code}>
                  <SpeciesTile species={sp} showScientific={false} showLinks={false} />
                </li>
              ))}
            </ol>
            <PhotoRights credits={tileCredits(data.topSpecies)} className="mt-3" />
          </>
        )}
      </div>
    </section>
  );
}
