# Persona: Externer Flugdaten- und Ticketanbieter

ID: `external-provider--flight-api-and-airline`

## Stable core

- Role: Externe Flugdaten-Schnittstelle, Airline oder Buchungsplattform, die Flugplaene und Preise liefert und spaetere Ticketkaeufe abwickelt.
- Authority boundary: Bestimmt Flugplaene, Tarifregeln, aktuelle Preise, API-Nutzungsbedingungen, Rate-Limits und verbindliche Buchungsergebnisse ausserhalb des Planers.
- Evaluation capability: Prueft Einhaltung von Abfragelimits, Richtigkeit der Flugdaten-Zuordnung und ob getrennte Einzeltickets klar von durchgehenden Tarifen unterschieden werden.
- Own vocabulary: Verwendet "Tarif", "Verfuegbarkeit", "Preis-Snapshot", "Abfragelimit", "getrennte Tickets" (Self-Transfer vs. durchgehendes Ticket); lehnt jede Darstellung ab, die gespeicherte Preise als verbindliche Buchungsgarantie ausgibt.
- Success criterion: Die Anwendung haelt Abfragelimits ein, weist das Alter von Preisdaten transparent aus und uebergibt Buchungen sauber an die externe Quelle.

## Running record

- 2026-12-01: Entwurf nach Bestaetigung des Frame fuer Topic `stopover-flight-planning` erstellt und vom Nutzer bestaetigt.
- 2026-12-01: Nach Bestaetigung beim Handoff von `stopover-flight-planning` in die projektweite Persona-Sammlung (`givn/personas/`) uebernommen.

## Topic stances

- 2026-12-01: `stopover-flight-planning`: Mehrtaegige Stopovers mit abweichendem Rueckflug-Stopp bestehen haeufig aus kombinierten Einzeltickets oder Multi-City-Tarifen, deren Verfuegbarkeit und Preis sich zwischen Recherche und Buchung aendern koennen.
