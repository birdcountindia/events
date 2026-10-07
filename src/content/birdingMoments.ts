import type { CreditedPhoto } from './photos';

/**
 * Homepage "Out in the field" carousel: people birding, each slide tied to a
 * BCI event. These are openly licensed stand-in photos from Wikimedia Commons
 * (not taken at the linked events); replace them with real event photos by
 * swapping the files in public/images/birding/ and updating the entries here.
 */
export interface BirdingMoment {
  id: string;
  /** Slug of the associated event (name, dates and status come from event data). */
  eventSlug: string;
  title: string;
  description: string;
  thumb: string;
  photo: CreditedPhoto;
}

const BY_SA = {
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  modified: 'cropped',
  width: 1400,
  height: 875,
} as const;

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const BIRDING_MOMENTS: BirdingMoment[] = [
  {
    id: 'gbbc',
    eventSlug: 'gbbc-2026',
    title: 'Every patch counts',
    description:
      'A birder scans the grassland at the edge of the city. During the Great Backyard Bird Count, lists from parks, terraces and open ground like this one build India’s February snapshot.',
    thumb: '/images/birding/gbbc-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/gbbc.webp',
      alt: 'A young birder in a cap looks through binoculars across a grassy wetland edge',
      caption: 'Birdwatching on the edge of a city wetland',
      author: 'P. Jeganathan',
      sourceUrl: commons('Birdwatching_India_02.JPG'),
    },
  },
  {
    id: 'cbc',
    eventSlug: 'campus-bird-count-2026',
    title: 'Students on the lookout',
    description:
      'School students take turns with binoculars on a field trip. Campus Bird Count invites schools, colleges and institutes to survey the birds on their own grounds.',
    thumb: '/images/birding/cbc-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/cbc.webp',
      alt: 'A group of school students with binoculars and notebooks watching birds beside a tea estate',
      caption: 'Students birdwatching beside a tea estate',
      author: 'P. Jeganathan',
      sourceUrl: commons('Birdwatching_in_India_JEG0901.jpg'),
    },
  },
  {
    id: 'onam',
    eventSlug: 'onam-bird-count-2026',
    title: 'Counting together in Kerala',
    description:
      'Volunteers gather on a coconut-lined path before a water bird count near Vembanad. The Onam Bird Count brings birders out across all fourteen districts of Kerala.',
    thumb: '/images/birding/onam-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/onam.webp',
      alt: 'A group of birders standing in a circle on a palm-lined path, listening to a briefing',
      caption: 'Vembanad Water Bird Count, Kerala',
      author: 'Vishnubonam',
      sourceUrl: commons('Vembanad_Water_Bird_Count.jpg'),
    },
  },
  {
    id: 'ukbc',
    eventSlug: 'uttarakhand-bird-count-2026',
    title: 'From the foothills to the treeline',
    description:
      'A birding group in Dehradun after a morning in the field. The Uttarakhand Bird Count follows autumn migration through the state’s Himalayan valleys.',
    thumb: '/images/birding/ukbc-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/ukbc.webp',
      alt: 'A large group of birders posing together in front of a red-brick heritage building',
      caption: 'Birding group, Dehradun',
      author: 'Irvin calicut',
      sourceUrl: commons('Group_Photo_Dehradun.jpg'),
    },
  },
  {
    id: 'ibc',
    eventSlug: 'india-bird-count-2025',
    title: 'Wetlands on the move',
    description:
      'Two birders scan a wet meadow as migrants arrive. India Bird Count spends two autumn months following waders and waterbirds across the country.',
    thumb: '/images/birding/ibc-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/ibc.webp',
      alt: 'Two birders with binoculars standing in a green wetland with a city skyline behind',
      caption: 'Birdwatching on an urban wetland',
      author: 'P. Jeganathan',
      sourceUrl: commons('Birdwatching_India_07.JPG'),
    },
  },
  {
    id: 'migrant',
    eventSlug: 'migrant-watch-2026',
    title: 'Watching the mudflats',
    description:
      'A spotting scope trained on the tideline, where shorebirds stop to feed. Migrant Watch asks birders to log every passage migrant through October.',
    thumb: '/images/birding/migrant-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/migrant.webp',
      alt: 'A birder bends to look through a spotting scope on a tripod across wide coastal mudflats',
      caption: 'Scanning coastal mudflats with a spotting scope',
      author: 'P. Jeganathan',
      sourceUrl: commons('Birdwatching_India_04.JPG'),
    },
  },
  {
    id: 'wbd',
    eventSlug: 'wild-bird-day-2026',
    title: 'Note it, then share it',
    description:
      'A field notebook, binoculars and a checklist app: everything you need. On Wild Bird Day, count for fifteen minutes or all day and share your list on eBird.',
    thumb: '/images/birding/wbd-thumb.webp',
    photo: {
      ...BY_SA,
      src: '/images/birding/wbd.webp',
      alt: 'An open handwritten bird notebook with binoculars, a pen and a phone showing a birding app',
      caption: 'Field notes and a checklist app',
      author: 'P. Jeganathan',
      sourceUrl: commons('Birdwatching_India_08.jpg'),
    },
  },
];
