import { ValidationError } from '../domain/errors.js';
import type { Airport, HubDirectory } from '../domain/types.js';

export function airportLabel(airports: Airport[], iata: string): string {
  const airport = airports.find((entry) => entry.iata === iata.toUpperCase());
  return airport ? `${airport.city} (${airport.iata})` : iata;
}

export function airportDisplay(airports: Airport[], value: string): string {
  const text = value.trim();
  if (text.length === 0) {
    return '';
  }
  if (/^[A-Za-z]{3}$/.test(text) || /\([A-Za-z]{3}\)\s*$/.test(text)) {
    const code = /^[A-Za-z]{3}$/.test(text) ? text : (text.match(/\(([A-Za-z]{3})\)\s*$/)?.[1] ?? text);
    return airportLabel(airports, code);
  }
  return text;
}

export function resolveAirportText(directory: HubDirectory, raw: string, label: string): string {
  const text = raw.trim();
  if (text.length === 0) {
    throw new ValidationError('missing-airport', `Bitte einen Flughafen fuer ${label} angeben`);
  }
  const paren = /\(([A-Za-z]{3})\)\s*$/.exec(text);
  const code = paren ? (paren[1] ?? '').toUpperCase() : /^[A-Za-z]{3}$/.test(text) ? text.toUpperCase() : '';
  if (code) {
    const airport = directory.find(code);
    if (!airport) {
      throw new ValidationError('unknown-airport', `Unbekannter Flughafen: ${code} (${label})`);
    }
    return airport.iata;
  }
  const matches = directory
    .all()
    .filter((airport) => airport.city.toLowerCase() === text.toLowerCase());
  if (matches.length === 1) {
    return (matches[0] as Airport).iata;
  }
  if (matches.length > 1) {
    throw new ValidationError(
      'ambiguous-airport',
      `Mehrdeutiger Flughafen: ${text} (${matches.map((airport) => airport.iata).join(', ')})`,
    );
  }
  throw new ValidationError('unknown-airport', `Unbekannter Flughafen: ${text} (${label})`);
}

export function resolveAirportList(directory: HubDirectory, raw: string): string[] {
  const parts = raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return parts.map((part) => resolveAirportText(directory, part, 'Zielkandidat'));
}
