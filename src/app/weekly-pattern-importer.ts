import { randomUUID } from 'node:crypto';
import { deriveNightFlight } from '../domain/flight-inventory.js';
import {
  localDatePart,
  localTimePart,
  parseApiDate,
  weekdayOfDate,
  type FidsFlight,
  type FidsProvider,
} from '../domain/fids.js';
import type { ExternalRequestBudget } from './flight-search-service.js';
import type {
  FlightInventoryStore,
  HubDirectory,
  Weekday,
  WeeklySchedule,
} from '../domain/types.js';

export interface WeeklyPatternReport {
  airport: string;
  weekStart: string;
  created: number;
  updated: number;
  flights: number;
  calls: number;
  errors: string[];
  cached?: boolean;
  lastSeen?: string;
  message?: string;
}

function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

function dayOffset(departureLocal: string, arrivalLocal: string): number {
  const dep = Date.parse(`${localDatePart(departureLocal)}T00:00:00Z`);
  const arr = Date.parse(`${localDatePart(arrivalLocal)}T00:00:00Z`);
  return Math.max(0, Math.round((arr - dep) / 86_400_000));
}

function durationMinutes(departureUtc: string, arrivalUtc: string): number {
  const dep = parseApiDate(departureUtc);
  const arr = parseApiDate(arrivalUtc);
  if (!dep || !arr) {
    return 0;
  }
  return Math.max(0, Math.round((arr.getTime() - dep.getTime()) / 60_000));
}

export class WeeklyPatternImporter {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
    private readonly budget: ExternalRequestBudget,
    private readonly provider: FidsProvider,
    private readonly cacheDays = 7,
  ) {}

  async import(airportIata: string, weekStart: string, force = false): Promise<WeeklyPatternReport> {
    const report: WeeklyPatternReport = {
      airport: airportIata.toUpperCase(),
      weekStart,
      created: 0,
      updated: 0,
      flights: 0,
      calls: 0,
      errors: [],
    };
    const airport = this.directory.find(airportIata);
    if (!airport) {
      return { ...report, errors: [`Unbekannter Flughafen: ${airportIata}`] };
    }
    if (!this.provider.isConfigured()) {
      return { ...report, errors: ['AERODATABOX_API_KEY ist nicht gesetzt'] };
    }
    const existing = await this.store.listWeeklySchedules();
    const lastSeen = existing
      .filter(
        (schedule) =>
          schedule.source === 'aerodatabox' &&
          schedule.origin.iata === airport.iata &&
          schedule.weekStart === weekStart &&
          Boolean(schedule.lastSeen),
      )
      .map((schedule) => schedule.lastSeen as string)
      .sort()
      .pop();
    if (!force && lastSeen && Date.now() - Date.parse(lastSeen) < this.cacheDays * 86_400_000) {
      return {
        ...report,
        cached: true,
        lastSeen,
        message: `Daten sind aktuell (zuletzt ${lastSeen.slice(0, 10)}); nichts abgerufen.`,
      };
    }
    const budget = await this.budget.consume(14);
    if (!budget.ok) {
      return { ...report, errors: ['Abfragekontingent erschoepft'] };
    }

    const flights: FidsFlight[] = [];
    for (let day = 0; day < 7; day += 1) {
      const date = addDays(weekStart, day);
      const windows = [
        [`${date}T00:00`, `${date}T11:59`],
        [`${date}T12:00`, `${date}T23:59`],
      ];
      for (const [fromLocal, toLocal] of windows) {
        report.calls += 1;
        try {
          flights.push(...(await this.provider.fetch(airport.iata, fromLocal as string, toLocal as string)));
        } catch (error) {
          report.errors.push(error instanceof Error ? error.message : String(error));
        }
      }
    }
    report.flights = flights.length;
    if (flights.length === 0) {
      return { ...report, errors: [...report.errors, 'Keine Fluege in der Beispielwoche gefunden'] };
    }

    const month = Number(weekStart.slice(5, 7));
    const southern = airport.lat < 0;
    const summer = southern ? month >= 11 || month <= 3 : month >= 4 && month <= 10;
    const season = summer ? 'summer' : 'winter';
    const now = new Date().toISOString();

    interface Group {
      destination: string;
      airline: string;
      departureTime: string;
      arrivalTime: string;
      arrivalDayOffset: number;
      durationMinutes: number;
      weekdays: Set<string>;
    }
    const groups = new Map<string, Group>();
    for (const flight of flights) {
      const destination = this.directory.find(flight.destinationIata);
      if (!destination) {
        if (!report.errors.includes(`Unbekannter Flughafen: ${flight.destinationIata}`)) {
          report.errors.push(`Unbekannter Flughafen: ${flight.destinationIata}`);
        }
        continue;
      }
      const departure = parseApiDate(flight.departureLocal);
      if (!departure) {
        continue;
      }
      const departureTime = localTimePart(flight.departureLocal);
      const arrivalTime = localTimePart(flight.arrivalLocal);
      const key = `${destination.iata}|${flight.airline}|${departureTime}`;
      const group = groups.get(key) ?? {
        destination: destination.iata,
        airline: flight.airline,
        departureTime,
        arrivalTime,
        arrivalDayOffset: dayOffset(flight.departureLocal, flight.arrivalLocal),
        durationMinutes: durationMinutes(flight.departureUtc, flight.arrivalUtc),
        weekdays: new Set<string>(),
      };
      group.weekdays.add(weekdayOfDate(departure));
      groups.set(key, group);
    }

    const current = await this.store.listWeeklySchedules();
    for (const group of groups.values()) {
      const destination = this.directory.find(group.destination);
      if (!destination) {
        continue;
      }
      const match = current.find(
        (schedule) =>
          schedule.origin.iata === airport.iata &&
          schedule.destination.iata === destination.iata &&
          schedule.airline === group.airline &&
          schedule.departureTime === group.departureTime,
      );
      const weekdays = [...group.weekdays].sort();
      if (match) {
        const merged = [...new Set([...match.weekdays, ...weekdays])];
        await this.store.saveWeeklySchedule({
          ...match,
          weekdays: merged as Weekday[],
          arrivalTime: group.arrivalTime,
          arrivalDayOffset: group.arrivalDayOffset,
          durationMinutes: group.durationMinutes,
          nightFlight: deriveNightFlight(group.durationMinutes, group.departureTime),
          source: 'aerodatabox',
          weekStart,
          season,
          lastSeen: now,
          archived: false,
        });
        report.updated += 1;
      } else {
        const schedule: WeeklySchedule = {
          id: randomUUID(),
          airline: group.airline,
          origin: { iata: airport.iata, city: airport.city, lat: airport.lat, lon: airport.lon },
          destination: {
            iata: destination.iata,
            city: destination.city,
            lat: destination.lat,
            lon: destination.lon,
          },
          weekdays: weekdays as Weekday[],
          departureTime: group.departureTime,
          arrivalTime: group.arrivalTime,
          arrivalDayOffset: group.arrivalDayOffset,
          durationMinutes: group.durationMinutes,
          nightFlight: deriveNightFlight(group.durationMinutes, group.departureTime),
          note: '',
          source: 'aerodatabox',
          weekStart,
          season,
          lastSeen: now,
          archived: false,
        };
        await this.store.saveWeeklySchedule(schedule);
        current.push(schedule);
        report.created += 1;
      }
    }
    return report;
  }
}
