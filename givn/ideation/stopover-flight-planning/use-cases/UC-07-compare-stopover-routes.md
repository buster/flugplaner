# Use Case: UC-07: Stopover-Routen vergleichen (`compare-stopover-routes`)

## Level

`!` (User-goal leaf, observing / read-only)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` prueft alle gueltigen Stopover-Kombinationen eines `Reiseplan`s im `Routenvergleich`, sortiert nach Familien-Gesamtpreis oder Gesamtbewertung aus Preis, Stopover-Lage und `Nachtflug`-Anteil.

## Trigger

`Urlaubsplaner` oeffnet den `Routenvergleich` fuer einen bestehenden `Reiseplan` und waehlt optional Filter (z. B. nach `Zielkandidat` oder Airline) sowie den Sortiermodus.

## Preconditions

- Ein `Reiseplan` mit Startort, Reisezeitraum, Personenzahl, mindestens einem `Zielkandidat` und freigegebenen `Stopover`-Staedten existiert (`UC-01`, `UC-02`).

## Rules

- **R1 (Rein lesende Berechnung):** Der `Routenvergleich` veraendert weder `Reiseplan`, `Flugsegment`e noch gespeicherte `Flugroute`n; er beruecksichtigt nur aktive (nicht archivierte) datierte `Flugsegment`e (niemals `Wochenflugplan`-Muster).
- **R2 (Harte Strukturfilter, gemaess `Q6`):** Eine Kombination erscheint nur im `Routenvergleich`, wenn alle folgenden Strukturregeln erfuellt sind:
  - Hinreise fuehrt vom Startort ueber maximal die konfigurierte Stopover-Anzahl (Standard: `1` freigegebene `Stopover`-Stadt) zum selben `Zielkandidat` und Rueckreise von diesem `Zielkandidat` ueber maximal `1` freigegebene `Stopover`-Stadt zurueck zum Startort.
  - Alle Abfluege und Ankuenfte liegen im Reisezeitraum des `Reiseplan`s, und die Gesamtreisedauer liegt innerhalb einer gesetzten Min-/Max-Dauer.
  - Zeitliche Abfolge ist lueckenlos vorwaerts; die Aufenthaltsdauer am Hin- und Rueck-`Stopover` liegt jeweils innerhalb der konfigurierten Min-/Max-Spanne (z. B. `24h` bis `72h`).
  - Verlangt der `Reiseplan` einen abweichenden Rueckflug-`Stopover`, ist `Hin-Stopover != Rueck-Stopover`.
- **R3 (Weiche Komfort-Bewertung, gemaess `Q6`):** `Nachtflug`-Anteil auf Langstrecken-Segmenten sowie die Kennzeichnung manuell freigegebener Stopovers ausserhalb des Streckenmitte-Korridors blenden Routen nicht aus, sondern werden sichtbar ausgewiesen und fliessen nachvollziehbar in die Gesamtbewertung ein.
- **R4 (Familien-Gesamtpreis und Preis-Snapshot-Alter):** Jede Kombination zeigt den summierten Gesamtpreis fuer die im `Reiseplan` hinterlegte Personenzahl (umgerechnet aus `pro Person` oder `fuer Familie`), die Einzelpreise je Segment, die Waehrung und das Alter des aeltesten enthaltenen `Preis-Snapshot`s (inklusive Hinweis bei aelteren oder gemischten Waehrungen).
- **R5 (Umschaltbare Sortierung):** `Urlaubsplaner` kann zwischen mindestens zwei Sortiermodi wechseln: `Guenstigster Familien-Gesamtpreis` und `Beste Gesamtbewertung` (Preis plus `Nachtflug`-Anteil und Streckenmitte-Passung).
- **R6 (Erklaerung bei leerem Ergebnis):** Gibt es 0 gueltige Kombinationen, weist das System konkret darauf hin, welche Teilstrecke oder welcher harte Filter (z. B. fehlende Rueckflug-Segmente oder zu enge Aufenthalts-Spanne) Treffer verhindert.

## Examples

1. **Vergleich zweier Auckland-Routen (4 Personen):**
   - Route A: `BER -> DOH (Nachtflug, 410 EUR)` + `42h Stopover DOH` + `DOH -> AKL (Nachtflug, 620 EUR)` + `14 Tage AKL` + `AKL -> SIN (Tagflug, 480 EUR)` + `48h Stopover SIN` + `SIN -> BER (Nachtflug, 390 EUR)`. Familien-Gesamtpreis: `4 x 1.900 EUR = 7.600 EUR`; `3/4` Langstrecken `Nachtflug`; beide Stopovers im Korridor; aeltester `Preis-Snapshot` 2 Tage alt.
   - Route B: `BER -> DXB (Nachtflug, 440 EUR)` + `46h Stopover DXB` + `DXB -> AKL (Nachtflug, 660 EUR)` + `14 Tage AKL` + `AKL -> SIN (Nachtflug, 520 EUR)` + `45h Stopover SIN` + `SIN -> BER (Nachtflug, 410 EUR)`. Familien-Gesamtpreis: `4 x 2.030 EUR = 8.120 EUR`; `4/4` Langstrecken `Nachtflug`.
   - Ergebnis: Bei Sortierung `Guenstigster Familien-Gesamtpreis` steht Route A oben; bei `Beste Gesamtbewertung` ist der Nachtflug-Vorteil von Route B transparent neben dem Mehrpreis von `520 EUR` erkennbar.
2. **Harter Ausschluss bei identischem Rueckflug-Stopover:**
   - Kombination `BER -> DOH -> BKK` und `BKK -> DOH -> BER` bei aktiviertem Kriterium "abweichender Rueckflug-Stopover".
   - Ergebnis: Kombination erscheint nicht im `Routenvergleich` (`R2`).
3. **Leeres Ergebnis mit Ursache:**
   - Fuer `BKK` liegen Hin-Segmente `BER -> DOH` und `DOH -> BKK` vor, aber keine Rueck-Segmente ueber eine zweite `Stopover`-Stadt.
   - Ergebnis: `0` Routen; System meldet konkret, dass Rueckflug-Segmente ueber eine von `DOH` abweichende Stopover-Stadt fehlen (`R6`).

## Main flow

1. `Urlaubsplaner` oeffnet den `Routenvergleich` fuer einen `Reiseplan` und waehlt optional Ziel-Filter sowie Sortiermodus (`R5`); System liest `Reiseplan` und alle aktiven datierten `Flugsegment`e (`R1`).
2. System bildet alle schluessigen Hin- und Rueckflug-Kombinationen, wendet die harten Strukturfilter (`R2`) an und berechnet Familien-Gesamtpreis, `Preis-Snapshot`-Alter, Aufenthaltsdauern, `Nachtflug`-Anteil und Gesamtbewertung (`R3`, `R4`).
3. System zeigt die sortierte Liste der gueltigen Routenvorschlaege samt Einzelstrecken, Airlines, Zeiten, Aufenthaltsstunden, Kriterien-Kennzeichen und aeltestem `Preis-Snapshot` an.

## Extensions

- 2a: Keine Kombination erfuellt alle harten Strukturfilter (`R2`) -> System zeigt `0` Treffer und benennt konkret fehlende Teilstrecken oder blockierende Kriterien (`R6`); protects Success guarantee.
- 2b: Enthaltene Segmente haben unterschiedliche Waehrungen -> System rechnet nicht stillschweigend mit unbestaetigtem Kurs zusammen, sondern weist die getrennten Waehrungs-Summen oder einen deutlich markierten Referenzkurs aus (`R4`); protects Minimal guarantee.

## Minimal guarantee

Der `Routenvergleich` veraendert keinerlei gespeicherte Daten und zeigt niemals zeitlich/oertlich ungueltige Routen oder undatierte Festpreise an.

## Success guarantee

`Urlaubsplaner` sieht alle gegen den `Reiseplan` strukturell gueltigen Stopover-Kombinationen mit nachvollziehbarem Familien-Gesamtpreis, `Preis-Snapshot`-Alter, `Nachtflug`-Anteil, Stopover-Dauern und gewaehlter Sortierung (oder eine konkrete Erklaerung bei `0` Treffern).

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

- Dauerhaftes Speichern, Favorisieren oder Kommentieren einer Route (owned by `UC-08`).
- Starten neuer externer Flugsuchen (owned by `UC-05`).
- Aendern der Reiseplan-Kriterien (owned by `UC-01`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Routenvergleich fuer Reiseplan oeffnen"]
    S1 --> S2["2. Aktive Flugsegmente kombinieren und Strukturregeln R2 pruefen"]
    S2 --> C{"Gueltige Routen gefunden?"}
    C -->|Ja| S3["3. Nach Familien-Gesamtpreis oder Gesamtbewertung sortiert anzeigen"]
    C -->|Nein| E1["2a. Fehlende Teilstrecken oder Filterursache melden"]
```

## Scenario skeletons

- **Gueltige Stopover-Routen nach Familien-Gesamtpreis sortieren:** Given ein 4-Personen-Reiseplan mit freigegebenen Stopovers DOH, DXB, SIN und aktive Flugsegmente fuer zwei gueltige Auckland-Kombinationen (7.600 EUR und 8.120 EUR) existieren; When der Urlaubsplaner den Routenvergleich mit Sortierung Guenstigster Familien-Gesamtpreis oeffnet; Then erscheint die 7.600-EUR-Route vor der 8.120-EUR-Route inklusive Einzelstrecken, Nachtflug-Anteil und Preis-Snapshot-Alter.
- **Identischen Rueckflug-Stopover hart ausschliessen:** Given im Reiseplan ist abweichender Rueckflug-Stopover erforderlich; When nur Rueckfluege ueber denselben Stopover DOH wie auf dem Hinflug vorliegen; Then zeigt der Routenvergleich diese Kombination nicht an und erklaert die fehlende abweichende Rueckflug-Verbindung.
- **Route mit einzelnem Tagflug sichtbar bewerten statt verstecken:** Given eine gueltige Route hat 3 von 4 Langstrecken als Nachtflug und einen Tagflug; When der Urlaubsplaner den Routenvergleich oeffnet; Then bleibt die Route sichtbar und weist den Nachtflug-Anteil von 3 von 4 transparent aus.

## Persona critique

- **`travel-planner--stopover-optimizer`:** Liefert die zentrale Entscheidungsansicht fuer Familien-Gesamtpreis, Nachtfluege und echte Aufenthaltszeiten ohne Datenverlust oder versteckte Kompromisse.
- **`external-provider--flight-api-and-airline`:** Zeigt das Alter des aeltesten `Preis-Snapshot`s sichtbar an der Gesamtroute an, sodass kein veralteter Preis wie ein garantierter Tarif wirkt.
