# Review: flight-price-search

Review kind: self-review
Author: opencode agent
Reviewer context: opencode agent

PERSONAS: travel-planner--stopover-optimizer

## Preflight

- `verify.command`: 5 non-E2E scenarios, 5 passed, 0 failed, 0 skipped.
- `verify.e2e_command`: 1 E2E scenario, 1 passed, 0 failed, 0 skipped.
- Receipt: 6 scenarios at `f627fea1ef4a40dcae74d61a7503e5f1b7fd0459`, 0 failed, 0 skipped.
- Existing corpus: 83 non-E2E and 22 E2E scenarios pass.
- Coverage: both reports produced with branch instrumentation; merged line rate 44.08 percent for this delta.
- `givn lint --change flight-price-search`: clean.
- Live smoke: SerpApi and Ignav each returned HTTP 200 for BER-DOH on 2027-02-01; the app produced a 130 EUR total with both providers.

## Implementation evidence check

0. `@e2e` integrity: one new `@e2e` scenario. No tag was removed.
1. Empty step bodies: none found in the new component or E2E step files.
2. Commit evidence: `472df98` contains the domain model, adapters, service, page, routes and state store; `0429e9d` adds the adapter parser scenario.
3. Components: `PriceSearchService`, `SerpApiPriceProvider`, `IgnavPriceProvider`, `FixturePriceProvider` and `FilePriceStateStore` exist. The page and routes use the service through `AppDependencies`.
4. Strict proof: `tasks.md` records the probe and exit 1 on an undefined step.
5. E2E assertions: the price page shows all three leg headings, a `Gesamtsumme` in EUR, `getrennte Buchungen`, SerpApi and Ignav. It reads rendered page content.
6. E2E driver: Playwright seeds the connection route, follows `Preise suchen`, fills dates and provider, and reads the result page. No page-side fetch beyond the form posts.
7. E2E command: `node e2e/run-e2e.mjs` runs `e2e/cucumber.js` with `--tags @e2e`. No parallel implementation exists.
8. E2E level: one new normalized price-search action. The existing connection and stopover E2E actions remain.
9. Two levels: 5 non-E2E and 1 E2E in the receipt. Existing suites: 83/83 and 22/22.
10. Design match: per-leg one-way search, both providers, 12-hour cache, per-provider quota, separate-ticket total, EUR only.
11. Interaction coverage:

| Inventory entry | Design matrix row | `@e2e` scenario | Driving mechanism |
|---|---|---|---|
| search-flight-prices / Preise fuer eine Route suchen | new row | Preise fuer eine Zwei-Stopp-Route suchen | `e2e/steps/search-flight-prices.steps.js`, Playwright connection search, price form and result page |

12. No findings remain.

## Architecture conformance

Both providers implement the same `FlightPriceProvider` interface. `PriceSearchService` owns validation, cache, quota and total calculation. `FilePriceStateStore` owns persistence. The web adapter renders and delegates; no consumer reaches into an adapter directly. Keys stay server-side in environment variables.

## Arc42 conformance

| Arc42 chapter or fact | Durable-doc source | `arc42.md` claim | `design.md` | `tasks.md` | Implementation evidence | Match? |
|---|---|---|---|---|---|---|
| 01 goals | `docs/arc42/01-introduction-and-goals.md` requirement 24 | Yes | Scope | Batch 1 | price page and providers | Yes |
| 02 constraints | `docs/arc42/02-architecture-constraints.md` price rules | Yes | Per-leg, cache, quota | Batch 1 | service and state | Yes |
| 03 context | `docs/arc42/03-context-and-scope.md` interfaces | Yes | Provider adapters | Batch 1 | adapters | Yes |
| 04 strategy | `docs/arc42/04-solution-strategy.md` price search | Yes | Per-leg strategy | Batch 1 | service | Yes |
| 05 building blocks | `docs/arc42/05-building-block-view.md` rows and layout | Yes | Components | Batch 1 | files | Yes |
| 06 runtime | `docs/arc42/06-runtime-view.md` sequence | Yes | Flow | Batch 1 | route and service | Yes |
| 07 deployment | `docs/arc42/07-deployment-view.md` env table | Yes | Env keys and limits | Batch 1 | compose and main | Yes |
| 08 crosscutting | `docs/arc42/08-crosscutting-concepts.md` price section | Yes | Cache/quota | Batch 1 | state store | Yes |
| 09 decisions | ADR-0003 | Yes | Separate-leg decision | Batch 1 | ADR | Yes |
| 10 quality | `docs/arc42/10-quality-requirements.md` scenarios 58-62 | Yes | Test list | Batch 1 | feature file | Yes |
| 11 risks | `docs/arc42/11-risks-and-technical-debt.md` price rows | Yes | Risks | Batch 1 | risk rows | Yes |
| 12 glossary | `docs/glossary.md` `Preisangebot` | Yes | Price offer term | Batch 1 | glossary and code | Yes |

ARC42 CONFORMANCE: CLEAN

## Language and model

`Preisangebot` is defined in `docs/glossary.md` with code symbol `PriceOffer` and recorded in `docs/domain-model.md` as an external read model, not a `Flugsegment` or booking. The page uses `Preisangebot`, `Leg` and `getrennte Buchungen` consistently.

## Coverage classification

1. **Dead code:** none. Both adapters are exercised through injected fetch responses; the service through fixture providers; the page through E2E.
2. **Missing test coverage:** none for the new rules. Provider parsing, both-provider offers, total, cache, quota block and invalid input are covered.
3. **Legitimately hard to test:** live provider changes cannot be guaranteed in automated tests. They are covered by fixture parsing plus current live smoke runs; the page surfaces provider errors.

## E2E coverage

The new price-search action is covered in Chromium through the connection search, price form and result page. The visual evidence shows three leg tables and the separate-ticket total.

## Use-case and Persona conformance

`Urlaubsplaner` is the only actor. The page states that prices are separate leg searches, not a through-ticket. No new Persona.

## Visual review

Evidence: `givn/changes/flight-price-search/evidence/visual/preise-fuer-eine-zwei-stopp-route-suchen/` with mobile and desktop final states. The page shows the route, date and provider form, quota, three leg tables with SerpApi and Ignav offers, cheapest tags and the total with `getrennte Buchungen`. No horizontal overflow.

VISUAL-REVIEW: PASS

## Overlap dispositions

`givn lint` is clean. The price page is a new action; no duplicate scenario shape remains.

## README impact

README-IMPACT: updated - Usage

## Sign-off

- Implementation evidence clean; both levels recorded; no skips.
- Both providers, cache, quota and separate-ticket total tested.
- Existing corpus remains green.
- Coverage gaps classified; none remain.
- No `@wip`; specs use domain language.
- Arc42 and glossary conform.

REVIEW: PASS
