# Tasks: automated-flight-search-with-quota

One shared revision records the implementation slice.

## Setup

- [x] **Setup: search-state store and fault guard.**
  - Runners unchanged. New step files are permanent.
  - Fault guard: a truncated `search-state.json` makes `node dist/main.js` exit 1 with `Der Suchzustand ... ist beschaedigt: kein gueltiges JSON`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

## Batch 1: Kontingent (`configure-query-quota`)

Owning use case: `givn/specs/configure-query-quota/usecase.md`.

- [x] **Negatives Abfragekontingent ablehnen**
  - Design constraints: `FlightSearchService.configure` validates an integer `>= 0`; message `Das Abfragekontingent darf nicht negativ sein`; previous limit stays.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

## Batch 2: Suche (`search-flight-segments`)

Owning use case: `givn/specs/search-flight-segments/usecase.md`.

- [x] **Suche bei erschoepftem Kontingent blockieren**
  - Design constraints: requested days vs remaining quota checked before the provider call; blocked run recorded; no segment created.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

- [x] **Anbieterfehler bewahrt bestehende Segmente**
  - Design constraints: failing provider writes a failed run; the pre-existing manual segment remains; no adoption.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

- [x] **Wochenfilter reduziert die Anfragen**
  - Design constraints: active BER-BKK schedule with DI/DO/SA; window 01.04.-07.04.2027 filters to 3 days; used = 3.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

- [x] **Automatisch uebernommene Segmente tragen Herkunft und Preis-Snapshot**
  - Design constraints: `buildFlightSegment(..., source='external')`; price snapshot timestamp set; two days produce two segments.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

## Batch 3: Browser-E2E

- [x] **Abfragekontingent auf 50 Anfragen pro Monat setzen**
  - Design constraints: Playwright fills the quota form and asserts `0 von 50 Anfragen im laufenden Monat`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

- [x] **Flugsegmente fuer Berlin nach Bangkok automatisch suchen**
  - Design constraints: plan and quota seeded through the UI; search 01.04.-03.04.2027 without filter; asserts `3 neue Segmente, 0 aktualisiert. 3 von 50 Anfragen verbraucht.`
  - [x] COMMIT: IMPLEMENTATION -- Batch: search-and-quota

## Result

- `verify.command`: 5 non-E2E scenarios, 5 passed.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed (7 total).
- Coverage: both Cobertura reports; search domain, service, state store and provider included.
