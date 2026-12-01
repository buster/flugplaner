# 7. Deployment View

Die Anwendung laeuft als ein Container mit einem beschreibbaren Datenvolume. Es gibt keinen Datenbankdienst und keine externen Dienste.

```mermaid
flowchart LR
    subgraph host["Host / Docker Engine"]
        subgraph compose["docker compose Netz (isoliert)"]
            app["flugplaner<br/>node:22-alpine<br/>Port 8080"]
            volume[("Volume: flugplaner-data<br/>travel-plans.json")]
        end
        browser["Browser des Planers"]
    end
    browser -->|http://localhost:8080| app
    app --> volume
```

| Element | Konfiguration |
|---|---|
| App-Container | `node:22-alpine`, Build ueber `npm ci && npm run build`, Start `node dist/server.js` |
| Port | `8080` auf dem Host, `PORT` im Container |
| Datenvolume | benanntes Volume `flugplaner-data`, einghaengt auf `/app/data` |
| Referenzdaten | `data/airports.json` im Image; im lokalen Betrieb ueber `AIRPORTS_FILE` ueberschreibbar |
| Healthcheck | `GET /healthz` liefert `ok` |
| Start | `docker compose up --build` |

Fuer die Entwicklung ohne Docker: `npm ci && npm run build && DATA_DIR=./data PORT=8080 node dist/server.js`.
