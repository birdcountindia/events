import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { DataDisclaimer, MapDisclaimer, PhotoRights } from './Disclaimers';

describe('PhotoRights', () => {
  it('names each photographer once, with all rights reserved', () => {
    render(<PhotoRights credits={['Ramesh Desai', 'Albin Jacob', 'Ramesh Desai']} />);
    expect(
      screen.getByText(
        'Photos © Ramesh Desai and Albin Jacob / Macaulay Library at the Cornell Lab of Ornithology. All rights reserved by the photographers; not to be reused without their permission.',
      ),
    ).toBeInTheDocument();
  });

  it('says how many photos have no photographer on record', () => {
    const { container } = render(<PhotoRights credits={['Albin Jacob', null, undefined]} />);
    expect(container).toHaveTextContent(
      'Photos © Albin Jacob / Macaulay Library at the Cornell Lab of Ornithology. All rights reserved by the photographer; not to be reused without their permission. 2 photos have no photographer on record.',
    );
  });

  it('renders nothing without photos', () => {
    const { container } = render(<PhotoRights credits={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('DataDisclaimer and MapDisclaimer', () => {
  it('cite eBird and say maps are indicative', () => {
    renderWithProviders(
      <>
        <DataDisclaimer />
        <MapDisclaimer />
      </>,
    );
    expect(screen.getByRole('complementary', { name: 'About the data' })).toHaveTextContent(
      'Cornell Lab of Ornithology, Ithaca, New York',
    );
    expect(screen.getByRole('link', { name: /www\.ebird\.org/ })).toHaveAttribute(
      'href',
      'https://ebird.org',
    );
    expect(screen.getByText(/Boundaries are indicative/)).toBeInTheDocument();
  });
});

describe('DataDisclaimer accuracy note', () => {
  it('says the numbers are not exact and may change', () => {
    renderWithProviders(<DataDisclaimer />);
    expect(screen.getByText(/These numbers are not exact and may change\./)).toBeInTheDocument();
  });
});
