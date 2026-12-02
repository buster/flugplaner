import { randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { ExternalRequestBudget } from './flight-search-service.js';
import type { AirportConnection, FlightInventoryStore, HubDirectory } from '../domain/types.js';

interface RouteRecord {
  destination?: { iata?: string | null };
  averageDailyFlights?: number;
  operators?: Array<{ name?: string }>;
}

export interface RouteNetworkReport {
  airport: string;
  date: string;
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
  cached?: boolean;
  lastSeen?: string;
  message?: string;
}

export class RouteNetworkImporter {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
    private readonly budget: ExternalRequestBudget,
    private readonly apiKey: string,
    private readonly baseUrl = 'https://aerodatabox.p.rapidapi.com',
    private readonly host = 'aerodatabox.p.rapidapi.com',
    private readonly fixturePath?: string,
    private readonly cacheDays = 7,
  ) {}

  async import(airportIata: string, dateLocal: string, force = false): Promise<RouteNetworkReport> {
    const report: RouteNetworkReport = {
      airport: airportIata.toUpperCase(),
      date: dateLocal,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [],
    };
    const airport = this.directory.find(airportIata);
    if (!airport) {
      return { ...report, errors: [`Unbekannter Flughafen: ${airportIata}`] };
    }
    const month = Number(dateLocal.slice(5, 7));
    const southernHemisphere = airport.lat < 0;
    const summer = southernHemisphere
      ? month >= 11 || month <= 3
      : month >= 4 && month <= 10;
    const season = summer ? 'summer' : 'winter';
    const existing = await this.store.listConnections();
    const lastSeen = existing
      .filter(
        (connection) =>
          connection.origin.iata === airport.iata &&
          connection.source === 'aerodatabox' &&
          connection.season === season &&
          Boolean(connection.lastSeen),
      )
      .map((connection) => connection.lastSeen as string)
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
    if (!this.fixturePath && !this.apiKey) {
      return { ...report, errors: ['AERODATABOX_API_KEY ist nicht gesetzt'] };
    }
    const budget = await this.budget.consume(1);
    if (!budget.ok) {
      return { ...report, errors: ['Abfragekontingent erschoepft'] };
    }

    let payload: { routes?: RouteRecord[] };
    try {
      if (this.fixturePath) {
        const fixtureStat = await stat(this.fixturePath);
        const fixtureFile = fixtureStat.isDirectory()
          ? join(this.fixturePath, `${airport.iata}.json`)
          : this.fixturePath;
        payload = JSON.parse(await readFile(fixtureFile, 'utf8')) as { routes?: RouteRecord[] };
      } else {
        const response = await fetch(
          `${this.baseUrl}/airports/iata/${airport.iata}/stats/routes/daily/${dateLocal}`,
          {
            headers: {
              'X-RapidAPI-Key': this.apiKey,
              'X-RapidAPI-Host': this.host,
              accept: 'application/json',
            },
            signal: AbortSignal.timeout(30_000),
          },
        );
        if (response.status === 204) {
          return { ...report, errors: ['Keine Routendaten fuer diesen Flughafen und Stichtag'] };
        }
        if (!response.ok) {
          let detail = '';
          try {
            const text = await response.text();
            try {
              const parsed = JSON.parse(text) as { message?: string };
              detail = parsed.message ? ` - ${parsed.message}` : '';
            } catch {
              detail = text ? ` - ${text.slice(0, 200)}` : '';
            }
          } catch {
            detail = '';
          }
          return { ...report, errors: [`AeroDataBox-Fehler: HTTP ${response.status}${detail}`] };
        }
        payload = (await response.json()) as { routes?: RouteRecord[] };
      }
    } catch (error) {
      return { ...report, errors: [`AeroDataBox-Abruf fehlgeschlagen: ${String(error)}`] };
    }

    const routes = payload.routes ?? [];
    if (routes.length === 0) {
      return { ...report, errors: ['Keine Routendaten fuer diesen Flughafen und Stichtag'] };
    }
    const now = new Date().toISOString();

    for (const route of routes) {
      const code = route.destination?.iata?.toUpperCase();
      if (!code) {
        report.skipped += 1;
        continue;
      }
      const destination = this.directory.find(code);
      if (!destination) {
        report.errors.push(`Unbekannter Flughafen: ${code}`);
        continue;
      }
      if (destination.iata === airport.iata) {
        report.skipped += 1;
        continue;
      }
      const airline = (route.operators ?? [])
        .map((operator) => operator.name)
        .filter((name): name is string => Boolean(name))
        .join(', ');
      const match = existing.find(
        (connection) =>
          connection.origin.iata === airport.iata && connection.destination.iata === destination.iata,
      );
      if (match) {
        await this.store.saveConnection({
          ...match,
          airline: airline || match.airline,
          source: 'aerodatabox',
          season,
          seasonDate: dateLocal,
          dailyFlights: route.averageDailyFlights,
          lastSeen: now,
          archived: false,
        });
        report.updated += 1;
      } else {
        const connection: AirportConnection = {
          id: randomUUID(),
          origin: { iata: airport.iata, city: airport.city, lat: airport.lat, lon: airport.lon },
          destination: {
            iata: destination.iata,
            city: destination.city,
            lat: destination.lat,
            lon: destination.lon,
          },
          airline,
          note: '',
          source: 'aerodatabox',
          season,
          seasonDate: dateLocal,
          dailyFlights: route.averageDailyFlights,
          lastSeen: now,
          archived: false,
        };
        await this.store.saveConnection(connection);
        existing.push(connection);
        report.created += 1;
      }
    }
    return report;
  }
}
