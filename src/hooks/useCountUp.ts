import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Animates 0 → target once (ease-out). Returns the target immediately under reduced motion. */
export function useCountUp(target: number | null | undefined, durationMs = 900): number | null {
  const reduced = usePrefersReducedMotion();
  const valid = typeof target === 'number' && Number.isFinite(target);
  const animate = valid && !reduced && typeof requestAnimationFrame !== 'undefined';
  const [progress, setProgress] = useState(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, target, durationMs]);

  if (!valid) return target ?? null;
  if (!animate) return target;
  return Math.round(target * easeOutCubic(progress));
}
