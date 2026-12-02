import { currentMonth } from '../domain/flight-search.js';
import {
  cheapestTotal,
  validatePriceSearchInput,
  type FlightPriceProvider,
  type PriceLeg,
  type PriceLegResult,
  type PriceOffer,
  type PriceProviderId,
  type PriceQuotaStatus,
  type PriceSearchInput,
  type PriceSearchResult,
} from '../domain/price-search.js';
import type { PriceState, PriceStateStore } from '../adapters/file-price-state-store.js';

export interface PriceSearchOptions {
  cacheHours: number;
  limits: Record<PriceProviderId, number>;
}

function cacheKey(provider: PriceProviderId, leg: PriceLeg, input: PriceSearchInput): string {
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

  private findProvider(id: PriceProviderId): FlightPriceProvider | undefined {
    return this.providers.find((provider) => provider.id === id);
  }

  private resetPeriodIfNeeded(state: PriceState): boolean {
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

  private quotaStatus(state: PriceState, id: PriceProviderId): PriceQuotaStatus {
    const used = state.providers[id]?.used ?? 0;
    const max = this.options.limits[id];
    return { used, max, remaining: Math.max(0, max - used) };
  }

  private quotaState(state: PriceState): Record<PriceProviderId, PriceQuotaStatus> {
    return {
      serpapi: this.quotaStatus(state, 'serpapi'),
      ignav: this.quotaStatus(state, 'ignav'),
    };
  }

  private isFresh(fetchedAt: string): boolean {
    const at = Date.parse(fetchedAt);
    return Number.isFinite(at) && Date.now() - at < this.options.cacheHours * 3_600_000;
  }

  async quota(): Promise<Record<PriceProviderId, PriceQuotaStatus>> {
    const state = await this.stateStore.load();
    if (this.resetPeriodIfNeeded(state)) {
      await this.stateStore.save(state);
    }
    return this.quotaState(state);
  }

  async search(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    this.resetPeriodIfNeeded(state);

    const legs: PriceLegResult[] = [];
    const globalErrors: string[] = [];
    let requestedCount = 0;
    let cachedCount = 0;

    for (const leg of input.legs) {
      const offers: PriceOffer[] = [];
      const errors: string[] = [];
      let usedProviders = 0;
      let cachedProviders = 0;

      for (const id of input.providers) {
        const provider = this.findProvider(id);
        if (!provider) {
          continue;
        }
        const key = cacheKey(id, leg, input);
        const cached = state.cache[key];

        if (!input.force && cached && this.isFresh(cached.fetchedAt)) {
          offers.push(...cached.offers);
          usedProviders += 1;
          cachedProviders += 1;
          continue;
        }

        if (!provider.isConfigured()) {
          const message = `${provider.label} ist nicht konfiguriert`;
          errors.push(message);
          globalErrors.push(message);
          continue;
        }

        if (this.quotaStatus(state, id).remaining <= 0) {
          const message = `${provider.label}-Kontingent erschoepft`;
          errors.push(message);
          globalErrors.push(message);
          continue;
        }

        state.providers[id].used += 1;
        await this.stateStore.save(state);
        try {
          const fresh = await provider.searchLeg(leg, input);
          requestedCount += 1;
          usedProviders += 1;
          offers.push(...fresh);
          state.cache[key] = { fetchedAt: new Date().toISOString(), offers: fresh };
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
      const cached = usedProviders > 0 && cachedProviders === usedProviders;
      if (cached) {
        cachedCount += 1;
      }
      legs.push({ leg, offers, errors, cached });
    }

    return {
      legs,
      total: cheapestTotal(legs),
      currency: input.currency,
      cachedCount,
      requestedCount,
      quota: this.quotaState(state),
      errors: [...new Set(globalErrors)],
    };
  }

  async cachedSearch(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    if (this.resetPeriodIfNeeded(state)) {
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
        const provider = this.findProvider(id);
        if (!provider) {
          continue;
        }
        const cached = state.cache[cacheKey(id, leg, input)];
        if (cached && this.isFresh(cached.fetchedAt)) {
          offers.push(...cached.offers);
          cachedProviders += 1;
          if (!observedAt || cached.fetchedAt > observedAt) {
            observedAt = cached.fetchedAt;
          }
          continue;
        }
        errors.push(`${provider.label}: Noch keine Preise geladen`);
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
      quota: this.quotaState(state),
      errors: [],
      ...(observedAt ? { observedAt } : {}),
    };
  }
}
