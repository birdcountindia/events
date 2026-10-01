import type { GalleryPhoto, OrganizerNote } from '@/api/types';
import { speciesByCode } from './species';

/**
 * Organiser notes and gallery entries. Authors are listed by role, never by
 * personal contact details. Photographer names are fictional placeholders.
 */
export const NOTES: Record<string, OrganizerNote[]> = {
  'gbbc-2026': [
    {
      id: 'n1',
      author: 'Bird Count India team',
      role: 'Organisers',
      date: '2026-04-20',
      title: 'Final results are in',
      body: 'More people took part than ever before, with eBirders up by about 13% on last year. The number of checklists dipped slightly, mainly because rain kept birders indoors across parts of the Northeast on the first two days. District coverage reached a new high: 559 districts submitted at least one list.',
    },
    {
      id: 'n2',
      author: 'State coordinators',
      role: 'Regional network',
      date: '2026-03-01',
      title: 'Thank you, organisers of 1,400+ bird walks',
      body: 'Bird walks were registered in schools, residential societies, parks and wetlands. Many first-time birders joined a group checklist and have since started submitting their own lists.',
    },
  ],
  'campus-bird-count-2026': [
    {
      id: 'n1',
      author: 'Campus Birders Network',
      role: 'Campus outreach',
      date: '2026-03-02',
      title: 'Preliminary results',
      body: 'Over 400 campuses took part, a big jump from last year. Campus-wise species totals are still being reconciled. If your campus is missing from the table, check that your checklists were shared with your campus’s eBird account.',
    },
  ],
  'india-bird-count-2025': [
    {
      id: 'n1',
      author: 'Bird Count India team',
      role: 'Organisers',
      date: '2026-01-12',
      body: 'Two months of autumn birding produced nearly 40,000 checklists. Wetland lists from Gujarat and Tamil Nadu recorded the first big flocks of wintering waders by mid-October.',
    },
  ],
  'himalayan-bird-count-2026': [
    {
      id: 'n1',
      author: 'Himalayan Birding Network',
      role: 'Regional coordination',
      date: '2026-06-15',
      title: 'A count across three countries',
      body: 'Teams in Nepal and Bhutan joined Indian birders on the same weekend. High-altitude checklists above 3,500 m almost doubled this year, helped by trekking groups in Sikkim and eastern Nepal.',
    },
  ],
  'onam-bird-count-2026': [
    {
      id: 'n1',
      author: 'Kerala Birders Collective',
      role: 'State coordination',
      date: '2026-09-14',
      title: 'Preliminary summary',
      body: 'All fourteen districts sent in lists again. Kuttanad’s paddy fields and the Kole wetlands of Thrissur produced the longest lists. Final district-wise figures will follow after review by the district coordinators.',
    },
  ],
  'bihu-bird-count-2026': [
    {
      id: 'n1',
      author: 'Assam Bird Watchers’ Forum',
      role: 'State coordination',
      date: '2026-05-02',
      body: 'Bhogali and Rongali Bihu counts are complete. The Kati Bihu count in October will complete the year’s cumulative results.',
    },
  ],
  'uttarakhand-bird-count-2026': [
    {
      id: 'n1',
      author: 'Uttarakhand Birders Forum',
      role: 'State coordination',
      date: '2026-09-30',
      title: 'Live update',
      body: 'Day five: eleven of thirteen districts have reported so far. Teams are heading to Champawat and Bageshwar this weekend to fill the gaps.',
    },
  ],
  'pongal-bird-count-2026': [
    {
      id: 'n1',
      author: 'Count coordinators',
      date: '2026-02-15',
      body: 'Village tanks across the Cauvery delta held big congregations of Painted Storks and Spot-billed Pelicans this year.',
    },
  ],
  'all-women-nature-walks-2026': [
    {
      id: 'n1',
      author: 'Women in Birding India',
      role: 'Walk leaders',
      date: '2026-04-01',
      body: 'Walks were held in more than 70 locations and in eight languages. Thank you to every walk leader who stayed back to help new birders upload their first checklist.',
    },
  ],
};

const PHOTOGRAPHERS = [
  'A. Menon',
  'R. Baruah',
  'S. Iyer',
  'K. Thapa',
  'P. Deshmukh',
  'N. Fernandes',
  'T. Dorji',
  'M. Khan',
  'L. Das',
  'V. Rao',
];

function photos(slug: string, codes: string[], locations: string[]): GalleryPhoto[] {
  return codes.map((code, i) => {
    const sp = speciesByCode(code);
    const name = sp?.commonName ?? 'Unidentified bird';
    return {
      id: `${slug}-p${i + 1}`,
      speciesName: name,
      photographer: PHOTOGRAPHERS[(i * 3 + slug.length) % PHOTOGRAPHERS.length] ?? 'Unknown',
      location: locations[i % locations.length],
      rating: Math.max(3, 5 - (i % 3) * 0.5),
      image: {
        src: sp?.photo ?? null,
        alt: `${name} photographed during the count`,
        credit: undefined,
        placeholder: sp ? { silhouette: sp.silhouette, tone: sp.tone } : undefined,
      },
    };
  });
}

export const GALLERY: Record<string, GalleryPhoto[]> = {
  'gbbc-2026': photos(
    'gbbc-2026',
    ['indrol2', 'grnbee1', 'paisto1', 'whtkin2', 'inpafl1', 'sarcra1', 'copbar1', 'bkhori1'],
    ['Bharatpur, Rajasthan', 'Pune, Maharashtra', 'Bengaluru, Karnataka', 'Kolkata, West Bengal'],
  ),
  'campus-bird-count-2026': photos(
    'campus-bird-count-2026',
    ['copbar1', 'magrob', 'pursun3', 'bkrfla1', 'asikoe2', 'shikra1'],
    ['IISc campus, Bengaluru', 'University campus, Hyderabad', 'College campus, Thrissur'],
  ),
  'india-bird-count-2025': photos(
    'india-bird-count-2025',
    ['grnbee1', 'comsan', 'woosan', 'bahgoo', 'brakit1'],
    ['Little Rann of Kutch', 'Pulicat Lake', 'Chilika Lake'],
  ),
  'himalayan-bird-count-2026': photos(
    'himalayan-bird-count-2026',
    ['himmon1', 'wcrred1', 'blwthr1', 'labcro1'],
    ['Chopta, Uttarakhand', 'Sikkim', 'Paro, Bhutan', 'Annapurna, Nepal'],
  ),
  'onam-bird-count-2026': photos(
    'onam-bird-count-2026',
    ['whtkin2', 'maghor2', 'rewbul', 'brakit1', 'litegr', 'inpher1'],
    ['Kole wetlands, Thrissur', 'Kumarakom, Kottayam', 'Munnar, Idukki'],
  ),
  'bhogali-bihu-2026': photos(
    'bhogali-bihu-2026',
    ['greadj1', 'bahgoo', 'litegr'],
    ['Deepor Beel, Guwahati', 'Maguri Beel, Tinsukia'],
  ),
  'rongali-bihu-2026': photos(
    'rongali-bihu-2026',
    ['grehor1', 'copbar1', 'asikoe2'],
    ['Kaziranga, Golaghat', 'Jorhat'],
  ),
  'uttarakhand-bird-count-2026': photos(
    'uttarakhand-bird-count-2026',
    ['blwthr1', 'wcrred1'],
    ['Sattal, Nainital', 'Mussoorie, Dehradun'],
  ),
  'pongal-bird-count-2026': photos(
    'pongal-bird-count-2026',
    ['paisto1', 'inpher1', 'whbwat1'],
    ['Vedanthangal', 'Koonthankulam'],
  ),
  'all-women-nature-walks-2026': photos(
    'all-women-nature-walks-2026',
    ['pursun3', 'ashpri1', 'comtai1', 'revbul'],
    ['Lodhi Garden, Delhi', 'Sanjay Gandhi NP, Mumbai'],
  ),
};

