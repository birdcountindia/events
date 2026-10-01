# Decisions log

Choices made where the brief, wireframes and mockups were ambiguous or in tension. Each entry gives what was decided and why.

## Layout and navigation

1. **Left sidebar, not the wireframes' top nav.** This follows the mockups and DESIGN_NOTES §18. On tablets (768–1023 px) the sidebar becomes a 76 px icon rail; on phones it becomes a slide-over drawer.
2. **"Events" is highlighted on the home page.** The mockup marks Events as active on `/`, so the home page is treated as the events overview.
3. **Home page grid.** On screens ≥1280 px the page uses a 12-column grid: hero 8 + summary 4, featured events 8 + map 4, then chart / species / CTA. Below that the panels stack. Below 1024 px the hero image stacks under the headline so the headline stays on two lines.

## Event status and featured events

4. **Statuses are always derived from dates** (`lib/status.ts`), in India Standard Time, with inclusive start and end dates. They are never stored.
5. **Two vocabularies for status.** Chips use the mockup words (ONGOING / UPCOMING / PAST). Lists and detail pages use the wireframe words (_Happening now / Next Event / Completed_). "Next Event" marks the soonest upcoming event; if several start on the same day, all of them get it.
6. **Featured events are chosen, not fixed.** The mockup's cards (CBC "JAN–DEC 2026" ongoing, GBBC "FEB 2026" upcoming) contradict the real date of 1 October 2026. The home page instead shows the busiest ongoing event, the next upcoming event and the latest completed event, skipping sub-events (`lib/featured.ts`). Empty slots are filled from the rest of the catalogue.
7. **Upcoming cards show a countdown, not N/A.** When an upcoming event has no numbers yet, the card shows "Starts in 9 days" plus the dates instead of three "N/A" values.
8. **Data stage is separate from date status.** An event can be completed but still only have _preliminary_ results. Both are shown.

## Terminology and stats

9. **"eBirders", not "Participants", on event pages**, following BCI's own wording (PROJECT_BRIEF §9.2). The home summary keeps "Participants" as in the mockup; a screen-reader hint explains it is eBirders summed across events.
10. **Stat sets are configurable per event** (`event.stats`), so Onam shows Checklists / Species / Districts and CBC shows Campuses. Each stat carries `source` and `asOf`.
11. **Missing values.** `null` means not available and shows "N/A"; `pending: true` shows "Pending". Nothing ever renders as `NaN`.
12. **Indian digit grouping everywhere** (`Intl.NumberFormat('en-IN')`), including compact chart axes (40K, 1.5L).

## Data visualisation (deviations from the mockup)

13. **The choropleth uses a single-hue sequential green scale.** The mockup's map legend mixes green, red, yellow and orange, which can't be read as an order and fails colour-vision-deficiency checks. Light mode runs from pale to deep forest green; dark mode reverses lightness (the brightest green is the highest). "No data" uses a hatched pattern, and every value is also available in a "View as table" toggle and in tooltips.
14. **The participation chart uses one colour for all bars.** In the mockup the bars change colour by position, which implies a category that isn't there. The year in progress is drawn with a hatched texture and an asterisk instead.
15. **No dual axes.** Trends show one metric at a time with tabs (Checklists / eBirders / Species / Districts).
16. **Map classes come from the data** (quantile-based "nice" breaks). The mockup's fixed thresholds (1–10 … >1000) put almost every state in the top class with realistic numbers.
17. **"Growing every year!" appears only when the data supports it** (the last complete year is higher than the first).

## Maps

18. **Boundaries come from DataMeet** (`datameet/maps`, CC BY 4.0), which shows India's official boundary including Jammu & Kashmir and Ladakh. Natural Earth (public domain) was rejected because it uses de facto boundaries, which isn't appropriate for an Indian organisation. Files were simplified with mapshaper to about 48 KB (states) and 11 KB (Kerala districts) and are credited in the footer and README.
19. **District maps.** Only Kerala has a bundled district file. For other states (Assam, Uttarakhand, Tamil Nadu, …) the page shows a clearly labelled "District map coming soon" panel with the documented file path, and the district figures as a table. Adding a file is a two-line change in `components/maps/geoData.ts`.
20. **Keyboard map navigation.** The map is a single Tab stop. Arrow keys move between regions alphabetically, and Enter or Space selects one. The selection is stored in the URL (`?region=IN-UK`); an unknown region code falls back to the busiest region with an explanatory note.

## Imagery and decoration

21. **No third-party bird photos.** Every image slot uses `BirdImage`, which shows an original duotone placeholder: a gradient, one of six bird silhouettes, and a caption. Adding a real photo is a one-line change (`image.src` in `mocks/events.ts`, `photo` in `mocks/species.ts`, `HERO_IMAGE.src` in `features/home/content.ts`).
22. **The hero bird is an original flat illustration** (a kingfisher on the mustard circle), used until a cut-out photo is supplied.
23. **Decorations stay at the edges.** Hand notes, tape and doodles sit outside maps, charts and numbers, and are `aria-hidden`. Hand notes never carry essential information.

## Data and mock content

24. **Mock data is inspired by, not copied from, birdcount.in.** Figures are plausible but different from the real ones. Partner groups other than BCI, eBird India and NCF are fictional placeholders. Photographer names are fictional initials. No personal contact details are used.
25. **Deliberate data quirks** were added to exercise edge cases: mojibake (`Josephâ€™s`), duplicate campus rows, `*` placeholders, a number written as "1,02", names over 60 characters, a live event with zero checklists that starts _today_, a completed event with no results, events with no partners, notes or gallery, and regional totals that don't sum exactly to the headline numbers (flagged with a caveat on preliminary results).
26. **eBird species codes in mocks are illustrative.** They follow eBird's style but haven't been checked against the taxonomy.
27. **The total species count on the home page** (1,163) is a constant in the mock adapter, standing in for the real "unique species across all events" figure that EPE would compute. It can't be derived by adding up per-event species counts.
28. **`VITE_REFERENCE_DATE` pins "today"** for tests and screenshots. Unit tests and Playwright use 2026-10-01.

## Downloads

29. **Downloads are generated client-side** from the same data the page shows: summary CSV, timeline CSV and raw JSON. CSVs follow RFC 4180, start with a UTF-8 BOM so Excel shows names correctly, and neutralise cells that would run as formulas. Buttons are disabled with an explanation when there's nothing to export.
30. **A short "Preparing file…" state** (400 ms) appears before each download. It makes the state visible and matches the wait a real export endpoint would have.

## Tooling

31. **Versions.** The brief asks for React 18, which is pinned. Everything else uses current stable versions (Vite 8, TypeScript 6, Tailwind 4, Vitest 5, React Router 7). ESLint is held at 9 because `eslint-plugin-jsx-a11y` doesn't support 10 yet.
32. **`tailwind-merge` inside `cn()`**, so a class passed in (such as `hidden`) reliably overrides a component's default class (such as `flex`).
