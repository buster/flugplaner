# Use case: import-route-network

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` importiert das Direktstreckennetz eines Flughafens in den lokalen Verbindungsbestand und kann von fehlenden Treffern oder von einem Direktziel aus weitere Netze erkunden.

## Trigger

`Betreiber` waehlt auf der Netzwerkseite einen Flughafen und einen Stichtag und startet den Import, oder er nutzt den Knopf `Netzwerk laden` aus der Verbindungssuche beziehungsweise aus einem Direktziel der Netzwerkseite.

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
- **R7 (Fehlende Treffer):** Hat die Verbindungssuche keinen Treffer, bietet sie je einen Knopf fuer Start- und Zielflughafen an, der das jeweilige Netzwerk importiert und die Direktziele zeigt. Ein Ruecklink fuehrt zur vorherigen Suche.
- **R8 (Direktziel erkunden):** Jede Zeile der Netzwerkseite traegt einen Knopf `Netzwerk laden`, der das Netzwerk des Ziels importiert und dessen Direktziele zeigt. Die Anwendung importiert nicht ohne diesen Klick.

## Examples

- **BER im Juli:** Import liefert Doha mit Qatar Airways und 1,4 taeglichen Fluegen; die Verbindung traegt Saison `Sommer`, Quelle `aerodatabox`.
- **Key fehlt:** Bericht `AERODATABOX_API_KEY ist nicht gesetzt`, keine Anfrage.
- **Kontingent 0:** Bericht `Abfragekontingent erschoepft`, keine Anfrage.
- **CHC erkunden:** Die Verbindungssuche BER -> CHC bietet `Netzwerk von Christchurch (CHC) laden` an; der Import zeigt Direktziele wie SYD, und `Netzwerk laden` in der SYD-Zeile zeigt die Ziele ab SYD.

## Main flow

1. `Betreiber` waehlt Flughafen und Stichtag und startet den Import, oder er nutzt einen der beiden `Netzwerk laden`-Einstiege.
2. System prueft Key und Kontingent, ruft AeroDataBox ab und parst die Routen.
3. System upsertet die Verbindungen und zeigt Bericht und Netzwerkliste; Direktziele sind erneut expandierbar.

## Extensions

- 2a: Key fehlt, Kontingent 0, HTTP-Fehler oder leere Antwort -> Bericht mit Grund, Bestand unveraendert; protects Minimal guarantee.

## Minimal guarantee

Ein fehlgeschlagener Import veraendert keine bestehende Verbindung.

## Success guarantee

Die Routen des Flughafens liegen als aktive Verbindungen mit Quelle, Saison und Frequenz vor; die Netzwerkseite zeigt sie und laesst jedes Direktziel weiter erkunden.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- import-route-network

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| import-route-network | Ein Streckennetz importieren | Streckennetz fuer Berlin importieren |
| import-route-network | Aus der Verbindungssuche ein Netzwerk laden | Netzwerk aus der Verbindungssuche laden |
| import-route-network | Von einem Direktziel aus das Netzwerk laden | Netzwerk von einem Direktziel aus erweitern |

## Includes

- none

## Extends

- none

## Out of scope

- Rueckrichtung, Live-Preise, automatische Aktualisierung, automatische rekursive Expansion ohne Klick, Suche mit zwei Stopps.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Flughafen und Stichtag waehlen"]
    S1 --> C{"Key und Kontingent?"}
    C -->|Nein| E1["2a. Blockiert"]
    C -->|Ja| S2["2. AeroDataBox abrufen"]
    S2 --> S3["3. Verbindungen upserten und anzeigen"]
```
