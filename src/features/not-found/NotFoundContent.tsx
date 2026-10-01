import { ButtonLink } from '@/components/ui/Button';
import { HandNote } from '@/components/collage/HandNote';
import { MagpieRobinCharacter } from '@/components/collage/birds';
import { FlyingBirds } from '@/components/collage/doodles';

interface NotFoundContentProps {
  title?: string;
  message?: string;
}

export function NotFoundContent({
  title = 'This page has flown off',
  message = 'We looked in every bush and tree, but the page you’re after isn’t here.',
}: NotFoundContentProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center py-12 text-center">
      <p className="font-display text-[clamp(5rem,16vw,9rem)] !leading-none text-mustard [-webkit-text-stroke:2px_var(--line)]">
        404
      </p>
      <div className="relative my-4">
        <MagpieRobinCharacter className="h-28 text-ink" />
        <FlyingBirds aria-hidden className="absolute -top-4 -right-16 h-8 w-16 text-ink" />
        <HandNote
          className="absolute top-2 -left-36 hidden text-xl sm:flex"
          arrow="right"
          rotate={-8}
        >
          tweet?
        </HandNote>
      </div>
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-md text-muted">{message}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/" variant="primary" arrow>
          Back to home
        </ButtonLink>
        <ButtonLink to="/events" variant="outline" arrow>
          Browse events
        </ButtonLink>
      </div>
    </div>
  );
}
