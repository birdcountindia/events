import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BirdImage } from './BirdImage';

/** IntersectionObserver stand-in whose callback the test can fire. */
function mockObserver() {
  let fire: (isIntersecting: boolean) => void = () => {};
  const Observer = vi.fn(function (this: unknown, cb: IntersectionObserverCallback) {
    fire = (isIntersecting) =>
      cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn(), takeRecords: () => [] };
  });
  vi.stubGlobal('IntersectionObserver', Observer);
  return (isIntersecting: boolean) => act(() => fire(isIntersecting));
}

afterEach(() => vi.unstubAllGlobals());

describe('BirdImage loadWhenNear', () => {
  it('does not request the image until it nears the viewport', () => {
    const near = mockObserver();
    const { container } = render(<BirdImage src="/thumb.jpg" alt="Myna" loadWhenNear />);
    expect(container.querySelector('img')).toBeNull();
    near(false);
    expect(container.querySelector('img')).toBeNull();
    near(true);
    expect(screen.getByAltText('Myna')).toHaveAttribute('src', '/thumb.jpg');
  });

  it('waits on a plain background, without the shimmering skeleton', () => {
    mockObserver();
    const { container } = render(<BirdImage src="/thumb.jpg" alt="Myna" loadWhenNear />);
    expect(container.querySelector('[class*="shimmer"]')).toBeNull();
  });

  it('loads right away without loadWhenNear', () => {
    mockObserver();
    render(<BirdImage src="/thumb.jpg" alt="Myna" />);
    expect(screen.getByAltText('Myna')).toHaveAttribute('src', '/thumb.jpg');
  });

  it('shows the placeholder image while the large one loads', () => {
    const { container } = render(
      <BirdImage src="/full.jpg" placeholderSrc="/thumb.jpg" alt="Myna" priority />,
    );
    const imgs = [...container.querySelectorAll('img')].map((i) => i.getAttribute('src'));
    expect(imgs).toEqual(['/thumb.jpg', '/full.jpg']);
  });
});

describe('BirdImage credit', () => {
  it('draws the photographer on the photo, hidden from screen readers', () => {
    mockObserver();
    const { container } = render(
      <BirdImage src="/thumb.jpg" alt="Myna" credit="Marco Valentini" />,
    );
    const label = container.querySelector('[data-photo-credit]');
    expect(label).toHaveTextContent('Marco Valentini');
    expect(label).toHaveAttribute('aria-hidden', 'true');
    expect(label).toHaveClass('pointer-events-none');
  });

  it('shows no label without a credit or on a placeholder', () => {
    mockObserver();
    const none = render(<BirdImage src="/thumb.jpg" alt="Myna" />);
    expect(none.container.querySelector('[data-photo-credit]')).toBeNull();
    const placeholder = render(<BirdImage alt="Myna" credit="Marco Valentini" />);
    expect(placeholder.container.querySelector('[data-photo-credit]')).toBeNull();
  });
});
