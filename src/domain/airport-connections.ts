import { ValidationError } from './errors.js';
import type { Airport, AirportConnection, PlanPoint } from './types.js';

export interface ParsedConnectionLine {
  originIata: string;
  destinationIata: string;
  airline: string;
}

export function parseConnectionLine(rawLine: string): ParsedConnectionLine {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new ValidationError('empty-line', 'Leere Zeile');
  }
  const [routePart, ...airlineParts] = line.split(/[;|]/);
  const route = (routePart ?? '').trim().replace(/\s*(?:->|=>|–|—)\s*/g, '-');
  const match = /^([A-Za-z]{3})\s*[-\s]\s*([A-Za-z]{3})$/.exec(route);
  if (!match) {
    throw new ValidationError('invalid-format', `Zeile nicht lesbar: ${line}`);
  }
  return {
    originIata: (match[1] ?? '').toUpperCase(),
    destinationIata: (match[2] ?? '').toUpperCase(),
    airline: airlineParts.join(';').trim(),
  };
}

export function buildConnection(
  parsed: ParsedConnectionLine,
  origin: Airport,
  destination: Airport,
  id: string,
): AirportConnection {
  if (origin.iata === destination.iata) {
    throw new ValidationError('same-airport', 'Start- und Zielflughafen duerfen nicht gleich sein');
  }
  const point = (airport: Airport): PlanPoint => ({
    iata: airport.iata,
    city: airport.city,
    lat: airport.lat,
    lon: airport.lon,
  });
  return {
    id,
    origin: point(origin),
    destination: point(destination),
    airline: parsed.airline,
    note: '',
    archived: false,
  };
}
