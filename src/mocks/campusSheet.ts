import { INDIA_STATES } from '@/api/reference/states';
import type { CampusSheetRow } from '@/api/normalize';
import { MOCK_SPECIES } from './species';
import { STATE_WEIGHTS } from './regions';
import { pick, randInt, seededRandom } from './random';

/**
 * Raw Campus Bird Count rows, shaped like the coordinators' Google Sheet
 * (string cells, "*" for "to be added", occasional mojibake, duplicates and
 * very long names). normalize.ts turns these into domain `Campus` records.
 */
export type RawCampusRow = CampusSheetRow;

const CITIES: Record<string, string[]> = {
  'IN-KL': ['Thiruvananthapuram', 'Kochi', 'Thrissur', 'Kozhikode', 'Kottayam', 'Kannur'],
  'IN-KA': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Dharwad', 'Shivamogga'],
  'IN-MH': ['Pune', 'Mumbai', 'Nagpur', 'Aurangabad', 'Kolhapur', 'Nashik'],
  'IN-TN': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Ooty'],
  'IN-WB': ['Kolkata', 'Siliguri', 'Santiniketan', 'Kharagpur'],
  'IN-UK': ['Dehradun', 'Roorkee', 'Pantnagar', 'Srinagar (Garhwal)'],
  'IN-AS': ['Guwahati', 'Tezpur', 'Jorhat', 'Dibrugarh', 'Silchar'],
  'IN-GJ': ['Ahmedabad', 'Vadodara', 'Anand', 'Gandhinagar', 'Rajkot'],
  'IN-DL': ['New Delhi'],
  'IN-TG': ['Hyderabad', 'Warangal'],
};

const PATTERNS = [
  (c: string) => `Government College, ${c}`,
  (c: string) => `University of ${c}`,
  (c: string) => `St. Joseph’s College, ${c}`,
  (c: string) => `National Institute of Technology, ${c}`,
  (c: string) => `Agricultural University Campus, ${c}`,
  (c: string) => `Kendriya Vidyalaya No. 2, ${c}`,
  (c: string) => `Institute of Science and Research, ${c}`,
  (c: string) => `Women’s Christian College, ${c}`,
  (c: string) => `Veterinary College, ${c}`,
  (c: string) => `Medical College Hospital Campus, ${c}`,
  (c: string) => `Arts & Science College (Autonomous), ${c}`,
  (c: string) => `Forest Research Institute Campus, ${c}`,
  (c: string) => `Public School, ${c}`,
  (c: string) => `Engineering College / Polytechnic, ${c}`,
];

const QUIRKS: RawCampusRow[] = [
  {
    'Campus Name':
      'St. Josephâ€™s College of Arts and Science for Women (Autonomous), Affiliated to the State University',
    City: 'Coimbatore',
    State: 'Tamil Nadu',
    '# Total Species': '74',
    '# eBirders': '19',
    'Most Common Species Reported': 'Red-vented Bulbul',
  },
  {
    'Campus Name': 'Indian Institute of Science Education and Research, Pune',
    City: 'Pune',
    State: 'Maharashtra',
    '# Total Species': '*',
    '# eBirders': '*',
    'Most Common Species Reported': '*',
  },
  {
    'Campus Name': '  Indian Institute of Science Education and Research, Pune ',
    City: 'Pune',
    State: 'Maharashtra',
    '# Total Species': '96',
    '# eBirders': '31',
    'Most Common Species Reported': 'Ashy Prinia',
  },
  {
    'Campus Name': 'Govt. Higher Secondary School, Kuttanad',
    City: 'Alappuzha',
    State: 'Kerala',
    '# Total Species': '12',
    '# eBirders': '44',
    'Most Common Species Reported': '',
  },
  {
    'Campus Name':
      'Krishi Vigyan Kendra – Research Farm & Hostel Grounds (North Block / South Block)',
    City: 'Jorhat',
    State: 'Assam',
    '# Total Species': '1,02',
    '# eBirders': '8',
    'Most Common Species Reported': 'Asian Koel',
  },
];

export function buildCampusSheet(total = 420): RawCampusRow[] {
  const rand = seededRandom('cbc-2026-campuses');
  const weighted = INDIA_STATES.flatMap((s) =>
    Array.from({ length: Math.max(1, Math.round((STATE_WEIGHTS[s.id] ?? 0.5) * 2)) }, () => s),
  );
  const rows: RawCampusRow[] = [];
  const seen = new Set<string>();
  for (let i = 0; rows.length < total - QUIRKS.length && i < total * 50; i++) {
    const state = pick(rand, weighted);
    const city = pick(rand, CITIES[state.id] ?? [state.name.split(' ')[0] ?? state.name]);
    const base = pick(rand, PATTERNS)(city);
    // Duplicates are introduced deliberately via QUIRKS only.
    const name = seen.has(`${base}|${state.id}`)
      ? base.replace(', ', ` (Unit ${(i % 9) + 2}), `)
      : base;
    if (seen.has(`${name}|${state.id}`)) continue;
    seen.add(`${name}|${state.id}`);
    const species = randInt(rand, 18, 160);
    const ebirders = randInt(rand, 1, 48);
    const common = pick(rand, MOCK_SPECIES.slice(0, 14)).commonName;
    rows.push({
      'Campus Name': name,
      City: city,
      State: state.name,
      '# Total Species': rand() < 0.03 ? '*' : String(species),
      '# eBirders': String(ebirders),
      'Most Common Species Reported': rand() < 0.04 ? '' : common,
    });
  }
  return [...rows.slice(0, 40), ...QUIRKS, ...rows.slice(40)];
}
