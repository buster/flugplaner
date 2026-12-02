# Tasks: ise-price-search-service

## Setup

- [x] **Base: Spezifikation und Rebuild-Entscheidung festhalten.**
  - Proposal, Design, Design-Review, Arc42 und Tasks committed; `.givn-skip` enthaelt `specs`.
  - Base revision: COMMIT: eb7af62
- [x] **Rebuild-Grenze bestaetigen.**
  - Nur `src/app/price-search-service.ts` wird ersetzt; Provider, State Store, Typen, Seiten und Tests bleiben unveraendert.

## Batch 1: PriceSearchService neu aufbauen

- [ ] **Quelle entfernen.**
  - `givn ise clean src/app/price-search-service.ts`.
- [ ] **Service aus der Spezifikation neu schreiben.**
  - `quota`, `search`, `cachedSearch`, Cache-Schluessel, Monatswechsel, Kontingent und Summe.
- [ ] **Component-Testlevel ausfuehren.**
  - Gesamtes `givn/specs`-Corpus; 92 Szenarien erwartet.
- [ ] **E2E-Testlevel ausfuehren.**
  - Retained `e2e`-Paket; 23 Szenarien erwartet.
- [ ] **Specification-Freeze pruefen.**
  - `givn ise check --since <base>`; keine Spec- oder E2E-Drift.
- [ ] **Review und Archive.**
  - Rebuild-Ergebnis, Testbelege und Review-Entscheidung festhalten.

## Result

- `verify.command`: full component corpus, expected 92/92.
- `verify.e2e_command`: retained E2E corpus, expected 23/23.
- `ise check`: specification and E2E package unchanged.
