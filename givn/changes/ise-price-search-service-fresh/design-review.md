# Design Review: ise-price-search-service-fresh

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** single-component rebuild of `PriceSearchService`; no behavior change.
- **Tech choices:** same TypeScript/Node stack, same providers and state store; source replaced only behind the existing interface.
- **Missing scenarios:** none; the permanent 9 component scenarios and the retained E2E scenario are the acceptance.
- **Testability:** component and E2E commands target the permanent corpus; the `.givn-skip` removes only a delta spec, not the retained corpus.
- **Two-test-level runner:** unchanged and strict.
- **E2E fidelity:** existing browser scenario remains the interaction proof.
- **Interaction coverage:** unchanged; no new user action.
- **Risk:** a working-tree rebuild cannot prove clean-room sufficiency; the fresh context reduces prior-implementation bias but does not remove the history from the checkout.
- **Use case and Persona:** `search-flight-prices`; travel planner sees no change.
- **Decision ledger:** `Decides D1` records `component`, `working-tree`, `adopt`, `fresh context`, consumers, persisted state and boundary.
- **Visual contract:** no visible change; existing screenshots remain valid.
- **Arc42:** all chapters unaffected; the component boundary and durable docs stay valid.

## ISE sequence check

- The ISE guidance now requires a fresh subagent rebuild; `givn/ise.yaml` records `fresh_subagent: true` in the base.
- Base commit contains the proposal, design, design review, arc42 assessment, tasks and `.givn-skip` with `specs`.
- Clean path: `src/app/price-search-service.ts` only.
- The fresh subagent receives only the change id, the Specification paths, the test commands and the reference to `givn instructions ise`; it receives no deleted code, diff or conversation history.
- Both levels run after the rebuild: full `givn/specs` component corpus and the retained E2E package.
- `givn ise check --since <base>` confirms the specification and E2E package stayed frozen.
- Outcome is `adopt` only when both levels are green.

DESIGN-REVIEW: PASS
