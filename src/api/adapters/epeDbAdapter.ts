/**
 * EPE internal database source — STUB.
 *
 * The EPE database is the system of record for the event catalogue (series,
 * editions, dates, layout, partners), reviewed final figures, and regional
 * breakdowns computed from the eBird Basic Dataset.
 *
 * ⚠️ Database credentials stay in the backend. The frontend never connects
 * to the database directly.
 *
 * The row shapes below are a proposal; adjust them to the real schema and
 * keep `mapEditionRow` as the single place where DB rows become `BCIEvent`s.
 */
import type { BCIEvent, DataStage, EventCategory, LayoutType, Partner } from '../types';
import { cleanText, optionalText, parseCount } from '../normalize';

export interface EpeEditionRow {
  edition_id: string;
  series_id: string;
  slug: string;
  name: string;
  short_name: string | null;
  year: number;
  category: EventCategory;
  layout_type: LayoutType;
  audience: string | null;
  tagline: string | null;
  description: string | null;
  start_date: string; // DATE
  end_date: string; // DATE
  data_stage: DataStage;
  scope_level: 'national' | 'multi-country' | 'state';
  state_code: string | null;
  countries: string[] | null;
  parent_slug: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  updated_at: string | null; // TIMESTAMPTZ
  /** Headline numbers, as reviewed by EPE: [{ key, label, value }] */
  stats: { key: string; label: string; value: string | number | null }[];
}

export interface EpePartnerRow {
  partner_id: string;
  name: string;
  url: string | null;
  logo_url: string | null;
  role: string | null;
}

export function mapPartnerRow(row: EpePartnerRow): Partner {
  return {
    id: row.partner_id,
    name: cleanText(row.name),
    url: row.url ?? undefined,
    logo: row.logo_url,
    role: optionalText(row.role) ?? undefined,
  };
}

export function mapEditionRow(row: EpeEditionRow, partners: EpePartnerRow[] = []): BCIEvent {
  return {
    id: row.edition_id,
    slug: row.slug,
    seriesId: row.series_id,
    name: cleanText(row.name),
    shortName: optionalText(row.short_name) ?? undefined,
    year: row.year,
    category: row.category,
    layoutType: row.layout_type,
    audience: cleanText(row.audience),
    tagline: cleanText(row.tagline),
    description: cleanText(row.description),
    startDate: row.start_date,
    endDate: row.end_date < row.start_date ? row.start_date : row.end_date,
    dataStage: row.data_stage,
    stats: row.stats.map((s) => ({
      key: s.key as BCIEvent['stats'][number]['key'],
      label: cleanText(s.label),
      value: parseCount(s.value),
      pending: s.value === '*' || undefined,
      source: 'epe',
      asOf: row.updated_at ?? undefined,
    })),
    scope: {
      level: row.scope_level,
      stateCode: row.state_code ?? undefined,
      countries: row.countries ?? undefined,
    },
    image: { src: row.hero_image_url, alt: cleanText(row.hero_image_alt) || cleanText(row.name) },
    partners: partners.map(mapPartnerRow),
    parentSlug: row.parent_slug ?? undefined,
    lastUpdated: row.updated_at ?? undefined,
  };
}

// TODO(backend): query editions (+ partners, notes, gallery picks) and expose
// them through the endpoints in docs/BACKEND_CONTRACT.md.
