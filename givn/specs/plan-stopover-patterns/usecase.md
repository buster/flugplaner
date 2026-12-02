# Use case: plan-stopover-patterns

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` erhaelt konkrete Datumspaare fuer einen Stopover aus zwei Wochenmustern.

## Trigger

`Urlaubsplaner` waehlt Start, Drehkreuz, Ziel, Startdatum und Aufenthaltsfenster und startet die Berechnung.

## Preconditions

- Fuer Start -> Drehkreuz und Drehkreuz -> Ziel existieren aktive Wochenmuster.

## Rules

- **R1:** Die Berechnung ist rein lesend.
- **R2:** Fuer jedes Musterpaar wird der naechste Abflug ab Startdatum bestimmt; die Ankunft am Drehkreuz ergibt sich aus lokalem Abflugdatum plus Tageswechsel.
- **R3:** Der Weiterflug ist der naechste Abflug des zweiten Musters ab Ankunftsdatum; liegt die Abflugzeit am selben Tag vor der Ankunft, wird die naechste Woche genommen.
- **R4:** Die Aufenthaltstage sind Kalendertage zwischen Ankunft und Weiterflug; nur Werte im Fenster (Standard 1 bis 2) erscheinen.
- **R5:** Doppelte Datumspaare werden zusammengefasst; die Liste ist nach Hinflugdatum sortiert.
- **R6:** Ohne Muster oder ohne Treffer nennt die Anwendung den Grund.
- **R7:** Ein ungueltiges Startdatum, ungueltige Wochen oder ungueltige Aufenthaltstage werden abgelehnt; der Bestand bleibt unveraendert.

## Examples

- **AKL-DOH-BER:** AKL-DOH Dienstag 18:00, Ankunft Dienstag 23:55; DOH-BER Donnerstag 02:00 -> Aufenthalt 2 Tage, Datumspaar.
- **Zu eng:** Fenster 3 bis 4 Tage -> dasselbe Datumspaar fehlt.
- **Ungueltig:** Startdatum `ungueltig` -> Ablehnung mit Hinweis, keine Tabelle.

## Main flow

1. `Urlaubsplaner` gibt Start, Drehkreuz, Ziel, Startdatum und Fenster ein.
2. System liest die Wochenmuster und berechnet Datumspaare.
3. System zeigt die sortierte Tabelle.

## Extensions

- 2a: Keine Muster oder keine Treffer -> Hinweis; protects Success guarantee.

## Minimal guarantee

Die Berechnung veraendert keinen Bestand.

## Success guarantee

Alle Muster-Kombinationen im Aufenthaltsfenster sind mit Datumspaaren und Aufenthaltstagen sichtbar.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- plan-stopover-patterns

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| plan-stopover-patterns | Stopover-Datumspaare berechnen | Stopover-Daten fuer Auckland ueber Doha nach Berlin anzeigen |

## Includes

- none

## Extends

- none

## Out of scope

- Preise, Buchung, automatische Bestauswahl.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Start, Hub, Ziel, Fenster"]
    S1 --> C["2. Muster kombinieren"]
    C --> V{"Treffer?"}
    V -->|Ja| S2["3. Tabelle anzeigen"]
    V -->|Nein| E1["2a. Hinweis"]
```
