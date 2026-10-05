import type { CreditedPhoto } from '@/content/photos';
import { cn } from '@/lib/cn';

/** Licence-compliant credit line: caption · Photo: author (linked), licence (linked). */
export function PhotoCredit({ photo, className }: { photo: CreditedPhoto; className?: string }) {
  return (
    <p className={cn('text-[0.72rem] text-muted', className)}>
      {photo.caption} · Photo:{' '}
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer noopener" className="underline">
        {photo.author}
      </a>
      ,{' '}
      <a href={photo.licenseUrl} target="_blank" rel="noreferrer noopener" className="underline">
        {photo.license}
      </a>
      {photo.modified && ` (${photo.modified})`}
    </p>
  );
}
