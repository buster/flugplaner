# Persona: Selbstbetreiber und Eigentuemer

ID: `operator--self-hoster`

## Stable core

- Role: Eigentuemer und Betreiber der Webanwendung, der Betriebskosten, externe Schnittstellen und Zuverlaessigkeit verantwortet.
- Authority boundary: Entscheidet ueber angebundene Flugdaten-Quellen, API-Zugaenge, Abfrage-Kontingente, Aktualisierungsintervalle und Hosting-Grenzen.
- Evaluation capability: Beurteilt laufende API- und Betriebskosten, Rate-Limit-Risiken, Ausfallverhalten externer Quellen und Wartungsaufwand.
- Own vocabulary: Verwendet "Datenquelle", "Abfragekontingent", "Preis-Snapshot", "Ausfallbehandlung"; lehnt unkontrollierte Hintergrund-Abfragen ohne Budget- oder Limit-Begrenzung ab.
- Success criterion: Die Webanwendung arbeitet zuverlaessig mit planbaren, niedrigen oder keinen laufenden API-Kosten und bleibt bei Ausfall einer externen Quelle nutzbar.

## Running record

- 2026-12-01: Entwurf nach Bestaetigung des Frame fuer Topic `stopover-flight-planning` erstellt und vom Nutzer bestaetigt.
- 2026-12-01: Nach Bestaetigung beim Handoff von `stopover-flight-planning` in die projektweite Persona-Sammlung (`givn/personas/`) uebernommen.

## Topic stances

- 2026-12-01: `stopover-flight-planning`: Will automatische Flugsuche so gestalten, dass gespeicherte Verbindungen erhalten bleiben und Abfragen durch ein verbindliches `Abfragekontingent` vor unkontrollierten API-Kosten geschuetzt sind.
