# Design Review: connection-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** read-only search over active direct connections; no prices, dates or booking.
- **Tech choices:** pure domain function, GET form, server-rendered tables.
- **Missing scenarios:** direct, derived direct, one-stop, max 0, empty, invalid. Added.
- **Testability:** synthetic connections for components; E2E seeds through the real connections form.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser form and rendered result row.
- **Interaction coverage:** one normalized search action.
- **Risk:** derived reverse direction is an assumption; shown in the UI and recorded.
- **Use case and Persona:** travel planner.
- **Decision ledger:** D1 answered; no Ise rebuild; no ADR.
- **Visual contract:** new screen, mobile and desktop evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
