import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import type { SavedRoute, SavedRouteStore } from '../domain/types.js';

interface StoreDocument {
  version: 1;
  routes: SavedRoute[];
}

function isStoreDocument(value: unknown): value is StoreDocument {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; routes?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.routes);
}

export class FileSavedRouteStore implements SavedRouteStore {
  private document: StoreDocument | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'saved-routes.json');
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
        this.document = { version: 1, routes: [] };
        return this.document;
      }
      throw new Error(`Der Routenbestand ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Der Routenbestand ${this.filePath} ist beschaedigt: kein gueltiges JSON`);
    }
    if (!isStoreDocument(parsed)) {
      throw new Error(`Der Routenbestand ${this.filePath} hat ein unbekanntes Format oder eine unbekannte Version`);
    }
    this.document = parsed;
    return parsed;
  }

  private withLock<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  async list(): Promise<SavedRoute[]> {
    const document = await this.load();
    return [...document.routes];
  }

  async find(id: string): Promise<SavedRoute | undefined> {
    const document = await this.load();
    return document.routes.find((route) => route.id === id);
  }

  async save(route: SavedRoute): Promise<void> {
    await this.withLock(async () => {
      const document = await this.load();
      const index = document.routes.findIndex((entry) => entry.id === route.id);
      if (index >= 0) {
        document.routes[index] = route;
      } else {
        document.routes.push(route);
      }
      await mkdir(this.dataDir, { recursive: true });
      const payload = `${JSON.stringify(document, null, 2)}\n`;
      const temporary = path.join(
        this.dataDir,
        `.saved-routes-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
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
    });
  }
}
