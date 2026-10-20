import { describe, expect, it } from 'vitest';
import type { SpeciesSummary } from '@/api/types';
import { FILES } from 'virtual:species-photos';
import { photoKey, speciesPhotosFrom, withSpeciesPhotos } from './speciesPhotos';

const photos = speciesPhotosFrom([
  'Yellow-bellied Fairy-Fantail.jpg',
  "Abbott's Babbler.jpg",
  'Indian Peafowl.jpg',
]);

const peafowl: SpeciesSummary = {
  code: 'inpeaf1',
  commonName: 'Indian Peafowl',
  scientificName: 'Pavo cristatus',
  checklists: 120,
  image: { src: null, alt: 'Indian Peafowl', placeholder: { tone: 'forest' } },
};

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

  it('matches names regardless of case, spaces and hyphens', () => {
    expect(photoKey('Yellow-bellied Fairy-Fantail')).toBe(photoKey('yellow bellied fairy fantail'));
  });

  it('attaches photos to listed species and adds photographed-only species', () => {
    const merged = withSpeciesPhotos([peafowl], photos);
    expect(merged).toHaveLength(3);
    expect(merged[0]).toMatchObject({
      code: 'inpeaf1',
      checklists: 120,
      image: {
        src: '/images/cropped_480x320/cropped_480x320/Indian%20Peafowl.jpg',
        fullSrc: '/images/cropped_960x640/cropped_960x640/Indian%20Peafowl.jpg',
      },
    });
    const extra = merged.slice(1);
    expect(extra.map((s) => s.commonName).sort()).toEqual([
      "Abbott's Babbler",
      'Yellow-bellied Fairy-Fantail',
    ]);
    expect(extra.every((s) => s.checklists === null && s.image?.fullSrc)).toBe(true);
  });

  it('keeps a photo the data source already provides', () => {
    const own = { ...peafowl, image: { src: '/own.jpg', alt: 'x' } };
    expect(withSpeciesPhotos([own], photos)[0]!.image!.src).toBe('/own.jpg');
  });

  it('reads the photo list from the folders (thumbnail and full size both present)', () => {
    expect(Array.isArray(FILES)).toBe(true);
    expect(FILES.every((f) => /\.(jpe?g|png|webp)$/i.test(f))).toBe(true);
  });
});
