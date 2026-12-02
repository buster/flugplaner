import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import type {
  AirportConnection,
  FlightInventoryStore,
  FlightSegment,
  WeeklySchedule,
} from '../domain/types.js';

interface StoreDocument {
  version: 1;
  weeklySchedules: WeeklySchedule[];
  segments: FlightSegment[];
  connections: AirportConnection[];
}

function isStoreDocument(value: unknown): value is StoreDocument {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; weeklySchedules?: unknown; segments?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.weeklySchedules) && Array.isArray(candidate.segments);
}

export class FileFlightInventoryStore implements FlightInventoryStore {
  private document: StoreDocument | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'flight-inventory.json');
  }

  async init(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<StoreDocument> {
    if (this.document !== null) {
      return this.document;
    }
    let text: string;
    try {
      text = await readFile(this.filePath, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.document = { version: 1, weeklySchedules: [], segments: [], connections: [] };
        return this.document;
      }
      throw new Error(`Der Flugbestand ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Der Flugbestand ${this.filePath} ist beschaedigt: kein gueltiges JSON`);
    }
    if (!isStoreDocument(parsed)) {
      throw new Error(`Der Flugbestand ${this.filePath} hat ein unbekanntes Format oder eine unbekannte Version`);
    }
    this.document = { ...parsed, connections: parsed.connections ?? [] };
    return this.document;
  }

  private withLock<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async write(document: StoreDocument): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    const payload = `${JSON.stringify(document, null, 2)}\n`;
    const temporary = path.join(
      this.dataDir,
      `.flight-inventory-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
    );
    const handle = await open(temporary, 'w');
    try {
      await handle.writeFile(payload, 'utf8');
      await handle.sync();
    } finally {
      await handle.close();
    }
    try {
      await rename(temporary, this.filePath);
    } catch (error) {
      await unlink(temporary).catch(() => undefined);
      throw error;
    }
  }

  async listWeeklySchedules(): Promise<WeeklySchedule[]> {
    const document = await this.load();
    return [...document.weeklySchedules];
  }

  async findWeeklySchedule(id: string): Promise<WeeklySchedule | undefined> {
    const document = await this.load();
    return document.weeklySchedules.find((schedule) => schedule.id === id);
  }

  async saveWeeklySchedule(schedule: WeeklySchedule): Promise<void> {
    await this.withLock(async () => {
      const document = await this.load();
      const index = document.weeklySchedules.findIndex((entry) => entry.id === schedule.id);
      if (index >= 0) {
        document.weeklySchedules[index] = schedule;
      } else {
        document.weeklySchedules.push(schedule);
      }
      await this.write(document);
    });
  }

  async listSegments(): Promise<FlightSegment[]> {
    const document = await this.load();
    return [...document.segments];
  }

  async findSegment(id: string): Promise<FlightSegment | undefined> {
    const document = await this.load();
    return document.segments.find((segment) => segment.id === id);
  }

  async listConnections(): Promise<AirportConnection[]> {
    const document = await this.load();
    return [...document.connections];
  }

  async saveConnection(connection: AirportConnection): Promise<void> {
    await this.withLock(async () => {
      const document = await this.load();
      const index = document.connections.findIndex((entry) => entry.id === connection.id);
      if (index >= 0) {
        document.connections[index] = connection;
      } else {
        document.connections.push(connection);
      }
      await this.write(document);
    });
  }

  async saveSegment(segment: FlightSegment): Promise<void> {
    await this.withLock(async () => {
      const document = await this.load();
      const index = document.segments.findIndex((entry) => entry.id === segment.id);
      if (index >= 0) {
        document.segments[index] = segment;
      } else {
        document.segments.push(segment);
      }
      await this.write(document);
    });
  }
}
