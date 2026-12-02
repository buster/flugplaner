# Tasks: airport-connections

## Setup

- [x] **Setup: no new runner; extend the inventory document.**
  - `flight-inventory.json` gains an optional `connections` array; existing files load with `[]`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

## Batch 1: Verbindungen (`maintain-airport-connections`)

Owning use case: `givn/specs/maintain-airport-connections/usecase.md`.

- [x] **Flugverbindungen als Liste eingeben**
  - Design constraints: parser accepts `BER-DOH`, `BER -> DOH` and `; Airline`; two lines create two active connections.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

- [x] **Unbekannten Flughafen in einer Verbindung melden**
  - Design constraints: valid lines are saved, invalid lines collected in `report.errors` with `Unbekannter Flughafen: XXX`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

- [x] **Doppelte Verbindung nicht erneut anlegen**
  - Design constraints: same origin/destination pair is skipped; only one entry remains.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

- [x] **Archivierte Verbindung zaehlt nicht fuer den Verbindungsstatus**
  - Design constraints: archived connections are ignored by `StopoverSelector.view`; Doha shows `nicht verbunden`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

- [x] **Verbindungsstatus aus dem Verbindungsbestand**
  - Design constraints: two active connections BER-DOH and DOH-BKK mark Doha connected; Dubai remains unconnected.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

## Batch 2: Browser-E2E

- [x] **Flugverbindungen als Liste eingeben** (E2E)
  - Design constraints: Playwright fills the textarea with two lines, submits, asserts both rendered rows.
  - [x] COMMIT: IMPLEMENTATION -- Batch: airport-connections

## Result

- `verify.command`: 4 non-E2E scenarios, 4 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed (5 total).
