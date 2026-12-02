# Tasks: network-expansion

## Setup

- [x] **Setup: bestehender Gherkin-Runner.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - Strict-Probe: `GIVN_FEATURES=/tmp/opencode/strict-probe-connection.feature GIVN_RESULT_FILE=/tmp/opencode/strict-probe-connection.json node scripts/run-gherkin.mjs non-e2e` endet mit Exit 1 auf einem nicht definierten Schritt.
  - COMMIT: keine Aenderung (Runner aus vorherigen Changes).

## Batch 1: Netzwerk erkunden (`import-route-network`)

Owning use case: `givn/specs/import-route-network/usecase.md`.

- [x] **Netzwerk aus der Verbindungssuche laden** (E2E)
  - Design constraints: BER-CHC ohne Treffer, CHC importieren, Direktziele inklusive Sydney anzeigen.
  - [x] COMMIT: ccbb3c4 -- Batch: network-expansion
- [x] **Netzwerk von einem Direktziel aus erweitern** (E2E)
  - Design constraints: CHC importieren, SYD-Zeile laden, Ziele ab SYD inklusive Melbourne anzeigen.
  - [x] COMMIT: ccbb3c4 -- Batch: network-expansion
- [x] **Verbindungssuche bietet Netzwerk-Knoepfe bei fehlenden Treffern**
  - Design constraints: Kein Treffer, `Netzwerk erweitern` und CHC-Knopf sichtbar.
  - [x] COMMIT: ccbb3c4 -- Batch: network-expansion
- [x] **Netzwerkseite bietet Ladeknopf je Direktziel**
  - Design constraints: BER-DOH-Verbindung, Doha-Zeile mit `Netzwerk laden`.
  - [x] COMMIT: ccbb3c4 -- Batch: network-expansion
- [x] **Externer Ruecklink wird nicht uebernommen**
  - Design constraints: `returnTo` nur lokale Pfade; externe URL wird nicht verlinkt.
  - [x] COMMIT: IMPLEMENTATION -- Batch: network-expansion-guard

## Result

- `verify.command`: 3 non-E2E scenarios, 3 passed.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed.
