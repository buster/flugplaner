import type { Weekday, WeeklySchedule } from './types.js';
import { ValidationError } from './errors.js';

const WEEKDAYS: Weekday[] = ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'];

export interface StopoverPatternQuery {
  schedules: WeeklySchedule[];
  origin: string;
  hub: string;
  destination: string;
  startDate: string;
  weeks: number;
  minDays: number;
  maxDays: number;
}

export interface StopoverPatternCandidate {
  outboundDate: string;
  hubArrivalDate: string;
  returnDate: string;
  stayDays: number;
  outbound: WeeklySchedule;
  inbound: WeeklySchedule;
}

export interface StopoverPatternResult {
  candidates: StopoverPatternCandidate[];
  message?: string;
}

function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

function weekdayIndex(weekday: string): number {
  return WEEKDAYS.indexOf(weekday as Weekday);
}

function nextWeekday(date: string, weekday: string): string {
  const target = weekdayIndex(weekday);
  const time = Date.parse(`${date}T00:00:00Z`);
  const current = new Date(time).getUTCDay();
  const delta = (target - current + 7) % 7;
  return addDays(date, delta);
}

export function planStopoverPatterns(query: StopoverPatternQuery): StopoverPatternResult {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(query.startDate) ||
    Number.isNaN(Date.parse(`${query.startDate}T00:00:00Z`))
  ) {
    throw new ValidationError('invalid-date', 'Bitte ein gueltiges Startdatum angeben');
  }
  if (!Number.isInteger(query.weeks) || query.weeks < 1 || query.weeks > 52) {
    throw new ValidationError('invalid-weeks', 'Wochen muessen zwischen 1 und 52 liegen');
  }
  if (
    !Number.isInteger(query.minDays) ||
    query.minDays < 0 ||
    !Number.isInteger(query.maxDays) ||
    query.maxDays > 30
  ) {
    throw new ValidationError('invalid-days', 'Aufenthaltstage muessen zwischen 0 und 30 liegen');
  }
  if (query.minDays > query.maxDays) {
    throw new ValidationError(
      'invalid-window',
      'Min. Aufenthaltstage duerfen nicht groesser als Max. Aufenthaltstage sein',
    );
  }
  const outboundPatterns = query.schedules.filter(
    (schedule) =>
      !schedule.archived &&
      schedule.origin.iata === query.origin &&
      schedule.destination.iata === query.hub,
  );
  const inboundPatterns = query.schedules.filter(
    (schedule) =>
      !schedule.archived &&
      schedule.origin.iata === query.hub &&
      schedule.destination.iata === query.destination,
  );
  if (outboundPatterns.length === 0 || inboundPatterns.length === 0) {
    return { candidates: [], message: 'Keine Wochenmuster fuer Start, Drehkreuz und Ziel' };
  }
  const seen = new Set<string>();
  const candidates: StopoverPatternCandidate[] = [];
  for (const outbound of outboundPatterns) {
    for (const outWeekday of outbound.weekdays) {
      const firstOutbound = nextWeekday(query.startDate, outWeekday);
      for (let week = 0; week < query.weeks; week += 1) {
        const outboundDate = addDays(firstOutbound, week * 7);
        const hubArrivalDate = addDays(outboundDate, outbound.arrivalDayOffset);
        for (const inbound of inboundPatterns) {
          for (const inWeekday of inbound.weekdays) {
            let returnDate = nextWeekday(hubArrivalDate, inWeekday);
            if (returnDate === hubArrivalDate && inbound.departureTime <= outbound.arrivalTime) {
              returnDate = addDays(returnDate, 7);
            }
            const stayDays = Math.round(
              (Date.parse(`${returnDate}T00:00:00Z`) - Date.parse(`${hubArrivalDate}T00:00:00Z`)) /
                86_400_000,
            );
            if (stayDays < query.minDays || stayDays > query.maxDays) {
              continue;
            }
            const key = `${outboundDate}|${returnDate}`;
            if (seen.has(key)) {
              continue;
            }
            seen.add(key);
            candidates.push({
              outboundDate,
              hubArrivalDate,
              returnDate,
              stayDays,
              outbound,
              inbound,
            });
          }
        }
      }
    }
  }
  candidates.sort(
    (a, b) => a.outboundDate.localeCompare(b.outboundDate) || a.returnDate.localeCompare(b.returnDate),
  );
  if (candidates.length === 0) {
    return { candidates: [], message: 'Keine Kandidaten im Aufenthaltsfenster' };
  }
  return { candidates };
}
