# Use case: configure-travel-plan

## Level

!

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` legt einen `Reiseplan` fuer eine Familienreise mit Startort, Reisezeitraum, Personenzahl, `Zielkandidat`en sowie Stopover- und `Nachtflug`-Kriterien konsistent fest.

## Trigger

`Urlaubsplaner` legt einen neuen `Reiseplan` an oder oeffnet einen bestehenden `Reiseplan` zum Aendern seiner Kriterien oder `Zielkandidat`en.

## Preconditions

- Fuer das Aendern eines bestehenden `Reiseplan`s existiert der gewaehlte `Reiseplan` im Bestand.
- Fuer das Neuanlegen bestehen keine fachlichen Vorbedingungen.
- Das Flughafen-Verzeichnis enthaelt Startort und alle `Zielkandidat`en mit gueltigen Koordinaten.

## Rules

- **R1 (Startort):** Genau ein Flughafen aus dem Flughafen-Verzeichnis ist als Startort gewaehlt.
- **R2 (Reisezeitraum):** Fruehestes Hinreisedatum liegt vor oder gleich spaetestem Rueckreisedatum; die optionale Mindest- und Hoechstreisedauer in Tagen erfuellt `min <= max`.
- **R3 (Familien-Personenzahl):** Die Personenzahl ist eine ganze Zahl `>= 1`.
- **R4 (Stopover-Grenzen):** Maximale Stopover-Anzahl pro Richtung ist `>= 0` (Standard `1`); minimale und maximale Aufenthaltsdauer am `Stopover` in Stunden erfuellen `min <= max` (Standard `24` bis `72`).
- **R5 (Streckenmitte-Korridor):** Korridor-Unter- und Obergrenze liegen zwischen `0` und `100` Prozent der Direktdistanz mit `min <= max` (Standard `30` bis `70`); die Umweggrenze liegt zwischen `0` und `100` Prozent (Standard `25`).
- **R6 (Nachtflug-Praeferenz):** Mindestdauer fuer Langstrecken (`>= 0`, Standard `6` Stunden) und das Nachtfenster sind im `Reiseplan` hinterlegt.
- **R7 (Zielkandidaten):** Jeder `Zielkandidat` ist ungleich dem Startort und innerhalb desselben `Reiseplan`s eindeutig; wird ein `Zielkandidat` entfernt, werden dessen zugeordnete `Stopover`-Freigaben im selben `Reiseplan` mit entfernt.
- **R8 (Eindeutiger Name):** Der Name des `Reiseplan`s ist nicht leer und im Bestand eindeutig.

## Examples

- **Neuer Familien-Reiseplan Fruehjahr 2027:** Eingabe Name `Fruehjahr 2027`, Startort `BER` (Berlin), Zeitraum `2027-03-20` bis `2027-04-25`, Reisedauer `14` bis `21` Tage, Personenzahl `4`, `Zielkandidat`en `MIA` (Miami), `BKK` (Bangkok), `AKL` (Auckland), Standard-Stopover-Regeln und Standard-Korridor; Ergebnis `Reiseplan` wird gespeichert, `ReiseplanAngelegt` und fuer jedes Ziel `ZielkandidatHinzugefuegt` werden ausgeloest.
- **Ungueltiger Zeitraum abgelehnt:** Eingabe Startdatum `2027-04-25`, Enddatum `2027-03-20`; Ergebnis Ablehnung mit `Das Enddatum liegt vor dem Startdatum`, der bestehende `Reiseplan` bleibt unveraendert.
- **Zielkandidat entfernen:** `MIA` wird aus `Fruehjahr 2027` entfernt, nachdem dort `PDL` und `JFK` als `Stopover` freigegeben waren; Ergebnis `MIA` und seine `Stopover`-Freigaben verschwinden, `BKK` und `AKL` bleiben unveraendert.

## Main flow

1. `Urlaubsplaner` erfasst Name, Startort, Reisezeitraum, Personenzahl, Stopover-Regeln, Korridor, `Nachtflug`-Praeferenz und `Zielkandidat`en; System prueft `R1` bis `R8`.
2. System speichert den `Reiseplan` und loest `ReiseplanAngelegt` bzw. `ReisekriterienAktualisiert` sowie `ZielkandidatHinzugefuegt` bzw. `ZielkandidatEntfernt` aus.
3. System zeigt den gespeicherten `Reiseplan` mit allen Kriterien und `Zielkandidat`en an.

## Extensions

- 1a: Ein Kriterium verletzt `R1` bis `R8` -> System meldet die konkrete Regelverletzung und speichert nichts; protects Minimal guarantee.
- 1b: Ein `Zielkandidat` wird entfernt, fuer den `Stopover`-Freigaben bestehen -> System entfernt die zielgebundenen Freigaben atomar im selben `Reiseplan`; protects Minimal guarantee und `R7`.

## Minimal guarantee

Ein fehlerhafter Speichervorgang hinterlaesst keinen halb gespeicherten oder inkonsistenten `Reiseplan`; bestehende Daten anderer `Reiseplan`e bleiben unveraendert.

## Success guarantee

Der `Reiseplan` liegt mit gueltigen Familien-Reisekriterien und eindeutigen `Zielkandidat`en konsistent im Bestand vor und bleibt ueber einen Neustart der Anwendung erhalten.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- configure-travel-plan

## Interactions

| Capability | Consumer action | E2E scenario |
|---|---|---|
| configure-travel-plan | Einen neuen Reiseplan im Formular anlegen und absenden | Familien-Reiseplan anlegen |
| configure-travel-plan | Einen bestehenden Reiseplan bearbeiten und speichern | Reiseplan-Kriterien aendern |

## Includes

- none

## Extends

- none

## Out of scope

- Freigeben konkreter `Stopover`-Staedte (owned by `select-halfway-stopovers`).
- Klimadatenbasierte Zielsuche (abgelehnt in `Q4` der Ideation `stopover-flight-planning`).
- Benutzerkonten und Mehrbenutzerbetrieb (abgelehnt in `Q2` der Ideation `stopover-flight-planning`).
- Loeschen eines `Reiseplan`s.

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Kriterien und Zielkandidaten erfassen"]
    S1 --> V{"Regeln R1-R8 gueltig?"}
    V -->|Ja| S2["2. Reiseplan speichern und Ereignisse ausloesen"]
    V -->|Nein| E1["1a. Konkrete Regelverletzung melden"]
    S2 --> S3["3. Gespeicherten Reiseplan anzeigen"]
```
