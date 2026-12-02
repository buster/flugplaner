# Proposal: route-network-graph

## Release note

Das Streckennetz eines Flughafens laesst sich per AeroDataBox importieren, und die Netzwerkseite zeigt Ziele mit Airline, taeglichen Fluegen, Saison und Quelle.

## Use-Case Context

- Use-case ID: `import-route-network`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded external data import behind a provider adapter; no booking or payment.

## Problem / Opportunity

Der Verbindungsbestand kennt nur manuelle Paare und die BER-Liste. Fuer beliebige Flughaefen fehlt die Antwort auf "wer fliegt von hier wohin". AeroDataBox liefert Direktziele, Airlines und taegliche Frequenzen; die App kann daraus den lokalen Streckengraphen aufbauen.

## Proposed Solution

- **AeroDataBox-Adapter:** `GET /airports/iata/{code}/stats/routes/daily/{dateLocal}` mit RapidAPI-Key aus `AERODATABOX_API_KEY`. Fehlt der Key, meldet der Import das klar und ruft nichts ab.
- **Daten:** Jede Route wird als `Flugverbindung` vom abgefragten Flughafen zum Ziel gespeichert, mit Airline(s), `averageDailyFlights`, Saison (Sommer/Winter aus dem Stichtag), Quelle `aerodatabox` und `lastSeen`. Bestehende gleiche Strecken werden aktualisiert.
- **Kontingent:** Ein Import verbraucht eine Anfrage aus dem bestehenden monatlichen Abfragekontingent; bei erschoepftem Kontingent wird nichts abgerufen.
- **Netzwerkseite:** Flughafen suchen, Stichtag waehlen, importieren; die vorhandenen Ziele mit Airline, Frequenz, Saison, Quelle und letztem Abruf anzeigen. Eine reine Anzeige ohne Import ist ebenfalls moeglich.
- **Stopover-Status:** nutzt die importierten Verbindungen wie jede andere `Flugverbindung`.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-route-network | no signal | NEW in import-route-network | new goal; provider-backed network import |

## Out of Scope

- Live-Preise (eigener Change).
- Rueckrichtung; die API liefert Abfluege vom Flughafen.
- Codeshare-Deduplizierung, Zeitzonen, konkrete Flugtage.
- Automatische Saisonaktualisierung; der Import bleibt manuell.

## Open Questions

Keine offenen Fragen. Quelle, Key und Kontingentregel sind entschieden.
