import { ButtonLink } from '@/components/ui/Button';
import { HandNote } from '@/components/collage/HandNote';
import { PaperScrap } from '@/components/collage/PaperScrap';
import { KingfisherCharacter } from '@/components/collage/birds';
import { FlyingBirds, Scribble } from '@/components/collage/doodles';
import { HERO_IMAGE } from './content';

const TORN = 'polygon(4% 20%, 30% 0, 62% 14%, 100% 4%, 94% 60%, 100% 100%, 50% 88%, 0 100%)';

/** Torn paper scraps behind the hero image. Pure decoration. */
function Scraps() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span
        className="absolute bottom-0 left-[46%] h-14 w-32 bg-blue/80"
        style={{ clipPath: TORN, transform: 'rotate(-4deg)' }}
      />
      <span
        className="absolute right-[4%] bottom-0 h-16 w-44 bg-coral/75"
        style={{
          clipPath: TORN,
          transform: 'rotate(3deg)',
          backgroundImage: 'radial-gradient(rgb(0 0 0 / 0.18) 1px, transparent 1.5px)',
          backgroundSize: '6px 6px',
        }}
      />
      <span
        className="absolute right-[24%] bottom-2 h-10 w-24 bg-forest/70"
        style={{ clipPath: TORN, transform: 'rotate(-8deg)' }}
      />
    </div>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full lg:-my-4">
      <span aria-hidden className="absolute inset-[6%] rounded-full bg-mustard" />
      {/* Ink "sun rays" above the circle */}
      <svg
        aria-hidden
        viewBox="0 0 120 40"
        className="absolute -top-2 left-[18%] w-28 text-ink"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M14 34 8 14M42 26l2-22M70 28l12-18" />
      </svg>
      {HERO_IMAGE.src ? (
        <img
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          className="relative h-full w-full object-contain"
          fetchPriority="high"
        />
      ) : (
        <KingfisherCharacter
          role="img"
          aria-hidden={false}
          aria-label={HERO_IMAGE.alt}
          className="relative top-[6%] -right-[6%] h-full w-full drop-shadow-[4px_6px_0_rgb(0_0_0/0.12)]"
        />
      )}
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex h-full flex-col justify-center overflow-hidden pb-10 lg:pb-8"
    >
      <Scraps />
      <div className="relative grid items-center gap-6 lg:grid-cols-[auto_1fr]">
        <div className="relative z-10">
          <h1
            id="hero-title"
            className="font-display text-[clamp(2.4rem,4.3vw,3.9rem)] !leading-[0.92]"
          >
            <span className="block sm:whitespace-nowrap">Bird counts</span>
            <span className="block sm:whitespace-nowrap">around the year</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-snug text-ink/90">
            Explore India’s bird-counting events, their results and the people behind them.
          </p>
          <div className="mt-7">
            <ButtonLink to="/events" variant="primary" size="lg" arrow>
              Explore events
            </ButtonLink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-[22rem] lg:max-w-[26rem]">
          <HeroArt />
          <div className="absolute -top-1 right-0 hidden w-40 sm:block xl:-right-2">
            <PaperScrap rotate={-5}>Citizen Science for a thriving biodiversity</PaperScrap>
          </div>
          <HandNote
            className="absolute bottom-[4%] -left-4 hidden text-2xl sm:flex sm:-left-24 lg:-left-10"
            arrow="up-right"
            rotate={-12}
          >
            {'Same\nbirds.\nNew\nstories.'}
          </HandNote>
          <FlyingBirds
            aria-hidden
            className="absolute top-[34%] right-0 hidden h-8 w-16 text-ink sm:block"
          />
          <Scribble
            aria-hidden
            className="absolute bottom-[22%] left-[6%] hidden size-8 text-ink md:block"
          />
        </div>
      </div>
    </section>
  );
}
