# Design: ise-price-search-service-fresh

Behavior change: none

## Scope

Single-component rebuild of `PriceSearchService` from the permanent `search-flight-prices` specification, executed in a fresh subagent context. The service interface, its consumers, the persisted `PriceState` format, the cache/quota semantics and the visible price pages stay unchanged.

The replaceable boundary is exactly `src/app/price-search-service.ts`. The domain types, `FilePriceStateStore`, the SerpApi/Ignav adapters, the fixture provider, the web routes/pages and the test steps are not part of this component and are not replaced.

## Architecture Impact

```mermaid
flowchart LR
    Web["WebApp<br/>preis- und planseiten"] --> Service["PriceSearchService"]
    Main["main.ts<br/>composition root"] --> Service
    Service --> Providers["FlightPriceProvider<br/>SerpApi, Ignav, Fixture"]
    Service --> State["PriceStateStore<br/>Kontingent und Cache"]
    Service --> Domain["price-search.ts<br/>Validierung und Summe"]
```

### Component interfaces and Components

| Component interface | Consumer use case | Consumers | Implementing Component today | Split trigger |
|---|---|---|---|---|
| `PriceSearchService` | `search-flight-prices` | `src/web/app.ts` (Preisroute und Planseite), `src/main.ts` | `PriceSearchService` in `src/app/price-search-service.ts` | separate caching policy or a second independent price pipeline |

The interface is the class surface:

- `constructor(providers: FlightPriceProvider[], stateStore: PriceStateStore, options: { cacheHours: number; limits: Record<PriceProviderId, number> })`
- `quota(): Promise<Record<PriceProviderId, PriceQuotaStatus>>`
- `search(input: PriceSearchInput): Promise<PriceSearchResult>`
- `cachedSearch(input: PriceSearchInput): Promise<PriceSearchResult>`

## Rebuild Decision

`Decides D1: Single-component rebuild of PriceSearchService — realized in src/app/price-search-service.ts and verified by the existing component and E2E scenarios.`

```text
Rebuild scope: component
Rebuild access: working-tree
Rebuild outcome: adopt
Rebuild execution: fresh context
```

- **Affected consumers:** `src/web/app.ts` calls `quota`, `search` and `cachedSearch`; `src/main.ts` constructs the service with the real or fixture providers and `FilePriceStateStore`.
- **Persisted state:** `data/price-state.json` with `providers` quota usage and the 12-hour cache. The replacement preserves the `PriceState` format, month rollover, 12-hour TTL, 7-day/200-entry cache pruning and the per-provider limits from `SERPAPI_MONTHLY_LIMIT` and `IGNAV_MONTHLY_LIMIT`.
- **Rebuild boundary:** `src/app/price-search-service.ts` only.
- **Rebuild execution:** `fresh context`. The rebuild runs in a new subagent session that receives only the change id, the Specification paths, the test commands and the reference to `givn instructions ise`. The prompt carries no previous implementation, no diff and no conversation history.
- **Specification:** `givn/specs/search-flight-prices/usecase.md`, `givn/specs/search-flight-prices/search-flight-prices.feature` and the retained E2E package `e2e/`.

## Behavior Contract

- Validate every input with `validatePriceSearchInput` before any state read.
- `search`:
  - For each leg and selected provider, use a fresh cache entry when `force` is false and the entry is younger than `cacheHours`.
  - Skip an unconfigured provider and a provider whose monthly quota is exhausted with a leg error.
  - Consume one provider request before the call, save state, cache the offers on success, and refund the request on failure.
  - Sort offers per leg by price and calculate the total through `cheapestTotal`.
  - `requestedCount` counts provider calls; `cachedCount` counts legs answered only from cache.
- `cachedSearch`:
  - Read cache only; never call a provider and never consume quota.
  - Report `Noch keine Preise geladen` for missing or stale provider/leg entries.
  - Return the same total/currency/quota shape as `search`; include the newest cache timestamp as `observedAt`.
- Cache key: provider, origin, destination, date, adults, children, carry-on bags, checked bags, cabin class, maximum stops per leg and currency.
- Month rollover resets both provider counters to the current month.
- `quota` reports `{ used, max, remaining }` per provider from the configured limits.

## Tests

The permanent corpus is the acceptance:

- Component: `features/steps/search-flight-prices.steps.js` (9 scenarios in `givn/specs/search-flight-prices`).
- E2E: `e2e/steps/search-flight-prices.steps.js` (the retained `@e2e` scenario).
- Full non-E2E command: `GIVN_FEATURES="$PWD/givn/specs" GIVN_RESULT_FILE=/tmp/ise-price-non-e2e.json node scripts/run-gherkin.mjs non-e2e`.
- Full E2E command: `GIVN_FEATURES="$PWD/givn/specs" GIVN_RESULT_FILE=/tmp/ise-price-e2e.json node e2e/run-e2e.mjs`.
- Single-scenario E2E probe: `GIVN_FEATURES="$PWD/givn/specs/search-flight-prices" GIVN_RESULT_FILE=/tmp/ise-price-single.json node e2e/run-e2e.mjs --name "Preise fuer eine Zwei-Stopp-Route suchen"`.
- Strict mode: `cucumber.js` and `e2e/cucumber.js` both set `strict: true`.
- Specification freeze: `givn ise check --since <base-revision>` after both levels.

## Step Definitions

| Capability | Step definition file | Permanent merge target |
|---|---|---|
| `search-flight-prices` | `features/steps/search-flight-prices.steps.js` | same file |
| `search-flight-prices` | `e2e/steps/search-flight-prices.steps.js` | same file |

No new step file is created; the rebuild reuses the frozen component and E2E tests.

## Use-Case Traceability

| Use-case rule / guarantee | Technical decision | Evidence |
|---|---|---|
| R1 read-only | Service writes only quota/cache; inventory and plans untouched | component scenarios, no inventory writes |
| R2 one-way leg | `PriceSearchInput.legs` | validation and search scenarios |
| R3 providers | `FlightPriceProvider[]` selection | adapter and both-provider scenarios |
| R4 inputs | `validatePriceSearchInput` and provider payloads | invalid-input scenario, adapter parser scenario |
| R5 cache | keyed 12-hour entries | cache scenario |
| R6 quota | per-provider counters and refunds | quota-block scenario |
| R7 price order | per-leg sort and cheapest marker | both-provider and E2E scenarios |
| R8 total | `cheapestTotal` | sum scenarios |
| R9 provider failure | continue with the other provider and leg error | provider parsing/quota scenarios |
| R10 validation | `ValidationError` with exact hints | invalid-route scenario |
| R11 no booking links | not part of the service | design and page |
| R12 plan summary | `cachedSearch` and `observedAt` | plan-page best-offer scenario |

## Visual Design Contract

No visible change. The existing price and plan pages, screenshots and interaction evidence remain valid; no new screenshot is required for this backend rebuild. The only user-visible contract is that the pages continue to behave as documented.

## Decisions

`Decides D1: Single-component rebuild of PriceSearchService — realized in src/app/price-search-service.ts and verified by the existing component and E2E scenarios.`

```text
Rebuild scope: component
Rebuild access: working-tree
Rebuild outcome: adopt
Rebuild execution: fresh context
```

No other open decisions. The specification stays frozen; a difference is a `Rebuild finding`, not a spec edit.
