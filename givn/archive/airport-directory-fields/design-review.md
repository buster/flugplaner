# Design Review: airport-directory-fields

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** stored fields and a read-only search table. No new import logic beyond mapping.
- **Tech choices:** optional fields keep existing files valid; no new dependency.
- **Missing scenarios:** stored fields and directory table; added one component and modified the existing E2E.
- **Testability:** mapping is pure; the directory parse is covered by the import test; the table by E2E.
- **Two-test-level runner:** unchanged; the modified E2E keeps the existing interaction.
- **E2E fidelity:** browser table assertion.
- **Interaction coverage:** existing import entry only.
- **Risk:** external links can rot; no link checking.
- **Use case and Persona:** operator/planner; no new actor.
- **Decision ledger:** no open D; no Ise rebuild; no ADR.
- **Visual contract:** directory table stacks at mobile width.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
