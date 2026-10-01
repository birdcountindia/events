import { describe, expect, it } from 'vitest';
import {
  cleanText,
  normalizeCampusRows,
  optionalText,
  parseCount,
  stateIdFromName,
  toStat,
} from './normalize';

describe('cleanText', () => {
  it('repairs mojibake apostrophes and dashes', () => {
    expect(cleanText('St. Josephâ€™s College')).toBe('St. Joseph’s College');
    expect(cleanText('Krishi Vigyan Kendra â€“ Farm')).toBe('Krishi Vigyan Kendra – Farm');
  });

  it('collapses whitespace and handles empty input', () => {
    expect(cleanText('  IISER,   Pune ')).toBe('IISER, Pune');
    expect(cleanText(null)).toBe('');
  });
});

describe('optionalText', () => {
  it('maps placeholder cells to null', () => {
    for (const v of ['', '*', '**', '-', 'N/A', 'na', 'TBD', 'pending']) {
      expect(optionalText(v)).toBeNull();
    }
    expect(optionalText('Ashy Prinia')).toBe('Ashy Prinia');
  });
});

describe('parseCount', () => {
  it('parses numbers with odd separators', () => {
    expect(parseCount('20,874')).toBe(20874);
    expect(parseCount('1,02')).toBe(102);
    expect(parseCount('1 48 932')).toBe(148932);
    expect(parseCount(395)).toBe(395);
  });

  it('never returns NaN', () => {
    for (const v of ['*', '', 'abc', '12a', '-5', null, undefined, Number.NaN, -1]) {
      expect(parseCount(v as string)).toBeNull();
    }
  });
});

describe('stateIdFromName', () => {
  it('matches names regardless of case and "&"', () => {
    expect(stateIdFromName('Kerala')).toBe('IN-KL');
    expect(stateIdFromName('jammu & kashmir')).toBe('IN-JK');
    expect(stateIdFromName('Atlantis')).toBeNull();
  });
});

describe('normalizeCampusRows', () => {
  const row = (name: string, species: string, ebirders = '5', common = 'House Crow') => ({
    'Campus Name': name,
    City: 'Pune',
    State: 'Maharashtra',
    '# Total Species': species,
    '# eBirders': ebirders,
    'Most Common Species Reported': common,
  });

  it('merges duplicates, keeping the most complete row', () => {
    const campuses = normalizeCampusRows([
      row('IISER, Pune', '*', '*', '*'),
      row('  IISER,  Pune ', '96', '31', 'Ashy Prinia'),
    ]);
    expect(campuses).toHaveLength(1);
    expect(campuses[0]).toMatchObject({
      species: 96,
      eBirders: 31,
      mostCommonSpecies: 'Ashy Prinia',
    });
  });

  it('keeps pending values as null and drops rows without a known state', () => {
    const campuses = normalizeCampusRows([
      row('A College', '*'),
      { ...row('Nowhere College', '10'), State: 'Unknown' },
    ]);
    expect(campuses).toHaveLength(1);
    expect(campuses[0]?.species).toBeNull();
  });
});

describe('toStat', () => {
  it('flags "*" as pending with a null value', () => {
    expect(toStat('species', 'Species', '*')).toMatchObject({ value: null, pending: true });
    expect(toStat('species', 'Species', '558')).toMatchObject({ value: 558 });
  });
});
