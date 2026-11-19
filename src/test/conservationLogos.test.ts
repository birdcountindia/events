// The logo files under public/ (keys only; nothing is loaded).
const FILES = new Set(
  Object.keys(import.meta.glob('/public/images/conservation-logos/**/*.{png,svg}')),
);
import { describe, expect, it } from 'vitest';
import { iucnLogo, soibLogo } from '@/content/conservationLogos';

const onDisk = (src: string) => FILES.has(`/public${decodeURIComponent(src)}`);

describe('conservation logos', () => {
  it('maps every IUCN category to its own logo, and the file exists', () => {
    const categories = {
      'Critically Endangered': 'CR',
      Endangered: 'EN',
      Vulnerable: 'VU',
      'Near Threatened': 'NT',
      'Least Concern': 'LC',
      'Data Deficient': 'DD',
      'Not Evaluated': 'NE',
      'Extinct in the Wild': 'EW',
      Extinct: 'EX',
    };
    for (const [name, code] of Object.entries(categories)) {
      const logo = iucnLogo(name);
      expect(logo?.code).toBe(code);
      expect(logo?.label).toBe(`IUCN Red List: ${name}`);
      expect(onDisk(logo!.src), logo!.src).toBe(true);
    }
  });

  it('maps the three SoIB priority levels, and the files exist', () => {
    for (const level of ['High', 'Moderate', 'Low']) {
      const logo = soibLogo(level);
      expect(logo?.label).toBe(`State of India’s Birds: ${level} priority`);
      expect(onDisk(logo!.src), logo!.src).toBe(true);
    }
  });

  it('gives no logo to unknown or unassessed statuses', () => {
    expect(iucnLogo('Not recognized')).toBeNull();
    expect(iucnLogo(null)).toBeNull();
    expect(iucnLogo(undefined)).toBeNull();
    expect(soibLogo(null)).toBeNull();
    expect(soibLogo('Unknown')).toBeNull();
  });
});
