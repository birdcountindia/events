import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { CONTRIBUTORS, FILES } from 'virtual:species-photos';
import {
  CONTRIBUTOR_UNKNOWN,
  photoCredit,
  photoKey,
  speciesPhotosFrom,
  withSpeciesPhotos,
} from './speciesPhotos';

const photos = speciesPhotosFrom(
  [
    'Yellow-bellied Fairy-Fantail.jpg',
    "Abbott's Babbler.jpg",
    'Indian Peafowl.jpg',
    'Indian Gray Hornbill.jpg',
    'Uncredited Bird.jpg',
  ],
  [
    {
      commonName: 'Yellow-bellied Fairy-Fantail',
      scientificName: 'Chelidorhynx hypoxanthus',
      contributor: 'Rajkumar Das',
    },
    {
      commonName: "Abbott's Babbler",
      scientificName: 'Malacocincla abbotti',
      contributor: 'Kit Day',
    },
    { commonName: 'Indian Peafowl', scientificName: 'Pavo cristatus', contributor: 'Bhaarat Vyas' },
    {
      commonName: 'Indian Gray Hornbill',
      scientificName: 'Ocyceros birostris',
      contributor: 'Arpit Bansal',
    },
  ],
);

const species = (
  code: string,
  commonName: string,
  scientificName: string,
  checklists: number,
): SpeciesSummary => ({
  code,
  commonName,
  scientificName,
  checklists,
  image: { src: null, alt: commonName, placeholder: { tone: 'forest' } },
});
const peafowl = species('inpeaf1', 'Indian Peafowl', 'Pavo cristatus', 120);

describe('species photos', () => {
  it('builds thumbnail and full-size URLs from the same filename', () => {
    const p = photos.get(photoKey('Yellow-bellied Fairy-Fantail'))!;
    expect(p.name).toBe('Yellow-bellied Fairy-Fantail');
    expect(p.thumb).toBe(
      '/images/cropped_480x320/cropped_480x320/Yellow-bellied%20Fairy-Fantail.jpg',
    );
    expect(p.full).toBe(
      '/images/cropped_960x640/cropped_960x640/Yellow-bellied%20Fairy-Fantail.jpg',
    );
    expect(photos.get(photoKey("Abbott's Babbler"))!.thumb).toContain("Abbott's%20Babbler.jpg");
  });

  it('attaches contributor and scientific name from the sheet by name', () => {
    expect(photos.get(photoKey('Yellow-bellied Fairy-Fantail'))).toMatchObject({
      contributor: 'Rajkumar Das',
      scientificName: 'Chelidorhynx hypoxanthus',
    });
    expect(photos.get(photoKey('Uncredited Bird'))!.contributor).toBeUndefined();
  });

  it('match keys ignore case, spacing, punctuation, accents and grey/gray', () => {
    expect(photoKey('Yellow-bellied Fairy-Fantail')).toBe(photoKey('yellow bellied fairy fantail'));
    expect(photoKey('Indian Grey Hornbill')).toBe(photoKey('Indian Gray Hornbill'));
    expect(photoKey('Pióro')).toBe(photoKey('Pioro'));
  });

  it('credit line, with a fallback when the contributor is unknown', () => {
    expect(photoCredit('Marco Valentini')).toBe('Photo: Marco Valentini');
    expect(photoCredit(undefined)).toBe(CONTRIBUTOR_UNKNOWN);
    expect(photoCredit('')).toBe(CONTRIBUTOR_UNKNOWN);
  });

  it('attaches photos and credits to listed species and adds photographed-only species', () => {
    const merged = withSpeciesPhotos([peafowl], photos);
    expect(merged).toHaveLength(5);
    expect(merged[0]).toMatchObject({
      code: 'inpeaf1',
      checklists: 120,
      image: {
        src: '/images/cropped_480x320/cropped_480x320/Indian%20Peafowl.jpg',
        fullSrc: '/images/cropped_960x640/cropped_960x640/Indian%20Peafowl.jpg',
        credit: 'Bhaarat Vyas',
      },
    });
    const fantail = merged.find((s) => s.commonName === 'Yellow-bellied Fairy-Fantail')!;
    expect(fantail).toMatchObject({
      scientificName: 'Chelidorhynx hypoxanthus',
      checklists: null,
      image: { credit: 'Rajkumar Das' },
    });
  });

  it('matches by scientific name, so "Grey" and "Gray" spellings are one species', () => {
    const grey = species('inghor2', 'Indian Grey Hornbill', 'Ocyceros birostris', 30);
    const merged = withSpeciesPhotos([grey], photos);
    expect(merged.filter((s) => /Hornbill/.test(s.commonName))).toHaveLength(1);
    expect(merged[0]!.image).toMatchObject({
      src: expect.stringContaining('Indian%20Gray%20Hornbill.jpg'),
      credit: 'Arpit Bansal',
    });
  });

  it('keeps a photo the data source already provides', () => {
    const own = { ...peafowl, image: { src: '/own.jpg', alt: 'x' } };
    const merged = withSpeciesPhotos([own], photos);
    expect(merged[0]!.image!.src).toBe('/own.jpg');
    expect(merged.filter((s) => s.commonName === 'Indian Peafowl')).toHaveLength(1);
  });

  it('reads the photos and the contributor sheet from disk', () => {
    expect(FILES.every((f) => /\.(jpe?g|png|webp)$/i.test(f))).toBe(true);
    expect(CONTRIBUTORS.every((r) => r.commonName && !/\s{2}/.test(r.contributor))).toBe(true);
  });
});
