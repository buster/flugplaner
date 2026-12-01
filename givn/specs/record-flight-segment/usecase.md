# Use case: record-flight-segment

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` pflegt ein manuell recherchiertes, datiertes `Flugsegment` mit Preis-Snapshot im Bestand.

## Trigger

`Urlaubsplaner` legt ein `Flugsegment` an, aktualisiert Preis oder Notiz oder archiviert ein Segment.

## Preconditions

- Start- und Zielflughafen sind im Flughafen-Verzeichnis vorhanden.

## Rules

- **R1:** Start- und Zielflughafen sind verschieden; Airline ist nicht leer.
- **R2:** Abflug- und Ankunftsdatum mit Uhrzeit sind gueltig; die Ankunft liegt nach dem Abflug.
- **R3:** Preis ist `>= 0`, Waehrung ein dreibuchstabiger Code, Bezugsbasis `pro Person` oder `fuer Familie`; jeder Preis traegt einen Snapshot-Zeitpunkt und die Herkunft `manuell`.
- **R4:** Das Nachtflug-Kennzeichen wird aus Dauer und Abflugzeit abgeleitet.
- **R5:** Eine Preisaktualisierung erhaelt die Notiz; ein archiviertes Segment erscheint nicht in neuen Routenvergleichen, bleibt aber im Bestand.

## Examples

- **Berlin nach Doha:** Qatar Airways QR82, 2027-04-06 21:40 bis 2027-04-07 04:55, 435 Minuten, 430 EUR pro Person, Notiz `Gepaeck inklusive`.
- **Ankunft vor Abflug:** Ablehnung mit `Die Ankunft muss nach dem Abflug liegen`.

## Main flow

1. `Urlaubsplaner` erfasst Strecke, Airline, Zeiten, Preis und Notiz; System prueft R1 bis R4.
2. System speichert das `Flugsegment` mit datiertem Preis-Snapshot.
3. System zeigt die Segmentliste.

## Extensions

- 1a: Regelverstoss -> Meldung, kein Schreibvorgang; protects Minimal guarantee.

## Minimal guarantee

Ein ungueltiger Eintrag aendert den Bestand nicht; eine Preisaktualisierung loescht keine Notiz.

## Success guarantee

Das `Flugsegment` liegt mit gueltigen Zeiten, Preis-Snapshot, Herkunft und Nachtflug-Kennzeichen im Bestand.

## Personas

- `travel-planner--stopover-optimizer`
- `external-provider--flight-api-and-airline`

## Capabilities

- record-flight-segment

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| record-flight-segment | Ein datiertes Flugsegment im Formular anlegen und absenden | Manuelles Flugsegment fuer Berlin nach Doha erfassen |

## Includes

- none

## Extends

- none

## Out of scope

- Automatische Uebernahme aus einer Flugdaten-Quelle (Seed 4).
- Buchungsstatus (Seed 3).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Segment erfassen"]
    S1 --> V{"R1-R4 gueltig?"}
    V -->|Ja| S2["2. Speichern mit Preis-Snapshot"]
    V -->|Nein| E1["1a. Regelverstoss melden"]
```
