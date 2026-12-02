import type { Weekday, WeeklySchedule } from './types.js';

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
  if (target < 0) {
    return date;
  }
  const time = Date.parse(`${date}T00:00:00Z`);
  const current = new Date(time).getUTCDay();
  const delta = (target - current + 7) % 7;
  return addDays(date, delta);
}

export function planStopoverPatterns(query: StopoverPatternQuery): StopoverPatternResult {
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
