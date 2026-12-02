# Design: flight-price-search

## Scope

Phase 1: one-way price search per selected route leg, with SerpApi and Ignav, provider selection, cache and per-provider quota. The total is the sum of the cheapest leg offers and is labelled as separate tickets.

## Domain

`src/domain/price-search.ts`:

```ts
type PriceProviderId = 'serpapi' | 'ignav';
type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

interface PriceLeg { originIata: string; destinationIata: string; date: string }

interface PricedSegment {
  airline: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departureLocal: string;
  arrivalLocal: string;
  durationMinutes: number;
}

interface PriceOffer {
  provider: PriceProviderId;
  priceAmount: number;
  currency: string;
  segments: PricedSegment[];
  durationMinutes: number;
  stops: number;
  providerOfferId?: string;
  observedAt: string;
}

interface PriceLegResult {
  leg: PriceLeg;
  offers: PriceOffer[];
  errors: string[];
  cached: boolean;
}

interface PriceSearchResult {
  legs: PriceLegResult[];
  total: number | null;
  currency: string;
  cachedCount: number;
  requestedCount: number;
  quota: Record<PriceProviderId, { used: number; max: number; remaining: number }>;
}
```

Validation: 1 to 3 legs, IATA pattern, ISO date, adults 1..9, children 0..8, carry-on/checked bags 0..9, known cabin, at least one known provider, currency `EUR`.

## Providers

`FlightPriceProvider`:

```ts
interface PriceProviderCapabilities {
  checkedBags: boolean;
}

interface FlightPriceProvider {
  id: PriceProviderId;
  label: string;
  isConfigured(): boolean;
  capabilities(): PriceProviderCapabilities;
  searchLeg(leg: PriceLeg, input: PriceSearchInput): Promise<PriceOffer[]>;
}
```

### SerpApi

`GET https://serpapi.com/search` with:

- `engine=google_flights`
- `departure_id`, `arrival_id`, `outbound_date`
- `type=2` (one-way)
- `adults`, `children`
- `travel_class` 1..4
- `currency=EUR`, `hl=de`, `gl=de`
- `bags` = carry-on bags
- `sort_by=2` (price)

Parse `best_flights` and `other_flights`; each offer uses `price`, `total_duration`, `flights` segments and `layovers`. Checked bags are not a SerpApi filter; the offer may contain bag-fee text in `extensions`. Cap at 10 offers. Error when `search_metadata.status` is not `Success` or `error` is present.

### Ignav

`POST https://ignav.com/api/fares/one-way` with header `X-Api-Key`:

```json
{
  "origin": "BER",
  "destination": "DOH",
  "departure_date": "2027-02-01",
  "adults": 1,
  "children": 0,
  "cabin_class": "economy",
  "carry_on_bags": 0,
  "checked_bags": 0,
  "market": "DE"
}
```

Parse `itineraries`; each offer uses `price.amount`, `price.currency`, `outbound.carrier`, `outbound.duration_minutes`, `outbound.segments` and `ignav_id`. Cap at 10 offers. Market mapping for EUR/DE, USD/US, GBP/GB. Error on non-200 with the API message.

### Fixtures

`FixturePriceProvider` returns two deterministic offers per leg with provider-specific prices. Activated by `PRICE_FIXTURE=1` for E2E and component tests. The real adapters accept an injectable fetch implementation for parser tests.

## Service

`PriceSearchService.search(input)`:

1. Validate.
2. Load `PriceStateStore`.
3. For each leg and selected provider:
   - Cache key includes provider, leg, date, passengers, bags, cabin, currency.
   - Fresh cache (< 12 h) and no force: reuse, no quota consumption.
   - Skip unconfigured provider with error.
   - Skip provider with `used >= max` with error.
   - Increment quota, call provider, cache offers on success, refund on failure.
4. Sort each leg's offers by price ascending.
5. Total: sum of cheapest offer per leg when every leg has at least one offer and all use EUR; otherwise `null`.
6. Return counts and quota.

`FilePriceStateStore` writes `data/price-state.json` atomically. It stores per-provider `used` and `periodStart`, and cache entries. Month rollover resets `used`. Cache entries older than 7 days are pruned.

Limits: `SERPAPI_MONTHLY_LIMIT` default 250, `IGNAV_MONTHLY_LIMIT` default 200, `PRICE_CACHE_TTL_HOURS` default 12.

## UI

- Connection search tables gain a `Preise` column with `Preise suchen` links. The link encodes the major legs: `/price-search?legs=BER-DOH,DOH-MEL,MEL-CHC`.
- `/price-search` GET renders the route and form:
  - Date per leg (default today + 1 + index days)
  - Erwachsene, Kinder, Handgepaeck, Aufgabegepaeck, Kabinenklasse
  - Anbieter: SerpApi (default), Ignav, Beide
  - `Neu abrufen`
  - Button `Preise suchen`
- POST renders:
  - Provider and cache summary, per-provider quota.
  - Per leg: heading, offer table (Anbieter, Preis, Airline, Abflug, Ankunft, Dauer, Stopps, Segmente), cheapest badge.
  - Errors per provider.
  - Total with `getrennte Buchungen` note.
- The page is read-only against the inventory; no segments are stored.

## Tests

- Adapter parser tests with injected fetch and recorded live-shape fixtures for SerpApi and Ignav.
- Service tests with fixture providers: both providers, cheapest total, cache hit, quota block, provider failure, invalid route.
- E2E: seed BER-AMS, AMS-SIN, SIN-CHC, open the two-stop search, click `Preise suchen` on the AMS/SIN row, fill the form for both providers, assert offers per leg and a total.
- Visual evidence from E2E under `givn/changes/flight-price-search/evidence/visual/`.

## Visual Design Contract

Interface: web; viewports 360x780 and 1920x1080; existing design system. The price page reuses cards and tables; the offer table stacks at mobile width. Evidence under `givn/changes/flight-price-search/evidence/visual/`.

## Interaction Coverage Matrix

| Inventory entry | @e2e scenario | Real interface | Driving mechanism |
|---|---|---|---|
| search-flight-prices / Preise fuer eine Route suchen | Preise fuer eine Zwei-Stopp-Route suchen | Web UI | Playwright opens the two-stop route, fills the price form and reads results |

## Decisions

Phase 1 uses separate one-way leg searches. SerpApi multi-city follow-up calls and Ignav two-leg flexible searches are a later ticket-level feature. Booking links are out of scope.
