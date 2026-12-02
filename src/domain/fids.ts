export interface FidsFlight {
  number: string;
  airline: string;
  originIata: string;
  destinationIata: string;
  departureLocal: string;
  arrivalLocal: string;
  departureUtc: string;
  arrivalUtc: string;
}

export interface FidsProvider {
  isConfigured(): boolean;
  fetch(airportIata: string, fromLocal: string, toLocal: string): Promise<FidsFlight[]>;
}

const WEEKDAYS = ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'] as const;

export function parseApiDate(value: string): Date | null {
  const normalized = value.trim().replace(' ', 'T');
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function weekdayOfDate(date: Date): string {
  return WEEKDAYS[date.getUTCDay()] ?? 'MO';
}

export function weekdayOfLocalDate(value: string): string {
  const date = new Date(`${localDatePart(value)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? 'MO' : weekdayOfDate(date);
}

export function localDatePart(value: string): string {
  return value.trim().slice(0, 10);
}

export function localTimePart(value: string): string {
  return value.trim().slice(11, 16);
}
