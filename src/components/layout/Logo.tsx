import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M2 22c7 1 13-1 18-6 1-6 0-11-3-15 6 2 10 7 11 13l3-2c3-2 7-2 9 0l5 1-5 2c-1 6-5 11-11 14l-4 9-3-1 1-6c-3 1-7 1-10-1l-5 5-1-3 3-4c-3-1-6-3-8-6Z"
      />
    </svg>
  );
}

interface LogoProps {
  compact?: boolean;
  className?: string;
  onNavigate?: () => void;
}

export function Logo({ compact, className, onNavigate }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className={cn('inline-flex items-center gap-2.5 text-ink', className)}
      aria-label="Bird Count India, home"
    >
      <LogoMark className="h-9 w-10 shrink-0" />
      {!compact && (
        <span className="font-display text-[1.45rem] !leading-[0.9]">
          Bird Count
          <br />
          India
        </span>
      )}
    </Link>
  );
}
