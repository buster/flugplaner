# Tasks: flight-price-search

## Setup

- [x] **Setup: bestehender Gherkin-Runner und Live-Keys.**
  - `cucumber.js` und `e2e/cucumber.js` setzen `strict: true`; `givn/commands.yaml` verweist auf `node scripts/run-gherkin.mjs non-e2e` und `node e2e/run-e2e.mjs`.
  - `SERPAPI_API_KEY` und `IGNAV_API_KEY` sind in `.env` gesetzt; beide Live-Smoke-Tests lieferten HTTP 200.
  - COMMIT: keine Aenderung am Runner.

## Batch 1: Preise je Leg (`search-flight-prices`)

Owning use case: `givn/specs/search-flight-prices/usecase.md`.

- [x] **Beide Anbieter liefern Preise je Leg**
  - Design constraints: Fixture-Provider, zwei Legs, Angebote von SerpApi und Ignav, Summe der guenstigsten Legs.
  - [x] COMMIT: 472df98 -- Batch: flight-price-search
- [x] **Cache verhindert doppelte Anfrage**
  - Design constraints: identische Suche innerhalb 12 Stunden, Anbieter-Aufruf nur einmal.
  - [x] COMMIT: 472df98 -- Batch: flight-price-search
- [x] **Kontingent blockiert einen Anbieter**
  - Design constraints: SerpApi 0 verfuegbar, Ignav liefert weiter, Hinweis sichtbar.
  - [x] COMMIT: 472df98 -- Batch: flight-price-search
- [x] **Ungueltige Route wird abgelehnt**
  - Design constraints: Route, Datum, Passagiere, Gepaeck und Anbieter validieren.
  - [x] COMMIT: 472df98 -- Batch: flight-price-search
- [x] **Anbieterantworten werden gelesen**
  - Design constraints: injizierte Fetch-Antworten fuer SerpApi und Ignav; Preis und Segmente.
  - [x] COMMIT: IMPLEMENTATION -- Batch: flight-price-search-adapters
- [x] **Preise fuer eine Zwei-Stopp-Route suchen** (E2E)
  - Design constraints: Verbindungssuche, Preisseite, Formular, Ergebnisse je Leg und Gesamtsumme.
  - [x] COMMIT: 472df98 -- Batch: flight-price-search

## Result

- `verify.command`: 5 non-E2E scenarios, 5 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
