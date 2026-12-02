# Design: reachable-stopovers

## Scope

Extend the existing stopover selection screen with connection-based candidates and a derived-direction status. The screen keeps the halfway proposals and the manual addition.

## Domain

`StopoverSelector.view` keeps the current direct check for segments, weekly schedules and connections, and adds a reverse-connection check.

```ts
type StopoverConnectionStatus = 'direct' | 'derived' | 'none';

interface StopoverProposalView extends StopoverProposal {
  connected: boolean;
  connection: StopoverConnectionStatus;
}

interface ReachableStopoverView {
  hub: PlanPoint;
  first: ConnectionLeg;
  second: ConnectionLeg;
  connection: 'direct' | 'derived';
}
```

- `legStatus(from, to)`:
  - `direct` when an active segment, weekly schedule or connection exists in the requested direction;
  - `derived` when only an active connection in the opposite direction exists;
  - `none` otherwise.
- A halfway proposal gets `connection = 'none'` if either leg is `none`, `'derived'` if either leg is derived, otherwise `'direct'`. `connected` stays `connection !== 'none'`.
- `reachable`: `searchConnections({ connections, origin, destination, maxStops: 1 }).oneStop`, filtered to hubs that are not already in `proposals` or `fallback`. Each entry carries the first and second leg with their provenance, plus a combined `connection` status.
- `save` is unchanged. Reachable cities outside the corridor are stored with `outsideCorridor: true`.

## UI

`/plans/:id/stopovers/:candidate`:

- New section `Erreichbare Stopover-Staedte` before the halfway proposals. It appears only when at least one reachable city exists.
- Table columns: Auswahl, Stadt, 1. Leg, 2. Leg, Verbindung. Each leg reuses the connection search detail block with airline, frequency, season, duration and `direkt` / `abgeleitet`.
- Checkboxes use the existing `approved` field, so the existing save action handles them.
- Halfway proposal tables now show `verbunden`, `verbunden (abgeleitet)` or `keine Verbindung im Bestand`.
- Approved reachable cities are not repeated in the `Bereits freigegebene Staedte ausserhalb des Korridors` list.
- Help text explains the derived direction.

## Validation

No new validation. Existing `save` validation still rejects origin, candidate and unknown airports.

## Tests

- Component: halfway proposal JFK gets `connection = 'derived'` with BER-JFK and AKL-JFK; reachable DXB gets `connection = 'derived'` with BER-DXB and AKL-DXB; saving DXB adds it to the candidate.
- E2E: create a BER-AKL plan, seed BER-DXB and AKL-DXB through the connections form, open the stopover page, assert the reachable DXB row with `verbunden (abgeleitet)`, select it, save, assert the plan card, then reopen the page and assert the checked row.
- No external calls.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system. The new section is placed above the halfway proposals. Evidence under `givn/changes/reachable-stopovers/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| select-halfway-stopovers / Eine erreichbare Stopover-Stadt auswaehlen | Erreichbare Stopover-Stadt auswaehlen | Web UI | Playwright creates the plan, seeds connections, opens the stopover page, checks Dubai and saves |

## Decisions

D1 answered: derived reverse connections count as `verbunden (abgeleitet)`. D2 answered: reachable cities outside the corridor get a separate selectable section. No new ADR.
