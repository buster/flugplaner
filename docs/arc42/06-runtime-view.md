# 6. Runtime View

## Reiseplan anlegen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant P as TravelPlanner
    participant S as FileTravelPlanStore

    U->>W: POST /plans (Formular)
    W->>P: create(draft)
    P->>P: Regeln R1-R8 pruefen
    alt Regelverstoss
        P-->>W: ValidationError (Regeltext)
        W-->>U: HTTP 422, Formular mit Hinweis und Rueckweg
    else gueltig
        P->>S: save(plan)
        S->>S: Temp-Datei schreiben, fsync, rename
        P-->>W: gespeicherter Reiseplan
        W-->>U: HTTP 303 auf /plans/:id, Detailseite
    end
```

## Halbweg-Stopovers anzeigen und freigeben

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant C as StopoverSelector
    participant H as StaticHubDirectory
    participant S as FileTravelPlanStore

    U->>W: GET /plans/:id/stopovers/:candidate
    W->>C: proposals(planId, candidate)
    C->>S: find(planId)
    C->>H: hubs()
    C->>C: Distanz, Streckenanteil, Umweg berechnen
    C-->>W: Vorschlaege oder Fallback mit drei naechsten Hubs
    W-->>U: HTML-Tabelle mit Werten und Formular
    U->>W: POST /plans/:id/stopovers/:candidate (Auswahl)
    W->>C: saveSelection(...)
    C->>C: R3-R7 pruefen, outsideCorridor berechnen
    C->>S: save(plan)
    C-->>W: Warnung (falls nur eine Stadt) oder Erfolg
    W-->>U: HTTP 303 auf Detailseite, freigegebene Staedte sichtbar
```

## Start und Referenzdatenpruefung

```mermaid
sequenceDiagram
    participant M as main.ts
    participant H as StaticHubDirectory
    participant S as FileTravelPlanStore

    M->>H: load(data/airports.json)
    alt Datei fehlt, ist korrupt oder verletzt das Schema
        H-->>M: Fehler mit konkreter Stelle
        M-->>M: Prozess endet mit Exitcode ungleich 0
    else gueltig
        M->>S: lade travel-plans.json (fehlend = leerer Bestand)
        M->>M: Express-Server auf PORT starten
    end
```

## Flugsegment anlegen und Preis aktualisieren

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant R as FlightSegmentRecorder
    participant S as FileFlightInventoryStore

    U->>W: POST /segments
    W->>R: create(draft)
    R->>R: Regeln R1-R4, Preis und Zeiten pruefen
    alt gueltig
        R->>S: save(segment mit Preis-Snapshot)
        W-->>U: 303 auf /segments
    else Regelverstoss
        R-->>W: ValidationError
        W-->>U: 422 mit exaktem Hinweis
    end
```

## Routenvergleich

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant C as RouteComparer
    participant P as TravelPlanStore
    participant I as FlightInventoryStore

    U->>W: GET /plans/:id/compare?sort=price
    W->>C: compare(planId, sort)
    C->>P: find(planId)
    C->>I: listSegments()
    C->>C: Ketten bilden, harte Filter, Bewertung
    C-->>W: Routen oder Grund
    W-->>U: HTML-Tabelle mit Preisen und Nachtflug-Anteil
```

## Route speichern und Buchung erfassen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant O as SavedRouteOrganizer
    participant S as SavedRouteStore

    U->>W: POST /plans/:id/routes (Segment-IDs)
    W->>O: save(planId, draft)
    O->>O: Duplikat pruefen, Segmente snappen, Preis berechnen
    O->>S: save(route)
    W-->>U: 303 auf Routendetail
    U->>W: POST .../segments/:index (PNR, Betrag)
    W->>O: markBooked(...)
    O->>O: Betrag pruefen, Status ableiten
    O->>S: save(route)
    W-->>U: 303 mit neuem Status
```

## Automatische Suche mit Kontingent

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant F as FlightSearchService
    participant S as FileSearchStateStore
    participant P as FlightDataProvider
    participant I as FlightInventoryStore

    U->>W: POST /plans/:id/search
    W->>F: search(planId, request)
    F->>S: load quota
    alt Restkontingent zu klein
        F->>S: save blocked run
        F-->>W: Abfragekontingent erschoepft
    else genug
        F->>S: used erhoehen
        F->>P: search(days)
        alt Anbieterfehler
            F->>S: save failed run
        else Angebote
            F->>I: Segmente anlegen oder Preis aktualisieren
            F->>S: save completed run
        end
    end

## Stopover-Vorschlaege mit Verbindungsstatus

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant S as StopoverSelector
    participant I as FlightInventoryStore

    U->>W: GET /plans/:id/stopovers/:candidate
    W->>S: view(...)
    S->>I: listSegments()
    S->>S: Korridor-Vorschlaege und Verbindungsstatus berechnen
    S-->>W: Vorschlaege mit connected-Flag
    W-->>U: Tabelle mit Verbindungsspalte
```

## Flugverbindungen als Liste erfassen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant C as AirportConnectionService
    participant S as FileFlightInventoryStore

    U->>W: POST /connections (Textarea)
    W->>C: importList(text)
    C->>C: Zeilen parsen, Flughaefen pruefen, Duplikate erkennen
    C->>S: neue oder reaktivierte Verbindungen speichern
    C-->>W: Bericht (neu, reaktiviert, uebersprungen, Fehler)
    W-->>U: Liste und Bericht
```

## Flughafenimport und Suche

```mermaid
sequenceDiagram
    actor B as Betreiber
    participant W as WebApp
    participant I as AirportDirectoryImporter
    participant D as StaticHubDirectory

    B->>W: POST /settings/airports
    W->>I: import()
    I->>I: CSV laden, filtern, mischen
    I->>I: airports.json atomar schreiben
    I->>D: reload()
    I-->>W: Bericht
    W-->>B: Bestand und Bericht
    B->>W: GET /airports/search?q=...
    W->>D: search(q)
    D-->>W: Treffer
```

## Flughafensuche mit Detailfeldern

```mermaid
sequenceDiagram
    actor B as Betreiber
    participant W as WebApp
    participant D as StaticHubDirectory

    B->>W: GET /settings/airports?q=Test
    W->>D: search(q, 50)
    D-->>W: Treffer mit Name, Region, Land, Hoehe, Links
    W-->>B: Ergebnistabelle
```

## BER-Zielliste importieren

```mermaid
sequenceDiagram
    actor B as Betreiber
    participant W as WebApp
    participant I as BerDestinationsImporter
    participant S as FileFlightInventoryStore

    B->>W: POST /connections/import-ber
    W->>I: import()
    I->>I: Seite laden, Tabellen parsen
    loop Ziel
        I->>S: Verbindung anlegen oder aktualisieren
    end
    I-->>W: Bericht (neu, aktualisiert, Fehler)
    W-->>B: Verbindungsliste mit Flugzeit
```

## Streckennetz importieren

```mermaid
sequenceDiagram
    actor B as Betreiber
    participant W as WebApp
    participant I as RouteNetworkImporter
    participant Q as FlightSearchService
    participant A as AeroDataBox
    participant S as FileFlightInventoryStore

    B->>W: POST /network/import
    W->>I: import(airport, date)
    I->>Q: consume(1)
    alt Key fehlt oder Kontingent 0
        I-->>W: Fehlerbericht
    else genug
        I->>A: routes/daily
        A-->>I: Routen
        I->>S: Verbindungen upserten
        I-->>W: Bericht und Netzwerkliste
    end
```

## Wochenmuster importieren

```mermaid
sequenceDiagram
    actor B as Betreiber
    participant W as WebApp
    participant I as WeeklyPatternImporter
    participant F as FidsProvider
    participant S as FileFlightInventoryStore

    B->>W: POST /weekly-schedules/import
    W->>I: import(airport, weekStart)
    I->>I: Cache, Key, 14 Kontingent pruefen
    loop 7 Tage x 2 Fenster
        I->>F: FIDS 12h
        F-->>I: Fluege
    end
    I->>S: Wochenmuster upserten
    I-->>W: Bericht und Liste
```

## Stopover-Daten berechnen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant D as planStopoverPatterns
    participant S as FileFlightInventoryStore

    U->>W: POST /stopover-patterns
    W->>S: aktive Wochenmuster lesen
    S-->>W: Wochenmuster
    W->>D: planStopoverPatterns(route, start, fenster)
    D->>D: Muster kombinieren, Aufenthaltstage filtern
    D-->>W: Datumspaare oder Hinweis
    W-->>U: sortierte Tabelle
```

## Verbindungen suchen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant D as searchConnections
    participant S as FileFlightInventoryStore

    U->>W: GET /connection-search
    W->>S: aktive Flugverbindungen lesen
    S-->>W: Flugverbindungen
    W->>D: searchConnections(start, ziel, maxStopps)
    D->>D: Direkt- und Ein-Stopp-Kandidaten, Richtungsherkunft
    D-->>W: Kandidaten oder Hinweis
    W-->>U: Tabellen mit Legs und Kennzeichen
```

## Erreichbare Stopover-Staedte anzeigen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant S as StopoverSelector
    participant C as searchConnections
    participant I as FileFlightInventoryStore

    U->>W: GET /plans/:id/stopovers/:candidate
    W->>S: view(plan, candidate)
    S->>I: Segmente, Wochenmuster, Verbindungen lesen
    S->>S: Halbweg-Vorschlaege und Verbindungsstatus
    S->>C: Ein-Stopp-Kandidaten bilden
    C-->>S: erreichbare Staedte mit Richtungsherkunft
    S-->>W: Vorschlaege, erreichbare Staedte, Fallback
    W-->>U: auswaehlbare Tabellen
```

## Netzwerk aus der Verbindungssuche erweitern

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant N as RouteNetworkImporter
    participant A as AeroDataBox
    participant S as FileFlightInventoryStore

    U->>W: GET /connection-search ohne Treffer
    W-->>U: Angebot "Netzwerk von CHC laden"
    U->>W: POST /network/import airport=CHC
    W->>N: import(CHC, date)
    N->>N: Cache, Key, Kontingent pruefen
    N->>A: routes/daily
    A-->>N: Routen
    N->>S: Verbindungen upserten
    N-->>W: Bericht und Direktziele
    W-->>U: Netzwerkseite mit "Netzwerk laden" je Ziel
```

## Flugpreise je Leg suchen

```mermaid
sequenceDiagram
    actor U as Urlaubsplaner
    participant W as WebApp
    participant P as PriceSearchService
    participant C as FilePriceStateStore
    participant S as SerpApi
    participant I as Ignav

    U->>W: POST /price-search (Route, Daten, Anbieter)
    W->>P: search(input)
    P->>C: Kontingent und Cache lesen
    loop je Leg und Anbieter
        alt Cache frisch
            C-->>P: gecachte Angebote
        else Kontingent frei
            P->>S: One-Way-Suche
            S-->>P: Preise und Segmente
            P->>C: Angebote und Verbrauch speichern
        end
    end
    P-->>W: Leg-Ergebnisse, Summe, Kontingent
    W-->>U: Preistabellen und getrennte Gesamtsumme
```
