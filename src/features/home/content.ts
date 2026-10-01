import type { ImageRef } from '@/api/types';

/**
 * Site-level imagery for the home page. Set `src` to a cut-out photograph
 * (transparent PNG/WebP works best on the mustard circle) to replace the
 * illustrated kingfisher.
 */
export const HERO_IMAGE: ImageRef = {
  src: null,
  alt: 'A Common Kingfisher perched on a branch',
};
