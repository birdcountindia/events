# Backend contract (proposal)

The frontend should never talk to EPE DB, eBird or Google Sheets directly. Those need secrets: a database password, an eBird API token and a Google service-account key. Anything in a `VITE_*` variable is published in the JavaScript bundle.

Instead, a **thin backend or serverless layer** (for example Cloud Run, Vercel/Netlify functions or a small FastAPI/Express service) should:

1. read from the three sources,
2. merge and normalise them into the domain model in [`src/api/types.ts`](../src/api/types.ts),
3. cache the result, and
4. expose the read-only JSON API below.

The frontend's `httpAdapter` (`VITE_DATA_SOURCE=api`) already calls these endpoints.

```
Browser ──► BCI API (this contract) ──► EPE DB         (catalogue, reviewed figures, regions)
                                    ├─► eBird API 2.0  (live/daily stats, taxonomy)   [X-eBirdApiToken]
                                    └─► Google Sheets  (campuses, walks, notes)       [service account]
```

## Conventions

- Base URL: `VITE_API_BASE_URL`, for example `https://api.birdcount.in/v1`.
- JSON, UTF-8, `camelCase` field names. Dates are `YYYY-MM-DD`; timestamps are ISO 8601 with an offset (`2026-05-05T10:30:00+05:30`).
- **Unknown values are `null`, never omitted or `"*"`.** Use `pending: true` on a stat when the value exists upstream but isn't published yet.
- Every stat carries `source` (`"epe" | "ebird" | "sheets"`) and `asOf`.
- Unknown slug: return `404` (the UI shows its not-found page). Other errors: `5xx` with `{ "error": "message" }` (the UI shows retry).
- Caching: `Cache-Control: public, max-age=300` for live events and `max-age=86400` for final ones. eBird asks clients to keep request rates low, so cache on the server too.
- CORS: allow the dashboard origin(s) only. GET only.

## Endpoints

### `GET /events`

All event editions, including sub-events. Returns `BCIEvent[]`.

```json
[
  {
    "id": "evt-gbbc-2026",
    "slug": "gbbc-2026",
    "seriesId": "gbbc",
    "name": "Great Backyard Bird Count 2026",
    "shortName": "GBBC 2026",
    "year": 2026,
    "category": "main",
    "layoutType": "national-state-map",
    "audience": "Backyards · Gardens · Neighbourhoods",
    "tagline": "Four days, any place, every bird you can count.",
    "description": "…",
    "startDate": "2026-02-13",
    "endDate": "2026-02-16",
    "dataStage": "final",
    "stats": [
      {
        "key": "eBirders",
        "label": "eBirders",
        "value": 7512,
        "source": "ebird",
        "asOf": "2026-04-20T10:00:00+05:30"
      },
      {
        "key": "species",
        "label": "Species",
        "value": 1089,
        "source": "ebird",
        "asOf": "2026-04-20T10:00:00+05:30"
      }
    ],
    "scope": { "level": "national" },
    "image": {
      "src": "https://…/gbbc.jpg",
      "alt": "A sandpiper probing the shallows",
      "credit": "© Photographer"
    },
    "partners": [
      {
        "id": "bci",
        "name": "Bird Count India",
        "role": "Organiser",
        "url": "https://birdcount.in"
      }
    ],
    "subEvents": [
      { "slug": "campus-bird-count-2026", "name": "Campus Bird Count 2026", "month": "February" }
    ],
    "lastUpdated": "2026-04-20T10:00:00+05:30"
  }
]
```

Status (ongoing, upcoming, past) is **not** part of the response. The UI derives it from the dates.

### `GET /events/:slug`

One `BCIEvent`, or `404`.

### `GET /events/:slug/results`

`EventResults`, or `404`. For events that haven't started, return the record with empty arrays and `dataStage: "none"` rather than a 404.

```json
{
  "slug": "campus-bird-count-2026",
  "dataStage": "preliminary",
  "asOf": "2026-03-02T18:00:00+05:30",
  "source": "epe",
  "kpis": [{ "key": "campuses", "label": "Campuses", "value": 412, "source": "sheets" }],
  "previousYear": {
    "year": 2025,
    "eBirders": 1980,
    "checklists": 8240,
    "species": 523,
    "districts": null
  },
  "history": [
    { "year": 2017, "eBirders": 410, "checklists": 2140, "species": 288, "districts": null }
  ],
  "regionLevel": "state",
  "regions": [
    {
      "id": "IN-KL",
      "name": "Kerala",
      "checklists": 2820,
      "species": 298,
      "eBirders": 439,
      "districtsCovered": 31
    }
  ],
  "campuses": [
    {
      "id": "IN-MH-iiser-pune",
      "name": "IISER, Pune",
      "city": "Pune",
      "stateCode": "IN-MH",
      "species": 96,
      "eBirders": 31,
      "mostCommonSpecies": "Ashy Prinia"
    }
  ],
  "topSpecies": [
    {
      "code": "inpeaf1",
      "commonName": "Indian Peafowl",
      "scientificName": "Pavo cristatus",
      "checklists": 15934,
      "frequency": 74.8
    }
  ],
  "speciesByRegion": [{ "region": "South", "species": ["House Crow", "Common Myna", "…"] }],
  "notes": [
    {
      "id": "n1",
      "author": "Campus Birders Network",
      "role": "Campus outreach",
      "date": "2026-03-02",
      "title": "Preliminary results",
      "body": "…"
    }
  ],
  "gallery": [
    {
      "id": "p1",
      "speciesName": "Coppersmith Barbet",
      "photographer": "S. Iyer",
      "location": "Bengaluru",
      "rating": 5,
      "image": { "src": "https://…", "alt": "…" }
    }
  ],
  "caveat": "Preliminary figures. Numbers may be revised when final results are published."
}
```

Region IDs:

- states/UTs: ISO 3166-2 style (`IN-KL`, `IN-UK`, `IN-CG`, `IN-OD`, `IN-TG`)
- districts: `<STATE>-<CODE>` (`KL-TVM`)
- countries: ISO alpha-2 (`IN`, `NP`, `BT`)

The IDs must match the `id` property in the TopoJSON files under `src/assets/geo/`.

### `GET /summary`

`HomeSummary`: totals across all events, eBirders per year, top five species, and checklist density by state.

```json
{
  "totals": { "events": 18, "eBirders": 54382, "species": 1204, "checklists": 148932 },
  "participationByYear": [{ "year": 2025, "eBirders": 21480 }],
  "topSpecies": [
    {
      "code": "inpeaf1",
      "commonName": "Indian Peafowl",
      "scientificName": "Pavo cristatus",
      "checklists": 2843
    }
  ],
  "stateDensity": [
    { "id": "IN-KL", "name": "Kerala", "checklists": 12804, "species": null, "eBirders": 2210 }
  ],
  "asOf": "2026-10-01T07:30:00+05:30"
}
```

`totals.species` should be the **number of unique species** across events, computed in EPE. It is not the sum of each event's species count.

### `GET /species`

`SpeciesSummary[]`, with `checklists` = number of checklists reporting the species across all events.

### `GET /partners`

`Partner[]` (de-duplicated across events).

## Where each field comes from

| Field                                                    | Source                                         | Notes                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Event catalogue (names, dates, layout, scope, partners)  | EPE DB                                         | `epeDbAdapter.mapEditionRow`                                                                                                                          |
| Live stats while an event is on                          | eBird `/v2/product/stats/{region}/{y}/{m}/{d}` | Sum checklists per day. Contributors and species aren't additive across days, so use EPE's unique counts once available. `ebirdAdapter.mapEbirdStats` |
| Species names                                            | eBird taxonomy                                 | `ebirdAdapter.mapEbirdTaxon`                                                                                                                          |
| Reviewed final figures, regions, history, top species    | EPE DB (from the eBird Basic Dataset)          |                                                                                                                                                       |
| Campuses, walk locations, organiser notes, gallery picks | Google Sheets                                  | `googleSheetsAdapter.mapCampusSheet`, cleaned by `normalize.ts`                                                                                       |

## Security checklist

- Secrets live only in the backend's secret store, never in the repo or the frontend.
- The API is read-only and GET-only, with CORS limited to the dashboard origin.
- Rate-limit by IP, and cache eBird responses.
- Text from Sheets is passed as plain text, never HTML (the frontend never uses `dangerouslySetInnerHTML`).
