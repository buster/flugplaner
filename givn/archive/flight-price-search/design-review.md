# Design Review: flight-price-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** per-leg one-way price search with two providers; no booking or through-ticket.
- **Tech choices:** provider interface, REST adapters, file state for quota/cache, HTTP price page.
- **Missing scenarios:** both providers, cache, quota, invalid route and E2E. Added.
- **Testability:** fixture providers for service/E2E; injectable fetch for adapter parsing.
- **Two-test-level runner:** unchanged.
- **E2E fidelity:** browser connection search, price form and rendered results.
- **Interaction coverage:** one new price-search action.
- **Risk:** API cost, rate limits, changing response shapes and no through-ticket.
- **Use case and Persona:** travel planner.
- **Decision ledger:** D1/D2 answered; separate-leg phase 1; no new ADR.
- **Visual contract:** price page and tables; evidence from E2E.
- **Arc42:** assessment complete.

DESIGN-REVIEW: PASS
