# Use case: import-airport-directory

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` importiert die internationale Flughafenliste im UI und stellt sie den Formularen zur Verfuegung.

## Trigger

`Betreiber` oeffnet die Flughafenseite und startet den Import.

## Preconditions

- Die Anwendung erreicht die konfigurierte CSV-Quelle (oder eine lokale Datei).

## Rules

- **R1:** Quelle ist die konfigurierte OurAirports-CSV.
- **R2:** Importiert werden Zeilen mit `iata_code`, `scheduled_service=yes` und `type=large_airport`.
- **R3:** Bestehende Flughaefen werden aktualisiert; bestehende `hub`-Kennzeichen bleiben. Neue Flughaefen sind `hub=false`.
- **R4:** Die Datei wird atomar geschrieben; danach laedt das Verzeichnis neu, ohne Prozessneustart.
- **R5:** Der Bericht nennt neu, aktualisiert, gesamt, Hubs und Fehler. Ein Fehler laesst den Bestand unveraendert.
- **R6:** Jedes Formularfeld fuer Flughaefen nutzt die serverseitige Suche; die Eingabe `Stadt (IATA)` oder `IATA` wird serverseitig aufgeloest.
- **R7:** Der Import speichert neben IATA, Stadt, Land und Koordinaten auch Name, Region (`iso_region`), Kontinent, Hoehe, `ident`, ICAO-Code, Homepage, Wikipedia-Link, Keywords, Typ und Scheduled-Service. Die Felder sind optional; bestehende Eintraege ohne sie bleiben gueltig.

## Examples

- **Import:** 1.150 grosse planmaessige Flughaefen werden uebernommen; die 20 bestehenden Hubs bleiben Hubs.
- **Suche:** `Berlin` liefert `Berlin (BER)`; `BER` liefert denselben Treffer.
- **Fehler:** Ein Netzwerkfehler meldet `Import fehlgeschlagen` und laesst die 45 Fallback-Flughaefen unveraendert.

## Main flow

1. `Betreiber` oeffnet `/settings/airports` und startet den Import.
2. System laedt die CSV, filtert R2, mischt R3 und schreibt atomar.
3. System laedt das Verzeichnis neu und zeigt den Bericht.

## Extensions

- 2a: Download- oder Parsefehler -> Bericht mit Fehler, Bestand unveraendert; protects Minimal guarantee.

## Minimal guarantee

Ein fehlgeschlagener Import veraendert die Flughafenliste nicht.

## Success guarantee

Die importierten Flughaefen sind sofort in Suche und Formularen verfuegbar; der Bericht ist sichtbar.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- import-airport-directory

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| import-airport-directory | Den Flughafenimport im UI starten | Flughafenliste importieren und durchsuchen |

## Includes

- none

## Extends

- none

## Out of scope

- Auswahl der Quelle im UI.
- Automatische Aktualisierung nach Zeitplan.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. Import starten"]
    S1 --> F["2. CSV laden und filtern"]
    F --> V{"Erfolg?"}
    V -->|Ja| S2["3. Mischen, schreiben, neu laden"]
    V -->|Nein| E1["2a. Bericht mit Fehler"]
```
