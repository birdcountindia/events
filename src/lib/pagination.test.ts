import { describe, expect, it } from 'vitest';
import { pageCount, pageItems, parsePage } from './pagination';

describe('pageItems', () => {
  it('lists every page when there are only a few', () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it('keeps first, last and neighbours, with gaps between', () => {
    expect(pageItems(6, 28)).toEqual([1, 'gap', 5, 6, 7, 'gap', 28]);
    expect(pageItems(1, 28)).toEqual([1, 2, 'gap', 28]);
    expect(pageItems(28, 28)).toEqual([1, 'gap', 27, 28]);
  });

  it('fills a single skipped page rather than showing a gap', () => {
    expect(pageItems(4, 28)).toEqual([1, 2, 3, 4, 5, 'gap', 28]);
  });
});

describe('pageCount / parsePage', () => {
  it('counts pages of 50', () => {
    expect(pageCount(0, 50)).toBe(1);
    expect(pageCount(50, 50)).toBe(1);
    expect(pageCount(51, 50)).toBe(2);
    expect(pageCount(1380, 50)).toBe(28);
  });

  it('clamps URL values', () => {
    expect(parsePage('3', 28)).toBe(3);
    expect(parsePage('99', 28)).toBe(28);
    expect(parsePage('0', 28)).toBe(1);
    expect(parsePage('abc', 28)).toBe(1);
    expect(parsePage(null, 28)).toBe(1);
  });
});
