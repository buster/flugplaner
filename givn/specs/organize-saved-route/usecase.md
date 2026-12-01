# Use case: organize-saved-route

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` organisiert eine Routen-Kombination als gespeicherte `Flugroute` in der Favoriten- und Merkliste.

## Trigger

`Urlaubsplaner` speichert eine Vergleichszeile, markiert eine `Flugroute` als Favorit, aendert die Notiz oder verwirft sie.

## Preconditions

- Eine gueltige Routen-Kombination aus dem `Routenvergleich` existiert (`compare-stopover-routes`).

## Rules

- **R1:** Eine `Flugroute` verweist auf genau einen Reiseplan und eine geordnete, lueckenlose Segmentkette; die Segmentdaten werden als Snapshot gespeichert.
- **R2:** Dieselbe Segmentkette im selben Reiseplan erzeugt kein Duplikat.
- **R3:** Gespeichert werden Familienpreis, Stopover-Staedte, Nachtflug-Anteil und Snapshot-Zeitpunkt; spaetere Preisaktualisierungen ergaenzen den aktuellen Preis.
- **R4:** Zustaende `gespeichert`, `favorit`, `verworfen`, `teilweise gebucht`, `vollstaendig gebucht`; Favorit und Notiz sind jederzeit aenderbar.
- **R5:** Verwerfen mit mindestens einem gebuchten Segment erfordert eine ausdrueckliche Bestaetigung.

## Examples

- **Route sichern:** Route ueber Doha/Dubai (6000 EUR) speichern, Favorit setzen, Notiz `Doha Museum` hinterlegen.
- **Duplikat:** Erneutes Speichern derselben Kette zeigt die bestehende Route.
- **Verwerfen:** Eine ungebuchte Alternative wird ohne Bestaetigung verworfen; eine teilgebuchte Route verlangt die Bestaetigung.

## Main flow

1. `Urlaubsplaner` waehlt im Vergleich `Route speichern` oder bearbeitet eine gespeicherte Route.
2. System prueft R1/R2, erstellt oder aktualisiert die `Flugroute` und speichert den Snapshot.
3. System zeigt die Route in der Liste des Reiseplans.

## Extensions

- 1a: Duplikat -> bestehende Route anzeigen, kein zweiter Eintrag; protects Minimal guarantee.
- 1b: Verwerfen mit gebuchtem Segment ohne Bestaetigung -> Ablehnung mit Hinweis; protects Minimal guarantee.

## Minimal guarantee

Das Verwerfen loescht keine Segmente oder den Reiseplan; ohne Bestaetigung bleibt eine gebuchte Route erhalten.

## Success guarantee

Der gewuenschte Zustand der `Flugroute` ist dauerhaft in der Liste des Reiseplans sichtbar.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- organize-saved-route

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| organize-saved-route | Eine Vergleichszeile als Flugroute speichern | Routenvergleich-Route als Flugroute speichern |

## Includes

- none

## Extends

- none

## Out of scope

- Erneutes Berechnen des Vergleichs (owned by `compare-stopover-routes`).
- Buchungsstatus (owned by `track-external-booking`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Route speichern oder bearbeiten"]
    S1 --> V{"Duplikat oder Bestaetigung noetig?"}
    V -->|Nein| S2["2. Flugroute speichern"]
    V -->|Ja| E1["1a/1b. Bestehende Route oder Hinweis"]
```
