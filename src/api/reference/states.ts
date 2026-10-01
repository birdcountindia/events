/**
 * Reference data for India's 36 states and union territories. IDs match the
 * `id` property in src/assets/geo/india-states.topo.json. "Broad region"
 * follows the seven regions BCI uses when summarising common species.
 */
export type BroadRegion =
  | 'North'
  | 'South'
  | 'East'
  | 'West'
  | 'Central'
  | 'Himalaya'
  | 'Andaman and Nicobar Islands';

export interface StateInfo {
  id: string;
  name: string;
  region: BroadRegion;
  ut?: boolean;
}

export const INDIA_STATES: StateInfo[] = [
  { id: 'IN-AN', name: 'Andaman and Nicobar', region: 'Andaman and Nicobar Islands', ut: true },
  { id: 'IN-AP', name: 'Andhra Pradesh', region: 'South' },
  { id: 'IN-AR', name: 'Arunachal Pradesh', region: 'Himalaya' },
  { id: 'IN-AS', name: 'Assam', region: 'East' },
  { id: 'IN-BR', name: 'Bihar', region: 'East' },
  { id: 'IN-CH', name: 'Chandigarh', region: 'North', ut: true },
  { id: 'IN-CG', name: 'Chhattisgarh', region: 'Central' },
  { id: 'IN-DH', name: 'Dadra and Nagar Haveli and Daman and Diu', region: 'West', ut: true },
  { id: 'IN-DL', name: 'Delhi', region: 'North', ut: true },
  { id: 'IN-GA', name: 'Goa', region: 'West' },
  { id: 'IN-GJ', name: 'Gujarat', region: 'West' },
  { id: 'IN-HR', name: 'Haryana', region: 'North' },
  { id: 'IN-HP', name: 'Himachal Pradesh', region: 'Himalaya' },
  { id: 'IN-JK', name: 'Jammu and Kashmir', region: 'Himalaya', ut: true },
  { id: 'IN-JH', name: 'Jharkhand', region: 'East' },
  { id: 'IN-KA', name: 'Karnataka', region: 'South' },
  { id: 'IN-KL', name: 'Kerala', region: 'South' },
  { id: 'IN-LA', name: 'Ladakh', region: 'Himalaya', ut: true },
  { id: 'IN-LD', name: 'Lakshadweep', region: 'South', ut: true },
  { id: 'IN-MP', name: 'Madhya Pradesh', region: 'Central' },
  { id: 'IN-MH', name: 'Maharashtra', region: 'West' },
  { id: 'IN-MN', name: 'Manipur', region: 'East' },
  { id: 'IN-ML', name: 'Meghalaya', region: 'East' },
  { id: 'IN-MZ', name: 'Mizoram', region: 'East' },
  { id: 'IN-NL', name: 'Nagaland', region: 'East' },
  { id: 'IN-OD', name: 'Odisha', region: 'East' },
  { id: 'IN-PY', name: 'Puducherry', region: 'South', ut: true },
  { id: 'IN-PB', name: 'Punjab', region: 'North' },
  { id: 'IN-RJ', name: 'Rajasthan', region: 'West' },
  { id: 'IN-SK', name: 'Sikkim', region: 'Himalaya' },
  { id: 'IN-TN', name: 'Tamil Nadu', region: 'South' },
  { id: 'IN-TG', name: 'Telangana', region: 'South' },
  { id: 'IN-TR', name: 'Tripura', region: 'East' },
  { id: 'IN-UP', name: 'Uttar Pradesh', region: 'North' },
  { id: 'IN-UK', name: 'Uttarakhand', region: 'Himalaya' },
  { id: 'IN-WB', name: 'West Bengal', region: 'East' },
];

const BY_ID = new Map(INDIA_STATES.map((s) => [s.id, s]));

export function stateById(id: string | null | undefined): StateInfo | undefined {
  return id ? BY_ID.get(id) : undefined;
}

export function stateName(id: string | null | undefined, fallback = 'Unknown region'): string {
  return stateById(id)?.name ?? fallback;
}

export const COUNTRIES: Record<string, string> = {
  IN: 'India',
  BT: 'Bhutan',
  NP: 'Nepal',
};
