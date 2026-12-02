# Design Review: connected-stopover-list

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** page-level filter on the existing stopover selection.
- **Tech choices:** keep the full view model, filter in the page, reuse status labels.
- **Missing scenarios:** hidden unconnected proposal and modified E2E flows. Added.
- **Testability:** non-E2E HTTP page test for the filter; E2E connects the halfway proposals before asserting.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser plan and connection forms; rendered stopover page.
- **Interaction coverage:** same two existing actions, updated E2E data.
- **Risk:** a real route missing from the inventory is hidden; manual input remains.
- **Use case and Persona:** travel planner.
- **Decision ledger:** D1 answered; no Ise rebuild; no ADR.
- **Visual contract:** shorter table with hidden-count hint; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
