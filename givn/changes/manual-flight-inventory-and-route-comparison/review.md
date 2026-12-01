# Review: manual-flight-inventory-and-route-comparison

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer
PERSONAS: external-provider--flight-api-and-airline

## Preflight

- `verify.command`: 15 non-E2E scenarios, 15 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 3 E2E scenarios, 3 passed, 0 failed, 0 skipped.
- Verification receipt: 18 scenarios at `c108343bdfd6ff675e14452d2a3249defb790976`, 0 failed, 0 skipped.
- Coverage: both Cobertura reports produced; merged line rate 77.5 percent; all `src/` modules present.

## Implementation evidence check

0. **`@e2e` tag integrity:** 1 per feature file (3 total); none removed.
1. **Empty step bodies:** grep found no `{}`, bare `return`, `pass` or pending stub in the three new step files.
2. **Commit evidence:** `86f5406` contains the inventory domain, services, store, pages, routes, step definitions and E2E steps; `c108343` contains the two added comparison scenarios and the README Usage update. Each scenario records `COMMIT: 86f5406 -- Batch: inventory-and-comparison`.
3. **Components:** `WeeklySchedulePlanner`, `FlightSegmentRecorder`, `RouteComparer` and `FileFlightInventoryStore` exist at the design paths. Consumers use `WeeklyScheduleEditing`, `FlightSegmentEditing`, `RouteComparison` and `FlightInventoryStore`; `main.ts` wires them.
4. **Strict-mode proof:** unchanged from the first change; the inventory-store fault guard (`Der Flugbestand ... ist beschaedigt`) was added to the setup task.
5. **E2E Then assertions:** rendered list rows (airline, route, weekdays), rendered segment row with price, rendered comparison rows and sort order.
6. **Browser driver:** Playwright fills and submits the real forms; no HTTP client or fetch asserts a scenario.
7. **Configured E2E command:** `node e2e/run-e2e.mjs`; no second `@e2e` implementation.
8. **Inventory normalization:** 3 entries, 3 E2E scenarios; archive and price update are variants inside the edit form.
9. **Two test levels:** `non_e2e` excludes `@e2e`, `e2e` selects only `@e2e`; the receipt records both levels.
10. **Design match:** commands, file layout and driver match `design.md`. No unrecorded deviation.
11. **Interaction coverage:** see below.
12. **No findings remain.**

### Interaction coverage

| Inventory entry | Matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| `maintain-weekly-flight-schedule` / create | present | Wochenflugplan fuer Berlin nach Doha anlegen | Playwright fill, check weekday boxes, submit |
| `record-flight-segment` / create | present | Manuelles Flugsegment fuer Berlin nach Doha erfassen | Playwright fill fields, select airports, submit |
| `compare-stopover-routes` / sort toggle | present | Routenvergleich zwischen Familienpreis und Gesamtbewertung umschalten | Playwright click sort link, read rendered first row |

## Architecture conformance

- Three new Components each own one named responsibility; `RouteComparer` is read-only and consumes only `TravelPlanStore` and `FlightInventoryStore`.
- The web adapter renders and parses forms, no domain rules.
- Dependency direction: consumers depend on Component interfaces; `main.ts` is the only composition root.
- No consumer imports an implementation.

## Arc42 implementation conformance

| Chapter | `arc42.md` claim | Design | Tasks | Evidence | Match? |
|---|---|---|---|---|---|
| 01 goals | Yes | Scope | Batches 1-4 | Requirements overview | Yes |
| 02 constraints | No | Same stack | — | package.json unchanged | Yes |
| 03 context | Yes | Web interface, inventory store | Batches 1-4 | routes, `flight-inventory.json` | Yes |
| 04 strategy | Yes | Comparison strategy | Batches 3-4 | `route-comparison.ts` | Yes |
| 05 building blocks | Yes | Component table | Batches 1-3 | new modules | Yes |
| 06 runtime | Yes | Flows | Batches 1-4 | handlers/services | Yes |
| 07 deployment | No | Same compose | — | Dockerfile unchanged | Yes |
| 08 crosscutting | Yes | Date/currency/night rules | Batches 2-3 | validation helpers | Yes |
| 09 decisions | Yes | ADR-0001 amended | Batch 1 | store adapter | Yes |
| 10 quality | Yes | Comparison/sort scenarios | Batches 3-4 | Gherkin scenarios | Yes |
| 11 risks | No | No new actionable downside | — | — | Yes |
| 12 glossary | No | Terms unchanged | — | glossary | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and structural model

Terms `Wochenflugplan`, `Flugsegment`, `Routenvergleich`, `Preis-Snapshot`, `Nachtflug` are used consistently and were already confirmed. `docs/domain-model.md` already names the three aggregates and the inventory relationships; the implementation matches it. No structural edit was required.

## Coverage classification

Measured line rate: 77.5 percent.

1. **Dead code:** none. Every new interface member has a consumer.
2. **Missing test coverage:** none for a specified rule; 18 scenarios cover creation, refusals, archive, distinct stopovers, window, connectivity, currency, direct routes, scoring and empty reasons.
3. **Legitimately hard to test:** the generic 500 handler and 404 pages (fault-only), and defensive input guards for time format, currency format and day offset that the rendered controls already constrain (`type=time`, required, numeric bounds). A crafted POST is their only trigger; the normal interface cannot produce them. Template-literal line groups are attributed as one V8 range; their rendered branches are asserted by the E2E screenshots.

## E2E coverage

Web UI classification holds (rendered HTML forms). Each normalized action has one E2E; the comparison seeding is arrangement, not an inventory action. Real browser assertions, no repository-only Then.

## Use-case and Persona conformance

Goals, triggers, rules and guarantees preserved. `travel-planner--stopover-optimizer` informs family price, sort order and night share; `external-provider--flight-api-and-airline` informs the dated price snapshot, currency rule and no fixed-price claim. No invented Persona, no Persona biography as Gherkin actor.

## Visual review

Evidence: `givn/changes/manual-flight-inventory-and-route-comparison/evidence/visual/` with one screenshot per viewport for all three E2E scenarios. Reviewed the weekly schedule mobile view and the comparison mobile view: labels visible, no horizontal overflow, sort links reachable, comparison rows show price, night share and snapshot age. `stopover-staedte-fuer-bangkok-freigeben` remains from the first change and is unaffected.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| Stopover window / mixed currencies | variant |
| Stopover window / missing return | variant |
| Mixed currencies / missing return | variant |
| Weekly no weekday / same airport | variant |
| Segment arrival before departure / negative price | variant |

## Split-or-keep

No scenario exceeded the split threshold.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; components exist; interfaces used; strict proof present.
- Both test levels recorded with zero failures and skips.
- Coverage gaps classified; no dead code; no missing rule test.
- No `@wip`; no implementation detail in specs.
- E2E policy applied; one E2E per action; real browser assertions.
- Arc42 conformance clean; language and model conform.
- Local run command unchanged and previously verified.

REVIEW: PASS
