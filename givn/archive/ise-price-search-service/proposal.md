# Proposal: ise-price-search-service

Behavior change: none

## Release note

Der Preissuche-Service wird aus seiner Spezifikation neu aufgebaut; das beobachtbare Verhalten bleibt unveraendert.

## Use-Case Context

- Use-Case ID: `search-flight-prices`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: single-component rebuild of an internal service; no visible behavior or contract change.

## Problem / Opportunity

Das Projekt deklariert `default_rebuild: true` fuer ISE. Der Service `PriceSearchService` wurde bisher nur inkrementell implementiert. Der Rebuild prueft, ob die vorhandene Spezifikation und die beiden Testlevel ausreichen, um den Service ohne die alte Implementierung wiederherzustellen.

## Proposed Solution

- **Rebuild scope:** genau eine Komponente, `PriceSearchService` hinter ihrer bestehenden Schnittstelle.
- **Rebuild access:** im aktuellen Working Tree; die alte Implementierung bleibt in der Git-History, wird aber nicht gelesen.
- **Rebuild outcome:** adopt, wenn beide Testlevel gruen sind und die Spezifikation unveraendert bleibt.
- **Erhalt:** Die Schnittstelle (`quota`, `search`, `cachedSearch`), das Cache-/Kontingentverhalten, der persistierte `PriceState` und alle sichtbaren Preisseiten bleiben gleich.
- **Tests:** Die vorhandenen Component- und E2E-Szenarien unter `givn/specs/search-flight-prices` sind die Abnahme; es gibt keine neue Feature-Delta.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| search-flight-prices | no signal | EXTEND search-flight-prices | rebuild of the existing capability; no behavioral delta |

## Out of Scope

- Neue Anbieter, neue Preisfunktionen oder UI-Aenderungen.
- Aenderungen an der Spezifikation, den Feature-Dateien oder den E2E-Steps.
- Aenderungen an `FilePriceStateStore`, den Provider-Adaptern oder den Preisseiten.

## Open Questions

Keine offenen Fragen. Die ISE-Konfiguration gibt Scope, Access und Outcome vor; die Komponente und ihr Testbestand sind vorhanden.
