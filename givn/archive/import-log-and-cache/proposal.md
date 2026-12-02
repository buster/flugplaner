# Proposal: import-log-and-cache

## Release note

Importe werden im UI protokolliert, AeroDataBox-Abfragen respektieren einen 7-Tage-Cache, und die Flugdaten liegen im Repository-Datenverzeichnis statt nur im Docker-Volume.

## Use-Case Context

- Use-case ID: `view-import-log`, `import-route-network`
- Ideation topic: `stopover-flight-planning`
- Seed path: none
- Confirmed Personas: `operator--self-hoster`, `travel-planner--stopover-optimizer`

## Review Context

- Review kind: self-review
- Reason: bounded operations change: persistence, cache guard and a read-only log. No new external contract.

## Problem / Opportunity

AeroDataBox-Daten liegen nur im Docker-Volume. Ein Volume-Verlust oder ein anderer Rechner erzwingt neue Abfragen. Jeder Import-Klick fragt erneut ab, auch wenn die Daten frisch sind. Der Importbericht ist nach dem Neuladen weg.

## Proposed Solution

- **Persistenz im Repo:** `docker-compose.yml` bindet `./data` als Datenverzeichnis. `airports.json` und `flight-inventory.json` werden getrackt; `travel-plans.json`, `search-state.json`, `import-log.json` und `saved-routes.json` bleiben lokal.
- **Cache:** Vor einer AeroDataBox-Abfrage prueft der Import die letzte `lastSeen`-Zeit der AeroDataBox-Verbindungen desselben Flughafens und derselben Saison. Sind sie juenger als 7 Tage, wird nichts abgerufen; ein Haekchen `Neu abrufen` erzwingt die Abfrage.
- **Importprotokoll:** Jeder Import (Flughaefen, BER-Ziele, Streckennetz) schreibt einen Eintrag mit Zeitpunkt, Typ, Subjekt, Zahlen, Fehlern und Cache-Status. Die Seite `Importe` zeigt die letzten 50 Eintraege.
- **UI:** Der Netzwerkbericht zeigt `Daten sind aktuell (zuletzt ...)`, wenn der Cache greift. Kein Kontingentverbrauch in diesem Fall.

## Capability Routing

`givn spec route` reports no signal.

| Proposed capability | Route's recommendation | Decision | Rationale (if you deviated from route) |
|---|---|---|---|
| import-route-network | no signal | EXTEND import-route-network | existing capability; cache guard added |
| view-import-log | no signal | NEW in view-import-log | new read-only goal; import history |

## Out of Scope

- Automatische Cache-Aktualisierung im Hintergrund.
- Loeschen oder Exportieren des Protokolls.
- Synchronisation der Daten zwischen Rechnern.

## Open Questions

Keine offenen Fragen. Cache-Fenster 7 Tage, Protokoll 50 Eintraege, Git nur fuer Flughaefen und Fluginventar.
