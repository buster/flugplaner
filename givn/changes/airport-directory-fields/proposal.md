# Proposal: airport-directory-fields

## Release note

Der Flughafenimport speichert Name, Region, Kontinent, Hoehe, Ident/ICAO, Links und Keywords und zeigt sie in der Flughafensuche.

## Use-Case Context

- Use-case ID: `import-airport-directory`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded data-field extension of an existing import; no new aggregate or external contract.

## Problem / Opportunity

Der Import uebernimmt nur IATA, Stadt, Land, Koordinaten und Hub. Name, Region (`iso_region`), Kontinent, Hoehe, `ident`/ICAO, Homepage, Wikipedia und Keywords aus der CSV gehen verloren. Der Planer kann einen Flughafen damit nicht einordnen oder nachschlagen.

## Proposed Solution

- Das `Airport`-Modell traegt optionale Felder: `name`, `region`, `continent`, `elevationFt`, `ident`, `icaoCode`, `homeLink`, `wikipediaLink`, `keywords`, `type`, `scheduledService`.
- Der Import mappt diese CSV-Spalten und schreibt sie in `airports.json`; der Merge erhaelt sie bei Aktualisierungen.
- Die Seite `Flughaefen` bekommt eine serverseitige Suche mit Ergebnistabelle: IATA, Name, Stadt, Region, Land, Hoehe und Links.
- `GET /airports/search` liefert die Felder mit, damit spaetere Ansichten sie nutzen koennen.
- Bestehende Flughaefen ohne diese Felder bleiben gueltig; die Felder sind optional.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-airport-directory | no signal | EXTEND import-airport-directory | existing capability; adds stored fields and a search view |

## Out of Scope

- Laendernamen (nur ISO-Code aus der CSV).
- Zeitzonen, Betriebszeiten, Landebahnen (nicht in der Quelle).
- Automatische Linkpruefung.

## Open Questions

Keine offenen Fragen.
