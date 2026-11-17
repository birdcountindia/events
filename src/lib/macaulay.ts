import type { EventPhoto } from '@/api/types';

/** The Macaulay Library at the Cornell Lab of Ornithology, as credited. */
export const ML_NAME = 'Macaulay Library at the Cornell Lab of Ornithology';
export const ML_HOME = 'https://www.macaulaylibrary.org/';

/** Macaulay Library image server; widths 160, 320, 480, 640, 900, 1200, 1800, 2400. */
export const mlImageUrl = (assetId: number, width: number) =>
  `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${assetId}/${width}`;

/** Grid images: the browser picks the size its column needs. */
export const mlSrcSet = (assetId: number) =>
  [320, 480, 640, 900].map((w) => `${mlImageUrl(assetId, w)} ${w}w`).join(', ');

/** "Eric Bodker" or, when the page doesn't say, "Unknown photographer". */
export const photographerName = (p: Pick<EventPhoto, 'photographer'>) =>
  p.photographer ?? 'Unknown photographer';

/** Short credit, e.g. on the photo: "© Eric Bodker / Macaulay Library". */
export function shortCredit(p: Pick<EventPhoto, 'photographer' | 'license'>): string {
  const who = photographerName(p);
  return `${p.license ? who : `© ${who}`} / Macaulay Library`;
}
