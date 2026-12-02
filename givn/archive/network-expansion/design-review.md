# Design Review: network-expansion

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** two entry points into the existing network import; no new source.
- **Tech choices:** POST forms to the existing importer, `returnTo` link, fixture directory for E2E.
- **Missing scenarios:** search entry and per-row expansion. Added.
- **Testability:** HTTP page tests for the controls; E2E with CHC/SYD fixtures.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser search, import buttons and rendered destination rows.
- **Interaction coverage:** two new normalized import actions.
- **Risk:** each click costs one request; cache and hint limit the cost.
- **Use case and Persona:** operator and travel planner.
- **Decision ledger:** D1 and D2 answered; no Ise rebuild; no ADR.
- **Visual contract:** expand card and action column; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
