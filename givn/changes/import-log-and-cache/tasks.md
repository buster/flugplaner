# Tasks: import-log-and-cache

## Setup

- [x] **Setup: bind mount, cache window and import log.**
  - `./data:/app/data`; `airports.json` and `flight-inventory.json` tracked; personal/runtime files ignored.
  - `AERODATABOX_CACHE_DAYS` default 7.
  - [x] COMMIT: IMPLEMENTATION -- Batch: import-log-and-cache

## Batch 1: Cache (`import-route-network`)

Owning use case: `givn/specs/import-route-network/usecase.md`.

- [x] **Frische AeroDataBox-Daten werden nicht erneut abgerufen**
  - Design constraints: `lastSeen` within 7 days and same season -> `cached: true`, no quota, no API.
  - [x] COMMIT: IMPLEMENTATION -- Batch: import-log-and-cache

- [x] **Neuabruf erzwingt die AeroDataBox-Abfrage**
  - Design constraints: `force` bypasses the cache, consumes one quota unit and fetches.
  - [x] COMMIT: IMPLEMENTATION -- Batch: import-log-and-cache

## Batch 2: Importprotokoll (`view-import-log`)

Owning use case: `givn/specs/view-import-log/usecase.md`.

- [x] **Importprotokoll anzeigen** (E2E)
  - Design constraints: network import writes a log entry; `/imports` shows `Streckennetz`, `BER 2027-07-15`, 2 new; cache entry shows `ja`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: import-log-and-cache

## Result

- `verify.command`: 2 non-E2E scenarios, 2 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
- Live check: bind-mounted data has 1,150 airports and AeroDataBox connections; cached import took 0.006 s and left the quota at 3/50.
