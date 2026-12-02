# Tasks: stopover-pattern-planner

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Berechnung und Fenster (`plan-stopover-patterns`)

Owning use case: `givn/specs/plan-stopover-patterns/usecase.md`.

- [x] **Zwei Muster ergeben einen Kandidaten**
  - Design constraints: neuer Abflug ab Startdatum, Ankunft am Drehkreuz, naechster Weiterflug, Aufenthaltstage als Kalenderdifferenz.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-calculation

- [x] **Zu enges Aufenthaltsfenster ergibt keine Kandidaten**
  - Design constraints: Fenster 3 bis 4 Tage filtert den 2-Tage-Kandidaten aus und meldet den Grund.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-calculation

## Batch 2: Web-Oberflaeche (`plan-stopover-patterns`)

- [x] **Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen** (E2E)
  - Design constraints: Formular auf `/stopover-patterns`, Muster per Wochenmuster-Import anlegen, Kandidat in der Tabelle.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-ui

## Result

- `verify.command`: 2 non-E2E scenarios, 2 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
