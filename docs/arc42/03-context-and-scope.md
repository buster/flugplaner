# 3. Context and Scope

## Business context

Der Familien-Stopover-Planer plant eine Fernreise mit mehrtaegigen Zwischenstopps. Die Anwendung speichert den `Reiseplan`, berechnet Halbweg-Drehkreuze und gibt Stopover-Staedte frei. AeroDataBox liefert Direktziele und Wochenmuster; Preise und Buchung sind nicht angebunden.

```mermaid
flowchart LR
    Planner["Familien-Stopover-Planer"] -->|legt Reiseplan an, waehlt Stopovers| App["Flugplaner"]
    Family["Mitreisende Familie"] -.->|liest und bewertet Ergebnisse| App
    App -->|liest Flughafen- und Drehkreuzdaten| Airports["Flughafen-Verzeichnis (Referenzdatei)"]
    App -.->|spaeter: Flugangebote und Preise| Provider["Externe Flugdaten-Quelle"]
    App -.->|spaeter: externe Buchung| Booking["Airline / Buchungsportal"]
```

| Partner / User | Input to system | Output from system |
|---|---|---|
| Familien-Stopover-Planer | Reisekriterien, Zielkandidaten, Stopover-Auswahl, Wochenflugplaene, Flugsegmente, Routenauswahl, Buchungsstatus | Gespeicherter `Reiseplan`, Stopover-Vorschlaege, sortierter `Routenvergleich`, gespeicherte `Flugroute`n mit Buchungsstand |
| Mitreisende Familie | Keine direkte Eingabe | Lesbare Route-/Stopover-Zusammenstellung |
| Flughafen-Verzeichnis | IATA-Code, Stadt, Land, Koordinaten, Hub-Kennzeichen | Grundlage fuer Distanz- und Korridorberechnung |
| Externe Flugdaten-Quelle (spaeter) | Datierte Fluege und Preise | `Flugsegment`e, `Preis-Snapshot`s |
| Airline / Buchungsportal (spaeter) | Externe Buchungsbestaetigung | Buchungsstatus je Segment |

## Technical context

```mermaid
flowchart LR
    Browser["Browser des Planers"] -->|HTTP GET/POST, Formulare| Web["WebApp (Express, Port 8080)"]
    Web -->|Dateizugriff| Store["travel-plans.json im Datenverzeichnis"]
    Web -->|Dateizugriff| Airports["airports.json"]
    E2E["Playwright-E2E"] -->|HTTP und DOM| Web
    Test["cucumber-js Komponententests"] -->|direkte Component interfaces| Domain["Domain Components"]
```

| Interface | Technology / Protocol | Direction |
|---|---|---|
| Browser-Oberflaeche | HTTP, `application/x-www-form-urlencoded`, server-gerendertes HTML | eingehend und ausgehend |
| Persistenz | JSON-Datei im lokalen Datenverzeichnis, atomarer Rename | lesend und schreibend |
| Referenzdaten | JSON-Datei `data/airports.json`, beim Start validiert | lesend |
| Healthcheck | HTTP GET `/healthz` | eingehend |
| Flugbestand | JSON-Datei `flight-inventory.json`, atomar geschrieben | lesend und schreibend |
| Routenbestand | JSON-Datei `saved-routes.json`, atomar geschrieben | lesend und schreibend |
| Suchzustand | JSON-Datei `search-state.json` (Kontingent, Laeufe) | lesend und schreibend |
| Flugdaten-Anbieter | `FlightDataProvider` mit lokalem deterministischem Zwilling | ausgehend |
| Stopover-Verbindungsstatus | liest den aktiven Flugbestand beim Anzeigen der Vorschlaege | lesend |
| Verbindungsliste | HTTP-Formular `/connections`, speichert in `flight-inventory.json` | eingehend |
| Flughafenverzeichnis | OurAirports-CSV (HTTPS) oder lokale Datei, schreibt `airports.json` | eingehend |
| Flughafensuche | HTTP GET `/airports/search`; Ergebnistabelle unter `/settings/airports?q=` | eingehend |
| BER-Zielliste | HTTPS-Seite ber.berlin-airport.de, Import auf `/connections` | eingehend |
| AeroDataBox | HTTPS RapidAPI, `/airports/iata/{code}/stats/routes/daily/{date}` | eingehend |
| Netzwerkseite | `/network`, Import und Anzeige der Direktziele | eingehend |
| FIDS | AeroDataBox `/flights/airports/iata/{code}/{from}/{to}`, 12h-Fenster | eingehend |
| Stopover-Daten | HTTP GET/POST `/stopover-patterns`, liest aktive Wochenmuster, schreibt nichts | eingehend |
| Verbindungssuche | HTTP GET `/connection-search`, liest aktive Flugverbindungen, schreibt nichts | eingehend |
| Netzwerk erweitern | POST `/network/import` aus der Verbindungssuche und je Direktziel der Netzwerkseite | eingehend |
| SerpApi Preise | HTTPS `serpapi.com/search`, Google Flights One-Way | ausgehend |
| Ignav Preise | HTTPS `ignav.com/api/fares/one-way` | ausgehend |
| Preissuche | HTTP GET/POST `/price-search`, liest Route und zeigt Preise | eingehend |
| Flugdaten-Quelle | noch nicht angebunden (spaeterer Change) | spaeter ausgehend |
