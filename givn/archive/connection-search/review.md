# Review: connection-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 5 non-E2E scenarios, 5 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 6 scenarios at `5c4f130ddea9afe7c8b30f5797e89422e390495f`, 0 failed, 0 skipped.
- Coverage: both reports produced with branch instrumentation; merged line rate 37.32 percent for this delta.
- `givn lint --change connection-search`: clean.

## Implementation evidence check

0. `@e2e` integrity: one `@e2e` scenario in the delta feature. No tag was removed.
1. Empty step bodies: none found across the two new step files (`features/steps/search-connections.steps.js`, `e2e/steps/search-connections.steps.js`).
2. Commit evidence: `8e8d10d` contains the domain search, page, route, component steps, E2E step and specs. `69cbee4` and `5c4f130` add page-level assertions for the same scenarios. Every checked task names `Batch: connection-search` and points to `8e8d10d`.
3. Components: `searchConnections` exists in `src/domain/connection-search.ts`; `connectionSearchPage` and the GET route exist; `main.ts` wires the existing connection service. No promised component is missing.
4. Strict proof: `tasks.md` records the probe with `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature ...` and exit 1 on an undefined step.
5. E2E assertions: the Then step reads the rendered DXB row and asserts the `abgeleitet` text. It does not assert against the repository.
6. E2E driver: Playwright fills the connections form and the search form and clicks the buttons. No `fetch()` or `XMLHttpRequest` is used from page code.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel `@e2e` implementation of this capability exists.
8. E2E level: one normalized user action, search connections. Variants (direct, max 0, empty, invalid) are regular scenarios.
9. Two levels: `node scripts/run-gherkin.mjs non-e2e` and `node e2e/run-e2e.mjs` use the same `GIVN_FEATURES` path and distinct tag filters. Per-level receipt: non-E2E 5/5, E2E 1/1, zero failed or skipped.
10. Design match: direct and derived legs, one-stop hub combination, maxStops handling, validation and page rendering match `design.md`. D1 is answered: derived directions are shown with a label.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| search-connections / Verbindungen suchen | search-connections / Verbindungen suchen | Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen | `e2e/steps/search-connections.steps.js`, Playwright fills both forms and reads the result row |

12. No findings remain.

## Architecture conformance

`searchConnections` is a pure read-only domain function. The web adapter reads active connections through `AirportConnectionEditing.list()`, resolves airports through `HubDirectory`, calls the function, and renders the result. The derived-direction assumption is isolated in the domain function and surfaced in the page text. No external adapter or persistence is added.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 19 | Yes | Scope | Batch 1 | `connection-search.ts` | Yes |
| 03 context | `docs/arc42/03-context-and-scope.md` interface row | Yes | GET route | Batch 1 | `src/web/app.ts` | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` connection search | Yes | Domain algorithm | Batch 1 | `searchConnections` | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` row and source layout | Yes | Domain and page | Batch 1 | domain and page | Yes |
| 06 runtime | `docs/arc42/06-runtime-view.md` sequence | Yes | Search flow | Batch 1 | GET handler | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` provenance section | Yes | Direction rule | Batch 1 | domain code | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 38-43 | Yes | Test list | Batch 1 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` derived-direction row | Yes | Assumption documented | Batch 1 | risk row | Yes |
| 12 glossary | `docs/glossary.md` `Abgeleitete Teilstrecke` | Yes | Provenance label | Batch 1 | glossary and code | Yes |

Chapters 02, 07, and 09 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

`Abgeleitete Teilstrecke` is defined in `docs/glossary.md` with code symbol `ConnectionLegProvenance = 'derived'`. `docs/domain-model.md` records it as a read-model property, not a stored `Flugverbindung`. The feature, use case, design, UI, and code use `abgeleitet` consistently.

## Coverage classification

1. **Dead code:** none. Direct and one-stop tables, empty states, validation, maxStops and provenance are exercised.
2. **Missing test coverage:** none for the new rules. Direct, derived, one-stop, maxStops 0, empty, invalid and page rendering are covered. Optional daily-flight, season and duration labels use the same helpers exercised by the direct table.
3. **Legitimately hard to test:** none in this delta. No external call or persistence is involved.

## E2E coverage

Web UI classification holds. The single E2E scenario seeds two direct connections through the real form, searches through the real form, and asserts the rendered one-stop row with its provenance label.

## Use-case and Persona conformance

`Urlaubsplaner` is the only actor. The page searches stored connections and explains derived directions. No invented Persona.

## Visual review

Evidence: `givn/changes/connection-search/evidence/visual/ein-stopp-verbindung-von-berlin-nach-auckland-anzeigen/` with mobile and desktop final states. Both show the form, summary, `Direktverbindungen` section, one-stop row for Dubai, both legs and the `direkt` / `abgeleitet` labels. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

`givn lint` is clean; no overlapping scenario shapes remain. No scenario exceeds the split threshold.

## README impact

README-IMPACT: updated - Usage and route table

## Sign-off

- Implementation evidence clean; both test levels recorded; no skips.
- Direct, derived, one-stop, maxStops, empty and invalid cases tested.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42, glossary, and domain model conform.

REVIEW: PASS
