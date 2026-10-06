import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

const LOGO = { src: '/images/bci-logo.webp', width: 1200, height: 370 };

/**
 * The official Bird Count India logo, always in its original colours. It sits
 * on a light "paper" plate in both themes (blending into the page in light
 * mode), so the dark grey and orange stay legible on the dark theme too.
 * Size it with a height class on the image; width follows.
 */
export function LogoImage({
  className,
  alt = 'Bird Count India',
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <span className="inline-flex shrink-0 rounded-md bg-[#F4EDDC] px-2 py-1 dark:shadow-[0_0_0_1px_rgb(239_231_211/0.25)]">
      <img
        src={LOGO.src}
        alt={alt}
        width={LOGO.width}
        height={LOGO.height}
        decoding="async"
        className={cn('w-auto max-w-none', className)}
      />
    </span>
  );
}

/** The main Bird Count India website. */
export const BCI_WEBSITE = 'https://birdcount.in/';

interface LogoProps {
  className?: string;
  /** Height utility for the logo image. */
  imageClassName?: string;
  onNavigate?: () => void;
  /** Link to an external site (e.g. birdcount.in) instead of the dashboard home. */
  href?: string;
}

/** Logo link: dashboard home by default, or an external site when href is given. */
export function Logo({ className, imageClassName = 'h-10', onNavigate, href }: LogoProps) {
  const classes = cn('inline-flex shrink-0 items-center', className);
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={classes}
        title="Open birdcount.in in a new tab"
      >
        <LogoImage
          alt="Bird Count India, opens birdcount.in in a new tab"
          className={imageClassName}
        />
      </a>
    );
  }
  return (
    <Link to="/" onClick={onNavigate} className={classes}>
      <LogoImage alt="Bird Count India, home" className={imageClassName} />
    </Link>
  );
}
