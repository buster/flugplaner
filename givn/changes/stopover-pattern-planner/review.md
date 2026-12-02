# Review: stopover-pattern-planner

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 5 non-E2E scenarios, 5 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 6 scenarios at `925ebde3ae702c1359fedcc560c18422fb029772`, 0 failed, 0 skipped.
- Coverage: both reports produced with branch instrumentation; merged line rate 43.36 percent for this delta.
- `givn lint --change stopover-pattern-planner`: clean.

## Implementation evidence check

0. `@e2e` integrity: one `@e2e` scenario in the delta feature. No tag was removed.
1. Empty step bodies: none found across the two new step files (`features/steps/plan-stopover-patterns.steps.js`, `e2e/steps/plan-stopover-patterns.steps.js`).
2. Commit evidence:

| Checked scenario | `COMMIT:` | Evidence in commit |
|---|---|---|
| Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen | `f096dd6` | Web page, routes, fixture, E2E step |
| Zwei Muster ergeben ein Datumspaar | `56d9f4e` | Domain calculation and component step |
| Zu enges Aufenthaltsfenster ergibt keine Datumspaare | `56d9f4e` | Window filter and component step |
| Fehlende Muster nennen den Grund | `b59a992` | HTTP page step for the empty-list message |
| Doppelte Datumspaare werden zusammengefasst | `d63c4ea` | Date-pair deduplication and component step |
| Ungueltige Eingaben werden abgelehnt | `d63c4ea` | Domain validation and HTTP 422 step |

Scenario titles were renamed to `Datumspaar` in `54f5d09` and `57da176`; the behavior commits above still contain the corresponding implementation.
3. Components: `planStopoverPatterns` exists in `src/domain/stopover-patterns.ts`; `stopoverPatternsPage` and the GET/POST routes exist; `main.ts` wires the existing `weeklyPatterns` importer. No promised component is missing.
4. Strict proof: `tasks.md` records the probe with `GIVN_FEATURES=/tmp/opencode/strict-probe.feature ...` and exit 1 on an undefined step.
5. E2E assertions: the Then step reads the rendered row and asserts the onward date. It does not assert against the repository.
6. E2E driver: Playwright fills the quota, weekly import, and stopover forms and clicks the buttons. No `fetch()` or `XMLHttpRequest` is used from page code.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel `@e2e` implementation of this capability exists.
8. E2E level: one normalized user action, calculate stopover date pairs. Error cases and empty results are regular scenarios.
9. Two levels: `node scripts/run-gherkin.mjs non-e2e` and `node e2e/run-e2e.mjs` use the same `GIVN_FEATURES` path and distinct tag filters. Per-level receipt: non-E2E 5/5, E2E 1/1, zero failed or skipped.
10. Design match: the pure domain function, validation, page, routes, and fixture filtering match `design.md`. The local-weekday correction is recorded under "Correction during implementation".
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| plan-stopover-patterns / Stopover-Datumspaare berechnen | plan-stopover-patterns / Stopover-Datumspaare berechnen | Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen | `e2e/steps/plan-stopover-patterns.steps.js`, Playwright fills inputs and reads the row |

12. No findings remain.

## Architecture conformance

`planStopoverPatterns` is a pure read-only domain function. The web adapter reads active schedules through `WeeklyScheduleEditing.list()`, resolves airports through `HubDirectory`, calls the function, and renders the result. No consumer bypasses the store or the domain function. The FIDS adapter remains behind `FidsProvider`; the weekday correction stays inside the importer. The composition root wires the existing importer and directory.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 18 | Yes | Scope | Batch 1-3 | `stopover-patterns.ts` | Yes |
| 03 context | `docs/arc42/03-context-and-scope.md` interface row | Yes | UI route | Batch 2 | `src/web/app.ts` | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` stopover date pairs | Yes | Domain algorithm | Batch 1 | `planStopoverPatterns` | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` row and source layout | Yes | Domain and page | Batch 1-2 | `planStopoverPatterns`, `stopoverPatternsPage` | Yes |
| 06 runtime | `docs/arc42/06-runtime-view.md` sequence | Yes | Import and calculate flow | Batch 1-2 | POST handler and sequence | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` stopover section | Yes | Local dates and validation | Batch 1-3 | domain code | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 32-37 | Yes | Test list | Batch 1-3 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` local calendar days | Yes | Local-date approximation | Batch 1 | risk row | Yes |

Chapters 02, 07, 09, and 12 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

`Stopover-Datumspaar` is defined in `docs/glossary.md` with code symbol `StopoverPatternDatePair` and is distinct from `Zielkandidat` and `Stopover-Freigabe`. `docs/domain-model.md` records it as a derived, non-persisted view informed by `Wochenflugplan`. The feature, use case, design, UI, and code use the same term. The second leg is named `Weiterflug`, not `Rueckflug`.

## Coverage classification

1. **Dead code:** none. The domain function, page, routes, validation, and date-pair fields are exercised.
2. **Missing test coverage:** none for the new rules. Candidate construction, window filtering, missing patterns, duplicate date pairs, and all HTTP validation branches are covered. The page empty and error branches are covered by HTTP page scenarios.
3. **Legitimately hard to test:** none in this delta. The live FIDS HTTP path remains behind the existing fixture, outside this capability.

## E2E coverage

Web UI classification holds. The single E2E scenario drives the quota, weekly imports, and stopover form through Chromium and asserts the rendered date pair.

## Use-case and Persona conformance

`Urlaubsplaner` is the only actor. The UI imports patterns and calculates date pairs. No invented Persona.

## Visual review

Evidence: `givn/changes/stopover-pattern-planner/evidence/visual/stopover-daten-fuer-auckland-ueber-doha-nach-berlin-anzeigen/` with mobile and desktop final states. Both show the form, the `Stopover-Datumspaare` table, `Weiterflug`, stay days, and no horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

No overlap findings from `givn lint`; no scenario exceeds the split threshold.

## README impact

README-IMPACT: updated - Usage and route table

## Sign-off

- Implementation evidence clean; both test levels recorded; no skips.
- Validation, empty patterns, duplicates, and window boundaries tested.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42, glossary, and domain model conform.

REVIEW: PASS
