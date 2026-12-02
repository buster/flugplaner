# 5. Building Block View

## Level 1: Gesamtsystem

```mermaid
flowchart TB
    subgraph app["Flugplaner"]
        Web["WebApp adapter<br/>Express, HTML-Rendering"]
        Planner["TravelPlanner<br/>Reiseplan-Regeln"]
        Selector["StopoverSelector<br/>Halbweg-Berechnung"]
        Store["FileTravelPlanStore<br/>atomare JSON-Persistenz"]
        Hubs["StaticHubDirectory<br/>validierte Referenzdaten"]
        Main["main.ts<br/>Composition Root"]
    end
    Browser["Browser"] --> Web
    Web --> Planner
    Web --> Selector
    Planner --> Store
    Selector --> Store
    Selector --> Hubs
    Main -.->|verdrahtet| Web
    Main -.->|verdrahtet| Planner
    Main -.->|verdrahtet| Selector
```

## Level 2: Bausteine

| Baustein | Verantwortung | Schnittstelle |
|---|---|---|
| `TravelPlanner` | Reiseplan anlegen/aendern, Kandidaten pflegen, Kaskadenregel | `TravelPlanEditing` |
| `StopoverSelector` | Halbweg-Vorschlaege und erreichbare Verbindungsstaedte berechnen, Verbindungsstatus inklusive abgeleiteter Richtung, Auswahl speichern | `StopoverSelection` |
| `FileTravelPlanStore` | Plaene laden und atomar speichern | `TravelPlanStore` |
| `StaticHubDirectory` | Flughaefen und Hubs aus validierter JSON-Datei liefern | `HubDirectory` |
| `WebApp` | Routen, Formulare, HTML, Fehlerseiten, Healthcheck, Netzwerk-Erweiterung | Produktoberflaeche (HTTP) |
| `WeeklySchedulePlanner` | Wochenflugplaene anlegen und archivieren | `WeeklyScheduleEditing` |
| `FlightSegmentRecorder` | Datierte Segmente und Preis-Snapshots pflegen | `FlightSegmentEditing` |
| `RouteComparer` | Hin- und Rueckketten filtern, bewerten und sortieren | `RouteComparison` |
| `FileFlightInventoryStore` | Flugbestand atomar laden und speichern | `FlightInventoryStore` |
| `SavedRouteOrganizer` | Routen speichern, favorisieren, verwerfen, Buchungen erfassen | `SavedRouteEditing`, `BookingTracking` |
| `FileSavedRouteStore` | Routenbestand atomar laden und speichern | `SavedRouteStore` |
| `FlightSearchService` | Kontingent verwalten, Suchen ausfuehren, Segmente uebernehmen | `QueryQuotaEditing`, `FlightSegmentSearch` |
| `FileSearchStateStore` | Kontingent und Suchlaeufe atomar speichern | `SearchStateStore` |
| `AirportConnectionService` | Verbindungsliste parsen, speichern, archivieren | `AirportConnectionEditing` |
| `AirportDirectoryImporter` | CSV laden, filtern, mischen, schreiben, Verzeichnis neu laden | `import-airport-directory` |
| `BerDestinationsImporter` | BER-Seite laden, parsen, Verbindungen upserten | `import-ber-destinations` |
| `RouteNetworkImporter` | AeroDataBox-Routen laden, upserten, Kontingent verbrauchen | `import-route-network` |
| `WeeklyPatternImporter` | 14 FIDS-Fenster laden, Wochentage gruppieren, Wochenflugplaene upserten | `import-weekly-flight-patterns` |
| `planStopoverPatterns` | aktive Wochenmuster kombinieren, Datumspaare und Aufenthaltstage berechnen | reine Domain-Funktion |
| `searchConnections` | aktive Flugverbindungen zu Direkt-, Ein-Stopp- und Zwei-Stopp-Kandidaten kombinieren, Richtungsherkunft bestimmen | reine Domain-Funktion |
| `PriceSearchService` | Legs validieren, Cache und Anbieterkontingent pruefen, Preise abrufen und summieren | `search-flight-prices` |
| `SerpApiPriceProvider` | Google-Flights-One-Way-Abfragen und Antwortparsing | `FlightPriceProvider` |
| `IgnavPriceProvider` | Ignav-One-Way-Abfragen und Antwortparsing | `FlightPriceProvider` |
| `FilePriceStateStore` | Preiskontingent und Preis-Cache atomar speichern | `PriceStateStore` |
| `StaticHubDirectory` | Flughaefen halten, suchen, neu laden | `HubDirectory` |
| `DeterministicFlightDataProvider` | Lokaler Zwilling der Flugdaten-Quelle | `FlightDataProvider` |
| `main.ts` | Konfiguration lesen, Implementierungen verdrahten, Server starten | Prozesseinstieg |

## Source layout

```
src/
  domain/       travel-plan.ts, stopover.ts, stopover-patterns.ts, connection-search.ts, price-search.ts, flight-inventory.ts, fids.ts, route-comparison.ts, saved-routes.ts, flight-search.ts, airport-connections.ts, airport-directory.ts, errors.ts
  app/          travel-planner.ts, stopover-selector.ts, flight-inventory-services.ts, weekly-pattern-importer.ts, route-network-importer.ts, price-search-service.ts
  adapters/     file-travel-plan-store.ts, file-flight-inventory-store.ts, file-saved-route-store.ts, file-search-state-store.ts, file-price-state-store.ts, deterministic-flight-data-provider.ts, static-hub-directory.ts, aerodatabox-fids-provider.ts, serpapi-price-provider.ts, ignav-price-provider.ts
  web/          app.ts, pages.ts, html.ts
  main.ts
features/steps/ configure-travel-plan.steps.js, select-halfway-stopovers.steps.js
e2e/            runner, cucumber config, steps, support
scripts/        run-gherkin.mjs, measure-coverage.sh, merge-coverages.sh
data/           airports.json
```

Die Component interfaces liegen jeweils neben ihrer ersten Implementierung: `src/app/` fuer die Domain-Schnittstellen, `src/adapters/` fuer Persistenz und Referenzdaten.
