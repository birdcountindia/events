# Bird Count India: Event Report Dashboard

One place for the reports from every Bird Count India (BCI) and partner event: GBBC, Campus Bird Count, Wild Bird Day, Himalayan Bird Count, Onam, Bihu and more. It covers live summaries, preliminary and final results, maps, species, photo galleries, organiser notes and data downloads.

The look is _an interactive digital birding magazine that also works as a data dashboard_: paper and ink, thick borders, editorial type, and light collage touches that stay at the edges of the information.

**Current phase:** frontend only, running on realistic mock data. The data layer is built so the real sources (EPE database, eBird API, Google Sheets) can be connected without touching UI components.

![Home, light](docs/screenshots/home-light.png)
![Home, dark](docs/screenshots/home-dark.png)

## Quick start

Requires Node 20 or later.

```bash
npm install
npm run dev            # http://localhost:5173
```

| Script                | What it does                                                                     |
| --------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`         | Start the dev server                                                             |
| `npm run build`       | Type-check and build to `dist/`                                                  |
| `npm run preview`     | Serve the production build                                                       |
| `npm run typecheck`   | TypeScript (strict)                                                              |
| `npm run lint`        | ESLint (including accessibility rules)                                           |
| `npm run format`      | Prettier                                                                         |
| `npm test`            | Unit and component tests (Vitest + React Testing Library)                        |
| `npm run e2e`         | End-to-end tests (Playwright). Run `npx playwright install chromium` once first. |
| `npm run screenshots` | Regenerate `docs/screenshots/*.png`                                              |
| `npm run check`       | Typecheck, lint, test and build in one go                                        |

### Demo switches (mock data only)

- `?mockSlow=1` makes every request take about 3 s, so you can see the loading skeletons.
- `?mockFail=1` makes every request fail, so you can see the error and retry states.
- `VITE_REFERENCE_DATE=2026-10-01` pins "today", so event statuses come out the same every time.

## Tech stack

Vite, React 18, TypeScript (strict), Tailwind CSS 4, React Router, TanStack Query, Recharts, d3-geo + topojson-client, Vitest + React Testing Library, Playwright, ESLint and Prettier. There's no UI kit: every component is custom.

## Project structure

```
src/
  api/                    data layer (the only code that knows about sources)
    types.ts              domain model: BCIEvent, EventResults, StatItem, RegionStat, …
    client.ts             single entry point (`api.*`) + search helpers; picks the adapter
    normalize.ts          cleans raw source data (placeholders, mojibake, duplicates, odd numbers)
    reference/states.ts   36 states/UTs with IDs matching the map files
    adapters/
      DataAdapter.ts      the interface every source implements
      mockAdapter.ts      default: mock data with 300–700 ms simulated latency
      httpAdapter.ts      production: calls the BCI backend (docs/BACKEND_CONTRACT.md)
      epeDbAdapter.ts     stub: EPE DB row shapes → domain (backend-side)
      ebirdAdapter.ts     stub: eBird API 2.0 payloads → domain (backend-side)
      googleSheetsAdapter.ts  stub: Sheets values → domain (backend-side)
  mocks/                  mock catalogue, history, regions, species, stories, campus sheet
  hooks/                  TanStack Query hooks (queries.ts) and small UI hooks
  lib/                    pure logic: status, formatting (en-IN), filters, buckets, downloads
  theme/                  theme provider, persisted light/dark
  styles/                 tokens.css (all colours) + index.css (Tailwind theme mapping)
  components/
    ui/                   Button, Card, Chip, StatBlock, SectionHeading, Skeleton, EmptyState,
                          ErrorState, Tabs, Select, SearchInput, Breadcrumbs, DataTable…
    collage/              Tape, PaperScrap, HandNote, Highlighter, doodles, bird illustrations
    media/                BirdImage (skeleton, placeholder, duotone, torn edge)
    layout/               Sidebar / rail / drawer, TopBar, GlobalSearch, Footer
    maps/                 RegionMap, ChoroplethMap, MapLegend, geo loaders
    charts/               YearBarChart, TrendLineChart
    events/ species/ report/ data/   domain components shared by pages
  features/               one folder per route (home, events, event-detail, results, …)
  assets/geo/             India states + Kerala districts TopoJSON
e2e/                      Playwright specs
docs/                     BACKEND_CONTRACT.md, DECISIONS.md, screenshots/
```

**Rule:** components consume **hooks and domain types only**. They never import from `api/adapters` or `mocks`.

## Routes

| Route                   | Page                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| `/`                     | Home: hero, totals, featured events, map, participation chart, top species, CTA            |
| `/events`               | Events explorer: search, type, month and status filters, list/grid (all synced to the URL) |
| `/events/:slug`         | Event detail: one template with four layout variants                                       |
| `/events/:slug/results` | Results: stage banner, KPIs, trends, coverage, species, tables, notes, gallery, downloads  |
| `/results`              | Results from every event, grouped by stage                                                 |
| `/species`              | Species explorer                                                                           |
| `/explore-data`         | Download hub and data-source explainer                                                     |
| `/about`                | About BCI                                                                                  |
| `*`                     | 404                                                                                        |

### Layout variants (`event.layoutType`)

| Variant                 | Example                 | Wireframe | Key sections                                                                       |
| ----------------------- | ----------------------- | --------- | ---------------------------------------------------------------------------------- |
| `national-state-map`    | GBBC, Campus Bird Count | 3, 4      | India map with state selection, state panel (campus list for CBC), trends          |
| `multi-country`         | Himalayan Bird Count    | 2         | Country cards (India, Nepal, Bhutan), Results / Trends and Species / Gallery links |
| `state-district-map`    | Onam Bird Count         | 5         | District map with hover stats, "Birding data" and "Reports" buttons                |
| `parent-with-subevents` | Bihu Bird Count         | 6         | Sub-event list, cumulative-results card                                            |

All variants share the hero, "The Count at a Glance", "Stories from the Count", "Looking Back", "Explore the Data" and "Partners and Collaborators" sections.

## Theming

All colours are CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css): one block for light ("paper") and one for dark ("chalkboard", under `:root.dark`). [`src/styles/index.css`](src/styles/index.css) maps them to Tailwind utilities with `@theme inline`, so `bg-surface`, `text-muted`, `border-line`, `bg-panel` and so on switch automatically with the theme.

- **To change a colour**, edit the token in both blocks. Keep text pairs at WCAG AA (4.5:1). The current pairs were checked and are all at least 5.3:1.
- **Text-safe accents** (`--forest-text`, `--coral-text`, …) exist because the raw accents (for example mustard on ivory) aren't readable as text.
- **The map scale** (`--scale-1` … `--scale-5`) is a single-hue sequential ramp. In dark mode it reverses lightness.
- **Fonts:** Archivo (variable width, display), DM Sans (body) and Caveat (hand notes only), self-hosted via `@fontsource`. To swap a font, change `--font-display`, `--font-sans` or `--font-hand` in `index.css`.
- **The theme toggle** stores the choice in `localStorage` (`bci-theme`) and follows the OS until the user picks one. An inline script in `index.html` applies the theme before first paint, so there's no flash on reload.

## Real photos

Every image goes through `BirdImage`, which shows a skeleton while loading and an illustrated placeholder when there's no photo. Adding a real photo is a one-line change:

- **Event photos:** `image.src` in [`src/mocks/events.ts`](src/mocks/events.ts) (or `hero_image_url` from EPE later)
- **Species photos:** `photo` in [`src/mocks/species.ts`](src/mocks/species.ts)
- **Home hero:** `HERO_IMAGE.src` in [`src/features/home/content.ts`](src/features/home/content.ts). A transparent cut-out works best.

Only use photos you have the rights to, and fill in `credit`.

## Connecting the real backends

1. **Build the backend layer** described in [docs/BACKEND_CONTRACT.md](docs/BACKEND_CONTRACT.md). It reads EPE DB, eBird and Google Sheets, merges them, and serves `/events`, `/events/:slug`, `/events/:slug/results`, `/summary`, `/species` and `/partners`.
   - Reuse the mapping functions in `src/api/adapters/{epeDb,ebird,googleSheets}Adapter.ts` and `src/api/normalize.ts`. They are pure TypeScript with no secrets, so they can run in a Node backend.
2. **Keep every credential in the backend.** That means the eBird API token, the Google service-account key and the database password. Anything prefixed `VITE_` ends up in the public bundle.
3. **Point the frontend at it:**
   ```bash
   cp .env.example .env
   # .env
   VITE_DATA_SOURCE=api
   VITE_API_BASE_URL=https://api.birdcount.in/v1
   ```
   `httpAdapter` takes over and no UI code changes. Mock data is then not loaded at all (it's a lazy chunk).
4. **Check** with `npm run e2e`. The specs only rely on routes and visible text, so they also work against real data, apart from the few that assert specific mock numbers.

## Adding things

**A new event:** add a record (via EPE, or `src/mocks/events.ts` for now) with a `layoutType`, `stats` and `scope`, plus a series history if it repeats yearly. Its status, chip and card follow from its dates.

**A new layout variant:**

1. Add the name to `LayoutType` in `src/api/types.ts`.
2. Compose a layout from the existing sections in `src/features/event-detail/layouts.tsx`, or add a new section under `sections/`.
3. Register it in `LAYOUTS`. TypeScript will flag any variant that's missing.
4. Add a case to `EventDetailPage.test.tsx` and `e2e/app.spec.ts`.

**A district map for another state:** export a TopoJSON (an object called `districts`, with features carrying `id` like `AS-KMM` and `name`) into `src/assets/geo/`, then register it in `LAYERS` in `src/components/maps/geoData.ts`. Use the same IDs in the district data.

## Testing

- **Unit and component tests** (`npm test`, 93 tests) cover:
  - status derivation, including inclusive dates, year boundaries, concurrent events and "no upcoming event"
  - en-IN number and date formatting
  - filter and search logic and URL round-tripping
  - map buckets and featured-event selection
  - CSV/JSON download generators (escaping, formula injection, null handling)
  - `normalize.ts` with messy data
  - `EventCard` states
  - theme persistence
  - `DataTable` sorting and pagination
  - the `EventDetailPage` layout switch for all four variants and the not-found page
- **End-to-end tests** (`npm run e2e`, 17 tests) cover:
  - the home page in both themes, theme persistence, and the `/` search shortcut
  - the search + filter flow and its empty state
  - all four event variants, map state selection, and Bihu sub-event navigation
  - a CSV download, disabled downloads, and keyboard use of the lightbox
  - the 404 page, and the mobile drawer with an overflow check

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus rings in both themes, and keyboard access throughout:
  - the drawer and lightbox trap focus and close on Esc
  - the map is one Tab stop, navigated with the arrow keys
  - tabs and the search combobox follow WAI-ARIA patterns
- Colour is never the only signal: status chips have text and a glyph, the map legend has labels and a hatched "no data" pattern, every map and chart has a table view, and partial years are textured.
- `prefers-reduced-motion` turns off count-ups, entrance animations and smooth scrolling.
- Every route is code-split. The map (d3-geo plus boundaries), the charts (Recharts) and the mock data are separate lazy chunks, and images are lazy-loaded.

## Map data and licences

- State and district boundaries are from [DataMeet `maps`](https://github.com/datameet/maps), **CC BY 4.0** (© DataMeet contributors). They were simplified with mapshaper and follow India's official boundary depiction.
- Fonts are under the SIL Open Font License, via @fontsource.
- All bird illustrations and silhouettes are original to this project.

## Known limitations

- Mock data only. Partner groups other than BCI, eBird India and NCF, and all photographer names, are fictional placeholders. eBird species codes are illustrative.
- Only Kerala has a district boundary file. Other state-level events show a labelled placeholder and a district table.
- There are no real photographs yet; every image slot shows the illustrated placeholder.
- Sign-in and notifications are placeholders (the bell lists ongoing and upcoming events from the data).
- Search and filtering run in the browser. That's fine for hundreds of events; the backend should paginate if the catalogue grows far beyond that.

See [docs/DECISIONS.md](docs/DECISIONS.md) for every judgement call and deviation from the brief.
