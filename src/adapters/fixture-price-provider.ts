import type {
  FlightPriceProvider,
  PriceLeg,
  PriceOffer,
  PriceProviderCapabilities,
  PriceProviderId,
  PriceSearchInput,
  PricedSegment,
} from '../domain/price-search.js';

function hash(value: string): number {
  let result = 0;
  for (const character of value) {
    result = (result * 31 + character.charCodeAt(0)) % 97;
  }
  return result;
}

export class FixturePriceProvider implements FlightPriceProvider {
  readonly id: PriceProviderId;
  readonly label: string;

  constructor(
    id: PriceProviderId,
    label: string,
    private readonly basePrice: number,
    private readonly checkedBags: boolean,
  ) {
    this.id = id;
    this.label = label;
  }

  isConfigured(): boolean {
    return true;
  }

  capabilities(): PriceProviderCapabilities {
    return { checkedBags: this.checkedBags };
  }

  async searchLeg(leg: PriceLeg, input: PriceSearchInput): Promise<PriceOffer[]> {
    const offset = hash(`${leg.originIata}${leg.destinationIata}${leg.date}`) % 5;
    const direct: PricedSegment = {
      airline: 'Fixture Air',
      flightNumber: `${this.id === 'serpapi' ? 'SP' : 'IG'} ${100 + offset}`,
      originIata: leg.originIata,
      destinationIata: leg.destinationIata,
      departureLocal: `${leg.date}T08:00`,
      arrivalLocal: `${leg.date}T12:00`,
      durationMinutes: 240,
    };
    const connection: PricedSegment = {
      airline: 'Fixture Connect',
      flightNumber: `${this.id === 'serpapi' ? 'SC' : 'IC'} ${200 + offset}`,
      originIata: leg.originIata,
      destinationIata: leg.destinationIata,
      departureLocal: `${leg.date}T09:00`,
      arrivalLocal: `${leg.date}T15:00`,
      durationMinutes: 360,
    };
    const base = this.basePrice + offset * 10;
    const offers: PriceOffer[] = [
      {
        provider: this.id,
        priceAmount: base,
        currency: input.currency,
        segments: [direct],
        durationMinutes: 240,
        stops: 0,
        providerOfferId: `${this.id}-direct-${leg.originIata}-${leg.destinationIata}`,
        observedAt: new Date().toISOString(),
      },
      {
        provider: this.id,
        priceAmount: base + 30,
        currency: input.currency,
        segments: [connection],
        durationMinutes: 360,
        stops: 1,
        providerOfferId: `${this.id}-connection-${leg.originIata}-${leg.destinationIata}`,
        observedAt: new Date().toISOString(),
      },
    ];
    return input.maxStopsPerLeg === 0 ? [offers[0] as PriceOffer] : offers;
  }
}
