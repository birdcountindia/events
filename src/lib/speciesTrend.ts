import type { SpeciesTrend } from '@/api/types';

/**
 * The three species the analysis pipeline's own common-species plot draws
 * (the same three in every edition's plot), so the interactive chart starts
 * where the pipeline's plot did.
 */
export const PIPELINE_SPECIES = ['Common Myna', 'Rock Pigeon', 'Red-vented Bulbul'];

/** The species a common-species chart starts with: the pipeline's three, or this year's top three. */
export function defaultSpecies(trend: SpeciesTrend): string[] {
  const names = new Set(trend.species.map((s) => s.name));
  const pipeline = PIPELINE_SPECIES.filter((n) => names.has(n));
  return pipeline.length ? pipeline : trend.species.slice(0, 3).map((s) => s.name);
}
