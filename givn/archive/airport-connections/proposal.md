# Proposal: airport-connections

## Release note

Flugverbindungen zwischen Flughaefen lassen sich als einfache Liste erfassen, und die Stopover-Auswahl nutzt sie fuer den Verbindungsstatus.

## Use-Case Context

- Use-case ID: `maintain-airport-connections`, `select-halfway-stopovers`
- Ideation topic: `stopover-flight-planning`
- Seed path: none (follow-up from testing the archived stopover status)
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: one small aggregate and one source extension for an existing display rule; no external service or destructive operation.

## Problem / Opportunity

Der Planer recherchiert Verbindungen heute manuell auf flightconnections.com. Das vorhandene `Flugsegment` verlangt Datum und Preis, der `Wochenflugplan` Wochentage und Zeiten. Fuer die Frage "gibt es ueberhaupt eine Verbindung" ist beides zu schwer. Der Stopover-Status kennt deshalb nur datierte Segmente.

## Proposed Solution

- **Verbindungsliste:** Ein Textfeld nimmt eine Verbindung pro Zeile auf, z. B. `BER-DOH`, `BER -> DOH` oder `BER-DOH; Qatar Airways`. Flughaefen werden gegen das Verzeichnis geprueft.
- **Bedeutung:** Eine `Flugverbindung` ist die direkte Strecke zwischen zwei Flughaefen, ohne Datum, Wochentag, Uhrzeit oder Preis. Sie ist keine Buchung und kein konkreter Flug.
- **Bestand:** Neue Verbindungen werden gespeichert, Duplikate uebersprungen, archivierte reaktiviert. Ungueltige Zeilen werden gemeldet, gueltige gespeichert.
- **Verbindungsstatus:** Ein Stopover-Vorschlag gilt als `verbunden`, wenn fuer beide Legs je eine aktive `Flugverbindung`, ein aktives `Flugsegment` oder ein aktiver `Wochenflugplan` existiert.
- **Liste und Archivierung:** Die Seite zeigt alle Verbindungen; eine Auswahl kann archiviert werden.

## Capability Routing

`givn spec route` reports no signal (tied candidates).

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| maintain-airport-connections | no signal | NEW in maintain-airport-connections | new goal; no permanent capability exists |
| select-halfway-stopovers | no signal | EXTEND select-halfway-stopovers | existing capability; connection status gains another data source |

## Out of Scope

- Automatischer Import von flightconnections.com oder einer API.
- Wochentage, Zeiten, Preise, Flugnummern.
- Loeschen von Verbindungen; nur Archivieren.
- Rueckrichtung als eigener Status.

## Open Questions

Keine offenen Fragen. Das Zeilenformat ist entschieden und im Use Case dokumentiert.
