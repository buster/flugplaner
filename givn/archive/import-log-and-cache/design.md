# Design: import-log-and-cache

## Scope

Bind-mount persistence, a 7-day AeroDataBox cache guard, and an import log visible under `/imports`.

## Persistence

`docker-compose.yml` uses `./data:/app/data` instead of the named volume. Migration: stop the container, copy `airports.json`, `flight-inventory.json`, `travel-plans.json`, `search-state.json` from the volume to `./data`, then start with the bind mount. Git tracks `data/airports.json` and `data/flight-inventory.json`; `.gitignore` keeps `travel-plans.json`, `search-state.json`, `import-log.json`, `saved-routes.json` local.

## Cache

`RouteNetworkImporter.import(airport, date, force = false)`:
- Compute season from the date.
- Load connections; find the newest `lastSeen` among `source === 'aerodatabox'` connections from the airport with the same season.
- If found, within `cacheDays` (default 7, env `AERODATABOX_CACHE_DAYS`) and `!force`: return `{cached: true, lastSeen}` without key check, quota consumption or API call.
- Otherwise proceed, consume quota, fetch, upsert.
The report type gains `cached` and `lastSeen`. The network form gains `force` (`Neu abrufen`). The report shows `Daten sind aktuell (zuletzt ...)`.

## Import log

`ImportLogStore` writes `import-log.json` (`{version:1, entries:[]}`, atomic). Entry: id, at, type (`airports` | `ber` | `network`), subject, created, updated, skipped, errors, cached. The web handlers append after each import; the log is capped at 200 entries on write. `/imports` lists the newest 50 with a table. Nav `Importe`.

## Tests

- Component: cache hit (no quota change), force fetch, log entry after network import, log page read.
- E2E: network import then `/imports` shows the entry; separate E2E for the log page with a seeded import.
- Existing network E2E sets quota and uses the fixture; no live API.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screen `imports`; table stacks at mobile width. Evidence under `givn/changes/import-log-and-cache/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| view-import-log / open log | Importprotokoll anzeigen | Web UI | Playwright click `Importe`, read rows |
| import-route-network / import (existing) | Streckennetz fuer Berlin importieren (existing) | Web UI | Playwright import, read result |

## Decisions

No open proposal question. No new ADR; bind mount and cache are bounded operations.
