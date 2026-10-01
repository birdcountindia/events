import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { ArrowRight } from '@/components/icons';
import { Sparks } from '@/components/collage/doodles';

interface SectionHeadingProps {
  title: ReactNode;
  id?: string;
  level?: 1 | 2 | 3;
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Small ink-stroke accent after the title, as in the mockups. */
  sparks?: boolean;
  action?: { label: string; to: string };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: ReactNode;
}

const SIZES = {
  sm: 'text-lg sm:text-xl',
  md: 'text-2xl sm:text-[1.9rem]',
  lg: 'text-4xl sm:text-5xl',
};

export function SectionHeading({
  title,
  id,
  level = 2,
  eyebrow,
  description,
  sparks,
  action,
  size = 'md',
  className,
  children,
}: SectionHeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-2', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold tracking-[0.14em] text-muted uppercase">
            {eyebrow}
          </p>
        )}
        <Tag id={id} className={cn('font-display flex items-center gap-2', SIZES[size])}>
          <span className="min-w-0">{title}</span>
          {sparks && <Sparks className="size-6 shrink-0 text-ink" />}
        </Tag>
        {description && (
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{description}</p>
        )}
      </div>
      {children}
      {action && (
        <Link
          to={action.to}
          className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
