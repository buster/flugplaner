# Proposal: network-expansion

## Release note

Die Verbindungssuche bietet bei fehlenden Treffern an, das Netzwerk von Start oder Ziel zu laden, und die Netzwerkseite laesst sich von jedem Direktziel aus mit einem Klick weiter erkunden.

## Use-Case Context

- Use-Case ID: `import-route-network`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: adds two entry points to the existing route-network import; no new data source or persistence model.

## Problem / Opportunity

Die Verbindungssuche kombiniert nur gespeicherte Direktstrecken. Fuer Berlin nach Christchurch gibt es deshalb keinen Treffer, obwohl Fluege existieren. Der Planer muss selbst erkennen, dass das Netzwerk von CHC fehlt, zur Seite `Netzwerk` wechseln, den Flughafen eintragen und importieren. Dort sieht er die Direktziele, kann sie aber nicht direkt weiter erkunden. Das Tool sollte die fehlende Erweiterung anbieten und den Netzwerkaufbau klickbar machen.

## Proposed Solution

- **Angebot bei fehlenden Treffern:** Die Verbindungssuche zeigt einen Abschnitt `Netzwerk erweitern` mit je einem Knopf fuer Start- und Zielflughafen. Ein Klick importiert das Netzwerk des Flughafens und zeigt die Direktziele.
- **Direktziele erkunden:** Die Netzwerkseite erhaelt je Direktziel einen Knopf `Netzwerk laden`. Ein Klick importiert das Netzwerk dieses Ziels und zeigt dessen Direktziele.
- **Rueckweg:** Nach einem Import aus der Verbindungssuche fuehrt ein Link zurueck zur vorherigen Suche.
- **Kontingent:** Jeder Import kostet eine Anfrage, sofern keine frischen Daten im Cache liegen; die Seite nennt diesen Hinweis vor dem Klick.
- **Kein Automatismus:** Die Anwendung importiert nicht ungefragt. Sie bietet die Erweiterung sichtbar an.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-route-network | no signal | EXTEND import-route-network | same importer and screen, new entry points for network exploration |

## Out of Scope

- Automatische rekursive Expansion ohne Klick.
- Suche mit zwei Stopps; die bestehende Verbindungssuche bleibt bei maximal einem Stopp.
- Buchung, Preise und Datumsangaben.
- Neue externe Datenquelle.

## Open Questions

### D1 — Automatisch oder auf Klick erweitern

- Question: Soll die Anwendung fehlende Netze automatisch importieren?
- Options:
  1. **Auf Klick anbieten** — der Planer entscheidet je Flughafen; gain: Kontrolle ueber das Kontingent; cost: ein weiterer Klick; in practice: `Netzwerk von Christchurch (CHC) laden`.
  2. **Automatisch** — die Suche importiert fehlende Netze selbst; gain: weniger Klicks; cost: unkontrollierter Kontingentverbrauch und lange Laeufe.
- Question status: answered — der Nutzer hat ein Angebot ausdruecklich akzeptiert (02.12.2026).

### D2 — Klickbare Direktziele

- Question: Sollen Direktziele auf der Netzwerkseite direkt weiter expandierbar sein?
- Options:
  1. **Ja, je Zeile ein Knopf** — gain: schrittweiser Netzwerkaufbau; cost: mehr Klicks und Anfragen; in practice: `CHC -> SYD` wird geladen und zeigt danach die Ziele ab SYD.
  2. **Nein** — nur manuelle Eingabe des naechsten Flughafens; gain: weniger UI; cost: der Planer muss Codes kopieren.
- Question status: answered — der Nutzer hat klickbare Orte am 02.12.2026 gefordert.
