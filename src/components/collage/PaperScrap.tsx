import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Tape } from './Tape';

interface PaperScrapProps {
  children: ReactNode;
  className?: string;
  rotate?: number;
  taped?: boolean;
}

const TORN =
  'polygon(0 4%, 6% 0, 14% 3%, 23% 0, 33% 2%, 44% 0, 55% 3%, 66% 0, 77% 2%, 88% 0, 100% 3%, 98% 18%, 100% 34%, 98% 52%, 100% 70%, 98% 86%, 100% 97%, 89% 100%, 78% 97%, 66% 100%, 54% 97%, 42% 100%, 31% 97%, 19% 100%, 8% 97%, 0 100%, 2% 82%, 0 64%, 2% 46%, 0 28%)';

/** A torn scrap of paper holding a short handwritten aside. Never holds essential info. */
export function PaperScrap({ children, className, rotate = -3, taped = true }: PaperScrapProps) {
  return (
    <div
      className={cn('relative inline-block', className)}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div
        className="bg-scrap px-4 pt-4 pb-3 font-hand text-[1.35rem] leading-[1.05] text-[#2a2620] shadow-[2px_3px_0_rgb(0_0_0/0.12)]"
        style={{ clipPath: TORN }}
      >
        {children}
      </div>
      {taped && <Tape className="-top-3 left-1/2 -translate-x-1/2 !w-16" rotate={rotate + 6} />}
    </div>
  );
}
