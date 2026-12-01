# Use case: track-external-booking

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` schreibt den externen Buchungsstatus der Segmente einer `Flugroute` bis zum Abschluss fort.

## Trigger

`Urlaubsplaner` erfasst fuer ein Segment eine externe Buchung oder setzt sie zurueck.

## Preconditions

- Eine gespeicherte `Flugroute` existiert (`organize-saved-route`).

## Rules

- **R1:** Die Buchung erfolgt extern; die Anwendung zeigt den Snapshot-Zeitpunkt und getrennte Tickets, keine Preisgarantie.
- **R2:** Jedes Segment hat Status `offen` oder `extern gebucht`, optional PNR, Plattform und tatsaechlich gezahlten Familienbetrag.
- **R3:** Sind alle Segmente gebucht, ist die Route `vollstaendig gebucht`; bei einzelnen Buchungen `teilweise gebucht`.
- **R4:** Bezahlte und offene Betraege werden getrennt angezeigt.
- **R5:** Ein Segment kann zurueckgesetzt werden; der Routenstatus folgt konsistent.

## Examples

- **Teilbuchung:** Zwei von vier Segmenten mit PNR QTR99A und 4180 EUR buchen -> `teilweise gebucht (2/4)`.
- **Abschluss:** Die restlichen zwei buchen -> `vollstaendig gebucht (4/4)`.
- **Zuruecksetzen:** Ein Segment zuruecksetzen -> `teilweise gebucht (3/4)`.

## Main flow

1. `Urlaubsplaner` oeffnet die gespeicherte Route und erfasst Buchung oder Ruecksetzung fuer ein Segment.
2. System prueft R2, speichert den Status und berechnet R3/R4.
3. System zeigt den neuen Routenstatus und die Summen.

## Extensions

- 1a: Negativer gezahlter Betrag -> Ablehnung, kein Statuswechsel; protects Minimal guarantee.

## Minimal guarantee

Kein Statuswechsel ohne gueltige Eingabe; `vollstaendig gebucht` ist nur bei allen Segmenten gebucht wahr.

## Success guarantee

Der Buchungsstatus und die Summen der Route sind konsistent gespeichert.

## Personas

- `travel-planner--stopover-optimizer`
- `external-provider--flight-api-and-airline`

## Capabilities

- track-external-booking

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| track-external-booking | Ein Segment als extern gebucht markieren | Erstes Segment als extern gebucht markieren |

## Includes

- none

## Extends

- none

## Out of scope

- Zahlung und Ticketausstellung.
- Aenderung der Segmentkette.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Segmentbuchung erfassen"]
    S1 --> V{"Betrag gueltig?"}
    V -->|Ja| S2["2. Status und Summen aktualisieren"]
    V -->|Nein| E1["1a. Ablehnung"]
```
