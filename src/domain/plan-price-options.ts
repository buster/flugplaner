import type { Candidate, StopoverApproval, TravelPlan } from './types.js';
import type { PriceLeg, PriceSearchInput } from './price-search.js';

export interface PlanPriceOption {
  key: string;
  outbound: StopoverApproval;
  returning: StopoverApproval;
  legs: PriceLeg[];
  dates: string[];
  input: PriceSearchInput;
  href: string;
}

function shiftDate(iso: string, days: number): string {
  const time = Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

export function planPriceOptions(plan: TravelPlan, candidate: Candidate): PlanPriceOption[] {
  if (plan.maxStopoversPerDirection < 1 || candidate.approvedStopovers.length === 0) {
    return [];
  }
  const windowDays =
    Math.round(
      (Date.parse(`${plan.latestReturn}T00:00:00Z`) -
        Date.parse(`${plan.earliestDeparture}T00:00:00Z`)) /
        86_400_000,
    ) + 1;
  const minTripDays = plan.minTripDays ?? 15;
  const maxTripDays = plan.maxTripDays ?? 25;
  const tripDays = Math.min(maxTripDays, windowDays, Math.max(minTripDays, 20));
  const outboundDate = plan.earliestDeparture;
  const outboundHubDate = shiftDate(outboundDate, 2);
  const returnStart = shiftDate(outboundDate, Math.max(2, tripDays - 3));
  const returnEnd = shiftDate(outboundDate, Math.max(3, tripDays - 1));
  const dates = [outboundDate, outboundHubDate, returnStart, returnEnd];
  const options: PlanPriceOption[] = [];
  for (const outbound of candidate.approvedStopovers) {
    for (const returning of candidate.approvedStopovers) {
      if (plan.distinctReturnStopover && outbound.iata === returning.iata) {
        continue;
      }
      const legs: PriceLeg[] = [
        { originIata: plan.origin.iata, destinationIata: outbound.iata, date: outboundDate },
        { originIata: outbound.iata, destinationIata: candidate.iata, date: outboundHubDate },
        { originIata: candidate.iata, destinationIata: returning.iata, date: returnStart },
        { originIata: returning.iata, destinationIata: plan.origin.iata, date: returnEnd },
      ];
      const query = new URLSearchParams({
        legs: legs.map((leg) => `${leg.originIata}-${leg.destinationIata}`).join(','),
        adults: String(plan.travelers),
        maxStopsPerLeg: '0',
        providers: 'both',
      });
      for (const date of dates) {
        query.append('date', date);
      }
      options.push({
        key: `${candidate.iata}|${outbound.iata}|${returning.iata}`,
        outbound,
        returning,
        legs,
        dates,
        input: {
          legs,
          adults: plan.travelers,
          children: 0,
          carryOnBags: 0,
          checkedBags: 0,
          cabinClass: 'economy',
          maxStopsPerLeg: 0,
          currency: 'EUR',
          providers: ['serpapi', 'ignav'],
          force: false,
        },
        href: `/price-search?${query.toString()}`,
      });
    }
  }
  return options;
}
