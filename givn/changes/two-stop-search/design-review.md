# Design Review: two-stop-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** one additional stop level in the existing search.
- **Tech choices:** extend the domain result with `twoStop`, reuse leg detail rendering.
- **Missing scenarios:** two-stop hit, max-1 exclusion, empty max-2. Added.
- **Testability:** component/page scenarios with synthetic connections.
- **Two-test-level runner:** unchanged; no new E2E action.
- **E2E fidelity:** the existing search E2E remains; max 2 is a regular variant.
- **Interaction coverage:** same search action, no new inventory entry.
- **Risk:** combinatorial growth; capped at 100.
- **Use case and Persona:** travel planner.
- **Decision ledger:** D1 answered; no Ise rebuild; no ADR.
- **Visual contract:** two-stop table; manual evidence.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
