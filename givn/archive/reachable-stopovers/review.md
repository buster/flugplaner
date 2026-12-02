# Review: reachable-stopovers

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 3 non-E2E scenarios, 3 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 4 scenarios at `6c9b59048f7e224a391dcb2c4dc365d0964f266f`, 0 failed, 0 skipped.
- Regression: the permanent `select-halfway-stopovers` spec keeps 9 non-E2E and 2 E2E scenarios green.
- Coverage: both reports produced with branch instrumentation; merged line rate 44.77 percent for this delta.
- `givn lint --change reachable-stopovers`: clean.

## Implementation evidence check

0. `@e2e` integrity: one new `@e2e` scenario. No existing tag was removed.
1. Empty step bodies: none found in `features/steps/reachable-stopovers.steps.js` or `e2e/steps/reachable-stopovers.steps.js`.
2. Commit evidence: `f304470` contains the selector change, page section, component steps, E2E step, use-case update and specs. Every checked task names `Batch: reachable-stopovers`.
3. Components: `StopoverSelector` now returns `reachable` and a `connection` status; the page renders the new section and status labels. `searchConnections` is reused, not duplicated.
4. Strict proof: `tasks.md` records the probe and exit 1 on an undefined step.
5. E2E assertions: the Then step sees the plan card with the approved city, reopens the stopover page, and asserts the checked checkbox plus `verbunden (abgeleitet)`. All assertions read page content.
6. E2E driver: Playwright creates the plan, seeds connections through the real form, opens the stopover page, checks Dubai and saves. No page-side `fetch()`.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel implementation exists.
8. E2E level: one new normalized action, selecting a reachable stopover. Error and view variants remain regular scenarios.
9. Two levels: 3 non-E2E and 1 E2E in the receipt. The existing stopover levels also pass.
10. Design match: derived status, reachable list, placement above the halfway proposals, no duplicate approval rows, save unchanged.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| select-halfway-stopovers / Die Stopover-Vorschlaege eines Zielkandidaten aufrufen | existing | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen | existing Playwright flow |
| select-halfway-stopovers / Die Stopover-Auswahl absenden | existing | Stopover-Staedte fuer Bangkok freigeben | existing Playwright flow |
| select-halfway-stopovers / Eine erreichbare Stopover-Stadt auswaehlen | new row | Erreichbare Stopover-Stadt auswaehlen | `e2e/steps/reachable-stopovers.steps.js`, Playwright creates plan, seeds connections, checks and saves |

12. No findings remain.

## Architecture conformance

`StopoverSelector` remains the single owner of the stopover view model. It reads segments, weekly schedules and connections, uses `searchConnections` for the reachable list, and maps both sources into view types. The web adapter only renders the view and delegates save to the existing selection use case. No new adapter or persistence is introduced.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 20 | Yes | Scope | Batch 1 | selector and page | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` reachable stopovers | Yes | Domain algorithm | Batch 1 | `StopoverSelector` | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` selector row | Yes | Reuse `searchConnections` | Batch 1 | selector imports domain function | Yes |
| 06 runtime | `docs/arc42/06-runtime-view.md` sequence | Yes | View flow | Batch 1 | GET handler | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` stopover status | Yes | Derived status rule | Batch 1 | selector code | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 44-47 | Yes | Test list | Batch 1 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` derived stopover row | Yes | Assumption documented | Batch 1 | risk row | Yes |
| 12 glossary | `docs/glossary.md` two terms | Yes | Status and view names | Batch 1 | glossary and code | Yes |

Chapters 02, 03, 07 and 09 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

`Erreichbare Stopover-Stadt` and `Abgeleitete Teilstrecke` are defined in `docs/glossary.md`. `docs/domain-model.md` records both as derived views, not aggregates. Feature, use case, design, UI and code use `abgeleitet` and `verbunden (abgeleitet)` consistently.

## Coverage classification

1. **Dead code:** none. The reachable view, derived halfway status, save path and page section are exercised.
2. **Missing test coverage:** none for the new rules. Component scenarios cover derived halfway status, reachable view and save; E2E covers the rendered section and the checked state after save.
3. **Legitimately hard to test:** none in this delta.

## E2E coverage

The new interaction has one E2E scenario with the real plan form, connection form, stopover form and rendered result. The two existing stopover E2E scenarios remain green.

## Use-case and Persona conformance

`Urlaubsplaner` remains the only actor. The reachable list extends the existing stopover selection; no new Persona.

## Visual review

Evidence: `givn/changes/reachable-stopovers/evidence/visual/erreichbare-stopover-stadt-auswaehlen/` with mobile and desktop final states. The reachable section appears above the halfway proposals, shows both legs, the `direkt` / `abgeleitet` tags, `verbunden (abgeleitet)` and the checked Dubai checkbox. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

`givn lint` is clean. The new reachable-city scenario is a distinct selection action from the existing halfway and submit scenarios.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- Derived halfway status, reachable list and save are tested.
- Existing stopover scenarios remain green.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42, glossary and domain model conform.

REVIEW: PASS
