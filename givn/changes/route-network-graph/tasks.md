# Tasks: route-network-graph

## Setup

- [x] **Setup: AeroDataBox adapter with fixture and shared quota.**
  - `AERODATABOX_API_KEY`, `AERODATABOX_BASE_URL`, `AERODATABOX_API_HOST`; `AERODATABOX_FIXTURE` for tests.
  - `FlightSearchService.consume` shares the monthly budget.
  - [x] COMMIT: IMPLEMENTATION -- Batch: route-network-graph

## Batch 1: Streckennetz (`import-route-network`)

Owning use case: `givn/specs/import-route-network/usecase.md`.

- [x] **Streckennetz fuer Berlin importieren** (E2E)
  - Design constraints: quota 50 via UI, fixture returns DOH/BKK, rendered rows show airline, 1.4/2.0 daily flights, Sommer.
  - [x] COMMIT: IMPLEMENTATION -- Batch: route-network-graph

- [x] **Bestehende Verbindung wird aktualisiert**
  - Design constraints: existing BER-DOH receives source `aerodatabox`, dailyFlights 1.4, season summer.
  - [x] COMMIT: IMPLEMENTATION -- Batch: route-network-graph

- [x] **Fehlender API-Key blockiert den Import**
  - Design constraints: no key, no fixture, report `AERODATABOX_API_KEY ist nicht gesetzt`, no call.
  - [x] COMMIT: IMPLEMENTATION -- Batch: route-network-graph

- [x] **Erschoepftes Kontingent blockiert den Import**
  - Design constraints: quota 0, fixture importer, report `Abfragekontingent erschoepft`, no call.
  - [x] COMMIT: IMPLEMENTATION -- Batch: route-network-graph

## Result

- `verify.command`: 3 non-E2E scenarios, 3 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
