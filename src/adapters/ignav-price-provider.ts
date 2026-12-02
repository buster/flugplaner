import type {
  FlightPriceProvider,
  PriceLeg,
  PriceOffer,
  PriceProviderCapabilities,
  PriceSearchInput,
  PricedSegment,
} from '../domain/price-search.js';

type FetchLike = typeof fetch;

interface IgnavSegment {
  marketing_carrier_code?: string;
  flight_number?: string;
  operating_carrier_name?: string;
  departure_airport?: string;
  departure_time_local?: string;
  arrival_airport?: string;
  arrival_time_local?: string;
  duration_minutes?: number;
}

interface IgnavItinerary {
  price?: { amount?: number; currency?: string; status?: string };
  outbound?: { carrier?: string; duration_minutes?: number; segments?: IgnavSegment[] };
  ignav_id?: string;
}

interface IgnavResponse {
  itineraries?: IgnavItinerary[];
  error?: string;
  message?: string;
}

const MARKET: Record<string, string> = { EUR: 'DE', USD: 'US', GBP: 'GB' };

function parseSegments(segments: IgnavSegment[]): PricedSegment[] {
  return segments.map((segment) => ({
    airline: segment.operating_carrier_name ?? segment.marketing_carrier_code ?? '',
    flightNumber: [segment.marketing_carrier_code, segment.flight_number]
      .filter((part): part is string => Boolean(part))
      .join(' '),
    originIata: segment.departure_airport ?? '',
    destinationIata: segment.arrival_airport ?? '',
    departureLocal: segment.departure_time_local ?? '',
    arrivalLocal: segment.arrival_time_local ?? '',
    durationMinutes: segment.duration_minutes ?? 0,
  }));
}

export class IgnavPriceProvider implements FlightPriceProvider {
  readonly id = 'ignav' as const;
  readonly label = 'Ignav';

  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: FetchLike = fetch,
    private readonly baseUrl = 'https://ignav.com/api/fares/one-way',
  ) {}

  isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  capabilities(): PriceProviderCapabilities {
    return { checkedBags: true };
  }

  async searchLeg(leg: PriceLeg, input: PriceSearchInput): Promise<PriceOffer[]> {
    const response = await this.fetchImpl(this.baseUrl, {
      method: 'POST',
      headers: {
        'X-Api-Key': this.apiKey,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        origin: leg.originIata,
        destination: leg.destinationIata,
        departure_date: leg.date,
        adults: input.adults,
        children: input.children,
        cabin_class: input.cabinClass,
        carry_on_bags: input.carryOnBags,
        checked_bags: input.checkedBags,
        max_stops: input.maxStopsPerLeg,
        market: MARKET[input.currency] ?? 'DE',
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      let detail = '';
      try {
        const payload = (await response.json()) as { error?: string; message?: string };
        detail = payload.message ?? payload.error ?? '';
      } catch {
        detail = '';
      }
      throw new Error(`Ignav-Fehler: HTTP ${response.status}${detail ? ` - ${detail}` : ''}`);
    }
    const payload = (await response.json()) as IgnavResponse;
    if (payload.error || payload.message) {
      throw new Error(`Ignav-Fehler: ${payload.error ?? payload.message}`);
    }
    const offers: PriceOffer[] = [];
    for (const itinerary of payload.itineraries ?? []) {
      const amount = itinerary.price?.amount;
      if (typeof amount !== 'number' || !itinerary.outbound?.segments?.length) {
        continue;
      }
      const segments = parseSegments(itinerary.outbound.segments);
      offers.push({
        provider: this.id,
        priceAmount: amount,
        currency: itinerary.price?.currency ?? input.currency,
        segments,
        durationMinutes: itinerary.outbound.duration_minutes ?? 0,
        stops: Math.max(0, segments.length - 1),
        ...(itinerary.ignav_id ? { providerOfferId: itinerary.ignav_id } : {}),
        observedAt: new Date().toISOString(),
      });
    }
    return offers.sort((a, b) => a.priceAmount - b.priceAmount).slice(0, 10);
  }
}
