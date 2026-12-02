# Tasks: ise-price-search-service

## Setup

- [x] **Base: Spezifikation und Rebuild-Entscheidung festhalten.**
  - Proposal, Design, Design-Review, Arc42 und Tasks committed; `.givn-skip` enthaelt `specs`.
  - Base revision: c0fb391
- [x] **Rebuild-Grenze bestaetigen.**
  - Nur `src/app/price-search-service.ts` wird ersetzt; Provider, State Store, Typen, Seiten und Tests bleiben unveraendert.

## Batch 1: PriceSearchService neu aufbauen

- [x] **Quelle entfernen.**
  - `givn ise clean src/app/price-search-service.ts`.
  - [x] COMMIT: a04b06d -- Batch: ise-price-search-service
- [x] **Service aus der Spezifikation neu schreiben.**
  - `quota`, `search`, `cachedSearch`, Cache-Schluessel, Monatswechsel, Kontingent und Summe.
  - [x] COMMIT: a04b06d -- Batch: ise-price-search-service
- [x] **Component-Testlevel ausfuehren.**
  - Gesamtes `givn/specs`-Corpus; 92 Szenarien bestanden.
  - [x] COMMIT: a04b06d -- Batch: ise-price-search-service
- [x] **E2E-Testlevel ausfuehren.**
  - Retained `e2e`-Paket; 23 Szenarien bestanden.
  - [x] COMMIT: a04b06d -- Batch: ise-price-search-service
- [x] **Specification-Freeze pruefen.**
  - `givn ise check --since c0fb391`: Specification match, keep match, e2e match, 0 outside scope.
  - [x] COMMIT: a04b06d -- Batch: ise-price-search-service

## Result

- `verify.command`: full component corpus, expected 92/92.
- `verify.e2e_command`: retained E2E corpus, expected 23/23.
- `ise check`: specification and E2E package unchanged.
