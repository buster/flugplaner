# Tasks: ise-price-search-service-fresh

## Setup

- [x] **Base: Spezifikation und Rebuild-Entscheidung festhalten.**
  - Proposal, Design, Design-Review, Arc42 und Tasks committed; `.givn-skip` enthaelt `specs`.
  - `givn/ise.yaml` setzt `fresh_subagent: true`.
  - Base revision: COMMIT: 49afb21
- [x] **Rebuild-Grenze bestaetigen.**
  - Nur `src/app/price-search-service.ts` wird ersetzt; Provider, State Store, Typen, Seiten und Tests bleiben unveraendert.

## Batch 1: PriceSearchService im frischen Kontext neu aufbauen

- [x] **Quelle entfernen.**
  - `givn ise clean src/app/price-search-service.ts`.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh
- [x] **Frischen Subagent-Kontext starten und Service neu schreiben.**
  - Session `ses_dc71db0acffeF0OzzOTUwA7Qq2`; Prompt nur mit Change-ID, Spezifikationspfaden, Testkommandos und Verweis auf `givn instructions ise`.
  - `quota`, `search`, `cachedSearch`, Cache-Schluessel, Monatswechsel, Kontingent und Summe.
  - Review-Korrektur: Monatswechsel wird in `quota` und `cachedSearch` gespeichert; fehlender `periodStart` wird toleriert.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh
- [x] **Component-Testlevel ausfuehren.**
  - Gesamtes `givn/specs`-Corpus; 92 Szenarien bestanden.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh
- [x] **E2E-Testlevel ausfuehren.**
  - Retained `e2e`-Paket; 23 Szenarien bestanden.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh
- [x] **Specification-Freeze pruefen.**
  - `givn ise check --since 6a7b6fd`: Specification match, keep match, e2e match, 0 outside scope.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh
- [x] **Review und Archive.**
  - Rebuild-Ergebnis, Subagent-Session, Testbelege und Review-Entscheidung festhalten.
  - [x] COMMIT: e914983 -- Batch: ise-price-search-service-fresh

## Result

- `verify.command`: full component corpus, expected 92/92.
- `verify.e2e_command`: retained E2E corpus, expected 23/23.
- `ise check`: specification and E2E package unchanged.
