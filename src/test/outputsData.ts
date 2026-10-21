/**
 * The dashboard data generated from outputs/outputs/ (npm run data), read
 * from public/data/bci for tests. Tests check behaviour against the real
 * figures, not fixtures.
 */
import type { BCIEvent, EventResults } from '@/api/types';

const fs = (await import('node:fs' as string)) as {
  readFileSync: (file: string, encoding: 'utf8') => string;
};
const cwd = (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
const read = <T>(rel: string): T =>
  JSON.parse(fs.readFileSync(`${cwd}/public/data/bci/${rel}`, 'utf8')) as T;

export const OUTPUT_EVENTS = read<BCIEvent[]>('events.json');
export const outputResults = (slug: string) => read<EventResults>(`results/${slug}.json`);
export const outputEvent = (slug: string) => {
  const event = OUTPUT_EVENTS.find((e) => e.slug === slug);
  if (!event) throw new Error(`No event ${slug} in public/data/bci/events.json`);
  return event;
};
