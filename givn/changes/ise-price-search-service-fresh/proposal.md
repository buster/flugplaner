# Proposal: ise-price-search-service-fresh

Behavior change: none

## Release note

Der Preissuche-Service wird erneut aus seiner Spezifikation aufgebaut, diesmal in einem frischen Kontext ohne Vorwissen ueber die alte Implementierung; das beobachtbare Verhalten bleibt unveraendert.

## Use-Case Context

- Use-Case ID: `search-flight-prices`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: single-component rebuild behind an unchanged interface; no visible behavior or contract change.

## Problem / Opportunity

Der vorige Rebuild lief im selben Kontext wie die urspruengliche Implementierung. Damit ist belegt, dass der Service die eingefrorenen Tests erfuellt, aber nicht, dass ein Kontext ohne Vorwissen ueber die alte Implementierung aus Spezifikation und Tests allein eine lauffaehige Fassung hervorbringt. Dieser Change wiederholt denselben Rebuild in einem frischen Subagent-Kontext.

## Proposed Solution

- **Rebuild scope:** genau eine Komponente, `PriceSearchService` hinter ihrer bestehenden Schnittstelle.
- **Rebuild access:** im aktuellen Working Tree; die alte Implementierung bleibt in der Git-History, wird aber nicht gelesen.
- **Rebuild outcome:** adopt, wenn beide Testlevel gruen sind und die Spezifikation unveraendert bleibt.
- **Rebuild execution:** frischer Subagent-Kontext; der Auftrag nennt nur Change-ID, Spezifikationspfade, Testkommandos und den Verweis auf `givn instructions ise`.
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
