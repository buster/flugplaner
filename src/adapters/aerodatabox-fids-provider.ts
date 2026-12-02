import { readFile } from 'node:fs/promises';
import { parseApiDate, type FidsFlight, type FidsProvider } from '../domain/fids.js';

interface FidsResponse {
  departures?: Array<{
    number?: string;
    airline?: { name?: string };
    departure?: { scheduledTime?: { local?: string; utc?: string } };
    arrival?: {
      airport?: { iata?: string };
      scheduledTime?: { local?: string; utc?: string };
    };
  }>;
}

export class AeroDataBoxFidsProvider implements FidsProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl = 'https://aerodatabox.p.rapidapi.com',
    private readonly host = 'aerodatabox.p.rapidapi.com',
  ) {}

  isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  async fetch(airportIata: string, fromLocal: string, toLocal: string): Promise<FidsFlight[]> {
    const url = `${this.baseUrl}/flights/airports/iata/${airportIata}/${encodeURIComponent(fromLocal)}/${encodeURIComponent(toLocal)}?direction=Departure&withLeg=true&withCancelled=false&withCodeshared=false&withCargo=false&withPrivate=false`;
    const response = await fetch(url, {
      headers: {
        'X-RapidAPI-Key': this.apiKey,
        'X-RapidAPI-Host': this.host,
        accept: 'application/json',
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status === 204) {
      return [];
    }
    if (!response.ok) {
      let detail = '';
      try {
        const text = await response.text();
        const parsed = JSON.parse(text) as { message?: string };
        detail = parsed.message ? ` - ${parsed.message}` : '';
      } catch {
        detail = '';
      }
      throw new Error(`AeroDataBox-Fehler: HTTP ${response.status}${detail}`);
    }
    const payload = (await response.json()) as FidsResponse;
    return (payload.departures ?? [])
      .map((flight) => {
        const destination = flight.arrival?.airport?.iata?.toUpperCase();
        const departureLocal = flight.departure?.scheduledTime?.local;
        const arrivalLocal = flight.arrival?.scheduledTime?.local;
        const departureUtc = flight.departure?.scheduledTime?.utc;
        const arrivalUtc = flight.arrival?.scheduledTime?.utc;
        if (!destination || !departureLocal || !arrivalLocal || !departureUtc || !arrivalUtc) {
          return null;
        }
        return {
          number: flight.number ?? '',
          airline: flight.airline?.name ?? '',
          originIata: airportIata.toUpperCase(),
          destinationIata: destination,
          departureLocal,
          arrivalLocal,
          departureUtc,
          arrivalUtc,
        } satisfies FidsFlight;
      })
      .filter((flight): flight is FidsFlight => flight !== null);
  }
}

export class FixtureFidsProvider implements FidsProvider {
  private calls = 0;

  constructor(private readonly fixturePath: string) {}

  isConfigured(): boolean {
    return true;
  }

  callCount(): number {
    return this.calls;
  }

  async fetch(airportIata: string, fromLocal: string, toLocal: string): Promise<FidsFlight[]> {
    this.calls += 1;
    const flights = JSON.parse(await readFile(this.fixturePath, 'utf8')) as FidsFlight[];
    const from = parseApiDate(fromLocal);
    const to = parseApiDate(toLocal);
    return flights.filter((flight) => {
      const departure = parseApiDate(flight.departureLocal);
      return (
        flight.originIata === airportIata.toUpperCase() &&
        Boolean(from && to && departure && departure >= from && departure <= to)
      );
    });
  }
}
