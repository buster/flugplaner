# Design Review: reachable-stopovers

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** extends the existing stopover screen; no new screen or external source.
- **Tech choices:** reuse `searchConnections`, keep the existing save action.
- **Missing scenarios:** derived halfway proposal, reachable city view, reachable city save, E2E selection. Added.
- **Testability:** synthetic connections in components; E2E through the real plan and connection forms.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser creation, connection seeding and stopover selection.
- **Interaction coverage:** one new normalized action for selecting a reachable stopover.
- **Risk:** derived direction is an assumption; shown and recorded.
- **Use case and Persona:** travel planner.
- **Decision ledger:** D1 and D2 answered; no Ise rebuild; no ADR.
- **Visual contract:** reachable section above halfway proposals; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
