# Tasks: airport-directory-import

## Setup

- [x] **Setup: import source and searchable form fields.**
  - `AIRPORT_IMPORT_SOURCE` defaults to OurAirports; tests use `e2e/fixtures/airports.csv`.
  - `AIRPORTS_FILE` is the writable target; the directory reloads after import.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-import

## Batch 1: Import und Suche (`import-airport-directory`)

Owning use case: `givn/specs/import-airport-directory/usecase.md`.

- [x] **Importfilter nimmt nur grosse planmaessige Flughaefen**
  - Design constraints: CSV filter `iata_code`, `scheduled_service=yes`, `type=large_airport`; medium and closed rows ignored.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-import

- [x] **Bestehende Hubs bleiben beim Import erhalten**
  - Design constraints: merge by IATA preserves the existing `hub` flag for DOH even when the CSV omits it.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-import

- [x] **Flughafenliste importieren und durchsuchen** (E2E)
  - Design constraints: Playwright clicks the import button against the fixture CSV, asserts `3 neu`, then types `Test City` in the plan origin and selects `Test City (TST)` from the server-side results.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-import

## Result

- `verify.command`: 2 non-E2E scenarios, 2 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
- Full merged corpus before archive: 50 non-E2E and 12 E2E scenarios green after the form migration.
