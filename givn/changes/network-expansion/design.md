# Design: network-expansion

## Scope

Two new entry points for the existing `RouteNetworkImporter` and clickable network exploration. No new data source, no automatic imports.

## UI

Connection search (`/connection-search`):

- When the result has no entries, a `Netzwerk erweitern` card appears below the result notice.
- Two POST forms submit to `/network/import` with `airport`, `date=today` and `returnTo` set to the current search URL.
- Button labels use the resolved airport labels, e.g. `Netzwerk von Christchurch (CHC) laden`.
- The hint names the one-request cost and the cache behavior.

Network page (`/network`):

- Each direct-destination row gets an `Aktionen` column with a POST form to `/network/import` for that destination. The form carries the current date and `returnTo`.
- The button is `Netzwerk laden`.
- If `returnTo` is present, the page shows `Zurueck zur Verbindungssuche`.

`/network/import`:

- Accepts an optional `returnTo` body field. Only paths starting with `/` and not `//` are accepted.
- Passes `returnTo` to `networkPage` for the success and validation-error render.

## Domain

No new domain rule. The existing importer handles key, budget, cache, parsing and upsert. `RouteNetworkImporter` accepts either a fixture file or a fixture directory; directories resolve `<IATA>.json` for E2E fixtures. Production passes no fixture path.

## Tests

- Non-E2E HTTP page tests:
  - connection search BER-CHC with no connections shows `Netzwerk erweitern` and the CHC button;
  - `/network?airport=Berlin (BER)` shows a `Netzwerk laden` form for a stored BER-DOH connection.
- E2E:
  - search BER-CHC, click the CHC import button, see `Ziele ab Christchurch (CHC)` and Sydney;
  - import CHC, click `Netzwerk laden` on Sydney, see `Ziele ab Sydney (SYD)` and Melbourne.
- Fixtures: `e2e/fixtures/networks/BER.json`, `CHC.json`, `SYD.json`; CHC added to the base airports.
- Full E2E corpus remains green.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system. The connection search gains an expand card; the network table gains an action column and a back link. Evidence under `givn/changes/network-expansion/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-route-network / Aus der Verbindungssuche ein Netzwerk laden | Netzwerk aus der Verbindungssuche laden | Web UI | Playwright search, click CHC import, read network page |
| import-route-network / Von einem Direktziel aus das Netzwerk laden | Netzwerk von einem Direktziel aus erweitern | Web UI | Playwright import CHC, click Sydney row, read network page |

## Decisions

D1 answered: imports are offered, never automatic. D2 answered: every direct destination is expandable. No new ADR.
