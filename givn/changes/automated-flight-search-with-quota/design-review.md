# Design Review: automated-flight-search-with-quota

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** exactly UC-06 and UC-05. No real HTTP vendor integration.
- **Tech choices:** `FlightSearchService` owns quota and search on one state document; the provider is a separate Component interface with a deterministic twin. ADR-0002 records the boundary.
- **Missing scenarios:** added negative quota, exhausted quota, provider failure preserving segments, weekly filter and external snapshot provenance. Every rule has a scenario.
- **Testability:** strict mode unchanged; Then asserts counts, status and provenance.
- **Two-test-level runner:** unchanged; new step files permanent.
- **E2E fidelity:** Web UI; Playwright sets the quota and runs a search. One E2E per action.
- **Interaction coverage:** 2 entries, 2 rows, 2 E2E scenarios.
- **Risk:** the twin is not a network service; the design names it explicitly and the review records that no live third party exists. A real provider will need its own change and twin service.
- **Use case and Persona:** operator persona for quota, planner for search, external-provider persona for provenance and failure transparency.
- **Decision ledger:** no open D; Ise none; ADR-0002 new.
- **Component interfaces:** four interfaces, one implementing Component each.
- **Visual contract:** quota and search screens; tables stack.
- **Arc42:** full assessment; affected chapters updated.

DESIGN-REVIEW: PASS
