# Use case: maintain-airport-connections

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` erfasst direkte Flugverbindungen zwischen Flughaefen als einfache Liste und archiviert ungueltige oder veraltete Eintraege.

## Trigger

`Urlaubsplaner` oeffnet die Verbindungsseite und speichert eine Liste oder archiviert Eintraege.

## Preconditions

- Die Flughaefen stehen im Flughafen-Verzeichnis.

## Rules

- **R1:** Eine Zeile enthaelt zwei IATA-Codes, getrennt durch `-`, `->` oder Leerzeichen; optional folgt `;` oder `|` mit einer Airline.
- **R2:** Start- und Zielflughafen sind verschieden und im Verzeichnis vorhanden.
- **R3:** Eine `Flugverbindung` hat kein Datum, keinen Wochentag, keine Uhrzeit und keinen Preis.
- **R4:** Duplikate innerhalb der Eingabe und gegen aktive Eintraege werden uebersprungen; ein archivierter Eintrag derselben Strecke wird reaktiviert.
- **R5:** Ungueltige Zeilen werden mit Grund gemeldet; gueltige Zeilen derselben Eingabe werden gespeichert.
- **R6:** Archivierte Verbindungen zaehlen nicht fuer den Verbindungsstatus.

## Examples

- **Zwei Verbindungen:** `BER-DOH; Qatar Airways` und `DOH-BKK` werden gespeichert.
- **Pfeilform:** `DXB -> BKK` wird als Dubai nach Bangkok gespeichert.
- **Unbekannt:** `BER-XXX` wird gemeldet, `BER-DOH` derselben Eingabe gespeichert.

## Main flow

1. `Urlaubsplaner` fuegt eine Liste in das Textfeld ein und speichert.
2. System parst jede Zeile, prueft R1/R2 und legt neue oder reaktivierte Verbindungen an.
3. System zeigt Bericht (neu, reaktiviert, uebersprungen, Fehler) und die aktuelle Liste.

## Extensions

- 2a: Ungueltige Zeile -> Fehlerbericht, gueltige Zeilen bleiben gespeichert; protects Success guarantee.

## Minimal guarantee

Ungueltige Zeilen erzeugen keinen Eintrag; bestehende Verbindungen bleiben unveraendert.

## Success guarantee

Alle gueltigen Zeilen liegen als aktive `Flugverbindung` vor; der Bericht nennt Anzahl und Fehler.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- maintain-airport-connections

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| maintain-airport-connections | Eine Verbindungsliste speichern | Flugverbindungen als Liste eingeben |

## Includes

- none

## Extends

- none

## Out of scope

- Automatischer Abruf von flightconnections.com.
- Buchung, Preise, Flugzeiten.
- Loeschen; nur Archivieren.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Liste einfuegen"]
    S1 --> P["2. Zeilen parsen und pruefen"]
    P --> V{"Zeile gueltig?"}
    V -->|Ja| S2["3. Speichern oder reaktivieren"]
    V -->|Nein| E1["2a. Fehler melden"]
```
