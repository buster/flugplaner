# Design: saved-routes-and-external-booking

## Scope

Adds saved `Flugroute`n (UC-08) and segment-wise external booking status (UC-09). Reuses the stack, forms, Component-interface discipline and JSON persistence.

## Architecture impact

```mermaid
flowchart LR
    Web["WebApp adapter"] --> O["Component interface: SavedRouteEditing"]
    Web --> B["Component interface: BookingTracking"]
    O --> Org["SavedRouteOrganizer"]
    B --> Org
    Org --> Routes["Component interface: SavedRouteStore"]
    Org --> Inv["Component interface: FlightInventoryStore"]
    Routes --> File["FileSavedRouteStore<br/>saved-routes.json"]
```

| Component interface | Consumer use case | Consumers | Implementing Component | Split trigger |
|---|---|---|---|---|
| `SavedRouteEditing` | `organize-saved-route` | `WebApp` | `SavedRouteOrganizer` | A second consumer needs another route projection |
| `BookingTracking` | `track-external-booking` | `WebApp` | `SavedRouteOrganizer` | A second booking channel needs another contract |
| `SavedRouteStore` | persistence | `SavedRouteOrganizer` | `FileSavedRouteStore` | Concurrent writers or query needs |

One Component implements two interfaces here because both operate on the same `Flugroute` consistency boundary; splitting would duplicate the aggregate.

## Data model

`saved-routes.json`:

```json
{"version":1,"routes":[{
  "id":"...","planId":"...","planName":"Fruehjahr 2027",
  "candidateIata":"BKK","candidateCity":"Bangkok",
  "outboundStopover":"DOH","returnStopover":"DXB",
  "segments":[{"segmentId":"...","airline":"...","flightNumber":"QR82",
    "origin":{"iata":"BER","city":"Berlin"},"destination":{"iata":"DOH","city":"Doha"},
    "departureDate":"2027-04-06","departureTime":"21:40","arrivalDate":"2027-04-07","arrivalTime":"04:55",
    "durationMinutes":435,"nightFlight":true,"priceAmount":430,"currency":"EUR","priceBasis":"person",
    "priceCapturedAt":"...","booking":{"status":"open"}}],
  "totalPrice":6000,"currency":"EUR","nightSharePercent":50,
  "note":"","favorite":false,"discarded":false,"createdAt":"..."
}]}
```

Save snapshots the segment data so a later archive of the segment leaves the saved route readable. Duplicate identity: same `planId` and same ordered `segmentId` list. Status is derived, never stored: 0 booked -> `gespeichert`; some -> `teilweise gebucht`; all -> `vollstaendig gebucht`.

## Rules

- Save rejects an unknown or archived segment, an empty chain, or a segment order that does not match the posted outbound/return split.
- Discard with at least one booked segment and without `confirm` -> HTTP 422 `Eine gebuchte Flugroute erfordert eine Bestaetigung`.
- Booking requires a non-negative paid amount; reset clears PNR, platform and amount.
- Paid sum = sum of booked paid amounts; open sum = total family price minus paid.

## Web interface

| Route | Method | Purpose |
|---|---|---|
| `/plans/:id/compare` | GET | Each comparison row carries `Route speichern` with hidden segment ids |
| `/plans/:planId/routes/:routeId` | GET | Route detail, booking forms, meta form |
| `/plans/:planId/routes/:routeId` | POST | Update favorite/note/discard (with confirm) |
| `/plans/:planId/routes/:routeId/segments/:index` | POST | Book or reset one segment |

The plan detail gains a `Gespeicherte Flugrouten` list with status and link.

## Step definitions

`features/steps/organize-saved-route.steps.js`, `features/steps/track-external-booking.steps.js`, `e2e/steps/organize-saved-route.steps.js`, `e2e/steps/track-external-booking.steps.js`.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screens: saved route detail and the route list block on the plan detail. Tables stack at mobile width. Evidence: one screenshot per viewport per `@e2e` scenario under `givn/changes/saved-routes-and-external-booking/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| `organize-saved-route` / save | Routenvergleich-Route als Flugroute speichern | Web UI | Playwright click `Route speichern` on the first comparison row |
| `track-external-booking` / book a segment | Erstes Segment als extern gebucht markieren | Web UI | Playwright fill PNR/platform/amount, click `Als extern gebucht markieren` |

## External boundary cases

| Boundary | Cases | Handling |
|---|---|---|
| Segment reference | unknown id, archived segment, reordered chain | HTTP 422, no route written |
| Booking input | negative amount, non-numeric amount, empty PNR | 422 with exact message; no status change |
| Meta replay | discard submitted twice | idempotent discarded flag |
| Store | missing, corrupt, unknown version | missing empty; corrupt/unknown refuses start |

## Test runner, local run, coverage

Unchanged commands and compose. `src/domain/saved-routes.ts` is the new non-zero probe; `src/web/app.ts` remains the E2E probe. No Ise rebuild (adds source, replaces nothing). ADR-0001 covers `saved-routes.json` under the same JSON persistence decision; record the extension in the ADR amendment.

## Decisions

No open proposal question. No new ADR; the persistence decision is amended, the booking boundary follows `Q3`.
