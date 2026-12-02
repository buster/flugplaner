# Proposal: flight-price-search

## Release note

Die App sucht fuer eine ausgewaehlte Route mit einem bis drei Legs getrennte Preise je Leg ueber SerpApi und Ignav, cached die Ergebnisse und zeigt die Summe der guenstigsten Legs.

## Use-Case Context

- Use-Case ID: `search-flight-prices`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: new external price adapters and a read-only price page; no booking and no automatic route selection.

## Problem / Opportunity

Die Verbindungssuche zeigt Kandidaten wie BER-DOH-MEL-CHC, aber keine Preise. Der Planer muss die Preise derzeit manuell bei Google Flights oder Airlines suchen. AeroDataBox liefert keine Preise. Die App braucht eine echte Preissuche mit kontrolliertem Kontingent und Cache.

## Proposed Solution

- **Preissuche ab Kandidat:** Jede Direkt-, Ein-Stopp- und Zwei-Stopp-Zeile der Verbindungssuche erhaelt einen Link `Preise suchen`.
- **Getrennte Legs:** Die Preissuche fragt jede Teilstrecke einzeln als One-Way ab. Die angezeigte Summe ist die Summe der guenstigsten Legs, ausdruecklich als getrennte Buchungen gekennzeichnet.
- **Zwei Anbieter:** SerpApi Google Flights und Ignav. Der Planer waehlt `SerpApi`, `Ignav` oder `Beide`; Standard ist SerpApi.
- **Eingaben:** Datum je Leg, Erwachsene, Kinder, Handgepaeck, Aufgabegepaeck, Kabinenklasse.
- **Anzeige:** Je Leg eine nach Preis sortierte Tabelle mit Anbieter, Preis, Airline, Zeiten, Dauer und Segmenten; die guenstigste Option je Leg wird markiert.
- **Cache:** Ergebnisse werden 12 Stunden pro Anbieter, Leg, Datum, Passagieren und Gepaeck wiederverwendet. `Neu abrufen` erzwingt einen Aufruf.
- **Kontingent:** Pro Anbieter getrennte Zaehler. SerpApi 250 pro Monat, Ignav standardmaessig 200 pro Monat, damit die kostenlose Grenze nicht unbemerkt in bezahlte Aufrufe uebergeht.
- **Fehler:** Faellt ein Anbieter aus, erscheinen die Ergebnisse des anderen Anbieters mit einem Fehlerhinweis.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| search-flight-prices | no signal | NEW in search-flight-prices | new external price search goal on existing routes |

## Out of Scope

- Buchung, Buchungslinks und Sitzplatzwahl.
- Durchgehende Multi-City-Tickets in einem Request; SerpApi-Multi-City-Folgeanfragen kommen spaeter.
- Rueckflug und Gesamtreise in einem Suchlauf.
- Automatische Preisabfrage fuer alle Kandidaten.
- Integration in den Routenvergleich; die Preise werden zunaechst auf der Preisseite angezeigt.

## Open Questions

### D1 — Getrennte Legs oder ein Ticket

- Question: Soll die erste Preissuche die Legs getrennt abfragen oder ein durchgehendes Ticket verlangen?
- Options:
  1. **Getrennte Legs** — jede Teilstrecke wird einzeln gesucht, die Summe ist eine Schaetzung; gain: funktioniert mit beiden Anbietern und 1 bis 3 Legs; cost: keine durchgehende Buchung und keine Anschlussgarantie; in practice: BER-DOH, DOH-MEL und MEL-CHC werden getrennt bepreist.
  2. **Nur durchgehende Tickets** — SerpApi-Multi-City mit mehreren Folgeanfragen; gain: ein Ticket; cost: mehr Calls, Ignav faellt fuer drei Legs aus, deutlich komplexer.
- Question status: answered — getrennte Legs sind der erste Schritt; durchgehende Multi-City-Tickets folgen spaeter.

### D2 — Standardanbieter

- Question: Welcher Anbieter wird standardmaessig abgefragt?
- Options:
  1. **SerpApi** — gain: Live-Google-Flights und gute Abdeckung; cost: 250 Calls/Monat; in practice: Standard fuer die erste Suche.
  2. **Ignav** — gain: 1.000 freie Calls; cost: andere Abdeckung und Marktlogik.
  3. **Beide** — gain: Vergleich; cost: doppelte Calls.
- Question status: answered — SerpApi ist Standard, `Beide` bleibt eine bewusste Auswahl.
