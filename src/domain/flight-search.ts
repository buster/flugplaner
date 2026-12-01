import { ValidationError } from './errors.js';
import type { Airport, FlightSegment, WeeklySchedule } from './types.js';

export interface FlightOffer {
  airline: string;
  flightNumber: string;
  originIata: string;
  destinationIata: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  priceAmount: number;
  currency: string;
}

export interface FlightDataProvider {
  search(origin: Airport, destination: Airport, days: string[]): Promise<FlightOffer[]>;
}

export interface QueryQuota {
  maxPerPeriod: number;
  used: number;
  periodStart: string;
}

export interface SearchRun {
  id: string;
  at: string;
  route: string;
  from: string;
  to: string;
  requested: number;
  status: 'completed' | 'blocked' | 'failed';
  created: number;
  updated: number;
}

export interface SearchState {
  version: 1;
  quota: QueryQuota;
  runs: SearchRun[];
}

export interface SearchStateStore {
  load(): Promise<SearchState>;
  save(state: SearchState): Promise<void>;
}

const WEEKDAY_BY_INDEX = ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'] as const;

export function currentMonth(now = new Date()): string {
  return now.toISOString().slice(0, 7);
}

export function resetQuotaIfNeeded(quota: QueryQuota): QueryQuota {
  if (quota.periodStart.slice(0, 7) === currentMonth()) {
    return quota;
  }
  return { ...quota, used: 0, periodStart: `${currentMonth()}-01` };
}

export function validateQuotaLimit(max: number): number {
  if (!Number.isInteger(max) || max < 0) {
    throw new ValidationError('invalid-quota', 'Das Abfragekontingent darf nicht negativ sein');
  }
  return max;
}

export function daysBetween(from: string, to: string): string[] {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    throw new ValidationError('invalid-window', 'Das Suchfenster ist ungueltig');
  }
  const days: string[] = [];
  for (let time = start; time <= end; time += 86_400_000) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }
  return days;
}

export function weekdayOf(date: string): string {
  return WEEKDAY_BY_INDEX[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? 'MO';
}

export function filterDaysBySchedules(days: string[], schedules: WeeklySchedule[]): string[] {
  if (schedules.length === 0) {
    return days;
  }
  const allowed = new Set(schedules.flatMap((schedule) => schedule.weekdays));
  return days.filter((day) => allowed.has(weekdayOf(day) as never));
}

export function isDirectSegment(segment: FlightSegment): boolean {
  return segment.origin.iata !== segment.destination.iata;
}
