# Project Brief: Bird Count India (BCI) Event Report Dashboard

## 1. What this is
A comprehensive dashboard that combines reports for **all Bird Count India (BCI) and partner events**, for example:
- GBBC (Great Backyard Bird Count)
- WBD (Wild Bird Day)
- BBC (Bihu Bird Count)
- Himalayan Bird Count, Campus Bird Count, Onam Bird Count

Owner organization: EPE. Audience: eBirders, citizen scientists, event organizers, partners, researchers, and the general public interested in birding events in India.

## 2. Required features
- Visually attractive sections for **live summaries, preliminary results, and final results**
- **Image gallery** and a **column for organizer notes/summaries**
- **Data download options:** current summary, full timeline, raw data
- **Backend integration** (future phase) with:
  - EPE's internal database
  - eBird API
  - Google Sheets
- **Testing** for bugs and edge cases so the result is fully deployable

## 3. Current phase
Frontend UI only, with realistic mock data. The data layer must be built so the three real sources can be plugged in later without changing UI components.

## 4. Page structure (from wireframes)

### Page 1: Home / Events list
- Header: logo, "Bird Count India", nav (Home, Events, About)
- Title and subtitle: "Explore bird counting events, participation, species data, and reports."
- Search bar ("Search for an event...")
- Filters: Type of Event, Months, clear-filters control
- Section: "Bird Counts Around the Year. Explore bird counting events arranged by date, with ongoing and upcoming events highlighted."
- Event cards, each with title, description and dates, a status tag, and a "View →" link
- Status tags: **Happening now** (green), **Next Event** (blue), **Completed** (orange). Completed events also show "Held on: <dates>" (e.g. 15 to 17 January 2026).
- Example events: GBBC 2026, Wild Bird Day 2026, Bhogali Bihu 2026

### Page 2: Himalayan Bird Count (multi-country event)
- Breadcrumb: Home / Events / Himalayan Bird Count
- Event information, date, description
- Stats: **Participants, Species, Checklists**
- **Participating Countries:** India, Bhutan, Nepal (each with "View →")
- Two links: **Results / Trends** and **Species / Gallery**
- **Partners and Collaborators:** organizations associated with this event (logo + name, 5 shown)

### Page 3: GBBC India (national, state-wise)
- Breadcrumb: Home / Events / Great Backyard Bird Count
- Stats: Participants, Species, Checklists
- **Geographic Participation:** India map with state-wise participation, a "Selected: <State>" chip (e.g. Uttarakhand)
- Selected-state panel with a "Selected State" tag and state-specific participation information
- Sections: Trends, Species Highlights
- Partners and Collaborators

### Page 4: Campus Bird Count (national, state-wise, campuses)
- Same template as Page 3
- The selected-state panel (e.g. Maharashtra) lists **the campuses that participated** in that state
- Trends, Species Highlights, Partners and Collaborators

### Page 5: Onam Bird Count (state-level, district map)
- Breadcrumb: Home / Events / Onam Bird Count
- Stats: **Checklists, Species, Districts** (note: Districts replaces Participants)
- **Geographic Participation:** state map with district-level detail; **hover over a district for district stats**
- Buttons: **Birding data** and **Reports**
- Partners and Collaborators

### Page 6: Bihu Bird Count (parent event with sub-events)
- Breadcrumb: Home / Events / Bihu Bird Count
- Subtitle: Festival-based bird counting event in Assam
- Festival Overview: event description and overall reporting context
- **Select a Sub-Event:** Bhogali Bihu (January), Rongali Bihu (April), Kati Bihu (October)
- **Cumulative results card:** "Bihu Bird Count: Cumulative results, all 3 events" with "View →"
- Partners and Collaborators

### Page 7: Event Results (shared results view)
- Status banner: "Preliminary Results Available. Detailed reporting coming soon." (changes for live and final stages)
- **Results Visualization:** KPI cards, year-wise comparison, historical trends, geographic coverage, species highlights, tables
- **Organizer Notes / Summary:** text and event context
- **Photo Gallery:** most rated photos from the event
- **Download Data:** Current Summary, Full Timeline, Raw Data

## 5. Key observations that affect the design
- Pages 3 and 4 share one template, which suggests a reusable "national state-map" layout.
- Page 5 uses Districts instead of Participants, so stat labels must be configurable per event type.
- Bihu has a different data shape: parent event, sub-events, and a cumulative view.
- Event detail pages should be **one flexible template with layout variants**, not seven hardcoded pages:
  - `multi-country` (Page 2)
  - `national-state-map` (Pages 3 and 4)
  - `state-district-map` (Page 5)
  - `parent-with-subevents` (Page 6)
- Page 7 (results) is shared across events and adapts to the data stage (live, preliminary, final).
- The wireframes show a **top nav**; the visual mockups use a **left sidebar**. Decision: follow the mockups for navigation.

## 6. Tech stack
React + TypeScript (Vite), Tailwind CSS, React Router, TanStack Query, Recharts, d3-geo / react-simple-maps, Vitest + React Testing Library, Playwright.

## 7. Future backend notes
- eBird API keys and Google Sheets credentials must **never** live in frontend code.
- Plan: a thin backend/serverless layer that merges EPE DB, eBird, and Google Sheets into one consistent API for the dashboard.

## 8. Definition of success
- The dashboard looks like the mockups in light and dark mode.
- A mentor can click through every event type and see a believable, polished product.
- All edge cases (missing data, empty events, partial results) are handled gracefully.
- The code is clean and documented enough to connect real data sources next.

## 9. Reference sites (for understanding data and terminology only)

These are the existing Bird Count India pages. Use them to understand **what kinds of data BCI already publishes, how it is worded, and how an event moves from live to preliminary to final results**.

**Boundary:** do NOT copy their layout, text, images, or participant details. Our dashboard has its own editorial design (see the mockups and `DESIGN_NOTES.md`) and should present this kind of data "in our own way". Mock data should be **inspired by** these pages (field names, number ranges, naming), not pasted from them. Do not copy personal contact details (names, phones, emails) of coordinators or participants into mock data.

| # | Page | URL | Stage |
|---|---|---|---|
| 1 | BCI homepage | https://birdcount.in/ | Site overview, event catalogue |
| 2 | Campus Bird Count 2026 (event page) | https://birdcount.in/counts/campus-bird-count/ | Preliminary results |
| 3 | Campus Bird Count 2026 (final results) | https://birdcount.in/cbc26-final-results/ | Final results |
| 4 | Great Backyard Bird Count 2026 (event page) | https://birdcount.in/counts/gbbc/ | Preliminary results |
| 5 | Great Backyard Bird Count 2026 (final results) | https://birdcount.in/gbbc26-final-results/ | Final results |

### 9.1 What each page teaches us

**1. Homepage (`/`)** is an event catalogue and monitoring hub. Events are grouped as:
- **Main events:** Great Backyard Bird Count (GBBC), Endemic Bird Day, Wild Bird Day, Asian Waterbird Census
- **Regional events:** Bihu Bird Count, Dawn Chorus Day, Dussehra Roller Count, Hareli Bird Count, Onam Bird Count, Poila Baisakh Bird Count, Pongal Bird Count, Rajo Bird Count, Tokhü Emong Bird Count, Uttarakhand Bird Count
- **Partner events:** All Women Nature Walks, Big Bird Day, Bunting Count, Himalayan Bird Count, India Bird Races, Passage Migrant Count, Sálim Ali Bird Count, Tamiraparani Waterbird Count
- It also surfaces upcoming events with dates (e.g. Wild Bird Day on 10 October 2026, Karnataka Rajyotsava Bird Count on 30 Oct to 2 Nov 2026) and monthly eBird challenges.
- **Takeaway:** the dashboard's event list should be categorised (Main / Regional / Partner) and support date-based status (upcoming, ongoing, completed).

**2. Campus Bird Count event page** shows a **preliminary results** block: **Campuses, Checklists, eBirders** (CBC 2026: 395 campuses, 20,874 checklists, 2,382 eBirders), an interactive map of participating campuses, a registered-campus list, a "ways to participate" section, a link to final results, and prior-year context (2025: 270 campuses, 8,000+ lists). CBC is a **sub-event of GBBC**.
- **Takeaway:** an event page has a status banner and headline KPIs, then a map, then participation info. The preliminary stat set differs from the final one (final adds Species).

**3. Campus Bird Count final results** is a long report. Data it contains:
- **Highlights table:** participating campuses, eBirders, species (558), checklists
- **Top 5 campuses by species** and **Top 5 campuses by eBirders** (leaderboards)
- **Campus table** with columns: Campus Name, # Total Species, # eBirders, Most Common Species Reported (about 400 rows)
- Downloadable species list (PDF), participant list pages, an interactive coverage map, photo credits, a troubleshooting note for missing campuses
- **Takeaway:** final results need a sortable, searchable, paginated data table, leaderboards, and download options (matches wireframe page 7).

**4. GBBC event page** shows a **preliminary results** block: **Species, Checklists, eBirders, Hotspots** (GBBC 2026 India: 1,092 species, 64,992 checklists, 7,336 eBirders, about 27,000 hotspots), prior-year context (2025: 1,086 species, 66,155 checklists), a regional coordinators directory (State/UT, town/city, contact), and a link to Campus Bird Count.
- **Takeaway:** stat labels vary per event (Hotspots here, Campuses for CBC). Stat sets must be configurable per event, not hardcoded.

**5. GBBC final results** is the richest data example. It contains:
- **Year-over-year comparison table** (GBBC 2025 vs 2026): eBirders, Lists, Species, **Districts** (535 vs 562)
- **Percentage change** statements (e.g. eBirders up 12.9%, lists down 1.7%)
- **Time series** charts from 2013 to 2026: checklists, participation, person-hours, district coverage
- **Global ranking** (India 2nd by checklists, 4th by species)
- **Geographic coverage:** state/UT participation (all 36 states and UTs), districts covered, interactive **state-wise and district-wise maps** with click-for-summary
- **Common species by region:** top 5 most frequently reported species for **seven broad regions** (East, Central, North, South, West, Himalaya, Andaman and Nicobar Islands), with frequency analysis
- **Top-rated photo gallery** from eBird/Macaulay Library, with photographer and species credits
- **Birding events registered** (1,474 events) and estimated new birders introduced
- **Takeaway:** this page is essentially the content our Event Results page (wireframe page 7) should present in a more visual way: KPI cards, year-wise comparison, historical trends, geographic coverage, species highlights, tables, photo gallery, and downloads.

### 9.2 Data model insights to carry into the build

- **Terminology:** BCI says **eBirders** (not "participants"), **checklists** (also "lists"), **hotspots**, **campuses**, **districts**, **species**. Use these words in the UI where relevant. (The wireframes say "Participants"; map this label to "eBirders" or make it configurable per event.)
- **Per-event stat sets differ:**
  - CBC preliminary: Campuses, Checklists, eBirders; final adds Species
  - GBBC preliminary: Species, Checklists, eBirders, Hotspots; final adds Districts
  - Onam (wireframe): Checklists, Species, Districts
  - Define stats as a configurable list on each event rather than fixed fields.
- **Event lifecycle:** upcoming, then live/ongoing, then **preliminary results** (published within days), then **final results** (published weeks later). Final results can differ slightly from preliminary ones, so the UI must show which stage a number belongs to.
- **Event hierarchy:** CBC is a sub-event of GBBC; Bihu has three sub-events; some events are multi-country. Model `parentEventId` and `subEvents`.
- **Recurring annual editions:** GBBC and CBC run every February (next edition 12 to 15 February 2027). Model **event series with yearly editions** so year-wise comparison and historical trends (2013 to 2026) are natural.
- **Entities beyond events:** campuses, states/UTs, districts, regions (seven broad regions), species (common name plus scientific name), photos (photographer, species, source), partners, coordinators.
- **Rankings and leaderboards:** top campuses by species, top campuses by eBirders, top species by frequency per region.
- **Downloadable artifacts:** species list, participant list, campus table, summary, timeline, raw data.
- **Number formatting:** Indian digit grouping is not used on the BCI site (it shows 20,874 and 64,992). Prefer `en-IN` grouping in our UI for consistency with the mockup (1,48,932), and apply it consistently.

### 9.3 Real-world data quirks to turn into edge-case tests and mock data

The live pages show exactly the sort of messy data the dashboard must survive. Reflect these in mock data and tests:
- **Placeholder values** in tables (rows marked with `*` meaning details are to be added soon): render as "Pending" or "N/A", never `NaN` or blank.
- **Missing values** (e.g. a campus with no "most common species" entry).
- **Inconsistent or odd values:** a campus with more eBirders than species, or species count lower than expected; counts that disagree slightly between two places (e.g. 1,092 vs 1,093 species on the same GBBC page). Do not assume summary and detail numbers always match; show a "figures may be revised" note on preliminary results.
- **Duplicate or near-duplicate names** (the same campus listed twice, name variants).
- **Encoding glitches** in names (garbled apostrophes and special characters): handle Unicode safely and render proper apostrophes.
- **Very long names** (campus and institute names over 60 characters) and names with brackets, slashes, and punctuation.
- **Very large tables** (400+ rows): need search, sort, and pagination or virtualization.
- **Date quirks:** event page titles that still show the previous edition's year while announcing next year's dates; slightly different date ranges quoted for the same event (e.g. 13 to 16 February vs 14 to 17 February). Dates must come from structured data, not parsed from text.
- **Differing totals between sources** (e.g. campuses: 395 in the CBC report vs 570 campuses cited in GBBC's event summary). The data layer should keep a `source` and `asOf` timestamp on stats so the UI can say where a number came from and when it was updated ("Updated on 5 May 2026").
- **Stage-specific availability:** preliminary pages lack tables and detailed species data that final pages have. Sections must show "Detailed reporting coming soon" gracefully (matches wireframe page 7).

### 9.4 How to use these links

If you have web access, read the five pages to understand the data and wording, then design the mock data and types accordingly. If a page can't be fetched, rely on the summaries above. Never scrape or hotlink their images; use placeholders (see the image rules in the main prompt). Record any new assumptions you make in `docs/DECISIONS.md`.