# Design Review: stopover-connection-status

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** one display rule on the existing stopover selection. No new filter, no new query cost.
- **Tech choices:** reuse `FlightInventoryStore`; the selector already reads `TravelPlanStore` and `HubDirectory`.
- **Missing scenarios:** one component scenario covers connected and unconnected in one view; the existing E2E is modified to assert the status on the empty inventory.
- **Testability:** `connected` is a boolean on the view; the Then asserts the rendered text and the fallback table uses the same field.
- **Two-test-level runner:** unchanged; the modified E2E keeps the existing interaction entry.
- **E2E fidelity:** browser assertion on the rendered status cell.
- **Interaction coverage:** the existing entry remains the only one; no extra action.
- **Risk:** the status can be stale because the inventory is manual or search-derived; recorded in chapter 11.
- **Use case and Persona:** `Urlaubsplaner` remains the actor; the planner persona wants a realistic list.
- **Decision ledger:** no open D; no Ise rebuild.
- **Visual contract:** stopover screen changed; screenshots from the modified E2E.
- **Arc42:** assessment complete; affected chapters updated.
- **Language and model:** no new terms; `Flugsegment` and `Stopover` already in the glossary.
- **Interface classification:** Web UI holds.

DESIGN-REVIEW: PASS
