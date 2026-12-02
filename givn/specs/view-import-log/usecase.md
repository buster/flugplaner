# Use case: view-import-log

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` sieht die letzten Importlaeufe mit Zeitpunkt, Typ, Subjekt, Zahlen und Fehlern.

## Trigger

`Betreiber` oeffnet die Seite `Importe`.

## Preconditions

- Keine.

## Rules

- **R1:** Die Liste ist rein lesend, neueste zuerst, maximal 50 Eintraege.
- **R2:** Jeder Eintrag nennt Typ (`Flughaefen`, `BER-Ziele`, `Streckennetz`), Subjekt, Zeitpunkt, neu, aktualisiert, uebersprungen, Fehler und ob der Cache gegriffen hat.
- **R3:** Ein fehlender Protokolldateiinhalt ergibt eine leere Liste, keinen Fehler.

## Examples

- **Netzwerkimport:** Eintrag `Streckennetz`, `BER 2027-07-15`, 3 neu, 115 aktualisiert, 0 Fehler, `Cache: nein`.
- **Cache-Treffer:** Derselbe Import zeigt `Cache: ja` und 0/0.

## Main flow

1. `Betreiber` oeffnet `/imports`.
2. System liest das Protokoll und zeigt die Eintraege.

## Extensions

- 1a: Protokoll nicht lesbar -> leere Liste mit Hinweis; protects Minimal guarantee.

## Minimal guarantee

Das Oeffnen des Protokolls veraendert keinen Bestand.

## Success guarantee

Die letzten Importlaeufe sind mit ihren Zahlen sichtbar.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- view-import-log

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| view-import-log | Das Importprotokoll oeffnen | Importprotokoll anzeigen |

## Includes

- none

## Extends

- none

## Out of scope

- Loeschen, Exportieren, automatische Aktualisierung.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Importe oeffnen"]
    S1 --> S2["2. Protokoll lesen und anzeigen"]
```
