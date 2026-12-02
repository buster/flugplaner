# Proposal: airport-directory-import

## Release note

Die Flughafenliste laesst sich im UI aus OurAirports importieren, und alle Flughafenfelder nutzen eine serverseitige Suche statt fester Dropdowns.

## Use-Case Context

- Use-case ID: `import-airport-directory`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded operational import plus a search endpoint and form-field migration; no payment, auth, or destructive operation.

## Problem / Opportunity

Der kuratierte Bestand hat 45 Flughaefen. Fuer Verbindungen weltweit ist das zu klein. Eine Liste mit 1.150 internationalen Flughaefen macht die bisherigen `<select>`-Felder unbedienbar. Der Import muss im UI ausloesbar sein, und die Auswahl braucht eine serverseitige Suche, damit spaetere komplexe Filter darauf aufbauen koennen.

## Proposed Solution

- **Import im UI:** Eine Seite `Flughaefen` zeigt Bestand und Herkunft. Der Knopf `Flughaefen importieren` laedt die OurAirports-CSV, filtert `iata_code` gesetzt, `scheduled_service=yes` und `type=large_airport`, mischt die Treffer in den Bestand und laedt das Verzeichnis neu. Bestehende `hub`-Kennzeichen bleiben erhalten; neue Flughaefen sind keine Stopover-Hubs.
- **Bericht:** neu, aktualisiert, gesamt, Hubs, Fehler. Ein Downloadfehler laesst den Bestand unveraendert.
- **Serverseitige Suche:** `GET /airports/search?q=...` sucht in IATA-Code, Stadt und Land. Die Formularfelder senden die Eingabe an den Server und zeigen die Treffer; die Auswahl fuellt `Stadt (IATA)`.
- **Fallback:** Die bisherigen 45 Flughaefen bleiben, wenn der Import nie lief oder die Datei fehlt.
- **Formulare:** Alle Flughafenfelder werden zu Textfeldern mit Suche; ohne JavaScript bleibt die Eingabe eines IATA-Codes moeglich.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-airport-directory | no signal | NEW in import-airport-directory | new operator goal |

## Out of Scope

- Automatischer Import kleiner Regionalflughaefen.
- Benutzerdefinierte Quell-URLs im UI.
- Live-Routendaten oder Preise.
- Ein generisches Suchframework; die Suche bleibt auf Flughaefen beschraenkt.

## Open Questions

Keine offenen Fragen. Quelle, Filter und Merge-Regel sind entschieden.
