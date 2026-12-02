# Proposal: stopover-pattern-planner

## Release note

Aus zwei Wochenmustern berechnet die App konkrete Datumsvorschlaege fuer einen 1- bis 2-taegigen Stopover zwischen Start, Drehkreuz und Ziel.

## Use-Case Context

- Use-case ID: `plan-stopover-patterns`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: read-only calculation on existing weekly patterns; no new external source or state.

## Problem / Opportunity

Die Wochenmuster zeigen "AKL-DOH Dienstag, DOH-BER Donnerstag", aber der Planer muss die konkreten Daten selbst ausrechnen. Fuer die Preis- und Buchungssuche braucht er Datumspaare mit 1 bis 2 Tagen Aufenthalt.

## Proposed Solution

- **Eingabe:** Startort, Drehkreuz, Ziel, Startdatum, Zeitfenster (Standard 1 bis 2 Tage) und Horizont (Standard 8 Wochen).
- **Berechnung:** Alle aktiven Wochenmuster Start -> Drehkreuz und Drehkreuz -> Ziel werden kombiniert. Fuer jede passende Wochentagskombination wird der naechste Abflug ab Startdatum, die Ankunft am Drehkreuz (inkl. Tageswechsel) und der naechste Weiterflug ab Ankunft berechnet.
- **Ergebnis:** Tabelle mit Hinflugdatum, Ankunft am Drehkreuz, Rueckflugdatum, Aufenthaltstagen, Airlines und Zeiten. Keine Preise, keine Buchung.
- **Filter:** Nur Kombinationen im Aufenthaltsfenster; doppelte Datumspaare werden zusammengefasst.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| plan-stopover-patterns | no signal | NEW in plan-stopover-patterns | new read-only goal on existing weekly patterns |

## Out of Scope

- Preise, Verfuegbarkeit, Buchung.
- Automatische Auswahl der besten Kombination; der Planer entscheidet.
- Zeitzonen-genaue Dauer; gerechnet wird in lokalen Kalendertagen.

## Open Questions

Keine offenen Fragen. Standard 1 bis 2 Tage, 8 Wochen Horizont.
