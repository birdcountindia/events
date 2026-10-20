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
    layout/               TopBar (☰, logo, all sections), Sidebar (slide-over), GlobalSearch, BrandLine, Footer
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

| Route                   | Page                                                                                                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Home: photo banner + Explore Events, "Out in the field" photo carousel, featured events, events-through-the-year carousel, participation chart, top species, CTA |
| `/events`               | Events explorer: search, type, month and status filters, list/grid (all synced to the URL)                                                                       |
| `/events/:slug`         | Event detail: one template with four layout variants                                                                                                             |
| `/events/:slug/results` | Results: stage banner, KPIs, trends, coverage, species, tables, notes, gallery, downloads                                                                        |
| `/results`              | Results from every event, grouped by stage                                                                                                                       |
| `/species`              | Species explorer                                                                                                                                                 |
| `/explore-data`         | Download hub and data-source explainer                                                                                                                           |
| `/about`                | About BCI                                                                                                                                                        |
| `*`                     | 404                                                                                                                                                              |

### Layout variants (`event.layoutType`)

| Variant                 | Example                 | Wireframe | Key sections                                                                       |
| ----------------------- | ----------------------- | --------- | ---------------------------------------------------------------------------------- |
| `national-state-map`    | GBBC, Campus Bird Count | 3, 4      | India map with state selection, state panel (campus list for CBC), trends          |
| `multi-country`         | Himalayan Bird Count    | 2         | Country cards (India, Nepal, Bhutan), Results / Trends and Species / Gallery links |
| `state-district-map`    | Onam Bird Count         | 5         | District map with hover stats, "Birding data" and "Reports" buttons                |
| `parent-with-subevents` | Bihu Bird Count         | 6         | Sub-event list, cumulative-results card                                            |

All variants share the hero, "The Count at a Glance", "Stories from the Count" and "Looking Back", and every event page ends with that event's own "Partners and Collaborators". Downloads for an event live on its Results page and on Explore Data.

## Theming

All colours are CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css): one block for light ("paper") and one for dark ("chalkboard", under `:root.dark`). [`src/styles/index.css`](src/styles/index.css) maps them to Tailwind utilities with `@theme inline`, so `bg-surface`, `text-muted`, `border-line`, `bg-panel` and so on switch automatically with the theme.

- **To change a colour**, edit the token in both blocks. Keep text pairs at WCAG AA (4.5:1). The current pairs were checked and are all at least 5.3:1.
- **Text-safe accents** (`--forest-text`, `--coral-text`, …) exist because the raw accents (for example mustard on ivory) aren't readable as text.
- **The map scale** (`--scale-1` … `--scale-5`) is a single-hue sequential ramp. In dark mode it reverses lightness.
- **Fonts:** Plus Jakarta Sans (all bold text: headings, buttons, labels, cards, numbers), DM Sans (body) and Caveat (hand notes only), self-hosted via `@fontsource`. Bold text is set centrally: `--font-display` in `index.css` defines the family, and one base rule applies it to `b`, `strong`, `th`, `label`, `button` and every `font-semibold`/`font-bold` element. To swap a font, change `--font-display`, `--font-sans` or `--font-hand`.
- **The theme toggle** stores the choice in `localStorage` (`bci-theme`) and follows the OS until the user picks one. An inline script in `index.html` applies the theme before first paint, so there's no flash on reload.

## Real photos

Every image goes through `BirdImage`, which shows a skeleton while loading and an illustrated placeholder when there's no photo. Adding a real photo is a one-line change:

- **Event photos:** `image.src` in [`src/mocks/events.ts`](src/mocks/events.ts) (or `hero_image_url` from EPE later)
- **Species photos:** `photo` in [`src/mocks/species.ts`](src/mocks/species.ts), or drop a file into the species photo library (below)
- **Credited site photos** (home banner, About page hornbill): [`src/content/photos.ts`](src/content/photos.ts) holds each file path with its author, licence and source link; `PhotoCredit` renders the attribution wherever the photo appears.

Only use photos you have the rights to, and fill in `credit`.

### Species photo library (Species page)

The Species page reads photos straight from two folders, matched by filename:

- `public/images/cropped_480x320/cropped_480x320/` holds the thumbnails, used in the grid.
- `public/images/cropped_960x640/cropped_960x640/` holds the close-ups. One loads only when someone opens that photo.

Name each file after the species' common name, for example `Yellow-bellied Fairy-Fantail.jpg`, and put the same file in both folders. A Vite plugin ([`build/speciesPhotosPlugin.ts`](build/speciesPhotosPlugin.ts)) lists the files at dev and build time, so nothing is imported by hand.

Photo credits come from [`public/data/image-contributors.xlsx`](public/data/image-contributors.xlsx), which has the columns `COMMON.NAME`, `SCIENTIFIC.NAME` and `contributor`. The same plugin reads it at build time, so the browser never downloads the spreadsheet. Columns are found by name (ignoring case, spaces and punctuation), and extra spaces inside names are tidied. Each tile and the enlarged view show “Photo: _name_”; a photo with no matching row shows “Contributor information unavailable.” Saving the spreadsheet, or adding or removing a photo, reloads the page in `npm run dev`.

[`src/content/speciesPhotos.ts`](src/content/speciesPhotos.ts) matches photos and credits to species, by scientific name first and then by common name. Name matching ignores case, accents, spaces, punctuation and Grey/Gray spelling. Photographed species the data source doesn't list yet are added without counts. The page shows 50 species at a time, with Previous / page number / Next controls; the current page is kept in `?page=`.

## Connecting the real backends

1. **Build the backend layer** described in [docs/BACKEND_CONTRACT.md](docs/BACKEND_CONTRACT.md). It reads EPE DB, eBird and Google Sheets, merges them, and serves `/events`, `/events/:slug`, `/events/:slug/results`, `/summary` and `/species`.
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

- **Unit and component tests** (`npm test`, 100 tests) cover:
  - status derivation, including inclusive dates, year boundaries, concurrent events and "no upcoming event"
  - en-IN number and date formatting
  - filter and search logic and URL round-tripping
  - map buckets and featured-event selection
  - CSV/JSON download generators (escaping, formula injection, null handling), including the all-events raw CSV
  - species sorting (most reported, least reported, A–Z; unknown counts last)
  - `normalize.ts` with messy data
  - `EventCard` states
  - theme persistence
  - `DataTable` sorting and pagination
  - the `EventDetailPage` layout switch for all four variants and the not-found page
- **End-to-end tests** (`npm run e2e`, 32 tests) cover:
  - the home page in both themes, theme persistence, and the `/` search shortcut
  - the search + filter flow and its empty state
  - all four event variants, map state selection, and Bihu sub-event navigation
  - a CSV download, disabled downloads, and keyboard use of the lightbox
  - the 404 page, and the mobile drawer with an overflow check
  - removed UI stays removed on every general page (tagline, Updates, profile, general partners, footer disclaimer)
  - header nav, footer nav, sidebar toggle/highlight/Esc, one-line BCI branding
  - carousel arrows, Least Reported sort, About page CSV download and hornbill credit, partners kept on event pages

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus rings in both themes, and keyboard access throughout:
  - the sidebar and lightbox trap focus, close on Esc and return focus to their trigger
  - the event carousel has labelled previous/next buttons and a focusable track you can scroll with ←/→
  - the map is one Tab stop, navigated with the arrow keys
  - tabs and the search combobox follow WAI-ARIA patterns
- Colour is never the only signal: status chips have text and a glyph, the map legend has labels and a hatched "no data" pattern, every map and chart has a table view, and partial years are textured.
- `prefers-reduced-motion` turns off count-ups, entrance animations and smooth scrolling.
- Every route is code-split. The map (d3-geo plus boundaries), the charts (Recharts) and the mock data are separate lazy chunks, and images are lazy-loaded.

## Map data and licences

- State and district boundaries are from [DataMeet `maps`](https://github.com/datameet/maps), **CC BY 4.0** (© DataMeet contributors). They were simplified with mapshaper and follow India's official boundary depiction.
- Map boundaries are credited directly under every map, as the licence requires.
- Photos (Wikimedia Commons, credited next to each photo):
  - Asian Green Bee-eaters, Singur (West Bengal), by [Tisha Mukherjee](https://commons.wikimedia.org/wiki/File:Asian_green_bee-eater_in_Singur_October_2024_by_Tisha_Mukherjee_01.jpg), **CC BY-SA 4.0** (cropped; the cropped file is shared under the same licence)
  - Great Hornbill, Pakke Tiger Reserve (Arunachal Pradesh), **CC BY-SA 4.0**, by [Malyasri Bhattacharya](<https://commons.wikimedia.org/wiki/File:Great_Hornbill_(Buceros_bicornis).jpg>)
- Fonts are under the SIL Open Font License, via @fontsource.
- All bird illustrations and silhouettes are original to this project.

## Known limitations

- Mock data only. Partner groups other than BCI, eBird India and NCF, and all photographer names, are fictional placeholders. eBird species codes are illustrative.
- Only Kerala has a district boundary file. Other state-level events show a labelled placeholder and a district table.
- Apart from the home banner and the About page hornbill, image slots (events, species, gallery) still show illustrated placeholders.
- Search and filtering run in the browser. That's fine for hundreds of events; the backend should paginate if the catalogue grows far beyond that.

See [docs/DECISIONS.md](docs/DECISIONS.md) for every judgement call and deviation from the brief.
