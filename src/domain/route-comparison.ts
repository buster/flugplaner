import { NotFoundError } from './errors.js';
import { minutesBetween } from './flight-inventory.js';
import type { Candidate, FlightInventoryStore, FlightSegment, TravelPlan, TravelPlanStore } from './types.js';

export type RouteSort = 'price' | 'score';

export interface RouteCombination {
  candidateIata: string;
  candidateCity: string;
  outboundStopover: string | null;
  returnStopover: string | null;
  outboundSegments: FlightSegment[];
  returnSegments: FlightSegment[];
  outboundStopoverMinutes: number;
  returnStopoverMinutes: number;
  departureDate: string;
  returnDate: string;
  tripDays: number;
  totalPrice: number;
  currency: string;
  nightSharePercent: number;
  outsideCorridorCount: number;
}

export interface ComparisonResult {
  routes: RouteCombination[];
  message?: string;
}

interface Chain {
  segments: FlightSegment[];
  stopover: string | null;
  stopoverMinutes: number;
}

interface ChainBuild {
  chains: Chain[];
  pairCount: number;
}

function dateTime(date: string, time: string): string {
  return `${date}T${time}`;
}

function daysBetween(start: string, end: string): number {
  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  return Math.round((endMs - startMs) / 86_400_000) + 1;
}

function buildChains(
  plan: TravelPlan,
  origin: string,
  destination: string,
  approved: Candidate['approvedStopovers'],
  segments: FlightSegment[],
): ChainBuild {
  const chains: Chain[] = [];
  let pairCount = 0;
  const direct = segments.filter(
    (segment) => segment.origin.iata === origin && segment.destination.iata === destination,
  );
  for (const segment of direct) {
    chains.push({ segments: [segment], stopover: null, stopoverMinutes: 0 });
  }
  if (plan.maxStopoversPerDirection >= 1) {
    const firstLegs = segments.filter((segment) => segment.origin.iata === origin);
    const secondLegs = segments.filter((segment) => segment.destination.iata === destination);
    for (const stopover of approved) {
      for (const first of firstLegs.filter((segment) => segment.destination.iata === stopover.iata)) {
        for (const second of secondLegs.filter((segment) => segment.origin.iata === stopover.iata)) {
          pairCount += 1;
          const stopoverMinutes = minutesBetween(
            first.arrivalDate,
            first.arrivalTime,
            second.departureDate,
            second.departureTime,
          );
          if (
            stopoverMinutes >= plan.stopoverMinHours * 60 &&
            stopoverMinutes <= plan.stopoverMaxHours * 60
          ) {
            chains.push({ segments: [first, second], stopover: stopover.iata, stopoverMinutes });
          }
        }
      }
    }
  }
  return { chains, pairCount };
}

function familyPrice(segment: FlightSegment, travelers: number): number {
  return segment.priceBasis === 'person' ? segment.priceAmount * travelers : segment.priceAmount;
}

export class RouteComparer implements RouteComparison {
  constructor(
    private readonly plans: TravelPlanStore,
    private readonly inventory: FlightInventoryStore,
  ) {}

  async compare(planId: string, sort: RouteSort): Promise<ComparisonResult> {
    const plan = await this.plans.find(planId);
    if (!plan) {
      throw new NotFoundError(`Reiseplan ${planId} wurde nicht gefunden`);
    }
    const segments = (await this.inventory.listSegments()).filter((segment) => !segment.archived);
    if (segments.length === 0) {
      return { routes: [], message: 'Keine gueltige Route gefunden: keine passenden Segmente' };
    }

    const routes: RouteCombination[] = [];
    let missingReturn = false;
    let missingOutbound = false;
    let windowFailure = false;
    let currencyMismatch = false;

    for (const candidate of plan.candidates) {
      const outbound = buildChains(plan, plan.origin.iata, candidate.iata, candidate.approvedStopovers, segments);
      const inbound = buildChains(plan, candidate.iata, plan.origin.iata, candidate.approvedStopovers, segments);
      if (outbound.chains.length === 0) {
        missingOutbound = true;
      }
      if (inbound.chains.length === 0) {
        missingReturn = true;
      }
      if (outbound.pairCount > 0 && outbound.chains.length === 0) {
        windowFailure = true;
      }
      if (inbound.pairCount > 0 && inbound.chains.length === 0) {
        windowFailure = true;
      }

      for (const out of outbound.chains) {
        const outStart = out.segments[0];
        const outEnd = out.segments[out.segments.length - 1];
        if (!outStart || !outEnd || outStart.departureDate < plan.earliestDeparture) {
          continue;
        }
        for (const back of inbound.chains) {
          const backStart = back.segments[0];
          const backEnd = back.segments[back.segments.length - 1];
          if (!backStart || !backEnd || backEnd.arrivalDate > plan.latestReturn) {
            continue;
          }
          if (dateTime(backStart.departureDate, backStart.departureTime) < dateTime(outEnd.arrivalDate, outEnd.arrivalTime)) {
            continue;
          }
          if (
            plan.distinctReturnStopover &&
            out.stopover &&
            back.stopover &&
            out.stopover === back.stopover
          ) {
            continue;
          }
          const tripDays = daysBetween(outStart.departureDate, backEnd.arrivalDate);
          if (plan.minTripDays !== null && tripDays < plan.minTripDays) {
            continue;
          }
          if (plan.maxTripDays !== null && tripDays > plan.maxTripDays) {
            continue;
          }
          const all = [...out.segments, ...back.segments];
          const currencies = new Set(all.map((segment) => segment.currency));
          if (currencies.size > 1) {
            currencyMismatch = true;
            continue;
          }
          const currency = currencies.values().next().value;
          if (!currency) {
            continue;
          }
          const longHaul = all.filter((segment) => segment.durationMinutes >= plan.nightFlightMinHours * 60);
          const nightCount = longHaul.filter((segment) => segment.nightFlight).length;
          const nightSharePercent = longHaul.length === 0 ? 0 : Math.round((nightCount / longHaul.length) * 100);
          const usedStops = [out.stopover, back.stopover].filter((code): code is string => Boolean(code));
          const outsideCorridorCount = candidate.approvedStopovers.filter(
            (stopover) => usedStops.includes(stopover.iata) && stopover.outsideCorridor,
          ).length;
          routes.push({
            candidateIata: candidate.iata,
            candidateCity: candidate.city,
            outboundStopover: out.stopover,
            returnStopover: back.stopover,
            outboundSegments: out.segments,
            returnSegments: back.segments,
            outboundStopoverMinutes: out.stopoverMinutes,
            returnStopoverMinutes: back.stopoverMinutes,
            departureDate: outStart.departureDate,
            returnDate: backEnd.arrivalDate,
            tripDays,
            totalPrice: all.reduce((sum, segment) => sum + familyPrice(segment, plan.travelers), 0),
            currency,
            nightSharePercent,
            outsideCorridorCount,
          });
        }
      }
    }

    if (routes.length === 0) {
      if (windowFailure) {
        return { routes: [], message: 'Keine gueltige Route gefunden: Stopover-Aufenthalt ausserhalb des Fensters' };
      }
      if (missingReturn) {
        return { routes: [], message: 'Keine gueltige Route gefunden: Rueckflugsegmente fehlen' };
      }
      if (missingOutbound) {
        return { routes: [], message: 'Keine gueltige Route gefunden: Hinflugsegmente fehlen' };
      }
      if (currencyMismatch) {
        return { routes: [], message: 'Keine gueltige Route gefunden: Waehrungen gemischt' };
      }
      return { routes: [], message: 'Keine gueltige Route gefunden: Zeitliche Verbindung unmoeglich' };
    }

    routes.sort((a, b) => {
      if (sort === 'price') {
        return a.totalPrice - b.totalPrice || b.nightSharePercent - a.nightSharePercent;
      }
      return (
        b.nightSharePercent - a.nightSharePercent ||
        a.outsideCorridorCount - b.outsideCorridorCount ||
        a.totalPrice - b.totalPrice
      );
    });
    return { routes };
  }
}

export interface RouteComparison {
  compare(planId: string, sort: RouteSort): Promise<ComparisonResult>;
}
