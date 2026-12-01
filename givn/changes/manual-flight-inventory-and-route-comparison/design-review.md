# Design Review: manual-flight-inventory-and-route-comparison

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** exactly UC-03, UC-04 and UC-07 from the seed. No booking, no automated search. Done is unambiguous: 3 capabilities, 16 scenarios.
- **Tech choices:** reuses the verified stack; no new dependency. Comparison is pure domain logic and is testable without a browser.
- **Missing scenarios:** read the use cases against the features. Findings fixed: added the archived-weekly-schedule scenario, the note-preserving price update, the archived-segment comparison exclusion, the distinct-return exclusion, the stopover-window exclusion, the time-connectivity exclusion and the missing-return reason. All are rule-level outcomes.
- **Testability:** strict mode unchanged; every Then asserts a concrete price, message, list membership or sort order. Single-scenario commands unchanged.
- **Two-test-level runner:** both commands execute the delta and the retained corpus. The new capability step files are permanent from the start.
- **E2E fidelity:** Web UI; Playwright drives the forms and sort links. One E2E per normalized action; archive and price update are variants.
- **Interaction coverage:** 3 inventory entries, 3 matrix rows, 3 E2E scenarios.
- **Risk:** the comparison E2E seeds eight segments through the UI; mitigated by helper functions and one fresh server per scenario. Verified passing.
- **Use case and Persona:** actors stay `Urlaubsplaner`; confirmed Personas inform family price, night share and dated price snapshot. No invented Persona.
- **Decision ledger:** no open D. No Ise rebuild.
- **Component interfaces:** three new interfaces, one implementing Component each. `RouteComparer` consumes the existing `TravelPlanStore` and the new `FlightInventoryStore`.
- **Decision timing:** no foundational question left to usage.
- **Visual contract:** same design system; new screens stack tables at mobile width; three E2E screenshots per viewport.
- **Deferrals:** none.
- **ADR:** ADR-0001 amended, not duplicated.
- **Arc42:** full 12-row assessment with reasons; affected chapters updated.
- **Language and model:** terms are already in the glossary; the domain model already contained the three aggregates and needs no structural edit.
- **Interface classification:** browser-rendered HTML, so Web UI holds.

## Design updates applied

- Added the empty-reason priority list to the design and use case.
- Documented that archive is submitted through the edit form, keeping one normalized action per capability.
- Recorded the night-flight derivation (duration >= 360 and departure hour >= 19 or < 6).

DESIGN-REVIEW: PASS
