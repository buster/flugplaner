# Use case: compare-stopover-routes

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` prueft im `Routenvergleich` alle gueltigen Stopover-Kombinationen eines `Reiseplan`s, sortiert nach Familienpreis oder Gesamtbewertung.

## Trigger

`Urlaubsplaner` oeffnet den `Routenvergleich` eines `Reiseplan`s und waehlt die Sortierung.

## Preconditions

- Ein `Reiseplan` mit Zielkandidaten und freigegebenen Stopovers existiert.
- Mindestens ein aktives datiertes `Flugsegment` existiert.

## Rules

- **R1:** Der Vergleich ist rein lesend und aendert keinen Bestand.
- **R2:** Harte Strukturfilter: Abfluege im Reisezeitraum, Reisedauer innerhalb Min/Max, max. ein Stopover je Richtung, Stopover-Dauer im Aufenthaltsfenster, zeitlich lueckenlose Kette, bei Pflicht unterschiedlicher Rueckflug-Stopover, gleiche Waehrung.
- **R3:** Weiche Bewertung: Nachtflug-Anteil auf Langstrecken und Kennzeichnung manueller Stopovers ausserhalb des Korridors; beides wird sichtbar ausgewiesen.
- **R4:** Jede Route zeigt Familien-Gesamtpreis, Waehrung, Nachtflug-Anteil, Stopover-Dauern und das Alter des aeltesten Preis-Snapshots.
- **R5:** Sortierung `Familienpreis` (aufsteigend) oder `Gesamtbewertung` (Nachtflug-Anteil absteigend, dann weniger Korridor-Abweichungen, dann Preis).
- **R6:** Bei null Treffern nennt die Anwendung den Grund (fehlende Hin-/Ruecksegmente, Zeitfenster, Stopover, Waehrung).

## Examples

- **Zwei Routen:** Route A ueber Doha/Singapur fuer 6.400 EUR mit 3 von 4 Nachtfluegen; Route B ueber Dubai/Singapur fuer 6.680 EUR mit 4 von 4 Nachtfluegen. Preissortierung fuehrt A, Bewertungssortierung fuehrt B.
- **Gleicher Rueck-Stopover:** Bei Pflicht zu unterschiedlichen Staedten wird die Kombination nicht angezeigt.

## Main flow

1. `Urlaubsplaner` oeffnet den Vergleich; System liest Plan, freigegebene Stopovers und aktive Segmente.
2. System bildet Hin- und Rueckketten, wendet R2 an und berechnet R4/R5.
3. System zeigt die sortierte Liste (oder den Grund fuer null Treffer, R6).

## Extensions

- 2a: Keine gueltige Kombination -> Meldung mit Grund; protects Success guarantee.

## Minimal guarantee

Der Vergleich veraendert keinen Bestand und zeigt keine zeitlich unmoegliche Route.

## Success guarantee

Alle strukturell gueltigen Routen sind mit Familienpreis, Bewertung und gewaehlter Sortierung sichtbar (oder der Grund fuer null Treffer).

## Personas

- `travel-planner--stopover-optimizer`
- `external-provider--flight-api-and-airline`

## Capabilities

- compare-stopover-routes

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| compare-stopover-routes | Den Routenvergleich oeffnen und die Sortierung wechseln | Routenvergleich zwischen Familienpreis und Gesamtbewertung umschalten |

## Includes

- none

## Extends

- none

## Out of scope

- Speichern oder Buchen einer Route (Seed 3).
- Neue Segmente beschaffen (Seeds 2 und 4).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Vergleich oeffnen"]
    S1 --> S2["2. Ketten bilden und filtern"]
    S2 --> C{"Treffer?"}
    C -->|Ja| S3["3. Sortiert anzeigen"]
    C -->|Nein| E1["2a. Grund melden"]
```
