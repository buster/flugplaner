import { readFile } from 'node:fs/promises';
import type { Airport, HubDirectory } from '../domain/types.js';

const IATA = /^[A-Z]{3}$/;

function fail(file: string, message: string): never {
  throw new Error(`Flughafen-Verzeichnis ${file} ist ungueltig: ${message}`);
}

function parseAirport(file: string, raw: unknown, index: number): Airport {
  if (typeof raw !== 'object' || raw === null) {
    fail(file, `Eintrag ${index} ist kein Objekt`);
  }
  const entry = raw as Record<string, unknown>;
  const iata = typeof entry.iata === 'string' ? entry.iata.toUpperCase() : '';
  if (!IATA.test(iata)) {
    fail(file, `Eintrag ${index} hat keinen gueltigen IATA-Code`);
  }
  const city = typeof entry.city === 'string' ? entry.city.trim() : '';
  if (city.length === 0) {
    fail(file, `Eintrag ${iata} hat keine Stadt`);
  }
  const country = typeof entry.country === 'string' ? entry.country : '';
  const lat = entry.lat;
  const lon = entry.lon;
  if (typeof lat !== 'number' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    fail(file, `Eintrag ${iata} hat eine ungueltige Breite`);
  }
  if (typeof lon !== 'number' || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    fail(file, `Eintrag ${iata} hat eine ungueltige Laenge`);
  }
  if (typeof entry.hub !== 'boolean') {
    fail(file, `Eintrag ${iata} hat kein Hub-Kennzeichen`);
  }
  const optionalText = (key: string): string | undefined => {
    const value = entry[key];
    return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
  };
  const elevation = entry.elevationFt;
  return {
    iata,
    city,
    country,
    lat,
    lon,
    hub: entry.hub,
    ...(optionalText('name') ? { name: optionalText('name') } : {}),
    ...(optionalText('region') ? { region: optionalText('region') } : {}),
    ...(optionalText('continent') ? { continent: optionalText('continent') } : {}),
    ...(typeof elevation === 'number' && Number.isFinite(elevation) ? { elevationFt: elevation } : {}),
    ...(optionalText('ident') ? { ident: optionalText('ident') } : {}),
    ...(optionalText('icaoCode') ? { icaoCode: optionalText('icaoCode') } : {}),
    ...(optionalText('homeLink') ? { homeLink: optionalText('homeLink') } : {}),
    ...(optionalText('wikipediaLink') ? { wikipediaLink: optionalText('wikipediaLink') } : {}),
    ...(optionalText('keywords') ? { keywords: optionalText('keywords') } : {}),
    ...(optionalText('type') ? { type: optionalText('type') } : {}),
    ...(typeof entry.scheduledService === 'boolean' ? { scheduledService: entry.scheduledService } : {}),
  };
}

export class StaticHubDirectory implements HubDirectory {
  private airports: Airport[];
  private byCode: Map<string, Airport>;
  private readonly filePath: string;

  private constructor(airports: Airport[], filePath: string) {
    this.airports = airports;
    this.filePath = filePath;
    this.byCode = new Map(airports.map((airport) => [airport.iata, airport]));
  }

  static async load(file: string): Promise<StaticHubDirectory> {
    const directory = new StaticHubDirectory([], file);
    await directory.reload();
    return directory;
  }

  async reload(): Promise<void> {
    const file = this.filePath;
    let text: string;
    try {
      text = await readFile(file, 'utf8');
    } catch (error) {
      throw new Error(`Flughafen-Verzeichnis ${file} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      fail(file, 'die Datei ist kein gueltiges JSON');
    }
    if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { airports?: unknown }).airports)) {
      fail(file, 'das Feld "airports" fehlt oder ist keine Liste');
    }
    const airports = ((parsed as { airports: unknown[] }).airports).map((entry, index) =>
      parseAirport(file, entry, index),
    );
    const seen = new Set<string>();
    for (const airport of airports) {
      if (seen.has(airport.iata)) {
        fail(file, `der IATA-Code ${airport.iata} ist doppelt`);
      }
      seen.add(airport.iata);
    }
    this.airports = airports;
    this.byCode = new Map(airports.map((airport) => [airport.iata, airport]));
  }

  all(): Airport[] {
    return [...this.airports];
  }

  hubs(): Airport[] {
    return this.airports.filter((airport) => airport.hub);
  }

  find(iata: string): Airport | undefined {
    return this.byCode.get(iata.toUpperCase());
  }

  search(query: string, limit = 20): Airport[] {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
      return [];
    }
    return this.airports
      .filter(
        (airport) =>
          airport.iata.toLowerCase().includes(needle) ||
          airport.city.toLowerCase().includes(needle) ||
          airport.country.toLowerCase().includes(needle),
      )
      .sort((a, b) => a.iata.localeCompare(b.iata))
      .slice(0, Math.min(Math.max(limit, 1), 50));
  }
}
