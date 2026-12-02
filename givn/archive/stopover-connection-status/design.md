# Design: stopover-connection-status

## Scope

Extends `select-halfway-stopovers` with a connection status per proposal. Reuses the active segment inventory; no new aggregate or store.

## Architecture impact

`StopoverSelector` gains the existing `FlightInventoryStore` dependency. For each proposal it checks active segments `origin -> hub` and `hub -> candidate`. The view exposes `connected` per proposal, including fallback entries. The web page renders a `Verbindung` column with `verbunden` or `keine Verbindung im Bestand`.

```mermaid
flowchart LR
    Web["WebApp"] --> Sel["StopoverSelector"]
    Sel --> Hubs["HubDirectory"]
    Sel --> Plans["TravelPlanStore"]
    Sel --> Inv["FlightInventoryStore"]
```

| Component interface | Change |
|---|---|
| `StopoverSelection` | `view()` returns proposals with `connected`; no new interface |

## Data and rules

- `connected = exists(active segment origin -> hub) AND exists(active segment hub -> candidate)`.
- Archived segments never count.
- The status is computed on every view, not stored.
- No date, time, price or direction check; those remain in `compare-stopover-routes`.
- The status is display-only; selection and saving are unchanged.

## UI

Add one column to the proposal table and the fallback table. Mobile tables keep the labelled block layout; the new cell carries `data-label="Verbindung"`.

## Step definitions

`features/steps/select-halfway-stopovers.steps.js` gains the new phrase; `e2e/steps/select-halfway-stopovers.steps.js` gains the status assertion.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. The changed screen is `stopover-selection`. The modified `@e2e` scenario commits one screenshot per viewport under `givn/changes/stopover-connection-status/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| `select-halfway-stopovers` / open proposals (existing) | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen (modified) | Web UI | Playwright opens the candidate page and reads the rendered status cell |

## External boundary cases

- Empty or missing inventory: every proposal shows `keine Verbindung im Bestand`.
- Archived segments: do not count.
- Duplicate segments: first match is enough; no ordering rule.

## Test runner and coverage

Commands unchanged. The new branch in `src/app/stopover-selector.ts` is covered by the component scenario and the modified E2E.

## Decisions

No open proposal question. No Ise rebuild (small extension, no source replacement). No new ADR; this is a rule inside the existing use case.
