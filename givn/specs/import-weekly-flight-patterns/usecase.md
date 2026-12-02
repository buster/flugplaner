# Use case: import-weekly-flight-patterns

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` importiert aus einer Beispielwoche die Wochentagsmuster je Strecke und Airline.

## Trigger

`Betreiber` waehlt auf `Wochenflugplaene` einen Flughafen und einen Wochenstart und startet den Import.

## Preconditions

- Der Flughafen steht im Verzeichnis.
- `AERODATABOX_API_KEY` ist gesetzt.
- Mindestens 14 Anfragen Kontingent sind frei.

## Rules

- **R1:** Es werden 14 Fenster abgefragt: sieben Tage, je 00:00-11:59 und 12:00-23:59 Ortszeit.
- **R2:** Jeder Flug wird nach Strecke, Airline und Abflugzeit (HH:MM) gruppiert; die Wochentage werden gesammelt.
- **R3:** Gespeichert werden Wochentage, typische Abflug-/Ankunftszeit, Dauer, Nachtflug, Quelle `aerodatabox`, Beispielwoche, Saison und `lastSeen`.
- **R4:** Der Import verbraucht 14 Anfragen; reicht das Kontingent nicht, wird nichts abgerufen.
- **R5:** Sind Muster desselben Flughafens und derselben Beispielwoche juenger als 7 Tage, wird nichts abgerufen; `Neu abrufen` erzwingt es.
- **R6:** Ziele ohne Verzeichniseintrag werden gemeldet und uebersprungen.

## Examples

- **Auckland:** FIDS-Woche 15.02.2027 ergibt `AKL -> DOH`, Qatar Airways, Dienstag 18:00, Dauer 15h 55m.
- **Mehrere Tage:** Ein Flug, der Montag und Freitag fliegt, wird zu einem Muster mit beiden Wochentagen.
- **Kontingent 13:** Import blockiert, 0 Calls.

## Main flow

1. `Betreiber` waehlt Flughafen und Wochenstart.
2. System prueft Cache, Key und Kontingent, ruft 14 Fenster ab.
3. System gruppiert Fluege, upsertet Wochenmuster und zeigt Bericht und Liste.

## Extensions

- 2a: Key fehlt, Kontingent reicht nicht, API-Fehler -> Bericht, Bestand unveraendert; protects Minimal guarantee.

## Minimal guarantee

Ein fehlgeschlagener Import veraendert keine bestehenden Wochenmuster.

## Success guarantee

Die Muster der Beispielwoche liegen mit Wochentagen und Zeiten im Bestand und sind in der Liste sichtbar.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- import-weekly-flight-patterns

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| import-weekly-flight-patterns | Eine Beispielwoche importieren | Wochenmuster fuer Auckland importieren |

## Includes

- none

## Extends

- none

## Out of scope

- Preise, Buchung, Rueckrichtung, automatische Aktualisierung.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Flughafen und Woche waehlen"]
    S1 --> C{"Cache, Key, 14 Anfragen?"}
    C -->|Nein| E1["2a. Blockiert"]
    C -->|Ja| S2["2. 14 Fenster abfragen"]
    S2 --> S3["3. Muster upserten und anzeigen"]
```
