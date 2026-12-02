# Proposal: connection-search

## Release note

Eine Verbindungssuche zeigt direkte und Ein-Stopp-Verbindungen zwischen zwei Flughaefen und kennzeichnet, ob eine Teilstrecke direkt gespeichert oder nur aus der Gegenrichtung abgeleitet ist.

## Use-Case Context

- Use-case ID: `search-connections`
- Ideation topic: none
- Seed path: none
- Confirmed Personas: `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: read-only search over the existing direct connection list; no new external source, persistence, or booking.

## Problem / Opportunity

Die Seite `Netzwerk` zeigt nur Direktziele eines Flughafens. Fuer die Frage "Wie komme ich von Berlin nach Auckland mit hoechstens einem Stopp?" muss der Planer die direkten Strecken selbst kombinieren. Die flache Liste unter `Verbindungen` hilft dabei nicht, weil sie nicht nach Start und Ziel filtert und keine Anschluesse bildet.

## Proposed Solution

- **Eingabe:** Startort, Ziel und maximale Stopps (0 oder 1).
- **Direktverbindungen:** Eine gespeicherte Strecke Start -> Ziel erscheint als Direkttreffer. Existiert nur Ziel -> Start, erscheint sie als abgeleitete Direktverbindung.
- **Ein Stopp:** Zwei Teilstrecken Start -> Drehkreuz und Drehkreuz -> Ziel werden zu einer Verbindung kombiniert. Jede Teilstrecke kann direkt gespeichert oder aus der Gegenrichtung abgeleitet sein.
- **Anzeige:** Tabelle je Direktverbindung und je Ein-Stopp-Verbindung mit Drehkreuz, beiden Legs, Airline, taeglichen Fluegen, Saison, Dauer und Kennzeichen `direkt` oder `abgeleitet`.
- **Hinweis:** Die Anwendung erklaert sichtbar, dass `abgeleitet` eine Annahme aus der gespeicherten Gegenrichtung ist.
- **Keine Treffer:** Die Anwendung nennt den Grund.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| search-connections | no signal | NEW in search-connections | new read-only search goal over existing `Flugverbindung` records |

## Out of Scope

- Buchung, Preise, konkrete Datumsangaben und Verfuegbarkeit.
- Mehr als ein Stopp.
- Automatische Pruefung, ob eine abgeleitete Gegenrichtung real fliegt.
- Neue Importe oder externe Abfragen.

## Open Questions

### D1 — Abgeleitete Gegenrichtungen

- Question: Sollen Strecken, die nur in der Gegenrichtung gespeichert sind, als Kandidaten erscheinen?
- Options:
  1. **Anzeigen und kennzeichnen** — die Suche nimmt eine bidirektionale Strecke an; gain: BER-AKL wird mit den vorhandenen Daten sichtbar; cost: die Gegenrichtung ist nicht separate belegt; in practice: `AKL-DXB` wird fuer `DXB-AKL` als `abgeleitet` angezeigt.
  2. **Nur direkte Richtungen** — keine Annahme; gain: jede Teilstrecke ist belegt; cost: BER-AKL bleibt ohne separate Importe unsichtbar.
- Question status: answered — der Nutzer hat die Anzeige mit Kennzeichnung am 02.12.2026 bestaetigt.
