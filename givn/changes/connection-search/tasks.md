# Tasks: connection-search

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe-connection.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Verbindungssuche (`search-connections`)

Owning use case: `givn/specs/search-connections/usecase.md`.

- [x] **Direktverbindung wird gefunden**
  - Design constraints: aktive Strecke Start -> Ziel, Direkttreffer.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search
- [x] **Abgeleitete Gegenrichtung wird gekennzeichnet**
  - Design constraints: nur Ziel -> Start gespeichert, Anzeige als `abgeleitet`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search
- [x] **Ohne Stopps erscheinen keine Ein-Stopp-Verbindungen**
  - Design constraints: maxStops 0 schliesst Ein-Stopp-Kandidaten aus.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search
- [x] **Ohne Treffer nennt die Anwendung den Grund**
  - Design constraints: leere Verbindungsliste liefert den Hinweis.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search
- [x] **Ungueltige Eingaben werden abgelehnt**
  - Design constraints: gleicher Start/Ziel, ungueltige Stoppzahl und unbekannter Flughafen ergeben HTTP 422.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search
- [x] **Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen** (E2E)
  - Design constraints: Verbindungen im UI anlegen, Suchformular ausfuellen, DXB-Zeile mit `abgeleitet` lesen.
  - [x] COMMIT: IMPLEMENTATION -- Batch: connection-search

## Result

- `verify.command`: 5 non-E2E scenarios, 5 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
