import { randomUUID } from 'node:crypto';
import { ValidationError } from '../domain/errors.js';
import { buildConnection, parseConnectionLine } from '../domain/airport-connections.js';
import type { AirportConnection, FlightInventoryStore, HubDirectory } from '../domain/types.js';

export interface ConnectionImportReport {
  created: number;
  reactivated: number;
  skipped: number;
  errors: string[];
}

export interface AirportConnectionEditing {
  list(includeArchived?: boolean): Promise<AirportConnection[]>;
  importList(text: string): Promise<ConnectionImportReport>;
  archive(ids: string[]): Promise<void>;
}

export class AirportConnectionService implements AirportConnectionEditing {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
  ) {}

  async list(includeArchived = false): Promise<AirportConnection[]> {
    const connections = await this.store.listConnections();
    return includeArchived ? connections : connections.filter((connection) => !connection.archived);
  }

  async importList(text: string): Promise<ConnectionImportReport> {
    const report: ConnectionImportReport = { created: 0, reactivated: 0, skipped: 0, errors: [] };
    const existing = await this.store.listConnections();
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
    for (const line of lines) {
      let parsed;
      try {
        parsed = parseConnectionLine(line);
      } catch (error) {
        report.errors.push(error instanceof Error ? error.message : String(error));
        continue;
      }
      const origin = this.directory.find(parsed.originIata);
      const destination = this.directory.find(parsed.destinationIata);
      if (!origin || !destination) {
        const unknown = !origin ? parsed.originIata : parsed.destinationIata;
        report.errors.push(`Unbekannter Flughafen: ${unknown}`);
        continue;
      }
      if (origin.iata === destination.iata) {
        report.errors.push('Start- und Zielflughafen duerfen nicht gleich sein');
        continue;
      }
      const match = existing.find(
        (connection) =>
          connection.origin.iata === origin.iata &&
          connection.destination.iata === destination.iata,
      );
      if (match) {
        if (match.archived) {
          await this.store.saveConnection({ ...match, archived: false, airline: parsed.airline || match.airline });
          report.reactivated += 1;
        } else {
          report.skipped += 1;
        }
        continue;
      }
      try {
        const connection = buildConnection(parsed, origin, destination, randomUUID());
        await this.store.saveConnection(connection);
        existing.push(connection);
        report.created += 1;
      } catch (error) {
        if (error instanceof ValidationError) {
          report.errors.push(error.message);
          continue;
        }
        throw error;
      }
    }
    return report;
  }

  async archive(ids: string[]): Promise<void> {
    const connections = await this.store.listConnections();
    for (const connection of connections) {
      if (ids.includes(connection.id) && !connection.archived) {
        await this.store.saveConnection({ ...connection, archived: true });
      }
    }
  }
}
