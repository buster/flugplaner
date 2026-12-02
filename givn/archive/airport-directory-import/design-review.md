# Design Review: airport-directory-import

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** UI-triggered import, server-side search, form-field migration, existing fallback.
- **Tech choices:** fixed OurAirports CSV, local-file seam for tests, atomic write, in-memory reload. No new dependency; CSV parser is small and tested.
- **Missing scenarios:** filter, hub preservation, search resolution, import failure. Added the three feature scenarios and existing form E2E updates.
- **Testability:** importer accepts a local CSV path; parser and merge are pure; search is a pure directory method; E2E uses a fixture and no network.
- **Two-test-level runner:** unchanged; new step files permanent.
- **E2E fidelity:** browser import and search; no HTTP client substituting for the UI.
- **Interaction coverage:** one new import entry, one E2E; search is read-only and asserted inside that scenario.
- **Risk:** external CSV availability and stale data; import failure preserves the bestand.
- **Use case and Persona:** operator triggers import, planner benefits from searchable fields.
- **Decision ledger:** no open D; no Ise rebuild; no new ADR.
- **Component interfaces:** importer and directory are named; forms use the server endpoint.
- **Visual contract:** airport directory screen and search result list; evidence from the E2E.
- **Arc42:** assessment complete; chapter 2 records the narrowed JS constraint.

DESIGN-REVIEW: PASS
