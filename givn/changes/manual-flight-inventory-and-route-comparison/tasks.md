# Tasks: manual-flight-inventory-and-route-comparison

One shared revision records the implementation slice; every scenario names the batch.

## Setup

- [x] **Setup: extend the inventory runner and fault guards.**
  - Runners unchanged: `node scripts/run-gherkin.mjs non-e2e` and `node e2e/run-e2e.mjs`.
  - New step files are permanent from the start; no delta step copies.
  - Fault guard for the inventory store: a truncated `flight-inventory.json` makes `node dist/main.js` exit 1 with `Der Flugbestand ... ist beschaedigt: kein gueltiges JSON`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

## Batch 1: Wochenflugplaene (`maintain-weekly-flight-schedule`)

Owning use case: `givn/specs/maintain-weekly-flight-schedule/usecase.md`.

- [x] **Wochenflugplan ohne Wochentag ablehnen**
  - Design constraints: `WeeklySchedulePlanner` -> `buildWeeklySchedule`; empty weekday list rejected with `Mindestens ein Wochentag erforderlich`; no write.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Wochenflugplan mit gleichem Start- und Zielflughafen ablehnen**
  - Design constraints: origin and destination resolved through `HubDirectory`; equality rejected with `Start- und Zielflughafen duerfen nicht gleich sein`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Archivierten Wochenflugplan aus der aktiven Liste entfernen**
  - Design constraints: `WeeklySchedulePlanner.update(..., archived=true)`; `list()` filters archived entries; record stays readable via `list(true)`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

## Batch 2: Flugsegmente (`record-flight-segment`)

Owning use case: `givn/specs/record-flight-segment/usecase.md`.

- [x] **Flugsegment mit Ankunft vor Abflug ablehnen**
  - Design constraints: `buildFlightSegment` computes the duration from date/time; non-positive duration rejected with `Die Ankunft muss nach dem Abflug liegen`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Flugsegment mit negativem Preis ablehnen**
  - Design constraints: `FlightSegmentRecorder.create` validates the price before writing; exact message `Der Preis darf nicht negativ sein`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Preisaenderung erhaelt die Notiz**
  - Design constraints: `applyPrice` changes amount, currency, basis and snapshot timestamp only; the note is preserved.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Archiviertes Flugsegment fehlt im Routenvergleich**
  - Design constraints: `archive` sets the archived flag; `RouteComparer` reads only active segments, so the DOH outbound route disappears while the DXB route remains.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

## Batch 3: Routenvergleich (`compare-stopover-routes`)

Owning use case: `givn/specs/compare-stopover-routes/usecase.md`.

- [x] **Gueltige Hin- und Rueckroute mit zwei Stopovers anzeigen**
  - Design constraints: `RouteComparer` combines DOH outbound with DXB return; family price 6000 EUR (4 x 1500); distinct stopovers; trip 21 days.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Gleichen Rueckflug-Stopover ausschliessen**
  - Design constraints: `distinctReturnStopover` excludes DOH-out/DOH-return; DXB-out/DOH-return remains.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Stopover ausserhalb des Aufenthaltsfensters ausschliessen**
  - Design constraints: plan max 30 hours; all stopover gaps exceed it; message `Keine gueltige Route gefunden: Stopover-Aufenthalt ausserhalb des Fensters`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Zeitlich unmoegliche Verbindung ausschliessen**
  - Design constraints: DOH->BKK departs before the BER->DOH arrival; the DOH outbound chain is rejected; DXB routes remain.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Gesamtbewertung bevorzugt Nachtfluege**
  - Design constraints: sort `score` orders by night share desc, outside-corridor count asc, price asc; first route has 100 percent.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Gemischte Waehrungen ausschliessen**
  - Design constraints: return segments use USD while outbound uses EUR; every combination is skipped with `Keine gueltige Route gefunden: Waehrungen gemischt`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Direkte Hin- und Rueckfluege ohne Stopover anzeigen**
  - Design constraints: direct BER->BKK and BKK->BER segments; route with both stopover values null; family price 4000 EUR.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Fehlende Rueckflug-Segmente mit Hinweis melden**
  - Design constraints: only outbound segments exist; window check has no pairs; message `Keine gueltige Route gefunden: Rueckflugsegmente fehlen`.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

## Batch 4: Browser-E2E (`@e2e`)

- [x] **Wochenflugplan fuer Berlin nach Doha anlegen**
  - Design constraints: Playwright fills the weekly form, checks Dienstag/Donnerstag/Samstag, submits; asserts the rendered row.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Manuelles Flugsegment fuer Berlin nach Doha erfassen**
  - Design constraints: Playwright fills the segment form with dates/times and 430 EUR per person; asserts the rendered row and snapshot column.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

- [x] **Routenvergleich zwischen Familienpreis und Gesamtbewertung umschalten**
  - Design constraints: seeds plan, stopovers and eight segments through the UI; asserts first row DOH/DXB at 6000 EUR, then DXB/DOH at 100 percent after the sort link.
  - [x] COMMIT: 86f5406 -- Batch: inventory-and-comparison

## Result

- `verify.command`: 15 non-E2E scenarios, 15 passed.
- `verify.e2e_command`: 3 E2E scenarios, 3 passed (18 scenarios total).
- Coverage: separate non-E2E and E2E Cobertura reports; merged report includes the new domain, app, adapter and page modules.
