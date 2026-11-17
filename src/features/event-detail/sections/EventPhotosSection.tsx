import type { BCIEvent } from '@/api/types';
import { useEventPhotos } from '@/hooks/queries';
import { EventPhotoGallery } from '@/components/report/EventPhotoGallery';
import { photosDescription } from '@/lib/macaulay';
import { Section } from './Section';

/**
 * "Photos from the count": birds photographed during this event, as picked by
 * its coordinators (public/data/event-photos.csv). Hidden until there are some.
 */
export function EventPhotosSection({ event }: { event: BCIEvent }) {
  const { data: photos } = useEventPhotos(event.slug);
  if (!photos?.length) return null;
  return (
    <Section
      id="photos"
      title="Photos from the count"
      description={photosDescription(photos, event.shortName ?? event.name)}
    >
      <EventPhotoGallery photos={photos} eventName={event.shortName ?? event.name} />
    </Section>
  );
}
