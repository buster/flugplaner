# Tasks: saved-routes-and-external-booking

One shared revision records the implementation slice.

## Setup

- [x] **Setup: route store and fault guard.**
  - Runners unchanged. New step files are permanent.
  - Fault guard: a truncated `saved-routes.json` makes `node dist/main.js` exit 1 with `Der Routenbestand ... ist beschaedigt: kein gueltiges JSON`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

## Batch 1: Routen organisieren (`organize-saved-route`)

Owning use case: `givn/specs/organize-saved-route/usecase.md`.

- [x] **Dieselbe Segmentkette erzeugt kein Duplikat**
  - Design constraints: `SavedRouteOrganizer.save` compares plan id and ordered segment ids; an existing route is returned, none is written.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

- [x] **Flugroute als Favorit mit Notiz speichern**
  - Design constraints: `updateMeta` stores favorite and trimmed note; discarded unchanged.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

- [x] **Teilgebuchte Route nur mit Bestaetigung verwerfen**
  - Design constraints: `updateMeta` rejects discarded with any booked segment and `confirm=false` with `Eine gebuchte Flugroute erfordert eine Bestaetigung`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

## Batch 2: Buchung nachhalten (`track-external-booking`)

Owning use case: `givn/specs/track-external-booking/usecase.md`.

- [x] **Flugroute nach Buchung aller Segmente abschliessen**
  - Design constraints: `markBooked` sets the segment; derived status becomes `vollstaendig gebucht (4 von 4)`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

- [x] **Zuruecksetzen eines Segments stuft den Status herab**
  - Design constraints: `reset` clears PNR, platform and amount; derived status falls to `teilweise gebucht (3 von 4)`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

- [x] **Negativen gezahlten Betrag ablehnen**
  - Design constraints: `markBooked` rejects negative amounts with `Der gezahlte Betrag darf nicht negativ sein`; no status change.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

## Batch 3: Browser-E2E

- [x] **Routenvergleich-Route als Flugroute speichern**
  - Design constraints: Playwright seeds the comparison through the UI, clicks `Route speichern` on the first row, asserts heading, 6000 EUR and both stopover cities on the route page.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

- [x] **Erstes Segment als extern gebucht markieren**
  - Design constraints: seed and save a route, fill PNR QTR99A, platform and 1045 EUR in the first segment form, submit; assert `teilweise gebucht (1 von 4)`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: routes-and-booking

## Result

- `verify.command`: 6 non-E2E scenarios, 6 passed.
- `verify.e2e_command`: 2 E2E scenarios, 2 passed (8 total).
- Coverage: both Cobertura reports; new domain/store/page modules included.
