import { ValidationError } from './errors.js';

export type PriceProviderId = 'serpapi' | 'ignav';
export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

export interface PriceLeg {
  originIata: string;
  destinationIata: string;
  date: string;
}

export interface PriceSearchInput {
  legs: PriceLeg[];
  adults: number;
  children: number;
  carryOnBags: number;
  checkedBags: number;
  cabinClass: CabinClass;
  maxStopsPerLeg: number;
  currency: string;
  providers: PriceProviderId[];
  force: boolean;
}

export interface PricedSegment {
  airline: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departureLocal: string;
  arrivalLocal: string;
  durationMinutes: number;
}

export interface PriceOffer {
  provider: PriceProviderId;
  priceAmount: number;
  currency: string;
  segments: PricedSegment[];
  durationMinutes: number;
  stops: number;
  providerOfferId?: string;
  observedAt: string;
}

export interface PriceLegResult {
  leg: PriceLeg;
  offers: PriceOffer[];
  errors: string[];
  cached: boolean;
}

export interface PriceQuotaStatus {
  used: number;
  max: number;
  remaining: number;
}

export interface PriceSearchResult {
  legs: PriceLegResult[];
  total: number | null;
  currency: string;
  cachedCount: number;
  requestedCount: number;
  quota: Record<PriceProviderId, PriceQuotaStatus>;
  errors: string[];
  observedAt?: string;
}

export interface PriceProviderCapabilities {
  checkedBags: boolean;
}

export interface FlightPriceProvider {
  id: PriceProviderId;
  label: string;
  isConfigured(): boolean;
  capabilities(): PriceProviderCapabilities;
  searchLeg(leg: PriceLeg, input: PriceSearchInput): Promise<PriceOffer[]>;
}

const CABIN_CLASSES: CabinClass[] = ['economy', 'premium_economy', 'business', 'first'];
const PROVIDERS: PriceProviderId[] = ['serpapi', 'ignav'];
const IATA = /^[A-Z]{3}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseLegsParam(value: string): PriceLeg[] {
  const parts = value
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (parts.length === 0) {
    throw new ValidationError('missing-legs', 'Bitte mindestens ein Leg angeben');
  }
  if (parts.length > 6) {
    throw new ValidationError('too-many-legs', 'Hoechstens sechs Legs sind erlaubt');
  }
  return parts.map((part) => {
    const match = /^([A-Za-z]{3})-([A-Za-z]{3})$/.exec(part);
    if (!match) {
      throw new ValidationError('invalid-leg', `Leg nicht lesbar: ${part}`);
    }
    return {
      originIata: (match[1] ?? '').toUpperCase(),
      destinationIata: (match[2] ?? '').toUpperCase(),
      date: '',
    };
  });
}

export function legsToParam(legs: PriceLeg[]): string {
  return legs.map((leg) => `${leg.originIata}-${leg.destinationIata}`).join(',');
}

export function validatePriceSearchInput(input: PriceSearchInput): void {
  if (input.legs.length < 1 || input.legs.length > 6) {
    throw new ValidationError('invalid-leg-count', 'Die Route braucht ein bis sechs Legs');
  }
  for (const leg of input.legs) {
    if (!IATA.test(leg.originIata) || !IATA.test(leg.destinationIata)) {
      throw new ValidationError('invalid-leg', `Leg nicht lesbar: ${leg.originIata}-${leg.destinationIata}`);
    }
    if (leg.originIata === leg.destinationIata) {
      throw new ValidationError('same-airport', 'Start und Ziel eines Legs muessen verschieden sein');
    }
    if (!ISO_DATE.test(leg.date) || Number.isNaN(Date.parse(`${leg.date}T00:00:00Z`))) {
      throw new ValidationError('invalid-date', 'Bitte fuer jedes Leg ein gueltiges Datum angeben');
    }
  }
  for (let index = 1; index < input.legs.length; index += 1) {
    const previous = input.legs[index - 1] as PriceLeg;
    const current = input.legs[index] as PriceLeg;
    if (current.date < previous.date) {
      throw new ValidationError('invalid-date-order', 'Die Leg-Daten muessen chronologisch sein');
    }
  }
  if (!Number.isInteger(input.adults) || input.adults < 1 || input.adults > 9) {
    throw new ValidationError('invalid-adults', 'Erwachsene muessen zwischen 1 und 9 liegen');
  }
  if (!Number.isInteger(input.children) || input.children < 0 || input.children > 8) {
    throw new ValidationError('invalid-children', 'Kinder muessen zwischen 0 und 8 liegen');
  }
  if (input.adults + input.children > 9) {
    throw new ValidationError('too-many-travelers', 'Hoechstens neun Reisende sind erlaubt');
  }
  if (!Number.isInteger(input.carryOnBags) || input.carryOnBags < 0 || input.carryOnBags > 9) {
    throw new ValidationError('invalid-carry-on', 'Handgepaeck muss zwischen 0 und 9 liegen');
  }
  if (!Number.isInteger(input.checkedBags) || input.checkedBags < 0 || input.checkedBags > 9) {
    throw new ValidationError('invalid-checked', 'Aufgabegepaeck muss zwischen 0 und 9 liegen');
  }
  if (!CABIN_CLASSES.includes(input.cabinClass)) {
    throw new ValidationError('invalid-cabin', 'Unbekannte Kabinenklasse');
  }
  if (!Number.isInteger(input.maxStopsPerLeg) || input.maxStopsPerLeg < 0 || input.maxStopsPerLeg > 2) {
    throw new ValidationError('invalid-max-stops', 'Verbindungen je Leg muessen zwischen 0 und 2 liegen');
  }
  if (input.currency !== 'EUR') {
    throw new ValidationError('invalid-currency', 'In dieser Version wird nur EUR unterstuetzt');
  }
  if (input.providers.length === 0) {
    throw new ValidationError('missing-provider', 'Bitte mindestens einen Anbieter waehlen');
  }
  if (input.providers.some((provider) => !PROVIDERS.includes(provider))) {
    throw new ValidationError('invalid-provider', 'Unbekannter Preisanbieter');
  }
}

export function cheapestTotal(results: PriceLegResult[]): number | null {
  if (results.length === 0) {
    return null;
  }
  let total = 0;
  for (const result of results) {
    const cheapest = result.offers[0];
    if (!cheapest || cheapest.currency !== 'EUR') {
      return null;
    }
    total += cheapest.priceAmount;
  }
  return total;
}
