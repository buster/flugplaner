import type {
  PriceCacheEntry,
  PriceProviderUsage,
  PriceState,
  PriceStateStore,
} from '../adapters/file-price-state-store.js';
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

const PROVIDER_IDS: PriceProviderId[] = ['serpapi', 'ignav'];
const CACHE_MISS = 'Noch keine Preise geladen';

export interface PriceSearchServiceOptions {
  cacheHours: number;
  limits: Record<PriceProviderId, number>;
}

function selectedProviderIds(input: PriceSearchInput): PriceProviderId[] {
  return [...new Set(input.providers)];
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class PriceSearchService {
  constructor(
    private readonly providers: FlightPriceProvider[],
    private readonly stateStore: PriceStateStore,
    private readonly options: PriceSearchServiceOptions,
  ) {}

  async quota(): Promise<Record<PriceProviderId, PriceQuotaStatus>> {
    const state = await this.stateStore.load();
    if (this.resetMonthlyUsage(state)) {
      await this.stateStore.save(state);
    }
    return this.quotaFrom(state);
  }

  async search(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    if (this.resetMonthlyUsage(state)) {
      await this.stateStore.save(state);
    }

    const now = Date.now();
    const legs: PriceLegResult[] = [];
    const errors = new Set<string>();
    let requestedCount = 0;
    let cachedCount = 0;

    for (const leg of input.legs) {
      const offers: PriceOffer[] = [];
      const legErrors = new Set<string>();
      const selected = selectedProviderIds(input);
      let cachedProviders = 0;
      let knownProviders = 0;

      for (const provider of this.providers) {
        if (!selected.includes(provider.id)) {
          continue;
        }
        knownProviders += 1;
        const key = cacheKey(provider.id, leg, input);
        const cached = state.cache[key];

        if (!input.force && this.isFresh(cached, now)) {
          offers.push(...this.usableOffers(cached.offers, input));
          cachedProviders += 1;
          continue;
        }

        if (!provider.isConfigured()) {
          legErrors.add(`${provider.label} ist nicht konfiguriert`);
          continue;
        }

        const usage = this.usageFor(state, provider.id);
        const limit = this.options.limits[provider.id];
        if (usage.used >= limit) {
          legErrors.add(`${provider.label}-Kontingent erschoepft`);
          continue;
        }

        usage.used += 1;
        await this.stateStore.save(state);
        requestedCount += 1;

        try {
          const fresh = await provider.searchLeg(leg, input);
          state.cache[key] = {
            fetchedAt: new Date().toISOString(),
            offers: fresh,
          };
          await this.stateStore.save(state);
          offers.push(...this.usableOffers(fresh, input));
        } catch (error) {
          usage.used -= 1;
          await this.stateStore.save(state);
          legErrors.add(errorMessage(error));
        }
      }

      for (const providerId of selected) {
        if (!this.providers.some((provider) => provider.id === providerId)) {
          legErrors.add(`${providerId} ist nicht konfiguriert`);
        }
      }

      const sorted = offers.sort((left, right) => left.priceAmount - right.priceAmount);
      const cached = selected.length > 0
        && knownProviders === selected.length
        && cachedProviders === selected.length
        && legErrors.size === 0;
      if (cached) {
        cachedCount += 1;
      }
      for (const message of legErrors) {
        errors.add(message);
      }
      legs.push({
        leg,
        offers: sorted,
        errors: [...legErrors],
        cached,
      });
    }

    return {
      legs,
      total: cheapestTotal(legs),
      currency: input.currency,
      cachedCount,
      requestedCount,
      quota: this.quotaFrom(state),
      errors: [...errors],
    };
  }

  async cachedSearch(input: PriceSearchInput): Promise<PriceSearchResult> {
    validatePriceSearchInput(input);
    const state = await this.stateStore.load();
    if (this.resetMonthlyUsage(state)) {
      await this.stateStore.save(state);
    }

    const now = Date.now();
    const legs: PriceLegResult[] = [];
    const errors = new Set<string>();
    let cachedCount = 0;
    let observedAt: string | undefined;

    for (const leg of input.legs) {
      const offers: PriceOffer[] = [];
      const legErrors = new Set<string>();
      const selected = selectedProviderIds(input);
      let cachedProviders = 0;

      for (const providerId of selected) {
        const entry = state.cache[cacheKey(providerId, leg, input)];
        if (!this.isFresh(entry, now)) {
          legErrors.add(CACHE_MISS);
          continue;
        }
        offers.push(...this.usableOffers(entry.offers, input));
        cachedProviders += 1;
        if (!observedAt || entry.fetchedAt > observedAt) {
          observedAt = entry.fetchedAt;
        }
      }

      const cached = selected.length > 0 && cachedProviders === selected.length;
      if (cached) {
        cachedCount += 1;
      }
      for (const message of legErrors) {
        errors.add(message);
      }
      legs.push({
        leg,
        offers: offers.sort((left, right) => left.priceAmount - right.priceAmount),
        errors: [...legErrors],
        cached,
      });
    }

    return {
      legs,
      total: cheapestTotal(legs),
      currency: input.currency,
      cachedCount,
      requestedCount: 0,
      quota: this.quotaFrom(state),
      errors: [...errors],
      ...(observedAt ? { observedAt } : {}),
    };
  }

  private isFresh(entry: PriceCacheEntry | undefined, now: number): entry is PriceCacheEntry {
    if (!entry) {
      return false;
    }
    const fetchedAt = Date.parse(entry.fetchedAt);
    return Number.isFinite(fetchedAt)
      && now - fetchedAt < this.options.cacheHours * 3_600_000;
  }

  private usableOffers(offers: PriceOffer[], input: PriceSearchInput): PriceOffer[] {
    return offers.filter((offer) => offer.stops <= input.maxStopsPerLeg);
  }

  private resetMonthlyUsage(state: PriceState): boolean {
    const month = currentMonth();
    let changed = false;
    for (const providerId of PROVIDER_IDS) {
      const usage = state.providers[providerId];
      if (!usage || typeof usage.periodStart !== 'string' || usage.periodStart.slice(0, 7) !== month) {
        state.providers[providerId] = {
          used: 0,
          periodStart: `${month}-01`,
        };
        changed = true;
      }
    }
    return changed;
  }

  private usageFor(state: PriceState, providerId: PriceProviderId): PriceProviderUsage {
    return state.providers[providerId];
  }

  private quotaFrom(state: PriceState): Record<PriceProviderId, PriceQuotaStatus> {
    const status = {} as Record<PriceProviderId, PriceQuotaStatus>;
    for (const providerId of PROVIDER_IDS) {
      const used = state.providers[providerId].used;
      const max = this.options.limits[providerId];
      status[providerId] = {
        used,
        max,
        remaining: Math.max(0, max - used),
      };
    }
    return status;
  }
}
