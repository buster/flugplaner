import { randomUUID } from 'node:crypto';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import { buildFlightSegment, applyPrice } from '../domain/flight-inventory.js';
import {
  daysBetween,
  filterDaysBySchedules,
  resetQuotaIfNeeded,
  validateQuotaLimit,
  type FlightDataProvider,
  type SearchRun,
  type SearchStateStore,
} from '../domain/flight-search.js';
import type {
  FlightInventoryStore,
  HubDirectory,
  TravelPlanStore,
} from '../domain/types.js';

export interface QuotaStatus {
  maxPerPeriod: number;
  used: number;
  remaining: number;
  periodStart: string;
}

export interface SearchRequest {
  originIata: string;
  destinationIata: string;
  from: string;
  to: string;
  weeklyFilter: boolean;
}

export interface SearchResult {
  status: 'completed' | 'blocked' | 'failed';
  requested: number;
  created: number;
  updated: number;
  used: number;
  max: number;
  message?: string;
}

export interface QueryQuotaEditing {
  quota(): Promise<QuotaStatus>;
  configure(maxPerPeriod: number): Promise<QuotaStatus>;
}

export interface FlightSegmentSearch {
  search(planId: string, request: SearchRequest): Promise<SearchResult>;
}

export interface ExternalRequestBudget {
  consume(count: number): Promise<{ ok: boolean; used: number; max: number }>;
}

function statusFrom(quota: { maxPerPeriod: number; used: number; periodStart: string }): QuotaStatus {
  return {
    maxPerPeriod: quota.maxPerPeriod,
    used: quota.used,
    remaining: Math.max(0, quota.maxPerPeriod - quota.used),
    periodStart: quota.periodStart,
  };
}

export class FlightSearchService implements QueryQuotaEditing, FlightSegmentSearch, ExternalRequestBudget {
  constructor(
    private readonly stateStore: SearchStateStore,
    private readonly inventory: FlightInventoryStore,
    private readonly plans: TravelPlanStore,
    private readonly directory: HubDirectory,
    private readonly provider: FlightDataProvider,
  ) {}

  async quota(): Promise<QuotaStatus> {
    const state = await this.stateStore.load();
    state.quota = resetQuotaIfNeeded(state.quota);
    return statusFrom(state.quota);
  }

  async consume(count: number): Promise<{ ok: boolean; used: number; max: number }> {
    const state = await this.stateStore.load();
    state.quota = resetQuotaIfNeeded(state.quota);
    if (state.quota.used + count > state.quota.maxPerPeriod) {
      return { ok: false, used: state.quota.used, max: state.quota.maxPerPeriod };
    }
    state.quota.used += count;
    await this.stateStore.save(state);
    return { ok: true, used: state.quota.used, max: state.quota.maxPerPeriod };
  }

  async configure(maxPerPeriod: number): Promise<QuotaStatus> {
    validateQuotaLimit(maxPerPeriod);
    const state = await this.stateStore.load();
    state.quota = { ...resetQuotaIfNeeded(state.quota), maxPerPeriod };
    await this.stateStore.save(state);
    return statusFrom(state.quota);
  }

  async search(planId: string, request: SearchRequest): Promise<SearchResult> {
    const plan = await this.plans.find(planId);
    if (!plan) {
      throw new NotFoundError(`Reiseplan ${planId} wurde nicht gefunden`);
    }
    const origin = this.directory.find(request.originIata);
    const destination = this.directory.find(request.destinationIata);
    if (!origin || !destination) {
      throw new ValidationError('unknown-airport', 'Start- oder Zielflughafen ist unbekannt');
    }
    let days = daysBetween(request.from, request.to);
    const schedules = (await this.inventory.listWeeklySchedules()).filter(
      (schedule) =>
        !schedule.archived &&
        schedule.origin.iata === origin.iata &&
        schedule.destination.iata === destination.iata,
    );
    if (request.weeklyFilter) {
      days = filterDaysBySchedules(days, schedules);
    }
    const requested = days.length;
    const state = await this.stateStore.load();
    state.quota = resetQuotaIfNeeded(state.quota);
    const run: SearchRun = {
      id: randomUUID(),
      at: new Date().toISOString(),
      route: `${origin.iata}-${destination.iata}`,
      from: request.from,
      to: request.to,
      requested,
      status: 'completed',
      created: 0,
      updated: 0,
    };

    if (state.quota.used + requested > state.quota.maxPerPeriod) {
      run.status = 'blocked';
      state.runs.push(run);
      await this.stateStore.save(state);
      return {
        status: 'blocked',
        requested,
        created: 0,
        updated: 0,
        used: state.quota.used,
        max: state.quota.maxPerPeriod,
        message: 'Abfragekontingent erschoepft',
      };
    }

    state.quota.used += requested;
    await this.stateStore.save(state);

    let offers;
    try {
      offers = await this.provider.search(origin, destination, days);
    } catch {
      run.status = 'failed';
      state.runs.push(run);
      await this.stateStore.save(state);
      return {
        status: 'failed',
        requested,
        created: 0,
        updated: 0,
        used: state.quota.used,
        max: state.quota.maxPerPeriod,
        message: 'Der Anbieter hat nicht geantwortet',
      };
    }

    let created = 0;
    let updated = 0;
    const existing = await this.inventory.listSegments();
    for (const offer of offers) {
      const match = existing.find(
        (segment) =>
          segment.flightNumber === offer.flightNumber &&
          segment.departureDate === offer.departureDate &&
          segment.origin.iata === offer.originIata &&
          segment.destination.iata === offer.destinationIata,
      );
      const now = new Date().toISOString();
      if (match) {
        const next = applyPrice(match, offer.priceAmount, offer.currency, 'person', now);
        await this.inventory.saveSegment({ ...next, source: 'external' });
        updated += 1;
      } else {
        const segment = buildFlightSegment(
          {
            airline: offer.airline,
            flightNumber: offer.flightNumber,
            originIata: offer.originIata,
            destinationIata: offer.destinationIata,
            departureDate: offer.departureDate,
            departureTime: offer.departureTime,
            arrivalDate: offer.arrivalDate,
            arrivalTime: offer.arrivalTime,
            priceAmount: offer.priceAmount,
            currency: offer.currency,
            priceBasis: 'person',
            note: '',
          },
          this.directory,
          randomUUID(),
          now,
          false,
          'external',
        );
        await this.inventory.saveSegment(segment);
        created += 1;
      }
    }
    run.created = created;
    run.updated = updated;
    run.status = 'completed';
    state.runs.push(run);
    await this.stateStore.save(state);
    return {
      status: 'completed',
      requested,
      created,
      updated,
      used: state.quota.used,
      max: state.quota.maxPerPeriod,
    };
  }
}
