# Use Case: UC-08: Flugroute organisieren (`organize-saved-route`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` organisiert eine ausgewaehlte Routen-Kombination aus dem `Routenvergleich` als gespeicherte `Flugroute` in der eigenen Favoriten- und Merkliste.

## Trigger

`Urlaubsplaner` speichert eine Kombination aus dem `Routenvergleich` als `Flugroute`, markiert oder entmarkiert eine gespeicherte `Flugroute` als Favorit, hinterlegt eine Notiz oder verwirft eine gespeicherte `Flugroute`.

## Preconditions

- Fuer das Neuspeichern liegt eine gueltige Routen-Kombination im `Routenvergleich` (`UC-07`) fuer einen bestehenden `Reiseplan` vor.
- Fuer Favorisieren, Notiz oder Verwerfen existiert die gewaehlte `Flugroute` im Bestand.

## Rules

- **R1 (Schluessige Segmentkette):** Eine `Flugroute` verweist auf genau einen `Reiseplan` und eine geordnete Kette aktiver `Flugsegment`e, die oertlich und zeitlich lueckenlos aneinander anschliessen.
- **R2 (Dubletten-Schutz):** Das erneute Speichern exakt derselben Segment-Kombination im selben `Reiseplan` legt kein Duplikat an, sondern verweist auf die bereits gespeicherte `Flugroute`.
- **R3 (Nachvollziehbarer Preis- und Regelstand):** Beim Speichern haelt die `Flugroute` die berechneten Stopover-Dauern, den `Nachtflug`-Anteil, den Familien-Gesamtpreis zum Speicherzeitpunkt sowie die aktuellen Referenzen auf die enthaltenen `Flugsegment`e fest; aendert sich spaeter der `Preis-Snapshot` eines Segments (`UC-04`, `UC-05`), zeigt die `Buchungsuebersicht` den aktuellen Preis und ggf. die Preisdifferenz.
- **R4 (Organisations-Zustaende):** Eine `Flugroute` hat einen klaren Zustand (`gespeichert`, `favorit`, `verworfen`, `teilweise gebucht`, `vollstaendig gebucht`); Favoriten-Status kann jederzeit gesetzt (`FlugrouteAlsFavoritMarkiert`) und wieder entfernt (`FavoritenMarkierungEntfernt`) werden.
- **R5 (Schutz gebuchter Routen vor versehentlichem Verwerfen):** Eine `Flugroute`, bei der bereits mindestens ein Segment als extern gebucht markiert ist (`UC-09`), darf nicht stillschweigend verworfen werden, sondern erfordert eine ausdrueckliche Bestaetigung.

## Examples

1. **Kombination als Favorit sichern und kommentieren:**
   - Eingabe: `Urlaubsplaner` speichert Route A (`BER -> DOH -> AKL -> SIN -> BER`, `7.600 EUR` fuer 4 Personen) aus dem `Routenvergleich`, markiert sie als Favorit und speichert die Notiz `Doha Museum + Singapur Gardens by the Bay`.
   - Ergebnis: `FlugrouteGespeichert`, `FlugrouteAlsFavoritMarkiert`, `RoutenNotizGespeichert`; die `Flugroute` erscheint ganz oben in der `Buchungsuebersicht` mit allen 4 Segmenten und externen Buchungslinks.
2. **Doppeltes Speichern verhindert:**
   - Eingabe: `Urlaubsplaner` klickt bei derselben 4-Segment-Kombination erneut auf Speichern.
   - Ergebnis: Keine zweite identische `Flugroute`; bestehende `Flugroute` wird geoeffnet (`R2`).
3. **Unterlegene Variante verwerfen:**
   - Eingabe: Eine gespeicherte, noch ungebuchte Alternative ueber Dubai (`8.120 EUR`) wird verworfen.
   - Ergebnis: `FlugrouteVerworfen`; sie verschwindet aus den aktiven Favoriten, waehrend die zugrundeliegenden `Flugsegment`e im Bestand bleiben.

## Main flow

1. `Urlaubsplaner` waehlt eine Kombination im `Routenvergleich` zum Speichern (oder oeffnet eine gespeicherte `Flugroute` zum Favorisieren, Kommentieren oder Verwerfen); System prueft `R1`, `R2` und `R5`.
2. System erstellt oder aktualisiert die `Flugroute` und loest das passende Ereignis (`FlugrouteGespeichert`, `FlugrouteAlsFavoritMarkiert`, `FavoritenMarkierungEntfernt`, `RoutenNotizGespeichert` oder `FlugrouteVerworfen`) aus.
3. System aktualisiert die `Buchungsuebersicht` (inkl. aktuellem Familien-Gesamtpreis und externen Buchungslinks je Segment) und bestaetigt den neuen Zustand.

## Extensions

- 1a: Exakt dieselbe Segment-Kombination ist im `Reiseplan` bereits gespeichert (`R2`) -> System legt kein Duplikat an und zeigt die bestehende `Flugroute` an; protects Minimal guarantee.
- 1b: Die zu verwerfende `Flugroute` enthaelt bereits extern gebuchte Segmente (`R5`) -> System weist auf die gebuchten Segmente hin und verwirft erst nach ausdruecklicher Bestaetigung; protects Minimal guarantee.

## Minimal guarantee

Das Organisieren oder Verwerfen einer `Flugroute` loescht niemals die zugrundeliegenden `Flugsegment`e oder den `Reiseplan` und ueberschreibt keine bereits eingetragenen externen Buchungsreferenzen ohne Bestaetigung.

## Success guarantee

Der gewuenschte Organisationszustand der `Flugroute` (gespeichert, favorisiert, kommentiert oder verworfen) ist dauerhaft in der `Buchungsuebersicht` des `Reiseplan`s festgehalten.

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

- Dynamisches Durchsuchen und Berechnen neuer Routen-Kombinationen (owned by `UC-07`).
- Eintragen externer Buchungsreferenzen je Segment (owned by `UC-09`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Kombination speichern oder Flugroute organisieren"]
    S1 --> V{"R1/R2/R5 erfuellt?"}
    V -->|Ja| S2["2. Flugroute speichern oder Zustand aendern"]
    V -->|Dublette| E1["1a. Bestehende Flugroute anzeigen"]
    V -->|Gebuchte Segmente| E2["1b. Bestaetigung vor Verwerfen einholen"]
    S2 --> S3["3. Buchungsuebersicht aktualisieren"]
```

## Scenario skeletons

- **Routenvorschlag aus dem Vergleich speichern und als Favorit markieren:** Given eine gueltige 4-Segment-Kombination erscheint im Routenvergleich; When der Urlaubsplaner sie speichert, als Favorit markiert und eine Notiz hinterlegt; Then erscheint die Flugroute mit Notiz, Einzelstrecken und Familien-Gesamtpreis als Favorit in der Buchungsuebersicht.
- **Doppeltes Speichern derselben Kombination verhindern:** Given eine Flugroute fuer genau dieselben vier Segmente ist bereits gespeichert; When der Urlaubsplaner dieselbe Kombination erneut speichert; Then bleibt es bei genau einer Flugroute ohne Duplikat.
- **Ungebuchte Flugroute verwerfen ohne Flugsegmente zu loeschen:** Given eine gespeicherte, ungebuchte Flugroute existiert; When der Urlaubsplaner sie verwirft; Then wird die Flugroute als verworfen markiert und alle zugrundeliegenden Flugsegmente bleiben im Segmentbestand erhalten.

## Persona critique (`travel-planner--stopover-optimizer`)

- Macht den direkten Vergleich der 2 bis 3 besten Familien-Favoriten inklusive eigener Notizen (z. B. Stopover-Ideen, Gepaeckregeln) und Preisveraenderungen moeglich.
