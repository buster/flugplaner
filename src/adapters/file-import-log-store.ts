import { randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import type { ImportLogEntry, ImportLogStore } from '../domain/types.js';

interface LogDocument {
  version: 1;
  entries: ImportLogEntry[];
}

function isLogDocument(value: unknown): value is LogDocument {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; entries?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.entries);
}

export class FileImportLogStore implements ImportLogStore {
  private document: LogDocument | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'import-log.json');
  }

  async init(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<LogDocument> {
    if (this.document !== null) {
      return this.document;
    }
    let text: string;
    try {
      text = await readFile(this.filePath, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.document = { version: 1, entries: [] };
        return this.document;
      }
      throw new Error(`Das Importprotokoll ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    try {
      const parsed = JSON.parse(text) as unknown;
      if (!isLogDocument(parsed)) {
        this.document = { version: 1, entries: [] };
      } else {
        this.document = parsed;
      }
    } catch {
      this.document = { version: 1, entries: [] };
    }
    return this.document;
  }

  async append(entry: Omit<ImportLogEntry, 'id' | 'at'>): Promise<ImportLogEntry> {
    const record: ImportLogEntry = { ...entry, id: randomUUID(), at: new Date().toISOString() };
    await this.withLock(async () => {
      const document = await this.load();
      document.entries.push(record);
      if (document.entries.length > 200) {
        document.entries = document.entries.slice(-200);
      }
      await this.write(document);
    });
    return record;
  }

  async list(limit = 50): Promise<ImportLogEntry[]> {
    const document = await this.load();
    return [...document.entries].reverse().slice(0, limit);
  }

  private withLock<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async write(document: LogDocument): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    const payload = `${JSON.stringify(document, null, 2)}\n`;
    const temporary = path.join(
      this.dataDir,
      `.import-log-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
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
}
