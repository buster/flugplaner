# Review: weekly-flight-patterns

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: operator--self-hoster
PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 3 non-E2E scenarios, 3 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 4 scenarios at `32844407279590dd12bf73f47f4b165d0929e509`, 0 failed, 0 skipped.
- Coverage: both reports produced; merged line rate 40.71 percent for this delta.

## Implementation evidence check

0. `@e2e` integrity: one new E2E.
1. Empty step bodies: none in the new step files.
2. Commit evidence: `bdd57f0` contains the FIDS provider, importer, weekly fields, page import form and step definitions.
3. Components: `WeeklyPatternImporter`, `AeroDataBoxFidsProvider` and `FixtureFidsProvider` exist; the importer uses `ExternalRequestBudget.consume(14)`.
4. Strict proof: unchanged.
5. E2E Then assertions: rendered row `AKL-DOH`, `Dienstag`, `18:00`.
6. Driver: Playwright fills the weekly import form and reads the row.
7. Exact command: `node e2e/run-e2e.mjs`.
8. Inventory: one new import entry.
9. Two levels: non-E2E and E2E recorded.
10. Design match: 14 windows, grouping, cache and quota match `design.md`.
11. Interaction coverage: import entry mapped.
12. No findings remain.

## Architecture conformance

FIDS is behind `FidsProvider`; the importer groups and upserts into the existing `Wochenflugplan` store. The web adapter renders the form and report. No consumer bypasses the store.

## Arc42 conformance

| Chapter | Claim | Design | Tasks | Evidence | Match? |
|---|---|---|---|---|---|
| 01 goals | Yes | Scope | Batch 1 | requirement 17 | Yes |
| 02 constraints | Yes | 14 calls/12h | Batch 1 | importer | Yes |
| 03 context | Yes | FIDS source | Batch 1 | provider | Yes |
| 04 strategy | Yes | Grouping/upsert | Batch 1 | importer | Yes |
| 05 building blocks | Yes | Importer | Batch 1 | code | Yes |
| 06 runtime | Yes | Import flow | Batch 1 | handler | Yes |
| 08 crosscutting | Yes | Weekday/time parsing | Batch 1 | code | Yes |
| 10 quality | Yes | 14/cache/quota | Batch 1 | features | Yes |
| 11 risks | Yes | Availability/cost | Batch 1 | chapter | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and model

`Wochenflugplan` is unchanged as the aggregate; source, weekStart, season and lastSeen are attributes. No new term.

## Coverage classification

1. **Dead code:** none; provider, grouping, cache and page are exercised.
2. **Missing test coverage:** none for the new rules; 14 calls, grouping, cache and quota are covered.
3. **Legitimately hard to test:** the live FIDS HTTP path is replaced by the fixture; the fixture filters by window and exercises grouping. Template attribution and generic error pages remain from earlier changes.

## E2E coverage

Web UI classification holds. One E2E for the import action.

## Use-case and Persona conformance

The operator imports; the planner sees weekdays. No invented Persona.

## Visual review

Evidence: `givn/changes/weekly-flight-patterns/evidence/visual/wochenmuster-fuer-auckland-importieren/` with mobile and desktop final states. The mobile view shows the import form and the `AKL-DOH` pattern with `Dienstag, Freitag`, `18:00 bis 23:55`, 955 minutes and last-seen date; no horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| Route-network missing key / weekly quota 13 | variant (different source and call budget) |
| Route-network exhausted quota / weekly quota 13 | variant (1 vs 14 required calls) |
| Route-network cache / weekly cache | variant (different cache key: season vs week) |

## Split-or-keep

No scenario exceeded the split threshold.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- 14 windows, grouping, cache and quota tested.
- Coverage gap is the delta scope.
- No `@wip`; specs in domain language.
- Arc42 conform.

REVIEW: PASS
