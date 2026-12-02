# Design: connection-search

## Scope

Read-only search over the active `Flugverbindung` records. It combines direct routes into direct and one-stop candidates and exposes the direction provenance of each leg.

## Domain

`src/domain/connection-search.ts`:

```ts
searchConnections({ connections, origin, destination, maxStops })
```

- Filter archived connections out.
- Validate origin != destination and maxStops in `0..1`.
- `findLeg(from, to)`:
  - prefer an active connection `from -> to` with provenance `direct`;
  - otherwise use `to -> from` with provenance `derived` and swap the displayed endpoints.
- Direct candidates: one `findLeg(origin, destination)`.
- One-stop candidates, when `maxStops >= 1`:
  - collect candidate hubs from all active connection endpoints, excluding origin and destination;
  - keep a hub when `findLeg(origin, hub)` and `findLeg(hub, destination)` both exist;
  - deduplicate by hub IATA code; sort by hub IATA code.
- Result: `{ direct, oneStop, message? }`.
- `message`: `Keine Direktverbindung` when maxStops is 0 and direct is empty; `Keine Verbindung mit maximal einem Stopp` when maxStops is 1 and both lists are empty.

Types:

```ts
type ConnectionLegProvenance = 'direct' | 'derived';

interface ConnectionLeg {
  connection: AirportConnection;
  from: PlanPoint;
  to: PlanPoint;
  provenance: ConnectionLegProvenance;
}

interface DirectConnection { leg: ConnectionLeg }
interface OneStopConnection { hub: PlanPoint; first: ConnectionLeg; second: ConnectionLeg }
```

`derived` means the stored route exists only in the opposite direction. The app does not claim that the reverse flight is scheduled.

## UI

`/connection-search` via GET, nav entry `Verbindungssuche`.

Form:
- Startort (`data-airport-input`)
- Ziel (`data-airport-input`)
- Max. Stopps, select 0/1, default 1
- Button `Verbindungen suchen`

Results:
- Summary with counts.
- `Direktverbindungen` table: Strecke, Airline, Taegliche Fluege, Saison, Dauer, Richtung.
- `Mit einem Stopp` table: Stopp, 1. Leg, 2. Leg, Richtung. Each leg cell repeats route, airline, daily flights, season, duration and provenance.
- Muted empty messages per section.
- Help text: `abgeleitet` is an assumption from the stored opposite direction.
- Links to `Verbindungen` for data maintenance and `Netzwerk` for imports.

Season and duration reuse the existing display rules. Missing values render as `-`.

## Validation

- Unknown airport: `resolveAirportText` error, rendered with HTTP 422.
- Same origin and destination: `ValidationError` from the domain, HTTP 422.
- maxStops outside 0/1: `ValidationError` from the domain, HTTP 422.
- GET with empty origin and destination renders the form without results.

## Tests

- Component: synthetic active connections; direct hit; one-stop via direct legs; derived second leg; maxStops 0 excludes one-stop; no results message; invalid same-airport and maxStops via HTTP 422.
- E2E: seed `BER-DXB; Eurowings` and `AKL-DXB; Emirates` through `/connections`, search `BER -> AKL` with max 1, assert the DXB row and the `abgeleitet` badge on the second leg.
- No external calls; no new fixtures beyond the existing airport base data.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system and navigation. New screen `Verbindungssuche`; tables stack at mobile width. Evidence under `givn/changes/connection-search/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| search-connections / Verbindungen suchen | Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen | Web UI | Playwright fills start, destination, max stops and reads the result table |

## Decisions

D1 answered: derived reverse directions are shown and labelled. No new ADR; the search is a pure read-only domain function over existing records.
