# Review: two-stop-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 3 non-E2E scenarios, 3 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: the delta adds no E2E action; the existing search E2E remains green.
- Receipt: 3 scenarios at `e355eba36c769577b1ba58bc9bf3c29060094fd1`, 0 failed, 0 skipped.
- Existing E2E corpus: 20 of 20 pass. Existing non-E2E corpus: 77 of 77 pass.
- Coverage: measured against the merged `search-connections` spec, 8 non-E2E and 1 E2E; merged line rate 38.13 percent for this delta.
- `givn lint --change two-stop-search`: clean, with one advisory shape overlap between the two empty-result scenarios.

## Implementation evidence check

0. `@e2e` integrity: no `@e2e` tag was added or removed. The existing search E2E remains the interaction proof; maxStops 2 is an output-affecting variant.
1. Empty step bodies: none found in the changed step file.
2. Commit evidence: `4dc12f9` contains the domain two-stop branch, select option, two-stop table, step support, use-case rules and docs. Every checked task names `Batch: two-stop-search`.
3. Components: `searchConnections` returns `twoStop`; the page renders the table; no missing component.
4. Strict proof: `tasks.md` records the probe and exit 1 on an undefined step.
5. E2E assertions: the existing search E2E reads the rendered one-stop row. The two-stop page branch is covered by the non-E2E HTTP page scenario.
6. E2E driver: the existing Playwright search flow remains; no new page-side fetch.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel implementation exists.
8. E2E level: the search action is unchanged; maxStops is a regular variant, so no extra E2E was added.
9. Two levels: 3 non-E2E in the receipt; existing E2E corpus 20/20. Coverage used the merged search spec with 8 non-E2E and 1 E2E.
10. Design match: max 0/1/2, three legs, combined provenance, cap 100, sorted by hub codes, empty message.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| search-connections / Verbindungen suchen | existing row | Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen | existing Playwright search; maxStops 2 is a regular variant |

12. No findings remain.

## Architecture conformance

`searchConnections` stays a pure read-only domain function. The two-stop branch reuses the existing leg lookup and provenance rules. The page reuses the leg detail and status helpers. No new adapter, persistence or external call.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 23 | Yes | Scope | Batch 1 | domain and page | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` two stops | Yes | Algorithm | Batch 1 | `searchConnections` | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` search row | Yes | Two-stop branch | Batch 1 | domain code | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` section | Yes | Combined provenance | Batch 1 | domain code | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 55-57 | Yes | Test list | Batch 1 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` cap row | Yes | Cap at 100 | Batch 1 | domain splice | Yes |

Chapters 02, 03, 06, 07, 09 and 12 remain unaffected as recorded in `arc42.md`.

ARC42 CONFORMANCE: CLEAN

## Language and model

No new domain term. `Zwei-Stopp-Verbindung` uses the existing `Flugverbindung`, `Drehkreuz` and `abgeleitet` vocabulary. The combined status is a display value.

## Coverage classification

1. **Dead code:** none. The two-stop branch, cap, sorting, select option and table are exercised.
2. **Missing test coverage:** none for the new rules. Two-stop hit, max-1 exclusion and empty max-2 are covered; the page table is asserted in the HTTP page scenario.
3. **Legitimately hard to test:** none in this delta.

## E2E coverage

The existing search E2E remains the browser proof for the search action. MaxStops 2 is an output-affecting variant and is covered by the regular scenarios, as required by the E2E policy.

## Use-case and Persona conformance

`Urlaubsplaner` remains the only actor. The new stop level extends the same search goal; no new Persona.

## Visual review

Evidence: `givn/changes/two-stop-search/evidence/visual/zwei-stopps-ber-chc/` with mobile and desktop captures of the live BER-CHC search. The page shows 41 two-stop candidates, the select value 2, the `Mit zwei Stopps` table and both hubs with three legs. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| Empty result max 1 / empty result max 2 | variant, different stop level and message; keep separate |

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; non-E2E receipt recorded; existing E2E corpus green.
- Two-stop, max-1 exclusion and empty cases tested.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42 conform.

REVIEW: PASS
