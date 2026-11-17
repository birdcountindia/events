import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { EventPhoto } from '@/api/types';
import { renderWithProviders } from '@/test/render';
import { EventPhotoGallery } from './EventPhotoGallery';

const photo = (id: number, extra: Partial<EventPhoto> = {}): EventPhoto => ({
  id: `ML${id}`,
  assetId: id,
  speciesName: 'Indian Peafowl',
  scientificName: 'Pavo cristatus',
  photographer: 'Asha Rao',
  location: 'Pune, Maharashtra, India',
  date: '14 Feb 2026',
  width: 320,
  height: 240,
  license: null,
  licenseUrl: null,
  sourceUrl: `https://macaulaylibrary.org/asset/${id}`,
  embedUrl: `https://macaulaylibrary.org/asset/${id}/embed`,
  image: {
    src: `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${id}/640`,
    fullSrc: `https://cdn.download.ams.birds.cornell.edu/api/v2/asset/${id}/1200`,
    alt: 'Indian Peafowl, photographed by Asha Rao',
  },
  ...extra,
});

describe('EventPhotoGallery', () => {
  it('links each photo to its Macaulay Library page and credits the photographer', () => {
    renderWithProviders(<EventPhotoGallery photos={[photo(111111)]} eventName="GBBC 2026" />);
    expect(screen.getByRole('link', { name: /^ML111111 on the Macaulay Library/ })).toHaveAttribute(
      'href',
      'https://macaulaylibrary.org/asset/111111',
    );
    expect(screen.getByText('© Asha Rao')).toBeInTheDocument();
    // The browser picks a size from the image server.
    expect(screen.getByAltText('Indian Peafowl, photographed by Asha Rao')).toHaveAttribute(
      'srcset',
      expect.stringContaining('/asset/111111/900 900w'),
    );
  });

  it('opens the details with the full credit and licence', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <EventPhotoGallery
        photos={[
          photo(111111),
          photo(222222, {
            speciesName: 'Asian Koel',
            license: 'CC BY-SA 4.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          }),
        ]}
        eventName="GBBC 2026"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Photo details: Asian Koel by Asha Rao' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Asian Koel' })).toBeInTheDocument();
    expect(within(dialog).getByText('14 Feb 2026')).toBeInTheDocument();
    expect(within(dialog).getByText('Pune, Maharashtra, India')).toBeInTheDocument();
    expect(within(dialog).getAllByRole('link', { name: /CC BY-SA 4\.0/ })[0]).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by-sa/4.0/',
    );
    expect(dialog).toHaveTextContent(
      '“Asian Koel” by Asha Rao, Macaulay Library at the Cornell Lab of Ornithology (ML222222), licensed under CC BY-SA 4.0.',
    );
    expect(
      within(dialog).getByRole('link', { name: /View original on the Macaulay Library/ }),
    ).toHaveAttribute('href', 'https://macaulaylibrary.org/asset/222222');
    // The credit label on the enlarged photo.
    expect(dialog.querySelector('[data-photo-credit]')).toHaveTextContent(
      'Asha Rao / Macaulay Library',
    );
  });

  it('without a licence, credits "© photographer" and says details that are missing', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <EventPhotoGallery photos={[photo(333333, { date: null, location: null })]} />,
    );
    await user.click(screen.getByRole('button', { name: /^Photo details:/ }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('© Asha Rao. All rights reserved by the photographer.');
    expect(within(dialog).getAllByText('Not stated')).toHaveLength(2);
    expect(dialog.querySelector('[data-photo-credit]')).toHaveTextContent(
      '© Asha Rao / Macaulay Library',
    );
  });

  it('shows the first 12, then all on request', async () => {
    const user = userEvent.setup();
    const many = Array.from({ length: 15 }, (_, i) => photo(100000 + i));
    renderWithProviders(<EventPhotoGallery photos={many} />);
    expect(screen.getAllByRole('button', { name: /^Photo details:/ })).toHaveLength(12);
    await user.click(screen.getByRole('button', { name: 'Show all 15 photos' }));
    expect(screen.getAllByRole('button', { name: /^Photo details:/ })).toHaveLength(15);
  });
});
