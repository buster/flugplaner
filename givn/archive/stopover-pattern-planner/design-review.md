# Design Review: stopover-pattern-planner

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** read-only calculation on weekly patterns. No prices/booking.
- **Tech choices:** pure domain function, local date arithmetic.
- **Missing scenarios:** candidate and too-narrow window. Added.
- **Testability:** synthetic schedules; E2E seeds via fixture import.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser form and rendered table.
- **Interaction coverage:** one new entry.
- **Risk:** timezone approximation; recorded.
- **Use case and Persona:** planner.
- **Decision ledger:** no open D; no Ise rebuild; no ADR.
- **Visual contract:** table; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
