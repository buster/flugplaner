# Design: airport-connections

## Scope

Adds one lightweight aggregate `Flugverbindung` and makes the stopover connection status read it in addition to segments and weekly schedules.

## Architecture impact

```mermaid
flowchart LR
    Web["WebApp"] --> C["Component interface: AirportConnectionEditing"]
    C --> Service["AirportConnectionService"]
    Service --> Inv["Component interface: FlightInventoryStore"]
    Stop["StopoverSelector"] --> Inv
```

| Component interface | Consumer | Implementing Component | Split trigger |
|---|---|---|---|
| `AirportConnectionEditing` | `WebApp` | `AirportConnectionService` | A second consumer needs another projection |

## Data model

Extend `flight-inventory.json` with an optional `connections` array (default `[]` for existing files):

```json
{"connections":[{"id":"...","origin":{"iata":"BER","city":"Berlin","lat":52.3667,"lon":13.5033},
 "destination":{"iata":"DOH","city":"Doha","lat":25.2731,"lon":51.6081},
 "airline":"Qatar Airways","note":"","archived":false}]}
```

Identity: `origin.iata` + `destination.iata`. No date, weekday, time, or price.

## Parsing

One line per connection. Accept `BER-DOH`, `BER -> DOH`, `BER DOH`, and an optional `;` or `|` airline suffix. Unknown codes and same-airport pairs are errors; other lines in the same input are still saved. Duplicates against active entries are skipped; an archived same-route entry is reactivated.

## Connection status

`StopoverSelector.view` marks a proposal connected when, for each leg, at least one active source exists:
- `Flugsegment`,
- `Wochenflugplan`,
- `Flugverbindung`.

Archived records of any kind do not count. No date or direction check.

## Web interface

| Route | Method | Purpose |
|---|---|---|
| `/connections` | GET | List plus bulk textarea |
| `/connections` | POST | Import list |
| `/connections/archive` | POST | Archive selected connections |

Navigation gains `Verbindungen`. The import report shows `neu`, `reaktiviert`, `uebersprungen` and the error lines.

## Step definitions

`features/steps/maintain-airport-connections.steps.js`, `e2e/steps/maintain-airport-connections.steps.js`; the stopover status scenario reuses existing steps.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. New screen `connections`; the stopover screen gains no visual change beyond the existing status source. Evidence under `givn/changes/airport-connections/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| maintain-airport-connections / import list | Flugverbindungen als Liste eingeben | Web UI | Playwright fill textarea, submit, read list |

## External boundary cases

- Unknown IATA code, empty line, same airport, missing separator: per-line error, valid lines saved.
- Duplicate active route: skipped; archived route: reactivated.
- Corrupt inventory store: startup refuses, unchanged from earlier changes.

## Test runner, coverage

Commands unchanged. New non-zero probe: `src/domain/airport-connections.ts`. No Ise rebuild; ADR-0001 already covers the JSON document extension.

## Decisions

No open proposal question. No new ADR; the aggregate is a small rule on the existing inventory document.
