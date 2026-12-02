# Proposal: weekly-flight-patterns

## Release note

Aus einer Beispielwoche lassen sich Wochentagsmuster je Strecke und Airline importieren, sodass sichtbar wird, an welchen Tagen ein Flug von einem Flughafen abgeht.

## Use-Case Context

- Use-case ID: `import-weekly-flight-patterns`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded FIDS import that fills the existing Wochenflugplan aggregate; no prices or booking.

## Problem / Opportunity

Der AeroDataBox-Routenimport liefert nur ein 7-Tage-Mittel (`averageDailyFlights`), keine Wochentage. Fuer einen 2-Tage-Stopover muss der Planer aber wissen: AKL fliegt dienstags nach DOH, DOH donnerstags nach BER. Dafuer braucht es eine Beispielwoche mit Abflugzeiten.

## Proposed Solution

- **FIDS-Import:** Fuer einen Flughafen und eine Beispielwoche werden 14 AeroDataBox-Fenster abgefragt (7 Tage, je 00:00-11:59 und 12:00-23:59). Jedes Fenster ist auf 12 Stunden begrenzt.
- **Wochenmuster:** Fluege werden nach Strecke, Airline und Abflugzeit gruppiert; die Wochentage werden gesammelt. Gespeichert werden Wochentage, typische Abflug-/Ankunftszeit, Dauer, Nachtflug, Quelle `aerodatabox`, Beispielwoche, Saison und `lastSeen` als `Wochenflugplan`.
- **Kontingent:** Der Import verbraucht 14 Anfragen; reicht das Restkontingent nicht, wird nichts abgerufen.
- **Cache:** Ist derselbe Flughafen/dieselbe Beispielwoche juenger als 7 Tage, wird nichts abgerufen; `Neu abrufen` erzwingt es.
- **UI:** Auf `Wochenflugplaene` ein Importformular (Flughafen, Wochenstart) und eine gefilterte Liste der Muster. Die bestehende manuelle Pflege bleibt.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-weekly-flight-patterns | no signal | NEW in import-weekly-flight-patterns | new import goal; fills existing Wochenflugplan |

## Out of Scope

- Preise, Buchung, konkrete Datumsangebote.
- Rueckrichtung; FIDS liefert Abfluege des gewaehlten Flughafens.
- Automatische woechentliche Aktualisierung.

## Open Questions

Keine offenen Fragen. 14 Fenster, Cache 7 Tage, Gruppen nach Strecke/Airline/Abflugzeit.
