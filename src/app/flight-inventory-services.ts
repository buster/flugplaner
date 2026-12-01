import { randomUUID } from 'node:crypto';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import { applyPrice, buildFlightSegment, buildWeeklySchedule, validatePrice } from '../domain/flight-inventory.js';
import type {
  FlightSegment,
  FlightSegmentDraft,
  FlightInventoryStore,
  HubDirectory,
  WeeklySchedule,
  WeeklyScheduleDraft,
} from '../domain/types.js';

export interface WeeklyScheduleEditing {
  list(includeArchived?: boolean): Promise<WeeklySchedule[]>;
  find(id: string): Promise<WeeklySchedule>;
  create(draft: WeeklyScheduleDraft): Promise<WeeklySchedule>;
  update(id: string, draft: WeeklyScheduleDraft, archived: boolean): Promise<WeeklySchedule>;
}

export class WeeklySchedulePlanner implements WeeklyScheduleEditing {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
  ) {}

  async list(includeArchived = false): Promise<WeeklySchedule[]> {
    const schedules = await this.store.listWeeklySchedules();
    return includeArchived ? schedules : schedules.filter((schedule) => !schedule.archived);
  }

  async find(id: string): Promise<WeeklySchedule> {
    const schedule = await this.store.findWeeklySchedule(id);
    if (!schedule) {
      throw new NotFoundError(`Wochenflugplan ${id} wurde nicht gefunden`);
    }
    return schedule;
  }

  async create(draft: WeeklyScheduleDraft): Promise<WeeklySchedule> {
    const schedule = buildWeeklySchedule(draft, this.directory, randomUUID());
    await this.store.saveWeeklySchedule(schedule);
    return schedule;
  }

  async update(id: string, draft: WeeklyScheduleDraft, archived: boolean): Promise<WeeklySchedule> {
    const existing = await this.store.findWeeklySchedule(id);
    if (!existing) {
      throw new NotFoundError(`Wochenflugplan ${id} wurde nicht gefunden`);
    }
    const schedule = buildWeeklySchedule(draft, this.directory, id, archived);
    await this.store.saveWeeklySchedule(schedule);
    return schedule;
  }
}

export interface FlightSegmentEditing {
  list(includeArchived?: boolean): Promise<FlightSegment[]>;
  find(id: string): Promise<FlightSegment>;
  create(draft: FlightSegmentDraft): Promise<FlightSegment>;
  update(id: string, draft: FlightSegmentDraft, archived: boolean): Promise<FlightSegment>;
  updatePrice(id: string, amount: number, currency: string, basis: FlightSegment['priceBasis']): Promise<FlightSegment>;
  archive(id: string): Promise<FlightSegment>;
}

export class FlightSegmentRecorder implements FlightSegmentEditing {
  constructor(
    private readonly store: FlightInventoryStore,
    private readonly directory: HubDirectory,
  ) {}

  async list(includeArchived = false): Promise<FlightSegment[]> {
    const segments = await this.store.listSegments();
    return includeArchived ? segments : segments.filter((segment) => !segment.archived);
  }

  async find(id: string): Promise<FlightSegment> {
    const segment = await this.store.findSegment(id);
    if (!segment) {
      throw new NotFoundError(`Flugsegment ${id} wurde nicht gefunden`);
    }
    return segment;
  }

  async create(draft: FlightSegmentDraft): Promise<FlightSegment> {
    validatePrice(draft.priceAmount);
    const segment = buildFlightSegment(draft, this.directory, randomUUID(), new Date().toISOString());
    await this.store.saveSegment(segment);
    return segment;
  }

  async update(id: string, draft: FlightSegmentDraft, archived: boolean): Promise<FlightSegment> {
    const existing = await this.find(id);
    validatePrice(draft.priceAmount);
    const segment = buildFlightSegment(draft, this.directory, id, existing.priceCapturedAt, archived);
    await this.store.saveSegment(segment);
    return segment;
  }

  async updatePrice(id: string, amount: number, currency: string, basis: FlightSegment['priceBasis']): Promise<FlightSegment> {
    const existing = await this.find(id);
    const updated = applyPrice(existing, amount, currency, basis, new Date().toISOString());
    await this.store.saveSegment(updated);
    return updated;
  }

  async archive(id: string): Promise<FlightSegment> {
    const existing = await this.find(id);
    const archived = { ...existing, archived: true };
    await this.store.saveSegment(archived);
    return archived;
  }
}
