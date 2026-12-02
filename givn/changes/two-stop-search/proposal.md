# Proposal: two-stop-search

## Release note

Die Verbindungssuche findet zusaetzlich Verbindungen mit zwei Stopps und zeigt beide Drehkreuze sowie alle drei Teilstrecken mit ihrer Richtungsherkunft.

## Use-Case Context

- Use-Case ID: `search-connections`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: extends the existing read-only connection search by one stop level; no new source or persistence.

## Problem / Opportunity

Fuer Berlin nach Christchurch gibt es im Bestand keine Direkt- und keine Ein-Stopp-Verbindung. Zwischen Berlin und Christchurch existieren aber gemeinsame Anschluesse ueber zwei Drehkreuze, zum Beispiel BER-DOH-MEL-CHC. Die Suche endet derzeit bei einem Stopp und verdeckt diese Optionen.

## Proposed Solution

- **Max. Stopps:** Die Auswahl bietet 0, 1 und 2 Stopps.
- **Zwei Stopps:** Die Suche kombiniert drei Teilstrecken Start -> erstes Drehkreuz -> zweites Drehkreuz -> Ziel. Jede Teilstrecke ist `direkt` oder `abgeleitet`.
- **Anzeige:** Eine Tabelle `Mit zwei Stopps` zeigt beide Drehkreuze, alle drei Legs mit Airline, Frequenz, Saison, Dauer und die kombinierte Richtungsherkunft.
- **Grenze:** Hoechstens 100 Zwei-Stopp-Kandidaten, sortiert nach den beiden Drehkreuz-Codes.
- **Keine Treffer:** Die Anwendung nennt den Grund fuer die gewaehlte Stoppzahl.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| search-connections | no signal | EXTEND search-connections | same search screen and result model, one additional stop level |

## Out of Scope

- Mehr als zwei Stopps.
- Buchung, Preise, Datumsangaben und Verfuegbarkeit.
- Automatische Netzwerkimporte.
- Optimierung nach Reisezeit oder Preis.

## Open Questions

### D1 — Ergebnisgrenze

- Question: Wie viele Zwei-Stopp-Kandidaten soll die Seite hoechstens zeigen?
- Options:
  1. **100, sortiert nach Drehkreuzen** — gain: beherrschbare Seite und stabile Reihenfolge; cost: bei sehr dichtem Netz fehlen Kandidaten; in practice: BER-DOH-MEL-CHC erscheint, weitere Optionen bleiben scanbar.
  2. **Alle** — gain: vollstaendig; cost: sehr lange Seite und langsame Ausgabe bei dichten Netzen.
- Question status: answered — die Grenze von 100 ist Teil des Vorschlags; der Nutzer hat die Zwei-Stopp-Suche angefordert.
