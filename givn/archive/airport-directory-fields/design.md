# Design: airport-directory-fields

## Scope

Extends the imported airport record with the remaining OurAirports fields and exposes them through a server-side directory search.

## Data model

`Airport` gains optional fields; existing files without them remain valid:

```ts
name?: string; region?: string; continent?: string; elevationFt?: number;
ident?: string; icaoCode?: string; homeLink?: string; wikipediaLink?: string;
keywords?: string; type?: string; scheduledService?: boolean;
```

Mapping from OurAirports: `name`, `iso_region` -> `region`, `continent`, `elevation_ft`, `ident`, `icao_code`, `home_link`, `wikipedia_link`, `keywords`, `type`, `scheduled_service`.

`StaticHubDirectory` parses and preserves the optional fields; the importer merges them via the existing spread and preserves `hub`.

## Directory search

`/settings/airports` gains `?q=` and renders a result table: IATA, Name, Stadt, Region, Land, Hoehe, Homepage, Wikipedia. `GET /airports/search` returns the fields in JSON. The typeahead uses only IATA and label; the table shows the rest.

## Tests

- Component: import a CSV with name/region/elevation/links; assert the stored fields.
- E2E: modified import scenario asserts the result table shows `DE-BE` and the home link.
- Existing import filter and hub scenarios remain unchanged.

## Impact

No new component, store, or endpoint. The directory page adds a read-only query. No ADR; the data extension follows the existing import decision.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; design system unchanged. The `airport-directory` screen gains a result table that stacks at mobile width. Evidence from the modified E2E under `givn/changes/airport-directory-fields/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| import-airport-directory / import (existing) | Flughafenliste importieren und durchsuchen (modified) | Web UI | Playwright clicks import and reads the directory search table |

## Decisions

No open proposal question.
