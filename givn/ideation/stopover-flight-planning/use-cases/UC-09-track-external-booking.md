# Use Case: UC-09: Externen Buchungsstatus fortschreiben (`track-external-booking`)

## Level

`!` (User-goal leaf, changing)

## Actors

- `Urlaubsplaner` (Primary)

## Goal

`Urlaubsplaner` schreibt den externen Buchungsstatus einzelner `Flugsegment`e einer gespeicherten `Flugroute` nach Kauf bei Airline oder Buchungsportal fort, bis die gesamte `Flugroute` als vollstaendig gebucht feststeht.

## Trigger

`Urlaubsplaner` hat ein oder mehrere `Flugsegment`e einer gespeicherten `Flugroute` extern bei einer Airline oder einem Buchungsportal gekauft und traegt den Buchungsstatus samt Buchungsreferenz und tatsaechlich gezahltem Preis in der `Flugroute` ein.

## Preconditions

- Eine gespeicherte (nicht verworfene) `Flugroute` existiert (`UC-08`).

## Rules

- **R1 (Keine Buchungs- oder Preisgarantie im System):** Die eigentliche Ticketbuchung erfolgt ausserhalb der Anwendung bei Airline oder Portal (`Q3`); vor Markierung als gebucht weist die `Buchungsuebersicht` sichtbar auf das Alter des `Preis-Snapshot`s und auf getrennte Einzeltickets (Self-Transfer-Risiko bei unterschiedlichen Airlines/Buchungen) hin.
- **R2 (Segmentweiser Buchungsfortschritt):** Jedes einzelne `Flugsegment` einer `Flugroute` hat einen eigenen externen Buchungsstatus (`offen` oder `extern gebucht`), optional mit externer Buchungsreferenz (PNR), Buchungsdatum, genutzter Plattform und tatsaechlich bezahltem Familienpreis.
- **R3 (Automatischer Abschlussstatus):** Sobald alle enthaltenen `Flugsegment`e einer `Flugroute` als `extern gebucht` markiert sind, wechselt die `Flugroute` automatisch in den Status `vollstaendig gebucht` (`FlugrouteVollstaendigGebucht`); sind nur einzelne Segmente gebucht, lautet der Status `teilweise gebucht`.
- **R4 (Tatsaechlicher vs. geschaetzter Gesamtpreis):** Sobald fuer einzelne Segmente tatsaechlich gezahlte Preise vorliegen, zeigt die `Buchungsuebersicht` getrennt die bereits gezahlte Summe und die noch offenen geschaetzten `Preis-Snapshot`s an.
- **R5 (Korrektur moeglich):** Ein versehentlich als gebucht markiertes Segment kann wieder auf `offen` zurueckgesetzt werden, wodurch auch ein vorheriger Status `vollstaendig gebucht` konsistent auf `teilweise gebucht` oder `gespeichert` zurueckgeht.

## Examples

1. **Teilbuchung eines Multi-Ticket-Stopovers:**
   - Ausgangslage: Gespeicherte `Flugroute` mit 4 Segmenten (`BER->DOH`, `DOH->AKL`, `AKL->SIN`, `SIN->BER`), alle `offen`.
   - Eingabe: `Urlaubsplaner` bucht `BER->DOH` und `DOH->AKL` als zusammenhaengendes Qatar-Airways-Ticket fuer `4.180 EUR` (PNR `QTR99A`) und markiert beide Segmente als `extern gebucht`.
   - Ergebnis: `SegmentAlsExternGebuchtMarkiert` fuer beide Segmente; Status der `Flugroute` ist `teilweise gebucht (2/4)`; `Buchungsuebersicht` zeigt `4.180 EUR bezahlt` + `3.480 EUR offen (Preis-Snapshot)`.
2. **Abschluss der vollstaendigen Buchung:**
   - Eingabe: `Urlaubsplaner` markiert anschliessend `AKL->SIN` und `SIN->BER` als `extern gebucht` (Singapore Airlines, PNR `SQ44B`, `3.520 EUR`).
   - Ergebnis: `SegmentAlsExternGebuchtMarkiert` und `FlugrouteVollstaendigGebucht`; Gesamtpreis final `7.700 EUR bezahlt (4/4 Segmente gebucht)`.
3. **Versehentliche Markierung korrigieren:**
   - Eingabe: `Urlaubsplaner` setzt `SIN->BER` wieder auf `offen`.
   - Ergebnis: `Flugroute` wechselt konsistent zurueck auf `teilweise gebucht (3/4)`.

## Main flow

1. `Urlaubsplaner` oeffnet eine gespeicherte `Flugroute` in der `Buchungsuebersicht` (sieht Buchungslinks, `Preis-Snapshot`-Alter und Hinweis auf getrennte Tickets, `R1`) und markiert ein `Flugsegment` als `extern gebucht` mit optionaler Buchungsreferenz und gezahltem Preis (oder setzt es auf `offen` zurueck, `R5`); System prueft `R2`.
2. System aktualisiert den Buchungsstatus des Segments in der `Flugroute` (`SegmentAlsExternGebuchtMarkiert`) und prueft die Vollstaendigkeit aller Segmente (`R3`).
3. Sind alle Segmente gebucht, loest das System zusaetzlich `FlugrouteVollstaendigGebucht` aus; es aktualisiert bezahlte und offene Summen (`R4`) in der `Buchungsuebersicht`.

## Extensions

- 1a: Eingegebener bezahlter Preis ist negativ -> System lehnt die Eingabe konkret ab und laesst den Buchungsstatus unveraendert; protects Minimal guarantee.
- 1b: Die `Flugroute` ist als `verworfen` markiert -> System erlaubt kein Markieren als gebucht, solange die Route nicht reaktiviert wurde; protects Minimal guarantee.

## Minimal guarantee

Eine `Flugroute` traegt niemals den Status `vollstaendig gebucht`, solange noch ein enthaltenes Segment `offen` ist; fehlgeschlagene Eingaben aendern keinen bestehenden Buchungsstatus.

## Success guarantee

Der externe Buchungsstatus (inkl. Buchungsreferenzen, gezahlter vs. offener Summen und ggf. Status `vollstaendig gebucht`) ist fuer die `Flugroute` vollstaendig und konsistent festgehalten.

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

- Zahlungsabwicklung und direkte Ticketausstellung in der Anwendung (ausgeschlossen laut Frame und `Q3`).
- Speichern neuer Routen aus dem Vergleich (owned by `UC-08`).

## Diagram

```mermaid
flowchart LR
    U(["Urlaubsplaner"]) --> S1["1. Segment als extern gebucht markieren (PNR, Preis)"]
    S1 --> V{"Route aktiv und Preis >= 0?"}
    V -->|Nein| E1["1a/1b. Eingabe ablehnen"]
    V -->|Ja| S2["2. Segmentstatus in Flugroute speichern"]
    S2 --> C{"Alle Segmente gebucht?"}
    C -->|Ja| S3["3a. FlugrouteVollstaendigGebucht ausloesen"]
    C -->|Nein| S4["3b. Status teilweise gebucht und Summen aktualisieren"]
```

## Scenario skeletons

- **Erste Teilstrecken einer Stopover-Route als extern gebucht markieren:** Given eine gespeicherte Flugroute mit 4 offenen Segmenten existiert; When der Urlaubsplaner die beiden Hin-Segmente mit PNR QTR99A und 4.180 EUR als extern gebucht markiert; Then zeigt die Flugroute den Status teilweise gebucht (2 von 4) sowie 4.180 EUR bezahlt und die restliche Summe als offenen Preis-Snapshot.
- **Flugroute nach Buchung aller Segmente abschliessen:** Given 2 von 4 Segmenten einer Flugroute sind bereits extern gebucht; When der Urlaubsplaner auch die beiden Rueck-Segmente als extern gebucht markiert; Then wechselt die Flugroute automatisch in den Status vollstaendig gebucht mit der bezahlten Gesamtsumme.
- **Status nach Zuruecksetzen eines Segments konsistent herabstufen:** Given eine Flugroute hat den Status vollstaendig gebucht; When der Urlaubsplaner ein Segment wieder auf offen setzt; Then wechselt die Flugroute zurueck in den Status teilweise gebucht (3 von 4).

## Persona critique

- **`travel-planner--stopover-optimizer`:** Verhindert Chaos beim schrittweisen Buchen getrennter Hin- und Rueckflug-Tickets fuer die Familie und zeigt klar, wie viel schon bezahlt wurde und was noch offen ist.
- **`external-provider--flight-api-and-airline`:** Trennt sauber zwischen unverbindlichem `Preis-Snapshot`, Self-Transfer-Hinweis und real extern gezahltem Ticketpreis.
