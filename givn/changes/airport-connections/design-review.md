# Design Review: airport-connections

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

## Branches

- **Scope:** one new lightweight aggregate and one extra source for the existing status. No price, date, or booking.
- **Tech choices:** extend the existing `flight-inventory.json` document with an optional `connections` array; existing files load with `[]`. No new store.
- **Missing scenarios:** import success, partial invalid input, duplicates, archived status, and connection-based stopover status. Bulk parse errors are per line.
- **Testability:** parser is pure; the service reports counts; the stopover status is asserted in a component scenario and the import in E2E.
- **Two-test-level runner:** unchanged; new step files permanent.
- **E2E fidelity:** Web UI; Playwright fills the textarea and reads the list.
- **Interaction coverage:** one new entry, one matrix row, one E2E.
- **Risk:** the list is a manual snapshot, not a live route database; recorded in chapter 11.
- **Use case and Persona:** planner persona; no invented actor.
- **Decision ledger:** no open D; no Ise rebuild; ADR-0001 covers the document extension.
- **Component interfaces:** one new `AirportConnectionEditing`, one Component.
- **Visual contract:** connections screen; stopover screen unchanged visually.
- **Arc42:** assessment complete; glossary term added.

DESIGN-REVIEW: PASS
