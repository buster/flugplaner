# Use Case: UC-01: Reiseplan festlegen (`configure-travel-plan`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` legt einen `Reiseplan` fuer eine Familienreise mit Startort, Reisezeitraum, Personenzahl, `Zielkandidat`en sowie Stopover- und Nachtflug-Kriterien konsistent fest.

## Trigger

`Urlaubsplaner` legt einen neuen `Reiseplan` an oder oeffnet einen bestehenden `Reiseplan` zum Aendern seiner Kriterien oder `Zielkandidat`en.

## Preconditions

- Fuer das Aendern eines bestehenden `Reiseplan`s existiert der gewaehlte `Reiseplan` im Bestand.
- Fuer das Neuanlegen bestehen keine fachlichen Vorbedingungen.

## Rules

- **R1 (Startort):** Genau ein gueltiger Startort (Stadt oder Flughafen-Gruppe, z. B. `Berlin / BER`) ist Pflicht.
- **R2 (Reisezeitraum):** Fruehestes Hinreisedatum liegt vor oder gleich spaetestem Rueckreisedatum; optionale Mindest- und Hoechstreisedauer in Tagen erfuellen `min <= max` und passen in den Zeitraum.
- **R3 (Familien-Personenzahl):** Die Personenzahl ist eine ganze Zahl `>= 1` (fuer die Berechnung von Familien-Gesamtpreisen).
- **R4 (Stopover-Grenzen):** Maximale Stopover-Anzahl pro Richtung ist `>= 0` (Standard: `1`); minimale und maximale Aufenthaltsdauer am `Stopover` in Stunden oder Tagen erfuellen `min <= max` (Standard: `24h` bis `72h`, entsprechend 1 bis 2 vollen Tagen); abweichender Rueckflug-`Stopover` ist als Regel konfigurierbar (Standard: erforderlich).
- **R5 (Streckenmitte-Korridor):** Der zulaessige Korridor fuer "ungefaehr auf halber Strecke" ist konfigurierbar (Standard: `30%` bis `70%` der Grosskreis-Direktdistanz und maximal `25%` Umweg ueber den `Stopover`).
- **R6 (Nachtflug-Praeferenz):** Die `Nachtflug`-Praeferenz fuer Langstrecken (Mindestflugdauer fuer Langstrecke, Standard: `>= 6h`, Nachtflug-Zeitfenster z. B. Abflug abends / Flugzeit ueberwiegend zwischen `22:00` und `06:00` Ortszeit) ist im `Reiseplan` hinterlegt.
- **R7 (Zielkandidaten):** Jeder `Zielkandidat` im `Reiseplan` ist ungleich dem Startort und innerhalb desselben `Reiseplan`s eindeutig; wird ein `Zielkandidat` entfernt, werden dessen zugeordnete Stopover-Freigaben im selben `Reiseplan` mit bereinigt.

## Examples

1. **Neuer Familien-Reiseplan Fruehjahr 2027:**
   - Eingabe: Name `Fruehjahr 2027`, Startort `BER` (Berlin), Zeitraum `2027-03-20` bis `2027-04-25`, Reisedauer `14` bis `21` Tage, Personenzahl `4`, Zielkandidaten `MIA` (Miami), `BKK` (Bangkok), `AKL` (Auckland), max. `1` Stopover je Richtung, Aufenthalt `1` bis `2` Tage, abweichender Rueckflug-Stopover `ja`, Langstrecke ab `6h` bevorzugt als `Nachtflug`.
   - Ergebnis: `Reiseplan` wird gespeichert; `ReiseplanAngelegt` und fuer jedes Ziel `ZielkandidatHinzugefuegt` werden ausgeloest; `Routenvergleich` ist initial leer.
2. **Ungueltiger Zeitraum abgelehnt:**
   - Eingabe: Startdatum `2027-04-25`, Enddatum `2027-03-20`.
   - Ergebnis: Speicherung wird mit konkretem Hinweis auf die Zeitraum-Regel (`R2`) abgelehnt; bestehender `Reiseplan` bleibt unveraendert.
3. **Zielkandidat entfernen:**
   - Eingabe: `MIA` wird aus `Fruehjahr 2027` entfernt, nachdem dort bereits `KEF` und `JFK` als Stopovers freigegeben waren.
   - Ergebnis: `MIA` und die nur fuer `MIA` freigegebenen Stopovers werden aus `Fruehjahr 2027` entfernt (`ZielkandidatEntfernt`); `BKK` und `AKL` sowie bereits gespeicherte `Flugsegment`e im globalen Bestand bleiben unberuehrt.

## Main flow

1. `Urlaubsplaner` gibt Bezeichnung, Startort, Reisezeitraum, Personenzahl, Stopover-Regeln, Nachtflug-Praeferenz sowie `Zielkandidat`en an (oder aendert bestehende Werte); System prueft alle Konsistenzregeln (`R1` bis `R7`).
2. System speichert den `Reiseplan` und loest `ReiseplanAngelegt` bzw. `ReisekriterienAktualisiert` sowie `ZielkandidatHinzugefuegt` / `ZielkandidatEntfernt` aus.
3. System aktualisiert abhaengige `Stopover-Vorschlaege` und den `Routenvergleich` und bestaetigt dem `Urlaubsplaner` den gespeicherten `Reiseplan`.

## Extensions

- 1a: Ein Kriterium verletzt `R1` bis `R7` (z. B. Enddatum vor Startdatum, Personenzahl `0`, Zielkandidat entspricht Startort) -> System meldet jede Regelverletzung konkret und speichert nichts; protects Minimal guarantee.
- 2a: Ein `Zielkandidat` wird entfernt, fuer den bereits Stopover-Freigaben im `Reiseplan` bestehen -> System bereinigt diese zielgebundenen Freigaben atomar im selben `Reiseplan`; protects Minimal guarantee und `R7`.

## Minimal guarantee

Ein fehlerhafter Speichervorgang hinterlaesst keinen halb gespeicherten oder inkonsistenten `Reiseplan`; bestehende `Flugsegment`e und gespeicherte `Flugroute`n gehen durch eine Kriterienaenderung nicht verloren.

## Success guarantee

Der `Reiseplan` liegt mit gueltigen Familien-Reisekriterien und eindeutigen `Zielkandidat`en konsistent im Bestand vor und speist `Stopover-Vorschlaege` sowie `Routenvergleich`.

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

- Auswaehlen und Freigeben konkreter `Stopover`-Staedte (owned by `UC-02`).
- Automatische Ermittlung warmer Ziellaender anhand von Klimadaten (ausgeschlossen laut `Q4`).
- Benutzerkonten und Mehrmandanten-Berechtigungen (ausgeschlossen laut `Q2`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Kriterien und Zielkandidaten erfassen"]
    S1 --> V{"Regeln R1-R7 gueltig?"}
    V -->|Ja| S2["2. Reiseplan speichern und Events ausloesen"]
    V -->|Nein| E1["1a. Konkrete Regelverletzung melden"]
    S2 --> S3["3. Stopover-Vorschlaege und Routenvergleich aktualisieren"]
```

## Scenario skeletons

- **Gueltigen Familien-Reiseplan anlegen:** Given kein Reiseplan "Fruehjahr 2027" existiert; When der Urlaubsplaner den Reiseplan ab BER fuer 4 Personen mit Zielkandidaten MIA, BKK, AKL und Stopover-Regeln 1 bis 2 Tage anlegt; Then wird der Reiseplan konsistent gespeichert und listet alle drei Zielkandidaten.
- **Ungueltige Reisekriterien ablehnen:** Given ein gueltiger Reiseplan "Fruehjahr 2027" existiert; When der Urlaubsplaner das Enddatum vor das Startdatum setzt; Then lehnt das System die Aenderung mit Hinweis auf den Zeitraum ab und bewahrt den vorherigen Stand.
- **Zielkandidat mitsamt zielgebundenen Stopover-Freigaben entfernen:** Given im Reiseplan "Fruehjahr 2027" ist MIA mit freigegebenem Stopover KEF hinterlegt; When der Urlaubsplaner den Zielkandidat MIA entfernt; Then sind MIA und dessen Stopover-Freigabe entfernt, waehrend BKK und gespeicherte Flugsegmente erhalten bleiben.

## Persona critique (`travel-planner--stopover-optimizer`)

- Familien-Personenzahl ist direkt im `Reiseplan` verankert, sodass alle nachgelagerten Preisvergleiche den Gesamtpreis fuer die Familie abbilden koennen.
- Konfigurierbarer Streckenmitte-Korridor (`R5`) verhindert, dass Transatlantik-Ziele wie Florida wegen fehlender Ozean-Drehkreuze blockiert werden.
