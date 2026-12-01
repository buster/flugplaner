# Design: travel-plan-and-halfway-stopovers

## Scope

First implementation slice of the `stopover-flight-planning` topic: a server-rendered web application that stores family `Reiseplan`e durably and computes halfway `Stopover` proposals. No flight data, no route comparison, no booking.

## Technology decisions

| Concern | Decision | Version and source |
|---|---|---|
| Runtime | Node.js 22 LTS on the host; container image `node:22-alpine` | Host runtime `node --version` = v22.20.0 (2026-12-01); Node 22 is an LTS line per nodejs.org |
| Language | TypeScript, compiled to `dist/` with `tsc` | TypeScript 5.9.3, checked on registry.npmjs.org on 2026-12-01 (latest 5.x; 7.0.2 exists but the 5.x line is the conservative choice for this toolchain) |
| Web framework | Express, server-rendered HTML, no client-side JavaScript | express 5.3.0, checked on registry.npmjs.org on 2026-12-01 |
| HTML rendering | Typed template-literal functions with an escaping `html` tag | No template dependency; all interpolations escaped |
| Persistence | One JSON document (`travel-plans.json`) written atomically | No database; see Decisions |
| Gherkin runner | cucumber-js, `strict: true` pinned in `cucumber.js` | @cucumber/cucumber 13.3.0, checked on registry.npmjs.org on 2026-12-01; engines `22 \|\| 24 \|\| >=26` |
| Browser driver | Playwright (default driver per policy) | @playwright/test 1.65.2, checked on registry.npmjs.org on 2026-12-01 |
| Coverage | c8 over Node's `NODE_V8_COVERAGE`, Cobertura reports | c8 12.0.0, checked on registry.npmjs.org on 2026-12-01 |
| Container | `node:22-alpine` for the app service | Image tag resolved at setup; Node 22 LTS line |

No version number above is written from memory; each carries its lookup note.

## Architecture impact

```mermaid
flowchart LR
    Browser["Browser (Urlaubsplaner)"] -->|HTTP form navigation| Web["WebApp adapter<br/>Express + server-rendered HTML"]
    Web --> TP["Component interface: TravelPlanEditing"]
    Web --> SS["Component interface: StopoverSelection"]
    TP --> Planner["TravelPlanner"]
    SS --> Selector["StopoverSelector"]
    Planner --> Store["Component interface: TravelPlanStore"]
    Selector --> Store
    Planner --> Hubs["Component interface: HubDirectory"]
    Selector --> Hubs
    Store --> FileStore["FileTravelPlanStore<br/>JSON + atomic rename"]
    Hubs --> StaticHubs["StaticHubDirectory<br/>data/airports.json"]
```

### Component interfaces and Components

| Component interface | Consumer use case | Consumers | Implementing Component today | Split trigger |
|---|---|---|---|---|
| `TravelPlanEditing` | `configure-travel-plan` | `WebApp` | `TravelPlanner` | A second consumer needs plan editing with a different contract (e.g. import) |
| `StopoverSelection` | `select-halfway-stopovers` | `WebApp` | `StopoverSelector` | Stopover choice gains a second independent consumer (e.g. automated search suggestions) |
| `TravelPlanStore` | persistence for both use cases | `TravelPlanner`, `StopoverSelector` | `FileTravelPlanStore` | Concurrent multi-user access or query needs beyond full-document load |
| `HubDirectory` | reference data for both use cases | `TravelPlanner`, `StopoverSelector` | `StaticHubDirectory` | The curated airport file is replaced by an external airport service |

Adapters implement exactly one Component interface. `WebApp` is the adapter for the product interface (browser); it contains no business rules and calls only the two domain Component interfaces. The composition root is `src/main.ts`; it alone names implementations.

## Data model

`data/airports.json` (reference data, curated):

```json
{
  "airports": [
    {"iata":"BER","city":"Berlin","country":"DE","lat":52.3667,"lon":13.5033,"hub":false},
    {"iata":"DOH","city":"Doha","country":"QA","lat":25.2731,"lon":51.6081,"hub":true}
  ]
}
```

`travel-plans.json` (persisted state):

```json
{
  "version": 1,
  "plans": [
    {
      "id": "b7c9c1a2-6d55-4b5a-9b0a-6f0a2a4f7d31",
      "name": "Fruehjahr 2027",
      "origin": {"iata":"BER","city":"Berlin","lat":52.3667,"lon":13.5033},
      "earliestDeparture": "2027-03-20",
      "latestReturn": "2027-04-25",
      "minTripDays": 14,
      "maxTripDays": 21,
      "travelers": 4,
      "maxStopoversPerDirection": 1,
      "stopoverMinHours": 24,
      "stopoverMaxHours": 72,
      "distinctReturnStopover": true,
      "corridorMinShare": 30,
      "corridorMaxShare": 70,
      "maxDetourPercent": 25,
      "nightFlightMinHours": 6,
      "candidates": [
        {
          "iata": "BKK",
          "city": "Bangkok",
          "lat": 13.69,
          "lon": 100.7501,
          "approvedStopovers": [
            {"iata":"DOH","city":"Doha","lat":25.2731,"lon":51.6081,"outsideCorridor":false}
          ]
        }
      ]
    }
  ]
}
```

Invariants are enforced in the domain before any write: unique non-empty plan name; exactly one origin; `earliestDeparture <= latestReturn`; `travelers >= 1`; `stopoverMinHours <= stopoverMaxHours`; `0 <= corridorMinShare <= corridorMaxShare <= 100`; `0 <= maxDetourPercent <= 100`; candidates unique, different from the origin, at least one candidate; approved stopovers unique, different from origin and candidate. Removing a candidate removes its `approvedStopovers` in the same write.

## Distance and corridor calculation

Great-circle distance (haversine, mean Earth radius 6371.0088 km) between two airports.

- `share = d(origin, hub) / (d(origin, hub) + d(hub, candidate))` in percent; inclusion uses the unrounded ratio, display rounds half-up to an integer.
- `detourPercent = ((d(origin, hub) + d(hub, candidate)) / d(origin, candidate) - 1) * 100`; inclusion uses the unrounded ratio, display rounds half-up.
- A hub is a proposal when `corridorMinShare <= share <= corridorMaxShare` and `detourPercent <= maxDetourPercent`.
- No proposal: report `Kein bekanntes Drehkreuz liegt im Streckenmitte-Korridor` and list the three hubs with the smallest detour, with their detour percentage.
- Manual addition: allowed for any airport in the directory that is not origin or candidate; `outsideCorridor` is `true` when the airport is not a proposal by the corridor rule.

## Web interface

| Route | Method | Purpose |
|---|---|---|
| `/` | GET | Plan list with links; empty state with a create link |
| `/plans/new` | GET | Create form |
| `/plans` | POST | Create plan |
| `/plans/:id` | GET | Plan detail: criteria, candidates, approved stopovers |
| `/plans/:id/edit` | GET | Edit form with existing values and candidate rows |
| `/plans/:id` | POST | Update plan (including removing candidate rows) |
| `/plans/:id/stopovers/:candidate` | GET | Stopover proposals for one candidate |
| `/plans/:id/stopovers/:candidate` | POST | Save approved stopovers (checkbox set plus optional manual airport) |
| `/healthz` | GET | Readiness probe, `ok` |

Forms use `application/x-www-form-urlencoded`, POST-redirect-GET, and no JavaScript. Validation failures re-render the form with HTTP 422, a heading, the exact rule message, and a link back to the plan or list. Every input has a visible `<label>`; the page has `lang="de"`, a `<title>` and one `<h1>`.

## Step Definitions

| Capability | Step definition file | Permanent merge target |
|---|---|---|
| `configure-travel-plan` | `features/steps/configure-travel-plan.steps.js` | same file |
| `select-halfway-stopovers` | `features/steps/select-halfway-stopovers.steps.js` | same file |
| `configure-travel-plan` (`@e2e`) | `e2e/steps/configure-travel-plan.steps.js` | same file |
| `select-halfway-stopovers` (`@e2e`) | `e2e/steps/select-halfway-stopovers.steps.js` | same file |

No delta step copies are created; the permanent files are written directly, so the archive integrity check finds every phrase permanently bound. Non-E2E steps call the domain Component interfaces in process. E2E steps live in the separate `e2e/` package and drive Chromium through Playwright; they import no production source.

## Test runner and strict mode

`givn/commands.yaml`:

- `verify.command: "node scripts/run-gherkin.mjs non-e2e"`
- `verify.e2e_command: "node e2e/run-e2e.mjs"`
- `run.command: "node dist/server.js"`, `product_type: server`, `port_env: "PORT"`, `ready_path: "/healthz"`.

`scripts/run-gherkin.mjs`:

1. Runs `npm run build`.
2. Runs `cucumber-js --config cucumber.js --tags "not @e2e" "$GIVN_FEATURES" --format json:<tmp>`.
3. Converts the Cucumber JSON to GIVN's result file with `givn test-result --cucumber-json <tmp>`.
4. Exits non-zero when Cucumber failed, when `failed > 0`, when `skipped > 0`, or when `total == 0`.

`cucumber.js` pins `strict: true` (Cucumber 13 supports `strict` and defaults it to true; parking it explicitly prevents a configuration regression). Undefined, pending, and ambiguous steps therefore fail the run; the wrapper rejects empty runs, so a zero-scenario "pass" cannot occur.

Single scenario: `npx cucumber-js --config cucumber.js --name "<scenario title>" <feature-or-dir>`.

E2E single scenario: `node e2e/run-e2e.mjs --name "<scenario title>"`.

## E2E smoke test infrastructure

- **Runner command:** `node e2e/run-e2e.mjs`; it selects `--tags "@e2e"` and receives the same `GIVN_FEATURES` path.
- **Framework:** cucumber-js plus Playwright Chromium (`@playwright/test` 1.65.2). Playwright is the mandated default browser driver.
- **Package boundary:** `e2e/` is a separate npm package with its own `package.json`, `cucumber.js`, runner and step definitions. It imports no `src/` or `dist/` module; it starts the built server as a child process and drives the page in a browser.
- **Local infrastructure:** the E2E support starts one `dist/server.js` per scenario on `127.0.0.1:${E2E_PORT:-4173}` with a fresh temporary `DATA_DIR`, waits for `/healthz`, and stops it after the scenario. The runner builds the app and executes Cucumber. No external service is needed. The server handles `SIGTERM` with a graceful `server.close()` so V8 coverage is flushed on shutdown.
- **Strictness proof:** the setup task runs a temporary undefined-step scenario and confirms the runner exits non-zero; it also runs an empty feature directory and confirms the zero-scenario rejection.
- **Browser install:** `npx playwright install chromium` is part of the setup task; Chromium is the only browser required.

## Visual Design Contract

- Interface: web
- Viewports: mobile (360x780), desktop (1920x1080)
- Design system: `docs/design/design-system.md`

Tokens, primitives, breakpoints, accessibility rules, screens and capture mechanics live in the design system document. The contract is style-level: a neutral light theme with one accent color, a 4/8 px spacing scale, system font stack, 12 px radii, low elevation, and no motion beyond a 120 ms focus transition that is disabled under `prefers-reduced-motion`.

Screens covered by this change:

- `plan-list`: plan overview and empty state.
- `plan-create` and `plan-edit`: the same criteria form in create and edit mode.
- `plan-detail`: saved criteria, candidates, approved stopovers.
- `stopover-selection`: proposals, manual addition field, and warning for one approved city.

Rendered reference: `docs/design/reference/plan-form.html` is the selected static reference page for the create/edit form, with `option-warm.html` and `option-compact.html` as the two alternative rendered directions considered. Production templates follow the selected neutral direction.

Capture mechanism: an `After` hook in `e2e/steps/support.js` asserts the visual baseline (title, single `h1`, labelled controls, no internal identifiers, German language, no duplicated visible content, reduced-motion honored, error page has a heading and a way back) and captures a final-state screenshot per viewport after the final assertion, with animations frozen and fonts and network settled. Evidence path: `givn/changes/<change-id>/evidence/visual/<scenario-slug>/<viewport>.png`; intermediate captures go to `reports/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario title | Real interface | Driving mechanism |
|---|---|---|---|
| `configure-travel-plan` / create a plan | Familien-Reiseplan anlegen | Web UI | Playwright Chromium: navigate to `/plans/new`, fill labelled inputs, click "Reiseplan speichern", read the rendered plan page |
| `configure-travel-plan` / edit a plan | Reiseplan-Kriterien aendern | Web UI | Playwright Chromium: open the plan, click "Bearbeiten", change the return date, click "Reiseplan speichern", read the rendered plan page |
| `select-halfway-stopovers` / open proposals | Halbweg-Stopovers fuer einen Zielkandidaten anzeigen | Web UI | Playwright Chromium: open the plan, click the candidate's "Stopovers waehlen" link, read the rendered proposal table |
| `select-halfway-stopovers` / submit selection | Stopover-Staedte fuer Bangkok freigeben | Web UI | Playwright Chromium: check the Doha and Dubai boxes, click "Stopover speichern", read the rendered approved list |

## Black-box-first policy

Every behaviour is proven through the browser for the four real user actions. The component scenarios exist because they assert rules and refusals that the four E2E actions cannot distinguish in one pass (date validation, person count, duplicate name, corridor bounds, cascade removal, manual outside-corridor marking, one-city warning, deselect, empty proposal list). Each component scenario states a rule-level outcome that is not a re-assertion of its E2E action's end state.

## External boundary cases

| Boundary | Adversarial cases | Expected handling |
|---|---|---|
| `airports.json` (reference data) | file missing, invalid JSON, duplicate IATA code, latitude outside -90..90, longitude outside -180..180, hub flag missing | Server refuses to start and prints the offending entry; no plan is served with partial reference data |
| `travel-plans.json` (persistence) | file missing (first run), corrupt JSON, unknown schema version, unwritable directory, interrupted write | Missing file starts an empty store; corrupt or unknown-version state refuses to start without overwriting the file; an interrupted write leaves the previous complete file intact because writes use temp-file plus rename |
| Plan form input | missing name, non-integer person count, invalid date, unknown airport code, unknown candidate code, replayed create | HTTP 422 with the exact rule message; a replayed create hits the unique-name rule |
| Stopover form input | unknown airport code, origin or candidate as stopover, replayed submit | HTTP 422 with the exact rule message; approved set is replaced, not duplicated |

Sensitivity checks: unique-name identity, corridor boundaries at exactly 30 and 70 percent, detour boundary at exactly 25 percent, one-candidate and one-approved-stopover limits, and cascade precedence when a candidate with approvals is removed.

## Local runnability and digital twins

- **Local run command:** `docker compose up --build` starts the application with a named volume for plan data on `http://localhost:8080`. The compose network is isolated; the app needs no host service.- **Without Docker:** `npm ci && npm run build && DATA_DIR=./data PORT=8080 node dist/server.js`; documented in the README.
- **Digital twins:** none required by this change. The only external input is the bundled airport reference file. The flight-data twin arrives with `automated-flight-search-with-quota`.
- **Interface obstacles:** none anticipated. The UI is server-rendered with plain form posts; Playwright uses `getByLabel`, `getByRole` and `click`, and keeps one browser context per scenario.

## Coverage process boundaries

| Process | Started by | Instrumented artifact | Profile output | Merge step | Non-zero production probe |
|---|---|---|---|---|---|
| Non-E2E Cucumber runner | `scripts/run-gherkin.mjs non-e2e` | `NODE_V8_COVERAGE=coverage/raw/non-e2e`, compiled `dist/` executed through the step glue | V8 JSON files in `coverage/raw/non-e2e` | `c8 report --temp-directory coverage/raw/non-e2e --reporter=cobertura --report-dir coverage/non-e2e-raw` then rename to `coverage/non-e2e-cobertura.xml` | `src/domain/stopover.ts` |
| Application server | `e2e/steps/support.js` (one fresh child process per scenario) | `NODE_V8_COVERAGE=coverage/raw/e2e`, `dist/server.js` | V8 JSON files in `coverage/raw/e2e` | `c8 report --temp-directory coverage/raw/e2e --reporter=cobertura --report-dir coverage/e2e-raw` then rename to `coverage/e2e-cobertura.xml` | `src/web/app.ts` |
| E2E Cucumber runner | `e2e/run-e2e.mjs` | no production source linked; contributes no measured file | excluded | none | not applicable |

Measured population: `src/**`. Excluded: `dist/`, `scripts/`, `e2e/`, `features/steps/`, `data/`, generated coverage. `merge-coverages.sh` copies both raw directories into `coverage/raw/merged` and runs `c8 report --temp-directory coverage/raw/merged --reporter=cobertura --report-dir coverage`, which writes `coverage/cobertura-coverage.xml`. The measured population is fixed here before the first run.

## Decisions

No open proposal questions exist: every `D<n>` would have been listed in the proposal's Open Questions, and none is. All intersecting ideation questions carry their status in the proposal.

**Ise rebuild decision:** none. This change creates the first implementation; no Source code exists that a rebuild could replace, so no rebuild axis is recorded.

**Storage mechanism:** one JSON document with atomic rename, not a database. Alternatives were SQLite and PostgreSQL; both add a runtime dependency or a service without a current need, because the application is a single-user personal tool with at most a handful of plans and no concurrent writers. Reversal to a database later needs a one-time JSON-to-database import; the JSON schema version field carries that migration point. Realized in `src/adapters/file-travel-plan-store.ts`.

**Server-rendered HTML without client JavaScript:** the interactions are plain form submissions; a client framework would add a build and a state-synchronisation surface with no observable benefit for four forms. Reversal to a client app would replace the `WebApp` adapter only; the domain Component interfaces stay unchanged.

## Use-case traceability

| Use-case element | Technical decision | Evidence |
|---|---|---|
| `configure-travel-plan` R1-R8 (validation, cascade) | `TravelPlanner` validates a `TravelPlanDraft`; `FileTravelPlanStore` persists only validated plans | Component scenarios in `configure-travel-plan.feature`; E2E "Familien-Reiseplan anlegen" and "Reiseplan-Kriterien aendern" |
| `configure-travel-plan` success guarantee (durable plan) | Atomic JSON write; read at startup | E2E scenarios observe the plan after navigation and the store persists across server restart (setup task smoke check) |
| `select-halfway-stopovers` R1-R2 (share, detour, transparency) | `src/domain/stopover.ts` haversine and corridor formulas | E2E "Halbweg-Stopovers fuer einen Zielkandidaten anzeigen"; component boundary scenarios |
| `select-halfway-stopovers` R3 (one-city warning) | `StopoverSelector.saveSelection` returns the warning without rejecting the save | Component scenario "Hinweis bei nur einer Stopover-Stadt und gefordertem abweichendem Rueckflug" |
| `select-halfway-stopovers` R4 (manual outside corridor) | `outsideCorridor` computed from the corridor rule at save time | Component scenario "Manuell ergaenzter Stopover ausserhalb des Korridors wird gekennzeichnet" |
| `select-halfway-stopovers` R5-R7 (validity, empty list, deselect) | Validation before write; proposal fallback list; replacement of the approved set | Component scenarios for rejection, fallback and deselect |
| Persona impact | `travel-planner--stopover-optimizer` reviews the plan form, proposal table and approved list for family clarity | Visual review of the rendered reference and E2E screenshots |

Personas: `travel-planner--stopover-optimizer` informs the form labels, the family person count and the plain-language corridor explanation. No second persona informs this change; `operator--self-hoster` and `external-provider--flight-api-and-airline` become relevant with flight data in later changes.
