# Review: travel-plan-and-halfway-stopovers

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Preflight

- `verify.command`: 19 non-E2E scenarios, 19 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 4 E2E scenarios, 4 passed, 0 failed, 0 skipped.
- Verification receipt: 23 scenarios at `c4587b09e970f98aab9b7ed479baf7ff9ae91f3b`, 0 failed, 0 skipped.
- Coverage: `./measure-coverage.sh` produced both Cobertura reports; `./merge-coverages.sh` produced `coverage/cobertura-coverage.xml` with line rate 82.66 percent and all eleven `src/` modules present. `src/domain/stopover.ts` and `src/web/app.ts` are non-zero production probes.
- `givn check review` gates: run declaration passed; integrity and verdict checks are addressed by this file.

## Implementation evidence check

0. **`@e2e` tag integrity.** `grep -c '@e2e'` reports 2 in each delta feature (4 total). No scenario lost its tag.
1. **Empty step bodies.** A grep for `{}`/`return;`/`return 'pending'`/bare `pass` found three early returns: two in `features/steps/select-halfway-stopovers.steps.js` after a successful assertion branch and one in `e2e/steps/support.js` in `stopServer`. No empty or no-op step body exists across the four step files.
2. **Commit evidence.** `2b9c745` contains the application source, step definitions and support files; `28c3388` contains the responsive table fix and regenerated screenshots; `9c09761` contains the calendar-date validation and its scenario; `971356a` contains three additional refusal scenarios; `112c75c` contains the receipt and coverage report. Each scenario records `COMMIT: <hash> -- Batch: plan-and-stopover-slice`; the setup task records the same batch.
3. **Components.** `TravelPlanner`, `StopoverSelector`, `FileTravelPlanStore` and `StaticHubDirectory` exist at the design paths. `WebApp` consumes only `TravelPlanEditing`, `StopoverSelection` and `HubDirectory`; `main.ts` is the only composition root. The E2E package imports no `src/` or `dist/` module.
4. **Strict-mode proof.** Recorded in `tasks.md` setup: an undefined-step probe exits 1 with `failed: 1`; an empty corpus exits 1 with `total: 0`; a corrupt reference file and a corrupt plan store each make `node dist/main.js` exit 1 with the named message.
5. **E2E Then assertions.** Every E2E scenario asserts rendered content: plan heading and cells, rendered date range, proposal table rows with percentages, and the approved-stopover list.
6. **Browser driver in E2E steps.** All actions use Playwright (`getByLabel`, `getByRole`, `check`, `click`). The only `fetch` is the infrastructure health probe in `startServer`, not an assertion or user action.
7. **Configured E2E command.** `givn/commands.yaml` declares `node e2e/run-e2e.mjs`; the runner invokes `e2e/node_modules/.bin/cucumber-js` with `e2e/cucumber.js`, `--tags "@e2e"` and the same `GIVN_FEATURES` path. A search found no second `@e2e` implementation.
8. **Inventory normalization.** The four use-case interaction entries are four distinct user actions; refusals, boundaries and variants are regular scenarios. No extra E2E scenario exists.
9. **Two test levels.** `verify.command` runs `--tags "not @e2e"`; `verify.e2e_command` runs `--tags "@e2e"`; both write Givn's result file. The receipt records both levels with zero failures and skips.
10. **Design match.** File layout, commands, framework and driver match `design.md`. Two small technical adjustments were recorded there: the E2E server is started per scenario by `e2e/steps/support.js` (not by `run-e2e.mjs`), and `main.ts` handles SIGTERM gracefully so V8 coverage flushes.
11. **Interaction coverage.** See the table below.
12. **No findings remain.** Every item above is clean or remediated.

### Interaction coverage

| Inventory entry (`givn/specs/*/usecase.md`) | Matrix row | `@e2e` scenario | Driving mechanism found in step file |
|---|---|---|---|
| `configure-travel-plan` / create a plan | present | Familien-Reiseplan anlegen | Playwright `goto`, `getByLabel`, `selectOption`, `click` |
| `configure-travel-plan` / edit a plan | present | Reiseplan-Kriterien aendern | Playwright `getByRole('link')`, `getByLabel`, `click` |
| `select-halfway-stopovers` / open proposals | present | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen | Playwright `locator('.card')`, `getByRole('link')`, `click` |
| `select-halfway-stopovers` / submit selection | present | Stopover-Staedte fuer Bangkok freigeben | Playwright `getByRole('checkbox')`, `check`, `click` |

## Architecture conformance

- Responsibilities are cohesive: plan editing, stopover selection, persistence and reference data are separate Components.
- The `WebApp` adapter contains no domain rules; it parses forms and renders views.
- Dependency direction: consumers depend on Component interfaces; `main.ts` wires implementations. The test world is the component-test composition root.
- No consumer imports an implementation except the composition roots and the implementation's own tests.
- Confirmed Persona `travel-planner--stopover-optimizer` remains a review lens; Gherkin actors stay `Urlaubsplaner`.

## Arc42 implementation conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| Requirements and quality goals | `01-introduction-and-goals.md`, `10-quality-requirements.md` | Yes | Scope and quality requirements | Batches 1-3 | Use cases and scenarios | Yes |
| Constraints | `02-architecture-constraints.md` | Yes | Technology decisions | Setup | package.json, cucumber config | Yes |
| Context and interfaces | `03-context-and-scope.md` | Yes | Architecture impact | Batches 1-3 | Express routes, airport file | Yes |
| Solution strategy | `04-solution-strategy.md` | Yes | Architecture impact, Decisions | Batches 1-3 | src layout | Yes |
| Building blocks | `05-building-block-view.md` | Yes | Component interface table | Batches 1-2 | src modules | Yes |
| Runtime flows | `06-runtime-view.md` | Yes | Web interface, test runner | Batches 1-3 | handlers and services | Yes |
| Deployment | `07-deployment-view.md` | Yes | Local runnability | Setup | Dockerfile, compose | Yes |
| Cross-cutting concepts | `08-crosscutting-concepts.md` | Yes | Data model, persistence, error handling | Batches 1-3 | escaping, atomic write, validation | Yes |
| Architecture decision | `09-architecture-decisions.md`, ADR-0001 | Yes | Storage decision | Batch 1 | `file-travel-plan-store.ts` | Yes |
| Quality scenarios | `10-quality-requirements.md` | Yes | Interaction matrix | Batches 1-3 | Gherkin scenarios | Yes |
| Risks and debt | `11-risks-and-technical-debt.md` | Yes | Decisions (single writer) | Batch 1 | store queue | Yes |
| Glossary link | `12-glossary.md` | Yes | Confirmed terms | All batches | `docs/glossary.md` | Yes |

ARC42 CONFORMANCE: CLEAN

## Ubiquitous language and structural model

`docs/glossary.md` holds all nine confirmed terms. Specs, design, code and UI use `Reiseplan`, `Zielkandidat`, `Stopover`, `Flugsegment`, `Nachtflug`, `Preis-Snapshot`, `Flugroute`, `Routenvergleich` and `Wochenflugplan` consistently. `docs/domain-model.md` records the four aggregates and the airport reference data; the implemented `Reiseplan` contains candidates with `approvedStopovers`, matching the model. The two open modeling questions in the model refer to later flight-inventory and route-organization changes, not to this implementation.

No language or structural finding.

## Coverage classification

Measured line rate: 82.66 percent (merged non-E2E and E2E). Uncovered regions were classified under the three buckets:

1. **Dead code (YAGNI/KISS):** none. `TravelPlanEditing.list/get/update`, `findByName`, `nearestFallback` and every Component interface member have a current consumer; no unused export was found.
2. **Missing test coverage:** none for a specified rule. The added scenarios cover empty name, no candidates, trip-day inversion, impossible calendar dates, unknown airport, duplicate name, corridor bounds, stopover window, candidate cascade, corridor boundary at 45/46 percent, manual outside-corridor marking, one-city warning, candidate-as-stopover, deselect and empty proposal fallback.
3. **Legitimately hard to test (concrete justification):**
   - `src/main.ts` shutdown-timeout branch: requires a hung `server.close()`; the non-timeout shutdown path is exercised by every E2E scenario.
   - `src/web/app.ts` generic 500 handler and 404 page: fault-only paths. The known external faults (corrupt reference data, corrupt plan store) are covered by the startup fault injections; the 500 handler would require an injected storage failure outside the use-case contract.
   - `src/adapters/static-hub-directory.ts` and `file-travel-plan-store.ts` parse/read failures: covered by the two startup fault injections, which run in a separate process and therefore do not appear in the merged V8 coverage.
   - Large template-literal line groups in `src/web/pages.ts` and `src/web/app.ts`: V8/source-map attribution marks parts of a multi-line template expression as one range. The rendered branches they produce are asserted by the four E2E scenarios and visible in the committed screenshots.

No line-only report was produced; both levels were instrumented with branch data through c8.

## E2E coverage

Opposite classification tested: the screens render HTML, CSS and forms in a browser, so the Web UI classification holds; an HTTP client would not click the form controls or read the rendered table. Each normalized action has exactly one E2E scenario, driven by Playwright Chromium; variants and refusals stay component scenarios. The exact command `node e2e/run-e2e.mjs` was read from `givn/commands.yaml`; no parallel `@e2e` implementation exists.

## Use-case and Persona conformance

Both use cases preserve the seed's goals, actors, triggers, rules, guarantees, relationships and capability ownership. The primary actors are `Urlaubsplaner` (and `Betreiber` only in later quota work). `travel-planner--stopover-optimizer` is the confirmed Persona and informs the form labels, family person count, corridor explanation and approved-stopover list. No Persona biography appears as a Gherkin actor and no Persona was invented.

Use-case scope rejection criteria: no goal conjunction, a primary actor is present, capability placement passes, no mutation under an observing goal, every extension names a step, preconditions and guarantees are consistent, no mechanism vocabulary in goal/trigger/guarantees, no channel-shaped names, no oversized leaf, relationship use is correct.

## Visual review

Evidence: one final-state screenshot per viewport for all four `@e2e` scenarios under `givn/changes/travel-plan-and-halfway-stopovers/evidence/visual/`:

- `familien-reiseplan-anlegen/desktop.png`, `mobile.png`
- `reiseplan-kriterien-aendern/desktop.png`, `mobile.png`
- `halbweg-stopovers-fuer-einen-zielkandidaten-anzeigen/desktop.png`, `mobile.png`
- `stopover-staedte-fuer-bangkok-freigeben/desktop.png`, `mobile.png`

States seen: plan detail (default), stopover selection (proposal table and approved list), edit result. No empty or error state is traversed by a passing E2E scenario; the empty plan list state is covered by the component-level empty store and the first-run server start.

Persona judgment (`travel-planner--stopover-optimizer`): the desktop plan detail shows origin, dates, family size, corridor and candidates in one table; the mobile stopover page stacks each proposal as a labelled block with share, detour and leg distances, so the family planner can compare options without horizontal scrolling. Finding: the first mobile screenshot had a clipped proposal table that violated the design system's no-horizontal-scroll rule. Fixed by the responsive block layout in `28c3388`; the regenerated mobile screenshots show the complete values.

VISUAL-REVIEW: PASS

## Overlap dispositions

All shape matches are refusal scenarios that share the Given/When skeleton but assert different rules, messages and state. None is a duplicate.

| Finding pair | Decision |
|---|---|
| Enddatum vor Startdatum / Personenzahl | variant |
| Enddatum vor Startdatum / Zielkandidat am Startort | variant |
| Enddatum vor Startdatum / Startort unbekannt | variant |
| Enddatum vor Startdatum / Stopover-Fenster | variant |
| Enddatum vor Startdatum / Korridor | variant |
| Personenzahl / Zielkandidat am Startort | variant |
| Personenzahl / Startort unbekannt | variant |
| Personenzahl / Stopover-Fenster | variant |
| Personenzahl / Korridor | variant |
| Zielkandidat am Startort / Startort unbekannt | variant |
| Zielkandidat am Startort / Stopover-Fenster | variant |
| Zielkandidat am Startort / Korridor | variant |
| Startort unbekannt / Stopover-Fenster | variant |
| Startort unbekannt / Korridor | variant |
| Stopover-Fenster / Korridor | variant |

## Split-or-keep

No scenario exceeded the split threshold; no split decision is required.

## README impact

README-IMPACT: updated - Description, Quick start, Prerequisites, Usage, Configuration, Contributing, License

PERSONAS: travel-planner--stopover-optimizer

## Sign-off checklist

- Implementation evidence clean; all Components exist; consumers use only declared Component interfaces; strict-mode proof present.
- Both test levels recorded with zero failures and skips.
- Every coverage gap classified under the three buckets; no dead code; no missing rule test.
- No `@wip` tags remain; no implementation detail in the spec.
- Canonical E2E policy applied; one `@e2e` per normalized action; real browser assertions; exact command read.
- Design match confirmed, small adjustments recorded.
- Interaction coverage mapped for all four entries.
- Local run command `docker compose up --build` started cleanly and `/healthz` returned 200.
- No finding was excused outside the three buckets.

REVIEW: PASS
