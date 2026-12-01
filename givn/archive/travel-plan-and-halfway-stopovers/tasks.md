# Tasks: travel-plan-and-halfway-stopovers

Batch evidence uses one shared revision for the first implementation slice; every scenario records it with the `Batch:` label.

## Setup

- [x] **Setup: Gherkin runners, strict mode, and startup guard.**
  - `verify.command` = `node scripts/run-gherkin.mjs non-e2e`; `verify.e2e_command` = `node e2e/run-e2e.mjs`.
  - Strict mode is pinned in `cucumber.js` and `e2e/cucumber.js` (`strict: true`); the wrapper rejects zero-scenario, failed and skipped runs.
  - Strict-mode proof (undefined step): `GIVN_FEATURES=/tmp/opencode/probe GIVN_RESULT_FILE=/tmp/opencode/probe-result.json node scripts/run-gherkin.mjs non-e2e` -> exit 1, result `{"failed":1,"passed":0,"skipped":0,"total":1}`.
  - Zero-scenario proof: same command with an empty corpus -> exit 1, result `{"failed":0,"passed":0,"skipped":0,"total":0}`.
  - Startup-guard fault injection (reference data): a corrupt `airports.json` makes `node dist/main.js` exit 1 with `Flughafen-Verzeichnis ... ist ungueltig: Eintrag DOH hat eine ungueltige Breite`.
  - Startup-guard fault injection (plan store): a truncated `travel-plans.json` makes `node dist/main.js` exit 1 with `Der Planbestand ... ist beschaedigt: kein gueltiges JSON`.
  - Browser install: `cd e2e && npm ci && npx playwright install chromium`.
  - [x] COMMIT: 2b9c745 -- Batch: setup

## Batch 1: Reiseplan festlegen (`configure-travel-plan`)

Owning use case for every scenario in this batch: `givn/specs/configure-travel-plan/usecase.md`.

- [x] **Reiseplan mit Enddatum vor Startdatum ablehnen**
  - Design constraints: `TravelPlanner.create` validates via `src/domain/travel-plan.ts`; `TravelPlanStore` persists only valid plans; exact message `Das Enddatum liegt vor dem Startdatum`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Reiseplan ohne Familien-Personenzahl ablehnen**
  - Design constraints: `travelers >= 1` integer; message `Die Personenzahl muss mindestens 1 sein`; no write on refusal.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Zielkandidat am Startort ablehnen**
  - Design constraints: candidate codes resolved through `HubDirectory`; origin equality rejected with `Ein Zielkandidat darf nicht der Startort sein`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Startort ausserhalb des Flughafen-Verzeichnisses ablehnen**
  - Design constraints: `HubDirectory.find` returns undefined; `requireAirport` raises `Unbekannter Flughafen: XYZ (Startort)`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Reiseplan ohne Namen ablehnen**
  - Design constraints: `buildPlan` trims the name and rejects an empty value with `Der Name des Reiseplans darf nicht leer sein`; no write on refusal.
  - [x] COMMIT: 971356a -- Batch: plan-and-stopover-slice

- [x] **Reiseplan ohne Zielkandidaten ablehnen**
  - Design constraints: candidate list deduplicated; empty list rejected with `Bitte mindestens einen Zielkandidaten waehlen`; no write on refusal.
  - [x] COMMIT: 971356a -- Batch: plan-and-stopover-slice

- [x] **Mindest-Reisedauer ueber Hoechst-Reisedauer ablehnen**
  - Design constraints: optional trip days validated in `buildPlan`; `minTripDays > maxTripDays` rejects with `Die Mindest-Reisedauer darf die Hoechst-Reisedauer nicht ueberschreiten`.
  - [x] COMMIT: 971356a -- Batch: plan-and-stopover-slice

- [x] **Unmoegliches Startdatum ablehnen**
  - Design constraints: `parseIsoDate` round-trips the ISO date through `Date` and rejects a normalized mismatch with `Ungueltiges Datum: Frueheste Hinreise`; no write on refusal.
  - [x] COMMIT: 9c09761 -- Batch: plan-and-stopover-slice

- [x] **Reiseplan mit bereits vergebenem Namen ablehnen**
  - Design constraints: name uniqueness via case-insensitive normalized comparison in `buildPlan`; message `Ein Reiseplan mit diesem Namen existiert bereits`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Stopover-Aufenthalt mit Minimum ueber Maximum ablehnen**
  - Design constraints: `stopoverMinHours <= stopoverMaxHours`; message `Der minimale Stopover-Aufenthalt darf den maximalen nicht ueberschreiten`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Streckenmitte-Korridor ausserhalb von 0 bis 100 Prozent ablehnen**
  - Design constraints: corridor `0..100` and `min <= max`; exact message `Der Streckenmitte-Korridor muss zwischen 0 und 100 Prozent liegen und die Untergrenze darf die Obergrenze nicht ueberschreiten`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Zielkandidat entfernen bereinigt dessen Stopover-Freigaben**
  - Design constraints: `TravelPlanner.update` rebuilds the candidate list; `buildPlan` keeps approvals only for retained candidates and drops the rest; atomic single write.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

## Batch 2: Halbweg-Stopovers freigeben (`select-halfway-stopovers`)

Owning use case for every scenario in this batch: `givn/specs/select-halfway-stopovers/usecase.md`.

- [x] **Drehkreuz am unteren Korridorrand wird vorgeschlagen**
  - Design constraints: `src/domain/stopover.ts` compares unrounded `shareRatio * 100`; DOH share 45.4 percent passes a 45 percent edge; display rounds to 45.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Drehkreuz knapp unterhalb des Korridors wird nicht vorgeschlagen**
  - Design constraints: unrounded share 45.4 percent fails a 46 percent edge; DOH absent from `StopoverSelector.view` proposals.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Manuell ergaenzter Stopover ausserhalb des Korridors wird gekennzeichnet**
  - Design constraints: `StopoverSelector.save` computes `outsideCorridor` from the corridor rule; JFK at 78 percent is saved with `outsideCorridor: true`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Hinweis bei nur einer Stopover-Stadt und gefordertem abweichendem Rueckflug**
  - Design constraints: `StopoverSelector.save` returns `ONE_CITY_WARNING` when `distinctReturnStopover` and fewer than two approvals; the save still succeeds.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Stopover-Stadt gleich Zielkandidat ablehnen**
  - Design constraints: `save` rejects candidate or origin codes with `Eine Stopover-Stadt darf nicht der Zielkandidat sein` / `... der Startort sein`.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Freigegebenen Stopover wieder abwaehlen**
  - Design constraints: `save` replaces the candidate's approval set with the submitted set; unrelated approvals are untouched.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Fehlende Halbweg-Drehkreuze mit naechstgelegenen Alternativen melden**
  - Design constraints: `proposalsFor` empty -> `NO_HALFWAY_HUB_MESSAGE`; `nearestFallback` returns the three hubs with the smallest unrounded detour; DOH 109 percent in the three-hub fixture.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

## Batch 3: Browser-E2E (`@e2e`)

Owning use cases: `givn/specs/configure-travel-plan/usecase.md` and `givn/specs/select-halfway-stopovers/usecase.md`.

- [x] **Familien-Reiseplan anlegen**
  - Design constraints: Playwright Chromium against the rendered form; `getByLabel` for fields; submit `Reiseplan speichern`; assert rendered plan heading, origin cell, person count and three candidate headings.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Reiseplan-Kriterien aendern**
  - Design constraints: create through the UI, click `Bearbeiten`, change `Spaeteste Rueckkehr`, submit; assert the rendered date range.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Halbweg-Stopovers fuer einen Zielkandidaten anzeigen**
  - Design constraints: open the Bangkok card link; assert rendered rows DOH 45 percent and DXB 48 percent; Istanbul absent.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

- [x] **Stopover-Staedte fuer Bangkok freigeben**
  - Design constraints: open the stopover page, check `Doha (DOH)` and `Dubai (DXB)`, submit `Stopover speichern`; assert the rendered approved list.
  - [x] COMMIT: 2b9c745 -- Batch: plan-and-stopover-slice

## Result

- `verify.command`: 19 scenarios, 19 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 4 scenarios, 4 passed, 0 failed, 0 skipped (23 scenarios total).
- Coverage: `coverage/non-e2e-cobertura.xml` and `coverage/e2e-cobertura.xml` produced; merged report includes every `src/` module.
