# Tasks: weekly-flight-patterns

## Setup

- [x] **Setup: FIDS provider and 14-window import.**
  - `AERODATABOX_FIDS_FIXTURE` for tests; 12h windows; cache 7 days; quota 14.
  - [x] COMMIT: IMPLEMENTATION -- Batch: weekly-flight-patterns

## Batch 1: Wochenmuster (`import-weekly-flight-patterns`)

Owning use case: `givn/specs/import-weekly-flight-patterns/usecase.md`.

- [x] **Wochenmuster fuer Auckland importieren** (E2E)
  - Design constraints: fixture week yields AKL-DOH Tuesday 18:00; rendered row.
  - [x] COMMIT: IMPLEMENTATION -- Batch: weekly-flight-patterns

- [x] **Vierzehn Fenster werden abgefragt**
  - Design constraints: 7 days x 2 windows = 14 provider calls; report calls 14.
  - [x] COMMIT: IMPLEMENTATION -- Batch: weekly-flight-patterns

- [x] **Frische Wochenmuster werden nicht erneut abgerufen**
  - Design constraints: same airport/week within 7 days -> cached, quota unchanged.
  - [x] COMMIT: IMPLEMENTATION -- Batch: weekly-flight-patterns

- [x] **Weniger als vierzehn Anfragen blockieren den Import**
  - Design constraints: quota 13 -> error, no calls.
  - [x] COMMIT: IMPLEMENTATION -- Batch: weekly-flight-patterns

## Result

- `verify.command`: 3 non-E2E scenarios, 3 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
