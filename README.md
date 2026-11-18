# Bird Count India: Event Report Dashboard

One place for the reports from every Bird Count India (BCI) and partner event: GBBC, Campus Bird Count, Wild Bird Day, Himalayan Bird Count, Onam, Bihu and more. It covers live summaries, preliminary and final results, maps, species, photo galleries, organiser notes and data downloads.

The look is _an interactive digital birding magazine that also works as a data dashboard_: paper and ink, thick borders, editorial type, and light collage touches that stay at the edges of the information.

**Data:** every figure comes from the Bird Count India R analysis pipeline's outputs in `outputs/outputs/` (see [Data from the analysis outputs](#data-from-the-analysis-outputs)). There is no mock or sample data. A backend that merges EPE DB, eBird and Google Sheets can still be plugged in later without touching UI components.

![Home, light](docs/screenshots/home-light.png)
![Home, dark](docs/screenshots/home-dark.png)

## Quick start

Requires Node 20 or later.

```bash
npm install
npm run data           # outputs/outputs → public/data/bci (rerun when the outputs change)
npm run dev            # http://localhost:5173
```

| Script                 | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run data`         | Rebuild the dashboard data from `outputs/outputs/`                               |
| `npm run locations`    | Count locations per edition from the raw records (after new outputs arrive)      |
| `npm run participants` | Collect participants' names per edition (after new outputs arrive)               |
| `npm run photos`       | Rebuild the event photo galleries from `results/<event>/photos.csv`              |
| `npm run dev`          | Start the dev server                                                             |
| `npm run build`        | Type-check and build to `dist/`                                                  |
| `npm run preview`      | Serve the production build                                                       |
| `npm run typecheck`    | TypeScript (strict)                                                              |
| `npm run lint`         | ESLint (including accessibility rules)                                           |
| `npm run format`       | Prettier                                                                         |
| `npm test`             | Unit and component tests (Vitest + React Testing Library)                        |
| `npm run e2e`          | End-to-end tests (Playwright). Run `npx playwright install chromium` once first. |
| `npm run screenshots`  | Regenerate `docs/screenshots/*.png`                                              |
| `npm run check`        | Typecheck, lint, test and build in one go                                        |

`VITE_REFERENCE_DATE=2026-10-01` pins "today", so event statuses come out the same every time (tests use it).

## Data from the analysis outputs

`outputs/outputs/<CODE>/<YEAR>/` holds the R pipeline's files, untouched. `npm run data` ([`scripts/bci-data/build.mjs`](scripts/bci-data/build.mjs)) reads them and writes `public/data/bci/`: `events.json`, `results/<slug>.json`, `species.json`, `home.json`, `files.json` and `build-info.json` (with any warnings). The browser only ever loads those small JSON files.

- **Three output layouts** are recognised by the files present: regional counts (`<CODE>_<Y>_stats.json` + `spec_list.json`), national counts (`_stats_overall`, `_stats_daywise`, `_stats_geo`, `_regions`, `_overtime`) and the Himalayan count (adds `_stats_yoy` and countries). Campus Bird Count comes from GBBC's `_CBC` files.
- **Names and layouts** that the outputs don't state live in [`scripts/bci-data/catalog.mjs`](scripts/bci-data/catalog.mjs). A new folder code needs an entry there; unknown codes are skipped with a warning.
- **Missing is never zero:** a value absent from the outputs is `null` and shows as "Not available".
- **Downloads** link to the original files at the same nested path (`/outputs/outputs/…`), served in dev and copied into `dist/` at build time by [`build/bciOutputsPlugin.ts`](build/bciOutputsPlugin.ts). Raw `*_full_data.csv` records and any file containing observer names or IDs are never published.
- **Species classifications** (IUCN, SoIB, endemism, migratory status) come from `reference-data/02_SoIB_2026_main_v0.xlsx` (`India` sheet), joined by exact eBird 2025 name. Species not in the sheet show "Classification unavailable".
- [`src/test/outputsData.test.ts`](src/test/outputsData.test.ts) cross-checks the dashboard data against the source files on every `npm test`.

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
      outputsAdapter.ts   default: the JSON built from outputs/outputs (public/data/bci)
      httpAdapter.ts      production: calls the BCI backend (docs/BACKEND_CONTRACT.md)
      epeDbAdapter.ts     stub: EPE DB row shapes → domain (backend-side)
      ebirdAdapter.ts     stub: eBird API 2.0 payloads → domain (backend-side)
      googleSheetsAdapter.ts  stub: Sheets values → domain (backend-side)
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

**Rule:** components consume **hooks and domain types only**. They never import from `api/adapters`.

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

- **Event photos:** none yet; event cards show an illustrated placeholder. Set `image.src` in the data (e.g. `hero_image_url` from EPE later).
- **Species photos:** the species photo library (below) is used on every species tile.
- **Credited site photos** (home banner, About page hornbill): [`src/content/photos.ts`](src/content/photos.ts) holds each file path with its author, licence and source link; `PhotoCredit` renders the attribution wherever the photo appears.

Only use photos you have the rights to, and fill in `credit`.

### Event banners

Each count series has a banner in [`public/images/event_banners/drive-Banners/`](public/images/event_banners/drive-Banners/), as supplied: `<CODE>_L.png` (900×600) and `<CODE>_S.png` (400×300). [`src/content/eventBanners.ts`](src/content/eventBanners.ts) maps each event's `seriesId` to its banner and is the only place paths are built. The home page (Featured events, Events through the year) and event pages use the large banner; the Events page grid and list use the small one. Frames take the banner's own shape (4:3 or 3:2), so nothing is cropped or stretched. An event whose series has no banner keeps its illustrated placeholder. To add one: drop both files in the folder and add a line to `EVENT_BANNERS`; a unit test checks that every mapped file exists and every file is mapped or listed as unused.

### Species photo library (Species page)

The Species page reads photos straight from two folders, matched by filename:

- `public/images/cropped_480x320/cropped_480x320/` holds the thumbnails, used in the grid.
- `public/images/cropped_960x640/cropped_960x640/` holds the close-ups. One loads only when someone opens that photo.

Name each file after the species' common name, for example `Yellow-bellied Fairy-Fantail.jpg`, and put the same file in both folders. A Vite plugin ([`build/speciesPhotosPlugin.ts`](build/speciesPhotosPlugin.ts)) lists the files at dev and build time, so nothing is imported by hand.

Photo credits come from [`public/data/image-contributors.xlsx`](public/data/image-contributors.xlsx), which has the columns `COMMON.NAME`, `SCIENTIFIC.NAME` and `contributor`. The same plugin reads it at build time, so the browser never downloads the spreadsheet. Columns are found by name (ignoring case, spaces and punctuation), and extra spaces inside names are tidied. Each tile and the enlarged view show “Photo: _name_”; a photo with no matching row shows “Contributor information unavailable.” Saving the spreadsheet, or adding or removing a photo, reloads the page in `npm run dev`.

[`src/content/speciesPhotos.ts`](src/content/speciesPhotos.ts) matches photos and credits to species, by scientific name first and then by common name. Name matching ignores case, accents, spaces, punctuation and Grey/Gray spelling. Photographed species the data source doesn't list yet are added without counts. The page shows 50 species at a time, with Previous / page number / Next controls; the current page is kept in `?page=`.

### Event photo galleries (Macaulay Library)

Event pages (and results pages) show a "Photos from the count" masonry grid of birds photographed during that event, picked by the event's coordinators. The section stays hidden for an event with no photos.

**For now every event has sample photos** (`sample` = `yes`): its 8 most reported species, each with that species' main photo on eBird, credited to the photographer eBird names. The page says they are samples, not picked by the coordinators and not necessarily taken during the count. Replace an event's rows with the coordinators' picks (and leave `sample` blank) when they arrive.

Each event has its own folder under [`results/`](results/), named after its address on the dashboard (`/events/<event>`), with one `photos.csv`: `results/gbbc-2026/photos.csv`, `results/onam-bird-count-2026/photos.csv`, and so on. `npm run photos` creates the folder and an empty CSV for any event that doesn't have one yet (for example a new edition after `npm run data`).

1. Add one row per photo to the event's `results/<event>/photos.csv`, e.g. [`results/gbbc-2026/photos.csv`](results/gbbc-2026/photos.csv):

   ```csv
   common_name,ml_asset_id,license,photographer_name,sample
   Indian Peafowl,612488413,,,
   Asian Koel,ML625011234,CC BY-SA 4.0,,
   ```

   - `common_name`: the bird.
   - `ml_asset_id`: the Macaulay Library asset number. `ML612488413` or the whole `https://macaulaylibrary.org/asset/612488413` link work too.
   - `license` (optional): fill in only when the photographer has released that photo under a licence, e.g. `CC BY-SA 4.0` (linked to its Creative Commons deed). Left blank, the credit reads "© photographer", which is how the Macaulay Library lists its photos.
   - `photographer_name` (optional): the photographer, when the Macaulay Library page names someone else. Pages of curated species photos (such as eBird's main species photos) give only "© <staff member who uploaded it>", with no species, place or date; the script warns about those so the credit can be checked.
   - `sample` (optional): `yes` for placeholder photos.

2. Run `npm run photos`. For each new asset it reads the photographer, species, place and date from the asset's Macaulay Library embed page (`https://macaulaylibrary.org/asset/<id>/embed`), plus the image's shape, and keeps them in `reference-data/ml-assets.json` so later runs work offline. It then **writes what it found back into the CSV**, in columns after yours: `ml_common_name`, `scientific_name` (from the eBird taxonomy when the page leaves it out), `photographer`, `location`, `date`, `width`, `height`, `ml_page`, `embed_url` and `image_url`. Those columns are filled by the script, so edits to them are overwritten. It writes `public/data/event-photos.json` and prints a warning (naming the file and line) for a row it can't use: a folder that matches no event, a duplicate, an unreadable id, or an asset whose species on the Macaulay Library differs from the CSV's `common_name` (usually a mistyped id).

3. Build and deploy as usual.

The images aren't copied: each comes from the Macaulay Library's image server (`https://cdn.download.ams.birds.cornell.edu/api/v2/asset/<id>/<width>`) at the size its column needs, and every photo links to its page on the Macaulay Library. Selecting a photo opens its details: species, photographer, date, place, asset number, licence and a full credit line, for example “Asian Koel” by Asha Rao, Macaulay Library at the Cornell Lab of Ornithology (ML625011234), licensed under CC BY-SA 4.0.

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
   `httpAdapter` takes over and no UI code changes.
4. **Check** with `npm run e2e`. Some specs assert figures from the current outputs (e.g. GBBC 2026's 7,518 eBirders).

## Adding things

**A new event:** add its folder under `outputs/outputs/<CODE>/<YEAR>/`, give `<CODE>` an entry in `scripts/bci-data/catalog.mjs` if it's new, and run `npm run data`. Its status, chip and card follow from the dates in the outputs.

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
- Every route is code-split. The map (d3-geo plus boundaries) and the charts (Recharts) are separate lazy chunks; event data is fetched per page as small JSON files, and images are lazy-loaded.

## Map data and licences

- State and UT boundaries come from Bird Count India's `states_map.geojson` (written by `convert.R` from `maps.RData`, `states_sf`).
  - The full file (170 MB) lives in `reference-data/geo/` and is not in git or the site.
  - `npm run boundaries` turns it into the 156 KB (50 KB gzipped) `src/assets/geo/india-states.topo.json` the map loads; run it only when the boundaries change.
  - Each feature's `STATE.NAME` is matched to the dashboard's state list (`src/api/reference/states.ts`) for its id (`IN-KL`). "Andaman and Nicobar Islands" is an alias. An unknown name or a state without a boundary stops the script.
  - Dadra and Nagar Haveli and Daman and Diu (`IN-DH`) is drawn as its three places: `convert.R` splits "Daman and Diu" into Daman and Diu using the district layer. Each place has its own shape (`IN-DH:daman` etc.) and, on national counts, its own figures from the outputs. In tables and rankings, "Daman and Diu" stays one row, and clicking Daman or Diu selects it.
  - Each state's simplified area is checked against the file's `AREA` (all within 4%).
- District boundaries come from the same `maps.RData` (`dists_sf`): 735 districts, the list the national outputs use.
  - `convert.R` writes them to `reference-data/geo/districts_map.geojson` (162 MB, not in git).
  - `npm run boundaries` also writes one file per state or UT, `src/assets/geo/districts/<state id>.topo.json` (1–94 KB, 1.2 MB in all). A page loads only its own state's file.
  - Each district's id is `<state id>:<name slug>`, e.g. `IN-KL:thrissur`.
  - The state counts' outputs use eBird's district names. 12 that the boundary file spells differently (Angul/Anugul, Haridwar/Hardwar, Korea/Koriya…) are listed in `DISTRICT_ALIASES` in `scripts/bci-data/districtBoundaries.mjs`. Every district of every state count is on its map, and a unit test keeps it that way.
- Each map credits its boundary source directly beneath it.
- Photos (Wikimedia Commons, credited next to each photo):
  - Asian Green Bee-eaters, Singur (West Bengal), by [Tisha Mukherjee](https://commons.wikimedia.org/wiki/File:Asian_green_bee-eater_in_Singur_October_2024_by_Tisha_Mukherjee_01.jpg), **CC BY-SA 4.0** (cropped; the cropped file is shared under the same licence)
  - Great Hornbill, Pakke Tiger Reserve (Arunachal Pradesh), **CC BY-SA 4.0**, by [Malyasri Bhattacharya](<https://commons.wikimedia.org/wiki/File:Great_Hornbill_(Buceros_bicornis).jpg>)
- Fonts are under the SIL Open Font License, via @fontsource.
- All bird illustrations and silhouettes are original to this project.

## Known limitations

- Partners: the outputs name none, so partner sections show empty logo slots. Event photos are placeholders.
- Names marked `verify: true` in `scripts/bci-data/catalog.mjs` (WBD, RBC, TEBC, UBC, PBBC) were inferred from the folder code, state and dates; confirm them.
- Apart from the home banner and the About page hornbill, image slots (events, species, gallery) still show illustrated placeholders.
- Search and filtering run in the browser. That's fine for hundreds of events; the backend should paginate if the catalogue grows far beyond that.

See [docs/DECISIONS.md](docs/DECISIONS.md) for every judgement call and deviation from the brief.
