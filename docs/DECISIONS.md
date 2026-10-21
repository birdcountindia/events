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

21. **Image slots use placeholders until photos are supplied.** Every event, species and gallery image goes through `BirdImage`, which shows an original duotone placeholder (a gradient, one of six bird silhouettes, and a caption). Adding a photo is a one-line change (`image.src` in `mocks/events.ts`, `photo` in `mocks/species.ts`). Openly licensed site photos with credits are listed in `src/content/photos.ts` (see entry 42).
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

## UI/UX revision (October 2026)

33. **Navigation.** The "People / Birds / Better Tomorrows" strip and the permanent sidebar/rail are gone. The header has a ☰ toggle, the logo and a primary nav (originally **Home | Events**; see entry 49). The ☰ toggle opens a slide-over sidebar on every screen size with Home, Events, Species, Results, Explore Data and About BCI. The sidebar is closed by default, highlights the current page, traps focus, and closes on Esc, the backdrop or after navigating. On phones the Home | Events links move into the sidebar to save space.
34. **Updates and Hello Birder are deleted**, together with the notifications bell, the profile avatar and their components.
35. **Species icon.** The bird icon was redrawn as a clear perched songbird and is used wherever species appear (sidebar, search suggestions, links), so the icon set stays consistent.
36. **Bold font: Plus Jakarta Sans** (open licence, variable 200–800), set once in `index.css` for headings, buttons, labels, table headers and all `font-semibold`/`font-bold` text. Body text stays DM Sans. Headings keep their existing uppercase style; only the typeface changed. Archivo was removed.
37. **One-line BCI branding** (`BrandLine`: logo, **Bird Count India**, a dash, then the short description) is used in the footer on every page, at the top of the Events page and on About BCI. On narrow screens the description wraps, but the name is never stacked above it.
38. **Partners and Collaborators** now appear only on individual event pages. The footer partners strip and the About page section were removed, along with the `/partners` endpoint and the hook they used.
39. **Footer disclaimer removed.** The DataMeet licence (CC BY 4.0) still requires credit, so every map now shows "Boundaries © DataMeet contributors, CC BY 4.0" directly beneath it. The homepage has no map, so nothing appears at the bottom of the homepage.
40. **Homepage.**
    - The "Bird counts around the year" hero is replaced by a photo banner (Indian Roller, CC BY 4.0, credited) with short copy and the Explore Events button.
    - The static totals panel is replaced by an event carousel. It has arrows, touch/trackpad scrolling, and a keyboard-scrollable track. Each card shows the image, name, dates, location, short description, status and a View event button.
    - "Where did people bird?" is removed.
    - Featured events, the participation chart, top species and the join CTA are kept, as they weren't in the removal list.
41. **"Where the Numbers Come From" and "How Results Mature"** live on the Explore Data page, not on About BCI. The first was removed there and the second kept. About BCI gained the **Download Raw Data (CSV)** button: one row per event and region, with event-level rows for events without a regional breakdown. Per-event downloads remain on Explore Data and the results pages.
42. **Hornbill photo.** A real Great Hornbill photograph from Pakke Tiger Reserve, Arunachal Pradesh, by Malyasri Bhattacharya (CC BY-SA 4.0, Wikimedia Commons), resized to WebP, stored locally and credited under the image. It replaces an earlier, darker Valparai photo. Macaulay Library photos were not used: they are copyrighted by each photographer, and the library's terms don't allow reuse on other sites without permission.
43. **Least reported** is the exact inverse of Most reported for species with a count. Species without a count are listed last in both orders, so they don't crowd the top of "Least reported".
44. **Awaiting results** on `/results` is now a single compact divided list instead of a two-column grid of tall cards, which left an empty half-row whenever the count was odd.
45. **Home banner photo and layout.** The banner now uses a split layout: the copy sits on its own green panel beside the photo on tablets and desktops, and below it on phones. Text never overlaps the image, so both stay fully visible without darkening the photo. The photo is two Asian Green Bee-eaters at Singur, West Bengal, by Tisha Mukherjee (CC BY-SA 4.0, Wikimedia Commons). It was chosen for its plain background and clear subject, and cropped around the birds. As BY-SA requires, the credit says "cropped" and the cropped file is shared under the same licence. It replaces the Indian Roller photo, whose busy background competed with the text.
46. **Partners have reserved space.** About BCI ends with a "Partners and collaborators" section listing every organisation from every event, each listed once. This reverses part of entry 38, at the user's request. Each event page still ends with that event's own partners. Partner grids always reserve room: empty dashed "Partner logo" tiles complete the last row, and a count with no partners yet shows a full row of them. Logos appear automatically once a partner's `logo` URL is set; until then each tile shows a monogram.
47. **BCI logo and info only in the header and footer.** The logo + short-info line was removed from the middle of the Events and About BCI pages. The logo stays in the header and sidebar, and the logo + info line stays in the footer on every page. This replaces the in-page placements from entry 37. The About intro now opens with "Bird Count India brings people together through bird counts…", so it reads on its own.
48. **No "Explore the data" section on event pages.** It was removed from all four layouts, along with the hero button that jumped to it. Every event page now ends with "Partners and collaborators", listing only that event's partners. Per-event downloads are still on the event's Results page and on the Explore Data page.
49. **All sections in the header.** On every page the header nav lists Home, Events, Species, Results, Explore Data and About BCI, the same list as the sidebar. From 1280 px the links sit inline beside the logo. Below that they move to a second header row, which scrolls sideways on phones. The header search box narrows at 1280–1535 px to make room. The ☰ sidebar stays.
50. **Header and footer logos link to birdcount.in.** On every page, clicking the logo in the header or the footer opens the main Bird Count India website (https://birdcount.in/) in a new tab, so the dashboard stays open in its own tab. The link uses `rel="noopener noreferrer"` for safety. The sidebar logo still goes to the dashboard home, and the "Home" nav link does too.
51. **The logo is never recoloured.** The dark-mode recoloured copy was removed. The original logo file is used in both themes, sitting on a light ivory plate with rounded corners. On the light theme the plate matches the page, so it's invisible. On the dark theme it reads as a clean badge with a faint outline, and the brand's dark grey and orange stay exactly as designed.
52. **"Out in the field" photo carousel.** The homepage now runs: photo banner, then the "Out in the field" carousel, then Featured events, then Events through the year. Each slide shows a photo of people birding with a headline, a short story, the associated event (name, status, dates and place come from event data), a View event button and a full photo credit.
    - **Photos:** seven openly licensed stand-ins from Wikimedia Commons (CC BY-SA 4.0, cropped, credited). They are not from the linked events, so captions describe what's in the photo rather than claiming it was taken at that event. Replace them in `public/images/birding/` and `src/content/birdingMoments.ts`.
    - **Controls:** arrows sit beside the heading on desktop and below the slide on phones. Instead of dots there's a filmstrip of event-labelled thumbnails that jump straight to a slide. Swiping on touch screens and ←/→ on the keyboard also work.
    - **No autoplay**, so the text stays readable.
53. **The "Out in the field" carousel auto-rotates every 7 seconds** through all seven photos, wrapping round; this replaces the "no autoplay" point in entry 52. Rotation keeps going on hover and after mouse clicks (an earlier version paused on both, which made it look broken). It pauses only when the visitor presses the pause control, while a keyboard user is inside the carousel, and while the browser tab is hidden. Reduced-motion visitors also get rotation; the pause control satisfies WCAG 2.2.2. The active filmstrip card doubles as the pause/play control: it shows a ⏸ (or ▶) symbol, and clicking it pauses or resumes; clicking any other card jumps to that photo. Choosing a slide by hand restarts the timer. A thin bar on the active filmstrip thumbnail shows time to the next photo. Screen readers announce slide changes only when the visitor moves the carousel themselves, not on every automatic change.
54. **Species page: event search and status sorts.**
    - **Event search:** the search box now matches event names as well as species names. Typing "Onam" or "GBBC" lists the species recorded at those events, and the count line names the matched events. Each species carries `eventSlugs` (the events it was recorded at).
    - **New sorts:** Sort by gains Endemic, SoIB priority, IUCN Red List and Migratory, alongside Most reported, Least reported and Name (A–Z). Each groups species by that status, most notable first: India endemics, then subcontinent endemics; SoIB High, Moderate, Low; IUCN CR, EN, VU, NT, LC; winter visitors, then local and altitudinal migrants, then residents. Within a group, species are ordered by how often they were reported, and species with no status data go last. A small label on each card shows the value the page is sorted by.
    - **Data:** the status values in `src/mocks/species.ts` are indicative, for UI development only. Real values should come from the IUCN and SoIB datasets via the backend, as `SpeciesSummary.status`.
55. **Species photo library with paging.**
    - **Two sizes, one filename:** the Species page uses a local library of species photos stored at two sizes under the same filename. Grid tiles load the 480x320 file. The 960x640 file loads only when a visitor opens a photo in the lightbox (`ImageRef.fullSrc`), so the grid stays light.
    - **No hand-written list:** the file list comes from the folders through a small Vite plugin (`virtual:species-photos`), so photos are added by dropping in files. A file counts only if it's in both folders.
    - **Matching:** photos attach to catalogue species by common name (ignoring case, spaces and punctuation). Photographed species not in the catalogue are listed too, with no counts or status; they sort after counted species and their tiles leave out the count line. A photo the data source supplies itself (`image.src`) always wins.
    - **Paging:** 50 species per page, with Previous, page numbers (with gaps for long runs) and Next. Only the current page is rendered. The page number lives in `?page=`, so Back works and pages can be shared. A new search or sort returns to page 1, and changing page scrolls to the top of the grid. The lightbox steps through the photos on the current page.
    - **Not yet decided:** the folder layout is kept exactly as supplied (`cropped_480x320/cropped_480x320`). The files are about 380 MB and aren't committed yet. Their photographers and licences still need recording before the site goes public with them.
56. **Photo credits from the contributor spreadsheet.**
    - **Reading the sheet:** `public/data/image-contributors.xlsx` (`COMMON.NAME`, `SCIENTIFIC.NAME`, `contributor`) is read at build time by `build/speciesPhotosPlugin.ts`, using the dev-only `read-excel-file` package, and shipped inside `virtual:species-photos`. The browser never loads the .xlsx, and nothing is copied by hand.
    - **Cleaning:** `src/content/contributorSheet.ts` finds columns by a normalised header, so the trailing space in `"contributor "` doesn't matter. It also collapses repeated spaces in names (19 rows had "Ajay Kumar"-style doubles) and keeps accented names as written.
    - **Matching:** all 1,380 sheet names match a filename. Match keys ignore case, accents, spacing, punctuation and grey/gray. Catalogue species are matched by scientific name first, which fixed the "Indian Grey Hornbill" / "Indian Gray Hornbill" and Malabar Grey Hornbill duplicates. The sample data's "Cattle Egret" (`Bubulcus ibis`) used the pre-split name; it is now "Eastern Cattle-Egret" (`Ardea coromanda`), the species found in India, and picks up its photo.
    - **Display:** the contributor is stored as `ImageRef.credit`. Tiles show "Photo: _name_" under the species name, and the lightbox shows the same line. A photo with no record shows "Contributor information unavailable."; tiles with no photo show no credit line. The sheet's scientific names also fill in species that had none.
57. **Lazy loading in the Species gallery.**
    - **Why not only `loading="lazy"`:** Chrome starts lazy images 1,250–2,500 px ahead, and one page of 50 tiles is about 2,500 px tall, so all 49 photos on page 1 downloaded up front. Species tiles now pass `loadWhenNear` to `BirdImage`: an IntersectionObserver adds the `<img>` only once a tile is within 600 px (2–3 rows) of the viewport. Page 1 now requests 24 thumbnails at first and the rest on scroll. Measured while scrolling at a normal pace, at most one tile on screen is still fading in.
    - **No visible loading:** deferred tiles wait on the plain surface colour (no shimmer), within the reserved 3:2 box, and fade in over 300 ms. Photos already in the browser cache skip the fade. The tile's hover zoom and fade now share one transition; before, the hover class silently replaced the fade.
    - **Large images:** the 960x640 file is requested only when a photo is opened. The lightbox shows the already-loaded thumbnail until it arrives, and nothing is preloaded, including the next or previous photo.
    - **Paging:** only the current page's tiles exist. Changing page jumps (rather than smooth-scrolls) to the top of the grid before the new page renders. A smooth scroll passed every row and triggered all 50 downloads; now page 2 loads 35.
    - **Caching:** within a session the browser cache prevents repeat requests (checked: scrolling back and reopening a photo send nothing new). On Netlify, `/images/cropped_*` is served with `max-age` of one week.
58. **Real data from the R pipeline outputs replaces all mock data.**
    - **Source of truth:** `outputs/outputs/<CODE>/<YEAR>/` (kept as supplied, never modified). `npm run data` (`scripts/bci-data/build.mjs`) turns it into `public/data/bci/*.json`; the default `outputsAdapter` reads those. `src/mocks/` and `mockAdapter` are deleted, along with the `?mockSlow` / `?mockFail` switches.
    - **Events:** 17 editions with results (GBBC, CBC, EBD 2026; WBD 2025; HBC 2026; OBC, PBC, RBC 2025 and 2026; HaBC, PBBC, Magh Bihu, Bohag Bihu 2026; TEBC, UBC 2025) plus the Bihu 2026 festival page. Events without an outputs folder (India Bird Count, Kati Bihu, Migrant Watch, Karnataka Rajyotsava, Dussehra Roller Count, All Women Nature Walks, 2026 editions of WBD/UBC/TEBC) were removed, as were the two carousel slides that pointed at them.
    - **Per layout:** each folder's layout is detected from the files present, and only sections with data are filled: day-by-day (multi-day counts), states/districts/countries, broad regions, year-by-year history (overtime files, or earlier editions of the same series), species with reporting frequency, SoIB-flagged species, organiser summary text, generated plots and maps, and downloads.
    - **BiBC:** its stats and species list are byte-identical to BiBC_Bohag, so it isn't shown as a separate or combined result; the Bihu page lists the two counts (`hasResults: false`).
    - **Dates:** from the outputs: summary-text titles, otherwise the distinct `OBSERVATION.DATE`s in `full_data.csv` (regional counts; checked against the DAYn columns), `DAY.M` day-of-year (national counts). "Updated" dates are the output files' modification times.
    - **Year-on-year:** tile arrows only where both years come from the same kind of file (regional counts across editions). National/HBC history comes from `_overtime.json`, whose current-year row differs slightly from `_stats_overall.json` (e.g. GBBC 7,528 vs 7,518 eBirders), so those compare in the year-wise table only.
    - **Species:** "Most/Least reported" now ranks by the number of editions that recorded a species, then average reporting frequency; the outputs have no per-species checklist counts. The invented IUCN/endemic/migratory values and sorts are gone; the SoIB sort uses only the "Notable species (SoIB)" sheets and the SoIB lists in summary texts.
    - **Downloads:** each edition links to its own folder's files. Raw `*_full_data.csv` and anything containing observer names/IDs (`stats_participants`, `participants`, `data.xlsx` workbooks with name sheets, CBC "Birders per campus") are excluded from `files.json`, so they're neither linked nor served. Interactive R maps load only on request in a sandboxed iframe.
    - **Partners:** the outputs name no partners, so the invented partner list was removed; sections keep empty logo slots.
