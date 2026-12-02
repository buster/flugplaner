# Tasks: two-stop-search

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe-connection.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Zwei Stopps suchen (`search-connections`)

Owning use case: `givn/specs/search-connections/usecase.md`.

- [x] **Zwei Stopps ergeben eine Verbindung**
  - Design constraints: BER-AMS, AMS-SIN, SIN-CHC; zweiStopp-Kandidat AMS/SIN auf der Seite.
  - [x] COMMIT: IMPLEMENTATION -- Batch: two-stop-search
- [x] **Maximal ein Stopp zeigt keine Zwei-Stopp-Verbindung**
  - Design constraints: maxStops 1 schliesst die Zwei-Stopp-Tabelle aus.
  - [x] COMMIT: IMPLEMENTATION -- Batch: two-stop-search
- [x] **Ohne Treffer mit zwei Stopps nennt die Anwendung den Grund**
  - Design constraints: leere Verbindungsliste, Meldung fuer max 2.
  - [x] COMMIT: IMPLEMENTATION -- Batch: two-stop-search

## Result

- `verify.command`: 3 non-E2E scenarios, 3 passed.
- `verify.e2e_command`: 0 neue E2E-Szenarien; die bestehende E2E-Suite bleibt gruen.
