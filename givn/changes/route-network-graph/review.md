# Review: route-network-graph

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: operator--self-hoster
PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 3 non-E2E scenarios, 3 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 4 scenarios at `767eb41aedf89b52bb8662e3a644fb740ebcf33e`, 0 failed, 0 skipped.
- Coverage: both reports produced; merged line rate 39.58 percent for this delta.

## Implementation evidence check

0. `@e2e` integrity: one new E2E.
1. Empty step bodies: none in the new step files.
2. Commit evidence: `3cd09ce` contains the adapter, connection metadata, quota consumption, network page and step definitions.
3. Components: `RouteNetworkImporter` exists and uses `ExternalRequestBudget` (`FlightSearchService.consume`) and the connection store.
4. Strict proof: unchanged.
5. E2E Then assertions: rendered DOH/BKK rows with airline, daily flights and season.
6. Driver: Playwright fills the network form, clicks import and reads rows.
7. Exact command: `node e2e/run-e2e.mjs`.
8. Inventory: one new import entry.
9. Two levels: non-E2E and E2E recorded.
10. Design match: AeroDataBox endpoint, fixture seam, upsert fields and quota match `design.md`. The response schema was read from the official OpenAPI (`DailyRouteStatRecordContract`: `destination`, `averageDailyFlights`, `operators`).
11. Interaction coverage: the import entry maps to the E2E.
12. No findings remain. During implementation the E2E initially failed because the German date was filled into a `type=date` field; converted to ISO in the step. The component scenario also now converts.

## Architecture conformance

The adapter owns the external call and parsing; the importer upserts through the connection store; the quota is shared with search. The web adapter renders the form and report. No consumer bypasses the store.

## Arc42 conformance

| Chapter | Claim | Design | Tasks | Evidence | Match? |
|---|---|---|---|---|---|
| 01 goals | Yes | Scope | Batch 1 | requirement 16 | Yes |
| 02 constraints | Yes | Key/quota rules | Batch 1 | importer | Yes |
| 03 context | Yes | AeroDataBox/page | Batch 1 | routes | Yes |
| 04 strategy | Yes | Import/upsert | Batch 1 | importer | Yes |
| 05 building blocks | Yes | Importer | Batch 1 | code | Yes |
| 06 runtime | Yes | Import flow | Batch 1 | handler | Yes |
| 08 crosscutting | Yes | Metadata/season | Batch 1 | fields | Yes |
| 10 quality | Yes | Import scenarios | Batch 1 | features | Yes |
| 11 risks | Yes | Coverage/free tier | Batch 1 | chapter row | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and model

`Flugverbindung` remains the aggregate; source, season and frequency are attributes. No new term.

## Coverage classification

1. **Dead code:** none; adapter, upsert, quota and page are exercised.
2. **Missing test coverage:** none for the new rules; update, key, quota and E2E import are covered.
3. **Legitimately hard to test:** the live AeroDataBox call is replaced by the fixture; the fixture seam bypasses HTTP but not parsing/upsert. Template attribution and generic error pages remain from earlier changes.

## E2E coverage

Web UI classification holds. One E2E for the import action.

## Use-case and Persona conformance

The operator imports; the planner sees network data. No invented Persona.

## Visual review

Evidence: `givn/changes/route-network-graph/evidence/visual/streckennetz-fuer-berlin-importieren/` with mobile and desktop final states. The mobile view shows the report, inputs and DOH/BKK rows with airline, daily flights, season, source and last-seen date; no horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| Missing key / exhausted quota | variant (same blocked outcome, distinct precondition and failure cause) |

## Split-or-keep

No scenario exceeded the split threshold.

## README impact

README-IMPACT: updated - Usage, Configuration

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- Adapter and upsert tested; key/quota guards tested; no live key required for tests.
- Coverage gap is the delta scope.
- No `@wip`; specs in domain language.
- Arc42 and glossary conform.

REVIEW: PASS
