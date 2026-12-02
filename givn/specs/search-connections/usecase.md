# Use case: search-connections

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` findet direkte, Ein-Stopp- und Zwei-Stopp-Verbindungen zwischen zwei Flughaefen aus dem gespeicherten Bestand.

## Trigger

`Urlaubsplaner` waehlt Startort, Ziel und maximale Stopps und startet die Suche.

## Preconditions

- Start- und Zielflughafen stehen im Verzeichnis.

## Rules

- **R1:** Die Suche ist rein lesend.
- **R2:** Eine Direktverbindung ist eine aktive gespeicherte Strecke Start -> Ziel. Existiert nur Ziel -> Start, erscheint sie als `abgeleitet`.
- **R3:** Eine Ein-Stopp-Verbindung besteht aus zwei aktiven Teilstrecken Start -> Drehkreuz und Drehkreuz -> Ziel. Jede Teilstrecke ist `direkt` oder `abgeleitet`.
- **R4:** Bei maximal 0 Stopps erscheinen nur Direktverbindungen; bei maximal 1 Stopp erscheinen Direktverbindungen und Ein-Stopp-Verbindungen; bei maximal 2 Stopps zusaetzlich Zwei-Stopp-Verbindungen.
- **R5:** Jede Teilstrecke zeigt Airline, taegliche Fluege, Saison und Dauer, soweit gespeichert, sowie das Kennzeichen `direkt` oder `abgeleitet`.
- **R6:** Ohne Treffer nennt die Anwendung den Grund.
- **R7:** Start und Ziel muessen verschieden sein; maximal 0, 1 oder 2 Stopps sind zulaessig.
- **R8:** Ein unbekannter Flughafen wird mit einem Hinweis abgelehnt.
- **R9:** Eine Zwei-Stopp-Verbindung besteht aus drei aktiven Teilstrecken Start -> erstes Drehkreuz -> zweites Drehkreuz -> Ziel; die Drehkreuze sind verschieden und weder Start noch Ziel. Jede Teilstrecke ist `direkt` oder `abgeleitet`; die Verbindung ist `verbunden (abgeleitet)`, wenn mindestens eine Teilstrecke abgeleitet ist. Hoechstens 100 Kandidaten werden nach den beiden Drehkreuz-Codes sortiert angezeigt.

## Examples

- **Direkt:** BER-DXB wird bei der Suche BER -> DXB als Direktverbindung gefunden.
- **Ein Stopp:** BER-DXB und AKL-DXB ergeben BER -> DXB -> AKL; die zweite Teilstrecke ist `abgeleitet`.
- **Ohne Stopp:** Dieselbe Suche mit maximal 0 Stopps zeigt keine Ein-Stopp-Verbindung.
- **Zwei Stopps:** BER-DOH, DOH-MEL und MEL-CHC ergeben BER -> DOH -> MEL -> CHC; die Verbindung ist direkt.
- **Unbekannt:** Ein unbekannter Zielcode wird mit Hinweis abgelehnt.

## Main flow

1. `Urlaubsplaner` gibt Start, Ziel und maximale Stopps ein.
2. System liest die aktiven Flugverbindungen und bildet Direkt-, Ein-Stopp- und Zwei-Stopp-Kandidaten.
3. System zeigt die Kandidaten mit Teilstrecken, Kennzeichen und Hinweis zu abgeleiteten Richtungen.

## Extensions

- 2a: Keine Verbindung oder ungueltige Eingabe -> Hinweis; protects Success guarantee.

## Minimal guarantee

Die Suche veraendert keinen Bestand und ruft keine externe Quelle ab.

## Success guarantee

Alle aktiven Direkt-, Ein-Stopp- und Zwei-Stopp-Kombinationen im gewaehlten Rahmen sind mit ihren Teilstrecken und ihrer Richtungsherkunft sichtbar.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- search-connections

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| search-connections | Verbindungen suchen | Ein-Stopp-Verbindung von Berlin nach Auckland anzeigen |

## Includes

- none

## Extends

- none

## Out of scope

- Buchung, Preise, Datumsangaben, Verfuegbarkeit, mehr als zwei Stopps, automatische Pruefung abgeleiteter Richtungen.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Start, Ziel, max. Stopps"]
    S1 --> C["2. Direkt-, Ein- und Zwei-Stopp-Kandidaten bilden"]
    C --> V{"Treffer?"}
    V -->|Ja| S2["3. Tabelle mit Richtungsherkunft"]
    V -->|Nein| E1["2a. Hinweis"]
```
