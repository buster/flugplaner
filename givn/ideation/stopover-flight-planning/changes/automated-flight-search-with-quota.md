# Change seed: automated-flight-search-with-quota

Status: ready

- Use-case IDs: `configure-query-quota`, `search-flight-segments`
- Topic: `stopover-flight-planning`
- Personas: `travel-planner--stopover-optimizer`, `operator--self-hoster`, `external-provider--flight-api-and-airline`
- Suggested start: 4 (depends on `manual-flight-inventory-and-route-comparison`; independent of `saved-routes-and-external-booking` and can be started before seed 3 if automated search is prioritized over booking tracking)
- Handoff: published 2026-12-01 (confirmed by user)

## Accepted decisions

### Automatische Teilstrecken-Suche immer gekoppelt an verbindliches Abfragekontingent (`Q1`, `operator--self-hoster`)

- Context: Automatische Flugsuche ueber externe Schnittstellen spart Recherchezeit, birgt aber laufende API-Kosten und Rate-Limit-Risiken. Ein Seed ohne Kontingent-Begrenzung wuerde die bestaetigte Betreiber-Regel verletzen; ein Kontingent-Seed ohne Suchfunktion waere eine wirkungslose Einstellung.
- Options:
  1. **Automatische Teilstrecken-Suche (`UC-05`) gemeinsam mit `Abfragekontingent` (`UC-06`) ausliefern** - Jeder `Suchlauf` prueft vor dem externen Aufruf das konfigurierte Limit, protokolliert Verbrauch und Fehler, nutzt optional `Wochenflugplan`-Tage als Filter und aktualisiert `Preis-Snapshot`s ohne Verlust manueller Notizen.
     In practice: Betreiber setzt 100 Anfragen/Monat; Planer sucht BER->DOH fuer Di/Do/Sa-Tage; bei erschoepftem Limit blockiert das System vor dem externen Abruf.
     Gain: End-to-End gueltige Kosten- und Rate-Limit-Garantie ab dem ersten Tag automatischer Suche.
     Cost: Kontingent-Konfiguration und Suchlauf-Protokollierung gehoeren zwingend zusammen in diesen Change.
  2. **Suche ohne Kontingent-Begrenzung vorab bauen** - Externe API-Aufrufe ohne Limit-Pruefung.
     In practice: Unbegrenzte Abfragen bei breiten Datumsfenstern.
     Gain: Minimal kleinerer Change.
     Cost: Verletzt die bestaetigte Sicherheitsgrenze des Selbstbetreibers und des externen Anbieters.
- Chosen: **Gemeinsame Auslieferung von `UC-05` und `UC-06`** because keine Zwischenstufe entstehen darf, die das bestaetigte Abfragekontingent unwirksam macht. Rejected: **Suche ohne Kontingent** wegen unkontrolliertem Kosten- und Rate-Limit-Risiko.

## Open questions

None. All framing and behavioral questions for this seed are closed.
