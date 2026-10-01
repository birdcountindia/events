/**
 * Relative birding activity per state (drives how mock checklists are spread),
 * and district lists for state-level events. Kerala district IDs match
 * src/assets/geo/kerala-districts.topo.json.
 */
export const STATE_WEIGHTS: Record<string, number> = {
  'IN-KL': 14,
  'IN-KA': 13,
  'IN-MH': 12,
  'IN-TN': 11,
  'IN-WB': 8,
  'IN-UK': 7,
  'IN-AS': 6,
  'IN-GJ': 6,
  'IN-DL': 5,
  'IN-TG': 5,
  'IN-HR': 4,
  'IN-UP': 4,
  'IN-RJ': 4,
  'IN-MP': 3.5,
  'IN-OD': 3.5,
  'IN-HP': 3,
  'IN-AP': 3,
  'IN-GA': 2.5,
  'IN-PB': 2,
  'IN-CG': 1.6,
  'IN-JH': 1.4,
  'IN-BR': 1.3,
  'IN-JK': 1.2,
  'IN-AR': 1.2,
  'IN-SK': 1.1,
  'IN-ML': 1,
  'IN-NL': 0.9,
  'IN-CH': 0.8,
  'IN-PY': 0.7,
  'IN-AN': 0.6,
  'IN-MN': 0.5,
  'IN-MZ': 0.5,
  'IN-LA': 0.4,
  'IN-TR': 0.4,
  'IN-DH': 0.15,
  'IN-LD': 0.02,
};

export interface DistrictInfo {
  id: string;
  name: string;
  weight: number;
}

const d = (id: string, name: string, weight = 1): DistrictInfo => ({ id, name, weight });

export const DISTRICTS: Record<string, DistrictInfo[]> = {
  'IN-KL': [
    d('KL-TVM', 'Thiruvananthapuram', 1.4),
    d('KL-KLM', 'Kollam', 0.8),
    d('KL-PTA', 'Pathanamthitta', 0.6),
    d('KL-ALP', 'Alappuzha', 1),
    d('KL-KTM', 'Kottayam', 1.1),
    d('KL-IDK', 'Idukki', 0.9),
    d('KL-EKM', 'Ernakulam', 1.6),
    d('KL-TSR', 'Thrissur', 1.5),
    d('KL-PKD', 'Palakkad', 0.9),
    d('KL-MLP', 'Malappuram', 0.8),
    d('KL-KKD', 'Kozhikode', 1.2),
    d('KL-WYD', 'Wayanad', 0.9),
    d('KL-KNR', 'Kannur', 1),
    d('KL-KSD', 'Kasaragod', 0.5),
  ],
  'IN-AS': [
    d('AS-KMM', 'Kamrup Metropolitan', 1.8),
    d('AS-KMR', 'Kamrup', 1),
    d('AS-DIB', 'Dibrugarh', 1.2),
    d('AS-TIN', 'Tinsukia', 1.3),
    d('AS-JOR', 'Jorhat', 1),
    d('AS-SIV', 'Sivasagar', 0.7),
    d('AS-GOL', 'Golaghat', 1.1),
    d('AS-NAG', 'Nagaon', 0.9),
    d('AS-SON', 'Sonitpur', 0.8),
    d('AS-LAK', 'Lakhimpur', 0.6),
    d('AS-DHE', 'Dhemaji', 0.5),
    d('AS-BAR', 'Barpeta', 0.6),
    d('AS-CAC', 'Cachar', 0.7),
    d('AS-BON', 'Bongaigaon', 0.4),
    d('AS-DHU', 'Dhubri', 0.3),
    d('AS-MAJ', 'Majuli', 0.6),
  ],
  'IN-UK': [
    d('UK-DDN', 'Dehradun', 1.8),
    d('UK-NTL', 'Nainital', 1.6),
    d('UK-ALM', 'Almora', 0.8),
    d('UK-PTH', 'Pithoragarh', 0.6),
    d('UK-CHM', 'Chamoli', 0.7),
    d('UK-RDP', 'Rudraprayag', 0.5),
    d('UK-TEH', 'Tehri Garhwal', 0.7),
    d('UK-PAU', 'Pauri Garhwal', 0.9),
    d('UK-UTK', 'Uttarkashi', 0.5),
    d('UK-HAR', 'Haridwar', 0.6),
    d('UK-USN', 'Udham Singh Nagar', 0.5),
    d('UK-CMP', 'Champawat', 0.2),
    d('UK-BGS', 'Bageshwar', 0.2),
  ],
  'IN-TN': [
    d('TN-CHN', 'Chennai', 1.6),
    d('TN-CBE', 'Coimbatore', 1.3),
    d('TN-NLG', 'The Nilgiris', 1.2),
    d('TN-MDU', 'Madurai', 0.8),
    d('TN-TNV', 'Tirunelveli', 0.8),
    d('TN-TRY', 'Tiruchirappalli', 0.7),
    d('TN-SLM', 'Salem', 0.5),
    d('TN-KNY', 'Kanniyakumari', 0.7),
    d('TN-CGL', 'Chengalpattu', 1),
    d('TN-NGP', 'Nagapattinam', 0.6),
    d('TN-ERD', 'Erode', 0.5),
    d('TN-DGL', 'Dindigul', 0.5),
  ],
  'IN-OD': [d('OD-KHO', 'Khordha', 1.5), d('OD-PUR', 'Puri', 1), d('OD-GAN', 'Ganjam', 0.8)],
  'IN-KA': [
    d('KA-BLR', 'Bengaluru Urban', 2),
    d('KA-MYS', 'Mysuru', 1),
    d('KA-UKN', 'Uttara Kannada', 0.8),
  ],
};

/** Kerala is the only state with a bundled district boundary file. */
export const DISTRICT_GEO_AVAILABLE = new Set(['IN-KL']);
