# Review: saved-routes-and-external-booking

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer
PERSONAS: external-provider--flight-api-and-airline

## Preflight

- `verify.command`: 6 non-E2E scenarios, 6 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed, 0 failed, 0 skipped.
- Receipt: 8 scenarios at `cea81c54a7456238651c2ceb62e1699f1059390e`, 0 failed, 0 skipped.
- Coverage: both reports produced; merged line rate 70.5 percent.

## Implementation evidence check

0. `@e2e` tag integrity: 1 per feature, 2 total; none removed.
1. Empty step bodies: none in the two new step files or E2E steps.
2. Commit evidence: `70c1f63` contains the saved-route domain, store, organizer, pages, routes, step definitions and E2E helpers.
3. Components: `SavedRouteOrganizer` and `FileSavedRouteStore` exist; the organizer implements both declared interfaces on one aggregate; consumers use the interfaces.
4. Strict proof: unchanged; the route-store fault guard is recorded in the setup task.
5. E2E Then assertions: rendered route heading, 6000 EUR, both stopover cities, and the rendered status `teilweise gebucht (1 von 4)`.
6. Driver: Playwright clicks the comparison form and fills the booking form; no HTTP client asserts a scenario.
7. Exact E2E command: `node e2e/run-e2e.mjs`; no parallel implementation.
8. Inventory: 2 entries, 2 E2E scenarios; favorite/note/discard and completion/reset are variants.
9. Two levels: `non_e2e` and `e2e` separated by tags; both in the receipt.
10. Design match: layout and commands match; the shared E2E fixtures were extracted to `e2e/support/fixtures.js` as a small refactor, behavior unchanged.
11. Interaction coverage: both entries mapped.
12. No findings remain.

## Interaction coverage

| Inventory entry | Matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| `organize-saved-route` / save | present | Routenvergleich-Route als Flugroute speichern | Playwright click `Route speichern` |
| `track-external-booking` / book | present | Erstes Segment als extern gebucht markieren | Playwright fill PNR/platform/amount, click mark button |

## Architecture conformance

`SavedRouteOrganizer` owns the `Flugroute` consistency boundary and implements `SavedRouteEditing` and `BookingTracking`; the design records this deliberate exception because splitting would duplicate the aggregate. `FileSavedRouteStore` is the persistence adapter. `main.ts` wires implementations. No consumer imports an implementation.

## Arc42 implementation conformance

| Chapter | `arc42.md` claim | Design | Tasks | Evidence | Match? |
|---|---|---|---|---|---|
| 01 goals | Yes | Scope | Batches 1-3 | requirements 9-10 | Yes |
| 02 constraints | No | Same stack | — | unchanged | Yes |
| 03 context | Yes | Web interface, route store | Batches 1-3 | routes, `saved-routes.json` | Yes |
| 04 strategy | Yes | Snapshot and derived status | Batches 1-2 | `saved-routes.ts` | Yes |
| 05 building blocks | Yes | Organizer and store | Batches 1-2 | modules | Yes |
| 06 runtime | Yes | Save and booking flows | Batches 1-3 | handlers | Yes |
| 07 deployment | No | Same compose | — | unchanged | Yes |
| 08 crosscutting | Yes | Status and sums | Batch 2 | derived status | Yes |
| 09 decisions | Yes | ADR-0001 amended | Batch 1 | store | Yes |
| 10 quality | Yes | Status/duplicate scenarios | Batches 1-3 | features | Yes |
| 11 risks | Yes | No-price-guarantee row | Batch 2 | route detail | Yes |
| 12 glossary | No | Terms unchanged | — | glossary | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and model

`Flugroute`, `Preis-Snapshot`, `Segment` are used consistently with the glossary. The domain model already names `Flugroute` and its booking relationship; no structural edit was needed.

## Coverage classification

1. **Dead code:** none; every interface member is used by the UI or tests.
2. **Missing test coverage:** none for a specified rule; 8 scenarios cover duplicate, favorite/note, discard confirmation, first booking, completion, reset and negative amount.
3. **Legitimately hard to test:** generic 500/404 pages (fault-only), defensive store-parse branches (covered by the startup fault guard in a separate process), and template-literal line attribution. The rendered route page is asserted by the E2E scenarios and visible in the screenshots.

## E2E coverage

Web UI classification holds. One E2E per normalized action; the route seeding is arrangement. Real rendered assertions.

## Use-case and Persona conformance

Rules and guarantees preserved. `travel-planner--stopover-optimizer` informs the favorite/note and status display; `external-provider--flight-api-and-airline` informs the snapshot-date, separate-ticket and paid-amount transparency. No invented Persona.

## Visual review

Evidence: `givn/changes/saved-routes-and-external-booking/evidence/visual/` with one screenshot per viewport for both E2E scenarios. Reviewed the route detail mobile view: segment blocks stack without horizontal overflow, booking forms are labelled, status and paid/open sums are visible.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| First segment booked / reset last segment | variant |

## Split-or-keep

No scenario exceeded the split threshold.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; components and interfaces conform; strict proof present.
- Both test levels recorded with zero failures and skips.
- Coverage gaps classified; no dead code; no missing rule test.
- No `@wip`; specs stay in domain language.
- E2E policy applied; real browser assertions.
- Arc42, language and model conform.
- Local run unchanged.

REVIEW: PASS
