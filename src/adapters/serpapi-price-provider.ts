import type {
  FlightPriceProvider,
  PriceLeg,
  PriceOffer,
  PriceProviderCapabilities,
  PriceSearchInput,
  PricedSegment,
} from '../domain/price-search.js';

type FetchLike = typeof fetch;

interface SerpSegment {
  departure_airport?: { id?: string; time?: string };
  arrival_airport?: { id?: string; time?: string };
  duration?: number;
  airline?: string;
  flight_number?: string;
}

interface SerpOffer {
  flights?: SerpSegment[];
  price?: number;
  total_duration?: number;
  layovers?: unknown[];
  booking_token?: string;
}

interface SerpResponse {
  search_metadata?: { status?: string };
  error?: string;
  best_flights?: SerpOffer[];
  other_flights?: SerpOffer[];
  search_parameters?: { currency?: string };
}

const TRAVEL_CLASS: Record<PriceSearchInput['cabinClass'], string> = {
  economy: '1',
  premium_economy: '2',
  business: '3',
  first: '4',
};

function parseSegments(segments: SerpSegment[]): PricedSegment[] {
  return segments.map((segment) => ({
    airline: segment.airline ?? '',
    flightNumber: segment.flight_number ?? '',
    originIata: segment.departure_airport?.id ?? '',
    destinationIata: segment.arrival_airport?.id ?? '',
    departureLocal: segment.departure_airport?.time ?? '',
    arrivalLocal: segment.arrival_airport?.time ?? '',
    durationMinutes: segment.duration ?? 0,
  }));
}

export class SerpApiPriceProvider implements FlightPriceProvider {
  readonly id = 'serpapi' as const;
  readonly label = 'SerpApi';

  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: FetchLike = fetch,
    private readonly baseUrl = 'https://serpapi.com/search',
  ) {}

  isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  capabilities(): PriceProviderCapabilities {
    return { checkedBags: false };
  }

  async searchLeg(leg: PriceLeg, input: PriceSearchInput): Promise<PriceOffer[]> {
    const params = new URLSearchParams({
      engine: 'google_flights',
      departure_id: leg.originIata,
      arrival_id: leg.destinationIata,
      outbound_date: leg.date,
      type: '2',
      adults: String(input.adults),
      children: String(input.children),
      travel_class: TRAVEL_CLASS[input.cabinClass],
      currency: input.currency,
      hl: 'de',
      gl: 'de',
      bags: String(input.carryOnBags),
      stops: input.maxStopsPerLeg === 0 ? '1' : input.maxStopsPerLeg === 1 ? '2' : '3',
      sort_by: '2',
      api_key: this.apiKey,
    });
    const response = await this.fetchImpl(`${this.baseUrl}?${params.toString()}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      let detail = '';
      try {
        const payload = (await response.json()) as { error?: string };
        detail = payload.error ? ` - ${payload.error}` : '';
      } catch {
        detail = '';
      }
      throw new Error(`SerpApi-Fehler: HTTP ${response.status}${detail}`);
    }
    const payload = (await response.json()) as SerpResponse;
    if (payload.error) {
      throw new Error(`SerpApi-Fehler: ${payload.error}`);
    }
    if (payload.search_metadata?.status && payload.search_metadata.status !== 'Success') {
      throw new Error(`SerpApi-Suche: ${payload.search_metadata.status}`);
    }
    const currency = payload.search_parameters?.currency ?? input.currency;
    const offers: PriceOffer[] = [];
    const seen = new Set<string>();
    for (const source of [...(payload.best_flights ?? []), ...(payload.other_flights ?? [])]) {
      if (typeof source.price !== 'number' || !source.flights || source.flights.length === 0) {
        continue;
      }
      const segments = parseSegments(source.flights);
      const key = `${source.price}|${segments.map((segment) => segment.flightNumber).join('|')}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      offers.push({
        provider: this.id,
        priceAmount: source.price,
        currency,
        segments,
        durationMinutes: source.total_duration ?? 0,
        stops: Math.max(0, source.flights.length - 1),
        ...(source.booking_token ? { providerOfferId: source.booking_token } : {}),
        observedAt: new Date().toISOString(),
      });
    }
    return offers.sort((a, b) => a.priceAmount - b.priceAmount).slice(0, 10);
  }
}
