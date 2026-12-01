import type { Airport } from '../domain/types.js';
import type { FlightDataProvider, FlightOffer } from '../domain/flight-search.js';

function nextDate(date: string): string {
  const time = Date.parse(`${date}T00:00:00Z`) + 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

export class DeterministicFlightDataProvider implements FlightDataProvider {
  async search(origin: Airport, destination: Airport, days: string[]): Promise<FlightOffer[]> {
    return days.map((day, index) => ({
      airline: 'Qatar Airways',
      flightNumber: `QR${100 + ((origin.iata.charCodeAt(0) + destination.iata.charCodeAt(0) + index) % 900)}`,
      originIata: origin.iata,
      destinationIata: destination.iata,
      departureDate: day,
      departureTime: '21:40',
      arrivalDate: nextDate(day),
      arrivalTime: '04:55',
      priceAmount: 420 + (index % 3) * 10,
      currency: 'EUR',
    }));
  }
}

export class FailingFlightDataProvider implements FlightDataProvider {
  async search(_origin: Airport, _destination: Airport, _days: string[]): Promise<FlightOffer[]> {
    throw new Error('Der Anbieter hat nicht geantwortet');
  }
}
