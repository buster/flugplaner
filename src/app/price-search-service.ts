import {
  cheapestTotal,
  validatePriceSearchInput,
  type PriceLegResult,
  type PriceOffer,
  type PriceProviderId,
  type PriceQuotaStatus,
  type PriceSearchInput,
  type PriceSearchResult,
  type FlightPriceProvider,
} from '../domain/price-search.js';
import { currentMonth } from '../domain/flight-search.js';
import type { PriceState, PriceStateStore } from '../adapters/file-price-state-store.js';

export interface PriceSearchOptions {
  cacheHours: number;
  limits: Record<PriceProviderId, number>;
}

function cacheKey(provider: PriceProviderId, leg: PriceSearchInput['legs'][number], input: PriceSearchInput): string {
  return [
    provider,
    leg.originIata,
    leg.destinationIata,
    leg.date,
    input.adults,
    input.children,
    input.carryOnBags,
    input.checkedBags,
    input.cabinClass,
    input.maxStopsPerLeg,
    input.currency,
  ].join('|');
}

export class PriceSearchService {
  constructor(
    private readonly providers: FlightPriceProvider[],
    private readonly stateStore: PriceStateStore,
    private readonly options: PriceSearchOptions,
  ) {}

  private provider(id: PriceProviderId): FlightPriceProvider | undefined {
    return this.providers.find((provider) => provider.id === id);
  }

  private ensurePeriod(state: PriceState): boolean {
    const periodStart = `${currentMonth()}-01`;
    let changed = false;
    for (const id of ['serpapi', 'ignav'] as const) {
      if (!state.providers[id] || state.providers[id].periodStart !== periodStart) {
        state.providers[id] = { used: 0, periodStart };
        changed = true;
      }
    }
    return changed;
  }

  private quotaFor(state: PriceState, id: PriceProviderId): PriceQuotaStatus {
    const used = state.providers[id]?.used ?? 0;
    const max = this.options.limits[id];
    return { used, max, remaining: Math.max(0, max - used) };
  }

  async quota(): Promise<Record<PriceProviderId, PriceQuotaStatus>> {
    const state = await this.stateStore.load();
    if (this.ensurePeriod(state)) {
      await this.stateStore.save(state);
    }
    return {
      serpapi: this.quotaFor(state, 'serpapi'),
      ignav: this.quotaFor(state, 'ignav'),
    };
  }

  async cachedSearch(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    if (this.ensurePeriod(state)) {
      await this.stateStore.save(state);
    }
    const legs: PriceLegResult[] = [];
    let cachedCount = 0;
    let observedAt: string | undefined;
    for (const leg of input.legs) {
      const offers: PriceOffer[] = [];
      const errors: string[] = [];
      let cachedProviders = 0;
      for (const id of input.providers) {
        const provider = this.provider(id);
        if (!provider) {
          continue;
        }
        const entry = state.cache[cacheKey(id, leg, input)];
        const fresh =
          entry && Date.now() - Date.parse(entry.fetchedAt) < this.options.cacheHours * 3_600_000;
        if (entry && fresh) {
          offers.push(...entry.offers);
          cachedProviders += 1;
          if (!observedAt || entry.fetchedAt > observedAt) {
            observedAt = entry.fetchedAt;
          }
        } else {
          errors.push(`${provider.label}: Noch keine Preise geladen`);
        }
      }
      offers.sort((a, b) => a.priceAmount - b.priceAmount);
      if (cachedProviders > 0) {
        cachedCount += 1;
      }
      legs.push({ leg, offers, errors, cached: cachedProviders > 0 });
    }
    return {
      legs,
      total: cheapestTotal(legs),
      currency: input.currency,
      cachedCount,
      requestedCount: 0,
      quota: {
        serpapi: this.quotaFor(state, 'serpapi'),
        ignav: this.quotaFor(state, 'ignav'),
      },
      errors: [],
      ...(observedAt ? { observedAt } : {}),
    };
  }

  async search(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    this.ensurePeriod(state);
    const globalErrors: string[] = [];
    const legs: PriceLegResult[] = [];
    let requestedCount = 0;
    let cachedCount = 0;

    for (const leg of input.legs) {
      const offers: PriceOffer[] = [];
      const errors: string[] = [];
      let cachedForLeg = 0;
      let providerResults = 0;
      for (const id of input.providers) {
        const provider = this.provider(id);
        if (!provider) {
          continue;
        }
        const key = cacheKey(id, leg, input);
        const entry = state.cache[key];
        const fresh =
          entry && Date.now() - Date.parse(entry.fetchedAt) < this.options.cacheHours * 3_600_000;
        if (!input.force && fresh) {
          offers.push(...entry.offers);
          cachedForLeg += 1;
          providerResults += 1;
          continue;
        }
        if (!provider.isConfigured()) {
          errors.push(`${provider.label} ist nicht konfiguriert`);
          globalErrors.push(`${provider.label} ist nicht konfiguriert`);
          continue;
        }
        if (this.quotaFor(state, id).remaining <= 0) {
          errors.push(`${provider.label}-Kontingent erschoepft`);
          globalErrors.push(`${provider.label}-Kontingent erschoepft`);
          continue;
        }
        state.providers[id].used += 1;
        await this.stateStore.save(state);
        try {
          const freshOffers = await provider.searchLeg(leg, input);
          requestedCount += 1;
          providerResults += 1;
          offers.push(...freshOffers);
          state.cache[key] = { fetchedAt: new Date().toISOString(), offers: freshOffers };
          await this.stateStore.save(state);
        } catch (error) {
          state.providers[id].used = Math.max(0, state.providers[id].used - 1);
          const message = error instanceof Error ? error.message : String(error);
          errors.push(message);
          globalErrors.push(message);
          await this.stateStore.save(state);
        }
      }
      offers.sort((a, b) => a.priceAmount - b.priceAmount);
      if (providerResults > 0 && cachedForLeg === providerResults) {
        cachedCount += 1;
      }
      legs.push({
        leg,
        offers,
        errors,
        cached: providerResults > 0 && cachedForLeg === providerResults,
      });
    }

    const currency = input.currency;
    return {
      legs,
      total: cheapestTotal(legs),
      currency,
      cachedCount,
      requestedCount,
      quota: {
        serpapi: this.quotaFor(state, 'serpapi'),
        ignav: this.quotaFor(state, 'ignav'),
      },
      errors: [...new Set(globalErrors)],
    };
  }
}
