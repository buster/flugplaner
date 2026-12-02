# Use case: import-ber-destinations

## Level

!

## Actors

- `Betreiber` (Primary)

## Goal

`Betreiber` importiert die BER-Zielliste als Flugverbindungen ab Berlin.

## Trigger

`Betreiber` startet den BER-Import auf der Verbindungsseite.

## Preconditions

- Die BER-Zielliste ist erreichbar oder als lokale Datei konfiguriert.
- Berlin (BER) steht im Flughafen-Verzeichnis.

## Rules

- **R1:** Quelle ist die feste BER-Seite; lokale Dateien sind fuer Tests erlaubt.
- **R2:** Jede Tabellenzeile mit Flughafencode(s), Airline und Flugzeit erzeugt fuer jeden Code eine Verbindung BER -> Ziel.
- **R3:** Airline wird ohne Klammerzusaetze gespeichert; Flugzeit wird in Minuten uebernommen.
- **R4:** Gleiche Strecken werden aktualisiert, nicht dupliziert.
- **R5:** Ziele ohne Verzeichniseintrag werden gemeldet und uebersprungen; andere Zeilen werden gespeichert.
- **R6:** Die Rueckrichtung wird nicht angelegt.

## Examples

- **Doha:** Zeile `Doha | DOH | Qatar Airways | 5:40 h` -> BER-DOH, Qatar Airways, 340 Minuten.
- **Mehrere Codes:** `Istanbul | IST, SAW | ...` -> BER-IST und BER-SAW.
- **Unbekannt:** `XRY` fehlt im Verzeichnis -> Fehlerzeile, andere Ziele gespeichert.

## Main flow

1. `Betreiber` startet den Import.
2. System laedt die Seite, parst Tabellen und prueft die Ziele.
3. System legt neue Verbindungen an oder aktualisiert bestehende und zeigt den Bericht.

## Extensions

- 2a: Download- oder Parsefehler -> Bericht mit Fehler, Bestand unveraendert; protects Minimal guarantee.

## Minimal guarantee

Ein fehlgeschlagener Import veraendert den Verbindungsbestand nicht.

## Success guarantee

Alle aufloesbaren BER-Ziele liegen als aktive Verbindungen mit Airline und Flugzeit vor; der Bericht nennt Zahlen und Fehler.

## Personas

- `operator--self-hoster`
- `travel-planner--stopover-optimizer`

## Capabilities

- import-ber-destinations

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| import-ber-destinations | Die BER-Zielliste importieren | BER-Zielliste importieren |

## Includes

- none

## Extends

- none

## Out of scope

- Andere Flughaefen, Rueckrichtung, konkrete Flugtage.

## Diagram

```mermaid
flowchart LR
    B(["Betreiber"]) --> S1["1. BER-Import starten"]
    S1 --> P["2. Seite laden und Tabellen parsen"]
    P --> V{"Ziel im Verzeichnis?"}
    V -->|Ja| S2["3. Verbindung speichern"]
    V -->|Nein| E1["2a. Fehler melden"]
```
