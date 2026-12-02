# Review: airport-connections

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 4 non-E2E scenarios, 4 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 5 scenarios at `f89687867d91a1177c47abcf691698223e227132`, 0 failed, 0 skipped.
- Coverage: both reports produced; merged line rate 43.56 percent for this small delta.

## Implementation evidence check

0. `@e2e` integrity: 1 new E2E, no existing tag removed.
1. Empty step bodies: none in the new step files.
2. Commit evidence: `809413a` contains the connection domain, service, store extension, page, routes and step definitions.
3. Components: `AirportConnectionService` exists; consumers use `AirportConnectionEditing`; `StopoverSelector` reads connections through the store interface.
4. Strict proof: unchanged; the inventory store already has a startup fault guard.
5. E2E Then assertions: rendered connection rows for Berlin-Doha and Doha-Bangkok.
6. Driver: Playwright fills the textarea and submits; no HTTP client.
7. Exact command: `node e2e/run-e2e.mjs`; one E2E in the delta.
8. Inventory: one new entry for the import action; no extra E2E.
9. Two levels: non-E2E and E2E recorded.
10. Design match: parser, service, page and status sources match `design.md`.
11. Interaction coverage: the new entry maps to the new E2E.
12. No findings remain.

## Interaction coverage

| Inventory entry | Matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| maintain-airport-connections / import list | present | Flugverbindungen als Liste eingeben | Playwright fill textarea, submit, read rows |

## Architecture conformance

The new aggregate lives behind `AirportConnectionEditing`; `FileFlightInventoryStore` extends its document with an optional `connections` array. `StopoverSelector` reads all three sources through the existing store interface. No consumer imports an implementation.

## Arc42 implementation conformance

| Chapter | Claim | Design | Tasks | Evidence | Match? |
|---|---|---|---|---|---|
| 01 goals | Yes | Scope | Batch 1 | requirement 13 | Yes |
| 03 context | Yes | Connections screen | Batch 1 | route | Yes |
| 04 strategy | Yes | Parser and three sources | Batch 1 | service | Yes |
| 05 building blocks | Yes | Service | Batch 1 | code | Yes |
| 06 runtime | Yes | Import flow | Batch 1 | route | Yes |
| 08 crosscutting | Yes | Identity and errors | Batch 1 | parser | Yes |
| 10 quality | Yes | Import/status scenarios | Batch 1 | features | Yes |
| 11 risks | Yes | Manual snapshot | Batch 1 | chapter row | Yes |
| 12 glossary | Yes | New term | Batch 1 | glossary | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and model

`Flugverbindung` is defined in `docs/glossary.md` and distinguished from `Flugsegment` and `Wochenflugplan`. Code, UI and specs use the term consistently. The domain model already names the inventory relationship; the new record is an inventory entry, not a new bounded context.

## Coverage classification

1. **Dead code:** none; import, archive and status paths are exercised.
2. **Missing test coverage:** none for the new rules; import, partial failure, duplicate and archived status are covered.
3. **Legitimately hard to test:** the 43.56 percent is the delta scope (5 scenarios) against the whole codebase, not an untested changed line. Generic 500/404 pages and template attribution remain from earlier changes.

## E2E coverage

Web UI classification holds. One E2E for the import action; archive is a management variant without a separate interaction entry.

## Use-case and Persona conformance

`maintain-airport-connections` preserves the planner goal. `select-halfway-stopovers` R8 now names three active sources. The planner persona gets the simple list they asked for; no invented Persona.

## Visual review

Evidence: `givn/changes/airport-connections/evidence/visual/flugverbindungen-als-liste-eingeben/` with mobile and desktop screenshots. The mobile view shows the list, archive controls and textarea without horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

| Finding pair | Decision |
|---|---|
| Segment-based stopover status / connection-based stopover status | variant (same rule, distinct data source; removing one loses source-specific failure detection) |

## Split-or-keep

No scenario exceeded the split threshold.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- New aggregate and three-source status tested.
- Coverage gap is the delta scope, not an untested changed line.
- No `@wip`; spec stays in domain language.
- Arc42, glossary and model conform.
- Local run unchanged.

REVIEW: PASS
