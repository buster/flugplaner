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
