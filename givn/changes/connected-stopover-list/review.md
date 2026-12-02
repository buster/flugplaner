# Review: connected-stopover-list

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 1 non-E2E scenario, 1 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed, 0 failed, 0 skipped.
- Receipt: 3 scenarios at `ed850f395ac87862956b5065d799c0f1c2f610a0`, 0 failed, 0 skipped.
- Merged regression run: 13 non-E2E and 3 E2E scenarios pass with the modified scenarios replacing the old ones.
- Coverage: both reports produced with branch instrumentation; merged line rate 44.24 percent for this delta.
- `givn lint --change connected-stopover-list`: clean.

## Implementation evidence check

0. `@e2e` integrity: two modified `@e2e` scenarios keep their tags. No tag was removed.
1. Empty step bodies: none found in the new component or E2E step files.
2. Commit evidence: `791edad` contains the page filter, modified E2E steps, component page test, use-case rule and docs. Every checked task names `Batch: connected-stopover-list`.
3. Components: no new component. `StopoverSelector` keeps the full view model; `stopoverPage` filters to connected proposals and renders the hidden count.
4. Strict proof: `tasks.md` records the probe and exit 1 on an undefined step.
5. E2E assertions: the modified scenario reads the rendered Doha/Dubai rows, asserts the hidden hint and Nairobi absence, and the second scenario saves the selected stops. No repository-only assertion.
6. E2E driver: Playwright creates the plan, seeds connections through the real form, opens the stopover page and submits. No page-side `fetch()`.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel implementation exists.
8. E2E level: the two existing normalized actions remain; only their data changed. No new inventory entry.
9. Two levels: 1 non-E2E and 2 E2E in the receipt. The merged regression run covers the complete stopover spec.
10. Design match: page-level filter, connected-only table, hidden count, notice for zero connected proposals, reachable section and manual input unchanged.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| select-halfway-stopovers / Die Stopover-Vorschlaege eines Zielkandidaten aufrufen | existing row | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen | Playwright plan and connection forms, stopover page |
| select-halfway-stopovers / Die Stopover-Auswahl absenden | existing row | Stopover-Staedte fuer Bangkok freigeben | Playwright plan and connection forms, stopover submit |

12. No findings remain.

## Architecture conformance

The view model still exposes all geographic proposals with their connection status. `stopoverPage` filters the selectable table and uses the hidden count. The reachable section, manual input and fallback remain separate. No service or persistence change.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 21 | Yes | Scope | Batch 1 | page filter | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` connected-only selection | Yes | UI filter | Batch 1 | page code | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` hidden proposals | Yes | Filter rule | Batch 1 | page code | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 48-50 | Yes | Test list | Batch 1 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` hidden real route | Yes | Manual fallback | Batch 1 | risk row | Yes |

Chapters 02, 03, 05, 06, 07, 09 and 12 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

No new term. `verbunden` and `verbunden (abgeleitet)` retain their glossary definitions. `Erreichbare Stopover-Stadt` remains separate from the halfway proposal. The page label `Halbweg-Drehkreuze ohne Verbindung` is a display description, not a new aggregate.

## Coverage classification

1. **Dead code:** none. The filter, hidden count, zero-connected notice, connected table and save path are exercised.
2. **Missing test coverage:** none for the new rules. The non-E2E page test covers hiding and the count; the E2E scenarios cover the rendered connected table and the save path.
3. **Legitimately hard to test:** none in this delta.

## E2E coverage

The two existing stopover actions are covered by the modified browser scenarios. The non-E2E page test covers the page-level hiding behavior without adding another E2E action.

## Use-case and Persona conformance

`Urlaubsplaner` remains the only actor. The change narrows the offered halfway proposals; no new Persona.

## Visual review

Evidence: `givn/changes/connected-stopover-list/evidence/visual/halbweg-stopovers-fuer-einen-zielkandidaten-anzeigen/` with mobile and desktop final states. The table shows only Doha and Dubai, both `verbunden`, and the hint `2 weitere Halbweg-Drehkreuze ohne Verbindung im Bestand werden nicht angeboten.` Nairobi is absent. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

`givn lint` is clean. The modified scenarios keep the existing titles and actions; no duplicate shapes remain.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- Connected-only filtering and hidden count are tested.
- Merged regression run remains green.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42 and glossary conform.

REVIEW: PASS
