---
status: accepted
date: 2026-12-01
decision-makers: Projekt-Eigentuemer (Selbstbetreiber)
consulted: keine
informed: keine
---

# Persistenz als atomar geschriebene JSON-Datei

## Context and Problem Statement

Der erste Change speichert `Reiseplan`e dauerhaft. Das System ist ein persoenliches Werkzeug fuer einen Haushalt mit einem Prozess und wenigen Plaenen. Es gibt noch keine Anforderung an parallele Schreiber, Abfragesprache oder externe Clients. Die Wahl bestimmt das dauerhafte Speicherformat und den spaeteren Migrationspfad.

## Decision Drivers

- Lokale Ausfuehrbarkeit ohne zusaetzlichen Dienst
- Kein Datenverlust bei abgebrochenem Schreiben
- Einfache Sicherung und Inspektion der gespeicherten Plaene
- Spaetere Migration darf moeglich bleiben, muss aber nicht vorbereitet werden

## Considered Options

- Ein JSON-Dokument mit atomarem Rename
- SQLite als eingebettete Datenbank
- PostgreSQL als externer Dienst

## Decision Outcome

Chosen option: "Ein JSON-Dokument mit atomarem Rename", because es die einzige Option ohne zusaetzlichen Dienst ist und bei einem einzigen Schreiber mit kleinen Datenmengen alle aktuellen Anforderungen erfuellt.

### Consequences

- Good, because die gespeicherten Plaene mit jedem Texteditor lesbar und mit einer Dateikopie sicherbar sind.
- Good, because kein Datenbanktreiber und kein Container fuer die Persistenz noetig ist.
- Bad, because parallele Schreiber oder mehrere Instanzen sich gegenseitig ueberschreiben koennen; der Betrieb setzt einen Prozess pro Datenverzeichnis voraus.
- Bad, because Abfragen und Teilaktualisierungen das ganze Dokument laden und schreiben; bei Wachstum wird die Migration zu einer Datenbank noetig.

### Confirmation

Der Persistenztest im nicht-E2E-Katalog schreibt einen Plan, bricht den Schreibvorgang vor dem Rename ab und prueft, dass die vorherige Datei unveraendert lesbar bleibt. Ein Neustart-Szenario prueft, dass ein gespeicherter Plan nach erneutem Laden vorhanden ist. Der Review-Check liest `grep -n "rename" src/adapters/file-travel-plan-store.ts`.

## Pros and Cons of the Options

### Ein JSON-Dokument mit atomarem Rename

- Good, because kein externer Dienst und keine zusaetzliche Laufzeitabhaengigkeit entsteht.
- Good, because die Datei klein bleibt und vollstaendig validiert werden kann.
- Neutral, because alle Schreibvorgaenge serialisiert werden muessen.
- Bad, because es keine Transaktionen und keine Teilabfragen gibt.

### SQLite als eingebettete Datenbank

- Good, because Transaktionen und Abfragen verfuegbar waeren.
- Neutral, because es als Datei ebenfalls lokal laeuft.
- Bad, because ein nativer Treiber und ein Schema-Migrationssystem fuer wenige Plaene unnoetigen Aufwand erzeugen.

### PostgreSQL als externer Dienst

- Good, because Nebenlaeufigkeit und Betriebswerkzeuge ausgereift waeren.
- Bad, because ein Dienst, Zugangsdaten und Backup-Betrieb fuer ein Einzelplatzwerkzeug hinzukommen.

## Amendment 2026-12-01

Die Changes `manual-flight-inventory-and-route-comparison` und `saved-routes-and-external-booking` erweitern dieselbe Entscheidung auf `flight-inventory.json` (Wochenflugplaene und Flugsegmente) und `saved-routes.json` (gespeicherte Routen und Buchungsstatus). Alle drei Dokumente folgen demselben atomaren Schreibmuster und derselben Ein-Schreiber-Annahme; eine Migration zu einer Datenbank erfasst sie gemeinsam.

## More Information

Der Datenbestand traegt `version: 1`; eine spaetere Migration kann daran ansetzen. Verwandt: `docs/arc42/08-crosscutting-concepts.md` (Persistenz) und `givn/changes/travel-plan-and-halfway-stopovers/design.md` (Entscheidungen).
