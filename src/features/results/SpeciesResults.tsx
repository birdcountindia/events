import type { EventResults } from '@/api/types';
import { SpeciesTile } from '@/components/species/SpeciesTile';
import { PhotoRights } from '@/components/ui/Disclaimers';
import { tileCredits } from '@/content/speciesPhotos';
import { NotableSpeciesList } from '@/components/report/NotableSpeciesList';
import { SpeciesByRegionCards, SpeciesByRegionMap } from './SpeciesByRegionMap';

/**
 * Species highlights: the five most reported species as photo tiles, flagged
 * species, and the most common species per region. (The full species list
 * with reporting frequencies is on the Species page, choosing this event, and
 * in the downloads.)
 */
export function SpeciesResults({
  results,
  stateCode,
  stateName,
}: {
  results: EventResults;
  /** The state of a state-level count, for its district map. */
  stateCode?: string;
  stateName?: string;
}) {
  const ranked = results.topSpecies.map((s, i) => ({ ...s, rank: i + 1 }));
  return (
    <div className="space-y-8">
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ranked.slice(0, 5).map((sp) => (
          <li key={sp.code}>
            <SpeciesTile species={sp} />
          </li>
        ))}
      </ol>
      <PhotoRights credits={tileCredits(ranked.slice(0, 5))} className="-mt-5" />
      <NotableSpeciesList species={results.notableSpecies} />
      {results.speciesByRegion && results.speciesByRegion.length > 0 && (
        <div>
          <h3 className="mb-3 font-display text-xl">Most common species by region</h3>
          {/* Districts are on the state's district map. The national counts' broad
              regions aren't whole states (their checklists don't add up from the
              state figures), and there's no country map, so those stay as a list. */}
          {results.regionLevel === 'district' && stateCode ? (
            <SpeciesByRegionMap
              results={results}
              stateCode={stateCode}
              stateName={stateName ?? 'the state'}
            />
          ) : (
            <SpeciesByRegionCards list={results.speciesByRegion} />
          )}
        </div>
      )}
    </div>
  );
}
