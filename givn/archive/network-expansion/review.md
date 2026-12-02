# Review: network-expansion

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: operator--self-hoster
PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 3 non-E2E scenarios, 3 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed, 0 failed, 0 skipped.
- Receipt: 5 scenarios at `0b08edc55a4049c22edb2d8509f59cc6a3fd5fb4`, 0 failed, 0 skipped.
- Existing corpus: 77 non-E2E and 20 E2E scenarios pass before the delta merge.
- Coverage: both reports produced with branch instrumentation; merged line rate 39.92 percent for this delta.
- `givn lint --change network-expansion`: clean.

## Implementation evidence check

0. `@e2e` integrity: two new `@e2e` scenarios. No tag was removed.
1. Empty step bodies: none found in the new component or E2E step files.
2. Commit evidence: `ccbb3c4` contains the importer fixture directory support, expand forms, action column, return link, fixtures, steps and docs. `89d9593` adds the external-return-link guard test.
3. Components: the existing `RouteNetworkImporter` handles the imports; `networkPage` and `connectionSearchPage` render the entry points; `app.ts` validates `returnTo`. No promised component is missing.
4. Strict proof: `tasks.md` records the probe and exit 1 on an undefined step.
5. E2E assertions: the first scenario reads the CHC network page and the Sydney row; the second reads the SYD page and the Melbourne row. No repository-only assertion.
6. E2E driver: Playwright submits the search, the CHC import form and the SYD row form. No page-side `fetch()`.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel implementation exists.
8. E2E level: two new normalized import actions, search entry and per-row entry. The existing BER import E2E remains.
9. Two levels: 3 non-E2E and 2 E2E in the receipt. The external-return-link guard is a regular scenario.
10. Design match: explicit click-only imports, cost hint, return link, per-row action column, local-path guard.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| import-route-network / Ein Streckennetz importieren | existing | Streckennetz fuer Berlin importieren | existing Playwright form |
| import-route-network / Aus der Verbindungssuche ein Netzwerk laden | new row | Netzwerk aus der Verbindungssuche laden | Playwright search and CHC import button |
| import-route-network / Von einem Direktziel aus das Netzwerk laden | new row | Netzwerk von einem Direktziel aus erweitern | Playwright CHC import and SYD row button |

12. No findings remain.

## Architecture conformance

The web adapter adds forms that POST to the existing `/network/import` route. The importer remains the only owner of API key, budget, cache, parsing and upsert. `returnTo` is validated to local paths. The fixture directory is a test seam; production passes no fixture path.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 22 | Yes | Scope | Batch 1 | UI entry points | Yes |
| 03 context | `docs/arc42/03-context-and-scope.md` import interface | Yes | `/network/import` forms | Batch 1 | page and route | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` network exploration | Yes | Click-only rule | Batch 1 | UI and route | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` WebApp row | Yes | Existing importer | Batch 1 | `app.ts` | Yes |
| 06 runtime | `docs/arc42/06-runtime-view.md` sequence | Yes | Import flow | Batch 1 | route | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` return link | Yes | Local path guard | Batch 1 | `app.ts` | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 51-54 | Yes | Test list | Batch 1 | feature files | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` request cost | Yes | Cost hint | Batch 1 | UI hint | Yes |

Chapters 02, 07, 09 and 12 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

No new domain term. `Streckennetz`, `Flugverbindung` and `Direktziel` keep their existing meanings. The button labels `Netzwerk laden` and `Netzwerk erweitern` are UI actions, not aggregates.

## Coverage classification

1. **Dead code:** none. Both entry points, the action column, the return link and the external-link guard are exercised.
2. **Missing test coverage:** none for the new rules. The HTTP page tests cover the controls; the E2E scenarios cover the real import flow.
3. **Legitimately hard to test:** none in this delta. The live AeroDataBox path remains behind the existing fixture seam.

## E2E coverage

Two new import actions are covered with the real browser flow. The existing BER import action remains green.

## Use-case and Persona conformance

`Betreiber` imports networks; `Urlaubsplaner` uses the expansion from a failed search. No new Persona.

## Visual review

Evidence: `givn/changes/network-expansion/evidence/visual/netzwerk-aus-der-verbindungssuche-laden/` and `.../netzwerk-von-einem-direktziel-aus-erweitern/` with mobile and desktop final states. The pages show the import report, `Ziele ab Christchurch (CHC)`, destination rows, `Netzwerk laden` buttons and the return link. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

`givn lint` is clean. The two new import entry points are distinct actions; the existing BER import remains a separate scenario.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- Search entry, per-row expansion and return-link guard tested.
- Existing corpus remains green.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42 conform.

REVIEW: PASS
