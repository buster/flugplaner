# Design: manual-flight-inventory-and-route-comparison

## Scope

Adds the manual flight inventory (UC-03, UC-04) and the read-only route comparison (UC-07). Reuses the change-1 stack, Component-interface discipline, JSON persistence, server-rendered forms and Playwright E2E.

## Technology

No new runtime dependency. Node.js 22 LTS, TypeScript 5.9.3, Express 5.3.0, cucumber-js 13.3.0, Playwright 1.65.2, c8 12.0.0 (versions verified on 2026-12-01 as recorded in the first change).

## Architecture impact

```mermaid
flowchart LR
    Browser["Browser"] --> Web["WebApp adapter"]
    Web --> W["Component interface: WeeklyScheduleEditing"]
    Web --> S["Component interface: FlightSegmentEditing"]
    Web --> C["Component interface: RouteComparison"]
    W --> WP["WeeklySchedulePlanner"]
    S --> SR["FlightSegmentRecorder"]
    C --> RC["RouteComparer"]
    WP --> Inv["Component interface: FlightInventoryStore"]
    SR --> Inv
    RC --> Inv
    RC --> Plans["Component interface: TravelPlanStore"]
    WP --> Hubs["Component interface: HubDirectory"]
    SR --> Hubs
    Inv --> FInv["FileFlightInventoryStore<br/>flight-inventory.json"]
```

### Component interfaces and Components

| Component interface | Consumer use case | Consumers | Implementing Component today | Split trigger |
|---|---|---|---|---|
| `WeeklyScheduleEditing` | `maintain-weekly-flight-schedule` | `WebApp` | `WeeklySchedulePlanner` | A second consumer needs schedule editing with another contract |
| `FlightSegmentEditing` | `record-flight-segment` | `WebApp` | `FlightSegmentRecorder` | Automated ingestion needs a different contract (Seed 4) |
| `RouteComparison` | `compare-stopover-routes` | `WebApp` | `RouteComparer` | A second consumer (saved routes) needs a different projection |
| `FlightInventoryStore` | persistence for three use cases | the three domain Components | `FileFlightInventoryStore` | Concurrent writers or query needs beyond full-document load |

## Data model

`flight-inventory.json`:

```json
{
  "version": 1,
  "weeklySchedules": [
    {"id":"...","airline":"Qatar Airways","origin":{"iata":"BER","city":"Berlin","lat":52.3667,"lon":13.5033},
     "destination":{"iata":"DOH","city":"Doha","lat":25.2731,"lon":51.6081},
     "weekdays":["MO","DO","SA"],"departureTime":"21:40","arrivalTime":"04:55","arrivalDayOffset":1,
     "durationMinutes":375,"nightFlight":true,"note":"Direktflug abends","archived":false}
  ],
  "segments": [
    {"id":"...","airline":"Qatar Airways","flightNumber":"QR82","origin":{...},"destination":{...},
     "departureDate":"2027-04-06","departureTime":"21:40","arrivalDate":"2027-04-07","arrivalTime":"04:55",
     "durationMinutes":435,"nightFlight":true,"priceAmount":430,"currency":"EUR","priceBasis":"person",
     "priceCapturedAt":"2026-12-01T00:00:00.000Z","source":"manual","note":"Gepaeck inklusive","archived":false}
  ]
}
```

Validation rules follow the use cases. Night flight derivation: `durationMinutes >= 360` and departure hour `>= 19` or `< 6`.

## Route comparison

For each candidate and its approved stopovers, build outbound chains (direct, or origin -> stopover -> candidate) and return chains (direct, or candidate -> stopover -> origin). Chains require `next.departure >= previous.arrival`; the stopover gap must lie within the plan's stopover window. Combined routes additionally require the return departure after the outbound arrival, trip length within the plan's min/max days when set, all departures within the plan window, the distinct-return rule, and one currency.

- Family price: `priceBasis === 'person' ? amount * travelers : amount`, summed over segments.
- Long-haul: `durationMinutes >= plan.nightFlightMinHours * 60`; night share = night long-haul segments / long-haul segments (0 when none).
- Outside-corridor count: used approved stopovers flagged `outsideCorridor` in the plan.
- Sort `price`: family price ascending, then night share descending.
- Sort `score`: night share descending, outside-corridor count ascending, family price ascending.
- Empty reasons, in priority order: `Keine gueltige Route gefunden: Rueckflugsegmente fehlen`, `... Stopover-Aufenthalt ausserhalb des Fensters`, `... Zeitliche Verbindung unmoeglich`, `... Waehrungen gemischt`, `... keine passenden Segmente`.

## Web interface

| Route | Method | Purpose |
|---|---|---|
| `/weekly-schedules` | GET | Active schedule list plus create form |
| `/weekly-schedules` | POST | Create schedule |
| `/weekly-schedules/:id/edit` | GET | Edit form with archive checkbox |
| `/weekly-schedules/:id` | POST | Update or archive |
| `/segments` | GET | Active segment list plus create form |
| `/segments` | POST | Create segment |
| `/segments/:id/edit` | GET | Edit form (price, note, archive) |
| `/segments/:id` | POST | Update price/note or archive |
| `/plans/:id/compare` | GET | Comparison with `sort=price|score`; plan detail links to it |

Archive is submitted with the edit form, not a separate button, so the normalized action set stays at one per capability. The layout navigation gains `Wochenflugplaene` and `Flugsegmente`.

## Step definitions

| Capability | Step definition file |
|---|---|
| `maintain-weekly-flight-schedule` | `features/steps/maintain-weekly-flight-schedule.steps.js` |
| `record-flight-segment` | `features/steps/record-flight-segment.steps.js` |
| `compare-stopover-routes` | `features/steps/compare-stopover-routes.steps.js` |
| `maintain-weekly-flight-schedule` (`@e2e`) | `e2e/steps/maintain-weekly-flight-schedule.steps.js` |
| `record-flight-segment` (`@e2e`) | `e2e/steps/record-flight-segment.steps.js` |
| `compare-stopover-routes` (`@e2e`) | `e2e/steps/compare-stopover-routes.steps.js` |

## Test runner

Unchanged: `node scripts/run-gherkin.mjs non-e2e` and `node e2e/run-e2e.mjs`, strict mode pinned. The E2E support starts one fresh server per scenario; the comparison E2E seeds its data through the rendered forms.

## Visual Design Contract

- Interface: web
- Viewports: mobile (360x780), desktop (1920x1080)
- Design system: `docs/design/design-system.md` (unchanged tokens and primitives)

Screens covered: weekly schedule list/form, segment list/form, route comparison. Tables stack as labelled blocks at mobile width (same rule as the plan screens). Evidence: one screenshot per viewport for each `@e2e` scenario under `givn/changes/manual-flight-inventory-and-route-comparison/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario title | Real interface | Driving mechanism |
|---|---|---|---|
| `maintain-weekly-flight-schedule` / create | Wochenflugplan fuer Berlin nach Doha anlegen | Web UI | Playwright fill labelled fields, check weekdays, submit |
| `record-flight-segment` / create | Manuelles Flugsegment fuer Berlin nach Doha erfassen | Web UI | Playwright fill labelled fields, select airports, submit |
| `compare-stopover-routes` / sort toggle | Routenvergleich zwischen Familienpreis und Gesamtbewertung umschalten | Web UI | Playwright click sort links, read rendered order |

## External boundary cases

| Boundary | Cases | Handling |
|---|---|---|
| Dates and times in forms | invalid date, impossible calendar date, arrival before departure, time outside `HH:MM` | HTTP 422 with exact message; no write |
| Price input | negative, non-numeric, unknown currency | HTTP 422; no write |
| Inventory store | missing (first run), corrupt JSON, unknown version | missing starts empty; corrupt/unknown refuses startup without overwrite |
| Archive replay | archived id submitted again | idempotent archived flag; list filters it |
| Currency mix | segments with different currencies | combination excluded; empty reason names the currency mismatch |

Sensitivity checks: arrival exactly equal to departure (rejected), stopover exactly at the window edges (included), distinct-stopover equality (excluded), currency equality (required).

## Local runnability and digital twins

`docker compose up --build` unchanged. No new external service; the flight API twin arrives with the automated-search change.

## Coverage process boundaries

The same two processes and scripts as change 1. `src/domain/route-comparison.ts` is the additional non-zero probe for the non-E2E level; `src/web/app.ts` remains the E2E probe. Measured population: `src/**`; exclusions unchanged.

## Decisions

No open proposal question. No Ise rebuild decision: the change adds new Source code; it does not replace an existing `source:` root. Persistence reuses ADR-0001 and extends it to the second inventory document.

## Use-case traceability

| Use-case element | Technical decision | Evidence |
|---|---|---|
| UC-03 R1-R5 | `WeeklySchedulePlanner` + `FileFlightInventoryStore`; archive flag | 4 scenarios incl. E2E create |
| UC-04 R1-R5 | `FlightSegmentRecorder`; derived night flag; note-preserving price update; archive flag | 5 scenarios incl. E2E create |
| UC-07 R1-R6 | `RouteComparer`; hard filters then soft scoring; sort modes; empty reasons | 7 scenarios incl. E2E sort toggle |
| Personas | Family price, night share visible, price-snapshot age; dated price snapshot and same-currency rule | Comparison page and segment list |

Personas: `travel-planner--stopover-optimizer` (family price and night share) and `external-provider--flight-api-and-airline` (dated price snapshot, no fixed-price claim, currency clarity).
