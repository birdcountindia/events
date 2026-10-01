# Design Notes: BCI Dashboard

Reference mockups: `mockup-light.png` and `mockup-dark.png`. Wireframes define structure; these notes and the mockups define the look and feel.

## 1. Direction in one line
**Editorial nature dashboard + neo-brutalist structure + collage/scrapbook accents + playful field-guide touches.**

The dashboard should feel like an **interactive digital magazine and field guide about India's bird-counting events**, not "software showing bird statistics". It should look like a beautiful birding publication that happens to be an extremely useful data dashboard.

## 2. The governing rule
> **Decorate the edges. Don't decorate the information.**

- Numbers, charts and maps stay clean and legible.
- Doodles, tape, paper scraps, and birds sit around data, never on top of it.
- Good: a small bird doodle beside a heading, with the stats below in clean large type.
- Bad: icons, scribbles, and stickers scattered between and over the numbers.

## 3. Priority weighting
| Element | Priority |
|---|---|
| Information clarity | 35% |
| Photography / nature | 20% |
| Editorial typography and layout | 15% |
| Data visualization | 15% |
| Neo-brutalist elements | 7% |
| Collage / scrapbook | 5% |
| Playful illustrations | 3% |

These are priorities, not literal measurements. When in doubt, choose clarity.

## 4. Colour
Avoid the generic "green background + white cards + dark green buttons" environmental-site look. Use a **paper/print-inspired base**.

- **Light theme:** warm ivory / off-white / light beige, optional very subtle paper texture
- **Dark theme:** near-black "chalkboard" base with warm off-white ink. It is a full re-theme (deep green panels, muted teal/blue CTAs, bright mustard highlights), not an inverted light theme.
- **Accents (small palette):**
  - Mustard/yellow: highlights, CTAs, event labels, active nav
  - Deep forest green: important statistics and major panels
  - Muted blue: secondary information
  - Orange: status and playful emphasis
  - Coral/red: occasional event indicators
  - Charcoal: main typography
- Formula: **cream + black + 2 to 4 accents**. Do not make every component colourful.

## 5. Typography
- **Display:** bold, condensed, uppercase for major headings (e.g. "BIRD COUNTS AROUND THE YEAR")
- **Body:** clean sans-serif
- **Annotations:** slightly handwritten font, used only for small margin notes ("Growing every year!", "From mountains to coasts →"). Never for essential information.
- Use large type for hierarchy. Statistics should be presented editorially: big number, small label, thin separators, not boxed in generic KPI tiles.

## 6. Neo-brutalist structure
- Thick dark borders on cards and panels
- Hard-edged rectangular buttons with uppercase labels and an arrow (`VIEW RESULTS →`)
- Hard offset shadows; pressed/hover state shifts the shadow
- Minimal or no border radius (avoid the modern SaaS look of 16 px rounded cards)

## 7. Collage / scrapbook accents
Use sparingly:
- Paper scraps with torn edges (e.g. "Citizen science for a thriving biodiversity")
- Translucent tape strips holding images or notes
- Highlighter strokes behind key phrases ("REAL PEOPLE. REAL BIRDS. REAL IMPACT.")
- Handwritten notes with hand-drawn arrows
- Doodles: bird silhouettes, binoculars, feathers, arrows, location pins, little flight paths
- These are secondary visuals and must not contain essential information.

## 8. Playful bird characters
Small illustrated birds act like editorial annotations, for example:
- Home: beside "Bird Counts Around the Year"
- Event page: pointing at the checklist count
- Map: standing beside "Where did people bird?"
- Empty state: a small bird with "Hmm... nothing here yet. Try another event."

Keep the site from becoming cartoonish. The birds add personality, not bulk.

## 9. Photography
- **Real bird photography should be the visual star.** Illustrations must not replace it.
- Real photography gives credibility, illustrations give personality, and data gives usefulness.
- Photography acts as navigation and storytelling (event cards, hero, species tiles, gallery), not just decorative thumbnails.
- Implementation note: use an image component with graceful placeholders until real photographs are supplied.

## 10. Maps
- Keep maps **clean and readable**. No paper texture and no doodles over map regions.
- Put the map inside an editorial frame: a heading like "WHERE DID PEOPLE BIRD?", a clean map, a legend, and a small handwritten note outside the map.
- Support hover tooltips and selection (state-wise, district-wise).

## 11. Data visualization
- Aesthetics must never make statistics harder to understand.
- Charts are clean, with clear axes and labels; use accent colours consistently.
- Present key numbers as editorial statistics: for example **395** campuses, **558** species, **20,874** checklists, with thin separators and strong typography.
- Use Indian digit grouping (e.g. 1,48,932).

## 12. Event cards (a key component)
Each card has:
1. Status chip: ONGOING / UPCOMING / PAST (derived from dates)
2. Date range chip (e.g. JAN to DEC 2026)
3. Event photograph
4. Event name
5. Short description (type/audience, e.g. "Universities, Colleges, Institutions")
6. Three key stats
7. Call to action (`VIEW RESULTS →`, `LEARN MORE →`, `VIEW REPORT →`)

Cards must make it easy to scan 10 to 20 events quickly.

## 13. Search and filters
Keep interaction patterns **conventional and familiar**. The styling follows the aesthetic (borders, colour, type), but users should never have to decode an artistic interface.
- Search: "Search events, species, locations..."
- Filters: All / Upcoming / Ongoing / Past, plus Event type, Year or Months, Region

## 14. Event detail page (editorial structure)
Make it feel like an interactive event report, not a boring dashboard:
1. **Hero:** large stacked title ("CAMPUS BIRD COUNT 2026"), a large bird photograph, and a key-numbers line
2. **The Count at a Glance:** large statistics
3. **Where did people bird?:** map
4. **What did they find?:** species and gallery
5. **Stories from the Count:** organizer notes and summaries
6. **Looking Back:** timeline and comparison with previous years
7. **Explore the Data:** download buttons (current summary, full timeline, raw data)
8. **Partners and Collaborators**

## 15. Home page layout (as in the mockups)
- Left sidebar: Events, Results, Species, Explore Data, About BCI
- Top bar: tagline strip ("PEOPLE / BIRDS / BETTER TOMORROWS"), search, light/dark toggle, notifications, profile
- Hero: headline, subcopy, Explore Events CTA, kingfisher photo on a mustard circle, summary panel in dark green (events, participants, species, checklists)
- Featured Events (3 cards)
- "Where did people bird?" map with checklist-density legend
- Participation Over the Years (bar chart)
- Top 5 Species (ranked photo tiles)
- "Be a part of the next count" CTA

## 16. Two-layer experience
- **Visual layer:** attracts and explains (photos, story, map, illustrations) for casual visitors
- **Data layer:** informs and supports deeper work (species counts, checklists, participants, geography, reports, downloads) for experienced birders and researchers

Both must be available on the same page without either getting in the way of the other.

## 17. Component and visual system
Shared across all pages so that no page looks like a different scrapbook:

Typography, then colour system, then borders and shapes, then photography, then illustrations, then textures, then data visualization.

## 18. Decisions already made
- Navigation follows the mockups (left sidebar), not the wireframes' top nav.
- Dark mode is a full re-theme and is built from the start, with a toggle.
- One flexible event detail template with layout variants, not separate pages per event.