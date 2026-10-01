import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { RegionStat } from '@/api/types';
import { cn } from '@/lib/cn';
import { bucketFor, type Bucket } from '@/lib/buckets';
import { formatNumber } from '@/lib/format';
import type { GeoLayer } from './geoData';

export type MapMetric = 'checklists' | 'species' | 'eBirders';

export const METRIC_LABEL: Record<MapMetric, string> = {
  checklists: 'checklists',
  species: 'species',
  eBirders: 'eBirders',
};

interface ChoroplethMapProps {
  layer: GeoLayer;
  regions: RegionStat[];
  metric: MapMetric;
  buckets: Bucket[];
  label: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
}

/** Fill for a bucket, spreading fewer classes across the 5-step ramp. */
export function bucketFill(bucket: Bucket | null, total: number, hatchId: string): string {
  if (!bucket) return `url(#${hatchId})`;
  const step = total <= 1 ? 3 : Math.round((bucket.index / (total - 1)) * 4) + 1;
  return `var(--scale-${step})`;
}

interface Hover {
  id: string;
  x: number;
  y: number;
}

/**
 * Clean, decoration-free choropleth. Regions are keyboard reachable with a
 * single tab stop: arrow keys move between regions (alphabetical), Enter or
 * Space selects. Hover and focus both show the tooltip.
 */
export function ChoroplethMap({
  layer,
  regions,
  metric,
  buckets,
  label,
  selectedId,
  onSelect,
  className,
}: ChoroplethMapProps) {
  const uid = useId().replace(/:/g, '');
  const wrapper = useRef<HTMLDivElement>(null);
  const shapeRefs = useRef(new Map<string, SVGPathElement>());
  const [hover, setHover] = useState<Hover | null>(null);
  const byId = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const order = useMemo(
    () => [...layer.shapes].sort((a, b) => a.name.localeCompare(b.name)).map((s) => s.id),
    [layer.shapes],
  );
  const [focusId, setFocusId] = useState<string | null>(null);
  const tabbableId = focusId ?? selectedId ?? order[0];

  const describe = (id: string, name: string) => {
    const r = byId.get(id);
    const value = r?.[metric];
    return `${name}: ${value ? `${formatNumber(value)} ${METRIC_LABEL[metric]}` : 'no data'}`;
  };

  const placeTooltipAt = (id: string) => {
    const shape = layer.shapes.find((s) => s.id === id);
    const box = wrapper.current?.getBoundingClientRect();
    if (!shape || !box) return;
    const scale = box.width / layer.width;
    setHover({ id, x: shape.centroid[0] * scale, y: shape.centroid[1] * scale });
  };

  const onPointerMove = (e: PointerEvent, id: string) => {
    const box = wrapper.current?.getBoundingClientRect();
    if (!box) return;
    setHover({ id, x: e.clientX - box.left, y: e.clientY - box.top });
  };

  const onKeyDown = (e: KeyboardEvent, id: string) => {
    const i = order.indexOf(id);
    let next: string | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = order[(i + 1) % order.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = order[(i - 1 + order.length) % order.length];
    else if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    else if ((e.key === 'Enter' || e.key === ' ') && onSelect) {
      e.preventDefault();
      onSelect(id);
      return;
    } else if (e.key === 'Escape') {
      setHover(null);
      return;
    }
    if (!next) return;
    e.preventDefault();
    setFocusId(next);
    shapeRefs.current.get(next)?.focus();
  };

  const hovered = hover ? layer.shapes.find((s) => s.id === hover.id) : undefined;
  const hoveredStats = hover ? byId.get(hover.id) : undefined;
  const flipX = hover && wrapper.current ? hover.x > wrapper.current.clientWidth * 0.6 : false;
  // Draw the selected shape last so its outline sits on top.
  const shapes = useMemo(
    () => [...layer.shapes].sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId)),
    [layer.shapes, selectedId],
  );

  return (
    <div ref={wrapper} className={cn('relative', className)}>
      <svg
        viewBox={`0 0 ${layer.width} ${layer.height}`}
        role="group"
        aria-label={`${label}. Use arrow keys to move between regions${onSelect ? ' and Enter to select' : ''}.`}
        className="block h-auto w-full touch-manipulation"
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <pattern id={`${uid}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--map-empty)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--muted)" strokeWidth="1" opacity="0.35" />
          </pattern>
        </defs>
        {shapes.map((shape) => {
          const stats = byId.get(shape.id);
          const fill = bucketFill(bucketFor(stats?.[metric], buckets), buckets.length, `${uid}-hatch`);
          const selected = shape.id === selectedId;
          return (
            <path
              key={shape.id}
              ref={(el) => {
                if (el) shapeRefs.current.set(shape.id, el);
                else shapeRefs.current.delete(shape.id);
              }}
              d={shape.d}
              fill={fill}
              stroke={selected ? 'var(--ink)' : 'var(--map-stroke)'}
              strokeWidth={selected ? 2.5 : 0.8}
              strokeLinejoin="round"
              role={onSelect ? 'button' : 'img'}
              tabIndex={shape.id === tabbableId ? 0 : -1}
              aria-label={describe(shape.id, shape.name)}
              aria-pressed={onSelect ? selected : undefined}
              data-region={shape.id}
              className={cn(
                'outline-none transition-[filter] duration-150 focus-visible:[stroke:var(--focus)] focus-visible:[stroke-width:3px]',
                onSelect && 'cursor-pointer',
                hover?.id === shape.id && 'brightness-110 dark:brightness-125',
              )}
              onPointerMove={(e) => onPointerMove(e, shape.id)}
              onClick={() => onSelect?.(shape.id)}
              onFocus={() => {
                setFocusId(shape.id);
                placeTooltipAt(shape.id);
              }}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => onKeyDown(e, shape.id)}
            />
          );
        })}
      </svg>

      {hover && hovered && (
        <div
          id={`${uid}-tip`}
          aria-hidden
          className="pointer-events-none absolute z-10 w-max max-w-56 border-2 border-line bg-surface px-3 py-2 text-xs shadow-brut-sm"
          style={{
            left: hover.x,
            top: hover.y,
            transform: `translate(${flipX ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
          }}
        >
          <p className="mb-1 text-sm font-bold">{hovered.name}</p>
          {hoveredStats && (hoveredStats.checklists || hoveredStats.species) ? (
            <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 tabular">
              <dt className="text-muted">Checklists</dt>
              <dd className="text-right font-semibold">{formatNumber(hoveredStats.checklists)}</dd>
              <dt className="text-muted">Species</dt>
              <dd className="text-right font-semibold">{formatNumber(hoveredStats.species)}</dd>
              <dt className="text-muted">eBirders</dt>
              <dd className="text-right font-semibold">{formatNumber(hoveredStats.eBirders)}</dd>
            </dl>
          ) : (
            <p className="text-muted">No checklists yet</p>
          )}
        </div>
      )}
    </div>
  );
}
