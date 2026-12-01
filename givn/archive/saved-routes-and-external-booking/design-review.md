# Design Review: saved-routes-and-external-booking

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** exactly UC-08 and UC-09. No payment, no ticket issuance.
- **Tech choices:** one organizer implementing two interfaces because both change the same route aggregate; recorded in the design as the deliberate exception to the one-interface rule.
- **Missing scenarios:** added duplicate-route, favorite+note, discard confirmation, booking completion, reset and negative-amount scenarios. Every rule has a scenario.
- **Testability:** strict mode unchanged; Then asserts status text, counts and sums.
- **Two-test-level runner:** unchanged; new step files are permanent.
- **E2E fidelity:** Web UI; Playwright clicks the comparison row and the booking form. One E2E per action.
- **Interaction coverage:** 2 entries, 2 matrix rows, 2 E2E scenarios.
- **Risk:** the booking E2E seeds a route through comparison; mitigated by shared fixtures and a fresh server per scenario.
- **Use case and Persona:** actors stay `Urlaubsplaner`; Personas inform snapshot age and external-booking transparency.
- **Decision ledger:** no open D; Ise none; ADR amended.
- **Component interfaces:** organizer implements `SavedRouteEditing` and `BookingTracking` on one aggregate; persistence split into `SavedRouteStore`.
- **Visual contract:** route detail and saved-route list; tables stack at mobile width.
- **Arc42:** full assessment; affected chapters updated.

DESIGN-REVIEW: PASS
