# Design: route-network-graph

## Scope

Adds the AeroDataBox-backed route network import, stores route metadata on `Flugverbindung`, and a network page for querying outgoing routes per airport.

## Provider

AeroDataBox RapidAPI:

```
GET https://aerodatabox.p.rapidapi.com/airports/iata/{code}/stats/routes/daily/{YYYY-MM-DD}
X-RapidAPI-Key: $AERODATABOX_API_KEY
X-RapidAPI-Host: aerodatabox.p.rapidapi.com
```

Response `{"routes":[{"destination":{"iata":"DOH","name":"...","municipalityName":"...","countryCode":"QA","location":{"lat":..,"lon":..}},"averageDailyFlights":1.4,"operators":[{"name":"Qatar Airways"}]}]}`. `204` means no data.

For tests, `AERODATABOX_FIXTURE` points to a local JSON file; the adapter reads it instead of HTTP. The key check is skipped only for the fixture? No: tests can set a dummy key; the fixture bypasses HTTP but still exercises parsing/upsert. The missing-key scenario uses no key and no fixture.

## Data

`AirportConnection` gains optional:
- `source: 'manual' | 'ber' | 'aerodatabox'`
- `season: 'summer' | 'winter' | 'unknown'`
- `seasonDate: string`
- `dailyFlights: number`
- `lastSeen: string` (ISO timestamp)

Existing entries without them remain valid. `AirportConnection` already has airline and duration.

## Upsert

For each route:
- destination IATA must resolve in the directory; unknown -> error line.
- existing `origin -> destination`: update airline, dailyFlights, season, seasonDate, source, lastSeen, archived false.
- otherwise create.
Report: created, updated, skipped, errors.

## Quota

Extend `FlightSearchService` with `consume(count)` implementing `ExternalRequestBudget`: reset month, check max, increment and persist, return `{ok, used, max}`. The network importer consumes 1 before the call. Search and network share the monthly budget. The search flow keeps its existing behavior; the new method is used by the importer.

## UI

`/network`:
- GET `?airport=BER&date=2027-07-15` shows existing outgoing connections for the airport (no external call).
- POST `/network/import` checks key/quota, fetches, upserts, renders the list and report.
- Airport input uses the server search; date input default; nav `Netzwerk`.
- Table: Ziel, Airline, taegliche Fluege, Saison, Quelle, zuletzt gesehen, Flugzeit.

## Tests

- Component: fixture parsing/upsert; missing key; quota 0; existing update.
- E2E: set quota via UI, import Berlin from fixture, assert DOH/BKK with airline, daily flights, season.
- The fixture contains DOH and BKK.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screen `route-network`; table stacks at mobile width. Evidence under `givn/changes/route-network-graph/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-route-network / import | Streckennetz fuer Berlin importieren | Web UI | Playwright choose airport/date, click import, read rows |

## Decisions

No open proposal question. No new ADR; the adapter is a bounded data source. ADR-0002's provider pattern already covers external data adapters.
