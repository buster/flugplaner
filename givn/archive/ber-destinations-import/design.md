# Design: ber-destinations-import

## Scope

Fetches the fixed BER destinations page, parses its tables and upserts BER-origin connections with airline and flight time.

## Architecture

`BerDestinationsImporter` (web dependency) -> `FlightInventoryStore` and `HubDirectory`. The page parser is a pure function in `src/domain/ber-destinations.ts`.

## Parsing

- Read all `<table>` rows with four cells: town, airport code(s), airline(s), flight time.
- Codes are split on commas/spaces and accepted when they match `[A-Z]{3}`.
- Airline: strip parenthetical annotations (`(as of ...)`, `(suspended)`) and trim.
- Flight time: parse `H:MM h` to minutes.
- For each code: resolve via `HubDirectory`; unknown code -> error line, continue.
- Upsert BER -> code in the connection store; existing same pair gets airline/duration updated.

## Data

`AirportConnection` gains optional `durationMinutes`. The manual list import leaves it unset.

## UI

The connections page gets a second form `BER-Ziele importieren` (POST `/connections/import-ber`) and a report (created, updated, skipped, errors). The connection table gains a `Flugzeit` column.

## Tests

- Component: parser creates DOH and DXB; multiple codes in one row; unknown code reported while known rows save.
- E2E: button click against a local HTML fixture; rendered connections show airline and flight time.
- Env `BER_DESTINATIONS_SOURCE` overrides the fixed URL for tests.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. Connections screen gains the import button and flight-time column. Evidence from the E2E under `givn/changes/ber-destinations-import/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-ber-destinations / import | BER-Zielliste importieren | Web UI | Playwright click import, read rendered connections |

## Decisions

No open proposal question. No new ADR; bounded import of a public page.
