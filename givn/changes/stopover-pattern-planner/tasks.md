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
  - [x] COMMIT: 56d9f4e -- Batch: stopover-calculation

- [x] **Zu enges Aufenthaltsfenster ergibt keine Kandidaten**
  - Design constraints: Fenster 3 bis 4 Tage filtert den 2-Tage-Kandidaten aus und meldet den Grund.
  - [x] COMMIT: 56d9f4e -- Batch: stopover-calculation

## Batch 2: Web-Oberflaeche (`plan-stopover-patterns`)

- [x] **Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen** (E2E)
  - Design constraints: Formular auf `/stopover-patterns`, Muster per Wochenmuster-Import anlegen, Kandidat in der Tabelle.
  - [x] COMMIT: f096dd6 -- Batch: stopover-ui

## Batch 3: Randfaelle und Eingabepruefung (`plan-stopover-patterns`)

- [x] **Fehlende Muster nennen den Grund**
  - Design constraints: leere Musterliste liefert `Keine Wochenmuster fuer Start, Drehkreuz und Ziel`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-edge-cases

- [x] **Doppelte Datumspaare werden zusammengefasst**
  - Design constraints: zwei Muster mit demselben Datumspaar ergeben genau einen Kandidaten.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-edge-cases

- [x] **Ungueltige Eingaben werden abgelehnt**
  - Design constraints: Domain-Validierung fuer Startdatum, Wochen und Aufenthaltstage; HTTP 422 mit Hinweis.
  - [x] COMMIT: IMPLEMENTATION -- Batch: stopover-edge-cases

## Result

- `verify.command`: 5 non-E2E scenarios, 5 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
