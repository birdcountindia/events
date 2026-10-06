import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

const LOGO = {
  light: '/images/bci-logo.webp',
  dark: '/images/bci-logo-dark.webp',
  width: 1200,
  height: 370,
};

/**
 * The official Bird Count India logo (birds + wordmark). Two files: the original
 * for the light theme, and one with the grey recoloured to off-white for the
 * dark theme (orange unchanged). Size it with a height class; width follows.
 */
export function LogoImage({
  className,
  alt = 'Bird Count India',
}: {
  className?: string;
  alt?: string;
}) {
  const common = {
    width: LOGO.width,
    height: LOGO.height,
    decoding: 'async' as const,
    className: cn('w-auto max-w-none', className),
  };
  return (
    <>
      <img src={LOGO.light} alt={alt} {...common} className={cn(common.className, 'dark:hidden')} />
      <img
        src={LOGO.dark}
        alt={alt}
        {...common}
        className={cn(common.className, 'hidden dark:block')}
      />
    </>
  );
}

interface LogoProps {
  className?: string;
  /** Height utility for the logo image. */
  imageClassName?: string;
  onNavigate?: () => void;
}

/** Logo linking home (header, sidebar). */
export function Logo({ className, imageClassName = 'h-10', onNavigate }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className={cn('inline-flex shrink-0 items-center', className)}
    >
      <LogoImage alt="Bird Count India, home" className={imageClassName} />
    </Link>
  );
}
