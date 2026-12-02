# Use case: import-route-network

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` importiert das Direktstreckennetz eines Flughafens in den lokalen Verbindungsbestand.

## Trigger

`Betreiber` waehlt auf der Netzwerkseite einen Flughafen und einen Stichtag und startet den Import.

## Preconditions

- Der Flughafen steht im Verzeichnis.
- `AERODATABOX_API_KEY` ist gesetzt.
- Das Abfragekontingent hat mindestens eine freie Anfrage.

## Rules

- **R1:** Quelle ist AeroDataBox RapidAPI; fehlt der Key, wird nichts abgerufen.
- **R2:** Vor dem Abruf wird eine Anfrage aus dem Kontingent verbraucht; bei 0 wird blockiert.
- **R3:** Jede Route wird als Verbindung Startflughafen -> Ziel mit Airline(s), `averageDailyFlights`, Saison und `lastSeen` gespeichert; bestehende gleiche Strecken werden aktualisiert.
- **R4:** Saison ergibt sich aus dem Stichtag und der Hemisphaere des Flughafens: Nordhalbkugel April bis Oktober Sommer, Suedhalbkugel November bis Maerz Sommer, jeweils sonst Winter.
- **R5:** Ziele ohne Verzeichniseintrag werden gemeldet und uebersprungen; andere Routen werden gespeichert.
- **R6:** Die Netzwerkseite zeigt die vorhandenen Verbindungen eines Flughafens ohne erneuten Abruf.

## Examples

- **BER im Juli:** Import liefert Doha mit Qatar Airways und 1,4 taeglichen Fluegen; die Verbindung traegt Saison `Sommer`, Quelle `aerodatabox`.
- **Key fehlt:** Bericht `AERODATABOX_API_KEY ist nicht gesetzt`, keine Anfrage.
- **Kontingent 0:** Bericht `Abfragekontingent erschoepft`, keine Anfrage.

## Main flow

1. `Betreiber` waehlt Flughafen und Stichtag und startet den Import.
2. System prueft Key und Kontingent, ruft AeroDataBox ab und parst die Routen.
3. System upsertet die Verbindungen und zeigt Bericht und Netzwerkliste.

## Extensions

- 2a: Key fehlt, Kontingent 0, HTTP-Fehler oder leere Antwort -> Bericht mit Grund, Bestand unveraendert; protects Minimal guarantee.

## Minimal guarantee

Ein fehlgeschlagener Import veraendert keine bestehende Verbindung.

## Success guarantee

Die Routen des Flughafens liegen als aktive Verbindungen mit Quelle, Saison und Frequenz vor; die Netzwerkseite zeigt sie.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- import-route-network

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| import-route-network | Ein Streckennetz importieren | Streckennetz fuer Berlin importieren |

## Includes

- none

## Extends

- none

## Out of scope

- Rueckrichtung, Live-Preise, automatische Aktualisierung.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Flughafen und Stichtag waehlen"]
    S1 --> C{"Key und Kontingent?"}
    C -->|Nein| E1["2a. Blockiert"]
    C -->|Ja| S2["2. AeroDataBox abrufen"]
    S2 --> S3["3. Verbindungen upserten und anzeigen"]
```
