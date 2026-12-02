import { mkdir, open, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseCsv, selectInternationalAirports, mergeAirports } from '../domain/airport-directory.js';
import type { StaticHubDirectory } from '../adapters/static-hub-directory.js';

export interface AirportImportReport {
  created: number;
  updated: number;
  total: number;
  hubs: number;
  error?: string;
}

export class AirportDirectoryImporter {
  constructor(
    private readonly directory: StaticHubDirectory,
    private readonly airportsFile: string,
    private readonly defaultSource: string,
  ) {}

  async import(source = this.defaultSource): Promise<AirportImportReport> {
    let text: string;
    try {
      text = source.startsWith('http://') || source.startsWith('https://')
        ? await (
            await fetch(source, {
              headers: { 'user-agent': 'Mozilla/5.0', accept: 'text/csv,*/*' },
              signal: AbortSignal.timeout(60_000),
            })
          ).text()
        : await readFile(source, 'utf8');
    } catch (error) {
      return { created: 0, updated: 0, total: this.directory.all().length, hubs: this.directory.hubs().length, error: `Import fehlgeschlagen: ${String(error)}` };
    }
    const rows = parseCsv(text);
    const imported = selectInternationalAirports(rows);
    if (imported.length === 0) {
      return { created: 0, updated: 0, total: this.directory.all().length, hubs: this.directory.hubs().length, error: 'Import fehlgeschlagen: keine passenden Flughaefen in der CSV' };
    }
    const merged = mergeAirports(this.directory.all(), imported);
    await mkdir(path.dirname(this.airportsFile), { recursive: true });
    const payload = `${JSON.stringify({ airports: merged.airports }, null, 2)}\n`;
    const temporary = `${this.airportsFile}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(temporary, payload, 'utf8');
    await rename(temporary, this.airportsFile).catch(async (error) => {
      await unlink(temporary).catch(() => undefined);
      throw error;
    });
    await this.directory.reload();
    return {
      created: merged.created,
      updated: merged.updated,
      total: merged.airports.length,
      hubs: merged.airports.filter((airport) => airport.hub).length,
    };
  }
}
