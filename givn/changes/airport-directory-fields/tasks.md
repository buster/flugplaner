# Tasks: airport-directory-fields

## Setup

- [x] **Setup: optional airport fields and directory query.**
  - Existing `airports.json` files without the new fields remain valid.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-fields

## Batch 1: Felder und Suche (`import-airport-directory`)

Owning use case: `givn/specs/import-airport-directory/usecase.md`.

- [x] **Import speichert Name, Region und Links**
  - Design constraints: CSV mapping for name, iso_region, elevation_ft, home_link, wikipedia_link; directory parse preserves them; `airportDirectoryPage` shows them.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-fields

- [x] **Flughafenliste importieren und durchsuchen** (modified E2E)
  - Design constraints: after import, `/settings/airports?q=Test City` shows `DE-BE` and a `Homepage` link with href `https://example.org/test`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-directory-fields

## Result

- `verify.command`: 1 non-E2E scenario, 1 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
