# Design: two-stop-search

## Scope

Extend the existing connection search from max 0/1 to max 0/1/2. No new source or persistence.

## Domain

`src/domain/connection-search.ts`:

```ts
interface TwoStopConnection {
  firstHub: PlanPoint;
  secondHub: PlanPoint;
  first: ConnectionLeg;
  second: ConnectionLeg;
  third: ConnectionLeg;
  connection: 'direct' | 'derived';
}
```

- `maxStops` accepts 0, 1 and 2; other values throw `Maximale Stopps muessen 0, 1 oder 2 sein`.
- Hubs are collected as before, excluding origin and destination.
- For `maxStops >= 2`:
  - build the sets of hubs with a first leg and a third leg;
  - for each first hub and each different second hub, add a candidate when the middle leg exists;
  - combined status is `direct` only when all three legs are direct, otherwise `derived`;
  - sort by `firstHub.iata`, then `secondHub.iata`;
  - cap at 100 candidates.
- The message for zero entries is `Keine Verbindung mit maximal zwei Stopps` for max 2.
- `direct` and `oneStop` behavior is unchanged.

## UI

- `Max. Stopps` select gains option `2`.
- Summary adds the two-stop count.
- New `Mit zwei Stopps` table: 1. Stopp, 2. Stopp, 1. Leg, 2. Leg, 3. Leg, Verbindung. Each leg reuses the existing detail block. The combined status uses the existing label.
- The section appears only when maxStops is 2. An empty section says `Keine Verbindung mit zwei Stopps.`
- The no-result hint and `Netzwerk erweitern` card are unchanged.

## Tests

- Component/page scenarios:
  - BER-AMS, AMS-SIN, SIN-CHC with max 2 yields AMS/SIN in the two-stop result and the page shows `Mit zwei Stopps`.
  - The same connections with max 1 produce no two-stop result and no two-stop section.
  - No connections with max 2 yields the message.
- Existing connection-search scenarios remain green; the invalid-input step uses max 3 for the new validation message.
- No new E2E action; maxStops is an output-affecting variant of the existing search. Existing E2E corpus remains green.
- Visual evidence: manual browser capture of the live BER-CHC two-stop result under `givn/changes/two-stop-search/evidence/visual/`.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system. The two-stop table stacks at mobile width. Evidence under `givn/changes/two-stop-search/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| search-connections / Verbindungen suchen | Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen | Web UI | existing Playwright search action; maxStops 2 is a regular variant |

## Decisions

D1 answered: cap at 100 two-stop candidates, sorted by hub codes. No new ADR.
