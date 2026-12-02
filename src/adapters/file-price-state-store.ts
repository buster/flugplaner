import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { currentMonth } from '../domain/flight-search.js';
import type { PriceOffer, PriceProviderId } from '../domain/price-search.js';

export interface PriceProviderUsage {
  used: number;
  periodStart: string;
}

export interface PriceCacheEntry {
  fetchedAt: string;
  offers: PriceOffer[];
}

export interface PriceState {
  version: 1;
  providers: Record<PriceProviderId, PriceProviderUsage>;
  cache: Record<string, PriceCacheEntry>;
}

export interface PriceStateStore {
  load(): Promise<PriceState>;
  save(state: PriceState): Promise<void>;
}

function defaultUsage(): PriceProviderUsage {
  return { used: 0, periodStart: `${currentMonth()}-01` };
}

function defaultState(): PriceState {
  return {
    version: 1,
    providers: { serpapi: defaultUsage(), ignav: defaultUsage() },
    cache: {},
  };
}

function isState(value: unknown): value is PriceState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; providers?: unknown; cache?: unknown };
  return (
    candidate.version === 1 &&
    typeof candidate.providers === 'object' &&
    candidate.providers !== null &&
    typeof candidate.cache === 'object' &&
    candidate.cache !== null
  );
}

function pruneCache(cache: Record<string, PriceCacheEntry>): Record<string, PriceCacheEntry> {
  const cutoff = Date.now() - 7 * 86_400_000;
  const entries = Object.entries(cache)
    .filter(([, entry]) => {
      const at = Date.parse(entry.fetchedAt);
      return Number.isFinite(at) && at >= cutoff;
    })
    .sort((a, b) => b[1].fetchedAt.localeCompare(a[1].fetchedAt))
    .slice(0, 200);
  return Object.fromEntries(entries);
}

export class FilePriceStateStore implements PriceStateStore {
  private state: PriceState | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'price-state.json');
  }

  private async write(state: PriceState): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    const temporary = path.join(
      this.dataDir,
      `.price-state-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
    );
    const handle = await open(temporary, 'w');
    try {
      await handle.writeFile(`${JSON.stringify(state, null, 2)}\n`, 'utf8');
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

  async load(): Promise<PriceState> {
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
      throw new Error(`Der Preisstatus ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Der Preisstatus ${this.filePath} ist beschaedigt: kein gueltiges JSON`);
    }
    if (!isState(parsed)) {
      throw new Error(`Der Preisstatus ${this.filePath} hat ein unbekanntes Format`);
    }
    parsed.cache = pruneCache(parsed.cache);
    this.state = parsed;
    return parsed;
  }

  async save(state: PriceState): Promise<void> {
    this.state = { ...state, cache: pruneCache(state.cache) };
    const next = this.state;
    this.queue = this.queue.then(() => this.write(next));
    await this.queue;
  }
}
