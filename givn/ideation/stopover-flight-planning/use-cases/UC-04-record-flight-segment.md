# Use Case: UC-04: Flugsegment manuell pflegen (`record-flight-segment`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` pflegt ein selbst recherchiertes, datiertes `Flugsegment` inklusive aktuellem `Preis-Snapshot` im Segmentbestand.

## Trigger

`Urlaubsplaner` traegt ein selbst gefundenes Flugangebot (z. B. direkt von einer Airline-Webseite) neu ein, korrigiert Daten/Preis eines gespeicherten `Flugsegment`s oder archiviert ein nicht mehr verfuegbares `Flugsegment`.

## Preconditions

- Fuer Korrektur oder Archivierung existiert das gewaehlte `Flugsegment` im Segmentbestand.
- Fuer das Neuanlegen bestehen keine fachlichen Vorbedingungen.

## Rules

- **R1 (Strecke und Zeit):** `Abflugort != Ankunftsort`; exaktes Abflugdatum mit Uhrzeit und Zeitzone sowie Ankunftsdatum mit Uhrzeit und Zeitzone sind Pflicht; die berechnete Flugdauer muss `> 0` sein.
- **R2 (Airline und Kennung):** Airline ist Pflicht; Flugnummer und externer Buchungslink sind optional, aber speicherbar.
- **R3 (Preis-Snapshot):** Preis ist `>= 0` mit Waehrung (z. B. `EUR`), Bezugsbasis (`pro Person` oder `fuer Familie` mit Personenzahl) und automatischem Zeitstempel des Preisstands; Herkunft wird fest als `manuell` vermerkt (bei Preis-Update eines API-Segments bleibt die letzte Aktualisierungsquelle nachvollziehbar).
- **R4 (Nachtflug-Bewertung):** Das System leitet anhand von Flugdauer und Nachtzeit-Anteil das `Nachtflug`-Kennzeichen ab (manuell pruefbar).
- **R5 (Notizen und Schutz bestehender Flugrouten):** Manuelle Notizen bleiben bei spaeteren Preisaktualisierungen erhalten; wird ein `Flugsegment` archiviert, das in einer gespeicherten `Flugroute` referenziert ist, bleibt die Referenz in der gespeicherten `Flugroute` mit Hinweis "Segment archiviert" lesbar, waehrend das Segment aus neuen Vorschlaegen im `Routenvergleich` herausfaellt.

## Examples

1. **Manuelles Flugsegment erfassen:**
   - Eingabe: `BER -> DOH`, `Qatar Airways QR82`, Abflug `2027-04-06 21:40 CEST`, Ankunft `2027-04-07 04:55 AST` (Dauer `6h 15m`), Preis `430 EUR pro Person`, Link `https://www.qatarairways.com/...`, Notiz `Gepaeck inklusive`.
   - Ergebnis: `FlugsegmentManuellErfasst`; `Nachtflug = ja`; `Preis-Snapshot` datiert auf `2026-12-01`; fuer einen 4-Personen-Reiseplan rechnet der `Routenvergleich` `1.720 EUR`.
2. **Preis manuell aktualisieren:**
   - Eingabe: Fuer `QR82` am `2027-04-06` wird ein neuer Preis `395 EUR pro Person` eingetragen.
   - Ergebnis: `FlugsegmentPreisAktualisiert`; neuer `Preis-Snapshot` mit aktuellem Zeitstempel; die Notiz `Gepaeck inklusive` bleibt unveraendert; `Routenvergleich` aktualisiert den Gesamtpreis.
3. **Zeitlich unmoegliches Segment abgelehnt:**
   - Eingabe: Abflug `2027-04-06 21:40 UTC`, Ankunft `2027-04-06 18:00 UTC`.
   - Ergebnis: Ablehnung wegen negativer Dauer (`R1`); keine Aenderung am Bestand.

## Main flow

1. `Urlaubsplaner` gibt Strecke, Airline, Abflug- und Ankunftszeitpunkt, Preis (mit Waehrung und Bezugsbasis) sowie optional Flugnummer, Buchungslink und Notiz ein (oder aendert/archiviert ein bestehendes `Flugsegment`); System prueft `R1` bis `R4`.
2. System speichert das `Flugsegment` mit datiertem `Preis-Snapshot` und loest `FlugsegmentManuellErfasst`, `FlugsegmentKorrigiert`, `FlugsegmentPreisAktualisiert` oder `FlugsegmentArchiviert` aus.
3. System aktualisiert `Segmentbestand` und `Routenvergleich` und bestaetigt den gespeicherten Stand.

## Extensions

- 1a: Eingabe verletzt `R1` bis `R3` (z. B. Ankunft vor Abflug, negativer Preis, gleicher Start- und Zielort) -> System meldet die Regelverletzung konkret und speichert nichts; protects Minimal guarantee.
- 2a: Zu archivierendes `Flugsegment` wird von einer gespeicherten `Flugroute` verwendet -> System archiviert das Segment fuer neue Vergleiche und markiert die Referenz in der `Flugroute` als archiviert, ohne die `Flugroute` zu loeschen (`R5`); protects Minimal guarantee.

## Minimal guarantee

Fehlerhafte Eingaben aendern den Segmentbestand nicht; das Archivieren eines Segments zerstoert keine bereits gespeicherten `Flugroute`n.

## Success guarantee

Das manuell gepflegte `Flugsegment` ist mit gueltigen Flugzeiten, `Nachtflug`-Kennzeichen, Herkunft und zeitgestempeltem `Preis-Snapshot` im Bestand gespeichert (bzw. sauber archiviert) und im `Routenvergleich` beruecksichtigt.

## Personas

- `travel-planner--stopover-optimizer`
- `external-provider--flight-api-and-airline`

## Capabilities

- none (ideation)

## Interactions

- none (ideation)

## Includes

- none

## Extends

- none

## Out of scope

- Automatisches Abrufen von Flugangeboten ueber externe APIs (owned by `UC-05`).
- Pflegen wiederkehrender Wochentage ohne Einzeldatum (owned by `UC-03`).
- Markieren eines Segments als extern gebucht innerhalb einer `Flugroute` (owned by `UC-09`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Datiertes Flugsegment und Preis-Snapshot eingeben"]
    S1 --> V{"R1-R4 gueltig?"}
    V -->|Ja| S2["2. Flugsegment speichern oder archivieren"]
    V -->|Nein| E1["1a. Regelverletzung konkret melden"]
    S2 --> S3["3. Segmentbestand und Routenvergleich aktualisieren"]
```

## Scenario skeletons

- **Manuelles Flugsegment erfassen und Nachtflug erkennen:** When der Urlaubsplaner BER nach DOH am 2027-04-06 21:40 bis 04:55 (+1) fuer 430 EUR pro Person manuell erfasst; Then speichert das System das Flugsegment mit Herkunft manuell, Nachtflug-Kennzeichen und datiertem Preis-Snapshot.
- **Preis aktualisieren ohne Notiz zu verlieren:** Given ein Flugsegment mit Notiz "Gepaeck inklusive" und Preis 430 EUR existiert; When der Urlaubsplaner den Preis auf 395 EUR aktualisiert; Then zeigt das Flugsegment den neuen Preis-Snapshot und behaelt die Notiz unveraendert.
- **Archiviertes Segment in gespeicherter Flugroute sichtbar markieren:** Given eine gespeicherte Flugroute enthaelt das Flugsegment QR82; When der Urlaubsplaner QR82 archiviert; Then fehlt QR82 in neuen Routenvergleichen, bleibt aber in der gespeicherten Flugroute als archiviert markiert.

## Persona critique

- **`travel-planner--stopover-optimizer`:** Ermoeglicht das sofortige Einpflegen von Airline-Direkttarifen und Sondertarifen, unabhaengig von API-Abdeckung.
- **`external-provider--flight-api-and-airline`:** Jeder Preis wird konsequent als zeitgestempelter `Preis-Snapshot` mit klarer Bezugsbasis (pro Person vs. Familie) gefuehrt.
