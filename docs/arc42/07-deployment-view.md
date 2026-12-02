# 7. Deployment View

Die Anwendung laeuft als ein Container mit einem beschreibbaren Datenverzeichnis. Es gibt keinen Datenbankdienst. AeroDataBox, SerpApi und Ignav werden ueber HTTPS aufgerufen.

```mermaid
flowchart LR
    subgraph host["Host / Docker Engine"]
        subgraph compose["docker compose Netz (isoliert)"]
            app["flugplaner<br/>node:22-alpine<br/>Port 8080"]
            volume[("Bind mount: ./data<br/>JSON-Dateien")]
        end
        browser["Browser des Planers"]
    end
    browser -->|http://localhost:8080| app
    app --> volume
```

| Element | Konfiguration |
|---|---|
| App-Container | `node:22-alpine`, Build ueber `npm ci && npm run build`, Start `node dist/main.js` |
| Port | `8080` auf dem Host, `PORT` im Container |
| Datenverzeichnis | Bind mount `./data:/app/data` mit Plaenen, Flugbestand und Laufzeitstatus |
| Referenzdaten | `data/airports.json` im Image; im lokalen Betrieb ueber `AIRPORTS_FILE` ueberschreibbar |
| Preisanbieter | `SERPAPI_API_KEY`, `IGNAV_API_KEY`, Limits und Cache-TTL per Umgebung |
| Healthcheck | `GET /healthz` liefert `ok` |
| Start | `docker compose up --build` |

Fuer die Entwicklung ohne Docker: `npm ci && npm run build && DATA_DIR=./data PORT=8080 node dist/main.js`.
