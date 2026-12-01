import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { currentMonth, type SearchState, type SearchStateStore } from '../domain/flight-search.js';

function defaultState(): SearchState {
  return {
    version: 1,
    quota: { maxPerPeriod: 0, used: 0, periodStart: `${currentMonth()}-01` },
    runs: [],
  };
}

function isState(value: unknown): value is SearchState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; quota?: unknown; runs?: unknown };
  return candidate.version === 1 && typeof candidate.quota === 'object' && Array.isArray(candidate.runs);
}

export class FileSearchStateStore implements SearchStateStore {
  private state: SearchState | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'search-state.json');
  }

  async init(): Promise<void> {
    await this.load();
  }

  async load(): Promise<SearchState> {
    if (this.state !== null) {
      return this.state;
    }
    let text: string;
    try {
      text = await readFile(this.filePath, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.state = defaultState();
        return this.state;
      }
      throw new Error(`Der Suchzustand ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Der Suchzustand ${this.filePath} ist beschaedigt: kein gueltiges JSON`);
    }
    if (!isState(parsed)) {
      throw new Error(`Der Suchzustand ${this.filePath} hat ein unbekanntes Format oder eine unbekannte Version`);
    }
    this.state = parsed;
    return parsed;
  }

  async save(state: SearchState): Promise<void> {
    const run = this.queue.then(async () => {
      this.state = state;
      await mkdir(this.dataDir, { recursive: true });
      const payload = `${JSON.stringify(state, null, 2)}\n`;
      const temporary = path.join(
        this.dataDir,
        `.search-state-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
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
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    await run;
  }
}
