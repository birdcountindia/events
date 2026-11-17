/**
 * Draws an event's results card on a canvas: a 1080×1350 JPG (Instagram's 4:5
 * portrait size). A photo of the count's most commonly reported species fills
 * the top (whole, uncropped, with its photographer's credit); below it, on
 * deep green, the event name, dates and place, and the headline numbers.
 * Everything comes from the event's results; nothing is filled in.
 */
import type { BCIEvent, EventResults, StatItem } from '@/api/types';
import { photoForSpecies } from '@/content/speciesPhotos';
import { formatDateRange, formatNumber, formatShort } from './format';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
/** The species photos are 3:2, so at full width the photo is 720px tall. */
const PHOTO_HEIGHT = 720;
/** Strip above the photo for the logo and tag, so they never cover the bird. */
const HEADER = 128;
const PHOTO_BOTTOM = HEADER + PHOTO_HEIGHT;

const C = {
  cream: '#f8f3e6',
  ink: '#1a1a17',
  mustard: '#e9c032',
  forest: '#1f4b3a',
  forestDeep: '#163a2c',
  sage: '#b9d3c2',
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

/** Largest font size (down to `min`) at which `text` wraps into `maxLines` within `width`. */
function fitTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  maxLines: number,
  start: number,
  min: number,
) {
  for (let size = start; size >= min; size -= 4) {
    ctx.font = font(800, size);
    const lines = wrap(ctx, text, width, 99);
    if (lines.length <= maxLines) return { size, lines };
  }
  ctx.font = font(800, min);
  return { size: min, lines: wrap(ctx, text, width, maxLines) };
}

const stat = (results: EventResults, key: StatItem['key']) =>
  results.kpis.find((k) => k.key === key) ?? null;

function placeOf(event: BCIEvent, results: EventResults): string {
  if (event.scope.stateName) return event.scope.stateName;
  if (results.regionLevel === 'country') return results.regions.map((r) => r.name).join(', ');
  return 'India';
}

/** Rounded rectangle path. */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The photo for the card: the most reported species with a library photo. */
function heroPhoto(results: EventResults) {
  for (const s of results.topSpecies.slice(0, 10)) {
    const photo = photoForSpecies(s);
    if (photo) return { species: s.commonName, src: photo.full, credit: photo.contributor ?? null };
  }
  return null;
}

/** Draws the card for an event; resolves once fonts and images are ready. */
export async function drawResultsCard(
  event: BCIEvent,
  results: EventResults,
): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts?.load(font(800, 64)),
    document.fonts?.load(font(700, 30)),
    document.fonts?.load(font(600, 30, SANS)),
    document.fonts?.load(font(400, 30, SANS)),
  ]).catch(() => undefined);
  const hero = heroPhoto(results);
  const [logo, photo] = await Promise.all([
    loadImage(LOGO),
    hero ? loadImage(hero.src) : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const pad = 64;
  const inner = CARD_WIDTH - pad * 2;

  // Background: deep green.
  ctx.fillStyle = C.forest;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Photo across the top (whole 3:2 frame), fading into the green below.
  if (photo) {
    ctx.drawImage(photo, 0, HEADER, CARD_WIDTH, PHOTO_HEIGHT);
    const fade = ctx.createLinearGradient(0, PHOTO_BOTTOM - 300, 0, PHOTO_BOTTOM);
    fade.addColorStop(0, 'rgba(31,75,58,0)');
    fade.addColorStop(1, 'rgba(31,75,58,1)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, PHOTO_BOTTOM - 300, CARD_WIDTH, 300);
  } else {
    // No photo: soft mustard circles on the green.
    ctx.fillStyle = 'rgba(233,192,50,0.10)';
    ctx.beginPath();
    ctx.arc(CARD_WIDTH - 120, 260, 300, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(248,243,230,0.05)';
    ctx.beginPath();
    ctx.arc(140, CARD_HEIGHT - 300, 220, 0, Math.PI * 2);
    ctx.fill();
  }

  // Logo on a cream pill, top left; "Event report" tag, top right.
  if (logo) {
    const h = 68;
    const w = (logo.width / logo.height) * h;
    ctx.fillStyle = C.cream;
    roundRect(ctx, pad - 18, 24, w + 36, h + 20, 18);
    ctx.fill();
    ctx.drawImage(logo, pad, 34, w, h);
  }
  ctx.font = font(800, 26);
  const tag = 'EVENT REPORT';
  const tagW = ctx.measureText(tag).width + 44;
  ctx.fillStyle = C.mustard;
  roundRect(ctx, CARD_WIDTH - pad - tagW, 36, tagW, 56, 28);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.fillText(tag, CARD_WIDTH - pad - tagW / 2, 74);
  ctx.textAlign = 'left';

  // Photo credit, on the photo's lower left.
  if (photo && hero) {
    ctx.font = font(500, 20, SANS);
    const credit = `${hero.species}  ·  ${hero.credit ? `© ${hero.credit} / ` : ''}Macaulay Library`;
    const w = ctx.measureText(credit).width + 28;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, pad - 14, PHOTO_BOTTOM - 330, w, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(credit, pad, PHOTO_BOTTOM - 304);
  }

  // Event name, overlapping the faded bottom of the photo.
  let y = photo ? PHOTO_BOTTOM - 190 : 400;
  const { size, lines } = fitTitle(ctx, event.name.toUpperCase(), inner, 2, 96, 60);
  ctx.font = font(800, size);
  ctx.fillStyle = C.cream;
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  for (const line of lines) {
    ctx.fillText(line, pad, y);
    y += size * 1.02;
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Dates · place · days.
  const parts = [formatDateRange(event.startDate, event.endDate), placeOf(event, results)];
  if (results.daily.length > 1) parts.push(`${results.daily.length} days`);
  ctx.font = font(600, 32, SANS);
  ctx.fillStyle = C.mustard;
  ctx.fillText(wrap(ctx, parts.join('  ·  '), inner, 1)[0]!, pad, y + 8);
  y += 70;

  // Headline numbers: eBirders, checklists, species (and locations when known).
  const keys = ['eBirders', 'checklists', 'species', 'locations'] as const;
  const found = keys
    .map((k) => stat(results, k))
    .filter((k): k is StatItem => k !== null && k.value !== null);
  const boxes = found.length ? found : results.kpis.filter((k) => k.value !== null).slice(0, 3);
  const footerTop = CARD_HEIGHT - 120;
  const gap = 20;
  const cols = Math.max(boxes.length, 1);
  const boxW = (inner - gap * (cols - 1)) / cols;
  const boxH = Math.min(230, footerTop - 120 - y);
  const numberMax = Math.min(cols >= 4 ? 80 : 104, Math.round(boxH * 0.45));
  boxes.forEach((k, i) => {
    const x = pad + i * (boxW + gap);
    ctx.fillStyle = 'rgba(248,243,230,0.08)';
    roundRect(ctx, x, y, boxW, boxH, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,192,50,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = C.cream;
    // Shrink the number until it fits its box.
    const text = formatShort(k.value!);
    let numberSize = numberMax;
    ctx.font = font(800, numberSize);
    while (ctx.measureText(text).width > boxW - 44 && numberSize > 40) {
      numberSize -= 4;
      ctx.font = font(800, numberSize);
    }
    ctx.fillText(text, x + 24, y + 22 + numberMax * 0.82);
    if (k.value! >= 1000) {
      ctx.font = font(400, 22, SANS);
      ctx.fillStyle = C.sage;
      ctx.fillText(formatNumber(k.value!), x + 26, y + 22 + numberMax * 0.82 + 32);
    }
    ctx.font = font(700, 28);
    ctx.fillStyle = C.mustard;
    ctx.fillText(wrap(ctx, k.label.toUpperCase(), boxW - 44, 1)[0]!, x + 24, y + boxH - 28);
  });

  // Thank-you line, between the numbers and the footer.
  const birders = stat(results, 'eBirders')?.value;
  ctx.font = font(700, 34);
  ctx.fillStyle = C.cream;
  ctx.fillText(
    birders
      ? `Thank you to all ${formatNumber(birders)} eBirders who took part!`
      : 'Thank you to everyone who took part!',
    pad,
    y + boxH + 70,
  );

  // Footer band.
  ctx.fillStyle = C.mustard;
  ctx.fillRect(0, footerTop, CARD_WIDTH, CARD_HEIGHT - footerTop);
  ctx.fillStyle = C.ink;
  ctx.font = font(800, 40);
  ctx.fillText('birdcount.in', pad, footerTop + 72);
  ctx.font = font(500, 21, SANS);
  ctx.textAlign = 'right';
  ctx.fillText('Bird Count India analysis of eBird data', CARD_WIDTH - pad, footerTop + 56);
  ctx.fillText('Figures may change as checklists are reviewed', CARD_WIDTH - pad, footerTop + 86);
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
