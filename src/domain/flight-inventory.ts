import { ValidationError } from './errors.js';
import type {
  Airport,
  FlightSegment,
  FlightSegmentDraft,
  HubDirectory,
  PlanPoint,
  PriceBasis,
  Weekday,
  WeeklySchedule,
  WeeklyScheduleDraft,
} from './types.js';

const WEEKDAYS: Weekday[] = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCY = /^[A-Z]{3}$/;

function fail(message: string): never {
  throw new ValidationError('invalid-inventory', message);
}

function point(directory: HubDirectory, iata: string, label: string): PlanPoint {
  const airport: Airport | undefined = directory.find(iata);
  if (!airport) {
    fail(`Unbekannter Flughafen: ${iata || '(leer)'} (${label})`);
  }
  return { iata: airport.iata, city: airport.city, lat: airport.lat, lon: airport.lon };
}

function isoDate(value: string, label: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  const normalized = Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  if (!DATE.test(value) || normalized !== value) {
    fail(`Ungueltiges Datum: ${label}`);
  }
  return value;
}

export function minutesBetween(
  departureDate: string,
  departureTime: string,
  arrivalDate: string,
  arrivalTime: string,
): number {
  const departure = Date.parse(`${departureDate}T${departureTime}:00Z`);
  const arrival = Date.parse(`${arrivalDate}T${arrivalTime}:00Z`);
  if (Number.isNaN(departure) || Number.isNaN(arrival)) {
    return Number.NaN;
  }
  return Math.round((arrival - departure) / 60_000);
}

export function deriveNightFlight(durationMinutes: number, departureTime: string): boolean {
  const hour = Number(departureTime.slice(0, 2));
  return durationMinutes >= 360 && (hour >= 19 || hour < 6);
}

export function buildWeeklySchedule(
  draft: WeeklyScheduleDraft,
  directory: HubDirectory,
  id: string,
  archived = false,
): WeeklySchedule {
  const airline = draft.airline.trim();
  if (airline.length === 0) {
    fail('Die Airline darf nicht leer sein');
  }
  const origin = point(directory, draft.originIata, 'Startort');
  const destination = point(directory, draft.destinationIata, 'Zielflughafen');
  if (origin.iata === destination.iata) {
    fail('Start- und Zielflughafen duerfen nicht gleich sein');
  }
  const weekdays = [...new Set(draft.weekdays.filter((day): day is Weekday => WEEKDAYS.includes(day as Weekday)))];
  if (weekdays.length === 0) {
    fail('Mindestens ein Wochentag erforderlich');
  }
  if (!TIME.test(draft.departureTime)) {
    fail('Die Abflugzeit muss im Format HH:MM vorliegen');
  }
  if (!TIME.test(draft.arrivalTime)) {
    fail('Die Ankunftszeit muss im Format HH:MM vorliegen');
  }
  if (!Number.isInteger(draft.durationMinutes) || draft.durationMinutes <= 0) {
    fail('Die Flugdauer muss groesser als 0 sein');
  }
  if (![0, 1, 2].includes(draft.arrivalDayOffset)) {
    fail('Der Ankunftstag darf hoechstens zwei Tage nach dem Abflug liegen');
  }
  return {
    id,
    airline,
    origin,
    destination,
    weekdays,
    departureTime: draft.departureTime,
    arrivalTime: draft.arrivalTime,
    arrivalDayOffset: draft.arrivalDayOffset,
    durationMinutes: draft.durationMinutes,
    nightFlight: draft.nightFlight,
    note: draft.note.trim(),
    archived,
  };
}

export function buildFlightSegment(
  draft: FlightSegmentDraft,
  directory: HubDirectory,
  id: string,
  capturedAt: string,
  archived = false,
  source: 'manual' | 'external' = 'manual',
): FlightSegment {
  const airline = draft.airline.trim();
  if (airline.length === 0) {
    fail('Die Airline darf nicht leer sein');
  }
  const origin = point(directory, draft.originIata, 'Startort');
  const destination = point(directory, draft.destinationIata, 'Zielflughafen');
  if (origin.iata === destination.iata) {
    fail('Start- und Zielflughafen duerfen nicht gleich sein');
  }
  const departureDate = isoDate(draft.departureDate, 'Abflugdatum');
  const arrivalDate = isoDate(draft.arrivalDate, 'Ankunftsdatum');
  if (!TIME.test(draft.departureTime)) {
    fail('Die Abflugzeit muss im Format HH:MM vorliegen');
  }
  if (!TIME.test(draft.arrivalTime)) {
    fail('Die Ankunftszeit muss im Format HH:MM vorliegen');
  }
  const durationMinutes = minutesBetween(departureDate, draft.departureTime, arrivalDate, draft.arrivalTime);
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    fail('Die Ankunft muss nach dem Abflug liegen');
  }
  const currency = draft.currency.trim().toUpperCase();
  if (!CURRENCY.test(currency)) {
    fail('Die Waehrung muss ein dreibuchstabiger Code sein');
  }
  const basis: PriceBasis = draft.priceBasis === 'family' ? 'family' : 'person';
  return {
    id,
    airline,
    flightNumber: draft.flightNumber.trim(),
    origin,
    destination,
    departureDate,
    departureTime: draft.departureTime,
    arrivalDate,
    arrivalTime: draft.arrivalTime,
    durationMinutes,
    nightFlight: deriveNightFlight(durationMinutes, draft.departureTime),
    priceAmount: draft.priceAmount,
    currency,
    priceBasis: basis,
    priceCapturedAt: capturedAt,
    source,
    note: draft.note.trim(),
    archived,
  };
}

export function applyPrice(segment: FlightSegment, amount: number, currency: string, basis: PriceBasis, capturedAt: string): FlightSegment {
  if (!Number.isFinite(amount) || amount < 0) {
    fail('Der Preis darf nicht negativ sein');
  }
  const normalized = currency.trim().toUpperCase();
  if (!CURRENCY.test(normalized)) {
    fail('Die Waehrung muss ein dreibuchstabiger Code sein');
  }
  return {
    ...segment,
    priceAmount: amount,
    currency: normalized,
    priceBasis: basis === 'family' ? 'family' : 'person',
    priceCapturedAt: capturedAt,
  };
}

export function validatePrice(amount: number): void {
  if (!Number.isFinite(amount) || amount < 0) {
    fail('Der Preis darf nicht negativ sein');
  }
}
