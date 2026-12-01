# Use case: maintain-weekly-flight-schedule

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` pflegt einen wiederkehrenden `Wochenflugplan` als Merk- und Suchhilfe im Bestand.

## Trigger

`Urlaubsplaner` legt einen `Wochenflugplan` an oder bearbeitet einen bestehenden Eintrag.

## Preconditions

- Start- und Zielflughafen sind im Flughafen-Verzeichnis vorhanden.

## Rules

- **R1:** Airline ist nicht leer; Start- und Zielflughafen sind verschieden.
- **R2:** Mindestens ein Wochentag (Mo bis So) ist gewaehlt.
- **R3:** Abflug- und Ankunftszeit liegen im Format `HH:MM`; die Dauer ist groesser als 0 Minuten.
- **R4:** Der `Wochenflugplan` enthaelt kein Buchungsdatum und keinen Preis.
- **R5:** Ein archivierter `Wochenflugplan` erscheint nicht in der aktiven Liste und bleibt lesbar.

## Examples

- **Berlin nach Doha:** Qatar Airways, BER -> DOH, Di/Do/Sa, 21:40 bis 04:55 (+1), 375 Minuten, Nachtflug, Notiz `Direktflug abends`.
- **Ohne Wochentag:** Speichern wird mit `Mindestens ein Wochentag erforderlich` abgelehnt.

## Main flow

1. `Urlaubsplaner` erfasst Airline, Strecke, Wochentage, Zeiten, Dauer, Nachtflug-Kennzeichen und Notiz; System prueft R1 bis R3.
2. System speichert den `Wochenflugplan`.
3. System zeigt die aktive Liste.

## Extensions

- 1a: Regelverstoss -> Meldung mit exaktem Text, kein Schreibvorgang; protects Minimal guarantee.

## Minimal guarantee

Ein ungueltiger Eintrag aendert den Bestand nicht.

## Success guarantee

Der `Wochenflugplan` ist gespeichert (bzw. archiviert) und in der aktiven Liste sichtbar (bzw. nicht sichtbar).

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- maintain-weekly-flight-schedule

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| maintain-weekly-flight-schedule | Einen Wochenflugplan im Formular anlegen und absenden | Wochenflugplan fuer Berlin nach Doha anlegen |

## Includes

- none

## Extends

- none

## Out of scope

- Datierte Flugsegmente (owned by `record-flight-segment`).
- Automatische Abfrage von Flugplaenen (Seed 4).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Wochenflugplan erfassen"]
    S1 --> V{"R1-R3 gueltig?"}
    V -->|Ja| S2["2. Speichern"]
    V -->|Nein| E1["1a. Regelverstoss melden"]
```
