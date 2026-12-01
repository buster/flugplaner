# Use case: search-flight-segments

## Level

!

## Actors

- `Urlaubsplaner` (Primary)
- Supporting: `Externe Flugdaten-Quelle`

## Goal

`Urlaubsplaner` uebernimmt aktuelle direkte `Flugsegment`e fuer eine Teilstrecke unter Einhaltung des Kontingents in den Bestand.

## Trigger

`Urlaubsplaner` waehlt Teilstrecke, Datumsfenster und optional den Wochenflugplan-Filter und startet die Suche.

## Preconditions

- Ein `Reiseplan` mit Zielkandidaten existiert.
- Ein `Abfragekontingent` ist konfiguriert.

## Rules

- **R1:** Vor dem Abruf wird die benoetigte Anfragezahl berechnet und gegen das Restkontingent geprueft; reicht es nicht, wird kein externer Aufruf gesendet.
- **R2:** Jeder Lauf wird mit Route, Zeitfenster, Anfragen, Status und Zeitstempel protokolliert.
- **R3:** Gefundene Direktfluege werden als `Flugsegment` mit Herkunft `extern` und aktuellem Preis-Snapshot uebernommen; gleiche Fluege aktualisieren den Preis ohne Notizverlust.
- **R4:** Ein Anbieterfehler wird protokolliert; bestehende Segmente bleiben unveraendert.
- **R5:** Der Wochenflugplan-Filter reduziert die angefragten Abflugtage auf die gespeicherten Wochentage.
- **R6:** Es werden nur Direktfluege uebernommen.

## Examples

- **Drei Tage:** 01.04. bis 03.04.2027 ohne Filter -> 3 Anfragen, 3 Segmente, Kontingent 3 verbraucht.
- **Wochenfilter:** Berlin-Doha Di/Do/Sa im Fenster 01.04. bis 07.04.2027 -> 3 Anfragen.
- **Blockiert:** Kontingent 2, Bedarf 3 -> Lauf blockiert, 0 externe Aufrufe.

## Main flow

1. `Urlaubsplaner` waehlt Route, Fenster und Filter; System berechnet die Anfragezahl und prueft R1.
2. System ruft die Flugdaten-Quelle ab und uebernimmt Direktfluege (R3, R6).
3. System schliesst den Lauf ab und zeigt Zusammenfassung und Kontingentstatus.

## Extensions

- 1a: Kontingent reicht nicht -> blockierter Lauf, Hinweis; protects Minimal guarantee und R1.
- 2a: Anbieterfehler -> fehlgeschlagener Lauf, bestehende Segmente bleiben; protects Minimal guarantee.

## Minimal guarantee

Das Kontingent wird nicht ueberschritten; ein blockierter oder fehlgeschlagener Lauf loescht keine bestehenden Segmente oder Notizen.

## Success guarantee

Gefundene Direktfluege liegen als externe Segmente mit aktuellem Preis-Snapshot vor; der Lauf ist protokolliert.

## Personas

- `travel-planner--stopover-optimizer`
- `operator--self-hoster`
- `external-provider--flight-api-and-airline`

## Capabilities

- search-flight-segments

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| search-flight-segments | Eine Teilstrecke automatisch suchen | Flugsegmente fuer Berlin nach Bangkok automatisch suchen |

## Includes

- none

## Extends

- none

## Out of scope

- Kontingent aendern (owned by `configure-query-quota`).
- Reale HTTP-Anbindung; der lokale Zwilling bildet die Quelle ab.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Route und Fenster waehlen, Kontingent pruefen"]
    S1 --> C{"Genug Kontingent?"}
    C -->|Nein| E1["1a. Blockiert"]
    C -->|Ja| S2["2. Anbieter abfragen"]
    S2 --> F{"Fehler?"}
    F -->|Ja| E2["2a. Fehlgeschlagen"]
    F -->|Nein| S3["3. Segmente uebernehmen"]
```
