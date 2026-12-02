import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { parseBerDestinations } from '../domain/ber-destinations.js';
import type { AirportConnection, FlightInventoryStore, HubDirectory } from '../domain/types.js';

export interface BerImportReport {
  created: number;
  updated: number;
  skipped: number;
  errors: string[];
}

export class BerDestinationsImporter {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
    private readonly source: string,
  ) {}

  async import(source = this.source): Promise<BerImportReport> {
    const report: BerImportReport = { created: 0, updated: 0, skipped: 0, errors: [] };
    let html: string;
    try {
      html = source.startsWith('http://') || source.startsWith('https://')
        ? await (
            await fetch(source, {
              headers: { 'user-agent': 'Mozilla/5.0', accept: 'text/html,*/*' },
              signal: AbortSignal.timeout(30_000),
            })
          ).text()
        : await readFile(source, 'utf8');
    } catch (error) {
      return { ...report, errors: [`Import fehlgeschlagen: ${String(error)}`] };
    }
    const berlin = this.directory.find('BER');
    if (!berlin) {
      return { ...report, errors: ['Berlin (BER) fehlt im Flughafen-Verzeichnis'] };
    }
    const destinations = parseBerDestinations(html);
    if (destinations.length === 0) {
      return { ...report, errors: ['Keine Ziele auf der BER-Seite gefunden'] };
    }
    const existing = await this.store.listConnections();
    for (const destination of destinations) {
      const airport = this.directory.find(destination.code);
      if (!airport) {
        report.errors.push(`Unbekannter Flughafen: ${destination.code}`);
        continue;
      }
      const match = existing.find(
        (connection) =>
          connection.origin.iata === 'BER' && connection.destination.iata === airport.iata,
      );
      if (match) {
        const updated: AirportConnection = {
          ...match,
          airline: destination.airline || match.airline,
          ...(destination.durationMinutes ? { durationMinutes: destination.durationMinutes } : {}),
          source: 'ber',
          lastSeen: new Date().toISOString(),
          archived: false,
        };
        await this.store.saveConnection(updated);
        report.updated += 1;
      } else {
        const connection: AirportConnection = {
          id: randomUUID(),
          origin: { iata: berlin.iata, city: berlin.city, lat: berlin.lat, lon: berlin.lon },
          destination: { iata: airport.iata, city: airport.city, lat: airport.lat, lon: airport.lon },
          airline: destination.airline,
          note: '',
          ...(destination.durationMinutes ? { durationMinutes: destination.durationMinutes } : {}),
          source: 'ber',
          lastSeen: new Date().toISOString(),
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
