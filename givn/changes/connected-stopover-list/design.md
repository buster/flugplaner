# Design: connected-stopover-list

## Scope

Page-level filter on the existing stopover selection. The view model keeps all geographic proposals and their status; the page offers only connected proposals.

## UI

`/plans/:id/stopovers/:candidate`:

- `connectedProposals = view.proposals.filter(connection !== 'none')`.
- The halfway table renders only `connectedProposals`.
- `hiddenProposalCount` is the difference to `view.proposals.length`.
- If `connectedProposals` is empty and `hiddenProposalCount > 0`, a notice says that no halfway proposal has a connection and how many are hidden.
- If some proposals are connected, a help line below the table names the hidden count.
- `proposalCodes` for the `outsideApprovals` section uses the visible connected proposals, so a previously approved unconnected proposal appears under `Bereits freigegebene Staedte ausserhalb des Korridors` and can be removed.
- The reachable section, manual input and fallback diagnostic remain unchanged.

## Domain

No service change. `StopoverSelector.view` continues to expose all proposals with `connection: 'direct' | 'derived' | 'none'`; the page decides visibility. This keeps the connection status testable and avoids duplicating the filter.

## Tests

- Non-E2E page test: plan BER-AKL, BER-JFK and AKL-JFK connections. The page contains JFK with `verbunden (abgeleitet)`, does not contain Nairobi, and contains the hidden-count hint.
- E2E modified "Halbweg-Stopovers fuer einen Zielkandidaten anzeigen": connections for Doha and Dubai; asserts Doha/Dubai percentages, Istanbul and Nairobi absent, Doha connected, and the hidden hint.
- E2E modified "Stopover-Staedte fuer Bangkok freigeben": same connections, selects Doha and Dubai.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system. The halfway table is shorter; the hidden hint sits under it. Evidence under `givn/changes/connected-stopover-list/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| select-halfway-stopovers / Die Stopover-Vorschlaege eines Zielkandidaten aufrufen | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen | Web UI | existing Playwright flow plus connection seed |
| select-halfway-stopovers / Die Stopover-Auswahl absenden | Stopover-Staedte fuer Bangkok freigeben | Web UI | existing Playwright flow plus connection seed |

## Decisions

D1 answered: unconnected halfway proposals are not offered; a count is shown. The fallback diagnostic remains out of scope.
