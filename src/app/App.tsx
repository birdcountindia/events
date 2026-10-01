import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { useTheme } from '@/theme/themeContext';
import { ButtonLink, Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { StatBlock, StatRow } from '@/components/ui/StatBlock';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PaperScrap } from '@/components/collage/PaperScrap';
import { HandNote } from '@/components/collage/HandNote';
import { Highlighter } from '@/components/collage/Highlighter';
import { BirdImage } from '@/components/media/BirdImage';
import { EmptyState } from '@/components/ui/EmptyState';

function Primitives() {
  const { toggleTheme, theme } = useTheme();
  return (
    <main className="mx-auto max-w-5xl space-y-10 p-8">
      <SectionHeading title="Bird counts around the year" level={1} size="lg" sparks />
      <div className="flex flex-wrap gap-4">
        <Button variant="primary" size="lg" arrow onClick={toggleTheme}>
          Toggle theme ({theme})
        </Button>
        <ButtonLink to="/" arrow>
          View results
        </ButtonLink>
        <Button variant="alt" arrow>
          Learn more
        </Button>
      </div>
      <div className="flex gap-2">
        <Chip tone="ongoing">Ongoing</Chip>
        <Chip tone="upcoming">Upcoming</Chip>
        <Chip tone="past">Past</Chip>
        <Chip tone="date">Jan–Dec 2026</Chip>
      </div>
      <StatRow className="max-w-md">
        <StatBlock label="Campuses" value={395} countUp />
        <StatBlock label="Species" value={558} />
        <StatBlock label="Checklists" value={null} pending />
      </StatRow>
      <div className="flex items-start gap-10">
        <PaperScrap>Citizen science for a thriving biodiversity</PaperScrap>
        <HandNote arrow="down-left">{'Same birds.\nNew stories.'}</HandNote>
        <Highlighter className="text-2xl">Real people. Real birds.</Highlighter>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <BirdImage alt="Placeholder" caption="Indian Peafowl" silhouette="peacock" aspect="aspect-[4/3]" />
        <BirdImage alt="Placeholder" caption="Kingfisher" silhouette="kingfisher" tone="sky" aspect="aspect-[4/3]" />
        <BirdImage alt="Placeholder" caption="Lapwing" silhouette="wader" tone="wetland" aspect="aspect-[4/3]" />
      </div>
      <EmptyState>Try another event.</EmptyState>
    </main>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Primitives />
      </BrowserRouter>
    </ThemeProvider>
  );
}
