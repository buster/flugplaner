import { randomUUID } from 'node:crypto';
import { NotFoundError } from '../domain/errors.js';
import { buildPlan } from '../domain/travel-plan.js';
import type { HubDirectory, TravelPlan, TravelPlanDraft, TravelPlanStore } from '../domain/types.js';

export interface TravelPlanEditing {
  create(draft: TravelPlanDraft): Promise<TravelPlan>;
  update(id: string, draft: TravelPlanDraft): Promise<TravelPlan>;
  get(id: string): Promise<TravelPlan>;
  list(): Promise<TravelPlan[]>;
}

export class TravelPlanner implements TravelPlanEditing {
  constructor(
    private readonly store: TravelPlanStore,
    private readonly directory: HubDirectory,
  ) {}

  async list(): Promise<TravelPlan[]> {
    return this.store.list();
  }

  async get(id: string): Promise<TravelPlan> {
    const plan = await this.store.find(id);
    if (!plan) {
      throw new NotFoundError(`Reiseplan ${id} wurde nicht gefunden`);
    }
    return plan;
  }

  async create(draft: TravelPlanDraft): Promise<TravelPlan> {
    const existing = await this.store.list();
    const plan = buildPlan(draft, this.directory, existing, randomUUID());
    await this.store.save(plan);
    return plan;
  }

  async update(id: string, draft: TravelPlanDraft): Promise<TravelPlan> {
    const current = await this.get(id);
    const others = (await this.store.list()).filter((plan) => plan.id !== id);
    const updated = buildPlan(draft, this.directory, others, id, current);
    await this.store.save(updated);
    return updated;
  }
}
