/**
 * Draws an event's results card (1080×1350 JPG, a size that suits social
 * media) on a canvas: logo, name, dates and place, the three headline
 * numbers, the area covered, the top district and the most reported species.
 * Everything comes from the event's results; nothing is filled in.
 */
import type { BCIEvent, EventResults, StatItem } from '@/api/types';
import { formatDateRange, formatNumber, formatShort } from './format';
import { rankDistricts } from './districtRanking';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const C = {
  bg: '#f4eddc',
  surface: '#f8f3e6',
  ink: '#1a1a17',
  muted: '#5c584d',
  mustard: '#e9c032',
  forest: '#1f4b3a',
  white: '#fdfbf5',
};
const DISPLAY = "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif";
const SANS = "'DM Sans Variable', 'DM Sans', system-ui, sans-serif";
const LOGO = '/images/bci-logo.webp';

const font = (weight: number, size: number, family = DISPLAY) => `${weight} ${size}px ${family}`;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Splits text into lines that fit `width`, at most `max` lines (last one ellipsised). */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > max) {
    const kept = lines.slice(0, max);
    let last = kept[max - 1]!;
    while (ctx.measureText(`${last}…`).width > width && last.length > 1) last = last.slice(0, -1);
    kept[max - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

const stat = (results: EventResults, key: StatItem['key']) =>
  results.kpis.find((k) => k.key === key) ?? null;

function placeOf(event: BCIEvent, results: EventResults): string {
  if (event.scope.stateName) return event.scope.stateName;
  if (results.regionLevel === 'country') return results.regions.map((r) => r.name).join(', ');
  return 'India';
}

/** Draws the card for an event; resolves once fonts and the logo are ready. */
export async function drawResultsCard(
  event: BCIEvent,
  results: EventResults,
): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts?.load(font(800, 64)),
    document.fonts?.load(font(600, 30, SANS)),
    document.fonts?.load(font(400, 30, SANS)),
  ]).catch(() => undefined);
  const logo = await loadImage(LOGO);

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const pad = 72;
  const inner = CARD_WIDTH - pad * 2;

  // Paper and frame.
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, CARD_WIDTH - 56, CARD_HEIGHT - 56);

  // Logo and label.
  let y = pad + 8;
  if (logo) {
    const h = 96;
    const w = (logo.width / logo.height) * h;
    ctx.drawImage(logo, pad, y, w, h);
  }
  ctx.font = font(800, 24);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'right';
  ctx.fillText('EVENT RESULTS', CARD_WIDTH - pad, y + 34);
  ctx.font = font(400, 22, SANS);
  ctx.fillStyle = C.muted;
  ctx.fillText(
    results.dataStage === 'final' ? 'Final results' : 'Preliminary',
    CARD_WIDTH - pad,
    y + 66,
  );
  ctx.textAlign = 'left';

  // Title.
  y += 96 + 96;
  ctx.font = font(800, 76);
  ctx.fillStyle = C.ink;
  const title = wrap(ctx, event.name.toUpperCase(), inner, 3);
  for (const line of title) {
    ctx.fillText(line, pad, y);
    y += 80;
  }
  ctx.font = font(400, 32, SANS);
  ctx.fillStyle = C.muted;
  ctx.fillText(
    `${formatDateRange(event.startDate, event.endDate)}  ·  ${placeOf(event, results)}`,
    pad,
    y + 4,
  );
  y += 50;

  // Headline numbers.
  const lead = (['eBirders', 'checklists', 'species'] as const)
    .map((k) => stat(results, k))
    .filter((k): k is StatItem => k !== null);
  const boxes = lead.length ? lead : results.kpis.slice(0, 3);
  const gap = 24;
  const boxW = (inner - gap * (boxes.length - 1)) / Math.max(boxes.length, 1);
  const boxH = 210;
  boxes.forEach((k, i) => {
    const x = pad + i * (boxW + gap);
    ctx.fillStyle = C.ink;
    ctx.fillRect(x + 8, y + 8, boxW, boxH);
    ctx.fillStyle = C.surface;
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, boxW, boxH);
    ctx.fillStyle = C.ink;
    ctx.font = font(800, 92);
    ctx.fillText(k.value === null ? '—' : formatShort(k.value), x + 26, y + 104);
    ctx.font = font(400, 24, SANS);
    ctx.fillStyle = C.muted;
    if (k.value !== null && k.value >= 1000) ctx.fillText(formatNumber(k.value), x + 28, y + 142);
    ctx.font = font(700, 30);
    ctx.fillStyle = C.ink;
    ctx.fillText(k.label, x + 26, y + boxH - 28);
  });
  y += boxH + 52;

  // Area covered and top district.
  const facts: string[] = [];
  const area = stat(results, 'districts') ?? stat(results, 'states') ?? stat(results, 'countries');
  if (area?.value != null) facts.push(`${formatNumber(area.value)} ${area.label.toLowerCase()}`);
  if (results.daily.length > 1) facts.push(`${results.daily.length} days`);
  const top = rankDistricts(results.districts ?? [], 'checklists')[0];
  ctx.font = font(400, 30, SANS);
  ctx.fillStyle = C.ink;
  if (facts.length) {
    ctx.fillText(facts.join('  ·  '), pad, y);
    y += 46;
  }
  if (top) {
    ctx.fillText(`Most checklists: ${top.name} (${formatNumber(top.checklists)})`, pad, y);
    y += 46;
  }
  y += 8;

  // Most reported species (or, for campus counts, campuses with most species).
  const species = results.topSpecies.slice(0, 5);
  const campuses = [...results.campuses]
    .filter((c) => c.species != null)
    .sort((a, b) => (b.species ?? 0) - (a.species ?? 0))
    .slice(0, 5);
  const rows: [string, string][] = species.length
    ? species.map((s) => [
        s.commonName,
        s.frequency == null ? '' : `${s.frequency.toLocaleString('en-IN')}% of lists`,
      ])
    : campuses.map((c) => [c.name, `${formatNumber(c.species)} species`]);
  const footerTop = CARD_HEIGHT - 132;
  if (rows.length) {
    const panelH = Math.min(footerTop - 24 - y, 76 + rows.length * 48);
    ctx.fillStyle = C.forest;
    ctx.fillRect(pad, y, inner, panelH);
    ctx.fillStyle = C.mustard;
    ctx.font = font(800, 26);
    ctx.fillText(
      species.length ? 'MOST REPORTED SPECIES' : 'CAMPUSES WITH MOST SPECIES',
      pad + 32,
      y + 48,
    );
    let ry = y + 96;
    rows.forEach(([name, value], i) => {
      if (ry > y + panelH - 14) return;
      ctx.fillStyle = C.white;
      ctx.font = font(700, 30);
      const label = wrap(ctx, `${i + 1}. ${name}`, inner - 330, 1)[0]!;
      ctx.fillText(label, pad + 32, ry);
      ctx.font = font(400, 26, SANS);
      ctx.textAlign = 'right';
      ctx.fillText(value, CARD_WIDTH - pad - 32, ry);
      ctx.textAlign = 'left';
      ry += 48;
    });
  }

  // Footer.
  ctx.fillStyle = C.mustard;
  ctx.fillRect(28, CARD_HEIGHT - 110, CARD_WIDTH - 56, 82);
  ctx.fillStyle = C.ink;
  ctx.font = font(800, 30);
  ctx.fillText('birdcount.in', pad, CARD_HEIGHT - 58);
  ctx.font = font(400, 22, SANS);
  ctx.textAlign = 'right';
  ctx.fillText(
    'Figures: Bird Count India analysis of eBird data',
    CARD_WIDTH - pad,
    CARD_HEIGHT - 60,
  );
  ctx.textAlign = 'left';

  return canvas;
}

/** The card as a JPG blob. */
export async function resultsCardBlob(event: BCIEvent, results: EventResults): Promise<Blob> {
  const canvas = await drawResultsCard(event, results);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not draw the card'))),
      'image/jpeg',
      0.92,
    ),
  );
}

export const resultsCardFilename = (event: BCIEvent) => `${event.slug}-results-card.jpg`;
