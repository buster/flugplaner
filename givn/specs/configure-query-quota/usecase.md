# Use case: configure-query-quota

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` legt das maximale monatliche `Abfragekontingent` fuer externe Flugdaten-Quellen fest.

## Trigger

`Betreiber` oeffnet die Kontingent-Einstellungen und setzt oder aendert das Limit.

## Preconditions

- Keine.

## Rules

- **R1:** Das Limit ist eine ganze Zahl `>= 0`; `0` pausiert alle neuen Suchen.
- **R2:** Eine Aenderung gilt sofort fuer neue Suchen; laufende Suchen behalten ihren Verbrauch.
- **R3:** Der Status zeigt Limit, Verbrauch im laufenden Monat und den naechsten Reset.
- **R4:** Bei ungueltiger Eingabe bleibt das bisherige Limit wirksam; es gibt keinen Rueckfall auf unbegrenzt.

## Examples

- **Limit 50:** Status `0 von 50 Anfragen im laufenden Monat`.
- **Pause:** Limit 0 blockiert jede Suche vor dem externen Abruf.
- **Negativ:** `-5` wird abgelehnt.

## Main flow

1. `Betreiber` gibt das Limit ein; System prueft R1.
2. System speichert das Kontingent.
3. System zeigt den aktualisierten Status.

## Extensions

- 1a: Ungueltig -> Ablehnung, altes Limit bleibt; protects Minimal guarantee.

## Minimal guarantee

Ein ungueltiger Wert aendert das Kontingent nicht.

## Success guarantee

Das neue Limit ist gespeichert und begrenzt neue Suchen.

## Personas

- `operator--self-hoster`
- `external-provider--flight-api-and-airline`

## Capabilities

- configure-query-quota

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| configure-query-quota | Ein monatliches Abfragekontingent speichern | Abfragekontingent auf 50 Anfragen pro Monat setzen |

## Includes

- none

## Extends

- none

## Out of scope

- Ausfuehren der Suche (owned by `search-flight-segments`).

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Limit eingeben"]
    S1 --> V{"R1 gueltig?"}
    V -->|Ja| S2["2. Speichern"]
    V -->|Nein| E1["1a. Ablehnen"]
```
