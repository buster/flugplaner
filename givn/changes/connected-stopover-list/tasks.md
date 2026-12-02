# Tasks: connected-stopover-list

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe-connection.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Nur verbundene Halbweg-Vorschlaege (`select-halfway-stopovers`)

Owning use case: `givn/specs/select-halfway-stopovers/usecase.md`.

- [x] **Halbweg-Stopovers fuer einen Zielkandidaten anzeigen** (E2E, geaendert)
  - Design constraints: Doha/Dubai mit Verbindungen anlegen, verbundene Vorschlaege anzeigen, Nairobi ausblenden, Hinweis nennen.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connected-stopover-list
- [x] **Stopover-Staedte fuer Bangkok freigeben** (E2E, geaendert)
  - Design constraints: Verbindungen anlegen, Doha/Dubai auswaehlen und speichern.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connected-stopover-list
- [x] **Nicht verbundene Halbweg-Vorschlaege werden nicht angeboten**
  - Design constraints: Seite zeigt JFK, nicht Nairobi, und den Hinweis auf ausgeblendete Vorschlaege.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connected-stopover-list

## Result

- `verify.command`: 1 non-E2E scenario, 1 passed.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed.
