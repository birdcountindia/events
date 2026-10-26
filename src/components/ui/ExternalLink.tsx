import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ExternalIcon } from '@/components/icons';
import { buttonClasses, type ButtonStyleProps } from './buttonStyles';

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  /** Render as a button (outline by default) instead of an inline text link. */
  button?: boolean | ButtonStyleProps;
}

/** Link to another website, always in a new tab, with an outbound icon. */
export function ExternalLink({ href, children, className, button }: ExternalLinkProps) {
  const style = button
    ? buttonClasses({ variant: 'outline', ...(typeof button === 'object' ? button : {}) })
    : 'inline-flex items-center gap-1 font-semibold underline decoration-hairline underline-offset-4 hover:decoration-current';
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(style, className)}>
      {children}
      <ExternalIcon className={button ? 'size-4' : 'size-3.5'} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
