# Design Review: travel-plan-and-halfway-stopovers

Review kind: self-review
Author: opencode agent (implementation context)
Reviewer context: opencode agent (self context; no independent reviewer requested)

The review reads `proposal.md`, both use-case documents, both delta feature files, `design.md`, `arc42.md`, the twelve arc42 chapters, `docs/glossary.md` and `docs/domain-model.md`. Existing code is context only.

## 1. Scope

The delta contains exactly the two confirmed use cases `configure-travel-plan` and `select-halfway-stopovers` from seed `travel-plan-and-halfway-stopovers`. Out-of-scope flight segments, route comparison and booking material is absent. Done is unambiguous: 15 component scenarios and 4 browser E2E scenarios, each mapped to a use-case rule or interaction.

No scope mismatch found.

## 2. Tech choices

Node.js 22 LTS (host v22.20.0, checked 2026-12-01), TypeScript 5.9.3, Express 5.3.0, cucumber-js 13.3.0, Playwright 1.65.2, c8 12.0.0. Each version carries a lookup note in `design.md`.

Simpler alternatives considered: a plain Node HTTP server without Express (rejected: more request-parsing code for the same forms), SQLite (rejected in ADR-0001), a client-side SPA (rejected: four plain form posts do not justify a client build). No unresolved technology risk.

## 3. Missing scenarios and review findings

| Finding | Resolution |
|---|---|
| DXB share was stated as 49 percent, but the actual rounded value is 48 percent. | Corrected in the feature, the non-E2E step phrase, `select-halfway-stopovers` use-case example and arc42 quality scenarios. |
| The design promises corridor boundary sensitivity, but no scenario pinned the boundary. | Added two scenarios: DOH at the lower corridor edge (45 percent) is proposed, and with a 46 percent edge it is not. `isInsideCorridor` now compares unrounded ratios; display rounds. |
| The design lists unknown airport codes as an external boundary case, but no scenario covered user input with an unknown code. | Added the component scenario "Startort ausserhalb des Flughafen-Verzeichnisses ablehnen" with the exact message. |
| The E2E selection step assumed it was already on the stopover page; scenario 2 never navigates there. | The step now opens the candidate's stopover page before selecting, preserving the one-action-per-E2E policy (navigation is precondition, the submitted selection is the action). |
| E2E coverage initially lacked `src/web/*` because SIGTERM did not flush V8 coverage. | `main.ts` handles SIGTERM/SIGINT with a graceful `server.close()`; merged coverage now includes all `src/` modules. |

Beyond these, no missing scenario was found. Error paths, refusals and the cascade rule each have a component scenario.

## 4. Testability

- `cucumber.js` pins `strict: true`; undefined, pending and ambiguous steps fail.
- The not-implemented stub is the cucumber snippet `return 'pending';` (stack instruction `steps-node`); no empty bodies exist.
- Both wrappers reject `total == 0`, `failed > 0` and `skipped > 0`.
- Single scenario: `npx cucumber-js --config cucumber.js --name "<title>" <path>`; E2E: `node e2e/run-e2e.mjs --name "<title>"`.
- Every Then asserts a concrete value (percent, message, list membership), not "it ran".

## 5. Two-test-level runner coverage

`verify.command` = `node scripts/run-gherkin.mjs non-e2e`, which builds and runs cucumber with `--tags "not @e2e"` over `GIVN_FEATURES`. `verify.e2e_command` = `node e2e/run-e2e.mjs`, which runs cucumber with `--tags "@e2e"` over the same path. Both write Givn's result file through `givn test-result --cucumber-json`. The retained permanent corpus under `givn/specs/**` is executed at archive through the same command. No bare unit runner is used.

## 6. E2E fidelity

Interface classification: Web UI. The feature renders HTML, CSS and forms in a browser. Playwright Chromium drives the rendered page with `getByLabel`, `getByRole`, `check` and `click`; no HTTP client substitutes for the UI. Each of the four inventory entries has exactly one `@e2e` scenario; refusals and boundary rules stay component scenarios. Primary assertions read rendered headings, table cells and checkbox state.

## 7. Interaction coverage

| Inventory entry (usecase.md) | Matrix row | @e2e scenario |
|---|---|---|
| `configure-travel-plan` / create | present | Familien-Reiseplan anlegen |
| `configure-travel-plan` / edit | present | Reiseplan-Kriterien aendern |
| `select-halfway-stopovers` / open proposals | present | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen |
| `select-halfway-stopovers` / submit selection | present | Stopover-Staedte fuer Bangkok freigeben |

No missing or extra row.

## 8. Risk

Most likely failure: test isolation across E2E scenarios. Mitigated by starting one fresh server process with its own temporary `DATA_DIR` per scenario and stopping it afterwards; the plan-name uniqueness rule would otherwise make the second scenario fail. Verified: 4/4 E2E pass repeatedly.

## 9. Use-case and Persona context

Use cases preserve the seed's goals, rules, guarantees, triggers, actors and relationships. `travel-planner--stopover-optimizer` is the confirmed Persona and informs labels, family person count and corridor explanation. No Persona is used as a Gherkin actor. `operator--self-hoster` and `external-provider--flight-api-and-airline` are not relevant until flight data arrives; no artificial `PERSONAS:` entry is recorded.

Use-case scope rejection criteria: no goal conjunction, primary actor present, placement passes, no mutation under an observing goal (none here), extensions name steps, preconditions consistent, no mechanism vocabulary in goals/triggers/guarantees, no channel-shaped names, no oversized leaf, `Extends` unused.

## 10. Decision ledger

The proposal records no open `D<n>`; it records the intersecting ideation questions with statuses (`Q2` and `Q4` answered, `Q1`/`Q3`/`Q5`/`Q6` out of scope with reasons). No carried decision remains. Component interfaces are current requirements, not carried questions.

## 11. Component interfaces and Components

`TravelPlanEditing` is implemented only by `TravelPlanner`; `StopoverSelection` only by `StopoverSelector`; `TravelPlanStore` only by `FileTravelPlanStore`; `HubDirectory` only by `StaticHubDirectory`. Consumers are the `WebApp` adapter and, for the shared interfaces, the two domain Components. The composition root is `main.ts`. No consumer imports an implementation. Finding fixed: the diagram omitted `TravelPlanner -> HubDirectory`; the table and diagram now show both domain Components as consumers.

## 12. Decision timing

No foundational question is left to usage. No speculative abstraction exists: the four interfaces each have a current consumer. No scenario depends on a carried answer.

## 13. Ise rebuild decision

This is the first implementation; no `source:` root exists to replace, so the change records no rebuild decision and no rebuild axis. `givn/ise.yaml` declares the eventual keep/e2e/source boundary for later rebuilds.

## 14. Visual design contract

`design.md` records `Interface: web`, both mandatory viewports, the design system at `docs/design/design-system.md`, tokens, primitives with all required states, breakpoints, accessibility, screens, capture mechanism and motion. Three rendered reference directions exist under `docs/design/reference/` (`plan-form.html`, `option-warm.html`, `option-compact.html`); the neutral direction is recorded as selected under the standing instruction "Arbeite an der Umsetzung aller changes bis du fertig bist. Halte nicht an." The E2E `After` hook asserts the visual baseline and captures one screenshot per viewport.

## 15. Deferrals

None. The E2E runner is configured and passing; no `@e2e` tag was removed.

## 16. ADR qualification

`arc42.md` records the persistence candidate with the three qualification answers, the existing-decision search (`NEW_ADR`), and the cheaper home (`docs/arc42/08-crosscutting-concepts.md`). ADR-0001 records the decision, alternatives and consequences. Chapter 11 carries the actionable single-writer downside.

## 17. Arc42 documentation

The full 12-row assessment carries an explicit Yes or No with a reason and ends `STATUS: DONE`. All twelve chapters were scaffold and are now established. Opened chapters match `design.md`; no ASCII-art diagram remains (all diagrams are Mermaid). Chapter 9 is a register and links ADR-0001; chapter 11 names the unresolved downside.

## 18. Ubiquitous language and structural model

`docs/glossary.md` holds all nine confirmed terms used by the design and code (`Reiseplan`, `Zielkandidat`, `Stopover`, `Flugsegment`, `Nachtflug`, `Preis-Snapshot`, `Flugroute`, `Routenvergleich`, `Wochenflugplan`). `docs/domain-model.md` now records the four aggregates, the airport reference data and the two open modeling questions; the change's structure (Reiseplan with candidates and stopover approvals) matches the implementation. No term drift found.

## Sign-off

Every branch above is walked, every finding is resolved, and no carry or deferral remains.

DESIGN-REVIEW: PASS
