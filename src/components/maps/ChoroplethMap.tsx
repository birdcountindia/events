import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { RegionStat } from '@/api/types';
import { cn } from '@/lib/cn';
import { bucketFor, type Bucket } from '@/lib/buckets';
import { formatNumber } from '@/lib/format';
import type { GeoLayer } from './geoData';
import { bucketFill, METRIC_LABEL, type MapMetric } from './mapScale';

interface ChoroplethMapProps {
  layer: GeoLayer;
  regions: RegionStat[];
  metric: MapMetric;
  buckets: Bucket[];
  label: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Called with the region under the pointer or keyboard focus (null when none). */
  onHover?: (id: string | null, name?: string) => void;
  className?: string;
}

interface Hover {
  id: string;
  x: number;
  y: number;
  /** Tooltip opens to the left near the right edge. */
  flip: boolean;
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
  onHover,
  className,
}: ChoroplethMapProps) {
  const uid = useId().replace(/:/g, '');
  const wrapper = useRef<HTMLDivElement>(null);
  const shapeRefs = useRef(new Map<string, SVGPathElement>());
  const [hover, setHover] = useState<Hover | null>(null);
  const hoverId = hover?.id ?? null;
  // Figures by shape id, including places drawn separately (a region's `parts`),
  // and the region each such place belongs to (selecting it selects that region).
  const { byId, parentOf } = useMemo(() => {
    const byId = new Map<string, RegionStat>();
    const parentOf = new Map<string, RegionStat>();
    for (const r of regions) {
      byId.set(r.id, r);
      for (const p of r.parts ?? []) {
        byId.set(p.id, p);
        parentOf.set(p.id, r);
      }
    }
    return { byId, parentOf };
  }, [regions]);
  useEffect(() => {
    // With its name, also for regions that have no figures (the data's spelling first).
    const name = hoverId
      ? byId.get(hoverId)?.name || layer.shapes.find((s) => s.id === hoverId)?.name
      : undefined;
    onHover?.(hoverId, name);
    // Report only when the region changes, not on every pointer move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoverId]);
  const select = (id: string) => onSelect?.(parentOf.get(id)?.id ?? id);
  const isSelected = (id: string) =>
    selectedId != null && (id === selectedId || parentOf.get(id)?.id === selectedId);
  const order = useMemo(
    () => [...layer.shapes].sort((a, b) => a.name.localeCompare(b.name)).map((s) => s.id),
    [layer.shapes],
  );
  const [focusId, setFocusId] = useState<string | null>(null);
  const tabbableId = focusId ?? order.find(isSelected) ?? order[0];

  const describe = (id: string, name: string) => {
    const r = byId.get(id);
    const value = r?.[metric];
    return `${r?.name || name}: ${value ? `${formatNumber(value)} ${METRIC_LABEL[metric]}` : 'no data'}`;
  };

  const placeTooltipAt = (id: string) => {
    const shape = layer.shapes.find((s) => s.id === id);
    const box = wrapper.current?.getBoundingClientRect();
    if (!shape || !box) return;
    const scale = box.width / layer.width;
    const x = shape.centroid[0] * scale;
    setHover({ id, x, y: shape.centroid[1] * scale, flip: x > box.width * 0.6 });
  };

  const onPointerMove = (e: PointerEvent, id: string) => {
    const box = wrapper.current?.getBoundingClientRect();
    if (!box) return;
    const x = e.clientX - box.left;
    setHover({ id, x, y: e.clientY - box.top, flip: x > box.width * 0.6 });
  };

  const onKeyDown = (e: KeyboardEvent, id: string) => {
    const i = order.indexOf(id);
    let next: string | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = order[(i + 1) % order.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = order[(i - 1 + order.length) % order.length];
    else if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    else if ((e.key === 'Enter' || e.key === ' ') && onSelect) {
      e.preventDefault();
      select(id);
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
  // Draw the selected shape last so its outline sits on top.
  const shapes = useMemo(() => {
    const on = (id: string) =>
      selectedId != null && (id === selectedId || parentOf.get(id)?.id === selectedId);
    return [...layer.shapes].sort((a, b) => Number(on(a.id)) - Number(on(b.id)));
  }, [layer.shapes, selectedId, parentOf]);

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
          <pattern
            id={`${uid}-hatch`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="6" fill="var(--map-empty)" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="var(--muted)"
              strokeWidth="1"
              opacity="0.35"
            />
          </pattern>
        </defs>
        {shapes.map((shape) => {
          const stats = byId.get(shape.id);
          const fill = bucketFill(
            bucketFor(stats?.[metric], buckets),
            buckets.length,
            `${uid}-hatch`,
          );
          const selected = isSelected(shape.id);
          return (
            <g key={shape.id}>
              {/* A dark rim under a tiny place's coloured dots, so even the lightest
                colour stands out from the background (like the legend swatches). */}
              {shape.tiny && !selected && (
                <path
                  d={shape.d}
                  fill="none"
                  stroke="var(--map-tiny-rim, var(--muted))"
                  strokeWidth={4.5}
                  strokeLinejoin="round"
                  aria-hidden
                  pointerEvents="none"
                />
              )}
              <path
                ref={(el) => {
                  if (el) shapeRefs.current.set(shape.id, el);
                  else shapeRefs.current.delete(shape.id);
                }}
                d={shape.d}
                fill={fill}
                // A tiny place (e.g. Lakshadweep's islands) is outlined thickly in
                // its own colour so it shows as dots; muted when it has no data.
                stroke={
                  selected
                    ? 'var(--ink)'
                    : shape.tiny
                      ? fill.startsWith('url(')
                        ? 'var(--muted)'
                        : fill
                      : 'var(--map-stroke)'
                }
                strokeWidth={shape.tiny ? (selected ? 4 : 3) : selected ? 2.5 : 0.8}
                data-tiny={shape.tiny || undefined}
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
                onClick={() => select(shape.id)}
                onFocus={() => {
                  setFocusId(shape.id);
                  placeTooltipAt(shape.id);
                }}
                onBlur={() => setHover(null)}
                onKeyDown={(e) => onKeyDown(e, shape.id)}
              />
            </g>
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
            transform: `translate(${hover.flip ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
          }}
        >
          {/* The data's name where there is one (it can be spelt differently in the boundary file). */}
          <p className="mb-1 text-sm font-bold">{hoveredStats?.name || hovered.name}</p>
          {parentOf.has(hover.id) && (
            <p className="-mt-0.5 mb-1 text-muted">Part of {parentOf.get(hover.id)!.name}</p>
          )}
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
