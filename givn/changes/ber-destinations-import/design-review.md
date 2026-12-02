# Design Review: ber-destinations-import

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** fixed BER page, BER-origin connections only. No reverse, no schedule.
- **Tech choices:** pure HTML parser, upsert into the existing connection store, optional duration.
- **Missing scenarios:** multiple codes, unknown target, import success. Added three.
- **Testability:** parser pure; local HTML fixture; E2E via env override.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser click and rendered rows.
- **Interaction coverage:** one new entry.
- **Risk:** page structure changes; parser reports errors and preserves the bestand.
- **Use case and Persona:** operator triggers; planner uses the list.
- **Decision ledger:** no open D; no Ise rebuild; no ADR.
- **Visual contract:** connections screen; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
