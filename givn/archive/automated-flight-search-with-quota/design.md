# Design: automated-flight-search-with-quota

## Scope

Adds the monthly query quota (UC-06) and the automatic direct-flight search (UC-05). The external flight-data boundary is represented by `FlightDataProvider`; the deterministic local adapter is the twin used by tests and local operation. No network service is contacted.

## Architecture impact

```mermaid
flowchart LR
    Web["WebApp adapter"] --> Q["Component interface: QueryQuotaEditing"]
    Web --> S["Component interface: FlightSegmentSearch"]
    Q --> Search["FlightSearchService"]
    S --> Search
    Search --> State["Component interface: SearchStateStore"]
    Search --> Provider["Component interface: FlightDataProvider"]
    Search --> Inv["Component interface: FlightInventoryStore"]
    Search --> Plans["Component interface: TravelPlanStore"]
    State --> File["FileSearchStateStore<br/>search-state.json"]
    Provider --> Twin["DeterministicFlightDataProvider<br/>local twin"]
```

| Component interface | Consumer use case | Consumers | Implementing Component | Split trigger |
|---|---|---|---|---|
| `QueryQuotaEditing` | `configure-query-quota` | `WebApp` | `FlightSearchService` | A second quota scope (per provider) appears |
| `FlightSegmentSearch` | `search-flight-segments` | `WebApp` | `FlightSearchService` | A second search channel needs another contract |
| `SearchStateStore` | persistence | `FlightSearchService` | `FileSearchStateStore` | Concurrent writers |
| `FlightDataProvider` | external data source | `FlightSearchService` | `DeterministicFlightDataProvider` | A real HTTP provider is added; the twin stays for tests |

## Data model

`search-state.json`:

```json
{"version":1,
 "quota":{"maxPerPeriod":50,"used":0,"periodStart":"2026-12-01"},
 "runs":[{"id":"...","at":"...","route":"BER-BKK","from":"2027-04-01","to":"2027-04-03",
          "requested":3,"status":"completed","created":4,"updated":0}]}
```

Default quota `maxPerPeriod: 0` until configured, so no external cost can be triggered by accident. `used` resets when the month of `periodStart` differs from the current month. Status values: `completed`, `blocked`, `failed`.

## Search algorithm

1. Validate plan, route airports, date window (`from <= to`).
2. Build the list of days; with the weekly filter, keep only weekdays present in an active `Wochenflugplan` for the route.
3. `requested = days.length`; if `used + requested > maxPerPeriod`, write a `blocked` run and return `Abfragekontingent erschoepft` without calling the provider.
4. Increment `used` by `requested` before the call (protects cost even on failure), call the provider.
5. On provider error, write a `failed` run; existing segments are untouched.
6. Adopt each direct offer: find an existing segment with the same route, flight number and departure date/time; update its price snapshot (note preserved) or create a segment with `source: 'external'`.
7. Write a `completed` run with `created` and `updated` counts.

## Provider twin

`DeterministicFlightDataProvider.search(origin, destination, days)` returns one direct offer per day: `Qatar Airways`, a stable flight number derived from the route, departure 21:40, arrival next day 04:55, `420 + (index % 3) * 10 EUR` per person. The twin is deterministic and needs no network. A failing twin is used by tests to prove the failure path.

## Web interface

| Route | Method | Purpose |
|---|---|---|
| `/settings/quota` | GET | Quota status and form |
| `/settings/quota` | POST | Set the monthly limit |
| `/plans/:id/search` | GET | Route/date form with candidate select and weekly-filter checkbox |
| `/plans/:id/search` | POST | Run the search and render the run summary plus adopted segments |

Navigation gains `Kontingent`.

## Step definitions

`features/steps/configure-query-quota.steps.js`, `features/steps/search-flight-segments.steps.js`, `e2e/steps/configure-query-quota.steps.js`, `e2e/steps/search-flight-segments.steps.js`.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screens: quota page and search page. Tables stack at mobile width. Evidence under `givn/changes/automated-flight-search-with-quota/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| `configure-query-quota` / set limit | Abfragekontingent auf 50 Anfragen pro Monat setzen | Web UI | Playwright fill limit, submit |
| `search-flight-segments` / search | Flugsegmente fuer Berlin nach Bangkok automatisch suchen | Web UI | Playwright choose candidate/dates, submit search, read summary |

## External boundary cases

| Boundary | Cases | Handling |
|---|---|---|
| Provider | timeout/exception, empty result, malformed offer | failed run; existing segments untouched; malformed offers are rejected before adoption |
| Quota | negative limit, limit 0, exhausted, month rollover | 422 or blocked run; reset on month change |
| Dates | reversed window, invalid calendar date | 422 with exact message |
| Store | missing, corrupt, unknown version | missing default quota 0; corrupt/unknown refuses start |

## Test runner, local run, coverage

Commands and compose unchanged. `src/domain/flight-search.ts` is the non-zero probe for the non-E2E level. No Ise rebuild. ADR-0002 records the provider boundary and twin.

## Decisions

No open proposal question. ADR-0002: `NEW_ADR` for the external flight-data Component interface and local twin.
