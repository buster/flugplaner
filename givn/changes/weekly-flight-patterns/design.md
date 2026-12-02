# Design: weekly-flight-patterns

## Scope

FIDS import of a sample week, grouped into existing `Wochenflugplan` entries. Uses 14 AeroDataBox windows.

## Provider

`FidsProvider`:
- `fetch(airportIata, fromLocal, toLocal)` returns normalized flights.
- `AeroDataBoxFidsProvider`: `GET /flights/airports/iata/{code}/{from}/{to}?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=false&withCargo=false&withPrivate=false`; headers RapidAPI; 30s timeout. Parses `departure.scheduledTime.{local,utc}`, `arrival.scheduledTime.{local,utc}`, `arrival.airport.iata`, `airline.name`, `number`.
- `FixtureFidsProvider`: reads a JSON array and filters by the requested window; used by tests and `AERODATABOX_FIDS_FIXTURE`.

Local time format from the API: `YYYY-MM-DD HH:mm+ZZ:ZZ`; parse by replacing the space with `T`.

## Importer

`WeeklyPatternImporter.import(airportIata, weekStart, force=false)`:
- Cache: active weekly schedules with `source='aerodatabox'`, `origin=airport`, `weekStart=weekStart`, `lastSeen` within 7 days -> `cached`.
- Key check (`AERODATABOX_API_KEY` or fixture).
- `budget.consume(14)`; if insufficient -> blocked.
- For day 0..6: windows `[day T00:00, day T11:59]` and `[day T12:00, day T23:59]`; fetch sequentially; collect flights; errors recorded.
- Group by `destination|airline|departureTime`; weekdays from local departure date; arrival time and day offset from local arrival; duration from UTC; night flight via existing derivation.
- Upsert `Wochenflugplan`: match origin/destination/airline/departureTime; if found, merge weekdays and update times/source; else create.
- Set `source='aerodatabox'`, `weekStart`, `season` from airport latitude/date, `lastSeen`.
- Report: created, updated, flights, errors, cached.

## Data

`WeeklySchedule` gains optional `source`, `weekStart`, `season`, `lastSeen`. Existing manual entries remain valid.

## UI

`/weekly-schedules` gains an import form (airport, week start, force) and a filter by airport. The list shows weekdays, times, source and lastSeen. The manual create form stays.

## Quota

Reuses `ExternalRequestBudget.consume(14)`. The shared monthly budget includes route imports, network imports and weekly pattern imports.

## Tests

- Component: fixture provider returns flights for the week; grouping yields AKL-DOH Tuesday 18:00 and 14 calls; cache hit consumes 0; quota 13 blocks.
- E2E: set quota 50, import week via fixture, assert the row `AKL-DOH`, `Dienstag`, `18:00`.
- The fixture contains flights on multiple days to prove grouping.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. `weekly-schedules` gains the import form; table stacks at mobile width. Evidence under `givn/changes/weekly-flight-patterns/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-weekly-flight-patterns / import | Wochenmuster fuer Auckland importieren | Web UI | Playwright choose airport/week, click import, read rows |

## Decisions

No open proposal question. No new ADR; FIDS adapter is a bounded source.
