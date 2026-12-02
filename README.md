# flugplaner

<!-- givn:begin:coverage-badge -->
[![Line Coverage: 85%](https://img.shields.io/badge/line%20coverage-85%25-brightgreen)](coverage/cobertura-coverage.xml)
[![Branch Coverage: 73%](https://img.shields.io/badge/branch%20coverage-73%25-brightgreen)](coverage/cobertura-coverage.xml)
<!-- givn:end:coverage-badge -->

Persoenlicher Planer fuer Familien-Fernreisen mit mehrtaegigen Zwischenstopps. Die Webanwendung speichert einen `Reiseplan` (Startort, Reisezeitraum, Personenzahl, Zielkandidaten, Stopover-Regeln) und schlaegt fuer jeden Zielkandidaten Drehkreuze ungefaehr auf halber Strecke zur Freigabe vor.

## Quick start

```sh
docker compose up --build
```

Then open <http://localhost:8080> and create the first travel plan.

Without Docker:

```sh
npm ci
npm run build
DATA_DIR=./data PORT=8080 node dist/main.js
```

<!-- givn:begin:run -->
## Run

Start the project:

```sh
node dist/main.js
```

The server listens on $PORT and answers readiness at /healthz; givn waits up to 60s for readiness.

<!-- givn:end:run -->

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | 22 LTS (`node --version` = v22.20.0 on 2026-12-01) | Application runtime and test runner |
| npm | 10 or newer | Dependency installation |
| Docker with Compose | optional | One-command local run |
| Playwright Chromium | installed per setup | Browser E2E tests |

```sh
npm ci
cd e2e && npm ci && npx playwright install chromium && cd ..
```

## Usage

The application has five screens:

| Screen | Route |
|---|---|
| Plan list | `/` |
| New plan | `/plans/new` |
| Plan detail | `/plans/:id` |
| Edit plan | `/plans/:id/edit` |
| Stopover selection | `/plans/:id/stopovers/:candidate` |
| Stopover dates | `/stopover-patterns` |
| Weekly flight schedules | `/weekly-schedules` |
| Dated flight segments | `/segments` |
| Flight connections | `/connections` |
| Connection search | `/connection-search` |
| Airport directory | `/settings/airports` |
| Route comparison | `/plans/:id/compare` |
| Saved route detail | `/plans/:planId/routes/:routeId` |
| Quota settings | `/settings/quota` |
| Automatic segment search | `/plans/:id/search` |

Create a plan with name, origin, date range, family size and destination candidates. The plan detail then links to the halfway stopover proposals for each candidate, showing great-circle share, detour, both leg distances and whether active flight segments exist for both legs (`verbunden` or `keine Verbindung im Bestand`). Approve or deselect cities; manual additions outside the configured corridor are marked.

Validation messages are returned with HTTP 422 and leave the stored plan unchanged. Saved plans survive a restart.

Die Flughafenliste laesst sich unter `Flughaefen` aus OurAirports importieren (grosse planmaessige Flughaefen mit IATA-Code); gespeichert werden Name, Stadt, Region, Land, Kontinent, Koordinaten, Hoehe, Ident/ICAO, Homepage, Wikipedia, Keywords und Typ. Bestehende Hubs bleiben erhalten. Alle Flughafenfelder nutzen eine serverseitige Suche mit `Stadt (IATA)` oder IATA-Code. Flugverbindungen halten direkte Strecken zwischen Flughaefen ohne Datum, Wochentag oder Preis fest, als einfache Liste im Textfeld. Die `Verbindungssuche` kombiniert sie zu direkten und Ein-Stopp-Verbindungen und kennzeichnet Teilstrecken, die nur aus der Gegenrichtung abgeleitet sind. In der Stopover-Auswahl erscheinen diese Ein-Stopp-Kandidaten als auswaehlbare `Erreichbare Stopover-Staedte`; abgeleitete Richtungen werden als `verbunden (abgeleitet)` gekennzeichnet. Halbweg-Vorschlaege ohne Verbindung im Bestand werden nicht angeboten, sondern nur gezaehlt. Fehlende Treffer bieten das Laden des Start- oder Zielflughafens an; auf der Netzwerkseite laesst sich jedes Direktziel mit `Netzwerk laden` weiter erkunden. Aus jedem Routenkandidaten fuehrt `Preise suchen` zu einer Preissuche je Leg ueber SerpApi und/oder Ignav; die Summe ist als getrennte Buchung gekennzeichnet. `Max. Verbindungen je Leg` filtert Umstiege innerhalb einer Teilstrecke; der Stopover in der Stadt zaehlt nicht. Die Planseite verlinkt fuer freigegebene Stopover-Kombinationen eine gemeinsame Preissuche fuer Hin- und Rueckrichtung und zeigt aus dem 12-Stunden-Cache die Summen sowie das beste bekannte Angebot. Die Suche kennt direkte, Ein-Stopp- und Zwei-Stopp-Verbindungen; Zwei-Stopp-Ergebnisse sind auf 100 Kandidaten begrenzt. Auf `Wochenflugplaene` laesst sich eine Beispielwoche aus AeroDataBox importieren (14 Fenster); daraus entstehen Wochentagsmuster je Strecke und Airline. Auf der Verbindungsseite laesst sich die BER-Zielliste importieren; jede Zeile wird als Berlin-Ziel mit Airline und Flugzeit uebernommen. Wochenflugplaene halten wiederkehrende Flugtage fest. Unter `Stopover-Daten` lassen sich daraus konkrete Datumspaare fuer einen 1- bis 2-taegigen Stopover zwischen Start, Drehkreuz und Ziel berechnen; die Berechnung ist rein lesend. Flugsegmente speichern datierte Direktfluege mit Preis, Waehrung und Snapshot-Zeitpunkt. Der Routenvergleich verbindet aktive Segmente zu gueltigen Hin- und Rueckrouten und sortiert nach Familienpreis oder Gesamtbewertung; gemischte Waehrungen werden ausgeschlossen. Eine Vergleichszeile laesst sich als Flugroute speichern, favorisieren, kommentieren und verwerfen; je Segment wird der externe Buchungsstatus mit PNR und gezahltem Betrag bis zum Abschluss nachgehalten. Das monatliche Abfragekontingent begrenzt automatische Suchen; Direktfluege werden als externe Segmente mit Preis-Snapshot uebernommen. Die Flugdaten-Quelle ist durch einen lokalen deterministischen Zwilling abgebildet.

## Development

| Command | Purpose |
|---|---|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run test:non-e2e` | Run component Gherkin scenarios (`cucumber-js`, strict mode) |
| `npm run test:e2e` | Run `@e2e` scenarios in Chromium through Playwright |
| `./measure-coverage.sh` | Write separate non-E2E and E2E Cobertura reports |
| `./merge-coverages.sh` | Merge both reports into `coverage/cobertura-coverage.xml` |

Both test levels execute the same `.feature` files selected by `GIVN_FEATURES`; the commands select their level with `--tags "not @e2e"` and `--tags "@e2e"`. A zero-scenario or skipped run fails.

The Gherkin scenarios are the executable specification. Permanent scenarios live under `givn/specs/`; the change delta lives under `givn/changes/<id>/specs/`.

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `DATA_DIR` | `./data` | Directory containing `travel-plans.json` |
| `AIRPORTS_FILE` | `./data/airports.json` | Airport and hub reference data |
| `RAPID_API_KEY` | empty | RapidAPI key in `.env` for route-network imports; compose maps it to `AERODATABOX_API_KEY` |
| `AERODATABOX_API_KEY` | empty | Direct key override for non-Docker runs; falls back to `RAPID_API_KEY` |
| `AERODATABOX_BASE_URL` | `https://aerodatabox.p.rapidapi.com` | AeroDataBox gateway |
| `AERODATABOX_API_HOST` | `aerodatabox.p.rapidapi.com` | RapidAPI host header |

`data/airports.json` and `data/flight-inventory.json` are bind-mounted into the container and committed to Git. Personal and runtime files (`data/travel-plans.json`, `data/search-state.json`, `data/import-log.json`, `data/saved-routes.json`) stay local and are ignored. AeroDataBox imports use a 7-day cache per airport and season; `Neu abrufen` on the network page bypasses it. Each import writes an entry to `/imports`.

## Contributing

This project uses the givn lifecycle: proposal, specifications, design, design review, tasks, implementation, review, archive. Run `givn instructions` as the first action of a session and work one coherent behaviour batch at a time. Scenario tasks are ticked only after their batch commit; commit messages carry the release note as their subject. Do not remove `@e2e` tags to bypass a gate.

## License

Proprietary. All rights reserved; no license is granted.

<!-- givn:begin:coverage -->
## Coverage

Merged report: [coverage/cobertura-coverage.xml](coverage/cobertura-coverage.xml)

Line coverage: 85% (6660/7869)
Branch coverage: 73% (1151/1583)

Reproduce the result:

```sh
./measure-coverage.sh
./merge-coverages.sh
```
<!-- givn:end:coverage -->
