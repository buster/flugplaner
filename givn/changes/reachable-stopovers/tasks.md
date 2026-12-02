# Tasks: reachable-stopovers

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe-connection.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Erreichbare Stopover-Staedte (`select-halfway-stopovers`)

Owning use case: `givn/specs/select-halfway-stopovers/usecase.md`.

- [x] **Abgeleitete Verbindung macht einen Halbweg-Vorschlag verbunden**
  - Design constraints: BER-JFK direkt, AKL-JFK nur in der Gegenrichtung; Status `verbunden (abgeleitet)`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: reachable-stopovers
- [x] **Erreichbare Stadt ausserhalb des Korridors wird angeboten**
  - Design constraints: BER-DXB und AKL-DXB ergeben DXB im Abschnitt `Erreichbare Stopover-Staedte`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: reachable-stopovers
- [x] **Erreichbare Stadt wird freigegeben**
  - Design constraints: DXB wird ueber die Checkbox im Reiseplan gespeichert.
  - [x] COMMIT: IMPLEMENTATION -- Batch: reachable-stopovers
- [x] **Erreichbare Stopover-Stadt auswaehlen** (E2E)
  - Design constraints: Plan anlegen, Verbindungen anlegen, DXB auswaehlen, speichern, Seite erneut pruefen.
  - [x] COMMIT: IMPLEMENTATION -- Batch: reachable-stopovers

## Result

- `verify.command`: 3 non-E2E scenarios, 3 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
