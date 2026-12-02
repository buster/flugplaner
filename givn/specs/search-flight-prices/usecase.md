# Use case: search-flight-prices

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` erhaelt fuer eine ausgewaehlte Route mit einem bis drei Legs aktuelle Preise je Leg von SerpApi und/oder Ignav.

## Trigger

`Urlaubsplaner` waehlt in der Verbindungssuche einen Kandidaten und startet `Preise suchen`.

## Preconditions

- Die Route enthaelt einen bis drei gueltige Legs.
- Mindestens ein Preisanbieter ist mit API-Key konfiguriert.
- Fuer den gewaehlten Anbieter ist Kontingent frei.

## Rules

- **R1:** Die Preissuche ist rein lesend gegenueber dem Flugbestand; sie ruft externe Preisquellen auf.
- **R2:** Jedes Leg wird als One-Way-Suche mit eigenem Datum abgefragt; eine Suche kann bis zu sechs Legs enthalten, zum Beispiel Hin- und Rueckrichtung mit je einem Stopover.
- **R3:** Anbieter sind SerpApi und Ignav; ausgewaehlt wird `SerpApi`, `Ignav` oder `Beide`.
- **R4:** Jede Abfrage traegt Datum, Erwachsene, Kinder, Handgepaeck, Aufgabegepaeck, Kabinenklasse und maximale Verbindungen je Leg (0 bis 2).
- **R5:** Ergebnisse werden 12 Stunden pro Anbieter, Leg, Datum, Passagieren, Gepaeck, Kabine und maximalen Verbindungen je Leg gecacht; `Neu abrufen` umgeht den Cache.
- **R6:** Jeder Anbieter hat ein eigenes Monatskontingent; reicht es nicht, wird dieser Anbieter uebersprungen und der Grund genannt.
- **R7:** Je Leg erscheinen die Angebote nach Preis sortiert; die guenstigste Option wird markiert.
- **R8:** Die Gesamtsumme ist die Summe der guenstigsten Leg-Angebote und wird als `getrennte Buchungen` gekennzeichnet.
- **R9:** Faellt ein Anbieter aus, bleiben die Ergebnisse des anderen Anbieters sichtbar; der Fehler wird genannt.
- **R10:** Eine ungueltige Route, ein ungueltiges Datum oder ungueltige Passagier-/Gepaeckzahlen werden abgelehnt.
- **R11:** Buchungslinks sind nicht Teil dieses Changes.
- **R12:** Die Planseite zeigt fuer jede freigegebene Hin-/Rueck-Kombination die Summe aus dem Cache, den Preisstand und das beste bekannte Angebot. Unvollstaendige Kombinationen nennen die fehlenden Legs.

## Examples

- **Zwei Stopps:** BER-DOH-MEL-CHC wird in drei Legs zerlegt; SerpApi liefert je Leg Preise, die Summe ist die getrennte Buchungsschaetzung.
- **Beide Anbieter:** Fuer BER-DOH werden SerpApi- und Ignav-Angebote nebeneinander gezeigt.
- **Cache:** Eine zweite identische Suche innerhalb von 12 Stunden verbraucht keine Anfrage.
- **Kontingent:** SerpApi ist aufgebraucht; Ignav liefert weiterhin Preise, SerpApi wird mit Hinweis uebersprungen.
- **Nonstop:** Mit maximal 0 Verbindungen je Leg erscheint BER-DOH nonstop; mit maximal 1 erscheint zusaetzlich Pegasus via Istanbul.
- **Hin und Rueck:** BER-DXB, DXB-AKL, AKL-PEK und PEK-BER werden in einer Preissuche als vier Legs summiert.

## Main flow

1. `Urlaubsplaner` oeffnet die Preissuche aus einem Routenkandidaten.
2. System prueft Route, Anbieter, Cache und Kontingent.
3. System fragt je Leg und Anbieter die Preise ab.
4. System zeigt die sortierten Angebote je Leg und die Summe der guenstigsten Legs.

## Extensions

- 2a: Kein Anbieter konfiguriert oder Kontingent erschoepft -> Hinweis, keine Abfrage; protects Minimal guarantee.
- 3a: Ein Anbieter antwortet nicht -> Ergebnisse des anderen Anbieters und Fehlerhinweis; protects Success guarantee.

## Minimal guarantee

Eine abgelehnte oder blockierte Suche veraendert weder den Flugbestand noch den Reiseplan.

## Success guarantee

Fuer jede angefragte Leg-Anbieter-Kombination liegt entweder ein gecachtes oder frisches Angebot vor, oder der Grund fuer das Fehlen ist sichtbar.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- search-flight-prices

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| search-flight-prices | Preise fuer eine Route suchen | Preise fuer eine Zwei-Stopp-Route suchen |

## Includes

- none

## Extends

- none

## Out of scope

- Buchung und Buchungslinks.
- Durchgehende Multi-City-Tickets.
- Rueckflug und Gesamtreise.
- Automatische Suche fuer alle Kandidaten.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Route auswaehlen"]
    S1 --> C{"Anbieter, Cache, Kontingent?"}
    C -->|Nein| E1["2a. Blockiert oder Cache"]
    C -->|Ja| S2["2. Legs je Anbieter abfragen"]
    S2 --> S3["3. Angebote und Summe anzeigen"]
```
