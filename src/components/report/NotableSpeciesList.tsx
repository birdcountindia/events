import type { NotableSpecies } from '@/api/types';

/** Species the outputs flag as State of India's Birds priority (and endemic, where stated). */
export function NotableSpeciesList({ species }: { species: NotableSpecies[] }) {
  if (species.length === 0) return null;
  return (
    <div>
      <h3 className="mb-1 font-display text-xl">Conservation-priority species reported</h3>
      <p className="mb-3 text-sm text-muted">
        Classed as High priority in the{' '}
        <a
          href="https://stateofindiasbirds.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          State of India’s Birds
        </a>{' '}
        report, as listed in this count’s outputs.
      </p>
      <ul className="flex flex-wrap gap-2">
        {species.map((s) => (
          <li
            key={s.name}
            className="border border-hairline bg-surface-2 px-2 py-1 text-sm"
            title={`SoIB: ${s.soib} priority${s.endemicToIndia ? ' · endemic to India' : ''}`}
          >
            {s.name}
            {s.endemicToIndia && (
              <span className="ml-1.5 text-[0.65rem] font-bold tracking-wide text-muted uppercase">
                Endemic
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
