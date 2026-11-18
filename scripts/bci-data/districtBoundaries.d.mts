export const DISTRICT_SOURCE: string;
export const DISTRICT_DIR: string;
export const DISTRICT_ALIASES: Record<string, Record<string, string>>;
export function districtId(stateId: string, name: string): string;
export function districtMatcher(stateId: string, names: string[]): (name: string) => string | null;
export function buildDistrictTopologies(source: unknown): {
  topologies: Record<string, unknown>;
  report: { stateId: string; id: string; name: string; areaKm2: number; areaDiff: number | null }[];
};
