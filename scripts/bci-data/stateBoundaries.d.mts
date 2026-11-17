export const SOURCE: string;
export function stateIdFor(name: string): string | null;
export function buildStateTopology(
  source: unknown,
  options?: { tolerance?: number },
): {
  topology: unknown;
  report: {
    id: string;
    name: string;
    sourceNames: string[];
    areaKm2: number;
    sourceAreaKm2: number;
    areaDiff: number | null;
  }[];
};
