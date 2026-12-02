# Design: airport-directory-import

## Scope

Adds the UI-triggered airport directory import from OurAirports, a server-side search endpoint, and searchable airport inputs in all forms.

## Architecture impact

```mermaid
flowchart LR
    Web["WebApp"] --> Imp["AirportDirectoryImporter"]
    Imp --> CSV["CSV source (OurAirports or local file)"]
    Imp --> Dir["StaticHubDirectory"]
    Imp --> File["airports.json (atomic)"]
    Web --> Search["GET /airports/search"]
    Search --> Dir
    Web --> Forms["text inputs with server search"]
```

| Component | Responsibility |
|---|---|
| `AirportDirectoryImporter` | fetch/read CSV, filter, merge, write, reload |
| `StaticHubDirectory` | hold airports, `reload()`, `search(query, limit)` |

## Import

- Source: `AIRPORT_IMPORT_SOURCE`, default `https://davidmegginson.github.io/ourairports-data/airports.csv`. A non-HTTP value is read as a local file (test seam).
- CSV parsing handles quoted fields, commas and escaped quotes.
- Filter: `iata_code` non-empty, `scheduled_service === 'yes'`, `type === 'large_airport'`.
- Merge: existing airports by IATA keep their `hub` flag and are updated with city/country/coordinates; new airports get `hub: false`; existing airports missing from the CSV remain.
- Write `AIRPORTS_FILE` atomically (temp plus rename), then `directory.reload()`.
- Report: `created`, `updated`, `total`, `hubs`, `error`.
- Failure: no write, no reload, error in the report.

## Server-side search

`GET /airports/search?q=<text>&limit=<n>` returns JSON `{airports:[{iata,city,country,label}]}`. Matching is case-insensitive on IATA, city and country; results sort by IATA; default limit 20, max 50. This is the extension point for later complex filters.

## Airport inputs

All airport `<select>` fields become text inputs with `data-airport-input`. A small progressive-enhancement script queries the endpoint and renders a result list; clicking sets `Stadt (IATA)` or appends for multi-value candidate fields. Without JavaScript the user types an IATA code; the server resolves it.

Server resolution `resolveAirportText(directory, text)`:
- `Stadt (IATA)` -> IATA.
- bare 3-letter code -> IATA.
- exact city match -> that airport; multiple matches -> error `Mehrdeutiger Flughafen`.
- no match -> `Unbekannter Flughafen: <text>`.

The plan candidate field is a comma-separated list resolved per entry.

## UI

| Route | Purpose |
|---|---|
| `/settings/airports` | current count/hubs plus import button and report |
| `GET /airports/search` | JSON search |

Navigation gains `Flughaefen`. The design system's no-client-JS constraint is narrowed: the server remains authoritative for search; the script only renders server results and works as progressive enhancement.

## Step definitions

`features/steps/import-airport-directory.steps.js`, `e2e/steps/import-airport-directory.steps.js`. Existing E2E steps are updated from `selectOption` to `fill` for airport fields.

## E2E fixtures

The E2E server copies `data/airports.json` into its temp data dir, sets `AIRPORTS_FILE` there and `AIRPORT_IMPORT_SOURCE` to `e2e/fixtures/airports.csv` (three large scheduled airports plus one medium and one closed). No network access in tests.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged except the search result list primitive. New screen `airport-directory`. Evidence under `givn/changes/airport-directory-import/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-airport-directory / import | Flughafenliste importieren und durchsuchen | Web UI | Playwright click import, read report, type in search, read result |

## External boundary cases

- CSV download failure, malformed CSV, missing columns: report error, no write.
- Duplicate IATA in CSV: last row wins; no duplicate entries.
- Unknown code in a form: 422 with `Unbekannter Flughafen`.
- Import while the app serves forms: reload swaps the in-memory directory; no process restart.

## Test runner, coverage

Commands unchanged. `src/domain/airport-directory.ts` is the new non-zero probe. No Ise rebuild; JSON persistence uses ADR-0001. No new ADR: the import is a bounded operation, not an architectural boundary.

## Decisions

No open proposal question.
