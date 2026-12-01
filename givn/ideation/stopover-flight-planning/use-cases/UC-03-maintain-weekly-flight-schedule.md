# Use Case: UC-03: Wochenflugplan pflegen (`maintain-weekly-flight-schedule`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` pflegt einen wiederkehrenden `Wochenflugplan` (Airline, Strecke, Wochentage, typische Zeiten, `Nachtflug`) als strukturierte Merk- und Suchhilfe im Bestand.

## Trigger

`Urlaubsplaner` legt einen neuen `Wochenflugplan` fuer eine Direktflug-Strecke an, aktualisiert einen vorhandenen Eintrag oder archiviert einen veralteten `Wochenflugplan`.

## Preconditions

- Fuer Aktualisierung oder Archivierung existiert der betreffende `Wochenflugplan` im Bestand.
- Fuer das Neuanlegen bestehen keine fachlichen Vorbedingungen.

## Rules

- **R1 (Strecke und Airline):** Abflugort und Ankunftsort sind gueltige Flughaefen/Staedte mit `Abflugort != Ankunftsort`; der Name oder Code der Airline ist Pflicht.
- **R2 (Flugtage):** Mindestens ein Wochentag (`Mo`, `Di`, `Mi`, `Do`, `Fr`, `Sa`, `So`) ist ausgewaehlt.
- **R3 (Typische Zeiten und Dauer):** Typische Abflugzeit, typische Ankunftszeit (mit optionalem Tageswechsel `+1` / `+2`) und eine positive Flugdauer (`> 0`) sind angegeben; die Kennzeichnung als `Nachtflug` wird automatisch aus Dauer und Nachtfenster vorgeschlagen und kann vom Planer geprueft werden.
- **R4 (Klare Abgrenzung zu Flugsegment):** Ein `Wochenflugplan` enthaelt kein festes Buchungsdatum und keinen verbindlichen `Preis-Snapshot` (er speist nicht direkt die Preisberechnung im `Routenvergleich`, sondern die `Flugtage-Uebersicht` und die Tagesauswahl fuer `UC-05`).
- **R5 (Archivierung):** Ein archivierter `Wochenflugplan` erscheint nicht mehr in der aktiven `Flugtage-Uebersicht`, bleibt aber fuer Nachvollziehbarkeit erhalten.

## Examples

1. **Wochenflugplan fuer Berlin nach Doha anlegen:**
   - Eingabe: Airline `Qatar Airways`, `BER -> DOH`, Wochentage `Di, Do, Sa`, typischer Abflug `21:40`, typische Ankunft `04:55 (+1)`, Dauer `6h 15m`, `Nachtflug = ja`, Notiz `Direktflug abends ab BER`.
   - Ergebnis: `WochenflugplanErfasst`; erscheint in der `Flugtage-Uebersicht` fuer Strecken des `Reiseplan`s.
2. **Wochenflugplan ohne Wochentag abgelehnt:**
   - Eingabe: Airline `Singapore Airlines`, `SIN -> AKL`, keine Wochentage gewaehlt.
   - Ergebnis: Ablehnung mit Hinweis auf `R2`; nichts wird gespeichert.
3. **Flugtage anpassen:**
   - Eingabe: Bestehender `Wochenflugplan` `BER -> DOH` wird um `So` erweitert (`Di, Do, Sa, So`).
   - Ergebnis: `WochenflugplanAktualisiert`; die `Flugtage-Uebersicht` zeigt sofort den zusaetzlichen Sonntag.

## Main flow

1. `Urlaubsplaner` erfasst Airline, Abflug- und Ankunftsort, Wochentage, typische Zeiten, Dauer und optionale Notiz (oder waehlt einen bestehenden `Wochenflugplan` zum Bearbeiten/Archivieren); System prueft `R1` bis `R4`.
2. System speichert die Aenderung am `Wochenflugplan` und loest `WochenflugplanErfasst`, `WochenflugplanAktualisiert` oder `WochenflugplanArchiviert` aus.
3. System aktualisiert die `Flugtage-Uebersicht`, sodass passende Wochentage fuer zusammengehoerige Teilstrecken (z. B. Hin-Segment 1 + 2 Tage Stopover + Hin-Segment 2) direkt ablesbar sind.

## Extensions

- 1a: Eingabe verletzt `R1`, `R2` oder `R3` -> System nennt das fehlerhafte Feld konkret und aendert den Bestand nicht; protects Minimal guarantee.

## Minimal guarantee

Ungueltige Eingaben hinterlassen keinen inkonsistenten `Wochenflugplan`; der bestehende Bestand an `Wochenflugplan`-Eintraegen und `Flugsegment`en bleibt unveraendert.

## Success guarantee

Der `Wochenflugplan` liegt gueltig im Bestand vor (bzw. ist archiviert) und steht in der `Flugtage-Uebersicht` als Merk- und Suchhilfe zur Verfuegung.

## Personas

- `travel-planner--stopover-optimizer`

## Capabilities

- none (ideation)

## Interactions

- none (ideation)

## Includes

- none

## Extends

- none

## Out of scope

- Erfassen eines konkreten datierten Flugs mit `Preis-Snapshot` (owned by `UC-04`).
- Automatische Flugpreis-Suche ueber externe Anbieter (owned by `UC-05`).
- Berechnen exakter Familien-Gesamtpreise im `Routenvergleich` (owned by `UC-07`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Airline, Strecke, Wochentage und Zeiten angeben"]
    S1 --> V{"R1-R4 gueltig?"}
    V -->|Ja| S2["2. Wochenflugplan speichern oder archivieren"]
    V -->|Nein| E1["1a. Fehler konkret melden"]
    S2 --> S3["3. Flugtage-Uebersicht aktualisieren"]
```

## Scenario skeletons

- **Wochenflugplan mit Nachtflug-Kennzeichen anlegen:** Given kein Wochenflugplan fuer BER nach DOH mit Qatar Airways existiert; When der Urlaubsplaner BER nach DOH fuer Di, Do, Sa mit Abflug 21:40 und Ankunft 04:55 (+1) anlegt; Then wird der Wochenflugplan als Nachtflug gespeichert und in der Flugtage-Uebersicht angezeigt.
- **Wochenflugplan ohne Wochentag ablehnen:** When der Urlaubsplaner einen Wochenflugplan ohne ausgewaehlten Wochentag speichern will; Then lehnt das System die Eingabe mit Hinweis auf die Pflicht zur Wochentags-Auswahl ab.
- **Veralteten Wochenflugplan archivieren:** Given ein aktiver Wochenflugplan fuer BER nach DXB existiert; When der Urlaubsplaner diesen archiviert; Then erscheint er nicht mehr in der aktiven Flugtage-Uebersicht.

## Persona critique (`travel-planner--stopover-optimizer`)

- Erfuellt exakt den Wunsch, sich "welche Airline an welchem Tag von welcher Stadt in welche fliegt" strukturiert zu merken, ohne konkrete Preisvergleiche mit unscharfen Schaetzwerten zu verfaelschen.
