# Use Case: UC-05: Flugsegmente automatisch suchen (`search-flight-segments`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)
- Supporting: `Externe Flugdaten-Quelle`

## Goal

`Urlaubsplaner` uebernimmt aktuelle datierte `Flugsegment`e fuer ausgewaehlte Teilstrecken eines `Reiseplan`s unter Einhaltung des `Abfragekontingent`s ueber die externe Flugdaten-Quelle in den Bestand.

## Trigger

`Urlaubsplaner` waehlt fuer einen `Reiseplan` eine oder mehrere abgeleitete Teilstrecken (z. B. `BER -> DOH`, `DOH -> AKL`) sowie einen konkreten Datumsbereich (optional vorgefiltert durch gespeicherte `Wochenflugplan`-Tage) und startet die automatische Suche.

## Preconditions

- Ein `Reiseplan` mit mindestens einem `Zielkandidat` und freigegebenen `Stopover`-Staedten existiert (`UC-01`, `UC-02`).
- Mindestens eine `Externe Flugdaten-Quelle` ist angebunden und ein gueltiges `Abfragekontingent` (`UC-06`) ist konfiguriert.

## Rules

- **R1 (Kontingent-Pruefung vor Abruf):** Vor dem Ausfuehren externer Anfragen berechnet das System die voraussichtliche Anfragezahl und prueft das verbleibende `Abfragekontingent`; reicht das Kontingent nicht aus, wird der `Suchlauf` blockiert (`SuchlaufDurchKontingentBlockiert`) und keine externe Anfrage ueber das Limit hinaus gesendet.
- **R2 (Suchlauf-Protokoll):** Jede gestartete Suche wird als `Suchlauf` (Record) mit Zeitstempel, abgefragten Teilstrecken, verbrauchten Anfragen und Ergebnisstatus (`abgeschlossen`, `teilweise`, `blockiert`, `fehlgeschlagen`) protokolliert.
- **R3 (Uebernahme und Aktualisierung ohne Verlust manueller Daten):** Neu gefundene Direktflug-Angebote werden als `Flugsegment` mit Herkunft (Name der Datenquelle) und aktuellem `Preis-Snapshot`-Zeitstempel angelegt (`FlugsegmentAusSucheUebernommen`). Existiert dasselbe Flugangebot (Strecke, Airline, Flugnummer, Abflugzeitpunkt) bereits, wird dessen `Preis-Snapshot` aktualisiert (`FlugsegmentPreisAktualisiert`), ohne vorhandene manuelle Notizen zu ueberschreiben.
- **R4 (Fehlertoleranz):** Schlaegt die externe Quelle fuer eine oder alle Teilstrecken fehl (Zeitueberschreitung, Rate-Limit, Nichterreichbarkeit), protokolliert das System `SuchlaufFehlgeschlagen` mit klarer Ursache; alle zuvor gespeicherten manuellen und automatischen `Flugsegment`e bleiben unveraendert erhalten.
- **R5 (Wochenflugplan als optionaler Tagesfilter):** Der `Urlaubsplaner` kann die zu suchenden Abflugtage auf die Wochentage passender `Wochenflugplan`-Eintraege eingrenzen, um unnoetige API-Abfragen zu vermeiden.
- **R6 (Kein Direktflug-Vermischen):** Es werden nur Direktflug-Teilstrecken als einzelne `Flugsegment`e uebernommen (keine versteckten Zusatzstopps innerhalb eines Segments, die die Regel "maximal 1 Stopover je Richtung" unterlaufen wuerden).

## Examples

1. **Erfolgreiche Suche mit Wochenflugplan-Filter:**
   - Ausgangslage: `Abfragekontingent` erlaubt `50` Anfragen pro Tag (`10` verbraucht); fuer `BER -> DOH` existiert ein `Wochenflugplan` fuer `Di, Do, Sa`.
   - Eingabe: `Urlaubsplaner` startet Suche fuer `BER -> DOH` im Fenster `2027-04-01` bis `2027-04-14` mit aktivem Wochenflugplan-Filter (`6` Abflugtage = `6` Anfragen).
   - Ergebnis: `Suchlauf` verbraucht `6` Anfragen (neu: `16/50`), uebernimmt `8` neue `Flugsegment`e mit `Preis-Snapshot` vom `2026-12-01`, aktualisiert `2` bereits vorhandene Segmente (deren manuelle Notizen bleiben erhalten) und aktualisiert den `Routenvergleich`.
2. **Suche durch Kontingent blockiert:**
   - Ausgangslage: `Abfragekontingent` steht bei `48/50`; gewaehlte Suche benoetigt `10` Anfragen.
   - Ergebnis: `SuchlaufDurchKontingentBlockiert`; es werden `0` externe Anfragen gesendet; das System zeigt das Restkontingent (`2`) und schlaegt vor, den Datumsbereich einzugrenzen.
3. **Externe Quelle nicht erreichbar:**
   - Ausgangslage: `Externe Flugdaten-Quelle` antwortet mit HTTP 503 / Zeitueberschreitung.
   - Ergebnis: `SuchlaufFehlgeschlagen` wird protokolliert; bereits gespeicherte `Flugsegment`e und der `Routenvergleich` bleiben voll nutzbar.

## Main flow

1. `Urlaubsplaner` waehlt im `Reiseplan` Teilstrecken-Paare und Datumsfenster (optional gefiltert nach `Wochenflugplan`, `R5`); System berechnet die benoetigte Anfragezahl und prueft das `Abfragekontingent` (`R1`).
2. System legt einen `Suchlauf` (Record) an (`AutomatischeSucheGestartet`) und fragt die `Externe Flugdaten-Quelle` fuer die gewaehlten Teilstrecken ab.
3. System filtert auf Direktfluege (`R6`), uebernimmt neue Angebote als `Flugsegment` (`FlugsegmentAusSucheUebernommen`) oder aktualisiert den `Preis-Snapshot` bestehender Segmente unter Erhalt manueller Notizen (`FlugsegmentPreisAktualisiert`, `R3`).
4. System schliesst den `Suchlauf` ab, aktualisiert `Segmentbestand`, `Kontingentstatus` und `Routenvergleich` und zeigt dem `Urlaubsplaner` die Zusammenfassung (neu, aktualisiert, verbrauchte Anfragen).

## Extensions

- 1a: Benoetigte Anfragezahl ueberschreitet das verbleibende `Abfragekontingent` (`R1`) -> System sendet keine externe Anfrage, protokolliert `SuchlaufDurchKontingentBlockiert` und meldet Restkontingent sowie Vorschlag zur Eingrenzung; protects Minimal guarantee und `R1`.
- 2a: `Externe Flugdaten-Quelle` liefert Fehler, Rate-Limit oder Zeitueberschreitung (`R4`) -> System bricht den betroffenen Abruf sauber ab, protokolliert `SuchlaufFehlgeschlagen` mit Fehlergrund und bewahrt bestehende Segmente; protects Minimal guarantee.
- 2b: Die Suche liefert fuer eine Teilstrecke keine Direktfluege -> System schliesst den `Suchlauf` ohne Fehler mit `0` Treffern fuer diese Strecke ab und bestaetigt das verbrauchte Kontingent; protects Success guarantee.

## Minimal guarantee

Das konfigurierte `Abfragekontingent` wird nicht wissentlich ueberschritten; fehlgeschlagene oder blockierte Suchlaeufe loeschen oder beschaedigen keine bestehenden `Flugsegment`e, manuellen Notizen oder gespeicherten `Flugroute`n.

## Success guarantee

Die von der externen Flugdaten-Quelle gelieferten Direktflug-Angebote liegen als datierte `Flugsegment`e mit aktuellem `Preis-Snapshot` im Bestand vor (bzw. bestehende Segmente sind preislich aktualisiert), der `Suchlauf` ist protokolliert und der `Routenvergleich` beruecksichtigt die neuen Daten.

## Personas

- `travel-planner--stopover-optimizer`
- `operator--self-hoster`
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

- Festlegen oder Aendern der Kontingentgrenzen (owned by `UC-06`).
- Manuelles Eintragen einzelner Verbindungen (owned by `UC-04`).
- Durchfuehren einer externen Ticketbuchung (ausgeschlossen laut `Q3`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Teilstrecken und Zeitraum waehlen; Kontingent pruefen"]
    S1 --> Q{"Kontingent ausreichend?"}
    Q -->|Nein| E1["1a. Suchlauf blockiert melden"]
    Q -->|Ja| S2["2. Externe Flugdaten-Quelle abfragen"]
    S2 --> A{"Antwort erfolgreich?"}
    A -->|Nein| E2["2a. Suchlauf fehlgeschlagen protokollieren"]
    A -->|Ja| S3["3. Direktfluege als Flugsegmente uebernehmen oder aktualisieren"]
    S3 --> S4["4. Suchlauf abschliessen und Routenvergleich aktualisieren"]
```

## Scenario skeletons

- **Teilstrecken-Suche innerhalb des Kontingents ausfuehren:** Given das Abfragekontingent hat noch 40 freie Anfragen und fuer BER nach DOH ist ein Reiseplan aktiv; When der Urlaubsplaner eine Suche fuer 6 Abflugtage startet und die externe Quelle 8 Direktfluege liefert; Then werden 8 Flugsegmente mit aktuellem Preis-Snapshot gespeichert und 6 Anfragen verbucht.
- **Suche bei erschoepftem Kontingent blockieren:** Given das Abfragekontingent hat noch 2 freie Anfragen; When der Urlaubsplaner eine Suche ueber 10 Abflugtage startet; Then blockiert das System den Suchlauf ohne externe Anfrage und meldet das verbleibende Kontingent.
- **Bestehende Segmente bei API-Ausfall bewahren:** Given 5 manuelle Flugsegmente sind gespeichert und die externe Flugdaten-Quelle ist nicht erreichbar; When der Urlaubsplaner eine automatische Suche startet; Then protokolliert das System den fehlgeschlagenen Suchlauf und alle 5 manuellen Flugsegmente bleiben unveraendert nutzbar.

## Persona critique

- **`travel-planner--stopover-optimizer`:** Wochenflugplan-Filter (`R5`) spart gezielt Abfragen, und `R6` verhindert versteckte Zwischenstopps innerhalb eines Segments.
- **`operator--self-hoster`:** Vorab-Pruefung des Kontingents (`R1`) und Fehlerisolation (`R4`) sichern Kostenkontrolle und Verfuegbarkeit.
- **`external-provider--flight-api-and-airline`:** Jedes uebernommene Segment traegt Herkunft und `Preis-Snapshot`-Zeitstempel; Rate-Limit-Antworten werden sauber protokolliert.
