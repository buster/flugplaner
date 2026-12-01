import { mkdir, open, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import type { TravelPlan, TravelPlanStore } from '../domain/types.js';

interface StoreDocument {
  version: 1;
  plans: TravelPlan[];
}

function isStoreDocument(value: unknown): value is StoreDocument {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { version?: unknown; plans?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.plans);
}

export class FileTravelPlanStore implements TravelPlanStore {
  private plans: TravelPlan[] | null = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {}

  private get filePath(): string {
    return path.join(this.dataDir, 'travel-plans.json');
  }

  async init(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<TravelPlan[]> {
    if (this.plans !== null) {
      return this.plans;
    }
    let text: string;
    try {
      text = await readFile(this.filePath, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.plans = [];
        return this.plans;
      }
      throw new Error(`Der Planbestand ${this.filePath} konnte nicht gelesen werden: ${String(error)}`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Der Planbestand ${this.filePath} ist beschaedigt: kein gueltiges JSON`);
    }
    if (!isStoreDocument(parsed)) {
      throw new Error(
        `Der Planbestand ${this.filePath} hat ein unbekanntes Format oder eine unbekannte Version`,
      );
    }
    this.plans = parsed.plans;
    return this.plans;
  }

  private withLock<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  async list(): Promise<TravelPlan[]> {
    const plans = await this.load();
    return [...plans];
  }

  async find(id: string): Promise<TravelPlan | undefined> {
    const plans = await this.load();
    return plans.find((plan) => plan.id === id);
  }

  async findByName(name: string): Promise<TravelPlan | undefined> {
    const plans = await this.load();
    const normalized = name.trim().toLowerCase();
    return plans.find((plan) => plan.name.trim().toLowerCase() === normalized);
  }

  async save(plan: TravelPlan): Promise<void> {
    await this.withLock(async () => {
      const plans = await this.load();
      const index = plans.findIndex((entry) => entry.id === plan.id);
      if (index >= 0) {
        plans[index] = plan;
      } else {
        plans.push(plan);
      }
      await this.write(plans);
    });
  }

  private async write(plans: TravelPlan[]): Promise<void> {
    await mkdir(this.dataDir, { recursive: true });
    const document: StoreDocument = { version: 1, plans };
    const payload = `${JSON.stringify(document, null, 2)}\n`;
    const temporary = path.join(
      this.dataDir,
      `.travel-plans-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`,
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
