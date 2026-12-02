import type { Airport } from './types.js';

export interface CsvRow {
  [key: string]: string;
}

export function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows;
  if (!header) {
    return [];
  }
  return data
    .filter((line) => line.some((value) => value.trim().length > 0))
    .map((line) => Object.fromEntries(header.map((key, index) => [key.trim(), (line[index] ?? '').trim()])));
}

export function selectInternationalAirports(rows: CsvRow[]): Airport[] {
  const byIata = new Map<string, Airport>();
  for (const row of rows) {
    const iata = (row.iata_code ?? '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(iata)) continue;
    if ((row.scheduled_service ?? '').toLowerCase() !== 'yes') continue;
    if ((row.type ?? '') !== 'large_airport') continue;
    const lat = Number(row.latitude_deg);
    const lon = Number(row.longitude_deg);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const city = (row.municipality ?? '').trim() || (row.name ?? '').trim() || iata;
    const country = (row.iso_country ?? '').trim();
    const elevation = Number(row.elevation_ft);
    byIata.set(iata, {
      iata,
      city,
      country,
      lat,
      lon,
      hub: false,
      ...(row.name ? { name: row.name } : {}),
      ...(row.iso_region ? { region: row.iso_region } : {}),
      ...(row.continent ? { continent: row.continent } : {}),
      ...(Number.isFinite(elevation) ? { elevationFt: elevation } : {}),
      ...(row.ident ? { ident: row.ident } : {}),
      ...(row.icao_code ? { icaoCode: row.icao_code } : {}),
      ...(row.home_link ? { homeLink: row.home_link } : {}),
      ...(row.wikipedia_link ? { wikipediaLink: row.wikipedia_link } : {}),
      ...(row.keywords ? { keywords: row.keywords } : {}),
      ...(row.type ? { type: row.type } : {}),
      scheduledService: (row.scheduled_service ?? '').toLowerCase() === 'yes',
    });
  }
  return [...byIata.values()].sort((a, b) => a.iata.localeCompare(b.iata));
}

export function mergeAirports(existing: Airport[], imported: Airport[]): {
  airports: Airport[];
  created: number;
  updated: number;
} {
  const byIata = new Map(existing.map((airport) => [airport.iata, airport]));
  let created = 0;
  let updated = 0;
  for (const airport of imported) {
    const previous = byIata.get(airport.iata);
    if (previous) {
      byIata.set(airport.iata, { ...airport, hub: previous.hub });
      updated += 1;
    } else {
      byIata.set(airport.iata, airport);
      created += 1;
    }
  }
  return { airports: [...byIata.values()].sort((a, b) => a.iata.localeCompare(b.iata)), created, updated };
}
