# Tasks: stopover-connection-status

## Setup

- [x] **Setup: no new runner or store.**
  - Reuses the existing Gherkin runners and the `FlightInventoryStore`; no migration.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-connection-status

## Batch 1: Verbindungsstatus (`select-halfway-stopovers`)

Owning use case: `givn/specs/select-halfway-stopovers/usecase.md`.

- [x] **Verbindungsstatus je Stopover-Vorschlag anzeigen**
  - Design constraints: `StopoverSelector.view` loads active segments and sets `connected` per proposal; Doha with BER-DOH and DOH-BKK is connected, Dubai is not.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-connection-status

- [x] **Halbweg-Stopovers fuer einen Zielkandidaten anzeigen** (modified E2E)
  - Design constraints: the rendered status cell shows `keine Verbindung im Bestand` for Doha when the inventory is empty; existing percentage assertions unchanged.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-connection-status

## Result

- `verify.command`: 1 non-E2E scenario, 1 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
